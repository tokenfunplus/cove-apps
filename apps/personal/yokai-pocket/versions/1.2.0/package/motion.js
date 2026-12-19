"use strict";
const tones='a6f766 ffc15b ff5856 c177ff ff8b32 ffe33d 36ebb8 68deff ff7999 ff5933 ffdb34 e6bc65 a0faff 4edefe ff7a86 ff9ac7 b66cff ffd67a e99b3a ffd45e fa78ad a797ff ff5241 fff8d1 ff7397 82dbff 9cf26c f8c16c ff6e47 fdbc42 fbd86c 80ebff be6bff 7aea83 fff46b ff821e'.split(' ').map(v=>'#'+v)
const motifs=[
'M-7 5Q-6-6 8-6Q8 4-7 5L3-3Z',
'M-8 6Q-3-5 5-8L-6 6ZM-3 7Q1-3 9-5L-1 7ZM2 8L9 1L4 8Z',
'M-9-1Q0-13 9-1L0 3ZM0 3V7Q-2 10-4 7',
'M-8-6L-2-4H2L8-6L6 4L0 8L-6 4ZM-5-1L-2 1M5-1L2 1',
'M-4-7H4Q10 0 4 6H-4Q-10 0-4-7M-6-2H6M-6 2H6M0 6V9',
'M2-9L-6 1H0L-2 9L7-3H1Z',
'M-8 0L-4-7H4L8 0L4 7H-4ZM-4-7L0 0H8M0 0L-4 7',
'M0-9C1-2 10-2 5 5Q0 11-5 5Q-10 1 0-9Z',
'M0-9L8 0L0 9L-8 0ZM-4 0H4M0-4V4',
'M-7 6L-4 8L6-2L8-7L2-8ZM-1-4L4 1M-4 0L0 4',
'M-6 2Q-9-8 1-7Q9-6 6 2L4 6H2V-1H6M-6-1H-2V6H-5Z',
'M-6-2H6V2Q6 7 0 7Q-6 7-6 2ZM-3-4Q-6-6-3-8M2-4Q-1-6 2-8',
'M0-9V9M-8-4L8 4M8-4L-8 4M-3-7L0-4L3-7M-3 7L0 4L3 7',
'M-9 0Q-3-8 5-1L9-6V6L5 1Q-3 8-9 0Z',
'M-6 8Q-7-7 8-8Q6 4-2 5L4-4Z',
'M0-3C-7-10-10 1-4 1C-12 6-2 10 0 4C3 11 11 4 4 1C11-1 6-9 2-3Q0-13 0-3',
'M-9-5Q-3 6 0-3Q3 6 9-5L5 4L0 8L-5 4Z',
'M0-9Q8 0 4 6L0 9L-5 5Q-7-2 0-9ZM-1 6L0-2L2 4',
'M-7 4Q-10-3 0-5Q10-3 7 4Z M-3-5V-8H3V-5 M0 4V8',
'M-8 3Q-5 0-5-4Q0-10 5-4Q5 0 8 3ZM-3 6Q0 11 3 6',
'M0-9L2-2L9-3L4 2L6 8L0 4L-6 8L-4 2L-9-3L-2-2Z',
'M-6-6H6V6H-6ZM-2 0H3L1-2M3 0L1 2',
'M-5 7Q-12-7 0-8Q12-7 5 7ZM-4-1Q0-5 4-1M-2 3H2',
'M-7 6Q-10 4-2-7Q0-9 2-7Q10 4 7 6ZM-2 5V0H2V5',
'M0 6L-9-3Q0-12 9-3ZM0 6L-3-6M0 6L4-6',
'M-7 0Q0-15 7 0ZM0 0V4L-2 8H2V4',
'M-7 1Q0-11 7 1Q1 10-7 1ZM-4 1H4',
'M-9-3Q0 6 9-3Q0 10-9-3ZM0-8V0',
'M-9-6H9V6H-9ZM-9-6L0 1L9-6',
'M0-7A7 7 0 1 0 .1-7M-5 0H5M0-5V5M-2-2H2V2H-2Z',
'M0-8A8 8 0 1 0 .1-8M0-6V0L4 3',
'M0-9L6-4V3L0 9L-6 3V-4ZM-3 2L2-3',
'M-8 1Q-5-11 4-6L8 1ZM-2 1V7H2V1',
'M-8 8Q-7-3 4-8Q2 3-8 8M-3 5Q5-3 9 2Z',
'M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z',
'M-8 1Q-3 10 4 5C12-3-2-10-2-3Q-1 3 3 1L0 0L5-8Q-10-7-8 1'
].map(path=>new Path2D(path))
const forms=[0,1,2,3,4,5,6,4,1,7,8,0,9,6,2,9,1,4,0,8,9,3,7,7,2,8,1,2,3,6,5,8,4,9,5,6]
const faceRight=new Set([0,1,2,18,19,20,21,22,23,24,26,28,31,32,33,34,35])
const artURL=k=>window.packArt?.[k]||k
let stageDemo=1,demo=null,casts=[],curtain=0
function spriteSet(id,foe){
 const flip=faceRight.has(id)===foe
 return '<span class="body" data-spirit="'+id+'" style="--flip:'+(flip?-1:1)+'">'+['s','i','p'].map((p,i)=>'<img draggable="false" src="'+artURL(p+id+'.webp')+'" alt="" class="sprite f'+i+'">').join('')+'</span>'
}
function sign(ctx,id,x,y,r,angle,alpha=1){
 ctx.save();ctx.translate(x,y);ctx.scale(r/9,r/9);ctx.rotate(angle)
 ctx.globalAlpha*=alpha;ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.lineCap='round'
 ctx.fillStyle=tones[id];ctx.strokeStyle='#fffce6';ctx.fill(motifs[id]);ctx.stroke(motifs[id]);ctx.restore()
}
const gestures=[
 [.4,5,0,1],[1.7,6,.8,2],[2.3,12,.72,2],[1.4,9,1.3,1],[.7,15,.85,2],[.4,4,0,4],
 [1.6,8,.6,1],[1.4,14,1.3,2],[1.8,4,1,1],[.48,6,.53,3],[.84,11,.2,3],[.5,14,0,1],
 [2.2,4,.55,2],[1.5,20,1,1],[1.7,10,.45,2],[1.15,8,0,2],[.48,4,.84,2],[.7,5,0,1],
 [.4,17,0,1],[.7,18,.82,3],[1,5,0,2],[.28,4,.32,5],[.65,21,.56,2],[1.6,7,.35,2],
 [.6,23,.42,2],[.1,16,.48,2],[1.5,12,.6,1],[1.2,14,0,1],[.55,6,.23,2],[2,24,1,2],
 [.42,6,.1,4],[.7,11,.7,2],[.9,5,.25,2],[.8,10,.3,2],[1.4,16,.34,1],[2.2,8,1.43,2]
 ]
function breathe(a,i,t){
 const id=+a.dataset.spirit,f=forms[id],beat=t*(1.65+(id*7%11)*.142)+id*1.77
 const airy=[3,4,7,10,13,16,19,25,27,31,34,35].includes(id)
 const sway=Math.sin(beat),pulse=Math.cos(beat),bounce=Math.pow(Math.max(0,sway),5)
 const rise=airy?.57*(1+sway):[1,2,6,12,15,20,22,23].includes(id)?.7*bounce:.11*(1+sway)
 const tilt=[2,-2.7,4,3,-5,1,3,2,-6,3][f]*sway
 const moment=(t+id*2.269)%(5.9+(id%8)*.33)
 const u=Math.max(0,Math.min(1,(moment-2.52)/1.16))
 const amp=Math.sin(PI*u)**2
 const skip=Math.abs(Math.sin(PI*2*u))*amp
 const [lift,lean,drift,rate]=gestures[id]

 const spin=Math.sin(PI*rate*u)*amp
 const nod=lean*spin,hop=lift*(rate>1?skip:amp),slide=drift*spin
 const blink=(t+id*1.17+1.94)%(4.4+id%5*.57)
 const asleep=S.motion&&!locked&&amp<.28&&blink>3.95&&blink<4.39
 cycle(a,blink,amp,asleep)
 a.style.transform=S.motion?'translate('+(((airy?.34:.1)*pulse+slide)*U)+'px,'+(-(rise+hop)*U)+'px) rotate('+(tilt+nod)+'deg)':''
 if(!S.motion||locked||a.parentElement.classList.contains('dead'))return
 const [x,y]=point(i,5)
 if(amp>.04){for(let m=0;m<4;m++){let rad=beat+m*PI/2;sign(b,id,x+U*7.1*Math.cos(rad),y+U*(Math.sin(rad)*5.4-hop),U*(.7+amp),rad,amp)}}
 const dir=i<3?1:-1
 for(let j=0;j<2;j++){
 const z=(t*(.26+id%5*.034)+j*.5+id*.32)%1
 const angle=beat*.47+j*PI
 const dx=id===0?Math.cos(5*z)*1.4:Math.cos(angle)*2.1+dir*(4+z*2)
 const dy=id===0?7+6*z:2+8*z
 if(id===0){b.strokeStyle='rgba(245,255,220,'+(.43*Math.sin(PI*z))+')';b.lineWidth=.15*U;b.beginPath();b.arc(x+dx*U,y-dy*U,.82*U,z*5,z*5+4.4);b.stroke()}
 else sign(b,id,x+dx*U,y-dy*U,(.39+.55*z)*U,.4*sway+j*.3,.88*Math.sin(PI*z))
 }
}
function bodyAt(j){return actor(j<3?'p':'e',j<3?j:j-3)?.querySelector('.body')}
function energyFx(id,j,targets,special,duration,duet=false,guard=false){
 const unit=bodyAt(j)
 if(!unit||!targets.length)return
 const theme=forms[id],d=j<3?1:-1,col=tones[id]
 const t0=performance.now()
 const a=unit.parentElement,dist=Math.abs(spots[j][0]-spots[targets[0]][0])
 const melee=[1,2,7].includes(theme)&&!guard
 const jump=(melee?Math.max(6,dist-13):guard?1:3.8)*d
 const dy=melee?(spots[targets[0]][1]-spots[j][1])*H*.01:0
 const peak=theme===1?7:theme===2?5:theme===7?2:2+id%4
 a.style.zIndex=8;pose(unit,'r','casting');setTimeout(()=>pose(unit,'p','casting'),duration*.19);setTimeout(()=>pose(unit,'l','casting'),duration*.83)
 unit.style.transformOrigin=theme===2?'50% 50%':'50% 85%'
 const anim=unit.animate([
 {transform:'translate(0,0)'},
 {offset:.18,transform:'translate('+(-d*U*1.5)+'px,0) rotate('+(-8*d)+'deg)'},
 {offset:.46,transform:'translate('+jump*U*.54+'px,'+(dy*.48-peak*U)+'px) rotate('+d*(theme===2?164:3)+'deg)'},
 {offset:.69,transform:'translate('+jump*U+'px,'+dy+'px) rotate('+d*(theme===2?360:7)+'deg)'},
 {offset:.79,transform:'translate('+jump*U*.92+'px,'+(dy-U*.7)+'px) rotate('+d*(theme===2?365:0)+'deg)'},
 {transform:'translate(0,0) rotate('+d*(theme===2?360:0)+'deg)'}
 ],{duration,easing:'linear'})
 anim.onfinish=()=>{a.style.zIndex='';unit.style.transformOrigin='';unit.classList.remove('casting')}
 casts.push({t0,j,id,targets,special,duration,duet,guard})
 const pitch=57+(id*7%18)
 note(pitch,.24,.13,0,'triangle',160)
 note(pitch+(special?12:7),.42,.17,duration*.00025,'sine',theme===5?90:900)
 if(special){
  curtain=t0+duration*.67
  for(let k=0;k<3;k++)note(pitch+[7,12,16][k],.66,.1,.14+k*.074)
  if(demo!==null||duet)return
  const title=document.createElement('div');title.className='callout';title.style.setProperty('--tone',col)
  title.textContent=(duet?tr('合奏 · ','合奏 · ','Duet · '):'')+skill(id)
  world.appendChild(title);title.addEventListener('animationend',()=>title.remove(),{once:true});setTimeout(()=>title.remove(),1500)
 }
}
function drawCast(s,f){
 const {id,j,special,duet,guard}=s,col=tones[id],mode=forms[id],d=j<3?1:-1
 const [x,y]=point(j,6),power=duet?1.4:special?1:.68
 c.save();c.lineJoin='round';c.lineCap='round'
 const ring=(x,y,r,h,al)=>{
 c.globalAlpha=Math.max(0,al);c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2);c.strokeStyle=col;c.lineWidth=.42*U;c.stroke();c.strokeStyle='#fff6df';c.lineWidth=.13*U;c.stroke()
 }
 if(f<.63){
 let r=(2+f*14)*U*power
 ring(x,y+5.7*U,r,r*.26,Math.sin(f*5))
 for(let h=0;h<(special?8:3);h++){
 let a=h*2*PI/(special?8:3)+f*4
 sign(c,id,x+Math.cos(a)*r,y+Math.sin(a)*r,U*power,a*.6)
 }
 }
 c.globalAlpha=1
 for(let dst of s.targets){
 const [X,Y]=point(dst,6)
 const p=Math.min(1,Math.max(0,(f-.21)/.48))
 const dx=X-x,dy=Y-y
 if(f>.18&&f<.78&&!guard){
 const n=special?4+id%3:2
 if([5,8].includes(mode)){
 c.globalAlpha=Math.sin(p*PI)
 for(let i=0;i<3;i++){
 c.beginPath();c.moveTo(x,y)
 for(let k=1;k<=18;k++)c.lineTo(x+dx*k/18,y+dy*k/18+(k===18?0:Math.sin(k*8+i*2+f*37)*U*(mode===5?2.2:1.3)))
 c.strokeStyle=i===1?'#ffffea':col;c.lineWidth=(i===1?.24:.54)*U;c.stroke()
 }
 c.globalAlpha=1
 }
 for(let k=0;k<n;k++){
 const q=Math.max(0,Math.min(1,p*1.25-.22*k/(n-1))),a=Math.sin(PI*q)
 let px=x+q*dx,py=y+q*dy
 const b=(k-(n-1)/2)
 switch(mode){
 case 0:py-=U*(9+b*2.8)*a;break
 case 1:px=X-d*(1-q)*12*U;py=Y+(b*2.5-6+q*11)*U;break
 case 2:px+=U*a*Math.sin(PI*2*q)*4;py+=U*a*(b*2+Math.cos(q*PI*2)*6);break
 case 3:py+=a*U*Math.sin(11*q+k)*4;break
 case 4:py+=a*U*Math.cos(8*q+k*2)*5;break
 case 5:px=X+U*b*2;py=Y-24*(1-q)*U;break
 case 6:py+=U*a*(5*Math.sin(2*PI*q)+b*1.4);break
 case 7:py-=U*a*(2+b*2);break
 case 8:py+=U*a*b*2.6;break
 case 9:px=X+b*U*3+U*Math.sin(q*5);py=Y-20*U*(1-q);break
 }
 glow(c,px,py,U*2.9*power,col,.59)
 sign(c,id,px,py,U*power*(k===0?2.4:1.35),d*q*(mode===2?11:1.5))
 }
 }
 if(f>.62){
 const u=(f-.62)/.38
 const rad=(2+u*12)*U*power
 glow(c,X,Y,rad*1.6,col,.66*(1-u));ring(X,Y,rad,rad*(guard?.55:.87),1-u)
 if(mode===1||mode===7)for(let l=0;l<3;l++){
 c.beginPath();c.moveTo(X+(l*2-10)*U*d,Y+6*U);c.quadraticCurveTo(X,Y,X+(l*2+5)*U*d,Y-6*U)
 c.lineWidth=U*(1-u)*.57;c.strokeStyle=col;c.stroke()
 }
 for(let k=0;k<(special?15:8);k++){
 let ang=k*2.4+u*.5
 sign(c,id,X+rad*Math.cos(ang),Y+rad*Math.sin(ang),U*power*(1.48-u),ang+u*4)
 }
 }
 }
 c.restore()
}
function renderCasts(now){
 casts=casts.filter(s=>{let f=Math.max(0,now-s.t0)/s.duration;if(f>1)return false;drawCast(s,f);return true})
}

function weather(t,n){
 const lamps=[[],[[7,32],[33,27],[52,31],[72,11],[95,15]],[[10,33],[32,33],[53,33],[74,33],[93,33]],[[17,23],[34,21],[67,21],[83,23]],[[6,26],[31,23],[76,23],[88,20]],[[8,29],[31,29],[70,9]],[[9,16],[33,17],[90,21]],[[17,23],[76,18],[87,18]],[[14,19],[83,16],[50,13]]]
 for(const [x,y] of lamps[n])glow(b,x*U,H*y/100,6.2*U,n===3?'#73fff3':'#ffb847',.21+.06*Math.sin(t*3.3+x)+.035*Math.cos(t*5))
 if(n===2)for(let k=0;k<3;k++){
 const q=(t*.42+k/3)%1
 for(let i=0;i<26;i++){
 const angle=2*PI*i/26
 const x=(27+k*24+Math.cos(angle)*q*8)*U,y=H*.1+U*(q*q*2+Math.sin(angle)*q*6)
 b.globalAlpha=Math.sin(PI*q);circle(b,x,y,U*.113,palette[k]);b.globalAlpha=1
 }}
 if(n===3)for(let i=0;i<11;i++){
 const x=(8+i*8.3+Math.sin(t+i)*1.4)*U,y=H*(.18+.08*Math.cos(i+t*.93))
 glow(b,x,y,U*2,'#14fbfd',.62);sign(b,7,x,y,U*.66,0)
 }
 if(n===6){
 const flash=Math.max(0,Math.cos(t*.92))**85
 b.fillStyle='rgba(180,165,255,'+(.23*flash)+')';b.fillRect(0,0,W,H)
 }
 if(n===1||n===7){
 for(let i=0;i<22;i++){
 const x=(n===1?38.8:29)+((i*11.07)%16),y=31+Math.sin(i*.86+t*1.7)*1.8+(i%4)*1.46
 b.fillStyle='rgba(152,250,255,'+(.28+.18*Math.sin(i+t*3))+')';b.fillRect(x*U,y*H/100,(.27+Math.sin(t+i)*.26)*U,1)
 }}
 const snow=n===4||n===5,rain=n===6
 for(let i=0;i<(snow?96:rain?128:32);i++){
 const x=((i*73.71+t*(1.4+i%3))%107-3+Math.sin(i+t*1.12)*1.55)*U,y=((i*35.68+t*(rain?82+i%15:3+i%7))%107-2)*H/100
 b.save();b.translate(x,y);b.rotate(rain?.1:i+t);b.globalAlpha=.45+Math.sin(t*1.2+i)*.28
 if(rain){b.fillStyle='#aec8f4';b.fillRect(0,0,.06*U,1.1*U)}
 else if(snow||i%3===2)circle(b,0,0,U*.13,i%3===2?'#fff4b1':'#eeffff')
 else{b.fillStyle=n===3?'#78b891':i%2?'#ffa094':'#f25c48';b.beginPath();b.ellipse(0,0,U*.33,U*(.06+.1*Math.abs(Math.sin(i+t*1.6))),0,0,PI*2);b.fill()}
 b.restore()
 }
}
async function sequence({src,to,foe,events,cut,k,m}){
 if(!S.motion){events.forEach(e=>flash(e,0));await delay(215);return}
 const id=+bodyAt(src).dataset.spirit,unit=foe.idx+3
 const full=k===2,guard=k===1,duration=m.duet?1120:full?890:guard?410:580
 if(guard||m.block)muteTime=performance.now()+duration+540
 const targets=guard?[src]:m.aoe?[3,4]:[to+3]
 if(m.pair>=0){await pairCast(m.pair,src,m.mate,targets);}
 energyFx(id,src,targets,full,duration,m.duet,guard)
 if(m.duet)for(let j=0;j<3;j++){
 if(src===j||bodyAt(j).parentElement.classList.contains('dead'))continue
 bolt(j,src,tones[+bodyAt(j).dataset.spirit],310);burst(j,'#ffe49d',15)
 }
 await delay(duration*.675)
 events.slice(0,cut).forEach(e=>flash(e,0))
 const rest=events.slice(cut)
 await delay(duration*.325)
 if(rest[0]?.kind!=='stop'){
 let dur=foe.all||foe.heavy?585:410
 const locs=foe.heal?[unit]:[0,1,2].filter(i=>(foe.all||i===foe.slot)&&!bodyAt(i).parentElement.classList.contains('dead'))
 energyFx(foe.foe,unit,locs,foe.thunder||foe.chill||foe.all,dur,false,foe.heal)
 await delay(dur*.67)
 }
 rest.filter(e=>e.kind!=='counter').forEach((e,i)=>flash(e,rest.slice(0,i).some(v=>v.side===e.side&&v.i===e.i)?1:0))
 const reply=rest.find(e=>e.kind==='counter')
 if(reply){
 bolt(foe.all?src:foe.slot,unit,'#6ffbea',189);note(90,.48,.18,.04);await delay(188);flash(reply,0)
 }
 await delay(rest.some(e=>e.kind==='awaken')?700:245)
}
function perform(id){
 if(demo===null)stageDemo=S.run.n
 demo=id
 dismiss();$('#stage').classList.add('demo')
 party.innerHTML=[2,3].map((j,i)=>'<div id="'+(i?'e0':'p2')+'" class="fighter" style="--x:'+spots[j][0]+'%;--foot:'+(100-spots[j][1])+'%;--w:20cqw;--h:20cqw">'+spriteSet(i?(id===3?4:3):id,!!i)+'</div>').join('')
 actors=[null,null,bodyAt(2),bodyAt(3)]
 head.innerHTML='<div class="previewName">'+nm(id)+'　✦　'+skill(id)+'</div><button class="scenePick" data-a="scene">'+place(stageDemo)+'　↻</button>'
 deck.innerHTML='<div class="barDemo">'+btn('prev','‹')+btn('try0',tr('攻击','攻撃','Hit'))+btn('try2',tr('灵术','霊術','Spell'),'primary')+btn('next','›')+btn('finish',tr('返回','戻る','Back'))+'</div>'
 decorate();if(S.motion&&pairMode===null)rehearse(true)
}
async function rehearse(full){
 locked=true
 try{
 
 let len=full?1170:760
 energyFx(demo,2,[3],full,len)
 await delay(len*.68);burst(3,tones[demo],34)
 actor('e',0).animate([{translate:'0 0'},{translate:U*2+'px 0',filter:'brightness(1.8)'},{translate:'0 0'}],{duration:280})
 await delay(len*.32+60)
 }finally{locked=false}
}

