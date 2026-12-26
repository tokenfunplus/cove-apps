// The sky and the clock share an instant. Daylight is an approximation for
// illustration only. It never enters availability or time zone arithmetic.
(() => {
  'use strict';
  const PI = Math.PI, rad = PI / 180;
  const ink = '#0d0c2b', cream = '#ffefd6';
  const clamp = v => Math.max(0, Math.min(v, 1));
  const smooth = (a,b,x) => {
    const t = clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  };
  function sunlight(ms, city) {
    const d = new Date(ms);
    const day = (ms - Date.UTC(d.getUTCFullYear(), 0, 1))/86400000;
    const g = 2*PI*(day-.5)/365.2422;
    const eq = 229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)
      -.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
    const dec = .006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)
      +.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
    const h = (day%1*360 + city.lon + eq/4 - 180)*rad;
    const lat = city.lat*rad;
    const elevation = Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(h))/rad;
    const light = smooth(-12,13,elevation);
    const blue = smooth(23,52,elevation);
    return {elevation, light, blue, phase:h, evening:Math.sin(h)>0};
  }
  const mix = (a,b,t) => a.map((value,i) => Math.round(value+(b[i]-value)*t));
  const rgb = c => 'rgb('+c.join(',')+')';
  function palette({light,blue,phase},city) {
    const [,shade,daylight]=shapes.get(art(city.id)).inks;
    const tint=mix([255,116,117],[253,68,112],smooth(-.44,.44,Math.sin(phase)));
    const warm = mix(shade,tint,light);
    return blue<.5?mix(warm,[255,185,152],blue*2):mix([255,185,152],mix([118,215,231],daylight,.46),blue*2-1);
  }

  // Source extents stop inside each inked edge. Each sheet holds four
  // cutouts. The last number places the focal point for narrow portraits.
  const plates = [
    [['new-york',11,6,792,480,44], ['london',825,5,1608,481,48],
     ['tokyo',11,504,792,958,65], ['generic',824,510,1607,958,66]],
    [['shanghai',12,6,765,489,58], ['san-francisco',802,0,1554,489,65],
     ['paris',12,506,765,990,55], ['sydney',802,515,1554,990,65]],
    [['beijing',17,0,770,479,71], ['hong-kong',802,5,1550,479,48],
     ['singapore',17,515,770,991,47], ['seoul',802,512,1550,991,49]],
    [['los-angeles',14,6,770,480,56], ['vancouver',798,10,1554,480,47],
     ['berlin',14,511,770,984,43], ['taipei',798,511,1554,984,61]],
    [['guangzhou',14,5,770,479,65], ['shenzhen',798,7,1554,479,58],
     ['hangzhou',14,510,770,985,68], ['chongqing',798,513,1554,985,58]],
    [['chengdu',13,5,771,517,52], ['xian',797,6,1554,517,57],
     ['wuhan',13,544,771,986,74], ['nanjing',797,544,1554,986,48]],
    [['dubai',16,4,767,479,65], ['toronto',802,4,1552,479,54],
     ['mumbai',16,499,767,988,41], ['bangkok',802,498,1552,988,64]],
    [['rome',16,9,773,482,37], ['amsterdam',795,9,1551,482,35],
     ['barcelona',16,501,773,983,54], ['istanbul',795,501,1551,983,49]],
    [['seattle',15,6,765,477,36], ['chicago',804,6,1552,477,49],
     ['rio-de-janeiro',15,511,765,981,30], ['cairo',804,511,1552,981,38]]
  ];
  // Keep the temperature of the local ink in both twilight and shadow.
  // Sun position always drives the day/night transition, not the palette.
  const inks={
    berry:  ['#320d40',[113,49,114],[255,155,180]],
    ice:    ['#09183c',[44,71,151],[113,217,244]],
    forest: ['#081c35',[33,93,115],[133,232,197]],
    amber:  ['#271137',[100,52,107],[255,190,113]],
    iris:   ['#1b0b40',[86,51,152],[183,161,255]],
    sea:    ['#101642',[57,61,139],[111,221,227]]
  };
  const families=[
    ['berry','sea','iris','ice'],
    ['iris','amber','ice','forest'],
    ['amber','sea','forest','berry'],
    ['amber','forest','amber','iris'],
    ['berry','ice','forest','amber'],
    ['forest','amber','sea','iris'],
    ['amber','ice','berry','forest'],
    ['amber','berry','iris','sea'],
    ['iris','amber','forest','amber']
  ];
  const shapes=new Map();
  plates.forEach((plate,i)=>{
    for(const [j,[id,x,y,right,bottom,focus]] of plate.entries()){
      shapes.set(id,{family:families[i][j],sheet:'ink-'+(i+1),x,y,w:right-x,h:bottom-y,focus,inks:inks[families[i][j]]});
    }
  });
  const art = id => shapes.has(id) ? id : 'generic';
  const hasLandmark = city => art(city.id)!=='generic';
  const images = new Map(), tiles = new Map();
  const frame = (width,height) => Object.assign(document.createElement('canvas'),{width,height});
  const sheetURL = name => 'art/'+name+'.png';

  // The cut for each lit facade lives in the tile's 778 x 466 coordinates.
  // Only ink that is already present can catch light, even on latticework.
  const highlights={
    'new-york':'M276 235L282 187L331 0H366L402 147L416 150L431 199L443 201L491 367L472 364L456 373L463 408L391 371L388 339L354 348L348 327L326 313L285 338Z',
    london:'M199 351L228 12H266L309 102L300 358ZM570 106H610L630 161L653 401L595 399L589 190ZM350 382L354 330L379 327L470 346L471 394Z',
    tokyo:'M246 315L584 0H652L565 186L614 345L427 450ZM155 296L275 355L260 408L141 345ZM244 205L316 245L307 290L233 247ZM562 466L571 442L686 395L702 466Z',
    shanghai:'M401 155L431 0H482L531 363L451 396Z',
    'san-francisco':'M398 0H523L561 407L488 377Z',
    paris:'M243 366L423 0H489L548 365L459 365L414 324L321 365Z',
    sydney:'M231 167L317 36L650 0L778 138L770 314L384 366Z',
    beijing:'M384 296L526 71L665 63L778 304V384L458 446Z',
    'hong-kong':'M361 337L576 186L736 295L711 429L414 441Z',
    singapore:'M88 7L580 127L568 187L113 64Z',
    seoul:'M61 182L244 26L637 228L689 317L353 284Z',
    'los-angeles':'M278 344L477 177L703 254L778 375L455 398Z',
    vancouver:'M55 307L225 178L488 281L533 386Z',
    berlin:'M549 0H602L691 320L623 333ZM127 116L593 269L568 326L80 188Z',
    taipei:'M442 31L502 0L565 421L442 416Z',
    guangzhou:'M472 0H565L604 444L438 441ZM0 353L172 175L341 210L403 322L223 275L0 460Z',
    shenzhen:'M438 0H503L599 400L363 306Z',
    hangzhou:'M411 174L497 0L628 129L598 246L464 276ZM61 408L284 281L597 384L650 421L393 346L185 371Z',
    chongqing:'M382 193L778 37V352L154 466Z',
    chengdu:'M13 0L219 12L136 270L27 230ZM590 0H660L694 329L616 304Z',
    xian:'M212 168L464 3L724 125L778 218L312 278Z',
    wuhan:'M479 194L598 0H644L752 180L678 325L501 258Z',
    nanjing:'M86 187L165 66L414 224L336 276Z',
    dubai:'M422 384L526 0H567L659 358Z',
    toronto:'M394 168L457 0H496L437 418L377 440Z',
    mumbai:'M421 272L587 81L778 213V312ZM44 150L256 0L427 190L292 263Z',
    bangkok:'M338 232L476 0H544L636 315L464 288Z',
    rome:'M54 157L182 0L426 44L543 279L422 191L170 98Z',
    amsterdam:'M155 266L185 53L262 0L273 204L196 256Z',
    barcelona:'M268 180L373 0H520L646 338L355 294Z',
    istanbul:'M180 213L303 64H414L578 209L389 253Z',
    seattle:'M119 144L167 36L331 0L425 107L336 161L254 345L185 317Z',
    chicago:'M310 160L381 0H452L447 316L330 318Z',
    'rio-de-janeiro':'M54 0H313L254 158L123 187Z',
    cairo:'M157 242L258 102L385 132L429 258L266 278Z'
  };
  function tile(id,redraw){
    if(tiles.has(id))return tiles.get(id);
    const {sheet,x,y,w,h,inks:[shadow]}=shapes.get(id);
    let img=images.get(sheet);
    if(!img){
      img=new Image();
      images.set(sheet,img);
      img.src=sheetURL(sheet);
    }
    if(!img.complete){
      if(redraw)img.addEventListener('load',redraw,{once:true});
      return null;
    }
    if(!img.naturalWidth)return id==='generic'?null:tile('generic',redraw);
    const day=frame(778,466),dark=frame(778,466);
    day.getContext('2d').drawImage(img,x,y,w,h,0,0,778,466);
    const c=dark.getContext('2d');
    c.drawImage(day,0,0);
    c.globalCompositeOperation='source-atop';
    c.fillStyle=shadow;
    c.globalAlpha=id==='tokyo'?.02:.13;
    c.fillRect(0,0,778,466);
    c.globalAlpha=id==='tokyo'?.31:.59;
    c.fill(new Path2D('M0 0H778V466H0Z'+(highlights[id]||'')),'evenodd');
    const entry={day,dark};
    if(tiles.size>=8)tiles.delete(tiles.keys().next().value);
    tiles.set(id,entry);
    return entry;
  }
  // Draw the same light sequence on the main dial, timeline and city cards.
  function paintLandmark(c,city,pair,s,x,y,w,h){
    const id=art(city.id);
    c.save();
    c.translate(x,y); c.scale(w/778,h/466);
    if(s.light>0) c.drawImage(pair.day,0,0);
    if(s.light<1){
      const alpha=c.globalAlpha;
      c.globalAlpha=alpha*(1-s.light);
      c.drawImage(pair.dark,0,0);
      c.globalAlpha=alpha;
    }
    HourLights.draw(c,id,pair,s);
    c.restore();
  }
  function paintPortrait(canvas,city,ms){
    const id=art(city.id);
    canvas.width=500;canvas.height=170;
    canvas.style.setProperty('--focus',shapes.get(id).focus+'%');
    const c=canvas.getContext('2d');
    const s=sunlight(ms,city),dark=s.elevation<-5;
    function drawCard(){
      const pair=tile(id,drawCard);
      if(!pair)return;
      c.fillStyle=rgb(palette(s,city));
      c.fillRect(0,0,500,170);
      c.beginPath();c.arc(365,82,111,0,2*PI);c.fillStyle=dark?'#241955':'#ff4166';c.fill();
      cloud(c,12,9,.69,.45,dark?'#7d53af':'#ffefd2',false,true);
      paintLandmark(c,city,pair,s,0,-31,500,220);
    }
    drawCard();
  }

  // Tapering pen outlines on the two families of clouds.
  const wisp = new Path2D('M0 60 Q50 50 64 36 Q71 30 58 33 C73 20 130 28 143 16 Q138 22 134 25 C193 0 230 42 273 13 Q297 -5 262 3 C309 -18 350 10 302 28 Q338 24 342 12 Q339 37 282 41 Q221 45 229 54 C256 68 329 47 378 62 Q339 57 329 65 Q374 61 420 74 C386 70 357 64 292 75 Q319 65 311 65 C277 61 188 90 179 56 Q162 66 174 76 C134 50 217 37 190 34 Q177 33 155 43 L160 36 Q131 50 91 47 Q112 43 119 37 Q62 40 0 60Z');
  const mass = new Path2D('M-420 210 Q-436 145 -363 132 C-410 96 -343 71 -309 104 C-332 56 -266 21 -227 62 C-223 -9 -96 -24 -70 25 Q-42 9 -21 38 Q-6 16 45 46 C70 50 75 81 121 74 Q109 86 92 83 Q138 101 176 79 Q172 94 139 101 C178 105 176 86 213 91 Q253 27 306 92 C342 54 403 107 371 130 Q425 96 462 146 Q534 141 567 246Q607 281 629 423L-538 423Q-565 249 -420 210Z');
  const curls = new Path2D('M-298 82q19-26 39-24 m59-23q13-26 52-26 m-37 22q7-11 13-12 m98 45q16 12 52 4 q16-8 28 1 m-34 4q11-5 19-4 m230 42q35-30 57-7 m21-15q22 2 21 18 M-366 163l55-8 -24 9 109-14');
  function cloud(c,x,y,w,h,color,flip=false,small=false) {
    c.save();
    c.translate(x,y); c.scale(flip?-w:w,h);
    c.lineWidth=1.5; c.lineJoin='round'; c.strokeStyle=ink; c.fillStyle=color;
    c.fill(small?wisp:mass); c.stroke(small?wisp:mass);
    if (!small) c.stroke(curls);
    c.restore();
  }
  function spark(c,x,y,r) {
    c.save(); c.translate(x,y); c.scale(r,r);
    c.fillStyle=cream;
    c.fill(new Path2D('M0 -1Q.04 -.03 1 0Q.03 .05 0 1Q-.04 .04 -1 0Q-.04 -.04 0 -1'));
    c.restore();
  }

  // Transverse cuts on the outer edge of the chapter ring.
  const baseline = x => 448+0.000335*(x-610)**2;
  function edge(c,offset,color,width,end=1620,start=-20) {
    c.beginPath();
    for(let x=start;x<=end;x+=4) c.lineTo(x,baseline(x)+offset);
    c.lineWidth=width; c.strokeStyle=color; c.stroke();
  }
  function stipple(c,x,y,r) {
    c.save(); c.fillStyle=ink;
    c.beginPath();
    for(let i=-r;i<r;i+=7) for(let j=-r;j<r;j+=7) {
      const size=3*(1-(i*i+j*j)/(r*r));
      if(size>.25) { c.moveTo(x+i+(j%2)*2+size,y+j); c.arc(x+i+(j%2)*2,y+j,size,0,2*PI); }
    }
    c.fill();c.restore();
  }
  // Side streets run past the frame. They continue the single-city view
  // without mirroring the same building or train on either side.
  function street(c,right,light) {
    c.save();
    if(right){c.translate(1600,198);c.scale(-1,1)}
    const wall=rgb(mix([56,39,111],right?[66,135,224]:[249,79,119],light));
    const edge=rgb(mix([100,74,160],[255,222,174],light));
    for(let i=0;i<5;i++){
      c.save();
      c.translate(330-i*91,365-i*22-(i%2)*67);
      c.transform(1,.23,.18,1,0,0);
      const b=new Path2D('M0 0H66L94 14V417H0Z');
      c.fillStyle=ink;c.fill(b);
      c.fillStyle=wall;c.fillRect(5,4,57,416);
      c.fillStyle=edge;c.fillRect(5,4,57,4);
      c.fillRect(16,-17,31,17);
      c.fillStyle=ink;c.fillRect(20,-14,27,13);
      for(let k=0;k<8;k++){
        c.fillStyle=(k+i)%3===0?rgb(mix([13,12,43],[255,225,136],smooth(.8,.22,light+(i+k)%4*.09))):ink;
        c.fillRect(15,16+28*k,11,19);
        c.fillRect(37,16+28*k,14,19);
        c.fillStyle=wall;c.fillRect(70,23+28*k,7,15);
      }
      c.restore();
    }
    c.restore();
  }
  const cityLayouts = {
    1: [[800,1030]],
    2: [[370,890],[1210,908]],
    3: [[301,667],[794,598],[1289,617]],
    4: [[155,546],[592,506],[1015,510],[1430,552]]
  };
  // Perspective cuts belong only to the sky. Buildings cross them in front.
  const gutter=(layout,i)=>i===0?-260:i===layout.length?1860:
    (layout[i-1][0]+layout[i][0])/2;
  const seam=(x,y)=>x+(318-y)*.315;

  // Build the halftone corners once, in design coordinates.
  const dots=new Map();
  function corner(c,x,y,r){
    if(!dots.has(r)){
      const tile=frame(r*2,r*2);
      stipple(tile.getContext('2d'),r,r,r);
      dots.set(r,tile);
    }
    c.drawImage(dots.get(r),x-r,y-r);
  }
  const disc=new Path2D();
  disc.arc(0,0,1,0,PI*2);
  const crescent=new Path2D('M.28 -.96A1 1 0 1 1 -.99 .10A.85 .85 0 0 0 .28 -.96Z');
  function orb(c,x,y,r,fill,moon,glint){
    c.save();
    c.translate(x,y); c.rotate(-.19);
    c.save();c.scale(r,r);
    c.fillStyle=cream;
    if(!moon){c.translate(.04,.023);c.fill(disc);c.translate(-.04,-.023)}
    c.fillStyle=fill;c.fill(disc);
    if(moon){
      c.fillStyle=cream;c.fill(crescent);

    }
    c.restore();
    if(!moon){
      c.save();
      c.beginPath();c.arc(0,0,r,0,PI*2);c.clip();
      corner(c,-.87*r,-.53*r,95);
      c.restore();
    }
    c.strokeStyle=moon?'#ba9bf4':cream;c.lineWidth=1.7;
    c.beginPath();c.ellipse(0,4,r*1.43,r*.35,-.12,.32,3.29);c.stroke();
    c.beginPath();c.ellipse(0,10,r*1.48,r*.37,-.12,2.39,3.13);c.stroke();
    spark(c,r*1.24,r*.04,glint);
    c.restore();
  }

  function skyPanel(c,layout,i,s,city,shift){
    const [x,w]=layout[i], n=layout.length;
    const left=gutter(layout,i), right=gutter(layout,i+1);
    const [,shade,day]=shapes.get(art(city.id)).inks;
    const dusk=smooth(9,-11,s.elevation), deep=smooth(-5,-25,s.elevation);
    const warm=mix([255,125,116],[253,81,108],smooth(-.55,.55,Math.sin(s.phase)));
    const noon=smooth(22,49,s.elevation);
    const horizon=mix(warm,day,noon);
    const twilight=mix(mix(horizon,[221,60,121],smooth(10,0,s.elevation)),shade,smooth(1,-12,s.elevation));
    const upper=mix(twilight,[13,12,43],deep*.88);
    const lower=mix(mix([255,200,139],day,noon),shade,dusk);
    const glint=1-smooth(-13,-2,s.elevation);
    const drift=Math.sin(s.phase)*w*.095;
    const lightCloud=rgb(mix([255,239,211],mix(shade,[182,124,250],.44),dusk));
    c.save();
    c.beginPath();c.moveTo(seam(left,0),0);c.lineTo(seam(right,0),0);
    c.lineTo(seam(right,800),800);c.lineTo(seam(left,800),800);
    c.closePath();c.clip();
    c.fillStyle=rgb(upper); c.fillRect(0,0,1600,810);

    // Broad ink bands separate the hot horizon and the cooler upper register.
    const level=baseline(x)-(n===4?222:270)+s.light*16;
    c.save();c.translate(x+shift*5,level);c.rotate(i%2?-.112:.091);
    c.fillStyle=rgb(mix(upper,lower,.52));c.fillRect(-1000,0,2000,570);
    c.fillStyle=rgb(lower);c.fillRect(-1000,42,2000,570);
    c.restore();
    if(glint>0){
      c.globalAlpha=glint;
      for(let k=0;k<64;k++){
        const sx=x+(k*137.38%w)-w/2-drift*.18, sy=57+k*53.81%362;
        if(k%13===0)spark(c,sx,sy,k%26?6:12);
        else{c.fillStyle=k%4?cream:'#99d8ff';c.fillRect(sx,sy,k%2+1,k%2+1)}
      }
      c.globalAlpha=1;
    }
    // The sun drops below the skyline before the lunar arc takes over.
    // The moon is illustrative. Sunlight, not the arc, controls lamp timing.
    const orbit=Math.sin(s.phase);
    const radius=Math.min(w*[.247,.289,.255,.175][i],238);
    const horizonY=baseline(x)+radius*.5;
    const rise=smooth(-8,38,s.elevation);
    if(s.elevation>-5){
      const sunX=x+w*(.10+.344*orbit)-shift*7;
      const sunY=horizonY-(horizonY-140)*Math.sqrt(rise);
      c.globalAlpha=smooth(-5,3,s.elevation);
      const color=rgb(mix([255,231,162],[255,62,90],noon));
      orb(c,sunX,sunY,radius,color,false,10);
      c.globalAlpha=1;
    }
    const moon=smooth(1,-11,s.elevation);
    if(moon>0){
      const mx=x+w*(.16-.094*orbit)-shift*10;
      const my=224+360*(1-moon)+39*Math.cos(s.phase);
      c.globalAlpha=moon;
      orb(c,mx,my,Math.min(w*[.152,.208,.176,.128][i],149),rgb(mix([178,42,120],shade,deep*.81)),true,11);
      spark(c,mx-31,my-45,13);spark(c,mx+7,my-57,5);
      c.globalAlpha=1;
    }
    // These thin ribbons travel further than the distant disc. Keep open
    // space around the tips of the landmarks rather than filling every gap.
    const cloudX=x+drift+shift*21;
    cloud(c,cloudX,level+95,(w+160)/750,.87,rgb(palette(s,city)),!!(i%2));
    cloud(c,cloudX-w*.62,114+i%2*58+orbit*34,w/712,.60,lightCloud,false,true);
    if(i%2===0)cloud(c,cloudX+w*.64,level-46-orbit*24,w/726,.7,lightCloud,true,true);
    if(i){
      const a=seam(left,0);
      c.strokeStyle=ink;c.lineWidth=18;
      c.beginPath();c.moveTo(a,0);c.lineTo(seam(left,700),700);c.stroke();
      c.lineWidth=3;
      c.beginPath();c.moveTo(a+17,0);c.lineTo(seam(left,500)+9,500);c.stroke();
    }
    c.restore();
  }

  function draw(canvas,cities,ms,anchor,redraw,shift=0) {
    const c=canvas.getContext('2d'),u=canvas.width/1600;
    c.setTransform(u,0,0,canvas.height/920,0,0);
    c.fillStyle=ink;c.fillRect(0,0,1600,920);
    const n=cities.length,layout=cityLayouts[n];
    const lights=cities.map(city=>sunlight(ms,city));
    for(let i=0;i<n;i++)skyPanel(c,layout,i,lights[i],cities[i],shift);
    corner(c,0,63,132);
    // Overlap the silhouettes and plant each one along the tangent to the arc.
    if(n===1){
      street(c,false,lights[0].light);
      street(c,true,lights[0].light);
    }
    for(const [i,[x,w]] of layout.entries()) {
      const id=art(cities[i].id);
      const img=tile(id,redraw);
      if(!img) continue;
      const center=x+shift*(i===anchor?21:13);
      const span=w+(i===n-1&&n>1?40:0);
      const angle=Math.atan((center-610)*.00067);
      const scale=id==='london' ? .98 : 1;
      const h=Math.min(n===1?437:402,w*(id==='new-york'?.645:.60))*scale;
      c.save();
      c.translate(center,baseline(center)+.000335*(w*.5)**2+(id==='london'?-24:2));
      c.rotate(angle);
      if(id==='generic' && i%2===1)c.scale(-1,1);
      if(n>1 && (id==='tokyo'||i===n-1))c.transform(1,0,.135,1,0,0);
      if(id==='london') {
        c.fillStyle='#316c8b';c.fillRect(-w/2,-5,w,80);
      }
      paintLandmark(c,cities[i],img,lights[i],-w/2,-h,span,h);
      c.restore();
    }
    c.beginPath();
    for(let x=0;x<=1600;x+=4) c.lineTo(x,baseline(x));
    c.lineTo(1600,920); c.lineTo(0,920); c.closePath();
    c.fillStyle=ink;c.fill();
    const trim=c.createLinearGradient(0,0,1600,0);
    ['#346bdf','#ff3076','#388bfe','#ff316a','#4d96ff'].forEach((col,i)=>trim.addColorStop(i/4,col));
    edge(c,15,trim,23); edge(c,4,ink,15); edge(c,4,cream,8);
    for(const side of [0,1600]){
      c.save();c.translate(side,baseline(side)+12);
      c.rotate(Math.atan((side-610)*.00067)); c.scale(side?-1:1,1);
      c.fillStyle=side?'#53389b':'#3475e4';
      c.fill(new Path2D('M-160 2 Q158 -8 402 25 Q135 13 -155 155Z'));
      c.fillStyle=side?'#377be0':'#fb2c65';
      c.fill(new Path2D('M-124 6 L344 10 L162 24 L204 17 Q126 27 -137 111Z'));
      corner(c,0,83,104);
      c.restore();
    }
  }
  globalThis.HourSky={draw,hasLandmark,paintPortrait,paintLandmark,inkFamily:city=>shapes.get(art(city.id)).family,sunlight,cloud,spark,stipple,landmark:(city,onLoad)=>tile(art(city.id),onLoad)};
})();
