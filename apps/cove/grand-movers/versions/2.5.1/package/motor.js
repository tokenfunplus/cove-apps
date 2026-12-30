// Screen-space rigid body. Lengths are bench units. Positive pitch points down.
// The same boundary supplies the mass distribution, the contact probes and the drawing.
(()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),dt=1/180,grav=860;
const objects=[
 [[0,13],[7,5],[38,10],[56,9],[80,0],[88,0],[94,10],[120,14],[138,19],[147,26],[150,43],[144,53],[129,57],[3,57],[0,53]],
 [[0,17],[8,6],[28,1],[88,0],[154,3],[163,12],[158,27],[147,32],[22,34],[6,30]],
 [[0,14],[6,0],[12,1],[16,10],[42,26],[75,35],[106,34],[135,26],[148,11],[153,4],[160,6],[156,25],[143,47],[110,62],[75,66],[40,59],[17,47],[10,34],[10,21]],
 [[0,29],[6,17],[17,8],[35,9],[34,2],[149,1],[145,10],[145,51],[135,61],[43,61],[35,55],[21,56],[8,49]]
];
function stock(i=0){
 const spec=[
 [[-40,13,26],[34,15,19]],
 [[-57,11,22],[57,11,22]],
 [[-46,21,22],[46,20,21]],
 [[-50,24,23],[51,24,23]]
 ][i]||[[-43,17,22],[43,17,22]];
 return {i,w:spec,spring:48,power:i===0?80:64,tyre:0};
}
const tracks=[
 // Edge pairs [x, y]. An omitted link represents open air.
 {finish:2530,par:10.4,stars:[[550,-172],[1210,-84],[2018,-227]],points:[
 [-230,0],[230,0],[330,-23],[435,-108],[509,-128],[557,-128],[681,-10],[740,10],[830,-12],[960,-12],[986,-34],[1060,-34],[1088,-59],[1154,-59],[1181,-86],[1310,-86],[1470,25],[1610,25],[1750,-22],[1877,-105],[1995,-166],[2060,-166],[2220,-25],[2330,0],[3000,0]]},
 {finish:3020,par:13.4,ice:[[255,739],[1600,2055]],stars:[[800,58],[1825,110],[2510,130]],points:[
 [-240,0],[239,0],[360,41],[560,190],[627,210],[698,201],[908,25],[1035,-30],[1156,-10],[1358,-10],[1480,-80],[1600,-80],[1810,140],[1910,179],[2090,152],[2190,47],[2280,47],[2400,189],[2520,185],[2610,103],[2770,25],[3320,25]]},
 {finish:2800,par:11.3,jets:[[672,-53,1],[1530,-72,-1],[2255,2,1]],holes:[4,11,16],stars:[[732,-133],[1550,-208],[2380,-26]],points:[
 [-230,0],[370,0],[482,-48],[570,-95],[600,-102],[735,-52],[900,-52],[962,-101],[1103,-101],[1245,17],[1310,17],[1470,-101],[1590,-86],[1668,-86],[1840,48],[2060,48],[2170,-27],[2340,11],[2450,11],[2590,-43],[3200,-43]]},
 {finish:1120,par:0,stars:[],points:[[-250,0],[190,0],[327,41],[456,41],[579,5],[706,5],[809,-25],[899,-25],[960,0],[1600,0]]},
 {finish:2020,par:13,stars:[],points:[
 [-250,0],[215,0],[345,-47],[430,-47],[555,56],[650,56],[743,12],[805,12],[890,-35],[958,-35],[1020,27],[1140,27],[1170,7],[1230,7],[1260,-7],[1350,-7],[1465,-84],[1535,-84],[1645,31],[1730,31],[1845,0],[2280,0]]},
 {finish:2500,par:11,holes:[3,7,11],stars:[[587,-160],[1300,-177],[2050,-173]],points:[
 [-250,0],[297,0],[409,-34],[482,-34],[678,20],[878,20],[1068,-20],[1160,-20],[1390,32],[1617,32],[1770,-23],[1890,-23],[2130,9],[2700,9]]},
 {finish:2180,par:9.6,stars:[],points:[]}
];
const defaultRoad='hhhjihfdbbdgmoppmlhgb8858bjmljjghkjliiihh';
function setRoad(s=defaultRoad){
 if(!validRoad(s))s=defaultRoad;
 const t=tracks[6];t.road=s;t.points=[[-250,0],[155,0],...Array.from(s,(v,i)=>[200+45*i,(parseInt(v,36)-17)*6]),[2050,0],[2480,0]];
 t.stars=[8,20,32].map(i=>[t.points[i][0],t.points[i][1]-49]);segments(t);
}
function validRoad(s){return typeof s==='string'&&s.length===defaultRoad.length&&/^[a-z0-9]+$/i.test(s)}
function segments(t){
 t.segs=[];
 for(let i=0;i<t.points.length-1;i++){
  if(t.holes?.includes(i))continue;
  const [x,y]=t.points[i],[X,Y]=t.points[i+1],dx=X-x,dy=Y-y,len=Math.hypot(dx,dy);
  t.segs.push({x,y,X,Y,dx:dx/len,dy:dy/len,len});
 }
}
for(const t of tracks)segments(t);
setRoad();
const N=16;
const plain='k'.repeat(N)+'aa';
const profileOk=q=>typeof q==='string'&&/^[a-u]{16}[5-9a-f]{2}$/i.test(q);
function profile(w){
 if(!w[3]||w[3]===plain)return null;
 const rr=Array.from(w[3],x=>parseInt(x,36)),r=w[2];
 const points=rr.slice(0,N).map((v,i)=>[(v*Math.cos(i*2*Math.PI/N)-rr[N]+10)*r/20,(v*Math.sin(i*2*Math.PI/N)-rr[N+1]+10)*r/20]);
 const reach=Math.max(...points.map(([a,b])=>Math.hypot(a,b)));
 const area=points.reduce((sum,[x,y],i)=>{const [a,b]=points[(i+1)%N];return sum+x*b-y*a},0);
 return {points,reach,weight:Math.abs(area)/(2*Math.PI*r*r)};
}
function extent(w){return profile(w)?.reach||w[2]}
function ground(t,x){
 for(const e of t.segs)if(e.x<=x&&e.X>=x)return e.y+(x-e.x)*e.dy/e.dx;
 return 740;
}
function bounds(p){
 let x=Infinity,y=Infinity,X=-Infinity,Y=-Infinity;
 for(const [u,v] of p){x=Math.min(x,u);y=Math.min(y,v);X=Math.max(X,u);Y=Math.max(Y,v)}
 return {x,y,w:X-x,h:Y-y};
}
function geometry(d){
 const raw=d.scale?objects[d.i].map(q=>q.map(a=>a*d.scale)):objects[d.i]||d.poly,box=bounds(raw);
 const p=raw.map(([x,y])=>[x-box.x-box.w/2,y-box.y-box.h/2]);
 let area=0,cx=0,cy=0,I=0;
 const tips=[];
 p.forEach(([x,y],i)=>{
  const [u,v]=p[(i+1)%p.length],k=x*v-u*y;
  area+=k;cx+=(x+u)*k;cy+=(y+v)*k;I+=k*(x*x+x*u+u*u+y*y+y*v+v*v);
  const n=Math.ceil(Math.hypot(x-u,y-v)/8);
  for(let j=0;j<n;j++)tips.push([x+(u-x)*j/n,y+(v-y)*j/n]);
 });
 if(Math.abs(area)<520)throw Error('outline');
 const mass=clamp(Math.abs(area)/13200,.53,1.45);
 cx/=3*area;cy/=3*area;I=Math.max(520,I/(6*area)-cx*cx-cy*cy);
 let m=mass,ax=cx*m,ay=cy*m,rot=m*(I+cx*cx+cy*cy);
 const wheels=d.w.map(profile);
 // Cross-section of the traced chassis directly below the rack.
 const deck=Math.min(...p.flatMap(([x,y],i)=>{
  const [X,Y]=p[(i+1)%p.length];
  return x*X<=0&&X!==x?[y-x*(Y-y)/(X-x)]:[];
 }));
 for(const [i,[x,y,r]] of d.w.entries()){
  const z=.072*(r/20)**2*(wheels[i]?.weight||1);
  m+=z;ax+=x*z;ay+=y*z;rot+=z*(x*x+y*y+r*r*.5);
 }
 const fit=Array(14).fill(0);
 for(const [id,x,y] of d.parts||[]){
  const z=masses[id];fit[id]++;m+=z;ax+=x*z;ay+=y*z;rot+=z*(x*x+y*y+155);
  if(id===8)for(let i=-24;i<=24;i+=6)tips.push([x+i,y+10-Math.max(0,i-9)*.57,true]);
 }
 if(d.pod){
  const z=.22+.024*d.pod.w.length+.027*d.pod.parts.length,{x,y}=d.pod;
  m+=z;ax+=z*x;ay+=z*y;rot+=z*(x*x+y*y+630);
  for(let j=-36;j<=36;j+=12)tips.push([x+j,y-16,true],[x+j,y+10,true]);
 }
 cx=ax/m;cy=ay/m;
 return {...box,p,fit,tips,wheels,deck:Number.isFinite(deck)?deck:-box.h*.5,cx,cy,m,I:Math.max(460,rot/m-cx*cx-cy*cy)};
}
function spawn(d,track=0){return prepare(init(bodyState(d,track)))}
function bodyState(d,track=0){
 const g=geometry(d);
 const y=-Math.max(g.h/2,...g.tips.filter(q=>q[2]).map(q=>q[1]),...d.w.map(w=>w[1]+extent(w)+6))-3;
 const maxFuel=.93+g.fit[9]*.77;
 return {d,g,t:track>=7&&track<=10?runway(track,d.ramp):tracks[track],track,maxFuel,fuel:maxFuel,distance:0,flips:0,health:100,airtime:0,special:0,x:0,y:y+g.cy,u:0,v:0,a:0,o:0,time:0,spin:d.w.map(()=>0),s:d.w.map(()=>0),grip:d.w.map(()=>0),contact:0,air:0,maxAir:0,
  upright:0,stop:0,tokens:0,scrape:0,bump:0,done:'',progress:0,hit:0,impact:0};
}
function probe(t,x,y,r){
 let best=null,deep=-Infinity;
 for(const e of t.segs){
  if(e.x>x+r||e.X<x-r)continue;
  let u=(x-e.x)*e.dx+(y-e.y)*e.dy,nx=e.dy,ny=-e.dx;
  const dist=(x-e.x)*nx+(y-e.y)*ny;
  let depth=r-dist;
  if(dist< -Math.max(10,r*.6))continue;
  if(u<0||u>e.len){
   const X=u<0?e.x:e.X,Y=u<0?e.y:e.Y,L=Math.hypot(x-X,y-Y);
   if(L>=r||L<.001)continue;
   nx=(x-X)/L;ny=(y-Y)/L;
   if(ny>.37)continue;
   depth=r-L;
  }
  if(depth>0&&depth>deep){deep=depth;best={nx,ny,depth}}
 }
 return best;
}
// Resolve support under a rotating eccentric profile against each nearby ground segment.
function rimHit(t,x,y,p,a){
 const C=Math.cos(a),S=Math.sin(a);
 let best=null,depth=0;
 for(const e of t.segs){
  if(e.x>x+p.reach||e.X<x-p.reach)continue;
  const nx=e.dy,ny=-e.dx;
  const dist=(x-e.x)*nx+(y-e.y)*ny;
  if(dist>p.reach||dist<-p.reach*.6)continue;
  for(const [i,j] of p.points){
   const rx=i*C-j*S,ry=i*S+j*C;
   const penetration=-dist-rx*nx-ry*ny;
   if(penetration<=depth)continue;
   const u=(x+rx-e.x)*e.dx+(y+ry-e.y)*e.dy;
   if(u< -2||u>e.len+2)continue;
   depth=penetration;best={nx,ny,depth,rx,ry};
  }
 }
 return best;
}
function mount(b){
 const cs=Math.cos(b.a),sn=Math.sin(b.a),dx=-b.g.cx,dy=b.g.deck-b.g.cy-16;
 return {x:b.x+dx*cs-dy*sn,y:b.y+dy*cs+dx*sn};
}
function launch(b){
 const {x,y}=mount(b),cs=Math.cos(b.a),sn=Math.sin(b.a);
 return {x,y,u:b.u+144*cs+235*sn,v:b.v+144*sn-235*cs};
}
const masses=[.102,.082,.084,.074,.046,.034,.13,.39,.064,.123,.156,.056,.104,.092];
function runway(n,angle=24){
 const rise=Math.tan(angle*Math.PI/180);
 const t={flight:true,lip:640,target:1330,finish:1990,par:0,holes:[4],stars:n===8?[[800,-191],[1020,-220],[1240,-128]]:[],
  points:[[-250,0],[320,0],[410,-18*rise],[504,-83*rise],[640,-219*rise],[842,88],[5300,88]]};
 segments(t);return t;
}
for(let n=7;n<=10;n++)tracks.push(runway(n));
function build(n){
 const d=stock([0,2,1,3][n]);
 Object.assign(d,{power:[90,80,96,100][n],ramp:[24,28,31,34][n],w:[[-51,21,25],[51,21,25]],
 parts:[
 [[0,-45,-14,0],[11,-69,-37,0],[6,20,-17,0]],
 [[1,11,-26,0],[3,-13,-13,0],[5,-49,-38,0],[6,43,-8,0]],
 [[4,-18,-28,0],[10,34,-12,0],[0,-50,-9,0]],
 [[2,1,31,0],[9,28,-4,0],[0,-48,-12,0]]
 ][n]});
 return d;
}
function equipment(b,k,at,kick){
 const {g,d}=b;
 const jets=g.fit[0]+g.fit[1];
 b.firing=!!(jets&&b.fuel>0&&k.fire&&b.burn!==false);
 if(b.firing)b.fuel=Math.max(0,b.fuel-dt*jets);
 b.chute=!!(k.brake&&b.air>.05&&g.fit[4]);
 if(b.chute){
  b.u*=1-dt*1.78;b.v-=Math.max(0,b.v)*dt*3.6;
  b.o-=(7*b.o+21*Math.sin(b.a))*dt;
 }
 const jump=b.request&&g.fit[2]&&b.contact&&b.special<=0&&b.track!==3&&b.track!==5;
 if(jump){b.special=1.22;b.request=0}
 for(const [id,x,y,r] of d.parts){
  const [rx,ry]=at(x,y),a=b.a+r*Math.PI/180;
  // Flexible mounts transfer part of their moment through the frame.
  if(id<2&&b.firing){
   const dir=a-(id?Math.PI/2:0);
   kick(rx*.47,ry*.47,Math.cos(dir),Math.sin(dir),dt*(id?(b.burn?2170:1280):870)/g.m);
  }
  if(id===2&&jump)kick(rx*.72,ry*.72,Math.sin(a),-Math.cos(a),337/g.m/Math.sqrt(g.fit[2]));
  if(id===3){
   const lift=clamp((b.u*.043)**2,0,640)*clamp(.79-Math.sin(a)*.87,0,1.55);
   kick(rx*.49,ry*.49,Math.sin(a)*.32,-Math.cos(a),lift*dt/g.m);
   b.u*=1-.12*dt;
  }
  if(id===5)kick(rx,ry,0,-1,dt*(d.balloon?830:225)/g.m);
  if(id===6)b.o-=dt*(4.4*b.o+14*Math.sin(b.a));
  if(id===11)b.o-=dt*clamp(Math.abs(b.u)/400,0,1.55)*(1.95*b.o+11*Math.sin(a));
 }
}
function flight(b,touch,C,gas){
 const t=b.t;
 if(b.x>=t.lip&&!b.launched){b.launched=b.time;b.take=b.a}
 if(b.launched&&!b.land){
  b.distance=Math.max(0,Math.round(b.x-t.lip)/10);
  b.flips=Math.floor((Math.abs(b.a-b.take)+.66)/(Math.PI*2));
  if(b.x>t.lip+105&&(touch||b.contact)){
   b.land=b.time;b.error=b.x-t.target;b.mark=b.x;
   if(C<.48||b.y>88)b.done='tumble';
  }
 }
 if(b.done)return;
 if(b.y>156||b.x< -150||b.x>4800||b.y< -1900)b.done='splash';
 else if(b.upright>.23||b.land&&C<.33)b.done='tumble';
 else if(b.land&&b.time-b.land>.26&&(b.contact||touch||b.time-b.land>.95)){
  b.done=b.track===8&&!b.tokens?'norings':b.track===9&&Math.abs(b.error)>142?'off':b.track===10&&!b.flips?'unspun':'win';
 }
 else if(b.stop>1.55||b.lag>2.3||b.idle>5||b.time>24)b.done='stuck';
}
function flightScore(b){
 if(b.track===7)return 1+Number(b.distance>=55)+Number(b.distance>=93);
 if(b.track===8)return count(b.tokens);
 if(b.track===9)return 1+Number(Math.abs(b.error)<=73)+Number(Math.abs(b.error)<=24);
 return 1+Number(b.distance>=55)+Number(b.flips>=2);
}
// Train members have their own pose, inertia, ground contacts and equipment.
// [body, offsetX, offsetY, parent, joint, drive, size, tool, pivot] uses root-space layout.
const trailers=[0,1,2,3,5,6,7];
objects[5]=[[0,6],[4,1],[156,1],[160,6],[143,45],[121,55],[114,63],[102,57],[48,57],[39,63],[31,53],[20,44]];
objects[6]=[[0,21],[9,8],[31,17],[57,3],[85,0],[106,9],[129,20],[148,9],[151,16],[119,49],[94,72],[40,72],[19,49]];
objects[7]=[[0,2],[4,0],[166,0],[168,21],[0,21]];
const span=[[-480,480],[-198,95],[0,8],[0,7],[55,112],[0,9],[10,90],[-3,3],[-90,90],[0,100],[12,36]];
function trainOk(a){
 return Array.isArray(a)&&a.length<=6&&a.every((v,i)=>Array.isArray(v)&&[9,13].includes(v.length)&&v.every(Number.isInteger)&&trailers.includes(v[0])&&v[3]>=0&&v[3]<=i&&span.slice(0,v.length-2).every(([lo,hi],j)=>v[j<2?j+1:j+2]>=lo&&v[j<2?j+1:j+2]<=hi));
}
function machine(i){
 if(i>=11)return freak(i-11);
 if(i>=5)return invention(i-5);
 const d=build([0,0,3,1,2][i]);d.ramp=31;
 d.power=[96,87,100,82,100][i];d.parts=[
 [[0,-42,-19,0],[6,11,1,0],[10,50,-12,0]],
 [[6,0,0,0]],
 [[10,0,-10,0],[2,0,26,0]],
 [[6,0,0,0],[11,-49,-38,0]],
 [[0,-41,-14,-8],[9,11,-17,0],[10,54,-9,0]]
 ][i];
 d.train=[
 [[7,-113,-12,0,0,0,75,1,45]],
 [[5,-137,5,0,1,2,79,0,47]],
 [[7,-128,20,0,2,3,83,4,43],[6,-234,-11,1,1,1,63,0,53]],
 [[2,-137,-8,0,1,4,87,0,50],[2,140,-8,0,1,4,87,0,50]],
 [[7,128,12,0,0,2,79,0,60],[6,-90,-48,0,3,1,72,5,50]]
 ][i];return d;
}
function trailer(v){
 const [i,,,,,drive,size,tool]=v,ratio=size/100,raw=objects[i],h=bounds(raw).h;
 const r=v[12]??Math.round((drive===4?26:drive===3?17:22)*ratio),y=Math.round((h*.33)*ratio);
 const spec=drive===6?[0]:drive===0?[]:drive===1?[0]:drive===3?[-52,-17,17,52]:[-49,49];
 const w=spec.map((x,j)=>[x*ratio,y,r,...(drive===4?[j?'ueeueeueeueeueeeaa':'eeueeueeueeueeeuaa']:drive===5?['kkkkkkkkkkkkkkkkfa']:[])]);
 if(drive===7)w.push([-42*ratio,-y-12,r],[42*ratio,-y-12,r]);
 const parts=tool&&tool<=5?[ [ [0,-29,-20,0],[1,0,-20,0],[2,0,22,0],[10,0,-9,0],[5,0,-42,0] ][tool-1] ]:[];
 if(parts.length&&v[10])parts[0][3]=v[10];
 if(tool===8)parts.push([0,0,0,v[10]||0],[9,0,0,0]);
 if(tool===9)parts.push([6,0,0,0]);
 return {i,w,drive,balloon:tool===5&&v.length>9,gear:v[9],power:drive===4?53:92,tyre:0,spring:v[11]??61,scale:ratio,parts,tool};
}
function stages(){
 const list=[
  {finish:1660,lip:640,holes:[4],points:[[-470,0],[320,0],[410,-10],[504,-50],[640,-132],[1280,54],[4500,54]]},
  {finish:1810,par:6.6,points:[[-455,0],[282,0],[401,-41],[511,-41],[671,36],[818,40],[892,16],[946,16],[1100,-64],[1190,-70],[1324,9],[1520,9],[1571,-3],[1632,0],[2200,0]]},
  {finish:2290,par:7,points:[[-475,0],[361,0],...Array.from({length:16},(_,i)=>[465+i*98,[0,22,43,43,13,4,0,-31,-42,-28,8,37,38,22,5,0][i]]),[3000,0]]},
  {finish:1830,par:8.2,points:[[-472,0],[245,0],[361,-58],[433,-62],[553,10],[689,54],[735,54],[885,-53],[952,-55],[1130,79],[1290,28],[1430,0],[1511,-35],[1591,-35],[1654,0],[2260,0]]},
  {finish:940,par:0,points:[[-460,0],[325,0],[527,29],[666,29],[820,-27],[895,-27],[988,8],[5200,8]]}
 ];
 for(const [i,t] of list.entries()){
  t.yard=true;t.stars=[];t.par??=0;segments(t);tracks[i+11]=t;
 }
}
stages();
function init(b){
 const {d,t,track:n}=b;
 if(n===11){
  const r=Math.tan((d.ramp||31)*Math.PI/180);
  b.t={...t,points:t.points.map(([x,y],i)=>[x,i>0&&i<5?-[0,0,18,83,219][i]*r:y])};segments(b.t);
 }
 if(n===13)b.t={...t,segs:t.segs.slice()};
 b.charges=2;b.protect=0;b.flock=5;b.cake=0;b.breaks=0;b.collapse=0;b.buses=0;
 b.bag=[];b.scrap=[];b.built=0;
 if(n>=22)prepareJunk(b);
 if(!d.train?.length)return b;
 b.nodes=[];
 const list=[b];let lift=0;
 for(const v of d.train){
  const q=bodyState(trailer(v),0);q.t=b.t;q.child=true;
  const [id,x,y,parent,joint,,,,bias]=v,p=list[parent],a=d.train[parent-1];
  const dx=x-(a?.[1]||0),dy=y-(a?.[2]||0),w=bias/100;
  const rest=(joint===3||joint===6)?Math.hypot(dx,dy)*.58+6:0;
  const f=rest?.21:w,h=rest?.21:1-w;
  const link={q,p,joint:joint===6?3:joint,winch:joint===6,slack:rest,ax:dx*f,ay:dy*f,bx:-dx*h,by:-dy*h,rest};
  if(joint===7||joint===8){
   link.joint=joint===7?0:1;link.ram=joint===7;link.shear=joint===8;link.baseX=dx*f;link.baseY=dy*f;link.stroke=0;
  }
  b.nodes.push(link);
  q.x=x+q.g.cx-b.g.cx;
  const Y=b.y+y+q.g.cy-b.g.cy;
  lift=Math.max(lift,Y-q.y);q.y=Y;
  list.push(q);
 }
 for(const q of list)q.y-=lift;
 return b;
}
function offset(q,x,y){
 const a=q.a,c=Math.cos(a),s=Math.sin(a);
 return [(x-q.g.cx)*c-(y-q.g.cy)*s,(x-q.g.cx)*s+(y-q.g.cy)*c];
}
function jointStep(l,pass){
 const {q,p,ax,ay,bx,by,joint,rest}=l;
 const [X,Y]=offset(p,ax,ay),[U,V]=offset(q,bx,by);
 const x=q.x+U-p.x-X,y=q.y+V-p.y-Y,L=Math.hypot(x,y);
 if(joint===3&&L<=rest)return;
 const A=1/p.g.m,B=1/q.g.m,I=A/p.g.I,J=B/q.g.I;
 let load=0;
 function push(i,j,err){
  const a=X*j-Y*i,b=U*j-V*i;
  const speed=i*(q.u-p.u)+j*(q.v-p.v)+b*q.o-a*p.o;
  const soft=joint===2;
  let impulse=(speed*(soft?.105:1)+clamp(err*(soft?.74:19),-260,260))/(A+B+a*a*I+b*b*J);
  impulse=clamp(impulse,joint===3?0:-98,98);
  p.u+=i*impulse*A;p.v+=j*impulse*A;p.o+=a*impulse*I;
  q.u-=i*impulse*B;q.v-=j*impulse*B;q.o-=b*impulse*J;
  load+=Math.abs(impulse);
 }
 if(joint===3)push(x/L,y/L,L-rest);
 else{
  push(1,0,x);push(0,1,y);
  const a=Math.atan2(Math.sin(q.a-p.a),Math.cos(q.a-p.a));
  const locked=joint===0,err=locked?a:joint>=4?0:a-clamp(a,-1.42,1.42);
  const rotor=joint===4||joint===5;
  const j=clamp(((q.o-p.o-(l.motor||0))*(rotor?.16:locked?.96:.08)+err*(locked?20:2))/(I+J),rotor?-85:-6000,rotor?85:6000);
  p.o+=j*I;q.o-=j*J;
 }
 if(!pass)l.load=load;
 for(const u of [q,p]){u.o=clamp(u.o,-10,10);u.u=clamp(u.u,-1850,1850);u.v=clamp(u.v,-2200,2400)}
}
function disconnect(b,l,manual){
 l.open=manual?1:2;b.breaks++;
 const {p,q}=l,dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1;
 const j=(l.joint===2?260:128)/(1/q.g.m+1/p.g.m);
 q.u+=dx/L*j/q.g.m;q.v+=(dy/L-.62)*j/q.g.m;
 p.u-=dx/L*j/p.g.m;p.v-=(dy/L-.62)*j/p.g.m;
 q.o+=Math.sign(dx)*3;
}
function driveTrain(b,k){
 if(k.release&&!b.wasRelease){
  const l=b.nodes.findLast(q=>q.shear&&!q.open)||b.nodes.findLast(q=>!q.open);if(l)disconnect(b,l,true);
 }
 b.wasRelease=k.release;
 for(const l of b.nodes){
  const q=l.q;
  q.free=!!(l.open||l.p.free);
  if(q.free&&q.y>750)continue;
  if(l.ram){
   const prev=l.stroke;
   l.stroke=clamp(prev+dt*(!q.free&&k.fire?3:-2.7),0,1);
   const amount=clamp(74/(Math.hypot(l.baseX,l.baseY)||1),0,3)*l.stroke;
   l.ax=l.baseX*(1+amount);l.ay=l.baseY*(1+amount);
  }
  if(l.winch)l.rest=clamp(l.rest+(k.fire&&!q.free?-115:72)*dt,Math.min(l.slack,7),l.slack);
  const powered=b.d.split?!!k.aux:!!k.gas;
  if(l.joint>=4)l.motor=q.free||!powered?0:(l.joint===4?1:-1)*(q.d.gear??2)*3.5;
  integrate(q,q.free?{}:{gas:powered||q.belt&&k.gas,brake:k.brake,fire:k.fire,skill:k.skill});
  if(!l.open&&b.time>.26&&(l.shear&&(q.impact>195||b.impact>197||l.load>40)||(q.impact>430||b.impact>420)&&(l.load||0)>18||l.load>163||q.y>ground(q.t,q.x)+136||q.y>400))disconnect(b,l,false);
 }
 for(let i=0;i<5;i++){
  for(const l of b.nodes)if(!l.open)jointStep(l,i);
  if(b.d.lines?.length)braceStep(b,k,i);
  if(b.d.solid&&i<3)bumpBodies(b);
 }
}
function payload(b,k){
 const n=b.track;
 if(n===12||n===14){
  b.protect=Math.max(0,b.protect-dt);
  if(k.care&&!b.heldCare&&b.charges>0&&!b.protect){
   b.protect=n===14?1.06:.74;b.charges--;
  }
  b.heldCare=k.care;
 }
 if(n===13){
  if(!b.epoch&&b.x>=240)b.epoch=b.time;
  b.collapse=b.epoch?clamp((b.time-b.epoch)*3.08,0,17):0;
  const cut=Math.floor(b.collapse);
  b.t.segs=tracks[13].segs.filter((e,i)=>!i||i>cut);
 }
 if(n===12){
  const accel=clamp((b.u-(b.lastV??0))/dt,-3100,3100);b.lastV=b.u;
  b.cakeRate=(b.cakeRate||0)+dt*(Math.sin(b.a)*27-accel*.0105-24*b.cake-4.1*(b.cakeRate||0)-b.o*1.45);
  if(b.protect)b.cakeRate-=dt*(185*b.cake+21*b.cakeRate);
  b.cake+=b.cakeRate*dt;
  b.o-=b.cake*dt*2;
  b.health=clamp(100-Math.abs(b.cake)*125,0,b.health);
 }
 if(n===14){
  const wait=Math.max(0,b.time-1);
  const shift=Math.sin(wait*3.6)*Math.min(1,wait*2)*(b.protect?.08:1);
  b.birds=shift;
  b.o-=dt*shift*b.flock*2.95/b.g.m;
  if(!b.protect&&b.time>(b.rest||0)&&(Math.abs(Math.sin(b.a))>.71||Math.abs(b.o)>5||b.impact>296||Math.abs(shift)>.88&&Math.abs(b.v)>142)){
   b.flock=Math.max(0,b.flock-1);b.rest=b.time+.48;
  }
 }
}
function yard(b,k){
 const n=b.track;
 if(n===11){
  if(b.x>640){
   b.launched??=b.time;
   b.distance=Math.max(0,Math.round((b.x-640))/10);
   b.buses=clamp(Math.floor((b.x-681)/59),0,10);
   const low=Math.max(...b.d.w.map((w,i)=>offset(b,w[0],w[1]+6)[1]+extent(w)),...b.g.tips.map(([x,y])=>offset(b,x,y)[1]));
   if(b.x>676&&b.x<1272&&b.y+low>14)b.done='busHit';
   else if(b.x>=1272&&b.contact){b.done=Math.cos(b.a)>.66?'win':'tumble';b.mark=b.x}
   if(b.x>4300||b.y< -1800)b.done='splash';
  }
 }else if(n===12&&b.health<20)b.done='frost';
 else if(n===14&&b.flock===0)b.done='scatter';
 else if(n===15&&b.x>=940)b.done='win';
 else if(b.x>b.t.finish&&b.contact&&Math.cos(b.a)>.54)b.done='win';
 if(!b.done){
  if(b.y>195||b.x< -157)b.done=n===13?'sink':'fall';
  else if(b.upright>.29)b.done='tumble';
  else if(b.stop>1.8||b.lag>2.7||b.idle>5||b.time>29)b.done='stuck';
 }
}
function yardScore(b){
 const n=b.track;
 if(n===11)return 1+Number(b.distance>=85)+Number(b.distance>=115&&!b.breaks);
 if(n===12)return 1+Number(b.health>=49)+Number(b.time<=6.6);
 if(n===13)return 1+Number(b.time<=7)+Number(b.time<=5.9&&!b.breaks&&attached(b)>0);
 if(n===14)return 1+Number(b.flock>=4)+Number(b.flock===5&&b.time<=8.2);
 return 1+Number(b.range>=35)+Number(b.range>=57);
}
function advance(b,k){
 if(b.done)return;
 if(b.track>=11)payload(b,k);
 integrate(b,k);
 if(b.nodes)driveTrain(b,k);
 if(b.track===15&&b.done==='win')b.range=wreck(b,.92).range;
}
function convoy(b){
 return b.nodes?.map(({q,open})=>[Math.round(q.x),Math.round(q.y),+q.a.toFixed(3),open||0,+((q.spin[0]||0)%(Math.PI*2)).toFixed(2),q.firing?1:0]);
}
function tow(d,b){
 return d.train?.map((v,i)=>{
  const m=trailer(v),g=geometry(m),r=b.carriages?.[i],q=b.nodes?.[i];
  const [dx,dy]=offset(b,v[1]+g.cx,v[2]+g.cy);
  return {d:m,g,x:r?r[0]:q?q.q.x:b.x+dx,y:r?r[1]:q?q.q.y:b.y+dy,a:r?r[2]:q?q.q.a:b.a,open:r?r[3]:q?.open||0,spin:m.w.map(()=>r?r[4]:q?q.q.spin[0]:0),s:r?[]:q?.q.s||[],firing:r?r[5]:q?.q.firing,time:b.time};
 })||[];
}
// Integrate the loose objects from the actual contact velocity. The same frames
// supply both the slow-motion strip and the measured throw at the salvage yard.
function wreck(b,seconds=.92){
 const {track:n,t}=b,items=[],frames=[],x0=b.x;
 let range=0;
 function toss(id,x,y,u,v,o,r,a=0){
  items.push({id,x,y,u,v,o,r,a});
 }
 for(const [j,w] of b.d.w.entries()){
  const [x,y]=offset(b,w[0],w[1]+6-(b.s[j]||0));
  toss(20+j,b.x+x,b.y+y,clamp(.84*b.u+76+75*j-b.o*y,-360,1390),Math.min(24,b.v*.15)-191-27*j+b.o*x*.25,5+j*2,w[2],b.a+b.spin[j]);
 }
 for(const [j,l] of (b.nodes||[]).entries()){
  const q=l.q;
  toss(30+j,q.x,q.y,q.u*.74+82,q.v*.25-216-j*25,q.o+5,Math.max(12,q.g.h*.52),q.a);
 }
 for(const [i,[id,a,h,z]] of (b.d.parts||[]).entries()){
  const [x,y]=offset(b,a,h);toss(40+id,b.x+x,b.y+y,b.u*.43+164*Math.sin(i*5+2),-236-i*29,i*4-5,12,b.a+z*Math.PI/180);
 }
 if(n===18)toss(18,b.x,b.y-60,b.u*.9,-230,2,49);
 if(n===12)for(let i=0;i<4;i++)toss(i===3?2:1,b.x+12*i*b.cake,b.y-35-21*i,b.u*.68+85*i,-177-19*i,2*i-4,12);
 for(let i=0;i<(n===14?5:1);i++)toss(4,b.x+24*(i-1),b.y-37,b.u*.23+95*Math.sin(i*3+2),-241-21*i,0,17);
 for(let i=0;i<12;i++)toss(60,b.x,b.y,b.u*.28+217*Math.sin(i*1.78),-140-23*i,6-i,5);
 const main={id:19,x:b.x,y:b.y,u:clamp(b.u*.18,-125,235),v:-132,o:(b.o||4)*.85,r:b.g.h*.55,a:b.a};
 items.unshift(main);
 for(let j=0;j<Math.round(seconds/dt);j++){
  for(const q of items){
   q.x+=dt*q.u;q.y+=dt*q.v;q.v+=(q.id===4?320:grav)*dt;q.a+=dt*q.o;
   const floor=n===11&&q.x>=660&&q.x<1272?14:Math.min(ground(t,q.x),170);
   if(q.y>floor-q.r&&q.v>0){
    q.y=floor-q.r;q.v*=-.45;q.u*=.78;q.o*=.78;
   }
   if(q.id>=20&&q.id<24)range=Math.max(range,Math.round(q.x-x0)/10);
  }
  if(j%9===8)frames.push(items.map(p=>[p.id,Math.round(p.x),Math.round(p.y),+p.a.toFixed(2)]));
 }
 return {range,frames};
}
function commando(b){
 const q={carriages:convoy(b)};
 if(b.track===12||b.track===14)Object.assign(q,{protect:b.protect,rest:b.rest,cake:+b.cake.toFixed(3),birds:b.birds&&+b.birds.toFixed(3),flock:b.flock});
 if(b.track===13)q.collapse=+b.collapse.toFixed(3);
 return q;
}


function integrate(b,k){
 if(b.done)return;
 const {g,d,t}=b,C=Math.cos(b.a),S=Math.sin(b.a);
 if(b.track===3&&b.box){
  b.box.x+=b.box.u*dt;b.box.v+=grav*dt;b.box.y+=b.box.v*dt;
  if(b.box.y>=-13&&b.box.v>0){
   b.error=b.box.x-t.finish;b.done=Math.abs(b.error)<129?'win':'wide';
  }
  if(b.done)return;
 }
 const turn=k.turn||0,gas=!!k.gas,brake=!!k.brake;
 if(b.x>b.progress+4||!gas){b.marker=b.x;b.lag=0}
 if(Math.abs(b.x-(b.marker??0))>16){b.marker=b.x;b.lag=0}
 b.lag=gas?(b.lag||0)+dt:0;
 if(b.x>=b.progress&&b.u>4)b.idle=0;
 else b.idle=(b.idle||0)+dt;
 b.time+=dt;b.bump=Math.max(0,b.bump-dt);b.impact=0;
 if(b.track===3&&k.skill&&!b.box)b.box=launch(b);
 if((b.track===5||b.track===17||g.fit[2])&&k.skill&&!b.heldSkill)b.request=.12;
 b.request=Math.max(0,(b.request||0)-dt);
 if(b.track===17&&b.request&&b.x>440&&b.x<1710&&b.y>-38&&b.special<=0){
  b.request=0;b.special=.95;
  for(const q of full(b))if(!q.free)q.v=-414;
 }
 if(b.track===5&&b.request&&b.contact&&b.special<=0){
  b.request=0;
  b.v=Math.min(-260,b.v-336/Math.sqrt(g.m));b.special=1.05;
 }
 b.heldSkill=k.skill;b.special=Math.max(0,b.special-dt);
 const incoming=b.v;
 b.v+=grav*dt;b.u*=1-.085*dt;
 const at=(x,y)=>[(x-g.cx)*C-(y-g.cy)*S,(x-g.cx)*S+(y-g.cy)*C];
 const velocity=(x,y,nx,ny)=>nx*(b.u-y*b.o)+ny*(b.v+x*b.o);
 function kick(x,y,nx,ny,p){
  b.u+=nx*p;b.v+=ny*p;b.o+=(x*ny-y*nx)*p/g.I;
 }
 function shove(x,y,nx,ny,distance){
  const lever=x*ny-y*nx;
  const speed=velocity(x,y,nx,ny),den=1+lever**2/g.I;
  const j=Math.max(0,(Math.min(60,distance*.19/dt)-speed)/den);
  kick(x,y,nx,ny,j);
  b.impact=Math.max(b.impact,-speed);
  return j;
 }
 if(d.parts?.length)equipment(b,k,at,kick);
 // A chimney lifts the exposed end of the chassis. Short, light bodies pitch harder.
 b.jet=0;
 if(t.jets)for(const [x,y,direction] of t.jets){
  const dist=Math.abs(b.x-x);
  if(dist>=58||b.y>y+26||b.y<y-158)continue;
  const lever=direction*Math.min(g.w*.35,48);
  const [rx,ry]=at(lever,0);
  const strength=(1-dist/58)*clamp((b.y-y+158)/79,0,1);
  kick(rx,ry,0,-1,dt*1420*strength/g.m);b.jet=direction;
 }
 b.contact=0;
 for(let i=0;i<d.w.length;i++){
  const [x,y,r]=d.w[i],[rx,ry]=at(x,y+6),p=g.wheels[i];
  const h=p?rimHit(t,b.x+rx,b.y+ry,p,b.a+b.spin[i]):probe(t,b.x+rx,b.y+ry,r);
  const gear=b.belt??d.gear??2,ratio=[0,.57,1,1.62][Math.abs(gear)];
  const motor=(.51+d.power*.01+.345*g.fit[10]),top=355*motor*(r/22)**.68*ratio*Math.sign(gear);
  let roll=gas?top:brake?-96:b.u;
  b.grip[i]=0;
  if(h){
   const {nx,ny,depth}=h;
   const px=rx+(p?h.rx:-r*nx),py=ry+(p?h.ry:-r*ny);
   const normal=velocity(px,py,nx,ny),forward=velocity(px,py,-ny,nx);
   const spring=36+d.spring*1.28,travel=17-d.spring*.079;
   let j=clamp((depth*spring-normal*(6+d.spring*.102))*dt,0,25);
   kick(px,py,nx,ny,j);
   if(depth>travel)j+=shove(px,py,nx,ny,depth-travel);
   const ice=t.ice?.some(([l,r])=>b.x+rx>=l&&b.x+rx<=r);
   const friction=ice?(d.tyre?.19:.44):(d.tyre?1.13:1.48);
   const drive=brake?(forward>4?-1350:clamp((-95-forward)*6,-330,0)):gas?
    gear===0?0:Math.sign(gear)*clamp((top-forward)*4*Math.sign(gear),0,686*motor*22/r/g.m/ratio):clamp(-forward*1.06,-78,78);
   const push=clamp(drive*dt/d.w.length,-j*friction,j*friction);
   kick(px,py,-ny,nx,push);
   if(j>.03){b.contact++;b.grip[i]=1}
   roll=forward+(gas&&push<drive*dt*.36?.43*(top-forward):0);
   b.s[i]=Math.min(travel,depth);
  }else b.s[i]=0;
  b.spin[i]+=dt*roll/r;
 }
 let touch=0;
 b.rub=0;b.contacts=0;
 for(const [x,y,ski] of g.tips){
  const [rx,ry]=at(x,y);
  const h=probe(t,b.x+rx,b.y+ry,1.2);
  if(!h)continue;
  const {nx,ny,depth}=h;
  const j=shove(rx,ry,nx,ny,depth);
  const limit=j*(ski?.033:.49),f=clamp(-velocity(rx,ry,-ny,nx)*.39,-limit,limit);
  kick(rx,ry,-ny,nx,f);touch++;
  if(Math.abs(x)>Math.abs(b.rub))b.rub=x;
  if(Math.abs(x)>g.w*.23)b.contacts|=x>0?2:1;
 }
 b.scrape=touch?b.scrape+dt:0;
 if(b.impact>190&&!b.bump){b.hit++;b.bump=.25}
 b.air=b.contact||touch?0:b.air+dt;
 b.maxAir=Math.max(b.maxAir,b.air);
 b.o+=dt*(turn*(b.air>.02?(t.flight?27:17):4.3)-b.o*(b.air>.02?1.2:1.9));
 b.o=clamp(b.o,-9,9);b.x+=b.u*dt;b.y+=b.v*dt;b.a+=b.o*dt;
 b.progress=Math.max(b.progress,b.x);
 if(b.air>.06)b.airtime+=dt;
 if(b.track===4){
  // Cracks come from transmitted jolts and prolonged tilt.
  b.shock=Math.max(0,(b.shock||0)-dt);
  const impulse=Math.max(0,incoming-b.v);
  if(!b.shock&&(b.impact>122||impulse>60)){
   b.health-=Math.min(40,Math.max(0,b.impact-102,impulse-45)*(.12+.0011*d.spring));b.shock=.28;
  }
  b.health=Math.max(0,b.health-dt*(Math.max(0,Math.abs(b.o)-2.3)*7+Math.max(0,.84-C)*110));
 }
 t.stars.forEach(([x,y],i)=>{
  if(Math.hypot(x-b.x,y-b.y)<53)b.tokens|=1<<i;
 });
 b.upright=touch&&C<-.22?b.upright+dt:Math.max(0,b.upright-dt*2);
 b.stop=gas&&Math.abs(b.u)<10?b.stop+dt:0;
 if(b.child||b.box||b.practice||b.track>=16)return;
 if(t.yard)return yard(b,k);
 if(t.flight)return flight(b,touch,C,gas);
 if(b.track===4&&b.health<=0)b.done='crack';
 else if(b.upright>.32)b.done='flip';
 else if(b.track===3&&b.x>t.finish-118)b.done='unthrown';
 else if(b.y>440||b.x< -150||b.y>ground(t,b.x)+38)b.done='fall';
 else if(b.track===1&&b.x>t.finish+152)b.done='over';
 else if(b.x>t.finish&&(C>.45||C<-.45&&hasRoof(d))&&b.contact&&(b.track!==1||Math.abs(b.u)<28))b.done='win';
 else if(b.stop>1.55||b.lag>2.3||b.idle>5||gas&&b.time>6&&b.progress>b.x+160)b.done='stuck';
 else if(b.time>=59.97)b.done='late';
}
const count=n=>(n&1)+((n>>1)&1)+((n>>2)&1);
function baseScore(b){
 if(b.done!=='win')return 0;
 if(b.track>=22)return freakScore(b);
 if(b.track>=16)return wildScore(b);
 if(b.track>=11)return yardScore(b);
 if(b.track>=7)return flightScore(b);
 if(b.track===3)return 1+Number(Math.abs(b.error)<72)+Number(Math.abs(b.error)<24);
 if(b.track===4)return 1+Number(b.health>=72)+Number(b.time<=b.t.par);
 if(b.track===5)return 1+Number(b.airtime>=1.8)+Number(b.tokens===7);
 return 1+Number(b.tokens===7)+Number(b.time<=b.t.par);
}
function simplePath(poly){
 const cross=([x,y],[a,b],[c,d])=>(a-x)*(d-y)-(b-y)*(c-x);
 const n=poly.length;
 for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){
  if(i===0&&j===n-1)continue;
  const a=poly[i],b=poly[(i+1)%n],c=poly[j],d=poly[(j+1)%n];
  if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return false;
 }
 return true;
}
function valid(d){
 if(!d||!Number.isInteger(d.i)||d.i<0||d.i>4||![0,1].includes(d.tyre)||!Number.isInteger(d.power)||d.power<20||d.power>100||!Number.isInteger(d.spring)||d.spring<0||d.spring>100)return false;
 if(!Array.isArray(d.w)||d.w.length<1||d.w.length>4||!d.w.every(w=>Array.isArray(w)&&(w.length===3||w.length===4&&profileOk(w[3]))&&w.slice(0,3).every(Number.isInteger)&&Math.abs(w[0])<=85&&Math.abs(w[1])<=62&&w[2]>=13&&w[2]<=34))return false;
 if(d.i===4&&(!Array.isArray(d.poly)||d.poly.length<3||d.poly.length>80||!d.poly.every(q=>Array.isArray(q)&&q.length===2&&q.every(n=>Number.isFinite(n)&&Math.abs(n)<=170))))return false;
 if(!extrasOk(d))return false;
 if(d.train!==undefined&&!trainOk(d.train))return false;
 if(d.ramp!==undefined&&(!Number.isInteger(d.ramp)||d.ramp<12||d.ramp>40))return false;
 if(d.parts!==undefined&&(!Array.isArray(d.parts)||d.parts.length>5||!d.parts.every(p=>Array.isArray(p)&&p.length===4&&p.every(Number.isInteger)&&p[0]>=0&&p[0]<14&&Math.abs(p[1])<=94&&p[2]>=-72&&p[2]<=52&&Math.abs(p[3])<=90)))return false;
 if(d.i===4&&!simplePath(d.poly))return false;
 try{const g=geometry(d);return g.w<=170&&g.h<=116&&Math.abs(g.cx)<90&&Math.abs(g.cy)<60}catch{return false}
}
function frame(b){
 const q=[b.x,b.y,b.a,...b.spin,...b.s,b.tokens].map(n=>+n.toFixed(3));
 if(b.track===3&&b.box)q.push({box:{x:Math.round(b.box.x),y:Math.round(b.box.y)}});
 if(b.track===4)q.push({health:Math.round(b.health)});
 if(drawing(b)||b.rider||b.rescued||b.sos){
  if(typeof q.at(-1)!=='object')q.push({});
  if(b.nodes||b.track>=11)Object.assign(q.at(-1),commando(b));
  if(b.rider||b.track>=16||b.sos||b.rescued)Object.assign(q.at(-1),wildFrame(b));
  Object.assign(q.at(-1),{firing:b.firing,chute:b.chute,land:b.land,mark:b.mark,special:b.special,flips:b.flips});
 }
 if(b.pilot||b.scrap?.length||b.track>=22||b.hook||b.walk||b.built){
  if(typeof q.at(-1)!=='object')q.push({});
  Object.assign(q.at(-1),junkFrame(b));
 }
 return q;
}
function drawing(b){return b.nodes||b.track>=7||b.d.parts?.length}
function pose(f){
 const meta=typeof f.at(-1)==='object'?f.at(-1):null,n=(f.length-4-Number(!!meta))/2;
 return {x:f[0],y:f[1],a:f[2],spin:f.slice(3,3+n),s:f.slice(3+n,3+n*2),tokens:f[3+n*2],...meta};
}
const two=n=>(n+95).toString(36).padStart(2,'0');
function code(d,t,road=tracks[6].road){
 if(d.pod||d.lines?.length||d.solid||d.split){
  const {pod,lines,solid,split,...rest}=d;
  const h=[+!!solid,+!!split,...(pod?[pod.x,pod.y]:[0,0]),...(lines||[]).flat()].map(v=>(v+500).toString(36).padStart(2,'0')).join('').toUpperCase();
  return 'AW7-'+h+'-'+(pod?code({...pod,x:undefined,y:undefined},7):'0')+'-'+code(rest,t,road);
 }
 if(d.train?.length){
  const {train,...base}=d;
  if(train.length>3||train.some(v=>v.length>9||v[4]>=4||v[5]>5||v[7]>5||Math.abs(v[1])>290||v[2]<-127||v[2]>48||v[8]<20||v[8]>80)){
   const payload=train.map(v=>(v.length===9?v.concat([4,0,0,0]):v).map(n=>(n+500).toString(36).padStart(2,'0')).join('')).join('');
   return 'AW6-'+payload.toUpperCase()+'-'+code(base,t,road);
  }
  return 'AW5-'+train.flat().map(n=>(n+300).toString(36).padStart(2,'0')).join('').toUpperCase()+'-'+code(base,t,road);
 }
 if(d.parts?.length||d.ramp||t>=7){
  const extra=[d.ramp??0,...(d.parts||[]).flat()].map(two).join('').toUpperCase();
  return 'AW4-'+extra+'-'+baseCode(d,t,road);
 }
 return baseCode(d,t,road);
}
function baseCode(d,t,road){
 if(t>2||d.w.length!==2||d.w.some(q=>q[3])){
  const header=[t,d.i,d.spring,d.power,d.tyre].map(two).join('');
  const wheels=d.w.map(q=>q.slice(0,3).map(two).join('')+(q[3]||''));
  return ['AW3',header,...wheels,...(t===6?[road]:[])].join('-').toUpperCase();
 }
 const text=[t,d.i,...d.w.flat(),d.spring,d.power,d.tyre].map(n=>(n+95).toString(36).padStart(2,'0')).join('').toUpperCase();
 return 'AW2-'+text.match(/.{1,6}/g).join('-');
}
function parse(s){
 if(typeof s!=='string'||s.length>760)return;
 const multi=s.trim().toUpperCase().match(/^AW7-([0-9A-Z]{8}(?:[0-9A-Z]{14}){0,6})-(0|AW4-[0-9A-Z]+-AW3-[0-9A-Z-]+?)-(AW[23456]-[0-9A-Z-]+)$/);
 if(multi){
  const [a,v,x,y,...coords]=multi[1].match(/../g).map(v=>parseInt(v,36)-500);
  if(a<0||a>1||v<0||v>1)return;
  const base=parse(multi[3]);if(!base)return;
  const d=base.d;
  if(a)d.solid=true;if(v)d.split=true;
  if(coords.length){d.lines=[];while(coords.length)d.lines.push(coords.splice(0,7))}
  if(multi[2]!=='0'){
   const p=parse(multi[2]);if(!p||p.track!==7)return;
   d.pod={...p.d,parts:p.d.parts||[],x,y};
  }
  if(valid(d)&&code(d,base.track,base.road)===s.trim().toUpperCase())return base;
  return;
 }
 const rig=s.trim().match(/^aw6-((?:[a-z0-9]{26}){1,6})-(aw[234]-[a-z0-9-]+)$/i);
 if(rig){
  const a=parse(rig[2]);if(!a)return;
  a.d.train=rig[1].match(/.{26}/g).map(x=>{const v=x.match(/../g).map(q=>parseInt(q,36)-500);return v.slice(9).join()==='4,0,0,0'?v.slice(0,9):v});
  if(valid(a.d))return a;
  return;
 }
 const train=s.trim().match(/^aw5-((?:[a-z0-9]{18}){1,3})-(aw[234]-[a-z0-9-]+)$/i);
 if(train){
  const a=parse(train[2]);if(!a)return;
  a.d.train=train[1].match(/.{18}/g).map(x=>x.match(/../g).map(v=>parseInt(v,36)-300));
  if(valid(a.d))return a;
  return;
 }
 const kit=s.trim().toLowerCase().match(/^aw4-([a-z0-9]{2}(?:[a-z0-9]{8}){0,5})-(aw[23]-[a-z0-9-]+)$/);
 if(kit){
  const a=parse(kit[2]);if(!a)return;
  const [ramp,...v]=kit[1].match(/../g).map(pair=>parseInt(pair,36)-95);
  if(ramp)a.d.ramp=ramp;
  if(v.length)a.d.parts=[];
  while(v.length)a.d.parts.push(v.splice(0,4));
  if(valid(a.d))return a;
  return;
 }
 if(/^aw3-/i.test(s.trim())){
  const [,header,...parts]=s.trim().toLowerCase().split('-');
  if(!/^[a-z0-9]{10}$/.test(header))return;
  const read=x=>x.match(/../g).map(pair=>parseInt(pair,36)-95);
  const [track,i,spring,power,tyre]=read(header);
  if(!tracks[track]||i>3)return;
  const road=track===6?parts.pop():undefined;
  if(track===6&&!validRoad(road))return;
  if(!parts.every(p=>/^[a-z0-9]{6}([a-u]{16}[5-9a-f]{2})?$/.test(p)))return;
  const w=parts.map(p=>[...read(p.slice(0,6)),...(p.length>6?[p.slice(6)]:[])]);
  const d={i,w,spring,power,tyre};
  if(valid(d))return {track,d,...(road?{road}:{})};
  return;
 }
 if(!/^AW2-[A-Z0-9]{6}-[A-Z0-9]{6}-[A-Z0-9]{6}-[A-Z0-9]{4}$/i.test(s.trim()))return;
 const v=s.trim().slice(4).replaceAll('-','').match(/../g).map(n=>parseInt(n,36)-95);
 const [track,i,,,,,,,spring,power,tyre]=v,d={i,w:[v.slice(2,5),v.slice(5,8)],spring,power,tyre};
 if(tracks[track]&&valid(d)&&i<4)return {track,d};
}
// Six test grounds share the same contact solver as the workbench.
function invention(i){
 const d=stock([3,2,0,1,3,0][i]);d.power=[90,91,100,95,98,95][i];
 d.w=[[-50,21,25],[50,21,25]];
 d.parts=[
  [[1,0,-24,0],[6,0,0,0]],
  [[6,0,0,0],[2,0,24,0]],
  [[6,0,-18,0],[10,-8,10,0]],
  [[10,0,-13,0],[6,0,0,0]],
  [[0,-38,0,0],[6,0,-17,0]],
  [[2,0,23,0],[6,0,0,0]]
 ][i];
 d.train=[
  [[7,0,50,0,0,0,71,2,50,2,0,55,17],[7,0,81,1,0,0,85,2,50,2,0,55,20]],
  [[5,-135,1,0,1,2,82,7,50,2,0,55,21],[5,136,1,0,1,2,84,6,50,2,0,55,21]],
  [[7,128,10,0,0,3,86,4,50,2,0,88,25],[7,-128,10,0,0,3,86,4,50,2,0,88,25]],
  Array.from({length:4},(_,j)=>[[6,5,0,3][j],-115*(j+1),4,j,1,2,65,0,47,2,0,71,21]),
  [[7,112,-22,0,4,6,67,8,79,1,0,57,25]],
  [[6,-137,6,0,2,6,72,8,55,2,0,61,26],[7,139,-27,0,6,6,72,3,38,2,0,61,25]]
 ][i];
 return d;
}
const courses=[
 [1700,[[-2000,0],[5200,0]]],
 [2240,[[-600,0],[335,-19],[442,22],[500,124],[1580,124],[1790,24],[2050,-25],[2600,-25]]],
 [2140,[[-660,0],[275,0],[490,-75],[594,-75],[767,60],[970,60],[1160,-19],[1330,-19],[1490,10],[1530,-9],[1570,10],[1650,10],[1860,-55],[2440,-55]]],
 [2530,[[-750,0],[355,0],[565,95],[730,95],[963,-55],[1090,-55],[1270,56],[1320,56],[1440,8],[1720,8],[1850,-35],[1980,20],[2010,20],[2190,-50],[2390,25],[2790,25]]],
 [2180,[[-750,0],[300,0],[555,89],[740,89],[863,47],[900,47],[1160,47],[1320,54],[1490,54],[1680,54],[1780,6],[1970,6],[2410,6]]],
 [2750,[[-620,0],[270,0],[500,-83],[612,-83],[915,31],[1130,31],[1245,-10],[1355,-10],[1490,37],[1730,-57],[1980,32],[2130,32],[2340,-34],[2630,37],[3050,37]]]
];
for(const [i,[finish,points]] of courses.entries()){
 const t={yard:true,wild:true,par:0,finish,points,stars:[],holes:i===5?[3,9]:[]};
 segments(t);tracks[16+i]=t;
}
const full=b=>[b,...(b.nodes||[]).map(l=>l.q)];
function prepare(b){
 const n=b.track;
 b.tries=2;b.cargo=0;b.bestY=0;b.crew=0;b.smash=0;b.boost=0;
 if(n===16){
  // The last attached booster burns first. Each dead stage is inert mass.
  for(const q of full(b)){q.fuel=q.maxFuel=.7+q.g.fit[9]*.43}
 }
 if(n===18){b.g.m+=1.28;b.g.I*=1.52;b.loadA=0;b.loadV=0}
 if(n===20){
  b.tins=[];b.activeStacks=new Set();
  for(const [x,y,h] of [[1060,47,4],[1550,-23,3],[1930,6,3]]){
   for(let r=0;r<h;r++)for(let j=0;j<h-r;j++){
    const X=x+(j-(h-r-1)*.5)*35,Y=y-17-r*29.8;
    b.tins.push({x:X,y:Y,stack:x,ox:X,oy:Y,a:0,u:0,v:0,o:0,hit:false});
   }
  }
 }
 if(n===21)b.wall=-375;
 return b;
}
function practice(d){
 const b=spawn(d,0);b.practice=true;
 const t={points:[[-800,0],[6000,0]],stars:[]};segments(t);
 for(const q of full(b))q.t=t;
 return b;
}
function water(b,q,k){
 const x=q.x;if(x<405||x>1820)return;
 const edge=clamp(Math.min(x-405,1820-x)/90,0,1),y=13+7*Math.sin(b.time*4+x*.012);
 const sub=clamp((q.y-y+38)/47,0,1.4)*edge;
 const flotation=(q.d.i===5?1.25:q.d.i===2?.85:.45)+(q.d.tool===6?1.5:0);
 q.v-=dt*sub*(grav*flotation+3.9*q.v);
 q.u+=dt*sub*((q.free?0:k.gas?(q.d.tool===7?2360:85):k.brake?-120:0)-q.u*1.4);
 q.o-=dt*sub*(22*Math.sin(q.a)+7*q.o);
 if(q.y>64){q.u*=1-4*dt;q.v*=1-2*dt}
}
function before(b,k){
 const n=b.track;
 if(n===16){
  let active=null;
  for(const q of full(b)){
   q.v-=dt*490;
   q.o-=dt*(q.o*3+Math.sin(q.a)*3);
   q.u+=dt*((k.turn||0)*385-q.u*.58);
   if(!q.free&&(q.g.fit[1]||q.g.fit[0]))active=q;
  }
  for(const q of full(b))q.burn=q===active;
  b.stage=active;
 }
 if(n===17)for(const q of full(b))water(b,q,k);
 if(n===18){
  b.loadV+=dt*(Math.sin(b.a)*31-b.loadA*27-b.loadV*5.1-b.o*1.4);
  b.loadA+=b.loadV*dt;
  b.o+=dt*(b.loadA*14-2*b.o);
  b.v+=dt*175;
  if(k.care&&!b.heldCare&&!b.protect&&b.charges){b.charges--;b.protect=1.18}
  b.heldCare=k.care;b.protect=Math.max(0,b.protect-dt);
  if(b.protect){b.loadA*=.96;b.loadV*=.91}
 }
 if(n===21){
  b.boost=Math.max(0,b.boost-dt);
  if(b.boost)b.u+=580*dt;
 }
}
function scatter(b){
 b.flightBits=fragments(b);
 b.rider=1;b.rim=b.d.w.at(-1)[2];b.rescued=true;b.launchTime=b.time;
 b.u=clamp(b.u*.74+108,115,750);b.v=-213;b.y-=18;b.a=0;b.o=0;b.sos=0;
 b.air=.02;b.contact=0;b.idle=b.lag=b.stop=b.upright=0;b.special=0;
}
function fragments(b){
 const movie=wreck(b);
 for(const list of movie.frames){
  const i=list.findIndex(p=>p[0]===19+b.d.w.length);
  if(i>=0)list.splice(i,1);
 }
 return movie.frames;
}
function wheelRide(b,k){
 b.time+=dt;b.special=Math.max(0,b.special-dt);b.hitWait=Math.max(0,(b.hitWait||0)-dt);
 const r=b.rim,x=b.x;
 if(k.skill&&!b.heldSkill)b.request=.15;
 b.request=Math.max(0,(b.request||0)-dt);
 if(b.request&&b.air<.11&&!b.special){
  b.request=0;b.v=b.track===20?-449:-323;b.special=.38;
 }
 b.heldSkill=k.skill;
 b.u+=dt*((k.gas?435:k.brake?-85:0)-b.u)*(b.contact?4:.43);
 b.u+=dt*(k.turn||0)*244;b.v+=grav*dt;
 b.x+=dt*b.u;b.y+=dt*b.v;
 const h=probe(b.t,b.x,b.y,r);
 if(h){
  const normal=b.u*h.nx+b.v*h.ny;
  const j=Math.max(0,-normal*(normal< -188?1.29:1));
  b.x+=h.nx*h.depth;b.y+=h.ny*h.depth;
  b.u+=h.nx*j;b.v+=h.ny*j;
  if(j>225&&!b.hitWait){b.hit++;b.hitWait=.23}
 }
 b.contact=!!h;b.air=h?0:b.air+dt;b.maxAir=Math.max(b.maxAir,b.air);
 b.a+=b.u/r*dt;b.progress=Math.max(b.x,b.progress);
 b.t.stars.forEach(([x,y],i)=>{if(Math.hypot(x-b.x,y-b.y)<58)b.tokens|=1<<i});
 b.lag=Math.abs(b.x-x)<dt*12?b.lag+dt:0;
 if(b.y>345||b.x< -135)b.done='fall';
 else if(b.time-b.launchTime>17||b.lag>3.6)b.done='stuck';
 else if(b.x>=b.t.finish&&(b.track!==1||Math.abs(b.u)<30))b.done='win';
 if(b.track===1&&b.x>b.t.finish+152)b.done='over';
}
function cans(b){
 const items=b.tins,r=b.rim||20;
 for(const q of items){
  if(!b.activeStacks.has(q.stack)){
   if(!(b.rider||b.pilot)||Math.hypot(q.x-b.x,q.y-b.y)>r+17)continue;
   b.activeStacks.add(q.stack);
  }
  q.v+=grav*dt;q.x+=q.u*dt;q.y+=q.v*dt;q.a+=q.o*dt;
  if(q.x>2400||q.x<732||q.y>200)continue;
  const floor=ground(b.t,q.x)-17;
  if(q.y>floor){
   q.y=floor;q.v*=q.v>14?-.25:0;q.u*=.97;q.o*=.974;
  }
  const dx=q.x-b.x,dy=q.y-b.y,rr=Math.hypot(dx,dy)||.01;
  if((b.rider||b.pilot)&&rr<r+17){
   const j=Math.max(0,((b.u-q.u)*dx+(b.v-q.v)*dy)/rr)*1.48;
   q.u+=dx/rr*j;q.v+=dy/rr*j-106;q.o=q.u*.026;
   b.u-=dx/rr*j*.074;b.v-=dy/rr*j*.085;
   q.x+=dx/rr*(r+17-rr);q.y+=dy/rr*(r+17-rr);
  }
 }
 for(let i=0;i<items.length;i++){
  const a=items[i];
  for(let j=i+1;j<items.length;j++){
   const c=items[j],dx=c.x-a.x,dy=c.y-a.y;
   if(Math.abs(dx)>34||Math.abs(dy)>34)continue;
   const L=Math.hypot(dx,dy)||1;if(L>=34)continue;
   if(!b.activeStacks.has(c.stack)&&!b.activeStacks.has(a.stack))continue;
   b.activeStacks.add(c.stack);b.activeStacks.add(a.stack);
   const nx=dx/L,ny=dy/L,f=(34-L)*.5;
   const impulse=clamp(((a.u-c.u)*nx+(a.v-c.v)*ny)*.69,0,680);
   a.x-=nx*f;a.y-=ny*f;c.x+=nx*f;c.y+=ny*f;
   a.u-=nx*impulse;a.v-=ny*impulse;c.u+=nx*impulse;c.v+=ny*impulse;
   if(impulse>32){c.o+=impulse*.012;a.o-=impulse*.014}
  }
  if(!a.hit&&Math.hypot(a.ox-a.x,a.oy-a.y)>44){b.smash++;a.hit=true}
 }
}
function attached(b){return b.nodes?.filter(l=>!l.open&&!l.q.free).length||0}
function wild(b,k){
 const n=b.track,{x,y}=b;
 b.crew=attached(b);
 if(n===16){
  b.bestY=Math.max(b.bestY,-y);b.distance=Math.round(b.bestY)/10;
  if(b.bestY>=1000&&(b.v>0||b.bestY>2770))b.done='win';
  else if(b.bestY>=130&&b.contact&&b.v>=0||b.time>9||b.bestY<120&&b.time>4||b.bestY<1000&&b.time>2&&b.stage?.fuel<=0&&b.y>-120&&b.time>4.8)b.done='orbitLost';
  return;
 }
 if(n===17){
  [676,1094,1570].forEach((X,i)=>{if(Math.abs(X-x)<61&&Math.abs(y+(i===1?89:5))<47)b.tokens|=1<<i});
  if(x>480&&x<1635&&y>59)b.done='sink';
 }
 if(n===18){
  b.health=clamp(b.health-dt*Math.max(0,Math.abs(b.loadA)*61-17)-Math.max(0,b.impact-290)*(b.protect?.004:.044),0,100);
  if(b.health<=0||Math.abs(b.loadA)>.93||Math.cos(b.a)<.05)b.done='peanuts';
 }
 if(n===20){
  if(x>=915&&!b.rider&&!b.pilot){if(b.d.pod)launchPod(b);else scatter(b)}
  if((b.rider||b.pilot)&&Math.abs(b.x-1560)<44&&b.y< -50)b.tokens=1;
  cans(b);
 }
 if(n===21){
  b.wall=-375+307*b.time+4*b.time*b.time;
  for(const [i,X] of [434,1333,1690].entries())if(!(b.tokens&(1<<i))&&Math.abs(x-X)<53&&Math.abs(y-ground(b.t,X)+(i===1?132:67))<62){
   b.tokens|=1<<i;b.boost=.59;
  }
  if(b.wall>x-38)b.done='squash';
 }
 if(b.done||b.rider)return;
 if(y>220||x< -360)b.done='fall';
 else if(b.upright>.25)b.done='tumble';
 else if(x>=b.t.finish&&b.contact&&Math.cos(b.a)>.3)b.done=n===19&&!b.crew?'empty':'win';
 else if(b.lag>2.2||b.idle>5.2||b.time>25)b.done='stuck';
}
function wildScore(b){
 switch(b.track){
  case 16:return 1+Number(b.bestY>=1450)+Number(b.bestY>=2200&&b.breaks>=2);
  case 17:return 1+Number(b.tokens===7)+Number(b.tokens===7&&b.time<8.25);
  case 18:return 1+Number(b.health>=65)+Number(b.health>=94&&b.time<7.2);
  case 19:return 1+Number(b.crew>=3)+Number(b.crew>=5&&b.time<8.7);
  case 20:return 1+Number(b.smash>=13)+Number(b.smash>=17&&b.tokens===1);
  case 21:return 1+Number(count(b.tokens)>=2)+Number(b.tokens===7&&b.time<7);
 }
 return 0;
}
function score(b){return baseScore(b)}
function step(b,k){
 if(b.done)return;
 if(k.launchPod&&!b.latched&&canLaunch(b))launchPod(b);
 b.latched=!!k.launchPod;

 if(!b.sos){
  b.pull=Math.max(0,(b.pull||0)-dt);b.catchWait=Math.max(0,(b.catchWait||0)-dt);
  if(k.care&&!b.catchWait&&(b.pilot||b.walk||b.rider)&&b.scrap?.length){b.pull=.68;b.catchWait=1.53}
  if(b.scrap?.length&&(!b.d.pod||b.pilot||b.walk))gather(b);
 }
 if(!b.sos&&(b.track>=22||b.walk))adventure(b,k);
 if(b.walk||b.done)return;
 if(b.rider){wheelRide(b,k);if(b.track>=16)wild(b,k);else if(b.track===13)payload(b,k);return}
 if(b.sos){
  if(k.eject&&b.ejectable){
   if(b.d.pod||b.track>=22)launchPod(b);
   else{spill(b,true);scatter(b);b.flightBits=null}
   return;
  }
  if(k.rescue){
   b.sos=0;b.tries--;b.rescued=true;
   for(const q of full(b)){
    if(q.free)continue;
    q.v=-312;q.u=Math.max(104,Math.abs(q.u)*.28);q.o=clamp(-Math.atan2(Math.sin(q.a),Math.cos(q.a))*2.7,-8,8);
    q.idle=q.lag=q.upright=q.stop=0;q.recovery=.59;
   }
  }else{
   b.sos=Math.max(0,b.sos-dt);
   if(!b.sos)b.done=b.pending;
   return;
  }
 }
 for(const q of full(b))if(q.recovery>0){
  q.recovery-=dt;
  q.o+=dt*(-Math.atan2(Math.sin(q.a),Math.cos(q.a))*34-q.o*5);
 }
 if(b.track>=16)before(b,k);
 if(b.g.fit[13])grapple(b,k);
 advance(b,k);
 if(b.track>=22)afterAdventure(b,k);else if(b.track>=16)wild(b,k);
 if(b.practice)return;
 if(k.live&&b.tries>0&&b.time<36&&['flip','tumble','stuck'].includes(b.done)&&b.track!==16&&b.y<170){
  b.sos=2.85;b.pending=b.done;b.done='';
  b.ejectable=b.track>=22||[0,1,2,5,6,13,20,21].includes(b.track);
 }
}
function wildFrame(b){
 const q={rider:b.rider,rim:b.rim,rescued:b.rescued,wall:b.wall!==undefined?Math.round(b.wall):undefined,boost:b.boost,loadA:b.loadA,protect:b.protect};
 if(b.flightBits&&b.rider&&b.time-b.launchTime<.9)q.shards=b.flightBits[Math.floor((b.time-b.launchTime)*20)];
 if(b.tins)q.hanging=!b.activeStacks.has(1550);
 if(b.tins)q.pile=b.tins.map(v=>[Math.round(v.x),Math.round(v.y),Math.round(v.a*10)]);
 return q;
}
// Extra links close loops between independent anchors. The articulated tree
// owns the drives. A released branch can never power its former parent.
function extrasOk(d){
 if(d.solid!=null&&d.solid!==true||d.split!=null&&d.split!==true)return false;
 if(d.lines!==undefined&&(!Array.isArray(d.lines)||d.lines.length>6||!d.lines.every(v=>Array.isArray(v)&&v.length===7&&v.every(Number.isInteger)&&v[0]>=0&&v[0]<=3&&v[1]!==v[2]&&v[1]>=0&&v[2]>=0&&Math.max(v[1],v[2])<=d.train?.length&&v.slice(3).every(x=>Math.abs(x)<=92))))return false;
 const p=d.pod;
 return p===undefined||!!(p&&Number.isInteger(p.x)&&Math.abs(p.x)<=146&&Number.isInteger(p.y)&&p.y>=-139&&p.y<=-28&&p.i<4&&p.pod===undefined&&!p.train&&!p.lines&&!p.ramp&&!p.scale&&Array.isArray(p.parts)&&valid(p));
}
function bumpBodies(b){
 const units=full(b);
 for(let i=1;i<units.length;i++)for(let j=0;j<i;j++){
  const p=units[j],q=units[i];
  if(p.free||q.free||Math.abs(p.x-q.x)>221)continue;
  // Rounded cross sections are sampled along the long axis of each hull.
  let best=0,pt;
  for(const f of [-1,0,1])for(const h of [-1,0,1]){
   const P=offset(p,f*p.g.w*.324,0),Q=offset(q,h*q.g.w*.324,0);
   const x=q.x+Q[0]-p.x-P[0],y=q.y+Q[1]-p.y-P[1],L=Math.hypot(x,y);
   const pen=Math.max(8,p.g.h*.43)+Math.max(8,q.g.h*.43)-L;
   if(pen>best){best=pen;pt=[...P,...Q,L?x/L:0,L?y/L:1]}
  }
  if(pt)impulse(p,q,...pt,clamp(best*12,0,127),.71,true);
 }
}
function impulse(p,q,a,c,u,v,x,y,target,gain,repel){
 const i=a*y-c*x,j=u*y-v*x;
 const speed=x*(q.u-p.u)+y*(q.v-p.v)+j*q.o-i*p.o;
 const z=clamp((target-speed)*gain/((1+i*i/p.g.I)/p.g.m+(1+j*j/q.g.I)/q.g.m),repel?0:-51,51);
 p.u-=x*z/p.g.m;p.v-=y*z/p.g.m;p.o-=i*z/p.g.I/p.g.m;
 q.u+=x*z/q.g.m;q.v+=y*z/q.g.m;q.o+=j*z/q.g.I/q.g.m;
}
function braceStep(b,k,pass){
 const U=full(b);
 for(const [kind,i,j,a,c,u,v] of b.d.lines){
  const p=U[i],q=U[j];if(p.free||q.free)continue;
  const [A,B]=offset(p,a,c),[X,Y]=offset(q,u,v);
  const x=q.x+X-p.x-A,y=q.y+Y-p.y-B,L=Math.hypot(x,y)||.01;
  const r=b.d.train[i-1],s=b.d.train[j-1];
  const rest=Math.hypot((r?.[1]||0)+a-(s?.[1]||0)-u,(r?.[2]||0)+c-(s?.[2]||0)-v);
  if(kind===2){
   if(pass)continue;
   q.belt=clamp(Math.round((p.d.gear??2)*(p.d.w[0]?.[2]||22)/(q.d.w[0]?.[2]||22)),-3,3);
   if(k.gas)q.spin[0]!==undefined&&(q.spin[0]+=.1*dt*q.belt);
  }
  const goal=kind===3&&k.fire?rest+78:rest;
  if(kind===1&&L<goal)continue;
  impulse(p,q,A,B,X,Y,x/L,y/L,clamp((goal-L)*(kind===1?6:15),-210,210),kind===1?.08:.64);
 }
}
function pod(i=3){
 return {i,x:0,y:-80,w:[[-34,13,18],[34,13,18]],tyre:0,spring:57,power:79,parts:[[2,0,19,0]]};
}
function life(p){
 const {x,y,...d}=structuredClone(p);return {...d,scale:.62,pilot:true};
}
function hasRoof(d){return d.w.some(w=>w[1]<-14)}
function canLaunch(b){
 return !b.done&&!b.walk&&!b.rider&&!b.pilot&&(b.track>=22&&b.track!==27||!!b.d.pod&&[0,1,2,5,6,13,20,21].includes(b.track));
}
function item(kind,v){return {kind,v}}
function loadout(b){
 if(b.walk)return [];
 if(b.rider)return [item('w',[0,15,b.rim])];
 return [...b.d.w.map(v=>item('w',v)),...(b.d.parts||[]).map(v=>item('p',v))];
}
function drop(b,it,x,y,u=0,v=0){
 b.scrap.push({...it,x,y,u,vy:v,a:0,o:u*.022,r:it.kind==='w'?it.v[2]:16,delay:v?.21:0});
}
function spill(b,spare=false){
 b.wreckAt=b.time;b.wreckX=b.x;
 const scatter=(it,x,y,j)=>{
  const [a,c]=offset(b,x,y);
  drop(b,it,b.x+a,b.y+c,clamp(b.u*.7+125+(j%3)*76-b.o*c,-130,570),-175-29*(j%4));
 };
 for(const [j,w] of b.d.w.entries())if(!spare||j<b.d.w.length-1)scatter(item('w',w),w[0],w[1],j);
 for(const [j,p] of (b.d.parts||[]).entries())scatter(item('p',p),p[1],p[2],j+1);
 for(const {q} of b.nodes||[])if(!q.free){
  for(const w of q.d.w.slice(0,2))drop(b,item('w',[0,20,clamp(w[2],13,34),...w.slice(3)]),q.x+w[0],q.y,165+q.u*.58,-204);
  for(const p of q.d.parts)drop(b,item('p',p),q.x,q.y,185+q.u*.62,-166);
 }
 drop(b,item('h',b.d.i===4?1:b.d.i),b.x,b.y,140+b.u*.49,-104);
 b.scrap=b.scrap.slice(-31);
}
function gather(b){
 const mag=b.g.fit[12]>0&&!b.walk,items=[];
 for(const z of b.scrap){
  if(z.delay>0)z.delay-=dt;
  z.x+=dt*z.u;z.vy+=grav*dt;z.y+=dt*z.vy;z.a+=dt*z.o;
  const floor=ground(b.t,z.x)-z.r;
  if(z.y>=floor&&z.vy>=0){
   z.y=floor;z.vy=z.vy>70?-z.vy*.34:0;z.u*=.956;z.o*=.95;
  }
  const dx=b.x-z.x,dy=b.y-z.y,L=Math.hypot(dx,dy);
  if(z.delay<=0&&L<(mag?96:b.walk?77:72)&&b.bag.length<30){
   b.bag.push(item(z.kind,z.v));b.found=(b.found||0)+1;b.got=b.time;continue;
  }
  if(z.delay<=0&&L<(b.pull?515:mag?285:124)){
   const f=b.pull?102:mag?33:14;z.u+=dt*(dx*f-z.u*4);z.vy+=dt*(dy*f-980-z.vy*4);
  }
  if(z.y<420)items.push(z);
 }
 b.scrap=items;
}
// Replace only the moving body. Keep the world, clock, inventory and scoring state.
function transplant(b,d,x,y,speed,rise,angle){
 const q=bodyState(d,b.track),top=ground(b.t,x)+q.y;
 const keep={time:b.time,t:b.t,tokens:b.tokens,progress:b.progress,hit:b.hit,maxAir:b.maxAir,airtime:b.airtime};
 Object.assign(b,q,keep,{x,y:Math.min(top,y),u:speed,v:rise,a:angle,marker:x,lag:0,walk:false,pilot:true,rider:0,sos:0,hook:null,nodes:null,flightBits:null,heldSkill:false,refitted:b.time});
}
function launchPod(b){
 const p=b.d.pod;
 spill(b);b.rescued=true;b.escaped=!!p;b.latched=true;b.sos=0;
 if(p){
  const [x,y]=offset(b,p.x,p.y);
  transplant(b,life(p),b.x+x,b.y+y,clamp(b.u*.82-b.o*y*.28+85,95,670),clamp(b.v*.22-114,-280,-52),Math.atan2(Math.sin(b.a),Math.cos(b.a))*.19);
  b.rim=Math.max(...p.w.map(w=>w[2]));
 }else{
  b.walk=true;b.y-=19;b.a=b.o=0;b.v=-202;b.u=clamp(b.u,111,318);b.nodes=null;b.done='';b.hook=null;
 }
}
function refit(b,d,bag){
 const kit=loadout(b),fuel=b.fuel;
 const key=it=>it.kind==='w'?'w'+it.v.slice(2).join('.'):'p'+it.v[0];
 const old=kit.map(key);
 for(const it of loadout({d})){
  const j=old.indexOf(key(it));
  if(j>=0)old.splice(j,1);else b.salvaged=true;
 }
 if(d.i!==b.d.i||b.walk||b.rider)b.salvaged=true;
 const wasAir=b.air>.08&&!b.walk;
 transplant(b,structuredClone(d),b.x,wasAir?b.y:Math.min(b.y+20,ground(b.t,b.x)),clamp(b.u,0,wasAir?700:300),wasAir?b.v:-25,wasAir?b.a:0);
 b.fuel=Math.min(b.maxFuel,fuel+(!b.built&&d.parts?.some(q=>q[0]===0||q[0]===1)?.27:0));
 b.lot=false;b.bag=structuredClone(bag);b.built++;b.rim=Math.max(...d.w.map(w=>w[2]));b.repaired=true;
}
function junkFrame(b){
 const q={wreckAt:b.wreckAt,pilot:b.pilot,walk:b.walk,contact:b.contact,u:~~b.u,v:~~b.v,touchdown:b.touchdown,pull:b.pull,found:b.found,built:b.built,got:b.got,hook:b.hook,spinZone:b.spinZone,hot:b.hot,burst:b.burst,turnTime:b.turnTime,wall:b.wall,refitted:b.refitted};
 if(b.pilot)q.swap=b.d;
 if(b.scrap)q.pieces=b.scrap.map(z=>[z.kind,z.v,~~z.x,~~z.y,+z.a.toFixed(1)]);
 return q;
}
function grapple(b,k){
 const X=b.t.stars.find(([x,y])=>x>b.x-37&&x-b.x<385&&y<b.y-44);
 if(!k.fire||!X){b.hook=null;return}
 b.hook=X;const x=X[0]-b.x,y=X[1]-b.y,L=Math.hypot(x,y)||1;
 b.u+=dt*1150*x/L;b.v+=dt*1640*y/L;
}
const routes=[
 [2440,[[-550,0],[325,0],[510,-46],[640,-46],[850,10],[1540,10],[1670,-42],[1770,-42],[1960,25],[2030,25],[2210,-51],[2730,-51]],[],[[480,-93],[1465,-53],[1980,-115]]],
 [2380,[[-600,0],[380,0],[576,21],[740,21],[1240,-35],[1590,-35],[1770,-122],[1820,-122],[2010,0],[2700,0]],[3],[[430,-51],[1010,-251],[1860,-231]]],
 [2420,[[-510,0],[366,0],[530,36],[875,36],[1000,-35],[1140,-35],[1390,49],[1720,49],[1920,-38],[2180,20],[2700,20]],[],[[690,-94],[1420,-150],[1970,-116]]],
 [2670,[[-660,0],[360,0],[530,-58],[618,-58],[962,16],[1120,16],[1310,-89],[1420,-89],[1730,24],[1880,24],[2080,-77],[2280,-77],[2410,21],[2910,21]],[3,7],[[800,-223],[1570,-222],[2220,-145]]],
 [2600,[[-580,0],[500,0],[680,55],[1810,55],[2080,0],[3160,0]],[],[[410,-51],[1160,-269],[2220,-148]]],
 [2350,[[-500,0],[385,0],[595,64],[700,64],[950,-73],[1080,-73],[1310,15],[1570,15],[1710,-55],[1830,-55],[2100,22],[2700,22]],[],[[370,-54],[980,-137],[1810,-182]]]
];
routes.forEach(([finish,points,holes,stars],i)=>{
 const t={finish,points,holes,stars,par:[8,7,8,8,8,9][i],yard:true,wild:true};
 segments(t);tracks[i+22]=t;
});
function freak(i){
 const d=stock([1,3,0,2,1,3][i]);d.w=[[-52,21,25],[52,21,25]];d.power=91;
 d.parts=[[[12,-29,-17,0],[0,-51,-3,0],[2,0,23,0]],[[6,0,0,0],[0,-30,0,0]],[[2,0,22,0],[6,0,0,0]],[[13,8,-22,0],[6,0,0,0]],[[6,0,0,0],[2,0,21,0]],[]][i];
 if(!d.parts.length)delete d.parts;
 if(i===0){
  d.pod=pod();d.pod.parts.push([12,12,-17,0]);d.train=[[7,-142,13,0,8,2,63,4,62,2,0,60,22]];
 }else if(i===1){
  d.pod=pod(1);d.train=[[7,-122,17,0,7,6,58,0,50,2,0,70,24]];
 }else if(i===2){
  d.train=[[7,-132,8,0,1,7,61,0,50,2,0,54,25],[7,132,8,0,1,7,61,0,50,2,0,54,25]];
  d.lines=[[2,0,1,-49,0,20,0],[2,0,2,49,0,-20,0]];d.solid=true;
 }else if(i===3){d.pod=pod(2);d.pod.parts=[[13,0,-13,0]]}
 else if(i===4)d.w.push([-51,-33,25],[51,-33,25]);

 return d;
}
function lot(b){
 // A repeatable auction for this challenge, reroll by changing the little donor car.
 let z=b.d.power*47+b.d.spring+43*b.d.i+17*b.d.w[0][2];
 function rand(n){z=(z*16807)%2147483647;return z%n}
 b.bag=[item('h',rand(4)),item('h',rand(4)),item('w',[0,16,17+rand(10)]),item('w',[0,17,21+rand(13)]),item('w',[0,15,13+rand(21)]),item('p',[2,0,18,0]),item('p',[[0,1,3,6,10,12,13][rand(7)],0,0,0]),item('p',[[4,5,8,9,11][rand(5)],0,0,0])];
 b.walk=true;b.lot=true;
}
function prepareJunk(b){
 if(b.track===27)lot(b);
 if(b.track===25)b.wall=-510;
 if(b.track===22)for(const [x,p] of [[1190,2],[1390,1],[1810,0]]){
  drop(b,item('p',[p,0,0,0]),x,ground(b.t,x)-24);
 }
}
function adventure(b,k){
 if(b.walk){
  if(b.lot)return;
  if(b.track===22&&!b.safety&&b.x>1180){
   b.safety=true;
   if(!b.bag.some(z=>z.kind==='h'))drop(b,item('h',1),1330,-43);
   if(!b.bag.some(z=>z.kind==='w'))drop(b,item('w',[0,19,26]),1380,-43);
  }
  b.time+=dt;b.u+=dt*((k.gas?261:k.brake?-168:0)-b.u)*6.2;
  if(k.skill&&!b.heldSkill&&b.contact)b.v=-338;
  b.heldSkill=k.skill;b.x+=b.u*dt;b.y+=b.v*dt;b.v+=dt*grav;
  const h=ground(b.t,b.x)-22;
  if(!b.contact&&b.y>=h)b.touchdown=b.time;
  b.contact=b.y>=h;
  if(b.contact){b.y=h;b.v=0}
  if(b.y>255)b.done='fall';
  if(b.x>=b.t.finish-40)b.x=b.t.finish-40;
  b.a=0;b.sos=0;
  if(b.time>40)b.done="late";
  if(b.track===25)lava(b);
  return;
 }
 if(b.track===24){
  if(k.skill&&!b.heldSkill&&b.contact&&!b.special){for(const q of full(b))if(!q.free)q.v=-362;b.special=.69}
  for(const [x,sgn] of [[680,1],[1440,-1]]){
   if(Math.abs(b.x-x)>155)continue;
   const t=b.time*4*sgn;
   b.o+=dt*(Math.cos(t)*12+sgn*4);
   b.v-=dt*(420+355*Math.cos(t));
   b.u+=dt*(180*Math.sin(t)-80);
  }
 }
 if(b.track===26&&b.x>620&&b.x<1770){
  // Running on the ceiling uses the actual hubs on the upper side.
  for(const u of full(b)){
   u.v-=grav*dt*2.2;
   let high=-Infinity,grip=false;
   for(const [x,y,r] of u.d.w){
    const [X,Y]=offset(u,x,y+6);
    high=Math.max(high,-Y+r);
   }
   const floor=Math.max(...u.g.p.map(([x,y])=>-offset(u,x,y)[1]));
   const limit=-318+Math.max(floor,high);
   if(u.y<limit){
    u.y=limit;u.v=Math.max(0,-u.v*.14);grip=high>floor;
    if(grip){
     u.u+=dt*((k.gas?470:k.brake?-61:0)-u.u)*4;
     u.o-=dt*(Math.sin(2*u.a)*16+u.o*6);
    }else u.u*=1-3*dt;
   }
   if(u===b&&grip)b.turnTime=(b.turnTime||0)+dt;
  }
 }
}
function lava(b){
 b.wall=-510+b.time*319;
 if(b.x<b.wall+33)b.done='fried';
}
function afterAdventure(b,k){
 const n=b.track,x=b.x;
 if(n===22&&!b.escaped&&!b.walk&&!b.built&&x>=948){launchPod(b);return}
 if(n===23&&!b.burst&&x>=624&&x<745&&b.y>-100){
  b.burst=b.time;
  const mass=full(b).filter(q=>!q.free).reduce((s,q)=>s+q.g.m,0);
  for(const q of full(b))if(!q.free){q.v=-clamp(772/Math.sqrt(mass),390,810);q.u=clamp(q.u+98,250,725);q.o+=.42}
 }
 if(n===24&&Math.abs(b.o)>2.1)b.turnTime=(b.turnTime||0)+dt;
 if(n===25)lava(b);
 if(b.done)return;
 if(b.y>230||x< -310)b.done=n===25?'fried':'fall';
 else if(b.upright>.39)b.done='tumble';
 else if(x>=b.t.finish&&b.contact)b.done='win';
 else if(b.lag>1.9||b.idle>6||b.time>35)b.done='stuck';
}
function freakScore(b){
 const n=b.track,c=count(b.tokens);
 if(n===22)return 1+Number(!!b.salvaged)+Number(!!b.salvaged&&c===3&&b.escaped);
 if(n===23)return 1+Number(c>=2)+Number(c===3&&b.time<7);
 if(n===24)return 1+Number(c>=2)+Number(c===3&&b.turnTime>.15);
 if(n===25)return 1+Number(c>=2)+Number(c===3&&b.time<8);
 if(n===26)return 1+Number(b.turnTime>.25)+Number(b.turnTime>.25&&c===3);
 return 1+Number(c>=2)+Number(c===3&&b.time<9);
}

globalThis.Motor={pod,life,canLaunch,refit,loadout,spill,practice,tow,offset,trailers,trailer,trainOk,machine,wreck,masses,build,runway,profile,profileOk,extent,plain,N,mount,launch,setRoad,validRoad,defaultRoad,clamp,dt,objects,stock,bounds,geometry,tracks,ground,spawn,step,score,count,valid,frame,pose,code,parse};
})();
