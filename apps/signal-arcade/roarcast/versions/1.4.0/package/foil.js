// Paint accents at the actual points of light in the eight card illustrations.
// Art coordinates are normalized to a 200 x 150 print. Text stays in the DOM.
const Foil=(()=>{
  'use strict';
  const tau=Math.PI*2;
  const hand=document.getElementById('hand');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let last=0, moved=0;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const wet=new Set();
  function path(c,coords,fill,width=0){
    c.beginPath();
    for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    if(width){c.lineWidth=width;c.strokeStyle=fill;c.stroke();}
    else {c.closePath();c.fillStyle=fill;c.fill();}
  }
  function flare(c,x,y,r,tint) {
    if(r<=.05)return;
    const g=c.createRadialGradient(x,y,0,x,y,r*2.5);
    g.addColorStop(0,tint);g.addColorStop(1,tint+'00');
    c.fillStyle=g;c.fillRect(x-r*2.5,y-r*2.5,r*5,r*5);
    path(c,[x-r,y,x-.13*r,y-.14*r,x,y-1.38*r,x+.13*r,y-.14*r,x+r,y,x+.13*r,y+.12*r,x,y+1.38*r,x-.13*r,y+.12*r],'#fffdee');
  }
  function spark(c,x,y,p,seed,length,color) {
    const a=seed*2.4,d=length*(1-(1-p)**2);
    c.save();c.translate(x+Math.cos(a)*d,y+Math.sin(a)*d+32*p*p);c.rotate(a+.5*p);
    c.globalAlpha*=Math.sin(p*Math.PI);
    path(c,[-3-p*9,0,0,-1.2,3,0,0,1.2],color);c.restore();
  }
  function paint(c,id,t,alpha) {
    c.setTransform(1.5,0,0,1.5,0,0);
    c.clearRect(0,0,200,150);
    c.globalAlpha=alpha;c.globalCompositeOperation='lighter';
    const phase=t%1, wave=Math.sin(Math.PI*phase);
    const type=Packs.index(id);
    if(type>=0){
      const family=Math.floor(type/4),shift=type%4;
      const color=['#ffe351','#8ffaff','#f478fa','#ff911c'][family];
      const center=[[116,63],[124,56],[105,74],[108,92],[126,56],[122,75],[110,70],[74,96],
        [108,64],[105,78],[130,55],[101,62],[104,104],[103,66],[107,73],[122,80]][type];
      const [x,y]=center;
      for(let j=0;j<14;j++){
        const u=(j*.323+t*(family===1?.56:1.05))%1,a=j*2.35+shift;
        if(family===1)flare(c,20+Math.abs(Math.cos(j*12.61+shift))*164,150*u,1.8*(1+Math.sin(j+t)),'#c6ffff');
        else if(family===3)flare(c,x+67*Math.sin(a+u*.49),140-u*153,6*(1-u),'#ff7020');
        else if(family===2){
          const orbit=t*2.1+a;
          flare(c,x+(57+16*Math.sin(j))*Math.cos(orbit),y+31*Math.sin(orbit)-18*Math.cos(orbit),
            (3+Math.sin(j))*Math.sin(u*Math.PI),j%3?color:'#ffec73');
        }else if(j<6){
          const angle=a+t*.65;
          const endX=x+Math.cos(angle)*120,endY=y+Math.sin(angle)*100;
          path(c,[x,y,.5*(x+endX)+14*Math.sin(t*26+j),.5*(y+endY),.52*(x+endX),.48*(y+endY),endX,endY],color,1.3);
        }
      }
      flare(c,x,y,9*wave,color);
      return;
    }
    switch(id){
      case 'slam':
        for(let j=0;j<17;j++)spark(c,62,76,(t*1.58+j*.387)%1,j,77+j%5*14,j%3?'#ff9333':'#fff298');
        for(let j=0;j<3;j++){
          const p=(phase*2+j*.19)%1;
          path(c,[-10,109+j*16-p*24,30+p*45,61+j*14,76+p*18,52+j*14,34+p*45,58+j*14],'#ff7e245c');
        }
        flare(c,56,66,7*wave,'#fff377');break;
      case 'shield': {
        const bolts=[[9,123,35,99,53,101,84,64,107,56],[180,78,128,80,107,56,95,97,56,126],[188,113,149,121,116,80]];
        for(let j=0;j<bolts.length;j++){
          c.save();c.setLineDash([38,150]);c.lineDashOffset=-177*((phase*1.55+j*.31)%1);
          path(c,bolts[j],'#59ffff',4);path(c,bolts[j],'#fff',1.4);c.restore();
        }
        flare(c,105,56,4+wave*13,'#6cdfff');break;
      }
      case 'hype':
        c.save();c.translate(111,28);c.rotate(t*.86);
        for(let j=0;j<12;j++){c.rotate(tau/12);path(c,[6,-1,153,-4,98,4],'#ffe97531');}
        c.restore();flare(c,111,28,10+18*wave,'#fff264');
        for(let j=0;j<9;j++)spark(c,110,32,(t*.72+j*.23)%1,j,112,'#ffe94d');break;
      case 'blast':
        c.save();c.translate(66,101);c.rotate(-.45);c.scale(.75,1);
        for(let j=0;j<4;j++){
          const p=(t*1.35+j*.25)%1;
          c.beginPath();c.arc(0,0,9+110*p,0,tau);c.lineWidth=3*(1-p)+.5;c.strokeStyle=`rgba(255,110,252,${1-p})`;c.stroke();
        }
        c.restore();flare(c,68,97,8*wave,'#ffcfff');break;
      case 'snack':
        for(let j=0;j<8;j++){
          const p=(t*.88+j*.31)%1,x=(j*61+12)%196+6*Math.sin(p*tau),y=145-129*p;
          const r=(4+j%4)*Math.sin(p*Math.PI);
          c.fillStyle='#5efa95';c.fillRect(x-1.6,y-r,3.2,r*2);c.fillRect(x-r,y-1.6,r*2,3.2);
        }
        flare(c,149,45,wave*11,'#fae061');break;
      case 'rush':
        for(let j=0;j<21;j++){
          const x=240-306*((t*2.09+j*.291)%1),y=(j*61)%148;
          if(y>36 && y<94 && x>97)continue;
          path(c,[x,y,x+58,y+9,x+19,y+5],j%3?'#ffaf47':'#fffde5');
        }
        flare(c,163,61,wave*8,'#ff7f44');break;
      case 'drain':
        for(const [x,y,k] of [[145,52,0],[84,89,.33],[178,90,.62],[109,115,.8]])
          flare(c,x,y,16*Math.max(0,Math.sin((phase+k)*tau))**4,'#ffe7cb');
        for(let j=0;j<7;j++)spark(c,109,88,(phase+.13*j)%1,j,107,'#ff357a');
        break;
      case 'pose':
        for(let j=0;j<23;j++)spark(c,102,98,(t*.95+j*.371)%1,j,93+(j%3)*19,'#48efdf');
        flare(c,131,18,12*wave,'#a2ffff');break;
    }
  }
  function tick(now){
    requestAnimationFrame(tick);
    if(document.hidden || now-last<35)return;
    last=now;
    if(motion.matches){
      for(const c of wet)c.clearRect(0,0,200,150);
      wet.clear();return;
    }
    const time=now/1000;
    for(const card of document.querySelectorAll('.move[data-move]')){
      const panel=card.querySelector('.foil');
      if(!panel)continue;
      const hovered=card.matches(':enabled:is(:hover,:focus-visible),.ghost');
      const hot=card.classList.contains('chosen');
      const seq=(time-(+card.dataset.slot||0)*.49+7)%5.5;
      const roll=clamp(Math.sin(seq*2.44))*(seq<1.28);
      const alpha=hovered?.98:hot?.78:roll*.62;
      const c=panel.getContext('2d');
      if(!alpha){if(wet.delete(c))c.clearRect(0,0,200,150);continue;}
      wet.add(c);paint(c,card.dataset.move,time+(+card.dataset.slot||0)*.68,alpha);
    }
    for(const c of wet)if(!c.canvas.isConnected)wet.delete(c);
  }
  function sparkAt(x,y,color,k) {
    const node=document.createElement('i');
    node.className='sparkChip';
    node.style.cssText=`left:${x}px;top:${y}px;--tone:${color}`;
    document.body.append(node);
    const a=Math.random()*tau,l=(14+Math.random()*35)*k;
    const flight=node.animate([{opacity:1,scale:1,rotate:'0deg'},
      {opacity:0,scale:.12,translate:`${Math.cos(a)*l}px ${Math.sin(a)*l+12}px`,rotate:'140deg'}],
      {duration:260+Math.random()*180,easing:'ease-out'});
    flight.onfinish=flight.oncancel=()=>node.remove();
  }
  function trail(x,y,color){
    const now=performance.now();
    if(motion.matches||now-moved<22)return;
    moved=now;
    sparkAt(x,y,color,1);
  }
  // Connect the illustrated card to its destination, then break the wire into sparks.
  function relay(origin,target,color,ms=410){
    if(motion.matches||!origin||document.hidden)return;
    const rect=origin.getBoundingClientRect();
    const x=rect.left+rect.width*.5, y=rect.top+rect.height*.4;
    const box=target.getBoundingClientRect();
    const endX=box.left+box.width*.5, endY=box.top+box.height*.5;
    const dx=endX-x,dy=endY-y;
    const layer=document.createElementNS('http://www.w3.org/2000/svg','svg');
    layer.setAttribute('class','fuse');
    layer.style.cssText=`left:${x}px;top:${y}px;--tone:${color}`;
    let d='M0 0';
    for(let n=1;n<=14;n++){
      const p=n/14,a=n===14?0:Math.sin(8*n)*Math.min(15,Math.hypot(dx,dy)*.085);
      d+=` L${dx*p+a} ${dy*p+a*.6}`;
    }
    for(const width of [6,2]){
      const p=document.createElementNS(layer.namespaceURI,'path');
      p.setAttribute('d',d);p.setAttribute('pathLength','100');p.setAttribute('stroke-width',width);
      p.setAttribute('stroke',width===6?color:'#fff');
      layer.append(p);
    }
    document.body.append(layer);
    const flight=layer.animate([{strokeDashoffset:100,opacity:0},{strokeDashoffset:15,opacity:1,offset:.43},
      {strokeDashoffset:-30,opacity:1,offset:.71},{strokeDashoffset:-100,opacity:0}],{duration:ms});
    flight.oncancel=()=>layer.remove();
    flight.onfinish=()=>{
      layer.remove();
      if(!target.isConnected)return;
      for(let i=0;i<7;i++)sparkAt(endX,endY,color,1.45);
    };
  }
  function fire(index,target,color) {
    const card=hand.children[index];
    if(!card||motion.matches)return;
    relay(card,target,color);
    card.animate([{translate:'0 0',filter:'brightness(1.1)'},{translate:'0 -10%',filter:'brightness(1.46)',offset:.36},
      {translate:'0 3%',offset:.78},{translate:'0 0',filter:'brightness(.48) saturate(.3)'}],{duration:490});
    target.animate([{filter:'brightness(1)'},{filter:'brightness(1.5)',scale:1.07},{filter:'brightness(1)'}],{duration:310,delay:265});
  }
  requestAnimationFrame(tick);
  return {trail,relay,fire};
})();
