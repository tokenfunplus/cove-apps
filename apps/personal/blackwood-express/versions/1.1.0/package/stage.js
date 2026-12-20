'use strict'
const rooms=['dining','cabin','office','salon','darkroom','lookout','express']
const coords=[[61,79],[25,80],[41,65],[67,56],[10,66],[18,78],[30,59],[56,59],[36,68],[63,74],[14,31],[34,35],[24,47],[34,80],[73,44],[82,82],[17,62],[48,34],[46,74],[83,69],[24,60],[55,81],[85,75],[93,37]]
const lamps=[
 [[34,17],[43.5,24],[56,6],[56,18],[73,25],[89,40,2]],
 [[28,25],[68,34,1.6],[54,27]],
 [[26,14],[72,14],[22,47,1.65]],
 [[3.3,9],[43.7,15.9],[57,20.6],[64,23],[78,6.7],[78,14],[96.6,27,1.8]],
 [[14.4,19.6,2.4]],[[6.6,13.5],[87.6,17],[44,43],[67.8,22.5,2.1]],[[52.9,50,1.6],[90.8,10,.85]]]
const windowsByCar=[
 [[87,13,98,7,99,34,95,35,93,25,87,26],[77,18,84,14,84,26,81,36,77,36],[38,18,40,20,40,35,37,35]],
 [[79,13,93,0,100,0,100,63,79,50]],
 [[84,13,98,0,100,0,100,56,84,47]],
 [[29,8,36.5,12,36,36,33,33,28,33,23.4,18],[22,20,25.7,33,14.5,33,14.5,29],[48,17,53,18,53,36,46,36],[59,22,62,23,61,31,59,31]],
 [[78.5,21,80,18,97,10,99.5,14,99.5,44,97,48,79,46]],
 [[10,7,12,9,12,42,10,43],[15.5,9,22,13,22,41,15.5,42],[24,10,37,13,37,40,24,41],[39,13,62,13,62,39,39,39],[63,14,76,9,76,41,63,39],[78,13,84,8,84,42,78,41]],
 [[0,0,100,0,100,100,0,100]]
]
const tracks=['rails','nocturne','coda'].map(n=>{const a=new Audio(n+'.mp3');a.loop=true;a.preload='none';a.volume=0;return a}),rails=tracks[0]
let muted=true,ctx,mixTimer,closingTheme=false
function mix(ending=closingTheme){
 closingTheme=ending;clearInterval(mixTimer)
 const to=muted||document.hidden?[0,0,0]:[ending ? .21:.46,ending?0:.37,ending ? .63:0]
 const from=tracks.map((a,i)=>{
 if(to[i]&&a.paused)a.play().catch(e=>{if(e.name!=='AbortError')toast(T('Select sound to retry.','请点声音按钮重试。','音声ボタンで再試行してください。'))})
 return a.volume})
 let t=0;mixTimer=setInterval(()=>{
 const f=.5-.5*Math.cos(Math.PI*Math.min(1,++t/(muted?5:24)))
 tracks.forEach((a,i)=>{a.volume=lim(from[i]+f*(to[i]-from[i]),0,1);if(f===1&&!to[i])a.pause()})
 if(f===1)clearInterval(mixTimer)
 },45)
}
function music(){
 muted=!muted
 if(!muted){ctx??=new AudioContext();ctx.resume()}
 mix()
 if($('#sound'))$('#sound').outerHTML=soundButton()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInterval(mixTimer);tracks.forEach(a=>a.pause());ctx?.suspend()}else if(!muted){ctx?.resume();mix()}})
function ping(freq,duration=.25,delay=0,gain=.047){
 if(muted||!ctx||document.hidden)return
 const o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime+delay
 o.frequency.value=freq;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(gain,s+.008);g.gain.exponentialRampToValueAtTime(.0001,s+duration)
 o.connect(g).connect(ctx.destination);o.start(s);o.stop(s+duration+.01)
}
function tone(f,d=0){ping(f,1.65,d,.105);ping(f*2.001,.92,d,.042);ping(f*3.008,.5,d,.019);ping(f*.997,1.3,d+.012,.024)}
function chime(){ping(659,.62);ping(988,.7,.105)}
const film=(()=>{
 let frame=0,last=0
 const flecks=Array.from({length:230},()=>[Math.random(),Math.random(),Math.random()**2])
 const glows=['255,167,67','255,31,10','255,224,157'].map(rgb=>{
 let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d'),fill=g.createRadialGradient(128,128,0,128,128,128)
 for(const [k,v] of [[0,1],[.15,.64],[.43,.25],[1,0]])fill.addColorStop(k,'rgba('+rgb+','+v+')')
 g.fillStyle=fill;g.fillRect(0,0,256,256);return c
 })
 return function start(i){
 cancelAnimationFrame(frame)
 const el=$('#weather'),c=el.getContext('2d'),mask=new Path2D(),out=i===6
 windowsByCar[i].forEach(a=>{mask.moveTo(a[0]*12.8,a[1]*7.2);for(let k=2;k<a.length;k+=2)mask.lineTo(a[k]*12.8,a[k+1]*7.2);mask.closePath()})
 function draw(n){
 frame=requestAnimationFrame(draw)
 if(document.hidden||reduced.matches||n-last<33||($('#box').open&&n-last<90))return
 last=n;const t=n*.001;c.clearRect(0,0,1280,720)
 c.save();c.clip(mask)
 c.strokeStyle='rgb(224,242,255)'
 for(let k=0;k<flecks.length;k++){
 let [a,b,z]=flecks[k],v=1+z*2,dx=out?-1.2:3,dy=out?1.8:.58
 let x=((a*1300+(-dx*t*47*v))%1300+1300)%1300-10+Math.sin(b*100+t)*3,y=(b*730+dy*t*23*v)%730
 c.lineWidth=.47+z*1.5;c.globalAlpha=(.13+z*.58)*(.85+.15*Math.sin(t+k))
 c.beginPath();c.moveTo(x,y);c.lineTo(x-dx*v,y+dy*v);c.stroke()
 }
 if(!out&&i!==5){
 const x=1600-((t*800)%4400)
 c.globalAlpha=.47;c.fillStyle='#00111c';c.transform(1,0,-.25,1,0,0)
 for(let j=0;j<3;j++)c.fillRect(x+j*104,0,j===1?34:12,720)
 }
 c.restore()
 c.globalCompositeOperation='screen'
 lamps[i].forEach(([x,y,s=1],k)=>{
 let wave=Math.sin(t*2.65+k*9)+.6*Math.sin(t*6+k*1.71)+.18*Math.sin(t*15)
 let r=(99+wave*4)*s;c.globalAlpha=(.37+.048*wave)*(i===4?1.29:1);c.drawImage(glows[i===4?1:i===5?2:0],x*12.8-r,y*7.2-r,r*2,r*2)
 })
 if(!out){
 for(let k=0;k<48;k++){let [u,v,z]=flecks[k],l=lamps[i][k%lamps[i].length]
 c.globalAlpha=.13+.12*Math.sin(t*1.85+k*4);c.fillStyle=i===4?'#ff9279':'#fff2c7';c.beginPath()
 c.arc(l[0]*12.8+(u-.5)*246+12*Math.sin(t*.61+k),l[1]*7.2+((v*297+t*8*(1+z))%297)-60,.45+z,0,7);c.fill()}
 }else{
 for(let j=0;j<18;j++){let a=(t*.23+j/18)%1,r=25+a*109
 c.globalAlpha=.045*Math.sin(a*Math.PI);c.drawImage(glows[2],777+230*a+20*Math.sin(t+j)-r,245-246*a-r,r*2,r*2)}
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 last=0;draw(performance.now())
 }
})()
