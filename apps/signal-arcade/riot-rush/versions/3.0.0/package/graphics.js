// Canvas artwork is in a 1280 x 720 cabinet. Portrait menus have their own layout.
const Art = (() => {
  const tr=Words.text;
  const {heroes,gang,stages,upgrades,clamp}=Rush;
  const ids="surgeposes volt nova inkposes caldera overdrive foes motion loot lantern skyway core logo armory strikes moves cities cataclysm blazeposes bandits raiders chiefs kumo razor bunker combo-riptide combo-volt combo-nova combo-kumo combo-razor combo-bunker districts bursts entrances origin-riptide origin-volt origin-nova origin-kumo origin-razor origin-bunker foe-octoflux foe-bass foe-caldera foe-blaze foe-dealer foe-overdrive foe-ronin echo mute cathedral".split(" ");
  const canvas=document.querySelector("#game"), c=canvas.getContext("2d",{alpha:false});
  const assets={},cutouts={};
  const ink="#0a0921",white="#fffef5",yellow="#ffe630",pink="#ff2351",blue="#38ecff",slate="#242044",tau=Math.PI*2;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
  let time=0,buttons=[],blend=1,fx=[],announcement=null,portrait=false,W=1280,H=720;
  let ui,focus="",hover="",pressed="",execution=null;
  // Decode the cabinet first. Prefetch just the active cast and district, and
  // keep optional scene art out of the critical path even on a slow device.
  const pending=new Map(),available=new Set(ids);
  function decode(id){
    if(!available.has(id))return Promise.resolve();
    if(!pending.has(id))pending.set(id,(async()=>{
      const im=new Image();im.src=id+".webp";
      await im.decode();
      assets[id]=im;
    })().catch(()=>{assets[id]=null}));
    return pending.get(id);
  }
  function imageFor(id){
    if(assets[id]===undefined&&available.has(id)&&!pending.has(id))decode(id);
    return assets[id];
  }
  const load=async()=>{
    const cabinet=["logo","lantern","loot","armory","foes",...heroes.map(h=>h.sheet)];
    decode("mute");
    await Promise.all([...cabinet.map(decode),document.fonts.load("44px Blast").catch(()=>{})]);
    if(cabinet.some(id=>!assets[id]))throw Error("Cabinet artwork is missing.");
  };
  function preloadStage(g){
    const set=new Set(["motion","moves","strikes","bursts","districts","foes",g.stage.scene]);
    if(g.stage.row===2)set.add("skyway");
    for(const p of g.players){
      const slug=p.stats.name.toLowerCase();
      set.add("combo-"+slug);
      if(!g.practice&&!g.daily)set.add("origin-"+slug);
    }
    for(const id of g.stage.waves.flat())set.add(gang[id].sheet||"foes");
    for(const id of set)decode(id);
  }
  function resize(tall){
    portrait=tall;W=tall?760:1280;H=tall?1080:720;
    const scale=clamp(canvas.clientWidth*devicePixelRatio/W,1,1.25);
    if(canvas.width===Math.round(W*scale)&&canvas.height===Math.round(H*scale)&&canvas.dataset.ready)return;
    canvas.dataset.ready="1";
    canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    c.lineJoin="round";c.lineCap="round";c.imageSmoothingQuality="medium";
  }
  function gradient(y,h,...cols){
    const g=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
  }
  function rect(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function paint(fill,edge,w=4){
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function poly(points,fill,edge,lw){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();paint(fill,edge,lw);
  }
  function line(x,y,X,Y,color,size=2){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=size;c.stroke();
  }
  function oval(x,y,w,h,col,stroke,lw=2){
    if(w<=0||h<=0)return;
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);paint(col,stroke,lw);
  }
  function glow(x,y,r,color,alpha=1){
    c.save();c.globalAlpha*=alpha;c.globalCompositeOperation="lighter";
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"transparent");
    rect(x-r,y-r,r*2,r*2,g);c.restore();
  }
  function label(s,x,y,size,color=white,stroke=0,align="center",limit=1280,lean=.14,edge=ink){
    s=tr(s);
    const east=/[\u3000-\u30ff\u3400-\u9fff\uff01-\uffef]/.test(s);
    const japanese=Words.code==="ja"||s===Words.titles[2];
    const family=japanese?'"Hiragino Sans","Yu Gothic","Noto Sans CJK JP"':'"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC"';
    c.save();c.translate(x,y);c.transform(1,0,-lean*(east?.74:1),1,0,0);
    c.font=east?'900 '+size*.84+'px '+family+',sans-serif':size+'px Blast, "Arial Black", Impact, sans-serif';
    c.textAlign=align;c.textBaseline="middle";
    if(stroke){c.lineWidth=stroke;c.strokeStyle=edge;c.strokeText(s,0,0,limit)}
    if(east&&size>=25){c.lineWidth=size*.025;c.strokeStyle=color;c.strokeText(s,0,0,limit)}
    c.fillStyle=color;c.fillText(s,0,0,limit);c.restore();
  }
  function plate(x,y,w,h,color,edge=ink,border=5,slant=10){
    const a=x-w/2,b=y-h/2;
    poly([a+slant,b,a+w+slant,b,a+w-slant,b+h,a-slant,b+h],color,edge,border);
  }
  function star(x,y,r,color,spikes=5,inner=.48,edge,lw=2,angle=0){
    let pts=[];
    for(let i=0;i<spikes*2;i++){
      const a=angle+i*Math.PI/spikes-Math.PI/2,R=r*(i%2?inner:1);
      pts.push(x+Math.cos(a)*R,y+Math.sin(a)*R);
    }
    poly(pts,color,edge,lw);
  }
  function sheet(id,n,x,y,w,h=w){
    const img=imageFor(id);
    if(!img)return;
    const s=img.width/4,edge=id==="chiefs"?4:.5;
    c.drawImage(img,n%4*s+edge,Math.floor(n/4)*s+.5,s-edge*2,s-1,x-w/2,y-h/2,w,h);
  }
  function item(n,x,y,w){sheet("loot",n,x,y,w)}
  function sprite(id,n,skin=0){
    const key=id+":"+n+":"+skin;
    if(!cutouts[key]){
      const img=imageFor(id);
      // Never cache a placeholder under a real sprite key.
      if(!img){
        const hero=heroes.find(h=>id==="combo-"+h.name.toLowerCase());
        const alt=hero?.sheet||((id==="moves"||id==="motion")?heroes[Math.floor(n/4)]?.sheet:"foes");
        if(alt!==id&&imageFor(alt))return sprite(alt,0,skin);
        return sprite("foes",0,skin);
      }
      const s=img.width/4;
      const im=document.createElement("canvas");
      im.width=im.height=s-2;
      const pen=im.getContext("2d");
      if(skin)pen.filter="hue-rotate("+Legends.looks[skin][2]+"deg) saturate(1.35)";
      pen.drawImage(img,n%4*s+1,Math.floor(n/4)*s+1,s-2,s-2,0,0,im.width,im.height);
      cutouts[key]=im;
    }
    return cutouts[key];
  }
  function shadow(x,y,r,opacity=.67){
    oval(x,y+1,r,r*.2,"rgba(4,3,21,"+opacity*.57+")");
    oval(x,y-1,r*.77,r*.13,"rgba(5,3,27,"+opacity+")");
  }
  function speedLines(color,amt,seed){
    c.save();c.translate(W/2,H*.51);c.strokeStyle=color;
    for(let i=0;i<amt;i++){
      const a=(i*47+seed*.022)%tau,r=(i*17.431+seed*.07)%1;
      const x=Math.cos(a)*W*.82,y=Math.sin(a)*H*.88;
      poly([x,y,x*.74-y*.012,y*.74+x*.012,x*(.36+r*.28),y*(.36+r*.28)],color);
    }
    c.restore();
  }
  function scenery(level,offset,menu=false){
    const stage=ui.game?.secret&&!menu?Encore.cathedral:stages[level],img=imageFor(stage.scene)||assets.lantern;
    const floor=menu?H*.646:422,h=floor/stage.floor,w=h*img.width/img.height;
    if(stage.row!=null)billboard(stage,floor,offset);
    else{
    const offsetX=(W-w)*.5-offset*.71+(menu?Math.sin(time*.006)*15:0);
    const base=Math.floor((0-offsetX)/w);
    for(let i=base;i<=Math.ceil((W-offsetX)/w);i++){
      const left=offsetX+w*i,right=left+w+1;
      c.save();c.translate(i%2?right:left,0);if(i%2)c.scale(-1,1);
      c.drawImage(img,0,0,img.width,img.height*stage.floor,0,0,right-left,floor+1);
      c.drawImage(img,0,img.height*stage.floor,img.width,img.height*(1-stage.floor),0,floor,right-left,H-floor);
      c.restore();
    }
    }
    rect(0,floor,W,H-floor,gradient(floor,H-floor,"#240d4440","#14093516","#0a062efa"));
    const t=reduced.matches?30:time;

    for(let i=0;i<(menu?51:30);i++){
      const k=i*135.37,j=1+i%5;
      const x=((k*29+t*j*.22+Math.sin(t*.01+i)*27-offset*1.13)%(W+40)+W+40)%(W+40)-20;
      const v=(k*3+t*(.37+j*.18))%H,y=level===6?H-v:v;
      if(level===5)line(x,y,x+12,y-41,"#b0ffff76",1.5);
      else if(level===0){
        c.save();c.translate(x,y);c.rotate(i+t*.032);
        oval(0,0,j*1.5,j*.65,["#ffdfedbb","#ff82dccc","#fff1f9bf"][i%3]);c.restore();
      }else line(x,y,x+j*2,y-2*j,level===6?"#ff566fbb":"#fff9bacc",j*.6);
    }
    for(let i=0;i<18;i++){
      const f=(t*.018+i*.277)%1;
      oval((i*457-offset+W*9)%W,floor+((i*131)%(H-floor)),f*26,f*4,null,"rgba(168,232,255,"+.25*(1-f)+")",1.4);
    }
    if(menu){
      rect(0,0,W,H,gradient(0,H,"#1207318c","#20063713","#1308254a"));
      rect(0,H*.66,W,H*.34,gradient(H*.66,H*.34,"#0a062300","#0a0922de","#08071e"));
      speedLines("#eb89ff15",70,0);
    }
  }
  function target(id,name,x,y,w,h){
    buttons.push({id,name:tr(name),x:x-w/2,y:y-h/2,w,h});
    return id===focus||id===hover;
  }
  function mini(id,title,x,y,s=58){
    const hot=target(id,title,x,y,s+8,s+8);
    c.save();c.translate(x,y+(pressed===id?4:0));c.scale(s/58,s/58);
    plate(0,4,52,52,ink,ink,5,4);
    plate(0,0,52,52,hot?"#484480":gradient(-25,50,"#40396b","#181331"),ink,5,4);
    plate(0,0,44,44,null,hot?yellow:"#9b94dc",2,3.5);
    if(id==="guide")label("?",0,0,40);
    if(id==="pause"){rect(-11,-12,8,24,white);rect(3,-12,8,24,white)}
    if(id==="sound"){
      poly([-15,-5,-9,-5,-2,-12,-2,12,-9,5,-15,5],white,white,2);
      if(ui.sound){
        for(const r of [8,14]){c.beginPath();c.arc(-1,0,r,-.85,.85);paint(null,white,3)}
      }else{line(5,5,15,-5,pink,4);line(5,-5,15,5,pink,4)}
    }
    if(id==="full"){
      for(let i=0;i<4;i++){line(-12,-12,-12,-5,white,3);line(-12,-12,-5,-12,white,3);c.rotate(Math.PI/2)}
    }
    c.restore();
  }
  function arrow(x,y,s,dir,color){
    c.save();c.translate(x,y);c.scale(dir,1);
    poly([-s*.7,-s,0,-s,s*.8,0,0,s,-s*.7,s,s*.1,0],color);c.restore();
  }
  function action(id,title,x,y,w,h,primary=true){
    const hot=target(id,title,x,y,w,h),dy=pressed===id?5:hot?-3:0;
    c.save();c.translate(x,y+dy);
    const a=primary?yellow:"#393160",b=primary?"#ff8206":"#221943";
    plate(-1,7,w,h,ink,ink,7,10);
    plate(0,0,w,h,gradient(-h/2,h,a,a,b),ink,6,10);
    plate(0,-2,w-9,h-12,null,primary?"#fff779":hot?yellow:"#8373b1",2,8);
    if(primary){
      for(const dir of [-1,1])for(let j=0;j<2;j++)arrow(dir*(w/2-22-j*14),0,h*.19,-dir,ink);
      if(!reduced.matches){
        const a=(time%195)/44;
        if(a<1)star((a-.5)*w*.96,-h/2,14,white,4,.27);
      }
    }
    label(title,0,-1,h*.61,primary?ink:white,0,"center",w-(primary?108:30),.16);
    c.restore();
  }
  function keycap(k,x,y,w=38){
    plate(x,y+3,w,30,ink,ink,3,2);
    plate(x,y,w,30,"#272344","#a097cb",2,2);
    label(k,x,y,21,white,0,"center",w-7,.06);
  }
  function menuHero(i,x,y,s){
    const d=heroes[i],second=ui.partner===i,on=ui.pick===i||second,accent=second?blue:yellow;
    const hot=target("hero"+i,d.name,x,y-s*.42,s*1.04,s+85);
    const tick=reduced.matches?0:time,off=tick+159*i;
    const h=s*(1+.012*Math.sin(off*.077)),col=on?accent:d.color;
    const f=ui.taunt>0&&on?(ui.taunt>8?11:1):off%259<7?2:off%202>160?1:0;
    const sign=i%3===2?-1:1;
    const wanted=on?1:hot?1.04:1;
    shadow(x,y-3,s*.52,.82);
    if(on){
      glow(x,y-s*.42,s*.7,d.color,.5);
      for(let j=0;j<21;j++){
        const r=(tick*.012+j*.37)%1;
        const k=x+Math.sin(17*j)*s*.51;
        if(j%3===1)star(k,y-r*s,s*(1-r)*.033,yellow,4,.23);
        else line(k,y-r*s,k+6,y-r*s-24*(1-r),j%2?yellow:white,1.9*(1-r));
      }
    }
    oval(x,y-4,s*.53,s*.083,on?"#ffc6004a":"#08041855",col,on?6:3);
    oval(x,y-4,s*.59,s*.104,null,col,on?2:1);
    c.save();c.translate(x,y+5);c.scale(sign*wanted,wanted);
    c.rotate(Math.sin(off*.058)*.012);
    if(on){c.shadowBlur=16;c.shadowColor=accent}
    c.drawImage(sprite(d.sheet,i>=3&&f<3?0:f,ui.profile.colors[i]),-s*.5,-h,s,h);
    c.shadowBlur=0;
    if(f<3)costume(ui.profile.kit[i][1],s,h,i);
    if(ui.profile.mastery[i]>=500){
      for(let j=0;j<Math.min(3,Math.floor(ui.profile.mastery[i]/500));j++)
        star(-s*.4+j*28,-s*.83,12,yellow,5,.55,ink,3);
    }
    c.restore();
    const sy=y+13,sw=portrait?208:238;
    c.save();c.translate(x,sy);c.rotate(-.045);
    plate(0,4,sw,51,ink,ink,6);
    plate(0,-1,sw,52,second?gradient(-28,56,"#caffff",blue,"#0986f9"):on?gradient(-28,56,"#ffff8b",yellow,"#ff9e0a"):ink,on?ink:col,on?5:3);
    label(d.name.toUpperCase(),0,-1,portrait?35:39,on?ink:white,0,"center",sw-30,.12);
    c.restore();
    if(on){
      const posX=x+s*.365,posY=y-s*.86+Math.sin(tick*.12)*4;
      c.save();c.translate(posX,posY);c.rotate(.075);
      poly([-34,-20,31,-20,24,16,1,16,-16,33,-14,16,-38,16],accent,ink,5);
      label(second?"2P":"1P",-4,-1,29,ink);c.restore();
    }
  }
  function badgeButton(id,name,x,y,w,icon=-1){
    const hot=target(id,name,x,y,w,48),fill=hot?yellow:blue;
    plate(x,y+4,w,48,ink,ink,5,6);
    plate(x,y,w,48,hot?"#514184":"#231c42",ink,4,6);
    plate(x,y,w-7,41,null,fill,2,5);
    if(icon>=0)sheet("armory",icon,x-w/2+26,y,47);
    const gallery=id==="swap"&&!portrait;
    label(name,gallery?x+52:icon>=0?x+16:x,y,26,white,2,"center",w-(gallery?137:icon>=0?60:25));
  }
  function armory(){
    const u=ui.profile,t=portrait,id=ui.slot,f=ui.pick,d=heroes[f],kit=u.kit[f],xp=u.xp[f],lv=Rush.rank(xp);
    const r=u.ranks[id],wear=id>=4,equipped=kit.includes(id),gear=Rush.gear[id];
    scenery(0,0,true);rect(0,0,W,H,"#090728ba");
    speedLines("#7866fa26",68,1);
    action("close","BACK",t?99:120,56,t?132:156,51,false);
    label("ARMORY",W/2,59,t?67:76,yellow,9);
    plate(W-133,55,199,50,ink,ink,4);
    item(4,W-221,55,60);label(u.coins,W-51,55,36,yellow,3,"right",136);
    const left=t?W/2:256,top=t?186:176;
    for(let i=0;i<heroes.length;i++){
      const xx=left+(i-3)*(t?100:68),hot=target("hero"+i,heroes[i].name,xx,top,70,81);
      plate(xx,top+5,66,76,ink,ink,4,7);
      plate(xx,top,66,76,i===f?d.color:slate,i===f?yellow:hot?white:ink,5,7);
      sheet(heroes[i].sheet,0,xx,top-1,70);
    }
    const tx=t?185:left-27,ty=t?424:517,s=t?158:234;
    shadow(tx,ty,s*.56);glow(tx,ty-s*.46,s*.72,d.color,.46);
    c.save();c.translate(tx,ty);c.rotate(Math.sin(time*.048)*.023);
    c.drawImage(sprite(d.sheet,0,u.colors[f]),-s*.5,-s*.96,s,s);
    costume(wear?id:kit[1],s,s);
    tool(wear?kit[0]:id,s,s,15,true);c.restore();
    const ax=t?530:left,ay=t?277:557;
    label(tr(d.name.toUpperCase())+"   LV "+lv,ax,ay,t?34:43,white,5,"center",302);
    plate(ax,ay+36,297,17,ink,ink,3,4);
    const prog=lv===10?290:290*(xp%160)/160;
    if(prog>0)plate(ax-145+prog/2,ay+36,prog,12,d.color,null,0,3);
    label(lv===10?"MAX LEVEL":xp%160+" / 160 XP",ax,ay+62,22,yellow,3);
    label(lv<3?"LV 3   /   WAVE FINISHER":lv<5?"LV 5   /   RUSH +20%":"WAVE FINISHER  +  RUSH",ax,ay+96,22,d.color,3,"center",310);
    const cx=t?380:853,cy=t?527:190,dx=t?134:144,dy=t?141:155;
    for(let i=0;i<10;i++){
      const x=cx+dx*(i%5-2),y=cy+dy*Math.floor(i/5),cur=id===i;
      const hot=target("slot"+i,Rush.gear[i][0],x,y,dx-8,dy-8);
      plate(x,y+5,dx-13,dy-16,ink,ink,5,5);
      plate(x,y,dx-13,dy-16,cur?"#544682":"#241f45",cur?yellow:hot?white:"#514874",cur?5:3,5);
      if(cur)glow(x,y,83,"#ae55ff",.52);
      sheet("armory",i,x,y-11,dy*.673);
      const lv=u.ranks[i];
      if(kit.includes(i)){
        star(x-dx*.32,y-dy*.31,19,blue,5,.58,ink,3);
        label("E",x-dx*.32,y-dy*.31,21,ink);
      }
      if(!lv){item(4,x-22,y+dy*.301,24);label(Rush.price(u,i),x+12,y+dy*.301,22,yellow)}
      else for(let j=0;j<5;j++)star(x+(j-2)*18,y+dy*.30,9,j<lv?yellow:"#655981");
    }
    const by=t?900:548;
    plate(cx,by,t?681:731,t?287:243,ink,"#655c9b",3,12);
    label(tr(wear?"WEAR":"WEAPON")+"   /   "+tr(gear[0].toUpperCase()),cx,by-80,40,yellow,3,"center",623);
    const power=Rush.strength(id,r||1);
    label(tr(gear[1])+(wear?"   +"+power+tr(gear[3]):"   /   "+tr("{0} DMG    {1}s",power,gear[3])),cx,by-34,26,white,0,"center",627);
    const title=ui.toast?ui.notice:!r?"UNLOCK TO EQUIP":r===5?"MAX RANK":tr("NEXT   {0}{1}",Rush.strength(id,r+1),tr(wear?gear[3]:" DMG"));
    label(title,cx,by+5,23,ui.notice.startsWith("NEED")&&ui.toast?pink:blue);
    const buy=r<5,canEquip=r>0&&!equipped;
    if(canEquip)action("equip","EQUIP",cx-(buy?184:0),by+65,223,61,false);
    if(buy)action("buy",tr(r?"UPGRADE":"UNLOCK")+"   "+Rush.price(u,id),cx+(canEquip?125:0),by+65,350,61);
    if(!buy&&!canEquip)label("EQUIPPED",cx,by+62,31,blue);
  }
  // Small pieces sit on the leading shoulder, head or boots of the fighter.
  function costume(i,w,h,hero=ui.pick,active=false){
    c.save();c.scale(w/200,h/200);
    hero%=3;
    const x=[-32,-23,-16][hero],y=[-95,-90,-101][hero];
    if(i===4){
      c.translate(x,y);c.rotate(-.22);
      poly([-30,11,-25,-8,-11,-17,6,-17,17,-10,23,3,13,4,5,14,-12,22],gradient(-13,28,"#ff6155","#dc102f","#5e0a31"),ink,3);
      line(-23,12,11,2,"#ffac36",2.5);
      for(const k of [-15,-3,9])oval(k,-7,3.1,3.1,"#fffad2",ink,1.5);
    }else if(i===5){
      sheet("armory",5,-34,-17,48);
      if(!active)sheet("armory",5,38,-19,46);
    }else if(i===6)sheet("armory",6,x+9,y+25,52);
    else if(i===7){
      c.translate([1,9,4][hero],[-130,-134,-132][hero]);
      c.beginPath();c.arc(9,-4,39,Math.PI,Math.PI*1.8);paint(null,ink,13);paint(null,"#bb72ff",7);
      oval(-30,3,18,24,"#6532b7",ink,4);oval(-34,4,12,18,"#230d4d",blue,2);item(7,-34,4,24);
    }else if(i===8)sheet("armory",8,11,y+26,59);
    else if(i===9){
      c.translate(14,-181);c.rotate(.14);sheet("armory",9,0,0,69);
    }
    c.restore();
  }
  function tool(id,w,h,t,preview=false){
    c.save();
    const gun=id===3;
    c.translate(w*(preview?.32:.31),-h*(preview?.33:.385));
    const swing=t>17?-.76-(28-t)*.034:.91-.08*t;
    c.rotate(gun?-.03:preview?-.44:swing+.67);
    const s=w*(gun?.63:id===1?.92:.77);
    sheet("armory",id,s*(gun?.3:.34),-s*(gun?.12:.34),s);
    c.restore();
  }
  function billboard(stage,floor,offset){
    const img=imageFor(stage.scene)||assets.lantern,rows=stage.scene==="cities"?3:2,band=img.height/rows;
    const w=floor*img.width/band,sx=-(w-W)*.44-offset*.46;
    for(let i=0;i<=Math.ceil((W-sx)/w);i++)c.drawImage(img,0,band*stage.row+2,img.width,band-4,sx+i*w,0,w+1,floor);
    const base=imageFor(stage.row===2?"skyway":"lantern")||assets.lantern,r=stage.row===2?.69:.73;
    for(let i=-1;i<4;i++){
      const x=i*1440-offset;
      c.save();c.translate(x+(i%2?1440:0),0);if(i%2)c.scale(-1,1);
      c.drawImage(base,0,r*base.height,base.width,base.height*(1-r),0,floor,1441,H-floor);
      c.restore();
    }
    const hue=stage.scene==="cities"?(stage.row===2?"#d49a4273":"#d2129836"):(stage.row?"#ff370e73":"#03459772");
    rect(0,floor,W,H-floor,hue);rect(0,floor-15,W,21,ink);rect(0,floor-14,W,5,hue);
    for(let i=0;i<23;i++)rect(i*67-offset%134,floor-10,41,7,i%2?yellow:pink);
    if(stage.rule==="current")for(let i=0;i<16;i++)for(const y of [462,642])arrow(i*96-(offset+time*2)%96,y,14,-1,"#ffef89b3");
  }
  function languageButton(x,y,w){
    const hot=target("language","Language",x,y,w,53);
    plate(x,y+4,w,51,ink,ink,5,6);
    plate(x,y,w,51,hot?"#fff39b":gradient(y-24,48,"#fff76c",yellow,"#ff9f13"),ink,5,6);
    const left=x-w/2+23;
    oval(left,y,13,13,null,ink,2.5);
    oval(left,y,6,13,null,ink,2);
    for(const off of [-5,5])line(left-11,y+off,left+11,y+off,ink,2);
    label(Words.short[Words.index],x+16,y,25,ink,0,"center",w-48);
  }
  function languages(){
    const x=W/2,y=H/2;
    buttons=[];
    modal("CHOOSE LANGUAGE","",yellow);
    Words.codes.forEach((code,i)=>{
      const name=Words.titles[i],yy=y-130+i*104;
      const selected=ui.languageChoice===i,hot=target("lang-"+code,name,x,yy,476,77);
      plate(x,yy+6,476,77,ink,ink,5);
      plate(x,yy,476,77,selected?yellow:slate,hot?white:ink,5);
      if(Words.index===i)star(x-190,yy,19,selected?ink:yellow);
      label(name,x,yy,39,selected?ink:white);
      arrow(x+199,yy,15,1,selected?ink:white);
    });
    action("dismiss","BACK",x,y+189,244,59,false);
  }
  function tile(id,title,x,y,w,h,on=false){
    const hot=target(id,title,x,y,w,h);
    plate(x,y+5,w,h,ink,ink,4,6);
    plate(x,y,w,h,on?gradient(y-h/2,h,"#544a88","#25214a"):slate,on?yellow:hot?blue:"#7568b1",on?4:2,6);
    return on?yellow:hot?blue:white;
  }
  function catalogHero(id,x,y,s){
    if(id<0)return;
    const d=gang[id];
    sheet(d.sheet||"foes",d.row!=null?d.row*4:id<3?id*4:0,x,y,s);
  }
  function records(u,h){
    const x=W/2,t=portrait,m=heroes[h],y=t?175:134,n=u.challenges[h];
    badgeButton("prevF","<",x-291,y,72);
    badgeButton("nextF",">",x+291,y,72);
    if(h===heroes.length){
      label("RANKING",x,y,41,yellow,4);
      const slot=ui.board||0,mode=tr(slot>1?"HARD  x2":"NORMAL");
      const boards=heroes.map((_,i)=>({i,score:u.scores[i][slot]})).sort((a,b)=>b.score-a.score);
      const first=t?310:224;
      boards.forEach(({i,score},idx)=>{
        const yy=first+idx*(t?90:56),span=t?621:749,n=heroes[i];
        plate(x,yy,span,t?78:51,idx===0?"#412c64":"#18112e",idx===0?yellow:"#544978",2,8);
        label(String(idx+1).padStart(2,"0"),x-span*.42,yy,28,idx===0?yellow:white);
        sheet(n.sheet,0,x-span*.28,yy,t?76:52);
        label(n.name.toUpperCase(),x-span*.17,yy,29,n.color,2,"left",span*.32);
        label(score||"—",x+span*.4,yy,33,score?yellow:"#a79daa",0,"right",span*.28);
      });
      action("board",tr("CAMPAIGN")+"   /   "+(slot%2+1)+"P   /   "+mode+"   >",x,t?975:659,495,62);
      return;
    }
    label(m.name.toUpperCase(),x,y,47,m.color,5);
    for(let i=0;i<Math.min(3,Math.floor(u.mastery[h]/500));i++)star(x+125+i*30,y,13,yellow,5,.56,ink,3);
    const tab=t?282:197,dy=t?56:41,w=t?670:880;
    const col=i=>x+w*(-.19+i*.182);
    const labelX=x-w*.47;
    plate(x,tab+dy*2.45,w,dy*6.25,"#110c2bf7","#5d538a",3,14);
    label("BEST",labelX,tab,23,blue,0,"left");
    ["1P","2P","1P ×2","2P ×2"].forEach((v,i)=>label(v,col(i),tab,24,i>1?pink:blue));
    Encore.modes.forEach((v,i)=>{
      const yy=tab+dy*(1+i);
      if(i%2===0)rect(x-w*.48,yy-dy*.44,w*.96,dy*.88,"#362952aa");
      label(i===4&&!u.secretOpen?"???":v.toUpperCase(),labelX,yy,24,white,0,"left",w*.186);
      for(let j=0;j<4;j++){
        const score=u.scores[h][i*4+j];
        label(i===3&&j?"—":score||"·",col(j),yy,26,score?yellow:"#9992b2",0,"center",w*.167);
      }
    });
    const k=t?662:461;
    label(tr("MASTERY")+"   "+u.mastery[h]+" XP    /    "+tr(Rush.specials[h])+"   "+n+" / 3",x,k,29,yellow,3,"center",W-84);
    label(tr(Encore.trials[h])+"   /   "+tr("THEN CLEAR THE STAGE"),x,k+36,23,white,1,"center",t?680:845);
    const width=t?217:300;
    [Encore.finishers[h],Encore.relics[h][0],"Prism"].forEach((v,i)=>{
      const xx=x+(i-1)*width,yy=k+(t?119:94),on=i<n;
      plate(xx,yy,width-14,t?108:77,on?"#352861":ink,on?m.color:"#655788",3,6);
      label((i+1)+"   "+tr(["FINISHER","WEAPON","SKIN"][i]),xx,yy-16,20,on?yellow:"#b3a8c8");
      label(v.toUpperCase(),xx,yy+15,27,on?white:"#89829f",1,"center",width-28);
    });
    const bottom=t?940:647;
    if(n>=2)action("relic",tr(u.relic[h]?"UNEQUIP":"EQUIP")+"    /    "+tr(Encore.relics[h][0])+"    ·    "+tr(Encore.relics[h][2]),x,bottom,t?595:477,59);
    else label(u.secretOpen?(u.secretClear?"CATHEDRAL CLEAR":"CATHEDRAL OPEN"):"Break all six vault cases to reveal a district.",x,bottom,25,blue,1,"center",W-94);
  }
  function book(){
    const x=W/2,u=ui.profile,h=ui.pick,t=portrait,data=heroes[h];
    scenery(0,0,true);rect(0,0,W,H,"#090828d9");
    action("exitBook","BACK",t?95:119,53,t?125:164,51,false);
    label(ui.book==="records"?"RECORDS":ui.book==="dojo"?"DOJO":ui.book==="today"?"DAILY RUN":"COLLECTION",x,55,59,yellow,6,"center",t?372:658);
    languageButton(W-105,52,133);
    if(ui.book==="records")return records(u,ui.folio);
    if(ui.book==="dojo"){
      action("practice",ui.touch?"PRACTICE":"PRACTICE   [C]",t?380:130,t?1002:135,t?344:185,t?69:53);
      const row=t?142:117,step=t?104:117;
      for(let i=0;i<heroes.length;i++){
        const xx=x+(i-3)*step;
        tile("hero"+i,heroes[i].name,xx,row+17,step-13,t?90:76,h===i);
        sheet(heroes[i].sheet,0,xx,row+16,t?90:82);
      }
      const path=u.paths[h],mod=u.mods[h],set=Legends.elements[mod],match=u.kit[h][1]===set[2];
      const rank=Rush.rank(u.xp[h]),yy=t?230:207;
      label(tr(data.name.toUpperCase())+"   LV "+rank+"     /     "+tr("DISCIPLINE"),x,yy,28,data.color,3);
      const width=t?212:341,y=t?392:331;
      for(let i=0;i<3;i++){
        const sx=x+(i-1)*(width+20),r=Legends.schools[i];
        const color=tile("path"+i,r[0],sx,y,width,t?244:180,i===path);
        label(r[0].toUpperCase(),sx,y-(t?91:62),34,color,2,"center",width-22);
        for(let j=0;j<3;j++){
          const level=[1,3,6][j],dy=y+(j-1)*(t?60:38)+19;
          const col=rank>=level?white:"#aea0cc";
          label("LV "+level,sx-(t?0:124),dy-(t?14:0),18,rank>=level?blue:"#998fbb");
          label(r[j+2],sx+(t?0:31),dy+(t?11:0),21,col,0,"center",width-(t?20:80),.05);
        }
      }
      const wy=t?564:453;
      label(tr("WEAPON ART")+"    /    "+tr(Rush.gear[u.kit[h][0]][0].toUpperCase()),x,wy,27,yellow);
      const reward="LV 6   /   "+tr(Legends.names[h].toUpperCase())+"    "+tr(Legends.signatures[h]);
      label(reward,t?x:989,t?770:201,20,rank>=6?yellow:"#aea0cc",0,"center",t?635:297);
      const gap=t?136:204;
      for(let i=0;i<5;i++){
        const xx=x+(i-2)*gap,r=Legends.elements[i];
        const col=tile("mod"+i,r[0],xx,wy+62,gap-16,71,i===mod);
        sheet("armory",r[2],xx-gap*.29,wy+62,gap*.26);
        label(r[0].toUpperCase(),xx+gap*.14,wy+62,25,col,1,"center",gap*.56);
      }
      label(set[1],x,wy+127,26,white,2,"center",665);
      label(tr(match?"SET ACTIVE":"PAIR WITH")+"   "+tr(Rush.gear[set[2]][0])+"    /    "+tr(set[3]),x,wy+161,23,match?yellow:blue,2,"center",t?665:930);
      const cy=t?869:670;
      label("SKIN",x-(t?0:496),cy-(t?54:0),22,blue);
      for(let i=0;i<Legends.looks.length;i++){
        const ww=t?138:204,xx=x+(i-2)*ww+(t?0:46),entry=Legends.looks[i];
        const col=tile("skin"+i,entry[0],xx,cy,ww-15,t?78:54,i===u.colors[h]);
        const unlocked=i===4?u.challenges[h]>=3:i===0||u.badges[entry[1]];
        c.drawImage(sprite(data.sheet,0,i),xx-ww*.44,cy-25,50,50);
        label(entry[0].toUpperCase(),xx+24,cy,22,unlocked?col:"#aa9fb9",1,"center",ww-83);
        if(!unlocked)line(xx-ww*.41,cy+17,xx-ww*.21,cy-16,pink,4);
      }
      if(ui.toast){plate(x,t?977:614,653,46,ink,yellow,2);label(ui.notice,x,t?977:614,26,yellow,1,"center",600)}
    }else if(ui.book==="today"){
      const d=ui.daily,y=H/2,m=heroes[d.hero];
      plate(x,y,t?657:875,476,ink,"#7668b0",4,21);
      label(String(d.day)+"  /  "+tr(stages[d.stage].name.toUpperCase()),x,y-194,37,blue,2,"center",584);
      glow(x-158,y-23,154,m.color,.47);
      sheet(m.sheet,7,x-158,y-30,250);
      label(m.name.toUpperCase(),x-153,y+98,37,yellow);
      sheet("armory",d.weapon,x+138,y-87,129);
      label(Rush.gear[d.weapon][0].toUpperCase(),x+138,y+9,32,white,2,"center",268);
      label(Legends.elements[d.element][0].toUpperCase(),x+138,y+50,24,blue);
      label(tr("BEST")+"   "+(u.day===d.day?u.dailyBest:0),x+138,y+97,27,yellow);
      label(u.paid===d.day?"DAILY REWARD CLAIMED":"FIRST CLEAR TODAY   +320",x,y+155,29,white,2,"center",610);
      label("ONE STAGE  /  FIXED KIT  /  SOLO",x,y+199,22,blue);
      action("daily","START RUN",x,y+285,392,68);
    }else{
      const page=ui.folio,yy=t?163:135;
      badgeButton("prevF","<",x-288,yy,72);badgeButton("nextF",">",x+288,yy,72);
      label([ "ACHIEVEMENTS","FIGHTERS","RIVALS","BOSSES","GEAR","STORY LOG"][page],x,yy,35,blue,3,"center",433);
      const rivals=[0,1,2,6,7,8,9,10,11],bosses=stages.map(s=>s.waves[3][0]);
      if(u.secretOpen)bosses.push(16);
      if(page===0){
        for(let i=0;i<10;i++){
          const xx=t?x:x+(i%2-.5)*555,y=t?227+i*76:234+Math.floor(i/2)*89;
          const on=u.badges[i];
          plate(xx,y,t?645:517,t?66:76,on?"#3e356a":ink,on?yellow:"#554d85",2,5);
          star(xx-206,y,22,on?yellow:slate,5,.48,"#9480ac",2);
          label(Legends.trophies[i][0].toUpperCase(),xx-164,y-14,25,on?yellow:white,0,"left",392);
          label(Legends.trophies[i][1],xx-164,y+15,20,"#dbd4fd",0,"left",389);
        }
        label(tr("KNOCKOUTS")+"  "+u.kills+"     /     "+tr("ELITES")+"  "+u.elites,x,t?1006:656,27,yellow);
      }else if(page===5){
        stages.forEach((d,i)=>{
          const y=t?270+i*113:216+i*65,on=u.unlocked>i;
          plate(x,y,t?642:1064,t?100:55,ink,on?blue:"#50436f",2,6);
          const left=t?x-290:x-510;
          label("0"+(i+1),left,y,27,on?yellow:"#9278b1",0,"left");
          label(d.name.toUpperCase(),left+57,y-(t?21:0),25,on?blue:white,0,"left",239);
          label(on?Legends.chapters[i][6]:"OFF AIR",t?left+57:left+288,y+(t?19:0),25,on?white:"#9686b8",0,"left",t?537:720,.025);
        });
      }else{
        const list=[[],heroes,rivals,bosses,Rush.gear][page],cols=t?3:(page===1?4:5),dx=t?222:page===1?280:219;
        list.forEach((a,i)=>{
          const xx=x+(i%cols-(cols-1)/2)*dx,y=(t?302:292)+Math.floor(i/cols)*(t?192:227);
          const known=page===1?u.used[i]:page===4?u.ranks[i]>0:u.seen[a];
          const name=page===1?a.name:page===4?a[0]:gang[a].name;
          plate(xx,y,dx-20,t?174:195,ink,known?blue:"#5d517f",3,7);
          c.save();if(!known)c.globalAlpha=.26;
          if(page===1)sheet(a.sheet,0,xx,y-23,123);
          else if(page===4)sheet("armory",i,xx,y-23,121);
          else catalogHero(a,xx,y-23,120);
          c.restore();
          label(name.toUpperCase(),xx,y+50,24,known?white:"#a397b9",0,"center",dx-39);
          if(known)label(page===1?"LV "+Rush.rank(u.xp[i]):page===4?"★ "+u.ranks[i]:"HP "+gang[a].hp,xx,y+74,18,yellow);
        });
      }
      for(let i=0;i<6;i++)oval(x+(i-2.5)*21,H-26,6,6,page===i?yellow:"#676184");
    }
  }
  // Story scenes share a fixed camera. Only the lettering and foreground effects move.
  let caption="",radio=null;
  function sceneControls(last=false){
    const hint=(title,key)=>tr(title)+(ui.touch?"": "   "+key);
    languageButton(1035,48,127);
    mini("sound",ui.sound?"Mute":"Enable sound",1151,48,51);
    mini("pause","Pause",1220,48,51);
    action("sceneSkip",hint("SKIP",ui.pad?"BACK":"ESC"),135,651,183,51,false);
    action("sceneNext",hint(last?"FIGHT!":"NEXT",ui.pad?"A":"H"),1088,646,287,63);
  }
  function meters(x,y,col,t){
    for(let i=0;i<13;i++){
      const h=5+Math.abs(Math.sin(i*.8+t*.12)*Math.sin(i*23+t*.044))*26;
      rect(x+6*i,y-h/2,3,h,col);
    }
  }
  function motes(id,t,col){
    const down=id===0||id===2||id===3;
    for(let i=0;i<68;i++){
      const r=(i%5+1)*.92,dy=t*(.48+r*.26)*(id===0?6:1);
      const v=(i*137.31+dy)%H,y=down?v:H-v;
      const x=(i*347.7+W*4-dy*.38+Math.sin(i+t*.014)*(down?23:8))%W;
      c.save();c.globalAlpha=(.32+.21*Math.sin(i*14+t*.04))*(x<582?.32:1);
      if(id===0)line(x,y,x+5,y-17-r*3,"#b6ecff",1.5);
      if(id===1||id===4||id===5)line(x,y,x+r*(id===5?1:4),y+r*1.8,i%4?col:white,r*.8);
      if(id===2)star(x,y,r*1.9,white,4,.25,null,0,i+t*.01);
      if(id===3){
        c.translate(x,y);c.rotate(i+t*.027);
        star(0,0,r*2.7,i%3?"#ff451c":"#ffc136",7,.51);line(0,3,0,4*r,"#ff8022",1.5);
      }
      c.restore();
    }
  }
  function origin(g,s){
    const seat=s.page>>1,p=g.players[seat],d=p.stats,id=p.hero,col=d.color;
    const text=Legends.origins[id],call=s.page%2;
    const t=reduced.matches?136:s.age,k=clamp(t/18,0,1),slide=(1-k)**3;
    const art=imageFor(id===6?"cathedral":"origin-"+d.name.toLowerCase())||assets.lantern;
    c.drawImage(art,0,0,W,H);
    if(id===6){
      c.save();c.translate(943,383);c.scale(-1,1);
      glow(0,0,422,blue,.52);
      c.drawImage(sprite("echo",call?10:0,p.skin),-350,-350,700,700);
      c.restore();
    }
    const wash=c.createLinearGradient(0,0,814,160);
    wash.addColorStop(0,"#070420ed");wash.addColorStop(.58,"#0d0a28ba");wash.addColorStop(1,"#11052100");
    rect(0,0,W,H,wash);
    rect(0,449,W,271,gradient(449,271,"#08072400","#08051c7a",ink));
    const pulse=.5+.45*Math.sin(t*.055);
    if(id===0)glow(1048,244,98,"#ff8416",pulse*.75);
    if(id===1||id===4||id===5){
      const x=[0,827,0,0,856,805][id],y=[0,298,0,0,174,454][id];
      glow(x,y,id===5?155:89,id===5?blue:col,.22+pulse*.49);
    }
    if(id===2||id===3)glow(id===2?841:805,id===2?172:202,75,col,.25+pulse*.4);
    motes(id,t,col);
    if(call){
      // A diagonal comic insert answers the three knocks with the fighter's signature.
      const cut=clamp((t-30)/15,0,1);
      if(cut){
        c.save();c.translate((1-cut)*634,0);
        const points=[765,455,1310,363,1310,578,681,622];
        poly(points,ink,ink,13);poly(points,col,white,5);
        c.save();c.clip();
        for(let i=0;i<37;i++){
          const x=718+(i*491+t*(2+i%3))%684,y=398+i*7;
          poly([x,y,x+195,y-35,x+176,y-27],i%2?"#ffffff83":"#0908205c");
        }
        const frame=t<51?0:t<60?1:[2,3,6,7,5,10,4][id];
        c.translate(1052+Math.max(0,65-t)*2,485);c.scale(-1,1);
        sheet(id<3?"strikes":"bursts",id%3*4+3,49,-20,476);
        c.drawImage(sprite(id===6?"echo":"combo-"+d.name.toLowerCase(),frame,p.skin),-131,-132,262,262);
        c.restore();
        plate(815,600,242,44,ink,col,3,8);label(d.move.toUpperCase(),815,601,28,white,0,"center",220);
        c.restore();
      }
    }
    rect(0,0,W,11,ink);rect(0,705,W,15,ink);
    c.save();c.translate(-360*slide,0);
    plate(178,61,278,48,ink,col,3,7);
    label((g.duo?seat+1+"P   /   ":"")+tr(call?"DISTRESS CALL":"ORIGIN")+"   0"+(id+1),170,62,28,col,0,"center",226);
    for(let i=0;i<3;i++)poly([323+i*13,38,331+i*13,38,317+i*13,84,309+i*13,84],col);
    c.save();c.translate(53,251);c.rotate(-.057);
    label(d.name.toUpperCase(),-1,10,132,col,16,"left",552,.16);
    label(d.name.toUpperCase(),0,0,132,white,12,"left",552,.16);
    plate(215,85,440,50,col,ink,5,9);
    label(text[0].toUpperCase(),215,86,34,ink,0,"center",404);
    c.restore();
    c.globalAlpha=clamp((t-8)/13,0,1);
    const lines=call?text.slice(3):text.slice(1,3);
    label(lines[0],54,417,34,white,5,"left",600,.03);
    label(lines[1],54,471,call?39:34,call?col:white,5,"left",600,.03);
    caption=[d.name,text[0],...lines].map(x=>tr(x)).join("  ");
    if(call){
      meters(61,541,col,t);
      for(let i=0;i<3;i++){
        const v=[24,42,65][i];
        oval(166+i*30,541,i===2?8:5,i===2?8:5,t>v?col:slate);
        if(t>v&&t-v<18)oval(166+i*30,541,t-v,t-v,null,white,1.8);
      }
    }
    c.restore();
    const count=g.players.length*2;
    for(let i=0;i<count;i++){
      const x=640+(i-(count-1)/2)*115;
      plate(x,652,105,7,"#dad1ff61",null,0,2);
      const q=i<s.page?1:i>s.page?0:reduced.matches?1:s.age/s.duration;
      if(q)plate(x-52.5*(1-q),652,105*q,7,col,null,0,2);
    }
    if(slide>0){
      const x=slide*1570;
      poly([-40,0,x,0,x-230,H,-40,H],ink);
      line(x,0,x-230,H,col,9);
    }
    sceneControls();
  }
  function entrance(g,s){
    const e=g.enemies.find(e=>e.boss),d=gang[s.boss],id=g.level;
    const t=reduced.matches?78:s.age,k=clamp(t/45,0,1),after=Math.max(0,t-45);
    const colors=["#e56aff","#ff4980","#ff791d","#ffc13c","#6aff40",blue,"#ff304b"],col=colors[id];
    const x=e.x-g.camera,y=e.y,dir=e.dir;
    scenery(id,g.camera);rect(0,0,W,H,gradient(0,H,"#0b0527b0","#0603286a","#09032518"));
    for(const p of g.players)if(!p.dead)actor({...p,dir:Math.sign(x+g.camera-p.x)||p.dir,x:p.x-g.camera,atk:null,walking:0},g);
    const leap=Math.sin(k*Math.PI),rest=(1-k)**2;
    const dx=[0,436,271,560,574,47,446][id]*rest;
    const z=[-262*(1-k),380*rest+190*leap,580*(1-k*k),312*leap,135*leap,677*(1-k*k),292*leap][id];
    const a=x-dir*dx,b=y-z;
    shadow(a,y,e.size*.47);
    c.save();c.beginPath();c.rect(0,0,W,y+9);c.clip();
    if(id===5){
      for(let i=0;i<3;i++)line(a+(i-1)*34,0,a+(i-1)*34,Math.min(y,b-55),"#18e6ff6e",8);
    }
    if((id===4||id===6)&&t<67){
      const w=clamp(Math.min(t/12,(67-t)/22),0,1)*410;
      for(let j=0;j<12;j++)line(a,b-j*17,a-dir*w*(.6+.39*Math.sin(j)),b-j*17+32,col+"99",4);
    }
    glow(a,b-113,242,col,.45);
    const frame=after>16?0:after>0?2:1;
    if(k>0){
      const n=d.row!=null?4*d.row+(frame===2?1:0):frame===2?([3,12].includes(e.kind)?11:3):frame===1?5:10;
      const src=d.row!=null&&frame?"entrances":d.sheet;
      c.save();c.translate(a,b);c.scale(dir,1);
      const sz=e.size*1.14;
      c.drawImage(sprite(src,n),-sz/2,-sz*.955,sz,sz);c.restore();
    }
    c.restore();
    if(after||id===0){
      const p=clamp((after||t/4)/48,0,1);
      c.save();c.globalAlpha=1-p;
      oval(x,y,72+p*355,16+p*88,null,col,10*(1-p)+1);
      for(let i=0;i<28;i++){
        const u=(i*11%29)/29,sign=i%2?1:-1;
        const xx=x+sign*(48+p*(146+u*281)),yy=y-6-p*(1-p)*(175+u*460);
        if(id===0){
          const spread=Math.sin(i*2.675)*74;
          oval(xx+spread,yy+Math.cos(i*3.4)*25,3+u*7,4+u*9,"#72f7ffb5",white,2);
        }
        else if(id===1){if(i<4)oval(x,y-96,89+i*46+p*66,83+i*40+p*66,null,col+"a0",4)}
        else poly([xx,yy,xx-sign*(13+u*26),yy+8,xx-sign*14,yy+12],i%3?col:white,ink,1);
      }
      c.restore();
    }
    if(after&&id===5){
      for(const sign of [-1,1]){
        let px=x+sign*115,py=y;
        for(let j=1;j<14;j++){
          const xx=x+sign*(116+Math.sin(j*84+Math.floor(t/5))*43),yy=y-j*47;
          line(px,py,xx,yy,blue,6);line(px,py,xx,yy,white,2);px=xx;py=yy;
        }
      }
    }
    rect(0,0,W,83,ink);rect(0,600,W,120,ink);
    label((g.secret?tr("SECRET"):tr("STAGE 0{0}",id+1))+"    /    "+tr(g.stage.name.toUpperCase()),49,44,32,white,0,"left",719);
    if(t>38){
      const slide=(1-clamp((t-38)/14,0,1))**3;
      c.save();c.translate(396-700*slide,234);c.rotate(-.085);
      plate(-50,0,683,112,ink,col,6,42);
      plate(-144,-73,306,43,col,ink,5);
      label("BOSS INCOMING",-144,-73,29,ink,0,"center",265);
      label(d.name.toUpperCase(),-31,1,83,white,3,"center",568);
      c.restore();
    }
    caption=tr("BOSS INCOMING")+"  "+tr(d.name);
    sceneControls(!s.lines.length);
  }
  const bossArt=level=>"foe-"+["octoflux","bass","caldera","blaze","dealer","overdrive","ronin"][level];
  function duel(g,s){
    const [hero,text]=s.lines[s.page],enemy=hero==null,boss=gang[s.boss];
    const p=g.players.find(o=>o.hero===(hero??s.lines[1][0])),d=p.stats;
    const t=reduced.matches?30:s.age,col=enemy?pink:d.color;
    const speaker=enemy?boss.name:d.name,k=1-(1-clamp(t/12,0,1))**3;
    rect(0,0,W,H,ink);
    for(const side of [0,1]){
      const on=!!side===enemy;
      const custom=side?g.secret:p.hero===6;
      const image=imageFor(custom?"cathedral":side?bossArt(g.level):"origin-"+d.name.toLowerCase())||assets.lantern;
      const points=side?[753,0,W,0,W,570,486,570]:[0,0,753,0,486,570,0,570];
      c.save();
      poly(points,ink);c.clip();
      if(!side){c.translate(W,0);c.scale(-1,1)}
      c.drawImage(image,on?72*(1-k):0,-28,W,H);
      if(custom){
        c.save();c.translate(941,331);c.scale(-1,1);
        c.drawImage(sprite(side?"mute":"echo",on?10:0,side?0:p.skin),-319,-325,638,638);c.restore();
      }
      if(!on){
        rect(0,0,W,552,"#100b2c80");
        for(let i=-640;i<W;i+=9)line(i,0,i+322,565,"#0d0c263b",2.5);
      }else{
        speedLines("#fff6d72a",58,t*.22);
        rect(0,294,W,252,gradient(294,252,"#120a2100",col+"88"));
      }
      c.restore();
    }
    for(let i=0;i<3;i++)line(741+i*12,0,474+i*12,570,i===1?white:ink,11);
    star(640,236,89,yellow,13,.62,ink,8,-.14);
    label("VS",637,241,79,white,11);
    plate(209,48,334,48,ink,col,3);
    label(tr("FACE OFF")+"    /    "+(g.secret?tr("SECRET"):"0"+(g.level+1)),209,48,29,white,0,"center",304);
    rect(0,537,W,183,ink);
    c.save();c.translate(0,28*(1-k));
    const x=enemy?942:337;
    plate(640,534,1135,126,col,ink,7,16);
    plate(640,519,1135,126,white,ink,7,16);
    poly([x-28,459,x+6,403,x+20,459],white,ink,6);line(x-26,460,x+18,460,white,8);
    plate(enemy?1102:202,450,279,51,col,ink,6,10);
    label(speaker.toUpperCase(),enemy?1102:202,450,32,enemy?white:ink,enemy?3:0,"center",244);
    caption=tr(speaker)+"  "+tr(text);
    label(text,641,528,39,ink,0,"center",1053,.035);c.restore();
    for(let i=0;i<s.lines.length;i++)plate(574+i*44,651,31,10,i===s.page?col:"#685d85",null,0,3);
    sceneControls(s.page===s.lines.length-1);
  }
  function broadcast(line,name="ON AIR",col=blue,delay=0){
    radio={line,name,col,age:-delay};
  }
  function transmission(line,name,col,y){
    caption=tr(name)+"  "+tr(line);
    plate(640,y,916,45,"#09061ef5",col,2,6);
    plate(260,y,168,45,col,ink,2,6);
    label(name.toUpperCase(),260,y,23,ink,0,"center",144);
    label(line,714,y,26,white,0,"center",708,.035);
  }
  function story(g){
    const x=W/2,d=g.stage,lines=g.secret?Legends.secretStory:Legends.stories[g.level];
    scenery(g.level,0);rect(0,0,W,H,"#0c0426a9");
    plate(640,233,1064,319,"#0f0b2deb",ink,7,29);
    plate(640,233,1040,298,null,"#897cc6",2,26);
    const boss=d.waves[3][0];
    glow(1010,229,212,pink,.46);
    c.save();c.translate(1013,224);c.scale(-1,1);catalogHero(boss,0,0,302);c.restore();
    plate(1006,369,262,48,pink,ink,5,8);
    label(gang[boss].name.toUpperCase(),1006,369,28,white,3,"center",218);
    plate(301,82,295,50,yellow,ink,5);
    label(g.secret?"SECRET":g.daily?"DAILY RUN":tr("STAGE 0{0}",g.level+1),301,83,31,ink);
    label(d.name.toUpperCase(),179,156,67,yellow,3,"left",635);
    lines.forEach((v,i)=>label(v,175,225+i*43,28,white,0,"left",670,.04));
    const goal=g.goal?tr(g.goal[0].toUpperCase())+"   × "+g.goal[1]:tr("ELITE PATROL");
    label(goal,176,334,28,blue,2,"left",621);
    if(g.secret){
      plate(x,490,750,110,ink,blue,3);
      label("PARRY THE CHOIR",x,468,35,yellow);
      label("Two perfect parries earn 250 bonus coins.",x,515,24,white);
    }
    for(const i of g.secret?[]:g.daily?[2]:[0,1,2]){
      const dx=g.daily?x:258+382*i,r=Legends.routes[i];
      const selected=i===ui.road;
      const color=tile("road"+i,r[0],dx,495,354,124,selected);
      label(r[0].toUpperCase(),dx,473,34,color,2,"center",314);
      label(r[1],dx,521,23,white,0,"center",317,.04);
      if(selected)star(dx-152,440,20,yellow,5,.5,ink,3);
      if(g.bounty?.route===i){
        plate(dx,435,251,34,pink,ink,4,5);
        label(tr("BOUNTY")+"   "+tr(gang[g.bounty.kind].name.toUpperCase())+"   +80",dx,435,21,white,1,"center",223);
      }
    }
    action("exit","BACK",240,639,219,56,false);
    action("depart","FIGHT!",x,632,409,78);
    languageButton(1072,634,124);
  }
  function market(g){
    modal("NIGHT MARKET",tr("COINS")+"   "+g.profile.coins,yellow);
    g.deals.forEach((id,i)=>{
      const x=640+(i-1)*216,d=Legends.offers[id],col=tile("deal"+i,d?.[0]||"SOLD",x,358,197,229,ui.boost===i);
      if(!d){label("SOLD",x,358,32,blue);return}
      item(d[3],x,312,105);
      label(d[0].toUpperCase(),x,389,25,col,1,"center",179);
      label(d[1],x,419,19,white,0,"center",181);
      label(d[2],x,449,24,g.profile.coins>=d[2]?yellow:pink);
    });
    if(ui.toast)label(ui.notice,640,499,24,yellow);
    else if(!ui.touch&&!ui.pad)label("H   BUY     /     ENTER   LEAVE",640,499,22,blue);
    action("leave","CONTINUE",640,555,354,61);
  }
  function home(){
    scenery(0,0,true);
    const mid=W/2,t=portrait;
    const y=t?183:99,sz=t?662:560;
    const rise=reduced.matches?0:Math.sin(time*.046)*3;
    c.save();c.translate(mid,y+rise);c.rotate(-.044);
    c.shadowColor="#0d001bd9";c.shadowBlur=16;c.shadowOffsetY=10;
    c.drawImage(assets.logo,-sz*.5,-sz/6,sz,sz/3);c.restore();
    const h=t?51:50;
    plate(122,h+4,176,53,ink,ink,5);
    plate(122,h,176,53,"#191330","#0a0921",4);
    item(4,48,h,56);
    label("HIGH SCORE",86,h-12,18,yellow,0,"left",125);
    label(String(ui.high).padStart(7,"0"),84,h+9,27,white,0,"left",117);
    badgeButton("shop",t?"ARMORY": "ARMORY   [B]",t?340:126,t?50:124,t?171:196,11);
    badgeButton("hard",ui.hard?"HARD  x2":"NORMAL",t?115:W-125,t?987:123,t?179:191);
    const route=ui.route;
    badgeButton("endless",route===-1?"CAMPAIGN":ui.profile.record?tr("SURVIVAL")+"  /  "+ui.profile.record:"SURVIVAL",t?350:126,t?987:185,t?206:196);
    if(ui.profile.unlocked&&route>=0&&route<=7)badgeButton("route",(route===7?tr("BOSS RUSH"):"0"+(route+1)+"  "+tr(stages[route].name.toUpperCase()))+"  >",t?604:W-152,t?987:185,t?233:252);
    languageButton(t?482:987,h,t?91:108);
    if(route>=0&&route<stages.length&&ui.profile.unlocked){
      const off=t?495:1017,cy=t?989:186;
      star(off,cy,17,ui.profile.medals[route]?yellow:"#5d517f",5,.53,ink,3);
    }
    mini("guide","How to play",W-49,h);
    mini("sound",ui.sound?"Mute":"Enable sound",W-119,h);
    if(ui.fullscreen)mini("full","Toggle full screen",W-189,h);
    const titleY=t?326:204;
    plate(mid,titleY,312,36,ink,ink,3);
    label("CHOOSE YOUR FIGHTER",mid,titleY,25,white,0,"center",266);
    for(const d of [-1,1]){star(mid+139*d,titleY,10,yellow);for(let j=0;j<3;j++)line(mid+d*169,titleY+j*6-6,mid+d*(200-7*j),titleY+j*6-6,yellow,3)}
    const order=[[1,0,2],[4,3,5],[6]][ui.group],ww=t?235:341;
    if(ui.group===2){
      for(const sign of [-1,1]){
        const px=mid+sign*ww;
        for(let j=0;j<13;j++){
          const dy=12+Math.abs(Math.sin(j*.8+(reduced.matches?0:time*.06)))*98;
          rect(px-84+j*13,(t?520:386)-dy/2,7,dy,j%2?"#ffb45aae":"#25ebffae");
        }
      }
    }
    for(const i of [...order.filter(i=>i!==ui.pick),...order.filter(i=>i===ui.pick)]){
      const on=ui.pick===i||ui.partner===i;
      menuHero(i,mid+ww*(order.indexOf(i)-(order.length-1)/2),t?(on?630:620):(on?501:483),t?(on?264:206):(on?280:243));
    }
    const info=heroes[ui.pick],y0=t?704:571;
    if(ui.partner==null)label("LV "+Rush.rank(ui.profile.xp[ui.pick])+"    /    "+tr(info.role.toUpperCase())+"    /    "+tr(info.move.toUpperCase()),mid,y0,t?34:26,info.color,5,"center",500);
    else{
      label("1P   "+tr(info.name.toUpperCase())+" / "+tr(info.move.toUpperCase()),mid-24,y0,27,yellow,4,"right",265);
      label("2P   "+tr(heroes[ui.partner].name.toUpperCase())+" / "+tr(heroes[ui.partner].move.toUpperCase()),mid+24,y0,27,blue,4,"left",265);
    }
    action("start",route===8?"SILENT CATHEDRAL":route===-1?"SURVIVAL":route===7?"BOSS RUSH":"START RUN",mid,t?872:644,t?427:363,t?84:73);
    const x=t?126:218,swapY=t?783:592;
    badgeButton("swap","MORE FIGHTERS",x,swapY,t?206:310);
    badgeButton("dojo","DOJO",t?380:130,t?783:659,t?185:169);
    badgeButton("codex","COLLECTION",t?627:321,t?783:659,t?204:174);
    badgeButton("today","DAILY RUN",t?604:1060,t?1050:592,t?232:293,9);
    badgeButton("records","RECORDS",t?125:126,t?1050:246,t?202:196);
    if(ui.profile.secretOpen)badgeButton("echo",route===8?"CAMPAIGN":"SECRET",t?354:W-125,t?1050:246,t?190:191);
    if(!t&&!ui.touch)action("join",ui.partner==null?"2P  JOIN +":"2P  LEAVE",1060,659,260,47,false);
    if(!t){
      const next=[[1,0,2],[4,3,5],[6]][(ui.group+1)%3];
      for(let i=0;i<next.length;i++){
        const f=next[i];
        sheet(heroes[f].sheet,0,(next.length===1?135:95)+42*i,589,48);
      }
    }
  }
  function foePose(e){
    if(e.kind===16)return ["mute",e.dead?9:e.stun?8:e.wind?5:e.rush?7:e.swing?4:e.walking?(e.walking%20>10?1:2):0];
    const d=gang[e.kind];
    if(e.boss&&d.row!=null&&!e.dead&&!e.stun&&(e.wind||e.rush||e.swing)){
      return ["entrances",4*d.row+(e.wind?2:3)];
    }
    if(e.boss&&(e.kind===3||e.kind===12)){
      const n=e.dead?9:e.stun?8:e.wind?(e.wind>e.totalWind*.48?4:5):e.rush||e.swing?(e.move==="quake"?11:e.swing>9?6:7):e.wait>58?10:e.walking?1+Math.floor(e.walking/7)%3:0;
      return [d.sheet,n];
    }
    if(!e.boss||d.row!=null){
      const n=e.stun||e.dead?3:e.rush||e.swing?2:e.walking%21>10||e.wind?1:0;
      return [d.sheet||"foes",4*(d.row??e.kind)+n];
    }
    const f=e.dead?9:e.stun?8:e.rush?7:e.swing?(e.move==="quake"?11:7):e.wind?(e.wind>e.totalWind*.48?4:5):e.wait>58?10:e.walking%24<12?0:3;
    return [gang[e.kind].sheet,f];
  }
  function comboPose(p){
    const a=p.atk,{kind,t}=a,b=Rush.strike[kind];
    const frame={jab:1,cross:2,drive:3,spin:a.step===1?4:5,upper:6,dive:7,slam:9,launch:10}[kind];
    let n=frame;
    if(t<b.start)n=kind==="slam"?8:kind==="dive"?11:0;
    else if(kind==="spin"&&t>b.start+5)n=frame===4?5:4;
    else if(kind==="dive"&&t>11)n=11;
    else if(t>b.stop+3)n=kind==="slam"||kind==="launch"?0:kind==="drive"?11:frame;
    return ["combo-"+p.stats.name.toLowerCase(),n];
  }
  function playerPose(p,g){
    if(!p.dead&&!p.stun&&!g.finish){
      if(p.winding||p.parry)return [p.stats.sheet,4];
      if(p.specialPose)return [p.stats.sheet,[6,7,10,7,7,11,10][p.hero]];
    }
    if(p.hero!==6&&p.atk?.series&&!p.stun&&!p.dead&&!g.finish)return comboPose(p);
    if(p.hero>=3){
      let frame=0;
      if(p.dead)frame=9;
      else if(p.stun)frame=8;
      else if(g.finish)frame=11;
      else if(p.burst)frame=p.burst>34?10:11;
      else if(p.skill)frame=p.skill>17?5:p.cast===1?4:7;
      else if(p.atk){
        const {kind,t}=p.atk,d=Rush.strike[kind];
        frame=t<d.start?5:t>d.stop+5?0:kind==="slam"?4:kind==="upper"||kind==="launch"?6:kind==="spin"&&t<10?10:7;
      }else if(p.z>0)frame=p.vz>0?6:4;
      else if(p.dash)frame=3;
      else if(p.walking)frame=[1,2,3,2][Math.floor(p.walking/5)%4];
      return [p.stats.sheet,frame];
    }
    let n=0;
    if(p.dead)n=9;
    else if(p.stun)n=8;
    else if(p.burst)n=p.burst>34?4:11;
    else if(g.finish)n=g.finish>75?10:11;
    else if(p.skill)return ["moves",p.hero%3*4+(p.cast===1&&p.skill<18?1:0)];
    else if(p.atk){
      if(p.atk.kind==="dive")return ["motion",p.hero%3*4+3];
      const {kind,t}=p.atk,b=Rush.strike[kind];
      if(kind==="slam")return ["moves",p.hero%3*4+1];
      if(t>=b.start&&t<=b.stop+5){
        if(kind==="spin")return ["moves",p.hero%3*4+3];
        if(kind==="upper"||kind==="launch")return ["moves",p.hero%3*4+2];
        if(kind==="drive"||kind==="cross")return ["moves",p.hero%3*4];
      }
      n=t<b.start?kind==="jab"?4:5:t<=b.stop+2?kind==="launch"?6:7:t<b.duration-4?3:0;
    }else if(p.z>0)n=p.vz>0?6:4;
    else if(p.dash)n=3;
    else if(p.walking)return ["motion",p.hero%3*4+[0,1,2,1][Math.floor(p.walking/5)%4]];
    else n=p.age%235<6?2:p.age%162>122?1:0;
    return [p.stats.sheet,n];
  }
  function trail(a,g){
    const hero=a.seat!=null;
    const [sheetId,frame]=hero?playerPose(a,g):foePose(a);
    fx.push({type:"ghost",x:a.x,y:a.y-a.z,age:0,length:11,s:a.size*Rush.scale(a),dir:a.dir,sheetId,frame});
  }
  const tones={
    poison:"#86ff62",shrink:"#ff8ce4",giant:"#ffb236",burn:"#ff633d",
    freeze:"#6dfbff",shock:"#ffec35",blind:"#c9a2ff",slow:"#8dacff",haste:"#34ffc1"
  };
  const states=Object.keys(tones);
  // A shape and a countdown arc accompany each color, even when motion is off.
  function seal(key,x,y,r,remaining=1){
    const col=tones[key];
    c.save();c.translate(x,y);c.scale(r/16,r/16);
    oval(0,0,16,16,ink,ink,5);
    c.beginPath();c.arc(0,0,15,-tau/4,tau*(clamp(remaining,0,1)-.25));paint(null,col,2.6);
    switch(key){
      case "poison":
        oval(0,-2,9,8,col);rect(-5,2,10,7,col);
        for(const s of [-1,1]){oval(s*4,-2,2.3,2.7,ink);line(s*2,7,s*2,9,ink,1.4)}
        break;
      case "blind":
        poly([-11,0,-5,-5,0,-6,5,-5,11,0,5,5,0,6,-5,5],col);
        oval(0,0,4,4,ink);line(-8,8,8,-8,ink,6);line(-8,8,8,-8,col,3);break;
      case "burn":
        poly([0,-11,8,-2,8,4,3,10,-4,10,-9,4,-8,-5,-4,0],col);
        poly([1,-3,4,6,0,9,-4,6],yellow);break;
      case "freeze":
        for(let i=0;i<6;i++){
          c.rotate(tau/6);line(0,0,10,0,col,2.5);
          for(const d of [-1,1])line(5,0,8,d*3,col,2);
        }
        break;
      case "shock":poly([2,-11,8,-11,3,-2,10,-2,-6,12,-2,2,-9,2],col);break;
      case "slow":
        for(const d of [-1,1]){
          line(-8,d*9,8,d*9,col,2.5);
          poly([-7,d*6,7,d*6,0,0],col);
        }
        break;
      case "haste":for(const i of [-5,3])arrow(i,0,8,1,col);break;
      case "shrink":case "giant":
        c.rotate(-tau/8);
        for(const d of [-1,1])arrow(6*d,0,6,key==="shrink"?-d:d,col);break;
    }
    c.restore();
  }
  function ailments(a,x,y,limit,large){
    const active=states.filter(k=>a[k]>0);
    if(!active.length)return;
    const n=Math.min(active.length,limit),w=large?50:35;
    const left=x-(n-1)*w/2;
    for(let i=0;i<n;i++){
      const key=active[i],u=left+w*i;
      if(i===limit-1&&active.length>limit){
        oval(u,y,17,17,ink);label("+"+(active.length-limit+1),u,y,19,white);break;
      }
      seal(key,u,y,large?17:14,a[key]/(Rush.effects[key]||120));
      if(large)label(Math.ceil(a[key]/60),u+15,y+10,18,white,4);
    }
  }
  function statusAura(a,w,h){
    const t=reduced.matches?0:time;
    if(a.bleed)for(let i=0;i<3;i++){
      const f=(t*.03+i/3)%1,x=(.18*i-.22)*w,y=h*(-.43+f*.36);
      poly([x-12,y-3,x+8,y-9,x-5,y+5],"#ff3d78",ink,1);
    }
    if(a.poison)for(let j=0;j<6;j++){
      const r=(t*.018+j*.17)%1,x=(j%2?1:-1)*(.3+.11*Math.cos(8*r+j))*w;
      const y=-h*(.2+.72*r),s=3+6*(1-r);
      oval(x,y,s,s,"#67c83899",tones.poison,2);
      oval(x-1,y-2,s*.26,s*.26,white);
    }
    if(a.shrink||a.giant){
      const grow=!!a.giant,col=grow?tones.giant:tones.shrink;
      for(const dir of [-1,1]){
        const s=dir*(.49+.04*Math.cos(t*.14))*w;
        arrow(s,-h*.4,14,grow?dir:-dir,ink);arrow(s,-h*.4,10,grow?dir:-dir,col);
      }
      oval(0,-h*.04,w*.49,h*.082,null,col,3);
    }
    if(a.burn){
      const fire=gradient(-.52*h,.48*h,"#fff06bfa","#ff751afb","#fb1d219c");
      for(let j=0;j<9;j++){
        const phase=t*.15+j*1.7,x=(j-4)*w*.098,b=-h*.05;
        const rise=h*(.21+.10*Math.sin(phase)+Math.abs(j-4)*.04);
        const side=w*.071,drift=side*Math.cos(phase);
        c.beginPath();c.moveTo(x-side,b);
        c.bezierCurveTo(x-2*side,b-.45*rise,x+drift+side,b-.71*rise,x+drift,b-rise);
        c.bezierCurveTo(x+side,b-.68*rise,x-.28*side,b-.51*rise,x+side,b-.62*rise);
        c.quadraticCurveTo(x+side*1.6,b-.20*rise,x+side,b);c.closePath();
        paint(fire,"#ff552bca",1.8);
        poly([x-side*.52,b,x+drift*.48,b-rise*.52,x+side*.51,b],"#ffdc39d2");
        if(j%2)oval(x+drift,b-rise-12,2.8,4.9,yellow);
      }
    }
    if(a.freeze){
      const ice=gradient(-.64*h, .66*h,"#c7ffffb2","#56dbfa75","#288cffcf");
      for(let i=-2;i<=2;i++){
        const base=w*i*.155,peak=w*(i*.231+.053),v=-h*[.57,.33,.65,.45,.71][i+2];
        const x=base-w*.13,y=base+w*.13;
        poly([x,-h*.04,x-w*.021,v*.46,peak,v,y+w*.04,v*.39,y,-h*.04],ice,"#c8ffff",2.6);
        poly([peak,v,base,v*.29,y,-h*.04,y+w*.04,v*.39],"#9efbff66");
        poly([peak,v,base-w*.09,v*.49,base-w*.12,v*.46],"#e8ffffc8");
        if(i%2===0)star(peak,v,8+Math.sin(i+t*.11)*4,white,4,.26);
      }
    }
    if(a.shock)for(let j=0;j<2;j++){
      let x=0,y=-h*.94;
      for(let k=1;k<=12;k++){
        const wobble=.085*Math.sin(Math.floor(t/5)+j*2+9*k);
        const nx=(j?1:-1)*w*(Math.sin(k*Math.PI/12)*.44+wobble);
        const ny=h*(k*.074-.94);
        line(x,y,nx,ny,"#fc9017",7);line(x,y,nx,ny,"#ffffaa",3.7);
        if(k===4||k===9)star(nx,ny,15,white,4,.26,yellow,1.5);
        x=nx;y=ny;
      }
    }
    if(a.blind){
      const y=-h*.695;
      for(let j=0;j<5;j++){
        const x=(j-2)*w*.108;
        oval(x,y+Math.sin(t*.12+j)*6,w*.11,h*.073,"#170c34e6","#7741bf",1.3);
      }
      for(const d of [-1,1])star(d*w*.19,y,8,tones.blind,4,.33,null,0,t*.05);
    }
    if(a.slow){
      oval(0,-h*.12,w*.52,h*.08,"#6c6aff50",tones.slow,2.5);
      for(let j=0;j<12;j++){
        const x=Math.cos(j*tau/12+t*.016),y=Math.sin(j*tau/12+t*.016);
        line(x*w*.43,(y*.065-.12)*h,x*w*.5,(y*.08-.12)*h,white,2);
      }
    }
    if(a.parry){
      c.beginPath();c.arc(0,-h*.49,w*.58,-1.26,1.26);paint(null,ink,14);
      paint(null,blue,9);paint(null,white,4);
      star(w*.58,-h*.49,22,white,4,.24,blue,3);
    }
    if(a.winding){
      const progress=clamp(a.winding/(a.hero===3?24:36),0,1);
      const x=w*.31,y=-h*.42;
      glow(x,y,53+progress*38,a.stats.color,.62);
      c.beginPath();c.arc(x,y,31,-tau/4,tau*(progress-.25));paint(null,ink,11);paint(null,yellow,7);
    }
  }
  function swish(x,y,s,color,angle){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle);
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(-26,-112);c.quadraticCurveTo(201,-67,80,46);
      c.quadraticCurveTo(146,-60,-26,-112);
      paint(j===0?color:j===1?white:"#ffffff99");c.rotate(.13);c.scale(.93,.93);
    }
    c.restore();
  }
  function actor(a,g){
    const hero=a.seat!=null;
    const color=hero?a.stats.color:a.freeze?blue:a.boss?pink:"#ffb032";
    const [id,n]=hero?playerPose(a,g):foePose(a);
    const size=a.size*Rush.scale(a)*(1+(a.y-550)*.00053)*(a.atk?.series?1.08:1);
    const moving=a.walking&&!a.atk&&!a.skill&&!a.stun&&!a.dead&&!a.freeze&&!a.wind;
    const bounce=moving&&!reduced.matches?Math.abs(Math.sin(a.walking*.305))*8:0;
    const x=a.x,y=a.y-a.z-bounce-(a.move==="swoop"&&a.rush?52:0);
    const hit=a.flash>0;
    const punch=a.atk?.series&&!reduced.matches?Math.sin(Math.min(1,a.atk.t/Rush.strike[a.atk.kind].stop)*Math.PI):0;
    const lean=a.dead?-.1-a.dead*.042:a.stun?-.12:a.dash?.24:a.rush?.1:punch*.075;
    const bob=a.stun||a.dead||reduced.matches?0:Math.sin(a.age*(moving?.31:.074))*(moving?.026:.013);
    const squash=a.wind?.91:1;
    shadow(x,a.y,size*.48*(1-a.z*.002));
    if(hero)oval(x,a.y,size*.5,size*.103,"#2bdff933",color,2.7);
    if(a.angry||a.wind||a.burst)glow(x,y-size*.52,size*.86,color,.53);
    c.save();c.translate(x+(a.wind&&!reduced.matches?Math.sin(time*1.3)*3:0),y);
    if(a.dead)c.globalAlpha=clamp(1-(a.dead-21)/26,0,1);
    else if(hero&&a.safe&&!a.burst&&!a.stun)c.globalAlpha=.9;
    c.scale(a.dir,1);
    c.translate(0,-size*.46);
    c.rotate(lean);
    c.translate(0,size*.46);
    if(a.rush||a.dash||a.haste){
      const t=reduced.matches?0:time;
      for(let i=0;i<7;i++)rect(-size*.48-((t*11+i*37)%100),-size*(.27+i*.08),96,4,i%2?white:a.haste?tones.haste:color);
    }
    const w=size*(1-bob),h=size*squash*(1+bob);
    const im=sprite(id,n,hero?a.skin:a.angry?3:a.elite?2:0);
    if(hit)c.globalAlpha*=.89;
    c.drawImage(im,-w*.5,-h*.956,w,h);
    if(a.boss&&!a.dead&&!a.stun&&!a.freeze&&a.swing>5&&a.move==="punch"){
      const progress=(15-a.swing)/10;
      c.save();c.globalAlpha=1-progress;
      swish(w*.29,-h*.36,w/235,a.angry?yellow:pink,progress*.8-.38);
      c.restore();
    }
    if(a.flame)glow(w*.31,-h*.44,69,"#ff5619",.76);
    if(a.burn)glow(0,-h*.35,h*.48,"#ff5500",.63);
    if(a.elite||a.angry){
      for(let j=0;j<5;j++){
        const f=(j*.2+time*.015)%1;
        star(Math.cos(j*8)*w*.45,-f*h,11*(1-f),a.elite?yellow:pink,4,.25);
      }
    }
    if(hero&&!a.dead&&!a.stun){
      const wearing=!a.atk?.series&&(a.wear===9||!a.burst&&(!a.atk||a.wear!==7));
      if(wearing)costume(a.wear,w,h,a.hero,!!(a.atk||moving||a.z));
      if(a.skill)tool(a.cast,w,h,a.skill);
      if(a.shield)oval(0,-h*.49,w*.63,h*.61,"#12bdf833",blue,4);
      if(a.fury)glow(w*.28,-h*.42,w*.45,"#ff5914",.6);
    }
    if(!a.dead)statusAura(a,w,h);
    if(a.atk){
      const {t,kind}=a.atk,m=Rush.strike[kind];
      if(t>=m.start&&t<=m.stop+3)swish(w*.16,-h*.36,w/191,color,kind==="launch"?-1.2:kind==="dive"?.6:(t-m.start)*.15-.45);
    }
    c.restore();
    if(hero&&a.dead&&!a.out&&g.duo&&g.players.some(p=>!p.dead)){
      const other=g.players[1-a.seat];
      const held=other.rescue||0;
      sheet(a.stats.sheet,9,a.x,a.y-59,138);
      plate(a.x,a.y-147,162,32,ink,blue,2,4);
      label(a.seat?"J  "+tr("REVIVE"):"8  "+tr("REVIVE"),a.x,a.y-147,22,blue,0,"center",149);
      if(held)line(a.x-77,a.y-127,a.x-77+154*held/48,a.y-127,yellow,5);
    }
    if(a.dead||g.finish)return;
    if(a.elite||a.bounty)label(a.bounty?"BOUNTY":"ELITE",x,y-size-35,21,yellow,4);
    if(a.boss&&a.broken)label("GUARD BREAK!",x,y-size-16,28,blue,6);
    else if(a.boss&&a.weak)label("WEAK!",x,y-size-15,31,yellow,5);
    if(!hero&&!a.boss)ailments(a,x,y-size-(a.elite||a.bounty?65:37),4,false);
    if(!hero&&!a.boss&&!g.practice){
      const pos=y-size-11;
      plate(x,pos,90,10,ink,ink,3,2);
      const amount=86*a.hp/a.max;
      if(amount>1)plate(x-(86-amount)/2,pos,amount,6,a.freeze?blue:a.wind?yellow:pink,null,0,1);
    }
    if(a.wind&&!a.freeze){
      const offset=a.boss?35:states.some(k=>a[k])?a.elite||a.bounty?112:79:a.elite||a.bounty?78:53;
      const h=Math.max(a.boss?(g.duo?303:249):227,y-size-offset);
      if(a.boss&&["charge","blink","punch","shot"].includes(a.move)){
        for(let i=0;i<2;i++){
          const dx=a.dir*(40+i*16);
          arrow(x+dx,h,18,a.dir,ink);arrow(x+dx,h,13,a.dir,a.wind<=8?pink:yellow);
        }
      }
      star(x,h,a.retaliate?31:25,pink,9,.73,ink,3,reduced.matches?0:time*.015);
      label(a.retaliate?"!!":"!",x,h,36,white,3);
      if(a.affliction&&tones[a.affliction])seal(a.affliction,x-a.dir*42,h,16);
    }
    if(hero&&a.energy===100){
      const t=reduced.matches?0:a.age*.07;
      for(let i=0;i<6;i++){
        const r=(t*.17+i*.17)%1;
        star(x+Math.cos(i*1.6+t)*w*.5,y-r*h,(1-r)*12,yellow,4,.32);
      }
    }
  }
  function warning(e){
    const p=1-e.wind/e.totalWind,{reach:w,depth:h}=Rush.threat(e);
    const a=.18+.22*p+(reduced.matches?0:.06*Math.sin(time*.5));
    c.save();c.translate(e.x,e.y);c.scale(e.dir,1);
    if(e.move==="heal"){
      oval(0,0,125,41,"#40ff6940","#75ff92",4);
    }else if(e.move==="bomb"){
      if(e.aim)for(const off of e.boss?[-223,0,223]:[0]){
        const x=(clamp(e.aim.x+off,ui.game.camera+85,ui.game.camera+1195)-e.x)*e.dir;
        oval(x,e.aim.y-e.y,135,135/1.7,"#ff381133",pink,3);
      }
    }else if(e.move==="quake"||e.move==="spin"){
      oval(0,0,w,h,"rgba(255,18,60,"+a+")","#ff4360",4);
      oval(0,0,w*p,h*p,null,"#ffefa8",3);
    }else{
      if(e.boss){
        line(0,-h,0,h,white,3);
        arrow(e.size*.55,-e.size*.4,22,1,yellow);
      }
      rect(0,-h,w,h*2,"rgba(255,13,55,"+a+")");
      for(const i of [-1,1])line(0,h*i,w,h*i,"#ff6273",2);
      for(let j=12+(reduced.matches?0:time*2%42);j<w-10;j+=61)arrow(j,0,14,1,"#ffced2aa");
      rect(0,h-6,w*p,5,"#fff098");
    }
    c.restore();
  }
  function bullet(b){
    c.save();c.translate(b.x,b.y-68);c.scale(Math.sign(b.v),1);
    if(b.friendDamage){
      sheet(b.owner.hero<3?"strikes":"bursts",b.owner.hero%3*4+1,0,0,163,111);c.restore();return;
    }
    const col=b.friend?blue:pink;
    glow(0,0,56,col,.72);
    poly([-100,2,0,-18,18,0,-4,18],col,ink,3);
    poly([-70,0,1,-12,14,0,-3,11],yellow);
    oval(3,0,10,10,white);
    c.restore();
  }
  function ring(x,y,col,r=160,length=20){fx.push({type:"ring",x,y,age:0,col,r,length})}
  function pop(x,y,s,col=yellow,size=40,length=35){
    fx.push({type:"type",x,y,age:0,s,col,size,length});
  }
  function spark(x,y,col,scale=1){
    fx.push({type:"smack",x,y,col,age:0,length:12,angle:rand(0,tau),scale});
    for(let j=0;j<(reduced.matches?4:14);j++){
      const a=rand(0,tau),v=rand(7,20)*scale;
      fx.push({type:"spark",age:0,x,y,col:[col,white,yellow][j%3],vx:Math.cos(a)*v,vy:Math.sin(a)*v,length:rand(11,24)});
    }
  }
  function element(n,x,y,w,h=w,dir=1,angle=0,length=20){
    fx.push({type:"element",n,x,y,w,h,dir,angle,length,age:0});
  }
  function danger(h){
    const k=1-h.ticks/h.wait,x=h.x,y=h.y;
    const col=h.type==="storm"?blue:h.type==="rain"?"#ff9d28":pink;
    c.save();c.globalAlpha=.72+.26*Math.cos(h.ticks*.32);
    if(h.type==="laser"){
      rect(x-640,y-48,1280,96,"#ff132d64");
      for(const sign of [-1,1])line(x-640,y+48*sign,x+640,y+48*sign,pink,5);
      line(x-640,y,x-640+1280*k,y,white,4);
      for(let j=-2;j<=2;j++)label("JUMP!",x+j*268,y-19,33,yellow,6);
    }else{
      oval(x,y,135,79,"#ff144e5e",col,4);oval(x,y,135*k,79*k,null,white,3);
      if(h.type==="bomb"){
        const top=y-42-170*(1-k);
        oval(x,top,27,27,ink,white,3);star(x+23,top-25,18,yellow,7,.43,ink);
        label("!",x,top,38);
      }else if(h.type==="rain")sheet("strikes",5,x,y-550*(1-k),93,97);
      else item(7,x,y-46,63);
    }
    c.restore();
  }
  function animateFX(below){
    for(const f of fx){
      const {x,y,col,age,length,type}=f,r=age/length,k=1-(1-r)**3;
      if(below!==(type==="ring"||type==="ghost"))continue;
      c.save();c.globalAlpha=clamp((1-r)*2,0,1);
      if(type==="element"){
        c.translate(x,y);c.scale(f.dir,1);c.rotate(f.angle);
        c.globalAlpha*=.94;
        sheet(f.n<12?"strikes":"bursts",f.n%12,0,0,f.w*(.54+.54*k),f.h*(.56+.48*k));
      }else if(type==="sonic"){
        for(let i=0;i<3;i++){
          const radius=45+Math.max(0,k-i*.135)*350;
          oval(x,y,radius,radius*.44,null,i===1?white:col,5*(1-r)+1.5);
        }
      }else if(type==="laser"){
        glow(x,y,418,pink,.38);
        for(let i=-1;i<2;i++)line(x-660,y+i*21,x+660,y+i*21,pink,19*(1-r));
        line(x-660,y,x+660,y,white,9*(1-r));
      }else if(type==="ghost"){
        c.translate(x,y);c.scale(f.dir,1);c.globalAlpha=(1-r)*.36;
        c.drawImage(sprite(f.sheetId,f.frame),-f.s/2,-f.s,f.s,f.s);
      }else if(type==="smack"){
        c.translate(x,y);c.scale(f.scale*(.72+.35*k),f.scale*(.72+.35*k));
        star(0,0,88,col,12,.33,ink,5,f.angle);
        star(0,0,68,yellow,9,.42,null,0,f.angle+.1);
        star(0,0,51,white,7,.39);
      }else if(type==="spark"){
        c.translate(x+f.vx*age*.75,y+f.vy*age*.7+age*age*.23);
        c.rotate(Math.atan2(f.vy+age*.4,f.vx));
        poly([0,-4,11,0,-40*(1-r),3],col);
      }else if(type==="type"){
        c.translate(x,y-61*k);c.rotate(-.14);
        const s=clamp(.68+r*4,.7,1.1);
        const word=typeof f.s==="function"?f.s():f.s;
        label(word,1,5,f.size*s,ink,7);label(word,0,0,f.size*s,col,6);
      }else if(type==="ring"){
        oval(x,y,Math.max(1,f.r*k),Math.max(1,f.r*k*.36),null,col,2+11*(1-r));
        oval(x,y,Math.max(1,f.r*k*.84),Math.max(1,f.r*k*.31),null,white,3*(1-r));
      }else if(type==="bolt"){
        const dx=f.tx-x,dy=f.ty-y,d=Math.max(1,Math.hypot(dx,dy));
        const ticks=Math.min(16,Math.ceil(d/30));
        c.beginPath();c.moveTo(x,y);
        for(let i=1;i<ticks;i++){
          const j=(i%2?1:-1)*(6+5*Math.sin(i*7+(reduced.matches?0:Math.floor(age/3))));
          c.lineTo(x+dx*i/ticks+j*dy/d,y+dy*i/ticks-j*dx/d);
        }
        c.lineTo(f.tx,f.ty);paint(null,col,12*(1-r)+1);paint(null,white,5*(1-r)+1);
      }
      c.restore();
    }
  }
  function announce(s,sub="",col=yellow,t=75){
    announcement={s,sub,col,age:0,length:t};
  }
  let hitLens=null;
  function impact(x,y,force,col,dir=1){
    if(reduced.matches||hitLens&&hitLens.age<4&&hitLens.force>=force)return;
    hitLens={x,y,force,col,dir,age:0,duration:force>2?19:10};
  }
  function castSpecial(g,p,col){
    const x=p.x,y=p.y-p.z-105,d=p.dir;
    pop(clamp(x,g.camera+156,g.camera+1124),y-p.size*.67,Rush.specials[p.hero].toUpperCase(),col,34,42);
    if(p.hero===0){
      element(2,x+d*127,y-32,289,307,d,-.64);
    }else if(p.hero===1||p.hero===4){
      if(!reduced.matches)trail(p,g);
      element(p.hero*4+1,x,y,244,257,d,.28);
    }else if(p.hero===2){
      for(const side of [-1,1])element(10,x+side*147,y,293,290,side);
      ring(x,p.y,tones.freeze,367);
    }else if(p.hero===3){
      element(12,x+d*211,y,474,238,d,-.19);
      fx.push({type:"bolt",x,y:y+47,tx:x+d*423,ty:y-49,age:0,length:14,col});
    }else if(p.hero===5){
      ring(x,p.y,col,386,24);
      for(let i=-1;i<=1;i++)element(22,x+176*i,y,261,261-Math.abs(i)*63,i||1);
    }else if(p.hero===6){
      fx.push({type:"sonic",x,y,col,age:0,length:28});
    }
  }
  function event(key,a,g){
    const p=a.p||a.stats&&a||g.p,col=p.stats.color;
    switch(key){
      case "status":{
        const {target:t,key:k}=a;
        if(!tones[k])break;
        ring(t.x,t.y,tones[k],t.size*.48,14);
        if(!fx.some(f=>f.status===t&&f.age<18)){
          const x=clamp(t.x,g.camera+80,g.camera+1200),y=t.y-t.z-t.size*.67;
          fx.push({type:"type",x,y,col:tones[k],age:0,length:39,size:26,s:k.toUpperCase(),status:t});
        }
        break;
      }
      case "special":castSpecial(g,p,col);break;
      case "flourish":{
        const tint=tones[Encore.relics[p.hero][2]];
        ring(p.x,p.y,tint,325,28);
        pop(clamp(p.x,g.camera+149,g.camera+1131),p.y-p.z-p.size-40,Encore.finishers[p.hero].toUpperCase(),tint,37,41);
        for(const d of [-1,1])element(p.hero*4+2,p.x+d*124,p.y-101,252,202,d,-.22,25);
        break;
      }
      case "parry":
        impact(p.x,p.y-99,2,blue,p.dir);
        pop(clamp(p.x,g.camera+161,g.camera+1119),p.y-p.z-p.size-25,"PERFECT PARRY!",blue,41,54);
        ring(p.x,p.y,blue,275);spark(p.x+p.dir*74,p.y-p.z-97,blue);
        break;
      case "shatter":
        impact(a.e.x,a.e.y-88,2,yellow,p.dir);
        pop(clamp(a.e.x,g.camera+175,g.camera+1105),a.e.y-a.e.size*.74,"GUARD BREAK!",yellow,42,41);
        ring(a.e.x,a.e.y,yellow,260);break;
      case "bounce":
        spark(a.e.x,a.e.y-a.e.z-96,col,1.14);
        pop(clamp(a.e.x,g.camera+149,g.camera+1131),a.e.y-a.e.z-160,"WALL BOUNCE!",yellow,34,35);break;
      case "juggle":
        if(!fx.some(f=>f.s==="JUGGLE!"&&f.age<15))pop(clamp(a.e.x,g.camera+90,g.camera+1190),a.e.y-a.e.z-138,"JUGGLE!",blue,30,33);
        break;
      case "revenge":ring(a.x,a.y,pink,224,24);break;
      case "final":{
        const n=a.series-1;
        ring(p.x,p.y,col,195+n*45,22);
        element(p.hero*4+[1,2,0,3][n],p.x+p.dir*(n===0?128:0),p.y-92,255+n*46,193+n*45,p.dir);
        break;
      }
      case "echo":ring(a.x,a.y,col,251);element(p.hero*4+3,a.x,a.y-76,244);break;
      case "master":pop(p.x,p.y-252,Legends.names[p.hero].toUpperCase(),col,31);break;
      case "execute":
        execution={p,e:a.e,age:0};element(p.hero*4+3,a.e.x,a.e.y-115,410);
        impact(a.e.x,a.e.y-110,3,yellow,p.dir);break;
      case "bounty":pop(a.e.x,a.e.y-225,()=>tr("+{0} COINS",a.gold),yellow,35,63);break;
      case "trophy":toast={id:a.id,life:137};break;
      case "tandem":pop(a.e.x,a.e.y-165,"TEAM THROW!",blue,38);break;
      case "arc":fx.push({type:"bolt",x:a.e.x,y:a.e.y-90,tx:a.mate.x,ty:a.mate.y-92,col:yellow,age:0,length:18});break;
      case "element":ring(a.e.x,a.e.y,["#ff5831",yellow,blue,"#71ff91",pink][p.element],100);break;
      case "critical":pop(a.x,a.y-178,"CRITICAL!",pink,33);break;
      case "vault":announce("SECRET VAULT","12 SEC",yellow,62);break;
      case "ruin":spark(a.x,a.y-34,pink);break;
      case "stage":
        hitLens=null;
        preloadStage(g);
        radio=null;
        if(g.goal)broadcast((g.secret?Legends.secretLines:Legends.chapters[g.level])[0],"ON AIR",blue,80);
        execution=null;toast=null;fx=[];announcement=null;if(!g.practice)announce(g.stage.name,()=>g.secret?tr("SECRET"):g.survival?tr("ROUND {0}",g.round):tr("STAGE 0{0}",g.level+1),yellow,78);break;
      case "boss":decode(g.secret?"cathedral":bossArt(g.level));decode("entrances");announcement=null;radio=null;toast=null;fx=[];break;
      case "engage":
        if(!g.goal&&!g.gauntlet)broadcast((g.secret?Legends.secretLines:Legends.chapters[g.level])[1],gang[a.kind].name,pink);
        break;
      case "rage":broadcast((g.secret?Legends.secretLines:Legends.chapters[g.level])[4],gang[a.kind].name,pink);pop(a.x,a.y-a.size,"ENRAGED!",pink,45);break;
      case "arrive":ring(a.x,a.y,pink,110);break;
      case "jump":case "dash":ring(a.x,a.y,col,105);break;
      case "land":case "skid":ring(a.x,a.y,"#e2ebff92",77);break;
      case "strike":{
        const x=p.x+p.dir*92,y=p.y-p.z-95,i=p.hero*4;
        if(p.atk?.series&&p.atk.kind==="jab")element(i+1,x,y,143,93,p.dir,0,10);
        if(p.flame)element(23,x,y,172,148,p.dir,0,13);
        if(a.kind==="slam"){
          ring(p.x,p.y,col,273);element(i+2,p.x,p.y-102,419,249);
        }else if(a.kind==="spin"){
          for(const d of [-1,1])element(i,p.x+113*d,y,166,277,d,1.06);
          ring(p.x,p.y,col,201);
        }else if(a.kind==="drive")element(i+1,x,y,292,177,p.dir);
        else if(["launch","upper"].includes(a.kind))element(i,x,y-33,227,283,p.dir,-.68,17);
        else if(a.kind!=="jab")element(i,x,y,146,185,p.dir,.18,13);
        break;
      }
      case "windup":ring(p.x,p.y,yellow,98,14);break;
      case "weapon":{
        const x=a.x,y=p.y-98,d=p.dir;
        if(a.w===0){
          element(4,x+d*163,y,300,255,d,.39);element(7,x+d*204,y,227);
        }else if(a.w===1){
          ring(x,p.y,yellow,359,26);
          for(const i of [-1,0,1])element(6,x+i*174,y,271,i?219:327,i||1,0,26);
        }else if(a.w===2){
          element(8,(x+p.x)/2,y,216,554,d,1.45);element(11,p.x,y,180);
          fx.push({type:"bolt",x,y,tx:p.x,ty:y+22,col:blue,length:18,age:0});
        }else element(p.hero*4+3,p.x+d*134,y,170);
        break;
      }
      case "counter":
        pop(p.x,p.y-p.size-14,["RIP CURRENT!","ARC FLASH!","COLD SNAP!","MOON CUT","TWIN BLADES","PILE DRIVER","SONIC WAVE"][p.hero],col,43,49);
        element(p.hero*4+3,p.x,p.y-105,326);break;
      case "link":{
        const x=a.e.x,y=a.e.y-a.e.z-85;
        if(a.relay)for(const mate of g.players){
          fx.push({type:"bolt",age:0,x:mate.x,y:mate.y-mate.z-93,tx:x,ty:y,col:mate.stats.color,length:22});
        }
        element(p.hero*4+3,x,y,208);
        pop(clamp(x,g.camera+157,g.camera+1123),y-169,a.relay?"TAG TEAM!":"AIR CHAIN!",blue,37,46);
        break;
      }
      case "guard":pop(a.x,a.y-145,"BLOCK",blue,33);ring(a.x,a.y,blue,127);break;
      case "level":pop(p.x,p.y-p.size-65,()=>tr("LEVEL {0}!",p.rank),yellow,43,73);ring(p.x,p.y,yellow,215);break;
      case "jackpot":pop(p.x,p.y-218,"+1 LIFE!",yellow,54,77);break;
      case "blink":element(8,a.x+a.dir*106,a.y-73,194,414,a.dir,1.26);break;
      case "mend":fx.push({type:"bolt",x:a.e.x,y:a.e.y-77,tx:a.mate.x,ty:a.mate.y-85,col:"#76ff81",length:24,age:0});
        pop(a.mate.x,a.mate.y-116,"HEAL","#76ff81",28);break;
      case "detonate":
        if(a.type==="laser")fx.push({type:"laser",age:0,x:a.x,y:a.y-28,length:15});
        else{
          if(a.type==="storm")fx.push({type:"bolt",age:0,x:a.x-61,y:0,tx:a.x,ty:a.y,col:blue,length:20});
          element(a.type==="storm"?3:7,a.x,a.y-92,289,280);
          ring(a.x,a.y,pink,135);
        }
        break;
      case "ready":pop(p.x,p.y-p.size-26,"RUSH READY!",yellow,36,59);break;
      case "hit":{
        const {e,dir,dmg,heavy,kill,kind}=a,s=e.size*Rush.scale(e),x=e.x-dir*s*.29,y=e.y-e.z-s*.52;
        if(e.boss&&kill)broadcast((g.secret?Legends.secretLines:Legends.chapters[g.level])[5],gang[e.kind].name,pink);
        if((tones[kind]||kind==="bleed")&&!kill){pop(e.x+dir*33,y-48,""+dmg,tones[kind]||pink,24,23);break}
        if(heavy)impact(x,y,kill&&e.boss?3:kind==="final"||kind==="burst"||kind==="special"?2:1,col,dir);
        const blocked=fx.some(f=>f.type==="smack"&&f.age<4&&Math.abs(f.x-x)<115&&Math.abs(f.y-y)<82);
        if(!blocked)spark(x,y,col,heavy?.84:.56);

        const word=kill?"K.O.!":kind==="shard"?"SHATTER!":kind==="launch"?"WHAM!":kind==="bowl"?"STRIKE!":kind==="dive"?"BAM!":"POW!";
        if(heavy&&!fx.some(f=>f.type==="type"&&f.size>=46&&f.age<13&&Math.abs(f.x-x)<220))
          pop(clamp(x,g.camera+84,g.camera+1196),y-108,word,yellow,47,29);
        else if(!blocked)pop(e.x+dir*53,y-41,""+dmg,white,31,25);
        if(heavy&&!blocked)element(p.hero*4+3,x,y,kind==="burst"?353:148,kind==="burst"?364:149,dir,0,18);
        if(kind==="burst")fx.push({type:"bolt",x:p.x,y:p.y-110,tx:x,ty:y,age:0,length:24,col});
        break;
      }
      case "burst":break;
      case "blast":
        for(let j=-2;j<=2;j++){
          const source=p.joint&&j%2?g.players[1-p.seat]:p;
          element(source.hero*4+2,p.x+j*189,p.y-149,312,341-Math.abs(j)*51,j<0?-1:1,0,28);
        }
        if(p.joint){
          const ally=g.players[1-p.seat];
          ring(ally.x,ally.y,ally.stats.color,560,29);
          fx.push({type:"bolt",x:p.x,y:p.y-76,tx:ally.x,ty:ally.y-76,age:0,length:27,col:ally.stats.color});
        }
        ring(a.x,a.y,col,560,29);break;
      case "quake":element(7,a.x,a.y-115,431,246);ring(a.x,a.y,pink,a.move==="spin"?228:320,29);break;
      case "ouch":spark(a.x,a.y-86,pink);break;
      case "impact":case "break":spark(a.x,a.y-30,yellow);if(a.type===1){ring(a.x,a.y,pink,310);element(7,a.x,a.y-99,328)}break;
      case "drill":pop(p.x,p.y-p.size-35,a.complete?"ALL FOUR!":"COMBO CLEAR!",yellow,37,63);break;
      case "collect":pop(a.x,a.y-57,a.item>=13?["COIN MAGNET","TIME WARP","DEEP FREEZE","BLAZING FISTS"][a.item-13]:a.item>=9?Rush.gear[a.item-9][0].toUpperCase():["","","HEAL!","CHARGE!",()=>tr("+{0} COINS",a.gold),"FURY!","SHIELD!","HASTE!","RUSH + GOLD"][a.item],a.item===2?"#71ff82":yellow,31);break;
      case "reflect":spark(a.x,a.y-72,blue);pop(a.x,a.y-94,"RETURN!",blue,34);break;
      case "go":
        announcement=null;
        if(g.goal&&g.road!=null){
          if(g.area===0)broadcast(Legends.dispatch[g.road],Legends.routes[g.road][0],yellow);
          if(g.area===1)broadcast(Legends.clues[g.level]);
        }
        break;
      case "revive":pop(p.x,p.y-184,"BACK IN!",yellow);ring(p.x,p.y,white,220);break;
      case "clear":announce(g.secret?"CATHEDRAL CLEAR":g.survival?"ROUND CLEAR":g.level===6?"SIGNAL RESTORED":"STAGE CLEAR","K.O.  /  "+g.ko,yellow,96);break;
    }
  }
  let toast=null;
  function panel(g,p){
    const m=p.stats;
    c.save();
    if(g.duo){
      if(p.seat)c.translate(834,0);
      c.scale(.92,.9);
    }
    plate(237,59,372,77,ink,ink,6);
    plate(237,59,369,74,gradient(20,80,"#34285c","#14102c"),"#615183",2);
    const hp=p.hp/p.max;
    label(m.name.toUpperCase(),134,41,32,white,3,"left",160);
    label(String(Math.ceil(p.hp)),400,41,27,white,2,"right");
    plate(264,71,269,22,ink,ink,4,4);
    if(hp>0)plate(130+134*hp,71,268*hp,19,hp<.28?pink:gradient(61,20,"#ddffa2","#47f87a","#13a795"),null,0,4);
    for(let i=1;i<12;i++)line(130+22*i,63,126+22*i,79,"#04213866",2);
    plate(72,66,95,88,m.color,ink,7,7);
    c.drawImage(sprite(m.sheet,0,p.skin),24,16,97,97);
    const full=p.energy===100;
    plate(238,110,335,28,ink,ink,4,4);
    const en=p.energy/100;
    if(en>0)plate(186+105*en,110,210*en,14,full?yellow:m.color,null,0,3);
    if(full)glow(305,110,94,yellow,.25);
    label(full?"READY!":"RUSH",134,110,21,full?yellow:white);
    label("LV "+p.rank,319,40,21,m.color,2);
    if(g.duo)label(p.seat?"2P":"1P",57,127,31,p.seat?blue:yellow,4);
    else for(let i=0;i<2;i++)star(42+i*30,125,14,i<g.lives?yellow:"#514b78",5,.52,ink,3);
    const touch=ui.touch&&!g.duo;
    const binds=p.seat?["-","[","]"]:touch?["GEAR","PARRY","SPECIAL"]:ui.pad?["RB","LT","RT"]:["I","F","U"];
    plate(251,151,330,40,ink,ink,2,5);
    if(p.relic)oval(107,150,20,20,ink,tones[Encore.relics[p.hero][2]],3);
    sheet("armory",p.weapon,107,150,42);
    sheet("armory",p.wear,389,150,37);
    [p.reload,p.parryCool,p.specialCool].forEach((ticks,j)=>{
      const x=164+j*81,col=[yellow,blue,m.color][j];
      const text=ticks?(ticks/60).toFixed(1)+" s":binds[j];
      plate(x,150,73,30,ticks?slate:col,null,0,3);
      label(text,x,150,21,ticks?white:ink,0,"center",68);
      if(ticks){
        const amount=clamp(ticks/[Rush.gear[p.weapon][3]*60,42,180][j],0,1);
        line(x-36,166,x-36+72*(1-amount),166,col,3);
      }
    });
    if(p.count&&!p.dead){
      const route=p.series||p.count,[name,,moves]=Legends.arts[route-1],n=moves.length;
      const key=p.seat?"8":ui.touch&&!g.duo?tr("COMBO"):ui.pad?"LB":"J";
      const color=p.phase===n?yellow:blue;
      plate(221,213,374,61,ink,color,2,7);
      label(tr(name.toUpperCase()),56,201,23,white,0,"left",215);
      label(key+"  "+p.phase+" / "+n,389,201,23,color,0,"right",114);
      for(let j=0;j<n;j++){
        const width=163/n;
        plate(54+(j+.5)*width,225,width-4,12,j<p.phase?yellow:j<p.requested?blue:"#504668",null,0,2);
      }
      const next=moves[p.requested];
      label(next?tr("NEXT MOVE")+"  "+tr(next.toUpperCase()):p.phase===n?"FINISH!":tr(moves[n-1].toUpperCase()),389,225,18,next?white:yellow,0,"right",157);
      if(!p.atk&&p.window)line(44,243,44+346*p.window/42,243,color,3);
    }
    if(p.out)label("OUT",256,69,31,yellow,5);
    if(!p.dead){
      const y=p.count?267:198;
      const buffs=[[8,p.magnet],[9,g.slow],[11,p.flame],[5,p.fury],[6,p.shield]].filter(([,t])=>t);
      const start=398-(buffs.length-1)*41;
      buffs.forEach(([slot,ticks],i)=>{
        const pos=start+i*41;
        sheet(slot>=8?"districts":"loot",slot,pos,y,38);
        if(ticks>1)label(Math.ceil(ticks/60),pos+13,y+10,17,white,3);
      });
      const room=Math.min(7,Math.floor((start-49)/50));
      const n=Math.min(room,states.filter(key=>p[key]).length);
      if(n)ailments(p,56+(n-1)*25,y,room,true);
    }
    c.restore();
  }
  function hud(g){
    for(const p of g.players)panel(g,p);
    plate(640,41,268,42,ink,ink,3);
    label(g.practice?"PRACTICE":g.secret?"SILENT CATHEDRAL":g.survival?"R"+g.round+"  /  "+tr(g.modifier.toUpperCase()):"0"+(g.level+1)+"   /   "+tr(g.stage.name.toUpperCase()),640,42,25,white,0,"center",259);
    line(550,80,730,80,ink,10);
    for(let j=0;j<4;j++){
      const x=550+60*j;
      star(x,80,j===g.area?15:11,(g.practice?g.drills[j]:j<=g.area)?yellow:"#746697",4,.59,ink,3);
    }
    c.save();
    if(g.duo){c.translate(-336,80);c.scale(1,.88)}
    plate(975,49,218,55,ink,ink,2);
    item(4,881,49,53);
    label(String(g.score).padStart(7,"0"),1065,50,40,yellow,3,"right",151);
    c.restore();
    if(g.duo)for(let i=0;i<2;i++)star(572+i*136,164,12,i<g.lives?yellow:"#514b78",5,.52,ink,3);
    if(g.lives>2)label("+"+(g.lives-2),g.duo?744:49,g.duo?164:158,22,yellow,4);
    if(!ui.small||g.duo){
      mini("sound",ui.sound?"Mute":"Enable sound",g.duo?461:1140,48,g.duo?50:58);
      mini("pause","Pause",g.duo?819:1216,48,g.duo?50:58);
    }
    const grade=g.grade||"D",gx=g.duo?640:816,gy=g.duo?164:49;
    const tint=grade.startsWith("S")?yellow:grade==="A"?blue:white;
    plate(gx,gy,g.duo?85:67,g.duo?34:54,ink,grade==="SSS"?pink:tint,2,6);
    if(!g.duo)label("STYLE",gx,gy-15,14,tint,0,"center",54);
    label(grade,gx,gy+(g.duo?0:9),g.duo?28:35,tint,1,"center",g.duo?76:55);
    const boss=g.enemies.find(e=>e.boss&&!e.dead);
    if(boss){
      c.save();if(g.duo){c.translate(640,102);c.scale(.85,.85);c.translate(-975,0)}
      plate(975,130,468,66,ink,ink,4);
      label(gang[boss.kind].name.toUpperCase(),762,118,22,white,0,"left",125);
      const w=301*boss.hp/boss.max;
      plate(895+w/2,118,w,20,boss.angry?pink:gradient(108,22,"#ffbc57","#ff273b"),null,0,4);
      line(962,105,958,131,yellow,3);
      if(boss.angry&&boss.hp<=boss.max*.22)label("FINISH!",1074,117,24,yellow,2);
      const fraction=boss.broken?boss.broken/72:boss.guard/boss.guardMax;
      const paint=boss.broken?yellow:boss.retaliate?pink:blue;
      label(boss.broken?"GUARD BREAK!":boss.retaliate?"RIPOSTE!":"ARMOR",759,147,19,paint,0,"left",124);
      plate(1046,147,302,11,slate,null,0,2);
      if(fraction>0)plate(895+151*fraction,147,302*fraction,11,paint,null,0,2);
      for(let i=1;i<6;i++)line(895+i*50,141,892+i*50,153,ink,3);
      ailments(boss,g.practice?974:830,194,g.practice?6:4,true);
      c.restore();
    }
    if(g.combo>1&&!g.finish){
      c.save();c.translate(108,states.some(k=>g.p[k])&&g.p.count?326:297);c.rotate(-.15);
      const scale=1+Math.max(0,(g.comboTime-96)*.023);
      c.scale(scale,scale);
      label(g.combo,0,0,85,gradient(-33,71,"#ffffdc",yellow,"#ff7625"),11);
      label("HITS!",5,47,34,white,6);
      c.restore();
    }
    if(g.vault){
      plate(640,311,307,45,ink,yellow,3);label((g.vault/60).toFixed(1)+" s   /   "+g.vaultLeft+" "+tr("CASES"),640,311,28,yellow);
    }
    if(toast&&!g.finish&&!g.scroll){
      const y=g.duo?(g.players[1].count?360:286):270;
      plate(1084,y,309,46,yellow,ink,4);
      star(955,y,15,ink);label(Legends.trophies[toast.id][0].toUpperCase(),1104,y,25,ink,0,"center",242);
    }
    if(g.goal&&!g.finish&&!g.vault){
      const complete=g.progress===g.goal[1];
      const y=g.duo?(g.players[1].count?300:227):(boss?201:120),x=boss&&!g.duo?1090:1088;
      const col=complete?yellow:blue;
      plate(x,y,312,43,ink,ink,4,7);
      star(x-132,y,complete?17+Math.sin(time*.1)*2:15,complete?yellow:slate,5,.54,col,2);
      label(g.goal[0].toUpperCase(),x-19,y-2,23,white,0,"center",174);
      label(g.progress+" / "+g.goal[1],x+107,y-2,23,col);
      if(g.progress)line(x-110,y+15,x-110+245*g.progress/g.goal[1],y+15,col,3);
    }
    if(!g.practice&&!g.gauntlet&&!g.finish&&g.time<159&&g.area===0){
      const text=g.stage.rule==="bonus"?"8  /  "+tr("CASES")+"    •    "+tr("+1 LIFE"):g.stage.tip.toUpperCase();
      plate(640,332,375,37,ink,ink,3);
      label(text,640,331,24,yellow,0,"center",340);
    }
    if(g.practice&&!boss){
      const hit=ui.touch?tr("HIT"):ui.pad?"X":"H",combo=ui.touch?tr("COMBO"):ui.pad?"LB":"J";
      plate(1025,225,407,245,ink,"#7d70a6",3,10);
      label("ONE TAP PER MOVE",1025,129,24,blue,1,"center",341);
      Legends.arts.forEach(([name,,moves],i)=>{
        const y=171+40*i,active=g.p.count===i+1;
        plate(1026,y,371,33,active?"#604487":"#211d40",null,0,4);
        star(861,y,11,g.drills[i]?yellow:"#675a8d",5,.45);
        label(hit+" × "+(i+1)+"    "+combo+" × "+moves.length,883,y,21,active?yellow:white,0,"left",133);
        label(name.toUpperCase(),1193,y,20,active?yellow:white,0,"right",165);
      });
      label(g.drills.every(Boolean)?"ALL FOUR!":"LAND ALL FOUR FINISHERS",1026,327,21,yellow,1,"center",354);
    }
    if(g.scroll){
      const x=1120+12*Math.sin(time*.13);
      plate(x,302,173,69,yellow,ink,6);
      label("GO!",x-23,301,55,ink);
      arrow(x+42,302,18,1,ink);arrow(x+61,302,18,1,ink);
    }
    if(g.duo){
      rect(0,664,W,56,"#090622db");
      label("1P   WASD   H J K L I O F U",44,692,26,yellow,3,"left",335);
      label(tr("HIT / COMBO / JUMP / DASH / GEAR / RUSH")+" / "+tr("PARRY")+" / "+tr("SPECIAL"),640,692,21,white,0,"center",490);
      label("2P   ← ↑ ↓ →    7 8 9 0 - = [ ]",1236,692,26,blue,3,"right",335);
    }else if(!ui.touch){
      const keys=ui.pad?["LS","X","LB","A","B","RB","Y","LT","RT","START"]:["WASD","H","J","K","L","I","O","F","U","G"];
      const labels=["MOVE","ATTACK","COMBO","JUMP","DASH","WEAPON","RUSH","PARRY","SPECIAL","MENU"];
      rect(0,657,W,63,gradient(657,63,"#0a062500","#090622ed"));
      keys.forEach((key,i)=>{
        const w=key.length>2?59:34,x=i?141+(i-1)*124:14;
        keycap(key,x+w/2,689,w);
        label(labels[i],x+w+7,689,20,i===6&&g.p.energy===100?yellow:white,3,"left",115-w);
      });
    }
  }
  function burst(g){
    const p=g.players.find(a=>a.burst),t=p.burst,col=p.stats.color;
    if(t>32){
      const y=225;
      c.save();c.translate(640,y);c.rotate(-.063);
      rect(-800,-116,1600,240,ink);
      rect(-800,-103,1600,201,col);
      if(p.joint)poly([-420,-103,800,-103,800,98,-523,98],g.players[1-p.seat].stats.color);
      for(let i=0;i<44;i++){
        const x=((i*113+(reduced.matches?0:t*47))%1800)-920,sy=i*67%188-99;
        poly([x,sy,x+322,sy+2,x,sy+7],i%2?white:ink);
      }
      plate(215,0,726,133,ink,ink,3,22);
      label(tr(p.joint?"DOUBLE RUSH":p.stats.move.toUpperCase())+"!",200,p.joint?-15:-2,p.joint?75:97,gradient(-50,100,white,col),7,"center",688);
      if(p.joint)label("FUSION RUSH",208,38,26,yellow,2);
      c.beginPath();c.rect(-760,-109,1520,219);c.clip();
      const slide=reduced.matches?0:(t-32)*2;
      if(p.joint){
        const mate=g.players[1-p.seat];
        c.drawImage(sprite(p.stats.sheet,10,p.skin),-670+slide,-113,382,382);
        c.drawImage(sprite(mate.stats.sheet,10,mate.skin),-455+slide,-107,370,370);
      }else c.drawImage(sprite(p.stats.sheet,10,p.skin),-630+slide,-158,541,541);
      c.restore();
    }else if(t>5&&!reduced.matches){
      c.save();c.globalAlpha=t/74;
      speedLines(col,93,1);c.restore();
    }
  }
  function finishPanel(){
    const {age,p,e}=execution,col=p.stats.color;
    const k=reduced.matches?1:clamp(Math.min(age/6,(48-age)/9),0,1);
    const travel=reduced.matches?0:95*(1-k)+age*.69;
    c.save();c.translate(640,235);c.rotate(-.062);c.scale(1,k);
    rect(-800,-97,1600,198,ink);
    poly([-790,-89,79,-89,-50,92,-790,92],col);
    poly([105,-89,790,-89,790,92,-36,92],pink);
    for(let j=0;j<17;j++){
      const y=-87+j*11,w=176+(j*49+travel*5)%265;
      for(const d of [-1,1])poly([d*720,y,d*w,y+4,d*720,y+8],j%2?ink:white);
    }
    c.save();c.beginPath();c.rect(-745,-90,1490,181);c.clip();
    c.drawImage(sprite(p.stats.sheet,7,p.skin),-563-travel,-137,362,362);
    c.save();c.translate(389+travel,36);c.scale(-1,1);catalogHero(e.kind,0,0,311);c.restore();
    c.restore();
    plate(0,0,446,155,ink,yellow,5,37);
    label("FINISH!",0,-15,89,yellow,4,"center",400);
    label(tr(gang[e.kind].name.toUpperCase())+"   +1800",0,45,28,white,1,"center",369);
    c.restore();
  }
  function banner(){
    if(!announcement)return;
    const {s,sub,col,age,length}=announcement;
    const v=clamp(Math.min(age/8,(length-age)/10),0,1);
    c.save();c.translate(640,237);c.rotate(-.048);c.scale(.66+.34*v,v);
    plate(0,0,568,88,ink,ink,6,17);
    plate(0,-54,218,36,col,ink,4,7);
    label((typeof sub==="function"?sub():sub).toUpperCase(),0,-53,26,ink,0,"center",203);
    label(s.toUpperCase(),0,5,70,white,3,"center",532);
    for(const i of [-1,1])for(let j=0;j<2;j++)arrow((304+26*j)*i,0,23,i,col);
    c.restore();
  }
  function supportDrone(g){
    const p=g.players.find(a=>!a.dead);
    if(!p||g.finish)return;
    const t=reduced.matches?0:time;
    const x=clamp(p.x-p.dir*85,g.camera+32,g.camera+1248),y=p.y-207+Math.sin(t*.09)*6;
    const ready=g.report.drone>79;
    c.save();c.translate(x,y);
    for(const d of [-1,1]){
      line(d*15,1,d*33,-12,ink,9);line(d*15,1,d*33,-12,blue,4);
      oval(d*33,-16,13+5*Math.cos(t*1.4),3,white,ink,2);
      line(d*34,-8,d*34,1,blue,3);
    }
    plate(0,0,43,29,slate,ink,4,4);
    plate(0,-4,32,11,ready?yellow:blue,ink,2,2);
    glow(0,-3,ready?41:28,ready?yellow:blue,.68);
    if(ready)star(0,-4,12,white,4,.32);
    c.restore();
  }
  function arena(g){
    c.save();
    const camera=g.previousCamera==null||Math.abs(g.previousCamera-g.camera)>17?g.camera:g.previousCamera+(g.camera-g.previousCamera)*blend;
    // Recoil affects the world only. Scale around the point of contact and
    // keep the viewport inside the scene, including at the arena boundaries.
    const kick=hitLens&&!reduced.matches&&g.mode==="fight"?hitLens:null;
    const power=kick?(1-kick.age/kick.duration)**2:0;
    if(kick){
      const {x,y,force,age,dir}=kick;
      const zoom=power*[0,.018,.045,.16][force];
      const dx=clamp((x-camera)*zoom+dir*Math.cos(age*2.6)*force*power*2,0,W*zoom);
      const dy=clamp(y*zoom+Math.sin(age*2.6)*force*power*1.8,0,H*zoom);
      c.translate(-dx,-dy);c.scale(1+zoom,1+zoom);
    }
    scenery(g.level,camera);
    if(g.focusTime)rect(0,0,W,H,"#071f4b6b");
    // Blind reduces peripheral visibility, never the danger lanes or the HUD.
    if(!g.duo&&g.p.blind&&!g.p.dead){
      const x=g.p.x-camera,y=g.p.y-g.p.z-97;
      const fog=c.createRadialGradient(x,y,125,x,y,485);
      fog.addColorStop(0,"#11063808");fog.addColorStop(1,"#10052fc9");
      rect(0,0,W,H,fog);
    }
    if(kick&&kick.force>1){
      c.save();c.globalAlpha=.48*power;
      c.translate((kick.x-camera-640)*.36,(kick.y-360)*.36);
      speedLines(kick.col,47,kick.age);c.restore();
    }
    c.save();c.translate(-camera,0);
    if(g.vault){
      c.save();c.globalAlpha=clamp(Math.min((721-g.vault)/16,g.vault/16),0,1);
      rect(camera,0,W,422,gradient(0,422,"#11092986","#240438c2"));
      for(let i=0;i<7;i++){
        const xx=camera+119+i*176;
        poly([xx-21,20,xx+21,20,xx+96,422,xx-96,422],"#ffd4591c");
        sheet("loot",4,xx,360+10*Math.sin(time*.08+i),49);
      }
      c.restore();
    }
    if(g.ruin){
      for(let j=0;j<g.ruin+2;j++){
        let x=g.area*Rush.space+158+(j*333)%930,y=448+(j*131)%178;
        for(let k=0;k<7;k++){
          const dx=(k%2?1:-1)*18+15,dy=8*Math.sin(k*23+j);
          line(x,y,x+dx,y+dy,ink,5);line(x,y,x+dx,y+dy,"#ff5473",1.6);x+=dx;y+=dy;
        }
      }
    }
    for(const h of g.hazards)danger(h);
    for(const e of g.enemies)if(e.wind&&!e.freeze)warning(e);
    animateFX(true);
    const objects=[...g.enemies,...g.players,...g.props,...g.drops,...g.bullets].sort((a,b)=>a.y-b.y);
    for(const o of objects){
      if(o.v!=null)bullet(o);
      else if(o.item!=null){
        if(o.ttl<100&&o.ttl%10<4)continue;
        const y=o.y-o.z-35+Math.sin(time*.1)*5;
        shadow(o.x,o.y,28);glow(o.x,y,63,yellow,.42);
        if(o.item>=13)sheet("districts",o.item-5,o.x,y,76);
        else if(o.item>=8)sheet("armory",o.item===8?10:o.item-9,o.x,y,72);
        else item(o.item,o.x,y,60);
      }else if(o.type!=null){
        shadow(o.x,o.y,o.size*.63);
        const mid=o.y-o.size*.46;
        if(o.type===3||o.vault){
          sheet("districts",o.vault?7:g.level,o.x,mid,o.size);
          star(o.x+o.size*.34,mid-o.size*.36,6+4*Math.sin(time*.13+o.x),yellow,4,.35,ink,1);
        }else if(o.type===2)sheet("armory",11,o.x,mid,o.size);
        else item(o.type,o.x,mid,o.size);
      }else{
        const lerp=(a,b)=>a==null||Math.abs(a-b)>62?b:a+(b-a)*blend;
        c.save();c.translate(lerp(o.px,o.x)-o.x,lerp(o.py,o.y)-o.y-lerp(o.pz,o.z)+o.z);
        actor(o,g);c.restore();
      }
    }
    if(g.mods[12])supportDrone(g);
    animateFX(false);
    if(g.duo&&!g.finish)for(const a of g.players)if(!a.dead){
      const mate=g.players[1-a.seat],col=a.seat?blue:yellow;
      const close=Math.abs(mate.x-a.x)<120&&!mate.dead;
      const dx=close?(Math.sign(a.x-mate.x)||(a.seat?1:-1))*34:0;
      const tx=a.x+dx,ty=Math.max(201,a.y-a.z-a.size*Rush.scale(a)-25);
      poly([tx-10,ty+10,tx+10,ty+10,a.x,ty+29],col,ink,3);
      plate(tx,ty,47,26,col,ink,3,4);
      label(a.seat?"2P":"1P",tx,ty,22,ink);
    }
    c.restore();c.restore();

    if(g.p.hp<g.p.max*.23&&g.p.hp>0){
      rect(0,0,W,H,gradient(0,H,"#ff000047","#ff000000","#ff000038"));
    }
    hud(g);
    if(execution)finishPanel();
    else{
      banner();
      if(g.players.some(p=>p.burst))burst(g);
    }
    if(radio&&radio.age>=0&&g.mode==="fight"){
      c.save();c.globalAlpha=clamp(Math.min((radio.age+1)/8,(194-radio.age)/15),0,1);
      transmission(radio.line,radio.name,radio.col,633);c.restore();
    }
  }
  function modal(title,sub,accent){
    rect(0,0,W,H,"#08031cba");
    const x=W*.5,y=H*.5;
    c.save();c.translate(x,y);
    const w=portrait?692:776;
    plate(0,8,w,492,ink,ink,9,24);plate(0,0,w,492,gradient(-245,490,"#292354","#16122c"),ink,7,24);
    plate(0,0,w-15,477,null,"#695d9c",2,24);
    c.restore();
    c.save();c.translate(x,y-237);c.rotate(-.045);
    plate(0,6,508,84,ink,ink,6);plate(0,0,508,84,accent,ink,6);
    label(title,0,-1,60,ink,0,"center",458);c.restore();
    label(sub,x,y-151,28,white,0,"center",624);
  }
  function help(paused){
    const x=W/2,y=H/2;
    const extra=ui.guidePage;
    modal(paused?"PAUSED":"HOW TO PLAY","",yellow);
    languageButton(x+237,y-155,126);
    badgeButton("page",["COMBO LIST  >","FIELD GUIDE  >","STATUS  >","<  MOVE LIST"][extra],x,y-155,248);
    if(extra===3){
      const descriptions=["Damage over time","Less power","More power","Fire damage","Cannot move","Interrupts","Poor aim","Move slowly","Move faster"];
      states.forEach((id,j)=>{
        const xx=x+(j%3-1)*208,yy=y-83+Math.floor(j/3)*62;
        plate(xx,yy,198,55,"#110d27",null,0,4);seal(id,xx-72,yy,17);
        label(id.toUpperCase(),xx-45,yy-10,22,tones[id],0,"left",136);
        label(descriptions[j],xx-45,yy+12,19,white,0,"left",134);
      });
      const a=ui.pad?["LT","RT"]:ui.touch?[tr("PARRY"),tr("SPECIAL")]:ui.partner!=null?["F / [","U / ]"]:["F","U"];
      label(a[0]+"   "+tr("PARRY JUST BEFORE IMPACT"),x,y+97,24,blue,0,"center",595);
      const id=ui.game?.p.hero??ui.pick;
      label(a[1]+"   "+tr(Rush.specials[id])+"    /    "+tr(Encore.trials[id]),x,y+134,22,yellow,0,"center",609);
    }else if(extra===1){
      const one=ui.pad?"X":ui.touch?tr("HIT"):"H",step=ui.pad?"LB":ui.touch?tr("COMBO"):"J";
      for(let i=0;i<4;i++){
        const row=Legends.arts[i],yy=y-92+i*57;
        plate(x,yy,614,51,i%2?ink:"#322754",null,0,5);
        label(one+" × "+(i+1)+"   "+step+" × "+row[2].length,x-214,yy,24,yellow,1,"center",170);
        label(row[0].toUpperCase(),x-102,yy-11,23,blue,0,"left",380);
        label(row[1],x-102,yy+12,20,white,0,"left",390,.04);
      }
      const id=ui.game?.p.hero??ui.pick;
      label("LV 6   /   "+tr(Legends.names[id].toUpperCase())+"    "+tr(Legends.signatures[id]),x,y+137,23,yellow,1,"center",605);
    }else if(extra===2){
      const perks=[
        ["RIPTIDE","A last-second dash hits nearby rivals."],
        ["VOLT","Counter to shock the pack. Nova freezes it."],
        ["CASES","Break them for weapons, shield, haste or fury."],
        ["GUARDS","Launch them, hit from behind or use gear."],
        ["MEDICS","Take them out before they heal the squad."],
        ["LEVEL 3","End a three-hit chain with a ranged wave."],
        ["AIR CHAIN","Tap hit again after an uppercut to follow up."],
        ["TAG HITS","Hit the same rival together for bonus damage."]
      ];
      for(let i=0;i<perks.length;i++){
        const yy=y-103+i*29;
        label(perks[i][0],x-287,yy,23,yellow,0,"left",102);
        label(perks[i][1],x-158,yy,24,white,0,"left",457,.06);
      }
      const effect={"Double time":"Rivals move 60% faster","Glass cannon":"Both sides deal 70% more damage",
        Overcharge:"Double Rush charge",Crossfire:"Jump the laser lanes",Ironclad:"Rivals gain 40% more HP"};
      label(ui.game?.survival?effect[ui.game.modifier].toUpperCase():ui.game?.goal?"Finish the goal and clear the stage for a medal.":"CLEAR ALL SEVEN STAGES TO UNLOCK BOSS RUSH",x,y+139,21,blue,0,"center",635);
    }else{
    const binds=ui.partner!=null?["WASD / ↑","H / 7","J / 8","K / 9","L / 0","I / -","O / ="]:ui.touch?["STICK","HIT","COMBO","JUMP","DASH","GEAR","RUSH"]:ui.pad?["STICK","X","LB","A","B","RB","Y"]:["WASD","H","J","K","L","I","O"];
    const keys=binds.map((b,i)=>[b,["Move left, right and between lanes","Tap one to four times to pick a combo.","Tap once per move. The last tap finishes the combo.","Jump · Attack in the air to kick","Dash · Hit while dashing to ram","Use weapon · Cases can swap it for a stage","At full charge, use your special"][i]]);
    keys.forEach(([key,desc],i)=>{
      const h=y-106+i*32;
      keycap(key,x-225,h,94);label(desc,x-145,h,25,white,0,"left",451,.06);
    });
    label("UP + HIT   /   UPPERCUT      DOWN + HIT   /   SPIN",x,y+119,22,blue,0,"center",629);
    label(ui.partner!=null?"HOLD COMBO TO REVIVE  /  BOTH FULL FOR DOUBLE RUSH":"AIR + DOWN + HIT   /   SLAM      LAST-SECOND DASH   /   COUNTER",x,y+144,20,blue,0,"center",629);
    }
    if(paused){
      action("exit","QUIT RUN",x-165,y+202,251,60,false);
      action("resume","RESUME",x+129,y+202,287,60);
    }else action("back","GOT IT",x,y+202,290,59);
  }
  function report(g){
    const r=g.report,x=W/2;
    const fields=[["STYLE",g.grade],["TIME",Math.floor(r.seconds/60)+":"+String(r.seconds%60).padStart(2,"0")],
      ["HITS TAKEN",r.hits],["COMBO",r.best],["PERFECT DODGES",r.dodges],["PARRIES",r.parries]];
    plate(x,657,976,69,ink,"#684dae",3,11);
    fields.forEach(([name,value],i)=>{
      const xx=x+(i-2.5)*156;
      if(i)line(xx-78,635,xx-82,680,"#453960",2);
      label(name,xx,644,19,blue,0,"center",141);
      label(value,xx,672,i?29:36,i?white:yellow,1);
    });
    const bonus=r.awards.map(([id,title])=>tr(heroes[id].name)+"  +  "+tr(title));
    if(r.unlock)bonus.unshift(tr("CATHEDRAL OPEN"));
    if(bonus.length){
      plate(x,72,695,27,ink,yellow,2,4);
      label(bonus.join("    /    "),x,72,20,yellow,0,"center",670);
    }
  }
  function result(g){
    const x=W*.5,y=H*.5;
    if(g.mode==="upgrade"){
      modal(g.survival?"ROUND CLEAR":"STAGE CLEAR",tr("PICK A BOOST   /   HP REFILLED   /   +{0} COINS THIS RUN",g.earned),yellow);
      g.offers.forEach((id,i)=>{
        const u=upgrades[id];
        const dx=x+(i-1)*214;
        const hot=target("boost"+i,u.title,dx,y,191,225)||ui.boost===i;
        plate(dx, y+18,190,215,hot?"#423255":slate,hot?yellow:ink,5);
        if(id<3)item(u.sprite,dx,y-19,100);else sheet("armory",u.sprite,dx,y-19,100);
        label(u.title.toUpperCase(),dx,y+54,28,hot?yellow:white,3,"center",180);
        label(u.detail,dx,y+90,22,blue,0,"center",177);
      });
      action("next",g.survival?"NEXT ROUND":"NEXT STAGE",x,y+192,369,68);
    }else{
      const win=g.mode==="win";
      modal(g.daily&&win?"DAILY CLEAR":win?"ON THE AIR!":"GAME OVER",g.daily?tr("BEST")+"  "+g.profile.dailyBest+"   /   "+tr("BONUS")+"  +"+g.prize:g.survival?tr("ROUND  {0}   /   BEST CLEARED  {1}",g.round,g.profile.record):win?"THE CITY IS BACK ON THE AIR":tr(g.stage.name.toUpperCase())+"   /   "+tr("STAGE 0{0}",g.level+1),win?yellow:pink);
      sheet(g.stats.sheet,win?11:9,x-166,y+5,246);
      label("SCORE",x+38,y-77,24,blue,0,"left");
      label(String(g.score).padStart(7,"0"),x+38,y-27,62,yellow,6,"left");
      label(tr("{0} K.O.   /   {1} HIT COMBO",g.ko,g.bestCombo),x+35,y+33,27,white,0,"left",310);
      item(4,x+57,y+90,44);label("+"+g.earned+"   /   LV "+g.p.rank,x+86,y+90,27,yellow,0,"left");
      action("exit","ROSTER",x-176,y+190,218,66,false);
      action("again",g.survival||g.daily?"PLAY AGAIN":win?"HARD RUN":"RETRY STAGE",x+123,y+190,341,66);
    }
    report(g);
    if((g.goal||g.gauntlet)&&g.mode!=="lost")transmission((g.secret?Legends.secretLines:Legends.chapters[g.level])[6],"ON AIR",blue,35);
    if(g.goal){
      const earned=g.secret&&g.progress===2&&g.mode==="win"?{coins:g.sanctumPrize}:g.medal;
      const caption=earned?tr("{0}  /  {1} COINS",tr(earned.first?"NEW MEDAL":"BONUS"),earned.coins):
        tr(g.goal[0].toUpperCase())+"   "+g.progress+" / "+g.goal[1];
      const color=earned?yellow:"#bfb4e2";
      label(caption,x,y+141,22,color,2,"center",329);
      if(!g.secret)for(let i=0;i<7;i++){
        const xx=x+(i<4?-290+i*31:205+(i-4)*31);
        star(xx,y+141,g.level===i?14:10,g.profile.medals[i]?yellow:slate,5,.53,i===g.level?white:"#6a628d",1.5);
      }
    }
  }
  function step(g){
    if(hitLens&&++hitLens.age>=hitLens.duration)hitLens=null;
    if(radio&&g?.mode==="fight"&&++radio.age>=194)radio=null;
    if(execution&&++execution.age>=48)execution=null;
    if(toast&&--toast.life<=0)toast=null;
    if(announcement&&++announcement.age>announcement.length)announcement=null;
    for(const f of fx)f.age++;
    fx=fx.filter(f=>f.age<f.length);
    if(!g||reduced.matches||g.hitStop)return;
    for(const p of g.players)if((p.dash||p.atk?.kind==="upper"||p.haste&&p.walking)&&time%3===0)trail(p,g);
    for(const a of g.enemies)if(a.rush&&a.rush%2===0)trail(a,g);
  }
  function draw(state,t,alpha=1){
    if(!state.game&&!state.book&&!state.armory){
      imageFor(state.pick===6?"cathedral":"origin-"+heroes[state.pick].name.toLowerCase());
      if(state.route===8)imageFor("cathedral");
      if(state.partner!=null)imageFor(state.partner===6?"cathedral":"origin-"+heroes[state.partner].name.toLowerCase());
    }
    blend=state.pause||state.game?.mode!=="fight"||state.game?.hitStop?1:alpha;
    caption="";ui=state;time=t;buttons=[];focus=state.focus;hover=state.hover;pressed=state.pressed;
    if(!ui.game){
      if(ui.book)book();else if(ui.armory)armory();else home();
      if(ui.help){buttons=[];help(false)}
    }else{
      if(ui.scene){
        const scene=ui.scene;
        if(scene.kind==="origin")origin(ui.game,scene);
        else if(scene.kind==="entry")entrance(ui.game,scene);
        else duel(ui.game,scene);
      }else if(ui.story)story(ui.game);else arena(ui.game);
      if(ui.pause){buttons=[];help(true)}
      else if(ui.game.mode==="market"){buttons=[];market(ui.game)}
      else if(ui.game.mode!=="fight"){buttons=[];result(ui.game)}
    }
    if(ui.languageOpen)languages();
    return buttons;
  }
  return {load,draw,event,step,resize,caption:()=>caption,size:()=>[W,H]};
})();
