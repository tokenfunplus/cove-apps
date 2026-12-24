/* All features below are fitted in the original 480 × 320 drawing coordinates.
 * The app only stores ink, the selected interpretation and the layer boundary. */
(() => {
  'use strict'

  const W=480, H=320, tau=Math.PI*2
  const pen='#2a2031', white='#fff9eb', red='#fa5348'
  const colors=['#ffcd30','#ffd441','#ff7971','#8caaff','#7cdbb0','#ffa6c0']
  const accents=['#ef5c3a','#e95441','#fac13c','#ffcb36','#eb7959','#7652bc']
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
  const at=(x,y)=>clamp(Math.round(y),0,H-1)*W+clamp(Math.round(x),0,W-1)
  function path(c,d,color,border,width=3) {
    const p=typeof d==='string'?new Path2D(d):d
    if(color){c.fillStyle=color;c.fill(p)}
    if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke(p)}
  }
  function oval(c,x,y,rx,ry,color,border,width,angle=0) {
    const p=new Path2D()
    p.ellipse(x,y,rx,ry,angle,0,tau)
    path(c,p,color,border,width)
  }
  function behind(c,render) {
    const layer=document.createElement('canvas')
    layer.width=c.canvas.width
    layer.height=c.canvas.height
    const g=layer.getContext('2d')
    g.lineJoin=g.lineCap='round'
    g.scale(2,2)
    render(g)
    c.save()
    c.globalCompositeOperation='destination-over'
    c.drawImage(layer,0,0,W,H)
    c.restore()
  }
  function eye(c,x,y,r,dx=.28,dy=-.12) {
    oval(c,x,y,r,r*1.09,white,pen,r*.22,.08)
    oval(c,x+r*dx,y+r*dy,r*.32,r*.42,pen)
    oval(c,x+r*dx+r*.075,y+r*dy-r*.135,r*.095,r*.12,white)
  }
  function mouth(c,style) {
    if(style===0) {
      path(c,'M-15 18 Q0 23 14 16 Q9 43 -6 35 Q-13 31 -15 18Z','#532034',pen,3.7)
      path(c,'M-8 30 Q1 24 8 28 Q1 40 -8 30',red)
    } else if(style===1) {
      path(c,'M-15 21 Q-8 32 0 21 Q8 30 15 19',null,pen,4.3)
    } else {
      oval(c,0,25,9,13,'#7c2f39',pen,3.6,.33)
      oval(c,-2,31,5,3,'#fa7772')
    }
  }
  function cheeks(c,x,y,w) {
    c.save()
    c.translate(x,y);c.scale(w/100,w/100)
    path(c,'M-11 1 L-4 -5 L-7 5 L3 -4 L0 6 L10 -3',null,red,3.8)
    c.restore()
  }
  function face(c,x,y,size,style=0,angle=0) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(size/100,size/100)
    if(style===1)path(c,'M-34 -9 L-16 -1 L-35 7',null,pen,5)
    else eye(c,-24,1,style===2?16:18,style===2?-.1:.32)
    eye(c,24,-2,style===2?17:14,style===2?-.1:.24)
    cheeks(c,-38,22,93)
    cheeks(c,39,18,85)
    mouth(c,style)
    c.restore()
  }

  function describe(line) {
    let l=W,r=0,t=H,b=0,length=0,area=0
    const points=[]
    for(let k=2;k<line.length;k+=2) {
      const x=line[k], y=line[k+1], point={x,y}
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
      if(points.length) {
        const p=points.at(-1)
        length+=dist(p,point)
        area+=p.x*y-p.y*x
      }
      points.push(point)
    }
    const a=points[0],z=points.at(-1)
    const w=r-l,h=b-t,span=Math.hypot(w,h),gap=dist(a,z)
    const closed=points.length>=5 && Math.min(w,h)>14 && gap<Math.max(8,span*.16)
    const occupancy=Math.abs(area+z.x*a.y-z.y*a.x)/(2*w*h||1)
    return {points,l,r,t,b,w,h,x:(l+r)/2,y:(t+b)/2,span,gap,length,closed,
      occupancy, color:line[0],width:line[1],turns:length/Math.max(1,span)}
  }
  function trace(line,close=false) {
    const points=line.points
    const p=new Path2D()
    p.moveTo(points[0].x,points[0].y)
    for(let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i]
      p.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)
    }
    const e=points.at(-1)
    p.lineTo(e.x,e.y)
    if(close) {
      const start=points[0], next=points[1]
      if(!line.closed && next && line.gap>10) {
        // Join a loose loop to its starting tangent instead of cutting a
        // straight wedge across a curved stroke.
        const a=points.at(-2)
        const r=Math.min(line.gap*.52,line.span*.21)
        const d1=r/Math.max(1,dist(e,a)),d2=r/Math.max(1,dist(start,next))
        p.bezierCurveTo(e.x+(e.x-a.x)*d1,e.y+(e.y-a.y)*d1,
          start.x+(start.x-next.x)*d2,start.y+(start.y-next.y)*d2,start.x,start.y)
      }
      p.closePath()
    }
    return p
  }

  // Work from visible pixels, not the bounding rectangle. Two passes compute
  // distances to a boundary, so a notch in a star remains a notch.
  function distance(mask,target) {
    const d=new Float32Array(W*H)
    for(let i=0;i<d.length;i++)d[i]=mask[i]===target?0:1000
    for(let y=0;y<H;y++)for(let x=0;x<W;x++) {
      const i=y*W+x
      if(x)d[i]=Math.min(d[i],d[i-1]+1)
      if(y)d[i]=Math.min(d[i],d[i-W]+1,d[i-W-(x>0?1:0)]+1.414,d[i-W+(x<W-1?1:0)]+1.414)
    }
    for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--) {
      const i=y*W+x
      if(x<W-1)d[i]=Math.min(d[i],d[i+1]+1)
      if(y<H-1)d[i]=Math.min(d[i],d[i+W]+1,d[i+W+(x<W-1?1:0)]+1.414,d[i+W-(x>0?1:0)]+1.414)
    }
    return d
  }
  function pixels(bounds) {
    const {data,stride}=bounds
    const mask=new Uint8Array(W*H)
    for(let i=0;i<mask.length;i++) {
      const k=8*(Math.floor(i/W)*stride+i%W)
      mask[i]=data[k+3]>80 ? 1 : 0
    }
    return mask
  }
  function fillGaps(mask,gap) {
    const outside=new Uint8Array(W*H),queue=new Uint32Array(W*H)
    const near=distance(mask,1)
    let head=0,end=0
    function visit(i) {
      if(!outside[i] && near[i]>gap) {
        outside[i]=1
        queue[end++]=i
      }
    }
    for(let x=0;x<W;x++){visit(x);visit(W*(H-1)+x)}
    for(let y=0;y<H;y++){visit(W*y);visit(W*y+W-1)}
    while(head<end) {
      const i=queue[head++]
      if(i>=W)visit(i-W)
      if(i<W*(H-1))visit(i+W)
      if(i%W)visit(i-1)
      if(i%W<W-1)visit(i+1)
    }
    if(!end)return mask
    const back=distance(outside,1)
    return mask.map((v,i)=>v || back[i]>gap?1:0)
  }

  // Choose the largest patch that can fit the eyes, including in a lopsided
  // outline. Alternate expressions favour a different lobe of the same body.
  function seat(mask,style,details=[]) {
    const free=mask.slice()
    for(const mark of details)for(const p of mark.points)free[at(p.x,p.y)]=0
    const inside=distance(free,0)
    let score=-1,spot
    for(let y=0;y<H;y++)for(let x=0;x<W;x++) {
      const r=Math.min(inside[y*W+x],x,W-x,y,H-y)
      const rank=r*(1+(style===1?-x:x)*.00042+(style===2?-y:y)*.00026)
      if(r>0&&rank>score){spot={x,y,r};score=rank}
    }
    return spot
  }

  function eyesFromInk(lines) {
    const dots=lines.filter(p=>p.span<38 && p.length<97)
    let best=null,score=Infinity
    for(let i=0;i<dots.length;i++)for(let j=i+1;j<dots.length;j++) {
      const a=dots[i],b=dots[j]
      const gap=dist(a,b), dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y)
      if(dx<10||dy>dx*.53||gap>205||Math.max(a.span,b.span)>gap*.67)continue
      const cost=dy/gap+Math.abs(a.span-b.span)/gap+(a.color===b.color?0:.55)
      if(cost<score) {
        score=cost
        best={left:a.x<b.x?a:b,right:a.x<b.x?b:a,x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap}
      }
    }
    return score<.68?best:null
  }
  function keepFeatures(c,lines,pair,style,hasBody,color) {
    const {left:a,right:b,x,y,gap}=pair
    const angle=Math.atan2(b.y-a.y,b.x-a.x)
    const hasMouth=lines.some(p=>p!==a && p!==b && Math.abs(p.x-x)<gap*.8 &&
      p.y>y+gap*.1 && p.y<y+gap*1.55 && p.w<gap*1.65)
    const s=clamp(gap/51,.4,2.35)
    const fit=g=>{g.translate(x,y);g.rotate(angle);g.scale(s,s)}
    if(!hasBody)behind(c,g=>{
      fit(g)
      const half=gap/(2*s)
      // The two marks are the pupils. Fit a pair of goggles around them.
      path(g,'M-48 10 Q-64 73 0 62 Q62 66 47 6 Q2 -23 -48 10Z',color,pen,4)
      for(const side of [-1,1]) {
        oval(g,side*half,0,half*.98,half*1.1,white,pen,4)
        if(style===1)path(g,`M${side*half-14} -26 l21 -5`,null,pen,4)
        if(style===2)sparkle(g,side*half+10,-10,7,'#ffb125')
      }
    })
    c.save()
    fit(c)
    if(!hasMouth) {
      c.translate(0,13)
      mouth(c,style)
      c.translate(0,-13)
    }
    if(!hasBody) {
      cheeks(c,-36,33,75);cheeks(c,36,33,75)
    } else {
      for(const side of [-1,1]) {
        const x0=side*gap/(2*s)
        if(style===0)cheeks(c,x0+side*9,18,66)
        if(style===1)path(c,`M${x0-9} -17 l18 ${6*side}`,null,pen,3)
        if(style===2)oval(c,x0+side*11,16,4,6,'#a4dffa',pen,2,side*-.4)
      }
    }
    c.restore()
    return ['Your eyes stayed put','保留你画的眼睛']
  }
  function sparkle(c,x,y,size,color) {
    c.save()
    c.translate(x,y);c.scale(size,size)
    path(c,'M0 -1 Q.12 -.12 .8 0 Q.16 .12 0 1 Q-.13 .14 -.8 0 Q-.14 -.12 0 -1Z',color)
    c.restore()
  }

  // Use the winding stroke itself as a shell, and a surrounding loop as its
  // rim if one is present. Side strokes decide which way the runner looks.
  function coil(c,knot,lines,style) {
    const outer=lines.filter(p=>p!==knot && p.span>=knot.span*.91 &&
      p.l<knot.x && p.r>knot.x && p.t<knot.y && p.b>knot.y && p.turns>1.62)
      .sort((a,b)=>b.span-a.span)[0]
    const shell=outer||knot
    const sideMarks=lines.filter(p=>p!==shell && p!==knot)
    let dir=sideMarks.reduce((sum,p)=>sum+p.x-shell.x,0)<0?-1:1
    const room=s=>s>0?W-shell.r:shell.l
    const scale=clamp(Math.min(shell.w,shell.h),50,212)
    if(room(dir)<scale*.48 && room(-dir)>room(dir))dir*=-1
    const u=Math.min(scale,room(dir)*1.6,(H-shell.b)*4.1)
    if(u<36 || style===2)return false
    const color=colors[shell.color]
    const line=trace(shell,true)
    const fillColor=shell.color===knot.color?'#fff0c9':color
    const right=dir>0?shell.r:shell.l
    const px=x=>(x-right)*dir/u
    const extra=sideMarks.filter(p=>px(p.x)>-.25)
    const stem=extra.find(p=>p.y<shell.y && p.h>.16*shell.h)
    const mark=extra.find(p=>p.span<.36*u && p!==stem && px(p.x)>0)
    // The head follows the most prominent short line beside the spiral.
    const hx=mark?clamp(px(mark.x),.162,.34):.2
    const hy=mark?clamp((mark.y-shell.b)/u-.025,-.64,-.29):-.49
    behind(c,g=>{
      g.save()
      g.translate(right,shell.b)
      g.scale(dir*u/100,u/100)
      const back=-(shell.w/u)*100
      const x=hx*100,y=hy*100
      if(style===0) {
        const body=new Path2D()
        body.moveTo(back-18,7)
        body.bezierCurveTo(back+12,6,back+6,-17,back+36,-18)
        body.bezierCurveTo(-44,-7,-14,-10,x-22,y-3)
        body.bezierCurveTo(x-23,y-34,x+26,y-34,x+27,y-4)
        body.bezierCurveTo(x+29,y+13,x+18,y+16,x+17,y+26)
        body.bezierCurveTo(x+16,14,7,18,-27,18)
        body.quadraticCurveTo(back-26,16,back-18,7)
        body.closePath()
        const hue=knot.color===4?'#ffcb35':'#94dfb0'
        path(g,body,hue,pen,2.9)
        path(g,`M${back+7} 9 Q-12 22 10 4`,null,'#fff2b6',5)
        for(let i=0;i<4;i++)oval(g,back+34+i*12,5+.8*Math.sin(i),2.5,1.8,'#4da778')
        // Tilt the feelers toward the high stroke, keeping them inside the page.
        const top=stem ? clamp((stem.t-shell.b)*100/u,-106,y-30):y-48
        const skew=stem ? clamp(px(stem.x)*100-x,-14,9):0
        for(const s of [-1,1]) {
          if(stem && s===-1)continue
          const ex=stem ? x+23 : x+s*16+skew,ey=Math.max(13-shell.b*100/u,top+s*4)
          path(g,`M${x+s*8} ${y-11} Q${x+s*6+skew} ${ey+8} ${ex} ${ey}`,null,pen,3.1)
          oval(g,ex,ey,6.4,6.8,hue,pen,2.4)
        }
        eye(g,x-8,y-9,7.1,.36,-.1)
        eye(g,x+12,y-10,6.6,.27,-.1)
        cheeks(g,x+18,y+1,48)
        if(!mark)cheeks(g,x-14,y+4,46)
        if(!mark)path(g,`M${x-2} ${y+3} q6 9 13 -2`,null,pen,2.5)
      } else {
        // Make the same coil into a wing. The original loop defines the breast.
        const cy=-.54*shell.h*100/u
        const feather=`M${back+38} ${cy+8} Q${back-35} ${cy+13} ${back-26} ${cy-31} Q${back+2} ${cy-34} ${back+38} ${cy+8}Z`
        path(g,feather,accents[knot.color],pen,3)
        g.save()
        g.translate(back+13,cy+5)
        g.rotate(-.5)
        g.translate(-back-13,-cy-5)
        path(g,feather,color,pen,3)
        g.restore()
        path(g,`M-44 -6 Q-4 -6 0 -48 C-14 ${y-53} ${x+26} ${y-54} ${x+20} ${y-4} Q${x+22} 4 -17 6Z`,color,pen,3)
        path(g,`M${x+7} ${y} q18 -15 30 -4 q-15 17 -30 4`,'#ff9138',pen,2.7)
        eye(g,x+7,y-12,9,.42,-.09)
        cheeks(g,x-7,y-1,48)
      }
      g.restore()
      path(g,line,fillColor,pen,Math.max(5,shell.width+5))
      if(!shell.closed)path(g,line,null,color,shell.width)
      if(outer) {
        const winding=trace(knot)
        path(g,winding,null,white,knot.width+4)
      }
    })
    return style===0?['Spiral shell','绕线变成蜗牛壳']:['A wing in your loop','绕线变成翅膀']
  }

  function dot(c,p,style) {
    const s=clamp(p.width*.15,.8,1.7)
    behind(c,g=>{
      g.translate(p.x,p.y)
      g.scale(s,s)
      if(style===0) {
        for(let i=0;i<8;i++) {
          g.rotate(tau/8)
          oval(g,0,-27,10,18,colors[p.color],pen,3)
        }
      } else if(style===1) {
        path(g,'M-34 -29 Q-1 -27 30 -57 Q66 4 6 40 Q-49 21 -34 -29Z',colors[p.color],pen,3)
        path(g,'M-14 27 Q-31 8 -23 -13',null,white,3)
      } else {
        path(g,'M-38 12 Q-63 -45 -35 -46 Q-20 -48 -8 -28 Q41 -47 39 -4 Q43 35 0 39 Q-36 39 -38 12Z',colors[p.color],pen,3.4)
        strokeAntenna(g)
      }
      oval(g,0,1,23,23,white,pen,3)
      oval(g,0,0,7,9,colors[p.color],pen,2.8)
      path(g,'M-5 12 Q0 18 7 11',null,pen,2)
    })
    return [['You drew the pupil','这点就是瞳孔'],['One-eyed leaf','独眼小叶子'],['Cyclops','独眼小怪兽']][style]
  }
  function strokeAntenna(g) {
    path(g,'M15 -33 Q15 -45 25 -50',null,pen,3.4)
    oval(g,26,-51,6,6,red,pen,2)
  }

  // Grow a narrow second edge only from existing pixels. The distance field
  // keeps bends, branches and gaps between disconnected components intact.
  function backing(c,mask,color,radius) {
    const d=distance(mask,1)
    const layer=document.createElement('canvas')
    layer.width=W;layer.height=H
    const g=layer.getContext('2d')
    const image=g.createImageData(W,H)
    const rgb=parseInt(color.slice(1),16)
    const outline=0x2a2031
    const edge=clamp(radius*.15,2,4)
    const body=mask.slice()
    for(let i=0;i<d.length;i++) {
      if(d[i]>radius+edge)continue
      body[i]=1
      const v=d[i]>radius?outline:rgb
      const k=4*i
      image.data[k]=v>>16
      image.data[k+1]=(v>>8)&255
      image.data[k+2]=v&255
      image.data[k+3]=255
    }
    g.putImageData(image,0,0)
    c.save()
    c.globalCompositeOperation='destination-over'
    c.drawImage(layer,0,0,W,H)
    c.restore()
    return body
  }

  function onBody(c,mask,main,details,style,closed) {
    const fit=seat(mask,style,details)
    if(!fit)return
    const size=clamp(fit.r*1.52,8,112)
    const angle=clamp((main.points.at(-1).y-main.points[0].y)/Math.max(main.w,10)*.14,-.24,.24)
    const x=fit.x+fit.r*.06,y=fit.y-size*.11
    if(closed && main.color===0) {
      // A navy mark needs light detailing to stay legible on its own fill.
      oval(c,x,y+size*.09,size*.56,size*.48,'#ffdd93')
    }
    face(c,x,y,size,style,angle)
  }

  function draw(c,bounds,ink,style) {
    const mask=pixels(bounds)
    const lines=ink.filter(line=>line[0]>=0).map(describe)
      .filter(line=>line.points.some(p=>mask[at(p.x,p.y)]))
      .sort((a,b)=>b.span-a.span)
    const main=lines[0]
    if(!main)return
    const color=colors[main.color]
    const pair=eyesFromInk(lines)
    const body=lines.find(p=>p.closed && p.occupancy>.13 && p.span>36)
    const knot=lines.find(p=>p.turns>3.18 && Math.min(p.w,p.h)>34 && (p.occupancy>.95||p.turns>4.65))
    const erased=ink.some(p=>p[0]===-1)
    if(pair)return keepFeatures(c,lines,pair,style,!!body,color)
    if(knot && !erased) {
      const note=coil(c,knot,lines,style)
      if(note)return note
    }
    if(body && !knot) {
      onBody(c,mask,body,lines.filter(p=>p!==body),style,true)
      return ['Your own outline','沿用你画的轮廓']
    }
    if(main.span<16 && lines.length===1)return dot(c,main,style)
    const partial=main.gap/main.span<.34 && main.occupancy>.33 && main.turns>1.55
    if(lines.length===1 && !partial && !erased && !knot) {
      const label=StrokeRunner.draw(c,main.points,style,color,{face,width:main.width})
      if(label)return label
    }
    if(partial && !erased) {
      behind(c,g=>{
        const p=trace(main,true)
        path(g,p,color,pen,main.width+4)
        path(g,p,null,colors[main.color],main.width)
      })
      const data=c.getImageData(0,0,c.canvas.width,c.canvas.height).data
      onBody(c,pixels({data,stride:c.canvas.width}),main,lines.slice(1),style,true)
      return knot?['Your spiral, joined','沿原线补齐轮廓']:['Joined the ends','沿着缺口补了一笔']
    }
    const scale=clamp(main.span*.044,4,14)
    const filled=fillGaps(mask,scale)
    const spot=seat(filled,style)
    const radius=spot?.r>scale*2.6 ? 2 : clamp(scale*1.8,11,24)
    const grown=backing(c,filled,color,radius)
    onBody(c,grown,main,[],style,false)
    return [knot?'Thread monster':'Following your lines',knot?'毛线团本团':'沿笔画补出身体']
  }
  window.WobbleFinish={draw,count:3}
})()
