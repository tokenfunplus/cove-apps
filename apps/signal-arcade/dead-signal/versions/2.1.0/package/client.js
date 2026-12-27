"use strict";
(() => {
  const S=Signal,D=Dial,A=Studio,canvas=document.querySelector("canvas"),status=document.querySelector("#status"),keys=document.querySelector("#keys");
  const portrait=matchMedia("(orientation:portrait)");
  const ui={profile:S.profile(),g:null,mode:0,pick:[0,1],coop:false,seat:0,focus:"",hover:"",down:"",panel:"",page:0,confirm:false,
    day:0,touch:matchMedia("(pointer:coarse)").matches,note:"",until:0,stick:null};
  const held=new Set(),taps=[{},{}],padLast=[[],[]],padAxes=[{},{}];
  let store,queue=Promise.resolve(),last=0,acc=0,keyHash="";
  const now=()=>performance.now()/1000;
  const notice=text=>{ui.note=text;ui.until=now()+1.65};
  const Input=()=>ui.g&&!ui.g.over&&!ui.g.draft&&!ui.g.decision&&!ui.panel;
  const Voice=(()=>{
    let ac,vol;
    const buffer={},recent={};
    const cuts={tap:["foley",.75,.145],dash:["foley",1.56,.2],spark:["foley",2.56,.64],rumble:["foley",3.93,1.1],gear:["foley",5.31,.64],roar:["foley",6,1.4],crowd:["foley",7.68,2.7],hit:["hits",.73,.14],punch:["hits",2.22,.17],slamFx:["hits",2.98,.89],zap:["hits",6,.31]};
    function wake(){
      if(!ui.profile.sound||!window.AudioContext)return;
      if(!ac){
        ac=new AudioContext();vol=ac.createGain();vol.gain.value=.58;
        vol.connect(ac.createDynamicsCompressor()).connect(ac.destination);
        for(const [k,v] of Object.entries(Samples)){
          const bytes=Uint8Array.from(atob(v),n=>n.charCodeAt(0));
          ac.decodeAudioData(bytes.buffer).then(b=>buffer[k]=b).catch(()=>{});
        }
      }
      if(ac.state==="suspended")ac.resume().catch(()=>{});
    }
    function play(k,gain=.6,speed=1){
      const [name,at=0,len]=cuts[k]||[k],clip=buffer[name];
      if(!ac||!ui.profile.sound||!clip||ac.currentTime-(recent[k]??-8)<(cuts[k]?.071:3))return;
      const start=ac.currentTime;recent[k]=start;
      const src=ac.createBufferSource(),level=ac.createGain(),end=start+(len||clip.duration)/speed;
      src.buffer=clip;src.playbackRate.value=speed;
      level.gain.setValueAtTime(gain,start);level.gain.setTargetAtTime(0,end-.036,.012);
      src.connect(level).connect(vol);src.start(start,at);src.stop(end);
    }
    function music(){
      if(!ui.profile.sound||!Input()||document.hidden)window.Radio?.stop();
      else window.Radio?.play(D.stations[ui.g.station][0],D.tempos[ui.g.station],()=>ui.g?.beat||0);
      if(vol)vol.gain.value=ui.profile.sound?.58:0;
    }
    return {play,music,wake};
  })();
  function applyLanguage(){document.documentElement.lang=["en","zh-CN","ja"][ui.profile.language]}
  async function load(){
    let raw;
    try{
      if(globalThis.cove){
        await cove.ready;
        await cove.sql.migrate([[{sql:"CREATE TABLE progress(id INTEGER PRIMARY KEY, stats TEXT NOT NULL)"}]]);
        const rows=await cove.sql.query("SELECT stats FROM progress WHERE id=1");raw=rows[0]?.stats;
        store=s=>cove.sql.execute("INSERT INTO progress(id,stats) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET stats=excluded.stats",[s]);
      }else{
        raw=localStorage.getItem("deadSignal.v1");store=s=>localStorage.setItem("deadSignal.v1",s);
      }
      const data=JSON.parse(raw||"{}");
      ui.profile=S.profile(data);
      globalThis.RoarWorld?.restore(data.world);
    }catch{store=null}
    if(!raw)ui.profile.language=navigator.language.startsWith("zh")?1:navigator.language.startsWith("ja")?2:0;
    if(S.open(ui.profile,ui.profile.hero))ui.pick[0]=ui.profile.hero;
    ui.pick[1]=(ui.pick[0]+1)%8;
    const preset=globalThis.ArcadeStart;
    if(!globalThis.cove&&preset){
      if([0,1,2].includes(preset.language))ui.profile.language=preset.language;
      if(preset.nightline)ui.mode=4;
      else if(preset.event)ui.mode=3;
    }
    globalThis.RoarWorld?.bind("signal",()=>save());
    applyLanguage();
  }
  function save(){
    if(!store)return;
    const s=JSON.stringify({...ui.profile,world:globalThis.RoarWorld?.read()});
    queue=queue.then(()=>store?.(s)).catch(()=>{store=null;notice("SAVE UNAVAILABLE|存档失败|保存できません")});
  }
  function event(kind,q){
    A.event(kind,q);
    const V=Voice.play;
    switch(kind){
      case "awake":V("roar");V("hype");V("slamFx");break;
      case "streak":V("crowd",.43,1.03+q.id*.05);V("ko",.47);break;
      case "land":V("slamFx",.47,.84);break;
      case "jump":V("dash",.49,1.45);break;
      case "slow":V("zap",.61,.55);break;
      case "shatter":V("gear",.44,1.58);break;
      case "rage":V("roar",.53,1.2);break;
      case "execute":V("ko",.71);V("slamFx");break;
      case "alert":V("gear",.48,.72);break;
      case "mix":case "gift":V("spark",.65);break;
      case "strike":V("dash",.59,1.4-q.c*.64);break;
      case "kill":V("punch",.41,.9+Math.random()*.4);break;
      case "fire":V(q.id%10===1?"dash":q.id%10===0?"tap":"zap",.24,1.2+Math.random()*.36);break;
      case "ouch":V("punch",.68,.8);break;
      case "impact":V("rumble",.29,1.53);break;
      case "rush":V("slamFx");V("slam",.86);break;
      case "boss":V("roar");V("rumble");break;
      case "tune":Voice.music();V("zap",.56,1.4);break;
      case "clear":case "win":V("crowd",.55);V("ko");Voice.music();save();break;
      case "signedOff":case "lost":V("slamFx",.75,.75);Voice.music();save();break;
      case "fusion":V("hype");V("gear");break;
      case "loot":if(q.id)V("tap",.36,1.45);break;
      case "dash":V("dash",.55,1.25);break;
      case "ready":V("tap",.29,1.82);break;
      case "sync":V("zap",.53,1+q.chain*.19);V("gear",.3,1.75);break;
      case "parry":V("gear",.58,1.39);break;
      case "offer":V("gear",.29,1.16);break;
      case "pickup":V("spark",.47,1.49);break;
      case "delivery":V("spark",.69);V("crowd",.29,1.42);break;
      case "build":case "rescue":case "level":case "revive":V("spark");break;
      case "save":save();break;
    }
  }
  function clearKeys(keepDirection=false){
    if(!keepDirection)held.clear();
    taps[0]={};taps[1]={};ui.stick=null;ui.hand=null;ui.down="";ui.focus="";ui.hover="";
  }
  function panel(name){ui.panel=name;ui.page=0;ui.confirm=false;clearKeys();Voice.music()}
  function exitPanel(){
    if(ui.panel==="manual"){panel("help");return}
    if(ui.panel==="remix"){panel("armory");return}
    if((ui.panel==="help"||ui.panel==="stations")&&ui.g&&ui.backToPause){ui.backToPause=false;panel("pause")}
    else panel("");
  }
  function start(){
    ui.day=Math.floor(Date.now()/86400000);
    ui.g=S.create({profile:ui.profile,mode:ui.mode,players:ui.pick.slice(0,ui.coop?2:1),day:ui.day,emit:event});
    A.reset();panel("");event("wave",ui.g.tower);Voice.play("gear");save();
  }
  function select(id){
    if(!S.open(ui.profile,id)){
      notice(id===8?"Rescue 3 listeners to unlock|营救3名听众后解锁|3人救助で解放":"Defeat the third boss to unlock|击败第3位首领后解锁|第3ボス撃破で解放");return;
    }
    if(ui.mode===2&&!ui.panel){notice("Daily heroes are fixed|每日挑战固定角色|デイリーは固定キャラ");return}
    if(ui.pick[1-ui.seat]===id)ui.pick[1-ui.seat]=ui.pick[ui.seat];
    ui.pick[ui.seat]=id;ui.profile.hero=ui.pick[0];save();
  }
  function activate(id,actor=0){
    if(!id)return;
    Voice.wake();Voice.play("tap",.5);
    ui.focus="";ui.note="";
    const g=ui.g;
    if(id==="mute"){ui.profile.sound=!ui.profile.sound;Voice.wake();Voice.music();save()}
    else if(id==="lang"){ui.profile.language=(ui.profile.language+1)%3;applyLanguage();save()}
    else if(id==="comic"){clearKeys();globalThis.RoarWorld?.open()}
    else if(id==="tree"||id==="remix"||id==="manual")panel(id);
    else if(id==="spec0"||id==="spec1"){
      ui.profile.specs[ui.pick[ui.seat]]=Number(id.slice(-1));save();
    }
    else if(id.startsWith("stop")){
      if(g.chooseStop(Number(id.slice(4)))){clearKeys(true);Voice.music()}
      else notice("Check stock and parts|请检查库存与零件|在庫と資材を確認");
    }
    else if(id==="back")exitPanel();
    else if(id==="launch")start();
    else if(id==="nightline"){ui.mode=4;Voice.play("gear")}
    else if(id.startsWith("badge")){
      const i=Number(id.slice(5));
      if(!ui.profile.bosses[i]){notice("Defeat this boss to earn its badge|击败该首领后解锁徽章|倒すとバッジ解放");return}
      ui.profile.badge=ui.profile.badge===i+1?0:i+1;save();Voice.play("gear");
    }
    else if(id==="home"){ui.g=null;panel("");A.reset()}
    else if(id==="prev"||id==="next")ui.mode=(ui.mode+(id==="prev"?4:1))%5;
    else if(id==="p1")ui.seat=0;
    else if(id==="p2"){ui.coop=true;ui.seat=1}
    else if(id==="coop"){ui.coop=!ui.coop;ui.seat=ui.coop?1:0}
    else if(id.startsWith("hero"))select(Number(id.slice(4)));
    else if(id==="rosterprev"||id==="rosternext"){
      const n=S.open(ui.profile,9)?10:S.open(ui.profile,8)?9:8;
      let i=ui.pick[ui.seat];do{i=(i+(id==="rosterprev"?n-1:1))%n}while(!S.open(ui.profile,i));
      select(i);
    }else if(id.startsWith("buyrank")){
      const n=Number(id.slice(7));
      if(S.train(ui.profile,n)){Voice.play("spark");save()}
      else if(ui.profile.ranks[n]<5)notice("Earn credits in combat|战斗可获取奖励|戦闘でクレジット獲得");
    }else if(id==="booknext"||id==="bookprev")ui.page=(ui.page+(id==="booknext"?1:3))%4;
    else if(id==="stations"||id==="help"){ui.backToPause=ui.panel==="pause";panel(id)}
    else if(id==="quit"){
      if(!ui.confirm){ui.confirm=true;return}
      g.end("signedOff");panel("");
    }else if(id==="skip")g.skip();
    else if(["dash","rush","strike","jump"].includes(id))taps[0][id]=true;
    else if(id.startsWith("tune")){g.tune(Number(id.slice(4)));exitPanel()}
    else if(id.startsWith("build")){
      const type=Number(id.slice(5)),missing=[6,10,8][type]-Math.floor(g.parts);
      if(!g.buy(type,actor)){
        if(missing>0)notice("◆ "+missing+"  "+A.T("MORE PARTS NEEDED|还需零件|部品が不足"));
        else notice(type?"All six sites are occupied|六个空位都已占用|設置場所が埋まっています":"Nothing needs repair|无需维修|修理は不要です");
      }
    }else if(id.startsWith("draft")){g.choose(Number(id.slice(5)));clearKeys(true)}
    else if(id==="reroll"){g.reroll();clearKeys(true)}
    else if(["pause","studio","crew","armory","bosses"].includes(id))panel(id);
  }
  function point(e){
    const q=canvas.getBoundingClientRect();
    return portrait.matches?{x:(e.clientY-q.top)*1280/q.height,y:(q.right-e.clientX)*720/q.width}:
      {x:(e.clientX-q.left)*1280/q.width,y:(e.clientY-q.top)*720/q.height};
  }
  function drag(pt){
    const v=ui.stick,x=pt.x-v.x,y=pt.y-v.y,n=Math.max(54,Math.hypot(x,y));
    v.dx=x/n;v.dy=y/n;
  }
  function pointer(e){
    const p=point(e),id=A.at(p.x,p.y)?.id;
    if(e.type==="pointerdown"){
      e.preventDefault();canvas.focus({preventScroll:true});Voice.wake();ui.touch=e.pointerType==="touch";ui.focus="";
      canvas.setPointerCapture(e.pointerId);
      if(id==="dash"||id==="rush"||id==="jump"){activate(id);return}
      if(Input()&&(id==="strike"||!id&&e.pointerType==="mouse")){
        const actor=ui.g.units[0];
        ui.hand={id:e.pointerId,x:id?p.x:actor.x,y:id?p.y:actor.y-30};
        taps[0].strike=true;
        if(!id)taps[0].aim=ui.hand.aim=Math.atan2(p.y-ui.hand.y,p.x-ui.hand.x);
        return;
      }
      if(id){ui.down=id;ui.pointer=e.pointerId}
      else if(Input()&&!ui.stick)ui.stick={...p,dx:0,dy:0,id:e.pointerId};
    }else if(e.type==="pointermove"){
      if(ui.hand?.id===e.pointerId){
        const h=ui.hand;
        if(Math.hypot(p.y-h.y,p.x-h.x)>8)h.aim=Math.atan2(p.y-h.y,p.x-h.x);
      }else if(ui.stick?.id===e.pointerId)drag(p);
      else{ui.hover=id||"";canvas.style.cursor=id?"pointer":"default"}
    }else{
      if(ui.hand?.id===e.pointerId)ui.hand=null;
      if(ui.stick?.id===e.pointerId)ui.stick=null;
      if(ui.pointer===e.pointerId){if(e.type==="pointerup"&&id===ui.down)activate(id);ui.down="";ui.pointer=null}
      if(ui.touch)ui.hover="";
    }
  }
  function focus(dx,dy){
    const items=A.buttons,from=items.find(b=>b.id===ui.focus);
    if(!from){ui.focus=items.find(b=>b.id==="launch"||b.id==="draft0")?.id||items[0]?.id;return}
    let best=Infinity,next=from;
    for(const b of items){
      const x=b.x-from.x,y=b.y-from.y,d=x*dx+y*dy;
      if(d<=2)continue;
      const score=d+Math.abs(dy*x-dx*y)*3;
      if(score<best){best=score;next=b}
    }
    ui.focus=next.id;
  }
  function button(key){
    if(ui.g?.decision&&!ui.panel){
      const shop=ui.g.decision.kind==="shop";
      if(shop&&["Escape","KeyG"].includes(key))return activate("stop3");
      if(/^Digit[123]$/.test(key))return activate("stop"+(Number(key.slice(-1))-1));
      if(key==="Enter"||key==="Space")return activate(ui.focus||(shop?"stop3":"stop0"));
      if(key==="Escape"||key==="KeyG")return;
    }
    if(key==="Escape"||key==="KeyG"){
      if(ui.g?.draft)return;
      if(ui.panel)exitPanel();else if(ui.g?.over)activate("home");else if(ui.g)panel("pause");
      return;
    }
    if(key==="KeyM")return activate("mute");
    if(key==="KeyQ")return activate("lang");
    if(Input()){
      if(key==="KeyF")taps[0].strike=true;if(key==="KeyU")taps[1].strike=true;
      if(key==="KeyJ")taps[0].jump=true;if(key==="KeyI")taps[1].jump=true;
      if(key==="KeyR")ui.g.tune(ui.g.station+1);
      if(key==="Space")taps[0].dash=true;if(key==="KeyE")taps[0].rush=true;
      if(key==="KeyK")taps[1].dash=true;if(key==="KeyL")taps[1].rush=true;
      if(key==="Enter"&&ui.g.phase==="break")ui.g.skip();
      if(/^Digit[123]$/.test(key))activate("build"+(Number(key.slice(-1))-1));
      return;
    }
    if(ui.g?.draft){
      if(/^Digit[123]$/.test(key))return activate("draft"+(Number(key.slice(-1))-1));
      if(key==="KeyR")return activate("reroll");
    }
    if(!ui.g&&!ui.panel){
      if(key==="KeyT")return activate("tree");
      if(key==="Digit2")return activate("coop");
      if(key==="KeyA"||key==="KeyD")return activate(key==="KeyA"?"rosterprev":"rosternext");
      if(key==="KeyW"||key==="KeyS")return activate(key==="KeyW"?"prev":"next");
    }
    if(key==="Enter"||key==="Space")activate(ui.focus|| (ui.g?.draft?"draft0":ui.panel?"back":"launch"));
    if(key==="ArrowLeft")focus(-1,0);if(key==="ArrowRight")focus(1,0);
    if(key==="ArrowUp")focus(0,-1);if(key==="ArrowDown")focus(0,1);
  }
  function pads(){
    let controllers;
    try{controllers=navigator.getGamepads?.()}catch{return}
    for(let i=0;i<2;i++){
      const gp=controllers?.[i];padAxes[i]={};if(!gp)continue;
      const down=gp.buttons.map(b=>b.pressed),prev=padLast[i];
      const x=(gp.axes[0]||0)+(down[15]?1:0)-(down[14]?1:0),y=(gp.axes[1]||0)+(down[13]?1:0)-(down[12]?1:0);
      down[16]=x<-.6;down[17]=x>.6;down[18]=y<-.6;down[19]=y>.6;
      const tap=k=>down[k]&&!prev[k];
      if(globalThis.RoarWorld?.active){
        if(tap(1)||tap(9))globalThis.RoarWorld.close();
        padLast[i]=down;continue;
      }else if(Input()){
        padAxes[i]={x:Math.abs(x)>.21?x:0,y:Math.abs(y)>.21?y:0};
        const rx=gp.axes[2]||0,ry=gp.axes[3]||0;
        if(Math.hypot(rx,ry)>.25)padAxes[i].aim=Math.atan2(ry,rx);
        padAxes[i].strike=down[7];
        if(tap(6))taps[i].jump=true;
        if(tap(0)){if(ui.g.phase==="break")ui.g.skip();else taps[i].dash=true}
        if(tap(1))taps[i].rush=true;
        if(tap(5))button("KeyR");
        if(tap(2))activate("build0",i);if(tap(3))activate("build1",i);if(tap(4))activate("build2",i);
      }else{
        for(let k=0;k<4;k++)if(tap(16+k))button(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"][k]);
        if(tap(0))button("Enter");
        if(tap(1))button("Escape");
        if(tap(3)&&!ui.g&&!ui.panel)activate("coop");
      }
      if(tap(9))button(ui.g?"Escape":"Enter");
      padLast[i]=down;
    }
  }
  function read(i){
    const keys=i?["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"]:["KeyA","KeyD","KeyW","KeyS"];
    const [l,r,u,d]=keys.map(k=>held.has(k)?1:0);
    const move={aim:padAxes[i].aim,strike:held.has(i?"KeyU":"KeyF")||padAxes[i].strike,x:r-l+(padAxes[i].x||0),y:d-u+(padAxes[i].y||0),...taps[i]};
    if(!i&&ui.hand){move.strike=true;move.aim=ui.hand.aim}
    if(!i&&ui.stick){move.x=ui.stick.dx;move.y=ui.stick.dy}
    taps[i]={};return move;
  }
  function focusTargets(){
    const list=A.buttons,hash=list.map(b=>b.id).join(",")+ui.profile.language;
    if(hash===keyHash){
      list.forEach((b,i)=>{
        const el=keys.children[i];
        if(el.textContent!==b.label)el.textContent=b.label;
      });
      return;
    }
    keyHash=hash;keys.replaceChildren();
    ui.focus="";
    for(const b of list){
      const el=document.createElement("button");el.type="button";el.textContent=b.label;
      el.style.left=(b.x-b.w*.5)/12.8+"%";el.style.top=(b.y-b.h*.5)/7.2+"%";
      el.style.width=b.w/12.8+"%";el.style.height=b.h/7.2+"%";
      el.addEventListener("focus",()=>ui.focus=b.id);
      el.addEventListener("click",()=>activate(b.id));keys.appendChild(el);
    }
  }
  function frame(){
    const t=now();
    ui.day=Math.floor(Date.now()/86400000);
    if(globalThis.RoarWorld?.active){last=t;requestAnimationFrame(frame);return}
    pads();
    acc+=Math.min(.075,t-last);last=t;
    const running=!!Input();
    while(acc>=1/60){
      if(Input())ui.g.step(1/60,[read(0),read(1)]);
      acc-=1/60;
    }
    if(running&&!Input()){clearKeys(true);Voice.music()}
    if(Input()&&ui.profile.sound){
      const g=ui.g;
      const boost=g.slow>0?-.13:g.units.some(p=>p.awake>0)?.11:g.streak>=10?.055:0;
      const phase=window.Radio?.sync(D.stations[g.station][0],boost);
      if(Number.isFinite(phase))g.beat=phase;
      Voice.music();
    }
    A.render(ui,t);focusTargets();
    requestAnimationFrame(frame);
  }
  function suspend(){
    clearKeys();if(Input())panel("pause");Voice.music();save();
  }
  function init(){
    for(const e of ["pointerdown","pointermove","pointerup","pointercancel"])canvas.addEventListener(e,pointer);
    canvas.addEventListener("pointerleave",()=>ui.hover="");
    canvas.addEventListener("contextmenu",e=>e.preventDefault());
    window.addEventListener("keydown",e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.code==="Tab")return;
      e.preventDefault();if(e.repeat)return;
      Voice.wake();held.add(e.code);button(e.code);
    });
    window.addEventListener("keyup",e=>held.delete(e.code));
    window.addEventListener("blur",suspend);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)suspend()});
    status.hidden=true;
    if(!store)notice("Session only • saving unavailable|本次仅临时游玩，无法存档|一時プレイ・保存不可");
    frame();
  }
  Promise.all([A.load(),load()]).then(init).catch(e=>{status.textContent="Unable to load Dead Signal.";console.error(e)});
})();
