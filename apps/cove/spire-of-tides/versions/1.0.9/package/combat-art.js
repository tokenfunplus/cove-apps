import {beastGlyph,roster} from './bestiary.js';
import {levelProgress} from './growth.js';
import {blades,shields} from './market.js';
import {regions} from './world.js';
import {translate} from './translate.js';

const ink='#152a2b',sand='#eac483',ivory='#fff1ca';
const weapons=[
  {motion:'短斩',metal:'#abc5bd',trail:'#8ba7a0',reach:22},
  {motion:'潮切',metal:'#bce7dc',trail:'#65aaa7',reach:26},
  {motion:'窑火劈斩',metal:'#ffc49a',trail:'#db744e',reach:29},
  {motion:'镜叶突刺',metal:'#d7edb1',trail:'#8db28c',reach:36},
  {motion:'星弧回斩',metal:'#e1d3ff',trail:'#a08bc3',reach:32},
  {motion:'白潮长斩',metal:'#ffebbd',trail:'#d9b26a',reach:40}
];
const masteryLevels=[8,16,24,32];
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));

function equipmentTier(item,names,step){
  const named=names.indexOf(item?.name);
  return named>=0?named+1:clamp(Math.floor((item?.value||0)/step),0,names.length);
}

export function heroCombatStyle(hero={}){
  const weapon=hero.gear?.weapon,shield=hero.gear?.shield;
  const bladeTier=equipmentTier(weapon,blades,4),shieldTier=equipmentTier(shield,shields,2);
  const level=levelProgress(hero.xp||0).level;
  return {weapon:weapon?.name||'缆刀',shield:shield?.name||'帆布护腕',level,bladeTier,shieldTier,
    mastery:masteryLevels.filter(threshold=>threshold<=level).length,label:weapons[bladeTier].motion};
}

// Draw solid pixels, including curved trails, at the same native resolution as the arena.
function brush(canvas){
  const c=canvas.getContext('2d');
  c.imageSmoothingEnabled=false;
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  function line(x,y,ex,ey,color,width=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(ex-x),Math.abs(ey-y))));
    for(let i=0;i<=n;i++)r(x+(ex-x)*i/n,y+(ey-y)*i/n,width,width,color);
  }
  function arc(x,y,rx,ry,from,to,color,width=1){
    const n=Math.max(2,Math.ceil(Math.abs(to-from)*Math.max(rx,ry)));
    for(let i=0;i<=n;i++){const a=from+(to-from)*i/n;r(x+Math.cos(a)*rx,y+Math.sin(a)*ry,width,width,color);}
  }
  return {c,r,line,arc};
}

function force(phase){
  return clamp((phase-.22)/.26)*(1-clamp((phase-.54)/.40));
}

// Every stance reaches its single contact pose at .48. Experience changes how
// the traveller prepares, transfers weight and recovers, never the strike record.
function battleStance(style,phase,attacking,reduced){
  const {mastery,bladeTier}=style;
  const skilled=mastery>=2,heavy=bladeTier===2||bladeTier===5,thrust=bladeTier===3;
  const start=mastery>=1?.12:.22,release=mastery>=3?.61:.54,end=mastery>=3?.86:.94;
  const wind=reduced?0:Math.sin(Math.PI*clamp(phase/start));
  const plant=reduced?0:clamp((phase-start)/(.48-start))*(1-clamp((phase-release)/(end-release)));
  const brace=attacking||!skilled?0:plant;
  const lunge=attacking?plant:0;
  const crouch=lunge*(skilled?(thrust?5:heavy?3:2):0)+brace*4;
  const reach=skilled&&thrust?lunge*6:0;
  const overhead=attacking&&skilled&&heavy?Math.sin(Math.PI*clamp(phase/.48))*8:0;
  return {lunge,brace,crouch,reach,overhead,
    stride:lunge*(skilled?(thrust?12:heavy?5:9):6)+brace*5,
    lift:skilled&&attacking?Math.sin(Math.PI*clamp((phase-start)/(.48-start)))*(heavy?2:5)*Number(!reduced):0,
    shift:attacking?-wind*(skilled?5:2):-brace*3,
    twist:attacking&&skilled?(thrust?3:2)*lunge:0};
}

function floorStage({r,line},zone){
  const {base,mist,stone,color}=regions[zone];
  r(0,0,256,120,base);
  if(zone===1){
    for(const x of [-24,49,123,197]){
      r(x,20,55,67,mist);r(x+5,26,45,60,base);
      r(x+9,29,37,6,stone);r(x+8,35,5,49,stone);r(x+42,35,5,49,stone);
      for(let j=0;j<4;j++){const y=64+j*6;r(x+15,y,24,3,'#714b40');r(x+18+j,y+2,11,1,'#b27452');}
    }
  }else if(zone===2){
    for(let row=0;row<3;row++){const y=12+row*23;
      for(let j=0;j<31;j++){const x=j*9;const h=8+(j*13%9);r(x,y+17-h,3+j%3,h,j%4===0?stone:mist);}
      r(0,y+17,256,2,stone);
    }
  }else if(zone===3){
    for(let j=0;j<36;j++)r(j*37%254,j*31%80,1+(j%9===0),1,j%8===0?color:mist);
    for(const x of [-26,79,186]){line(x,86,x+87,16,mist,3);line(x,18,x+91,86,mist,2);}
  }else if(zone===4){
    for(let x=7;x<256;x+=52){r(x,11,13,74,mist);r(x-3,11,19,4,stone);r(x+2,17,2,66,stone);}
    r(0,7,256,3,stone);
  }else{
    for(let x=0;x<256;x+=4){const y=48+Math.round(6*Math.sin(x*.047));r(x,y,4,80-y,mist);}
    for(let j=0;j<32;j++)r(j*61%256,65+j*7%16,5+j%8,1,stone);
    for(const x of [-14,70,206]){r(x,38,26,3,stone);r(x+3,41,4,40,mist);r(x+20,41,4,40,mist);}
  }
  r(0,82,256,5,mist);r(0,87,256,3,stone);r(0,90,256,30,base);
  for(let row=0;row<3;row++)for(let j=0;j<11;j++){
    const x=j*29-(row%2)*14,y=91+row*12;
    r(x,y,27,9,stone);r(x+1,y+1,24,1,mist);
  }
}

function shieldArt({r,line},x,y,tier){
  const colors=['#b9885e','#e0b474','#a3bdb5','#a2cc9b','#b5abda','#e8d9ae'];
  const widths=[[2,3,3,2],[3,4,3,2],[5,6,4,1],[4,7,6,3],[2,7,5,1],[6,8,6,2]][tier];
  const band=tier<2?2:3;
  for(let i=0;i<4;i++){const w=widths[i];r(x-w-1,y+i*band-1,2*w+2,band+1,ink);r(x-w,y+i*band,2*w,band,colors[tier]);r(x,y+i*band,w,band,'#546966');}
  if(tier>=2){line(x,y+1,x,y+9,sand);r(x-2,y+4,5,1,ivory);}
}

function bladeArt({r,line},x,y,angle,tier){
  const {metal,trail,reach}=weapons[tier],dx=Math.cos(angle),dy=Math.sin(angle);
  const thick=[2,2,4,1,3,4][tier],endX=x+dx*reach,endY=y+dy*reach;
  const bend=tier===4?7:0,midX=x+.68*dx*reach-dy*bend,midY=y+.68*dy*reach+dx*bend;
  line(x-5*dx,y-5*dy,x+3*dx,y+3*dy,'#805d47',3);
  line(x-3*dy,y+3*dx,x+3*dy,y-3*dx,sand,2);
  line(x+4*dx,y+4*dy,midX,midY,trail,thick+1);line(midX,midY,endX,endY,trail,thick);
  line(x+5*dx,y+5*dy-1,midX,midY-1,metal,thick-1||1);line(midX,midY-1,endX,endY-1,ivory);
  r(x-5*dx,y-5*dy,2,2,sand);
}

function attackArt(p,x,y,style,phase,reduced){
  const {r,line,arc}=p,{bladeTier:tier,mastery}=style,{metal,trail,reach}=weapons[tier];
  const thrust=tier===3,progress=clamp((phase-.25)/.38);
  const chamber=mastery>=1?Math.sin(Math.PI*clamp(phase/.38))*(mastery>=2?.62:.35):0;
  const recover=mastery>=3?clamp((phase-.71)/.23)*.65:0;
  const angle=thrust?-.13-chamber*.55+recover*.3:(-1.28-chamber+1.69*progress+recover)*(tier===4?-1:1);
  if(phase>.24&&phase<.84){
    const radius=reach+3;
    if(thrust){
      line(x+8,y+1,x+radius+5,y-5,trail,2);line(x+22,y-4,x+radius+9,y-6,metal);
    }else{
      const start=tier===4?.98:-1.50,end=tier===4?-1.13:.62;
      arc(x,y,radius,radius*.62,start,start+(end-start)*progress,trail,2);
      arc(x,y,radius-2,radius*.62-2,start+(end-start)*progress*.7,start+(end-start)*progress,metal);
    }
    if(!reduced){
      for(let i=0;i<mastery;i++){
        const distance=radius+i*4+2;
        if(thrust)line(x+12+i*4,y+4+i*2,x+distance,y-i*2,trail);
        else arc(x,y,distance,distance*.65,-1.00+i*.18,-.2+i*.20,trail);
      }
      if(tier===2)for(let i=0;i<5;i++)r(x+12+i*5,y-4-i%3*6-5*progress,2,3,i%2?sand:trail);
      if(tier===5)for(let i=0;i<3;i++)line(x+25+i*5,y-14+i*8,x+36+i*5,y-17+i*8,ivory);
    }
  }
  bladeArt(p,x,y,angle,tier);
}

function guardArt(p,x,y,style,hit,phase,struck,brace){
  const {r,arc,line}=p;
  const lift=brace*(style.shieldTier>1?6:3);
  line(x,y+1,x+5+brace*2,y+2-lift,'#b89573',3);
  x+=brace*2;y-=lift;
  shieldArt(p,x+6,y-3,style.shieldTier);
  if(!struck)return;
  if(hit.warded){
    arc(x,y+2,15,21,-2.1,2.1,'#83cec6',2);arc(x,y+2,17,23,-1.05,1.05,'#e4f7d9');
    for(let i=0;i<3;i++)r(x+12+i*3,y-10+i*8,2,2,ivory);
  }else if(hit.damage===0){
    line(x+9,y+1,x+15,y-3,sand);line(x+10,y+3,x+16,y+4,ivory);
  }else if(phase<.8){
    line(x+8,y-3,x+16,y-7,'#eaaa87',2);line(x+8,y,x+18,y+2,sand);
  }
}

function traveller({r,line},x,ground,stance,hurt,style){
  const {stride,lift,crouch,twist,reach,overhead}=stance,c=style.mastery>1?'#7b9c91':'#66a59b';
  const feet=ground+crouch,front=x+6+stride,rear=x-8-stride;
  r(rear-3,ground-3-lift,10,3,ink);line(x-4,feet-12,rear,ground-4-lift,'#64594d',4);
  line(x+3,feet-13,front-2,ground-9,ink,5);line(front-2,ground-9,front,ground-3,ink,4);r(front-1,ground-3,8,3,'#786d57');
  x+=twist;
  for(let i=0;i<15;i++){const w=7+Math.floor(i*.35);r(x-w,feet-26+i,w*2,2,ink);r(x-w+2,feet-26+i,w+1,1,c);r(x,feet-26+i,w-2,1,'#38685f');}
  r(x-6,feet-17,14,3,'#9a7457');r(x+1,feet-17,3,2,sand);
  r(x-8,feet-36,14,12,ink);r(x-5,feet-39,10,3,ink);r(x-5,feet-36,11,3,c);
  r(x-7,feet-33,7,6,'#548981');r(x-6,feet-36,3,2,'#98beb0');r(x,feet-32,9,5,hurt?'#eb9c7f':'#d7aa80');r(x+6,feet-32,2,2,ink);
  r(x-9,feet-27,16,3,'#c38257');line(x-7,feet-26,x-15-stride,feet-23,'#d39a62',2);
  const handX=x+11+reach,handY=feet-23-overhead;
  line(x+3,feet-24,x+8+reach/2,feet-21-overhead/2,ink,4);
  line(x+6+reach/2,feet-22-overhead/2,handX,handY,c,3);r(handX-1,handY-1,3,3,'#d7aa80');
  if(style.mastery)for(let i=0;i<style.mastery;i++)r(x-8-i,feet-22+i*2,2,1,sand);
  return {handX,handY};
}

function enemySpell(p,shape,zone,hit,phase,origin,target,followup){
  const {r,line,arc}=p,[ex,ey]=origin,[hx,hy]=target;
  const progress=clamp((phase-.20)/.28),tx=ex+(hx-ex)*progress,ty=ey+(hy-ey)*progress;
  if(hit.technique==='孢光抢攻'||shape==='spore'){
    for(let n=0;n<6;n++){const d=n*3;r(tx+d,ty+Math.sin(phase*7+n)*5,2+n%2,2,'#bdde88');}
    arc(ex,ey,6+progress*5,6,-Math.PI,Math.PI,'#77aa72');
  }else if(shape==='lamp'){
    const fire=zone===1,light=fire?'#ffce76':'#c5ead0',shadow=fire?'#d87c4c':'#78b7a9';
    if(phase<.40){
      const opening=hit.technique==='先手',size=4+progress*(opening?11:6);
      arc(ex,ey,size,size,-Math.PI,Math.PI,shadow,2);r(ex-2,ey-2,5,5,ivory);
      if(opening){
        for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
          const d=size+6-progress*4;line(ex+dx*d,ey+dy*d,ex+dx*(d-3),ey+dy*(d-3),light);
        }
      }
    }
    if(phase>.22&&phase<.79){
      for(let n=4;n>=0;n--){const w=3+n*2;r(tx+n*3,ty-w/2,w,w,n%2?shadow:light);}
      r(tx-1,ty-1,5,3,ivory);
    }
  }else if(shape==='star'){
    line(ex,ey,tx,ty,'#aa9cc5');line(tx-4,ty,tx+5,ty,ivory,2);line(tx,ty-5,tx,ty+5,sand);
  }else if(shape==='golem'||shape==='snail'){
    for(let i=0;i<5;i++)r(tx+3*i,87-i%2*3-Math.sin(phase*Math.PI)*3,3,2,regions[zone].color);
  }else if(shape==='lizard'){
    if(followup){
      line(tx+16,ty-7,tx+4,ty-2,ivory,2);line(tx+15,ty+8,tx+4,ty+2,sand,2);
    }else arc(tx+11,ty-4,18,11,.3,2.9,'#edaa75',3);
  }else if(shape==='mantis'||shape==='crab'||shape==='owl'||shape==='ray'){
    const dir=followup?-1:1;
    for(let i=0;i<2;i++)line(tx+18,ty-9*dir+i*4,tx+1,ty+5*dir+i*4,regions[zone].color,2);
  }else{
    for(let i=0;i<4;i++)r(tx+4*i,ty+(i%2)*4,3,2,regions[zone].color);
  }
}

function damageLabel({c},x,y,hit,language){
  const labels=language==='en'?['Warded','Blocked']:['护灯','格挡'];
  const label=hit.warded?labels[0]:hit.damage?'−'+hit.damage:labels[1];
  c.save();c.font='bold 12px system-ui, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle=ink;
  c.strokeText(label,x,y);c.fillStyle=hit.warded?'#c2f6de':hit.side==='hero'?ivory:'#ffc3a2';c.fillText(label,x,y);c.restore();
}

// All three arena painters keep their own damage number. Draw the weapon cue
// beside it at contact, using the same recorded hit as the health bars.
export function drawWeaponImpact(canvas,{hit,struck,phase,reduced,token,zone,language='zh'}){
  if(!struck||hit.side!=='hero'||hit.damage<=0)return '';
  const critical=hit.weaponEffect==='critical';
  if(!critical&&hit.weaponEffect!=='pierce')return '';
  const {c,line,r}=brush(canvas);
  const boss=token==='Q',stone=zone===0&&token==='3';
  const x=boss?(zone===4?134:152):165,y=stone?67:70;
  const accent=critical?'#ffbb62':'#85e3db';
  const label=critical?'暴击':'破甲';
  const travel=reduced?.30:clamp((phase-.48)/.40);
  if(travel<1){
    if(critical){
      // The slash opens out into four detached sparks as the blade recoils.
      for(const [dx,dy] of [[21,-15],[-15,11],[-8,-9],[8,7]]){
        const inner=.09+travel*.79,outer=1+travel*.40;
        line(x+dx*inner,y+dy*inner,x+dx*outer,y+dy*outer,accent,2);
      }
      if(travel<.55){
        line(x-6,y+4,x+6,y-4,ivory,2);
        r(x-2,y-2,5,5,ivory);
      }
    }else{
      // Two halves of a cracked plate peel away from the thrust.
      const split=2+travel*9;
      for(const side of [-1,1]){
        const edge=x+side*split;
        line(edge,y-7,edge+side*4,y-1,accent,2);
        line(edge+side*4,y-1,edge+side,y+6,accent,2);
      }
      line(x-15+travel*9,y+3,x+13+travel*5,y-4,ivory);
    }
  }
  const labelX=boss?(zone===4?126:147):stone?172:181;
  const labelY=(boss?36:stone?24:28)-(reduced?0:Math.round(3*travel));
  c.save();
  c.font='bold 11px system-ui, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle=ink;
  const caption=translate(label,language);
  c.strokeText(caption,labelX,labelY);c.fillStyle=accent;c.fillText(caption,labelX,labelY);
  c.restore();
  return label;
}

function drawTraveller(p,x,ground,stance,style,hit,u,reduced,struck,hurt,fallen){
  const {c}=p,attacking=hit.side==='hero';
  c.save();
  if(fallen)c.globalAlpha=.62;
  const {handX,handY}=traveller(p,x,ground,stance,hurt,style);
  if(attacking){
    shieldArt(p,x-5,ground+stance.crouch-20,style.shieldTier);
    attackArt(p,handX,handY,style,u,reduced);
  }else{
    bladeArt(p,x-4,ground-19,-2.22,style.bladeTier);
    guardArt(p,handX,handY,style,hit,u,struck,stance.brace);
  }
  c.restore();
}

// Ordinary guards use their field-guide silhouettes, with poses and attacks specific to their anatomy.
export function drawFieldClash(canvas,{enemy,token,zone,hit,phase,struck,reduced,defeated,heroStyle,previousHit,language}){
  const p=brush(canvas),{r,c,line,arc}=p;
  const u=reduced?(struck?.60:.17):phase,power=reduced?0:force(u);
  const kind=Number(token)-1,[shape]=roster[zone][kind],heroTurn=hit.side==='hero';
  const ranged=['lamp','spore','star'].includes(shape)||hit.technique==='孢光抢攻';
  const flying=['moth','owl','ray','star','spore'].includes(shape);
  const followup=previousHit?.side==='guard'&&previousHit.round===hit.round;
  const recoil=reduced?0:Math.sin(Math.PI*clamp((u-.48)/.38));
  const hurt=(!heroTurn&&hit.damage>0&&struck);
  const stance=battleStance(heroStyle,u,heroTurn,reduced);
  const hx=61+stance.lunge*70+stance.shift-(hurt?recoil*7:0);
  const impact=heroStyle.mastery>=3&&heroTurn?8:6;
  const ex=154+(heroTurn?recoil*impact:ranged?-power*5:-power*(followup?63:55));
  const leap=flying&&!heroTurn?power*(followup?3:13):0;
  const ey=50-leap+(defeated&&heroTurn?5:0),ground=99;
  floorStage(p,zone);
  r(hx-12,98,32,3,ink);r(ex-1,96,58,4,ink);
  c.save();
  if(defeated&&heroTurn)c.globalAlpha=.52;
  const stride=heroTurn?0:(followup?-1:1)*power;
  beastGlyph((x,y,w,h,color)=>{
    const leg=clamp((y-ey-22)/12),wing=clamp((ey+19-y)/16);
    const flank=Math.sign(x-ex-26);
    let shift=flying?flank*wing*power*3:flank*leg*stride*4,lift=0;
    if(!heroTurn&&shape==='crab')lift=(followup?-flank:flank)*wing*power*5;
    if(!heroTurn&&shape==='golem')lift=-power*wing*5;
    if(!heroTurn&&shape==='snail')shift-=wing*power*5;
    // The kiln lizard in the bestiary faces right. Its snout leads toward the traveller here.
    const facingX=shape==='lizard'?ex+56-(x-ex):x;
    r(facingX+shift,y+lift,w,h,color);
  },ex,ey,zone,kind,4);
  c.restore();
  if(enemy.move==='glaze'&&hit.round===1&&heroTurn){
    if(!struck){
      line(ex+7,ey+8,ex+12,ey+2,'#94cbb8',2);line(ex+12,ey+2,ex+29,ey+5,'#d5e9c8',2);
      line(ex+26,ey+8,ex+36,ey+10,'#8dbab1',2);
    }else{
      for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
        const d=reduced?6:5+12*clamp((u-.48)/.5);r(ex+18+dx*d,ey+11+dy*d,4,2,'#b0d7c3');
      }
    }
  }
  drawTraveller(p,hx,ground,stance,heroStyle,hit,u,reduced,struck,hurt&&recoil>.3,defeated&&!heroTurn);
  if(heroTurn&&struck&&hit.damage>0&&u<.8){
    arc(ex+8,ey+18,8,7,-1.1,1.1,sand);line(ex+5,ey+14,ex+9,ey+8,ivory);
  }
  const origin=shape==='lamp'?[ex+25,ey+19]:[ex+11,ey+17];
  if(!heroTurn&&u<.88)enemySpell(p,shape,zone,hit,u,origin,[hx+16,ground-22],followup);
  if(struck)damageLabel(p,heroTurn?ex+23:hx,heroTurn?ey-7:ground-48,hit,language);
}

// The stone duel already draws its ranger. Its pommel follows the exact arm
// and body translations in drawDuel, including the anticipatory step backward.
export function drawHeroTechnique(canvas,{heroStyle,hit,phase,struck,reduced,token}){
  const p=brush(canvas),heroTurn=hit.side==='hero',u=reduced?(struck?.60:.17):phase;
  const stance=battleStance(heroStyle,u,heroTurn,reduced);
  if(token==='Q'){
    const recoil=reduced?0:Math.sin(Math.PI*clamp((u-.48)/.38));
    const hurt=!heroTurn&&hit.damage>0&&struck;
    const x=61+stance.lunge*77+stance.shift-(hurt?recoil*6:0);
    // Boss arenas supply the impact number, ward and painted background.
    p.r(x-13,94,32,3,ink);
    drawTraveller(p,x,95,stance,heroStyle,hit,u,reduced,struck,hurt&&recoil>.3,struck&&hit.heroHp===0);
    return;
  }
  const drive=reduced?0:clamp((phase-.23)/.22)*(1-clamp((phase-.53)/.4));
  const wind=reduced?0:Math.sin(Math.PI*clamp(phase/.25));
  const recoil=reduced?0:Math.sin(Math.PI*clamp((phase-.49)/.27));
  const pose=heroTurn?drive:0;
  const x=Math.round(77+(heroTurn?drive*58-wind*4:-recoil*5));
  const handX=x+12+Math.round(pose*3);
  const handY=102-Math.round(3*pose)-25+Math.round(pose*4);
  if(heroTurn){
    if(heroStyle.shieldTier)shieldArt(p,x-5,handY+2,heroStyle.shieldTier);
    attackArt(p,handX,handY,heroStyle,u,reduced);
  }else guardArt(p,handX,handY,heroStyle,hit,u,struck,stance.brace);
}
