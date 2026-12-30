(()=>{
'use strict';
const M=Motor,A=Studio,{line,oval,shadow,images}=A;
const cut=[[12,46,368,267],[424,11,304,305],[785,4,349,327],[1174,46,345,258],
[10,377,369,240],[425,360,300,271],[768,358,349,282],[1158,343,360,291],
[29,685,321,338],[407,639,318,337],[784,699,343,322],[1193,636,269,388]];
function prop(c,id,x,y,w,a=0){
 const r=cut[id],h=w*r[3]/r[2];
 c.save();c.translate(x,y);c.rotate(a);c.drawImage(images.yard,...r,-w/2,-h/2,w,h);c.restore();
}
function restore(b){
 if(!b.swap)return b;
 return {...b,d:b.swap,g:M.geometry(b.swap)};
}
function driver(c,d,b){
 const top=M.geometry(d).deck;
 prop(c,b.refitted!=null&&b.time-b.refitted<.19?9:8,0,top-13,39);
}
function dock(c,d){
 const p=d.pod,q=M.life(p),g=M.geometry(q);
 const u=M.clamp(p.x,-42,42);
 for(const w of [-19,19]){
  line(c,u+w,-6,p.x+w,p.y,'#482520',9);
  line(c,u+w,-6,p.x+w,p.y,'#db7938',5);
  oval(c,p.x+w,p.y+12,7,6,'#ebc770');
 }
 A.car(c,q,g,{x:p.x+g.cx,y:p.y+g.cy,a:0,s:[],spin:[]});
}
function piston(c,x,y,style){
 const a=Math.atan2(y[1]-x[1],y[0]-x[0]),s=style===7;
 line(c,...x,...y,'#3f271f',16);line(c,...x,...y,s?'#c0cfc6':'#c03220',11);
 line(c,x[0],x[1]-3,y[0],y[1]-3,s?'#fff7e0':'#ffb444',3);
 const u=x[0]*.62+y[0]*.38,v=x[1]*.62+y[1]*.38;
 if(s)prop(c,4,u,v,72,a);else{
  c.save();c.translate(u,v);c.rotate(a);
  for(const i of [-12,0,12])line(c,i-3,5,i+2,-7,'#fff2c2',5);
  c.restore();
 }
}
function braces(c,b,list){
 const all=[b,...list];
 const pt=(p,x,y)=>{const [a,h]=M.offset(p,x,y);return [p.x+a,p.y+h]};
 for(const [kind,i,j,a,h,u,v] of b.d.lines||[]){
  const p=all[i],q=all[j];if(!p||!q||p.open||q.open)continue;
  const X=pt(p,a,h),Y=pt(q,u,v);
  if(kind===3)piston(c,X,Y,7);
  else{
   const col=['#ffb54f','#ca5146','#203f40'][kind];
   c.save();c.translate(...X);c.rotate(Math.atan2(Y[1]-X[1],Y[0]-X[0]));
   const L=Math.hypot(Y[0]-X[0],Y[1]-X[1]);
   if(kind===2)for(const v of [-10,10]){
    line(c,0,v,L,v,col,7);c.setLineDash([4,5]);c.lineDashOffset=(b.x||0)*.3;line(c,0,v,L,v,'#dfa65d',3);c.setLineDash([]);
   }else{
    line(c,0,0,L,0,'#552b19',11);line(c,0,0,L,0,col,7);
    if(kind===1){c.setLineDash([3,5]);line(c,0,0,L,0,'#fff7c2',7)}
   }
   c.restore();
  }
  for(const P of [X,Y]){oval(c,...P,10,10,'#663820');oval(c,...P,7,7,'#ffcc71');oval(c,...P,3,3,'#391f16')}
 }
}
function scrap(c,it,x,y,r=0,width=49){
 const {kind,v}=it;c.save();c.translate(x,y);c.rotate(r);
 if(kind==='h'){
  const d=M.stock(v),g=M.geometry(d);c.scale(width/g.w,width/g.w);A.body(c,d,g);
 }else if(kind==='w'){const k=width/(2*M.extent(v)+3);c.scale(k,k);A.tyre(c,v,0)}
 else Rig.part(c,v[0],0,0,width*.92,width*.75);
 c.restore();
}
function drops(c,b){
 for(const z of b.pieces||b.scrap.map(q=>[q.kind,q.v,q.x,q.y,q.a])){
  const [kind,v,x,y,a]=z;if(Math.abs(b.x-x)>850)continue;
  const w=kind==='w'?2*v[2]:kind==='p'?43:81;
  if(b.t)shadow(c,x,M.ground(b.t,x),w*.65,4);
  c.save();c.strokeStyle='#ffe097';c.lineWidth=2.4;c.setLineDash([5,4]);c.beginPath();c.arc(x,y,w*.6,0,7);c.stroke();c.restore();
  scrap(c,{kind,v},x,y,a,w);
 }
}
const runPoses=[[11,58,371,363],[412,49,298,394],[756,54,385,374],[1165,68,370,380],[13,593,364,368],[415,560,289,404],[754,613,352,349],[1174,549,353,364]];
function scurry(c,id,x,y,height){
 const r=runPoses[id],w=height*r[2]/r[3];
 c.drawImage(images.scurry,...r,x-w/2,y-height,w,height);
}
function walk(c,b){
 const m=b.time-(b.got??-1),T=Math.floor(b.time*12);
 const running=Math.abs(b.u)>18,base=b.y+22;
 c.save();c.translate(b.x,base);c.scale(b.u<0?-1:1,1);
 if(!b.contact)prop(c,9,0,-35,73);
 else if(b.touchdown&&b.time-b.touchdown<.13)scurry(c,4,0,0,59);
 else if(m<.12)scurry(c,6,0,0,58);
 else if(m<.38)scurry(c,5,0,0,75);
 else if(running)scurry(c,T%4,0,T%2?0:-5,T%2?76:73);
 else scurry(c,b.found?5:1,0,0,76);
 c.restore();
}
const row=[2,0,1,3,1,2],propID=[3,0,2,6,1,7];
function thumb(c,n){
 const i=n-22;c.drawImage(images.sideshow,27+170*i,row[i]*256+4,403,247,0,0,240,152);
 shadow(c,116,132,72,9);prop(c,propID[i],119,79,113);
}
function stage(c,b,reduced){
 const {track:n,t,x}=b,T=reduced?0:Math.floor(b.time*12)/12;
 if(n===25){
  for(let j=0;j<18;j++){
   const a=Math.floor(x/104)*104-520+j*104;
   oval(c,a,177+Math.sin(T*4+j)*12,95,71,'#fb8717');oval(c,a,221+Math.sin(T*4+j)*15,95,96,'#c73a0f');
  }
  const u=b.wall;
  c.fillStyle='#8f230f';c.fillRect(u-800,-720,799,1200);
  for(let j=-28;j<10;j++){oval(c,u-27+Math.sin(j+T*5)*7,j*26,45,42,'#f65c0a');oval(c,u-20,j*26,23,20,'#ffcb32')}
 }
 if(n===24)for(const X of [680,1440]){
  c.save();c.translate(X,-66);c.rotate(T*(X===680?4:-4));
  for(const [r,col] of [[185,'#133448'],[179,'#a69e8e'],[171,'#5f716d'],[167,'#18333c'],[155,'#115675']])oval(c,0,0,r,r,col);
  for(let i=0;i<20;i++){
   c.rotate(Math.PI/10);oval(c,0,-163,3,5,'#dfd2a3');
   if(i%4===0)prop(c,2,0,-125,48);
   oval(c,Math.sin(i)*17,-98+17*Math.cos(i),9,8,'#97e5f787');
  }c.restore();
 }
 if(n===26){
  c.save();c.translate(600,-318);c.scale(1,-1);
  c.drawImage(images.wood,0,0,1230,175);
  for(let j=0;j<9;j++){const X=50+j*138;prop(c,6,X,-4,50,Math.PI/2);Rig.sign(c,X,-31,'↓')}
  c.restore();
 }
 for(const e of t.segs)if(e.X>x-739&&e.x<x+988)Rig.deck(c,e);
 if(n===22){
  const u=962;
  const kick=b.wreckAt!=null?M.clamp((b.time-b.wreckAt)*2.75,0,1):0;
  c.save();c.translate(u-19,-103);c.rotate(-kick*1.38);c.translate(19-u,103);
  for(let j=0;j<4;j++)prop(c,3,u+j*61,-129-35*(j%2),77);
  line(c,u-19,-405,u-19,-111,'#442214',14);
  line(c,u-19,-103,u+268,-103,'#3a211a',24);
  line(c,u-19,-103,u+268,-103,'#cc4a20',19);
  for(let j=0;j<12;j++)line(c,u-18+j*24,-97,u-7+j*24,-110,'#fff3bf',8);
  c.restore();
  if(!b.wreckAt)Rig.sign(c,u-65,-157,'V ↓',true);
  prop(c,7,1510,-25,82);Rig.sign(c,1510,-65,'B');
 }
 if(n===23){
  const a=b.burst?Math.max(0,1-(b.time-b.burst)*2.8):0;
  prop(c,0,645,95,266);
  prop(c,1,659,-2-a*114,101,a*.8);
  for(let j=0;j<7;j++)prop(c,1,1242+j*41,-20,46,.12);
 }
 if(x<412)A.doll(c,0,-292,0,127);
 const X=t.finish,Y=M.ground(t,X);
 line(c,X,Y,X,Y-158,'#542109',9);line(c,X,Y,X,Y-158,'#ffca75',5);
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){c.fillStyle=(i+j)%2?'#fffaee':'#402720';c.fillRect(X+13*i,Y-158+12*j,13,12)}
 A.doll(c,b.done==='win'?5:3,X+145,Y,139);
 for(const [i,[u,v]] of t.stars.entries())if(!(b.tokens&(1<<i))){
  c.save();c.shadowColor='#402111';c.shadowBlur=12;
  oval(c,u,v,29,29,'#42211ddf');oval(c,u,v,26,26,'#ffdb6f');oval(c,u,v,23,23,'#613923');
  if(n===24)prop(c,2,u,v,36);else if(n===23)prop(c,1,u,v,34);else if(n===22)prop(c,3,u,v,38);else A.medal(c,u,v,18);
  c.restore();
 }
}
function ride(c,b,img,ghost,motion,reduce){
 const {x,y,d,g,track:n}=b;
 const z=(n===26||n===23||n===25?1.01:1.23),sy=M.clamp(323-y*.65*z,176,850);
 c.drawImage(images.sideshow,1,256*row[n-22]+3,1534,249,-M.clamp(x*.68,0,1920),0,3140,510);
 c.fillStyle='#2f16112c';c.fillRect(0,0,1200,510);
 c.save();c.translate(420-x*z,sy);c.scale(z,z);
 stage(c,b,reduce);
 if(ghost){c.save();c.globalAlpha=.22;A.car(c,ghost.d,ghost.g,ghost);c.restore()}
 if(b.hook){line(c,x,y,...b.hook,'#3a241c',7);line(c,x,y,...b.hook,'#ffd574',3);prop(c,6,...b.hook,33,-.9)}
 const ground=M.ground(b.t,x);if(ground<500)shadow(c,x,ground,b.walk?32:b.pilot?59:92,7);
 A.car(c,d,g,b,img);
 if(b.got&&b.time-b.got<.49&&!reduce&&!b.walk){
  const th=M.ground(b.t,x-122);
  if(th<280)scurry(c,7,x-122,th-48*Math.sin(Math.PI*(b.time-b.got)/.49),80);
 }
 if(b.pull>0&&!reduce){
  c.save();c.strokeStyle='#ffdea6';c.lineWidth=4;
  c.setLineDash([9,7]);c.beginPath();c.arc(x,y,26+b.pull*260,0,7);c.stroke();c.restore();
 }
 if(b.done==='win'&&motion)for(let j=0;j<10;j++)A.medal(c,x+Math.sin(j*13)*motion*243,y-motion*(j*17+124)+264*motion**2,8);
 c.restore();
}
window.Junk={scurry,restore,prop,ride,driver,walk,dock,braces,piston,thumb,drops,scrap};
})();
