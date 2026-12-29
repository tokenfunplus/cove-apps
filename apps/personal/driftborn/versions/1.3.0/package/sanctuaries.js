'use strict';
// A sanctuary has no food web, damage, score or persistent inventory.
// All positions, including the mirror image, are in Sea world units.
const Sanctuaries=(()=>{
 const {sin,cos,PI,min,max,hypot}=Math,tau=PI*2;
 const totals=[5,4,3,5],nightTotals=[8,6,5,8],radii=[2.65,4,1.65,1.7],cooldowns=[.55,1.1,1.1,4.4];
 const dashTime=()=>.95;
 const pulseTime=s=>cooldowns[s.zone];
 const reach=s=>s.p.r*[2.65,4,3,12][s.zone];
 function create(zone,seed,night=false){
  const s=Sea.create(seed,'race'),p=s.p,u=p.r;
  s.zone=s.region=zone;s.mode='sanctuary';
  p.inv=0;p.a=s.aim=0;
  // Keep the layout independent of any random rolls used for ambient animals.
  let state=s.seed;
  function roll(){
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   return state/4294967296
  }
  const h=s.shrine={
   radius:12*u,home:{x:0,y:0,r:2.75*u},nodes:[],frames:0,
   night,index:0,total:(night?nightTotals:totals)[zone],flash:0,miss:0
  };
  function node(x,y){
   const q={x:x*u,y:y*u,i:h.nodes.length,r:radii[zone]*u,active:zone!==0,done:false,flash:0};
   h.nodes.push(q);return q
  }
  if(zone===0){
   const angle=(roll()-.5)*.62;
   for(let i=0;i<4;i++){
    const a=angle+PI/4+i*PI/2;
    node(6.85*cos(a),6.85*sin(a))
   }
   // Each phrase visits all four stones. Avoid repeating the last
   // stone across the boundary so each flash reads as a new cue.
   h.sequence=[];
   for(let i=0;i<(night?2:1);i++){
    const remaining=[0,1,2,3];
    while(remaining.length){
     let next=Math.floor(roll()*remaining.length);
     if(remaining[next]===h.sequence.at(-1))next=(next+1)%remaining.length;
     h.sequence.push(remaining.splice(next,1)[0])
    }
   }
   if(!night)h.sequence.push(h.sequence[Math.floor(roll()*3)]);
   h.showing=true;h.demo=h.demoStep=-1;h.hintDelay=0
  }else if(zone===2){
   const side=roll()<.5?1:-1;
   const layout=night?[[4.3,0],[4.15,6.7],[8.45,-3.2],[8.45,3.2],[4.15,-6.7]]:[[0,0],[0,5.65],[0,-5.65]];
   for(const [x,y] of layout){
    const dx=night?x:4.4+roll()*2.5,dy=y*side+(night?0:roll()-.5);
    for(const sign of [-1,1]){
     const q=node(dx*sign,dy);
     q.active=q.i<2
    }
    if(night){
     const left=h.nodes.at(-2);
     left.x0=left.x;left.y0=left.y;left.phase=roll()*tau
    }
   }
   if(night)slide(h,u,0);
   h.hold=0;h.twin={x:-p.x,y:p.y,a:PI-p.a,r:u}
  }else{
   h.motion=0;
   const angle=roll()*tau;
   h.spin=(roll()<.5?1:-1)*(zone===1?(night?.18:.073):(night?.51:.305));
   for(let i=0;i<h.total;i++){
    const q=node(0,0);
    q.angle=angle+i*tau/h.total;q.phase=roll()*tau;
    if(zone===1)q.follow=false;
    orbit(q,h,u,zone)
   }
   if(zone===3){h.freeze=0;h.returning=false}
  }
  return s
 }
 function orbit(q,h,u,zone){
  const time=h.motion,phase=time*1.25+q.phase;
  const a=q.angle+h.spin*time+(h.night?.08:.14)*sin(phase);
  const d=u*((zone===1?8:7.25)+.92*cos(phase*.8));
  q.x=d*cos(a);q.y=d*sin(a)
 }
 function credit(h,q,emit){
  h.index++;q.flash=h.flash=1;h.miss=0;
  emit('shrineStep',q,h.index)
 }
 function lyre(s,cast,dt,emit){
  const h=s.shrine;
  if(h.showing){
   // At 60 Hz each preview lasts 36 ticks, with a short dark gap.
   const frame=h.frames-1,step=Math.floor(frame/36);
   if(step<h.total){
    h.demoStep=step;
    h.demo=frame%36<26?h.sequence[step]:-1;
    for(const q of h.nodes)q.active=q.i===h.demo;
    if(frame%36===0)emit('shrineCue',h.nodes[h.demo],h.demo);
    return
   }
   h.showing=false;h.demo=h.demoStep=-1;
   h.hintDelay=h.night?2:0;
   if(!cast)s.p.pc=0
  }
  const q=h.nodes[h.sequence[h.index]];
  h.hintDelay=max(0,h.hintDelay-dt);
  q.active=!h.hintDelay;
  if(!cast)return;
  if(Sea.dist(s.p,q)>q.r){
   h.miss=1;h.hintDelay=0;q.active=true;emit('shrineMiss',s.p);return
  }
  q.active=false;
  q.done=!h.sequence.includes(q.i,h.index+1);
  credit(h,q,emit);
  if(h.index<h.total){
   h.hintDelay=h.night?2:0;
   h.nodes[h.sequence[h.index]].active=!h.hintDelay
  }
 }
 function grove(s,cast,dt,emit){
  const {p,shrine:h}=s,u=p.r;
  h.motion+=dt;
  const home=Sea.dist(p,h.home)<=h.home.r;
  let closest=null;
  for(const q of h.nodes){
   if(q.done||q.follow)continue;
   orbit(q,h,u,1);
   if(cast&&q.active&&Sea.dist(p,q)<=q.r&&(!closest||Sea.dist(p,q)<Sea.dist(p,closest)))closest=q
  }
  if(closest){
   closest.follow=true;closest.flash=1;emit('shrineLead',closest)
  }
  for(const q of h.nodes){
   if(!q.follow)continue;
   // Spread the train around the swimmer. Near the nest each lantern
   // swims the last stretch on its own, even if the swimmer stops.
   const tx=home?0:p.x+cos(q.angle)*u*1.42;
   const ty=home?0:p.y+sin(q.angle)*u*1.42;
   const dx=tx-q.x,dy=ty-q.y;
   const amount=min(1,dt*4,dt*8.6*u/max(.01,hypot(dx,dy)));
   q.x+=dx*amount;q.y+=dy*amount;
   const d=hypot(q.x,q.y),edge=h.radius-u;
   if(d>edge){q.x*=edge/d;q.y*=edge/d}
   if(home&&Sea.dist(q,h.home)<=h.home.r){
    q.active=q.follow=false;q.done=true;credit(h,q,emit)
   }
  }
  const occupied=h.night&&h.nodes.some(q=>q.follow);
  for(const q of h.nodes)q.active=!q.done&&(!occupied||q.follow)
 }
 function slide(h,u,t){
  // Move both targets from one anchor so the reflection never drifts.
  for(let i=0;i<h.nodes.length;i+=2){
   const left=h.nodes[i],right=h.nodes[i+1];
   if(left.done)continue;
   left.x=left.x0+u*.79*cos(t*1.18+left.phase);right.x=-left.x;
   left.y=right.y=left.y0+u*.65*sin(t*.94+left.phase)
  }
 }
 function mirror(s,cast,dt,emit){
  const {p,shrine:h}=s;
  if(h.night)slide(h,p.r,s.age);
  if(cast)p.vx=p.vy=p.dash=0;
  h.twin.x=-p.x;h.twin.y=p.y;h.twin.a=PI-p.a;
  const a=h.nodes[h.index*2],b=h.nodes[h.index*2+1];
  const aligned=(Sea.dist(p,a)<=a.r||Sea.dist(p,b)<=b.r)&&hypot(p.vx,p.vy)<2.3*p.r;
  h.hold=max(0,min(1,h.hold+dt*(aligned?1/.85:-2)));
  if(h.hold<1-1e-8)return;
  a.active=b.active=false;a.done=b.done=true;b.flash=1;
  credit(h,a,emit);
  if(h.index<h.total){
   h.hold=0;h.nodes[h.index*2].active=h.nodes[h.index*2+1].active=true
  }else h.hold=1
 }
 function forge(s,cast,dt,emit){
  const {p,shrine:h}=s;
  h.freeze=cast?(h.night?1.6:2.6):max(0,h.freeze-dt);
  if(!h.freeze)h.motion+=dt;
  for(const q of h.nodes){
   if(q.done)continue;
   orbit(q,h,p.r,3);
   if(!p.dash||Sea.dist(q,p)>q.r)continue;
   q.active=false;q.done=true;p.cd=min(p.cd,.25);
   if(h.index+1===h.total)h.returning=true;
   credit(h,q,emit)
  }
 }
 function contain(p,radius){
  const d=hypot(p.x,p.y),edge=radius-p.r;
  if(d<=edge)return;
  // Keep tangential momentum so glancing dashes slide around the rim.
  const x=p.x/d,y=p.y/d,out=max(0,p.vx*x+p.vy*y);
  p.x=x*edge;p.y=y*edge;p.vx-=x*out;p.vy-=y*out
 }
 function step(s,input,dt,emit=()=>{}){
  const h=s.shrine,p=s.p;
  if(s.cleared||!h.frames&&!input.x&&!input.y&&!input.pulse&&!input.dash)return;
  h.frames++;s.age=h.frames/60;
  h.miss=max(0,h.miss-dt/.75);h.flash=max(0,h.flash-dt/.75);
  for(const q of h.nodes)q.flash=max(0,q.flash-dt/.75);
  s.wave=max(0,s.wave-dt);
  let cast=false;
  Sea.swim(s,{x:0,y:0,...input},dt,(key,e)=>{
   if(key==='pulse'){cast=true;p.pc=pulseTime(s)}
   if(key==='dash')p.cd=dashTime(s);
   emit(key,e)
  });
  contain(p,h.radius);
  if(s.zone===0)lyre(s,cast,dt,emit);
  if(s.zone===1)grove(s,cast,dt,emit);
  if(s.zone===2)mirror(s,cast,dt,emit);
  if(s.zone===3)forge(s,cast,dt,emit);
  if(h.index===h.total&&(!h.returning||Sea.dist(p,h.home)<=h.home.r)){
   s.cleared=true;emit('shrineClear',p)
  }
 }
 return {create,step,dashTime,pulseTime,reach}
})();
