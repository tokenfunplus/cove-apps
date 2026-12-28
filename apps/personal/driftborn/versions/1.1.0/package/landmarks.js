'use strict';
const Landmarks=(()=>{
 const {sin,cos,PI,abs,min,max}=Math,orbit=2*PI;
 const themes=[['#ffbf83','#e08274'],['#abffe6','#27b890'],['#ffd9fe','#d663ff'],['#ffe385','#ff684f']];
 function fill(c,f,s,w=.029){c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 function line(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function disc(c,x,y,r,f,s,w){c.beginPath();c.arc(x,y,r,0,orbit);fill(c,f,s,w)}
 function arc(c,x,y,r,a,b,col,w){c.beginPath();c.arc(x,y,r,a,b);line(c,col,w)}
 function light(c,x,y,r,col,opacity){
  const a=c.globalAlpha;c.globalAlpha*=opacity;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'ee');g.addColorStop(.35,col+'75');g.addColorStop(1,col+'00');disc(c,x,y,r,g);c.globalAlpha=a
 }
 function lens(c,x,y,r,h){
  const g=c.createRadialGradient(x-r*.38,y-r*.44,r*.08,x,y,r);
  g.addColorStop(0,'#fff');g.addColorStop(.22,'#fff9c3');g.addColorStop(.5,h);g.addColorStop(.76,'#915796');g.addColorStop(.94,'#ffe2f5');g.addColorStop(1,'#d5f6ff');
  disc(c,x,y,r,g,'#fffbe8',r*.058);disc(c,x-r*.4,y-r*.5,r*.14,'#ffffff')
 }
 function flare(c,x,y,r,a){
   c.save();c.translate(x,y);c.rotate(a);
   c.beginPath();c.moveTo(0,-r);
   for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,r,0);c.rotate(PI/2)}
   fill(c,'#fffce7');c.restore()
 }
 function shell(c,q,t,col,accent){
   c.save();c.translate(0,.25+.09*sin(t*1.77));c.rotate(.084*cos(t*1.16));
   const open=q.lit?.98:.38+sin(t*1.9)*.08;
   for(const s of [-1,1]){
    c.save();c.translate(0,-.46);c.scale(1,s*(s===1?.45:open));
    for(let j=-6;j<=6;j++){
     c.save();c.rotate(j*.203);
     const l=2.07-.014*j*j;
     c.beginPath();c.moveTo(0,-.03);c.bezierCurveTo(-.14,.48,-.42,l+.01,0,l);
     c.bezierCurveTo(.43,l+.01,.21,.7,0,-.03);
     const g=c.createLinearGradient(-.23,0,.21,0);g.addColorStop(0,'#483047');g.addColorStop(.35,accent);g.addColorStop(.55,col);g.addColorStop(.75,accent);g.addColorStop(1,'#58295c');
     fill(c,g,col,.025);arc(c,0,l-.155,.147,0,PI,col,.046);
     for(let k=0;k<4;k++)disc(c,.04,l-.3-.18*k,.026,'#fffbcb');
     c.restore()
    }
    c.restore()
   }
   c.restore();light(c,0,0,1.72,accent,.74);
   if(!q.lit){lens(c,0,-.2,.66,col);flare(c,-.19,-.45,.44,t*.4)}
   for(let i=0;i<3;i++){
     const a=(t*.56+i/3)%1;c.save();c.globalAlpha*=1-a;
     arc(c,0,0,1.6+a*1.34,-.5,orbit-.5,col,.036);c.restore()
   }
 }
 function quartz(c,m,t,h,col){
   c.save();c.rotate(m.a+sin(t)*.08);c.translate(0,sin(t*1.4)*.14)
   for(const sign of [-1,1]){
    c.beginPath();c.moveTo(0,-1.51);c.lineTo(sign*.83,-.1);c.lineTo(0,1.51);c.closePath();fill(c,sign===1?'#34264dde':col,h,.05);
    c.beginPath();c.moveTo(0,-1.51);c.lineTo(sign*.28,0);c.lineTo(0,1.51);fill(c,sign===1?col:h);
    c.beginPath();c.moveTo(sign*.83,-.1);c.lineTo(0,-.48);c.lineTo(0,.48);c.closePath();fill(c,h+'77','#fff5e8',.021)
   }
   lens(c,0,0,.265,h);flare(c,0,0,.46,t*.5);c.restore()
 }
 function gate(c,m,q,t,h,col,live){
  c.save();c.rotate(q.dir+.12*sin(t+m.index));c.scale(.66,1);
  const a=t*.7*(1+q.id*.03),r=1.38+.086*sin(3*t+m.index);
  c.globalAlpha*=live?1:.58;
  arc(c,0,0,r,0,orbit,'#452849',.21);arc(c,0,0,r,0,orbit,col,.137);arc(c,0,0,r,0,orbit,h,.065);
  arc(c,0,0,r*.79,a,a+PI*1.61,'#ffefae',.035);
  for(let n=0;n<15;n++){
   const phi=n*orbit/15+a,d=r+.02*sin(n+t);
   if(n%3===0)lens(c,d*cos(phi),d*sin(phi),.131,h);
   else disc(c,d*cos(phi),d*sin(phi),.048,'#fff8d8')
  }
  c.restore()
 }
 function wisp(c,m,t,h,col){
  c.save();c.rotate(m.a+.63*t+PI/2);c.beginPath();c.moveTo(0,0);
  c.quadraticCurveTo(-.5,.35,-1.45,-.085);c.quadraticCurveTo(-.6,0,0,-.15);fill(c,col+'db',h);
  for(let n=0;n<2;n++){c.beginPath();c.ellipse(-.18,(n-.5)*.46,.49,.145,(n-.5)*(-1+.5*sin(13*t)),0,orbit);fill(c,h+'8a','#fffbeba3')}
  lens(c,0,0,.32,h);c.restore()
 }
 function draw(c,s,t,W,H,X,Y,z,hide){
  const v=s.voyage;if(!v||s.apex||s.dead||s.cleared)return
  const [h,col]=themes[s.zone];
  for(const q of v.sites){
   if(q.done&&s.age-q.time>2.3)continue;
   const selected=q.id%3===v.selected,unit=z*q.unit;
   if(X(q)<-unit*16||Y(q)<-unit*16||X(q)>W+unit*16||Y(q)>H+unit*16)continue;
   const active=Voyage.task(q,s.p);
   c.save();c.globalAlpha=q.done?max(0,1-(s.age-q.time)/2.3):selected?1:.74;
   if(q.type===1){
    c.save();c.translate(X(q),Y(q));c.scale(unit,unit);
    shell(c,q,t,h,col);c.restore()
   }else if(q.type===3){
    c.save();c.translate(X(q),Y(q));c.scale(unit,unit);light(c,0,0,4.55,col,.31);
    for(let j=0;j<11;j++){
      c.rotate(orbit/11);c.beginPath();c.ellipse(1.32,0,1.24,.36,.29+.2*sin(t*1.9+j),0,orbit);fill(c,col+'38',h+'90',.025);
      disc(c,2.5,.37,.058,h);
    }
    lens(c,0,0,.41,h);c.restore()
   }
   if((q.type===0||q.type===2)&&!hide){
    c.save();c.setLineDash([1.8,6]);c.lineDashOffset=-t*7;c.beginPath();
    for(const m of q.items)c.lineTo(X(m),Y(m));line(c,'#ffe9a9af',1.35);c.restore()
   }
   for(const m of q.items){
    if(m.taken||q.type===1&&!q.lit)continue
    c.save();c.translate(X(m),Y(m));c.scale(unit,unit);
    light(c,0,0,q.type===0||q.type===2?2.3:1.4,active===m?'#ffca58':col,active===m?.65:.28);
    switch(q.type){
     case 0:gate(c,m,q,t,h,col,active===m);break;
     case 1:lens(c,0,0,.45,h);flare(c,-.13,-.17,.275,t*.33);break;
     case 2:quartz(c,m,t,h,col);break;
     case 3:wisp(c,m,t,h,col);break;
    }
    c.restore()
   }
   if(selected&&active&&!hide){
    let x=X(active),y=Y(active),r=q.type===0||q.type===2?unit*1.6:active===q?unit*2.6:unit*.69;
    light(c,x,y-r-10,16,'#ffbf39',.62);
    flare(c,x,y-r-10,7+.82*cos(t*4),0);
    if(v.trace>0||Sea.dist(active,s.p)<s.p.r*16){
     c.save();c.globalAlpha*=.48;const a=Math.atan2(y-Y(s.p),x-X(s.p));
     const d=Math.hypot(y-Y(s.p),x-X(s.p));const start=s.p.r*z*2;
     for(let i=0;i<14;i++){
      const k=(i*.07143+t*.48)%1,l=start+(d-start-r)*k;
      if(l>=d-r||l<start)continue;
      disc(c,X(s.p)+cos(a)*l,Y(s.p)+sin(a)*l,1.45*sin(PI*k),'#ffe9a9')
     }
     c.restore()
    }
   }
   c.restore()
  }
 }
 return {draw}
})();
