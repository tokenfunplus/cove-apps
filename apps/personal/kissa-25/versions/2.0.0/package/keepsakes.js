'use strict';
const Keepsakes=(()=>{
  const tau=2*Math.PI, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const mix=(x,y,u)=>x+(y-x)*u;
  const assetCache=new Map();
  function asset(key,requestPaint){
    let img=assetCache.get(key);
    if(!img){
      img=new Image();
      img.decoding='async';
      img.onload=()=>{img.onload=null;requestPaint?.()};
      img.src='art/keepsakes-'+key+'.webp';
      assetCache.set(key,img);
    }
    return img.complete&&img.naturalWidth?img:null;
  }
  function surface(width,height){
    const layer=document.createElement('canvas');
    layer.width=width;layer.height=height;
    return layer.getContext('2d');
  }
  function spot(g,x,y,w,h,tint,alpha){
    g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha*=alpha;
    const col=g.createRadialGradient(0,0,0,0,0,1);
    col.addColorStop(0,tint);col.addColorStop(.48,tint+'a0');col.addColorStop(1,tint+'00');
    g.fillStyle=col;g.fillRect(-1,-1,2,2);g.restore();
  }
  function glaze(g,w,h,dark,shade){
    g.save();g.globalCompositeOperation='source-atop';
    const light=g.createLinearGradient(0,0,w*.15,h);
    light.addColorStop(0,'#293d69');light.addColorStop(.63,'#16182f');light.addColorStop(1,'#160f15');
    g.globalAlpha=shade+dark*.43;g.fillStyle=light;g.fillRect(0,0,w,h);
    spot(g,0,h*.54,w*.62,h*.68,'#fcac5b',.41*dark);
    g.restore();
  }

  // The cat stays in one shop through seat, work and rest. Only its ribs move
  // while its cheek, paws and tail keep their weight on the counter.
  const visits=[];
  let catLayer,backLayer,catTone=-1;
  function nap(e){
    const {t,scene,phase,cat,motion}=e;
    const invited=cat==='on'||cat===1||cat===true;
    const off=cat==='off'||cat===2||cat===false;
    const active=visits[scene];
    const chance=e.stats?.count?clamp(.065+.055*(e.stats?.cities?.[scene]||0),0,.43):0;
    if(!active||t<active.time){
      const here=invited||(!off&&Math.random()<chance);
      visits[scene]={time:t,here,alpha:+here,next:t+(here?900:90)+Math.random()*(here?1600:550)};
    }
    const a=visits[scene];
    const delta=Math.max(0,t-a.time);a.time=t;
    const prior=a.mode,wasHere=a.here;
    if(off||invited){
      if(prior!==cat)a.alpha=+invited;
      a.here=invited;a.next=t+(invited?800:120);
    }else if(motion!==2&&t>=a.next){
      if(a.here&&phase==='work')a.next=t+120;
      else{
        a.here=!a.here;
        a.next=t+(a.here?720+Math.random()*1800:420+Math.random()*1200);
      }
    }
    if(!wasHere&&a.here&&typeof Radio!=='undefined')Radio.event?.('cat',.54,.8);
    a.mode=cat;
    if(motion!==0)a.alpha=+a.here;
    else a.alpha=clamp(a.alpha+(a.here?1:-1)*delta/(phase==='work'?11:5));
    return a.alpha*a.alpha*(3-2*a.alpha);
  }
  function fur(pic,dark){
    const tone=Math.round(dark*48);
    if(catTone===tone)return;
    catTone=tone;
    const w=840,h=378;
    const g=catLayer??=surface(w,h),rib=backLayer??=surface(w,h);
    g.clearRect(0,0,w,h);g.drawImage(pic,6,70,1120,504,0,0,w,h);
    glaze(g,w,h,tone/48,.136);
    g.save();g.globalCompositeOperation='source-atop';
    spot(g,302,369,560,84,'#301321',.46);
    spot(g,175,223,236,172,'#fca654',.10);g.restore();
    rib.clearRect(0,0,w,h);rib.drawImage(g.canvas,0,0);
    rib.save();rib.globalCompositeOperation='destination-in';
    rib.translate(539,41);rib.scale(260,198);
    const mask=rib.createRadialGradient(0,0,0,0,0,1);
    mask.addColorStop(0,'#fff');mask.addColorStop(.52,'#fff');mask.addColorStop(1,'#fff0');
    rib.fillStyle=mask;rib.fillRect(-4,-3,8,6);
    rib.restore();
  }
  function sleep(c,e,alpha,right,table,width){
    if(alpha<=0)return;
    const pic=asset('cat',e.requestPaint);
    if(!pic)return;
    const t=e.motion?0:e.t;
    const breath=(.5+.5*Math.sin(t*1.86+.3*Math.sin(.59*t)+.12*Math.cos(t*1.39)))**1.35;
    fur(pic,e.dark);
    const size=Math.min(width*.49,466);
    c.save();c.globalAlpha*=alpha;
    c.translate(right-size,table-29);c.scale(size/840,size/840);
    spot(c,370,7,522,61,'#1d1016',.67);
    spot(c,410,-5,426,31,'#14090b',.94);
    spot(c,168,-5,176,17,'#10080a',.96);
    spot(c,537,-7,292,17,'#10080a',.98);
    c.drawImage(catLayer.canvas,0,-378);
    c.drawImage(backLayer.canvas,.9*breath,-378-breath*5.7);
    spot(c,493,-225-7*breath,113,97,'#fff0d1',.048*breath);
    const flick=Math.sin(9*t)*Math.max(0,Math.cos(t*.22))**56;
    c.strokeStyle='#fff2d3';c.lineWidth=.86;c.globalAlpha*=.39*(1-.42*e.dark);
    c.beginPath();
    for(let j=0;j<4;j++){
      c.moveTo(293,-80-j*6);
      c.quadraticCurveTo(365,-117-j*12,442-j*11,-81-j*19+3*breath+flick*4);
    }
    c.stroke();c.restore();
  }

  // Each postcard is a local photograph and the number is the completed
  // visit count for that shop. The woven tab gains a bead on distinct days.
  const threads=['#325674','#536a4c','#763441','#55627d','#a34d2e','#207877'];
  let paper,print,postcard,paperKey;
  function weave(g,city,days){
    g.save();g.translate(155,25);g.rotate(.61);
    g.shadowColor='#211b15aa';g.shadowBlur=6;g.shadowOffsetY=4;
    g.fillStyle=threads[city];g.fillRect(0,0,51,234);g.shadowColor='transparent';
    g.strokeStyle='#ffdc94';g.lineWidth=1.6;g.strokeRect(4,3,43,228);
    g.strokeStyle='#ffebac70';g.lineWidth=.7;
    for(let x=4;x<50;x+=3)g.strokeRect(x,2,.3,230);
    for(let k=0;k<5;k++){
      const y=14+k*42;
      g.beginPath();g.moveTo(6,y+14);g.lineTo(25,y);g.lineTo(45,y+14);
      g.lineTo(25,y+28);g.closePath();g.stroke();
      if(k<days){
        g.fillStyle='#bf8334';g.beginPath();g.arc(25,y+14,8,0,tau);g.fill();
        g.fillStyle='#ffedbe';g.beginPath();g.arc(24,y+12,4.4,0,tau);g.fill();
      }
    }
    g.restore();
  }
  function makeCard(e,img,city){
    const {stats}=e,n=stats.cities?.[city]||stats.count||1,days=Math.min(5,stats.days||1);
    const key=[city,n,days,stats.count>=3,Math.round(e.dark*18)].join('/');
    if(paperKey===key)return;
    paperKey=key;
    const g=paper??=surface(612,382);
    g.clearRect(0,0,612,382);
    g.save();g.translate(16,14);
    g.shadowColor='#1b0b12bd';g.shadowOffsetY=10;g.shadowBlur=15;
    g.fillStyle='#ac8b6d';g.fillRect(0,4,478,319);
    g.shadowColor='transparent';g.fillStyle='#ffefd6';g.fillRect(0,0,478,318);
    g.drawImage(img,city%3*288,Math.floor(city/3)*162,288,162,16,15,446,251);
    g.fillStyle='#433f34';g.font='italic 24px Georgia,serif';g.fillText('Kissa 25',19,298);
    g.font='16px Georgia,serif';g.fillText(towns[city].toUpperCase(),157,296);
    g.fillStyle='#78592b';g.fillText('No. '+String(n).padStart(2,'0'),322,296);
    g.save();g.translate(419,260);g.rotate(-.32);g.fillStyle='#ffeed6dd';
    g.strokeStyle='#b13c2e';g.lineWidth=3.6;g.beginPath();g.arc(0,0,40,0,tau);g.fill();g.stroke();
    g.lineWidth=2.2;g.beginPath();g.arc(0,0,35,0,tau);g.stroke();
    g.translate(-50,-50);g.lineWidth=3;g.lineJoin='round';g.lineCap='round';
    if(typeof shopMarks!=='undefined')g.stroke(new Path2D(shopMarks[city]));
    g.restore();
    const shade=g.createLinearGradient(0,318,331,0);
    shade.addColorStop(0,'#6b3b221d');shade.addColorStop(.46,'#ffd99245');shade.addColorStop(.71,'#4e372218');shade.addColorStop(1,'#4e372238');
    g.fillStyle=shade;g.fillRect(0,0,478,318);
    if(stats.count>=3)weave(g,city,days);
    g.restore();glaze(g,612,382,e.dark,.09);
    // Resolve the perspective once at double density to preserve the fine
    // stitch, stamp and silhouette when the card is only a few pixels tall.
    const tilted=print??=surface(748,246);
    tilted.clearRect(0,0,748,246);
    tilted.save();tilted.transform(1,-.089,.45,.465,0,58);
    tilted.drawImage(g.canvas,0,0);tilted.restore();
    const out=postcard??=surface(374,123);
    out.clearRect(0,0,374,123);out.imageSmoothingQuality='high';
    out.drawImage(tilted.canvas,0,0,374,123);
  }
  function card(c,e,x,y,width){
    const img=asset('cards',e.requestPaint);
    if(!img)return;
    const {stats,scene}=e;
    const city=stats.cities?.[scene]?scene:stats.last>=0?stats.last:scene;
    makeCard(e,img,city);
    c.save();
    c.translate(x,y);c.scale(width/478,width/478);
    c.drawImage(postcard.canvas,-332,-114,748,246);
    c.restore();
  }
  let petals,stem,blossomKey;
  function arrange(e,s){
    const blooms=asset('flowers',e.requestPaint),pots=asset('vases',e.requestPaint);
    const key=[s,Math.round(e.dark*32),!!blooms,!!pots].join('/');
    if(blossomKey===key)return;
    blossomKey=key;
    if(blooms){
      const g=petals??=surface(344,191);
      g.clearRect(0,0,344,191);
      g.drawImage(blooms,(s%2)*576+22,Math.floor(s/2)*384+[68,67,43,53][s],528,293,0,0,344,191);
      glaze(g,344,191,e.dark,.13);
    }
    if(pots){
      const g=stem??=surface(480,587);
      g.clearRect(0,0,480,587);
      g.drawImage(pots,[299,915,307,936][s]-240,s<2?0:585,480,585,0,0,480,585);
      glaze(g,480,587,e.dark,.12);
    }
  }
  function bouquet(c,e,x,table){
    if(!stem)return;
    c.save();c.translate(x,table-38);
    spot(c,-39,5,124,17,'#23181c',.59);
    spot(c,0,-2,58,11,'#140a0d',.96);
    spot(c,7,14,41,29,'#ffcc84',.20);
    const lean=e.motion?0:.003*Math.sin(e.t*1.3)*e.wind;
    c.transform(.55,.0,lean,.55,0,0);c.drawImage(stem.canvas,-240,e.season<2?-555:-569);
    c.restore();
  }
  function sprig(c,x,y,w){
    if(!petals)return;
    c.save();c.translate(x,y);c.scale(w/344,w/344);
    spot(c,-48,0,172,24,'#1d0d12',.48);spot(c,60,-3,96,12,'#15080a',.77);
    c.drawImage(petals.canvas,-172,-180);c.restore();
  }

  // A cached meniscus along the cold edge of the pane. Only a few beads
  // coalesce, grow and run during each minute.
  let dew;
  const panes=[[721,1583],[723,1672],[728,1672],[699,1490],[717,1672]];
  function winter(c,e){
    if(!dew){
      const g=dew=surface(520,226);
      let seed=8293;
      const random=()=>((seed=seed*16807%2147483647)/2147483647);
      spot(g,480,229,506,217,'#e0f4ff',.31);spot(g,338,226,338,68,'#effbff',.26);
      for(let i=0;i<1450;i++){
        const x=520*random()**.65,y=226*random()**.48,r=.33+random()**4*2.33;
        g.globalAlpha=.65*(x/520)*(y/226)**1.5*clamp((520-x)/75);
        g.fillStyle='#396179';g.beginPath();g.ellipse(x,y,r,r*1.2,0,0,tau);g.fill();
        g.fillStyle='#fff';g.beginPath();g.arc(x+r*.21,y+r*.65,r*.54,0,tau);g.fill();
      }
      g.globalCompositeOperation='destination-in';g.globalAlpha=1;
      const fade=g.createLinearGradient(360,0,520,0);
      fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
      g.fillStyle=fade;g.fillRect(0,0,520,226);
    }
    const [edge,right]=panes[e.scene];
    const end=Math.min(right,e.bounds?.[1]??right),start=Math.max(325,end-520);
    if(end-start<120)return;
    c.save();c.translate(start,edge-226);c.scale((end-start)/520,1);
    c.globalAlpha*=(e.scene===3?.88:.57)*(1-.28*e.dark);
    c.drawImage(dew.canvas,0,0);
    if(!e.motion)for(let i=0;i<6;i++){
      const u=(e.t/(23+i*7)+i*.682)%1,k=clamp((u-.72)*4.1);
      const x=148+i*68+Math.sin(u*41)*k*.77,y=74+(i*59)%101+49*k**3,r=1.1+2.2*u;
      c.save();c.globalAlpha*=Math.min(1,14*(1-u),6*u)*.62;
      c.fillStyle='#3b637c';c.beginPath();c.ellipse(x,y,r,r*1.35,0,0,tau);c.fill();
      c.fillStyle='#fffee3';c.beginPath();c.arc(x-.32*r,y+.69*r,.54*r,0,tau);c.fill();c.restore();
    }
    c.restore();
  }
  function draw(c,e){
    const [left,right]=e.bounds||[0,1672],width=right-left,table=e.table??869;
    if(width<=0)return;
    const alpha=nap(e);
    if(e.season===3&&e.scene<5)winter(c,e);
    const flowers=e.flower!==false,photo=e.desk!==false&&e.stats?.count>0;
    const edge=Math.min(right-width*.036,[1386,1595,1595,1460,1595,1560][e.scene]);
    const rightSeat=Math.max(edge,left+width*.96-clamp(width-990,0,204));
    const pot=e.scene===3?217:e.scene===2?116:0;
    const hasRoom=pot&&left<80&&left+.27*width>pot+196;
    if(flowers){
      arrange(e,e.season);
      if(hasRoom)bouquet(c,e,pot,table);
    }
    sleep(c,e,alpha,rightSeat,table,width);
    if(photo){
      const size=Math.min(218,width*.28);
      card(c,e,rightSeat-size*.99,table+17,size);
    }
    if(flowers&&(!hasRoom||photo)){
      const size=Math.min(122,width*.18);
      const x=photo?rightSeat-size*.47:rightSeat-size*.75;
      sprig(c,x,table+(photo?43:36),size);
    }
  }
  return {draw};
})();
