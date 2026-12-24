/* Renderer retained for saved v1.0.1 race poses and athlete artwork. */
(() => {
  'use strict'

  const tau = 2 * Math.PI
  const paper = '#fff9ec', pen = '#2b2130', pink = '#fa6661'
  const clamp = (x,lo,hi) => Math.max(lo, Math.min(hi,x))
  const styles = [
    ['#ffcf37', '#ffe693', '#ffd368', '#a3dfff', '#ffcf42', '#ffdc78'],
    ['#9aa5ff', '#ffa799', '#ffaac5', '#a9b0ff', '#a6ddea', '#c2aaff'],
    ['#97dfbc', '#b4df91', '#ffad80', '#94e2cc', '#ffdf76', '#ffd980']
  ]

  // Measure the ink actually left after erasing. A summed-area table makes it
  // cheap to try many eye and mouth placements without tracing raw strokes.
  function scan(bounds) {
    const {x,y,w,h,data,stride}=bounds
    const left=Math.floor(x/2), top=Math.floor(y/2)
    const right=Math.ceil((x+w)/2), bottom=Math.ceil((y+h)/2)
    const rows=new Int32Array(481*321)
    for(let j=top;j<bottom;j++) {
      let row=0
      for(let i=0;i<480;i++) {
        const k=8*(j*stride+i)
        if(data[k+3]>50)row++
        rows[(j+1)*481+i+1]=rows[j*481+i+1]+row
      }
    }
    function area(x,y) {
      const i=clamp(Math.round(x),0,480),j=clamp(Math.round(y),0,bottom)
      return rows[j*481+i]
    }
    function coverage(x,y,rx,ry) {
      const n=area(x+rx,y+ry)-area(x+rx,y-ry)-area(x-rx,y+ry)+area(x-rx,y-ry)
      return n/(4*rx*ry)
    }
    return {left,top,right,bottom,cx:(left+right)/2,cy:(top+bottom)/2,
      w:right-left,h:bottom-top,coverage,
      occupied(i,j){return data[8*(j*stride+i)+3]>50}}
  }

  // If the artist already drew two little dark eyes, keep their expression.
  function eyePair(ink,box,u) {
    const dots=[]
    for(const line of ink) {
      if(line[0]!==0)continue
      let l=480,t=320,r=0,b=0
      for(let k=2;k<line.length;k+=2) {
        l=Math.min(l,line[k]); r=Math.max(r,line[k])
        t=Math.min(t,line[k+1]); b=Math.max(b,line[k+1])
      }
      if(r-l>u*.21||b-t>u*.26)continue
      const x=(l+r)/2,y=(t+b)/2
      if(!box.coverage(x,y,5,6))continue
      for(const d of dots) {
        const dx=Math.abs(x-d.x),dy=Math.abs(y-d.y)
        if(dx>u*.18 && dx<u*.95 && dy<dx*.37) {
          return {x:(d.x+x)/2, y:(d.y+y)/2, gap:dx, drawn:true}
        }
      }
      dots.push({x,y})
    }
    return null
  }

  function locate(box,u,ink) {
    const eyes=eyePair(ink,box,u)
    if(eyes)return eyes
    let best=Infinity, spot
    const filled=box.coverage(box.cx,box.cy,box.w/2,box.h/2)>.53
    const tx=box.cx+Math.min(box.w*.25,u*.4),ty=box.cy+Math.min(box.h*.045,u*.1)
    for(let j=-5;j<=10;j++) for(let i=-8;i<=9;i++) {
      const x=clamp(tx+i*u*.093,u*.68,480-u*.68)
      const y=clamp(ty+j*u*.097,u*.53,320-u*.79)
      const inkAt=(dx,dy,w,h)=>box.coverage(x+u*dx,y+u*dy,u*w,u*h)
      const overlap=inkAt(-.24,0,.168,.18)+inkAt(.24,-.04,.168,.18)+inkAt(0,.29,.17,.11)
      const distance=((x-tx)**2+(y-ty)**2)/(u*u)
      const cost=distance+overlap*(filled ? .012 : 1.43)+Math.max(0,ty-y)*.34/u
      if(cost<best){best=cost;spot={x,y,drawn:false}}
    }
    return spot
  }

  // A soft envelope follows the outer scribbles. The disk around the face
  // gives even a dot or a single horizontal stroke a usable torso.
  function envelope(box,face,u,style) {
    const cx=clamp((box.cx+face.x)*.5,18,462)
    const cy=clamp((box.cy+face.y+u*.12)*.5,18,302)
    const n=80, rays=new Float32Array(n), step=tau/n
    function sample(x,y) {
      const dx=x-cx,dy=y-cy
      const k=(Math.round(Math.atan2(dy,dx)/step)+n)%n
      rays[k]=Math.max(rays[k],Math.sqrt(dx*dx+dy*dy))
    }
    for(let y=box.top;y<box.bottom;y+=2)for(let x=box.left;x<box.right;x+=2) {
      if(box.occupied(x,y))sample(x,y)
    }
    for(let i=0;i<n;i++) {
      const a=step*i
      sample(face.x+u*.56*Math.cos(a),face.y+u*(.13+.45*Math.sin(a)))
      sample(box.cx+Math.cos(a)*Math.max(u*.62,box.w*.43),
        box.cy+Math.sin(a)*Math.max(u*.57,box.h*.42))
    }
    const points=[]
    for(let i=0;i<n;i++) {
      const a=i*step
      let r=0
      for(let j=-12;j<=12;j++) {
        r=Math.max(r,rays[(i+n+j)%n]*(1-j*j*.0067))
      }
      const wave=style===2 ? (.1+.082*Math.cos(9*a+.3)) : .042*Math.cos(3*a-.7)+.021*Math.cos(5*a)
      r+=u*(.206+wave)
      // Taper padding at the paper edge instead of clipping the whole silhouette.
      const fit=(p,d,limit)=>{
        const room=d<0?p:limit-p
        const taper=Math.min(44,room*.7)
        if(Math.abs(d)<room-4-taper)return p+d
        return p+Math.sign(d)*(room-4-taper*Math.exp(-(Math.abs(d)-room+4+taper)/taper))
      }
      points.push({x:fit(cx,r*Math.cos(a),480),y:fit(cy,r*Math.sin(a),320)})
    }
    const curve=new Path2D()
    for(let i=0;i<=n;i++) {
      const p=points[i%n],q=points[(i+1)%n]
      const x=(p.x+q.x)/2,y=(p.y+q.y)/2
      if(i===0)curve.moveTo(x,y)
      else curve.quadraticCurveTo(p.x,p.y,x,y)
    }
    curve.closePath()
    return {
      curve,
      top:points[60],
      earL:points[51].y<u*.38 ? points[46] : points[51],
      earR:points[69].y<u*.38 ? points[74] : points[69]
    }
  }

  function stroke(c,path,color,width) {
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke(typeof path==='string'?new Path2D(path):path)
  }
  function fill(c,path,color,width=0) {
    const p=typeof path==='string'?new Path2D(path):path
    c.fillStyle=color
    c.fill(p)
    if(width)stroke(c,p,pen,width)
  }
  function oval(c,x,y,w,h,color,edge=0,angle=0) {
    const p=new Path2D()
    p.ellipse(x,y,w,h,angle,0,tau)
    fill(c,p,color,edge)
  }
  function blush(c) {
    for(const side of [-1,1]) {
      c.save()
      c.translate(39*side,22)
      stroke(c,'M-11 1 Q-3 -9 -4 -4 L-9 5 L3 -5 L-2 6 L9 -3 L6 3',pink,3)
      c.restore()
    }
  }
  function expression(c,face,u,style,box) {
    c.save()
    c.translate(face.x,face.y)
    c.scale(u/100,u/100)
    if(face.drawn) {
      if(box.coverage(face.x,face.y+u*.29,u*.23,u*.17)<.018)
        stroke(c,style===0?'M-10 20 Q1 37 11 19':'M-8 24 L7 23',pen,3.6)
      blush(c)
      c.restore()
      return
    }
    c.rotate(style===1?.064:-.076)
    for(const side of [-1,1]) {
      const x=side*23,y=side*-.9
      if(style===1 && side===-1) {
        stroke(c,'M-34 -9 L-14 0 L-35 6',pen,5)
        continue
      }
      const w=style===2 ? 18 : side===1 ? 13 : 16
      const h=style===2 ? 18 : side===1 ? 17 : 19
      oval(c,x,y,w,h,paper,3.8,side*.15)
      const dx=style===2?-3:4
      oval(c,x+dx,y-1,5,style===1?8:6,pen)
      oval(c,x+dx+1.3,y-3,1.5,1.6,'#fff')
    }
    if(style===0) {
      fill(c,'M-16 21 Q0 26 17 19 C17 46 -11 51 -16 21Z','#65303a',3.6)
      fill(c,'M-9 34 Q1 27 12 31 Q2 46 -9 34Z','#ff7773')
    } else if(style===1) {
      stroke(c,'M-17 22 Q-12 37 0 22 Q12 38 17 20',pen,4)
      fill(c,'M-5 15 L6 14 L1 20Z',pen,1.5)
    } else {
      oval(c,0,32,9,12,'#792d3a',3.5,.38)
      oval(c,-1,37,5,3,'#ff7168')
      stroke(c,'M-35 -22 Q-29 -31 -19 -28 M15 -26 Q29 -33 36 -24',pen,3)
    }
    blush(c)
    c.restore()
  }
  function tuft(c,top,u,style) {
    c.save()
    const scale=Math.min(u/100,(top.y-2)/53)
    if(scale>.38) {
      c.translate(clamp(top.x,38*scale,480-40*scale),top.y+3)
      c.scale(scale,scale)
      if(style===0) {
        stroke(c,'M1 0 Q7 -14 0 -25',pen,4)
        fill(c,'M1 -22 Q-32 -17 -34 -46 Q-6 -49 1 -22Z','#52c4a1',3.5)
        fill(c,'M3 -21 Q6 -46 35 -42 Q34 -15 3 -21Z','#9bdb64',3.5)
        stroke(c,'M-12 -33 L-2 -25 M9 -25 L19 -31','#4a8056',2.3)
      } else {
        stroke(c,'M-2 0 C-21 -14 11 -40 14 -26 C19 -8 -31 -19 -23 -38 Q-19 -46 -10 -46',pen,4.5)
      }
    }
    c.restore()
  }
  function ear(c,p,side,u,color) {
    c.save()
    const s=Math.min(u/100,(p.y-3)/56,(side===1?477-p.x:p.x-3)/45)
    if(s>.2){
      c.translate(p.x,p.y);c.scale(s*side,s)
      fill(c,'M-4 0 L27 -35 L28 8Z','#ff8588')
      fill(c,'M-24 0 Q26 -61 36 -48 Q45 -25 35 25 L10 18Z',color,4)
    }
    c.restore()
  }

  function draw(c,bounds,ink,style,base) {
    const box=scan(bounds)
    const first=ink.find(line=>line[0]>0)
    const color=styles[style][first?.[0]||0]
    const u=clamp(Math.max(box.w,box.h)*.36+28,77,132)
    const face=base ? {x:box.cx,y:box.cy} : locate(box,u,ink)
    const {curve,top,earL,earR}=envelope(box,face,u,style)
    const edge=clamp(u*.045,3.5,5.6)
    c.save()
    c.globalCompositeOperation='destination-over'
    // Draw behind the actual pixels, including any edges the artist erased.
    stroke(c,curve,pen,edge)
    c.save()
    c.clip(curve)
    c.translate(-u*.07,-u*.109)
    fill(c,curve,color)
    c.restore()
    fill(c,curve,'#c78767')
    // Accessories sit behind the cut edge too, leaving existing details intact.
    if(style===1) {
      ear(c,earL,-1,u,color)
      ear(c,earR,1,u,color)
    } else tuft(c,top,u,style)
    c.restore()
    if(!base)expression(c,face,u,style,box)
  }

  window.ClassicFinish={draw,count:styles.length}
})()
