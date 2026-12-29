'use strict';
// Sanctuary progress belongs to the profile. Temporary arena and companion
// motion never enter the food chain or consume the seeded ocean's random stream.
const Shoal=(()=>{
 const {sin,cos,atan2,PI,min,max}=Math;
 const zones=[0,1,2,3],ids=z=>Array.from({length:5},(_,i)=>121+z*5+i);
 const cleared=(db,z)=>!!db.sanctuaries?.[z]?.wins;
 const count=db=>zones.filter(z=>cleared(db,z)).length;
 const canFollow=(db,k)=>Number.isInteger(k)&&k>=121&&k<=140&&cleared(db,Sea.regionOf(k));
 function select(db,k){
  if(k!==0&&!canFollow(db,k))return false;
  db.companion=k;return true
 }
 function discover(db,k){
  if(db.found[k])return false;
  db.found[k]=true;db.recent=k;return true
 }
 function finish(db,s,story){
  if(!s.shrine||!s.cleared||s.shrine.recorded)return false;
  const h=s.shrine,z=s.zone;
  h.recorded=true;
  for(const k of ids(z))discover(db,k);
  const old=db.sanctuaries[z];
  const key=h.night?'nightBest':'best';
  db.sanctuaries[z]={...old,wins:(old?.wins||0)+1,[key]:min(h.frames,old?.[key]||Infinity)};
  if(story?.mode==='story'&&story.zone===z&&story.door?.zone===z&&!claimed(story)){
   (story.shrineVisits??={})[z]=story.cycle;
   story.door=null;story.reroll++;h.bonus=true;
  }
  return true
 }
 const claimed=s=>s.shrineVisits?.[s.zone]===s.cycle;
 const near=s=>s.mode==='story'&&!s.apex&&!s.dead&&!s.cleared&&s.door?.zone===s.zone&&Sea.dist(s.door,s.p)<s.p.r*6;
 function door(s){
  if(s.mode!=='story')return;
  if(s.apex||s.dead||s.cleared||claimed(s)){s.door=null;return}
  const p=s.p;
  if(!s.door||s.door.zone!==s.zone||Sea.dist(s.door,p)>p.r*34){
   const a=s.aim+.42*(s.zone%2?-1:1);
   s.door={zone:s.zone,x:p.x+p.r*10*cos(a),y:p.y+p.r*10*sin(a)}
  }
  s.door.r=2.3*p.r
 }
 function follow(s,k,dt){
  const p=s.p;
  if(!k||s.mode!=='story'){s.friend=null;return}
  const a=p.a+PI+.56*sin(s.age*.85)+.28,r=p.r*(2.45+.26*cos(s.age*1.74));
  const x=p.x+cos(a)*r,y=p.y+sin(a)*r;
  if(s.friend?.k!==k||Sea.dist(s.friend,p)>p.r*17)s.friend={x,y,k,a:p.a,glow:0,phase:0};
  const f=s.friend,d=Sea.dist(f,{x,y})/p.r;
  const turn=Sea.turn(f.a,d>.6?atan2(y-f.y,x-f.x):p.a);
  f.a+=turn*min(1,dt*6.5);f.turn=sin(turn);
  const gain=1-Math.exp(-dt*(4+min(d,6)));
  f.x+=(x-f.x)*gain;f.y+=(y-f.y)*gain;
  f.phase+=dt*(3+min(6,d*2));f.glow=max(0,f.glow-dt*1.55)
 }
 function aid(s,name,e){
  const f=s.friend,p=s.p;
  if(s.mode!=='story'||!f)return;
  const z=Sea.regionOf(f.k);
  if(z===0&&name==='dash'&&p.pc>0)p.pc=max(0,p.pc-.45);
  else if(z===1&&name==='eat'&&e.rare&&p.hp<100)p.hp=min(100,p.hp+4);
  else if(z===2&&name==='hurt'&&p.hp>0)p.inv+=.4;
  else if(z===3&&name==='bite'&&p.cd>0)p.cd=max(0,p.cd-.45);
  else return;
  f.glow=1
 }
 function residents(s,db,dt,emit){
  const p=s.p,h=s.shrine;
  if(!h.residents)h.residents=ids(s.zone).map((k,i)=>({k,a:i*2*PI/5-.31,flash:0}));
  for(const [i,f] of h.residents.entries()){
   const phase=s.age*1.25+i*1.72,theta=f.a+s.age*.12+.13*sin(phase);
   const radius=p.r*(10.8+.73*sin(phase*.84));
   // A nearby call brings a resident alongside for a short swim. Arrivals
   // and departures are eased instead of teleporting the visitor to the rim.
   const x=cos(theta)*radius,y=sin(theta)*radius;
   if(f.x===undefined)Object.assign(f,{x,y,heading:theta+PI*.5,visit:0});
   if(s.wave>=.719&&Sea.dist(f,p)<p.r*4.4)f.visit=2.4;
   f.visit=max(0,f.visit-dt);
   const a=p.a+PI+(i%2?1:-1)*(.85+.35*sin(phase*2));
   const approach=min(1,f.visit*1.65);
   const tx=x+(p.x+p.r*2.1*cos(a)-x)*approach,ty=y+(p.y+p.r*2.1*sin(a)-y)*approach;
   const dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy);
   const gain=min(dt*6.6,dt*p.r*7/max(.01,d));
   f.x+=dx*gain;f.y+=dy*gain;
   const face=d>p.r*.22?atan2(dy,dx):f.visit?p.a:theta+PI*.5-.17*cos(phase*.84);
   f.heading+=Sea.turn(f.heading,face)*min(1,dt*7);
   f.flash=max(0,f.flash-dt*1.7);
   if(h.frames&&Sea.dist(p,f)<p.r*3.65&&discover(db,f.k)){
    f.flash=1;emit(f)
   }
  }
 }
 return {ids,cleared,count,canFollow,select,finish,door,near,follow,aid,residents}
})();
