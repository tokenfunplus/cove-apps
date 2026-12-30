(()=>{
'use strict';
const {clamp,geometry,tracks}=Motor;
const images={},names='scurry yard sideshow magicset magicpart town cabinet kit air parts sets fair crew bracer winder birds wall2 wood patch'.split(' ');
const ready=Promise.all(names.map(n=>{
 const image=images[n]=new Image();image.src='art/'+n+(['sideshow','air','town'].includes(n)?'.jpg':['scurry','yard','magicset','magicpart','parts','sets','fair','kit','air','town','cabinet'].includes(n)?'.png':'.webp');return image.decode();
}));
const cuts=[[3,3,762,305],[771,75,761,173],[29,311,726,308],[790,313,711,306],[186,622,397,400],[954,622,396,400]];
function prop(c,i,x,y,w,h){c.drawImage(images.parts,...cuts[i],x,y,w,h)}
function setup(canvas,w,h){
 const scale=Math.max(.65,Math.min(2.2,canvas.clientWidth*devicePixelRatio/w));
 if(canvas.width!==Math.round(w*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)}
 const c=canvas.getContext('2d');c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h);return c;
}
function oval(c,x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=col;c.fill()}
function shadow(c,x,y,w,h){
 const p=c.createRadialGradient(0,0,0,0,0,1);p.addColorStop(0,'#1e0c06db');p.addColorStop(1,'#1e090100');
 c.save();c.translate(x,y);c.scale(w,h);oval(c,0,0,1,1,p);c.restore();
}
function line(c,x,y,u,v,color,width){
 c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function custom(c,g,img){
 c.beginPath();for(const q of g.p)c.lineTo(...q);c.closePath();
 c.save();c.clip();
 c.drawImage(img||images.patch,-g.w/2,-g.h/2,g.w,g.h);c.restore();
 c.strokeStyle=img?'#fff0c1':'#da9144';c.lineWidth=2;c.stroke();c.setLineDash([2,3]);c.strokeStyle='#fff2cd';c.lineWidth=1;c.stroke();c.setLineDash([]);
}
function body(c,d,g,img){
 c.save();c.shadowColor='#31190db0';c.shadowOffsetY=5;c.shadowBlur=5;
 if(d.i===4)custom(c,g,img);else if(d.i>=5)Mischief.prop(c,d.i,0,0,g.w,g.h);else prop(c,d.i,-g.w*.5,-g.h*.5,g.w,g.h);c.restore();
}
function tyre(c,w,kind,selected=false){
 const r=w[2],p=Motor.profile(w);
 c.save();c.shadowColor='#1b0a04ae';c.shadowOffsetY=4;c.shadowBlur=4;
 const path=mul=>{
  c.beginPath();
  if(p)for(const [x,y] of p.points)c.lineTo(x*mul,y*mul);else c.arc(0,0,r*mul,0,7);
  c.closePath();
 };
 if(!p)prop(c,4+kind,-r,-r,r*2,r*2);
 else{
  c.lineJoin='round';
  path(1);c.strokeStyle='#201612';c.lineWidth=r*.10;c.stroke();c.fillStyle='#412e25';c.fill();c.shadowColor='transparent';
  const rubber=c.createLinearGradient(-r,-r,r,r);
  for(const [k,col] of [[0,'#a38864'],[.43,'#3a3736'],[.66,'#222128'],[1,'#6b5741']])rubber.addColorStop(k,col);
  path(.94);c.fillStyle=rubber;c.fill();
  c.strokeStyle='#181217';c.lineWidth=r*.13;c.setLineDash([r*.18,r*.08]);c.stroke();
  c.strokeStyle='#d6b68c66';c.lineWidth=r*.047;c.stroke();c.setLineDash([]);
  path(.72);c.fillStyle=kind?'#185e60':'#963528';c.fill();c.strokeStyle='#21130c';c.lineWidth=.07*r;c.stroke();
  c.save();c.clip();c.globalAlpha=.28;c.globalCompositeOperation='soft-light';c.drawImage(images.wood,-2*r,-2*r,r*4,r*4);c.restore();
  path(.62);c.strokeStyle=kind?'#8ad1be':'#ff9b56';c.lineWidth=.043*r;c.stroke();
  for(let i=0;i<16;i+=2){
   const [x,y]=p.points[i];
   line(c,0,0,x*.52,y*.52,'#361812ae',r*.091);
   oval(c,x*.48,y*.48,r*.051,r*.051,'#ffc770');
  }
  for(const [v,col] of [[.32,'#301c13'],[.27,'#d89236'],[.19,'#ffe198'],[.12,'#754421']])oval(c,0,0,r*v,r*v,col);
 }
 if(selected){
  c.shadowColor='#482401';c.shadowBlur=2;c.lineWidth=r*.063;c.setLineDash([r*.18,r*.1]);c.strokeStyle='#ffde73';
  path(1.12);c.stroke();
 }
 c.restore();
}
function wheel(c,d,i,s=0,spin=0,selected){
 const [x,y,r]=d.w[i],yy=y+6-s,tx=x+(i===0?7:-7),ty=Math.min(-3,y-14);
 c.save();line(c,tx,ty,x,yy,'#492919',7);line(c,tx,ty,x,yy,'#d79240',4);
 for(let n=1;n<7;n++){
  const u=tx+(x-tx)*n/8,v=ty+(yy-ty)*n/8;
  line(c,u-3,v-1,u+3,v+1,'#643618',2.3);line(c,u-3,v-1,u+3,v+1,'#ffdf81',1.1);
 }
 oval(c,tx,ty,4.3,4.3,'#552a12');oval(c,tx,ty,3.6,3.6,'#d79a45');oval(c,tx-.6,ty-.6,1.8,1.8,'#704017');
 c.translate(x,yy);c.rotate(spin);
 tyre(c,d.w[i],d.tyre,selected);
 c.restore();
}
function car(c,d,g,b,img,select=-1){
 if(b.pieces||b.scrap)Junk.drops(c,b);
 if(b.walk)return Junk.walk(c,b);
 if(b.rider)return Circus.rider(c,b,img);
 if(b.bits)return Mischief.chaos(c,b,img);
 if(d.train?.length)Mischief.convoy(c,{...b,g,d});
 c.save();c.translate(b.x,b.y);c.rotate(b.a);c.translate(-g.cx,-g.cy);
 if(d.pod)Junk.dock(c,d);
 body(c,d,g,img);
 if(d.parts?.length)Rig.paint(c,d,b);
 d.w.forEach((_,i)=>wheel(c,d,i,b.s[i],b.spin[i],i===select));
 if(b.pilot||d.pilot)Junk.driver(c,d,b);
 if(d.tool)Circus.fitting(c,d,b);
 if(d.drive===3)Mischief.belt(c,d,b);
 if(select!==-1){
  c.translate(g.cx,g.cy);oval(c,0,0,4.4,4.4,'#3c210f');oval(c,0,0,3.5,3.5,'#ffeea8');
  line(c,-6,0,6,0,'#7e301b',1.1);line(c,0,-6,0,6,'#7e301b',1.1);
 }
 c.restore();
}
const poses=[
 ['crew',96,16,324,488],['crew',567,60,357,444],['crew',1043,60,458,445],
 ['bracer',498,14,432,478],['bracer',978,26,530,466],['bracer',1046,517,447,474],
 ['birds',535,84,406,438],['birds',1086,44,404,477],['winder',1079,512,377,493],
 ['birds',104,640,270,331],['birds',534,574,399,380],['birds',1040,592,478,344]
];
function doll(c,id,x,y,h){
 const [name,u,v,w,H]=poses[id],W=h*w/H;
 shadow(c,x,y,W*.68,12);
 c.drawImage(images[name],u,v,w,H,x-W/2,y-h,W,h);
}
function layout(d){
 const g=geometry(d),bottom=Math.max(g.h/2,...d.w.map((q,i)=>q[1]+6+(g.wheels[i]?Math.max(...g.wheels[i].points.map(pt=>pt[1])):q[2])));
 const high=Math.max(g.h*.5,...(d.parts||[]).map(p=>-p[2]+32));
 const scale=Math.min(373/(high+bottom),3.42,510/g.w,276/(g.h+12),366/(bottom+g.h*.5),320/Math.max(...d.w.map(q=>Math.abs(q[0])+Motor.extent(q)))),y=409-scale*bottom;
 if(d.train?.length||d.pod){
  const {l,r,t,b}=Mischief.bounds(d);const k=Math.min(scale,671/(r-l),328/(Math.max(b,bottom)-t));
  return {g,scale:k,x:600-(l+r)*k/2,y:407-k*Math.max(bottom,b-8)};
 }
 return {g,scale,x:600,y};
}
function garage(canvas,d,i,img,action,fixed){
 const c=setup(canvas,1200,480),{x,y,scale}=fixed||layout(d),g=geometry(d);
 c.drawImage(images.wall2,0,-24,1200,600);
 const glow=c.createRadialGradient(575,237,45,575,237,385);
 glow.addColorStop(0,'#ffdc8c70');glow.addColorStop(1,'#df793000');c.fillStyle=glow;c.fillRect(0,0,1200,480);
 c.drawImage(images.wood,0,342,1200,206);
 line(c,0,346,1200,346,'#ebb879',4);line(c,0,438,1200,438,'#35160c',7);
 for(let k=0;k<60;k++)line(c,k*20+8,455,k*20+8,k%5?464:478,'#ffdaa391',k%5?2:3);
 if(action===1){
  const [u,v]=d.w[0],end=x+u*scale,depth=y+(v+6)*scale;
  line(c,261,235,end,depth,'#3b2015',10);line(c,261,235,end,depth,'#d9a353',6);
  c.setLineDash([2,8]);line(c,261,235,end,depth,'#68371c',4);c.setLineDash([]);
 }
 doll(c,action===2?6:action===1?1:8,200,396,action===2?239:280);
 doll(c,action===2?7:action===1?4:5,action===1?x+g.w*scale/2+144:993,392,action===1?267:249);
 shadow(c,600,410,g.w*scale*.67,27);
 for(const [u,v,r] of d.w)shadow(c,x+u*scale,y+(v+r+6)*scale,r*scale*1.3,14);
 c.save();c.translate(x,y);c.scale(scale,scale);
 car(c,d,g,{x:g.cx,y:g.cy,a:0,s:[0,0],spin:[0,0]},img,i);
 c.restore();
}
function thumb(canvas,d,img){
 const c=setup(canvas,185,84),g=geometry(d),s=Math.min(164/g.w,72/g.h);
 c.translate(92,40);c.scale(s,s);body(c,d,g,img);
}
function medal(c,x,y,r){
 c.save();c.translate(x,y);c.shadowColor='#331606';c.shadowBlur=4;c.shadowOffsetY=2;
 for(const [size,col] of [[r,'#723713'],[r*.87,'#ffcf56'],[r*.63,'#d77c1d']]){
  c.beginPath();for(let i=0;i<6;i++)c.lineTo(size*Math.cos(i*Math.PI/3),size*Math.sin(i*Math.PI/3));c.closePath();
  c.fillStyle=col;c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
 }
 oval(c,0,0,r*.34,r*.34,'#fff1a2');oval(c,0,1,r*.25,r*.25,'#532b0f');c.restore();
}
const bands=[2,342,684];
function preview(canvas,road){
 const c=setup(canvas,460,80);c.fillStyle='#173b35';c.fillRect(0,0,460,80);
 const q=Array.from(road,(x,i)=>[10+11*i,10+parseInt(x,36)*1.7]);
 for(let i=1;i<q.length;i++){
  line(c,...q[i],q[i][0],82,'#86512d',11.5);line(c,...q[i-1],...q[i],'#ffd393',3.1);
 }
 for(const i of [6,18,30])medal(c,q[i][0],q[i][1]-8,5);
}
function route(canvas,j){
 const c=setup(canvas,240,152);
 if(j>=22)return Junk.thumb(c,j);if(j>=16)return Circus.thumb(c,j);
 if(j>=11)return Mischief.thumb(c,j);
 if(j>=7){Rig.thumb(c,j);return}
 c.drawImage(j<3?images.sets:images.fair,[418,36,713,10,160,576,991][j],bands[j<3?j:j===6?2:j-3],521,332,0,0,240,152);
}
function scene(c,b,w,h){
 const {track:n,x}=b,j=n<3?n:n===6?2:n-3;
 const ww=w*1.91;
 // Keeping the set within a single panorama avoids a repeating seam in the skyline.
 const start=clamp(-63-x*.30,w-ww,0);
 c.drawImage(n<3?images.sets:images.fair,0,bands[j],1536,334,start,0,ww,h);
 const light=c.createLinearGradient(0,0,0,h);
 light.addColorStop(0,['#52211936','#15507f21','#3b135820'][j]);
 light.addColorStop(.54,['#42170f8c','#16538059','#37183675'][j]);
 light.addColorStop(1,'#261111a1');c.fillStyle=light;c.fillRect(0,0,w,h);
}
function chimney(c,x,y,d,t){
 // Hot air is a visible part of the course, including on a paused frame.
 const top=y+69;
 c.fillStyle='#6e3220';c.fillRect(x-22,top,44,400);
 for(let i=0;i<16;i++){
  const h=top+i*16;
  line(c,x-21,h,x+21,h,'#bc7150',1.2);
  line(c,x+9*(i%2?1:-1),h,x+9*(i%2?1:-1),h+15,'#432218',2);
 }
 line(c,x-25,top,x+25,top,'#47221d',12);
 line(c,x-25,top-3,x+25,top-3,'#d28358',10);
 for(let i=0;i<8;i++){
  const a=(i/8+t*1.4)%1;
  c.globalAlpha=.92*(1-a);
  oval(c,x+12*d*a+Math.sin(i*97)*11,top-210*a,10+24*a,9+27*a,'#fff3da');
 }
 c.globalAlpha=1;
 for(let i=0;i<2;i++){
  const u=x+i*d*7,v=y+23-i*19;
  for(const w of [-1,1]){
   line(c,u+w*14-d*5,v+10,u,v,'#593319',7);
   line(c,u+w*14-d*5,v+10,u,v,'#ffdb74',4);
  }
 }
}
function parcel(c,b){
 const box=b.box||Motor.launch(b);
 const {x,y}=box;
 if(!b.box&&b.u>30&&!b.done&&b.x>275){
  for(let i=1;i<=13;i++){
   const dt=.063*i,u=x+box.u*dt,v=y+box.v*dt+430*dt*dt;
   if(v>0)break;
   oval(c,u,v,4.3,4.3,'#46231299');oval(c,u,v,3.1,3.1,'#fff09d');
  }
 }
 c.save();c.translate(x,y);c.rotate(b.box?x*.008:b.a);
 if(!b.box){line(c,0,12,0,23,'#583422',10);line(c,-18,14,18,14,'#df9748',5)}
 c.fillStyle='#d89543';c.strokeStyle='#54270f';c.lineWidth=2;c.beginPath();c.roundRect(-17,-13,34,26,3);c.fill();c.stroke();
 line(c,-16,-10,16,-10,'#ffc46e',3);
 line(c,-17,0,17,0,'#973427',5);line(c,0,-13,0,13,'#ad3124',5);
 oval(c,0,0,4,4,'#ffdf7b');c.restore();
}
function egg(c,b){
 const p=Motor.mount(b);
 c.save();c.translate(p.x,p.y);c.rotate(b.a);
 line(c,0,14,0,24,'#4d2816',11);line(c,0,14,0,24,'#cd8641',6);
 c.fillStyle='#f9e7bd';c.strokeStyle='#734b2b';c.lineWidth=1.9;
 c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(14,-26,29,19,0,18);c.bezierCurveTo(-29,19,-14,-26,0,-26);c.fill();c.stroke();
 for(const i of [-1,1]){
  oval(c,6*i,-5,2.3,3,'#422418');oval(c,6*i-.6,-6,1,1,'#fff');
  oval(c,10*i,1,2.7,1.8,'#e69c71');
 }
 oval(c,0,2,3,b.health<50?5:2,'#bc6934');
 if(b.health<74){line(c,-7,-22,0,-17,'#a56141',2);line(c,0,-17,-5,-11,'#a56141',2)}
 if(b.health<35)line(c,-4,-12,4,-7,'#a56141',2);
 line(c,-18,12,18,12,'#583821',12);line(c,-17,10,17,10,'#e7aa55',7);
 c.restore();
}
function race(canvas,b,img,ghost,motion=0,mini=false,reduce=false){
 b=Junk.restore(b);if(ghost)ghost=Junk.restore(ghost);
 const c=setup(canvas,1200,510),{x,y,t,track:n,d,g}=b,j=n<3?n:0;
 if(n>=22)return Junk.ride(c,b,img,ghost,motion,reduce);
 if(t.yard||t.flight){
  (t.wild?Circus.ride:t.yard?Mischief.yard:Rig.ride)(c,b,img,ghost,motion,reduce);
  if(b.bits)Mischief.accident(c,b);
  return;
 }
 scene(c,b,1200,510);
 const scale=d.train?.length||b.bits?1.16:n===3?1.23:n===5?1.48:mini?1.62:1.77;
 const cx=b.box?Math.max(b.box.x-170,Math.min(b.x,b.box.x)):Math.max(-35,x),cy=clamp(b.box?b.box.y*.65:y,-255,213);
 c.save();c.translate(362-cx*scale,273-cy*scale);c.scale(scale,scale);
 for(const e of t.segs){
  if(e.x>x+650||e.X<x-400)continue;
  c.save();c.beginPath();c.moveTo(e.x-.4,e.y);c.lineTo(e.X+.4,e.Y);c.lineTo(e.X+.4,700);c.lineTo(e.x-.4,700);c.closePath();c.clip();
  c.fillStyle=['#773d1e','#688890','#662f1d'][j];c.fillRect(e.x-1,-290,e.X-e.x+2,1000);
  for(let p=Math.floor(e.x/205);p*205<e.X;p++){
   c.globalAlpha=j===1?.19:j===2?.53:.84;
   c.drawImage(images.wood,p*205,-200,205,590);c.globalAlpha=1;
  }
  if(j===2){
   for(let k=Math.floor(Math.min(e.y,e.Y)/21);k*21<y+225;k++){
    const row=k*21;
    line(c,e.x-3,row,e.X+3,row,'#351b1d99',2);
    for(let i=Math.floor(e.x/51);i*51<e.X+52;i++){
     const edge=i*51-((k&1)*25);
     line(c,edge,row,edge,row+21,'#351b1d99',2);
     line(c,edge+2,row+2,edge+49,row+2,'#ffaf8261',1);
    }
   }
  }else if(j===0){
   for(let p=-220;p<y+250;p+=38){
    line(c,e.x-2,p,e.X+2,p,'#36180f90',2);
    line(c,e.x-2,p+2,e.X+2,p+2,'#ffd59c40',1);
   }
  }else{
   const t=clamp((e.X-e.x)/13,3,22);
   for(let i=0;i<t;i++){
    const p=e.x+(e.X-e.x)*i/t,ey=e.y+e.dy*(p-e.x)/e.dx;
    line(c,p,ey,p+1,ey+16+Math.sin(p*12)*5,'#bde5fa',6);
   }
  }
  c.restore();
  line(c,e.x,e.y+8,e.X,e.Y+8,'#351a12',10);
  line(c,e.x,e.y+4,e.X,e.Y+4,['#ce8948','#b8e3f0','#b65732'][j],8);
  line(c,e.x,e.y+1,e.X,e.Y+1,['#ffe0a6','#fff','#ffbc7b'][j],2);
  if(j===1){
   const ice=t.ice.some(([a,b])=>e.x<b&&e.X>a);
   line(c,e.x,e.y+4,e.X,e.Y+4,ice?'#81edff':'#ecf7ff',11);
   for(let p=e.x+5;p<e.X;p+=11){
    const Y=e.y+(p-e.x)*e.dy/e.dx;
    if(ice)line(c,p-1,Y+7,p+2,Y+1,'#d7ffff',1);
    else oval(c,p,Y+4,8,6+2*Math.sin(p),'#fff');
   }
  }else for(let p=e.x+13;p<e.X;p+=j===2?21:44){
   const Y=e.y+(p-e.x)*e.dy/e.dx;
   if(j===2)line(c,p-2,Y,p+1,Y+9,'#602719',2);
   else{oval(c,p,Y+8,2.5,2.5,'#713f26');oval(c,p,Y+7,1.6,1.5,'#d8ae6d')}
  }
 }
 if(t.jets)for(const [u,v,dir] of t.jets)if(Math.abs(u-x)<550)chimney(c,u,v,dir,reduce?0:Math.floor(b.time*12)/12);
 for(let i=0;i<t.stars.length;i++)if(!(b.tokens&(1<<i)))medal(c,...t.stars[i],14);
 const finish=t.finish,base=Motor.ground(t,finish);
 if(j===1){
  line(c,finish,base,finish+152,base,'#89ef93',10);
  c.fillStyle='#174938';c.fillRect(finish+25,base+11,100,46);
  c.fillStyle='#fff6bd';c.font='900 31px system-ui';c.textAlign='center';c.fillText('P',finish+75,base+45);
  line(c,finish+152,base,finish+152,base-65,'#e34e24',10);
  for(let q=0;q<4;q++)line(c,finish+152,base-q*16,finish+152,base-q*16-6,'#fff9dc',10);
 }
 if(n===3){
  for(const [radius,col] of [[129,'#ad472f'],[72,'#227d6b'],[24,'#ffc34f']]){
   c.fillStyle=col;c.fillRect(finish-radius,-6,2*radius,44);
   c.globalAlpha=.35;c.drawImage(images.wood,finish-radius,-6,2*radius,44);c.globalAlpha=1;
   line(c,finish-radius,36,finish+radius,36,'#482113',4);
   for(const m of [-1,1])oval(c,finish+(radius-8)*m,26,2.2,2.2,'#f9c476');
   line(c,finish-radius,-5,finish+radius,-5,'#ffe6a8',3);
  }
  c.fillStyle='#391c10';c.textAlign='center';c.font='bold 20px system-ui';c.fillText('★',finish,22);
  for(let q of [-1,1]){
   line(c,finish+129*q,0,finish+129*q,-54,'#efcf88',5);
   oval(c,finish+129*q,-54,8,8,'#c3442d');
  }
  doll(c,b.done==='win'?5:3,finish+206,base,108);
 }else{
 line(c,finish,base,finish,base-135,'#fff1bc',5);
 for(let i=0;i<6;i++)for(let k=0;k<4;k++){c.fillStyle=(i+k)%2?'#fff5d6':'#291f1a';c.fillRect(finish+2+i*10,base-136+k*10,10,10)}
 if(x>finish-530)doll(c,b.done==='win'?5:3,finish+(j===1?213:125),base,115);
 }
 if(x<420)doll(c,8,-114,0,118);
 if(ghost){c.save();c.globalAlpha=.32;car(c,ghost.d,ghost.g,ghost,ghost.img);c.restore()}
 shadow(c,x,Motor.ground(t,x),82,9);
 car(c,d,g,b,img);
 if(n===3)parcel(c,b);
 if(n===4)egg(c,b);
 if(n===5&&!b.special&&b.contact){
  for(const [u,v,r] of d.w)line(c,x+u-r*.36,y+v+r-8,x+u+r*.36,y+v+r-8,'#ffdb4f',3);
 }
 if(j===1&&x>finish-692){
  for(let i=0;i<3;i++)oval(c,finish+190+i*36,base-3,34,20+i*9,'#eaf9ff');
 }
 if(!reduce&&b.scrape>.035&&!b.done){
  for(let i=0;i<7;i++){
   const phase=(Math.floor(b.time*16)+i*4)%11*.09;
   const px=x+Math.cos(b.a)*g.w*.43-phase*40,py=Motor.ground(t,px)-3-16*Math.abs(Math.sin(phase*3.1+i));
   line(c,px,py,px+5,py+3,'#ffc243',1.7);
  }
 }
 if(!reduce&&b.bump&&!b.done){
  for(let i=-2;i<3;i++)oval(c,x+i*(12+b.bump*50),y+18-28*Math.sin(10*b.bump)+i*i*3,2,2,'#ffdf94');
 }
 if(b.done==='crack'&&motion>0){
  const p=Motor.mount(b);
  for(let i=0;i<14;i++){
   const f=motion*3+i;
   oval(c,p.x+Math.sin(i*1.39)*motion*121,p.y-100*Math.sin(motion*3)+Math.sin(f)*11,7,4,i%2?'#fff3cd':'#febe37');
  }
 }
 if(!b.bits&&b.done&&b.done!=='win'&&motion>0){
  const time=Math.floor(Math.min(1.4,motion)*14)/14;
  const step=Math.min(2,Math.floor(time*5));
  const row=[0,1,6][step],px=x-119+25*Math.min(1,time*4),py=cy+63-Math.max(0,31*Math.sin((time-.19)*6));
  c.save();c.translate(px,py);c.rotate(step===2?-.14:0);doll(c,row,0,0,step===2?83:91);c.restore();
  if(time>.31)doll(c,time<.55?4:7,x+154,cy+66,99);
  for(let i=0;i<11;i++){
   const r=(i+1)*1.77,u=x+Math.cos(r)*time*126,v=cy-40+time*(Math.sin(r)*68-143)+time*time*191;
   oval(c,u,v,7-i%3,3.7,i%2?'#ffe4ad':'#fff5ed');
  }
  if(b.done==='over')for(let i=0;i<22;i++)oval(c,x+Math.sin(i*7.5)*time*170,cy-90+92*Math.cos(i*.8)-time*80+time*time*260,8,7,'#fff');
  doll(c,time>.92?9:10+Math.floor(time*10)%2,x+123*time,cy-24-68*Math.sin(time*3),72);
 }
 c.restore();if(b.bits)Mischief.accident(c,b);
}
window.Studio={body,ready,route,preview,layout,setup,garage,tyre,oval,line,shadow,thumb,race,images,prop,car,medal,doll};
})();
