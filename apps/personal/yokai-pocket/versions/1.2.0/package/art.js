"use strict";
const $=s=>document.querySelector(s), world=$('#world'),sky=$('#air'),fx=$('#magic')
const c=fx.getContext('2d'),b=sky.getContext('2d'),PI=Math.PI
const spots=[[12.7,68.1],[25.5,66.9],[41.3,66.5],[70.3,53.7],[85.6,57.3]]
let W=0,H=0,U=1,particles=[],labels=[],shots=[],lit=1,lastFrame=0,muteTime=0,locked=false,showArc=1
let au,master,scoreBeat=0,nextNote=0
const palette=['#90fff8','#ffe098','#ff9866','#ffedc6']
function audioOn(){
 if(!S.sound||!window.AudioContext)return
 if(!au){au=new AudioContext();master=au.createGain();master.gain.value=.32;master.connect(au.destination)}
 if(au.state==='suspended')au.resume().catch(()=>{})
 master.gain.setTargetAtTime(.32,au.currentTime,.02)
}
function note(key,len=.36,v=.19,delay=0,kind='sine',end){
 if(!au||!S.sound||au.state!=='running')return
 let t=au.currentTime+delay,o=au.createOscillator(),g=au.createGain(),freq=440*2**((key-69)/12)
 o.type=kind;o.frequency.value=freq;if(end)o.frequency.exponentialRampToValueAtTime(end,t+len*.77)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.01)
}
function tune(){
 if(!au||!S?.sound||document.hidden||au.state!=='running')return
 if(nextNote<au.currentTime)nextNote=au.currentTime+.05
 const melody=[74,76,77,81,0,77,76,0,69,72,74,0,69,0,0,0, 65,69,72,74,77,0,76,0,72,69,0,65,69,0,0,0, 74,0,81,84,86,81,0,77,76,0,74,0,72,69,0,0, 65,69,72,0,74,77,76,72,69,0,65,0,62,0,0,0]
 while(nextNote<au.currentTime+.25){
 let i=scoreBeat++%64,t=nextNote-au.currentTime,k=melody[i]+(S.run.n>=7?2:0)
 if(melody[i]){note(k,1.28,.098,t);note(k+12,.33,.035,t,'triangle');note(k+7,.55,.012,t+.11)}
 if(i%4===0){let bass=[50,45,48,45,41,48,45,45,50,53,48,45,41,48,45,38][i/4];note(bass,2,.105,t,'triangle');note(bass+7,1.7,.065,t+.19)}
 if(i%8===0)note(48,.23,.15,t,'sine',58)
 nextNote+=S.run.n>=7?.243:.302
 }
}
setInterval(tune,160)
function bell(){note(79);note(86,.48,.13,.06)}
function fit(){
 W=world.clientWidth;H=world.clientHeight;U=W/100
 const scale=Math.min(1.65,window.devicePixelRatio||1,2100/W)
 for(const el of [sky,fx]){
 el.width=W*scale;el.height=H*scale;el.getContext('2d').setTransform(scale,0,0,scale,0,0)
 }
}
new ResizeObserver(fit).observe(world)
const actor=(s,i)=>$('#'+s+i),point=(j,h=0)=>[spots[j][0]*U,spots[j][1]*H/100-h*U]
function circle(ctx,x,y,r,col){ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=col;ctx.fill()}
function glow(ctx,x,y,r,col,opacity){
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=opacity
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');circle(ctx,x,y,r,g);ctx.restore()
}
function burst(j,col,n=22){
 const [x,y]=point(j,6)
 for(let i=0;i<n;i++){
 let a=Math.random()*2*PI,f=(Math.random()*15+6)*U
 particles.push({x,y,vx:Math.cos(a)*f,vy:Math.sin(a)*f-3*U,start:performance.now(),life:380+Math.random()*430,s:U*(.12+.26*Math.random()),col})
 }
}
function bolt(j,k,color,duration){
 shots.push({j,k,color,duration,start:performance.now()})
}
function shield(t,opacity,j){
 let [x,y]=point(j,8),d=U
 c.save();c.translate(x+4.5*d,y);c.scale(d,d);c.globalAlpha=opacity
 c.shadowColor='#00f7ed';c.shadowBlur=d*.88;c.strokeStyle='#b1fff8';c.lineWidth=.18
 c.beginPath();c.moveTo(0,-7.5);c.bezierCurveTo(7.8,-4,8.9,1.8,6,7);c.stroke()
 c.quadraticCurveTo(1,6,0,-7.5);c.fillStyle='#29fcef21';c.fill()
 for(let i=0;i<3;i++){
 let yy=i*4.55-5.3+.32*Math.sin(t*2+i),xx=[1,4.7,5.6][i]
 c.save();c.translate(xx,yy);c.rotate([-.33,-.25,.21][i])
 c.fillStyle='#099d9bc9';c.beginPath();c.moveTo(0,-1.5);c.lineTo(1.22,-1);c.quadraticCurveTo(1.37,1,0,1.57);c.quadraticCurveTo(-1.37,1,-1.22,-1);c.closePath();c.fill();c.stroke()
 c.scale(.49,.49);c.lineWidth=.28;c.stroke();c.restore()
 }
 for(let i=0;i<15;i++)c.fillStyle='#8ffff4',c.fillRect(1+(i*2.43)%6,7-((i*1.65+t*2)%14),.27,.27)
 c.restore()
}
function circleOfLight(t,j){
 const [x,y]=point(j)
 b.save();b.translate(x,y);b.scale(U,U*.29);b.rotate(t*.4);b.lineWidth=.41;b.strokeStyle='#fff3a1';b.shadowColor='#ffbc1e';b.shadowBlur=U*.75
 b.beginPath();b.arc(0,0,5.96,0,PI*2);b.stroke();b.stroke()
 b.lineWidth=.13;b.beginPath();b.setLineDash([1,1.8]);b.arc(0,0,6.36,0,PI*2);b.stroke()
 b.restore();glow(b,x,y,U*7,'#ffb415',.29)
}
let actors=[]
function renderFrame(now){
 requestAnimationFrame(renderFrame)
 if(!S||!W||document.hidden||now-lastFrame<(locked?12:25))return
 lastFrame=now
 const t=(S.motion?now:10)*.001,r=S.run
 b.clearRect(0,0,W,H);c.clearRect(0,0,W,H)
 weather(t,demo===null?r.n:stageDemo)
 if(now<curtain){b.fillStyle='rgba(19,5,44,'+Math.min(.34,(curtain-now)*.002)+')';b.fillRect(0,0,W,H)}
 if(!locked&&demo===null&&r.phase==='fight'){
 circleOfLight(t,r.active)
 if(showArc===1&&!r.lastGuard||showArc===2&&schools[r.p[r.active].id]===2)shield(t,.89,2)
 }
 if(now<muteTime)shield(t,1,2)
 for(let i=0;i<actors.length;i++){
 const a=actors[i];if(!a)continue
 breathe(a,i,t)
 }
 renderCasts(now)
 particles=particles.filter(p=>{
 const q=(now-p.start)/p.life;if(q>=1)return false
 let x=p.x+p.vx*q*.66,y=p.y+p.vy*q*.66+7*U*q*q
 c.save();c.globalAlpha=1-q;c.translate(x,y);c.rotate(q*5);c.fillStyle=p.col;c.fillRect(-p.s,-p.s,p.s*2,p.s*2);c.restore();return true
 })
 shots=shots.filter(s=>{
 const f=(now-s.start)/s.duration;if(f>1)return false
 const [x,y]=point(s.j,6),[xx,yy]=point(s.k,6)
 for(let i=0;i<18;i++){let a=Math.max(0,f-i*.018),px=x+(xx-x)*a,py=y+(yy-y)*a-6*U*Math.sin(PI*a)
 circle(c,px,py,U*(1-i*.05),i===0?'#fff':s.color)
 if(i===0)glow(c,px,py,U*3.4,s.color,.82)}
 return true
 })
 labels=labels.filter(a=>{
 let f=(now-a.start)/980;if(f>1)return false
 let [x,y]=point(a.j,11+a.offset*2.6+4*(1-(1-f)**3))
 c.save();c.font='900 '+Math.max(16,2.3*U)+'px Georgia,serif';c.lineWidth=U*.41;c.lineJoin='round';c.globalAlpha=Math.min(1,(1-f)*3);c.textAlign='center';c.strokeStyle='#21182b';c.fillStyle=a.col
 c.strokeText(a.msg,x,y);c.fillText(a.msg,x,y);c.restore();return true
 })
}
requestAnimationFrame(renderFrame)
function flash(e,offset){
 const j=e.i+(e.side==='p'?0:3),node=actor(e.side,e.i)
 const color=e.kind==='guard'?'#5efffd':e.d<0?'#93ffa8':e.kind==='counter'?'#ffda68':'#ff956c'
 const msg=e.kind==='awaken'?tr('觉醒','覚醒','Awaken'):e.kind==='guard'?'◆ '+e.d:e.kind==='stop'?tr('打断','中断','Break'):e.d<0?'+'+(-e.d):'−'+e.d
 labels.push({msg,j,col:color,start:performance.now(),offset})
 if(S.motion){
 burst(j,color);if(node&&e.d>0&&e.kind!=='guard'){const a=node.querySelector('.body');if(a){pose(a,'h','flinch');setTimeout(()=>a.classList.remove('flinch'),235)}}
 if(node&&e.kind!=='stop')node.animate([{translate:'0',filter:'brightness(2)'},{translate:((e.side==='p'?-1:1)*1.15*U)+'px 0',filter:'brightness(1.5)'},{translate:'0',filter:'brightness(1)'}],{duration:240})
 }
 if(e.kind==='guard'||e.d<0)bell();else note(53,.23,.27,0,'triangle',62)
}
const delay=n=>new Promise(done=>setTimeout(done,n))
