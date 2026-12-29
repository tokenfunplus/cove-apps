'use strict';
Lex.benthosTip=[
 '脉冲让扇贝吐出珍珠，也能冷却热泉、重置冲刺。冲过沉船铜铃有食物掉落，击碎冰晶可重置脉冲。',
 'Pulse at a clam for pearls or at a vent to refresh your dash. Dash through wreck bells for food or through ice to refresh your pulse.',
 '貝にパルスで真珠を集め、熱水口にパルスでダッシュを回復。沈船の鐘にダッシュで餌を集め、氷を砕いてパルスを回復。',
 '조개에 파동을 쓰면 진주가 나오고, 열수구에 쓰면 돌진이 충전돼요. 난파선의 종에 돌진하면 먹이가 떨어지고, 얼음을 깨면 파동이 충전돼요.'
];

const Benthos=(()=>{
 const {PI,sin,cos,min,max,abs,exp}=Math,tau=2*PI;
 const clamp=x=>max(0,min(1,x));
 const pulseZone=z=>z===0||z===3;
 const active=s=>s.mode==='story'&&!s.apex&&!s.race&&!s.dead&&!s.cleared&&s.voyage?.zone===s.zone;

 // Try a few bearings to keep scenery clear of the relic paths and hazards.
 // No calls to Sea's random stream. Positions and spent sites travel with the dive.
 function scatter(s,bank,angle,range){
  const {p,voyage:v}=s,r=p.r;
  let best=null,margin=-Infinity;
  for(let i=0;i<16;i++){
   const a=angle+(i%2?1:-1)*Math.ceil(i/2)*PI/8;
   const q={x:p.x+r*range*cos(a),y:p.y+r*range*sin(a),r,phase:a+bank.nodes.length*2.37,bend:0};
   let room=3.7*r;
   for(const e of s.terrain)room=min(room,Sea.dist(q,e)-e.r);
   for(const e of bank.nodes)room=min(room,Sea.dist(q,e)-4*e.r);
   for(const site of v.sites){
    room=min(room,Sea.dist(q,site)-(site.type===1||site.type===3?5:1.5)*site.unit);
    for(const m of site.items)room=min(room,Sea.dist(q,m)-site.unit*1.5)
   }
   if(v.rescue?.zone===s.zone)room=min(room,Sea.dist(q,v.rescue),Sea.dist(q,v.rescue.home)-r*4);
   if(room<2*r)continue;
   let score=room/r-i*.06;
   for(const e of s.life)if(Sea.dist(q,e)<e.r+2*r)score-=.8;
   for(const e of s.food)if(Sea.dist(q,e)<r*1.8)score-=.22;
   if(score>margin){best=q;margin=score}
   if(score>3.55)break
  }
  if(best)bank.nodes.push(best)
 }
 function visit(s){
  const v=s.voyage;
  let bank=v.benthos;
  if(!bank||bank.zone!==s.zone){
   bank=v.benthos={zone:s.zone,stage:s.stage,nodes:[]};
   scatter(s,bank,s.aim+.79,6.2);
   scatter(s,bank,s.aim-.64,16);
   scatter(s,bank,s.aim+2.7,23)
  }else if(s.stage>bank.stage){
   bank.stage=s.stage;
   scatter(s,bank,s.aim+(s.stage%2?-.72:.72),8.4)
  }
  return bank.nodes
 }
 function reward(s,q,emit){
  q.opened=s.age;
  const {p,zone}=s;
  if(zone<2){
   const clam=zone===0;
   for(let i=0;i<(clam?3:6);i++){
    const a=clam?i*tau/3+q.phase:p.a+.15*sin(i*2);
    const d=p.r*(clam?1.08:2.3+i*1.16);
    s.food.push({
     x:q.x+cos(a)*d,y:q.y+sin(a)*d,r:p.r*(clam?.25:.18),
     seed:q.phase+i,rare:clam||i===5,pull:clam?.82:0
    })
   }
  }else if(zone===2)p.pc=0;
  else p.cd=0;
  emit('benthos',q,zone)
 }
 function step(s,dt,cast,dashed,emit=()=>{}){
  if(!active(s)||s.offers.length||s.voyage.choice)return;
  const p=s.p,pulse=pulseZone(s.zone);
  const trigger=pulse?cast:dashed||p.dash>0;
  const origin=pulse&&cast&&s.wave>0?{x:s.wx,y:s.wy}:p;
  let target=null,range=pulse?Sea.reach(s):p.r*1.85;
  for(const q of visit(s)){
   const dx=(p.x-q.x)/p.r,near=clamp(1-Sea.dist(p,q)/(6*p.r));
   const force=near*(.75*Math.tanh(p.vx/p.r*.12)-.48*Math.tanh(dx));
   q.bend+=(force-q.bend)*min(1,dt*6);
   if(!trigger||q.opened!==undefined)continue;
   const d=Sea.dist(q,origin);
   if(d<range){target=q;range=d}
  }
  if(target)reward(s,target,emit)
 }

 function stroke(c,col,w=.04){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function fill(c,col,edge,w){c.fillStyle=col;c.fill();if(edge)stroke(c,edge,w)}
 function oval(c,x,y,w,h,col,edge,lw){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);fill(c,col,edge,lw)
 }
 function wash(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col+'99');g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function tint(c,x,y,dx,dy,a,b,d){
  const g=c.createLinearGradient(x,y,dx,dy);
  g.addColorStop(0,a);g.addColorStop(.52,b);g.addColorStop(1,d);return g
 }
 function facet(c,col,...v){
  c.beginPath();c.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
  c.closePath();fill(c,col)
 }
 function gleam(c,x,y,r){
  c.beginPath();c.moveTo(x,y-r);
  c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);
  fill(c,'#fffce6')
 }
 function fronds(c,x,y,t,bend,pink,low){
  c.save();c.translate(x,y);
  const n=low?2:4;
  for(let j=0;j<n;j++){
   const u=j/(n-1),h=(pink?.79:2.15)*(.7+.38*sin(1.1+u*4.5)),w=pink?.12:.18;
   const tip=(u-.5)*1.17+h*(.19*sin(t+j)+bend*.55);
   const mid=tip*.47+h*.15*sin(t*1.4+j);
   const color=pink?['#33183e','#ac4978','#ffaf8f']:['#083436','#119673','#9ada86'];
   c.beginPath();c.moveTo(0,0);
   c.bezierCurveTo(mid-w,-h*.37,tip-w*1.3,-h*.71,tip,-h);
   c.bezierCurveTo(tip+w*.86,-h*.71,mid+w,-h*.37,0,0);
   fill(c,tint(c,0,0,tip,-h,...color),pink?'#ffc29b77':'#bdfc9977',.02);
   if(!low){
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(mid,-h*.44,tip,-h*.95);
    stroke(c,'#ffe6ab69',.023)
   }
   if(pink)oval(c,tip,-h,.07,.09,'#ffb694')
  }
  c.restore()
 }
 function shell(c,t,q,near,age,low){
  const spent=age>=0;
  for(const side of [-1,1])fronds(c,1.1*side,.82,t+side,q.bend,true,low);
  c.save();c.rotate(-.16+.12*q.bend);
  const yawn=.5+.5*sin(t*1.6);
  const open=spent?.15+.76*exp(-age*3):.49+.46*yawn-.35*near;
  c.translate(0,.32);
  oval(c,0,.11,1.26,.43,'#b7597f','#ffd2ad',.052);
  oval(c,0,.03,1.23,.37,'#493558','#ffdbba',.055);
  c.save();c.scale(1,.46+open*.64);
  for(let i=-5;i<=5;i++){
   c.save();c.rotate(i*.245);
   const h=1.63-i*i*.019;
   c.beginPath();c.moveTo(0,.06);
   c.bezierCurveTo(-.13,-.4,-.39,-h,0,-h);
   c.bezierCurveTo(.39,-h,.13,-.4,0,.06);
   fill(c,tint(c,-.2,0,.2,0,'#923c65','#ffb5b2','#dc6784'),'#ffd4b8',.03);
   if(!low)oval(c,0,-h+.14,.044,.059,'#fff6cb');
   c.restore()
  }
  c.restore();
  oval(c,0,0,1.12,.22*open+.12,'#a13665','#ffd4bd',.045);
  if(!spent){
   wash(c,0,-.17,1.07,'#ffcfaa');
   const pearl=c.createRadialGradient(-.16,-.34,0,0,-.17,.39);
   pearl.addColorStop(0,'#ffffff');pearl.addColorStop(.5,'#fff8da');pearl.addColorStop(1,'#cc91bd');
   oval(c,0,-.17,.38,.38,pearl,'#ffedcb',.035);
   gleam(c,-.16,-.36,.14+.11*yawn)
  }
  c.beginPath();c.moveTo(-1.18,0);
  c.quadraticCurveTo(0,.32*open,1.18,0);
  c.bezierCurveTo(.77,.75,-.84,.81,-1.18,0);
  fill(c,tint(c,0,0,0,.6,'#ffe5ba','#dc7092','#9f3460'),'#ffa9a0',.04);
  if(!low)for(let i=-5;i<=5;i++){
   c.beginPath();c.moveTo(.046*i,.45);c.quadraticCurveTo(.15*i,.39,.199*i,.17-.004*i*i);
   stroke(c,'#fff1ce85',.018)
  }
  c.restore()
 }
 function wreck(c,t,q,near,age,low){
  for(const side of [-1,1])fronds(c,side*1.12,.91,t+side,q.bend,false,low);
  c.save();c.rotate(-.12);
  const timber=tint(c,0,-1.25,0,-.9,'#e6bd7c','#875136','#3b2836');
  facet(c,'#614131',-1.24,.84,-1,-1.33,-.81,-1.42,-.88,.88);
  facet(c,timber,-1.49,-1.12,-1.41,-1.27,1.26,-1.26,1.01,-.95,-1.17,-.93);
  for(let i=0;i<3;i++){
   c.save();c.translate(-.59+i*.69,-1.08);
   const ring=age>=0?sin(16*age+i*.68)*exp(-age*1.86)*.79:0;
   c.rotate((.09+.05*near)*sin(t*2.1+i)+q.bend*.67+ring);
   const y=.7+.37*(1-i%2);
   c.beginPath();c.moveTo(0,0);c.lineTo(0,y);stroke(c,'#f0d19c');
   c.translate(0,y);if(i!==1)c.scale(.76,.76);
   c.beginPath();c.moveTo(-.51,.28);
   c.bezierCurveTo(-.21,.02,-.46,-.46,0,-.46);
   c.bezierCurveTo(.46,-.46,.21,.02,.51,.28);
   c.closePath();
   fill(c,tint(c,-.43,0,.43,0,'#ac6845','#ffd274','#6f3e34'),'#ffe4a9',.034);
   if(!low){
    c.beginPath();c.moveTo(-.36,.085);c.quadraticCurveTo(0,-.035,.36,.085);stroke(c,'#95502a',.035);
    for(const x of [-.21,0,.21])oval(c,x,.11,.033,.05,'#fff3b2')
   }
   oval(c,0,.28,.5,.11,'#562f27','#ffd88a',.047);
   oval(c,0,.36,.108,.113,age>=0?'#bb9975':'#adfff2');
   oval(c,-.13,-.19,.055,.073,'#fff5c9');c.restore()
  }
  c.restore();
  for(let i=0;i<2;i++){
   c.save();c.translate(0,.84+i*.16);c.rotate(i?.09:-.12);
   facet(c,i?'#634339':'#926347',-1.28,-.1,1.25,-.13,.96,.1,-1.07,.14);
   for(const x of [-.9,.82])oval(c,x,0,.045,.045,'#edce86');
   c.restore()
  }
 }
 function ice(c,t,q,near,age,low){
  const spent=age>=0;
  for(let i=-2;i<=2;i++){
   c.save();c.translate(i*.33,.85);c.rotate(i*.29+.018*near*sin(22*t+i));
   const h=spent?.25+.15*cos(i*1.44):2.42-abs(i)*.57+.08*sin(i),w=.31;
   facet(c,'#2460a7',-w,0,-w,-h*.79,0,-h,w,-h*.79,w,0);
   facet(c,tint(c,0,0,0,-h,'#6745a8','#52cfff','#cffbff'),-w,0,-w,-h*.79,.04,-h*.62,.04,0);
   facet(c,'#a1f7ff',0,-h,w,-h*.79,.04,-h*.62);
   facet(c,'#e8fcff',0,-h,-w,-h*.79,.04,-h*.62);
   facet(c,'#bdecffae',.04,0,.04,-h*.62,w,-h*.79);
   if(!spent){
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h*.79);c.lineTo(0,-h);c.lineTo(w,-h*.79);stroke(c,'#eaffff',.027);
    if(!low){
     facet(c,'#edfcff87',-w,-h*.23,-w,-h*.38,w,-h*.62);
     gleam(c,-.09,-h*.8,(.16+.1*sin(t*3+i*2))*(1+near))
    }
   }
   c.restore()
  }
  if(spent&&age<1.26){
   const u=age/1.26;
   c.save();c.globalAlpha*=1-u;
   for(let i=0;i<(low?7:16);i++){
    c.save();const a=i*2.4,d=(.55+.24*(i%5))*(.3+u*3);
    c.translate(cos(a)*d,sin(a)*d-u*(1-u)*4);c.rotate(a+t*3);
    facet(c,i%2?'#c9faff':'#5ad7ff',0,-.35,.14,.13,-.12,.24);
    c.restore()
   }
   c.restore()
  }
 }
 function vent(c,t,q,near,age,low){
  const cool=age>=0,light=cool?'#98fff2':'#ff8146',core=cool?'#cdffff':'#fff2a6';
  const heat=.5+.5*sin(t*3.1),rate=cool?1+3*exp(-age*1.14):1+near*.35;
  for(const side of [-1,1,0]){
   c.save();c.translate(.78*side,1);c.rotate(side*.25);
   const h=side?1.1+side*.16:1.96,w=side?.29:.46;
   facet(c,tint(c,-w,0,w,0,'#1c1d31','#6a5061','#331832'),-1.5*w,0,-w,-h,w,-h,w*1.37,0);
   c.beginPath();c.moveTo(w*.47,-h);c.lineTo(-w*.61,-h*.69);
   c.lineTo(w*.32,-h*.47);c.lineTo(-w*.45,-h*.16);
   c.moveTo(-w*.61,-h*.69);c.lineTo(-w,-h*.76);
   c.moveTo(w*.32,-h*.47);c.lineTo(w*.75,-h*.42);c.lineTo(w,-h*.25);
   stroke(c,light+'bc',.043);
   wash(c,0,-h,w*(2.4+heat),light);
   oval(c,0,-h,w*1.13,.21,light,core,.032);
   oval(c,0,-h,w*.72,.11,core);
   for(let i=0;i<(low?3:7);i++){
    const u=(i*.618+t*.47+4)%1,y=-h-u*(cool?2.45:1.48);
    const x=w*.86*sin(t*2+i*9)+q.bend*u,r=(.05+.046*(1-u))*min(rate,2);
    c.save();c.globalAlpha*=1-u;
    oval(c,x,y,r,r,cool?'#94fffa3a':light,core,.022);
    c.restore()
   }
   c.restore()
  }
 }
 function symbol(c,x,y,size,pulse,dim){
  c.save();c.translate(x,y);c.scale(size,size);
  if(dim)c.globalAlpha*=.45;
  oval(c,0,0,1,1,'#022536e6','#96f9eb',.076);
  if(pulse){
   oval(c,0,0,.16,.16,'#c4fff8');
   for(let i=0;i<2;i++){
    for(const r of [.4,.69]){
     c.beginPath();c.arc(0,0,r,-.86,.86);stroke(c,'#c4fff8',.11)
    }
    c.rotate(PI)
   }
  }else{
   c.beginPath();c.moveTo(-.62,-.11);c.lineTo(.59,-.59);c.lineTo(.13,.62);
   c.lineTo(-.08,.07);c.closePath();stroke(c,'#c4fff8',.127);
   c.beginPath();c.moveTo(-.26,.26);c.lineTo(-.54,.54);stroke(c,'#c4fff8',.127)
  }
  c.restore()
 }
 const paint=[shell,wreck,ice,vent],hues=['#ff8eb5','#61dfae','#76cbff','#ff7d47'];
 function draw(c,s,t,W,H,X,Y,z,low){
  const bank=s.voyage?.benthos;
  if(!active(s)||bank?.zone!==s.zone)return;
  const p=s.p,zone=s.zone,pulse=pulseZone(zone);
  let cue=null,closest=pulse?Sea.reach(s):8*p.r;
  for(const q of bank.nodes){
   const x=X(q),y=Y(q),r=q.r*z;
   if(x<-4*r||y<-4*r||x>W+4*r||y>H+4*r)continue;
   const d=Sea.dist(p,q),near=clamp(1-d/(p.r*5.5));
   const age=q.opened===undefined?-1:s.age-q.opened;
   if(age<0&&d<closest){cue=q;closest=d}
   c.save();c.translate(x,y);c.scale(r,r);c.lineJoin=c.lineCap='round';
   const glow=age>=0&&zone===3?'#62eaff':hues[zone];
   if(age>1)c.globalAlpha*=.62;
   wash(c,0,0,2.4+near*.55,glow);
   oval(c,0,.93,1.57,.32,'#03162d77');
   paint[zone](c,t+q.phase,q,near,age,low);
   if(!low)for(let i=0;i<11;i++){
    const x=(i-5)*.26+.12*cos(q.phase+i*7),y=1+.115*sin(i*3.7),w=.18+.09*sin(i*5);
    oval(c,x,y,w,w*.58,i%2?'#13354e':'#1c3850',glow+'77',.02);
    oval(c,x-w*.15,y-w*.22,w*.47,w*.24,glow+'87')
   }
   if(age>=0&&age<1){
    c.globalAlpha*=1-age;
    c.beginPath();c.arc(0,0,1.2+2.2*Math.sqrt(age),0,tau);stroke(c,'#befff8',.048);
    const count=low?5:12;
    for(let i=0;i<count;i++){
     const a=tau*i/count+age,d=1+age*(2.4+.66*sin(i));
     gleam(c,d*cos(a),d*sin(a),.13+.09*cos(i))
    }
   }
   c.restore();
   if(zone>=2&&age>=0&&age<1.26){
    c.save();c.globalAlpha*=clamp(2.52-age*2);
    symbol(c,x,y-r*(1.4+age),min(17,max(11,r*.53)),!pulse,false);c.restore()
   }
  }
  if(cue){
   const r=cue.r*z;
   symbol(c,X(cue)+1.55*r,Y(cue)-r*(1.4+.086*sin(t*3)),min(15,max(10,r*.45)),pulse,pulse?p.pc>0:p.cd>0)
  }
 }
 return {step,draw}
})();
