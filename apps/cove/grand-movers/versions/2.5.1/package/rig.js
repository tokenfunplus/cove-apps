(()=>{
'use strict';
const M=Motor,A=Studio,{clamp}=M,{images,oval,line,shadow}=A;
const boxes=[[22,52,358,252],[446,18,265,314],[858,11,199,319],[1153,79,379,194],[7,376,373,245],[452,351,247,319],[790,346,332,333],[1206,349,275,320],[4,766,379,194],[438,690,272,320],[772,703,365,298],[1178,699,351,291]];
const widths=[63,35,20,72,40,34,34,25,56,29,43,41,37,43];
boxes.push([0,0,50,43],[0,0,56,44]);
function part(c,id,x,y,w=widths[id],h=w*boxes[id][3]/boxes[id][2]){
 if(id>=12)return Junk.prop(c,id===12?5:6,x,y,w);
 c.drawImage(images.kit,...boxes[id],x-w/2,y-h/2,w,h);
}
function sticker(id,canvas){
 const c=A.setup(canvas,100,75);
 part(c,id,50,37,Math.min(92,73*boxes[id][2]/boxes[id][3]));
}
function paint(c,d,b){
 for(const [id,x,y,r] of d.parts){
  const bx=clamp(x,-44,44);
  line(c,bx,0,x,y,'#532e20',5);line(c,bx,0,x,y,'#d89542',2.8);
  if(id===4&&b.chute){
   c.save();c.translate(x,y);c.rotate(-b.a);
   for(const i of [-62,-37,9,48])line(c,0,0,i-38,-74,'#ffe6a4',1.55);
   part(c,4,-45,-102,125);c.restore();continue;
  }
  c.save();c.translate(x,y);c.rotate(r*Math.PI/180);
  if(b.firing&&id<2){
   c.save();if(id)c.rotate(-Math.PI/2);
   const u=Math.cos((b.time||0)*46);
   for(let i=0;i<4;i++){
    const len=54-i*10+u*3;
    oval(c,-20-len*.5,0,len*.55,10-i*1.9,['#ff6f195e','#ff7710','#ffda52','#fffbd5'][i]);
   }
   c.restore();
  }
  shadow(c,0,widths[id]*.11,widths[id]*.68,widths[id]*.41);
  if(id===2&&b.special>1.02)part(c,id,0,8,19,52);
  else part(c,id,0,0);
  if(id===1&&b.firing)oval(c,0,-16,23,4,'#e1f7f7a8');
  oval(c,0,4,3.1,3.1,'#53291d');oval(c,-.35,3.5,2.42,2.42,'#ebb355');
  line(c,-1,4.4,1,2.6,'#5c3320',.8);
  c.restore();
 }
}
function thumb(c,j){
 c.drawImage(images.air,[29,52,1100,1024][j-7],(j-7)*256+3,397,250,0,0,240,152);
 shadow(c,125,119,75,10);
 part(c,[0,1,4,2][j-7],121,78,j===8||j===10?80:129);
}
function sign(c,x,y,title,red=false){
 c.save();c.translate(x,y);
 c.font='900 16px ui-rounded, system-ui';c.textAlign='center';
 const w=Math.max(49,c.measureText(title).width+18);
 line(c,0,0,0,-37,'#5c311d',5);line(c,1,0,1,-37,'#ffc465',2);
 c.fillStyle=red?'#b53119':'#144b45';c.strokeStyle='#ffc969';c.lineWidth=2;
 c.beginPath();c.roundRect(-w/2,-54,w,27,5);c.fill();c.stroke();
 c.fillStyle='#fff5d6';c.fillText(title,0,-35);
 c.restore();
}
function deck(c,e){
 c.save();c.translate(e.x,e.y);c.rotate(Math.atan2(e.dy,e.dx));
 for(let x=0;x<e.len;x+=188){
  const w=Math.min(e.len-x,188);
  c.drawImage(images.wood,0,0,w*1.8,100,x,1,w+1,49);
  line(c,x,4,x,48,'#2f150c',3);
  line(c,x,52,x+4,230,'#371f19',18);line(c,x,52,x+4,230,'#a0643b',11);
  line(c,x+3,92,x+w*.38,46,'#573225',10);
  for(let u=x+14;u<x+w-2;u+=38){
   oval(c,u,25,4,4,'#421c11');oval(c,u,24,2.7,2.7,'#c9884c');
   line(c,u-1,23,u+1,23,'#ffe4a9',1);
  }
 }
 line(c,0,47,e.len,47,'#542409',5);
 line(c,0,3,e.len,3,'#46210c',9);line(c,0,2,e.len,2,'#eaac4d',6);
 line(c,0,0,e.len,0,'#ffe0a0',2);
 c.restore();
}
function ride(c,b,img,ghost,motion,reduce){
 const {t,x,y,g,d,track:n}=b;
 const high=Math.max(-y+(n===9?100:30),n===8?240*clamp(x/465,0,1):0);
 const top=clamp(331/Math.max(1,high+88),.55,1.34);
 const cam=Math.max(307,Math.min(442-88*top,95+high*top),108-y*top);
 const offset=365-x*top;
 c.drawImage(images.air,0,(n-7)*256+2,1536,252,clamp(-x*.61,-1540,0),0,2740,510);
 c.save();c.translate(offset,cam);c.scale(top,top);
 for(const e of t.segs)deck(c,e);
 const lip=t.points[4][1];
 if(x<500)sign(c,628,lip+4,(d.ramp||24)+'°',true);
 for(let j=0;j<5;j++){
  const u=543+j*17,v=M.ground(t,u)+18;
  line(c,u-9,v-5,u+1,v,'#fff7b8',4);line(c,u+1,v,u-5,v+10,'#fff7b8',4);
 }
 A.doll(c,0,-140,1,122);A.doll(c,4,206,0,95);
 if(n===9){
  for(const [r,color] of [[142,'#9e2016'],[138,'#fff3b8'],[73,'#ed5a24'],[24,'#fdf7dd']]){
   c.fillStyle=color;c.fillRect(t.target-r,87,2*r,24);
   oval(c,t.target,87,r,12*r/142,color);
  }
  sign(c,t.target,86,'◎',true);
 }else for(let j=30;j<410;j+=20){
  const u=t.lip+j*10;
  if(Math.abs(u-x)>1400)continue;
  if(!(n===7&&j===90))sign(c,u,87,j+' m');
 }
 if(b.record){
  const px=t.lip+b.record*10;
  line(c,px,87,px,-24,'#004a40',4);
  line(c,px+1,87,px+1,-24,'#ffcb76',2);
  c.fillStyle='#007064';c.beginPath();c.moveTo(px,-26);c.lineTo(px+63,-26);c.lineTo(px+52,-11);c.lineTo(px+63,3);c.lineTo(px,3);c.fill();
  c.fillStyle='#fff6bd';c.font='bold 16px system-ui';c.fillText(b.record.toFixed(1),px+7,-6);
 }
 if(n===7||n===10){
  for(const j of n===7?[55,93]:[55]){
   const u=t.lip+j*10;
   line(c,u,88,u,116,'#ffffbd',6);A.medal(c,u,111,14);
   if(j===93)sign(c,u,87,'93 m',true);
  }
 }
 const ring=(i,front)=>{
  const [u,v]=t.stars[i],gold=b.tokens&(1<<i);
  for(const [w,col] of [[15,'#74401d'],[11,gold?'#58cdaf':'#fa9c24'],[4,gold?'#bafae1':'#fff698']]){
   c.lineWidth=w;c.strokeStyle=col;
   c.beginPath();c.ellipse(u,v,24,56,-.12,front?-Math.PI/2:Math.PI/2,front?Math.PI/2:Math.PI*1.5);c.stroke();
  }
  if(front&&gold)A.medal(c,u,v-77,14);
 };
 t.stars.forEach((_,i)=>ring(i,false));
 if(b.trace){
  for(let i=0;i<b.trace.length;i++){
   const [u,v]=b.trace[i];
   if(u<640||v>66||Math.abs(u-x)>1400)continue;
   oval(c,u,v,4,4,'#154f537a');oval(c,u,v,2.5,2.5,'#fff4bdd1');
  }
 }
 if(ghost){c.save();c.globalAlpha=.26;A.car(c,ghost.d,ghost.g,ghost);c.restore()}
 const floor=M.ground(t,x);
 if(floor<300)shadow(c,x,floor,Math.max(28,106-(floor-y)*.14),9);
 if(b.mark){
  line(c,b.mark,87,b.mark,132,'#ffdf76',4);
  oval(c,b.mark,109,5,5,'#fff3a9');
 }
 A.car(c,d,g,b,img);
 t.stars.forEach((_,i)=>ring(i,true));
 if(!b.bits&&motion>0){
  for(let i=0;i<14;i++){
   const v=motion*1.45;
   oval(c,x+Math.sin(66*i)*155*v,y-25-(83+5*i)*v+154*v*v,4,6,['#ffad19','#ffe4ae','#d84924','#279b91'][i%4]);
  }
  if(b.done!=='win')A.doll(c,10,x+92,y-65-70*Math.min(1,motion*2),72);
 }
 c.restore();
}
window.Rig={deck,sign,paint,part,sticker,ride,thumb};
})();
