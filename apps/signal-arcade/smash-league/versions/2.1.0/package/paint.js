"use strict";
const Ink=(()=>{
  const {ui:u,tr,name,select,level,stage,human}=Cabinet;
  const {fighters:F,modes:M,tracks:T,threats:H,cards,clamp}=League;
  const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false}),images={};
  const files="inferno ordnance career slime magnet stadium armory blazeposes blaze bunker bursts caldera cataclysm chiefs cities city core districts foe-bass foe-caldera foe-dealer foe-overdrive foe-ronin ink inkposes kumo logo loot nova origin-bunker origin-kumo origin-nova origin-razor origin-riptide origin-volt overdrive print razor rookies strikes surgeposes title volley volt";
  const K='#09071f',Y='#ffdd16',W='#fffef0',C='#44f4ff',P='#fa2759',V='#412884',D='#1c1744',G='#afff18',tau=Math.PI*2,mid='center',L='left',R='right';
  const phase='Phase|穿越|すり抜け';
  const phaseHint='Pass through obstacles for 0.62 s|穿越赛场障碍 0.62 秒|0.62秒間、障害物をすり抜ける';
  const ratings=(n)=>'★'.repeat(n)+'☆'.repeat(3-n);
  const rank=i=>League.starsFor(i,u.records.relay[i]);
  const medalCount=()=>League.relayStars(u.records.relay);
  const gradients=new Map();let t=0;
  const atlases=new Map();
  async function load(){
    await Promise.all(files.split(' ').map(async id=>{let im=new Image();im.src=globalThis.embedded?.[id]||id+'.webp';await im.decode();images[id]=im}));
    await document.fonts.load("56px Blast");
  }
  const save=()=>c.save(),restore=()=>c.restore();
  function grad(y,h,...colors){
    let key=y+'_'+h+colors.join('');if(gradients.has(key))return gradients.get(key);
    const f=c.createLinearGradient(0,y,0,y+h);colors.forEach((col,i)=>f.addColorStop(i/(colors.length-1),col));
    if(gradients.size<320)gradients.set(key,f);return f;
  }
  function paint(color,stroke,weight=3){
    if(color){c.fillStyle=color;c.fill()}
    if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function poly(points,col,outline,width){
    c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();paint(col,outline,width);
  }
  function line(x,y,xx,yy,col,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function oval(x,y,r,h,col,edge,w){c.beginPath();c.ellipse(x,y,Math.max(0,r),Math.max(0,h),0,0,tau);paint(col,edge,w)}
  function ring(x,y,r,col,w){oval(x,y,r,r,null,col,w)}
  function box(x,y,w,h,col,edge=K,k=4,d=9){
    poly([x+d,y,x+w,y,x+w-d,y+h,x,y+h],col,edge,k)
  }
  function txt(label,x,y,size,color=W,align=mid,max=1160,border=0,small=false){
    const s=tr(label),asian=/[^\u0000-\u00ff·×→]/.test(s);
    save();c.translate(x,y);if(!small)c.transform(1,0,-.105,1,0,0);
    const n=asian&&!small?size*.86:size;
    c.font=(small?'800 ':'')+n+'px '+(small||asian?'system-ui,"PingFang SC","Hiragino Sans",sans-serif':'Blast,Impact,sans-serif');
    if(!small&&asian)c.font='900 '+n+'px "PingFang SC","Hiragino Sans",sans-serif';
    c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
    const py=small||asian?0:-size*.015;
    if(border){c.lineWidth=border;c.strokeStyle=K;c.strokeText(s,0,py,max)}
    c.fillStyle=color;c.fillText(s,0,py,max);restore();
  }
  const note=(s,x,y,size=17,col=W,a=mid,max=1050)=>txt(s,x,y,size,col,a,max,0,true);
  const number=n=>String(n).padStart(2,'0');
  function glow(x,y,r,col,alpha=.45){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';rect(x-r,y-r,r*2,r*2,g);restore()
  }
  function fit(id,x,y,w,h,anchor=.5,section=0,n=1){
    const im=images[id],iw=im.width,ih=im.height/n,k=Math.max(w/iw,h/ih);
    c.drawImage(im,(iw-w/k)*anchor,section*ih+(ih-h/k)/2,w/k,h/k,x,y,w,h);
  }
  function scenery(id,x,y,w,h){
    if(id<=2)fit('cities',x,y,w,h,.5,id,3);
    else if(id<=5)fit('cataclysm',x,y,w,h,.5,id-3,3);
    else fit('core',x,y,w,h);
  }
  function tile(sheet,i,x,y,w,h=w,palette=0){
    const key=sheet+'-'+i+'-'+palette;
    if(!atlases.has(key)){
      const im=images[sheet],z=im.width/4,cut=document.createElement('canvas');
      cut.width=cut.height=Math.round(z)-2;
      const b=cut.getContext('2d');
      if(palette)b.filter=palette<3?'hue-rotate('+[0,157,270][palette]+'deg) saturate(1.45)':
        'sepia(.91) saturate(3) hue-rotate('+[0,121,307,232][palette-3]+'deg) brightness(1.12)';
      b.drawImage(im,z*(i%4)+1,z*Math.floor(i/4)+1,z-2,z-2,0,0,z-2,z-2);
      atlases.set(key,cut);
    }
    c.drawImage(atlases.get(key),x-w/2,y-h/2,w,h)
  }
  function sprite(id,frame,x,y,w,dir=1,skin=0,lean=0,h=w){
    const f=F[id];save();c.translate(x,y);c.rotate(lean);c.scale(dir,1);
    const pose=f.row!=null?4*f.row+(frame<4?(frame?1:0):frame===8?3:2):frame;
    if(skin>=3&&w>54){
      const glowColor=League.palettes[skin][2];
      if(w>120)glow(0,0,w*.72,glowColor,.62);
      for(let j=0;j<7;j++){
        const a=j*tau/7+t*(skin%2?1:-1)*.95,d=w*(.48+.04*Math.sin(t*6+j));
        sparkle(Math.cos(a)*d,Math.sin(a)*d,w*.035*(1+.35*Math.sin(j+t*6)),j%3?glowColor:W)
      }
    }
    tile(f.sheet,pose,0,0,w,h,skin);restore()
  }
  function stars(x,y,r,col,n=14,edge=K){
    const a=[];for(let i=0;i<n*2;i++){const l=r*(i%2?.58:.92+Math.sin(i*124.4)*.15),b=i*Math.PI/n;a.push(x+Math.cos(b)*l,y+Math.sin(b)*l)}
    poly(a,col,edge,3);
  }
  function sparkle(x,y,r,col=W){
    poly([x-r,y,x-r*.2,y-r*.2,x,y-r*1.6,x+r*.2,y-r*.2,x+r,y,x+r*.2,y+r*.2,x,y+r*1.6,x-r*.2,y+r*.2],col)
  }
  function rays(x,y,w,col,n=49,rotate=0){
    save();c.translate(x,y);c.rotate(rotate);for(let i=0;i<n;i++){
      c.rotate(tau/n);const d=(.51+.18*Math.sin(i*366.78+t*8))*w;
      poly([d,0,w*1.6,-w*.011,w*1.6,w*.032],col)
    }restore()
  }
  const patterns={};
  function dots(x,y,w,h,col='#ffffff15'){
    if(!patterns[col]){
      const m=document.createElement('canvas');m.width=m.height=12;
      const b=m.getContext('2d');b.fillStyle=col;
      for(let j=0;j<2;j++){b.beginPath();b.arc(3+j*6,3+j*6,1.65,0,tau);b.fill()}
      patterns[col]=c.createPattern(m,'repeat')
    }
    rect(x,y,w,h,patterns[col])
  }
  function zone(id,label,x,y,w,h){
    u.buttons.push({id,label:tr(label),x,y,w,h});
    return u.pressed===id||u.hover===id||u.focus===id;
  }
  function button(id,label,x,y,w,h,col=D,size=26,icon){
    const hover=zone(id,label,x,y,w,h);
    const face=hover?W:col;
    const dark=face===W||face===Y||face===C||face===G;
    const depth=col===Y?'#fe6a00':col===P?'#a80c42':col===C?'#0b9dda':'#17102e';
    const d=Math.min(h/5,11);
    save();if(u.pressed===id)c.translate(0,3);else if(hover)c.translate(0,-2);
    box(x,y+5,w,h,depth,K,5,d);
    box(x,y,w,h,grad(y,h,face===D?'#484179':face,face===Y?'#ffbf12':face===D?'#25224f':face),K,4,d);
    box(x+4,y+4,w-8,h-8,null,dark?'#fff7ac':'#ffffff40',2,d-1);
    if(icon)icon(x+w/2,y+h/2,dark?K:W);
    else if(label==='<'||label==='>'){
      const f=label==='<'?-1:1,m=x+w/2,n=y+h/2;line(m-f*4,n-10,m+f*6,n,dark?K:W,6);line(m+f*6,n,m-f*4,n+10,dark?K:W,6)
    }else txt(label,x+w/2,y+h/2,size,dark?K:W,mid,w-25);
    restore();return hover
  }
  function tag(text,x,y,w,col=Y,size=19){
    box(x,y,w,29,col,K,3,7);txt(text,x+w/2,y+14,size,col===D||col===P?W:K,mid,w-18)
  }
  function audioIcon(x,y,col){
    poly([x-13,y-5,x-8,y-5,x+1,y-12,x+1,y+12,x-8,y+5,x-13,y+5],col);
    if(u.sound||u.music){for(let r of [8,13]){c.beginPath();c.arc(x,y,r,-.82,.82);paint(null,col,3)}}
    else{line(x+5,y-6,x+14,y+6,col,3);line(x+14,y-6,x+5,y+6,col,3)}
  }
  function fullIcon(x,y,col){
    for(const dx of [-1,1])for(const dy of [-1,1]){
      line(x+dx*11,y+dy*4,x+dx*11,y+dy*10,col,3);line(x+dx*4,y+dy*10,x+dx*11,y+dy*10,col,3)
    }
  }
  function menu(){
    const id=select(),f=F[id],track=T[stage()],r=u.records;
    const entry=u.motion?Math.exp(-Math.max(0,u.clock-u.selectTime)*10):0;
    rect(0,0,1280,720,K);
    const zoom=Math.sin(t*.61)*9+entry*24;
    save();rect(0,0,711,720,f.tint);
    const offset=[116,134,143,122,0,76,0,53,126,62,161,124][id];
    if(offset){
      // A reflected bleed under the masthead keeps every fighter's eyes clear.
      save();c.translate(0,offset);c.scale(1,-1);
      fit(f.art,-9-zoom,0,708+zoom,752+zoom,.94);restore()
    }
    fit(f.art,-9-zoom,offset,708+zoom,752+zoom,.94);
    if(u.palette){
      rect(0,0,706,720,'#180a3588');glow(297,363,340,f.tint,.9);
      stars(301,366,275,'#ffffff39',23,'#ffe75291');
      sprite(id,(t%5>4.39?7:1),315,367+Math.sin(t*3)*7,421+entry*62,1,u.palette,Math.sin(t*4)*.024);
    }
    rect(0,0,690,720,grad(0,720,'#090021ae','#16062100','#09051b1a','#07031be9'));
    rays(320,355,540,'#fff7b92b',38,t*.02);
    for(let i=0;i<46;i++){
      const a=(i*97+t*(9+i%5*14))%695,b=710-((i*73+t*(39+i%4*16))%722);
      if(i%6===0)sparkle(a,b,4+3*Math.sin(t*4+i),'#ffffbc');
      else line(a,b,a-4-i%6,b+3,'#ffbc65a3',1+i%3)
    }
    restore();
    // Slanted second page and double-ink spine.
    poly([682,0,1280,0,1280,720,553,720],grad(0,720,'#2f1758','#221850','#121534'),K,14);
    dots(684,0,600,720);
    for(let j=0;j<7;j++)line(720+j*94,0,610+j*94,720,'#ffffff06',30);
    line(675,0,546,720,W,5);line(687,0,558,720,'#f8385d',8);
    c.drawImage(images.logo,180,4,224,74);
    c.drawImage(images.title,28-35*entry,42,573,179);
    sparkle(336,111,8+7*Math.sin(t*4));
    box(26,471,186,37,C);
    txt('★  '+(u.mode===1&&u.slot?'2P':'1P')+'   /   '+number(id+1),116,490,24,K);
    const hover=zone('skin','Switch palette|切换配色|カラー変更',250,472,271,34);
    tag(League.palettes[u.palette][0],249,476,145,hover?W:Y);
    const available=League.paletteCount(r.relay);
    for(let j=0;j<available;j++)oval(406+j*16,490,8,8,League.palettes[j][2]||f.tint,j===u.palette?W:K,2);
    txt(f.name,29-entry*120,544,82,W,L,493,13);
    box(18,590,515,104,'#0d0b27ee',K,5,17);
    box(23,592,505,96,null,f.tint,2,16);
    tile('volley',[10,5,2,9,11,12,15,6,13,14,7,1][id],80,639,78);
    txt(u.mode===6?phase:f.move,132,621,29,Y,L,283);
    tag('L   '+tr('Moves|招式|技表'),412,604,104,C,18);zone('moves','Moves|招式|技表',18,590,515,104);
    note(u.mode===6?phaseHint:f.hint,132,660,19,W,L,368);
    button('records','Records|战绩|戦績',691,23,113,45,D,21);
    button('help','How to play|玩法|遊び方',813,23,123,45,D,20);
    button('gallery','Comic|漫画|コミック',946,23,104,45,P,20);
    button('lang',['EN','中文','日本語'][u.lang],1060,23,78,45,D,21);
    button('sound','Audio|声音|音声',1147,23,52,45,D,22,audioIcon);
    button('full','Full screen|全屏|全画面',1209,23,52,45,D,20,fullIcon);
    button('prev-mode','<',694,105,56,65,P);
    const modeHover=zone('modes','Modes|比赛模式|モード',763,95,408,81);
    box(763,97,416,79,modeHover?W:Y,K,5,14);
    txt(M[u.mode][0],970,136,45,K,mid,375);
    button('next-mode','>',1190,105,56,65,P);
    for(let i=0;i<M.length;i++)box(875+28*i,181,22,6,i===u.mode?Y:'#716898',null,0,2);
    note(M[u.mode][1],962,207,17,W,mid,570);
    txt('Pick your monster|选择你的怪兽|モンスター選択',667,254,29,W,L,243,4);
    if(u.mode===0||u.mode===4||u.mode===5){
      button('relay',M[6][0],930,231,146,37,C,19);
      sparkle(934,231,6+Math.sin(t*5)*3,Y)
    }else if(u.mode===6){
      const reward=League.palettes[available];
      if(reward)txt('★ '+reward[1]+'   →  '+tr(reward[0]),922,255,18,C,L,180);
      tag('★  '+medalCount()+'  /  48',1108,239,122,Y,22);
    }
    if(u.mode===1||u.mode===2){
      for(let i=0;i<(u.mode===1?2:3);i++){
        const slot=u.mode===1?(i?u.rival:u.hero):u.team[i];
        button('slot'+i,(i+1)+(u.mode===1?'P ':' · ')+name(slot),934+103*i,231,99,38,u.slot===i?C:D,19)
      }
    }else if(u.mode<4)button('level',level(),1091,231,145,37,D,20);
    for(let i=0;i<12;i++){
      const a=F[i],x=663+i%6*97-Math.floor(i/6)*13,y=282+Math.floor(i/6)*93,w=90,h=83;
      const hov=zone('hero'+i,a.name,x,y,w,h),active=id===i;
      save();c.translate(x+w/2,y+h/2);
      if(active||hov){const scale=1.045+(active?.02*Math.sin(t*6):0);c.scale(scale,scale)}
      box(-45,-38,w,h,K);
      box(-45,-42,w,h,grad(-42,80,'#171630',a.tint),K,4);
      save();box(-44,-41,w-2,h-1,null,null);c.clip();
      rect(-48,-44,97,87,a.tint+'86');dots(-46,-43,96,90,'#17113040');
      sprite(i,hov||active?7:1,-1,i===9?-3:11,102,1,active?u.palette:0);
      restore();
      box(-45,-42,w,h,null,active?Y:hov?W:'#ad9bea',active||hov?5:2);
      if(active)tag(u.mode===1&&u.slot?'2P':'1P',-52,-48,47,Y,20);
      restore()
    }
    if(u.mode===0||u.mode===4)tile('districts',u.mode===0?7:9,662,526,63);else button('prev-map','<',636,489,51,74,D);
    const arenaHot=zone('maps',u.mode===0?'Tour map|赛程|ツアーマップ':'Arenas|赛场|アリーナ',700,481,469,86);
    save();box(702,481,469,89,D,K,5,13);c.clip();scenery(track.bg,701,478,475,100);rect(701,480,476,96,'#0b062962');restore();
    box(702,481,469,89,null,arenaHot?Y:'#897bbd',3,13);
    tag(u.mode===6?'Route|路线|コース':u.mode===3?'Boss|首领|ボス':u.mode===0?'Tour map|赛程|ツアー':'Arena|赛场|アリーナ',719,470,104,track.boss&&u.mode!==4&&u.mode!==6?P:C);
    txt(number(track.id+1)+'   '+(u.mode===3?name(track.foe):tr(track.name)),725,532,31,W,L,310,7);
    if(u.mode===6){
      tag(ratings(rank(stage())),1040,521,112,Y,21);
      txt(tr('Par|目标|目標')+' '+League.relays[stage()].par,1096,502,20,W,mid,115,4);
    }else tag(H[track.risk],1040,521,112,D,17);
    if(u.mode===0||u.mode===4){
      const data=u.mode===4?(u.records.daily===League.daily()?'✓':'3×'):(stage()+1)+'/16';
      txt(data,1210,527,27,Y,mid,67,4)
    }else button('next-map','>',1184,489,53,74,D);
    const start=u.mode===0&&r.run?r.run.pending?'Pick a power|领取进化|進化を選ぶ':'Continue tour|继续巡回赛|ツアー再開':'Launch!|开赛！|スタート！';
    button('career','C    '+tr(proTitle),609,604,282,77,C,36);
    button('start',start,905,604,330,77,Y,39);
    tag(r.pro?'S'+number(r.pro.season)+'   '+Math.min(18,r.pro.step+1)+'/18':'NEW',631,587,98,P,16);
  }

  const floors=new Map();
  function floor(s){
    const id=s.track.bg,tint=['#51cfe6','#f46eff','#fa803c','#29d7ff','#ff3aa9','#ff4327','#bb55ff'][id];
    if(!floors.has(id)){
      save();c.drawImage(images.stadium,0,31,1280,660);
      const col=['#29627e','#522872','#67363b','#183878','#50225f','#782339','#3e2875'][id];
      rect(55,117,1170,489,grad(105,510,'#0d0c26',col,'#100e27'));
      save();c.globalAlpha=.25;scenery(id,56,120,1168,480);restore();
      rect(55,117,1170,489,'#1012306e');
      for(let j=0;j<5;j++)for(let i=-1;i<=9;i++){
        const x=255+i*96.25,y=178+j*91;
        rect(x-39,y-34,78,70,'#ffffff18');rect(x-37,y-32,74,66,'#100f2d69');
        for(let k=0;k<3;k++){rect(x-28+k*21,y+43,11,2,'#bcdaff4b');rect(x+47,y-26+k*21,2,10,'#bcdaff35')}
        if(i===-1||i===9)for(let k=0;k<6;k++)rect(x-17+k*7,y-48,4,11,'#fffbb26b');
      }
      dots(55,120,1170,480,'#1612264d');
      save();c.globalAlpha=.14;ring(640,360,162,W,8);ring(640,360,150,W,3);
      c.translate(640,360);c.rotate(-.11);c.drawImage(images.logo,-184,-64,368,128);restore();
      line(640,123,640,598,'#ffecc44f',3);
      for(let [x,d] of [[55,1],[1225,-1]]){
        const ink=d===1?C:P;
        line(x,117,x,603,K,11);line(x,117,x,603,ink,5);
        for(let j=0;j<3;j++){
          const xx=x+d*(32+j*18);
          poly([xx,322,xx+18*d,360,xx,398,xx+9*d,398,xx+28*d,360,xx+9*d,322],ink+'69');
        }
      }
      for(let y of [116,605]){
        line(48,y,1232,y,K,19);line(53,y,1227,y,tint,7);line(53,y,1227,y,W,2);
        for(let i=0;i<36;i++)if(i%6<2){const x=73+i*32;poly([x,y-7,x+19,y-7,x+10,y+7,x-9,y+7],Y,K,2)}
      }
      restore();
      const bak=document.createElement('canvas');bak.width=1280;bak.height=720;bak.getContext('2d').drawImage(canvas,0,0);floors.set(id,bak);
    }
    c.drawImage(floors.get(id),0,0);
    // The stands follow the crowd meter. Blinking pennants never cover the shot.
    for(let j=0;j<9;j++){
      const y=143+j*52;
      for(const dir of [0,1]){
        const x=dir?1232:0,d=1+Math.sin(t*6+j*7)*.8;
        const m=u.motion?Math.sin(t*6+j*7)*(s.streak>=5?5:2):0;
        c.drawImage(floors.get(id),x,y,48,51,x,y+m,48,51-m);
        if(s.streak>=3)glow(x+24,y+28,57,j%2?Y:C,.18*d);
      }
    }
    for(let i=0;i<6;i++){const x=((i*306+t*225)%1250);glow(x,i%2?116:604,54,tint,.63)}
    if(s.ice>0){
      save();c.globalAlpha=.68*Math.min(1,s.ice*2);
      rect(56,119,1168,482,'#13ccee48');
      for(let i=0;i<10;i++){
        const x=121+i*114;
        tile('strikes',10,x,571,129,86);
        save();c.translate(x,153);c.rotate(Math.PI);tile('strikes',10,0,0,128,81);restore()
      }
      restore()
    }
  }
  function route(s,player){
    const lit=s.rings[s.gate];
    for(let i=1;i<s.rings.length;i++){
      const a=s.rings[i-1],b=s.rings[i],active=i===s.gate;
      if(i<s.gate)continue;
      save();c.setLineDash([10,11]);c.lineDashOffset=-t*(active?70:24);
      line(a.x,a.y,b.x,b.y,active?'#40fff4b8':'#b5acff6e',active?5:3);restore()
    }
    s.rings.forEach((r,i)=>{
      const {x,y}=r;
      if(i<s.gate){
        oval(x,y,17,17,'#053747bd',C,2);line(x-9,y,x-3,y+7,C,3);line(x-3,y+7,x+9,y-7,C,3);return;
      }
      const active=r===lit,finish=i===s.rings.length-1;
      const color=active?Y:finish?'#ff82bb':C,rad=active?39:28;
      save();c.translate(x,y);
      if(active){
        glow(0,0,83,color,.45);ring(0,0,47+Math.sin(t*8)*5,color,2);
        save();c.rotate(t*1.8);
        for(let j=0;j<4;j++){
          poly([-8,-52,0,-41,8,-52],color,K,2);c.rotate(tau/4)
        }
        restore()
      }
      oval(0,0,rad,rad,'#150c36d0',K,8);
      ring(0,0,rad,color,active?6:4);
      ring(0,0,rad-6,color+'93',1.5);
      txt(i+1,0,1,active?39:29,color,mid,48,3);
      restore()
    });
    if(lit&&s.phase==='flight'&&s.boost){
      const a=Math.atan2(lit.y-player.y,lit.x-player.x);
      save();c.translate(player.x,player.y);c.rotate(a);
      poly([47,-10,65,0,47,10,51,0],Y,K,3);restore()
    }
  }
  const fx=Ringside.create({c,u,images,K,Y,W,C,P,D,G,F,M,H,save,restore,rect,line,oval,poly,box,dots,rays,glow,tile,sprite,txt,note,tr,tag,zone,button,number,name,human,sparkle,grad,fit});
  function arena(s,replay){
    const player=s.people[s.active],idle=s.phase==='ready',who=F[player.id];
    const list=replay?s.visual:u.fx,stamp=replay?s.stamp:u.time;
    const batch=Ringside.group(list,stamp);
    fx.time(u.motion?(replay?stamp:t):0);
    floor(s);
    save();
    const ko=list.find(e=>e.kind==='ko'&&stamp-e.at<.68);
    if(ko&&u.motion){
      const q=1+.115*Math.sin((stamp-ko.at)/.68*Math.PI);
      c.translate(ko.x*(1-q),ko.y*(1-q));c.scale(q,q);
      rays(ko.x,ko.y,636,'#ffefd961',53,t*.046)
    }
    if(!replay&&u.motion&&u.kick>0)c.translate(Math.sin(t*97)*u.kick*3,Math.cos(t*108)*u.kick*2.2);
    c.beginPath();c.rect(0,98,1280,518);c.clip();
    fx.ground(s);
    if(!s.hazard||s.track.risk===2)fx.hazard(s);
    for(const b of s.lots){
      if(!b.alive)continue;
      const z=b.r*2*(b.solid?1.18:1.04),x=b.x,y=b.y;
      oval(x+3,y+22,z*.54,16,'#05031fa8');
      if(b.k===9||b.k===8||b.k===10||b.k===11){
        glow(x,y,z*.84,b.k===11?Y:b.k===8?C:'#fe3261',.49+.19*Math.sin(t*6+x));
        if(b.k===11)sparkle(x-22,y-24,7+Math.cos(t*7)*2,Y)
      }
      const jump=b.hit>0?Math.sin(b.hit*17)*4:0;
      tile('city',b.k,x,y-5+jump,z,z+(.1+b.hit)*z);
      if([4,5,15].includes(b.k))sparkle(x+16,y-23,5+4*Math.cos(t*8+x),'#fffb99');
      if(b.k===11)tag('★',x-18,y-46,38,Y,21)
    }
    for(const b of s.mines)fx.mine(b);
    if(!idle){
      fx.wake(s,player,replay?s.trail:u.trail)
    }else if(!replay){
      const key=u.aim+':'+u.power;
      if(u.guide?.key!==key)u.guide={key,dots:Arena.guide(s,u.aim,u.power)};
      const color=human()?(s.side?P:Y):P;
      const dots=u.guide.dots;
      fx.aim(player,dots,color);
    }
    if(s.rings)route(s,player);
    if(s.hazard&&s.track.risk!==2)fx.hazard(s);
    fx.arcs(batch.arcs,stamp);
    fx.impacts(s,batch.impacts,stamp);
    for(const q of s.bolts)fx.volley(s,q);
    for(let p of s.people){
      if(p.hp<=0)continue;
      const a=F[p.id],ds=Arena.speed(p),active=p===player,col=p.side?P:C;
      const x=p.x,y=p.y,r=p.r;
      fx.base(s,p);
      const f=p.hurt>0?8:p.guard>0?5:p.counter>0?6:ds>155?7:active&&s.phase==='flight'?10:p.hp<p.max*.33?9:Math.sin(t*4+p.id)>.6?1:0;
      const scale=(2.34+(active?.17:0))*(p.hurt>0?1.04:1),bob=u.motion?Math.sin(t*4+p.id)*2.3:0;
      sprite(p.id,f,x,y-6+bob,r*scale,p.face,p.side?0:u.palette,clamp(p.vx/8400,-.19,.19),r*scale-bob);
      fx.accent(s,p);
      if(active&&idle){
        const k=y<208?y+r+27:y-r-36+Math.sin(t*6)*2;
        tag(human()?p.side?'2P':'1P':'CPU',x-29,k-12,58,p.side?P:Y,19);
      }
    }
    const reserved=[];
    const inset=s.mode===2?228:0;
    if(!replay&&u.rip&&u.clock-u.rip.start<u.rip.dur)reserved.push({x:u.rip.right?1064-inset:216+inset,y:157,w:432,h:95});
    if(!replay&&u.callout?.until>u.time)reserved.push({x:u.callout.right?1064-inset:216+inset,y:157,w:432,h:74});
    fx.floats(s,batch,stamp,reserved);restore();
    if(replay==='still')return;
    if(replay){
      rect(0,0,1280,102,K);tag('● REPLAY',54,34,157,P,22);c.drawImage(images.title,493,4,294,98);
      rect(0,613,1280,110,K);rect(0,613,1280*(u.playhead/u.highlight.frames.length),5,Y);
      button('return','Back|返回|戻る',1012,642,211,54,Y);
      txt('Slow motion|慢动作回放|スロー再生',53,668,34,W,L,510);
      return
    }
    hud(s);
    if(s.sponsor&&idle&&human()){
      const {n,prize}=s.sponsor;
      tag((s.paid?'✓  ':'★  ')+tr(Circuit.sponsorNames[n])+'    +'+prize,492,101,296,s.paid?G:Y,19);
    }
    if(u.intro>0)intro(s);
    else if(u.scene==='match')ribbon(inset);
  }
  function portrait(unit,side){
    const col=side?P:C,hot=unit.hp<=unit.max*.3;
    const x=side?1176:0;
    save();c.translate(x,0);
    if(side){c.translate(104,0);c.scale(-1,1)}
    const shape=[-8,0,117,0,93,102,-8,102];
    save();poly(shape,hot?'#bd123a':side?'#8b1642':'#176696');c.clip();
    rays(39,53,95,'#ffed9044',17,t*.07);
    dots(-8,0,132,114,'#0b063d41');glow(49,54,69,col,.38);
    sprite(unit.id,unit.hurt>0?8:hot?9:1,50,59,123,1,side?0:u.palette);
    restore();
    line(118,-6,92,101,K,8);line(118,-6,92,101,col,3.5);
    restore();
    if(unit.enraged)tag('II',1194,72,67,P,21)
  }
  function life(s,side){
    const team=s.people.filter(p=>p.side===side),current=s.people[s.active],unit=team.includes(current)?current:team.find(p=>p.hp>0)||team[0];
    const hp=team.reduce((a,p)=>a+p.hp,0),max=team.reduce((a,p)=>a+p.max,0),ratio=clamp(hp/max,0,1);
    const col=side?P:C,low=hp&&ratio<=.3,ink=low?'#ffad22':col,full=s.meter[side]>=100;
    const edge=side?1165:115,sign=side?-1:1;
    save();if(side){c.translate(1280,0);c.scale(-1,1)}
    // Layered health meter, with a trailing flash for recently lost HP.
    box(102,37,391,37,K,ink,2,9);
    save();box(104,40,385,31,null,null,0,8);c.clip();
    const lost=u.fx.reduce((n,e)=>e.kind==='hit'&&s.people[e.target]?.side===side?n+e.v*clamp(1-(u.time-e.at)/.74,0,1):n,0);
    rect(103,39,392,36,'#291636');
    if(lost>0)rect(103,39,386*clamp((hp+lost)/max,0,1),36,'#fffabd');
    if(ratio>0){
      const x=107+ratio*382;
      rect(105,39,ratio*385,36,grad(40,31,W,ink,ink,low?'#af251d':side?'#c31960':'#0565bd'));
      rect(106,43,ratio*383,6,'#ffffff4d');
      for(let i=1;i<16;i++)line(111+i*23.6,39,103+i*23.6,72,'#0c143d59',i%4===0?3:1.4);
      if(u.motion)glow(x-4,49,25,ink,.42);
      if(low&&u.motion)rect(104,39,ratio*384,35,'#fff3af'+(42+Math.floor(Math.cos(t*10)*22)).toString(16));
    }
    restore();
    const en=s.meter[side];
    if(s.mode!==4){
      box(103,79,375,13,K,'#70659d',1.5,4);
      save();box(106,80,371,10,null,null,0,3);c.clip();
      if(en>0){
        rect(104,79,3.74*en,14,grad(80,11,full?'#fffcc5':'#ddceff',full?Y:'#9a59fd',full?'#ff6410':'#7036da'));
        for(let i=1;i<10;i++)line(106+37*i,82,103+37*i,91,K,2);
        if(full){
          const x=106+(t*371)%420;
          poly([x,75,x+12,75,x-1,95,x-13,95],W)
        }
      }
      restore()
    }
    restore();
    portrait(unit,side);
    const label=team.length>1?team.filter(p=>p.hp).length+' / 3   '+name(unit.id):name(unit.id);
    txt(label,edge+sign*8,19,28,W,side?R:L,211,4);
    if(s.mode!==4){
      const bonus=s.stored[side],en=(bonus?'+'+bonus+'   ':'')+Math.floor(s.meter[side])+'%';
      tile('loot',7,edge+sign*264,18,29);
      txt(en,edge+sign*284,20,21,full?Y:'#e2ceff',side?R:L,84,4)
    }
    if(unit.shield){
      tile('loot',6,edge+sign*311,54,30);
      txt('+'+unit.shield,edge+sign*348,55,18,Y,mid,44,4)
    }
    txt(hp+' / '+max,edge+sign*181,56,23,W,mid,145,5)
  }
  // A single action deck owns the keyboard legend and the hit target.
  function action(id,key,label,x,y,w,h,col,enabled,icon=null,meter=0,armed=false){
    const title=(key?key+'  ':'')+tr(label),hot=enabled&&zone(id,title,x,y,w,h);
    const face=hot?W:enabled?col:armed?G:'#30254c',light=face===C||face===Y||face===G||face===W;
    const tone=light?K:enabled?W:'#bbb1d2';
    const small=w<148||h<50;
    save();if(hot)c.translate(0,u.pressed===id?3:-2);
    box(x,y+5,w,h,face===Y?'#dc5910':face===C?'#147db3':face===P?'#a51647':D,K,4,11);
    box(x,y,w,h,face,K,3,11);
    save();box(x+2,y+2,w-4,h-4,null,null,0,10);c.clip();
    if(enabled){
      poly([x,y,x+w,y,x+w,y+h*.14,x,y+h*.59],'#ffffff42');
      poly([x,y+h,x+w,y+h*.71,x+w,y+h],'#21123522');
      dots(x+w*.68,y+6,w*.35,h,'#2a09211a')
    }
    if(meter>0){
      rect(x,y+h-8,w,8,'#110a35bc');
      rect(x,y+h-8,w*meter,8,id==='awaken'?'#e549a4':'#c1ff30');
      rect(x,y+h-8,w*meter,2,W)
    }
    restore();
    const left=x+(small?29:31),base=y+h*.5-(meter>0?2:0);
    if(key){
      const keyH=small?26:31;
      box(left-15,base-keyH/2,32,keyH,K,light?K:'#beb4e3',1.4,5);
      txt(key,left,base+1,small?20:22,enabled?W:'#cec4e1',mid,24)
    }
    const labelX=x+(key?48:16),hasIcon=icon&&w>=182;
    const width=w-(labelX-x)-(hasIcon?54:13);
    txt(label,labelX+width/2,base+1,small?21:w>210?27:24,tone,mid,width);
    if(hasIcon){
      save();if(!enabled)c.globalAlpha=.72;
      if(icon[0]==='volley'){
        box(x+w-54,base-22,44,44,K,K,2,7);c.clip();
        tile(icon[0],icon[1],x+w-32,base,48)
      }else tile(icon[0],icon[1],x+w-33,base,43);
      restore()
    }
    restore()
  }
  function defense(s,couch){
    const q=s.people[s.defender];
    if(!q||s.hazard||s.solo)return;
    const near=Arena.gap(q,s.people[s.active])<305;
    if(!couch){
      const prompt=s.react?s.clutch?'Last stand|绝境反击|背水の陣':s.phase==='ready'?'Queue defense|预判防守|先行入力':near?'Defend now!|现在防守！|今だ！':'Defend once|可防守一次|防御は一度':s.pending?'Ready|已预判|準備完了':'Used|已行动|使用済み';
      tile('loot',6,194,666,62);
      txt(prompt,241,649,28,near?Y:W,L,221);
      note(name(q.id)+'   /   '+Math.floor(s.meter[q.side])+' EN',241,686,17,s.clutch?'#ff92af':C,L,218)
    }
    const w=couch?126:179,h=couch?35:63,y=couch?104:634;
    ['guard','evade','counter'].forEach((id,i)=>{
      const x=(couch?445:689)+i*(w+10),used=s.pending===id||q[id]>0,on=s.react&&(i!==1||s.meter[q.side]>=20);
      const text=tr(['Parry|弹反|弾き','Dodge|闪避|回避','Store|蓄力|蓄積'][i])+(i===1?' −20':'');
      action(id,(couch?'UIP':'HKJ')[i],text,x,y,w,h,[C,W,Y][i],on,null,0,used)
    })
  }
  function offensive(s,p){
    const live=s.bank>0,steer=s.rings&&u.bullet>0,combo=s.chain>0;
    const superMode=!s.rings&&s.mode!==4,team=s.mode===2;
    const move=combo?Arena.routes[p.id][s.chain===1?0:(s.secret||s.streak>=4||s.bank>0||s.awake>0)?2:1]:s.rings?phase:F[p.id].move;
    const x0=team?333:superMode?476:689;
    const moveIcon=[2,8,9,11,10,12,3,7,13,14,9,15,11,8,6][p.id];
    const act=[['boost','H',live?'Perfect|完美|ジャスト':steer?'Turn!|转向！|方向転換':'Boost|冲刺|加速',live?G:steer?Y:C,142,s.boost],['brake','K','Brake|急停|停止',W,131,s.brake],['skill','J',move,combo?G:Y,superMode?243:257,combo||s.skill,['volley',s.rings?7:moveIcon]]];
    if(team)act.push(['team','T','Assist|合击|連携',C,132,s.team]);
    if(superMode)act.push(['awaken','O',s.meter[s.side]>=100?'Awaken!|觉醒！|覚醒！':Math.floor(s.meter[s.side])+' / 100',P,206,s.meter[s.side]>=100&&!s.superUsed,['loot',7]]);
    let x=x0;
    for(const [id,key,n,col,w,on,ico]of act){
      const label=tr(n)+(s[id]>1&&!combo?' ×'+s[id]:'');
      const meter=id==='awaken'?s.meter[s.side]/100:on&&id==='skill'&&combo?s.chainTime/.95:on&&id==='boost'?(live?s.bank/.36:steer?u.bullet/.49:0):0;
      action(id,key,label,x,634,w,63,col,!!on,ico,clamp(meter,0,1));x+=w+12
    }
  }
  function hud(s){
    const p=s.people[s.active],idle=s.phase==='ready',ok=human(),free=ok&&!s.hazard;
    rect(0,0,1280,99,grad(0,100,'#301944','#0e0c26'));dots(0,0,1280,98);
    if(s.rings){
      portrait(s.people[0],0);
      txt(tr('Rings|穿环|リング')+'   '+s.gate+' / '+s.rings.length,129,27,28,W,L,318);
      for(let i=0;i<s.rings.length;i++){
        const x=143+50*i;
        oval(x,65,17,17,i<s.gate?C:K,i===s.gate?Y:C,3);
        txt(i+1,x,66,20,i<s.gate?K:i===s.gate?Y:W)
      }
      txt(tr('Shots left|剩余弹射|残り弾数')+'  '+s.ammo,842,29,30,W,L,233);
      txt(tr('Par|目标弹射|目標')+'  '+s.par,842,66,22,C,L,142);
      txt(ratings(League.starsFor(s.stage,s.turn+1)),1032,65,27,Y,mid,120);
      button('again','↻  R',1127,23,117,51,D,24);
    }else life(s,0);
    if(!s.solo)life(s,1);
    else if(!s.rings){
      const v=s.lots.filter(b=>b.alive&&(s.mode===4?b.k===11:!b.solid)).length;
      tile('city',s.mode===4?11:2,837,51,74);
      txt((s.mode===4?tr('Vaults|金库|金庫'):tr('Blocks|剩余建筑|残り'))+' × '+v,892,29,27,Y,L,292);
      txt(tr('Shots left|剩余弹射|残り弾数')+'   '+s.ammo,892,68,31,W,L,310);
    }
    poly([489,-4,791,-4,760,103,520,103],K,K,5);
    poly([500,-4,780,-4,752,97,528,97],grad(0,98,'#422477','#1b1537'),Y,2.4);
    txt(number(s.stage+1)+'    '+tr(s.track.name),640,23,21,C,mid,239);
    txt(String(s.score).padStart(7,'0'),640,62,42,Y,mid,215,5);
    rect(0,616,1280,104,grad(616,104,'#37275d','#100c29'));
    dots(0,618,1280,102,'#ffffff10');
    button('pause','Ⅱ',18,640,66,56,D,30,(x,y,col)=>{rect(x-10,y-11,7,22,col);rect(x+3,y-11,7,22,col)});
    button('help','?',93,640,55,56);
    if(idle&&ok){
      const pw=Math.round(u.power*100);
      txt('Pull back & release|向后拖动并松手|引っ張って発射',171,648,25,W,L,290);
      box(168,674,269,18,K,'#ad9ecd',2,5);
      save();box(170,676,265,14,null,null,0,4);c.clip();
      const fill=c.createLinearGradient(170,0,438,0);
      fill.addColorStop(0,'#f27e15');fill.addColorStop(.81,Y);fill.addColorStop(1,'#fff7c5');
      rect(169,676,266*u.power,15,fill);
      for(let j=1;j<12;j++)line(167+j*22,690,172+j*22,676,'#1c123560',2.3);
      restore();
      oval(170+266*u.power,683,9,12,u.drag?.slider?C:W,K,3);
      txt(pw+'%',445,682,20,Y,L,50)
    }else if(ok||s.hazard){
      const hot=s.streak>=4,width=s.mode===2?155:302;
      if(hot){
        glow(219,674,90,'#d6341f',.41);
        tile('inferno',Math.floor(t*11)%8,213,662,115,92)
      }
      txt('× '+s.streak,169,667,hot?61:54,Y,L,130,7);
      if(width>155)txt('Chain!|连击！|コンボ！',316,666,32,W,L,138,5)
    }
    const freeFlight=free&&!idle&&!s.rings&&s.mode!==4;
    if(!freeFlight){
      if(s.rings){
        tag('★   '+number(s.stage+1)+'   /   16',504,640,164,C);
        txt(M[s.mode][0],586,688,19,W,mid,207)
      }else if(s.warning||s.hazard){
        tag('! '+tr(H[s.track.risk]),498,639,169,P,20);
        txt(s.hazard?tr('Live|发生中|発生中'):tr('After this shot|本次发射后|発射後に発生'),582,688,18,W,mid,195)
      }else{
        const face=s.solo?'★  '+number(s.wave+1):(ok?s.side?'2P':'1P':'CPU');
        tag(face+'   /   '+number(s.turn+1),510,640,153,ok?C:P);
        txt(s.solo?M[s.mode][0]:ok?'Your turn|你的回合|あなたの番':'Rival turn|对手回合|相手の番',586,688,19,W,mid,206)
      }
    }else if(s.warning)tag('! '+tr(H[s.track.risk]),522,578,237,P);
    if(u.mode===1)defense(s,true);
    if(s.finishAt){
      txt('Finish!|抵达终点！|ゴール！',980,667,43,Y,mid,494,6)
    }else if(!ok&&!s.hazard)defense(s,false);
    else if(s.hazard){
      const k=s.track.risk;
      if(k===2||k===3)tile('ordnance',k===2?11:1,827,665,81,71);
      else if(k===1)tile('strikes',1,827,665,84,79);
      else tile('city',12,827,665,93,84);
      txt(tr('Take cover!|注意躲避！|危険！'),890,667,34,Y,L,300,5);
    }else if(idle){
      txt('← →  '+tr('Aim|瞄准|狙い')+'    ↑ ↓  '+tr('Power|力度|強さ'),830,651,21,C,mid,256);
      txt('SPACE   /   '+tr('Tap to fire|点击发射|タップで発射'),830,685,19,W,mid,270);
      action('shoot','','Fire!|发射！|発射！',980,633,276,65,Y,true,['loot',5])
    }else if(free)offensive(s,p)
  }

  function intro(s){
    u.buttons=[];
    const a=s.people[0],b=s.people.find(q=>q.side),f=F[a.id],g=b?F[b.id]:null;
    const z=clamp(((s.boss?2.55:1.6)-u.intro)*5,0,1),k=u.motion?(1-z)**2*550:0;
    rect(0,0,1280,720,'#08051fc9');save();
    c.translate(0,-k);box(0,153,1280,381,Y,K,7,70);box(7,164,1266,355,K,null,0,70);c.clip();
    scenery(s.track.bg,0,150,1280,390);rect(0,155,1280,390,'#16053385');
    if(g){save();poly([700,144,1280,144,1280,535,576,535],null,null);c.clip();fit(g.art,570,120,720,415,.9);rect(572,133,710,421,'#30051b73');restore()}
    rays(640,370,672,'#fff7ae54');
    sprite(a.id,7,300-k,353,347,1,u.palette);
    if(g)sprite(g.id,7,974+k,355,s.boss?404:346,-1);
    else if(s.rings){
      glow(976,346,185,C);ring(976,346,116,C,14);ring(976,346,93,W,4);
      txt(number(s.stage+1),976,346,105,Y,mid,189,8)
    }else tile('city',s.mode===4?11:2,976,346,259);
    stars(640,349,142,P);txt(s.solo?'★':'VS',640,351,133,Y,mid,214,16);
    restore();
    txt((s.boss?'BOSS   /   ':'')+tr(s.track.name),640,97,62,W,mid,945,10);
    tag(f.name,104,487,346,C,25);tag(g?g.name:M[s.mode][0],830,487,346,P,25);
    note(s.rings?'H after a ring to turn. J to phase through obstacles.|穿环后按 H 或点击冲刺转向。J 穿越障碍。|リング通過後 H か加速で方向転換。J で障害物をすり抜ける。':s.mode===0?s.track.lore:s.mode===3?g.hint:M[s.mode][1],640,586,24,W,mid,1150);
    txt('Tap to skip|点击跳过|タップでスキップ',640,663,23,Y);
    zone('skip','Skip|跳过|スキップ',0,0,1280,720);
  }
  // Select moments from the real shot. Render once to keep the panels still.
  const strips=new WeakMap();
  function develop(shot){
    const frames=shot.frames,n=frames.length;
    let best=0,hit=null,weight=-1;
    const ranks={ring:78,perfect:59,phase:32,ko:90,hit:52,boom:38,special:28,break:20,port:17,wall:11,fire:3};
    for(let i=0;i<n;i++){
      for(const e of frames[i].visual){
        const value=(ranks[e.kind]||0)+(e.kind==='ring'?e.v:0)+(e.kind==='hit'?Math.min(20,e.v):0);
        if(value>weight){weight=value;best=i;hit=e}
      }
    }
    if(best<2)best=Math.floor(n*.51);
    const moment=Math.min(n-1,best+4),first=Math.min(3,Math.floor(moment/3));
    const contact=frames[moment],shooter=frames[first].people[frames[first].active];
    const focus=hit&&weight>4?hit:contact.people[contact.active];
    const panels=[];
    const steps=[first,Math.floor((first+moment)*.53),moment];
    for(const [i,index] of steps.entries()){
      const f=frames[index],subject=i===2?focus:f.people[f.active];
      arena(f,'still');
      const frame=document.createElement('canvas');frame.width=514;frame.height=490;
      const sw=[281,439,326][i],sh=sw*frame.height/frame.width;
      const x=clamp(subject.x-sw/2,0,1280-sw),y=clamp(subject.y-sh/2,101,610-sh);
      frame.getContext('2d').drawImage(canvas,x,y,sw,sh,0,0,frame.width,frame.height);
      panels.push(frame)
    }
    const out={panels,id:shooter.id,combo:Math.max(...frames.map(f=>f.streak)),ko:hit?.kind==='ko'};
    strips.set(shot,out);return out
  }
  function comic(){
    const {panels,id,combo,ko}=strips.get(u.highlight)||develop(u.highlight);
    fit('print',0,0,1280,720);rect(0,0,1280,720,'#0a072ac9');
    rays(862,340,970,'#ffd51433',45,t*.014);dots(0,0,1280,720);
    c.drawImage(images.logo,34,9,275,96);
    txt('Play of the match|本场名场面|本日の名場面',635,59,54,Y,mid,570,8);
    tag(u.s.track.name,951,38,279,C,23);
    const edges=[69,429,815,1244];
    for(let i=0;i<3;i++){
      const age=u.motion?clamp((u.clock-u.openAt-i*.115)*5,0,1):1;
      if(age<=0)continue;
      const left=edges[i],right=edges[i+1]-11;
      const face=[left,128,right,118,right-34,572,left-33,581];
      save();c.globalAlpha=age;c.translate(58*(1-age),0);
      poly(face,K,W,10);
      save();c.beginPath();c.moveTo(face[0],face[1]);
      for(let j=2;j<8;j+=2)c.lineTo(face[j],face[j+1]);c.closePath();c.clip();
      c.drawImage(panels[i],left-72,105,514,490);
      if(i===2)rays((left+right)/2,368,456,'#fff9c247',42,0);
      restore();
      tag(['01  /  '+name(id),'02  /  '+tr('Flight|弹射|発射'),'03  /  '+(ko?'K.O.!':tr('Impact|冲击|衝撃'))][i],left+16,145,197,[Y,C,P][i],23);
      if(i!==1){
        c.translate(right-162,502);c.rotate(-.12);
        txt(i===0?'FWOOSH!':ko?'K.O.!':'WHAM!',0,0,65,i===0?W:Y,mid,226,10);
      }else if(combo>1)tag('×'+combo+'  CHAIN',left+55,490,195,Y,29);
      restore()
    }
    button('replay','Replay|精彩回放|リプレイ',333,623,282,60,C);
    button('return','Back|返回|戻る',664,623,282,60,Y)
  }
  function inventory(){
    const owned=u.s.cards.map((rank,k)=>rank?{k,rank}:null).filter(Boolean);
    if(!owned.length)note('Win a stage to draft your first power.|完成一关后可选取首个进化。|ステージをクリアして、最初の進化を選ぼう。',640,349,28);
    for(let i=0;i<owned.length;i++){
      const {k,rank}=owned[i],[title,desc,n,unit]=cards[k],x=152+i%3*327,y=161+Math.floor(i/3)*69;
      box(x,y,315,63,K,rank===3?Y:'#6552a2',2,6);
      tile(k<12?'districts':'armory',k%12,x+31,y+30,50);
      txt(title,x+61,y+19,22,W,L,171);
      txt('+'+n*rank+unit,x+300,y+21,22,rank===3?Y:C,R,62);
      note(desc,x+61,y+45,16,C,L,240)
    }
  }

  function result(){
    const s=u.s,r=u.records,final=s.mode===0&&s.won&&s.stage===15;
    const title=s.rings?s.won?'Route clear!|路线完成！|クリア！':'Try again|再来一次|もう一度':s.mode===1?(s.won?'1P  WINS!':'2P  WINS!'):s.mode===5?s.won?'City cleared|街区清空|エリア制覇':'Game over|比赛结束|終了':final?'Champions!|冠军！|優勝！':s.won?'Victory!|胜利！|勝利！':'Defeat|落败|敗北';
    const id=s.mode===1&&!s.won?u.rival:s.hero,col=u.resultWin?Y:P;
    fit(F[id].art,0,0,1280,720,.81);rect(0,0,1280,720,'#0c062cba');rays(345,367,688,'#ffffff22',57,t*.07);
    stars(321,373,271,u.resultWin?'#ff4026':'#4e3f85',21);
    sprite(id,u.resultWin?10:9,316,369+8*Math.sin(t*4),421,1,u.palette);
    tag(F[id].name,165,579,315,W,25);
    if(u.unlocked)button('equip',tr('Equip new color|装备新配色|新カラーを装備')+'   •   '+tr(League.palettes[u.unlocked][0]),109,627,408,52,C,24);
    box(618,78,617,577,'#100d30f3',K,6,44);
    tag(s.track.name,762,62,333,C,23);txt(title,925,151,71,col,mid,489,9);
    txt(String(s.score).padStart(7,'0'),926,226,58,W);
    txt('Best|最佳|ベスト',811,272,21,C,R,104);txt(String(r.best[s.mode]).padStart(7,'0'),840,272,23,W,L);
    const data=s.rings?[
      ['Rings|穿环|リング',s.gate+' / '+s.rings.length],
      ['Shots / Par|弹射 / 目标|発射 / 目標',(s.turn+1)+' / '+s.par],
      ['Rating|评级|ランク',ratings(s.won?League.starsFor(s.stage,s.turn+1):0)]
    ]:[['Shots|弹射|発射数',s.turn+1],['Wrecked|破坏|破壊',s.wrecks],['Max chain|最高连击|コンボ',s.best]];
    data.forEach(([a,n],i)=>{const x=747+i*163;txt(a,x,333,22,C,mid,146);txt(n,x,376,s.rings?35:42,s.rings&&i===2?Y:W)});
    const nextText=u.career?'Interview|赛后采访|インタビュー':s.rings&&s.won?s.stage===15?'Finish relay|完成接力|リレー終了':'Next route|下一条路线|次のコース':s.won&&s.mode===0?final?'Take the cup|领取奖杯|優勝カップ':'Draft a power|选择进化|進化を選ぶ':s.won&&s.mode===5?'Next wave|下一波|次の街':'Rematch|再来一局|再戦';
    if(s.rings&&s.won){
      button('next',nextText,657,436,321,76,Y,31);
      button('again','Retry|重试|再挑戦',994,436,192,76,D,26)
    }else button('next',nextText,701,436,441,76,Y,35);
    button('replay','Replay|精彩回放|リプレイ',661,547,157,55,C,24);
    button('comic','Comic|三格漫画|コミック',836,547,164,55,W,23);
    button('menu',u.career?proTitle:'Roster|选人|選手選択',1017,547,163,55,D,23);
    if(u.resultWin&&u.motion)for(let i=0;i<86;i++){
      const x=i*191%1300,y=((u.clock-u.resultAt)*(115+i%7*17)+i*47)%780-37;
      save();c.translate(x,y);c.rotate(i+u.clock*3);rect(0,0,6+3*Math.sin(t*2+i),14,[P,Y,C,G,W][i%5]);restore()
    }
  }
  function draft(){
    fit('print',0,0,1280,720);rect(0,0,1280,720,'#190f33ad');dots(0,0,1280,720);
    txt('Pick an evolution|选择进化|進化を選べ',640,85,67,Y,mid,910,10);
    note('Stays for the rest of your run|强化保留至本次挑战结束|今回の挑戦中ずっと有効',640,146,21);
    u.choices.forEach((k,i)=>{
      const x=640+(i-(u.choices.length-1)/2)*359,y=364+Math.sin(t*3+i)*5;
      const [label,desc,n,unit]=cards[k],rank=(u.s.cards[k]||0)+1;
      const hover=zone('card'+k,label,x-155,y-173,310,360);
      save();c.translate(x,y-(hover?12:0));c.rotate((i-1)*.034);
      const col=[C,Y,'#ff80cd'][i];
      box(-153,-171,306,381,K,K,5,0);box(-153,-178,306,379,grad(-183,368,V,K,D),hover?W:col,6,0);
      dots(-152,-175,304,368);
      tag('LV  '+rank+'  /  3',-64,-193,128,col);
      stars(0,-63,99,col,14);tile(k<12?'districts':'armory',k%12,0,-61,143);
      txt(label,0,44,34,W,mid,283,5);
      note(desc,0,97,18,W,mid,280);
      const o=Circuit.card(u.s.seed,u.s.stage,u.s.wave,k,u.redraw),f=Circuit.preview(u.s.build,o);
      txt('+'+n+unit,0,136,30,col);
      tag(tr(Circuit.grades[o.grade])+'   '+tr(Circuit.schools[o.school][0])+' +'+o.power+(o.loss?'   −14 HP':''),-139,157,278,o.loss?P:Circuit.schools[o.school][2],19);
      if(f)tag('★ '+tr(f.name),-122,195,244,G,18);
      restore()
    });
    button('synergies','Fusions|进化组合|融合',844,611,228,54,D,23);
    if(!u.redraw)button('redraw','Redraw once|重抽一次|引き直す',478,609,324,57,D);
  }
  const help=[
    ['The slingshot|弹射入门|ねらい方',
      'Drag anywhere opposite your shot and release. The dotted line predicts the first bounce.|在场内向发射反方向拖动再松手，虚线预览弹道。|画面を発射方向とは逆に引いて放す。点線で弾道を予測。',
      'Use ← → to aim, ↑ ↓ for power and Space to fire. On a pad use the left stick and A.|左右瞄准，上下调力度，空格发射。手柄用左摇杆和 A。|左右で照準、上下で強さ。スペースで発射。パッドは左スティックと A。',
      'Hit your rival or slam them into a wall. More speed means more damage.|撞击对手或把对手弹向墙壁。速度越快，伤害越高。|相手にぶつかるか、壁に叩きつけよう。速いほど大ダメージ。',
      'After 30 shots the team with more health left takes the match.|30 发后按剩余生命比例决胜。|30発で決着がつかなければ残りHPの割合で判定。'],
    ['Midair tricks|途中变招|空中アクション',
      'J / X unleashes your monster’s special. Time the hit for maximum chaos.|J 或手柄 X 释放角色技能，抓准时机。|J または X で必殺技。命中直前を狙おう。',
      'Tap a location during flight to boost toward it. H / A boosts forward.|飞行中点击目标点变向冲刺，H 或 A 向前冲刺。|飛行中にタップした方向に加速。H または A で前方に加速。',
      'K / B brakes and grants six shield points. Each action refreshes every shot.|K 或 B 急停并获得 6 点护盾。每次弹射重置技能。|K または B で急停止して盾を6獲得。毎回の発射で技が回復。',
      'In 3 vs 3, select each team slot, then pick a fighter. Survivors rotate.|三对三模式点击上方队位来搭配阵容，存活队员轮流出击。|3対3は枠を選んで編成。生き残った仲間が順番に出撃。'],
    ['Read the streets|街头机关|街の仕掛け',
      'Barrels and trucks set off chain blasts. Diner blocks restore 14 HP.|油桶和油罐车可连爆，撞碎餐厅恢复 14 点生命。|ドラム缶とタンク車は誘爆。食堂を壊すとHPが14回復。',
      'Blue bumpers reflect. Gold ones spin your shot. Purple gates teleport.|蓝弹板反弹，金弹板偏转，紫色传送门成对出现。|青は反射、金は方向転換、紫のゲートはワープ。',
      'A hazard strikes after the second shot. Stay off train tracks and lava rings.|每两发触发一次灾害，躲开列车轨道和熔岩红圈。|2発ごとに災害。線路と噴火の輪に注意。',
      'Daily Break has three vaults. Wreck Wave gives 4 to 1 extra shots as you advance.|每日挑战击碎三座金库。无限模式每清一城补充 4 至 1 发。|デイリーでは金庫を3つ壊す。無限では街ごとに4〜1発追加。'],
    ['Neon Relay|霓虹接力|ネオンリレー',
      'Pass the rings in order. Gold at par, silver one over, bronze two over.|按编号顺序穿环。达到目标弹射数获三星，多一发得两星，多两发得一星。|順にリングを通る。目標以内で星3つ。1発超過するごとに星が1つ減る。',
      'Each ring refills Boost. Tap Boost or H to steer toward the next ring.|穿环补充冲刺。点击冲刺或按 H 自动朝下一环转向。|通過ごとに加速回復。加速ボタンか H で次のリングを狙う。',
      'J phases through obstacles. R restarts the route. Drag the yellow power bar to fine-tune.|J 穿越障碍，R 重来。可拖动黄色力度条微调。|J で障害物をすり抜け、R でやり直し。黄色のバーをドラッグして強さを調整。',
      'Any mode • Boost just after a bounce to pierce a block and score 500.|全模式：反弹后立刻冲刺，穿透一座建筑并加 500 分。|全モードで、跳ね返った直後に加速すると建物を1つ貫通して500点を得る。']
    ,['Defense|防守时机|防御のタイミング',
      'Defend once per enemy shot. Tap early to queue or wait for the white ring to turn yellow.|敌方每次发射可防守一次，提前按键预判，或等白环变黄。|相手の発射ごとに1回。先行入力か白い輪が黄色に変わる瞬間を狙う。',
      'H parries for 0.38 s. K spends 20 energy for a quick sidestep.|H 弹反持续 0.38 秒，K 消耗 20 能量侧闪。|H で0.38秒弾く。K でエネルギー20を使い回避。',
      'J stores incoming damage for your next launch. Stronger below 30% HP.|J 吸收伤害，强化下次弹射。生命低于 30% 时增强。|J でダメージを蓄積し、次の発射を強化。残HP30%未満で強化。',
      'Couch Clash • The defender uses U, I and P. The attacker keeps H, K and J.|双人对战防守方用 U、I、P，进攻方用 H、K、J。|ふたり対戦の防御は U・I・P。攻撃は H・K・J。'],
    ['Finishers|终结技|フィニッシュ',
      'In flight, tap J three times in rhythm. The green strip is the follow-up window.|飞行时连续按三次 J，绿条显示下一次追击时限。|飛行中に J を3回。緑のバーが追撃できる時間。',
      'Perfect boost or reach 4 hits for a secret finish. O awakens at 100 energy.|完美冲刺或 4 连击可发动隐藏终结技。能量满 100 按 O 觉醒。|ジャスト加速か4コンボで隠し技。エネルギー100で O 覚醒。',
      '3 vs 3 • T sends a teammate. Awakening launches the whole team.|三对三按 T 呼叫队友，觉醒可全队合击。|3対3は T で仲間を発射。覚醒でチーム全員が攻撃。',
      'Use L on the roster for move lists. Daily and Relay keep their own rules.|选人时按 L 看招式表。每日赛与接力赛有独立规则。|選手選択で L は技表。デイリーとリレーは専用ルール。']
  ];
  function modal(){
    u.buttons=[];rect(0,0,1280,720,'#050119c9');
    box(102,49,1076,623,grad(40,641,'#443687','#141539'),K,9,37);
    box(112,60,1056,601,null,'#7462b7',3,34);
    dots(155,65,969,576);button('close','×',1070,83,65,52,P,39);
    const type=u.modal;
    const headings={moves:'Moves|招式表|技表',synergies:'Fusions|进化组合|融合',powers:'Your powers|我的进化|獲得した進化',help:help[u.help][0],records:'League records|联赛档案|リーグ記録',sound:'Options|选项|設定',pause:'Time out|暂停|タイムアウト',modes:'Choose an event|选择赛事|種目を選択',maps:u.mode===6?tr(M[6][0])+'     ★ '+medalCount()+' / 48':'Choose a city|选择城市|都市を選択',reset:'Restart the tour?|重新开始巡回赛？|ツアーをやり直す？'};
    txt(headings[type],640,117,52,Y,mid,820,7);
    if(type==='moves')moves();
    else if(type==='synergies'){save();c.translate(117,25);c.scale(.82,.87);evolutions(u.s.build,164);restore()}
    else if(type==='powers')inventory();
    else if(type==='help'){
      for(let i=0;i<4;i++){
        const y=212+i*92;
        box(190,y-34,890,77,'#0d0b30',K,3,9);
        tile(u.help===2?'city':'districts',[[1,4,11,9],[11,4,6,7],[5,8,12,11],[2,7,4,11]][u.help%4][i],245,y+2,59);
        note(help[u.help][i+1],304,y+2,20,W,L,745)
      }
      button('help-prev','<',438,558,91,55);txt((u.help+1)+' / '+help.length,640,588,31,W);
      button('help-next','>',751,558,91,55,Y);
    }else if(type==='modes'){
      for(let i=0;i<M.length;i++){
        const x=i===6?411:174+i%2*477,y=163+Math.floor(i/2)*116;
        const hot=zone('mode'+i,M[i][0],x,y,447,102),sel=i===u.mode||hot;
        box(x,y,447,102,sel?Y:i===6?'#183e5a':K,sel?K:'#8275b9',4,12);
        tile('districts',[7,11,0,2,9,3,4][i],x+57,y+52,74);
        txt(M[i][0],x+102,y+31,31,sel?K:W,L,316);
        note(M[i][1],x+102,y+73,17,sel?D:C,L,317)
      }
      tag('NEW',777,500,76,P,19);
    }else if(type==='maps'){
      T.forEach((q,i)=>{
        const x=164+i%4*235,y=185+Math.floor(i/4)*108;
        const active=zone('map'+i,q.name,x,y,219,94);
        scenery(q.bg,x,y,219,94);rect(x,y,219,94,'#0b0b1999');box(x,y,219,94,null,active||i===stage()?Y:K,4,0);
        txt(q.name,x+107,y+55,23,W,mid,196,4);tag(number(i+1),x+3,y+1,49,q.boss&&u.mode!==6?P:C);
        if(u.mode===6)txt(ratings(rank(i)),x+205,y+15,18,Y,R);
        else if(q.boss)txt('BOSS',x+205,y+15,19,Y,R);
      })
    }else if(type==='records'){
      const r=u.records;
      const stats=[['Cups|冠军|優勝',r.cups],['Matches|场数|試合',r.games],['Wins|胜场|勝利',r.wins],['Chain|连击|連鎖',r.max],['Wrecked|破坏|破壊',r.blocks]];
      stats.forEach(([a,n],i)=>{const x=269+i*188;txt(a,x,199,24,C,mid,152);txt(n,x,246,43,W,mid,155)});
      txt('Tour stamps|巡回赛奖章|ツアーメダル',638,320,29,Y);
      r.stars.forEach((n,i)=>{
        const x=201+i%8*111,y=356+Math.floor(i/8)*92;
        box(x,y,98,73,n?P:K);txt(number(i+1),x+48,y+22,23,W);txt('★'.repeat(n)||'—',x+47,y+52,21,n?Y:'#998ac5',mid,90)
      });
      txt(tr('Boss crowns|首领之冠|ボス王冠')+'   '+(r.medals.toString(2).split('1').length-1)+' / 8',363,581,27,C);
      if(r.run)button('reset','Restart tour|重启巡回赛|ツアーリセット',705,551,318,54,P)
    }else if(type==='reset'){
      note('This clears your tour progress and powers. Records stay.|清除当前赛程和进化，保留历史记录。|ツアーの進行と強化を消します。記録は残ります。',640,293,23);
      button('confirm','Restart|重启|リセット',290,421,323,77,P);button('close2','Cancel|取消|キャンセル',657,421,323,77,C)
    }else if(type==='sound'){
      ['music','effects','motion','lang',...(Booth.available()?['voice']:[])].forEach((k,i)=>{
        const y=185+i*89;
        txt(['Music|音乐|音楽','Sound FX|音效|効果音','Screen effects|画面特效|画面効果','Language|语言|言語','Local announcer|本地解说|ローカル実況'][i],270,y+28,29,W,L,363);
        const on=k==='voice'?Booth.on():k==='effects'?u.sound:u[k];
        button(k,i===3?['English','中文','日本語'][u.lang]:on?'ON|开启|オン':'OFF|关闭|オフ',692,y,281,57,on?C:D);
      })
    }else{
      button('close2','Resume|继续|再開',394,191,484,73,Y,36);
      button('sound','Options|选项|設定',395,291,482,58);
      button('help','How to play|玩法|遊び方',395,377,482,58);
      button('again','Retry|重试|再挑戦',395,465,228,61,C);
      button('menu',u.career?proTitle:'Roster|选人|選手選択',639,465,239,61,P);
      if([0,5].includes(u.mode)){
        button('powers','Powers|进化|進化',365,560,180,57,D,23);
        button('synergies','Fusions|组合|融合',550,560,180,57,D,23);
        button('moves','Moves|招式|技表',735,560,180,57,D,23);
      }
      else note('G  /  ESC',640,591,17)
    }
  }
  const proTitle='Career|职业生涯|キャリア';
  function club(){
    const a=u.records.pro,tier=Circuit.tier(a),n=a.step,done=n>=18,art=done?2:[0,1,3][tier],track=T[Circuit.venues[n%18]];
    const p=a.press,foe=p?p.id:track.foe,hero=a.hero,tint=F[hero].tint;
    const slide=u.motion?Math.exp(-Math.max(0,u.clock-u.entry)*10):0;
    fit('print',0,0,1280,720);rect(0,0,1280,720,grad(0,720,'#1c083369','#110727f5','#0d0922f9'));dots(0,0,1280,720,'#ffffff0b');
    button('home','‹  '+tr('Roster|主菜单|メニュー'),34,22,149,47,D,21);
    txt(proTitle,209,48,41,W,L,246,6);
    tag('S'+number(a.season)+'   '+tr(Circuit.divisions[tier]),478,32,245,C,20);
    tile('loot',7,781,49,57);txt(number(a.gold),810,50,32,Y,L,95,4);
    txt('★ '+a.fans+' '+tr('Fans|粉丝|ファン'),930,49,25,G,L,155,4);
    button('gallery','Comic|漫画|コミック',1101,23,143,45,P,22);
    if(p){
      box(37,105,1204,307,K,K,8,0);fit('career',38,105,1202,307,.5,p.win?2:3,4);
      rect(37,105,1205,307,grad(105,307,'#14062f26','#160c2f25','#12072ded'));
      sprite(foe,p.win?8:7,1069-slide*50,266+Math.sin(t*4)*6,294,-1);
      tag(p.rematch?'Grudge match|复仇赛|リベンジ戦':'Post-match live|赛后直播|試合後の生放送',72,134,237,P,23);
      txt((p.win?tr('Victory!|胜利！|勝利！'):tr('Defeat|败北|敗戦'))+'    +'+p.gain,65,245,77,Y,L,699,12);
      if(p.extra)tag(tr('Sponsor|赞助|スポンサー')+' +'+p.extra,615,217,209,G,24);
      const line=p.win?p.prev>0?'You got lucky. Again.|又让你走运了！|また運がよかったな。':'You’ll hear from me again!|下次上场你就知道了！|次こそ勝つ！':p.prev>0?'That makes us even!|这回扯平了！|これでおあいこだ！':'Get back in the gym!|回去再练练吧！|出直してこい！';
      box(60,322,848,65,W,K,5,9);txt(name(foe)+'   “'+tr(line)+'”',88,354,30,K,L,789);
      txt('One word for the fans?|对观众说点什么？|ファンに一言！',640,452,36,W,mid,946,6);
      [['For the crowd!|为了观众！|みんなのために！','+8 fans • Start with +24 energy|粉丝 +8 · 下场初始能量 +24|ファン +8・次戦のエネルギー +24'],
       ['Bring it on!|谁敢挑战我！|かかってこい！','+25 fans • Tougher match, +20 if you win|粉丝 +25 · 下场更难，赢得额外 20 金币|ファン +25・強敵に勝つと追加20コイン'],
       ['Let me rest.|让我歇歇。|少し休もう。','+10 coins • Heal 14 cursed HP|金币 +10 · 恢复 14 点诅咒生命|10コイン・呪いのHPを14回復']].forEach(([line,perk],i)=>{
        const x=43+i*403;button('reply'+i,(i+1)+'    '+tr(line),x,502,381,86,[C,Y,W][i],32);
        note(perk,x+191,635,18,W,mid,376)
      });return
    }
    if(a.offer){
      txt('Choose a school|选择流派|流派を選べ',640,142,58,Y,mid,1040,8);
      note('Keep these powers all season. Cursed picks cost max HP.|强化保留整个赛季，诅咒消耗生命上限。|シーズン中有効。呪いは最大HPを減らす。',640,201,20);
      a.offer.forEach((o,i)=>{
        const x=640+(i-(a.offer.length-1)/2)*394,y=442+Math.sin(t*3+i)*5+slide*50;
        const [label,desc,col]=Circuit.schools[o.school],f=Circuit.preview(a.build,o);
        const hover=zone('pick'+i,label,x-177,y-187,354,408);
        save();c.translate(x,y-(hover?9:0));c.rotate((i-(a.offer.length-1)/2)*.023);
        box(-177,-181,354,403,grad(-180,400,V,D,K),hover?W:col,6,0);dots(-170,-178,340,390);
        tag(Circuit.grades[o.grade],-103,-192,206,[C,'#d59bff',Y,P][o.grade],22);
        rays(0,-58,120,col+'52',21,t*.19);stars(0,-65,88,col,12);tile('armory',o.school,0,-66,128);
        txt(label,0,46,42,W,mid,290,6);note(desc,0,90,20,W,mid,322);
        txt('LV '+a.build[o.school]+' → '+Math.min(3,a.build[o.school]+o.power)+(o.loss?'   −14 HP':''),0,135,28,o.loss?'#ff7398':col);
        tag(f?'★  '+tr(f.name):tr('Select|选择|選ぶ')+'   '+(i+1),-137,167,274,f?G:W,22);restore()
      });return
    }
    Circuit.names.forEach((n,i)=>button('protab'+i,(i+1)+'   '+tr(n),40+i*243,100,228,52,i===u.page?Y:D,25));
    if(!u.page){
      box(37,185,1205,324,K,K,7,0);
      fit('career',37,185,1205,324,.5+.36*Math.sin(t*.31),art,4);
      rect(37,185,1205,324,grad(185,324,'#1203317e','#00000000','#0c0526ef'));
      if(done){
        rays(630,350,510,'#ffef4726',47,t*.04);
        txt('Grand champion!|三冠王！|三冠王！',640,363,91,Y,mid,1044,12);
        txt(tr('Best chain|最高连击|最高コンボ')+' × '+a.combo+'       '+a.score+' PTS',640,463,34,W,mid,842,6);
        note('Keep your roster, gear, fans and training. Draft new powers next season.|保留阵容、装备、粉丝和训练等级，新赛季重新选择进化。|契約、装備、ファン、特訓は維持。次季の進化は新たに選択。',640,552,21);
        button('newseason','Next season|下个赛季|次のシーズン',387,596,503,76,Y,38);return
      }
      const rival=a.rivals[foe],msg=rival>0?'I know your moves now!|这次我看穿你了！|もう見切ったぞ！':rival<0?'Back for another loss?|还想再输一场？|また負けに来たか？':track.boss?'Only one of us gets the cup.|奖杯只能属于一个人。|カップは渡さない。':'Try to keep up!|跟得上我吗？|ついてこられるか！';
      tag(number(n+1)+' / 18    '+tr(track.name),58,201,307,track.boss?P:Y,23);
      box(751,200,462,44,W,K,4,8);txt(name(foe)+'   “'+tr(msg)+'”',982,222,24,K,mid,423);
      sprite(hero,7,170-slide*52,361+Math.sin(t*4)*6,229,1,u.palette);
      sprite(foe,7,1132+slide*49,361+Math.sin(t*3)*6,229,-1);
      txt('VS',640,414,91,Y,mid,179,12);
      txt(name(hero),67,466,47,W,L,419,8);txt(name(foe),1212,466,47,W,R,410,8);
      for(let i=0;i<18;i++){const x=49+i*66+(i>5?6:0)+(i>11?6:0);box(x,519,56,12,i<n?G:i===n?Y:i%6===5?P:V,K,2,4)}
      const goal=Circuit.sponsor(a);
      if(goal){
        box(351,208,369,35,K,Y,2,7);
        txt('★  '+tr(Circuit.sponsorNames[goal.n])+'    +'+goal.prize,535,226,20,Y,mid,338)
      }
      const kit=tr(Circuit.gear[a.gear][0])+'    /    '+tr('Combos|进化组合|融合')+' × '+Circuit.fused(a.build).length;
      txt(kit,50,573,24,C,L,592);
      note(a.scars?'−'+a.scars+' HP':globalThis.RoarWorld?.read().rescue?tr('Rescue team|救援队|救助隊')+'    +8   /   '+name(5):tr('Train or sign a new fighter between bouts.|赛前可训练或签约新选手。|試合の合間に特訓や契約ができる。'),50,617,18,W,L,505);
      if(a.revenge)button('rematch',tr('Grudge match|复仇赛|リベンジ戦')+'   •   '+name(a.revenge.id),552,584,311,73,P,24);
      button('fight',track.boss?'Fight the boss!|挑战首领！|ボス戦！':'Fight!|开赛！|対決！',888,574,351,92,Y,46);
      const meter=a.fans<30?'★  '+a.fans+' / 30   '+tr('Unlock sponsors|解锁赞助|スポンサー解放'):tr('Sponsor|赞助|スポンサー')+'   LV '+(a.fans>=200?3:a.fans>=100?2:1);
      txt(meter,50,663,21,Y,L,320);
      if(a.stance)txt(a.stance===1?'+24 EN':'★   +20',401,663,24,G,L,129);
      return
    }
    if(u.page===1){
      fit('career',38,186,1204,226,.5,0,4);
      rect(38,186,1204,226,grad(186,226,'#1303361f','#130336be'));
      sprite(hero,7,206,302+Math.sin(t*6)*6,258+slide*30,1,u.palette);
      txt(name(hero),372,293,63,W,L,780,9);
      txt('Permanent training for every recruit|全队永久训练加成|チーム全員の永久強化',375,362,27,Y,L,780,5);
      Circuit.lessons.forEach(([label,k],i)=>{
        const x=45+402*i,l=a.train[i];box(x,427,375,244,D,K,5,13);
        tile('districts',k,x+63,499,96);txt(label,x+127,480,33,W,L,204);
        txt('LV '+l+'    +'+cards[k][2]*l+cards[k][3],x+127,527,24,C,L);
        button('train'+i,l===3?'MAX':tr('Train|训练|特訓')+'    •    '+(14+l*12),x+30,574,309,66,l===3?G:Y,28)
      })
    }else if(u.page===2){
      Circuit.gear.forEach(([title,hint,slot,cost],i)=>{
        const x=43+i%3*402,y=186+Math.floor(i/3)*249,on=a.gear===i,owned=a.owned&(1<<i);
        box(x,y,383,231,grad(y,223,V,D,K),on?Y:K,5,13);
        stars(x+65,y+82,57,on?Y:C,12);tile('armory',i+2,x+65,y+82,96);
        txt(title,x+131,y+56,30,W,L,221);note(hint,x+131,y+103,19,C,L,223);
        button('gear'+i,on?'Equipped|已装备|装備中':owned?'Equip|装备|装備':tr('Buy|购买|購入')+'    •    '+cost,x+35,y+143,311,59,on?G:owned?W:Y,27)
      })
    }else if(u.page===3){
      F.forEach((f,i)=>{
        const x=45+i%5*242,y=189+Math.floor(i/5)*167,on=hero===i,owned=a.signed&(1<<i);
        const hot=zone('sign'+i,f.name,x,y,221,147);
        box(x,y,221,147,grad(y,152,f.tint+'bc',D,K),on?Y:hot?W:K,5,7);
        sprite(i,hot||on?7:0,x+52,y+61,106,1,i===hero?u.palette:0);
        txt(f.name,x+100,y+40,24,W,L,112,4);txt(f.life+' HP',x+100,y+79,21,C,L,105,4);
        tag(on?'Captain|出战|出場':owned?'Choose|选用|選択':i>=12?tr('Cup|冠军|優勝')+' '+[2,3,1][i-12]:tr('Sign|签约|契約')+'  25',x+20,y+103,180,on?G:owned?W:i>=12?P:Y)
      })
    }else evolutions(a.build,190)
  }
  function evolutions(stacks,top){
    Circuit.schools.forEach(([n,,col],i)=>{
      const x=49+149*i;
      tag(tr(n)+'  '+(stacks[i]||0),x,top,134,stacks[i]?col:'#a59ac1',19)
    });
    Arena.fusions.forEach((f,i)=>{
      const x=48+i%2*603,y=top+58+110*Math.floor(i/2),active=f.need.every(k=>stacks[k]>0);
      box(x,y,580,99,D,active?G:K,4,8);
      tile('armory',i,x+47,y+49,72);txt((active?'★ ':'')+tr(f.name),x+94,y+28,28,active?G:W,L,203);
      txt(f.need.map(k=>tr(Circuit.schools[k][0])).join(' + '),x+550,y+28,21,Y,R,252);
      note(f.hint,x+94,y+68,19,C,L,455)
    })
  }
  // Coordinates are relative to each key art frame, measured at the eyes.
  const eyes=[[.64,.31],[.65,.23],[.63,.27],[.79,.30],[.65,.45],[.65,.35],[.71,.44],[.73,.37],[.50,.29],[.45,.36],[.63,.32],[.68,.32],[.70,.37],[.68,.33],[.65,.29]];
  function ribbon(inset){
    const special=u.rip&&u.clock-u.rip.start<u.rip.dur;
    const o=special?u.rip:u.callout;
    if(!o||(!special&&o.until<=u.time))return;
    const k=special?(u.clock-o.start)/o.dur:1-(o.until-u.time)/1.13;
    const a=F[o.id],col=o.kind==='secret'?Y:o.kind==='rage'?P:a.tint;
    const slide=u.motion?clamp(Math.min(k*7,(1-k)*7),0,1):1;
    const h=special?93:73,w=450,dir=o.right?-1:1;
    const image=images[a.art],[cx,cy]=eyes[o.id];
    const scale=Math.min(1,h/(image.height*(o.id===8?.44:.53)));
    const iw=image.width*scale,ih=image.height*scale;
    save();c.translate((o.right?846-inset:-16+inset)-dir*(1-slide)**2*467,118);
    c.rotate(-dir*.019);
    if(u.s.people.some(p=>p.hp>0&&(o.right?p.x>811-inset&&p.x<1316-inset:p.x<469+inset&&p.x>inset-37)&&p.y<253))c.globalAlpha=.51;
    box(1,4,w,h,K,K,5,17);
    box(0,0,w,h,col,K,5,17);
    box(6,5,w-12,h-10,K,null,0,14);c.clip();
    const tx=o.right?359:91,px=o.right?30:189;
    rect(0,0,w,h,grad(0,h,a.tint+'b8',K));
    dots(0,0,w,h,'#ffffff13');
    save();c.translate(tx,0);if(!o.right)c.scale(-1,1);
    box(-96,-5,205,h+10,col,K,5,19);
    box(-90,-7,194,h+14,K,null,0,19);c.clip();
    c.drawImage(image,clamp(-iw*cx,92-iw,-89),h*.47-ih*cy,iw,ih);
    for(let j=0;j<6;j++){
      const y=7+j*13.5;
      poly([-94,y-1,-67+Math.cos(j*3+t*6)*32,y-5,-94,y+3],j%2?'#ffffff8a':a.tint+'c3')
    }
    restore();
    if(o.kind==='team')sprite(o.other,7,o.right?320:131,55,96,o.right?1:-1);
    if(special)txt(a.name,px+3,25,19,C,L,209,4);
    txt(o.text,px,special?59:h*.5,special?32:25,W,L,227,special?6:4);restore()
  }
  function moves(){
    const id=u.scene==='match'?u.s.hero:u.scene==='club'?u.records.pro.hero:select();
    const f=F[id];stars(342,334,170,f.tint,21);sprite(id,7,336,334,297,1,u.palette);
    tag(f.name,196,501,275,Y,26);
    [f.move,...Arena.routes[id]].forEach((label,i)=>{
      const y=179+87*i;box(559,y,511,72,i===3?P:K,K,3,8);tag(['J','J J','J J J','★ J J J'][i],579,y+21,112,i===3?Y:C,22);
      txt(label,715,y+37,31,W,L,324)
    });
    note('Press J again within 0.95 s. A perfect boost, 4 hits or awakening unlocks the secret finisher.|每段 0.95 秒内再按 J，完美冲刺、4 连击或觉醒可触发隐藏终结技。|0.95秒以内に J を重ねよう。ジャスト加速、4コンボ、覚醒で隠し技。',640,589,19,W,mid,929)
  }

  function draw(){
    t=u.motion?u.clock:0;u.buttons=[];c.lineJoin='round';c.lineCap='round';
    if(u.scene==='menu')menu();
    if(u.scene==='club')club();
    if(u.scene==='match')arena(u.s,false);
    if(u.scene==='result')result();
    if(u.scene==='comic')comic();
    if(u.scene==='draft')draft();
    if(u.scene==='replay')arena(u.highlight.frames[Math.floor(u.playhead)],true);
    if(u.modal)modal();
    if(Booth.speaking()&&u.modal==='sound')button('hush','■  Stop|■  停止|■  停止',1065,103,147,40,P,20);
    if(u.clock-u.toastAt<1.95){
      box(273,9,736,54,K,Y,3,9);note(u.toast,640,36,21,Y,mid,683)
    }
    if(u.saveError)txt('No save|存档不可用|保存不可',1251,708,15,P,R);
  }
  return {draw,load};
})();
