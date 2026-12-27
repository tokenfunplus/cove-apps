// The cabinet uses the same stage coordinates as the simulation. All sprites,
// fonts and one-shot sounds are loaded from the local package.
const Studio = (() => {
  const canvas=document.querySelector("canvas"), ctx=canvas.getContext("2d",{alpha:false});
  const D=Dial,S=Signal,B="#100a25",W="#fff9e9",Y="#ffde28",R="#ff285b",C="#22f6ff",G="#63ff9a",L="#9ab7e8",K="#271842";
  const pi=Math.PI,tau=pi*2,{clamp,offset}=S,imgs={},sprites={},buttons=[];
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const effects=[],notices=[];
  let c=ctx,ui,time=0,clock=0,dots,city=[],last=0,lastDraft=null,dealAt=0;
  const assets="inferno ordnance roof armory loot districts bursts strikes chiefs foes bandits raiders bunker kumo razor volt nova surgeposes blazeposes overdrive inkposes caldera core lantern skyway cities cataclysm origin-kumo origin-nova origin-razor origin-bunker origin-volt origin-riptide foe-caldera foe-overdrive foe-octoflux foe-blaze elements deck volley bosses logo badge".split(" ");
  async function load(){
    await Promise.all(assets.map(async key=>{
      const im=imgs[key]=new Image();
      im.src=globalThis.Packed?.[key]||key+".webp";await im.decode();
    }));
    await document.fonts.load("48px Display");
    c.lineJoin="round";c.lineCap="round";
    const dot=document.createElement("canvas");dot.width=dot.height=10;
    c=dot.getContext("2d");ellipse(2,2,1.9,1.9,"#12052374");ellipse(7,7,1.9,1.9,"#12052374");c=ctx;
    dots=c.createPattern(dot,"repeat");
  }
  const T=s=>String(s).split("|")[ui.profile.language]||String(s).split("|")[0];
  const pad=n=>String(Math.floor(n)).padStart(2,"0");
  const duration=n=>pad(n/60)+":"+pad(n%60);
  const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
  const line=(x,y,X,Y,f,l=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=f;c.lineWidth=l;c.stroke()};
  function paint(color,edge,l=3){
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}
  }
  function ellipse(x,y,w,h,color,edge,l=3){
    if(w<=0||h<=0)return;
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);paint(color,edge,l);
  }
  function poly(pts,f,b,l){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();paint(f,b,l);
  }
  function gradient(y,h,...colors){
    const gr=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v));return gr;
  }
  function glow(x,y,r,col){
    const gr=c.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,col);gr.addColorStop(1,col.substring(0,7)+"00");
    rect(x-r,y-r,r*2,r*2,gr);
  }
  function text(s,x,y,size=24,f=W,edge=4,align="center",w=1280,lean=.13){
    s=T(s);const east=/[\u3000-\u9fff\uff00-\uffef]/.test(s);
    c.save();c.translate(x,y);c.transform(1,0,-lean*(east?.67:1),1,0,0);
    c.font=east?"900 "+size*.82+"px "+(ui.profile.language===2?'"Hiragino Sans","Yu Gothic",sans-serif':'"PingFang SC","Microsoft YaHei",sans-serif'):size+'px Display,"Arial Black",sans-serif';
    c.textBaseline="middle";c.textAlign=align;c.strokeStyle=B;
    if(edge){c.lineWidth=edge;c.strokeText(s,0,1,w)}
    c.fillStyle=f;c.fillText(s,0,0,w);
    if(east&&size>22){c.lineWidth=size*.021;c.strokeStyle=f;c.strokeText(s,0,0,w)}
    c.restore();
  }
  function slab(x,y,w,h,f=K,edge=B,sw=4,lean=7){
    const l=x-w/2,t=y-h/2;
    poly([l+lean,t,l+w+lean,t,l+w-lean,t+h,l-lean,t+h],f,edge,sw);
  }
  function spark(x,y,r,f,edge=B,n=10){
    const pts=[];
    for(let j=0;j<n*2;j++){
      const a=j*pi/n+time*.55,k=j%2?r*.48:r;
      pts.push(x+Math.cos(a)*k,y+Math.sin(a)*k);
    }
    poly(pts,f,edge,3);
  }
  function meter(x,y,w,h,p,f){
    p=clamp(p,0,1);
    slab(x+w*.5,y,w,h,"#0e0921","#090620",4,h*.13);
    if(p>0){
      slab(x+w*p*.5,y,w*p,h-1,f,null,0,h*.13);
      line(x+2,y-h*.32,x+w*p,y-h*.32,"#ffffff83",h*.17);
    }
    for(let i=1;i<10;i++)line(x+w*i*.1+1,y-h*.5,x+w*i*.1-1,y+h*.5,"#1307297a",1.5);
  }
  // Gutter positions in the original 404 px atlases. Some glove and boot
  // silhouettes exceed a quarter of the canvas and extend into the next pose.
  const gutters={
    bandits:[[0,98,199,304,404],[0,95,195,305,404],[0,95,189,305,404]],
    raiders:[[0,96,199,305,404],[0,95,197,305,404],[0,95,195,304,404]],
    foes:[[0,97,200,304,404],[0,97,197,304,404],[0,96,196,304,404]],
    chiefs:[[0,97,198,304,404],[0,92,192,306,404],[0,94,189,304,404]]
  };
  function tile(id,index,x,y,w,h=w,flip=false,form=0){
    const key=id+"."+index+"."+form;
    let im=sprites[key];
    if(!im){
      const src=imgs[id],s=src.width/4,margin=id==="bosses"?2:1;
      im=document.createElement("canvas");im.width=im.height=Math.floor(s-2*margin);
      const pen=im.getContext("2d");
      if(form)pen.filter="hue-rotate("+(form===1?115:241)+"deg) saturate(1.24)";
      const row=index>>2,slot=index%4,cuts=gutters[id]?.[row];
      if(cuts){
        const width=cuts[slot+1]-cuts[slot];
        im.width=width;
        if(form)pen.filter="hue-rotate("+(form===1?115:241)+"deg) saturate(1.24)";
        pen.drawImage(src,cuts[slot],s*row+1,width,s-2,0,0,width,s-2);
      }else pen.drawImage(src,s*slot+margin,row*s+margin,s-2*margin,s-2*margin,0,0,im.width,im.height);
      sprites[key]=im;
    }
    w*=im.width/im.height;
    if(flip){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(im,-w*.5,-h*.5,w,h);c.restore()}
    else c.drawImage(im,x-w*.5,y-h*.5,w,h);
  }
  function cover(id,x,y,w,h,focus=.5){
    const im=imgs[id],ratio=Math.max(w/im.width,h/im.height);
    const sw=w/ratio,sh=h/ratio;
    c.drawImage(im,(im.width-sw)*focus,(im.height-sh)*.44,sw,sh,x,y,w,h);
  }
  function portrait(id,x,y,w,h){
    c.save();slab(x,y,w,h,B,B,5);c.clip();cover(D.heroes[id][2],x-w/2-8,y-h/2,w+16,h,.97);
    c.restore();
  }
  function panel(){
    rect(0,0,1280,720,"#080419bc");
    slab(640,360,1110,621,"#100c29ef",B,9,32);
    slab(640,360,1100,611,null,"#7462aa",2,32);
    slab(640,98,1082,79,"#342356",B,4,4);
    slab(640,98,1082,77,dots,null,0,4);
  }
  function hot(id){return ui.hover===id||ui.focus===id}
  function area(id,label,x,y,w,h){
    buttons.push({id,label:T(label),x,y,w,h});
    if(hot(id))slab(x,y,w+5,h+5,null,W,3,8);
  }
  function button(id,label,x,y,w,h,color=K,size=26){
    const active=hot(id);
    const dy=ui.down===id?3:active?-2:0;
    const col=active&&id!=="dash"?Y:color,bright=col===Y||col===C||col===G;
    slab(x,y+5,w,h,"#080519",B,5);
    slab(x,y+dy,w,h,col,B,4);
    slab(x,y+dy,w-5,h-5,null,bright?"#fff6ac":"#b098d580",2,6);
    slab(x+3,y+dy-h*.27,w-6,h*.39,"#ffffff12",null,0,3);
    text(label,x,y+dy,size,bright?B:W,bright?0:4,"center",w-16);
    area(id,label,x,y,w,h);
  }
  function rays(){
    for(let i=0;i<46;i++){
      const a=i*29.45+time*.06,x=Math.sin(a)*1110,y=Math.cos(a)*670;
      const a0=.48+.17*Math.sin(i*5.9);
      poly([640+x,340+y,640+x-y*.05,340+y+x*.04,640+x*a0,340+y*a0],i%2?"#ff6c5f24":"#fff7bf26");
    }
  }
  function heroPlate(i,x,y,w,h,focus,tag,locked){
    const hro=D.heroes[i],col=hro[6],id="hero"+i;
    slab(x,y+5,w,h,B,B);
    c.save();slab(x,y,w,h,col,focus?Y:B,6);c.clip();
    cover(hro[2],x-w/2-9,y-h/2,w+18,h,.98);
    if(locked)rect(x-w,y-h/2,w*2,h,"#0c0523b9");
    rect(x-w,y+h*.08,2*w,h*.43,gradient(y+h*.08,h*.43,"#08061700","#060519f3"));
    c.restore();
    text(locked?"?":hro[0],x-5,y+h*.34,19,focus?Y:W,3,"center",w-5);
    if(focus){
      slab(x,y,w,h,null,Y,4);
      if(tag){slab(x-w*.31,y-h*.44,37,24,Y);text(tag,x-w*.31,y-h*.44,20,B,0)}
    }
    area(id,hro[0],x,y,w,h);
  }
  function controls(){
    const {profile:p}=ui;
    button("lang",["EN","中文","日本語"][p.language],976,43,93,43,Y,23);
    button("mute",p.sound?"SOUND ON|声音开|音あり":"MUTED|已静音|消音",1091,43,110,43,K,20);
    button("help","?  HELP|玩法|遊び方",1200,43,90,43,C,22);
  }
  function menu(){
    const p=ui.profile,id=ui.mode===2?(ui.day+ui.seat)%8:ui.pick[ui.seat],H=D.heroes[id];
    cover(H[2],0,0,1280,720,1);
    rect(0,0,1280,720,gradient(0,720,"#16092798","#1c033411","#13042390","#100822"));
    const veil=c.createLinearGradient(10,0,804,0);
    veil.addColorStop(0,"#0b0625f7");veil.addColorStop(.4,"#210739be");veil.addColorStop(1,"#24032400");
    poly([0,0,779,0,538,720,0,720],veil);
    poly([0,0,555,0,329,720,0,720],dots);
    rays();
    for(let i=0;i<64;i++){
      const x=(i*353+time*58)%1340,y=(i*97-time*(20+i%3*13)+200000)%720;
      line(x,y,x-3-i%4,y+4+i%3,i%3===1?"#ffdd64ad":"#fff3e965",i%4+1);
    }
    c.save();c.translate(303,230+Math.sin(time*2)*4);c.rotate(-.04);
    c.drawImage(imgs.logo,-259,-165,518,330);c.restore();
    slab(116,39,179,35,R);
    text("ROARCAST",116,39,29,W,3);
    tile("armory",10,250,39,42);text(p.coins,279,39,31,Y,5,"left",135);
    controls();
    if(ui.mode!==4)button("nightline","★ NIGHTLINE|★ 午夜专线|★ 深夜特急",541,42,214,43,Y,24);
    if(globalThis.RoarWorld)button("comic","COMICS|漫画|コミック",845,43,129,43,R,22);
    // Hero splash and inventory callout.
    const lock=!S.open(p,id);
    c.save();c.translate(948,313);c.rotate(-.037);
    slab(0,0,495,74,"#09051ed5",B,3,18);
    text(H[0],2,-13,65,H[6],11,"center",410);
    text(lock?(id===8?"Rescue 3 listeners|营救3位听众|リスナー3人を救出":"Clear wave 3|通过第3波|第3波突破"):H[7],0,29,23,W,4,"center",450);
    c.restore();
    text("CHOOSE A HOST|选择主播|DJを選択",748,393,24,Y,5,"center",253);
    button("p1","1P",931,389,66,36,ui.seat===0?Y:K,22);
    button("p2",ui.coop?"2P":"＋ 2P",1013,389,76,36,ui.seat===1?C:K,22);
    button("coop",ui.coop?"CO-OP|双人|協力":"SOLO|单人|ソロ",1152,389,135,36,ui.coop?C:K,22);
    for(let i=0;i<10;i++){
      const a=ui.mode===2?[ui.day%8,(ui.day+1)%8]:ui.pick;
      const tag=i===a[0]?"1P":ui.coop&&i===a[1]?"2P":"";
      heroPlate(i,676+(i%5)*120,465+Math.floor(i/5)*97,109,85,!!tag,tag,!S.open(p,i));
    }
    button("prev","<",88,433,62,54,K,32);
    button("next",">",513,433,62,54,K,32);
    slab(300,434,337,54,"#0f0a2bdf",C,3);
    text(D.modes[ui.mode],300,432,35,W,4,"center",315);
    text(D.modeDesc[ui.mode],300,490,23,"#b7e3ff",3,"center",497);
    if(!reduce)glow(292,560,237,"#fc176f5f");
    button("launch","▶  GO LIVE|▶  开始放送|▶  放送開始",297,566,468,90,Y,57);
    slab(640,674,1310,100,"#0a0624db",B,4);
    text("BEST|最高分|最高点",70,670,22,L,3,"center",100);
    text(String(ui.mode===2?(p.daily===ui.day?p.dailyScore:0):p.high[ui.mode]).padStart(6,"0"),201,673,42,Y,4,"center",153);
    const labels=["AWAKEN|觉醒|覚醒","STUDIO|基地|スタジオ","ARMORY|武器图鉴|武器図鑑","CREW|队员|仲間","BOSSES|首领|ボス図鑑"];
    labels.forEach((s,i)=>button(["tree","studio","armory","crew","bosses"][i],s,404+i*187,668,168,57,i===0?R:i===1?"#374163":K,27));
  }
  function header(title,subtitle){
    panel();
    text(title,158,98,45,Y,5,"left",387);
    text(subtitle,578,99,24,W,4,"left",415);
    button("back","BACK|返回|戻る",1100,97,130,46,C);
  }
  function studio(){
    const p=ui.profile,id=ui.pick[ui.seat];
    header("STUDIO|基地改造|スタジオ","◆ "+p.coins+"    "+T("PERMANENT UPGRADES|永久强化|恒久強化"));
    button("rosterprev","<",202,194,59,49);
    button("rosternext",">",546,194,59,49);
    text(D.heroes[id][0],374,192,37,D.heroes[id][6],5,"center",252);
    text("BROADCAST BASE|广播基地|放送基地",875,191,35,C,4);
    for(let i=0;i<12;i++){
      const n=i<6?id*6+i:60+i-6,lv=p.ranks[n],price=S.cost(p,n);
      const x=i<6?379:883,y=260+(i%6)*68;
      slab(x,y,472,57,"#30264e");
      text(D.upgrades[i],x-211,y-7,24,W,3,"left",184);
      text(D.talents[i],x-211,y+13,16,L,0,"left",184);
      for(let j=0;j<5;j++)slab(x-12+j*19,y,14,23,j<lv?Y:"#181128",B,2,2);
      button("buyrank"+n,lv===5?"MAX":"◆ "+price,x+151,y,125,42,lv===5?K:p.coins>=price?Y:K,23);
    }
  }
  function tree(){
    const p=ui.profile,id=ui.pick[ui.seat],H=D.heroes[id],spec=p.specs[id];
    const total=p.ranks.slice(id*6,id*6+6).reduce((a,b)=>a+b,0);
    header("AWAKENING|英雄觉醒|覚醒",T("TRAIN IN STUDIO|前往基地训练|スタジオで鍛えよう")+"   "+total+" / 30");
    c.save();slab(339,352,325,408,H[6],B,7,27);c.clip();
    cover(H[2],136,143,414,430,.99);
    rect(115,145,430,410,gradient(145,410,"#17072311","#1406221f","#130724e7",B));
    c.restore();slab(339,352,325,408,null,H[6],3,27);
    text(H[0],342,201,47,H[6],8,"center",251);
    text(D.awaken[id],332,430,39,Y,7,"center",285);
    text(D.powers[id],329,474,24,W,4,"center",280);
    text("30 K.O.   /   +50% FIRE RATE|击杀30个 · 攻速+50%|30体撃破・連射+50%",326,518,21,C,4,"center",276);
    button("rosterprev","<",192,600,75,49);
    button("rosternext",">",453,600,75,49);
    for(let i=0;i<10;i++)slab(252+i*15,600,10,17,i===id?H[6]:L,B,1,2);
    text("PICK A PATH   •   SWITCH FREELY|选择路线 · 随时切换|ルートは自由に変更可能",849,181,27,Y,4,"center",575);
    for(let i=0;i<2;i++){
      const x=693+i*291,col=spec===i?i?C:Y:L;
      slab(x,327,269,225,"#271b43",spec===i?col:B,4,15);
      for(let j=0;j<2;j++){
        const y=325+j*75;
        slab(x-94,y,44,44,total>=2+j*2?col:B,B,2,5);
        text("★"+(2+j*2),x-94,y,22,total>=2+j*2?B:L,0);
        const bonus=j===0?effect(...D.branches[id][i]):i?"Slow-mo +0.6s|子弹时间+0.6秒|スロー+0.6秒":"Charge +50%|蓄力速度+50%|溜め速度+50%";
        const color=total>=2+j*2?W:L;
        text(bonus,x+23,y-(j?12:0),j?18:23,color,3,"center",171);
        if(j)text(T(i?"DASH|闪避|回避":"CHARGE|蓄力|溜め")+"  "+T((i?D.counter:D.charged)[id]),x+23,y+13,19,color,3,"center",183);
      }
      button("spec"+i,(spec===i?"◆ ":"")+T(i?"COUNTER|反击|反撃":"POWER|强攻|強攻"),x+11,255,223,45,spec===i?col:K,25);
      line(x-10,440,828,488,spec===i?col:"#856995",5);
    }
    slab(828,506,477,59,total>=6?R:K,total>=6?Y:L,4);
    text("★6   AWAKENING +3s|★6   觉醒时间 +3 秒|★6   覚醒時間 +3 秒",828,506,28,W,4,"center",423);
    button("studio","TRAIN|前往基地|トレーニング",825,600,326,50,C,25);
  }
  function remix(){
    header("CROSS MIX|特殊融合|クロス融合","HOLD BOTH TO ACTIVATE|同时持有即可生效|同時に持つと発動");
    D.mixes.forEach(([id,type,n,name,power],i)=>{
      const x=394+i%2*488,y=221+Math.floor(i/2)*159;
      const part=type==="station"?D.stations[n][1]:type==="weapon"?D.weapons[n]:D.mods[n];
      slab(x,y,455,138,"#241741",B,5,12);
      slab(x-164,y,106,133,"#432954",B,3,11);tile("elements",id%16,x-164,y,99);
      text(name,x+54,y-39,29,Y,4,"center",313);
      text(T(D.weapons[id])+" + "+T(part),x+47,y+2,21,W,3,"center",307);
      text(power,x+44,y+40,22,C,3,"center",307);
    });
  }
  function manual(){
    header("LIVE MOVES|战斗技巧|アクション","DEAD SIGNAL   •   02");
    [
      ["F / U","Hold to charge. Face your target and release. Fire during a dash to launch foes.|按住蓄力，面朝敌人松开。冲刺中攻击可击飞。|長押しで溜め、向けて離す。ダッシュ攻撃で吹き飛ばせ。"],
      ["J / I","Jump over hazards. Strike in midair for a diving shockwave.|跳跃躲避危险，空中攻击触发俯冲震波。|ジャンプで回避。空中攻撃で急降下衝撃波。"],
      ["RT / LT","Right stick aims • RT charge • LT jump • move with your left stick|右摇杆瞄准 · RT 蓄力 · LT 跳跃 · 左摇杆移动|右スティックで照準・RT 溜め・LT ジャンプ・左で移動"],
      ["AIM","Hold the mouse toward foes, or drag from the Strike button on touch.|鼠标按住指向敌人，触屏从重击键拖动瞄准。|マウスを敵へ長押し。タッチは強打からドラッグで狙う。"],
      ["KO","Strike foes marked KO up close to finish, heal and regain your dash.|靠近重击带 KO 标记的敌人可处决、回血并刷新冲刺。|KO 表示に近接強打でとどめ。体力とダッシュが回復。"],
      ["SLOW","Dash just as a shot or charger arrives to slow time for the whole team.|在敌方弹丸或冲锋逼近时闪避，全队进入子弹时间。|弾や突進を寸前で回避すると全員がスローに。"],
      ["30","The violet meter fills with each kill. Awaken your unique power at 30.|击杀积累紫色能量，满30自动觉醒专属技能。|撃破ごとに紫ゲージが溜まり、30で固有技が覚醒。"],
      ["MIX","Find the six instant recipes in Armory. Evolutions can stack with them.|武器图鉴内有六种即时融合，能与进化效果叠加。|武器図鑑の6種の即時融合は進化と重複可能。"],
      ["MAP","Choose Nightline for six stops. Rescue or deliver to reveal a hidden route.|选择午夜专线挑战六站。救援或完成运送可解锁隐藏路线。|深夜特急は全6駅。救助や配達で隠しルートを解放。"]
    ].forEach(([key,info],i)=>{
      const x=224-i*4,y=181+i*53;
      slab(x,y,115,39,i%2?C:Y);text(key,x,y,23,B,0);
      text(info,x+83,y,23,W,3,"left",849);
    });
  }
  function decision(g){
    const {kind,cards}=g.decision,shop=kind==="shop";
    rect(0,0,1280,720,"#090322e3");rays();
    text(shop?D.incidents[5]:"CHOOSE YOUR TRACK|选择下一站|次の駅を選択",640,77,66,Y,9,"center",990);
    const sub=shop?"◆ "+Math.floor(g.parts)+"     "+T("PARTS IN STOCK|可用零件|所持資材"):
      cards.length===2?"Rescue or deliver to open a secret track|救援或运送物资可开启隐藏路线|救助か配達で隠しルート解放":
      "Secret track unlocked • two bosses guard the tunnel|已开启隐藏路线 · 隧道有两位首领|隠し駅開放・ボス2体が待つ";
    text(sub,640,132,25,W,3,"center",1001);
    cards.forEach((item,i)=>{
      const {id,boss,incident,price,sold}=item,x=640+(i-(cards.length-1)/2)*381,y=360,k="stop"+i;
      const co=hot(k)?Y:[C,R,"#d78bff"][i];
      const title=shop?["MED KIT|应急修理|応急修理","HYPE MIX|热血特饮|激熱ミックス",D.weapons[id]][i]:D.stops[id];
      const description=shop?["Relay +100 • HP +60|广播塔+100 · 生命+60|塔+100・体力+60","Full rage + 12 KOs|怒气全满 · 觉醒+12|怒り満タン・覚醒+12","Bonus weapon at slot cap|满槽时加装副武器|満枠なら追加武器"][i]:D.fares[id];
      c.save();slab(x,y,345,385,"#1e1137",B,8,19);c.clip();
      if(!shop){
        c.drawImage(floor(item.scene),0,0,1280,224,x-205,y-164,410,199);
        rect(x-205,y-164,410,199,gradient(y-164,199,"#2314451f","#220d3199"));
        tile("bosses",boss,x+(id===2?56:0),y-64+6*Math.sin(time*3+i),id===2?153:203);
        if(id===2)tile("bosses",(boss+5)%12,x-78,y-64,153,153,true);
      }else{
        spark(x,y-55,91,co,B,13);
        if(i===2)tile("elements",id%16,x,y-53,150);
        else tile("loot",i===0?2:3,x,y-51,144);
      }
      rect(x-200,y+24,400,200,"#201435");rect(x-200,y+24,400,200,dots);c.restore();
      slab(x,y,345,385,null,co,hot(k)?7:3,19);
      slab(x+15,y-166,342,51,co,B,4,4);text(title,x+15,y-166,31,B,0,"center",298);
      text(description,x-6,y+57,22,W,4,"center",302);
      text(shop?"◆  "+price:D.incidents[incident],x-10,y+98,27,Y,4,"center",305);
      const label=shop?sold?"SOLD|已售|売切":price>g.parts?"NEED PARTS|零件不足|資材不足":"BUY|购买|購入":D.bossNames[boss];
      slab(x-16,y+151,287,43,sold||price>g.parts?K:co,B,3);
      text("0"+(i+1)+"    "+T(label),x-16,y+151,24,sold||price>g.parts?L:B,0,"center",257);
      area(k,title,x,y,345,385);
    });
    if(shop)button("stop3","LEAVE MARKET|离开商店|店を出る",640,633,301,57,Y,26);
    else{
      for(let i=0;i<6;i++){
        const x=295+i*138;
        if(i!==5)line(x,623,x+138,623,i<g.wave?Y:L,5);
        ellipse(x,623,21,21,i<g.wave?Y:B,i<=g.wave?Y:L,4);
        text(i+1,x,623,24,i<g.wave?B:W,0);
      }
    }
  }
  function ledger(){
    const p=ui.profile,kind=ui.panel,max=kind==="armory"?40:kind==="bosses"?12:8;
    const seen=kind==="armory"?p.seen:kind==="bosses"?p.bosses:p.survivors;
    header(kind==="armory"?"ARMORY|武器图鉴|武器図鑑":kind==="bosses"?"BOSSES|首领图鉴|ボス図鑑":"LISTENERS|获救的听众|救助した仲間",seen.filter(Boolean).length+" / "+max);
    if(kind==="armory"){
      button("remix","CROSS MIX|特殊融合|クロス融合",866,96,190,44,Y,24);
      text("Rank 3 + matching part = evolution|3级武器 + 对应组件 = 进化|レベル3＋対応パーツで進化",640,173,26,C,3);
      for(let j=0;j<10;j++){
        const i=j+ui.page*10,x=j<5?387:889,y=234+(j%5)*78;
        slab(x,y,462,68,seen[i]?"#3e295f":"#211839");
        tile("elements",i%16,x-187,y,60);
        text(D.weapons[i],x-141,y-13,24,seen[i]?Y:W,3,"left",271);
        text(i<30?"+ "+T(D.mods[i])+"  ►  "+T(D.evolved[i]):D.family[i%10],x-141,y+13,20,i<30?C:L,2,"left",341);
        text(seen[i]===4?"★":seen[i]?"LV "+seen[i]:"–",x+189,y-12,20,Y,2);
      }
      button("bookprev","<",522,618,82,44);
      text((ui.page+1)+" / 4",640,619,26);
      button("booknext",">",760,618,82,44);
    }else if(kind==="bosses"){
      text("Equip one defeated boss badge for its perk|击败首领后可装备一个徽章，获得专属加成|倒したボスのバッジを一つ装備",640,161,20,C,3);
      for(let i=0;i<12;i++){
        const x=276+i%4*242,y=254+Math.floor(i/4)*147;
        slab(x,y,230,138,seen[i]?"#46214a":"#1c1841",p.badge===i+1?Y:B);
        tile("bosses",i,x,y-24,97);
        text((seen[i]?"★ ":"")+T(D.bossNames[i]),x,y+33,23,seen[i]?Y:W,3,"center",208);
        text(seen[i]?effect(...D.badges[i]):D.warnings[i],x,y+55,17,seen[i]?C:L,2,"center",211);
        if(p.badge===i+1){slab(x+73,y-45,55,27,Y);text("ON",x+73,y-45,20,B,0)}
        area("badge"+i,D.bossNames[i],x,y,225,135);
      }
    }else{
      const bonuses=["Rage +16%|怒气+16%|怒り+16%","HP +1 / s|每秒回复1点|毎秒1回復","Fire rate +8%|射速+8%|連射+8%","Reach +10%|范围+10%|範囲+10%","Loot +25|拾取+25|回収+25","Repair +1 / s|每秒修塔1点|塔を毎秒1修復","XP +15%|经验+15%|経験+15%","Move +5%|移速+5%|移動+5%"];
      text("Reach a listener before the beacon goes out for a team boost this run.|在信标熄灭前靠近听众，为全队提供本局增益。|信号が消える前に近づいて今回のチームを強化。",640,184,25,C,3,"center",968);
      for(let i=0;i<8;i++){
        const x=283+i%4*238,y=314+Math.floor(i/4)*183;
        slab(x,y,217,161,seen[i]?"#413063":K);
        tile("armory",4+i,x,y-30,83);
        text((seen[i]?"★ ":"")+T(D.people[i]),x,y+22,28,seen[i]?Y:W,3);
        text(bonuses[i],x,y+54,19,L,2);
      }
      text(T("RESCUED|营救|救助")+"  "+p.rescues+"     "+T("K.O.")+"  "+p.kills+"     "+T("WIN|胜利|勝利")+"  "+p.wins,640,601,25,Y);
      text(T("SYNCS|超频|シンクロ")+"  "+p.syncs+"      "+T("DELIVERIES|运送|配達")+"  "+p.deliveries,640,633,21,C);
    }
  }


  const views=[["core",0],["lantern",0],["skyway",0],["cities",1],["cataclysm",0],["cities",2],["cataclysm",1]];
  const districts=["Relay Zero|零号中继站|ゼロ中継局","Lantern Pier|灯笼码头|提灯埠頭","Skyway|天空大桥|天空橋","Moon Fair|月光乐园|月光遊園地","Arc Channel|雷暴运河|雷鳴運河","The Foundry|铸造厂|鋳造所","Magma Coast|熔岩海岸|溶岩海岸"];
  function floor(scene){
    if(city[scene])return city[scene];
    const img=document.createElement("canvas");img.width=1280;img.height=720;
    c=img.getContext("2d");
    const [id,row]=views[scene],bg=imgs[id],n=id==="cities"?3:id==="cataclysm"?2:1;
    c.drawImage(bg,0,bg.height/n*row,bg.width,bg.height/n,0,-15,1280,n>1?209:303);
    // The back wall and deck are pre-rendered once per venue. Tint each roof
    // to match its skyline and reflect the city into the upper deck.
    c.save();
    c.globalAlpha=.99;
    if(scene)c.filter="hue-rotate("+[0,52,96,-26,-61,144,102][scene]+"deg)";
    c.drawImage(imgs.roof,0,87,1280,614);c.restore();
    c.save();c.globalAlpha=.15;c.translate(0,635);c.scale(1,-1);
    c.drawImage(bg,0,bg.height/n*row,bg.width,bg.height/n,0,0,1280,477);
    c.restore();
    rect(0,89,1280,535,gradient(89,535,"#0507246b","#0a0b1e05","#08052229"));
    rect(0,600,1280,120,gradient(600,120,"#06062400","#0b07224d","#06031af5"));
    for(let i=0;i<7;i++){
      const x=100+180*i;
      for(let k=0;k<3;k++)line(x+k*13,151,x-7+k*13,161,"#e3d9c82b",5);
    }
    c=ctx;city[scene]=img;return img;
  }
  function field(g){
    c.drawImage(floor(g.scene),0,0);
    const color=D.stations[g.station][3];
    const vibe=(Math.sin(g.time*12)+1)/2;
    rect(0,138,1280,575,color+"0b");
    c.save();c.globalAlpha=.4+vibe*.42;
    for(let i=0;i<8;i++){
      const x=89+i*163;
      glow(x,152,92,color+"b5");
      line(x-31,146,x+31,146,color,5);
      line(x-19,146,x+19,146,W,2);
    }
    c.restore();
    // Analog spectrum and station-dependent weather.
    for(let j=0;j<54;j++){
      const h=7+Math.sin(j*.54+time*9)*4+Math.sin(j*88-time*7)*4;
      rect(88+j*21,134-h,14,h,color+"cb");
    }
    if(!reduce)for(let i=0;i<58;i++){
      const x=(i*613+time*(g.scene===4?183:28))%1280;
      const v=130+(i*137+time*(g.scene===4?512:26+i%23))%550;
      const y=g.scene===6?830-v:v;
      if(g.scene===4||g.station===1)line(x,y,x+7,y+18,"#93ccff76",1);
      else line(x,y,x+3,y-2-i%4,g.scene===6?"#ff944dab":color+"92",i%3+1);
    }
    // Moving spread of light across the relay ring.
    c.save();c.translate(640,389);c.scale(1,.838);
    c.rotate(time*.58);
    for(let j=0;j<5;j++){
      c.beginPath();c.arc(0,0,201,j*tau/5,j*tau/5+.47);paint(null,color+"9c",5);
    }
    c.restore();
    // Station signatures react to beat cycles without obscuring hit zones.
    if(!reduce){
      c.save();c.globalAlpha=.35;
      const beat=(g.beat*8)%1;
      if(g.station===4){
        c.save();c.translate(640,389);c.rotate(time*1.75);
        c.beginPath();c.moveTo(0,0);c.arc(0,0,214,0,.54);paint("#39ef9540");
        line(0,0,214,0,G,2);c.restore();
      }else if(g.station===3){
        for(let j=0;j<8;j++){
          const q=offset(g.tower,time*.65+j*tau/8,165+Math.sin(j*.7+time*2)*36);
          glow(q.x,q.y,34,"#cb8affcb");
        }
      }else if(g.station===5){
        for(let i=0;i<8;i++)rect(i%2===0?0:1150,(i*233+time*89)%538+115,130,2+beat*2,"#ff235dc8");
      }else if(g.station===2||g.station===0){
        c.globalAlpha=.3*(1-beat);
        for(const x of [0,1280])glow(x,388,252,color+"b9");
      }
      c.restore();
    }
    heatBand(g);safetyZone(g);
  }
  function station(t){
    c.save();c.translate(t.x,t.y);
    const col=t.flash>0?R:D.stations[ui.g.station][3];
    ellipse(0,5,83,31,"#0b092c9c",B,4);
    ellipse(0,0,74,28,"#442857",B);
    ellipse(0,-7,74,26,"#221834",col);
    for(let j=-1;j<=1;j+=2){
      line(29*j,-20,0,-153,B,13);
      line(29*j,-20,0,-153,"#ac9bc7",6);
      line(31*j,-20,0,-153,"#5b597c",3);
      for(let i=0;i<4;i++){
        const y=-33*i-26;
        line(j*(27-7*i),y,j*(7*i-20),y-33,B,7);
        line(j*(27-7*i),y,j*(7*i-20),y-33,"#746e99",4);
      }
      for(let k=0;k<3;k++){
        c.save();c.globalAlpha=.32+.68*((Math.sin(time*6-k)+1)/2);
        c.translate(0,-151);c.scale(j,1);
        c.beginPath();c.arc(0,0,19+k*10,-.92,.92);paint(null,col,4);c.restore();
      }
    }
    glow(0,-151,54,col+"8f");
    ellipse(0,-151,11,11,col,B,4);ellipse(-2,-155,4,4,W);
    // Cast-metal speaker cabinet, paired bass cones and a station VU meter.
    const chrome=gradient(-74,60,"#fff2b8","#dfadb2","#714369","#37213e","#81495c");
    const enamel=gradient(-68,51,"#fff8bd","#ff885b","#d21c48","#881337","#45113a");
    c.beginPath();c.roundRect(-59,-73,118,63,12);paint(chrome,B,5);
    c.beginPath();c.roundRect(-55,-69,110,56,9);paint(enamel,B,2);
    line(-46,-67,46,-67,"#fff4be",2);
    for(const j of [-1,1]){
      const x=j*31,y=-41;
      ellipse(x,y,22,22,chrome,B,2);
      ellipse(x,y,19,19,gradient(y-18,35,"#1a142e","#48314d","#13203b"),B,2.5);
      arc(x,y,16,3.42,5.3,"#98768a",1.75);
      const throb=reduce?0:Math.sin(time*10);
      ellipse(x,y,13+throb,13+throb,"#18122f","#54476a",1.3);
      ellipse(x,y,8+throb,8+throb,col,B,2.5);
      arc(x,y,5+throb,3.42,5.05,"#fff7dc",1.4);
      for(let k=0;k<8;k++)line(x-10,y-10+3*k,x+10,y-10+3*k,"#0b052d5c",1);
      for(const v of [-1,1])ellipse(50*j,-41+21*v,1.3,1.3,W,B,1);
    }
    rect(-7,-53,14,30,B);
    for(let i=0;i<7;i++){
      const v=(reduce?5:5+2*Math.sin(time*9+i*.1))>i;
      rect(-5,-28-i*3.7,10,2.3,v?(i<3?G:i<5?Y:R):"#693841");
    }
    tile("districts",6,0,-89,69);
    slab(0,-7,100,22,"#241330",B,4,4);
    slab(0,-7,97,20,"#221533",col,1,4);
    for(const j of [-1,1]){
      ellipse(38*j,-7,3.5,3.5,col);ellipse(38*j-1,-8,1,1,W);glow(38*j,-7,11,col+"a8");
    }
    text("ON AIR",0,-7,19,W,2);
    if(t.flash>0)glow(0,-35,98,"#ff1831b0");
    c.restore();
  }
  function device(t){
    ellipse(t.x,t.y+3,37,13,"#0504228f");
    tile("districts",t.type===1?4:2,t.x,t.y-22,73);
    if(t.type===1){const q=offset(t,t.a||0,38);line(t.x,t.y-27,q.x,q.y-27,B,10);line(t.x,t.y-27,q.x,q.y-27,C,5)}
    meter(t.x-28,t.y+6,56,5,t.hp/t.max,t.type===1?C:Y);
  }
  function buildTargets(g){
    if(g.parts<8||g.devices.length>=6||g.over||g.intro>0)return;
    const operator=g.units[0].hp>0?0:1,site=g.buildSite(operator);if(!site)return;
    const {x,y}=site,angle=2*time,preview=hot("build1")?1:hot("build2")?2:0;
    const col=g.parts>=10?C:Y;
    ellipse(x,y+1,39,15,"#0b0a2585",col+"98",2);
    for(let j=0;j<4;j++){
      c.beginPath();c.ellipse(x,y+1,42,18,0,angle+j*pi/2,angle+j*pi/2+pi*.27);paint(null,col,3);
    }
    if(preview){
      c.save();c.globalAlpha=.67;tile("districts",preview===1?4:2,x,y-24,73);c.restore();
    }else{
      line(x-8,y,x+8,y,col,3);line(x,y-6,x,y+6,col,3);
    }
  }
  function routeTargets(g){
    const r=g.route;if(!r)return;
    const dest=g.tower;
    if(r.carrier){
      const p=r.carrier,col=D.rewardColors[r.id];
      c.save();c.setLineDash([12,14]);c.lineDashOffset=-(time*66)%26;
      line(p.x,p.y,dest.x,dest.y,col+"dd",4);c.restore();
      ellipse(dest.x,dest.y,101,49,col+"15",col,3);
      const a=S.direction(p,dest),q=offset(p,a,Math.min(S.dist(p,dest)/2,120));
      c.save();c.translate(q.x,q.y);c.rotate(a);
      poly([-14,-13,11,0,-14,13,-6,0],col,B,3);c.restore();
    }
    for(const node of r.nodes){
      const {id,x,y}=node,col=D.rewardColors[id],beat=Math.sin(time*5)*3;
      glow(x,y-15,88,col+"99");
      poly([x-55,y,x-26,y-82,x+26,y-82,x+55,y],col+"28");
      ellipse(x,y,57,24,"#130c30ab",B,5);
      ellipse(x,y,55,22,null,col,4);
      ellipse(x,y,35+beat,14,null,W,1.5);
      c.save();c.translate(x,y);c.scale(1,.4);c.rotate(time*.8);
      for(let i=0;i<3;i++){
        c.beginPath();c.arc(0,0,66,i*tau/3,i*tau/3+.63);paint(null,col,5);
      }
      c.restore();
    }
  }
  function routeLabels(g){
    const r=g.route;if(!r)return;
    const carrier=r.carrier;
    for(const node of r.nodes){
      const {x,y,id}=node,col=D.rewardColors[id],j=4*Math.sin(time*4);
      poly([x-9,y-11,x,y-3,x+9,y-11],col,B,2);
      c.save();c.translate(x,y-39+j);
      ellipse(0,2,28,28,B,B,2);
      ellipse(0,0,27,27,gradient(-28,56,W,col,"#481647",col),B,2.5);
      ellipse(0,0,22.5,22.5,B,B,3);
      c.save();c.clip();tile(...D.rewardIcons[id],0,0,51);c.restore();
      arc(0,0,24.5,3.7,4.84,W,2);c.restore();
      slab(x,y-83+j,141,29,col,B,3,5);
      text(D.rewards[id],x,y-83+j,20,B,0,"center",122);
    }
    if(carrier){
      const {x,y}=carrier,col=D.rewardColors[r.id],d=carrier.face===1?-1:1;
      ellipse(x+d*40,y-57,19,19,B,col,3);
      tile(...D.rewardIcons[r.id],x+d*40,y-57,35);
    }
    const info=carrier?(carrier.i?"2P   ":"1P   ")+T("RETURN TO RELAY|送回广播塔|放送塔へ戻れ"):
      r.nodes.length===1?"RECOVER THE PACKAGE|取回队友的物资|荷物を回収":
      "PICK ONE • RUN IT HOME|二选一 · 送回广播塔|どちらか1つを塔へ";
    const col=r.life<3?R:carrier?D.rewardColors[r.id]:Y;
    const y=145;
    slab(640,y,384,36,"#0d0927ef",B,3,6);
    text(info,612,y,22,W,2,"center",294);
    slab(800,y,64,36,col,B,3,6);text(Math.ceil(r.life)+"s",800,y,23,col===R?W:B,0);
    rect(447,y+17,377*r.life/12,3,col);
  }
  function syncEffect(e,x,y,p){
    const col=D.stations[e.id][3];
    if(!reduce){
      glow(x,y,150*(1-p*.5),col+"7c");
      c.save();c.translate(x,y);c.scale(1,.64);
      for(let j=0;j<3;j++){
        const a=e.id*.53+j*tau/3+p*2.4,r=65+124*Math.sin(p*pi*.53);
        c.beginPath();c.arc(0,0,r,a,a+.6);paint(null,col,12*(1-p)+1);
        c.beginPath();c.arc(0,0,r-9,a,a+.42);paint(null,W,3);
      }
      for(let j=0;j<26;j++){
        const a=tau*j/26+e.id,k=(1+p*(3-p*2))*(76+j%3*8);
        const q=offset({x:0,y:0},a,k),l=offset(q,a,7+j%4*7);
        line(q.x,q.y,l.x,l.y,j%3?col:W,4);
      }
      c.restore();
    }
    const tx=clamp(x,140,1143),ty=clamp(y-110-p*23,187,532);
    c.save();c.translate(tx,ty);c.rotate(-.07);
    slab(0,0,222,37,B,col,3,9);
    tile("volley",e.id+3,-81,0,60);
    text(T(D.pulses[e.id])+" ×"+e.chain,21,0,24,W,3,"center",161);c.restore();
  }
  // Crossing lights and the nose of the elevated train use the exact same
  // coordinates as its moving damage strip. Both rails remain visible on mute.
  function incident(g){
    const a=g.incident;
    if(!a)return;
    const {id,x,y,tick}=a;
    if(id===1){
      rect(0,y-48,1280,96,"#18112ca8");
      for(let j=0;j<31;j++)slab(j*43,y,14,86,"#583449",B,2,4);
      for(const h of [y-30,y+30]){
        line(0,h,1280,h,B,15);line(0,h,1280,h,"#b3c3da",7);
        line(0,h-3,1280,h-3,W,2);
      }
      if(tick>2.4){
        rect(0,y-48,1280,96,"#fe185b5b");
        for(let i=0;i<15;i++)text("»",(i*92+time*292)%1340-30,y,52,Y,5);
        text("!",92,y-52,57,R,7);
      }else{
        c.save();c.translate(x,y);
        for(let i=0;i<2;i++){
          const dx=-104+i*203;
          slab(dx,0,202,90,B,B,6,7);slab(dx,-12,192,62,"#c13435",B,4,7);
          slab(dx,-29,190,36,"#ff9540",B,3,6);
          for(let j=0;j<4;j++){
            const u=dx-68+j*44;
            slab(u,-23,35,31,"#382555",B,4,6);line(u-5,-32,u+5,-32,C,4);
            ellipse(u,32,16,15,"#57415b",B,4);ellipse(u,32,6,6,Y);
          }
          slab(dx,8,187,11,Y,B,3,5);
        }
        poly([150,-61,185,-59,221,-5,209,37,141,39],R,B,6);
        tile("bosses",1,155,-28,130);
        poly([209,-6,371,-69,365,58,211,15],"#fff16374");
        glow(212,1,87,"#fffb8fa9");ellipse(212,1,10,16,W,Y,3);
        for(let j=0;j<13;j++)line(-210-j*5,j*7-44,-293-j*11,j*7-44,j%2?Y:W,2);
        c.restore();
      }
    }else if(id===5||id===6){
      const col=id===5?Y:G;
      ellipse(x,y,69,35,col+"3e",col,4);
      ellipse(x,y,52+6*Math.sin(time*8),24,null,W,2);
      glow(x,y-30,98,col+"59");
      if(id===5)tile("deck",2,x,y-37,102);
      else tile("loot",5,x,y-37,82);
      slab(x,y-86,175,31,col,B,3,5);
      text(id===5?"MARKET|商人|商人":"SOS",x,y-86,24,B,0);
    }
  }
  function threat(g){
    const a=g.incident;
    if(g.slow>0){
      slab(1024,145,247,34,B,C,3);
      text("BULLET TIME|子弹时间|スローモーション",1024,145,24,C,4,"center",226);
    }
    if(!a)return;
    if(a.id===0){
      const beam=c.createRadialGradient(640,413,33,640,413,310);
      beam.addColorStop(0,"#0604190d");beam.addColorStop(1,"#060419cc");
      c.save();c.globalAlpha=a.flare?1-a.flare*.9:1;
      c.beginPath();c.rect(0,0,1280,720);
      for(const p of g.units){
        c.moveTo(p.x+141,p.y-28);c.arc(p.x,p.y-28,141,0,tau,true);
      }
      c.fillStyle=beam;c.fill();c.restore();
      for(const p of g.units)ellipse(p.x,p.y-28,141,141,null,"#60ecff62",2);
    }else if(a.id===3&&!reduce){
      for(let j=0;j<8;j++)rect((time*491+j*121)%1280,120+j*64,222,4,"#c23ed051");
    }
    const x=245,y=145,col=a.id===6?G:a.id>=4?Y:R;
    slab(x+44,y,271,34,"#100524ec",col,3,6);
    text(D.incidents[a.id],x+18,y,23,W,3,"center",183);
    text(Math.ceil(a.left)+"s",x+144,y,22,Y,3,"center",49);
    if(!g.route||a.id===3){
      const w=g.route?318:484;
      slab(640,595,w,34,"#130720e9",col,2);
      text(D.signals[a.id],640,595,21,W,3,"center",w-20);
    }
  }
  function flashFX(e,x,y,p){
    const col=D.heroes[e.id]?.[6]||Y;
    if(e.kind==="strike"){
      const r=e.r,span=1.09+e.c*.55;
      c.translate(x,y);c.rotate(e.angle-span+span*2*Math.sin(p*1.54));
      c.scale(1,.94);
      for(let i=0;i<3;i++){
        const rad=r*(.94-i*.14);
        c.beginPath();c.arc(0,0,rad,-span*1.35,0);
        c.quadraticCurveTo(rad*.78,-.08*rad,Math.cos(-span*1.35)*rad,Math.sin(-span*1.35)*rad);
        paint(i===1?W:col,B,2);
      }
      spark(r*.93,-3,31*(1-p),Y,B,6);
    }else if(e.kind==="land"||e.kind==="jump"){
      const r=e.r||73;
      concussion(x,y+17,r,p,col);
      if(!reduce&&e.kind==="land"){
        for(let j=0;j<8;j++){
          const a=tau*j/8,u=x+Math.cos(a)*r*Math.sqrt(p),v=y+18+Math.sin(a)*r*.48*Math.sqrt(p);
          c.save();c.translate(u,v-(22+j*4)*4*p*(1-p));c.rotate(j*8+p*6);
          tile("ordnance",8,0,0,19*(1-p));c.restore();
        }
      }
    }else if(e.kind==="execute"){
      spark(x,y-46,81*(1-p),R,B,14);
      text("K.O.!",x,y-55-p*46,54,Y,7);
    }else if(e.kind==="shatter"){
      for(let j=0;j<7;j++){
        const q=offset(e,tau*j/7,21+p*69);
        c.save();c.translate(q.x,q.y-32);c.rotate(j+p*4);tile("ordnance",10,0,0,22*(1-p));c.restore();
      }
    }
  }
  function flare(p){
    const {charge,x,y,aim}=p,col=D.heroes[p.id][6];
    if(p.awake>0){
      glow(x,y-37,116,col+"91");
      c.save();c.globalAlpha=.87;
      worldHeat(x,y,121,112,p.id*.77,!!p.i);c.restore();
      if(!reduce)for(let j=0;j<8;j++){
        const phase=(clock*.82+j*.37)%1,a=j*2.31+time*2,rad=43+11*phase;
        const u=x+rad*Math.cos(a),v=y-97*phase+15*Math.sin(a);
        trail(u,v,u-3,v+13,2,Y);
      }
    }
    if(charge>0){
      const r=148+97*charge;
      c.save();c.translate(x,y-16);c.rotate(aim);
      const span=1.1+charge*.42;
      c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-span,span);c.closePath();paint("#ffde281d","#fff4b2bf",2);
      line(21,0,r,0,Y,3);poly([r+7,0,r-20,-13,r-11,0,r-20,13],Y,B,2);c.restore();
      meter(x-37,y+21,74,10,charge,Y);
    }
  }
  function fighter(p,ghost=false){
    const H=D.heroes[p.id],color=p.i?Y:C,s=105;
    const frame=p.hp<=0?9:p.air>0?p.dive?5:2:p.charge>0?4:p.flash>0?7:p.dash>0?2:p.attack>0?4+((clock*22|0)%2):p.moving?1+(clock*14|0)%3:0;
    const h=p.air>0?76*Math.sin(pi*p.air/.53):0;
    const x=p.x,y=p.y-h,bob=Math.sin(clock*6+p.i)*2;
    if(!ghost&&p.hp>0)flare(p);
    ellipse(x,p.y+3,39-h*.15,13,"#0b071fbb",color,2.5);
    if(p.dash>0)for(let j=1;j<=3;j++){
      c.save();c.globalAlpha=.48/j;tile(H[1],frame,x-j*22*p.dx,y-36-j*22*p.dy,s,s,p.face<0);c.restore();
    }
    c.save();
    if(p.flash>0)c.globalAlpha=.62;
    if(p.ifr>0)ellipse(x,y-29,48,49,color+"44",color,3);
    tile(H[1],frame,x,y-36+bob,s,s-bob,p.face<0);
    c.restore();
    if(ghost)return;
    const pulse=p.hp>0&&p.cd<=0&&ui.g.beat>=.75&&ui.g.phase!=="break";
    const l=p.hp<=0?"REVIVE|救援|救助":p.i?"2P":"1P";
    if(p.echo>0){
      const col=D.stations[p.echoColor][3];
      ellipse(x,y-16,73,64,col+"31",W,3);
      ellipse(x,y-16,70,61,null,col,4);
    }
    if(pulse){
      const u=(ui.g.beat-.75)*4;
      const r=reduce?46:45+(1-u)*26;
      ellipse(x,y,r,r*.34,"#ffdd2828",Y,3);
      slab(x,y-101,104,25,Y,B,2,5);
      text(l+"  "+T("DASH!|闪避！|回避！"),x,y-101,18,B,0,"center",90);
    }else text(l,x,y-99,20,color,4);
    meter(x-32,y-84,64,7,p.hp<=0?p.revive/1.7:p.hp/p.max,p.hp<=0?Y:G);
    if(p.rage>=100)glow(x,y-37,72,"#fff77255");
  }
  function mob(e){
    const n=e.type,x=e.x,y=e.y,st=e.entered;
    const sz=e.boss?189:61+e.r*.87;
    if(e.boss&&e.type===4){
      const q=offset(e,e.entered*2.2,152);
      line(x,y-52,q.x,q.y,B,13);line(x,y-52,q.x,q.y,"#bfaaba",6);
      glow(q.x,q.y,52,"#ff43066b");tile("ordnance",3,q.x,q.y,79);
    }
    const z=reduce||e.boss?1:clamp(.54+st*2.67,.54,1);
    ellipse(x,y,sz*.34*z,sz*.115*z,"#070425b8");
    const bob=Math.sin(st*(e.boss?5:9)+e.k)*sz*.035;
    const h=sz-bob+(e.prep>0?-8:0);
    const mid=y-h*.38*z;
    if(e.elite||e.enraged){
      const col=e.elite?Y:R;
      glow(x,mid,sz*.85,col+"96");
      for(let j=0;j<3;j++){
        const u=time*3+j*tau/3;
        c.beginPath();c.ellipse(x,y,sz*.57,sz*.19,0,u,u+1.6);paint(null,col,4);
      }
      text(e.elite?"★":"II",x,y-h*.84,30,col,5);
    }
    const dir=e.face<0;
    c.save();c.translate(x,mid);
    if(e.fly){c.translate(0,-53*Math.sin(e.fly.t*pi/.26));c.rotate(e.fly.t*11)}
    if(e.flash>0&&!reduce){c.rotate(-e.face*.12);c.scale(1.09,.92)}
    c.globalAlpha=e.flash>0?.74:z;
    if(e.boss){
      glow(0,0,128,"#f3215555");
      tile("bosses",n,0,0,sz*z,h*z,!dir);
    }else{
      const row=n%3,group=(n/3|0);
      const name=["foes","bandits","raiders","chiefs","raiders"][group];
      const pose=st<.19?0:e.flash>0?3:e.prep>0?2:(st*7|0)%2;
      tile(name,row*4+pose,0,0,sz*z,h*z,dir,(e.form+group)%3);
    }
    c.restore();
    if(e.form===2||e.fire>0||e.slow>0)ellipse(x,y,sz*.32,sz*.11,null,e.fire>0?"#ff8220":e.slow>0?C:G,2);
    if(e.fire>0){
      c.save();c.globalAlpha=wave(e.fire,0,.18)*.92;
      worldHeat(x,y+6,sz*.81,sz*.61,e.k,!!(e.k%2));c.restore();
    }
    if(e.slow>0){
      c.save();c.globalAlpha=.9;tile("strikes",2,x,y-9,sz*.81,sz*.48);c.restore();
    }
    if(e.hp>0&&e.hp/e.max<(e.boss?.085:.32))text("KO",x,y-h*.83,23,Y,5);
    if(e.stun>0){
      for(let j=0;j<3;j++){
        const a=time*3+j*tau/3;
        spark(x+26*Math.cos(a),y-66+7*Math.sin(a),7,C,B,4);
      }
    }
    if(!e.boss&&e.hp<e.max)meter(x-19,y-59,38,5,e.hp/e.max,R);
    if(e.prep>0)text("!",x,y-h*.9,38,Y,7);
    if(e.boss){
      meter(x-80,y+16,160,9,e.hp/e.max,R);
      text(D.bossNames[n],x,y+33,20,W,4,"center",193);
    }
  }
  function item(q){
    const y=q.y-13+3*Math.sin(q.life*6);
    if(q.type===0){
      const rare=q.value>=2;
      const radius=rare?10:8;
      if(rare)glow(q.x,y,26,"#ffcc2882");
      c.save();c.translate(q.x,y);c.rotate(.12*Math.sin(q.life*3));
      tile("armory",10,0,0,radius*2.3,radius*2.3,false,rare?1:2);
      c.restore();
    }else if(q.type===5){
      const col=q.life<6?R:Y;
      glow(q.x,y,69,col+"ac");
      ellipse(q.x,y+8,36,12,null,col,3);
      tile("armory",q.value+4,q.x,y-7,60);
      text(T("SOS  ")+Math.ceil(q.life),q.x,y-48,22,col,4);
    }else{
      const i=[0,4,2,7,0,0,0][q.type];
      if(q.type>1)glow(q.x,y,43,q.type===6?"#ff1549ce":"#ffdc2896");
      tile("loot",i,q.x,y,q.type===1?26:44);
      if(q.type===6)text("!",q.x,y-31,25,R,5);
    }
  }
  // A stage-space clock drives the contact effects. Each fire has a phase
  // derived from its location so neighbouring tiles never jump in unison.
  const flames=(phase=0)=>reduce?2:Math.floor(clock*13+phase+8)%8;
  const wave=(x,a,b)=>clamp((x-a)/(b-a),0,1);
  function trail(x,y,X,Y,width,tone){
    const pen=c.createLinearGradient(x,y,X,Y);
    pen.addColorStop(0,tone);pen.addColorStop(1,tone.substring(0,7)+"00");
    line(x,y,X,Y,pen,width);
  }
  function arc(x,y,r,from,to,col,w,flatten=1){
    if(r<=0||from===to)return;
    c.beginPath();c.ellipse(x,y,r,r*flatten,0,from,to);paint(null,col,w);
  }
  function worldHeat(x,y,w,h,phase=0,flip=false,form=0){
    tile("inferno",flames(phase),x,y-h*.42,w,h,flip,form);
  }
  function heatBand(g){
    const slow=g.slow>0,active=slow?g.slow:Math.max(...g.units.map(p=>p.awake));
    if(active<=0)return;
    const alpha=wave(active,0,.36),t=reduce?0:clock;
    c.save();
    // Recessed border lighting intentionally sits behind every actor.
    c.beginPath();c.rect(0,116,1280,514);c.clip();
    for(const side of [0,1]){
      c.save();c.translate(side*1280,0);c.scale(side?-1:1,1);
      const strip=c.createLinearGradient(0,0,123,0);
      strip.addColorStop(0,slow?"#00a4ffe6":"#ff4505de");
      strip.addColorStop(.4,slow?"#1872f533":"#ff580027");strip.addColorStop(1,"#16082200");
      c.globalAlpha=alpha;rect(0,100,125,550,strip);
      if(slow){
        // Mirrored radio phase trails, cyan to distinguish them from fire.
        const tint=["#67feff","#699aff","#6dbffe","#fbfdff"];
        for(let j=0;j<9;j++){
          const a=j*.52+t*4.3+side,v=56+j*18;
          c.beginPath();
          c.moveTo(-26,654);
          c.bezierCurveTo(72+v*Math.sin(a)*.4,540,11-v*.24,294,58+39*Math.cos(a),98);
          paint(null,tint[j%4]+(j%3?"95":"2e"),j%3?2:13);
        }
        for(let j=0;j<24;j++){
          const y=607-(j*61+t*64)%540;
          trail(9,y,16+j%5*9,y-11,2,tint[j%4]);
        }
      }else{
        // Local side view for each licking flame. Overlap the roots under the bezel.
        c.save();c.rotate(pi/2);
        c.globalAlpha=alpha*.95;
        for(let j=0;j<6;j++){
          const y=135+j*99+side*18;
          const size=112+22*Math.sin(j*5.41+side*.8+t*3);
          worldHeat(y,11,145,size,side*3+j*3+(j%2),!!(j%2));
        }
        c.restore();
        if(!reduce){
          for(let j=0;j<19;j++){
            const age=(j*.311+clock*.72+side*.53)%1;
            const x=14+age*(54+j%4*23),y=167+j*77%490-62*age+9*Math.sin(j*3+age*8);
            c.globalAlpha=alpha*(1-age);
            trail(x,y,x-13,y+9,1+j%3,j%2?"#ff9432":"#ffe164");
          }
        }
      }
      c.restore();
    }
    c.restore();
  }
  function safetyZone(g){
    const z=g.zone,gas=g.incident?.id===4;
    if(!z)return;
    const top=122+z*.44,bottom=700-z*.44,tone=gas?"#a9ee31":"#ff472e";
    c.save();c.beginPath();c.rect(0,122,1280,578);
    c.rect(z,top,1280-2*z,bottom-top);c.clip("evenodd");
    rect(0,122,1280,578,tone+"35");
    // The actual damage boundary stays precise as the safe area contracts.
    const t=reduce?0:clock;
    for(const base of [0,1]){
      c.save();c.translate(base*1280,0);c.scale(base?-1:1,1);
      const pen=c.createLinearGradient(0,0,z+1,0);
      pen.addColorStop(0,gas?"#44551cc7":"#5b0c1c99");
      pen.addColorStop(1,tone+"38");
      rect(0,121,z,582,pen);
      for(let i=0;i<10;i++){
        const x=z*(.43+.42*Math.cos(2*i+t+base)),y=143+i*57+9*Math.sin(i+t);
        if(gas){
          c.globalAlpha=.44;
          tile("inferno",14,x,y,203,163,i%2===0,2);
          c.globalAlpha=.8;
          glow(x,y,78,"#90ff3557");
        }else worldHeat(x,y+43,207,137,3*i+base,!!(i%2));
      }
      c.restore();
    }
    c.restore();
    c.save();
    c.strokeStyle=tone;c.lineWidth=2;c.strokeRect(z,top,1280-2*z,bottom-top);
    c.lineDashOffset=-t*19;c.setLineDash([15,11]);c.lineWidth=5;c.strokeStyle=tone+"cf";
    c.strokeRect(z-4,top-4,1288-2*z,bottom-top+8);
    c.restore();
  }
  function warning(q,p,col){
    const {x,y,r}=q;
    const friendly=!!q.p;
    const progress=reduce?.52:p, urgent=!friendly&&p>.76;
    c.save();c.translate(x,y);
    const speed=reduce?0:clock;
    const rot=(friendly?1:-1)*(speed*.73+progress*.7);
    const pen=c.createRadialGradient(0,0,.16*r,0,0,r);
    pen.addColorStop(0,col+"03");pen.addColorStop(.73,col+(friendly?"07":"13"));pen.addColorStop(1,col+(friendly?"3d":urgent?"9c":"57"));
    ellipse(0,0,r,r,pen,col+(friendly?"96":"df"),friendly?1.2:2.1);
    // Telegraph time uses a radial sweep, separate from the damage radius.
    arc(0,0,r-3,-pi*.5,(-.5+2*p)*pi,col,urgent?4:2.3);
    for(let i=0;i<4;i++){
      const a=rot+i*pi*.5;
      arc(0,0,r+2,a-.14,a+.14,B,6);
      arc(0,0,r+2,a-.14,a+.14,urgent?W:col,3.3);
      const reach=r-1-(16-10*progress);
      line(Math.cos(a)*reach,Math.sin(a)*reach,Math.cos(a)*(r-4),Math.sin(a)*(r-4),col,2);
    }
    const lock=6+(1-progress)*11;
    ellipse(0,0,lock,lock,null,col,1.8);
    if(friendly){
      line(-lock-6,0,-lock+3,0,col,2);line(lock-3,0,lock+6,0,col,2);
      line(0,-lock-6,0,-lock+3,col,2);line(0,lock-3,0,lock+6,col,2);
    }else text("!",0,-1,urgent?33:27,W,4);
    c.restore();
  }
  function rail(q,col,p){
    const {x,y,X,Y,r}=q,active=q.delay<=0;
    const length=Math.hypot(X-x,Y-y);
    c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));
    const band=gradient(-r,2*r,col+"75",col+"0c",col+"39",col+"0c",col+"77");
    rect(0,-r,length,2*r,band);
    c.save();c.beginPath();c.rect(0,-r,length,2*r);c.clip();
    const z=reduce?0:time*124%42;
    for(let j=-1;j<length/42+1;j++){
      const u=j*42+z;
      line(u-10,r,u+16,-r,col+"24",9);
    }
    c.restore();
    const h=active?.85:r*(1-p);
    for(const side of [-1,1]){
      line(0,r*side,length,r*side,col,1.5);
      line(0,side*h,length,side*h,active?W:col+"c8",active?6:2);
    }
    for(const xx of [0,length]){glow(xx,0,37,col+"ec");ellipse(xx,0,5,5,W)}
    c.restore();
  }
  function hazard(q){
    const col=q.p?"#ffbf2d":q.type==="toxic"?"#99f83a":R;
    const p=clamp(1-q.delay/q.total,0,1);
    if(q.type==="line"){rail(q,col,p);return}
    if(q.delay>0){
      if(q.type==="lava"){
        c.save();c.globalAlpha=.3+.55*p;
        tile("ordnance",11,q.x,q.y,q.r*1.8,q.r*1.35);
        c.restore();
      }
      warning(q,p,col);
    }else if(q.type==="toxic"){
      const r=q.r;
      glow(q.x,q.y,r,col+"80");
      ellipse(q.x,q.y,r,r,col+"15",col+"c2",2);
      c.save();c.globalAlpha=.48;
      tile("inferno",14,q.x,q.y-6,r*1.65,r*1.61,false,2);c.restore();
      if(!reduce)for(let i=0;i<6;i++){
        const u=(clock*.86+i*.31)%1,dx=Math.sin(i*7.73+clock)*r*.57;
        ellipse(q.x+dx,q.y+r*.3-u*r*.91,(1-u)*7,(1-u)*8,"#c5ff5585",G,1);
      }
    }else if(q.delay<=0&&!q.p){
      ellipse(q.x,q.y,q.r,q.r,col+"23",col+"90",2);
    }
  }
  // Missiles arc toward the painted lock, never toward the current player position.
  function payload(h){
    if(h.delay<=0)return;
    const x=h.x,y=h.y,r=h.r;
    const t=clamp(1-h.delay/h.total,0,1),p=reduce?.93:t;
    const drift=Math.sin(x*.35+y*.12)*34;
    if(h.type==="stomp"){
      const height=reduce?39:Math.min(235,y-126)*(1-p*p*p);
      const size=reduce?128:151+43*p;
      ellipse(x,y,66+p*38,22+p*9,"#15062978");
      c.save();c.translate(x,y-height-size*.31);
      c.rotate(-.21*(1-p));c.globalAlpha=.42+p*.58;
      glow(0,-11,size*.68,"#ff7325bc");
      if(!reduce){
        for(let i=0;i<8;i++){
          const d=i%3===0?-2:1,a=17+i*3+(clock*130+i*37)%63;
          trail(i*21-72,-13,i*21-72+d*8,-13-a,2+i%3,"#ffd249");
        }
      }
      tile("bosses",7,0,0,size,size,x<640);
      c.restore();return
    }
    const hostile=h.type==="blast";
    if(!hostile&&h.type!=="bomb"&&h.type!=="lava")return;
    const lava=h.type==="lava",mine=h.id===39||hostile&&h.total<.6;
    const style=hostile?6:mine?3:h.id===9?0:h.id===19?1:h.id===29?2:h.id===3?4:5;
    const dim=mine?58:lava?68:clamp(r*.8,63,88);
    const a=mine?1:p*p*.54+p*.46;
    const lift=mine?8:Math.max(126,Math.min(293,y-102))*(1-a);
    const dx=mine?0:drift*(1-a);
    const py=y-lift-dim*.25,px=x+dx;
    if(!mine){
      ellipse(x,y,10+15*a,3+7*a,"#160620af");
      c.save();c.globalAlpha=.24+.48*p;
      glow(px,py,dim*1.27,"#ff690cc0");c.restore();
    }
    c.save();c.translate(px,py);c.rotate(mine?0:dx*.004+Math.sin(x)*.13);
    c.globalAlpha=.7+.3*wave(p,0,.3);
    if(!mine&&!reduce){
      const plume=style===0||style===2?"#bc64ff":"#ff7932";
      const h0=dim*(.75+.57*p);
      trail(0,0,dx*.76,-h0*1.13,dim*.28,plume+"bd");
      c.save();c.globalAlpha*=.58;
      tile("ordnance",13,dx*.35,-h0*.99,dim*.72,h0*.97,dx<0);
      c.restore();
      if(!lava){
        const jet=1.29+Math.sin(x+clock*32)*.12;
        c.save();c.translate(0,-dim*.59);c.scale(.59,jet*.79);c.rotate(pi*.75);
        tile("ordnance",12,0,0,dim*.78,dim*.78,false,style===0||style===2?2:0);
        c.restore();
      }
      for(let i=0;i<3;i++){
        const v=(clock*2.3+i/3)%1,k=Math.cos(i*2.97+x)*dim*.43;
        trail(k,-v*dim*.8,k+dx*.29,-v*dim*.8-21,2,"#fff1aa");
      }
    }
    if(hostile)glow(0,0,dim*1.14,"#ff0735ec");
    if(lava){
      worldHeat(0,10,76,105,x%8);
      tile("districts",3,0,0,dim,dim);
    }else tile("ordnance",style,0,0,dim);
    if(hostile)text("!",0,-dim*.59,31,R,4);
    c.restore();
  }
  function concussion(x,y,r,p,col){
    const radius=r*(.23+.91*Math.sqrt(p));
    c.save();c.globalAlpha*=1-p;
    ellipse(x,y,radius,radius*.6,null,col+"91",8-6*p);
    ellipse(x,y,radius*.88,radius*.52,null,W,2.5-1.5*p);
    for(let j=0;j<5;j++){
      const a=j*tau/5+x*.001;
      arc(x,y,radius*1.1,a,a+.53,col,3,.59);
    }
    c.restore();
  }
  function impactFX(e,p){
    const {x,y,r,type}=e,hot=type==="lava"||type==="bomb"||type==="blast";
    if(type==="line"||type==="toxic")return;
    const tone=e.hue?"#ba8eff":hot?"#ff9823":type==="beat"?"#ec75ff":"#6feeff";
    const scale=clamp(r/97,.55,1.53),initial=wave(p,0,.61),end=wave(p,.61,1);
    c.save();c.globalAlpha*=1-end;
    if(hot){
      const frame=reduce?10:8+Math.min(7,Math.floor(initial*8));
      const w=(136+45*initial)*scale;
      glow(x,y-22,w*.85,e.hue?"#a053ff98":"#ff670873");
      if(!reduce&&initial<.66)concussion(x,y,r,initial*1.49,e.hue?"#7ddcff":"#ffd256");
      c.globalAlpha*=(1-end)*.83;
      tile("inferno",frame,x,y-w*(.24+initial*.19),w,w,(e.x|0)%2===0,e.hue);
      if(e.id===29){
        c.globalAlpha*=1-initial;
        tile("strikes",11,x,y-w*.38,w*.87,w*.78);
      }else if(e.id===39){
        c.globalAlpha*=.8*(1-initial);
        tile("strikes",7,x,y-w*.25,w*1.22,w*.8);
      }
    }else if(type==="slash"){
      tile("bursts",0,x,y-21,r*2,r*1.5,x<640);
    }else{
      const u=wave(p,0,.81);
      concussion(x,y,r,u,tone);
      if(type==="stomp"){
        tile("ordnance",11,x,y-2,r*1.71,r*.95);
        c.globalAlpha*=1-u;
        tile("bosses",7,x,y-55,195,195,x<640);
      }else{
        const waveTile=type==="beat"?3:11;
        tile(type==="beat"?"bursts":"strikes",waveTile,x,y-17,r*1.58,r*1.22);
      }
    }
    c.restore();
    if(reduce||initial>=.92||effects.length>90)return;
    const n=hot?7:4;
    for(let i=0;i<n;i++){
      const a=tau*i/n+x*.13,delta=initial*(.81+i%3*.08),dist=r*(.24+delta*.75);
      const u=x+Math.cos(a)*dist,v=y+.53*Math.sin(a)*dist-4*delta*(1-delta)*(32+9*i);
      c.save();c.translate(u,v);c.rotate(delta*(i%2?7:-5)+a);
      c.globalAlpha*=1-initial;
      if(i%2)tile("ordnance",e.id===39?7:e.hue?10:8+i%3,0,0,18*scale);
      else trail(0,1,0,13,3,tone);
      c.restore()
    }
  }
  function underFX(){
    for(const e of effects){
      if(e.kind!=="detonate")continue;
      const age=clock-e.at,p=age/e.life;
      if(p>=1)continue;
      if(["lava","bomb","blast","stomp","dive"].includes(e.type)){
        c.save();c.globalAlpha=(1-wave(p,.46,1))*.84;
        const r=Math.min(155,e.r)*1.5;
        tile("ordnance",14,e.x,e.y+2,r,r*.63,e.x%2<1);
        if(e.type==="lava"||e.type==="bomb"){
          tile("ordnance",15,e.x,e.y+2,r*1.21,r*.8,false,e.hue);
          worldHeat(e.x,e.y+8,r*.73,r*.51,e.r%7,false,e.hue);
        }
        c.restore()
      }
      if(age<e.span)impactFX(e,age/e.span);
    }
  }

  function bullet(b){
    const id=b.id,kind=id%10,r=b.r,col=b.evil?"#ff3154":D.tint[kind];
    c.save();c.translate(b.x,b.y-10);c.rotate(b.a);
    if(b.evil){
      trail(-1,0,-r*3.5-2,0,r*1.3,"#ff4831c0");
      if(b.p.type===0&&b.p.boss){
        c.rotate(-pi*.5);tile("loot",3,0,0,31);
      }else{
        glow(0,0,r*2.55,"#ff133ab3");
        ellipse(0,0,r+1,r+1,"#eb1747",B,2);
        ellipse(0,0,r*.8,r*.8,"#ff6c17","#ffce64",1.4);
        ellipse(1,-1,r*.55,r*.49,W);
      }
    }else if(b.returnShot){
      trail(-1,0,-67,0,r*1.5,"#37eaffea");
      tile("strikes",1,0,0,r*5.3,r*2.7);
    }else if(kind===3&&b.orbit){
      c.rotate(-b.a+time*4);
      tile("armory",id===33?8:6,0,0,r*2.45);
    }else if(kind===7&&b.back!==undefined){
      c.rotate(time*13);tile("bursts",4,0,0,r*2.4);
    }else if(kind===2||kind===5){
      tile(kind===2?"bursts":"strikes",id===32||kind===5?1:id===12?5:9,0,0,5.7*r,3.4*r);
    }else if(b.homing){
      trail(0,0,-58,0,r*1.4,col);
      c.rotate(-pi*.5);tile("ordnance",4,0,0,r*4.1);
    }else{
      trail(0,0,-r*5.1,0,r*1.3,col+"cb");
      trail(0,0,-r*3.3,0,r*.53,"#ffffffcd");
      if(kind===0){tile("ordnance",7,0,0,r*3.9)}
      else{
        ellipse(0,0,r*1.5,r,col,B,1.5);
        ellipse(1,-1,r*.98,r*.45,W);
      }
    }
    c.restore();
  }


  function event(kind,q){
    if(kind==="save"||kind==="pulse"&&q.detonation)return;
    if(kind==="impact"&&q.type){
      if(q.type!=="toxic"&&q.type!=="line"){
        const span=q.type==="bomb"||q.type==="blast"||q.type==="lava"?.61:.39;
        // A single blast can eliminate several overlapping enemies. Keep
        // score, crits and boss KOs, but replace their generic hit flashes.
        for(let i=effects.length-1;i>=0&&effects[i].at===clock;i--){
          const e=effects[i];
          if((e.kind==="hit"||e.kind==="kill"&&!e.boss)&&S.dist(q,e)<q.r+31)effects.splice(i,1);
        }
        const hue=q.id===9||q.id===29||q.id===3?2:0;
        effects.push({kind:"detonate",...q,hue,at:clock,span,life:span+.6});
        if(effects.length>180)effects.shift()
      }
      return;
    }
    if(["strike","land","jump","execute","shatter"].includes(kind)){
      effects.push({kind,...q,at:clock,life:kind==="strike"?.24:kind==="execute"?.59:.39,burst:true});
      if(effects.length>180)effects.shift();
      return;
    }
    if(["build","sync","delivery","parry","ice","pickup"].includes(kind)){
      if((kind==="ice"||kind==="parry")&&(reduce||effects.length>120))return;
      effects.push({kind,...q,at:clock,life:kind==="sync"?.68:kind==="delivery"?.97:.4});
      if(effects.length>180)effects.shift();
      return;
    }
    if(kind==="kill"&&!reduce&&ui.g?.streak>1&&ui.g.streak%7===0){
      effects.push({kind:"word",x:q.x,y:q.y-25,at:clock,life:.53,id:ui.g.streak%10,label:["ZAP!","POW!","KRAK!","BAM!"][ui.g.streak%4]});
    }
    if(kind==="fire"||kind==="impact"||kind==="mend"||kind==="warp"||kind==="revive"||kind==="dash"||kind==="loot"){
      if(kind==="loot"&&q.id===0)return;
      if(kind==="fire"&&reduce)return;
      kind="hit";
    }
    if(["kill","crit","ouch","pulse","slice","arc","hit","rush"].includes(kind)){
      if((reduce||effects.length>120)&&kind==="hit")return;
      effects.push({kind,...q,at:clock,life:kind==="hit"?.15:kind==="arc"?.18:kind==="slice"?.19:kind==="rush"?.58:.39});
      if(effects.length>180)effects.shift();
    }
    if(kind==="streak"&&q.n===200)return;
    if(kind==="streak"&&notices.at(-1)?.kind==="awake")return;
    if(["boss","rush","fusion","rescue","tune","clear","wave","mix","gift","awake","rage","streak"].includes(kind)){
      notices.push({kind,...q,at:clock,life:kind==="boss"?2.1:kind==="rush"?.69:kind==="awake"?.96:1.46});
      if(notices.length>2)notices.shift();
    }
  }
  function fx(){
    for(let i=effects.length-1;i>=0;i--){
      const e=effects[i],p=(clock-e.at)/e.life;
      if(p>1){effects.splice(i,1);continue}
      if(e.kind==="detonate")continue;
      const x=e.x,y=e.y-18,kind=e.kind,color=D.tint[e.id%10]||Y;
      c.save();c.globalAlpha=1-p*.87;
      if(e.burst)flashFX(e,x,y,p);
      else if(kind==="build"){
        const col=e.id?C:G;
        if(!reduce){
          ellipse(x,y+17,30+p*64,11+p*31,null,col,5);
          for(let j=-2;j<=2;j++){
            const dx=18*j;line(x+dx,y+17-p*45,x+dx,y-42-p*81,col,2.3);
          }
        }
        text(e.id?"READY!|就绪！|設置！":"REPAIRED|维修完成|修理完了",x,y-62-p*36,26,col,5);
      }else if(kind==="sync"){
        syncEffect(e,x,y,p);
      }else if(kind==="ice"){
        tile("strikes",1,x,y,74+p*31);
      }else if(kind==="parry"){
        spark(x,y,30+17*p,C,B,8);text("PING!",x,y-24-24*p,25,W,6);
      }else if(kind==="delivery"||kind==="pickup"){
        const col=D.rewardColors[e.id],delivered=kind==="delivery";
        if(!reduce){
          ellipse(x,y+13,36+p*137,13+p*54,null,col,5);
          for(let j=0;j<9;j++){
            const q=offset(e,tau*j/9,32+94*p);spark(q.x,q.y-10-47*p,9*(1-p),j%2?col:Y,B,4);
          }
        }
        if(delivered){
          const y0=y-132-p*29;
          slab(x,y0,274,49,B,col,4,8);
          tile(...D.rewardIcons[e.id],x-101,y0,64);
          text(T(D.rewards[e.id])+"   +2 ◆",x+19,y0,27,W,4,"center",197);
        }
      }else if(kind==="word"){
        c.translate(x,y-63*p);c.rotate(-.17+p*.1);
        const m=1+.32*Math.sin(p*pi);c.scale(m,m);
        spark(0,0,28,color,B,13);text(e.label,0,0,30,W,6);
      }else if(kind==="arc"){
        const X=(e.X+x)*.5+22,Y=(e.Y+y)*.5-15;
        for(const [col,w] of [[color,10],[W,3]]){
          line(x,y,X,Y,col,w);line(X,Y,e.X,e.Y,col,w);
        }
      }else if(kind==="slice"){
        c.translate(x,y);c.rotate(e.angle+(p-.5)*1.8);
        if(e.full)ellipse(0,0,e.r,e.r,null,color,6);
        tile(e.id===11?"strikes":"bursts",e.id===21?4:0,e.r*.6,0,e.r*1.55,e.r*1.86);
      }else if(kind==="pulse"||kind==="rush"){
        const radius=kind==="rush"?454:e.r;
        ellipse(x,y,radius*(.4+p*.65),radius*(.4+p*.65),color+"1f",color,7);
        tile(e.id%2?"bursts":"strikes",kind==="rush"?6:3,x,y,radius*(.7+p*1.3));
      }else if(kind==="crit"||kind==="ouch"){
        text(kind==="crit"?e.n:"−"+e.n,x+14,y-42-34*p,kind==="crit"?26:23,kind==="crit"?Y:R,5);
      }else if(kind==="kill"){
        const size=(e.boss?192:74)*(1+p*.88);
        if(e.boss)tile("inferno",Math.min(15,8+Math.floor(p*8)),x,y-29,size);
        else tile(e.form===2?"bursts":"strikes",7,x,y-6,size);
      }else tile("strikes",11,x,y,(1+p)*43);
      c.restore();
    }
  }


  // The rig stays put while the arena shakes. Glass bars and hotkeys share
  // the same bevels as the exposed radio chassis.
  function chassis(x,y,w,h,color,accent,lean=7){
    slab(x,y+5,w,h,"#07061c",B,3,lean);
    slab(x,y,w,h,color,"#06051a",4,lean);
    slab(x,y,w-4,h-4,null,accent+"99",1.6,lean);
    slab(x+lean*.7,y-h*.34,w-7,h*.20,"#ffffff10",null,0,lean*.18);
    line(x-w*.5+lean+5,y-h*.5+2,x-w*.5+w*.39,y-h*.5+2,accent,2.4);
  }
  function chrome(x,y,w,h,p,tone){
    const width=clamp(p,0,1)*w;
    slab(x+w*.5,y,w,h,"#0e0921","#090620",3,h*.15);
    if(width>0){
      slab(x+width*.5,y,width,h-2,gradient(y-h*.5,h,W,tone,tone,tone+"aa"),null,0,h*.15);
      line(x+width-1,y-h*.33,x+width-3,y+h*.33,W,1.5);
    }
    for(let j=1;j<10;j++)line(x+w*j*.1+1,y-h*.4,x+w*j*.1-1,y+h*.4,"#1712358c",2);
  }
  function pilot(p){
    const x=p.i?903:18,w=239,H=D.heroes[p.id],hue=p.i?Y:C;
    chassis(x+173,51,352,80,"#180f33f7",hue,10);
    slab(x+44,52,85,86,hue,B,4,9);
    c.save();slab(x+44,51,80,80,B,null,0,9);c.clip();cover(H[2],x-45,-8,158,125,.98);c.restore();
    slab(x+19,85,45,20,hue,B,3,5);text(p.i?"2P":"1P",x+19,85,17,B,0);
    text(H[0],x+102,28,26,hue,3,"left",138);
    text(Math.ceil(p.hp)+" / "+p.max,x+338,29,20,W,3,"right",99);
    chrome(x+99,52,w,16,p.hp/p.max,p.hp<p.max*.3?R:G);
    chrome(x+98,73,w-48,11,p.rage/100,Y);
    tile("loot",7,x+99,73,20);
    const label=p.rage>=100?"MAX":Math.floor(p.rage)+"%";
    text(label,x+334,73,17,p.rage>=100?Y:W,3,"right",42);
    const progress=p.awake>0?p.awake/(p.rank>=6?12:9):p.meter/30;
    if(progress>0){
      const awake=p.awake>0;
      const chip=awake?Y:"#e179ff";
      slab(x+48,114,91,21,"#170e33",chip,1.5,4);
      text(awake?String(Math.ceil(p.awake))+" s":p.meter+"/30",x+48,114,17,chip,2,"center",75);
      if(awake){
        slab(x+204,115,202,23,B,Y,1.4,4);
        text(D.awaken[p.id],x+204,115,20,Y,3,"center",186);
      }
      rect(x+11,127,77*clamp(progress,0,1),3,chip);
    }
  }
  function topDeck(g,duo){
    rect(0,0,1280,124,gradient(0,124,"#070721f4","#08072dd7","#08072d00"));
    const mid=duo?634:644,col=g.tower.hp<g.tower.max*.26?R:C;
    for(const p of g.units)pilot(p);
    if(!duo){
      chassis(1061,50,269,78,"#190e32f9","#ffb635");
      text(T("SCORE|得分|スコア"),946,36,22,Y,3,"left",68);
      text(String(g.score).padStart(7,"0"),1176,35,34,Y,5,"right",153);
      line(953,55,1167,55,"#ffcc4a58",1.5);
      text("K.O.   "+g.kills,948,70,21,W,3,"left",97);
      text(T("SAVED|获救|救助")+"   "+g.saved,1173,70,21,W,3,"right",110);
    }
    chassis(mid,45,duo?487:494,80,"#0d0624f6",col,10);
    text(T("WAVE|波次|ウェーブ")+"   "+pad(g.wave)+(g.limit===Infinity?"":" / "+pad(g.limit)),mid-142,29,24,Y,3,"center",156);
    text(g.phase==="boss"?"BOSS":duration(Math.max(0,g.duration-g.elapsed)),mid+168,29,31,g.phase==="boss"?R:W,4);
    tile("districts",6,mid-43,28,33);
    text(T("RELAY|电塔|放送塔")+"  "+Math.ceil(g.tower.hp),mid+32,29,22,col,3,"center",119);
    chrome(mid-217,60,434,16,g.tower.hp/g.tower.max,col);
    button("pause","II",duo?1238:1239,duo?132:46,51,50,Y,29);
    meter(16,101,1244,7,g.xp/g.need,"#bc6eff");
    slab(mid,101,144,28,"#39195f","#8c46dc",2.2);
    text("LV "+g.level+"   "+Math.floor(g.xp)+"/"+g.need,mid,101,20,W,3,"center",131);
    if(g.streak>=5){
      const x=75,y=160;
      c.save();c.translate(x,y);c.rotate(-.08);
      slab(0,0,103,46,gradient(-28,52,"#ff5b30","#d31254","#550f49"),B,5,10);
      slab(0,0,103,46,dots,null,0,10);
      text("×"+g.streak,0,-2,39,Y,6,"center",96);
      meter(-53,24,96,7,g.combo/3.55,Y);c.restore();
    }
    if(duo)text(g.score,1183,172,23,Y,4);
  }
  function actionKey(id,x,w,key,label,glyph,col,progress=0){
    const hover=hot(id),down=ui.down===id,dy=down?3:hover?-3:0;
    const bg=down||hover?W:col;
    c.save();c.translate(x,675+dy);
    const bright=[Y,C,G,W].includes(bg),fg=bright?B:W;
    const shade=bg===R?"#bf104b":bg===Y?"#ff8f10":bg===C?"#079cde":bg===K?"#211836":bg===W?"#ffe36d":"#4d1d95";
    chassis(0,0,w,61,gradient(-32,60,bg,bg,shade),bright?W:"#E6A1FE",6);
    c.save();slab(0,0,w-4,55,null,null,0,6);c.clip();
    slab(-w*.36,0,w*.42,62,"#13052294",null,0,9);
    if(progress>0)rect(-w*.5,18,w*clamp(progress,0,1),8,Y);
    c.restore();
    tile(...glyph,-w*.5+23,1,48);
    const keyText=key&&!ui.touch?key+"   ":"";
    const visible=keyText+T(label);
    text(visible,21,id==="dash"?-4:0,22,fg,bright?0:3,"center",w-50);
    c.restore();area(id,visible,x,675,w,61);
  }
  function mixer(g){
    rect(0,631,1280,89,gradient(631,89,"#38284a","#100923","#0e071e"));
    line(0,631,1280,631,B,5);line(0,634,1280,634,"#765693",2);
    const s=D.stations[g.station],color=s[3];
    chassis(162,676,279,69,"#18122f",color,7);
    for(let i=0;i<7;i++){
      const h=9+26*Math.abs(Math.sin(i*14+g.beat*tau*4));
      rect(36+i*7,677-16,5,33,color+"1a");
      rect(36+i*7,677-h/2,5,h,color);
      rect(36+i*7,674-h/2,5,2,W);
    }
    text(s[1]+"  "+s[2],192,663,23,color,4,"center",190);
    text(s[4],182,692,17,W,2,"center",202);
    area("stations",s[1],162,676,279,69);
    tile("loot",4,339,661,40);text(Math.floor(g.parts),339,696,23,Y,3);
    for(let i=0;i<3;i++){
      const x=432+i*108;
      const label=["1  FIX|1 修复|1 修理","2  TURRET|2 炮台|2 砲台","3  WALL|3 路障|3 防壁"][i],cost=[6,10,8][i];
      const ok=g.parts>=cost&&(i===0||g.devices.length<6);
      chassis(x,674,95,60,ok?"#3d2d5f":"#201532",ok?"#aa91cb":"#533d73",6);
      text(label,x,662,20,ok?W:L,2,"center",82);
      tile(i?"districts":"armory",[8,4,2][i],x-18,687,29);
      text(cost,x+9,687,21,ok?Y:L,3,"left",29);
      area("build"+i,label,x,674,96,61);
    }
    const one=g.units[0];
    const sync=g.beat>=.75&&one.cd<=0&&g.phase!=="break"&&g.intro<=0;
    const dash=sync?"DASH!|闪避！|回避！":one.cd>0?one.cd.toFixed(1):"DASH|闪避|回避";
    actionKey("strike",777,129,"F",one.charge>0?Math.floor(one.charge*100)+"%":"STRIKE|重击|強打",["loot",5],one.charge>0?Y:R,one.charge);
    actionKey("jump",916,120,"J",one.jumpCD>0?one.jumpCD.toFixed(1):"JUMP|跳跃|跳躍",["armory",5],one.jumpCD>0?K:"#8846d1");
    actionKey("dash",1056,132,"",dash,["loot",7],one.cd>0?K:sync?Y:C);
    if(sync&&!reduce)glow(1068,695,71,"#ffca2557");
    for(let j=0;j<8;j++){
      const lit=g.beat*8>j;
      slab(1034+j*10.2,692,9,5,j>5?lit?W:"#a26d09":lit?W:"#170b2a",B,1,1);
    }
    actionKey("rush",1196,116,"E",one.rage>=100?"RUSH!|必杀！|必殺！":Math.floor(one.rage)+"%",["districts",11],one.rage>=100?Y:R,one.rage/100);
  }
  function hud(g){
    const duo=g.units.length===2;
    topDeck(g,duo);
    if(g.station===4){
      for(const e of g.enemies){
        if(e.goal===g.tower||e.action<.45){
          line(e.x,e.y,e.goal.x,e.goal.y,"#60ffbc64",2);
          text("!",e.x,e.y-61,21,Y,3);
        }
      }
      for(const q of g.items)if(q.type>1)ellipse(q.x,q.y-16,34,34,null,G,2);
    }
    if(g.time<7&&g.wave===1&&!g.incident){
      const tutorial=ui.touch?"DRAG TO MOVE • HOLD STRIKE TO AIM|拖动移动 · 拖动重击键瞄准|ドラッグ移動・強打から照準":
        "WASD • MOVE   /   F • CHARGE   /   J • LEAP   /   SPACE • DASH   /   R • TUNE|WASD 移动 · F 蓄力 · J 跳跃 · 空格 闪避 · R 换台|WASD 移動・F 溜め・J ジャンプ・スペース 回避・R 選局";
      slab(640,609,743,32,"#110c2bd0",B,2);
      const tip="Dash on yellow to deflect shots and trigger your FM skill.|闪避键亮黄时，闪避可反弹子弹并发动频道技能。|回避が黄色に光ったら、弾を弾いて局のスキルを発動。";
      text(g.beat>=.75||g.time>3.55?tip:tutorial,640,609,21,W,3,"center",713);
    }
    if(ui.stick){
      const v=ui.stick;
      ellipse(v.x,v.y,68,68,"#140d3898","#ffffffa0",3);
      ellipse(v.x+v.dx*50,v.y+v.dy*50,29,29,"#40e7ffc2",B,3);
    }
    mixer(g);
  }
  function story(g){
    while(notices.length&&clock-notices[0].at>notices[0].life)notices.shift();
    const e=notices.at(-1);if(!e)return;
    const t=(clock-e.at)/e.life;
    if(t>=1)return;
    const slide=reduce?0:Math.pow(Math.max(0,1-8*t,8*t-7),2);
    const col=e.kind==="boss"?R:e.kind==="tune"?D.stations[e.id][3]:Y;
    if(e.kind==="streak"){
      const mark=D.streaks[e.id],x=reduce?236:232-450*slide;
      c.save();c.translate(x,213);c.rotate(-.1);
      slab(0,0,368,53,R,B,5,18);slab(0,0,365,50,dots,null,0,17);
      text(mark,0,-4,49,Y,8,"center",327);
      text(e.n+"  K.O.",92,30,26,W,4);c.restore();
      if(e.n>=100&&!reduce)rays();return;
    }
    if(e.kind==="awake"){
      const H=D.heroes[e.id],co=H[6];
      c.save();c.translate(-1360*slide,0);
      if(!reduce)rays();
      poly([-40,162,1350,94,1329,335,-21,431],B,Y,8);c.clip();
      const top=[0,38,8,-61,31,-43,34,-31,25,-12][e.id];
      cover(H[2],-30,top,1350,759,.95);
      poly([0,102,641,89,481,534,-23,453],"#160620dd");
      poly([0,102,641,89,481,534,-23,453],dots);
      text((g.streak>=200?"200 KO • ":"")+T(D.streaks[4]),277,217,52,Y,8,"center",412);
      text(D.awaken[e.id],293,285,71,co,9,"center",504);
      text(D.powers[e.id],267,355,27,W,4,"center",387);c.restore();return;
    }
    if(["rage","mix","gift"].includes(e.kind)){
      const rage=e.kind==="rage",mix=e.kind==="mix";
      c.save();c.translate(922*slide,0);
      slab(978,183,470,73,B,rage?R:C,4,11);
      if(rage)tile("bosses",e.id,795,183,113);
      else tile("elements",(mix?D.mixes[e.id][0]:e.id)%16,795,183,101);
      text(rage?D.bossNames[e.id]:mix?D.mixes[e.id][3]:D.weapons[e.id],1027,170,31,Y,4,"center",317);
      text(rage?"PHASE II|第二阶段|第2形態":mix?D.mixes[e.id][4]:"BONUS WEAPON|特殊武器|特殊武器",1027,200,21,W,4,"center",319);
      c.restore();return;
    }
    if(e.kind==="rush"){
      c.save();c.translate(-875*slide,0);poly([0,146,627,129,505,321,0,349],B,Y,6);c.clip();
      cover(D.heroes[e.id][2],-80,20,688,388,.9);
      text("OVERDRIVE!",233,280,69,Y,11,"center",444);c.restore();rays();return;
    }
    if(e.kind==="clear")return;
    if(e.kind==="boss"&&g.intro>0){
      c.save();
      const f=clamp((1.3-g.intro)*4,0,1),dx=reduce?0:1280*(1-f);
      rect(0,0,1280,720,"#0a052577");rays();
      c.translate(dx,0);c.translate(640,352);c.rotate(-.045);
      slab(0,0,1455,230,gradient(-120,240,"#f6154b","#990f4a","#371641"),B,11,65);
      slab(0,0,1439,216,dots,"#ffad62",4,65);
      if(g.twin){
        tile("bosses",g.twin.type,-456,-17,232);
        tile("bosses",e.id,-306,-12,271);
      }else tile("bosses",e.id,-367,-9,314);
      text("WARNING   /   "+pad(g.wave),123,-75,32,Y,4);
      text(g.twin?T(D.bossNames[e.id])+" × "+T(D.bossNames[g.twin.type]):D.bossNames[e.id],113,-12,g.twin?49:71,W,11,"center",641);
      text(D.warnings[e.id],121,67,31,Y,5,"center",660);
      c.restore();return;
    }
    c.save();c.translate(980*slide,g.route||g.incident?17:0);
    const wave=e.kind==="wave";
    const title=e.kind==="boss"?D.bossNames[e.id]:wave?districts[g.scene]:e.kind==="fusion"?D.evolved[e.id]:e.kind==="rescue"?D.people[e.id]:D.stations[e.id][1];
    const sub=e.kind==="boss"?D.warnings[e.id]:wave?"Keep the last tower on air!|守住最后一座广播塔！|最後の放送塔を守れ！":e.kind==="fusion"?"FUSION!|武器进化！|進化！":e.kind==="rescue"?D.quotes[e.id]:D.stations[e.id][4];
    slab(640,197,479,86,"#120b29ef",col,4,11);
    text(title,640,180,37,col,5,"center",384);
    text(sub,640,217,23,W,3,"center",390);
    if(e.kind==="boss")tile("bosses",e.id,402,196,125);
    if(e.kind==="fusion")tile("elements",e.id%16,402,196,105);
    c.restore();
  }
  function live(g){
    field(g);incident(g);
    underFX();buildTargets(g);routeTargets(g);
    for(const h of g.hazards)hazard(h);
    for(const q of g.items)item(q);
    for(const e of g.enemies.filter(e=>e.y<g.tower.y))mob(e);
    station(g.tower);
    for(const d of g.devices)device(d);
    for(const e of g.enemies.filter(e=>e.y>=g.tower.y))mob(e);
    if(g.station===3){
      const q=offset(g.tower,g.ghost,136);
      c.save();c.globalAlpha=.62;glow(q.x,q.y-33,81,"#bd67ffb3");tile("foes",9,q.x,q.y-28,91,91,Math.cos(g.ghost)>0);c.restore();
    }
    for(const h of g.hazards)payload(h);
    for(const b of g.bullets)bullet(b);
    for(const p of g.units)fighter(p);
    fx();threat(g);hud(g);routeLabels(g);story(g);
    if(g.phase==="break"&&!g.over&&!g.decision){
      slab(640,335,894,315,"#0c0928ed",Y,5,34);
      text(D.stories[g.bossId],640,221,25,W,3,"center",795);
      text(T("WAVE CLEAR|波次完成|ウェーブクリア")+"     +"+(g.station===5?24:12)+" ◆",635,278,53,Y,6);
      text(g.newBadge?T("NEW BADGE|新徽章|新バッジ")+"  •  "+effect(...D.badges[g.bossId]):T("RELAY REPAIRED|广播塔已修复|放送塔を修理"),640,335,24,C);
      text(T("UP NEXT|下一站|次の街")+"   "+T(districts[(g.scene+1)%7]),632,382,30,W,3);
      button("skip",T("NEXT|继续|次へ")+"   "+Math.ceil(g.breakTime),640,449,228,50,C);
    }
  }
  const effect=(k,n)=>T(D.statNames[k])+" +"+n+([4,7,9,10,11,17,18].includes(k)?"":"%");
  function draft(g){
    const {p,cards}=g.draft;
    if(lastDraft!==cards){lastDraft=cards;dealAt=time}
    rect(0,0,1280,720,"#08031cde");rays();
    text(T("LEVEL UP!|升级！|レベルアップ！")+"     "+(p.i?"2P":"1P"),640,83,72,Y,10);
    text("Choose a boost • rank 3 weapon + matching part = evolution|选择强化 · 3级武器与对应组件会自动融合|強化を選ぶ・レベル3武器＋対応パーツで自動進化",640,150,26,W,3,"center",960);
    cards.forEach(({type,id},i)=>{
      const x=270+i*370,y=365,b="draft"+i,co=hot(b)?Y:type==="mod"?C:R;
      const w=type==="weapon"?p.weapons.find(q=>q.id===id):null;
      const deal=reduce?1:clamp((time-dealAt-i*.046)*4.4,0,1);
      c.save();c.translate(x,y+(1-deal)*37);c.scale(.08+.92*Math.sin(deal*pi*.5),1);c.translate(-x,-y);
      const part=type==="mod"&&id<30&&p.weapons.find(q=>q.id===id);
      const evo=w&&w.lv===2&&p.mods.includes(id)&&id<30||part&&part.lv===3;
      let title,sub,small,category;
      if(type==="weapon"){
        title=evo?D.evolved[id]:D.weapons[id];
        category=evo?"FUSION|融合|進化":w?"RANK UP|强化|強化":"WEAPON|武器|武器";
        sub=T(D.family[id%10])+"   •   "+(evo?"MAX":"LV "+(w?w.lv+1:1));
        small=id<30?"◆ "+T(D.mods[id])+"  →  "+T(D.evolved[id]):"★  "+T("High output|强力武器|高出力");
      }else if(type==="mod"){
        title=S.modName(id);category=evo?"FUSION|融合|進化":part?"MATCH!|可融合|対応パーツ":"MODULE|组件|パーツ";
        sub=effect(...S.stat(id));
        small=id<30?T(D.weapons[id])+"  →  "+T(D.evolved[id]):id>=50?T(D.family[(id-50)/5|0]):"ALL|全局强化|全体強化";
      }else{title="REPAIR|修复|修復";category="BONUS";sub="HP +35";small="RELAY +50|广播塔+50|塔+50"}
      const mix=D.mixes.find(([wid,t,n])=>t===type&&n===id&&p.weapons.some(w=>w.id===wid));
      if(mix){
        category="CROSS MIX|特殊融合|クロス融合";small="★ "+T(mix[3])+" • "+T(mix[4]);
      }
      slab(x,y+10,325,366,B,B,6,14);
      slab(x,y,325,366,gradient(183,370,"#44224f","#100d29"),co,hot(b)?8:4,14);
      slab(x+12,y-149,314,53,co,B,3,3);
      text(T(category)+"     0"+(i+1),x+12,y-149,27,B,0,"center",284);
      const art=type==="weapon"?"elements":id%2?"volley":"deck";
      tile(art,art==="deck"?(id/2|0)%12:id%16,x+3,y-46,290,138);
      text(title,x-5,y+59,34,evo?Y:W,4,"center",285);
      text(sub,x-5,y+101,27,C,4,"center",271);
      text(small,x-7,y+146,19,Y,3,"center",288);
      c.restore();area(b,title,x,y,325,366);
    });
    button("reroll",T("REROLL|刷新|引き直し")+"   ×"+g.rerolls,640,625,295,58,g.rerolls?C:K);
  }
  function radio(g){
    header("ON AIR|切换频道|選局","R    ►    FM");
    text("Dash on yellow to reflect shots and fire the station skill.|闪避键变黄时闪避，反弹子弹并发动频道技能。|回避が黄色の時に回避すると反射と局のスキルが発動。",640,156,21,W,2,"center",907);
    D.stations.forEach((s,i)=>{
      const x=396+i%2*488,y=250+Math.floor(i/2)*149;
      const b="tune"+i,col=s[3];
      slab(x,y,451,126,g.station===i?"#492244":K,col,g.station===i?7:2);
      tile("volley",i+3,x-161,y,92);
      text(s[1]+"  "+s[2],x-97,y-27,29,col,3,"left",302);
      text(s[4],x-97,y+5,21,W,3,"left",295);
      text("►  "+T(D.pulseTips[i]),x-97,y+37,20,Y,2,"left",295);
      area(b,s[1],x,y,451,126);
    });
  }
  function pause(g){
    panel();
    text("OFF AIR|暂停|一時停止",640,95,54,Y,6);
    text(T(D.modes[g.mode])+"   /   "+duration(g.time)+"   /   "+T("WAVE|波次|ウェーブ")+" "+g.wave,640,164,28,C);
    g.units.forEach((p,k)=>{
      const y=238+k*114;
      portrait(p.id,246,y,145,96);
      text((k===0?"1P  ":"2P  ")+T(D.heroes[p.id][0]),248,y+33,22,W,4);
      for(let j=0;j<4;j++){
        const w=p.weapons[j],x=433+j*203;
        slab(x,y,185,95,K);
        if(!w){text("–",x,y,39,L);continue}
        text(w.ev?D.evolved[w.id]:D.weapons[w.id],x,y-24,24,w.ev?Y:W,3,"center",160);
        text(w.ev?"★ MAX":"LV "+w.lv,x,y+2,20,C);
        text(w.ev||w.id>=30?D.family[w.id%10]:(p.mods.includes(w.id)?"✓ ":"+ ")+T(D.mods[w.id]),x,y+29,18,L,2,"center",171);
      }
    });
    if(g.units.length===1)text(T("MODS|组件|パーツ")+"   "+(g.units[0].mods.map(n=>T(S.modName(n))).slice(-5).join("  /  ")||"–"),640,356,24,L,3,"center",923);
    button("mute",ui.profile.sound?"SOUND ON|声音开|音あり":"MUTED|已静音|消音",310,470,198,56);
    button("lang",["EN","中文","日本語"][ui.profile.language],524,470,173,56);
    button("help","HOW TO PLAY|玩法|遊び方",753,470,223,56);
    button("stations","RADIO|选台|選局",991,470,192,56);
    button("quit",ui.confirm?"CONFIRM EXIT|确认退出|終了する":"END RUN|结束本局|終了",399,574,327,64,ui.confirm?R:K,31);
    button("back","▶ RESUME|▶ 继续|▶ 再開",846,574,434,67,Y,39);
  }
  function help(){
    header("FIELD GUIDE|作战指南|戦闘ガイド","01 / 02");
    button("manual","MOVES   ►|招式   ►|技   ►",865,96,210,46,Y,26);
    [
      ["LIVE","The signal turned the city wild. Protect the relay and take down every boss.|神秘信号使全城失控，守住广播塔，击败首领。|謎の電波で街が暴走。放送塔を守り、ボスを倒せ。"],
      ["1P","WASD move • Space dash • E rush • auto fire • R change FM • Esc pause|WASD 移动 · 空格闪避 · E 必杀 · 自动射击 · R 换台 · Esc 暂停|WASD 移動・スペース回避・E 必殺・自動射撃・R 選局・Esc 停止"],
      ["2P","Arrows move • K dash • L rush • stand close to revive a partner|方向键移动 · K 闪避 · L 必杀 · 靠近队友可救援|方向キー移動・K 回避・L 必殺・近づいて仲間を救助"],
      ["PAD","Drag to move on touch • gamepad stick, A dash, B rush, RB tune, Start pause|触屏拖动移动 · 手柄摇杆移动 · A 闪避 · B 必杀 · RB 调频 · Start 暂停|タッチで移動・左スティック・A 回避・B 必殺・RB 選局・Start 停止"],
      ["XP","Collect blue shards. Match a rank 3 weapon with its part to evolve.|拾取蓝色碎片。3级武器与对应组件自动融合进化。|青い破片を拾い、レベル3の武器と対応パーツを組み合わせて進化。"],
      ["SOS","Rescue listeners for buffs. Get close to mobs for fast kills. Avoid red zones.|靠近听众营救并强化队伍，贴近敌人提高输出，躲开红区。|仲間を救出して強化。敵に近づくと火力上昇。赤い範囲に注意。"],
      ["1 2 3","1 repairs • Move to pick the nearest site. 2 turret • 3 wall|1 维修和治疗 · 移动选最近空位 · 2 炮台 · 3 路障|1 修復と回復・移動で近い空きを選ぶ。2 砲台・3 防壁"],
      ["FM","Tap the tuner to choose a station. Daily runs use base stats and fixed hosts.|点选电台切换频道。每日挑战固定角色并使用初始属性。|ラジオをタップで選局。デイリーは固定キャラ・初期能力。"],
      ["SYNC","Dash on yellow to deflect shots and use your FM skill. Chain up to three.|亮黄时闪避可反弹子弹并触发频道技能，最多连锁3次。|黄色の時に回避して反射＋局スキル。3回まで連続強化。"],
      ["12s","Pick one supply and return to the tower in 12s. Recover a fallen ally’s cargo.|二选一拾取物资，12秒内送回塔下。可接力倒下的队友。|物資を1つ選び12秒以内に塔へ。倒れた仲間の荷物も拾える。"]
    ].forEach(([key,info],i)=>{
      const x=226-i*4,y=171+i*49;
      slab(x,y,117,38,i%2?Y:C);text(key,x,y,25,B,0);
      text(info,x+84,y,24,W,3,"left",842);
    });
  }
  function result(g){
    panel();
    const win=g.over==="win";
    text(win?"STILL ON AIR!|信号恢复！|放送再開！":g.over==="signedOff"?"OFF AIR|放送结束|放送終了":"SIGNAL LOST|信号中断|信号消失",640,99,57,win?Y:R,7);
    tile("bosses",win?g.bossId:g.phase==="boss"?g.bossId:11,337,354,333);
    text(win?"A million radios answer back.|百万台收音机传来回声。|百万のラジオから応答が届いた。":g.over==="signedOff"?"You signed off early.|你提前结束了放送。|放送を終了した。":g.tower.hp<=0?"The relay fell silent.|广播塔沉默了。|放送塔が沈黙した。":"Your crew went down.|小队全员倒下了。|チームが倒れた。",812,191,30,W,3,"center",565);
    text(String(g.score).padStart(7,"0"),815,267,89,Y,8);
    text(T("WAVE|波次|ウェーブ")+" "+g.wave+"     K.O. "+g.kills+"     "+duration(g.time),809,341,31,C);
    text(T("LISTENERS|获救听众|救助")+"  "+g.saved+"      "+T("CREDITS|奖励|報酬")+"  +"+g.earned,811,406,28,W);
    text(T("SYNCS|超频|シンクロ")+"  "+g.syncs+"     "+T("DEFLECTED|反弹|反射")+"  "+g.returns+"     "+T("DELIVERIES|运送|配達")+"  "+g.deliveries,811,452,23,Y,3,"center",555);
    text(T("PERSONAL BEST|最高分|自己記録")+"  "+ui.profile.high[g.mode],811,495,24,L);
    button("home","LINEUP|选人|選択へ",385,573,300,67,K,29);
    button("launch","GO LIVE AGAIN|再来一局|もう一度",816,573,449,72,Y,37);
  }
  function render(state,t){
    ui=state;buttons.length=0;
    const dt=Math.min(.05,t-last);last=t;
    time=reduce?0:t;
    if(!ui.panel&&!ui.g?.draft&&!ui.g?.decision&&!ui.g?.over)clock+=dt;
    const g=ui.g;
    if(g)live(g);else menu();
    if(ui.panel||g?.draft||g?.decision||g?.over)buttons.length=0;
    if(ui.panel==="studio")studio();
    else if(ui.panel==="help")help();
    else if(ui.panel==="manual")manual();
    else if(ui.panel==="tree")tree();
    else if(ui.panel==="remix")remix();
    else if(g?.decision)decision(g);
    else if(ui.panel==="pause")pause(g);
    else if(ui.panel==="stations")radio(g);
    else if(ui.panel)ledger();
    else if(g?.over)result(g);
    else if(g?.draft)draft(g);
    if(ui.note&&t<ui.until){
      const y=ui.g?567:683;
      slab(640,y,643,50,B,Y,3);
      text(ui.note,640,y,25,Y,2,"center",586);
    }
  }
  return {buttons,load,render,event,reset(){effects.length=0;notices.length=0},T,
    at(x,y){return buttons.findLast(b=>Math.abs(x-b.x)<=b.w/2&&Math.abs(y-b.y)<=b.h/2)}};
})();
