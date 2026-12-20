'use strict';
const View=(()=>{
const c=document.querySelector('#effects').getContext('2d');
function stroke(ctx,d,s,w=1){ctx.lineWidth=w;ctx.strokeStyle=s;ctx.stroke(new Path2D(d))}
function fill(ctx,d,s){ctx.fillStyle=s;ctx.fill(new Path2D(d))}
function gradient(ctx,x,y,x2,y2,pairs){
  const g=ctx.createLinearGradient(x,y,x2,y2);
  pairs.forEach(([t,color])=>g.addColorStop(t,color));
  return g;
}
function trainCar(second){
  const sheet=document.createElement('canvas');
  sheet.width=770;sheet.height=330;
  const g=sheet.getContext('2d');g.scale(2,2);g.translate(5,1);
  if(second){g.translate(362,0);g.scale(-1,1)}
  const block=(x,y,w,h,a,r=0)=>{g.fillStyle=a;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  const line=(d,a,w=1)=>stroke(g,d,a,w);
  const shape=(d,a)=>fill(g,d,a);
  const hull=gradient(g,0,43,0,141,[[0,'#6f6663'],[.06,'#ecead4'],[.1,'#fbf4ce'],[.48,'#ebdcb3'],[.505,'#fff2ce'],[.51,'#458d7b'],[.68,'#237862'],[.92,'#1e5849'],[1,'#123436']]);
  const under=gradient(g,20,118,310,160,[[0,'#19232b'],[.46,'#4c494a'],[1,'#262f2d']]);
  const glass=gradient(g,0,57,0,89,[[0,'#213b4b'],[.53,'#4c7186'],[.8,'#7cabb2'],[1,'#364450']]);
  const roof=gradient(g,0,27,0,48,[[0,'#fff6d7'],[.38,'#596473'],[.52,'#3f4c5a'],[.62,'#afb1a9'],[1,'#293a46']]);
  g.lineJoin='round';
  block(5,127,361,11,'#222934',4);block(357,57,12,74,'#334044',3);
  for(let i=0;i<4;i++)block(359+i*2.7,59,1,70,'#707578');
  block(73,133,218,15,under,2);
  for(let i=0;i<9;i++){block(90+20*i,132,16,13,'#272b35');block(90+20*i,134,15,1.5,'#656466')}
  for(let x of [65,288]){
    for(let w of [x-17,x+17]){
      for(let [size,color] of [[12,'#161c27'],[9,'#656262'],[7,'#282d35'],[3,'#9a9681']]){
        g.fillStyle=color;g.beginPath();g.arc(w,144,size,0,Math.PI*2);g.fill();
      }
    }
    block(x-31,132,62,10,under,3);block(x-24,140,48,5,'#383f3e',2);
    block(x-8,138,16,11,'#252b30',2);block(x-6,139,12,2,'#91836a');
  }
  block(36,36,314,15,roof,7);
  for(let x of [51,110,258,305]){
    block(x,29,39,10,roof,3);block(x+2,30,34,1,'#fcf5df');
    for(let j=0;j<6;j++)block(x+6+j*4,33,2,4,'#262f3e');
  }
  if(!second){
    line('M173 35L203 16 172 2H186L216 17 189 36M164 2H194M164 36H221','#162a36',2);
    line('M175 33L204 16 175 3M165 1H195','#ffc966',.8);
  }
  const body='M3 121L5 87 13 53Q16 40 31 40L349 41Q359 43 359 51V126Q359 131 353 131H18Q3 131 3 121Z';
  shape(body,hull);line(body,'#2e4143',1.6);
  line('M14 52Q20 44 34 44H354','#fff9d6',2);
  line('M48 50H357M13 52H46','#587560',2.6);
  line('M7 104H358M52 106H358','#eac576',1.9);
  line('M8 126H358','#1d2a30',3);
  for(let i=0;i<10;i++){
    const x=53+30*i,door=[1,7].includes(i);
    if(door){
      block(x-1,54,29,71,'#455953',2);
      block(x,55,27,68,hull,2);
      line('M'+(x+13)+' 55v69','#304443',1.2);
      for(let n of [x+2,x+15]){block(n,60,10,29,'#182f39',1.3);block(n+1,61,8,26,glass,1.4)}
      block(x,119,27,3,'#afad94');
      continue;
    }
    block(x,57,26,33,'#292f31',2); block(x+1.6,58,23,30,glass,1.8);
    block(x+2,58,22,1.6,'#0f212c');block(x+1,75,23,1,'#c5d5c7');
    if(i%3!==0){
      g.fillStyle='#253342ae'; g.beginPath();g.arc(x+9,79,3.7,0,6.3);g.fill();
      block(x+3,82,14,6,'#25334299',3)
    }
    shape('M'+(x+12)+' 59h8l-12 27h-6Z','#d5faff40');
    block(x,91,26,1,'#fff0bc');block(x,96,26,1,'#93bdae66');
  }
  shape('M3 117L7 80 14 51Q18 43 31 43H47L42 129H13Q3 129 3 117','#182c314d');
  shape('M7 87L15 55H44L40 87Z','#162938');
  shape('M10 82L17 58H40L38 82Z',glass);
  line('M27 55L23 86M15 80L24 76M28 80L37 76','#26353b',1.5);
  line('M16 55H43M12 88H40','#ffedbd',1.3);
  block(20,47,20,6,'#17232b',2);block(23,49,13,2,'#dfb478');
  block(9,109,5,5,second?'#ff8a69':'#fff0a6',2);block(32,109,5,5,second?'#ff8a69':'#fff0a6',2);
  line('M46 53L42 126M52 49V123M17 132L19 145H38L41 131','#303738',1.5);
  block(11,134,16,5,'#263235');block(171,110,16,4,'#f6cc77',2);
  const shine=gradient(g,0,0,357,0,[[0,'#ffcd760d'],[.23,'#ffefae38'],[.47,'#151e4120'],[.63,'#bad8eb14'],[.8,'#ffdf8817'],[1,'#31445416']]);
  shape(body,shine);
  return sheet;
}
const engines=[trainCar(false),trainCar(true)];
const visibleRail=new Path2D('M348 550H1597L1589 578 1602 612 1619 631 1630 651 1601 661 1588 700 1571 729 1548 738 1516 743Q1505 729 1519 713Q1508 707 1501 721Q1498 701 1490 702L1496 721Q1480 712 1474 716L1484 727 1465 729 1461 739 1201 738 1142 740 1132 725 1104 736 1034 740 1012 724 1005 737 933 738 872 732 845 726 829 730 812 714Q802 712 807 723L792 718 799 702Q802 692 806 693Q787 687 790 701L781 685Q770 683 784 702Q769 689 760 702L776 704Q778 714 781 717L751 730 647 728 632 707Q620 700 619 714L611 691Q616 684 636 681Q615 672 610 685Q602 669 591 672L606 688 594 707 577 713 563 693Q565 687 571 687Q564 675 552 681L549 667 535 665 547 682Q528 670 521 692L541 688 550 706 525 711 513 709 471 728 346 711Z M970 554L976 554 977 737H969Z M953 657H961V678H953Z');
const flecks=Array.from({length:134},(_,i)=>{
  const h=(Math.sin(i*234.61)+1)/2;
  const x=534+(i*137.45)%1004;
  return [x,606+(i*29.385)%68+(x<1150?-22:1),h,i*17.23]
});
// All coordinates follow the original 1672 × 941 paintings, before the
// shared cover crop. Reuse soft brushes rather than building a blur per light.
function brush(color){
  const tile=document.createElement('canvas');tile.width=tile.height=64;
  const g=tile.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);
  d.addColorStop(0,color);d.addColorStop(.4,color+'80');d.addColorStop(1,color+'00');
  g.fillStyle=d;g.fillRect(0,0,64,64);
  return tile;
}
const warm=brush('#ffe39a'),cool=brush('#ddecff'),ruby=brush('#ff5445');
function dab(img,x,y,w,h,alpha){
  c.globalAlpha=alpha;c.drawImage(img,x-w,y-h,2*w,2*h);
}
const lamps=[[383,152],[348,148],[383,152],[131,188],[383,152],[376,176]];
const maple=new Path2D('M0 10L-1 4 -9 3 -6 0 -9 -5 -3 -3 0 -11 3 -4 9 -5 6 0 9 4 1 4Z');
const sail=new Path2D('M0 -22 Q-1 -12 -13 -3 L0 -3Z M3 -19 Q7 -10 14 -4 L3 -4Z');
const hull=new Path2D('M-16 -2 H18 L13 2 H-10Z');
const ponds=[
  [859,674],[920,683],[984,696],[1023,681],[1101,723],[1167,695],[1197,738],[1264,742],[849,728],[1091,753]
];
const stream=[[498,728],[573,741],[647,716],[686,738]];
const beacons=[[1303,379],[1474,534],[1522,534],[1262,559],[1235,560],[1390,560],[1422,560]];
const houses=[[1316,543,1],[1122,564,.72]];
function ripples(t,points,amount){
  c.strokeStyle='#e8f7ff';c.lineWidth=1.35;
  for(let i=0;i<points.length;i+=mode?2:1){
    const [x,y]=points[i],p=(t*(.45+.09*(i%4))+i*.381)%1;
    c.globalAlpha=amount*.56*(1-p);
    c.beginPath();c.ellipse(x,y,1+24*p,1+4*p,0,0,Math.PI*2);c.stroke();
    if(p<.18)dab(cool,x,y-3,3,5,amount*(.72-4*p));
  }
}
function coast(t,soft){
  // Keep the small sail behind the train, clear of the pole and the headland.
  if(scene===0){
    const u=(t*.014+.23)%1;
    if(!mode){
      c.save();c.translate(1431-u*409,622-22*u+1.15*Math.sin(t*1.8));
      c.scale(1-u*.39,1-u*.39);
      c.globalAlpha=Math.min(1,u*10,(1-u)*11)*soft*.84;
      c.fillStyle='#fbf6df';c.fill(sail);
      c.fillStyle='#356490';c.fill(hull);
      c.fillStyle='#fffcdb9c';c.fillRect(6,2,24+6*Math.sin(t),1.4);
      c.restore();
    }
    return;
  }
  // Breakers trace the curved lip of the sand rather than crossing the rocks.
  c.strokeStyle='#fff9db';
  for(let i=0;i<(mode?8:22);i++){
    const u=(i*.618)%1,p=(.24*t+i*.379)%1,x=457+757*u+7*p;
    const y=658+87*u+32*p+4*Math.sin(u*18+t*.42),w=12+22*u+6*Math.sin(3*i);
    c.globalAlpha=.64*soft*Math.sin(Math.PI*p);
    c.lineWidth=1+1.6*p;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+w*.4,y-3+2*Math.cos(i+t),x+w,y+3);c.stroke();
  }
}
function atmosphere(t,soft){
  const [x,y]=lamps[scene];
  const pulse=.13+.036*Math.sin(t*1.09)+.018*Math.cos(t*1.67);
  dab(warm,x,y,112,94,pulse*soft);
  if(scene===1){
    dab(warm,1444,464,89,69,soft*(pulse+.14));
    // Water runs off the temple tiles and the mossy stone lantern.
    c.fillStyle='#ddf8ff';
    for(const [u,v,offset] of [[621,372,.2],[677,391,.65],[706,396,.94],[1335,429,.45]]){
      const p=(t*.56+offset)%1;
      if(p<.4)continue;
      const k=(p-.4)/.6;
      c.globalAlpha=soft*.65*(1-k*k);
      c.beginPath();c.ellipse(u-k*3,v+146*k*k,1.6,2.8+7*k,.042,0,Math.PI*2);c.fill();
    }
    ripples(t,ponds,soft);
  }else if(scene===2){
    for(let i=0;i<beacons.length;i++){
      const [u,v]=beacons[i],k=Math.max(0,Math.cos(t*1.82+i*.14))**6;
      if(k<.03)continue;
      const r=i?13:21;
      dab(ruby,u,v,r,r,k*soft*.72);
      dab(warm,u,v,3,3,k*soft);
    }
    dab(warm,1303,577,47,73,soft*pulse);
    dab(ruby,1325,868,30,57,soft*pulse*.59);
  }else if(scene===3){
    // The two nearest chimneys already have wisps in the painting.
    for(const [u,v,s] of houses){
      for(let i=0;i<6;i++){
        const p=(t*.14+i/6+u*.023)%1,r=(5+p*26)*s;
        dab(cool,u+s*(46*p*p+10*p*Math.sin(t*.9+i)),v-89*p*s,r,r*.91,
          soft*(1-p)*.25);
      }
    }
  }else if(scene===4){
    ripples(t*.56,stream,soft*.72);
    if(!mode){
      c.fillStyle='#fff4b4';
      for(let i=0;i<27;i++){
        const p=(i*.321+t*(.036+i%4*.007))%1;
        const u=1548-p*427+Math.sin(i*17)*71,v=221+p*310+Math.cos(i+t*.28)*49;
        c.globalAlpha=.75*soft*Math.sin(p*Math.PI)**2;
        c.beginPath();c.arc(u,v,.87+i%4*.45,0,Math.PI*2);c.fill();
      }
    }
  }
  c.globalAlpha=1;
}

function gull(x,y,angle,scale,beat){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  let flap=Math.sin(beat);
  c.fillStyle='#fffaf0';c.beginPath();c.ellipse(0,0,4.6,1.05,0,0,Math.PI*2);c.fill();
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    const elbow=-3.4+flap*3.2,tip=-2+flap*8;
    fill(c,'M-1 0 Q5 '+(elbow-1.4)+' 8 '+elbow+' Q13 '+(elbow+1)+' 18 '+tip+' Q12 '+(elbow+2)+' 9 '+(elbow+1.4)+' Q5 '+(elbow+.25)+' 0 1Z','#fffcf2');
    c.restore();
  }
  c.restore();
}

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let scene=-1,mode=0,requested=0,phase='seat',began=0,last=0,frame=0;
function draw(t){
  c.clearRect(0,0,1672,941);
  const soft=phase==='work'?.57:1;
  const ambient=soft*(mode?.57:1);
  if(mode!==2)atmosphere(t,ambient);
  if(scene===0||scene===5){
    if(mode!==2)coast(t,ambient);
    for(let i=0;i<flecks.length;i+=mode===1?3:1){
      let [x,y,h,o]=flecks[i];
      const f=Math.max(0,Math.cos(t*(1.3+h*1.55)+o))**6;
      if(f<.01)continue;
      if(scene===5){
        x=i%3?1351+Math.sin(i*19.73)*(43+h*43):738+(x-534)*.56;
        y=603+(i*53.23)%(i%3?141:83);
      }
      c.globalAlpha=.79*f*(mode===1?ambient:soft);c.fillStyle=scene===5?'#ffebae':'#fffcef';
      c.fillRect(x+Math.sin(o+t*.85)*4,y+Math.cos(o+t*.9)*2,2+8*h,1+h);
    }
  }
  c.globalAlpha=1;
  if(scene===0){
    const cycle=phase==='seat'?t%82:t;
    const x=mode?1040:1040-(cycle>75&&phase==='seat'?cycle-82:cycle)*135;
    if(x>-470&&x<1672){
      c.save();c.clip(visibleRail,'evenodd');
      for(let i=0;i<2;i++){
        const dx=x+i*354,scale=.915+dx*.000053;
        c.save();c.translate(dx,722+dx*.011+Math.sin(t*10+i)*.19);
        c.transform(scale,.011,0,scale,0,0);
        c.drawImage(engines[i],0,-157,385,165);c.restore();
      }
      c.restore();
    }
  }
  if(mode===2)return;
  if((scene===0||scene===5)&&!mode){
    const q=phase==='work'?t-1050:(t%89)-14;
    if(q>0&&q<18){
      c.globalAlpha=Math.min(1,q/2,(18-q)/2)*soft;
      for(let i=0;i<3;i++){
        const w=q*.36+i*1.2,beat=q*2.6+i*2.93;
        gull(1490-q*58-i*59,310+q*7+34*Math.sin(w)+i*12,-.11+.15*Math.cos(w),.72-.1*i,Math.sin(beat*.33)>.41?beat:-.3);
      }
    }
  }else if(scene===1){
    c.strokeStyle='#e4faff';c.lineWidth=1.35;
    for(let i=0;i<(mode?47:176);i++){
      const y=(i*145.1+t*(455+i%6*51))%746,x=294+(i*53.72)%1420-y*.115;
      if(x<289||(x<454&&y<242)||(y>391&&x>1360&&x<1507))continue;
      c.globalAlpha=soft*.23*Math.sin(y/746*Math.PI);
      c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+12+i%15);c.stroke();
    }
  }else if(scene===2){
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<82;i+=mode?3:1){
      const x=378+(i*53.23)%1178,y=596+(i*37)%119,r=3+i%8;
      dab(i%4?warm:cool,x,y,r,r,(.33+.31*Math.cos(t*(.75+i%4*.35)+i))*ambient);
    }
    c.restore();
  }else if(scene===3||scene===4){
    const snow=scene===3;
    for(let i=0;i<(snow?(mode?23:108):(mode?2:8));i++){
      const seed=(i*17.63)%1;
      const y=(i*257.3+t*((snow?25:42)+seed*51))%758;
      let x=240+(i*522.51)%1211+Math.sin(i+t*.7)*51;
      if(x<(snow?229:336))continue;
      c.save();c.globalAlpha=.8*Math.sin(y/758*Math.PI)**.5*soft;
      c.translate(x,y);
      if(snow){
        c.fillStyle='#fff';c.beginPath();c.arc(0,0,1+seed*3.8,0,Math.PI*2);c.fill();
      }else{
        c.rotate(t*.7+i);c.scale(.8+seed,.22+.7*Math.abs(Math.cos(t*2+i)));
        c.fillStyle=i%2?'#b9360d':'#fa9927';c.fill(maple);
        c.strokeStyle='#ffc85c';c.lineWidth=.8;
        c.beginPath();c.moveTo(0,7);c.lineTo(0,-7);c.stroke();
      }
      c.restore();
    }
  }
  c.globalAlpha=1;
}
function render(now){
  frame=0;
  if(document.hidden||scene<0)return;
  const interval=mode===1?100:window.innerWidth<550||phase==='work'?66:41;
  if(now-last>=interval){draw(mode===2?0:(now-began)/1000);last=now}
  if(mode!==2)frame=requestAnimationFrame(render);
}
function refresh(){
  mode=reduce.matches?2:requested;
  document.body.dataset.motion=mode;
  cancelAnimationFrame(frame);last=-100;render(performance.now());
}
document.addEventListener('visibilitychange',refresh);
reduce.addEventListener?.('change',refresh);
return (s,m,p)=>{
  if(scene===s&&requested===m&&phase===p)return;
  if(scene!==s){
    const pic=document.querySelector('#painting');
    const soften=scene>=0&&m!==2&&!reduce.matches&&pic.complete&&pic.naturalWidth;
    document.querySelector('.priorView')?.remove();
    if(soften){
      const old=pic.cloneNode(false);
      old.removeAttribute('id');old.className='priorView';
      old.style.objectPosition=getComputedStyle(pic).objectPosition;
      document.querySelector('#shade').before(old);
      const fade=()=>{if(!old.isConnected)return;
        const change=old.animate([{opacity:1},{opacity:0}],{duration:m?850:670,easing:'ease-in-out',fill:'forwards'});
        change.onfinish=()=>old.remove();
      };
      pic.addEventListener('load',fade,{once:true});
      setTimeout(()=>old.remove(),2100);
    }
    scene=s;
    pic.src='art/'+towns[s]+'.webp';
  }
  if(phase!==p||m!==requested||!began)began=performance.now();
  requested=m;phase=p;refresh();
};
})();

