(()=>{
'use strict';
const A=Studio,M=Motor,{line,shadow,images,oval}=A;
// Atlas coordinates for the replacement miniatures.
const cuts=[[33,3,321,322],[396,4,366,317],[798,5,323,321],[1183,2,331,301],
 [25,326,340,327],[399,351,365,280],[810,325,310,337],[1226,329,238,325],
 [51,690,278,315],[406,689,315,316],[793,676,313,338],[1205,662,269,344]];
function piece(c,id,x,y,w,a=0){
 const r=cuts[id],h=w*r[3]/r[2];
 c.save();c.translate(x,y);c.rotate(a);c.drawImage(images.magicpart,...r,-w/2,-h/2,w,h);c.restore();
}
function fitting(c,d,b){
 if(!d.tool)return;
 if(d.tool===6)piece(c,2,0,2,58);
 if(d.tool===7){piece(c,1,-29,1,41);piece(c,3,-52,-2,41,b.spin[0]||b.time*6||0)}
 if(d.tool===9)piece(c,1,0,-18,45);
 if(d.tool===5){line(c,0,0,0,-43,'#623817',2);piece(c,6,0,-59,52)}
 if(d.tool===2&&d.drive===0)piece(c,7,0,-12,26);
}
function motor(c,x,y,k,q,force){
 if(k===6){
  piece(c,1,x,y,39);piece(c,0,x+11,y,24,q.a*2);
 }else{
  piece(c,0,x,y,35,q.a);
  piece(c,0,x+24,y-3,19,-q.a*1.76);
 }
 if(force>11)oval(c,x,y,5,5,force>36?'#ff471e':'#ffe568');
}
const rows=[0,1,2,2,3,3],icons=[7,9,4,0,10,1],bands=[3,260,512,771];
function sky(c,n,x=0){
 const u=rows[n-16];
 c.drawImage(images.magicset,1,bands[u],1534,242,-M.clamp(x*.63,0,1770),0,2970,510);
}
function thumb(c,n){
 const y=bands[rows[n-16]];
 c.drawImage(images.magicset,0,y,385,240,0,0,240,152);
 shadow(c,125,132,91,12);piece(c,icons[n-16],115,78,n===16?91:124);
}
function rider(c,b,img){
 const debris=b.shards||b.flightBits?.[Math.floor((b.time-b.launchTime)*20)];
 if(debris)Mischief.chaos(c,{...b,bits:debris},img);
 const r=b.rim||23;
 piece(c,11,b.x-6,b.y-r*.77,r*2.88,M.clamp((b.v||0)*.00052,-.44,.38));
 c.save();c.translate(b.x,b.y);c.rotate(b.a);A.tyre(c,[0,0,r],b.d.tyre);c.restore();
}
function duckPond(c,b,near){
 const t=Math.floor(b.time*12)/12;
 c.beginPath();c.moveTo(408,290);
 for(let x=408;x<1825;x+=12)c.lineTo(x,(near?29:13)+7*Math.sin(t*4+x*.012));
 c.lineTo(1822,290);c.closePath();
 const g=c.createLinearGradient(0,10,0,132);
 g.addColorStop(0,near?'#41e9ff92':'#35cece');g.addColorStop(1,near?'#003769b9':'#155082');c.fillStyle=g;c.fill();c.lineWidth=3;c.strokeStyle='#aff3ef';c.stroke();
 if(!near)return;
 for(let j=0;j<15;j++){
  const x=464+89*j+13*Math.cos(t+j),y=62+Math.sin(t+j*2)*23;
  line(c,x,y,x+41,y,'#dffbf9ad',3);
 }
 for(const [i,x] of [676,1094,1570].entries()){
  const y=(i===1?-89:-5)+Math.cos(3*t+i)*4;
  if(!(b.tokens&(1<<i))){shadow(c,x,23,24,5);piece(c,9,x,y,49,Math.sin(t*2)*.14)}
 }
 if(b.x>442&&b.x<1780&&b.y> -21)for(let j=0;j<12;j++){
  const a=(j/12+t*2)%1;oval(c,b.x-60-a*81,23-104*a*(1-a),6*(1-a),3,'#beffff');
 }
}
function elephant(c,b){
 const [x,y]=M.offset(b,0,b.g.deck-2),a=b.loadA||0;
 c.save();c.translate(b.x+x,b.y+y);c.rotate(b.a);
 line(c,-61,1,60,1,'#713813',9);line(c,-61,-2,60,-2,'#ffbd55',5);c.rotate(a*.81);
 const startled=Math.abs(a)>.42||b.air>.27;
 shadow(c,0,-4,54,9);
 piece(c,startled?5:4,0,startled?-63:-51,117);
 if(b.protect>0){
  for(const dir of [-1,1]){
   line(c,dir*55,1,dir*32,-81,'#663115',8);line(c,dir*55,1,dir*32,-81,'#e76233',4);
   piece(c,0,dir*51,-13,17);
  }
 }
 c.restore();
}
function crusher(c,b){
 const x=b.wall??-375;
 const v=M.ground(b.t,x);const y=v>400?20:v;
 for(const j of [-2,-1,0]){
  const bolt=x+j*82;
  line(c,bolt,y-420,bolt,y+230,'#472418',96);
  line(c,bolt,y-420,bolt,y+230,'#b53213',80);
  for(let i=0;i<6;i++)line(c,bolt-35,y-420+i*94,bolt+35,y-370+i*94,'#f6b327',35);
 }
 for(let i=0;i<7;i++)piece(c,0,x+26,y-286+i*69,80,b.time*4*(i%2?1:-1));
 for(const [i,u] of [434,1333,1690].entries()){
  if(b.tokens&(1<<i))continue;
  const h=M.ground(b.t,u)-(i===1?132:67);
  oval(c,u,h,29,29,'#fff1afaf');piece(c,7,u,h+Math.sin(b.time*4)*4,32,.64);
 }
}
function road(c,b){
 const {x,y,t,track:n}=b,moon=n===16;
 if(!moon){
  for(const e of t.segs){
   if(e.X<x-975||e.x>x+1230)continue;
   if(n===17&&e.x>=442&&e.x<1790)continue;
   Rig.deck(c,e);
  }
  if(n===17)duckPond(c,b,false);
  if(x<470){A.doll(c,0,-253,0,124);A.doll(c,4,230,0,89)}
  const u=t.finish,v=M.ground(t,u);
  line(c,u,v,u,v-114,'#ffdd90',6);
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){c.fillStyle=(i+j)%2?'#ffefd4':'#532510';c.fillRect(u+i*14,v-118+j*8,14,8)}
  A.doll(c,b.done==='win'?5:3,u+147,v,117);
 }else{
  c.drawImage(images.wood,-1600,0,3500,220);
  A.doll(c,4,205,0,116);
  for(let j=0;j<=28;j++){
   const Y=-j*100;
   if(Math.abs(Y-y)>390)continue;
   const gold=[10,14.5,22].includes(j);
   line(c,x+228,Y,x+251,Y,gold?'#ffcb35':'#f1c797',4);
   if(j%2===0){c.font='bold 21px system-ui';c.fillStyle='#fff3bc';c.fillText(j*10+' m',x+272,Y+7)}
  }
  for(const j of [10,14.5,22]){const Y=-j*100;c.setLineDash([7,9]);line(c,x-365,Y,x+220,Y,'#ffe399',3);c.setLineDash([]);A.medal(c,x-143,Y,20)}
 }
 if(n===20){
  if(!b.tokens)A.medal(c,1560,-91,19);
  if(b.hanging??!b.activeStacks.has(1550)){A.line(c,1481,-23,1620,-23,'#57381e',7);A.line(c,1481,-25,1620,-25,'#ffcf72',3);for(const u of [1484,1616])line(c,u,-25,u,-400,'#804525',2)}
  if(!b.rider&&!b.pilot){piece(c,8,920,19,51);Rig.sign(c,916,-59,'!',true)}
  for(const v of b.pile||b.tins.map(q=>[q.x,q.y,q.a*10])){
   const [X,Y,rot]=v;if(Y>250||Math.abs(X-x)>890)continue;
   c.save();c.translate(X,Y);c.rotate(rot*.1);
   c.drawImage(images.magicpart,908,687,97,101,-17,-17,34,34);c.restore();
  }
 }
 if(n===21)crusher(c,b);
}
function ride(c,b,img,ghost,motion){
 const {x,y,t,d,g,track:n}=b,moon=n===16;
 const z=moon?1.04:b.rider?1.5:d.train?.length>3?.88:1.21;
 const focus=moon?588:n===19?610:447;
 const sy=moon?M.clamp(303-y*z,324,4000):M.clamp(310-y*.54*z,198,713);
 sky(c,n,moon?Math.max(0,900+y*.32):x);
 c.save();c.translate(focus-x*z,sy);c.scale(z,z);
 road(c,b);
 if(ghost){c.save();c.globalAlpha=.23;A.car(c,ghost.d,ghost.g,ghost);c.restore()}
 const h=M.ground(t,x);if(h<450)shadow(c,x,h,90,8);
 if(b.boost)for(let j=1;j<=8;j++)oval(c,x-68-14*j,y+Math.sin(j*4+b.time*25)*7,22-j*2,11-j,'#ffbb2cbb');
 A.car(c,d,g,b,img);
 if(!b.bits&&n===18)elephant(c,b);
 if(n===17)duckPond(c,b,true);
 if(n===16&&!b.bits&&b.stage&&!b.stage.fuel){
  const u=b.stage;line(c,u.x-52,u.y+27,u.x+49,u.y+27,'#f35a2a',4);
 }
 if(b.done==='win'&&motion>0&&!b.bits){
  for(let i=0;i<14;i++)A.medal(c,x+Math.sin(i*13)*motion*270,y-motion*(i*20+130)+280*motion**2,8);
 }
 c.restore();
}
window.Circus={ride,thumb,piece,motor,fitting,rider};
})();
