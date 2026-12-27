"use strict";
(()=>{
  Words.add({
    "{0}s   \u00b7   {1} hits taken   \u00b7   {2} combo   \u00b7   {3} dodges   \u00b7   {4} parries":["{0}\u79d2  \u00b7  \u53d7\u51fb {1}  \u00b7  \u8fde\u51fb {2}  \u00b7  \u95ea\u907f {3}  \u00b7  \u683c\u6321 {4}", "{0}\u79d2  \u00b7  \u88ab\u5f3e {1}  \u00b7  \u9023\u6483 {2}  \u00b7  \u56de\u907f {3}  \u00b7  \u5f3e\u304d {4}"],
    "ON ME":["\u81ea\u8eab", "\u81ea\u5206"],
    "ON FOE":["\u5bf9\u624b", "\u76f8\u624b"],
    "SWAP TO BOSS":["\u6362\u9996\u9886", "\u30dc\u30b9\u3078"],
    "SWAP TO RIVAL":["\u6362\u5c0f\u602a", "\u96d1\u9b5a\u3078"],
    "SESSION ONLY":["\u65e0\u6cd5\u8bfb\u53d6\u5b58\u6863\uff0c\u672c\u5c40\u8fdb\u5ea6\u4e0d\u4f1a\u4fdd\u5b58", "\u8aad\u8fbc\u5931\u6557\u30fb\u4eca\u56de\u306e\u8a18\u9332\u306f\u4fdd\u5b58\u3055\u308c\u307e\u305b\u3093"],
    "RELOAD GAME":["\u91cd\u65b0\u52a0\u8f7d", "\u518d\u8aad\u307f\u8fbc\u307f"],
    "MENU":["\u83dc\u5355", "\u30e1\u30cb\u30e5\u30fc"],
    "BUY":["\u8d2d\u4e70", "\u8cfc\u5165"],
    "SELECT":["\u9009\u62e9", "\u9078\u629e"],
    "PAUSE":["\u6682\u505c", "\u4e00\u6642\u505c\u6b62"],
    "PICK A BOOST":["\u9009\u62e9\u5f3a\u5316", "\u5f37\u5316\u3092\u9078\u629e"],
    "Stack effects. Tap an active effect again to clear.":["\u72b6\u6001\u53ef\u53e0\u52a0\u3002\u91cd\u590d\u65bd\u52a0\u5df2\u6709\u72b6\u6001\u5373\u53ef\u5168\u90e8\u6e05\u9664\u3002", "\u72b6\u614b\u306f\u91cd\u306d\u304c\u3051\u53ef\u80fd\u3002\u540c\u3058\u52b9\u679c\u3067\u3082\u3046\u4e00\u5ea6\u62bc\u3059\u3068\u5168\u89e3\u9664\u3002"]
  });
  const $=id=>document.getElementById(id);
  const order=[1,0,2,4,3,5,6];
  const effectNames=Object.keys(Rush.effects);
  const ui={board:0,practiceEffect:effectNames[0],small:false,game:null,book:"",scene:null,story:false,road:0,folio:0,group:0,daily:Legends.daily(),languageOpen:false,languageChoice:0,profile:Rush.profile(),armory:false,guidePage:0,slot:0,route:0,hard:false,notice:"",toast:0,pick:0,partner:null,high:0,boost:0,taunt:0,sound:true,touch:matchMedia("(pointer:coarse)").matches,
    fullscreen:!!document.fullscreenEnabled,help:false,pause:false,pad:false,focus:"",hover:"",pressed:""};
  const cabinet=$("cabinet"),pad=$("pad"),game=$("game"),targets=$("targets");
  const held=new Set(),touches=new Map();
  let taps={},ax=0,ay=0,joy=null,loaded=false,storage=null,saveQueue=Promise.resolve(),screenKey="",previous={},idleSince=0;
  let entries=[],menuFocus="",saveIssue="",menuReadyAt=0,touchUsed=false;
  const descriptions={game:game.getAttribute("aria-label"),stick:$("stick").getAttribute("aria-label")};
  const title=document.title,loading=$("status").textContent;
  function applyLanguage(code){
    Words.use(code);
    document.documentElement.lang=Words.code;
    document.title=Words.text(title);
    $("status").textContent=Words.text(loading);
    for(const [id,name] of Object.entries(descriptions))$(id).setAttribute("aria-label",Words.text(name));
    for(const button of pad.querySelectorAll("button")){
      button.textContent=Words.text(button.dataset.key==="weapon"?"GEAR":button.dataset.key.toUpperCase());
    }
    $("pocketPause").textContent=Words.text("PAUSE");
    $("practiceSelf").textContent=Words.text("ON ME");
    $("practiceFoe").textContent=Words.text("ON FOE");
    showSaveIssue(saveIssue);
    screenKey="";
  }
  applyLanguage(Words.detect(navigator.language));
  async function restore(){
    try{
      let value;
      if(globalThis.cove){
        await cove.ready;
        await cove.sql.migrate([[{sql:"CREATE TABLE scoreboard(id INTEGER PRIMARY KEY, stats TEXT NOT NULL)"}]]);
        const rows=await cove.sql.query("SELECT stats FROM scoreboard WHERE id=1");
        value=rows[0]?.stats;
        storage=data=>cove.sql.execute("INSERT INTO scoreboard(id,stats) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET stats=excluded.stats",[data]);
      }else{
        value=localStorage.getItem("riotRush.v1");storage=data=>localStorage.setItem("riotRush.v1",data);
      }
      const prefs=JSON.parse(value||"{}");
      if(Number.isSafeInteger(prefs.high))ui.high=Math.max(ui.high,prefs.high);
      if(!ui.game){
        applyLanguage(prefs.lang);
        ui.profile=Rush.profile(prefs.profile);
        if(Number.isInteger(prefs.pick)&&Rush.heroes[prefs.pick])ui.pick=prefs.pick;
        ui.group=Math.floor(ui.pick/3);
        if(typeof prefs.sound==="boolean")ui.sound=prefs.sound;
        mix();
      }
    }catch{
      // An unread profile might contain valid progress. Never replace it with defaults.
      storage=null;showSaveIssue("read");
    }
  }
  function showSaveIssue(reason){
    saveIssue=reason;
    $("saveError").hidden=!reason;
    $("saveMessage").textContent=Words.text(reason==="read"?"SESSION ONLY":"SAVE FAILED");
    $("saveRetry").textContent=Words.text(reason==="read"?"RELOAD GAME":"RETRY SAVE");
  }
  $("saveRetry").onclick=()=>{
    if(saveIssue==="read")location.reload();
    else if(saveIssue==="write")save(true);
  };
  function save(retry=false){
    if(!storage||saveIssue&&!retry)return;
    const data=JSON.stringify({lang:Words.code,profile:ui.profile,high:ui.high,pick:ui.pick,sound:ui.sound});
    saveQueue=saveQueue.then(async()=>{
      if(saveIssue&&!retry)return;
      // Explicit retries use the latest snapshot and re-enable normal autosaves.
      if(retry)showSaveIssue("");
      await storage(data);
    }).catch(()=>showSaveIssue("write"));
  }
  function record(){
    if(ui.game?.practice)return;
    ui.high=Math.max(ui.high,ui.game?.score||0);save();
  }
  function inPlay(){return ui.game?.mode==="fight"&&!ui.pause&&!ui.story&&!ui.scene}
  function mix(){Mixer.set(ui.sound,inPlay())}
  function resetInput(){
    held.clear();taps={};ax=ay=0;joy=null;touches.clear();ui.pressed="";
    $("stick").firstElementChild.style.transform="";
    for(const b of pad.querySelectorAll("button"))b.classList.remove("down");
    if(ui.game)for(const p of ui.game.players)p.queue={};
  }
  function layout(){
    ui.small=matchMedia("(max-aspect-ratio:4/5)").matches;
    ui.touch=ui.small||touchUsed||matchMedia("(pointer:coarse)").matches;
    const active=inPlay(),training=!!(active&&ui.game.practice);
    cabinet.classList.toggle("fighting",!!ui.game);
    cabinet.classList.toggle("playing",!!active);
    cabinet.classList.toggle("training",training);
    pad.hidden=!(ui.touch&&active&&!ui.game.duo);
    $("lab").hidden=!training;
    $("pocket").hidden=!(ui.small&&active&&!ui.game.duo);
    $("pocketInfo").hidden=!(ui.small&&ui.game);
    Art.resize(!ui.game&&ui.small);
    screenKey="";
  }
  function change(){
    menuFocus="";resetInput();mix();layout();
    if(loaded)game.focus({preventScroll:true});
  }
  function notify(key,obj={}){
    const g=ui.game;
    Art.event(key,obj,g);
    if(key!=="stage"||!g.goal&&!g.daily)Mixer.event(key,obj,g);
    if(key==="earn"||key==="trophy")save();
    if(key==="stage"){
      ui.scene=null;ui.story=!!(g.goal||g.daily||g.secret);
      ui.road=g.daily?2:0;
      change();
    }
    if(key==="boss"){
      for(const p of g.players){
        g.resetSeries(p);p.atk=null;p.link=p.chain=0;
      }
      const cast=g.players.filter(p=>!p.dead).map(p=>p.hero);
      const lines=g.secret?Legends.secretEncounter(cast[0]??g.hero,cast[1]):g.goal||g.gauntlet?Legends.encounter(g.level,cast[0]??g.hero,cast[1]):[];
      ui.scene={kind:"entry",page:0,age:0,boss:obj.kind,lines,duration:still.matches?38:100};
      change();
    }
    if(key==="market"){menuReadyAt=performance.now()+160;ui.toast=0;ui.boost=0;change()}
    if(["clear","win","upgrade","lost"].includes(key))record();
    if(["win","upgrade","lost"].includes(key)){ui.boost=0;change()}
  }
  function enterStage(){
    notify("stage");
    // The first wave was constructed before the run's event handler was connected.
    if(ui.game.gauntlet)notify("boss",{kind:ui.game.stage.waves[3][0]});
  }
  function sceneCue(){
    const s=ui.scene;
    if(s.kind==="duel")Mixer.play("wind",.46,s.page%2?1.25:.8);
    else if(s.page%2===0){
      Mixer.play("wind",.51,.62);Mixer.play("rubble",.33,.89);
    }else{
      const hero=ui.game.players[s.page>>1].hero;
      Mixer.play(["roar","zap","spark","clang","wind","slamFx","cross"][hero],.51,.95);
    }
  }
  function advanceScene(skip){
    const s=ui.scene;
    if(!s||ui.pause)return;
    if(s.kind==="entry"&&!skip&&s.lines.length){
      s.kind="duel";s.age=0;sceneCue();change();return;
    }
    const intro=s.kind==="origin";
    if(!skip&&s.kind!=="entry"&&s.page+1<(intro?ui.game.players.length*2:s.lines.length)){
      s.page++;s.age=0;sceneCue();change();return;
    }
    ui.scene=null;
    if(intro)enterStage();
    else{
      Art.event("engage",{kind:s.boss},ui.game);
      Mixer.play("clang",.52,1.17);change();
    }
  }
  function start(hard=ui.hard,opening=false){
    ui.game=new Rush.Run(ui.pick,()=>{},hard,ui.partner,ui.profile,ui.route,ui.route===Rush.stages.length);
    ui.game.send=notify;
    ui.pause=ui.help=false;
    save();
    if(opening){
      ui.story=false;ui.scene={kind:"origin",page:0,age:0,duration:369};
      sceneCue();change();
    }else enterStage();
  }
  function select(i){
    if(i===ui.partner)ui.partner=ui.pick;
    if(i===ui.pick)ui.taunt=25;
    else ui.taunt=17;
    ui.pick=i;ui.group=Math.floor(i/3);Mixer.play("thud",.48,1.32);
  }
  function action(id){
    if(!loaded)return;
    idleSince=performance.now();
    if(id==="language"){
      ui.languageChoice=Words.index;ui.languageOpen=true;change();return;
    }
    if(ui.languageOpen){
      if(id.startsWith("lang-")){
        applyLanguage(id.slice(5));save();
      }
      ui.languageOpen=false;change();return;
    }
    if(id==="sound"){
      ui.sound=!ui.sound;mix();if(ui.sound)Mixer.start();
      save();screenKey="";return;
    }
    Mixer.start();
    if(id==="full"){
      if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
      else document.documentElement.requestFullscreen?.().catch(()=>{});
      return;
    }
    if(id==="sceneNext"||id==="sceneSkip")return advanceScene(id==="sceneSkip");
    if(id==="exitBook"){ui.book="";ui.toast=0;save();change();return}
    if(["dojo","codex","today","records"].includes(id)){
      ui.daily=Legends.daily();ui.book=id;ui.folio=id==="records"?ui.pick:0;ui.toast=0;change();return;
    }
    if(id==="echo"){
      if(ui.profile.secretOpen)ui.route=ui.route===8?0:8;
      return;
    }
    if(id==="board"){
      if(ui.book==="records"&&ui.folio===Rush.heroes.length)ui.board=(ui.board+1)%4;
      return;
    }
    if(id==="relic"){
      if(ui.book==="records"&&ui.profile.challenges[ui.folio]>=2){
        ui.profile.relic[ui.folio]=!ui.profile.relic[ui.folio];
        save();Mixer.play("spark",.33,1.35);
      }
      return;
    }
    if(id.startsWith("practice")&&id!=="practice"){
      const g=ui.game;
      if(!g?.practice||!inPlay())return;
      if(id==="practiceSwap"){
        g.sparringPartner(!g.enemies[0].boss);
        Mixer.play("click");return;
      }
      if(id==="practiceEffect"||id==="practicePrev"){
        const dx=id==="practicePrev"?-1:1,n=effectNames.length;
        ui.practiceEffect=effectNames[(effectNames.indexOf(ui.practiceEffect)+n+dx)%n];
        Mixer.play("click");return;
      }
      const actor=id==="practiceSelf"?g.p:g.enemies[0];
      if(!actor)return;
      const key=ui.practiceEffect;
      if(actor[key])g.clearStatus(actor);
      else{
        if(key==="freeze"||key==="shock")actor[key+"Guard"]=0;
        g.applyStatus(actor,key,undefined,g.p);
      }
      Mixer.play("spark",.35,1.15);return;
    }
    if(id==="practice"){
      ui.book="";ui.route=-3;ui.partner=null;
      return start(false);
    }
    if(id==="daily"){ui.book="";ui.partner=null;ui.route=-2;return start(false)}
    if(id==="swap"){
      const group=(ui.group+1)%3;
      select(group===2?6:group*3+ui.pick%3);
      change();return;
    }
    if(id==="prevF"||id==="nextF"){
      const n=ui.book==="records"?Rush.heroes.length+1:6;
      ui.folio=(ui.folio+n+(id==="prevF"?-1:1))%n;return;
    }
    if(id.startsWith("path")||id.startsWith("mod")||id.startsWith("skin")){
      const i=Number(id.at(-1)),u=ui.profile;
      if(id.startsWith("skin")){
        if(i===4&&u.challenges[ui.pick]<3){
          ui.notice="Complete three trials in Records.";ui.toast=105;return;
        }
        if(i&&i!==4&&!u.badges[Legends.looks[i][1]]){
          ui.notice=Legends.trophies[Legends.looks[i][1]][1];ui.toast=105;return;
        }
        u.colors[ui.pick]=i;
      }else if(id.startsWith("path"))u.paths[ui.pick]=i;
      else u.mods[ui.pick]=i;
      ui.toast=0;save();Mixer.play("spark",.33,1.35);return;
    }
    if(id.startsWith("road")){if(!ui.game.secret&&!ui.game.daily)ui.road=Number(id.at(-1));return}
    if(id==="depart"){
      if(!ui.game.secret)ui.game.chooseRoad(ui.road);
      ui.story=false;change();Art.event("stage",{},ui.game);
      Mixer.event("stage",{},ui.game);return;
    }
    if(id.startsWith("deal")){
      ui.boost=Number(id.at(-1));
      const success=ui.game.purchase(ui.boost);
      ui.notice=success?"PURCHASED":ui.game.deals[ui.boost]==null?"SOLD":"NEED MORE COINS";
      ui.toast=78;Mixer.play(success?"spark":"thud");return;
    }
    if(id==="leave"){ui.game.mode="fight";ui.toast=0;change();return}
    if(id.startsWith("slot")){
      ui.slot=Number(id.at(-1));ui.toast=0;Mixer.play("click");return;
    }
    if(id.startsWith("hero")){ui.toast=0;select(Number(id.at(-1)));return}
    if(id.startsWith("boost")){ui.boost=Number(id.at(-1));Mixer.play("click");return}
    Mixer.play("click",.65,1.24);
    if(id==="shop"){ui.armory=true;ui.slot=ui.profile.kit[ui.pick][0];ui.toast=0}
    if(id==="close"){ui.armory=false;save()}
    if(id==="equip"||id==="buy"){
      if(id==="buy"&&ui.profile.ranks[ui.slot]>=5)return;
      const success=Rush.outfit(ui.profile,ui.pick,ui.slot,id==="buy");
      ui.notice=success?(id==="buy"?"FORGED & EQUIPPED":"EQUIPPED"):"NEED MORE COINS";
      ui.toast=90;Mixer.play(success?"spark":"thud",.58,success?1.25:.8);
      if(success)save();
      return;
    }
    if(id==="route"){ui.route=ui.route===8?0:(ui.route+1)%(ui.profile.unlocked+1);return}
    if(id==="endless"){ui.route=ui.route===-1?0:-1;return}
    if(id==="hard"){ui.hard=!ui.hard;return}
    if(id==="join"){
      ui.partner=ui.partner==null?order[(order.indexOf(ui.pick)+1)%order.length]:null;
      ui.group=Math.floor(ui.pick/3);
    }
    if(id==="page"||id==="prevPage"){ui.guidePage=(ui.guidePage+(id==="page"?1:3))%4;return}
    if(id==="guide"||id==="pause")ui.guidePage=0;
    if(id==="guide")ui.help=true;
    if(id==="back")ui.help=false;
    if(id==="pause"&&(inPlay()||ui.scene)){ui.pause=true;record()}
    if(id==="resume")ui.pause=false;
    if(id==="start"&&!ui.game)return start(ui.hard,true);
    if(id==="exit"){
      record();ui.game=null;ui.scene=null;ui.story=false;ui.route=0;ui.pause=false;ui.taunt=0;
    }
    if(id==="again"){
      if(ui.game?.survival||ui.game?.daily)return start(ui.game.hard);
      if(ui.game?.mode==="win"){ui.route=ui.game.secret?8:ui.game.gauntlet?Rush.stages.length:0;ui.hard=true;return start(true)}
      ui.game?.retry();
    }
    if(id==="next")ui.game?.upgrade(ui.game.offers[ui.boost]);
    change();
  }
  function choose(dx,second=false){
    if(ui.languageOpen){ui.languageChoice=(ui.languageChoice+dx+3)%3;return}
    if(ui.help||ui.pause)return action(dx<0?"prevPage":"page");
    if(ui.story){if(!ui.game.daily&&!ui.game.secret)ui.road=(ui.road+3+dx)%3;return}
    if(ui.game?.mode==="market"){ui.boost=(ui.boost+3+dx)%3;return}
    if(ui.book==="codex"||ui.book==="records")return action(dx===1?"nextF":"prevF");
    if(ui.book==="dojo"){
      const group=/^(hero|mod|skin|path)/.exec(menuFocus)?.[1]||"path";
      const choices=entries.filter(b=>b.id.startsWith(group));
      const current={hero:ui.pick,mod:ui.profile.mods[ui.pick],path:ui.profile.paths[ui.pick],skin:ui.profile.colors[ui.pick]}[group];
      const idx=menuFocus.startsWith(group)?Number(menuFocus.at(-1)):current;
      if(choices.length)action(menuFocus=choices[(idx+dx+choices.length)%choices.length].id);
      return;
    }
    if(ui.book)return;
    if(ui.armory)return action("slot"+((ui.slot+10+dx)%10));
    if(!ui.game&&!ui.help){
      const pos=second&&ui.partner!=null?ui.partner:ui.pick;
      const adjacent=i=>order[(order.indexOf(i)+dx+order.length)%order.length];
      let next=adjacent(pos);
      if(second&&ui.partner!=null){
        if(next===ui.pick)next=adjacent(next);
        ui.partner=next;ui.group=Math.floor(next/3);Mixer.play("click");
      }else select(next);
    }
    else if(ui.game?.mode==="upgrade")action("boost"+((ui.boost+dx+3)%3));
  }
  function accept(){
    if(ui.languageOpen)return action("lang-"+Words.codes[ui.languageChoice]);
    if(ui.help)return action("back");
    if(ui.scene&&!ui.pause)return action("sceneNext");
    if(ui.story)return action("depart");
    if(ui.book)return action(ui.book==="today"?"daily":"exitBook");
    if(ui.game?.mode==="market")return action("leave");
    if(ui.armory)return action(ui.profile.ranks[ui.slot]&&!ui.profile.kit[ui.pick].includes(ui.slot)?"equip":"buy");
    if(!ui.game)return action("start");
    if(ui.pause)return action("resume");
    if(ui.game.mode==="upgrade")return action("next");
    if(!inPlay())action("again");
  }
  function escape(){
    if(ui.languageOpen)action("dismiss");
    else if(ui.book)action("exitBook");
    else if(ui.armory)action("close");
    else if(ui.game?.mode==="market")action("leave");
    else if(ui.help)action("back");
    else if(ui.pause)action("resume");
    else if(inPlay()||ui.scene)action("pause");
    else if(ui.game)action("exit");
    else action("guide");
  }
  function updateTargets(list){
    entries=list;
    const [w,h]=Art.size(),sig=list.map(b=>b.id+b.name+b.x+","+b.y+","+b.w+","+b.h).join(":");
    if(sig===screenKey)return;
    screenKey=sig;
    ui.hover=ui.pressed=ui.focus="";
    if(menuFocus&&!list.some(b=>b.id===menuFocus))menuFocus="";
    targets.replaceChildren();
    for(const b of list){
      const btn=document.createElement("button");
      btn.id="btn-"+b.id;btn.type="button";btn.setAttribute("aria-label",b.name);
      Object.assign(btn.style,{left:100*b.x/w+"%",top:100*b.y/h+"%",width:100*b.w/w+"%",height:100*b.h/h+"%"});
      btn.onpointerenter=()=>ui.hover=b.id;
      btn.onpointerleave=()=>ui.hover="";
      btn.onpointerdown=()=>ui.pressed=b.id;
      btn.onfocus=()=>ui.focus=b.id;
      btn.onblur=()=>ui.focus="";
      btn.onclick=()=>{action(b.id);if(btn.isConnected)game.focus({preventScroll:true})};
      targets.append(btn);
    }
  }
  const map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",KeyA:"left",KeyD:"right",KeyW:"up",KeyS:"down",
    KeyH:"hit",KeyJ:"combo",KeyK:"jump",KeyL:"dash",KeyI:"weapon",KeyO:"rush",KeyF:"parry",KeyU:"special"};
  const dual={Digit7:"hit",Digit8:"combo",Digit9:"jump",Digit0:"dash",Minus:"weapon",Equal:"rush",
    BracketLeft:"parry",BracketRight:"special",Numpad7:"parry",Numpad8:"special",
    Numpad1:"hit",Numpad2:"combo",Numpad3:"jump",Numpad4:"dash",Numpad5:"weapon",Numpad6:"rush"};
  const playerFor=code=>ui.partner!=null&&(code.startsWith("Arrow")||dual[code])?1:0;
  const binding=code=>ui.partner!=null&&dual[code]||map[code];
  function press(id){
    taps[id]=(taps[id]||0)+1;
    const action=id.slice(1);
    if(action==="hit"||action==="combo")(taps[id[0]+"sequence"]??=[]).push(action);
  }
  window.addEventListener("keydown",e=>{
    const k=e.code;
    if(!loaded||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target instanceof HTMLButtonElement&&(k==="Enter"||k==="Space"))return;
    if(!binding(k)&&!["Digit2","KeyE","KeyZ","KeyX","KeyQ","KeyB","KeyU","KeyN","KeyV","Space","KeyC","KeyT","KeyY","KeyF","KeyR","Escape","KeyG","KeyM","KeyP","Enter"].includes(k))return;
    e.preventDefault();
    if(e.repeat)return;
    ui.pad=false;idleSince=performance.now();
    if(ui.languageOpen){
      if(k==="Escape"||k==="KeyQ")return escape();
      if(k==="Enter"||k==="Space"||k==="KeyJ")return accept();
      if(map[k]==="left"||map[k]==="up")choose(-1);
      if(map[k]==="right"||map[k]==="down")choose(1);
      return;
    }
    if(inPlay()&&ui.game.practice){
      if(k==="KeyX")return action("practiceEffect");
      if(k==="KeyV")return action("practiceSelf");
      if(k==="KeyB")return action("practiceFoe");
      if(k==="KeyT")return action("practiceSwap");
    }
    if(k==="KeyQ"&&(!ui.game||ui.pause||ui.story||ui.scene))return action("language");
    if(!ui.game&&!ui.help&&!ui.armory&&(!ui.book||ui.book==="dojo")&&k==="KeyC")return action("practice");
    if(!ui.game&&!ui.help&&!ui.book){
      if(k==="KeyR")return action("swap");
      if(!ui.armory){
        if(k==="KeyZ")return action("records");
        if(k==="KeyE")return action("echo");
        if(k==="KeyT")return action("dojo");
        if(k==="KeyY")return action("codex");
        if(k==="KeyF")return action("today");
      }
      if(k==="KeyB")return action(ui.armory?"close":"shop");
      if(!ui.armory){
        if(k==="Digit2")return action("join");
        if(k==="KeyN")return action("route");
        if(k==="KeyU")return action("hard");
        if(k==="KeyV")return action("endless");
      }else if(["up","down"].includes(map[k]))return choose(5);
    }
    if(k==="KeyM")return action("sound");
    Mixer.start();
    if(ui.scene&&!ui.pause&&(k==="Escape"||k==="Space"))return action("sceneSkip");
    if(k==="Escape"||k==="KeyP"||k==="KeyG")return escape();
    if(!inPlay()&&["Enter","Space","KeyJ","KeyH"].includes(k)){
      if(ui.game?.mode==="market"&&k==="KeyH")return buyDeal();
      if(menuFocus&&k==="Enter")return activateFocus();
      return accept();
    }
    if(!inPlay()){
      if(map[k]==="up"||map[k]==="down")moveFocus(map[k]==="up"?-1:1);
      if(map[k]==="left"||map[k]==="right")horizontal(map[k]==="left"?-1:1,k.startsWith("Arrow"));
      return;
    }
    if(binding(k)&&!held.has(k)){held.add(k);press(playerFor(k)+binding(k))}
  });
  window.addEventListener("keyup",e=>held.delete(e.code));
  window.addEventListener("pointerdown",e=>{
    menuFocus="";ui.pad=false;
    if(e.pointerType==="touch"){touchUsed=true;if(!ui.touch)layout()}
    if(loaded&&ui.sound)Mixer.start();
  },true);
  const stick=$("stick");
  function moveStick(e){
    if(e.pointerId!==joy)return;
    const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const d=Math.max(r.width*.27,Math.hypot(x,y));
    ax=x/d;ay=y/d;
    stick.firstElementChild.style.transform="translate("+ax*r.width*.265+"px,"+ay*r.width*.265+"px)";
  }
  stick.onpointerdown=e=>{if(joy!==null)return;joy=e.pointerId;stick.setPointerCapture(joy);moveStick(e)};
  stick.onpointermove=moveStick;
  for(const b of pad.querySelectorAll("button")){
    b.onpointerdown=e=>{
      const k=b.dataset.key;
      b.setPointerCapture(e.pointerId);touches.set(e.pointerId,k);press("0"+k);
      b.classList.add("down");
    };
  }
  function end(e){
    ui.pressed="";
    if(e.pointerId===joy){joy=null;ax=ay=0;stick.firstElementChild.style.transform=""}
    if(touches.has(e.pointerId)){
      const k=touches.get(e.pointerId);touches.delete(e.pointerId);
      if(![...touches.values()].includes(k))pad.querySelector('[data-key="'+k+'"]').classList.remove("down");
    }
  }
  for(const name of ["pointercancel","pointerup","lostpointercapture"])window.addEventListener(name,end);
  // Up and down visit every visible menu action. Left and right retain
  // arcade shortcuts, including independent fighter selection in co-op.
  function moveFocus(direction){
    if(ui.languageOpen){choose(direction);return}
    if(!entries.length)return;
    const groups={hero:ui.pick,path:ui.profile.paths[ui.pick],mod:ui.profile.mods[ui.pick],skin:ui.profile.colors[ui.pick]};
    const dojo=ui.book==="dojo";
    const groupOf=id=>dojo?id.replace(/\d+$/,""):id;
    const items=dojo?entries.filter(b=>!(groupOf(b.id) in groups)||b.id===groupOf(b.id)+groups[groupOf(b.id)]):entries;
    const i=items.findIndex(item=>groupOf(item.id)===groupOf(menuFocus));
    const next=i===-1?(direction>0?0:items.length-1):(i+direction+items.length)%items.length;
    menuFocus=items[next].id;Mixer.play("click",.32);
    if(/^(deal|boost)/.test(menuFocus))ui.boost=Number(menuFocus.at(-1));
    if(menuFocus.startsWith("road")&&!ui.game?.secret&&!ui.game?.daily)ui.road=Number(menuFocus.at(-1));
  }
  function horizontal(dx,second=false){
    if(ui.book!=="dojo"||ui.languageOpen)menuFocus="";
    choose(dx,second);
  }
  function buyDeal(){
    // Continuing a flurry into the market should never consume saved coins.
    if(performance.now()>=menuReadyAt)action("deal"+ui.boost);
  }
  function activateFocus(){
    if(!menuFocus||!entries.some(item=>item.id===menuFocus))return accept();
    if(menuFocus.startsWith("deal"))return buyDeal();
    action(menuFocus);
  }
  let gx=0,gy=0,heldPad=false,heldSpecial=false;
  function gamepad(){
    let pad;
    try{pad=navigator.getGamepads?.()?.[0]}catch{}
    if(!pad){gx=gy=0;heldPad=heldSpecial=false;previous={};ui.pad=false;return}
    const down=i=>!!pad.buttons[i]?.pressed;
    const a={hit:down(2),combo:down(4),jump:down(0),dash:down(1),rush:down(3),weapon:down(5),
      parry:down(6),special:down(7),pause:down(9),back:down(8)};
    const lab=inPlay()&&ui.game.practice;
    if(lab)a.swap=down(11);
    gx=!lab&&down(14)?-1:!lab&&down(15)?1:pad.axes[0]||0;
    gy=!lab&&down(12)?-1:!lab&&down(13)?1:pad.axes[1]||0;
    const horizontalAxis=Math.abs(gx)>Math.abs(gy);
    const nav={left:horizontalAxis&&gx<-.6,right:horizontalAxis&&gx>.6,up:!horizontalAxis&&gy<-.6,down:!horizontalAxis&&gy>.6};
    const arrows=[14,15,12,13];
    for(const [i,k] of Object.keys(nav).entries())a[k]=inPlay()?down(arrows[i]):nav[k];
    heldPad=a.combo;heldSpecial=a.special;
    for(const k of Object.keys(a))if(a[k]&&!previous[k]){
      ui.pad=true;idleSince=performance.now();
      if(k==="back"&&ui.scene&&!ui.pause&&!ui.languageOpen){action("sceneSkip");break}
      if(k==="pause"||k==="back"){
        if(!ui.game&&!ui.help&&k==="pause")accept();else escape();
        break;
      }
      if(inPlay()){
        if(k==="swap")action("practiceSwap");
        else if(ui.game.practice&&Object.hasOwn(nav,k)){
          action({left:"practicePrev",right:"practiceEffect",up:"practiceSelf",down:"practiceFoe"}[k]);
        }else if(!Object.hasOwn(nav,k))press("0"+k);
        continue;
      }
      if(k==="dash"){escape();break}
      if(k==="weapon"&&!ui.game&&!ui.help&&!ui.book&&!ui.languageOpen){action(ui.armory?"close":"shop");break}
      if(k==="hit"||k==="jump"){
        if(ui.game?.mode==="market"&&(k==="hit"||!menuFocus))buyDeal();
        else activateFocus();
        break;
      }
      if(k==="left"||k==="right")horizontal(k==="left"?-1:1);
      if(k==="up"||k==="down")moveFocus(k==="up"?-1:1);
    }
    previous=a;
  }
  function input(seat){
    const down=k=>[...held].some(code=>binding(code)===k&&playerFor(code)===seat);
    const axis=(a,b)=>Math.abs(a)>.19?a:Math.abs(b)>.22?b:0;
    const keys={x:Number(down("right"))-Number(down("left"))||(seat?0:axis(ax,gx)),y:Number(down("down"))-Number(down("up"))||(seat?0:axis(ay,gy))};
    for(const k of ["hit","dash","jump","rush","weapon","parry","special"])keys[k]=!!taps[seat+k];
    keys.presses=taps[seat+"hit"]||0;
    keys.sequence=taps[seat+"sequence"];
    keys.comboPresses=taps[seat+"combo"]||0;
    keys.specialHeld=down("special")||!seat&&(heldSpecial||[...touches.values()].includes("special"));
    keys.combo=down("combo")||!seat&&(heldPad||[...touches.values()].includes("combo"));
    return keys;
  }
  function setText(id,text){
    const el=$(id);
    if(el.textContent!==text)el.textContent=text;
  }
  for(const id of ["practiceEffect","practiceSelf","practiceFoe","practiceSwap"]){
    $(id).onclick=()=>{action(id);game.focus({preventScroll:true})};
  }
  const swatches=[];
  let selectedIcon="";
  function updateSwatches(){
    if(!swatches.length)for(const key of effectNames){
      const button=document.createElement("button"),icon=document.createElement("canvas");
      button.type="button";
      button.id="choose-"+key;
      icon.width=icon.height=72;
      icon.setAttribute("aria-hidden","true");
      Art.practiceIcon(icon,key);
      button.append(icon);
      button.onclick=()=>{
        if(!inPlay()||!ui.game.practice)return;
        ui.practiceEffect=key;
        Mixer.play("click");game.focus({preventScroll:true});
      };
      $("swatches").append(button);
      swatches.push(button);
    }
    const choice=Words.code+"/"+ui.practiceEffect;
    if(choice===selectedIcon)return;
    selectedIcon=choice;
    swatches.forEach((button,i)=>{
      const key=effectNames[i];
      button.title=Words.text(key.toUpperCase());
      button.setAttribute("aria-label",button.title);
      button.setAttribute("aria-pressed",String(key===ui.practiceEffect));
    });
    Art.practiceIcon($("selectedIcon"),ui.practiceEffect);
  }
  $("pocketPause").onclick=()=>action("pause");
  $("pocketSound").onclick=()=>action("sound");
  let pocketKey="";
  function pocketActions(g){
    const destination=$("pocketActions"),tr=Words.text;
    const token=[screenKey,ui.road,ui.boost,g.mode,ui.pause,ui.guidePage,Words.code].join("|");
    if(pocketKey===token)return;
    pocketKey=token;destination.replaceChildren();
    $("pocketInfo").scrollTop=0;
    for(const b of entries){
      const button=document.createElement("button");
      button.type="button";button.textContent=b.name;
      if(["depart","next","sceneNext","again","resume","leave"].includes(b.id))button.className="primary";
      if(/^(boost|deal|road)/.test(b.id)){
        const i=Number(b.id.at(-1)),road=b.id.startsWith("road"),deal=b.id.startsWith("deal");
        let detail="";
        if(road&&!g.secret&&!g.daily)detail=tr(Legends.routes[i][1]);
        if(deal&&g.deals[i]!=null){
          const item=Legends.offers[g.deals[i]];
          detail=tr(item[1])+"  •  "+item[2];
        }
        if(b.id.startsWith("boost"))detail=tr(Rush.upgrades[g.offers[i]].detail);
        if(detail)button.textContent+="  /  "+detail;
        button.className="choice";
        const active=i===(road?ui.road:ui.boost);
        if(active)button.classList.add("active");
        button.setAttribute("aria-pressed",String(active));
      }
      button.onclick=()=>action(b.id);
      destination.append(button);
    }
  }
  function mobileDisplay(g,caption){
    const tr=Words.text,p=g.p;
    if(inPlay()){
      setText("pocketHero",tr(p.stats.name)+"   "+Math.ceil(p.hp)+" / "+p.max+"   ·   "+tr("RUSH")+" "+Math.floor(p.energy)+"%");
      $("pocketLife").style.transform="scaleX("+p.hp/p.max+")";
      $("pocketEnergy").style.transform="scaleX("+p.energy/100+")";
      setText("pocketSound",tr(ui.sound?"MUTE":"ENABLE SOUND"));
    }
    let title=tr(g.stage.name),copy=caption;
    if(ui.languageOpen){title=tr("CHOOSE LANGUAGE");copy=""}
    else if(ui.pause){
      title=tr("PAUSED");
      if(ui.guidePage===0)copy=[tr("UP + HIT   /   UPPERCUT      DOWN + HIT   /   SPIN"),tr("AIR + DOWN + HIT   /   SLAM      LAST-SECOND DASH   /   COUNTER")].join("\n");
      else if(ui.guidePage===1)copy=Legends.arts.map(([name,,moves],i)=>tr("HIT")+" × "+(i+1)+"   "+tr("COMBO")+" × "+moves.length+"   /   "+tr(name)).join("\n");
      else if(ui.guidePage===2)copy=[tr("Launch them, hit from behind or use gear."),tr("Tap hit again after an uppercut to follow up.")].join("\n");
      else{
        const details=["Damage over time","Less power","More power","Fire damage","Cannot move","Interrupts","Poor aim","Move slowly","Move faster"];
        copy=effectNames.map((key,i)=>tr(key.toUpperCase())+"  /  "+tr(details[i])).join("\n");
      }
    }
    else if(ui.scene)title=tr(({origin:"ORIGIN",entry:"BOSS INCOMING",duel:"FACE OFF"})[ui.scene.kind]);
    else if(ui.story){
      copy=(g.secret?Legends.secretStory:Legends.stories[g.level]).map(t=>tr(t)).join(" ");
      if(g.goal)copy+="  /  "+tr(g.goal[0])+" × "+g.goal[1];
    }else if(g.mode==="market"){
      title=tr("NIGHT MARKET")+"  ·  "+tr("COINS")+" "+g.profile.coins;copy=ui.toast?tr(ui.notice):"";
    }else if(g.mode==="upgrade"){
      title=tr("PICK A BOOST")+"  /  "+g.grade;
    }else if(g.mode!=="fight"){
      title=tr("SCORE")+" "+g.score+"  /  "+g.grade;
    }else{
      const statusLine=a=>effectNames.filter(key=>a[key]>0)
        .map(key=>tr(key.toUpperCase())+" "+Math.ceil(a[key]/60)+"s").join("  ·  ");
      const statuses=statusLine(p);
      if(g.practice)title=tr("PRACTICE")+"  ·  "+g.drills.filter(Boolean).length+"/4";
      if(g.goal)title=tr(g.goal[0])+" "+g.progress+" / "+g.goal[1];
      title+="   ·   "+g.grade;
      const boss=g.enemies.find(e=>e.boss&&!e.dead);
      if(boss&&g.practice){
        const armor=boss.broken?tr("GUARD BREAK!"):tr("ARMOR")+" "+Math.round(100*boss.guard/boss.guardMax)+"%";
        title=tr(Rush.gang[boss.kind].name)+"  ·  "+armor;
      }else if(boss)title+="   ·   "+tr(Rush.gang[boss.kind].name)+" "+boss.hp;
      const combo=p.count&&Legends.arts[(p.series||p.count)-1];
      const next=combo?tr(combo[0])+"   "+p.phase+" / "+combo[2].length:"";
      const objective=g.practice?tr("Stack effects. Tap an active effect again to clear."):
        tr(Rush.specials[p.hero])+"  /  "+(p.specialCool?Math.ceil(p.specialCool/60)+"s":tr("READY"));

      const foe=g.practice&&statusLine(g.enemies[0]);
      copy=[statuses&&g.practice?tr("ON ME")+"   "+statuses:statuses,
        foe?tr("ON FOE")+"   "+foe:next||caption||objective].filter(Boolean).join("\n");
    }
    if(!ui.languageOpen&&["upgrade","lost","win"].includes(g.mode)){
      const r=g.report;
      const stats=tr("{0}s   ·   {1} hits taken   ·   {2} combo   ·   {3} dodges   ·   {4} parries",r.seconds,r.hits,r.best,r.dodges,r.parries);
      const awards=r.awards.map(([hero,name])=>tr(Rush.heroes[hero].name)+"  +  "+tr(name));
      copy=[stats,...awards,caption].filter(Boolean).join("\n");
    }
    setText("pocketTitle",title);setText("pocketCopy",copy);
    if(!inPlay())pocketActions(g);
    else if(pocketKey){pocketKey="";$("pocketActions").replaceChildren()}
  }
  function displayExtras(caption){
    const g=ui.game,tr=Words.text;
    if(!$("lab").hidden){
      const controls=ui.touch?["","",""]:ui.pad?["← →  ","↑  ","↓  "]:["X   ","V   ","B   "];
      updateSwatches();
      setText("selectedName",controls[0]+tr(ui.practiceEffect.toUpperCase())+"  ›");
      setText("practiceSelf",controls[1]+tr("ON ME"));
      setText("practiceFoe",controls[2]+tr("ON FOE"));
      setText("practiceSwap",(ui.touch?"":ui.pad?"R3   ":"T   ")+tr(g.enemies[0]?.boss?"SWAP TO RIVAL":"SWAP TO BOSS"));
    }
    if(!$("pocketInfo").hidden)mobileDisplay(g,caption);
    const current=menuFocus&&$("btn-"+menuFocus);
    const prior=targets.querySelector(".current");
    if((prior||null)!==(current||null)){
      prior?.classList.remove("current");
      if(current)current.classList.add("current");
    }
    $("padHint").hidden=!ui.pad||inPlay();
    if(!$("padHint").hidden){
      const target=entries.find(b=>b.id===menuFocus);
      const name=target?.name||(g?.mode==="market"?tr("BUY"):tr("SELECT"));
      setText("padHint","↑↓  "+tr("MENU")+"     A  "+name+(g?.mode==="market"?"     X  "+tr("BUY"):"")+"     B  "+tr("BACK"));
    }
  }
  function background(){
    if(inPlay()||ui.scene&&!ui.pause&&!ui.languageOpen){ui.pause=true;ui.guidePage=0;record();change()}
    else resetInput();
    if(document.hidden)Mixer.suspend();
  }
  window.addEventListener("blur",background);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)background()});
  window.addEventListener("resize",layout);
  document.addEventListener("contextmenu",e=>e.preventDefault());
  const still=matchMedia("(prefers-reduced-motion: reduce)");
  let last=0,lag=0,t=0;
  function frame(now){
    lag+=Math.min(84,now-last);last=now;
    gamepad();
    while(lag>=1000/60){
      if(!ui.pause&&!ui.help){
        if(inPlay()){ui.game.step(input(0),input(1));taps={}}
        if(ui.scene){
          const s=ui.scene;
          if(!ui.languageOpen){
            s.age++;
            if(s.kind==="entry"){
              if(s.age===45)Mixer.play(["slamFx","zap","rubble","roar","wind","clang","cross"][ui.game.level]||"clang",.63,.88);
              if(s.age>=s.duration)advanceScene(false);
            }else if(s.kind==="origin"&&!still.matches){
              if(s.page%2&&[24,42,65].includes(s.age))Mixer.play("thud",s.age===65?.52:.29,s.age===65?.98:1.39);
              if(s.age>=s.duration)advanceScene(false);
            }
          }
        }else Art.step(ui.game);
        t++;
        if(ui.toast)ui.toast--;
        if(ui.taunt)ui.taunt--;
        else if(!ui.game&&now-idleSince>4500){ui.taunt=24;idleSince=now}
      }
      lag-=1000/60;
    }
    if(!pad.hidden)pad.classList.toggle("ready",ui.game?.p.energy===100);
    if(!pad.hidden)pad.classList.toggle("cooling",!!ui.game?.p.reload);
    if(!pad.hidden)pad.classList.toggle("recharging",!!ui.game?.p.specialCool);
    if(!pad.hidden)pad.classList.toggle("recovering",!!ui.game?.p.parryCool);
    updateTargets(Art.draw(ui,t,lag/(1000/60)));
    const caption=Art.caption();
    setText("caption",caption);displayExtras(caption);
    requestAnimationFrame(frame);
  }
  Promise.all([Art.load(),restore()]).then(()=>{
    loaded=true;$("status").hidden=true;layout();last=idleSince=performance.now();
    requestAnimationFrame(frame);
  }).catch(()=>{$("status").textContent=Words.text("Could not load the arcade. Reopen the game.")});
})();
