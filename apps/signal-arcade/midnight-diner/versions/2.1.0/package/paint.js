"use strict";
const W=1280,H=720, $=id=>document.getElementById(id);
const screenCanvas=$("screen"), c=screenCanvas.getContext("2d",{alpha:false});
const tau=2*Math.PI, {PI,sin,cos,max,min,abs,floor,round,random}=Math;
const ink="#170f2a",violet="#38204d",cream="#fff0c7",gold="#ffbf31",mint="#6ef6c8",scarlet="#ff4555",sky="#6cddff",white="#fff9ec";
const art={}, confetti=[], reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
let now=0,age=0, lang=0, hits=[],hover="",held="",focusID="",imageReady=false;
const t=source=>{const list=String(source).split("|");return list[lang]||list[0]};
const dishName=(f,r)=>t(menu[f][r+1])+(lang?"":" ")+t(menu[f][0]);
const heroName=id=>t(patrons[id][0]);
const assetNames="guests locals food props counter produce kitchens inferno pantry galley umami plate0 plate1 plate2 plate3";
async function loadImages(){
  await Promise.all(assetNames.split(" ").map(async id=>{
    const pic=new Image();
    pic.src=window.Embedded?.[id]||id+".webp";
    await pic.decode();
    art[id]=pic;
  }));
  await document.fonts.load("900 48px Blast");
  imageReady=true;
}
function path(coords){
  c.beginPath();
  for(let i=0;i<coords.length;i+=2)i?c.lineTo(coords[i],coords[i+1]):c.moveTo(coords[0],coords[1]);
}
function finish(bg,line,width=3){
  if(bg){c.fillStyle=bg;c.fill()}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function rect(x,y,w,h,bg,line="",width=4,radius=8){
  c.beginPath();c.roundRect(x,y,w,h,radius);finish(bg,line,width);
}
function poly(coords,bg,line,width){
  path(coords);c.closePath();finish(bg,line,width);
}
function dash(x,y,x1,y1,color=cream,size=3){
  path([x,y,x1,y1]);finish("",color,size);
}
function oval(x,y,w,h,bg,line,width){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);finish(bg,line,width);
}
function gradient(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,"#ff5a2500");oval(x,y,r,r,g);
}
function strokeText(text,x,y,size,width,fg=white,bg=ink,stroke=6,align="center",display=true){
  c.font=display?'900 '+size+'px Blast,"Arial Black","Hiragino Sans","PingFang SC",sans-serif':'800 '+size+'px Arial,"Hiragino Sans","PingFang SC",sans-serif';
  c.textAlign=align;c.textBaseline="middle";
  if(bg&&stroke){c.strokeStyle=bg;c.lineWidth=stroke;c.strokeText(text,x,y,width)}
  c.fillStyle=fg;c.fillText(text,x,y,width);
}
function label(str,x,y,size,width=1200,fg=white,align="center",display=true){
  strokeText(t(str),x,y,size,width,fg,"",0,align,display)
}
function paragraph(str,x,y,width,size=26,fg=ink,center=true){
  const tx=t(str),words=lang===0?tx.split(' '):Array.from(tx);
  c.font='800 '+size+'px Arial,"Hiragino Sans","PingFang SC",sans-serif';
  let lines=[],line="";
  for(let word of words){
    const next=line+(line&&lang===0?" ":"")+word;
    if(line&&c.measureText(next).width>width&&!/^[。，！？」]/.test(word)){lines.push(line);line=word}
    else line=next;
  }
  if(line)lines.push(line);
  for(let i=0;i<lines.length;i++)label(lines[i],x,y+(i-(lines.length-1)/2)*size*1.26,size,width,fg,center?"center":"left",false);
}
function cut(x,y,w,h,bg,border=ink,depth=6,rake=9,size=5){
  if(depth)poly([x+rake,y+depth,x+w,y+depth,x+w-rake,y+h+depth,x,y+h+depth],ink,ink,size);
  poly([x+rake,y,x+w,y,x+w-rake,y+h,x,y+h],bg,border,size);
}
function badge(str,x,y,w=170,col=gold,size=23){
  cut(x-w/2,y-17,w,34,col,ink,4,8,3);
  label(str,x,y,size,w-19,ink);
}
function spark(x,y,z,fg="#fff5a5"){
  poly([x-z,y,x-z*.2,y-z*.2,x,y-z*1.6,x+z*.2,y-z*.2,x+z,y,x+z*.2,y+z*.2,x,y+z*1.6,x-z*.2,y+z*.2],fg)
}
function rays(x,y,r,count,fg,phase=0){
  c.save();c.translate(x,y);c.rotate(phase);c.beginPath();
  for(let i=0;i<count;i++){
    c.moveTo(0,0);c.lineTo(r,0);c.lineTo(r,r*1.9/count);c.closePath();c.rotate(tau/count);
  }
  finish(fg);c.restore();
}
const tiles = new Map();
function tile(id,index,variant=0){
  const key=id+"-"+index+"-"+variant;
  if(tiles.has(key))return tiles.get(key);
  let pic=art[id], cols=id.startsWith("plate")?6:4, size=pic.width/cols;
  const cv=document.createElement("canvas");cv.width=cv.height=ceilSize(size);
  function ceilSize(n){return Math.ceil(n)}
  let left=index%cols*size,right=left+size,top=floor(index/cols)*size,bottom=top+size;
  if(id==="locals"){
    const row=floor(index/4),bounds=[0,358,703,1086].map(n=>n*pic.height/1086);
    top=bounds[row];bottom=bounds[row+1];
    const line=[[0,375,720,1070,1448],[0,359,723,1067,1448],[0,373,735,1078,1448]][row];
    left=line[index%4]*pic.width/1448;right=line[index%4+1]*pic.width/1448;
  }
  if(id==="guests"){
    const line=[0,361,723,1086].map(n=>n*pic.height/1086);top=line[floor(index/4)];bottom=line[floor(index/4)+1];
  }
  if(id==="food"){const line=[0,360,726,1086].map(n=>n*pic.height/1086);top=line[floor(index/4)];bottom=line[floor(index/4)+1]}
  if(id==="plate1"){const line=[0,285,581,887].map(n=>n*pic.height/887);top=line[floor(index/6)];bottom=line[floor(index/6)+1]}
  if(id==="plate2"){const line=[0,291,587,887].map(n=>n*pic.height/887);top=line[floor(index/6)];bottom=line[floor(index/6)+1]}
  const ctx=cv.getContext("2d");
  if(variant)ctx.filter="hue-rotate("+[0,188,92,299,228][variant]+"deg) saturate("+[1,1.4,1.25,1.6,.55][variant]+")";
  ctx.drawImage(pic,left+2,top+2,right-left-4,bottom-top-4,0,0,cv.width,cv.height);
  tiles.set(key,cv);return cv;
}
function sprite(id,i,x,y,size,variant){
  c.drawImage(tile(id,i,variant),x-size/2,y-size/2,size,size)
}
function prop(i,x,y,size,variant=0){sprite("props",i,x,y,size,variant)}
function plate(f,r,x,y,size){
  if(r===0)sprite("food",f,x,y,size);
  else sprite("plate"+floor(f/2),f%2*9+r-1,x,y,size);
}
function dish(f,r,x,y,size){
  oval(x,y+size*.37,size*.42,size*.12,"#160f2999");
  plate(f,r,x,y,size);
  if(f!==4&&f!==3)steam(x,y-size*.18,size*.5);
  if(size>72&&!reduced){
    c.save();c.translate(x,y);c.scale(size/170,size/170);
    if(f===4){
      for(let i=0;i<11;i++){
        const v=(now*.52+i*.23)%1;
        c.globalAlpha=sin(PI*v);
        oval(25*sin(i*5.1+v*3),26-130*v,2+5*v,2+5*v,"#9feeff88",white,1.5);
      }
    }else if(f===5||f===2){
      for(let i=0;i<11;i++){
        const v=(now*1.3+i*.27)%1;
        c.globalAlpha=sin(PI*v);
        spark(67*sin(i*3+v*.66),-14-71*v,3+2*sin(v*4),i%2?gold:scarlet);
      }
    }else if(f===0||f===7){
      for(let i=0;i<9;i++){
        const v=(now*1.6+i*.39)%1;
        c.globalAlpha=sin(PI*v);
        oval(46*sin(i*4),-9-9*v+9*cos(i),6*v,4*v,"#ffd85366","#fff6b3",1.8);
      }
    }
    c.restore();
  }
  if(r>=8)spark(x+size*.28,y-size*.27,4+4*sin(now*6));
}
function steam(x,y,height){
  if(height<20)return;
  c.save();c.translate(x,y);c.scale(height/100,height/100);
  for(let i=0;i<4;i++){
    const a=(now*.6+i*.25)%1, offset=18*sin(i*14+now*2);
    c.globalAlpha=.75*sin(PI*a);
    c.beginPath();c.moveTo(offset,-a*76);c.bezierCurveTo(offset-16,-a*76-14,offset+20,-a*76-29,offset,-a*76-39);
    finish("","#fff8eb8c",2+4*a);
  } c.restore();
}
function face(id,x,y,size,excitement=0,enter=1,slump=false){
  c.save();c.translate(x,y);const h=sin(now*(2.6+id%3*.25)+id*3.7);
  let bob=reduced?0:sin(now*5.2+id)*excitement*.03*size+size*.34*(1-enter)**2;
  c.translate(0,bob);c.globalAlpha*=min(1,enter*4);
  c.rotate(reduced?0:sin(now*1.9+id*4)*(.012+.032*excitement));
  c.scale(1-.009*h,(1+.018*h)*(slump?.86:1));
  sprite(id<12?"guests":"locals",id%12,0,-size*.48,size);
  if(slump){
    strokeText("Z",size*.23,-size*.76,34,80,white);
    strokeText("z",size*.36,-size*.86-h*6,24,60,white);
  }
  c.restore();
}
function hearts(x,y,id,size=27){
  for(let k=0;k<5;k++)label("♥",x+k*size*.93,y,size,size,s.love[id]>=k*4+1?scarlet:"#a696a2");
}
function background(){
  c.drawImage(art.counter,0,0,W,H);
  const skyType=Rules.sky(s.day);
  const breathe=reduced?0:sin(now*2.1);
  for(let i=0;i<5;i++)glow(255+i*190,106-i%2*19,74+breathe*12,"#ffad2a6a");
  glow(83,135,192+breathe*10,"#ff5b1b71");glow(1197,135,192-breathe*9,"#ff612372");
  c.save();c.beginPath();c.rect(270,213,733,305);c.clip();
  if(skyType===3&&sin(now*3.04)>.99)rect(260,207,762,331,"#beeaff70");
  if(skyType===5){
    for(let i=0;i<4;i++){
      let p=(now*.53+i*.29)%1;
      c.globalAlpha=1-p;
      for(let j=0;j<12;j++){
        let a=j*PI/6,b=123*Math.sqrt(p);
        const x=[756,369,845,543][i],y=[266,353,402,289][i];
        dash(x+b*.7*cos(a),y+b*.7*sin(a)+80*p*p,x+b*cos(a),y+b*sin(a)+80*p*p,[mint,scarlet,gold,sky][i],4);
      }
    }
    c.globalAlpha=1;
  }
  if(!reduced){
    const z=skyType===3?172:83;
    for(let i=0;i<z;i++){
      const fast=skyType!==2&&skyType!==4;
      const ty=((fast?now*(2+i%4)*161:now*(1+i%4)*23)+i*239.9)%353;
      const wind=skyType===1?.74:fast?.08:.43;
      const x=273+((i*37.78+ty*wind)%745),y=197+ty;
      if(fast)dash(x,y,x+18*wind,y+18,"#ceefff57",1.15);
      else oval(x+sin(i+now)*15,y,2+i%3,1+i%3,skyType===4?"#eef5ffc0":"#ffabdbdf");
    }
    const ride=now%21;
    if(ride<4){
      c.save();c.translate(182+ride*259,473);glow(40,2,65,"#fef39689");
      rect(-36,-10,77,25,"#433961",ink,3,5);rect(-24,-19,47,16,sky,ink,3);rect(22,-8,16,9,"#ffe49f");rect(-39,-8,11,10,scarlet);oval(-21,15,8,8,ink);oval(22,15,8,8,ink);c.restore();
    }
  }
  c.restore();
  steam(43,423,127);steam(1240,446,121);
  const loc=[[213,298,102],[110,495,96],[1176,405,114],[1141,305,95],[99,333,122],[1219,487,89],[187,481,92],[1055,273,152],[57,229,91],[1165,518,96]];
  for(let i=0;i<10;i++){
    if(s.installed[i]<0)continue;
    const [x,y,z]=loc[i];
    if(i===0||i===7)glow(x,y,113,"#ff3789bd");
    prop(i,x,y+sin(i+now*3)*1.5,z,s.installed[i]);
  }
}
function counter(){
  const pic=art.counter;
  c.drawImage(pic,0,pic.height*730/941,pic.width,pic.height*211/941,0,559,W,161);
  c.fillStyle=gradient(597,123,"#140f2000","#140819d8");c.fillRect(0,597,W,123);
}
function shower(x,y,count=26,style="star"){
  if(reduced)return;
  for(let i=0;i<count;i++){
    const a=random()*tau,v=100+random()*390;
    confetti.push({x,y,vx:cos(a)*v,vy:sin(a)*v-95,style,spin:random()*8-4,t:0,life:.52+random()*.52,z:3+random()*10,fg:[mint,scarlet,gold,cream,sky][i%5]});
  }
}
function sparks(dt){
  for(let i=confetti.length-1;i>=0;i--){
    const p=confetti[i];
    p.t+=dt;
    if(p.t>p.life){confetti.splice(i,1);continue}
    p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=650*dt;
    c.save();c.translate(p.x,p.y);c.rotate(p.spin*p.t);c.globalAlpha=min(1,2-2*p.t/p.life);
    if(p.style==="heart")strokeText("♥",0,0,p.z*2.5,35,scarlet,cream,3);
    else if(p.style==="rice")oval(0,0,p.z*.55,p.z*.28,p.fg,ink,1.5);
    else spark(0,0,p.z,p.fg);
    c.restore();
  }
}
function region(id,x,y,w,h,text,action,hold=false){
  hits.push({id,x,y,w,h,text:t(text),action,hold});
}
function button(id,x,y,w,h,text,action,color=gold,size=28,hold=false){
  const hot=(hover===id||focusID===id), down=held===id;
  if(action)region(id,x,y,w,h,text,action,hold);
  c.save();c.translate(0,down?4:hot?-2:0);
  const black=color===violet||color===scarlet||color===ink;
  cut(x,y,w,h,action?color:"#503b59",hot?white:ink,down?2:6,9,4);
  poly([x+11,y+3,x+w-4,y+3,x+w-8,y+9,x+9,y+10],"#ffffff50");
  poly([x+3,y+h-3,x+w-10,y+h-3,x+w-8,y+h-12,x+6,y+h-8],"#0a082e22");
  strokeText(t(text),x+w/2,y+h/2+1,size,w-26,action?(black?white:ink):"#b596b2",black&&action?ink:"",black?3:0);
  c.restore();
}
function shade(alpha=.65){
  c.fillStyle="rgba(14,9,32,"+alpha+")";c.fillRect(0,0,W,H);
}
function paper(x,y,w,h,color=cream){
  rect(x+3,y+7,w,h,ink,ink,5,16);rect(x,y,w,h,color,ink,5,16);
  dash(x+18,y+6,x+w-18,y+6,"#ffffff70",4);
}
function meter(x,y,w,h,fraction,fg=mint){
  rect(x,y,w,h,"#372446",ink,3,h/2);
  if(fraction>0)rect(x+2,y+2,max(4,(w-4)*min(1,fraction)),h-4,fg,"",0,h/2);
}
let s=Rules.fresh();
