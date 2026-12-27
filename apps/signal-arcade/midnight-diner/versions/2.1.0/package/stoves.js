"use strict";
// UV coordinates use the original atlas dimensions, independent of WebP build resolution.
const chefUV={
  galley:[1448,1086,[
    [52,21,437,305],[475,10,874,337],[759,62,1069,306],[1137,60,1375,288],
    [117,321,285,529],[410,337,680,534],[779,328,998,533],[1148,317,1332,531],
    [120,539,239,812],[378,540,503,813],[600,567,968,778],[1004,535,1419,798],
    [16,813,438,1077],[460,835,716,1051],[738,840,995,1046],[1017,818,1415,1067]
  ]],
  umami:[1254,1254,Array.from({length:16},(_,i)=>[i%4*313.5+2,floor(i/4)*313.5+2,i%4*313.5+311,floor(i/4)*313.5+311])],
  pantry:[1774,887,[
    [9,20,428,195],[452,1,880,197],[897,5,1324,201],[1343,5,1773,208],
    [8,223,420,417],[445,216,884,418],[891,244,1366,407],[1392,213,1757,423],
    [2,406,440,671],[473,440,905,648],[948,433,1311,631],[1408,429,1698,652],
    [9,680,416,862],[452,683,976,863],[1124,635,1186,886],[1327,652,1766,887]
  ]]
};
function foodArt(id,i,x,y,w,h=w){
  const sheet=art[id],uv=chefUV[id];
  if(!sheet||!uv||!uv[2][i])return;
  const [left,top,right,bottom]=uv[2][i],iw=right-left,ih=bottom-top;
  const scale=min(w/iw,h/ih),sw=scale*iw,sh=scale*ih,u=sheet.width/uv[0],v=sheet.height/uv[1];
  const mask=id==="galley"&&i===1?[474,10,875,10,875,65,730,100,730,333,475,333]:
    id==="galley"&&i===2?[759,132,865,65,1070,65,1070,307,759,307]:
    id==="pantry"&&i===8?[0,435,349,434,374,406,440,406,440,671,0,671]:null;
  if(mask){
    c.save();c.translate(x-sw/2-left*scale,y-sh/2-top*scale);c.scale(scale,scale);
    path(mask);c.closePath();c.clip();c.drawImage(sheet,left*u,top*v,iw*u,ih*v,left,top,iw,ih);c.restore()
  }else c.drawImage(sheet,left*u,top*v,iw*u,ih*v,x-sw/2,y-sh/2,sw,sh)
}
function cookScene(n,x,y,w,h){
  const image=art.kitchens,iw=image.width/2,ih=image.height/2,scale=max(w/(iw-6),h/(ih-6));
  const a=w/scale,b=h/scale;
  c.drawImage(image,n%2*iw+(iw-a)*.5,floor(n/2)*ih+3+(ih-b-6)*(n===0?.75:.56),a,b,x,y,w,h);
}
function flames(cx,cy,heat,spread=185){
  heat=min(2.4,max(.02,heat));
  const time=reduced?0:now;
  c.save();c.translate(cx,cy);
  glow(0,-spread*.15,spread*1.45,"#ff541e93");
  for(const i of [-1,1,0]){
    const index=reduced?2:floor(time*13+i*1.65+3.05)%8;
    const size=spread*(i?.95:1.25),height=size*(.23+.38*heat)*(1+.05*sin(time*7+i));
    c.save();c.translate(i*spread*.57,(-.05+.045*cos(i*4))*spread);
    c.scale(i===1?-1:1,1);
    c.drawImage(art.inferno,index%4*240+2,floor(index/4)*240+2,236,236,-size/2,-height*.925,size,height);
    c.restore()
  }
  if(!reduced)for(let i=0;i<13;i++){
    const p=(time*(.74+.29*sin(i))+i*.617)%1;
    const x=spread*(sin(i*13)*.89+cos(i*8+p*7)*.09),y=-p*heat*spread*.7;
    c.globalAlpha=.93*sin(PI*p);spark(x,y,1.6+(i%4)*.47,i%2?"#fff48a":"#ff762f")
  }
  c.restore()
}
// Each station occupies the live illustration to the right of the order slip.
const cookCenter=792;
const cookColor=["#ed4330","#ed9a28","#ee4530","#288787","#5d36a7","#b82332","#ce5d21","#e44a2b"];
const cookBack=[0,1,0,1,2,3,0,0];
const cookLanes=[[],[],[],[],[],[504,792,1080],[585,999],[520,792,1064]];
const kTime=()=>reduced?0:now;
const U=(i,x,y,w,h)=>foodArt('umami',i,x,y,w,h);
const GY=(i,x,y,w,h)=>foodArt('galley',i,x,y,w,h);
const PA=(i,x,y,w,h)=>foodArt('pantry',i,x,y,w,h);
function kitchenSteam(x,y,scale=1,seed=0,amount=1){
  if(reduced)return;
  for(let i=0;i<4;i++){
    const a=(now*(.46+.081*(i%2))+i*.247+seed)%1;
    const width=(39+67*a)*scale;
    c.save();c.globalAlpha*=.64*sin(PI*a)*amount;c.translate(x+(sin(i*19+seed)*87+sin(a*6+i)*15)*scale,y-130*a*scale);
    c.rotate(sin(i*7+a*4)*.23);U(min(11,8+floor(a*4)),0,0,width);c.restore()
  }
}
function skilletLight(x,y,w,dy=0){
  c.save();c.globalCompositeOperation='lighter';
  c.translate(x,y);c.scale(w/220,.24+dy);glow(0,0,238,"#ff6725a0");c.restore()
}
function cookStamp(text,x,y,w,col=mint,size=24){
  cut(x-w/2,y-20,w,40,col,ink,3,9,4);label(text,x,y,size,w-20,ink);
}
function glaze(x,y,w,h,top,bottom,edge=ink){
  rect(x,y,w,h,gradient(y,h,top,bottom),edge,4,Math.min(h*.48,14));
  dash(x+15,y+4,x+w-15,y+4,"#ffffff68",2)
}
function heatGauge(x,y,w,p,tolerance,value,live=true){
  const v=Rules.clamp(value,0,1),a=x+w*(p-tolerance),b=x+w*(p+tolerance),k=x+w*v;
  const dial=c.createLinearGradient(x,0,x+w,0);dial.addColorStop(0,"#6895ff");dial.addColorStop(.5,"#ffdb39");dial.addColorStop(1,"#ff3d39");
  rect(x-8,y-18,w+16,36,"#1a1028","#100d21",4,14);
  rect(x-5,y-15,w+10,30,null,"#ffdeb7",2,11);
  rect(x,y-6,w,12,dial,"",0,6);
  for(let i=1;i<24;i++)dash(x+w*i/24,y-8,x+w*i/24,y+(i%3?1:6),"#120f246e",2);
  const hot=abs(p-v)<=tolerance&&live;
  if(hot)glow(x+w*p,y,52,"#95ffe67c");
  rect(a,y-15,b-a,30,hot?"#b0ff58":"#3fe3af",ink,3,4);
  for(let i=0;i<4;i++)dash(a+3+i*(b-a-10)/4,y+11,a+10+i*(b-a-10)/4,y-11,"#15776649",4);
  dash((a+b)/2,y-11,(a+b)/2,y+11,white,3);
  if(live){
    poly([k-11,y-28,k+11,y-28,k+4,y-15,k+4,y+15,k+11,y+28,k-11,y+28,k-4,y+15,k-4,y-15],hot?gold:white,ink,3);
    dash(k,y-14,k,y+14,"#fffacc",2)
  }
}
function simmer(x,y,w,h,n,heat){
  if(reduced)return;
  for(let i=0;i<n;i++){
    const p=(now*(.45+heat*.7)+i*.617)%1;
    const v=7*sin(i*7+p*2),dx=.92*w*cos(i*24.78),dy=h*sin(i*74)*Math.sqrt(max(0,1-dx*dx/(w*w)));
    const r=(2+4*heat+i%4)*sin(p*PI);
    if(r<.4)continue;
    oval(x+dx+v,y+dy-p*p*33,r,r*.87,"#ffd87566","#fff3acb9",1.4);
    oval(x+dx+v-r*.38,y+dy-p*p*33-r*.31,r*.29,r*.2,white)
  }
}
function ramen(m){
  const tt=kTime(),heat=m.heat,aim=Kitchen.target(m),good=abs(heat-aim)<.135;
  const lift=reduced?0:heat*(15+8*sin(tt*4));
  skilletLight(786,517,300);
  flames(786,520,heat*1.65+.36,309);
  oval(787,514,202,29,"#160a24a8");
  GY(0,785,391+sin(tt*15)*heat*2,462,297);
  // Steam and the moving noodle lift sit behind the front rim.
  c.save();c.beginPath();c.rect(605,101,402,227);c.clip();GY(1,829+sin(tt*2)*9,288-lift,226,156);c.restore();
  simmer(773,322,167,38,24,heat);kitchenSteam(749,303,1.28,1.3,heat+.28);
  glaze(464,119,642,66,"#3c2432f7","#180f27f8");
  U(5,506,151,53);
  heatGauge(561,152,391,aim,.135,heat);
  label(good?"Perfect|完美|最適":heat<aim?"Heat ↑|加热 ↑|加熱 ↑":"Cool ↓|降温 ↓|冷却 ↓",1030,151,22,113,good?mint:gold);
  if(heat>.84)kitchenSteam(809,303,1.5,3.7,.95)
}
function burger(m){
  const x=cookCenter,base=480,last=m.stack.at(-1),dx=Kitchen.layer(m),t=kTime();
  const bottoms=[0,45,92,129,156,200],heights=[90,85,84,66,72,112],widths=[285,315,310,320,276,298];
  const pos=i=>base-bottoms[i];
  oval(x,530,266,35,"#381627af");PA(6,x,501,513,139);
  if(m.next<5){
    const s=x+last,k=x+dx,aim=abs(dx-last)<56;
    c.save();c.setLineDash([7,8]);c.lineDashOffset=-t*26;
    dash(s,166,s,pos(m.next+1),aim?mint:cream,4);c.restore();
    const y=pos(m.next+1);
    oval(s,y+20,148,23,aim?"#80ff8649":"#ffffff33",aim?mint:cream,3);
    if(aim)glow(k,179,154,"#a9ff755d");
    c.save();c.translate(k,181+5*sin(t*5));c.rotate(.055*cos(t*4));PA(m.next+1,0,0,widths[m.next+1],heights[m.next+1]+11);c.restore();
    cookStamp(aim?'Drop!|放下！|今だ！':'▼',k,253,aim?115:67,aim?mint:gold)
  }
  for(let i=0;i<m.stack.length;i++){
    const falling=i&&i===m.stack.length-1&&!reduced?Rules.clamp((m.flash-.13)/.23,0,1):0;
    const y=pos(i)-(pos(i)-174)*falling*falling;
    const k=x+m.stack[i],squash=reduced?0:sin(PI*Rules.clamp(m.flash/.13,0,1))*.09;
    c.save();c.translate(k,y);c.rotate(i?.0008*m.stack[i]:0);c.scale(1+squash,1-squash);
    PA(i,0,0,widths[i],heights[i]);c.restore()
  }
}
function wok(m){
  const t=kTime(),x=785,raw=1-m.flash/.36,good=m.mark>=57;
  const punch=m.flash>0&&!reduced?sin(PI*raw):0;
  const lift=good?punch:punch*.32;
  const jump=lift;
  const px=x-12-jump*35,py=417-38*jump;
  const w=480;
  skilletLight(x,526,330);flames(x,531,1+lift*.78,323);
  c.save();c.translate(px,py);c.rotate(-.08-.30*jump);
  PA(8,42,-3,w,297);
  PA(10,-12,1-37*jump,228+22*jump,92);
  kitchenSteam(-12,-20,1.35,.2,.82);
  c.restore();
  const flick=good?1:.35;
  for(let i=0;i<31;i++){
    const a=(i*.618)%1,b=(i*.43)%1,k=i%7;
    const phase=Rules.clamp(raw*(1.05+b*.35)-.06*(i%3),0,1);
    const p=reduced?0:4*phase*(1-phase)*flick;
    const tx=px-26+(a-.5)*(217+p*112)+p*(16+52*phase);
    const ty=py+12+25*sin(i*17.3)-p*(66+b*88);
    c.save();c.translate(tx,ty);c.rotate(i*4.18+p*(1.25+.63*sin(i)));
    if(k===2)PA(7,0,0,48+b*13);
    else if(k===5)PA(11,0,0,29+a*15);
    else if(k===3)U(2,0,0,43);
    else if(k===1)U(3,0,0,20+b*9);
    else U(15,0,0,27+18*a);
    c.restore()
  }
  if(punch>.02&&good){c.save();c.globalAlpha=punch*.73;c.translate(px+10,390);c.rotate(.21);U(14,0,0,640,283);c.restore()}
  // The heat seal is exactly on the live timing origin, including during focus.
  const start=491,speed=274;
  c.save();c.translate(0,1);
  cut(395,119,805,88,"#190d27ec",ink,5,19,4);
  cut(400,124,793,76,"","#e6884d",0,16,2);
  for(let i=0;i<2;i++)dash(434,155+i*16,1159,155+i*16,"#ffe8a947",2);
  for(let j=0;j<21;j++)dash(412+37*j,161,412+37*j,165,"#eed37992",3);
  const hit=m.next<m.n&&abs(m.beats[m.next]-m.time)<.14;
  glow(start,163,80,hit?"#ff7939f8":"#ffb32fa8");
  oval(start,163,44,44,"#261734",gold,6);oval(start,163,38,38,"#d8673999",white,2);
  U(5,start,160,59);
  for(const d of [-1,1]){
    c.save();c.translate(start,163+d*53);c.rotate(d<0?0:PI);
    poly([-12,-4,12,-4,0,7],gold,ink,3);c.restore()
  }
  c.beginPath();c.rect(405,117,765,96);c.clip();
  for(let i=m.next;i<m.n;i++){
    const k=start+(m.beats[i]-m.time)*speed;
    if(k>1211)break;
    const live=i===m.next&&hit;
    c.save();c.translate(k,163);
    oval(0,0,33,33,live?mint:"#421a26",ink,4);oval(0,0,31,31,null,live?white:gold,3);
    if(i%3===0)PA(7,0,0,51);else if(i%3===1)PA(11,0,0,48);else U(3,0,0,44);
    c.restore()
  }
  c.restore();
  if(hit)for(const d of [-1,1])spark(start+d*44,135,9,white)
}
function sushi(m){
  const x=437,w=704,y=361,cutAt=Kitchen.cut(m),knife=Kitchen.knife(m),hit=abs(knife-cutAt)<.057;
  const contact=m.flash>.12&&!reduced?sin(PI*(m.flash-.12)/.24):0;
  PA(15,1068,490,185);PA(15,512,490,187);
  oval(x+w*.5,y+76,359,47,"#290d1b8d");
  let shift=0;
  for(let i=0;i<5;i++){
    if(i&&m.cuts.slice(0,m.next).includes(i/5))shift+=11;
    const gap=shift-5*m.next;
    c.save();c.beginPath();c.rect(x+w*i/5+gap,211,w/5+.75,302);c.clip();
    PA(13,x+w*.5+gap,y+4,w,260);
    if(i&&m.cuts.slice(0,m.next).includes(i/5))dash(x+i*w/5+gap,y-83,x+i*w/5+gap,y+88,"#ffedc0",8);
    c.restore()
  }
  for(let i=0;i<4;i++){
    const dx=x+w*m.cuts[i],ok=m.hits[i]>57;
    if(i<m.next) {
      GY(5,dx,515,58);if(!ok)label('×',dx,509,26,50,scarlet);continue
    }
    if(i===m.next){
      rect(dx-32,249,64,224,"#16e49e54",mint,3,7);
      dash(dx,246,dx,484,mint,5);
      cookStamp(hit?"Now!|切！|今！":"▼",dx,513,105,mint,23)
    }else dash(dx,264,dx,471,"#fff8db99",2)
  }
  const k=x+w*knife;
  c.save();c.translate(k,240+contact*123);c.rotate(.14-.12*contact);
  PA(14,0,0,103,267);
  if(contact>.07){c.globalAlpha=contact;U(13,0,27,203)}
  c.restore();
  dash(k,324,k,473,"#220d20",7);dash(k,324,k,473,white,3);
  if(hit)spark(k,325,17,gold);
}
function soda(m){
  const x=802,col=["#09c6ff","#9745ff","#fe2c72","#ffb815"],n=min(3,m.next);
  const tt=kTime(),tgt=Kitchen.pour(m),live=m.armed&&m.held;
  oval(x,531,226,29,"#190b35a8");GY(4,x,335,335,390);
  const targetY=497-86*n-86*tgt,head=497-86*(m.completed?4:n+m.progress);
  c.save();poly([x-119,162,x+115,162,x+82,498,x-80,498],"#66d6ff31");c.clip();
  for(let i=0;i<=n;i++){
    const fill=i<m.next?1:m.progress;
    if(fill<.005)continue;
    const y=497-i*86-86*fill;
    rect(x-127,y,256,86*fill+3,gradient(y,87,col[i]+"c7",col[i],"#24194792"),"",0,0);
    oval(x,y,126,11,col[i],"#ffffff99",2);
  }
  for(let j=0;j<5;j++){
    const cy=min(476,head+15+59*j);
    c.save();c.translate(x+(j%2?-1:1)*(34+sin(j*3)*11),cy+4*sin(tt*3+j));c.rotate(.28*sin(j+tt));
    c.globalAlpha=.69;GY(6,0,0,63);c.restore()
  }
  if(m.next||live)for(let i=0;i<26;i++){
    const p=(tt*.35+.618*i)%1;
    oval(x+67*sin(i*18.8+p*3),494-(498-head)*p,2+i%3,2+i%3,"#ffffffab",white,1)
  }
  if(live){
    dash(x,114,x,head,col[n],25);dash(x-4,114,x-4,head,"#ffffff9a",6)
  }
  dash(x-111,160,x-75,475,"#ffffff82",14);dash(x+105,180,x+70,476,"#ffeabe54",9);
  c.restore();
  if(live){
    dash(x,72,x,167,col[n],25);dash(x-4,72,x-4,167,"#ffffff88",6);
    U(12,x,head,122,67)
  }
  GY(5,x-98,166,137);GY(7,x+99,159,112);
  if(!m.completed)dash(x-122,targetY,x+122,targetY,mint,3);
  for(let j=0;j<4;j++){
    const y=221+71*j;oval(509,y,28,28,col[j],j===n?gold:ink,j===n?8:4);
    strokeText(j<m.next?"✓":""+(j+1),509,y,24,39,white,ink,4)
  }
  const good=abs(m.progress-tgt)<.085;
  glaze(1004,151,129,351,"#442f5e","#160e27");
  rect(1040,175,56,253,"#110e23",cream,2,9);
  for(let j=1;j<10;j++)dash(1042,429-25*j,1055,429-25*j,"#ffe9caa1",2);
  const progress=min(1,m.progress);
  if(progress>.01)rect(1044,425-progress*246,48,progress*246,col[n],"",0,8);
  const y=425-tgt*246;
  rect(1028,y-20,80,40,"#47faca52",mint,4,8);dash(1032,y,1105,y,mint,2);
  label(m.completed?"✓":good?"Stop!|松开！|離す！":Math.round(m.progress*100)+"%",1069,461,26,113,good?mint:cream);
  PA(15,544,510,148);GY(6,645,525,94);GY(5,577,540,110);GY(7,970,524,97)
}
function grill(m){
  const tt=kTime();
  for(let i=0;i<3;i++){
    const x=cookLanes[5][i],p=min(1,Kitchen.flip(m,i)),done=m.drops[i]||m.completed;
    const flipTime=m.tosses?.[i]??-10,dt=m.time+(m.finishTime||0)-flipTime;
    const turning=dt<.37&&!reduced,arc=turning?sin(PI*dt/.37):0;
    const cooked=done||m.next>=3||p>.52;
    if(p>.64&&!done)flames(x,522,1.57*p,115);
    glow(x,386,161,"#ff611368");
    oval(x+9,442,73,111,"#160811a8");
    c.save();c.translate(x,380-85*arc);c.rotate(.15+.025*sin(tt*3+i));
    c.scale(1-.65*arc,1);GY(cooked?9:8,0,0,162,354);c.restore();
    kitchenSteam(x,312,.87,i,.75);
    if(turning){c.save();c.globalAlpha=arc;U(14,x,345,217);c.restore()}
    if(done){
      const good=m.turned?.[3*floor(min(m.next,m.n-1)/3)+i]>=57;
      cookStamp(good?"✓":"×",x,173,90,good?mint:scarlet,27);
    }
    else{
      heatGauge(x-108,166,216,.74,.135,p);
      if(p>.874)cookStamp("!!",x+66,243,64,scarlet,26)
    }
    cookStamp(i+1,x-64,516,65,done?mint:gold,25)
  }
}
function molds(m){
  const tt=kTime();
  cut(438,125,705,78,"#21122edb",ink,5,14,4);
  for(let i=0;i<m.n;i++){
    const x=496+i*84,on=i===m.next;
    if(on)glow(x,162,55,"#ffdb3ab8");
    const bg=i<m.next?m.hits[i]?mint:scarlet:on?gold:violet;
    oval(x,164,on?34:26,on?34:26,bg,on?white:ink,4);
    label(i<m.next?(m.hits[i]?'✓':'×'):1+m.pattern[i]+'',x,164,29,46,i>m.next?white:ink)
  }
  for(let i=0;i<2;i++){
    const x=cookLanes[6][i],hot=m.pattern[m.next]===i;
    const snap=m.lastLane===i&&!reduced?sin(PI*m.flash/.36):0;
    if(hot)glow(x-50,352,208,"#ffb209a5");
    else {c.save();c.globalAlpha=.72}
    skilletLight(x,482,165);
    c.save();c.translate(x,352);if(i)c.scale(-1,1);
    const a=art.galley,u=a.width/1448,v=a.height/1086;
    c.drawImage(a,1003*u,674*v,416*u,125*v,-195,0,388,122);
    GY(10,-69,51,188,95);
    c.save();c.translate(0,7);c.scale(1,1-1.79*snap);
    c.drawImage(a,1004*u,532*v,416*u,142*v,-194,-130,388,134);c.restore();
    c.restore();
    if(!hot)c.restore();
    if(hot||snap>.12)kitchenSteam(x-65+i*130,400,1,i,1.07);
    const k=hot?mint:cream;
    cookStamp(''+(i+1),x,522,96,k,27);
    if(hot)spark(x+48,499,11+3*sin(tt*5),gold)
  }
}
function soup(m){
  const x=cookCenter,tt=kTime(),left=Kitchen.dumpling(m);
  flames(x,544,.78,340);
  GY(12,x,352,765,452);
  simmer(x,360,245,59,31,.7);
  kitchenSteam(x-123,282,1.17,0,.62);kitchenSteam(x+128,284,1.11,1,.61);
  for(let i=0;i<3;i++){
    const px=[566,792,1018][i],py=i===1?416:385;
    const hot=m.ready&&left===i&&!m.completed;
    const progress=Rules.clamp((m.time-m.offset)/.42,0,1),rise=m.ready?(hot?progress:0):.51;
    const lifted=m.lastLane===i&&m.mark>=57&&!reduced?sin(PI*m.flash/.36):0;
    const dy=py-rise*101+3*sin(tt*3+i);
    if(hot)oval(px,py,84+5*sin(tt*8),23+2*sin(tt*8),"#eb6c1140",mint,4);
    else simmer(px,py,59,12,5,.7);
    if(rise>0){
      if(hot){glow(px,dy,121,"#fee13eac");simmer(px,py-6,91,9,11,1)}
      c.save();c.translate(px,dy);c.rotate(-.04+.07*sin(tt*4+i));
      GY(i===1?14:13,0,0,119+45*rise);c.restore()
    }
    if(lifted>.02){
      c.save();c.translate(px,py-120-lifted*76);
      GY(15,47,40,228);GY(13,0,-10,145);c.restore()
    }
    cookStamp(i+1,px,503,89,hot?mint:gold,26);
    if(hot&&progress>.79)U(13,px,py-24,150,78)
  }
}
const stations=[ramen,burger,wok,sushi,soda,grill,molds,soup];

// Painted order desk, isolated from the collision and scoring clock.
function stationWindow(m){
  const f=m.family,tt=kTime(),pulse=m.focusLeft>0;
  const frame=pulse?sky:cream;
  c.save();
  cut(306,91,952,502,ink,ink,5,17,6);
  cut(310,91,944,497,null,frame,0,17,4);
  poly([333,95,1250,95,1233,584,317,584],ink);c.clip();
  cookScene(cookBack[f],316,93,936,495);
  const dim=c.createLinearGradient(0,95,0,584);
  dim.addColorStop(0,"#1605226b");dim.addColorStop(.55,"#17071a05");dim.addColorStop(1,"#1107176b");
  rect(316,92,936,503,dim);
  stations[f](m);
  if(pulse){
    const edge=c.createLinearGradient(0,98,0,576);
    edge.addColorStop(0,"#2cedff80");edge.addColorStop(.13,"#2cedff00");edge.addColorStop(.87,"#2cedff00");edge.addColorStop(1,"#2cedff99");
    rect(316,92,936,503,edge)
  }
  // Show the beat result away from the player's hands and the next target.
  if(m.flash>.015&&m.mark!=null){
    const p=Rules.clamp(1-m.flash/.36,0,1),ok=m.mark>=57;
    c.save();c.globalAlpha=min(1,3.8*(1-p));c.translate(f===4?591:1110,f>=5?250-(reduced?5:27*p):388-(reduced?32:82*p));
    c.rotate(-.132);const scale=reduced?1:.91+.18*sin(PI*p);
    c.scale(scale,scale);
    const col=ok?m.mark>=83?gold:mint:scarlet;
    if(ok){glow(0,0,113,"#ff5614a9");U(4,-63,24,51);U(4,72,-16,31)}
    strokeText(t(m.mark>=83?"Perfect!|完美！|完璧！":ok?"Nice!|好！|ナイス！":m.miss),0,0,44,204,col,ink,10);
    c.restore()
  }
  c.restore();
  cut(323,560,904,25,"#1c1027ee",ink,0,6,2);
  const remain=m.completed?0:1-Kitchen.timer(m);
  if(remain>.002)cut(330,565,max(6,889*remain),14,pulse?sky:remain<.225?scarlet:gold,"",0,4,0);
  for(let i=1;i<36;i++)dash(329+i*24.7,568,326+i*24.7,580,"#2c122d63",2)
}
function japaneseButton(id,x,y,w,h,txtValue,action,col,shortcut="",size=32,hold=false){
  const down=held===id,highlight=hover===id||focusID===id,bright=[gold,mint,cream,sky].includes(col);
  const shade=col===gold?"#e4540b":col===mint?"#059c8e":col===sky?"#1961a8":"#201330";
  if(action)region(id,x,y,w,h,txtValue,action,hold);
  const k=down?4:highlight?-2:0;
  c.save();c.translate(x,y+k);
  cut(0,down?2:6,w,h,shade,ink,1,12,4);
  const fill=col===violet?gradient(0,h,"#55386b","#2b2046"):gradient(0,h,col===gold?"#ffed6e":col,col===gold?"#ffb317":col);
  cut(0,0,w,h,fill,highlight?white:ink,0,12,4);
  cut(6,6,w-12,h-12,"",bright?"#fff8ccaf":"#e8c8ff48",0,10,2);
  c.save();poly([14,4,w-6,4,w-16,h-4,6,h-4],null);c.clip();
  for(let i=0;i<4;i++)cut(w-48+i*13,0,30,h,bright?"#62231318":"#ffffff0d","",0,24,0);
  c.restore();
  let gap=0;
  if(shortcut){
    const sw=shortcut.length===1?44:85;
    const left=w>400?w*.5-166:22;
    rect(left,h/2-20,sw,40,"#221229",bright?"#ffefc3":"#987db9",2,8);
    label(shortcut,left+sw*.5,h*.5,23,sw-8,white);
    gap=w>400?62:sw+20;
  }
  const colText=bright?ink:white;
  strokeText(t(txtValue),(w+gap)*.5,h*.5,size,w-gap-44,colText,bright?"":ink,3);
  c.restore()
}
function chefShow(m,id,order,banner){
  const f=m.family,item=kitchen[f],tt=kTime(),success=m.mark>=57;
  rect(0,0,W,H,"#160b20a6","",0,0);
  const col=cookColor[f];
  // Woodblock side panel with a two-tone sunburst and a torn counter edge.
  c.save();
  poly([0,0,344,0,298,720,0,720],ink);c.clip();
  rect(0,0,340,720,gradient(0,600,col,"#672236","#240e28"));
  rays(154,332,480,36,"#ffb64137",.035*tt);
  for(let i=0;i<17;i++){
    for(let j=0;j<5;j++){
      const y=280+24*j;
      c.beginPath();c.arc(i*24-(j%2)*12,y,12,PI,tau);finish("","#ffdfbd2f",2)
    }
  }
  face(id,145,424,305,m.flash>.01&&success?.98:.33,1,m.mark===0&&m.ready);
  c.restore();
  dash(334,79,303,600,ink,16);dash(335,79,304,600,cream,5);
  // Kitchen ticket is intentionally kept separate from the portrait.
  c.save();c.translate(165,80);c.rotate(-.042);
  cut(-145,-51,290,105,"#ffd792",ink,6,7,4);
  cut(-141,-48,282,95,cream,"",0,7);
  for(const x of [-122,122])oval(x,-29,6,6,"#6b463b",ink,2);
  label(heroName(id),0,-26,23,208,"#ae2a2f");
  c.setLineDash([5,5]);dash(-121,-6,120,-6,"#a45949",2);
  label(order,0,22,29,260,ink);
  c.restore();
  const hasChain=m.chain>1;
  cookStamp(hasChain?trChefCombo(m.chain):banner,156,392,254,hasChain?mint:gold,23);
  cut(16,421,273,110,"#100a24",ink,5,8,4);cut(19,424,267,104,null,"#ffcb68",0,7,2);
  dish(f,m.level,82,474,132);
  label("Score|评分|スコア",206,449,19,111,gold);
  const score=m.next?round(Rules.total(m.hits)/m.next):f===0&&m.ready?round(m.quality/max(.01,m.time)):"—";
  strokeText(String(score),204,491,45,129,white,ink,4);
  const starCount=m.n===1?6:m.n;
  for(let i=0;i < starCount;i++){
    const x=34+(i+.5)*(237/starCount),on=f===0?i<floor(m.time):i<m.next,ok=f===0?score>=57:m.hits[i]>=57;
    if(on&&ok)U(4,x,565,34);
    else{oval(x,565,10,10,on?scarlet:"#401c32",on?ink:"#f8c575",3);if(on)label("×",x,565,16,23,white)}
  }
  // Header and recipe instruction.
  cut(320,8,947,70,"#180f29f2",ink,4,14,4);
  cut(329,11,311,63,col,ink,0,17,3);
  U(7,363,40,72);
  strokeText(t(item[0]),505,42,31,225,white,ink,5);
  label(item[1],941,43,21,569,white,"center",false);
  stationWindow(m)
}
function trChefCombo(n){return t("Hot streak|连续命中|連続成功")+"  × "+n}
