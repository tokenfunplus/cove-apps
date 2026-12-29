'use strict';
const Vision=(()=>{
 const canvas=document.getElementById('ocean'),c=canvas.getContext('2d',{alpha:false});
 const pi=Math.PI,T=2*pi,{sin,cos,max,min,abs,hypot}=Math;
 const cyan='#7bfde2',amber='#ffe59b',pink='#ff667f';
 const hue=k=>Fauna.colors[k]||window.Bestiary?.[k]?.color||cyan;
 const wrap=a=>((a%1)+1)%1;
 let W,H,D,U,cam,particles=[],marks=[],rings=[],trail=[],last=-1,low=false,shade;
 let stick=null,wake=[],mouth=[],nowFrame=0,close=false,hide=false;
 function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight;D=min(2,devicePixelRatio,Math.sqrt(3456000/(W*H)));
  canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);U=max(.68,min(1.48,min(W,H)/670));
  shade=c.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#001325b5');shade.addColorStop(.21,'#00132500');shade.addColorStop(.84,'#00132500');shade.addColorStop(1,'#0008177a')
 }
 const glows=new Map()
 function glow(x,y,r,color,alpha=.55){
  if(r<=0)return
  let b=glows.get(color)
  if(!b){
   b=document.createElement('canvas');b.width=b.height=96
   const g=b.getContext('2d'),m=g.createRadialGradient(48,48,0,48,48,48)
   m.addColorStop(0,color+'e0');m.addColorStop(.24,color+'86');m.addColorStop(.6,color+'28');m.addColorStop(1,color+'00')
   g.fillStyle=m;g.fillRect(0,0,96,96);glows.set(color,b)
  }
  let a=c.globalAlpha;c.globalAlpha*=alpha;c.drawImage(b,x-r,y-r,r*2,r*2);c.globalAlpha=a
 }
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=color;c.fill()}
 function ring(x,y,r,color,w=1,a=0,b=T){c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 function line(x,y,u,v,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function spark(x,y,r,color){
  c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();
  for(let i=0;i<4;i++){c.moveTo(0,0);c.lineTo(-.18*r,0);c.quadraticCurveTo(0,.12*r,0,r);c.quadraticCurveTo(0,.11*r,.18*r,0);c.rotate(pi/2)}
  c.fill();c.restore()
 }
 function beast(ctx,k,r,t,props){
  ctx.save()
  if(k<=18)Fauna.draw(ctx,k,r,t,props)
  else window.Bestiary[k].draw(ctx,r,t,props)
  ctx.restore()
 }
 function bubble(x,y,r){
  glow(x,y,r*1.13,'#94eeee',.13);ring(x,y,r,'#aceaed77',.8);
  ring(x,y,r*.86,'#edffffc0',max(.8,r*.1),3.66,4.43);ring(x,y,r*.91,'#c4ffff84',1,1,2)
 }
 function home(t,m){
  const tall=W/H<.87,r=tall?min(W*.167,H*.107):min(W*.105,H*.171),x=W*(tall?.56:.733)+r*.14*cos(t*.61),y=H*(tall?.292:.474)+r*.10*sin(t*.77);
  Water.draw(c,W,H,45*cos(.08*t),90*sin(.06*t),1,t,0,low?.6:1,true);
  c.fillStyle='#01152132';c.fillRect(0,0,W,H)
  for(let k=0;k<38;k++){
   let a=k*3.51,q=r*(1.4+(k%19)*.177),u=x+q*cos(a+t*.065),v=y+q*.79*sin(a+t*.065)
   c.globalAlpha=.4+.17*sin(a+t*.92);
   if(k%4===0)bubble(u,v,r*(.033+.06*(k%7)/6));
   else{glow(u,v,r*.159,k%3?cyan:amber,.86);dot(u,v,1+(k%4)*.42,'#faffd8')}
  }
  c.globalAlpha=1;
  const bodies=tall?[[4,.123,.165,.31,2.6],[2,.86,.127,.245,2.86],[3,.9,.419,.29,3.52],[1,.12,.431,.24,-.9]]:[[9,.53,.133,.32,.42],[4,.938,.296,.43,2.69],[5,.878,.734,.32,3.4],[2,.602,.795,.301,-.72],[3,.433,.666,.225,-.31],[1,.828,.186,.18,2.9],[1,.918,.58,.13,3.34],[6,.301,.112,.205,.3]];
  for(const [k,ax,ay,s,b] of bodies){
    c.save();c.translate(W*ax+sin(t*.33+ay*8)*r*.17,H*ay+cos(t*.69+ax*21)*r*.14)
    c.rotate(b+sin(t*.72+k)*.18);beast(c,k,r*s,t,{seed:ax*24,speed:.36,detail:true});c.restore()
  }
  glow(x,y,r*3,'#51ffe0',.23)
  for(let i=0;i<2;i++)spark(x+r*(1.08+i*.22),y-r*(.21+.07*i),r*(.092+.027*cos(t*2+i)),i?cyan:amber)
  c.save();c.translate(x,y);c.rotate(-.22+.1*sin(t*.72))
  beast(c,0,r,t,{seed:4,speed:.56,aim:sin(t*.73),turn:.21*cos(t*.73),lag:.23*cos(t*.73-.69),detail:true,stage:6,genes:{fin:2,lure:1,shell:1,heal:2,pulse:1}});c.restore()
  const g=tall?c.createLinearGradient(0,H*.36,0,H*.86):c.createLinearGradient(0,0,W*.61,0)
  g.addColorStop(0,tall?'#00122200':'#011325c0');g.addColorStop(.62,tall?'#041628cd':'#0116285f');g.addColorStop(1,tall?'#02141fe8':'#02122200')
  c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle=shade;c.fillRect(0,0,W,H)
 }
 function reset(s){cam={x:s.p.x,y:s.p.y,z:U/Sea.scale(s)*1.07};particles=[];marks=[];rings=[];trail=[];wake=[];mouth=[];last=-1}
 function fx(name,e,score,s){
  const npc=name==='hunt'||name==='graze',special=['spark','site','adapt','unlock'].includes(name)
  const color=special?['#80fff6','#fff4cd','#56ffc2','#ff7d81','#dce1ff','#ffc980','#ffc850','#ff85c5'][e.kind??1]:name==='hurt'||name==='death'?pink:name==='eat'?(e.rare?amber:cyan):name==='shield'||e.boss?amber:hue(e.k||0);
  if(npc||name==='bite'||name==='eat'||name==='spark'||(name==='shield'&&!e.k)){
   mouth.push({owner:npc?score:s.p,phase:e.swim||0,t:0,k:e.k||0,r:e.r,x:e.x,y:e.y,a:e.a||0,color,seed:e.seed||1,boss:e.boss})
   if(mouth.length>26)mouth.shift()
  }
  const u=Sea.scale(s),big=special||['death','evolve','shield','hurt','clear'].includes(name);
  if(big||name==='flicker'||name==='bite'||name==='hunt'||name==='eat'||name==='dash'){
   for(let i=0;i<(big?25:name==='bite'?14:5);i++){
    const a=Math.random()*T,d=(big?168:96)*u*Math.random(),life=.28+Math.random()*.38
    particles.push({x:e.x,y:e.y,vx:d*cos(a),vy:d*sin(a),t:life,l:life,col:color,r:1+Math.random()*2})
   }
   if(particles.length>220)particles.splice(0,particles.length-220)
   if(name!=='eat')rings.push({x:e.x,y:e.y,col:color,t:0,r:big?92:38})
  }
  if((name==='eat'||name==='bite')&&score&&(name==='bite'||e.rare||s.combo%6===0))marks.push({x:e.x,y:e.y,t:0,col:color,text:'+'+score})
 }
 function halo(e,x,y,r,t){
  c.save();c.translate(x,y);let k=e.k,a=e.seed+t*.21,size=r;
  if(k===1){
   glow(0,0,r*1.2,'#43ccff',.36)
   for(let i=0;i<9;i++){
    c.rotate(i*.22+.73+t*.12);c.beginPath()
    c.moveTo(-.1*r,0);c.bezierCurveTo(r*.34,-.32*r,r*1.24,-.15*r,1.03*r,r*.61)
    c.strokeStyle=i%2?'#abffff56':'#66ceff52';c.lineWidth=1.4;c.stroke()
   }
   bubble(0,0,r*.12)
  }else{
   let col=k===0?'#40f2a0':'#de6dff';
   glow(0,0,r*1.7,col,.24)
   for(let j=0;j<16;j++){
    let b=a+j*2.4,rr=r*(.12+.046*j),u=cos(b)*rr,v=sin(b)*rr;
    if(k===0){
     c.save();c.translate(u,v);c.rotate(b+.15*sin(t+j))
     let l=r*(.32+.16*cos(j)),g=c.createLinearGradient(0,0,l,0)
     g.addColorStop(0,'#00947308');g.addColorStop(1,'#60f3b377')
     c.beginPath();c.moveTo(-.36*l,0);c.quadraticCurveTo(.3*l,-.38*l,l,0);c.quadraticCurveTo(.44*l,.5*l,-.36*l,0)
     c.fillStyle=g;c.fill();line(0,0,.89*l,0,'#8effbd6a');c.restore()
    }else{
     const sr=r*(.13+.068*sin(b+t));
     glow(u,v,sr*3,col,.42);ring(u,v,sr,'#f982ff69');dot(u,v,sr*.37,'#fc86fbcb')
    }
   }
   c.setLineDash([2,7]);ring(0,0,r*.94,col+'8c',1.3);c.setLineDash([])
  }
  c.restore()
 }
 function drawGame(t,s,dt,frozen){
  const p=s.p,b=s.apex,unit=Sea.scale(s);
  const target=U/unit*(W/H<.83?1.24:1.34)*(b?.645:s.race?.68:1)*(close?(b?1.14:1.55):1)*(1+Math.min(1,s.xp/Sea.needed(s))*.041);
  const velocity=hypot(p.vx,p.vy)/unit;
  if(!cam)reset(s)
  const ease=frozen?0:1-Math.exp(-dt*6.2);
  // Keep the outer shield and player in view as they circle one another.
  const aim=b||s.race?.gates[s.race.index];
  const range=aim?max(.001,Sea.dist(aim,p)):0;
  const bias=aim?min(b?.245:.26,min(W,H)*.152/(range*target)):0;
  cam.z+=(target-cam.z)*ease;
  cam.x+=(p.x+(aim?(aim.x-p.x)*bias:0)+p.vx*.105-cam.x)*ease;
  cam.y+=(p.y+(aim?(aim.y-p.y)*bias:0)+p.vy*.105-cam.y)*ease;
  if(s.shrine){
   cam.x=cam.y=0;
   cam.z=min(W*.46,H*.395)/s.shrine.radius
  }
  const reach=(s.shrine?Sanctuaries.reach(s):Sea.reach(s));
  const z=cam.z,offx=W*.5-cam.x*z,offy=H*.5-cam.y*z,X=e=>e.x*z+offx,Y=e=>e.y*z+offy,px=X(p),py=Y(p),R=p.r*z;
  Water.draw(c,W,H,cam.x,cam.y,z,t,s.region,low?.5:1,false,s.race?1:s.inlet||0,{
   x:px,y:py,r:R,dash:p.dash,wave:s.wave,wx:s.wx*z+offx,wy:s.wy*z+offy,reach:reach*z
  },s.shrine);
  c.fillStyle='#03102225';c.fillRect(0,0,W,H)
  for(const h of s.terrain)if(abs(X(h)-W*.5)<W*.5+h.r*z*1.4&&abs(Y(h)-H*.5)<H*.5+h.r*z*1.4)halo(h,X(h),Y(h),h.r*z,t)
  if(s.shrine){
   for(const f of s.shrine.residents){
    const x=X(f),y=Y(f),a=f.heading;
    c.save();c.translate(x,y);c.rotate(a);
    c.globalAlpha=.8;glow(0,0,R*1.8,hue(f.k),.53);
    beast(c,f.k,R*.72,t,{phase:t*3.8+f.k+f.visit*1.8,turn:.3*sin(f.k+t*2),seed:f.k,speed:f.visit?.9:.5,detail:!low});
    if(f.flash)ring(0,0,R*(2-f.flash),'#ffe195',1.5);
    c.restore()
   }
   ShrineArt.draw(c,s,t,W,H,X,Y,z,low);
  }else if(s.race){
   // Pass the course banks in shallow parallax. These small spectators
   // stay behind the route and never enter the collision simulation.
   if(!low){
    const route=s.race.gates;
    for(let i=0;i<route.length;i+=2){
     const q=route[i],side=i%4?-1:1;
     const x=X(q)+R*(4+sin(t*.34+i)*3),y=Y(q)+R*side*10;
     if(x<-R*8||y<-R*5||x>W+R*8||y>H+R*5)continue;
     const k=[2,3,7,13][s.zone];
     c.save();c.globalAlpha=.32;
     for(let n=0;n<4;n++){
      const phase=t*3.68+n;
      c.save();c.translate(x+side*(2*n+.75*sin(phase*.34))*R,y+(1.3*sin(n*3.8)+.44*cos(phase*.42))*R);
      c.rotate((side>0?pi:0)+.12*cos(phase*.4));
      beast(c,k,R*(.6+.19*cos(n)),t,{phase,speed:.4,turn:.11*sin(phase*.3),seed:n,detail:false});
      c.restore()
     }
     c.restore()
    }
   }
   Currents.draw(c,s,t,W,H,X,Y,z,low);
   const ghost=!s.race.hideGhost&&Tides.ghost(s);
   if(ghost&&Sea.dist(ghost,p)>p.r*.65){
    c.save();c.translate(X(ghost),Y(ghost));c.rotate(ghost.a);
    c.globalAlpha=.39;c.globalCompositeOperation='lighter';
    beast(c,0,R,t,{speed:.85,phase:s.age*7,stage:s.stage,genes:s.genes,detail:false,seed:4});
    c.restore()
   }
  }else{
   Benthos.draw(c,s,t,W,H,X,Y,z,low);
   Landmarks.draw(c,s,t,W,H,X,Y,z,hide);
   if(s.door&&abs(X(s.door)-W*.5)<W*.5+R*5&&abs(Y(s.door)-H*.5)<H*.5+R*5)ShrineArt.gate(c,s,t,X,Y,z,low);
  }
  for(const v of s.food){
   let x=X(v),y=Y(v);if(x< -15||x>W+15||y< -15||y>H+15||v.gone)continue;
   let r=max(2.4,v.r*z)*(1+.12*sin(v.seed*4+t*3)),col=v.rare?amber:v.seed%3<1?'#b6ff86':cyan;
   glow(x,y,r*3.6,col,.72);dot(x,y,r,col);dot(x-r*.27,y-r*.3,r*.54,'#fff');
   if(v.rare)spark(x,y,r*1.93,'#fffbcc')
  }
  for(const e of s.shots){let x=X(e),y=Y(e);glow(x,y,e.r*z*3,pink);dot(x,y,e.r*z,pink);dot(x,y,e.r*z*.48,'#ffe8e9')}
  if(b){
   Guardian.draw(c,s,X,Y,z,low);
   let x=X(b),y=Y(b),r=b.r*z
   if(b.nodes.length){
    ring(x,y,r+R*2.4,'#ffdb864f',1.4);if(b.guard)ring(x,y,r+R*2.4,'#ffdf9a',2,-pi/2,-pi/2+T*(1-b.guard/(2.2+s.zone*.16)))
    for(const n of b.nodes){
     let u=X(n),v=Y(n),rr=R*.5;c.globalAlpha=b.guard?.32:1;
     line(x,y,u,v,'#ffe08045',1.8);glow(u,v,rr*3,'#ffb028',.8);dot(u,v,rr,'#ffb937');dot(u,v,rr*.66,'#fff9bc')
     ring(u,v,rr*1.36,amber,1.4);spark(u,v,rr*1.75,'#fff');c.globalAlpha=1
    }
   }else {glow(x,y,r*2.1,amber);ring(x,y,r*1.17,amber,2.8,-pi/2,T*b.open/10-pi/2)}
  }
  for(const e of b?[...s.life,b]:s.life){
   const x=X(e),y=Y(e),r=e.r*z;
   if(e.gone||x< -3*r||x>W+3*r||y< -3*r||y>H+3*r)continue;
   const edible=Sea.canEat(s,e)||e.boss&&!e.nodes.length,near=hypot(x-px,y-py)<R*10;
   if(e.cast>0&&!e.boss){
    c.save();c.translate(x,y);c.rotate(e.lockAngle??e.a)
    const len=min(W,H)*.47;
    c.fillStyle='#ff375226';c.beginPath();c.moveTo(0,0);c.lineTo(len,-r*.68);c.lineTo(len,r*.68);c.closePath();c.fill();
    c.setLineDash([6,7]);line(0,0,len,0,'#ff8892c5',1.7);
    c.restore()
   }
   // Displaced water curls in opposite directions at the tips of the fins.
   if(!low&&r>12&&!e.stun&&(e.drift>.27||e.lunge>.05||e.chase)){
    c.save();c.translate(x,y);c.rotate(e.a);c.globalAlpha=.14+.16*(e.lunge||0);
    for(let i of [-1,1]){
     c.beginPath();c.moveTo(.2*r,.82*r*i);
     const curl=r*.33*sin((e.swim||0)-.9*i),reach=r*(1.55+1.25*(e.lunge||0));
     c.quadraticCurveTo(-r*.87,i*.98*r+curl*.25,-reach,i*r*1.2+curl+e.turn*r*.59);
     c.lineWidth=1;c.strokeStyle=hue(e.k);c.stroke()
    }
    c.restore()
   }
   c.save();c.translate(x,y);c.rotate(e.a)
   if(e.flash)ring(0,0,r*(1+8*(.55-e.flash)),'#ffcb5d9c',2); if(e.trait==='cloak'&&e.faded)c.globalAlpha=.27
   const duration=e.boss?1.05:((window.Bestiary[e.k]?.base??e.k)===12?.86:.68);
   const coil=e.cast>0?sin(pi*.5*(1-e.cast/duration)):e.charge||0;
   const flex=e.burst>0?min(1,e.burst*8):e.lunge||0;
   c.scale(1-.16*coil+.14*flex,1+.13*coil-.09*flex);
   beast(c,e.k,r,t,{aim:e.gaze,charge:coil,lunge:flex,gulp:e.gulp>0?1-e.gulp/.6:0,phase:e.swim,lag:e.finLag,hurt:e.hurt*2,bite:e.bite*4,speed:e.cast?.1:e.burst>0?1:e.stun?.06:(e.drift??.45),turn:e.turn||0,seed:e.seed,detail:!low&&r>13||e.boss});c.restore()
   if(e.chase&&!edible&&!e.stun)glow(x,y,r*1.71,pink,.18);
   if(e.trait==='drain'&&!edible&&near){let m=wrap(t);ring(x,y,r*(1+2.45*(1-m)),'#fa90c046',1)}
   if(e.stun){bubble(x,y,r*1.25);ring(x,y,r*1.21,'#ceffffdc',1.5,.3,2.2)}
   if(e.boss||near&&!edible||edible&&near&&(s.age<25||hypot(x-px,y-py)<R*6)){
    let col=edible?cyan:Sea.poisonous(e)?'#f0a6ff':pink;
    let cy=y-r*1.23-5;
    if(!edible){
     c.beginPath();c.moveTo(x-4,cy-3);c.lineTo(x,cy+2);c.lineTo(x+4,cy-3);c.strokeStyle=col;c.lineWidth=2.55;c.stroke();
     if(e.chase||e.cast>0||hypot(x-px,y-py)<R*5.6)ring(x,y,r*1.14,col+'88',1.4)
    }else if(e.boss){spark(x,cy,8,amber)}else{dot(x,cy,2.6,col)}
   }
  }
  if(!s.race&&!s.shrine)Rescue.draw(c,s,t,W,H,X,Y,z,low);
  if(s.friend){
   const f=s.friend,x=X(f),y=Y(f),clr=hue(f.k);
   c.save();
   if(f.glow>0){
    c.globalAlpha=f.glow;line(x,y,px,py,'#acfdf4ba',2);
    ring(x,y,(1.9-f.glow)*R,clr,1.8);c.globalAlpha=1
   }
   glow(x,y,1.72*R,clr,.4+.4*f.glow);c.translate(x,y);c.rotate(f.a);
   beast(c,f.k,R*.61,t,{phase:f.phase,turn:f.turn,seed:f.k,speed:.7,detail:!low});
   c.restore();spark(x,y-R*.91,4.9,f.crown?amber:cyan);
   if(f.crown&&!low)for(let i=0;i<3;i++)spark(x+cos(2.094*i+t)*R,y+sin(2.094*i+t)*R,R*.15,amber)
  }
  if(!frozen){
   if(p.dash&&s.age!==last)trail.push({x:p.x,y:p.y,t:0,a:p.a});last=s.age
   for(const q of [...trail,...rings,...marks])q.t+=dt;
   trail=trail.filter(q=>q.t<.32);rings=rings.filter(q=>q.t<.56);marks=marks.filter(q=>q.t<.82)
  }
  for(const q of trail)glow(X(q),Y(q),R*1.45,cyan,.68*(1-q.t/.32))
  if(s.wave>0){
   const k=1-s.wave/.72,x=s.wx*z+offx,y=s.wy*z+offy,l=reach*z*(1-(1-k)**3)
   c.save();c.globalAlpha=1-k;ring(x,y,l,'#a4fbff',2);ring(x,y,l*.89,'#7bfaff',1);glow(x,y,l*1.4,'#32bbfe',.48);c.restore()
  }
  if(!s.dead){
   nowFrame+=dt;
   if(!frozen&&velocity>50&&nowFrame>.024){
    nowFrame=0;
    for(let side of [-1,1]){
     let a=p.a-Math.PI,bn=a+side*.55,r=p.r*.94;
     wake.push({x:p.x+r*cos(bn),y:p.y+r*sin(bn),a:bn,side,t:0,r:p.dash?1.36:.82})
    }
   }
   if(!frozen)for(let q of wake){q.t+=dt;q.x+=dt*p.r*cos(q.a)*2;q.y+=dt*p.r*sin(q.a)*2}
   wake=wake.filter(q=>q.t<.56)
   for(let i=2;i<wake.length;i++){
    let v=wake[i],u=wake[i-2],alpha=1-v.t/.56;
    if(hypot(v.x-u.x,v.y-u.y)>R*2/z)continue;
    let wave=sin(v.t*7)*R*.2*v.side;
    c.globalAlpha=alpha*.37;
    line(X(u)+wave,Y(u)-wave,X(v)+wave,Y(v)-wave,'#99fdfd',v.r*alpha*1.8);
    if(i%7===1)bubble(X(v),Y(v),R*(1-alpha)*.125)
   }
   c.globalAlpha=1;
// Project a captured body along a curved intake path relative to the moving jaw.
   for(const m of mouth){
    if(!frozen)m.t+=dt;
    const a=min(1,m.t/(m.boss?.56:m.k?.35:.225)),suck=1-(1-a)**2;
    if(a>=1||m.owner.gone){m.gone=true;continue}
    const actor=m.owner,r=actor.r*z,ox=X(actor),oy=Y(actor),angle=actor.a;
    if(ox<-4*r||oy<-4*r||ox>W+4*r||oy>H+4*r)continue;
    const reach=r*(1.13-.76*a*a),jawX=ox+cos(angle)*reach,jawY=oy+sin(angle)*reach;
    const curl=sin(pi*a)*(m.seed%2-1)*r*.55;
    const x=X(m)*(1-suck)+jawX*suck+sin(angle)*curl;
    const y=Y(m)*(1-suck)+jawY*suck-cos(angle)*curl;
    c.globalAlpha=1-a**3;
    if(m.k){
     if(!low){
      for(const side of [-1,1]){
       const wide=side*r*(.27+.58*sin(pi*a)),dx=-sin(angle)*wide,dy=cos(angle)*wide;
       c.beginPath();c.moveTo(x+dx,y+dy);c.quadraticCurveTo((x+jawX)*.5+dx*1.2,(y+jawY)*.5+dy*1.2,jawX,jawY);
       c.strokeStyle=m.color+'8a';c.lineWidth=1.14;c.stroke()
      }
     }
     if(a<.88){
      c.save();c.translate(x,y);
      c.rotate(m.a+Sea.turn(m.a,angle+pi)*suck);
      c.scale(1+.21*sin(pi*a),1-.64*suck);
      beast(c,m.k,m.r*z*(1-a**1.54),t,{phase:m.phase+a*4,detail:false,speed:.93,turn:.64*sin(a*pi),seed:m.seed});c.restore()
     }
     if(a>.22&&a<.9){
       const reach=.74*r,dir=angle+pi;
       for(let j=0;j<4;j++){
        const q=dir+sin(j*4.8+m.seed+a*5)*1.07;
        dot(jawX+cos(q)*reach*(a-.2),jawY+sin(q)*reach*(a-.2),1.1,m.color)
       }
     }
    }
    glow(x,y,max(7,m.r*z*.91)*(1+a),m.color,.43+a*.54)
    dot(x,y,max(1.4,min(r*.35,m.r*z)*(1-a)),'#fffde2')
   }

   mouth=mouth.filter(m=>!m.gone);c.globalAlpha=1
   c.save();c.translate(px,py);
   glow(0,0,R*2.25,cyan,.38);if(p.inv>0||s.hidden){bubble(0,0,R*1.38);ring(0,0,R*1.38,s.hidden?'#85ffafac':'#b1ffffa9',1.5)}
   c.rotate(p.a);let swell=Math.sin(p.bite/.245*pi)*(p.meal||0);c.scale(1+.13*swell,1+.22*swell);beast(c,0,R,t,{adaptation:s.voyage?.mods,aim:p.gaze,gulp:p.gulp>0?1-p.gulp/.6:0,lunge:p.dash>0?min(1,p.dash*10):0,phase:p.swim??0,lag:p.finLag,speed:min(1,hypot(p.vx,p.vy)/unit/215),stage:s.stage,genes:s.genes,seed:4,turn:p.turn||0,detail:true,bite:p.bite*4.5,hurt:p.hurt*2.1})
   c.restore()
   if(s.age<4&&!s.race&&!s.shrine){ring(px,py,R*(1.58+.12*sin(t*4)),cyan+'99');spark(px,py-R*2.2,6,cyan)}
  }
  for(const v of particles){
   if(!frozen){v.t-=dt;v.x+=v.vx*dt;v.y+=v.vy*dt;v.vx*=.94;v.vy*=.94}
   if(v.t>0){c.globalAlpha=v.t/v.l;dot(X(v),Y(v),v.r*U,v.col)}
  }
  particles=particles.filter(v=>v.t>0)
  for(const q of rings){c.globalAlpha=max(0,1-q.t/.56);ring(X(q),Y(q),q.r*U*Math.sqrt(q.t/.56),q.col,1.8)}
  c.textAlign='center';c.font='600 '+max(12,14*U)+'px ui-rounded, system-ui';
  for(const m of marks){c.globalAlpha=min(1,(.82-m.t)*2.3);c.fillStyle=m.col;c.fillText(m.text,X(m),Y(m)-m.t*46-R)}
  c.globalAlpha=1;c.fillStyle=shade;c.fillRect(0,0,W,H);
  if(b&&!s.dead)Guardian.cue(c,s,px,py,R);
  if(p.hurt>0||p.hp<31){
   const g=c.createRadialGradient(px,py,0,px,py,max(W,H)*.64);
   g.addColorStop(.44,'#ff223300');g.addColorStop(1,'#ff2244');c.globalAlpha=.86*p.hurt+(p.hp<31?.23+.08*sin(t*5):0);c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=1
  }
  if(b){
    let x=X(b),y=Y(b);
    if(x<35||x>W-35||y<90||y>H-50){
     let a=Math.atan2(y-py,x-px),k=min((W*.5-29)/abs(cos(a)),(H*.5-76)/abs(sin(a)))
     c.save();c.translate(W/2+cos(a)*k,H/2+sin(a)*k);c.rotate(a);
     c.fillStyle=amber;c.beginPath();c.moveTo(11,0);c.lineTo(-6,-8);c.lineTo(-2,0);c.lineTo(-6,8);c.fill();c.restore()
    }
  }
  if(!b&&s.voyage&&!hide&&!s.dead&&!s.cleared){
   const v=s.voyage,q=v.sites[v.selected],target=Voyage.task(q,p);
   if(target&&v.trace>0){
    const x=X(target),y=Y(target),dx=x-px,dy=y-py;
    const ax=dx<0?px-30:W-px-30,ay=dy<0?py-98:H-py-107;
    const length=min(ax/(abs(dx)+.001),ay/(abs(dy)+.001));
    if(length>0&&length<1){
     c.save();c.translate(px+dx*length,py+dy*length);c.rotate(Math.atan2(dy,dx));
     c.globalAlpha=min(1,v.trace*2);glow(0,0,33,amber);
     c.fillStyle=amber;c.beginPath();c.moveTo(10,0);c.lineTo(-4,-6);c.lineTo(-1,0);c.lineTo(-4,6);c.fill();
     ring(0,0,13+sin(t*5),amber,1.3);c.restore()
    }
   }
  }
  if(s.race)Currents.pointer(c,s,t,W,H,X,Y,z,low);
  if(stick){let {x,y,dx,dy}=stick;dot(x,y,44,'#00233252');ring(x,y,44,'#c5fff896',1);dot(x+dx*30,y+dy*30,17,'#e5ffffa9')}
 }
 function frame(t,s,dt,freeze,quality,zoomed=false,hidden=false){
  close=zoomed;hide=hidden
  if(!W||W!==canvas.clientWidth||H!==canvas.clientHeight)resize()
  c.setTransform(D,0,0,D,0,0);low=quality
  if(!s)home(t);else drawGame(t,s,dt,freeze)
 }
 function focus(p){return {x:W*.5+(p.x-cam.x)*cam.z,y:H*.5+(p.y-cam.y)*cam.z}}
 return {frame,beast,reset,hue,fx,resize,focus,stick:v=>stick=v}
})();
