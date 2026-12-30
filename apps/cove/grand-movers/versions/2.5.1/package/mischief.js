(()=>{
'use strict';
const A=Studio,M=Motor,{images,line,oval,shadow}=A,{clamp}=M;
const sprites=[[14,50,364,273],[398,90,362,207],[786,15,333,307],[1175,23,329,307],[34,343,328,319],[399,342,355,323],[775,369,370,286],[1150,448,383,114],[9,684,365,335],[416,669,314,344],[793,686,317,325],[1147,752,387,198]];
function prop(c,i,x,y,w,h=w*sprites[i][3]/sprites[i][2]){
 c.drawImage(images.cabinet,...sprites[i],x-w/2,y-h/2,w,h);
}
function icon(el,i){
 const c=A.setup(el,104,78);prop(c,i,52,39,Math.min(100,76*sprites[i][2]/sprites[i][3]));
}
function bounds(d){
 let l=-105,r=105,t=-76,b=61;
 if(d.pod){const {x,y}=d.pod;l=Math.min(l,x-75);r=Math.max(r,x+75);t=Math.min(t,y-65);b=Math.max(b,y+59)}
 for(const v of d.train||[]){
  const h=v[6]*.84;
  l=Math.min(l,v[1]-h);r=Math.max(r,v[1]+h);t=Math.min(t,v[2]-h*.91);b=Math.max(b,v[2]+h*.69);
 }
 return {l,r,t,b};
}
function drawBuild(c,d,img,w,h){
 const {l,r,t,b}=bounds(d),g=M.geometry(d),k=Math.min(w/(r-l),h/(b-t));
 c.save();c.translate(w/2-(l+r)*k/2,h/2-(t+b)*k/2);c.scale(k,k);
 A.car(c,d,g,{x:g.cx,y:g.cy,a:0,spin:[],s:[]},img);c.restore();
}
function bolt(c,x,y){
 oval(c,x,y,6,6,'#4c2717');oval(c,x,y,4.7,4.7,'#f3ae46');oval(c,x-.5,y-1,2,2,'#663416');
}
function anchor(b,u,v){
 const [x,y]=M.offset(b,u,v);return [b.x+x,b.y+y];
}
function join(c,p,q,v,a){
 const dx=v[1]-(a?.[1]||0),dy=v[2]-(a?.[2]||0),bias=v[8]*.01;
 const x=anchor(p,0,0),y=anchor(q,0,0);
 const mid=anchor(p,dx*bias,dy*bias),style=v[4];
 c.save();
 if(style===7||style===8){Junk.piston(c,x,y,style)}else if(style<2||style===4||style===5){
  for(const [i,j] of [x,y]){
   line(c,i,j,...mid,'#3b1e17',12);line(c,i,j,...mid,style?'#25877b':'#c47329',9);
   line(c,i,j-2,mid[0],mid[1]-2,style?'#8bd2b2':'#f6ba63',2);
  }
 }else{
  c.translate(...x);c.rotate(Math.atan2(y[1]-x[1],y[0]-x[0]));
  const L=Math.hypot(x[0]-y[0],x[1]-y[1]);
  let u=0,z=0;
  for(let i=1;i<=30;i++){
   const j=L*i/30,k=style===2?i===30?0:Math.sin(i*Math.PI*.5)*6:Math.max(2,(Math.hypot(dx,dy)+9-L)*.6)*Math.sin(Math.PI*i/30);
   line(c,u,z,j,k,'#3a221d',style===3?6:5);line(c,u,z,j,k,style===2?'#ffd14b':i%2?'#b37736':'#ffce82',3.6);u=j;z=k;
  }
 }
 c.restore();
 if(style>3&&style<7)Circus.motor(c,...(style===6?x:mid),style,q,q.load);
 return style<2?mid:null;
}
function convoy(c,b){
 const list=M.tow(b.d,b),bolts=[];
 list.forEach((q,i)=>{
  if(q.open)return;
  q.load=b.nodes?.[i]?.load;
  const v=b.d.train[i],p=v[3]?list[v[3]-1]:b;
  const m=join(c,p,q,v,b.d.train[v[3]-1]);if(m)bolts.push(m);
 });
 Junk.braces(c,b,list);
 for(const q of list){
  if(b.t){const h=M.ground(b.t,q.x);if(h<700)shadow(c,q.x,h,60,6)}
  A.car(c,q.d,q.g,q);
 }
 for(const pt of bolts)bolt(c,...pt);
}
function belt(c,d,b){
 const a=d.w[0],z=d.w.at(-1),r=a[2]+1;
 c.save();c.translate(a[0],a[1]+6);
 for(const [color,w] of [['#1e1815',6],['#755138',3],['#e0a65c',1.4]]){
  c.beginPath();c.roundRect(-r,-r,z[0]-a[0]+r*2,2*r,r);
  if(w<2)c.setLineDash([3,5]);
  c.lineDashOffset=-r*b.spin[0]||0;c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 c.restore();
}
function thumb(c,n){
 const band=[0,1,2,1,3][n-11];
 c.drawImage(images.town,n===11?0:1070,band*256+4,400,246,0,0,240,152);
 shadow(c,125,128,88,11);
 prop(c,[0,1,7,4,11][n-11],120,81,n===13||n===15?173:121);
}
function load(c,b){
 const [x,y]=anchor(b,0,b.g.deck-2);
 c.save();c.translate(x,y);c.rotate(b.a);
 if(b.track===12){
  line(c,-45,0,45,0,'#714826',6);line(c,-44,-2,44,-2,'#efc666',3);
  if(b.protect){
   for(const i of [-1,1]){
    line(c,47*i,0,39*i,-43,'#703b18',8);line(c,47*i,0,39*i,-43,'#fac060',4);
    line(c,39*i,-43,28*i,-43,'#226752',8);bolt(c,47*i,-3);
   }
  }
  for(let i=0;i<3;i++){
   c.rotate((b.cake||0)*.54);c.translate(0,-11);
   prop(c,1,0,0,79-16*i,25);c.translate(0,-10);
  }
  prop(c,2,0,-12,30,32);
 }else if(b.track===14){
  if(b.protect){
   for(let i=0;i<14;i++)oval(c,28*Math.sin(i*4),-28-Math.abs(Math.cos(i+b.time*8)*32),2.7,2.3,'#ffda72');
  }
  for(let j=0;j<5;j++){
   const step=Math.floor(b.time*12),flown=j>=(b.flock??5);
   const dx=(j-2)*22+(b.birds||0)*25,dy=-13-Math.abs(Math.sin((step+j)*.43))*7;
   if(!flown)prop(c,Math.sin(step*.32+j*7)>.86?4:3,dx,dy,28);
   else if((b.flock||0)===j&&b.rest>b.time)prop(c,4,dx-(b.time+.48-b.rest)*260,dy-(b.time+.48-b.rest)*247,38);
  }
 }
 c.restore();
}
function chaos(c,b,img){
 for(const [id,x,y,a] of b.bits){
  c.save();c.translate(x,y);c.rotate(a);
  if(id===19)A.body(c,b.d,b.g,img);
  else if(id>=60)bolt(c,0,0);
  else if(id>=40)Rig.part(c,id-40,0,0);
  else if(id===18)Circus.piece(c,5,0,0,114);
  else if(id>=30){
   const d=M.trailer(b.d.train[id-30]),g=M.geometry(d);
   A.car(c,d,g,{x:g.cx,y:g.cy,a:0,s:[],spin:[]});
  }else if(id>=20)A.tyre(c,b.d.w[id-20],b.d.tyre);
  else prop(c,id===4&&Math.floor((b.clap||0)*10)%2?3:id,0,0,id===1?68:41);
  c.restore();
 }
}
function accident(c,b){
 const k=b.clap||0;
 if(!k)return;
 const j=Math.floor(k*12);
 c.save();
 const meter=k<.26?1:Math.min(3,Math.floor(k*4));
 A.doll(c,[0,1,6,6][meter],103,484,172);
 A.doll(c,[4,4,7,7][meter],1095,484,175);
 if(j>3)prop(c,9,100,426,85);
 if(j===6){
  for(let i=0;i<12;i++)line(c,121+30*Math.cos(i*.524),397+30*Math.sin(i*.524),121+54*Math.cos(i*.524),397+54*Math.sin(i*.524),'#fff6c8',7);
  oval(c,124,400,29,29,'#fff9bb');
 }
 c.restore();
}
function yard(c,b,img,ghost,motion,reduce){
 const {track:n,x,y,t,d,g}=b,band=[0,1,2,1,3][n-11];
 const z=clamp(325/(Math.max(120,-y)+114),.57,d.train?.length>1||b.bits?1.13:1.4);
 const X=x+(n===15&&b.bits?Math.min(260,295*b.clap):0);
 const sy=Math.max(165,271-y*z*.58,114-y*z);
 c.drawImage(images.town,0,band*256+4,1536,248,-clamp(x*.52,0,1550),0,2780,510);
 c.save();c.translate(451-X*z,sy);c.scale(z,z);
 if(n===11){
  for(let i=0;i<10;i++){
   const u=704+i*59;
   line(c,u,57,u,125,'#68381e',9);
   prop(c,0,u,35,60,45);
   c.font='bold 12px system-ui';c.textAlign='center';c.fillStyle='#fff6c0';c.fillText(i+1,u,38);
  }
 }
 for(const [i,e] of (n===13?M.tracks[n]:t).segs.entries()){
  if(e.x>X+1450||e.X<X-932)continue;
  c.save();
  if(n===13&&i>0&&i<=17){
   const f=(b.collapse||0)-i;
   if(f>2){c.restore();continue}
   if(f>=0){c.translate(e.x,e.y+135*f*f);c.rotate(f*1.6);c.translate(-e.x,-e.y)}
  }
  c.translate(e.x,e.y);c.rotate(Math.atan2(e.dy,e.dx));
  for(let j=0;j<e.len;j+=184){
   const w=Math.min(e.len-j,184);
   c.drawImage(images.wood,0,0,350,100,j,0,w+1,30);
   line(c,j,0,j+w,0,'#512f1c',6);line(c,j,0,j+w,0,n===13&&i>0&&i<=(b.collapse||0)+1?'#ff4621':'#ffca6f',3);
   if(n!==13||!i||i>17){
    line(c,j+1,36,j+1,310,'#452517',16);line(c,j,36,j,310,'#a56638',8);
    line(c,j+1,32,j+66,120,'#54341b',6);
   }
   line(c,j,30,j+w,30,'#30170e',4);bolt(c,j+10,16);bolt(c,j+w-11,16);
  }
  c.restore();
 }
 if(x<540){A.doll(c,0,-178,0,110);A.doll(c,4,186,0,86)}
 if(n===15){
  c.save();c.translate(950,0);c.rotate(b.bits?Math.min(1.7,b.clap*6):0);
  for(let i=0;i<4;i++)prop(c,7,0,-13-25*i,76,24);
  prop(c,11,0,-119,112);c.restore();
  for(let j=10;j<170;j+=10)Rig.sign(c,940+10*j,6,j+' m');
 }else if(n===11){
  Rig.sign(c,614,t.points[4][1],(d.ramp||31)+'°',true);
  for(const k of [85,115])Rig.sign(c,640+k*10,53,k+' m',true);
 }else{
  const u=t.finish,v=M.ground(t,u);
  line(c,u,v,u,v-118,'#ffe296',6);
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){c.fillStyle=(i+j)%2?'#fff6df':'#322118';c.fillRect(u+i*14,v-118+j*8,14,8)}
  A.doll(c,b.done==='win'?5:3,u+157,v,125);
 }
 const h=M.ground(b.t,x);if(h<600)shadow(c,x,h,83,9);
 if(ghost){c.save();c.globalAlpha=.24;A.car(c,ghost.d,ghost.g,ghost);c.restore()}
 A.car(c,d,g,b,img);
 if(!b.bits)load(c,b);
 if(b.done==='win'&&motion>0&&!b.bits){
  for(let i=0;i<18;i++)A.medal(c,x+Math.sin(i*13)*motion*300,y-motion*(i*20+140)+280*motion**2,8);
 }
 c.restore();
}
window.Mischief={thumb,icon,prop,drawBuild,bounds,convoy,belt,chaos,accident,yard};
})();
