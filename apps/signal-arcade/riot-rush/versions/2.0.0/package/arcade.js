"use strict";
(()=>{
  const $=id=>document.getElementById(id);
  const ui={game:null,book:"",scene:null,story:false,road:0,folio:0,group:0,daily:Legends.daily(),languageOpen:false,languageChoice:0,profile:Rush.profile(),armory:false,guidePage:0,slot:0,route:0,hard:false,notice:"",toast:0,pick:0,partner:null,high:0,boost:0,taunt:0,sound:true,touch:matchMedia("(pointer:coarse)").matches,
    fullscreen:!!document.fullscreenEnabled,help:false,pause:false,pad:false,focus:"",hover:"",pressed:""};
  const cabinet=$("cabinet"),pad=$("pad"),game=$("game"),targets=$("targets");
  const held=new Set(),touches=new Map();
  let taps={},ax=0,ay=0,joy=null,loaded=false,storage=null,saveQueue=Promise.resolve(),screenKey="",previous={},idleSince=0;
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
    }catch{storage=null}
  }
  function save(){
    if(!storage)return;
    const data=JSON.stringify({lang:Words.code,profile:ui.profile,high:ui.high,pick:ui.pick,sound:ui.sound});
    saveQueue=saveQueue.then(()=>storage(data)).catch(()=>{storage=null});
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
    cabinet.classList.toggle("fighting",!!ui.game);
    pad.hidden=!(ui.touch&&inPlay()&&!ui.game.duo);
    const frame=$("screen");
    if(!ui.touch&&ui.game&&matchMedia("(max-aspect-ratio:4/5)").matches){
      ui.touch=true;pad.hidden=!inPlay()||ui.game?.duo;
    }
    Art.resize(!ui.game&&frame.clientHeight>frame.clientWidth);
    screenKey="";
  }
  function change(){
    resetInput();mix();layout();
    if(loaded)game.focus({preventScroll:true});
  }
  function notify(key,obj={}){
    const g=ui.game;
    Art.event(key,obj,g);
    if(key!=="stage"||!g.goal&&!g.daily)Mixer.event(key,obj,g);
    if(key==="earn"||key==="trophy")save();
    if(key==="stage"){
      ui.scene=null;ui.story=!!(g.goal||g.daily);
      ui.road=g.daily?2:0;
      change();
    }
    if(key==="boss"){
      for(const p of g.players){
        g.resetSeries(p);p.atk=null;p.link=p.chain=0;
      }
      const cast=g.players.filter(p=>!p.dead).map(p=>p.hero);
      const lines=g.goal||g.gauntlet?Legends.encounter(g.level,cast[0]??g.hero,cast[1]):[];
      ui.scene={kind:"entry",page:0,age:0,boss:obj.kind,lines,duration:still.matches?38:100};
      change();
    }
    if(key==="market"){ui.toast=0;ui.boost=0;change()}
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
      Mixer.play(["roar","zap","spark","clang","wind","slamFx"][hero],.51,.95);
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
    if(["dojo","codex","today"].includes(id)){
      ui.daily=Legends.daily();ui.book=id;ui.folio=0;ui.toast=0;change();return;
    }
    if(id==="practice"){
      ui.book="";ui.route=-3;ui.partner=null;
      return start(false);
    }
    if(id==="daily"){ui.book="";ui.partner=null;ui.route=-2;return start(false)}
    if(id==="swap"){select((ui.pick+3)%6);change();return}
    if(id==="prevF"||id==="nextF"){ui.folio=(ui.folio+(id==="prevF"?5:1))%6;return}
    if(id.startsWith("path")||id.startsWith("mod")||id.startsWith("skin")){
      const i=Number(id.at(-1)),u=ui.profile;
      if(id.startsWith("skin")){
        if(i&&!u.badges[Legends.looks[i][1]]){
          ui.notice=Legends.trophies[Legends.looks[i][1]][1];ui.toast=105;return;
        }
        u.colors[ui.pick]=i;
      }else if(id.startsWith("path"))u.paths[ui.pick]=i;
      else u.mods[ui.pick]=i;
      ui.toast=0;save();Mixer.play("spark",.33,1.35);return;
    }
    if(id.startsWith("road")){ui.road=Number(id.at(-1));return}
    if(id==="depart"){
      ui.game.chooseRoad(ui.road);ui.story=false;change();Art.event("stage",{},ui.game);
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
    if(id==="route"){ui.route=(ui.route+1)%(ui.profile.unlocked+1);return}
    if(id==="endless"){ui.route=ui.route===-1?0:-1;return}
    if(id==="hard"){ui.hard=!ui.hard;return}
    if(id==="join")ui.partner=ui.partner==null?(ui.pick+1)%6:null;
    if(id==="page"||id==="prevPage"){ui.guidePage=(ui.guidePage+(id==="page"?1:2))%3;return}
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
      if(ui.game?.mode==="win"){ui.route=ui.game.gauntlet?Rush.stages.length:0;ui.hard=true;return start(true)}
      ui.game?.retry();
    }
    if(id==="next")ui.game?.upgrade(ui.game.offers[ui.boost]);
    change();
  }
  function choose(dx,second=false){
    if(ui.languageOpen){ui.languageChoice=(ui.languageChoice+dx+3)%3;return}
    if(ui.help||ui.pause)return action(dx<0?"prevPage":"page");
    if(ui.story){if(!ui.game.daily)ui.road=(ui.road+3+dx)%3;return}
    if(ui.game?.mode==="market"){ui.boost=(ui.boost+3+dx)%3;return}
    if(ui.book==="codex")return action(dx===1?"nextF":"prevF");
    if(ui.book==="dojo")return action("path"+((ui.profile.paths[ui.pick]+3+dx)%3));
    if(ui.book)return;
    if(ui.armory)return action("slot"+((ui.slot+10+dx)%10));
    if(!ui.game&&!ui.help){
      const pos=second&&ui.partner!=null?ui.partner:ui.pick;
      let next=(pos+dx+6)%6;
      if(second&&ui.partner!=null){
        if(next===ui.pick)next=(next+6+dx)%6;
        ui.partner=next;Mixer.play("click");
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
    const [w,h]=Art.size(),sig=list.map(b=>b.id+b.name+b.x+","+b.y).join(":");
    if(sig===screenKey)return;
    screenKey=sig;
    ui.hover=ui.pressed=ui.focus="";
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
    KeyH:"hit",KeyJ:"combo",KeyK:"jump",KeyL:"dash",KeyI:"weapon",KeyO:"rush"};
  const dual={Digit7:"hit",Digit8:"combo",Digit9:"jump",Digit0:"dash",Minus:"weapon",Equal:"rush",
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
    if(!binding(k)&&!["Digit2","KeyQ","KeyB","KeyU","KeyN","KeyV","Space","KeyC","KeyT","KeyY","KeyF","KeyR","Escape","KeyG","KeyM","KeyP","Enter"].includes(k))return;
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
    if(k==="KeyQ"&&(!ui.game||ui.pause||ui.story||ui.scene))return action("language");
    if(!ui.game&&!ui.help&&!ui.armory&&(!ui.book||ui.book==="dojo")&&k==="KeyC")return action("practice");
    if(!ui.game&&!ui.help&&!ui.book){
      if(k==="KeyR")return action("swap");
      if(!ui.armory){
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
      if(ui.game?.mode==="market"&&k==="KeyH")return action("deal"+ui.boost);
      return accept();
    }
    if(!inPlay()){
      if(map[k]==="left"||map[k]==="right")choose(map[k]==="left"?-1:1,k.startsWith("Arrow"));
      return;
    }
    if(binding(k)&&!held.has(k)){held.add(k);press(playerFor(k)+binding(k))}
  });
  window.addEventListener("keyup",e=>held.delete(e.code));
  window.addEventListener("pointerdown",e=>{
    if(e.pointerType==="touch"&&!ui.touch){ui.touch=true;pad.hidden=!inPlay()||ui.game?.duo}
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
  let gx=0,gy=0,heldPad=false;
  function gamepad(){
    let pad;
    try{pad=navigator.getGamepads?.()?.[0]}catch{return}
    if(!pad){gx=gy=0;heldPad=false;previous={};return}
    const down=i=>pad.buttons[i]?.pressed;
    const a={hit:down(2),combo:down(4),jump:down(0),dash:down(1),rush:down(3),weapon:down(5),pause:down(9),back:down(8)};
    gx=down(14)?-1:down(15)?1:pad.axes[0]||0;
    gy=down(12)?-1:down(13)?1:pad.axes[1]||0;
    a.left=gx<-.6;a.right=gx>.6;
    const live=inPlay();heldPad=a.combo;
    for(const k of Object.keys(a))if(a[k]&&!previous[k]){
      ui.pad=true;
      if(k==="back"&&ui.scene&&!ui.pause&&!ui.languageOpen){action("sceneSkip");break}
      if(k==="pause"||k==="back"){if(!ui.game&&!ui.help&&k==="pause")accept();else escape();break}
      if(live)press("0"+k);
      else if(k==="weapon"&&!ui.game&&!ui.help&&!ui.book)action(ui.armory?"close":"shop");
      else if(k==="jump"||k==="hit"){accept();break}
      else if(k==="left"||k==="right")choose(k==="left"?-1:1);
    }
    previous=a;
  }
  function input(seat){
    const down=k=>[...held].some(code=>binding(code)===k&&playerFor(code)===seat);
    const axis=(a,b)=>Math.abs(a)>.19?a:Math.abs(b)>.22?b:0;
    const keys={x:Number(down("right"))-Number(down("left"))||(seat?0:axis(ax,gx)),y:Number(down("down"))-Number(down("up"))||(seat?0:axis(ay,gy))};
    for(const k of ["hit","dash","jump","rush","weapon"])keys[k]=!!taps[seat+k];
    keys.presses=taps[seat+"hit"]||0;
    keys.sequence=taps[seat+"sequence"];
    keys.comboPresses=taps[seat+"combo"]||0;
    keys.combo=down("combo")||!seat&&(heldPad||[...touches.values()].includes("combo"));
    return keys;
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
              if(s.age===45)Mixer.play(["slamFx","zap","rubble","roar","wind","clang","cross"][ui.game.level],.63,.88);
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
    updateTargets(Art.draw(ui,t,lag/(1000/60)));
    const caption=Art.caption();
    if($("caption").textContent!==caption)$("caption").textContent=caption;
    requestAnimationFrame(frame);
  }
  Promise.all([Art.load(),restore()]).then(()=>{
    loaded=true;$("status").hidden=true;layout();last=idleSince=performance.now();
    requestAnimationFrame(frame);
  }).catch(()=>{$("status").textContent=Words.text("Could not load the arcade. Reopen the game.")});
})();
