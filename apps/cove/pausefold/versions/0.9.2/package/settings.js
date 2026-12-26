(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const sdk=globalThis.cove;
  const {t}=PauseLocale;
  PauseLocale.register({
    "Settings":"设置","Close settings":"关闭设置","Settings · Language":"设置 · 界面语言",
    "System":"跟随系统","Interface language":"界面语言","Live motion":"动态效果",
    "Respond to pointer & touch":"感知指针与触摸",
    "Linger over the tissue, then move quickly away.":"在生物表面停留片刻，再快速移开。",
    "On":"开启","Off":"关闭","Scene transitions":"场景过渡","Immersive":"沉浸",
    "Soft":"柔和","Cut":"直接切换","Pauses on import":"导入时的停顿处理",
    "Keep all":"保留原样","Reset settings":"恢复默认设置","Done":"完成",
    "Settings last until this window closes.":"当前窗口关闭后，设置将重置。",
    "Move through the tissue from one scene to the next.":"镜头穿过组织，跟随形态变化进入下一幕。",
    "Ease from one view to the next with a soft focus pull.":"用轻微的虚实变化平缓衔接场景。",
    "Switch scenes immediately.":"切换时直接进入下一幕。",
    "Motion is off. Choose On to preview transitions.":"动态效果已关闭。开启后可预览场景过渡。",
    "This device uses a simpler blend between scenes.":"此设备使用简化的淡入淡出效果。",
    "Keep every pause in the next recording.":"下一次导入时保留全部停顿。",
    "Cap pauses at {0} s on the next import.":"下一次导入时，停顿最多保留 {0} 秒。",
    "Watch all six scenes without changing the recording":"连续观看六幕，不改变录音",
    "Enable Live motion in Settings to play all scenes":"请在设置中开启动效以连播六幕"
  });
  const defaults={language:"auto",motion:"auto",response:"on",transition:"immersive",pacing:"natural"};
  const preferences={...defaults};
  const system=matchMedia("(prefers-reduced-motion: reduce)");
  const prefix="pausefold.preferences.";
  const panel=$("settings");
  const radios=[...panel.querySelectorAll('input[type="radio"]')];
  const valid=(key,value)=>radios.some(input=>input.name===key&&input.value===value);
  let render,sql,queue=Promise.resolve();
  function temporary(){ $("temporary").hidden=false; }
  function save(key,value){
    if(!sdk){
      try { localStorage.setItem(prefix+key,value); } catch { temporary(); }
    }else if(sql){
      queue=queue.then(()=>sql.execute(
        "INSERT INTO preferences (name, value) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",
        [key,value])).catch(temporary);
    }else temporary();
  }
  async function restore(){
    try {
      if(sdk){
        await sdk.ready;
        const ctx=sdk.ui.getContext();
        if(!ctx.phone&&!ctx.readOnly&&sdk.supports("sql.migrate")){
          await sdk.sql.migrate([[{sql:"CREATE TABLE preferences (name TEXT PRIMARY KEY, value TEXT NOT NULL)"}]]);
          sql=sdk.sql;
        }else temporary();
        const rows=await sdk.sql.query("SELECT name, value FROM preferences");
        for(const {name,value} of rows)if(valid(name,value))preferences[name]=value;
      }else{
        for(const key of Object.keys(defaults)){
          const value=localStorage.getItem(prefix+key);
          if(valid(key,value))preferences[key]=value;
        }
      }
    }catch{temporary()}
    PauseLocale.set(preferences.language);
    PauseLocale.bind(document.body);
  }
  const enabled=()=>preferences.motion==="auto"?!system.matches:preferences.motion==="on";
  function reflect(){
    for(const radio of radios)radio.checked=preferences[radio.name]===radio.value;
    $("transitionGroup").disabled=$("responseGroup").disabled=!enabled();
    const kind=preferences.transition;
    $("transitionNote").textContent=!enabled()?t("Motion is off. Choose On to preview transitions."):
      kind==="cut"?t("Switch scenes immediately."):$("art").dataset.renderer==="canvas"?
      t("This device uses a simpler blend between scenes."):kind==="soft"?
      t("Ease from one view to the next with a soft focus pull."):t("Move through the tissue from one scene to the next.");
    $("paceNote").textContent=preferences.pacing==="original"?t("Keep every pause in the next recording."):
      t("Cap pauses at {0} s on the next import.",preferences.pacing==="natural"?"0.68":"0.32");
    $("defaults").disabled=Object.entries(defaults).every(([key,value])=>preferences[key]===value);
  }
  function apply(changes){
    for(const [key,value] of Object.entries(changes)){
      if(!valid(key,value)||value===preferences[key])continue;
      preferences[key]=value;
      save(key,value);
    }
    PauseLocale.set(preferences.language);
    render.preferences(enabled(),preferences.transition,preferences.response==="on");
    reflect();
  }
  function connect(art){
    render=art;
    $("openSettings").onclick=()=>{reflect();panel.showModal()};
    $("closeSettings").onclick=$("doneSettings").onclick=()=>panel.close();
    panel.addEventListener("change",e=>apply({[e.target.name]:e.target.value}));
    $("defaults").onclick=()=>apply(defaults);
    $("motion").onclick=()=>apply({motion:enabled()?"off":"on"});
    system.addEventListener("change",()=>apply({}));
    PauseLocale.onChange(()=>{reflect();render.preferences(enabled(),preferences.transition,preferences.response==="on")});
    apply({});
  }
  globalThis.PauseSettings=Object.freeze({connect,ready:restore(),pacing:()=>preferences.pacing});
})();
