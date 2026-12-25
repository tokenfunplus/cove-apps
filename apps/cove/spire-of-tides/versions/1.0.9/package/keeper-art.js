import {drawRegionalKeeper,regionalSize} from './regional-keepers.js';
import {drawColossus} from './bell-colossus.js';
import {bellPhase} from './combat.js';
import {drawHero} from './map-art.js';

const colors = [
  ['#172f38', '#315657', '#547878', '#9cd5c8', '#ceab71'],
  ['#30272d', '#593d38', '#87564a', '#efa76e', '#efce98'],
  ['#192f30', '#304d42', '#546b51', '#c0dba6', '#e6c58a'],
  ['#25273c', '#48445d', '#6b617b', '#c8b4ec', '#f2d6a2'],
  ['#243137', '#46554f', '#708078', '#d9dec4', '#f6d58f']
];

function pixelBrush(canvas, zone) {
  const c = canvas.getContext('2d');
  const [sky, back, stone, light, gold] = colors[zone];
  function rect(x, y, width, height, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  }
  function line(x, y, endX, endY, color, width = 1) {
    const steps = Math.ceil(Math.max(Math.abs(endX - x), Math.abs(endY - y), 1));
    for (let i = 0; i <= steps; i++) {
      rect(x + (endX - x) * i / steps, y + (endY - y) * i / steps, width, width, color);
    }
  }
  function ring(x, y, rx, ry, angle, color) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const steps = Math.ceil(2 * Math.PI * Math.max(rx, ry));
    for (let i = 0; i < steps; i++) {
      const a = i * 2 * Math.PI / steps;
      const dx = Math.cos(a) * rx, dy = Math.sin(a) * ry;
      rect(x + dx * cos - dy * sin, y + dx * sin + dy * cos, 2, 1, color);
    }
  }
  return {c, rect, line, ring, sky, back, stone, light, gold};
}

function drawStage({rect,line,ring,sky,back,stone},zone) {
  rect(0,0,256,120,sky);
  if(zone===0){
    // Broken gantries frame a moonlit anchorage behind the whale.
    rect(0,42,256,32,'#294b52');rect(0,69,256,21,'#386668');
    for(let i=0;i<29;i++)rect(i*43%256,59+i*7%31,3+i%10,1,i%3?'#426e70':'#81a59a');
    rect(17,21,8,2,'#bad1b6');rect(16,23,5,3,'#bad1b6');rect(17,26,6,2,'#bad1b6');
    for(const [x,y] of [[12,34],[31,41],[97,47],[244,33]]){
      rect(x,y,3,57,back);rect(x-3,y,12,2,'#617a75');
      line(x+1,y+2,x+23,y+8,'#335758');line(x+23,y+8,x+35,y+6,'#335758');
    }
    line(62,65,87,65,'#243f47',2);line(75,64,75,45,'#38565a');line(75,46,63,61,'#45636a');
    for(let x=0;x<256;x+=31){rect(x,84,4,12,'#32494a');rect(x-1,83,6,2,'#94795c');}
  }else if(zone===1){
    rect(0,18,256,73,'#412d37');
    for(let r=0;r<5;r++)for(let col=-1;col<12;col++)
      rect(col*26+(r%2)*13,18+r*12,24,2,'#50363b');
    for(const x of [5,82,220]){
      rect(x,39,31,53,'#794a42');rect(x+3,31,25,8,'#794a42');rect(x+8,27,15,6,'#794a42');
      rect(x+4,45,23,45,'#352b34');rect(x+7,39,17,8,'#352b34');
      for(let i=0;i<5;i++){const h=[8,14,10,17,7][i];rect(x+5+i*4,88-h,4,h,'#b96b49');rect(x+6+i*4,86-h/2,2,h/2,'#eaa569');}
      for(let i=0;i<4;i++)rect(x+6+i*6,60,2,29,'#50363b');
    }
    for(const x of [47,56,202]){
      for(let y=3;y<43+(x%5)*4;y+=4){rect(x+y%3,y,2,3,'#76584d');}
    }
    for(let i=0;i<27;i++)rect(i*61%256,12+i*19%71,1,i%4?1:2,i%3?'#99674d':'#d59964');
  }else if(zone===2){
    rect(0,11,256,78,'#2d4642');
    for(const left of [0,34,68,205,239]){
      rect(left,12,3,78,'#836e53');
      for(let row=0;row<4;row++){
        for(let i=0;i<6;i++){
          const h=5+(row*7+i*3)%7;
          rect(left+6+i*4,27+row*16-h,3,h,['#516551','#656e54','#446258'][i%3]);
          rect(left+6+i*4,26+row*16-h+3,2,1,'#809073');
        }
        rect(left+3,28+row*16,31,2,'#665e4b');
      }
    }
    // A rose window fills the gap between the stacks.
    ring(150,39,24,24,0,'#526957');ring(150,39,19,19,0,'#496456');
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      line(150,39,150+Math.cos(a)*22,39+Math.sin(a)*22,'#455c52');
    }
    for(let i=0;i<19;i++)rect(i*31%256,7+i*17%75,1+i%2,1,'#7f927b');
  }else{
    rect(0,57,256,33,'#3d3a51');
    for(let i=0;i<45;i++)rect(i*61%256,i*37%69,1+(i%9===0),1,i%5?'#80728d':'#cbc5a8');
    for(const [ax,ay,bx,by] of [[4,49,25,28],[25,28,48,35],[48,35,71,14],[204,29,231,41],[231,41,250,18]]){
      line(ax,ay,bx,by,'#43425a');rect(ax-1,ay-1,3,3,'#9a8ba4');
    }
    ring(180,59,70,35,-.32,'#50495e');
    line(6,82,241,42,'#615568');line(6,84,241,44,'#272c41');
    for(let i=0;i<15;i++)rect(i*23,85-(i%3)*2,5,5,'#8c7c78');
  }
  rect(0,91,256,29,stone);rect(0,91,256,2,['#a39c7e','#c78c60','#9aa17b','#afa1a4'][zone]);
  for(let i=0;i<20;i++)rect(i*31%256,96+i*7%21,5+i%16,1,back);
}

const clamp = value => Math.max(0, Math.min(1, value));
function pulse(t, start, peak, end) {
  return Math.max(0, Math.min((t - start) / (peak - start), (end - t) / (end - peak)));
}

// Keep the creature planted on the same line as the traveler. Each attack
// bends parts of the shared plate, with the damage beat still driving the FX.
function drawBody(g,zone,p,left,top,bend,fired=false){
  const {height}=regionalSize(zone);
  drawRegionalKeeper((x,y,w,h,color)=>{
    const [dx,dy]=bend(x,y);
    const py=p.fallen?height-(height-y)*.46:y;
    g.rect(left+(x+dx)*2,top+(py+dy)*2,w*2,2,color);
  },zone,0,0,1,fired);
}

function copperWhale(g,p){
  const {rect,line,light}=g,heavy=p.hit.technique==='铜鳍拍浪';
  const x=139+p.wind*4-p.swing*18+p.recoil,y=26-p.wind*(heavy?7:3)+p.swing*3;
  drawBody(g,0,p,x,y,(sx,sy)=>{
    const tail=Math.max(0,(sx-30)/17),fin=sy>23&&sx>18&&sx<29?(sy-23)/11:0;
    return [-fin*p.swing*4,(p.swing*.09-p.wind*.11)*(sx-17)-tail*p.wind*3-fin*p.wind*2];
  });
  if(p.fallen||p.heroAttacking)return;
  if(heavy&&p.wind>.15){
    for(let i=0;i<6;i++){
      const yy=87-i*3*p.wind;
      rect(x+16+i*4,yy,2,3,'#86b8ae');
    }
  }
  if(!p.projecting)return;
  const crest=heavy?29:13,xx=p.projectX;
  for(let i=0;i<9;i++){
    const h=crest*(1-i/10);
    rect(xx+i*3,92-h,3,h,i%3?'#568e8b':'#76b3a7');
    rect(xx+i*3,91-h,3,2,light);
  }
  line(xx-7,94-crest,xx-2,88-crest,light,2);
  if(heavy)line(xx-2,88-crest,xx+6,89-crest,'#c9e3cb',2);
}

function kilnEffigy(g,p){
  const {rect,line,light,gold}=g,firing=p.hit.technique==='窑心喷焰',crack=p.hit.technique==='釉甲碎裂';
  const x=146+p.wind*2-p.swing*7+p.recoil,y=12+p.wind*3;
  const fired=p.hit.round>1||!p.heroAttacking||p.struck;
  drawBody(g,1,p,x,y,(sx,sy)=>{
    if(sx<13&&sy>=18&&sy<29) return [p.wind*3-p.swing*6,-p.wind*4+p.swing*2];
    return [sy<16?p.wind*.9-p.swing*1.5:0,0];
  },fired);
  if(p.fallen)return;
  if(crack&&p.struck){
    for(const [dx,dy] of [[-22,-10],[-16,7],[0,-15],[10,-12]]){
      const spread=.45+(1-p.impact)*.5;
      rect(x+39+dx*spread,y+26+dy*spread,3,2,'#e5e1c2');
    }
  }
  if(firing&&p.wind>.1){
    const r=4+p.wind*4;g.ring(x+44,y+53,r,r*.7,0,'#ffbc70');
  }
  if(!p.projecting)return;
  if(firing){
    const tip=p.projectX,yy=74-Math.sin(p.travel*Math.PI)*9;
    for(let i=0;i<6;i++){
      const h=3+(6-i)*2;
      rect(tip+i*4,yy-h/2,5,h,i%2?'#f29250':'#ca5943');
      rect(tip+i*4,yy-1,4,3,i<3?'#ffe8a6':gold);
    }
  }else{
    for(let i=0;i<4;i++){
      const xx=p.projectX+i*7;
      line(xx,90-i%2*3,xx+7,87+i%2*3,'#4c3340',3);
      line(xx,89-i%2*3,xx+7,86+i%2*3,light);
    }
  }
}

function archiveKeeper(g,p){
  const {line,rect,light,gold}=g,first=p.hit.technique==='翻页抢攻';
  const x=135+p.recoil,y=16-p.wind*4;
  drawBody(g,2,p,x,y,(sx,sy)=>{
    const edge=Math.abs(sx-25)/25;
    if(sy<24)return [0,edge*(p.swing*2-p.wind*(first?6:3))];
    return [(sy-24)*(.22*p.wind-.12*p.swing),0];
  });
  if(p.fallen||p.heroAttacking)return;
  if(p.wind>.12){
    // The first inked leaf lifts off the left stack before the others.
    line(x+47,y+39,x+24+p.wind*6,y+17-p.wind*9,light,2);
    line(x+24+p.wind*6,y+17-p.wind*9,x+13,y+15,light,2);
  }
  if(!p.projecting)return;
  const cx=p.projectX,cy=74-Math.sin(Math.PI*p.travel)*(first?26:11);
  for(let i=0;i<(first?3:1);i++){
    const tx=cx+i*10,ty=cy+Math.sin(i*2)*7;
    line(tx-6,ty,tx+5,ty-8,'#e9debb',2);
    line(tx+5,ty-8,tx+2,ty-1,light,2);line(tx+2,ty-1,tx+9,ty+3,gold,2);
    line(tx-6,ty,tx+9,ty+3,light);rect(tx-2,ty-1,3,1,'#355f5b');
  }
}

function lostOrrery(g,p){
  const {rect,ring,gold,light}=g,follow=p.hit.technique==='外环追击';
  const x=136+p.recoil,y=8-p.wind*3;
  const cx=x+50,cy=y+36,angle=(follow?1:-1)*(.48+p.wind*.7-p.swing*1.05);
  drawBody(g,3,p,x,y,(sx,sy)=>[sy<35?(19-sy)*(p.wind-p.swing)*.075:0,0]);
  if(p.fallen||p.heroAttacking)return;
  if(p.wind>.12||p.swing>.12){
    ring(cx,cy,45,14,angle,follow?'#83c9d0':gold);
    const arm=angle+Math.PI,px=cx+Math.cos(arm)*43,py=cy+Math.sin(arm)*43;
    rect(px-2,py-2,5,5,'#ffe3a3');
  }
  if(!p.projecting)return;
  const arc=Math.sin(Math.PI*p.travel),px=p.projectX,py=70+arc*(follow?17:-19);
  ring(px,py,follow?16:9,follow?5:3,follow?-.65:.45,follow?'#82bccb':light);
  if(follow)ring(px+7,py-3,11,3,-.65,gold);
  rect(px-2,py-1,5,3,'#f7dfac');
}

function fifthBellChamber({rect, line, ring}, stage) {
  const night = ['#152534','#212337','#302638'][stage];
  const mist = ['#466261','#62585e','#875c58'][stage];
  rect(0,0,256,120,night);
  rect(0,45,256,26,'#263a46');
  rect(0,65,256,27,mist);
  for(let i=0;i<27;i++) rect((i*73+7)%256,(i*19+4)%53,1,1,i%4?'#687b82':'#c8c6ab');
  // An eclipsed moon frames the crown. The causeway and distant belfries give it scale.
  const halo = ['#9f9775','#c29570','#dd9874'][stage];
  ring(184,34,36,36,0,halo);
  ring(184,34,39,39,0,'#646a69');
  for(let i=0;i<18;i++) {
    const a=i*Math.PI/9,dx=Math.cos(a),dy=Math.sin(a);
    line(184+dx*40,34+dy*40,184+dx*(i%3?42:45),34+dy*(i%3?42:45),halo);
  }
  for(const [x,y] of [[8,61],[28,55],[61,65],[84,60],[217,61],[247,53]]) {
    rect(x-3,y,7,24,'#263943');
    rect(x-2,y-3,5,4,'#314650');
    rect(x,y-7,1,4,'#73817b');
    rect(x,y+3,1,3,'#f0c37e');
  }
  for(let i=0;i<28;i++) rect((i*57+3)%256,77+i%9,4+i%9,1,i%4?'#627672':'#92a095');
  for(const x of [0,39,78,117,156,195,234]) {
    rect(x,83,4,10,'#26373c');rect(x-1,82,6,2,'#a99676');
    rect(x+4,86,35,1,'#4b5b59');
  }
  rect(0,92,256,28,'#27373b');rect(0,92,256,2,'#d4b880');
  for(let i=0;i<16;i++) {
    const x=(i*47)%256,y=97+(i*11)%20;
    rect(x,y,9+i%11,1,'#3c4d4b');rect(x+2,y+1,4,1,'#212e34');
  }
}

function paleBellkeeper(g,p) {
  const {rect,line,ring}=g;
  const breaker = p.hit.technique==='沉锚破浪', deathKnell=p.hit.technique==='终潮丧钟';
  const left=95+Math.round(p.recoil*.42+p.wind*3-p.swing*(breaker?9:3));
  const top=2+Math.round(p.wind*(deathKnell?-3:1)+p.swing*(breaker?3:0));
  rect(left+15,104,132,3,'#1b2b31');
  drawColossus(rect,left,top,2,p.stage,p.fallen?1:0);
  if(p.fallen || p.heroAttacking)return;
  const flare = p.stage===2?'#ffd593':'#d0e5cf';
  if(deathKnell && p.wind>.1) {
    ring(left+82,top+70,8+p.wind*12,4+p.wind*5,0,flare);
    line(left+42,top+64,left+78,top+68,'#eeae7a');
  }
  if(!p.projecting)return;
  const x=p.projectX;
  if(deathKnell) {
    for(let i=0;i<3;i++) {
      const h=12+p.travel*23-i*4;
      ring(x+i*9,72,h*.38,h,0,i===1?'#cf755f':flare);
    }
  } else if(breaker) {
    for(let i=0;i<8;i++) {
      const crest=15+(7-i)*2;
      rect(x+i*3,92-crest+i*2,3,crest-i*2,'#4e8589');
      rect(x+i*3-1,92-crest+i*2,4,2,flare);
    }
    line(x+2,63,x-6,66,flare,2);
  } else {
    line(x-5,71,x+10,57,'#9daea4',2);
    line(x+3,72,x+15,61,'#d6c38f');
  }
}

const keepers = [copperWhale, kilnEffigy, archiveKeeper, lostOrrery, paleBellkeeper];

// "struck" comes from the same resolved hit and contact instant as the combat log.
export function drawKeeper(canvas, zone, hit, phase, {reduced, struck, defeated, drawHeroBody = true, heroStyle, language, enemy, previousHit}) {
  const g = pixelBrush(canvas, zone);
  const heroTurn = hit.side === 'hero';
  const t = reduced ? (struck ? .48 : 0) : clamp(phase);
  const wind = heroTurn || reduced ? 0 : pulse(t, 0, .28, .48);
  const swing = heroTurn || reduced ? 0 : pulse(t, .28, .48, 1);
  const impact = struck ? (reduced ? 1 : clamp((.90 - t) / .42)) : 0;
  const travel = clamp((t - .28) / .20);
  const heroX = 49 + (!reduced && heroTurn ? Math.sin(Math.PI * t) * 38 : 0);
  const pose = {
    hit, struck, wind, swing, impact, travel, heroAttacking:heroTurn,
    stage: zone===4 && enemy ? bellPhase(struck?hit.enemyHp:previousHit?.enemyHp??enemy.hp,enemy.hp) : 0,
    projecting: !heroTurn && t >= .28 && t <= .67,
    projectX: 161 + (heroX + 14 - 161) * travel,
    recoil: heroTurn && hit.damage > 0 && !reduced ? impact * 5 : 0,
    fallen: defeated && hit.enemyHp === 0
  };
  if(zone===4)fifthBellChamber(g,pose.stage);
  else drawStage(g, zone);
  if (drawHeroBody) g.rect(heroX - 5, 94, 39, 3, g.back);
  if(zone<4)g.rect(143,94,88,3,g.back);
  if (drawHeroBody) drawHero(g.rect, heroX, 61, 2);
  keepers[zone](g, pose);
  if (drawHeroBody && !heroStyle && heroTurn && t > .28 && t < .83) {
    g.line(heroX + 29, 72, heroX + 63, 52, g.light, 2);
    g.line(heroX + 46, 65, heroX + 61, 63, g.gold);
  }
  if (!struck) return;
  const targetX = heroTurn ? (zone===4?126:147) : heroX + 12;
  if (hit.warded) g.ring(targetX + 4, 75, 15, 20, 0, g.light);
  g.c.font = 'bold 12px monospace';
  g.c.fillStyle = g.gold;
  const labels = language === 'en' ? ['Warded', 'No damage'] : ['护灯', '无伤'];
  const number = hit.warded ? labels[0] : hit.damage === 0 ? labels[1] : '−' + hit.damage;
  g.c.textAlign = 'center';
  const labelY=heroTurn?20:36;
  g.c.lineWidth=3;g.c.strokeStyle='#162936';g.c.strokeText(number,Math.round(targetX),labelY);
  g.c.fillText(number, Math.round(targetX), labelY);
}
