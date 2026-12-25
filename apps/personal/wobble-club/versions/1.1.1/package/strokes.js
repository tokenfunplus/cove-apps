/* Open-stroke runners. The coordinates along the chord run from the first
 * mark to the last. The companion edge goes on the side with room to draw. */
(() => {
  'use strict'
  const {min,max,abs,hypot,sin,cos,PI}=Math
  const pen='#2b2130', milk='#fff9e9', red='#ff665f', gold='#ffcc35', sea='#61cfa7'
  const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
  const towards=(a,b,f)=>({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f})
  const room=(x,y,u,v)=>min((u>0?475-x:x-5)/(abs(u)||1e-6),(v>0?315-y:y-5)/(abs(v)||1e-6))

  // Uniform samples make corner detection independent of pen speed.
  function measure(pts) {
    const a=pts[0], b=pts[pts.length-1], w=distance(a,b)
    if(w<18)return
    const u=(b.x-a.x)/w,v=(b.y-a.y)/w
    const raw=pts.map(({x,y})=>({x:(x-a.x)*u+(y-a.y)*v,y:(y-a.y)*u-(x-a.x)*v}))
    const arc=[0]
    for(let i=1;i<raw.length;i++)arc.push(arc[i-1]+distance(raw[i-1],raw[i]))
    const length=arc[arc.length-1]
    let at=1
    const line=Array.from({length:65},(_,k)=>{
      const t=k/64*length
      while(at<raw.length-1&&arc[at]<t)at++
      return towards(raw[at-1],raw[at],(t-arc[at-1])/(arc[at]-arc[at-1]||1))
    })
    const ys=line.map(p=>p.y),depth=max(...ys)-min(...ys)
    const span=max(w,depth,...line.map(p=>abs(p.x)))
    const back=line.reduce((s,p,i)=>s+(i?max(0,line[i-1].x-p.x):0),0)
    if(w<span*.32 || length>span*5.7 || back>span*.7)return
    const corners=[]
    let bends=0,sharp=0
    for(let i=3;i<62;i++){
      const p=line[i],l=line[i-3],r=line[i+3]
      const cosine=((p.x-l.x)*(r.x-p.x)+(p.y-l.y)*(r.y-p.y))/(distance(p,l)*distance(p,r)||1)
      if(cosine<.49)sharp++
      const dir=p.y>max(l.y,r.y)?1:p.y<min(l.y,r.y)?-1:0
      if(dir&&min(abs(p.y-l.y),abs(p.y-r.y))>max(1.2,span*.009)){
        if(dir!==corners.at(-1)?.dir)bends++
        corners.push({dir,i})
      }
    }
    const turns=raw.slice(1,-1).filter((p,i)=>{
      const l=raw[i],r=raw[i+2]
      return ((p.x-l.x)*(r.x-p.x)+(p.y-l.y)*(r.y-p.y))<.48*distance(p,l)*distance(p,r)
    })
    const kind=depth<max(4,w*.078)&&length<w*1.22?'line':
      sharp>=2&&turns.length>=2&&back<w*.23?'peak':bends>=2||min(...ys)<-w*.07&&max(...ys)>w*.07?'wave':'arc'
    const clearance=side=>min(...[.31,.5,.69].map(f=>room(a.x+u*f*w,a.y+v*f*w,-v*side,u*side)))
    const down=u>=0?1:-1
    const free=s=>clearance(s)-max(...ys.map(y=>s*y))
    let side=free(down)>min(.28*w,free(-down)*.75)?down:-down
    if(kind==='arc'){
      side=abs(min(...ys))>max(...ys)?1:-1
      if(depth<w*.34 && clearance(-side)>depth+min(105,w*.32))side=-side
    }
    for(const p of [...raw,...line])p.y*=side
    return {a,u,v,side,w,depth,raw,line,kind,space:clearance(side)}
  }

  function draw(c,points,style,color,tools) {
    if(!points || points.length<2)return false
    const m=measure(points)
    if(!m)return false
    const {a,u,v,side,w,depth,raw,line,kind,space}=m
    const layer=document.createElement('canvas')
    layer.width=960
    layer.height=640
    const g=layer.getContext('2d')
    g.scale(2,2)
    g.lineCap=g.lineJoin='round'
    g.transform(u,v,-v*side,u*side,a.x,a.y)
    const ink=min(5.3,max(2,w*.018))
    const width=tools.width||8
    const point=(x,y)=>({x,y})
    function paint(p,fill,outline=pen,size=ink) {
      if(fill){g.fillStyle=fill;g.fill(p)}
      if(outline){g.strokeStyle=outline;g.lineWidth=size;g.stroke(p)}
    }
    function oval(x,y,r,fill,h=r,outline=pen,size=ink) {
      const p=new Path2D()
      p.ellipse(x,y,r,h,0,0,2*PI)
      paint(p,fill,outline,size)
    }
    function poly(fill,arr,outline=pen,size=ink) {
      const p=new Path2D()
      for(let i=0;i<arr.length;i+=2)p.lineTo(arr[i],arr[i+1])
      if(fill)p.closePath()
      paint(p,fill,outline,size)
    }
    // Same interpolant as the sketchpad. The original line stays on top.
    function trace(list,p=new Path2D()) {
      let prev=list[0]
      p.lineTo(prev.x,prev.y)
      for(const q of list){
        p.quadraticCurveTo(prev.x,prev.y,(prev.x+q.x)/2,(prev.y+q.y)/2)
        prev=q
      }
      p.lineTo(prev.x,prev.y)
      return p
    }
    function face(x,y,size) {
      g.save()
      g.translate(x,y)
      g.scale(1,side)
      g.rotate(-Math.atan2(v,u))
      g.translate(0,-size*.11*(1-u*side))
      tools.face(g,0,0,size,style,u*v*.32)
      g.restore()
    }
    let label
    if(kind==='line'){
      const top=max(0,...line.map(p=>p.y))+width*.48
      const h=max(20,min(146,.39*w+width+top,space*.95))
      const gap=max(13,h-top)
      const left=max(0,w*.5-room(a.x+u*w*.5-v*side*h,a.y+v*w*.5+u*side*h,-u,-v))
      const right=min(w,w*.5+room(a.x+u*w*.5-v*side*h,a.y+v*w*.5+u*side*h,u,v))
      const fx=.49*w,fy=top+gap*.43
      const body=trace(raw)
      const shade='#27204625'
      if(style===0){
        label=['Line → pencil','直线变成铅笔']
        body.lineTo(min(w*.76,right),h)
        body.lineTo(left+w*.05,h)
        body.quadraticCurveTo(left,h,left*.75,h*.75)
        body.closePath()
        paint(body,color)
        g.save()
        g.clip(body)
        poly(red,[-2,-h,.14*w-left,-h,.14*w+2*left,2*h,-2,2*h])
        poly(milk,[.13*w-left,-h,.2*w-left,-h,.2*w+2*left,2*h,.13*w+2*left,2*h])
        poly('#ffdb9e',[w*.76,-h,w*1.1,-h,w*1.1,h*2,w*.76,h*2,w*.72,h*.73,w*.77,h*.47,w*.72,h*.24])
        poly(pen,[.919*w,-h,1.1*w,-h,1.1*w,h,.9*w,h])
        poly(shade,[0,h*.77,w,h*.76,w,h,0,h],null)
        g.restore()
        face(fx,fy,min(gap*.81,w*.35))
      } else if(style===1) {
        label=['Line → rocket','直线变成火箭']
        const jet=min(w*.19,max(0,room(a.x,a.y,-u,-v)-2))
        if(jet>5)poly(gold,[w*.17,h*.2,-jet*.75,h*.26,-jet*.38,h*.43,-jet,h*.67,-jet*.27,h*.7,0,h,w*.17,h],red)
        poly(red,[0,0,.24*w,.6*h,.29*w+left*.6,1.06*h,w*.04+left,h*.99,w*.1,.44*h])
        body.quadraticCurveTo(w*.8,1.3*h,.18*w+left*.7,.93*h)
        body.lineTo(.14*w,.4*h)
        body.closePath()
        paint(body,color)
        g.save()
        g.clip(body)
        poly(red,[.76*w,-h,w*1.2,-h,w*1.2,h,.67*w,h])
        g.restore()
        oval(fx,fy+.06*gap,.41*gap,milk)
        face(fx,fy,gap*.56)
        oval(.24*w,.29*h,.067*h,milk)
        oval(.28*w,.64*h,.067*h,milk)
      } else {
        label=['Line → flying fish','直线变成飞鱼']
        body.quadraticCurveTo(.77*w,h*1.63,.22*w,h*.69)
        body.quadraticCurveTo(.08*w+left,h,.01*w+left,h)
        body.lineTo(.08*w,.53*h)
        body.closePath()
        paint(body,color)
        poly(red,[.3*w,.53*h,.19*w,.28*h,.26*w,.79*h])
        for(const f of [.35,.42,.49])oval(f*w,.23*h,.045*h,milk,.046*h,null)
        face(.61*w,fy,gap*.69)
      }
    }

    if(kind==='peak'){
      const valley=max(0,...line.map(p=>p.y))
      const h=max(w*.13,min(w*.34,space-valley-4,98))
      const y=valley+h
      const body=trace(raw)
      const tips=[]
      raw.slice(1,-1).forEach((p,i)=>{
        const l=raw[i],r=raw[i+2]
        if(p.y>=l.y||p.y>r.y||p.y>valley-.15*depth)return
        const f=(l.y-p.y)/(l.y+r.y-2*p.y)
        const q=towards(towards(l,p,f),towards(p,r,f),f)
        if(!tips.length||distance(q,tips.at(-1))>w*.08)tips.push(towards(p,q,.5))
      })
      if(style===0){
        label=['Peaks → crown','尖角变成皇冠']
        body.lineTo(.9*w,y-.16*h)
        body.quadraticCurveTo(.52*w,y+h*.08,.1*w,y-.14*h)
        body.closePath()
        paint(body,color)
        const band=new Path2D()
        band.moveTo(.09*w,y-h*.25)
        band.quadraticCurveTo(.51*w,y-.03*h,.91*w,y-.25*h)
        band.quadraticCurveTo(w*.95,y-.15*h,.92*w,y-.03*h)
        band.quadraticCurveTo(.51*w,y+.18*h,.08*w,y-.03*h)
        band.quadraticCurveTo(.04*w,y-.18*h,.09*w,y-h*.25)
        paint(band,gold)
        for(const p of [...tips,raw[0],raw[raw.length-1]])oval(p.x,p.y-w*.026,w*.04,red)
        for(const x of [w*.23,w*.77])poly(milk,[x,valley,x-h*.13,y-h*.54,x,y-h*.3,x+h*.13,y-h*.54],pen,ink*.7)
        face(.5*w,valley+h*.29,min(.32*w,h*.91))
      } else if(style===1){
        label=['Peaks → snowy ridge','尖角变成雪山']
        body.quadraticCurveTo(w*1.04,y,w*.93,y)
        body.quadraticCurveTo(.54*w,y+h*.2,.08*w,y)
        body.quadraticCurveTo(-.02*w,y,0,0)
        paint(body,color)
        g.save()
        g.clip(body)
        for(const p of tips){
          const r=min(.135*w,.34*depth)
          poly(milk,[p.x-r,p.y-r,p.x+r,p.y-r,p.x+r,p.y+.93*r,p.x+.32*r,p.y+.63*r,p.x,p.y+r,p.x-.4*r,p.y+.72*r,p.x-r,p.y+1.15*r],pen,ink*.68)
        }
        for(const x of [.11*w,.22*w,.85*w]){
          poly('#58bb86',[x,y-.63*h,x-.16*h,y-.28*h,x-.09*h,y-.28*h,x-.22*h,y,x+.2*h,y,x+.1*h,y-.28*h,x+.15*h,y-.28*h],pen,ink*.69)
        }
        g.restore()
        face(.51*w,valley+h*.36,min(.31*w,h*.94))
      } else {
        label=['Peaks → dinosaur','锯齿变成小恐龙']
        const end=points[points.length-1],snout=min(w*.16,max(0,room(end.x,end.y,u,v)-2))
        body.quadraticCurveTo(w+snout,valley-h*.07,w+snout*.91,valley+h*.49)
        body.quadraticCurveTo(w+snout*.92,y+h*.39,w*.61,y)
        body.quadraticCurveTo(.09*w,y,.035*w,.3*y)
        body.closePath()
        paint(body,color)
        g.save()
        g.clip(body)
        for(const p of tips)oval(p.x,p.y,.14*depth,red,.23*depth,null)
        for(const x of [w*.18,w*.28,w*.39])oval(x,valley+h*.28,h*.064,milk,h*.09,null)
        poly('#fff0b8',[.25*w,y,.33*w,y-.31*h,.57*w,y-.32*h,.71*w,y,.71*w,y+h,.25*w,y+h],null)
        g.restore()
        face(.78*w,valley+.37*h,min(.32*w,h*.93))
      }
    }
    if(kind==='arc'){
      const h=max(26,min(.27*w+.12*depth+width,105,space+depth*.87))
      const outward=line[32].y>0
      const ribbon=(scale)=>line.map((p,i)=>point(p.x,p.y+h*scale*sin(i*PI/64)**(outward?.91:.46)))
      const body=trace(ribbon(1).reverse(),trace(raw))
      paint(body,color)
      const mid=line[32]
      g.save()
      g.clip(body)
      if(style===0){
        label=['Arc → banana','弧线变成香蕉']
        paint(trace(ribbon(.84)),null,'#a3542455',ink*1.4)
        paint(trace(ribbon(.2).slice(10,27)),null,'#fff8cb',ink)
        for(const i of [5,59])oval(line[i].x,line[i].y,h*.13,'#81391e',h*.36,null)
      } else if(style===1){
        label=['Arc → moon','弧线变成月牙']
        paint(trace(ribbon(.83)),null,'#78446532',ink*1.65)
        for(const i of [11,15,46,51,54]){
          const p=ribbon(.47)[i],r=(i%2===0?.055:.094)*h
          oval(p.x,p.y,r,milk,r,null)
        }
      } else {
        label=['Arc → melon slice','弧线变成西瓜']
        paint(body,red)
        paint(trace(ribbon(.18).reverse(),trace(raw)),milk,null)
        paint(trace(ribbon(.115).reverse(),trace(raw)),sea,null)
        for(const i of [11,14,17,21,45,49,53]){
          const p=ribbon(i%2?.48:.72)[i]
          oval(p.x,p.y,h*.028,pen,h*.056,null)
        }
      }
      g.restore()
      if(style===0){
        const r=h*.15
        poly('#946238',[-r*.26,-r*1.45,r*.74,-r*1.66,r*1.5,r*1.05,r*.26,r*1.05],pen,ink*.72)
      }
      if(style===1) {
        const r=h*.25,x=w*.69,y=mid.y+1.35*h
        poly(gold,[x,y-r,x+.32*r,y-.31*r,x+r,y,x+.28*r,y+.33*r,x,y+r,x-.34*r,y+.31*r,x-r,y,x-.27*r,y-.32*r],pen,ink*.77)
      }
      face(mid.x,mid.y+width*.4+(h-width*.4)*(style===2?.53:.42),(h-width*.4)*.74)
    }
    if(kind==='wave'){
      const radius=max(12,min(42,w*.135))
      const spine=trace(raw)
      const head=line[64]
      const t=line[59],dir=Math.atan2(head.y-t.y,head.x-t.x)
      const r=radius*1.27
      let best=-Infinity,x,y
      for(let n=0;n<20;n++){
        const angle=dir+n*PI/10,xx=w+r*.92*cos(angle),yy=r*.92*sin(angle)
        const X=a.x+u*xx-v*side*yy,Y=a.y+v*xx+u*side*yy
        const gap=min(...line.slice(0,57).map(p=>distance(p,point(xx,yy))))
        const score=min(X,480-X,Y,320-Y,r*1.5)+min(gap,r*1.7)+r*.3*cos(angle-dir)
        if(score>best){best=score;x=xx;y=yy}
      }
      if(style===0) {
        label=['Wave → caterpillar','波浪变成毛毛虫']
        for(let i=0;i<2;i++){
          const fill=i?color:pen
          paint(spine,null,fill,radius*1.67+i*-ink*2)
          for(let j=0;j<64;j+=6){
            const p=line[j]
            oval(p.x,p.y,radius-i*ink,fill,radius-i*ink,null)
          }
        }
        for(const side of [-1,1]){
          poly(null,[x+side*r*.37,y-.71*r,x+side*r*.61,y-r*1.4])
          oval(x+side*r*.61,y-r*1.4,r*.15,red)
        }
        oval(x,y,r,color)
      } else if(style===1){
        label=['Wave → dragon','波浪变成小龙']
        for(let j=4;j<59;j+=8){
          const p=line[j]
          poly(red,[p.x-r*.5,p.y,p.x-r*.37,p.y-1.28*r,p.x+.39*r,p.y])
        }
        paint(spine,null,pen,radius*1.76)
        paint(spine,null,color,radius*1.76-ink*2)
        for(const f of [-1,1])poly(gold,[x+f*r*.15,y-r*.72,x+f*r*.94,y-1.54*r,x+f*r*.75,y-r*.34])
        oval(x,y,r*1.15,color,r)
      } else {
        label=['Wave → comet','波浪变成流星']
        paint(spine,null,pen,radius*1.67)
        paint(spine,null,color,radius*1.67-ink*2)
        paint(spine,null,gold,radius*.99)
        const star=[]
        for(let i=0;i<10;i++){
          const a=i*PI/5-PI/2,d=i%2?r*.74:r*1.35
          star.push(x+d*cos(a),y+d*sin(a))
        }
        poly(gold,star)
      }
      face(x,y-r*.14,r*.93)
    }
    c.save()
    c.globalCompositeOperation='destination-over'
    c.drawImage(layer,0,0,480,320)
    c.restore()
    return label
  }
  window.StrokeRunner={draw}
})()
