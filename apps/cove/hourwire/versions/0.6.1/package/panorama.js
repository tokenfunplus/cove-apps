// One static, time-aligned sky per strip. Repaint only the moving planes as
// the grip travels. The skyline is decorative and never sets a time window.
(() => {
  'use strict';
  const {sunlight,cloud,spark,stipple,landmark}=HourSky;
  const ink='#0d0c2b', paper='#ffefd2', tau=Math.PI*2;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rng=seed=>()=> (seed=seed*16807%2147483647)/2147483647;
  function path(c,points,fill,stroke=ink,w=1){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function circle(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function crescent(c,x,y,r){
    c.save();c.translate(x,y);c.scale(r/32,r/32);
    c.fillStyle=paper;
    c.fill(new Path2D('M6 -31A32 32 0 1 0 31 9C11 14 -11 -11 6 -31Z'));
    spark(c,18,-12,7); c.restore();
  }
  // Compute boundaries in solar elevation. Keep each sloping ink
  // separation centred on its real crossing instead of fixed 6/18 h stops.
  function sky(c,w,i,light,inks){
    const samples=Array.from({length:289},(_,j)=>light(j*w/288));
    const levels=[-16,-8,-2,5,13,23,34];
    const band=h=>levels.filter(z=>h>z).length;
    const stops=[];
    let peak=0,midnight=0;
    for(let j=1;j<samples.length;j++){
      const h=samples[j].elevation, prev=samples[j-1].elevation;
      if(h>samples[peak].elevation)peak=j;
      if(h<samples[midnight].elevation)midnight=j;
      if(band(h)!==band(prev)){
        const th=levels[Math.min(band(h),band(prev))];
        stops.push({x:(j-1+(th-prev)/(h-prev))*w/288,level:band(h),th});
      }
    }
    c.fillStyle=inks[band(samples[0].elevation)];c.fillRect(0,0,w,200);
    const lean=Math.min(44,w/27);
    for(const {x,level,th} of stops){
      const side=lean*(i===1?-1:1);
      path(c,[[x+side,0],[w+lean,0],[w+lean,200],[x-side,200]],inks[level],null);
      if(th===-8 || th===13){
        for(let n=0;n<8;n++){
          const top=x+side+n*2.6, len=125-13*n;
          const y=th<0?0:200,k=th<0?1:-1;
          const left=y?top-2*side:top;
          path(c,[[left,y],[left+1.5,y],[left-k*side*len/100,y+k*len]],th<0?inks[0]:inks[8],null);
        }
      }
    }
    const rand=rng(69+i*374);
    for(let k=0;k<w*.32;k++){
      const x=rand()*w, y=rand()*170;
      if(light(x).elevation>-5)continue;
      if(k%16===0)spark(c,x,y,4+rand()*8);
      else circle(c,x,y,rand()*1.4+.35,k%3?paper:'#95cbfc');
    }
    const sunX=clamp(w*peak/288,48,w-48),moonX=clamp(w*midnight/288,70,w-70);
    if(samples[peak].elevation>0){
      const x=sunX, y=i%2?62:65, r=clamp(w*.078,46,77);
      circle(c,x+6,y+2,r,paper);circle(c,x,y,r,inks[8]);
      c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();
      stipple(c,x-r,y-r*.44,r*.71);c.restore();
      for(let k=0;k<4;k++) {
        c.beginPath();c.arc(x,y,r-2-k*3.2,3.25+k*.07,3.76+k*.012);
        c.strokeStyle=ink;c.lineWidth=1.6-k*.28;c.stroke();
      }
    }
    if(samples[midnight].elevation<-6)crescent(c,moonX,49,clamp(w*.06,22,34));
    for(const {x,th} of stops){
      if(th===-8) {
        const l=light(x);
        cloud(c,x+14,86,.31,.65,l.evening?'#78429e':'#a549a3',l.evening);
        cloud(c,x-35,121,.29,.48,l.evening?'#392071':'#603889',!l.evening);
      }
      if(th===13)cloud(c,x-25,93,.28,.54,light(x).evening?'#ff7580':'#ffb48b',false);
    }
    for(let j=0;j<Math.ceil(w/320);j++){
      const x=j*320+rand()*160, s=light(x);
      if(s.elevation<0)continue;
      cloud(c,x,100+rand()*36,.28,.61,s.elevation>34?'#b8efe9':'#ffd4ac',i===2);
    }
  }

  function building(c,x,y,w,night,rand,back,colors){
    const side=w*.3;
    const lit=night?(back?colors[1]:colors[0]):(back?colors[10]:rand()>.4?colors[9]:paper);
    const shade=night?ink:back?colors[1]:colors[10];
    path(c,[[x,205],[x,y],[x+w-1,y-3],[x+w-1,205]],lit,ink,back?.7:1.4);
    path(c,[[x+w-side,y-2],[x+w-side,205],[x+w,205],[x+w,y+1]],shade,ink,.7);
    if(rand()>.43){
      c.fillStyle=shade;c.fillRect(x+3,y-8,w*.4,7);
      if(rand()>.54)c.fillRect(x+6,y-20,1.3,16);
    }
    const space=back?5:7;
    for(let j=x+3;j<x+w-side-2;j+=space){
      for(let k=y+3;k<199;k+=space+1){
        c.fillStyle=night&&rand()>.62?(rand()>.5?'#ffe6ad':'#faad83'):ink;
        c.fillRect(j,k-(j-x)*2/w,back?1.7:3,back?3:5);
      }
    }
    if(!back){
      c.fillStyle=ink;c.fillRect(x+w*.15,y-1,w*.69,1.8);
      for(let yy=y+6;yy<200;yy+=5)c.fillRect(x+w-side+1, yy,side-2,2);
    }
  }
  function blocks(c,w,i,light,colors,stepped){
    const rand=rng(4521+i*143);
    for(const back of [true,false]){
      for(let x=-8;x<w;){
        const width=(back?11:16)+rand()*(back?17:32);
        const y=back?127+23*Math.cos(x*.021+i)+rand()*33:146+14*Math.sin(x*.03)+rand()*37;
        building(c,x,y+(stepped?Math.sin(x*.013)*31-7:0),width,light(x).elevation<-3,rand,back,colors);
        x+=width-1;
      }
    }
  }
  function tower(c,x,y,s,dark){
    c.save();c.translate(x,y);c.scale(s,s);
    for(const e of [-19,0,19]){
      path(c,[[e,50],[e*1.24,108]],null,ink,5);
      path(c,[[e,56],[-e,88]],null,ink,2);
    }
    path(c,[[-26,6],[-26,53],[0,58],[26,53],[26,6]],dark?'#493683':'#e8838b',ink,3);
    for(let k=-24;k<25;k+=4)path(c,[[k,6],[k,53]],null,ink,k>4?3:1.1);
    path(c,[[-29,8],[0,-8],[29,8],[10,13],[-18,11]],dark?'#21205b':'#ffb4ac',ink,2);
    for(let k=0;k<3;k++)path(c,[[-26,18+k*16],[3,21+k*16],[26,19+k*16]],null,ink,2.5);
    c.restore();
  }
  function cables(c,x,w,y){
    c.save();c.translate(x,y);c.rotate(-.14);
    c.fillStyle=ink;c.fillRect(-4,-8,9,205);
    for(let i=0;i<2;i++){
      c.fillRect(-38,i*20,72,6);
      for(let t=-32;t<32;t+=20)c.fillRect(t,i*20-6,5,9);
    }
    c.restore();
    for(let i=0;i<5;i++){
      c.beginPath();c.moveTo(x-27+i*13,y+3+i%2*18);
      c.quadraticCurveTo(x+w*.55,y+106-i*6,x+w,y+16+i*8);
      c.lineWidth=i%3===0?2.6:1.3;c.strokeStyle=ink;c.stroke();
    }
  }
  // The position of each band comes from the same solar model. Its pigment
  // and the distant silhouettes belong to the city's illustration.
  const tones={
    berry:  ['#23143e','#492060','#883888','#ea396c','#ff555a','#ff9071','#ffd5a4','#ffb8bd','#cd215b','#fd7c9b','#96476b'],
    ice:    ['#071e47','#183273','#414caa','#af65c5','#ff7f97','#ffb496','#fff2c6','#75dafa','#ff4961','#bafaff','#1471ac'],
    forest: ['#072f39','#10425c','#286775','#b06895','#ff8877','#ffb779','#fcf7c2','#92f0d9','#ff815a','#78d987','#176e5b'],
    amber:  ['#21163e','#402061','#843574','#cb303b','#ff6727','#ffa234','#ffcf78','#ffe1a3','#fc513d','#ff9e50','#a74448'],
    iris:   ['#180e48','#341968','#7341ae','#cb53ad','#ff6384','#ff9681','#ffe7b3','#c6baff','#ff4675','#cc93e3','#655295'],
    sea:    ['#151446','#302068','#70409f','#dc3b84','#ff566d','#ff927e','#ffd1a1','#7bdaee','#ff4166','#9bd0ee','#34578c']
  };
  const waterfront=new Set(['london','guangzhou','hong-kong','toronto','wuhan','shanghai','vancouver','sydney',
    'rio-de-janeiro','singapore','istanbul','amsterdam','bangkok','san-francisco','mumbai','chengdu','hangzhou']);
  const hills=new Set(['hangzhou','chongqing','vancouver','rio-de-janeiro','seoul','los-angeles','seattle','hong-kong','nanjing']);
  function ridge(c,w,light,colors,seed,lake){
    const rand=rng(seed);
    for(let j=0;j<(lake?3:1);j++){
      const height=x=>114+23*j-22*Math.sin(x*.013+seed+j*2)-8*Math.sin(x*.054+seed);
      const outline=[[0,201]];
      for(let x=0;x<w+7;x+=5)outline.push([x,height(x)-rand()*6]);
      outline.push([w+8,201]);
      c.save();
      path(c,outline,ink,ink,3);
      c.clip();
      for(let x=0;x<w;x+=8){
        const night=light(x).elevation<-3;
        c.fillStyle=night?colors[2-j]:[colors[9],colors[10],'#0d483b'][j];
        c.fillRect(x,0,9,202);
        path(c,[[x,height(x)+3],[x-20,height(x)+20+rand()*26],[x-14,height(x)+19]],ink,null);
      }
      c.restore();
    }
  }
  function river(c,w,light,colors){
    const rand=rng(2167);
    c.fillStyle=ink;c.fillRect(0,174,w,26);
    for(let x=0;x<w;x+=5){
      c.fillStyle=light(x).elevation<-3?colors[1]:colors[9];
      c.fillRect(x,178,6,22);
    }
    for(let n=0;n<w*.34;n++){
      const x=rand()*w, y=180+rand()*20;
      const shade=light(x).elevation<-3?'#ffac75':paper;
      c.fillStyle=rand()<.67?ink:shade;c.fillRect(x,y,3+rand()*26,rand()*1.7+.5);
    }
  }
  function build(canvas,city,start,end,i,redraw){
    const height=canvas.clientHeight, width=canvas.clientWidth;
    if(!height||!width)return ()=>{};
    const px=Math.min(2.4,Math.max(1.3,devicePixelRatio));
    canvas.width=Math.ceil(width*px); canvas.height=Math.ceil(height*px);
    const w=clamp(200*width/height,380,2550);
    const ctx=canvas.getContext('2d');
    const layer=()=>{
      const page=document.createElement('canvas');
      page.width=canvas.width;page.height=canvas.height;
      const c=page.getContext('2d');
      c.setTransform(page.width/w,0,0,page.height/200,0,0);
      return c;
    };
    const inset=(width-canvas.parentElement.clientWidth)/2;
    const far=layer(), light=x=>sunlight(start+(x/w*width-inset)/(width-2*inset)*(end-start),city);
    const kind=city.id,colors=tones[HourSky.inkFamily(city)];
    const seed=[...kind].reduce((sum,ch)=>sum+ch.charCodeAt(0),i);
    sky(far,w,i,light,colors);
    if(hills.has(kind))ridge(far,w,light,colors,seed,kind==='hangzhou');
    if(kind!=='hangzhou')blocks(far,w,seed,light,colors,kind==='chongqing');
    if(waterfront.has(kind))river(far,w,light,colors);
    const main=landmark(city,redraw);
    const front=layer();
    const compact=w<660;
    if(kind==='new-york'){
      tower(front,w*.72,111,.92,light(w*.72).light<.5);
      tower(front,w*.76,138,.66,light(w*.76).light<.5);
    }else if(kind==='tokyo'){
      cables(front,w*.20,w*.34,97);
      cables(front,w*.54,w*.34,126);
    }
    const clouds=layer();
    const num=Math.ceil(w/282);
    for(let j=0;j<num;j++){
      const x=(j+.22+(i%2)*.29)*w/num;
      const y=39+Math.cos(j*9+i*1.7)*26;
      const size=compact?.32:.51;
      const s=light(x);
      cloud(clouds,x-(j%2?-1:1)*size*198,y,size,.41,s.elevation<-7?colors[2]:paper,!!(j%2),true);
    }
    const center=({ 'new-york':.148, london:.45, tokyo:.827 })[kind]??[.22,.53,.78,.34][i];
    const span=clamp(w*.34,compact?220:355,460);
    const left=clamp(center*w-span/2,-span*.15,w-span*.85);
    const h=compact?191:196;
    const dx=canvas.width/w,dy=canvas.height/200;
    return ms=>{
      const local=sunlight(ms,city);
      const drift=reduced.matches?0:((ms-start)/(end-start)-.5);
      ctx.setTransform(1,0,0,1,0,0);
      ctx.drawImage(far.canvas,0,0);
      ctx.drawImage(clouds.canvas,drift*42*dx,0);
      ctx.setTransform(dx,0,0,dy,0,0);
      if(main){
        ctx.save();
        ctx.translate(left-drift*18,204);
        ctx.transform(1,0,[.14,-.1,-.18,.12][i],1,0,0);
        HourSky.paintLandmark(ctx,city,main,local,0,-h,span,h);
        ctx.restore();
      }
      ctx.setTransform(1,0,0,1,0,0);
      ctx.drawImage(front.canvas,-drift*30*dx,0);
    };
  }
  globalThis.HourPanorama={build};
})();
