'use strict';
const View=(()=>{
const el=id=>document.getElementById(id)
const stage=el('stage'),sky=el('sky').getContext('2d'),c=el('effects').getContext('2d')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const tau=Math.PI*2,wave=Math.sin,cos=Math.cos,rand=Math.random
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=v=>clip(v)**2*(3-2*clip(v))
let scene=-1,mode=0,requested=0,phase='seat',sceneReady=false,generation=0,prior=null
let width=0,height=0,bounds=[0,1672],span=1672,cupX=452,cupScale=1
let t=0,progress=0,lit=-1,wind=.42,rain=.6,lightPeriod=-1,season=0,soft=1,humid=0
let queued=-1,frame=0,previous=0,lastTime=0,active=true
const times=towns.map(()=>0)
const period=()=>{
 const now=new Date(),h=now.getHours(),u=timeOfDay(now)
 return u>.9?3:h<11?0:u>.12?2:1
}
function timeOfDay(now){
 const h=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600
 const dayLength=-1.24*cos((now.getMonth()+.3)*tau/12)
 const sunrise=6.1-dayLength*.7,sunset=17.75+dayLength
 const natural=1-ease((h-sunrise+1.1)/2.1)+ease((h-sunset+1.2)/2.35)
 if(opt.sun===0)return natural
 if(opt.sun===4)return phase==='work'&&state.mins?ease((progress-.22)/.76):phase==='receipt'||phase==='rest'?1:0
 return [0,0,.51,1][opt.sun]
}
const glasses=new Image()
glasses.onload=redraw
glasses.src='art/drinks.webp'
function fit(){
 width=el('world').clientWidth;height=el('world').clientHeight
 if(!width||!height||scene<0)return
 const factor=Math.max(width/1672,height/941)
 span=width/factor
 const left=(1672-span)*[.31,.62,.91,.85,.911,.54][scene]
 const hScale=Math.max(height/941,factor*.87),top=Math.min(0,height-941*hScale)
 bounds=[left,left+span]
 Object.assign(stage.style,{width:1672*factor+'px',height:941*hScale+'px',left:-left*factor+'px',top:top+'px'})
 cupScale=Math.min(1,span/956,1.12*height/(941*factor))
 cupX=left+span*(span<1000?.232:.272)
 const cold=state.drink===0||state.drink===5
 const w=(cold?202:246)*cupScale*factor,h=(cold?305:201)*cupScale*hScale
 Object.assign(el('order').style,{left:(cupX-left)*factor-w*.5+'px',width:w+'px',height:h+'px',top:top+841*hScale-h+'px'})
 const dpr=Math.min(devicePixelRatio||1,2)
 sky.canvas.width=Math.round(width*dpr);sky.canvas.height=Math.round(height*dpr)
 sky.setTransform(dpr,0,0,dpr,0,0)
 redraw()
}
function load(src){
 const im=new Image();im.crossOrigin='anonymous'
 im.src='art/'+src+'.webp'
 return im.decode().then(()=>im)
}
async function place(s){
 if(queued===s)return
 queued=s
 const id=++generation
 let dayImg,duskImg,nightImg
 try{[dayImg,duskImg,nightImg]=await Promise.all([load(towns[s]),load(towns[s]+'-dusk'),load(towns[s]+'-night')])}
 catch{if(id===generation){queued=-1;toast(W().artError)};return}
 if(id!==generation)return
 queued=-1
 // Take a short-lived composite so a view change never flashes an empty room.
 if(sceneReady&&mode!==2){
  prior?.remove()
  const p=prior=document.createElement('canvas')
  p.width=1672;p.height=941
  const g=p.getContext('2d')
  g.drawImage(el('painting'),0,0);g.globalAlpha=+el('dusk').style.opacity;g.drawImage(el('dusk'),0,0);g.globalAlpha=+el('evening').style.opacity;g.drawImage(el('evening'),0,0);g.globalAlpha=1;g.drawImage(c.canvas,0,0)
  Object.assign(p.style,{position:'absolute',pointerEvents:'none',width:stage.style.width,height:stage.style.height,left:stage.style.left,top:stage.style.top})
  el('shade').before(p)
  p.animate([{opacity:1},{opacity:0}],{duration:820,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>p.remove()
 }
 scene=s;sceneReady=true;t=times[s];previous=0
 if(scene===0&&!hasMask)prepareGrasses(dayImg)
 duskImg.id='dusk';duskImg.alt='';el('dusk').replaceWith(duskImg);dayImg.id='painting';nightImg.id='evening';dayImg.alt='';nightImg.alt=''
 el('painting').replaceWith(dayImg);el('evening').replaceWith(nightImg)
 lit=timeOfDay(new Date());nightImg.style.opacity=String(lit)
 fit();draw(0)
}
function draw(dt){
 if(!width||scene<0||!sceneReady)return
 const date=new Date(),target=timeOfDay(date),hour=period()
 if(hour!==lightPeriod){lightPeriod=hour;windowLabel(hour)}
 season=opt.season?opt.season-1:Math.floor((date.getMonth()+10)%12/3)
 lit=mode===2||lit<0?target:lit+clip(target-lit,-dt*.52,dt*.52)
 const opacity=ease((lit-.51)/.49).toFixed(4)
 const amber=ease(lit/.51).toFixed(4)
 if(+el('dusk').style.opacity!==+amber)el('dusk').style.opacity=amber
 if(+el('evening').style.opacity!==+opacity)el('evening').style.opacity=opacity
 const air=opt.weather===1?.05:opt.weather===2?.96:clip(.43+.21*wave(t*.11+scene)+.19*wave(t*.369+2)+.17*wave(t*.037)+.09*wave(t*1.2))
 soft=phase==='work'?.66:1
 wind=air*(mode===1?.45:1);rain=opt.weather===1?0:opt.weather===2?1:ease(.42+.5*cos(t*.019)+.28*wave(.082*t))
 const wet=scene===1?rain:scene===3?.6:scene===2?.04:0
 humid+=clip(wet-humid,-dt*.009,dt*.05)
 Radio.weather(wind,wet)
 c.clearRect(0,0,1672,941)
 c.save()
 landscape(dt)
 daylight(dt)
 cup(dt)
 Keepsakes.draw(c,{t,dt,dark:lit,wind,scene,motion:mode,phase,stats,season,cat:opt.cat,desk:opt.desk,flower:true,bounds,requestPaint:redraw})
 c.restore()
 if(scene===0||scene===5)bell(t,dt)
 else sky.clearRect(0,0,width,height)
}
function render(now){
 frame=0
 if(document.hidden||!active||!sceneReady)return
 const interval=mode===1?100:phase==='work'||width<580?54:38
 if(!previous||now-previous>=interval||mode===2){
  const dt=mode===2?0:previous?Math.min(.14,(now-previous)/1000):1/30
  previous=now
  if(mode!==2){t+=dt;times[scene]=t}
  draw(dt)
 }
 if(mode!==2)frame=requestAnimationFrame(render)
}
function redraw(){
 previous=0
 if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(render)
}
function resume(){
 mode=reduce.matches?2:requested
 document.body.dataset.motion=mode
 if(!document.hidden&&active)redraw()
 else{cancelAnimationFrame(frame);frame=0}
}
function change(s,m,p){
 requested=m;phase=p
 if(s!==scene||!sceneReady)place(s)
 else{if(queued!==-1){generation++;queued=-1}fit()}
 resume()
}
change.period=period
change.progress=value=>{
 if(Math.abs(progress-value)>.00001){progress=value;if(mode===2&&Date.now()-lastTime>900){redraw();lastTime=Date.now()}}
}
el('world').parentElement.addEventListener('click',event=>{
 if(event.target.closest('button')||mode!==0||event.detail===0)return
 const x=event.clientX/width,y=event.clientY/height
 if((scene===0||scene===5)&&Math.abs(x-(width<560?.83:width<900?.707:.753))<.065&&y<.44){
   velocity+=.55;chimeKick=t+.15
 }else if(x>.56&&x<.96&&y>.62&&y<.91&&opt.cat===1){
   Radio.event('cat',.46,.6)
 }
})
document.addEventListener('visibilitychange',resume)
reduce.addEventListener?.('change',resume)
new ResizeObserver(fit).observe(el('world'))
if(globalThis.IntersectionObserver)new IntersectionObserver(rows=>{active=rows[0].isIntersecting;resume()}).observe(el('world'))
setInterval(()=>{if(mode===2)redraw()},45000)

function stroke(ctx,d,s,w=1){ctx.lineWidth=w;ctx.strokeStyle=s;ctx.stroke(new Path2D(d))}
function fill(ctx,d,s){ctx.fillStyle=s;ctx.fill(new Path2D(d))}
function gradient(ctx,x,y,x2,y2,pairs){
  const g=ctx.createLinearGradient(x,y,x2,y2);
  pairs.forEach(([t,color])=>g.addColorStop(t,color));
  return g;
}
function trainCar(second){
  const sheet=document.createElement('canvas');
  sheet.width=770;sheet.height=330;
  const g=sheet.getContext('2d');g.scale(2,2);g.translate(5,1);
  if(second){g.translate(362,0);g.scale(-1,1)}
  const block=(x,y,w,h,a,r=0)=>{g.fillStyle=a;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  const line=(d,a,w=1)=>stroke(g,d,a,w);
  const shape=(d,a)=>fill(g,d,a);
  const hull=gradient(g,0,43,0,141,[[0,'#6f6663'],[.06,'#ecead4'],[.1,'#fbf4ce'],[.48,'#ebdcb3'],[.505,'#fff2ce'],[.51,'#458d7b'],[.68,'#237862'],[.92,'#1e5849'],[1,'#123436']]);
  const under=gradient(g,20,118,310,160,[[0,'#19232b'],[.46,'#4c494a'],[1,'#262f2d']]);
  const glass=gradient(g,0,57,0,89,[[0,'#213b4b'],[.53,'#4c7186'],[.8,'#7cabb2'],[1,'#364450']]);
  const roof=gradient(g,0,27,0,48,[[0,'#fff6d7'],[.38,'#596473'],[.52,'#3f4c5a'],[.62,'#afb1a9'],[1,'#293a46']]);
  g.lineJoin='round';
  block(5,127,361,11,'#222934',4);block(357,57,12,74,'#334044',3);
  for(let i=0;i<4;i++)block(359+i*2.7,59,1,70,'#707578');
  block(73,133,218,15,under,2);
  for(let i=0;i<9;i++){block(90+20*i,132,16,13,'#272b35');block(90+20*i,134,15,1.5,'#656466')}
  for(let x of [65,288]){
    for(let w of [x-17,x+17]){
      for(let [size,color] of [[12,'#161c27'],[9,'#656262'],[7,'#282d35'],[3,'#9a9681']]){
        g.fillStyle=color;g.beginPath();g.arc(w,144,size,0,Math.PI*2);g.fill();
      }
    }
    block(x-31,132,62,10,under,3);block(x-24,140,48,5,'#383f3e',2);
    block(x-8,138,16,11,'#252b30',2);block(x-6,139,12,2,'#91836a');
  }
  block(36,36,314,15,roof,7);
  for(let x of [51,110,258,305]){
    block(x,29,39,10,roof,3);block(x+2,30,34,1,'#fcf5df');
    for(let j=0;j<6;j++)block(x+6+j*4,33,2,4,'#262f3e');
  }
  if(!second){
    line('M173 35L203 16 172 2H186L216 17 189 36M164 2H194M164 36H221','#162a36',2);
    line('M175 33L204 16 175 3M165 1H195','#ffc966',.8);
  }
  const body='M3 121L5 87 13 53Q16 40 31 40L349 41Q359 43 359 51V126Q359 131 353 131H18Q3 131 3 121Z';
  shape(body,hull);line(body,'#2e4143',1.6);
  line('M14 52Q20 44 34 44H354','#fff9d6',2);
  line('M48 50H357M13 52H46','#587560',2.6);
  line('M7 104H358M52 106H358','#eac576',1.9);
  line('M8 126H358','#1d2a30',3);
  for(let i=0;i<10;i++){
    const x=53+30*i,door=[1,7].includes(i);
    if(door){
      block(x-1,54,29,71,'#455953',2);
      block(x,55,27,68,hull,2);
      line('M'+(x+13)+' 55v69','#304443',1.2);
      for(let n of [x+2,x+15]){block(n,60,10,29,'#182f39',1.3);block(n+1,61,8,26,glass,1.4)}
      block(x,119,27,3,'#afad94');
      continue;
    }
    block(x,57,26,33,'#292f31',2); block(x+1.6,58,23,30,glass,1.8);
    block(x+2,58,22,1.6,'#0f212c');block(x+1,75,23,1,'#c5d5c7');
    if(i%3!==0){
      g.fillStyle='#253342ae'; g.beginPath();g.arc(x+9,79,3.7,0,6.3);g.fill();
      block(x+3,82,14,6,'#25334299',3)
    }
    shape('M'+(x+12)+' 59h8l-12 27h-6Z','#d5faff40');
    block(x,91,26,1,'#fff0bc');block(x,96,26,1,'#93bdae66');
  }
  shape('M3 117L7 80 14 51Q18 43 31 43H47L42 129H13Q3 129 3 117','#182c314d');
  shape('M7 87L15 55H44L40 87Z','#162938');
  shape('M10 82L17 58H40L38 82Z',glass);
  line('M27 55L23 86M15 80L24 76M28 80L37 76','#26353b',1.5);
  line('M16 55H43M12 88H40','#ffedbd',1.3);
  block(20,47,20,6,'#17232b',2);block(23,49,13,2,'#dfb478');
  block(9,109,5,5,second?'#ff8a69':'#fff0a6',2);block(32,109,5,5,second?'#ff8a69':'#fff0a6',2);
  line('M46 53L42 126M52 49V123M17 132L19 145H38L41 131','#303738',1.5);
  block(11,134,16,5,'#263235');block(171,110,16,4,'#f6cc77',2);
  const shine=gradient(g,0,0,357,0,[[0,'#ffcd760d'],[.23,'#ffefae38'],[.47,'#151e4120'],[.63,'#bad8eb14'],[.8,'#ffdf8817'],[1,'#31445416']]);
  shape(body,shine);
  return sheet;
}
const engines=[trainCar(false),trainCar(true)];
const fxLayer=document.createElement('canvas')
fxLayer.width=1672;fxLayer.height=149
const rail=fxLayer.getContext('2d')
const grasses=document.createElement('canvas')
grasses.width=1672;grasses.height=149
let hasMask=false
function prepareGrasses(image){
 try{
  const g=grasses.getContext('2d',{willReadFrequently:true})
  g.drawImage(image,0,535,1672,149,0,0,1672,149)
  const color=g.getImageData(0,0,1672,149),p=color.data
  for(let i=0;i<p.length;i+=4){
   const x=(i/4)%1672,y=535+Math.floor(i/4/1672)
   let n=0
   if(y>607||x>1550||x<374)n=clip((p[i+1]-p[i+2]-4)/23)*clip((p[i]-p[i+2]+23)/31)
   if(x>1130&&x<1547&&y<654)n=0
   if((x>1549&&x<1561)||(x<305))n=1
   p[i+3]=255*n
  }
  g.putImageData(color,0,0);hasMask=true
 }catch{}
}
function halo(g,x,y,w,h,col,a){
 g.save();g.translate(x,y);g.scale(w,h)
 const k=g.createRadialGradient(0,0,0,0,0,1)
 k.addColorStop(0,col);k.addColorStop(1,col+'00')
 g.globalAlpha=clip(a);g.fillStyle=k;g.fillRect(-1,-1,2,2);g.restore()
}
let position=1118,runNext=4.5,railSpeed=0,future=0,trainDir=-1
function depart(){
 if(railSpeed===0&&position>=1700){position=1720;trainDir=-1}
 if(railSpeed===0&&position<-221){position=-226;trainDir=1}
 if(railSpeed===0)railSpeed=2
 future=0
}
function train(t,dt){
 if(mode===0){
  if(runNext&&t>runNext){runNext=0;depart()}
  if(future&&t>=future)depart()
  if(railSpeed){
   railSpeed=Math.min(180,railSpeed+dt*(railSpeed<110?47:24))
   position+=railSpeed*trainDir*dt
   if(position<-228||position>1728){
    railSpeed=0;future=t+(phase==="work"?220:85)+Math.random()*186
   }
  }
 }
 if(position<-223||position>1710)return
 rail.clearRect(0,0,1672,149)
 rail.save();rail.translate(0,-535)
 const size=.69
 for(let i=0;i<2;i++){
  const x=position+i*354*size
  rail.save();rail.translate(x,668+wave(t*11+i)*.28*clip(railSpeed/30));rail.scale(size,size)
  rail.drawImage(engines[i],0,-157,385,165)
  rail.globalCompositeOperation='source-atop'
  const glaze=gradient(rail,0,-128,0,-6,[[0,'#ffe5ac'],[.22,'#b1b5ba'],[.43,'#aeaaa5'],[.5,'#8f9ba5'],[1,'#395970']])
  rail.globalAlpha=.19;rail.fillStyle=glaze;rail.fillRect(0,-162,376,175)
  if(lit>.015){
   rail.globalAlpha=lit*.71;rail.fillStyle='#142141';rail.fillRect(-2,-166,381,176)
   rail.restore();rail.save();rail.translate(x,668);rail.scale(size,size)
   if(i===1){rail.translate(372,0);rail.scale(-1,1)}
   for(let j=0;j<10;j++){
    const cx=58+j*30
    rail.globalAlpha=lit*(j===2?.37:.7)
    rail.fillStyle='#ffdf9f'
    if(j===1||j===7){
     rail.fillRect(cx+3,-95,8,26);rail.fillRect(cx+16,-95,8,26)
    }else{
     rail.fillRect(cx+2,-97,22,16);rail.fillRect(cx+2,-80,22,12)
     rail.fillStyle='#ffcc69'
     rail.fillRect(cx+13,-96,6,14)
    }
   }
   rail.globalCompositeOperation='screen'
   halo(rail,22,-48,32,15,(i===0)===(trainDir===-1)?'#fff3c2':'#ec564a',.86*lit)
   halo(rail,206,-82,193,22,'#ffac59',.3*lit)
  }
  rail.restore()
 }
 rail.restore()
 if(hasMask){rail.globalCompositeOperation='destination-out';rail.drawImage(grasses,0,0);rail.globalCompositeOperation='source-over'}
 else {rail.clearRect(0,0,306,149);rail.clearRect(1549,0,10,149)}
 c.drawImage(fxLayer,0,535)
 if(mode===0)Radio.train((position+234-836)/810,railSpeed/180)
}

let flyAt=14+rand()*20,birdN=2
function birds(t){
 const sec=t-flyAt
 if(sec>18){flyAt=t+(phase==="work"?162:48)+rand()*209;birdN=rand()>.55?3:2;return}
 if(sec<=0||mode||lit>.83)return
 if(sec<1.2)Radio.event("bird",.67,.5);
 for(let i=0;i<birdN;i++){
  const q=sec-i*1.34
  if(q<0||q>14)continue
  const x=1498-q*80+wave(q*.89+i)*8,y=326+35*wave(q*.59+i*.32)+i*28+q*4.1
  const flap=wave(5.6*q+i)*ease(.5+wave(q*1.58+i)*.95)
  c.save();c.translate(x,y);c.rotate(.18*wave(q*1.4+i));c.scale(1-i*.17,1-i*.17);c.globalAlpha=.84*ease(q/2)*ease((14-q)/2)
  c.fillStyle=lit>.63?'#acb8d0':'#fffaf0'
  c.beginPath();c.ellipse(-.4,0,5,1.17,0,0,tau);c.fill()
  for(let d of [-1,1]){
    c.save();c.scale(d,1)
    const z=-5+4*flap,tip=1+12*flap
    fill(c,'M0 1Q6 '+z+' 9 '+z+'L17 '+tip+' Q10 '+(z-4)+' 6 '+(z-2)+'L-1 -1Z',c.fillStyle)
    c.restore()
  }
  c.restore()
 }
}

const bough=Array.from({length:28},(_,i)=>[rand()*tau,Math.sqrt(rand())*11,(i*2+Math.floor(rand()*3))%4])
let sway=.01,velocity=0,tail=.04,tailV=0,chimeKick=0,chimeNext=2.2
function bell(t,dt){
 const g=sky,unit=clip(Math.min(width/960,height/578),.61,1.44)
 g.clearRect(0,0,width,height)
 const small=width<560
 const x=width*(small?.83:width<900?.707:.753),length=(small?165:130)*unit
 if(mode!==2){
  if(t>chimeNext&&wind>.28&&!mode){
   velocity+=(rand()*.18+.18)*(rand()>.5?-1:1);chimeNext=t+(phase==="work"?75:25)+rand()*70;chimeKick=t+.21
  }
  if(chimeKick&&t>chimeKick){Radio.event("bell",.52,.56*wind+.18);chimeKick=0}
  const push=wind*(.36*wave(t*1.45)+.18*wave(t*2.9+.35)+.29*wave(t*.63))
  velocity+=(push-17*sway-1.12*velocity)*dt
  sway+=velocity*dt
  tailV+=(-7*push-12*(tail+sway)-.86*velocity-1.37*tailV)*dt
  tail+=tailV*dt
 }else{sway=0;tail=-.17}
 g.save();g.translate(x,0);g.rotate(sway)
 g.strokeStyle='#493932cf';g.lineWidth=.83;g.beginPath();g.moveTo(0,0);g.lineTo(0,length);g.stroke()
 g.translate(0,length);g.scale(unit,unit)
 const blob=g.createRadialGradient(-5,-9,2,0,0,23)
 blob.addColorStop(0,'#def6ff24');blob.addColorStop(.64,'#8ed1ee32');blob.addColorStop(.79,'#5caaca40');blob.addColorStop(.92,'#eaffffa1');blob.addColorStop(1,'#203842b3')
 g.fillStyle=blob;g.strokeStyle='#fffee5dd';g.lineWidth=1.15
 g.beginPath();g.ellipse(0,0,21,20.5,0,Math.PI*.17,Math.PI*.83,true);g.bezierCurveTo(-15,15,16,15,18,10);g.closePath();g.fill();g.stroke()
 g.fillStyle='#e8a95a';g.beginPath();g.arc(0,-20,2.4,0,tau);g.fill()
 g.save();g.rotate(tail*.36)
 g.strokeStyle='#784328';g.lineWidth=.9;g.beginPath();g.moveTo(0,-17);g.lineTo(0,25);g.stroke()
 g.fillStyle='#a26b39';g.beginPath();g.ellipse(0,12,3.2,4.3,0,0,tau);g.fill();g.restore()
 g.fillStyle='#487554';fill(g,'M-7 9Q-14 11-17 2Q-10 1-7 9M2 9Q8 0 16 1Q10 12 2 9','#477553')
 for(const [ang,r,i] of bough){
  g.fillStyle=['#3852ac','#9eb4ee','#426eca','#ecf5ff'][i];g.beginPath();g.ellipse(-5+cos(ang)*r+wave(tail)*2,2+wave(ang)*r*.72,2.3,2,ang,0,tau);g.fill()
 }
 g.lineWidth=1;g.strokeStyle='#ecffffed';g.beginPath();g.ellipse(0,11,18,3.2,0,0,tau);g.stroke()
 g.lineWidth=2.2;g.beginPath();g.arc(.5,0,16.6,3.38,4.25);g.stroke()
 g.lineWidth=1.35;g.beginPath();g.arc(.5,0,18.5,5.34,6.54);g.stroke()
 g.translate(-Math.sin(.36*tail)*30,23)
 g.rotate(tail*.54);g.fillStyle='#433827';g.beginPath();g.arc(0,1.5,1.9,0,tau);g.fill()
 const rows=[],len=49
 for(let i=0;i<=len;i++){
  const k=i/len,rot=tail*1.3+k*.26*wave(t*1.65)*wind,twist=.5*wave(t*1.3-3*k)*k*wind
  const u=-5*Math.sin(rot)*k*k+twist*3,w=7.1*cos(twist+tail*.49)
  rows.push([u-w,3+i,u+w,3+i+twist])
 }
 for(let i=0;i<len;i++){
  const a=rows[i],b=rows[i+1];g.fillStyle=i>44?'#598e9a':i>41?'#c08460':lit>.58?'#e3d4bbee':'#fff6e2ec'
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.lineTo(b[2],b[3]+.65);g.lineTo(b[0],b[1]+.65);g.closePath();g.fill()
 }
 g.restore()
}
const seeds=Array.from({length:800},()=>[rand(),rand(),rand(),rand(),rand()])
const moon=[[315,108],[179,60],[224,170],[232,107],[166,174],[185,87]]
const branch=new Path2D('M0 5L-3 1 -8 1 -5 -2 -10 -6 -4 -5 -5 -11 -1 -8 0 -15 2 -8 6 -11 5 -6 11 -7 6 -1 9 1 3 1 1 5 0 10Z')
const eddy=(x,y,r,a,hue='#fafce6')=>{
 c.strokeStyle=hue;c.lineWidth=1.1;c.globalAlpha=a
 c.beginPath();c.ellipse(x,y,r,r*.22,0,.12,6.1);c.stroke()
}
function ember(x,y,w,h,a,color='#ffa642'){
 c.save();c.globalCompositeOperation='screen'
 halo(c,x,y,w,h,color,a);c.restore()
}
function daylight(){
 // Variable cloud cover shares the local gust envelope with the chime and shadows.
 const bright=1-lit,breeze=wind*(.5+.5*wave(t*.94))
 const [x,y]=moon[scene]
 const fire=.25+.025*wave(2.2*t)+.03*wave(1.1*t)
 ember(x,y,165,136,fire+lit*.14)
 ember(x+35,819,100,18,.06+fire*.33)
 if(scene===3)ember(105,602,122,133,fire)
 if(scene===4||scene===3)ember(scene===4?521:1550,201,248,181,.32*bright*(1-.42*breeze),'#ffbf6d')
 if(lit>.025&&lit<.985){
   const hour=wave(Math.PI*lit)
   ember([1410,845,1130,1450,694,1545][scene],scene===3?244:459,822,399,.4*hour,'#ff884a')
   ember(952,856,742,91,.33*hour,'#ff9145')
 }
 c.save()
 c.globalCompositeOperation='multiply'
 const cover=bright*(.034+.03*wave(t*.046+.63*wave(.17*t))+.043*breeze)
 halo(c,815+480*wave(t*.029),448,1166,740,'#344974',cover)
 c.save()
 c.beginPath();c.moveTo(100,793);c.lineTo(1672,806);c.lineTo(1672,941);c.lineTo(80,941);c.closePath();c.clip()
 for(let i=0;i<48;i++){
  const [u,v,r,p,b]=seeds[300+i]
  const dx=wave(t*.41+p*7)*12+wave(t*1.47+b)*wind*14
  halo(c,165+u*1490+dx,800+v*153+4*cos(.63*t+p*2),26+86*r,9+21*r,'#3c3038',bright*(.17+.09*wave(t*.7+p*6)))
 }
 c.restore()
 c.globalCompositeOperation='screen'
 for(let i=0;i<(mode?11:34);i++){
   const [u,v,r,p]=seeds[i]
   const px=u*725+23*wave(v*4+.31*t)+breeze*18,py=(r*740+740-(t*(2+v*3))%740)%740
   c.globalAlpha=soft*.46*Math.max(0,cos(p*8+.69*t))*Math.min(1,py/104,(740-py)/105)
   c.fillStyle='#ffe8a4';c.beginPath();c.arc(px,py,1.85*p+.53,0,tau);c.fill()
 }
 c.restore()
}
function bay(island){
 c.save();c.globalCompositeOperation='screen'
 const count=mode?205:island?750:530
 for(let i=0;i<count;i++){
   const [u,v,r,a,b]=seeds[i]
   const x=island?342+u*1266:i%2?1226+u*330:366+u*1208
   const y=island?517+v*211:545+v*115
   if(!island&&(x<1160&&y>628||x>1548&&y<569)||island&&(x<477&&y<615||y>576+x*.164||x>1220&&y>1160-.319*x||x>1402&&x<1548&&y<583))continue
   const theta=t*(.7+b*1.5)+r*tau+wave(t*.51+a*9)
   const shine=Math.max(0,cos(theta))**6
   if(shine<.013)continue
   const weight=lit>.6?.46:.88
   c.globalAlpha=(.09+.89*shine)*soft*weight
   c.fillStyle=lit>.52?'#ffbe85':x>1200?'#fff0cf':'#c3fdff'
   const px=x+wave(theta*.41)*6,py=y+cos(theta*.74)*1.6
   c.fillRect(px,py,(1.8+a*6)*(.38+shine),.73+b*1.36)
   if(shine>.875&&a>.67)halo(c,px+2,py,11,5,'#fffacd',soft*(shine-.83)*2.7*weight)
 }
 if(lit>.13&&lit<.85){
   const sun=island?865:962
   for(let i=0;i<105;i++){
     const [u,v,r,b]=seeds[i+142],k=t*(.44+r*.78)+u*tau
     const y=island?500+v*232:539+v*92
     c.globalAlpha=soft*.62*wave(lit*Math.PI)**3*Math.max(0,cos(k*3))**3
     c.fillStyle='#ffedb6';c.fillRect(sun+(b-.5)*(93+v*142)+wave(k)*7,y+2*cos(k),3+11*r,1.2)
   }
 }
 if(island){
   for(let j=0;j<3;j++){
    const a=(t/(10+j*.8)+j*.39)%1
    c.globalAlpha=.22*wave(Math.PI*a)
    c.strokeStyle='#fffde4';c.lineWidth=2.3
    c.beginPath()
    for(let x=304;x<850;x+=8){
     const y=580+x*.18+wave(x*.03+a*tau)*5+a*28
     if(y>746)break
     c.lineTo(x,y)
    }
    c.stroke()
   }
   // A woven gauze edge flutters back toward the room as the breeze picks up.
   const shift=wind*(11+18*wave(t*1.15+.4*wave(t*.7)))
   c.globalAlpha=1;c.globalCompositeOperation='source-over'
   for(let j=0;j<5;j++){
    const xx=1626+j*10
    c.beginPath();c.moveTo(xx,0);c.bezierCurveTo(xx-5,247,xx+8-shift*1.9,345,xx-shift,572+j*6)
    c.quadraticCurveTo(xx+15-shift,590+j*6,xx+27-shift,595+j*6)
    c.bezierCurveTo(xx+35-shift,302,xx+20,197,xx+23,0)
    c.fillStyle=lit<.65?'#fff3ce39':'#ccb49526';c.fill()
    c.strokeStyle='#ffe8b457';c.lineWidth=1;c.stroke()
   }
   eddy(1375,576,11+4*wave(t),.4)
 }else if(lit>.2){
   for(const x of [1168,1266,1373,1460,1523])for(let i=0;i<16;i++){
    const y=551+((i*61+x)%88),a=t*.82+x+i
    c.globalAlpha=lit*(.18+.14*cos(a*2))*(1.1-(y-552)/100);c.fillStyle='#ffbb7f'
    c.fillRect(x+5*wave(i*.73+t*.6)+2*wave(a*2),y+wave(a),3+9*wave(a)**2,1.25)
   }
 }
 c.restore()
}
let nextDrop=3,nextLeaf=8
function garden(){
 c.save();c.lineCap='round'
 const n=(mode?70:299)*rain
 c.strokeStyle='#eef8ff'
 for(let i=0;i<n;i++){
  const [a,b,v,r]=seeds[i],y=(t*(390+v*389)+b*705)%706
  const x=288+1382*a-y*(.04+wind*.09)
  if(x<256||x>1105&&y<285-(x-1105)*.39)continue
  c.lineWidth=.72+r;c.globalAlpha=soft*(.16+.21*r)*Math.min(1,y/100,(706-y)/105)
  c.beginPath();c.moveTo(x,y);c.lineTo(x-1.4-wind*2.2,y+10+v*20);c.stroke()
 }
 const runoff=.85*rain+.15*humid
 for(let i=0;i<32*runoff+3;i++){
   const [a,b,v,z]=seeds[33+i],u=(v+t/(1.63+z))%1
   eddy(927+a*310,588+b*125,3+u*29,(1-u)*.6*(i<3?.68:soft))
 }
 for(let i=0;i<16;i++){
  const [a,b,r]=seeds[151+i],u=(t/(2.85+6*r)+a)%1
  const dx=1120+513*b,top=336-181*b,y=top+Math.pow(u,3)*(631-top)
  c.globalAlpha=clip(2*runoff)*.6*(1-u*u);c.fillStyle='#f5fbff'
  c.beginPath();c.ellipse(dx,y,1.5,2.3+u*7,0,0,tau);c.fill()
 }
 if(t>nextDrop&&!mode&&runoff>.06){Radio.event('drop',.12+rand()*.68,.28+rain*.4);nextDrop=t+2+rand()*9}
 c.restore()
 ember(1488,482,94,99,.21+.2*lit+.09*wave(.86*t))
 ember(1218,654,36,79,.13+.06*wave(.88*t))
}
const trafficLane=new Path2D('M968 689Q1130 693 1115 723L1093 734 1069 734Q1153 704 968 689Z')
function cityLights(){
 c.save()
 c.globalCompositeOperation='screen'
 const road=trafficLane
 c.save();c.clip(road)
 for(let i=0;i<15;i++){
   const f=(i*.183+t*.145)%1
   const v=i%2?f:1-f
   const x=987+144*v-44*v**5,y=690+8*v+38*v**3
   halo(c,x+(i%2?0:-11),y,8,2.3,i%2?'#fff8dc':'#ff4226',.87)
 }
 c.restore()
 for(let i=0;i<148;i++){
   const [x,y,r,b]=seeds[i]
   const z=.48+.52*wave(t*(.026+b*.12)+r*tau)
   const u=302+x*1336,v=616+101*y
   if(v<653&&u>1180&&u<1420)continue
   c.fillStyle=i%3?'#ffb451':'#bcdcff';c.globalAlpha=z*(.17+.44*lit)
   c.fillRect(u,v,3.6,2.1)
   if(i%4===0)halo(c,u,v,10,7,'#ffb95c',lit*z*.28)
 }
 const blink=Math.max(0,cos(t*2.25))**8
 halo(c,1329,335,8,8,'#ff4d29',.25+.74*blink)
 const travel=t%239
 if(travel<63&&!mode){
  const x=350+travel*20,y=370-travel*3.1
  halo(c,x,y,5,4,'#ff7550',blink*.78)
  halo(c,x+2,y,2.6,2.6,'#fff8e8',.8)
 }
 c.restore()
}
function flurry(){
 c.save()
 const n=(mode?75:226)*(opt.weather===1?.054:.38+wind*.96)
 for(let i=0;i<n;i++){
  const [a,b,r,z,f]=seeds[i],size=.67+3.5*r**3
  const y=(t*(24+53*r)+b*698)%698
  const x=215+1490*a+wave(t*.77+z*6)*21+wind*58*wave(t*.38+f*7)
  if(x<230||x>1475&&y>614)continue
  c.globalAlpha=soft*(.42+.48*f)*Math.min(1,y/54,(698-y)/56);c.fillStyle='#fffaf5'
  c.beginPath();c.arc(x,y,size,0,tau);c.fill()
  if(size>3.8)halo(c,x,y,9,9,'#fffefa',.17)
 }
 c.restore()
 for(const [x,y] of [[1066,510],[1238,473],[1400,467]]){
  for(let j=0;j<5;j++){
    const u=(t/9+.2*j)%1
    halo(c,x+wind*u*64+wave(u*8)*5,y-u*104,8+25*u,10+18*u,'#f3e8e2',.23*wave(Math.PI*u))
  }
  ember(x-7,y+67,59,24,.08+.28*lit)
 }
}
function maple(){
 c.save()
 for(let i=0;i<(mode?3:12);i++){
   const [a,b,r,v]=seeds[89+i],q=(t/(10+10*b)+a)%1
   const y=100+q*603,x=402+v*1070+cos(i+t*.88)*44+wind*164*wave(i+t*.34)
   if(x<260)continue
   c.save();c.globalAlpha=soft*wave(Math.PI*q)**.54*(opt.weather===1?.29:.92)
   c.translate(x,y);c.rotate(.76*t+i+wind*.66)
   c.scale(.45+r,.15+Math.abs(cos(t*1.97+i))*.94)
   c.fillStyle=i%3?'#cb4419':'#ff9625';c.fill(branch)
   c.strokeStyle='#fed07c';c.lineWidth=.84;c.beginPath();c.moveTo(0,6);c.lineTo(0,-11);c.stroke()
   c.restore()
 }
 if(t>nextLeaf&&wind>.42&&!mode){Radio.event('leaf',rand()*1.6-.8,.61);nextLeaf=t+11+rand()*42}
 c.restore()
}
function fireflies(){
 if(lit<.4||mode)return
 c.save();c.globalCompositeOperation='screen'
 for(let i=0;i<13;i++){
   const [u,v,r,h]=seeds[i+452],x=384+u*1109+wave(r*9+t*.36)*53,y=403+v*260+cos(h*13+t*.62)*28
   const a=soft*lit*Math.max(0,cos(h*7+t*(.5+r)))**5
   halo(c,x,y,10,10,'#feee77',a*.61);halo(c,x,y,2.4,2.4,'#fffedc',a)
 }
 c.restore()
}
function landscape(dt){
 switch(scene){
  case 0:bay(false);train(t,dt);birds(t);break
  case 1:garden();fireflies();break
  case 2:cityLights();break
  case 3:flurry();break
  case 4:maple();fireflies();break
  case 5:bay(true);birds(t);break
 }
}
// The coaster, drink and highlights share a single tabletop coordinate system.
const vessel=document.createElement('canvas')
vessel.width=vessel.height=512
const g=vessel.getContext('2d')
let servedAt=0,activeOrder=null,lastPhase=null;
let cupCache='',previousDrink=-1,drinkStart=0
const mats=new Map()
function textile(flora,s){
 const key=flora?'bloom':s
 if(mats.has(key))return mats.get(key)
 const tile=document.createElement('canvas');tile.width=tile.height=480
 const k=tile.getContext('2d')
 k.save();k.beginPath();k.arc(240,240,236,0,tau);k.clip()
 k.fillStyle=flora?'#55759d':['#223455','#4c5034','#5b3126','#88412f','#283851','#548a7e'][s]
 k.fillRect(0,0,480,480)
 for(let j=0;j<2;j++){
   for(let i=0;i<480;i+=2){
    k.strokeStyle=i%4?'#ffffff17':'#1b0a0d50';k.lineWidth=1.1
    k.beginPath();k.moveTo(0,i);k.lineTo(480,i+10);k.stroke()
   }
   k.translate(480,0);k.rotate(Math.PI/2)
 }
 for(let i=0;i<5600;i++){
  k.fillStyle=i%3?'#ffffff27':'#06020250';k.fillRect(rand()*480,rand()*480,rand()*4,rand()*3)
 }
 k.restore();k.translate(240,240)
 for(const r of [220,230]){
  k.strokeStyle=r===230?'#e7caa8a6':'#e8d2b381';k.lineWidth=2.8
  k.setLineDash([9,6]);k.beginPath();k.arc(0,0,r,0,tau);k.stroke()
 }
 if(flora)for(let i=0;i<19;i++){
   k.rotate(tau/19)
   for(let j=0;j<18;j++){
     k.fillStyle=['#b7c7f6','#a7b1ef','#f5eefe','#839bda'][j%4]
     k.beginPath();k.ellipse(197+rand()*24-15,rand()*36-18,6,4,j,0,tau);k.fill()
   }
 }
 mats.set(key,tile)
 return tile
}
function rebuild(d,melt){
 const key=[d,Math.round(lit*50),Math.round(melt*64),scene].join('-')
 if(key===cupCache)return
 cupCache=key;g.clearRect(0,0,512,512)
 g.drawImage(glasses,d%3*512,Math.floor(d/3)*512,512,512,0,0,512,512)
 g.save();g.globalCompositeOperation='source-atop'
 if(d===0&&melt>0){
   // Darken submerged ice first. Individual facets remain visible at the meniscus.
   g.globalAlpha=melt*.64
   g.fillStyle=gradient(g,0,105,0,406,[[0,'#85381100'],[.14,'#9f450f'],[.35,'#79300a'],[1,'#4d140600']])
   g.beginPath();g.ellipse(244,248,66,112,.03,0,tau);g.fill()
   g.globalAlpha=.58*melt;g.fillStyle='#66250d';g.beginPath();g.ellipse(250,147,75,16,-.014,0,tau);g.fill()
   g.globalAlpha=melt*.67
   g.fillStyle=gradient(g,227,110,266,146,[[0,'#c7afa1'],[.36,'#e7ceae'],[.79,'#b98d74'],[1,'#813f23']])
   g.beginPath();g.moveTo(209,128);g.lineTo(269,96);g.lineTo(313,136);g.lineTo(243,141);g.closePath();g.fill()
   g.globalAlpha=1
   const f=1-.58*melt
   g.drawImage(glasses,219,98,95,56,264-f*45,151-f*53,95*f,56*f)
 }
 g.globalAlpha=lit*.25
 g.fillStyle=gradient(g,0,0,512,120,[[0,'#814316'],[.53,'#37203a'],[.83,'#161638'],[1,'#994a19']]);g.fillRect(0,0,512,512)
 g.globalAlpha=.12+.13*lit
 g.fillStyle=gradient(g,0,0,512,0,[[0,'#e4984a'],[.22,'#ffb957'],[.46,'#f0a05000'],[1,'#fcda8b25']]);g.fillRect(0,0,512,512)
 g.restore()
}
function crystals(d,melt){
 const soda=d===5
 const top=soda?112:188
 if(soda){
  // Slow refraction through the liquid and sinking ice in the upper glass.
  halo(c,229,184+56*melt,72,67,'#f6c450',.46*melt)
  for(let i=0;i<23;i++){
   const [x,y,a]=seeds[132+i],v=(t*(.13+.09*a)+y)%1
   c.globalAlpha=wave(v*Math.PI)*.75
   c.strokeStyle='#fffee3';c.lineWidth=.91;c.beginPath();c.arc(200+x*118,428-v*294,1+2.5*a*v,0,tau);c.stroke()
  }
 }
 for(let i=0;i<19;i++){
  const [a,b,r,f]=seeds[222+i],u=(t/(12+f*57)+r)%1
  const x=208+a*98+wave(15*u)*1.4,y=top+b*103+ease((u-.68)*3.4)*112
  const w=(1.2+3.9*u)*(1-.32*melt)
  c.globalAlpha=.9*Math.min(1,u*5,(1-u)*9)
  c.fillStyle=soda?'#98763788':'#36130994'
  c.beginPath();c.ellipse(x,y,w,w*(1.24+u*.36),0,0,tau);c.fill()
  c.beginPath();c.arc(x,y+.46*w,w,.41,2.42);c.lineWidth=1.1;c.strokeStyle='#ffdfa5';c.stroke()
  c.fillStyle='#fff4be';c.beginPath();c.arc(x-w*.32,y-w*.71,w*.35,0,tau);c.fill()
 }
 c.globalAlpha=1
 const x=214+wave(.41*t)*27
 halo(c,x,205,48,67,'#ffb548',.18*(1-lit)*(1-melt))
 halo(c,310+wave(t*.58)*12,163,32,6,'#ffe4af',.2*(1-lit))
}
function steam(d,melt){
 const y=[0,162,175,129,157][d]
 c.save();c.globalCompositeOperation='screen';c.lineCap='round'
 for(let q=0;q<4;q++){
  const x=182+q*40
  for(let l=0;l<3;l++){
   c.lineWidth=[3,11,27][l]
   const a=(.65+.32*wave(q*3.2+t*.94))*(1-melt*.84)
   c.globalAlpha=a*[.18,.104,.045][l]
   c.strokeStyle=gradient(c,0,y,0,y-280,[[0,'#fffcf600'],[.25,'#fff7db'],[.71,'#ffffff64'],[1,'#ffffff00']])
   c.beginPath()
   for(let j=0;j<=32;j++){
    const f=j/32,v=wave(6*f-1.21*t+q)+.3*cos(f*11-.63*t)
    c.lineTo(x+f*48*v+wind*61*f*f,y-277*f)
   }
   c.stroke()
  }
 }
 c.restore()
}
function cup(dt){
 if(!glasses.complete||!glasses.naturalWidth)return
 const d=state.drink,cold=d===0||d===5
 if(previousDrink!==d){drinkStart=previousDrink<0?t-2:t;previousDrink=d}
 const slide=mode||t<drinkStart?1:ease((t-drinkStart)/.67)
 const order=scene+'-'+d
 if(order!==activeOrder||phase==='work'&&lastPhase!=='work'||phase==='seat'&&lastPhase!=='seat'){
  servedAt=Date.now()-(phase==='work'&&(!activeOrder||lastPhase!=='work')?Math.max(0,state.elapsed):0)
  activeOrder=order
 }
 lastPhase=phase
 const age=clip((Date.now()-servedAt)/1000,0,7200)
 const melt=ease(age/(cold?2120:1240))
 rebuild(d,melt)
 const size=cold?414:[0,291,301,296,313][d],bottom=[32,34,30,33,36,36][d]
 const r=cold?110:d===1?127:d===3?132:155
 c.save()
 c.translate(cupX,834)
 c.scale(cupScale,cupScale)
 c.save();c.transform(1,-.18,0,1,0,0)
 const side=scene===4||lit>.72?1:-1
 halo(c,side*126,9,r*2.7,42,'#291111',.6)
 c.restore()
 c.save();c.translate(0,10);c.scale(1,-.76)
 c.globalAlpha=.22
 c.drawImage(vessel,-size/2,-size+bottom,size,size);c.restore()
 if(cold){
  const kx=side*(r+45)
  ember(kx,36,110,21,.69*(1-lit));ember(kx,36,55,8,.56*(1-lit),'#ffb949')
  c.save();c.globalCompositeOperation='screen';c.strokeStyle='#ffae3c';c.lineWidth=1.65
  for(let k=0;k<5;k++){
    c.globalAlpha=(.32+.16*wave(t*.74+k))*(1-.92*lit)
    c.beginPath();c.ellipse(kx+11*cos(k*2.76),36+6*wave(k*3),17+k*5,3+k,cos(k)*.34,0,tau);c.stroke()
  }
  c.restore()
 }
 halo(c,-3,5,r*1.4,46,'#130914',.84)
 c.beginPath();c.ellipse(0,6,r,29,0,0,tau);c.fillStyle='#171317';c.fill()
 c.drawImage(textile(opt.flower&&stats.count>=3,scene),-r,-29,r*2,59)
 halo(c,0,8,r*.89,26,'#160812',1)
 c.save()
 c.globalAlpha=slide
 c.translate(-size/2,-size+bottom-13*(1-slide));c.scale(size/512,size/512)
 c.drawImage(vessel,0,0)
 if(slide>.98){if(cold)crystals(d,melt);else steam(d,melt)}
 c.restore()
 if(phase!=='seat'){
  const u=progress
  c.lineCap='round';c.lineWidth=3.1;c.strokeStyle='#ffdf9b'
  c.beginPath();c.ellipse(0,5,r*.975,29,0,Math.PI*(1-u),Math.PI);c.stroke()
  const x=r*.975*cos(Math.PI*(1-u)),y=5+29*wave(Math.PI*(1-u))
  c.fillStyle='#fffae7';c.beginPath();c.arc(x,y,4,0,tau);c.fill()
  ember(x,y,14,11,.93,'#ffca69')
 }
 c.restore()
}
return change
})();
