'use strict';
// Everything inside the shrine is painted in swimmer radii. Gameplay owns
// the clock and hit tests, so freezing a scene also freezes every burst.
const ShrineArt=(()=>{
 const {sin,cos,PI,hypot,atan2,min,max,sqrt}=Math,tau=2*PI;
 const ivory='#fffde3',gold='#ffd474',aqua='#94fff1',lilac='#dbcaff';
 const tones=[gold,'#ffac5e',lilac,'#ffcd65'];
 const skies=['#70f8ff','#78ffd8','#91eaff','#67f6ff'];
 const center={x:0,y:0};
 function stroke(c,col,w){
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function fill(c,col,line,w=.035){
  c.fillStyle=col;c.fill();if(line)stroke(c,line,w)
 }
 function oval(c,x,y,w,h,col,line,size){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);fill(c,col,line,size)
 }
 function dot(c,x,y,r,col){oval(c,x,y,r,r,col)}
 function arc(c,r,col,w,a=0,b=tau){
  c.beginPath();c.arc(0,0,r,a,b);stroke(c,col,w)
 }
 function metal(c,x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
  return g
 }
 function bloom(c,x,y,r,col,alpha=1){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col+'f0');g.addColorStop(.28,col+'7e');g.addColorStop(.65,col+'27');g.addColorStop(1,col+'00');
  c.save();c.globalAlpha*=alpha;dot(c,x,y,r,g);c.restore()
 }
 function gleam(c,x,y,r,col=ivory){
  c.save();c.translate(x,y);c.scale(.74*r,r);
  c.beginPath();c.moveTo(0,-1);
  for(let i=0;i<4;i++){c.quadraticCurveTo(.078,-.078,1,0);c.rotate(PI/2)}
  fill(c,col);c.restore()
 }
 function jewel(c,x,y,r,col){
  c.save();c.translate(x,y);c.scale(.73*r,r);
  c.beginPath();c.moveTo(0,-1);c.lineTo(1,0);c.lineTo(0,1);c.lineTo(-1,0);c.closePath();
  fill(c,metal(c,-1,-.7,1,.8,ivory,col,'#286192'),ivory,.085);
  c.beginPath();c.moveTo(0,-1);c.lineTo(0,0);c.lineTo(-1,0);fill(c,ivory);
  c.beginPath();c.moveTo(0,1);c.lineTo(0,0);c.lineTo(1,0);fill(c,col);
  c.restore()
 }
 function petal(c,len,width,bend,col,edge){
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(.28*len,-width,.68*len,-width,len,bend);
  c.bezierCurveTo(.5*len,width+.5*bend,.41*len,width,0,0);
  fill(c,col,edge,.028)
 }
 function tracers(c,r,t,col,count){
  for(let i=0;i<count;i++){
   const f=(t*.33+i*.618)%1,y=r*(1-2*f),x=r*(.78*sin(i*2.49)+.12*cos(i+t*2));
   const size=(.07+.06*sin(7*i+3*t))*sin(f*PI);
   if(i%3===0)gleam(c,x,y,1.95*size);else dot(c,x,y,size,col)
  }
 }
 function burst(c,x,y,flash,col,low){
  if(!(flash>0))return;
  const f=1-flash;
  c.save();c.translate(x,y);c.globalAlpha*=flash;
  bloom(c,0,0,3.7,col,.68);
  arc(c,.85+2.8*sqrt(f),col,.065);
  for(let i=0;i<(low?8:18);i++){
   const a=i*2.4+f*.68,r=.8+f*(1.7+.46*(i%5));
   gleam(c,r*cos(a),r*sin(a)-f*.8,.15+.12*(i%3),i%2?ivory:col)
  }
  c.restore()
 }

 function rim(c,h,t,zone,R,unit,low){
  const r=h.radius/R,col=tones[zone],blue=skies[zone];
  const width=max(.035,.86/unit);
  arc(c,r,blue+'80',width);
  if(h.miss>0){
   c.save();c.globalAlpha*=h.miss;arc(c,r,'#ff907b',.135);c.restore()
  }
  c.save();
  for(let i=0;i<8;i++){
   c.rotate(tau/8);
   for(const dir of [-1,1]){
    c.save();c.scale(1,dir);
    c.beginPath();c.moveTo(r,.21);c.bezierCurveTo(r+.53,.78,r+.27,2.1,r-.35,3.52);
    stroke(c,col+'85',width);c.restore()
   }
   const big=i%2===1;
   jewel(c,r,0,big?.33:.19,col);
   if(big)bloom(c,r,0,1.1,blue,.57)
   if(h.night&&big){
    arc(c,r-.36,lilac+'90',width,-.094,.094);
    for(const sign of [-1,1])gleam(c,r-.44,sign*1.13,.19,aqua)
   }
  }
  c.restore();
  if(low)return;
  c.save();c.rotate(t*.058);
  for(let i=0;i<64;i++){
   c.rotate(tau/64);
   const b=.55+.45*sin(i*.49+t*1.8);
   dot(c,r,0,.024+.047*b,blue);
   if(i%8===0){
    arc(c,r,ivory+'94',.052,-.17,.015);
    gleam(c,r,0,.13+.23*b)
   }
  }
  c.restore()
 }
 // A continuous lit circle marks the usable distance, regardless of the
 // size of the ornament inside it. Motes lead to the next instrument.
 function target(c,r,col,t,inside){
  arc(c,r,col+'91',.052);
  if(inside)arc(c,r,ivory,.095);
  for(let i=0;i<3;i++){
   const a=t*.81+i*tau/3;
   arc(c,r,ivory,.086,a,a+.61);
   dot(c,r*cos(a),r*sin(a),.108,col)
  }
 }
 function guide(c,from,to,R,t,col){
  const span=(hypot(to.x-from.x,to.y-from.y)-to.r)/R-1.43;
  if(span<=.4)return;
  c.save();c.translate(from.x/R,from.y/R);c.rotate(atan2(to.y-from.y,to.x-from.x));
  for(let d=t*3.25%.63;d<span;d+=.63){
   const f=d/span;
   dot(c,1.43+d,.1*sin(t*3-6*f),.092*sin(PI*f),col)
  }
  c.restore()
 }
 function lyre(c,q,h,near,R,t,low){
  const bright=q.active;
  const color=['#ffd274','#89ffeb','#ffc1a4','#abe5ff'][q.i];
  const marble=metal(c,-1.23,0,1.23,0,'#49698a','#f8e9c5','#9eaeac','#ffffdb','#517391');
  const brass=metal(c,0,-1.45,0,1.1,ivory,'#e28d3f','#ffe7a3','#a7552a',gold);
  if(bright){
   bloom(c,0,0,4.45,color);
   if(!low){
    const light=metal(c,0,-5.25,0,.6,color+'00',color+'67');
    c.beginPath();c.moveTo(-.75,.6);c.lineTo(-1.27,-5.25);c.lineTo(1.27,-5.25);c.lineTo(.75,.6);fill(c,light);
    tracers(c,2,t,color,14)
   }
   target(c,q.r/R,color,t,near&&!h.showing)
  }else c.globalAlpha*=q.flash?.86:q.done?.34:.64;
  c.translate(0,.08*sin(t*2.6+q.i));
  oval(c,0,1.44,1.65,.37,'#00243457');
  for(let i=0;i<2;i++)oval(c,0,1.28-i*.29,1.42-.19*i,.32,marble,ivory,.048);
  oval(c,0,.93,1.18,.25,'#28425d',gold,.085);
  const sway=bright?.102*sin(t*17):0;
  for(let i=-2;i<=2;i++){
   c.beginPath();c.moveTo(i*.327,-.97);c.quadraticCurveTo(i*.29+sway,0,i*.19,.74);
   stroke(c,bright?ivory:color,.049)
  }
  c.beginPath();c.moveTo(-1.15,-1);c.lineTo(1.15,-1);stroke(c,brass,.145);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   c.beginPath();c.moveTo(0,.92);c.bezierCurveTo(1.99,.41,.29,-.96,1.46,-1.58);
   c.bezierCurveTo(1.12,-.96,2.14,.68,0,1.17);fill(c,brass,'#fff2bc',.06);
   c.beginPath();c.moveTo(1.33,-1.36);c.bezierCurveTo(1.93,-1.26,1.79,-.61,1.53,-.55);
   stroke(c,brass,.106);dot(c,1.54,-.55,.119,color);
   c.restore()
  }
  jewel(c,0,.68,.408,color);
  for(let i=0;i<=q.i;i++)dot(c,(i-q.i*.5)*.25,1.24,.079,'#603924');
  if(bright){
   bloom(c,0,-.05,1.57,color,.8);gleam(c,0,-.05,.45+.21*sin(t*8));
   gleam(c,1.43,-1.58,.38)
  }
 }
 function blossom(c,t,col,low){
  // A fluted bell with three streaming stamens and curled sepals.
  c.rotate(sin(t*2.1)*.13);
  for(let i=-1;i<=1;i++){
   const x=.32*i+.22*sin(i+t*3.4),y=1.67-i*i*.37+.14*cos(t*3+i);
   c.beginPath();c.moveTo(.13*i,.38);c.bezierCurveTo(.69*i,.86,x-.38,y-.26,x,y);
   stroke(c,col,.061);dot(c,x,y,.12,ivory)
  }
  const lamp=metal(c,0,-1,0,1,'#ae3b42','#ff8035','#fff89d','#ff9a45');
  c.beginPath();c.moveTo(0,-.88);
  c.bezierCurveTo(1.21,-.58,1.15,.74,0,.85);c.bezierCurveTo(-1.15,.74,-1.21,-.58,0,-.88);
  fill(c,lamp,'#ffe493',.081);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   c.beginPath();c.moveTo(0,-.88);c.bezierCurveTo(.67,-.55,.63,.74,0,.84);
   stroke(c,'#fff9bd',.04);
   c.translate(0,-.82);c.rotate(-.48+.14*sin(t*3));
   petal(c,.91,.34,.18,'#008e87',aqua);
   if(!low)petal(c,.67,.19,.55,'#68e5a2',aqua);
   c.restore()
  }
  bloom(c,0,.23,1.15,'#fff689');gleam(c,0,.24,.42);
  dot(c,-.57,-.23,.086,ivory)
 }
 function nest(c,h,R,t,low){
  const r=h.home.r/R;
  bloom(c,0,0,4,'#64ffd2',.68);
  c.save();c.rotate(.074*sin(t*1.4));
  const leaf=metal(c,.85,0,3,0,'#064858','#18cda5bb','#90ffbc77');
  for(let i=0;i<12;i++){
   c.rotate(PI/6);
   petal(c,r+.78+.12*sin(t*2+i),.86,.22,leaf,'#9effdfa8');
   if(!low)petal(c,r*.76,.48,.17,'#70f2d55e','#befff3c9')
  }
  c.restore();
  target(c,r,aqua,t,h.nodes.some(q=>q.follow&&!q.done));
  for(let i=0;i<h.total;i++){
   const a=t*.37+i*tau/h.total,x=cos(a)*1.65,y=sin(a)*1.65;
   dot(c,x,y,.365,'#072942a6');oval(c,x,y,.34,.34,'#ffc13333',gold,.04);
   if(h.nodes[i].done){bloom(c,x,y,1.03,'#ff961d');dot(c,x,y,.24,gold);gleam(c,x,y,.42)}
  }
 }
 function mirror(c,s,h,t,R,low){
  const twin=h.twin,p=s.p,x=twin.x/R,y=twin.y/R;
  c.save();
  // Reflection across the shrine's vertical axis, including asymmetric fins.
  const seam=metal(c,0,-12,0,12,'#dbeaff00','#f6edffe5','#dbeaff00');
  for(const side of [-1,1]){
   c.beginPath();
   for(let i=0;i<=48;i++){
    const v=i*.5-12;c.lineTo(side*(.08+.1*cos(1.53*v+t*3)),v)
   }
   stroke(c,seam,.055)
  }
  for(let i=0;i<7;i++)gleam(c,0,-10+((t*.57+i*3)%20),.195+.12*sin(t*3+i));
  for(const q of h.nodes){
   if(q.i%2||!q.active)continue;
   c.beginPath();c.moveTo(q.x/R,q.y/R);c.lineTo(-q.x/R,q.y/R);
   stroke(c,'#dffaff87',.05);
   jewel(c,0,q.y/R,.46,lilac)
  }
  c.restore();
  if(Math.abs(x)<.13)return;
  c.save();c.translate(x,y);
  c.globalAlpha*=min(1,Math.abs(x));
  bloom(c,0,0,2.4,'#b5abff',.87);arc(c,1.27,lilac,.055);
  c.globalAlpha*=.74;
  c.scale(-1,1);c.rotate(p.a);
  Vision.beast(c,0,1,t,{phase:p.swim,stage:s.stage,genes:s.genes,seed:4,speed:.59,turn:p.turn||0,detail:!low});
  c.restore()
 }
 function moon(c,q,h,t,R,low){
  const r=q.r/R;
  if(q.active){
   bloom(c,0,0,r*2.2,'#978bff');
   target(c,r,lilac,t,false);
   if(h.hold>0)arc(c,r+.21,aqua,.22,-PI/2,-PI/2+tau*h.hold)
  }else c.globalAlpha*=q.done?.69:.37;
  c.scale(q.x<0?1:-1,1);
  const lunar=metal(c,-1,-1,.53,.96,'#ffffed','#d3ebff','#ab98fc');
  if(q.done){
   dot(c,0,0,1,lunar);gleam(c,.29,-.53,.27);
   for(const [x,y] of [[-.4,-.38],[.5,.26],[-.1,.6]])dot(c,x,y,.18,'#8e84e763')
  }else{
   c.beginPath();c.arc(0,0,1.13,-1.17,1.17,true);
   c.bezierCurveTo(-.84,.64,-.78,-.81,1.13*cos(-1.17),1.13*sin(-1.17));
   fill(c,lunar,'#fafaff',.05);gleam(c,.51,-.06,.48+.085*sin(t*4));
   if(!low)for(let i=0;i<4;i++)dot(c,-.81*cos(i*.5-.72),.82*sin(i*.5-.72),.07,'#ffffffbd')
  }
 }
 function forge(c,h,t,R){
  const r=h.home.r/R,live=h.returning;
  c.save();
  if(live){bloom(c,0,0,5,gold);target(c,r,gold,t,true)}
  else c.globalAlpha*=.73;
  c.rotate(t*.17);
  arc(c,r*.77,gold+'b7',.06);
  for(let i=0;i<h.total;i++){
   c.rotate(tau/h.total);
   petal(c,2.6,.39,0,'#4a203e8c',gold+'a5');
   const col=h.nodes[i].done?gold:'#796482';
   if(h.nodes[i].done)bloom(c,2.08,0,1,col);
   jewel(c,2.08,0,.49,col)
  }
  c.restore();
  if(live){gleam(c,0,0,1.55,ivory);tracers(c,2.2,t,aqua,12)}
  else jewel(c,0,0,.69,aqua)
 }
 function ember(c,q,h,t,R,low){
  const cold=h.freeze>0,color=cold?aqua:gold;
  if(!cold){
   c.save();c.rotate(atan2(q.y,q.x));c.scale(1,Math.sign(h.spin));
   const tail=metal(c,0,0,0,-3.7,'#fffb9cfa','#ff863d89','#ff3b2900');
   c.beginPath();c.moveTo(-.59,0);c.quadraticCurveTo(-.47,-1.77,-.68,-3.8);
   c.quadraticCurveTo(.62,-1.93,.6,0);fill(c,tail);
   if(!low)for(let i=0;i<12;i++){
    const f=(i*.618+t*1.43)%1;
    dot(c,-.72*f*f+.51*sin(i*2.18),-1-2.9*f,.12*(1-f),i%2?gold:aqua)
   }
   c.restore()
  }
  bloom(c,0,0,3.1,cold?'#29ddea':'#ff8729');
  const r=q.r/R;
  arc(c,r,color+'bf',.054);
  if(cold)arc(c,r,aqua,.135,-PI/2,-PI/2+tau*h.freeze/(h.night?1.6:2.6));
  c.save();c.rotate(cold?0:t*.84);
  for(let i=0;i<5;i++){
   c.rotate(tau/5);
   c.beginPath();c.moveTo(0,0);c.lineTo(.51,-.36);c.lineTo(1.34,0);fill(c,ivory);
   c.beginPath();c.moveTo(0,0);c.lineTo(.51,.36);c.lineTo(1.34,0);fill(c,color)
  }
  c.restore();gleam(c,0,0,.67)
 }
 function draw(c,s,t,W,H,X,Y,z,low){
  const h=s.shrine,p=s.p,R=p.r,unit=R*z,zone=s.zone;
  c.save();c.translate(X(center),Y(center));c.scale(unit,unit);c.lineCap=c.lineJoin='round';
  rim(c,h,t,zone,R,unit,low);
  if(zone===1){
   nest(c,h,R,t,low);
   if(h.nodes.some(q=>q.follow&&!q.done))guide(c,p,h.home,R,t,gold)
  }
  if(zone===3){
   forge(c,h,t,R);
   if(h.returning)guide(c,p,h.home,R,t,gold)
  }
  for(const q of h.nodes){
   const x=q.x/R,y=q.y/R,near=hypot(p.x-q.x,p.y-q.y)<=q.r;
   if(zone===0&&q.active&&!h.showing)guide(c,p,q,R,t,ivory);
   if(zone===1&&q.follow&&!q.done)guide(c,q,{x:p.x,y:p.y,r:R},R,t,aqua);
   c.save();c.translate(x,y);
   if(zone===0)lyre(c,q,h,near,R,t,low);
   if(zone===1&&!q.done){
    if(!q.active&&!q.follow)c.globalAlpha*=.42;
    if(q.active&&!q.follow&&near)target(c,q.r/R,gold,t,true);
    bloom(c,0,0,2.59,q.follow?aqua:'#ffa743');
    if(!low)tracers(c,1.82,t+q.i,gold,9);
    blossom(c,t+q.i,q.follow?aqua:gold,low)
   }
   if(zone===2)moon(c,q,h,t,R,low);
   if(zone===3&&!q.done)ember(c,q,h,t,R,low);
   c.restore();
   burst(c,x,y,q.flash,tones[zone],low)
  }
  if(zone===2)mirror(c,s,h,t,R,low);
  if(s.cleared||h.done){
   burst(c,0,0,h.flash,gold,low);
   if(!low)tracers(c,10,t*2,skies[zone],65)
  }
  c.restore()
 }
 function gate(c,s,t,X,Y,z,low){
  const q=s.door;
  if(!q)return;
  const unit=q.r*z/2.3,col=tones[q.zone],blue=skies[q.zone];
  c.save();c.translate(X(q),Y(q));c.scale(unit,unit);c.lineJoin=c.lineCap='round';
  bloom(c,0,0,3.52,blue,.83);
  oval(c,0,1.69,2.01,.4,'#02234268',blue,.05);
  oval(c,0,1.71,1.43,.23,blue+'46',ivory,.04);
  const brass=metal(c,-1.8,0,1.8,0,'#663e36',ivory,col,'#c88144',ivory,'#703c2e');
  c.beginPath();c.moveTo(-1.31,1.62);c.lineTo(-1.31,-.45);
  c.bezierCurveTo(-1.31,-1.35,-.41,-1.67,0,-2.12);
  c.bezierCurveTo(.41,-1.67,1.31,-1.35,1.31,-.45);c.lineTo(1.31,1.62);
  fill(c,metal(c,0,-2,0,1.6,'#062c54cc',blue+'68','#65fff4a2'));
  stroke(c,'#143550',.424);stroke(c,brass,.32);stroke(c,ivory,.045);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   for(let i=0;i<3;i++)oval(c,1.31,1.52-i*.18,.45-i*.06,.14,brass,col);
   c.translate(1.31,-.42);
   jewel(c,0,0,.34,blue);c.rotate(-1.08);petal(c,1.1,.25,-.075,brass,ivory);
   c.restore()
  }
  jewel(c,0,-2.12,.38,col);
  if(!low){
   for(let i=0;i<4;i++){
    const a=i*PI/2+t*.37;
    arc(c,1.01,ivory+'af',.024,a,a+1.19);
    dot(c,1.01*cos(a),1.01*sin(a),.068,ivory)
   }
  }
  if(!low)tracers(c,2.48,t,blue,21);
  c.translate(0,.22*sin(t*2.46));
  bloom(c,0,0,1.65,blue);
  jewel(c,0,0,.89,col);gleam(c,0,0,.57+.22*sin(t*4));
  c.restore()
 }
 return {draw,gate}
})();
