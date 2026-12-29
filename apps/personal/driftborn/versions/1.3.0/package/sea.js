'use strict';
// The simulation uses world units. Only the camera changes scale as a lineage grows.
const Sea=(()=>{
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const lineages=['','fin','shell','lure','pulse'];
const genes=['fin','jaw','shell','lure','venom','pulse','heal','barb','phase'];
const zoos=[[1,1,2,2,3,4,5,6],[2,3,4,5,6,7,7,8,9,10],[4,7,8,9,10,11,12,13,14,15],[8,10,11,12,13,14,15,16,17]];
const levels=[0,-3,-2,-.35,.7,1.5,2.4,1.3,3.2,4.4,5.2,5.9,6.7,7.6,8.2,8.8,10.2,11.5,13];
const hunters=[6,8,9,12,14,16,17];
const fire=[4,10,15,16,18];
const specials=typeof window==='object'?window.Bestiary||{}:{};
const profiles=typeof window==='object'?window.Instinct:globalThis.Instinct;
const fallback={gait:'wing',style:'shoal',cadence:1,turn:1,reach:7.5};
const regionOf=id=>id>100?Math.floor((id-101)%20/5):id<=18?[0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,2,3,3,3][id]:id<39?0:id<60?1:id<80?2:3;
const variants=Array.from({length:4},(_,z)=>Object.keys(specials).map(Number).filter(n=>n>=19&&n<=120&&regionOf(n)===z));
const locals=variants.map(list=>list.filter(id=>id>100));
const type=k=>specials[k]?.base||k;
const guardians=[6,12,16,18];
const rate=[0,17,38,43,30,21,86,58,67,68,40,45,80,50,90,52,77,104,61];
const size=lv=>13*Math.pow(1.213,lv);
const unit=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d];
function place(p,a,d){const [x,y]=unit(a,d);return {x:p.x+x,y:p.y+y}}
function create(seed,mode='story',lineage=0){
 const g=Object.fromEntries(genes.map(k=>[k,0]));
 if(lineage)g[lineages[lineage]]=1;
 const s={seed:seed>>>0,mode,lineage,score:0,age:0,stage:0,xp:0,zone:0,cycle:0,genes:g,aim:0,
  p:{x:0,y:0,vx:0,vy:0,r:13,a:-.16,hp:100,inv:2,dash:0,cd:0,pc:0,bite:0,hurt:0,atk:0,slow:0,gaze:0,gulp:0},
  life:[],food:[],shots:[],terrain:[],apex:null,scanned:{},counts:{},kills:0,harvest:0,combo:0,chain:0,best:0,
  offers:[],reroll:1,dead:false,cleared:false,revived:false,storyClear:false,why:0,last:0,wave:0,bloom:19,streak:0,danger:0,region:0};
 if(mode!=='race')populate(s,true);
 return s
}
function roll(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function pick(s,list){return list[Math.floor(roll(s)*list.length)]}
function tier(s){return s.stage%3}
function needed(s){return 82+s.stage*24}
function scale(s){return s.p.r/(19+s.stage*.97)}
function depth(s){return Math.round(3*Math.pow(1.69,s.stage+Math.min(.99,s.xp/needed(s)))+s.cycle*1800)}
function dashTime(s){return 2.05-.25*s.genes.fin}
function pulseTime(s){return 7.5-1.3*s.genes.pulse}
function reach(s){return s.p.r*(9.7+1.75*s.genes.pulse)}
function isFood(s,e){return e.r*(e.trait==="shell"&&e.stun<=0?1.13:1)<=s.p.r*(.96+.081*s.genes.jaw+(e.stun>0?.10:0))&&!e.boss}
function poisonous(e){return [5,10,15].includes(type(e.k))||e.trait==="thorn"}
function canEat(s,e){return isFood(s,e)&&(!poisonous(e)||s.genes.venom>0||e.stun>0||s.p.dash>0)}
function addLife(s,at,k,r){
 const v=roll(s);
 if(!k){
  const useRare=variants[s.zone].length&&roll(s)<.69;const menu=useRare?(tier(s)===1&&locals[s.zone].length&&v<.31?locals[s.zone]:variants[s.zone]):zoos[s.zone],lo=menu.filter(id=>levels[type(id)]<=s.stage+.05);
  const hi=menu.filter(id=>levels[type(id)]>s.stage+.05);
  k=pick(s,v<.67&&lo.length?lo:hi.length?hi:menu)
 }
 const base=type(k),trait=specials[k]?.trait||"";const weight=clamp(levels[base]-s.stage,-4.3,2.85);
 const boss=false;
 const e={x:at.x,y:at.y,k,r:r||s.p.r*Math.pow(1.213,weight)*(.82+.35*roll(s)),a:roll(s)*TAU,phase:roll(s)*TAU,
  seed:roll(s)*128,trait,drift:0,turn:0,swim:roll(s)*TAU,used:false,speed:rate[base]*(.93+.2*roll(s)),vx:0,vy:0,stun:0,bite:0,cd:1.7+roll(s)*4,cast:0,burst:0,scare:0,hurt:0,boss};
 e.rest=e.charge=e.gulp=e.lunge=e.gaze=e.swivel=e.alarm=e.finLag=e.wind=e.pounce=0;
 e.senseAt=0;e.mark=null;e.driftAim=null;e.socialX=e.socialY=e.flowX=e.flowY=0;
 s.life.push(e);return e
}
function addFood(s,at,rare=false){
 s.food.push({...at,seed:roll(s)*TAU,rare,r:(rare?.26:.135+.075*roll(s))*s.p.r})
}
function patch(s,at,n){
 for(let i=0;i<n;i++)addFood(s,place(at,roll(s)*TAU,s.p.r*roll(s)*3.8),roll(s)<.086)
}
function ground(s,close=false){
 const k=pick(s,s.zone===0?[0,0,0,1,2]:s.zone===1?[0,1,1,2]:[0,1,2,2])
 const radius=(2.5+roll(s)*1.85)*s.p.r;
 for(let i=0;i<6;i++){
  const at=place(s.p,roll(s)*TAU,s.p.r*(close?8+roll(s)*29:34+roll(s)*9));
  if(s.terrain.every(t=>dist(at,t)>t.r+radius*1.55)){
   s.terrain.push({...at,k,r:radius,seed:roll(s)*TAU})
   if(k!==2)patch(s,at,3);return
  }
 }
}
function spawn(s,close=false){
 const at=place(s.p,roll(s)*TAU,s.p.r*(close?8+roll(s)*38:37+roll(s)*10));
 const e=addLife(s,at);
 if(e.r>s.p.r*.96&&dist(s.p,e)<s.p.r*13)Object.assign(e,place(s.p,roll(s)*TAU,s.p.r*16));
 if(e.trait==="flock"||([2,3,7,14].includes(type(e.k))&&roll(s)<.26)){
  for(let j=0;j<2;j++){const v=addLife(s,place(e,roll(s)*TAU,e.r*(2.4+roll(s)*2)),e.k,e.r*(.77+roll(s)*.18));v.a=e.a}
 }
}
function populate(s,first){
 const u=s.p.r;
 for(let i=0;i<12;i++)ground(s,true);
 for(let j=0;j<38;j++)patch(s,place(s.p,roll(s)*TAU,(6+roll(s)*39)*u),4);
 for(let i=0;i<68;i++)spawn(s,true);
 if(first){
  s.life=s.life.filter(e=>dist(s.p,e)>u*12);
  s.terrain=s.terrain.filter(e=>dist(s.p,e)>u*14);
  for(let j=0;j<9;j++)addFood(s,place(s.p,-.12+.22*Math.sin(j*.63),u*(2.2+j*.93)),j===4);
  for(const [k,a,d,r] of [[1,-.23,5.4,.51],[2,.2,8.4,.61],[3,-.55,11,.83],[1,2.3,5,.55],[2,2.95,9,.6],[3,1.4,9,.74],[4,-1.46,11,1.18],[6,2.56,15,1.45],[5,.58,14,1.12]]){
   const e=addLife(s,place(s.p,a,d*u),k,u*r);e.cd+=3;e.a=a+Math.PI
  }
 }
}
function cards(s,again=false){
 const possible=genes.filter(k=>s.genes[k]<3);
 if(again&&possible.length<4)return;
 const prev=s.offers;
 s.offers=[];
 const take=q=>{let key=pick(s,q);s.offers.push(key);possible.splice(possible.indexOf(key),1)};
 if(!again&&s.stage===1&&s.cycle===0){
  take(['fin','lure']);take(['jaw','barb']);take(['shell','heal']);return
 }
 while(s.offers.length<3&&possible.length){
  const options=possible.filter(k=>!prev.includes(k));
  take(options.length?options:possible)
 }
}
function choose(s,key){
 if(!s.offers.includes(key))return false;
 s.genes[key]++;s.offers=[];s.p.inv=Math.max(s.p.inv,2);s.p.hp=Math.min(100,s.p.hp+18);
 s.p.pc=0;s.p.cd=0;return true
}
function reroll(s){if(s.reroll&&s.offers.length){s.reroll--;cards(s,true)}}
function advance(s,emit){
 const p=s.p;
 s.xp=0;s.stage++;p.r=size(s.stage);s.shots.length=0;
 if(s.stage%3===0){
  s.zone++;s.terrain=[];s.reroll=1;s.last=0;s.bloom=12;p.hp=100;
  if(s.zone===4){
   s.cleared=true;s.storyClear=true;s.score+=1500;emit('clear',p);return
  }
  s.life=s.life.filter(e=>!e.gone&&dist(e,p)<p.r*9&&e.r>p.r*.35);
  s.food=s.food.filter(e=>dist(e,p)<p.r*10);
  populate(s,false)
 }
 // A small school greets the swimmer as the new habitat comes into view.
 if(tier(s)===1)locals[s.zone].forEach((id,i)=>{
  const e=addLife(s,place(p,s.aim+(i-2)*.68,p.r*(i%2?12:10)),id);
  e.cd+=1.6;e.a=s.aim+Math.PI
 });
 cards(s);emit('evolve',p)
}
function infinity(s){
 if(!s.cleared)return;
 s.cleared=false;s.cycle++;s.zone=0;s.stage=0;s.region=0;s.inlet=0;s.xp=0;
 s.revived=false;s.life=[];s.food=[];s.terrain=[];s.p.x=s.p.y=0;s.p.r=size(0);s.p.hp=100;s.p.inv=3;s.p.cd=s.p.pc=0;
 s.reroll=1;s.bloom=12;
 for(const k of genes)s.genes[k]=Math.min(1,s.genes[k]);
 populate(s,false)
}
function summon(s,emit){
 const p=s.p,k=guardians[s.zone],e=addLife(s,place(p,p.a+.2,14*p.r),k,p.r*(2.6+s.zone*.17));
 s.life.pop();e.boss=true;e.cd=4;e.age=0;e.stun=0;e.spin=0;e.open=0;
 e.nodes=Array.from({length:3+s.zone},(_,i)=>({i,a:TAU*i/(3+s.zone),x:e.x,y:e.y,r:p.r*.47}));
 s.apex=e;emit('boss',e)
}
function eat(s,e,emit){
 const p=s.p,k=e.k||0;
 p.bite=.245;p.gulp=.6;p.meal=k?Math.min(1.3,e.r/p.r):.31;s.harvest++;
 s.combo=s.chain>0?Math.min(40,s.combo+1):1;s.chain=2.7;s.best=Math.max(s.best,s.combo);
 const bulk=k?Math.max(3,Math.ceil(5*e.r/p.r)):e.rare?3:1;
 const points=Math.round(bulk*(s.stage+2)*2*(1+.1*Math.min(12,s.combo-1)));
 const earned=s.apex&&!e.boss?Math.ceil(points*.12):points;s.score+=earned;
 if(k){s.kills++;s.counts[k]=(s.counts[k]||0)+1}
 if(e.boss)s.score+=350*(s.zone+1);
 p.hp=Math.min(100,p.hp+(k?2.35:0)+(e.rare?1.5:0)+.065*bulk*s.genes.heal+(e.trait==="mend"?7:0)+(k&&poisonous(e)?Math.max(0,s.genes.venom-1)*3:0));
 emit(k?'bite':'eat',e,earned);
 if(s.apex)return;
 s.xp+=bulk;
 p.r=size(s.stage+Math.min(.999,s.xp/needed(s)));
 if(s.xp>=needed(s)&&!s.offers.length){
  if(tier(s)===2)summon(s,emit);
  else advance(s,emit)
 }
}
function hit(s,e,h,emit){
 const p=s.p;if(p.inv>0||p.dash>0||s.offers.length||s.dead||s.cleared)return;
 // The introductory waters forgive an extra bump. Guardian attacks,
 // timed challenges and subsequent cycles retain full damage.
 const scale=s.mode==='story'&&!s.cycle&&!e.boss&&!e.fromGuardian?(s.zone===0?.92:s.zone===1?.95:1):1;
 p.hp-=Math.ceil(h*Math.pow(.79,s.genes.shell)*(1+.12*s.cycle)*scale);p.inv=1.52;p.hurt=.46;
 s.combo=0;s.chain=0;s.why=e.k||-1;
 let a=Math.atan2(p.y-e.y,p.x-e.x);
 p.vx+=Math.cos(a)*p.r*21;p.vy+=Math.sin(a)*p.r*21;
 if(e.k&&!e.boss){e.scare=1.7}
 emit('hurt',p);
 if(p.hp<=0){p.hp=0;s.dead=true;emit('death',p)}
}
function dash(s,emit){
 let p=s.p;if(p.cd>0||s.offers.length||s.dead||s.cleared)return;
 p.cd=dashTime(s);p.dash=.21+.024*s.genes.phase;p.inv=Math.max(p.inv,p.dash+.08+.16*s.genes.phase);
 p.a=s.aim;p.slow=0;emit('dash',p)
}
function canParry(s){
 const b=s.apex;
 return !!b&&b.cast>0&&b.cast<=.46&&s.p.pc<=0&&dist(b,s.p)<reach(s)+b.r
}
function pulse(s,emit){
 let p=s.p;if(p.pc>0||s.offers.length||s.dead||s.cleared)return;
 const b=s.apex,counter=canParry(s);
 p.pc=pulseTime(s);s.wave=.72;s.wx=p.x;s.wy=p.y;p.inv=Math.max(p.inv,.38);
 const radius=reach(s);
 for(const e of s.life)if(dist(e,p)<radius+e.r){
   e.stun=2.45+s.genes.pulse*.45;e.burst=0;e.cast=0;e.hurt=.35;e.cd+=1;e.scare=e.stun+.55;
   if(!isFood(s,e)){e.r=Math.max(e.r*(.90-.04*s.genes.barb),p.r*.65);e.vx=(e.x-p.x)*1.18;e.vy=(e.y-p.y)*1.18}
 }
 for(const e of s.food)if(dist(e,p)<p.r*(3.5+.7*s.genes.pulse)){e.pull=.85}
 s.shots=s.shots.filter(e=>dist(e,p)>radius)
 if(b&&(!b.guard||counter)&&dist(b,p)<radius+b.r){
  b.stun=1.8+.27*s.genes.pulse;b.cast=b.burst=0;b.cd=Math.max(2,b.cd);
  if(counter){
   b.guard=0;p.cd=0;p.inv=Math.max(p.inv,.85);
   // A regenerated final core must not grant repeat points.
   const mark=1<<b.nodes.length,points=b.counters&mark?0:75;
   b.counters|=mark;s.score+=points;
   emit('parry',b,points)
  }
 }
 emit('pulse',p)
}
function shoot(s,e,a,speed=116){
 const u=scale(s);
 s.shots.push({...place(e,a,e.r*.77),vx:Math.cos(a)*speed*u,vy:Math.sin(a)*speed*u,r:s.p.r*.23,ttl:3.6,k:e.k,fromGuardian:!!e.boss})
}
const rushTime=.45,rushSpeed=495;
// Both the launch and its warning use the same locked heading and openings.
function guardianPattern(s){
 const b=s.apex,a=b.lockAngle??b.a;
 if(s.zone===3)return {a,gap:.49};
 const rush=s.zone!==1?rushSpeed*rushTime*scale(s):0;
 const rays=[];
 if(s.zone===1){
  const exit=a+(b.volley%2===1?-1:1)*TAU/10;
  for(let i=1;i<10;i++)rays.push(exit+i*TAU/10);
  return {a,rays,exit}
 }
 if(s.zone===2)for(let i=0;i<6;i++)rays.push(a+(i+.5)*TAU/6);
 return {a,rays,rush}
}
function unleash(s,b){
 const pattern=guardianPattern(s);
 b.a=pattern.a;b.cast=0;b.cd=5.1-s.zone*.35;
 if(s.zone===3){
  b.front={x:b.x,y:b.y,k:b.k,fromGuardian:true,r:b.r,...pattern};
  return
 }
 if(pattern.rush)b.burst=rushTime;
 for(const angle of pattern.rays){
  shoot(s,b,angle,138);
  if(s.zone===1)shoot(s,b,angle,79)
 }
 if(s.zone===1)b.volley=(b.volley||0)+1
}
function pressure(s,b,dt,emit){
 const f=b.front,p=s.p;
 // The wave stays at its launch point and leaves two side passages.
 f.r+=dt*p.r*6;
 const theta=Math.atan2(p.y-f.y,p.x-f.x)-f.a;
 if(Math.abs(dist(f,p)-f.r)<p.r*.94&&Math.abs(Math.cos(theta))>Math.sin(f.gap)){
  hit(s,f,16,emit)
 }
 if(f.r>18*p.r)b.front=null
}
function guardian(s,dt,emit){
 const b=s.apex,p=s.p,u=scale(s),d=dist(b,p),to=Math.atan2(p.y-b.y,p.x-b.x);
 const lastAngle=b.a;
 b.age+=dt;b.guard=Math.max(0,(b.guard||0)-dt);b.hurt=Math.max(0,b.hurt-dt);b.stun=Math.max(0,b.stun-dt);b.spin+=dt*(.49+s.zone*.065)*(b.stun?.18:1);
 const free=!b.nodes.length;
 const face=to+(free?Math.PI:0);
 if(b.burst>0){
  b.burst-=dt;
  if(b.burst<1e-6){b.burst=0;if(s.zone===0)b.stun=.78}
 }
 else if(b.cast>0){
  b.a+=turn(b.a,b.lockAngle??b.a)*Math.min(1,dt*15);b.cast-=dt;
  if(s.zone===2&&!p.dash&&d<14*p.r){
   const pull=dt*p.r*2.1*(1-d/(14*p.r));
   p.x-=Math.cos(to)*pull;p.y-=Math.sin(to)*pull
  }
  if(b.cast<=0)unleash(s,b)
 }else if(!b.stun&&!free){
  b.a+=turn(b.a,face)*Math.min(1,dt*2.8);b.cd-=dt;
  if(b.cd<=0&&d<18*p.r){b.cast=1.05;b.lockAngle=face;emit('warn',b)}
 }
 const speed=b.stun||b.cast>0?0:free?12:b.burst>0?rushSpeed:d>19*p.r?232:d>7*p.r?72+s.zone*7:30;
 b.turn+=(clamp(turn(lastAngle,b.a)/dt*.26,-1,1)-b.turn)*dt*7;
 b.drift=clamp(speed/155);b.swim+=dt*(b.stun?.85:2.27+4*b.drift);
 b.gaze=(b.gaze||0)+(clamp(turn(b.a,to),-1,1)-(b.gaze||0))*Math.min(1,dt*7.5);
 b.charge=b.cast>0?1-b.cast/1.05:0;b.lunge=b.burst>0?1:Math.max(0,(b.lunge||0)-dt*4);
 b.finLag=(b.finLag||0)+(b.turn-(b.finLag||0))*Math.min(1,dt*6.5);
 b.x+=speed*Math.cos(b.a)*u*dt;b.y+=speed*Math.sin(b.a)*u*dt;
 if(d>40*p.r){Object.assign(b,place(p,to+Math.PI,31*p.r))}
 for(let i=b.nodes.length-1;i>=0;i--){
  const n=b.nodes[i];Object.assign(n,place(b,b.spin+n.a,b.r+p.r*2.4));
  if(!b.guard&&dist(p,n)<p.r*1.55){
   b.nodes.splice(i,1);b.hurt=.38;b.stun=.38;b.burst=b.cast=0;b.cd=.15;if(b.nodes.length){b.guard=2.2+s.zone*.16;const a=Math.atan2(p.y-b.y,p.x-b.x);p.vx+=Math.cos(a)*30*p.r;p.vy+=Math.sin(a)*30*p.r}
   p.hp=Math.min(100,p.hp+5);p.pc=Math.max(0,p.pc-.6);p.cd=0;s.score+=95;
   emit('shield',n);
   if(!b.nodes.length){b.front=null;b.open=10;emit('open',b)}
  }
 }
 if(!b.nodes.length){
  b.open-=dt;
  if(dist(b,p)<b.r+p.r*.8){
   eat(s,b,emit);s.apex=null;advance(s,emit);return
  }
  if(b.open<0){b.nodes.push({i:0,a:0,...place(b,b.spin,b.r+p.r*2.4),r:p.r*.47});b.cd=2.5}
 }else{
  if(dist(b,p)<b.r*.87+p.r*.7)hit(s,b,24,emit);
  if(b.front&&!s.dead)pressure(s,b,dt,emit)
 }
}


// Distances used by shoaling and ambush are local to each swimmer. Sample
// neighbours at staggered intervals, then integrate steering each physics tick.
// Persist headings and target identifiers only. References would duplicate the
// food web in the save and would no longer point at live prey after restoration.
function sense(s,e,a,profile,hunter,emit){
 const {style,reach}=profile,r=e.r,flock=style==='pack'||style==='shoal';
 const awake=hunter&&e.gulp<=0&&e.scare<=0&&!e.stun&&!e.burst&&!e.cast;
 const sight=reach*r,alert=5*r+2*a,range=Math.max(sight,alert);
 let fx=0,fy=0,hx=0,hy=0,heaviest=0,best=sight*sight,mark=null;
 for(const q of s.life){
  const x=q.x-e.x;
  if(q===e||q.gone||Math.abs(x)>range)continue;
  const y=q.y-e.y,d2=x*x+y*y;
  if(!d2||d2>range*range)continue;
  const kin=e.k===q.k,small=!kin&&q.r<.78*r,soft=(r+q.r)*1.04;
  if(awake&&small&&d2<best&&!poisonous(q)&&!(q.faded&&d2>10*r*r)){
   mark=q;best=d2
  }
  const threat=!kin&&q.r>1.26*r&&d2<alert*alert&&!q.stun&&hunters.includes(type(q.k));
  if(d2<soft*soft&&!(small&&awake)){
   const k=1/Math.sqrt(d2)-1/soft;
   fx-=x*5*k;fy-=y*5*k
  }else if(kin&&flock&&d2<best+9*r*r){
   // The wake draws followers into loose parallel lines behind the leader.
   const m=1/Math.sqrt(d2);
   fx+=x*m*.79+Math.cos(q.a)*.67;
   fy+=y*m*.79+Math.sin(q.a)*.67
  }
  if(threat){
   const d=Math.sqrt(d2),alarm=1-d/alert;
   const flee=(1.1+2*alarm)/d;
   hx-=x*flee;hy-=y*flee;heaviest=Math.max(heaviest,alarm)
  }
 }
 e.alarm=heaviest;
 e.socialX=clamp(fx+hx,-3,3);e.socialY=clamp(fy+hy,-3,3);
 e.mark=mark?.seed??null;
 e.driftAim=null;
 if(style==='graze'&&e.gulp===0&&s.age>5){
  let light=null,d2=sight*sight;
  for(const q of s.food){
   const x=q.x-e.x;
   if(q.gone||q.pull>0||q.rare||Math.abs(x)>sight)continue;
   const y=q.y-e.y,d=x*x+y*y;
   if(d<d2){d2=d;light=q}
  }
  if(light){
   const heading=Math.atan2(light.y-e.y,light.x-e.x);
   if(d2<(r+light.r)**2&&Math.abs(turn(e.a,heading))<1.28&&dist(light,s.p)>3.2*a&&e.rest<=0&&!heaviest){
    light.gone=true;e.bite=.26;e.gulp=.6;e.rest=2.5+e.phase*.5;emit('graze',light,e)
   }else e.driftAim=heading
  }
 }
 // Different species follow different habitat edges. Non-venomous grazers
 // approach the outer margin of a toxic plume without entering its core.
 const home=style==='guard'?0:style==='eddy'?1:style==='thermal'?2:-1;
 e.flowX=0;e.flowY=0;
 let radius=sight;
 for(const q of s.terrain){
  const x=q.x-e.x,y=q.y-e.y,d2=x*x+y*y;
  if(d2<q.r*q.r&&q.k===1){
   const scale=.38/q.r;e.flowX=y*scale;e.flowY=-x*scale
  }
  if(q.k!==home||d2>=radius*radius)continue;
  radius=Math.sqrt(d2);
  const edge=(home===2?1.2:home===1?.82:.7)*q.r;
  e.driftAim=Math.atan2(y,x)+(home===1?-1:1)*clamp(1.56+(edge-radius)/q.r,.3,2.8)
 }
}

// The same stroke phase drives the live fins, contraction and forward impulse.
// Different bodies recover between strokes in different ways.
function propulsion(gait,phase,beat){
 switch(gait){
  case 'jet': return .19+2.64*beat**4;
  case 'bell':return .31+2.15*beat**3;
  case 'hop':return .29+2.71*beat**5;
  case 'flutter':return .31+beat*(1.31+.82*Math.cos(phase*3));
  case 'snap':return .18+2.35*beat**3;
  case 'wing':return .84+.27*Math.sin(phase-.6);
  case 'heave':return .48+.71*beat;
  case 'snake':return .89+.33*Math.sin(phase*2-.44);
  case 'float':return .62+.32*beat;
  case 'paddle':return .78+.31*Math.cos(2*phase+.38);
  case 'sail':return .93+.17*Math.sin(phase-.83);
  case 'spear':return .66+.55*beat;
  case 'dip':return .75+.24*beat;
  case 'sweep':return .91+.38*Math.sin(phase);
  case 'roll':return .62+.47*beat;
  default:return .91+.24*beat
 }
}

function ai(s,e,dt,u,emit){
 const p=s.p,a=p.r,delta=dist(e,p),to=Math.atan2(p.y-e.y,p.x-e.x),k=type(e.k);
 const prey=isFood(s,e),hunter=hunters.includes(k),shield=s.hidden&&delta>a*2;
 const profile=profiles?.profile(e.k)||fallback;
 const {gait,style,cadence,reach}=profile;
 const tr=e.trait,side=e.phase<Math.PI?1:-1;
 e.hurt=Math.max(0,e.hurt-dt);e.bite=Math.max(0,e.bite-dt);e.stun=Math.max(0,e.stun-dt);e.scare-=dt;e.cd-=dt;
 e.gulp=Math.max(0,(e.gulp||0)-dt);e.rest=Math.max(0,(e.rest||0)-dt);
 e.wind=Math.max(0,(e.wind||0)-dt);e.pounce=Math.max(0,(e.pounce||0)-dt);
 e.lunge=Math.max(0,(e.lunge||0)-dt*4.7);
 e.swivel=e.swivel||0;
 e.swim+=dt*(e.stun>0?.63:e.cast>0||e.wind?1.18:
  (2.21+(e.seed%3)*.24+Math.min(2.5,e.speed*.016))*cadence*(e.pounce||e.burst>0?2.45:e.chase?1.34:e.scare>0?1.42:1));
 if(e.senseAt==null||s.age>=e.senseAt){
  sense(s,e,a,profile,hunter,emit);
  e.senseAt=s.age+.103+e.phase*.011
 }
 e.faded=tr==='cloak'&&delta>a*3.2&&Math.sin(e.swim*.72)>.02;
 const visible=!e.stun&&!shield;
 if(tr==='blink'&&delta<3.6*a&&e.cd<0&&visible&&!p.dash){
  e.cd=5;e.vx=-Math.cos(to)*u*635;e.vy=-Math.sin(to)*u*635;e.scare=.5;e.lunge=1;emit('flicker',e)
 }
 if(tr==='split'&&delta<4.2*a&&!e.used&&visible&&s.life.length<92){
   e.used=true;e.r*=.76;
   const child=addLife(s,place(e,e.a+1.5,e.r),e.k,e.r);
   child.used=true;child.a=e.a-1.35;child.scare=e.scare=.45;e.a+=1.35;emit('flicker',e)
 }
 if(tr==='spore'&&delta<10*a&&e.cd<0&&visible&&s.age>5){
  e.cd=4.7;e.spore=.48;e.sporeAim=to
 }
 if(e.spore>0){
  if(!visible)e.spore=0;
  else{e.spore-=dt;if(e.spore<=0){shoot(s,e,e.sporeAim,83);e.lunge=.66}}
 }
 if(tr==='drain'&&delta<6*a&&!prey&&!p.inv&&visible){
  p.vx-=Math.cos(to)*u*dt*355;p.vy-=Math.sin(to)*u*dt*355
 }
 if(tr==='flare'&&e.cd<0&&delta<6*a&&visible){
   e.cd=4;e.flash=.55;if(!s.genes.phase&&!p.inv)p.slow=.64
 }
 e.flash=Math.max(0,(e.flash||0)-dt);
 e.turn*=1-5*dt;
 const beat=.5+.5*Math.sin(e.swim);
 let speed=e.speed*u,focus=e.a;
 if(e.stun>0){
  e.wind=e.pounce=e.charge=0;e.mark=null;e.chase=false;
  e.vx*=1-dt*4;e.vy*=1-dt*4;speed=0
 }else{
  const rhythm=e.phase+s.age*cadence;
  let want=e.a+Math.sin(rhythm*1.34)*.43,curve=2.18*profile.turn,free=true;
  e.chase=false;
  const quarry=e.mark!=null?s.life.find(v=>v.seed===e.mark&&!v.gone&&v.r<.81*e.r):null;
  const closing=prey&&delta<a*(style==='shy'?reach:4.8)&&k!==1;
  if(e.burst>0){
   e.burst-=dt;speed*=4.1;curve=0;free=false;e.lunge=1
  }else if(e.cast>0){
   e.cast-=dt;speed=0;curve=0;free=false;
   focus=e.lockAngle??e.a;
   e.a+=turn(e.a,focus)*Math.min(1,dt*15);
   if(e.cast<=0){
    if(fire.includes(k)){shoot(s,e,e.a);if(k===15||k===16){shoot(s,e,e.a+.4);shoot(s,e,e.a-.4)}}
    else e.burst=k===12?.6:.42;
    e.lunge=1;e.cd=3.6+roll(s)*3.5
   }
  }else if(e.scare>0){
   want=to+Math.PI;speed*=1.75;free=false;e.wind=e.pounce=0
  }else if(e.gulp>.09){
   speed*=.31;want=e.a+side*.24;free=false
  }else if(closing&&!shield){
   want=to+Math.PI+Math.sin(e.phase+s.age*2.26)*.67;speed*=style==='shy'?1.64:1.28;
   curve*=1.44;focus=to;e.wind=e.pounce=0
  }else if(e.pounce>0){
   // An ambush commits to the angle at launch, which gives the target a way out.
   want=e.strike;curve=6.2;speed*=2.71;e.lunge=Math.max(e.lunge,.8);free=false
  }else if(visible&&delta<a*13&&!prey&&s.age>3&&e.cd<0&&(hunter||fire.includes(k))){
   e.cast=(k===12?.86:.68);e.lockAngle=to;curve=0;speed=0;e.wind=0;free=false;focus=to
  }else if(!prey&&hunter&&visible&&delta<a*(style==='ambush'?6:10.3)&&s.age>4){
   want=to;speed*=k===17?1.39:1.16;curve=3.17;e.chase=true;e.wind=0;free=false;focus=to
  }else if(quarry&&e.rest<=0){
   const x=quarry.x-e.x,y=quarry.y-e.y,d=Math.sqrt(x*x+y*y);
   const lead=style==='intercept'?Math.min(.54,d/(speed+1)*.69):.115;
   focus=Math.atan2(y+quarry.vy*lead,x+quarry.vx*lead);
   want=focus;curve*=1.45;free=false;
   if(style==='flank'&&d>e.r*2.88)want+=side*.73;
   const spring=style==='lance'?3.7:style==='ambush'?3.05:2.65;
   if(e.wind>0){
    speed*=.08;e.strike=focus;
    if(e.wind<=dt){e.pounce=.22;e.wind=0;e.lunge=1}
   }else if(d<e.r*spring&&Math.abs(turn(e.a,want))<.9){
    e.wind=.18;e.strike=focus;speed*=.15
   }else speed*=style==='ambush'?.54:style==='intercept'?1.24:.91;
  }else{
   e.wind=0;
   if(e.driftAim!=null)want=e.driftAim;
   if(style==='ambush'){speed*=.16;want=visible?to:want}
   if(gait==='roll')want+=side*.53;
   if(gait==='sweep')want+=.62*Math.sin(e.swim*.47);
   if(gait==='sail')want+=side*.34;
   if((style==='circle'||tr==='orbit')&&delta<12*a&&delta>3.8*a&&visible){
    want=to+side*Math.PI*.46;speed*=1.19
   }
   focus=visible&&delta<a*9?to:want
  }
  // A predator's pressure wave can scatter a shoal before actual contact.
  if(free){
   if(e.alarm>0) speed*=1+.73*e.alarm;
   want=Math.atan2(Math.sin(want)*1.8+e.socialY,Math.cos(want)*1.8+e.socialX)
  }
  const swivel=clamp(turn(e.a,want)*curve,-5.1,5.1);
  e.swivel+=(swivel-e.swivel)*Math.min(1,dt*(curve===0?32:10.5));
  e.turn+=clamp(e.swivel*.31,-1,1)*dt*5;
  if(curve!==0)e.a+=e.swivel*dt;
  // Predators can bite only in front, after alignment with their target.
  if(quarry&&!e.gulp&&!e.rest&&!e.chase&&!e.cast&&!closing&&e.scare<=0){
   const d=dist(e,quarry),heading=Math.atan2(quarry.y-e.y,quarry.x-e.x);
   if(d<e.r+.46*quarry.r&&Math.abs(turn(e.a,heading))<1.12){
    quarry.gone=true;e.bite=.31;e.gulp=.6;e.mark=null;e.pounce=e.wind=0;e.rest=1.28;
    e.r=Math.min(e.r*1.037,2.1*a);e.cd=Math.max(e.cd,1.4);speed*=.33;
    if(s.food.length<225)patch(s,quarry,3);
    emit('hunt',quarry,e)
   }
  }
  if(!e.pounce&&e.burst<=0)speed*=propulsion(tr==='jet'?'jet':gait,e.swim,beat);
  if(gait==='float')speed*=.89;
  const drag=Math.min(1,dt*(e.burst>0||e.pounce?16:gait==='wing'||gait==='sail'?5.5:9.5));
  e.vx+=(Math.cos(e.a)*speed+e.flowX*65*u-e.vx)*drag;
  e.vy+=(Math.sin(e.a)*speed+e.flowY*65*u-e.vy)*drag;
 }
 e.charge=e.cast>0?1-e.cast/(k===12?.86:.68):e.wind>0?1-e.wind/.18:e.spore>0?1-e.spore/.48:0;
 e.gaze=(e.gaze||0)+(clamp(turn(e.a,focus),-1,1)-(e.gaze||0))*Math.min(1,dt*12);
 e.drift+=(Math.min(1,speed/(147*u))-e.drift)*Math.min(1,dt*9);
 e.x+=e.vx*dt;e.y+=e.vy*dt;
 const sway=Math.sin(e.swim+.6)*(gait==='snake'?.179:gait==='dip'?.32:gait==='spear'?.03:.076);
 e.x-=Math.sin(e.a)*sway*speed*dt;e.y+=Math.cos(e.a)*sway*speed*dt;
 e.finLag=(e.finLag||0)+(e.turn-(e.finLag||0))*dt*8;
 if(prey&&canEat(s,e)&&delta<2.45*a&&delta>.86*a&&Math.abs(turn(p.a,to+Math.PI))<1.1){
  const pull=Math.min(.28,dt*8*(2.6-delta/a));e.x+=(p.x-e.x)*pull;e.y+=(p.y-e.y)*pull
 }
 if(delta<12*a&&!s.scanned[e.k]){s.scanned[e.k]=true;emit('discover',e)}
 if(delta<6*a&&!prey)s.danger=Math.max(s.danger,1-delta/(7*a));
 if(delta>a*.89+e.r*.8)return;
 if(canEat(s,e)){
  e.gone=true;eat(s,e,emit);return
 }
 if(p.dash>0&&s.genes.barb&&e.hurt<=0){
  e.r*=.81-.075*s.genes.barb;e.stun=1.7;e.hurt=.41;e.burst=e.cast=0;
  e.vx=Math.cos(p.a)*a*9;e.vy=Math.sin(p.a)*a*9;emit('shield',e);
  if(canEat(s,e)){e.gone=true;eat(s,e,emit)}
 }else if(!e.stun&&s.age>3.5){
  hit(s,e,poisonous(e)?17:hunter?24:20,emit)
 }
}
// Both dives and timed courses use the same steering, momentum and skill physics.
function swim(s,input,dt,emit){
 const p=s.p,u=scale(s);
 for(const key of ['cd','pc','inv','dash','hurt','bite','slow'])p[key]=Math.max(0,p[key]-dt);
 let power=clamp(Math.hypot(input.x,input.y));
 if(power>.01)s.aim=Math.atan2(input.y,input.x);
 if(input.dash)dash(s,emit);
 if(input.pulse)pulse(s,emit);
 const speed=(p.dash?694:power*181*(1+s.genes.fin*.116)*(p.slow?.6:1))*u;
 const ang=turn(p.a,s.aim);
 p.gulp=Math.max(0,(p.gulp||0)-dt);
 p.gaze=(p.gaze||0)+(clamp(ang*1.38,-1,1)-(p.gaze||0))*Math.min(1,dt*13);
 p.turn=(p.turn||0)+(clamp(ang*1.6,-1,1)-(p.turn||0))*dt*6;
 if(!p.dash)p.a+=ang*Math.min(1,dt*11);
 p.finLag=(p.finLag||0)+(p.turn-(p.finLag||0))*dt*8;
 p.swim=(p.swim||0)+dt*(p.dash?14:2.6+power*4.4);
 const f=Math.min(1,dt*(p.dash?34:8.7));
 p.vx+=(Math.cos(p.a)*speed*(p.dash?1:1+.091*Math.sin(p.swim))-p.vx)*f;p.vy+=(Math.sin(p.a)*speed*(p.dash?1:1+.091*Math.sin(p.swim))-p.vy)*f;
 p.x+=p.vx*dt;p.y+=p.vy*dt;
}
function step(s,input,dt,emit=()=>{}){
 if(s.offers.length||s.dead||s.cleared)return;
 const p=s.p,u=scale(s),a=p.r;
 s.age+=dt;if(s.mode==='daily'&&s.age>=180){s.expired=true;s.dead=true;s.why=0;emit('time',p);return;}s.bloom-=dt;s.wave=Math.max(0,s.wave-dt);s.chain=Math.max(0,s.chain-dt);s.danger=0;
 if(!s.chain)s.combo=0;
 s.region+=clamp(Math.min(s.zone,3)-s.region,-dt*.34,dt*.34);
 const inlet=s.inlet||0;
 s.inlet=inlet+clamp((tier(s)===1?1:0)-inlet,-dt*.54,dt*.54);
 if(s.bloom<0){
  s.bloom=25+roll(s)*17;const c=place(p,s.aim,8*a);
  for(let i=0;i<7;i++)patch(s,place(c,TAU*i/7,3*a),3);
  emit('bloom',c)
 }
 swim(s,input,dt,emit);
 s.hidden=s.leafVeil>0;s.inFlow=false;
 for(const h of s.terrain){
  const d=dist(p,h);
  if(d>h.r)continue;
  if(h.k===0){s.hidden=true;p.hp=Math.min(100,p.hp+dt*2)}
  if(h.k===1&&!p.dash){
   const ang=Math.atan2(p.y-h.y,p.x-h.x);
   p.x-=Math.sin(ang)*dt*89*u;p.y+=Math.cos(ang)*dt*89*u;s.inFlow=true
  }
  if(h.k===2&&!s.genes.venom&&d<h.r*.86&&s.age>4){
   if(!p.inv)p.slow=.85;hit(s,{x:h.x,y:h.y,k:0},12,emit)
  }
 }
 if(s.dead)return;
 s.terrain=s.terrain.filter(e=>dist(p,e)<47*a&&e.r>a*1.45)
 if(s.terrain.length<13)ground(s);
 for(const e of s.food){
  if(e.gone)continue;
  const d=dist(p,e);e.seed+=dt*.65;
  if(d>50*a){e.gone=true;continue}
  if(e.pull>0)e.pull-=dt;
  const range=a*(1.9+.54*s.genes.lure);
  if(d<range||e.pull>0){
   const ratio=clamp(dt*(e.pull>0?6:4.8)*(1.23-.8*Math.min(1,d/range)));
   e.x+=(p.x-e.x)*ratio;e.y+=(p.y-e.y)*ratio
  }else{e.y+=Math.sin(e.seed)*u*dt*4;e.x+=Math.cos(e.seed*.8)*u*dt*4}
  if(d<p.r*1.22+e.r){
   e.gone=true;eat(s,e,emit);
   if(s.offers.length)return
  }
 }
 s.food=s.food.filter(e=>!e.gone);
 if(s.food.length<181)patch(s,place(p,roll(s)*TAU,a*(13+roll(s)*31)),5)
 for(const e of s.life){
  if(e.gone)continue;
  if(dist(e,p)>51*a){e.gone=true;continue}
  ai(s,e,dt,u,emit);if(s.offers.length||s.dead)return
 }
 s.life=s.life.filter(e=>!e.gone);
 if(s.life.length<76)spawn(s);
 for(const v of s.shots){
  v.ttl-=dt;v.x+=v.vx*dt;v.y+=v.vy*dt;
  if(dist(v,p)<p.r*1.05){
   if(!s.genes.venom&&!s.hidden){hit(s,v,14,emit);if(!p.dash)p.slow=.45}
   v.ttl=0;
  }
 }
 s.shots=s.shots.filter(e=>e.ttl>0)
 if(s.dead)return;
 if(s.apex){
  if(!s.scanned[s.apex.k]){s.scanned[s.apex.k]=true;emit('discover',s.apex)}
  guardian(s,dt,emit)
 }
}
function revive(s){
 if(!s.dead||s.revived||s.mode==='daily')return false;
 s.p.hp=75;s.p.inv=4;s.p.pc=s.p.cd=s.p.hurt=0;s.shots=[];s.dead=false;s.revived=true;
 s.life=s.life.filter(e=>dist(e,s.p)>s.p.r*6);s.score=Math.floor(.8*s.score);return true
}
return {create,step,swim,lineages,regionOf,scale,turn,choose,cards,genes,depth,needed,reroll,canEat,poisonous,isFood,reach,dashTime,pulseTime,revive,infinity,dist,guardians,guardianPattern,canParry}
})();
