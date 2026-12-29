'use strict';
Object.assign(Lex,{
 rescues:['送回的幼鱼','Hatchlings reunited','群れに帰した稚魚','무리로 돌려보낸 치어'],
 rescued:['幼鱼归队','Shoal reunited','群れに合流','무리에 합류했어요'],
 rescueTip:['浮游潮中，靠近带爱心的幼鱼。慢游带它归队，落后时用脉冲召回。','Look for a heart in a bloom. Lead the hatchling to its shoal and pulse if it falls behind.','光の群れの中でハートの稚魚を探そう。群れへ案内し、離れたらパルスで呼び戻そう。','빛의 물결 속 하트가 뜬 치어를 무리로 이끌어 주세요. 뒤처지면 파동으로 불러요.'],
 rescueMeet:['靠近爱心，带幼鱼回家','Swim to the heart to guide a hatchling','ハートの稚魚に近づこう','하트가 뜬 치어에게 다가가세요'],
 rescueLead:['慢游，带幼鱼回到鱼群','Lead the hatchling to the shoal at an easy pace','ゆっくり泳いで稚魚を群れへ','천천히 헤엄쳐 치어를 무리로 이끌어 주세요'],
 rescueCall:['幼鱼落后了，释放脉冲召回','Pulse to call the hatchling back','パルスで稚魚を呼び戻そう','파동으로 치어를 불러 주세요'],
 rescueWait:['游回幼鱼身边','Swim back to the hatchling','稚魚のそばに戻ろう','치어 곁으로 돌아가세요'],
 rescueStay:['在鱼群里等幼鱼跟上','Wait in the shoal for the hatchling','群れの中で稚魚を待とう','무리 속에서 치어를 기다리세요']
});

// The hatchling is a companion, outside the food web. Its whole encounter
// lives in the existing voyage log, including the once-per-region marker.
const Rescue=(()=>{
 const {cos,sin,PI,min,max,atan2}=Math, tau=PI*2;
 const forms=[22,46,60,93], tether=8, callRange=17, nursery=3.6;
 const mint='#81ffe4', gold='#ffcf81';
 const along=(p,a,d)=>({x:p.x+cos(a)*d,y:p.y+sin(a)*d});
 function current(s){
  const v=s.voyage,h=v?.rescue;
  if(h&&s.mode==='story'&&!s.apex&&!s.dead&&!s.cleared&&h.zone===s.zone&&v.cycle===s.cycle&&!h.gone)return h
 }
 function bloom(s,at){
  const v=s.voyage,p=s.p;
  if(s.mode!=='story'||s.dead||s.cleared||s.apex||!v||v.rescue?.zone===s.zone)return;
  const a=atan2(at.y-p.y,at.x-p.x),unit=p.r;
  // Place the little one just beside the feeding lane. Prefer a clear
  // destination away from toxic plumes, currents and unfinished relics.
  function clear(origin,angles,d){
   let best,score=-Infinity;
   for(const turn of angles){
    const q=along(origin,a+turn,d*unit);
    let room=5*unit;
    for(const e of s.terrain)if(e.k)room=min(room,Sea.dist(q,e)-e.r);
    for(const site of v.sites)if(!site.done){
     room=min(room,Sea.dist(q,site)-unit*3);
     for(const m of site.items)if(!m.taken)room=min(room,Sea.dist(q,m)-unit)
    }
    if(room>score){best=q;score=room}
   }
   return best
  }
  const side=s.zone%2?1:-1;
  const pos=clear(at,[1.55,-1.55,1.03,-1.03].map(n=>n*side),2.55);
  const home=clear(pos,[.82,-.82,1.72,-1.72,.22,-.22,2.4,-2.4].map(n=>n*side),15+s.zone*1.7);
  v.rescue={...pos,home,zone:s.zone,k:forms[s.zone],r:unit*.71,a:a+PI,call:0,following:false,done:false}
 }
 function separated(h,p){return !h.call&&Sea.dist(h,p)>tether*p.r}
 function step(s,dt,cast,emit){
  const h=current(s),p=s.p;
  if(!h||h.done||s.offers.length||s.voyage.choice)return;
  const d=Sea.dist(h,p)/p.r;
  if(d>30){h.gone=true;return}
  if(!h.following){
   if(d>1.95)return;
   h.following=true;if(!cast)p.pc=0;
   emit('rescueStart',h)
  }
  h.call=max(0,h.call-dt);
  if(cast&&d<=callRange)h.call=1.05;
  if(h.call)h.surge=((h.surge||0)+dt*5)%tau;
  const late=separated(h,p);
  // When the player waits on the rim, swim the final stretch into the
  // school. Maintaining the normal trailing distance would strand us.
  const target=!late&&Sea.dist(p,h.home)<=nursery*p.r?h.home:p;
  h.a+=Sea.turn(h.a,atan2(target.y-h.y,target.x-h.x))*min(1,dt*9);
  if(late)return;
  // Approach smoothly without crowding the player. A pulse gives the
  // straggler a short burst of speed, even after the tether breaks.
  const gap=target===p?max(0,d-1.35):Sea.dist(h,target)/p.r;
  const speed=min(h.call?25:7.8,gap*(h.call?9:5));
  h.x+=cos(h.a)*speed*p.r*dt;h.y+=sin(h.a)*speed*p.r*dt;
  if(Sea.dist(h,h.home)>nursery*p.r||Sea.dist(p,h.home)>(nursery+1)*p.r)return;
  h.done=true;h.time=s.age;
  const points=(s.zone+1)*150;
  s.voyage.rescues=(s.voyage.rescues||0)+1;
  s.score+=points;p.hp=min(100,p.hp+12);
  emit('rescue',h,points)
 }
 function hint(s){
  const h=current(s),p=s.p;
  if(!h||h.done)return '';
  if(!h.following)return Sea.dist(p,h)<p.r*6.5?txt('rescueMeet'):'';
  if(separated(h,p))return txt(p.pc||Sea.dist(p,h)>callRange*p.r?'rescueWait':'rescueCall');
  return txt(Sea.dist(p,h.home)<=nursery*p.r?'rescueStay':'rescueLead')
 }
 function draw(c,s,t,W,H,X,Y,z,low){
  const h=current(s);
  if(!h||h.done&&s.age-h.time>=2)return;
  const R=s.p.r*z,late=h.following&&separated(h,s.p),color=late?gold:mint;
  const visible=(x,y)=>x>-5*R&&y>-5*R&&x<W+5*R&&y<H+5*R;
  function swimmer(x,y,a,r,seed,young=false){
   c.save();c.translate(x,y);c.rotate(a);
   const phase=seed+t*5+(young?h.surge||0:0);
   Vision.beast(c,h.k,r,t,{speed:young&&h.call?1:.55,phase,turn:.18*sin(t*3+seed),seed,detail:!low});
   c.restore()
  }
  function beacon(x,y,r,col){
   c.save();c.translate(x,y);
   const glow=c.createRadialGradient(0,0,0,0,0,r*1.55);
   glow.addColorStop(0,col+'64');glow.addColorStop(1,col+'00');
   c.fillStyle=glow;c.fillRect(-r*1.55,-r*1.55,r*3.1,r*3.1);
   c.strokeStyle=col+'b4';c.lineWidth=1.2;
   for(let i=0;i<3;i++){
    const a=t*.72+i*tau/3;
    c.beginPath();c.arc(0,0,r,a,a+1.72);c.stroke()
   }
   c.translate(0,-r-10+2*sin(t*3.2));
   const size=max(7,min(11,R*.44));c.scale(size,size);
   c.beginPath();c.moveTo(0,.85);
   c.bezierCurveTo(-1.92,-.58,-.53,-1.45,0,-.58);
   c.bezierCurveTo(.53,-1.45,1.92,-.58,0,.85);
   c.lineWidth=.43;c.strokeStyle='#03304a';c.stroke();c.fillStyle=col;c.fill();c.restore()
  }
  c.save();
  const x=X(h),y=Y(h),hx=X(h.home),hy=Y(h.home);
  if(h.done)c.globalAlpha=max(0,1-(s.age-h.time)/2);
  if(h.following&&visible(hx,hy)){
   beacon(hx,hy,R*nursery,mint);
   for(let i=0;i<3;i++){
    const a=t*.67+i*tau/3;
    swimmer(hx+R*2.28*cos(a),hy+R*1.66*sin(a),a+PI/2,R*(.87+i*.09),i+1)
   }
  }
  if(visible(x,y)){
   if(!h.done)beacon(x,y,1.21*R,color);
   swimmer(x,y+.11*R*sin(3*t),h.a+.12*cos(2*t),max(h.r*z,.54*R),4,true)
  }
  if(h.following&&!h.done){
   const target=late?h:h.home,dist=Sea.dist(target,s.p)*z;
   if(dist>R*(late?2:nursery)){
    c.translate(X(s.p),Y(s.p));c.rotate(atan2(Y(target)-Y(s.p),X(target)-X(s.p)));
    c.fillStyle=color;
    const length=min(dist-R*(late?1.38:2.7),max(W,H));
    for(let i=0;i<12;i++){
     const u=(i/12+t*.57)%1,d=R*2.9+u*(length-R*2.9);
     if(d>length)continue;
     c.beginPath();c.arc(d,4*sin(7*u-t*4),2*sin(u*PI),0,tau);c.fill()
    }
    c.translate(2.5*R,0);
    c.beginPath();c.moveTo(9,0);c.lineTo(-5,-6);c.lineTo(-2,0);c.lineTo(-5,6);c.closePath();
    c.strokeStyle='#03304a';c.lineWidth=2;c.stroke();c.fill()
   }
  }
  c.restore()
 }
 return {bloom,step,hint,draw}
})();
