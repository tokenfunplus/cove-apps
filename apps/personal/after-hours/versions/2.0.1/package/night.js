'use strict'
const night=(()=>{
 const tau=Math.PI*2,sin=Math.sin,cos=Math.cos
 const config=[
 {lamp:[212,393],steam:[213,569],sky:[302,22,1544,220],water:[590,814,465,556],moon:[672,75],pet:[1519,596]},
 {lamp:[66,395],steam:[193,569],sky:[195,0,1530,258],water:[912,1047,310,588],moon:[978,100],pet:[1497,545]},
 {lamp:[181,556],steam:[127,645],sky:[922,55,1344,158],water:[880,1145,469,621],moon:[676,312],pet:[1557,637]},
 {lamp:[154,279],steam:[158,551],sky:[486,0,1450,164],water:[1067,1244,412,494],moon:[1134,266],pet:[1461,535]},
 {lamp:[132,421],steam:[171,580],sky:[339,34,1225,207],water:[430,660,381,485],moon:[623,285],pet:[1491,602]}]
 const flags=[[874,255],[950,254],[1008,251],[1088,300],[1150,97],[1150,196],[1315,249],[1450,233],[333,291]]
 const fairylights=[[241,25],[294,9],[337,28],[383,20],[1362,15],[1402,34],[1446,40],[1485,34],[1523,19]]
 const motes=Array.from({length:375},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
 const gradient=['255,172,65','255,42,49','93,204,255','255,117,203','255,244,194'].map(rgb=>{
  const el=document.createElement('canvas');el.width=el.height=144
  const c=el.getContext('2d'),f=c.createRadialGradient(72,72,0,72,72,72)
  for(const [pos,a] of [[0,1],[.1,.77],[.25,.34],[.55,.09],[1,0]])f.addColorStop(pos,'rgba('+rgb+','+a+')')
  c.fillStyle=f;c.fillRect(0,0,144,144);return el
 })
 // Manual window masks exclude the foreground flowers, lamp shades and books.
 const paths=[
  'M335 0H1638V235L1593 275L1559 243L1548 285L1514 320L1478 351L1460 395H1410L1383 587H265V562H170V582H100V438Q200 453 330 400Q326 319 242 310L219 246L171 216L124 252L102 243L115 206L145 211L168 164L209 211L227 137L249 141L258 107L316 78Z',
  'M336 0H1556L1548 73L1582 129L1516 163L1485 202L1433 226L1403 306L1447 347L1442 386L1488 364L1521 409L1516 448Q1437 415 1412 521L1392 550L1404 606H258V581H132V605H103V469L184 449Q183 331 104 317V205L195 204L184 141L161 148L193 98L188 47Z',
  'M160 44H1547L1514 97L1550 175L1519 235L1559 293L1531 338L1490 440L1474 521L1449 581L1417 597L1438 629H282V586Q286 482 170 478L146 452L132 264L155 193L88 210L109 80Z',
  'M205 0H1418L1440 24L1497 85L1549 79L1617 227V343L1511 361L1494 473H1387L1374 575L1349 581L1340 596H223V553H121L118 481L131 351L149 325L270 261Q265 190 176 166L147 96L195 78Z',
  'M477 0H1652L1631 34L1546 101L1430 174L1499 213L1372 273L1498 260L1540 326L1495 370L1431 412L1439 477L1461 535L1410 560L1397 604H224V576H121V600H90V500L117 451L241 437L209 349L166 329L206 262L128 219L263 135L329 138Z'
 ].map(d=>new Path2D(d))
 let canvas,c,raf,then=0,current=-1,visual=-1,clickAt=0,transition=0
 function glow(x,y,r,id,alpha){
  c.globalAlpha=lim(alpha,0,1);c.drawImage(gradient[id],x-r,y-r,r*2,r*2)
 }
 function point(x,y,r,color,a){
  c.fillStyle=color;c.globalAlpha=lim(a,0,1);c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function steam([x,y],t,s=1){
  c.lineCap='round'
  for(let j=0;j<3;j++)for(let k=0;k<15;k++){
   let q=(k/15+t*.24+j*.31)%1,z=t*.82-q*4.1+j*2.1
   const xp=u=>x+(sin(z+u*.24)+sin(j+u*.83)*.42)*(6+u*18)*s
   let u=q+.067;c.beginPath();c.moveTo(xp(q),y-q*106*s)
   c.quadraticCurveTo(xp(u)+sin(z-.25),y-u*100*s,xp(u)-cos(z)*3*s,y-u*106*s)
   c.globalAlpha=.091*Math.pow(sin(q*Math.PI),1.3);c.strokeStyle='#ffe6d2';c.lineWidth=(2+12*q)*s;c.stroke()
  }
 }
 function sky([left,top,r,b],t){
  for(let i=0;i<92;i++){
   const [u,v,w,n]=motes[i],x=left+(r-left)*u,y=top+(b-top)*v
   const a=.5+.48*cos(n*15+t*(.8+w))
   point(x,y,.45+w*.93,'#fcf4da',a)
   if(w>.9)glow(x,y,11,2,a*.84)
  }
  const f=(t+4)%23/1.22
  if(f<1){
   const x=left+(r-left)*(.83-f*.39),y=top+24+f*104
   const paint=c.createLinearGradient(x,y,x+127,y-40);paint.addColorStop(0,'#ffefc0');paint.addColorStop(1,'#b1d5ff00')
   c.globalAlpha=Math.sin(f*Math.PI)**1.3;c.strokeStyle=paint;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+127,y-40);c.stroke()
   glow(x,y,13,4,sin(f*Math.PI))
  }
 }
 function shimmer([x1,x2,y1,y2],t,j){
  for(let i=0;i<136;i++){
   let [u,v,w,n]=motes[i]
   const a=sin(t*(1.5+2*w)+n*16)**8
   if(a<.13)continue
   let x=x1+u*(x2-x1)+sin(t*1.7+w)*4,y=y1+(y2-y1)*v
   if(!j&&y<488&&x>731)continue
   c.globalAlpha=a*(.16+.43*w)
   c.fillStyle=(j===1||j===4)?'#cdedff':i%2?'#ff9151':'#ffb8de'
   c.fillRect(x,y,2+v*7,.55+w*1.2)
  }
 }
 function draw(t){
  const j=visual,l=config[j],lum=1-S.dimmer*.72,beat=Math.min(.36,air.peak()+studio.meter()*.23)
  c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);c.scale(canvas.width/1672,canvas.height/941)
  c.globalCompositeOperation='screen'
  if(j!==4)sky(l.sky,t)
  glow(...l.moon,j===3?166:195,[0,2,0,3,4][j],.26+.076*sin(t*.8)+beat*.36)
  shimmer(l.water,t,j)
  if(j===0){
   flags.forEach(([x,y],i)=>glow(x,y,15,1,.05+.78*Math.max(0,sin(t*2.21+i%4))**6))
   glow(1152,314,102,0,.28+.08*sin(t*1.15))
   for(let i=0;i<9;i++){const q=((i%2?1:-1)*t*.077+i*.27+10000)%1;glow(603+q*335,463-q*12-7*sin(q*3.14)+i%2*3,6,i%2?1:4,.9)}
  }else if(j===1){
   const a=cos(t*.9);c.save();c.beginPath();c.moveTo(1354,317);c.lineTo(1354+a*520,296);c.lineTo(1354+a*520,357);c.closePath();c.clip()
   glow(1354,317,529,4,.25*Math.abs(a));c.restore()
   glow(1354,317,62,4,.28+Math.max(0,-sin(t*.9))**17*.72)
  }else if(j===2){
   fairylights.forEach(([x,y],i)=>glow(x,y,25,0,.56+.24*sin(t*1.42+i*.62)))
   for(let [x,y] of [[627,303],[683,325],[727,342],[759,356]])glow(x,y,80,1,.38+.08*sin(t*2.2+x)+beat*.47)
   steam([1410,448],t,.92)
  }else if(j===3){
   for(let i=0;i<48;i++){
    const a=i*tau/48,k=sin(a*4-t*1.66)
    if(k>0)glow(1134+96*cos(a),267+101*sin(a),14,3,k*.83)
   }
   for(let i=0;i<22;i++){
    const q=(1000+(i%2?-1:1)*t*(.115+i*.0017)+i*.176)%1
    const x=245+q*q*945,y=409+q*78+q*q*94+10*(i%2)
    glow(x,y,8,i%2?1:4,.65)
   }
  }
  room.windowLight(c,t,glow)
  glow(...l.lamp,264,0,(.48+.04*sin(t*1.3)+.017*sin(7.1*t)+beat*.27)*lum)
  for(let i=0;i<32;i++){
   const [u,v,w]=motes[i]
   point(l.lamp[0]+(u-.5)*290+sin(t+i)*9,l.lamp[1]+(v*291+t*9)%291-90,.6+w,'#ffdbae',(.17+.17*cos(t*1.8+i))*lum)
  }
  steam(l.steam,t,room.teacup(t))
  room.desk(c,t,glow)
  let pop=t-clickAt
  if(clickAt&&pop>=0&&pop<2.2&&S.motion&&!reduced.matches){
   const [x,y]=l.pet
   for(let i=0;i<3;i++){
    let q=pop*.52-.16*i
    if(q<0||q>1)continue
    c.globalAlpha=Math.sin(q*3.14);c.fillStyle='#ffe7bc';c.font='bold 29px Georgia';c.fillText(i===1?'♫':'♪',x+sin(q*6+i)*21-65*i/3,y-64-q*122)
   }
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 function loop(ms){
  raf=requestAnimationFrame(loop)
  if(document.hidden||visual<0||ms-then<($('#box').open?108:33))return
  if(reduced.matches||!S.motion){if(then!==-1&&ms-then<60000)return;draw(2700)}else draw(ms*.001)
  then=ms
 }
 function show(j,force=false){
  if(!force&&current===j)return
  current=j
  const b=$('#vista'),l=config[j]
  const img=new Image()
  const generation=++transition
  img.alt='';img.className='land'
  img.onload=()=>{
   if(generation!==transition)return
   const old=b.querySelectorAll('img')
   b.insertBefore(img,canvas)
   visual=j;then=-1;clickAt=0
   if(!reduced.matches&&S.motion&&old.length){
    img.animate([{opacity:0},{opacity:1}],{duration:920,easing:'ease-in-out'})
    canvas.animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease-in'})
   }
   setTimeout(()=>old.forEach(el=>el.remove()),970)
   room.mount(j,l,img,paths[j])
  }
  img.src='city'+j+'.webp'
 }
 return {
  resize(){
   if(!canvas)return
   const width=lim(Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.45)/64)*64,720,1664)
   if(width!==canvas.width){canvas.width=width;canvas.height=Math.round(width*941/1672);then=-1}
  },
  mount(j){cancelAnimationFrame(raf);current=visual=-1;clickAt=0;canvas=$('#weather');c=canvas.getContext('2d');show(j,true);raf=requestAnimationFrame(loop)},
  show,still(){then=-1},
  play(){clickAt=performance.now()/1000;const f=[[440,554,659],[392,493,587],[349,440,523],[293,369,554],[523,659,784]][current];f.forEach((n,i)=>air.bell(n,i*.16))}
 }
})()

function centerView(){
 const w=$('#pan');if(w){w.scrollLeft=(w.scrollWidth-w.clientWidth)/2;room.layout();night.resize();night.still()}
}
function bindPan(){
 const w=$('#pan')
 let drag=null
 w.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||w.scrollWidth<=w.clientWidth||e.target.closest('button'))return
  drag=w.scrollLeft+e.clientX;w.setPointerCapture(e.pointerId)
 }
 w.onpointermove=e=>{if(drag!=null)w.scrollLeft=drag-e.clientX}
 w.onlostpointercapture=()=>drag=null
 centerView()
}
window.addEventListener('resize',centerView)

