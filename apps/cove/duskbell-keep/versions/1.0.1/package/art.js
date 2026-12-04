import { WIDTH, HEIGHT, BOW, enemyY } from "./engine.js";

const sprites = {
  moss: ["    ggg    ","  gglllgg  "," glldlldlg ","gglwwlwwlgg","glldkldkllg"," dgggggggd ","   gg gg   "],
  moth: ["pp       pp","plp     plp","pllp f pllp"," pplffflpp ","  ppwwfpp  ","   dfffd   ","    d d    "],
  shell: ["      mmm     ","   mmmllhm    ","  mmlhlhlhm   "," mllhlhlhlhm  "," mmhmmmmmmmhg "," dddddgggwwggg","   dg  gggkkg ","  ddd  ddd    "],
  king: [" m   m   m    "," mm mmm mm    ","  mmmmmmm     ","  pppppppp    "," pddwwdwwdp   "," pddkkdkkdp   ","pppdlllldppp  ","pplggmmgglppp ","ppllgmmgllpppp","pdllggggllddpp","  dddd dddd   "," ddkk   kkdd  "],
  archer: ["    gggg   ","   gllggg  ","   kffgg   ","   fffgg   ","    rrrd   ","  ggglgg   "," fffgllg   ","    ggggrr ","    ddkk   ","   dd  kk  ","  kkk  kkk "],
};
const inks = {g:"#728755",l:"#afbd78",d:"#4b4444",k:"#302d3e",w:"#fbe7af",p:"#8c587b",f:"#dfad78",m:"#c78e4d",h:"#e9bd69",r:"#b65345"};
function rect(c,x,y,w,h,color) { c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),w,h); }
const surfaces = new Map();
function sprite(c, name, x, y, scale=1, mode="base", step=0) {
  const key = name + mode + step;
  let tile = surfaces.get(key);
  if (!tile) {
    const rows=sprites[name], palette=mode==="ice"?frostInks:inks;
    tile=document.createElement("canvas"); tile.width=Math.max(...rows.map(row=>row.length))+2; tile.height=rows.length+2;
    const brush=tile.getContext("2d");
    rows.forEach((line,row)=>Array.from(line).forEach((pixel,col)=>{
      if (!palette[pixel]) return;
      let dx=0,dy=0;
      if(step && name==="moth" && Math.abs(col-5)>2) dy=2;
      if(step && name!=="moth" && row>=rows.length-2) dx=col<rows[0].length/2?1:-1;
      if(step && name==="king" && pixel==="p" && row>6) dx=-1;
      rect(brush,1+col+dx,row+dy,1,1,mode==="hit"?"#ffe1ac":palette[pixel]);
    }));
    surfaces.set(key,tile);
  }
  c.drawImage(tile,Math.round(x-scale),Math.round(y),tile.width*scale,tile.height*scale);
}
function pixels(c,x,y,ex,ey,color,size=1) {
  const count=Math.max(1,Math.abs(ex-x),Math.abs(ey-y));
  for(let i=0;i<=count;i++) rect(c,x+(ex-x)*i/count,y+(ey-y)*i/count,size,size,color);
}
function pine(c,x,ground,h,color) {
  rect(c,x-1,ground-h,2,h,color);
  for(let i=2;i<h-2;i+=2){
    const w=Math.floor((i/h)*h*.23) - (Math.floor(i/5)%2);
    rect(c,x-w,ground-h+i,Math.max(2,2*w+1),2,color);
  }
}
function hill(c,points,bottom,color) {
  for(let i=1;i<points.length;i++){
    const [x0,y0]=points[i-1], [x1,y1]=points[i];
    for(let x=x0;x<x1;x+=2){
      const y=Math.round((y0+(y1-y0)*(x-x0)/(x1-x0))/2)*2;
      rect(c,x,y,2,bottom-y,color);
    }
  }
}
function landscape() {
  const bg=document.createElement("canvas"); bg.width=WIDTH; bg.height=HEIGHT;
  const c=bg.getContext("2d"); let seed=719;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const sky=["#39304e","#4a385d","#604266","#794e70","#975d77","#b87580","#d89488","#e9aa8a","#f3c599"];
  sky.forEach((color,i)=>rect(c,0,i*15,WIDTH,16,color));
  for(let i=0;i<66;i++){
    const x=rand()*WIDTH,y=rand()*78;
    rect(c,x,y, i%8===0?3:1,1,"#eaceb3");
    if(i%8===0)rect(c,x+1,y-1,1,3,"#eaceb3");
  }
  for(let y=-20;y<=20;y+=2){
    const half=Math.floor(Math.sqrt(420-y*y)/2)*2;
    rect(c,300-half,65+y,2*half,2,y<8?"#ffe1a1":"#f9c58b");
  }
  for(let i=0;i<34;i++){
    const x=rand()*WIDTH,y=36+Math.floor(rand()*43),w=6+Math.floor(rand()*35);
    rect(c,x,y,w,2,"#96607b");rect(c,x+3,y+2,Math.max(w-5,1),1,"#c78387");
  }
  hill(c,[[0,116],[34,93],[49,99],[81,75],[101,87],[125,63],[153,91],[173,82],[206,112],[246,78],[265,86],[289,66],[319,89],[337,79],[385,111],[417,78],[446,99],[480,71]],138,"#8f677e");
  hill(c,[[0,108],[37,123],[56,109],[79,113],[112,101],[150,125],[198,98],[229,122],[262,98],[294,112],[333,90],[368,103],[401,87],[442,109],[480,100]],140,"#715970");
  rect(c,0,134,WIDTH,25,"#bf8684");
  for(let i=0;i<94;i++)rect(c,rand()*WIDTH,135+rand()*20,3+Math.floor(rand()*18),1,i%3?"#d89988":"#a57381");
  const stone="#5e5066";
  rect(c,147,103,60,28,stone);rect(c,155,95,11,27,stone);rect(c,186,88,9,38,stone);
  for(const [x,y,w] of [[153,95,15],[184,88,14],[144,111,15],[170,106,17],[198,109,12]]){
    for(let r=0;r<w;r+=2)rect(c,x+Math.floor(r/2),y-r,w-r,2,stone);
    rect(c,x+w/2,y-w-2,1,5,stone);
  }
  for(let i=0;i<8;i++)rect(c,151+i*7,115,2,5,"#dfab8f");
  hill(c,[[0,141],[43,145],[81,139],[112,144],[147,130],[189,126],[222,136],[246,142],[294,141],[340,145],[395,134],[480,133]],146,"#615365");
  for(let i=0;i<76;i++){
    const x=rand()*WIDTH;
    if(x<130 || x>226)pine(c,x,145+rand()*2,3+rand()*7,"#665568");
  }
  hill(c,[[0,150],[25,144],[74,152],[121,155],[160,152],[196,160],[229,154],[270,160],[333,150],[376,156],[427,146],[480,150]],170,"#4b5056");
  for(let i=0;i<38;i++){
    const x=rand()*WIDTH;
    if(x<77 || x>347)pine(c,x,162,10+rand()*27,i%2?"#424952":"#424b50");
  }
  rect(c,0,161,WIDTH,19,"#72755e");rect(c,0,171,WIDTH,9,"#ad906a");rect(c,0,178,WIDTH,3,"#d2aa77");
  for(let i=0;i<230;i++){const y=162+rand()*18;rect(c,rand()*WIDTH,y,1+Math.floor(rand()*5),1,y<169?"#949477":"#8e795f");}
  rect(c,0,181,WIDTH,HEIGHT-181,"#52594d");
  for(let i=0;i<230;i++){const x=rand()*WIDTH,y=181+rand()*28;rect(c,x,y,1+Math.floor(rand()*5),1,i%4?"#666d55":"#a09362");}
  for(const x of [7,40,125,230,326,372,463]){rect(c,x,192,4,1,"#91996d");rect(c,x+1,189,1,4,"#91996d");rect(c,x+2,188,2,2,"#c29c6d");}
  return bg;
}

function tower(c,s,time,reduced) {
  const tier=s.levels.keep, stone="#6e6470",light="#a28c86", shade="#4d495c";
  rect(c,408,179,WIDTH-408,7,"#434651");rect(c,415,108,65,72,stone);rect(c,454,112,26,68,shade);
  for(let row=0;row<10;row++){
    const y=113+row*7;rect(c,416,y,64,1,"#5b5362");
    for(let x=417+(row%2)*6;x<478;x+=12){
      rect(c,x,y-5,1,5,"#5c5664");rect(c,x+2,y-5,7,1,row%3===0?light:"#887b7d");
    }
  }
  rect(c,410,109,70,5,shade);rect(c,407,103,73,7,light);rect(c,407,105,73,4,stone);
  for(let x=407;x<480;x+=12){rect(c,x,98,7,6,stone);rect(c,x,97,7,2,light);}
  for(let i=0;i<3;i++){rect(c,422+i*18,129,3,11,shade);rect(c,423+i*18,131,1,6,"#ffc782");}
  rect(c,443,112,10,16,"#843d48");rect(c,446,112,3,20,"#cc744d");rect(c,447,117,1,5,"#fad890");
  rect(c,443,152,11,27,shade);rect(c,441,156,15,24,shade);
  for(let x=444;x<454;x+=3)rect(c,x,156,1,24,"#917985");
  rect(c,466,71,2,32,"#79595c");rect(c,465,68,4,4,"#f3c981");
  for(let i=0;i<16;i++){const y=74+Math.round(Math.sin((reduced?0:time)*3-i*.35)*1.2);rect(c,467-i,y,1,Math.max(2,9-(i>10?i-10:0)),"#b95951");}
  for(let i=1;i<tier;i++)rect(c,416+i*6,116,3,3,"#edc37c");
  pixels(c,447,81,444,92,"#6a453a",3);
  for(let i=0;i<3;i++)pixels(c,444+i*2,85,446+i*2,79-i,"#ddba86");
  const kick = reduced ? 0 : Math.max(0,Math.round(s.cooldown/.19*2));
  sprite(c,"archer",426+kick,78,2);
  rect(c,427,88,6,3,"#dda174");
  const angle=Math.atan2(s.aim.y-BOW.y,s.aim.x-BOW.x);
  const tip=(len,perp)=>[BOW.x+Math.cos(angle)*len-Math.sin(angle)*perp,BOW.y+Math.sin(angle)*len+Math.cos(angle)*perp];
  const bend=(s.charge||0)*2, top=tip(-bend,-8),mid=tip(4,0),bot=tip(-bend,8),hand=tip(-1-(s.charge||0)*5,0);
  pixels(c,...top,...mid,"#f7cd89");pixels(c,...mid,...bot,"#d89c66");
  pixels(c,...top,...hand,"#e2cbb7");pixels(c,...bot,...hand,"#e2cbb7");
  if(s.charge!==null){
    const point=tip(9-s.charge*4,0);
    pixels(c,...hand,...point,"#ffe3ab");rect(c,point[0],point[1],2,2,"#f7edd5");
  }
}
const frostInks = Object.fromEntries(Object.keys(inks).map((k,i)=>[k,["#bce5df","#89c2c7","#6795a5"][i%3]]));
function monster(c,e,time,reduced){
  const scale=e.kind==="king"?3:2;
  const x=e.x-sprites[e.kind][0].length*scale/2,y=enemyY(e,time);
  const h=sprites[e.kind].length*scale;
  rect(c,e.x-e.radius,176,e.radius*2,2,"#7b705d");
  const step=reduced?0:Math.floor(time*(e.slow>0?2:e.kind==="moth"?8:5)+e.id)%2;
  sprite(c,e.kind,x,y-h/2-step,scale,e.flash>0?"hit":e.slow>0?"ice":"base",step);
  if(e.hp<e.maxHp){rect(c,e.x-8,y-h/2-5,16,2,"#473543");rect(c,e.x-8,y-h/2-5,Math.ceil(16*e.hp/e.maxHp),2,e.flash?"#fff5d0":"#e39277");}
}
function atmosphere(c,time) {
  for(let i=0;i<11;i++){
    const x=(i*47+time*(2+i%3))%WIDTH, y=144+(i*7)%15+Math.sin(time+i)*2;
    rect(c,x,y,3+i%5,1,"#d89988");
    if(i%3===0)rect(c,x,161+Math.sin(time*1.7+i)*4,1,1,"#ecd58a");
  }
  for(const x of [413,461]){
    const flicker=Math.floor((Math.sin(time*10+x)+1)*1.5);
    rect(c,x,127,2,5,"#563b42");rect(c,x-1,124-flicker,4,4+flicker,"#ce784b");
    rect(c,x,124,2,3,"#ffdf95");
    rect(c,x+(Math.floor(time*2+x)%3)-1,122-(time*9+x)%9,1,1,"#dcad79");
  }
}
function bells(c,fx,t,reduced) {
  const victory=fx.kind==="won", defeat=fx.kind==="lost";
  const colors=defeat?["#8b7076","#a9918d"]:["#f4c982","#fff1be"];
  for(let i=0;i<(victory?22:12);i++){
    const spread=(i%7-3)*(victory?8:4);
    const travel=reduced ? .55 : t;
    const x=fx.x+spread*travel+(i%3-1)*2, y=fx.y-5-(8+i%6*5)*travel+(defeat?17:7)*travel*travel;
    rect(c,x,y,i%3===0?3:1,2,colors[i%2]);
  }
}
function effect(c,fx,reduced){
  const t=1-fx.life/fx.duration, frost=fx.kind==="frost";
  const r=fx.radius*(reduced ? .8 : .2+.8*t);
  const col=frost?"#c8ffff":fx.kind==="breach"?"#d29885":"#ffd58b";
  c.globalAlpha=Math.min(1,fx.life/fx.duration*3);
  if(["watch","clear","won","lost"].includes(fx.kind)) {
    bells(c,fx,t,reduced);
  } else if(frost){
    const count=24;
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count,b=(i+1)*2*Math.PI/count;
      pixels(c,fx.x+r*Math.cos(a),fx.y+r*Math.sin(a),fx.x+r*Math.cos(b),fx.y+r*Math.sin(b),"#94ccd8");
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, dx=Math.cos(a),dy=Math.sin(a);
      const arm=r*.68, endX=fx.x+arm*dx,endY=fx.y+arm*dy;
      pixels(c,fx.x+dx*4,fx.y+dy*4,endX,endY,col);
      for(const side of [-1,1]){
        const b=a+side*.68;
        pixels(c,fx.x+arm*.58*dx,fx.y+arm*.58*dy,fx.x+arm*.58*dx+Math.cos(b)*arm*.32,fx.y+arm*.58*dy+Math.sin(b)*arm*.32,col);
      }
    }
  } else {
    const count=fx.kind==="loose"?3:fx.kind==="hit"?5:9;
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count, dx=Math.cos(a),dy=Math.sin(a);
      const fall=reduced?0:t*t*(fx.kind==="breach"?13:5);
      const x=fx.x+dx*r, y=fx.y+dy*r+fall;
      pixels(c,x-dx*3,y-dy*3,x,y,i%3===0?"#fff1bd":col,fx.kind==="breach"?2:1);
    }
    if(fx.points){
      c.font="bold 8px monospace"; c.textAlign="center";
      const y=Math.round(fx.y-13-(reduced?0:t*9));
      c.fillStyle="#453447";c.fillText("+"+fx.points,Math.round(fx.x)+1,y+1);
      c.fillStyle=col;c.fillText("+"+fx.points,Math.round(fx.x),y);
    }
  }
  c.globalAlpha=1;
}
export function scene(canvas) {
  const c=canvas.getContext("2d"), bg=landscape();
  return function paint(s,time,reduced) {
    c.imageSmoothingEnabled=false;c.drawImage(bg,0,0);
    if(s.phase==="ready"){
      for(const [id,kind,x,radius] of [[0,"moss",60,8],[1,"moss",99,8],[2,"moth",132,8]])
        monster(c,{id,kind,x,radius,hp:2,maxHp:2},time,reduced);
    }
    for(const e of s.enemies)monster(c,e,time,reduced);
    c.save();
    const breach=s.effects.find(f=>f.kind==="breach");
    if(breach && !reduced)c.translate(Math.round(Math.sin(breach.life*60)*breach.life*5),0);
    tower(c,s,time,reduced);atmosphere(c,reduced?0:time);c.restore();
    for(const a of s.arrows){
      const len=Math.hypot(a.vx,a.vy),dx=a.vx/len,dy=a.vy/len;
      if(!reduced && a.power>.5)pixels(c,a.x-dx*20,a.y-dy*20,a.x-dx*10,a.y-dy*10,"#d99c79");
      pixels(c,a.x-dx*11,a.y-dy*11,a.x,a.y,"#ffe3ac");rect(c,a.x-dx*11,a.y-dy*11,3,2,"#e18c72");
    }
    for(const fx of s.effects)effect(c,fx,reduced);
    if(s.phase==="battle"){
      const x=s.aim.x,y=s.aim.y,col=s.charge===null?"#fcebc7":"#ffe080";
      const gap=7-Math.round((s.charge||0)*3);
      for(const d of [-1,1]){rect(c,x+d*gap-1,y,3,1,col);rect(c,x,y+d*gap-1,1,3,col);}
      if(s.charge!==null){rect(c,x-9,y+11,18,2,"#41384e");rect(c,x-9,y+11,Math.round(18*s.charge),2,col);}
    }
  };
}

const tiles = {
  crest:["  x  x  x  ","  xxxxxx x ","  xxxxxxxx ","   xxxxxx  ","    xxxx   ","    x  x   ","    x  x   ","   xx  xx  ","  xxx  xxx "],
  bow:["      xx   ","     x  x  ","    x    x ","   x     x ","  x     x  "," x    xx   ","xxxxx      ","  xx       "],
  keep:[" x  x  x "," xxxxxxx ","  xxxxx  ","  xx xx  ","  xxxxx  ","  xx xx  "," xxx xxx "],
  rune:["    x    ","  x x x  ","   xxx   ","x   x   x"," xxxxxxx ","x   x   x","   xxx   ","  x x x  ","    x    "],
};
export function icon(canvas,key){
  const c=canvas.getContext("2d"),rows=tiles[key];
  const dx=Math.floor((canvas.width-rows[0].length)/2),dy=Math.floor((canvas.height-rows.length)/2);
  c.fillStyle=key==="rune"?"#a6d6d5":key==="keep"?"#d0aaa2":"#eccc8b";
  rows.forEach((row,y)=>Array.from(row).forEach((p,x)=>{if(p==="x")c.fillRect(dx+x,dy+y,1,1);}));
}
