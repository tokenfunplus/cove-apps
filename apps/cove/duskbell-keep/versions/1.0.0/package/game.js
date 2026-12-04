import { WIDTH, HEIGHT, WAVE_COUNT, UPGRADES, newRun, startWave, tick, ageEffects, drawBow, loose, aimAt, castFrost, upgrade, upgradeCost, enemyY } from "./engine.js";
import { scene, icon } from "./art.js";
import { languages, translate } from "./languages.js";
import { soundscape } from "./sound.js";

const el = id => document.getElementById(id);
const field = el("field"), paint = scene(field), audio = soundscape();
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const held = new Set(), buttons = {}, sounded = new WeakSet();
const preferences = { language: "en", sound: "on" }, changed = new Set();
let writes = Promise.resolve(), stored = false, modelReady = false;
let run = newRun(), best = 0, pointer = null, spellArmed = false, selectedEnemy = -1;
let storyId = 0, storyPending = false, report = null, notice = null;
let numbers = new Intl.NumberFormat("en");
const t = (key, args) => translate(preferences.language, key, args);
function text(id, value) { if (el(id).textContent !== value) el(id).textContent = value; }

icon(el("crest"), "crest");
for (const key of UPGRADES) {
  const button = document.createElement("button");
  button.className = "upgrade"; button.type = "button";
  const badge = document.createElement("canvas"); badge.width = badge.height = 14;
  badge.setAttribute("aria-hidden","true"); icon(badge,key);
  const name = document.createElement("strong"), detail = document.createElement("small"), price = document.createElement("span");
  price.className = "price";
  button.append(badge,name,detail,price); el("upgrades").append(button);
  buttons[key] = { button, name, detail, price };
  button.addEventListener("click", () => {
    if (upgrade(run,key)) { notice = { key:"upgraded", item:key }; update(); }
  });
}

function setPicker(open) {
  el("languages").hidden = !open;
  el("language").setAttribute("aria-expanded",String(open));
}
for (const [code,name] of Object.entries(languages)) {
  const button = document.createElement("button");
  button.type = "button"; button.lang = code; button.textContent = name;
  el("languages").append(button);
  button.addEventListener("click", () => {
    changePreference("language",code);
    setPicker(false);
    (run.phase === "battle" ? field : el("language")).focus({preventScroll:true});
  });
}
el("language").addEventListener("click", () => {
  const open = el("languages").hidden;
  setPicker(open);
  if (open) el("languages").querySelector('[aria-pressed="true"]').focus();
});
document.addEventListener("pointerdown", e => {
  if (!e.target.closest(".picker")) setPicker(false);
  audio.unlock();
}, {capture:true});
document.addEventListener("keydown", e => {
  audio.unlock();
  if (e.key === "Escape" && !el("languages").hidden) {
    setPicker(false); el("language").focus();
  }
}, {capture:true});
el("languages").parentElement.addEventListener("focusout",e=>{
  if (!e.currentTarget.contains(e.relatedTarget)) setPicker(false);
});
el("sound").addEventListener("click", () => {
  changePreference("sound", preferences.sound === "on" ? "off" : "on");
  if (preferences.sound === "on") { audio.unlock(); audio.play("clear"); }
});

function applyPreferences() {
  const {language,sound} = preferences;
  document.documentElement.lang = language;
  numbers = new Intl.NumberFormat(language);
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = t(node.dataset.text);
  for (const node of document.querySelectorAll("[data-label]")) node.setAttribute("aria-label", t(node.dataset.label));
  for (const button of el("languages").children) button.setAttribute("aria-pressed",String(button.lang === language));
  text("language-text",languages[language]);
  el("language").setAttribute("aria-label",t("language")+" · "+languages[language]);
  text("sound-text", t(sound === "on" ? "soundOn" : "soundOff"));
  el("sound").setAttribute("aria-label",t("sound"));
  el("sound").setAttribute("aria-pressed",String(sound === "on"));
  audio.setEnabled(sound === "on"); update();
}
function savePreference(key) {
  const value = preferences[key];
  writes = writes.then(() => cove.sql.execute(
    "INSERT INTO preferences (name, value) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",[key,value]
  )).catch(() => { notice = {key:"localOnly"}; update(); });
}
function changePreference(key,value) {
  changed.add(key);
  if (key === "language" && value !== preferences.language) { storyId++; report = null; }
  preferences[key] = value; applyPreferences();
  if (stored) savePreference(key);
}

function renderReport() {
  if (report) return report.prose ?? t(report.key);
  if (!run.wave) return t("intro");
  if (["battle","paused"].includes(run.phase)) return t("story"+run.wave);
  const stats = {kills:run.kills, hits:run.hits, shots:run.shots};
  return t("stats", stats)+" "+t(run.phase === "camp" ? "rest" : "ended");
}
function update(){
  const {phase, wave} = run;
  const atRest = ["camp","won","lost"].includes(phase);
  text("wave",wave+" / "+WAVE_COUNT); text("health",run.hp+" / "+run.maxHp);
  el("bar").style.width = (100*run.hp/run.maxHp)+"%";
  text("score",numbers.format(run.score)); text("coins",numbers.format(run.coins)); text("best",numbers.format(best));
  text("phase",t(phase,{wave,total:WAVE_COUNT}));
  text("title",t(phase === "battle" ? "wave"+wave : phase+"Title"));
  el("advance").hidden = phase === "battle";
  text("advance",t(({camp:"next",paused:"resume",won:"again",lost:"retry"})[phase] || "start",{wave:wave+1}));
  el("pause").hidden = phase !== "battle"; el("frost").hidden = phase !== "battle";
  el("frost").disabled = run.frostWait > 0;
  el("frost").setAttribute("aria-pressed",String(spellArmed));
  text("frost",t(run.frostWait>0 ? "cooldown" : spellArmed ? "frostCancel" : "frost",{sec:Math.ceil(run.frostWait)}));
  field.classList.toggle("live",phase === "battle");
  for(const [key,{button,name,detail,price}] of Object.entries(buttons)){
    const level = run.levels[key], cost = upgradeCost(run,key);
    name.textContent = t(key+"Name")+" · "+level;
    detail.textContent = t(key+"Detail");
    price.textContent = level === 5 ? t("maxed") : t("cost",{n:cost});
    button.disabled = phase !== "camp" || level>=5 || run.coins<cost;
  }
  text("notice", notice ? t(notice.key,notice.item ? {item:t(notice.item+"Name")} : {}) : "");
  text("report", renderReport());
  el("scribe").disabled = !atRest || !modelReady || storyPending;
}
function cancelDraw(){
  const id=pointer; pointer=null;
  if(id!==null && field.hasPointerCapture(id)) field.releasePointerCapture(id);
  held.clear(); run.charge=null;
}
function clearAim() {
  cancelDraw(); spellArmed=false;
  if(notice?.key === "chooseTarget") notice=null;
}
function pause(){
  audio.quiet();
  if(run.phase!=="battle")return;
  clearAim();run.phase="paused";update();
}
async function record(score){
  best=Math.max(best,score); update();
  if(!stored)return;
  try {
    await cove.sql.execute("INSERT INTO scores (score) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM scores WHERE score >= ?)",[score,score]);
    const [row]=await cove.sql.query("SELECT MAX(score) AS best FROM scores");
    best=Math.max(best,Number(row.best)||0);update();
  }catch{ notice={key:"localOnly"};update(); }
}
async function connect(){
  if(!window.cove)return;
  try{
    await cove.ready; modelReady=cove.supports("ai.generate");
    await cove.sql.migrate([
      [{sql:"CREATE TABLE scores (score INTEGER PRIMARY KEY)"}],
      [{sql:"CREATE TABLE preferences (name TEXT PRIMARY KEY, value TEXT NOT NULL)"}],
    ]);
    const [row]=await cove.sql.query("SELECT MAX(score) AS best FROM scores");
    const prefs=await cove.sql.query("SELECT name, value FROM preferences");
    for(const {name,value} of prefs) {
      if(changed.has(name)) continue;
      if(name==="language" && Object.hasOwn(languages,value)) preferences.language=value;
      if(name==="sound" && ["off","on"].includes(value)) preferences.sound=value;
    }
    stored=true;
    for(const name of changed) savePreference(name);
    const sessionBest=best;
    best=Math.max(best,Number(row?.best)||0);
    if(sessionBest>Number(row?.best||0)) await record(sessionBest);
  }catch{ notice={key:"localOnly"}; }
  applyPreferences();
}

el("advance").addEventListener("click",()=>{
  const phase=run.phase;
  if(phase==="won" || phase==="lost")run=newRun();
  clearAim(); selectedEnemy=-1; notice=null;
  if(phase==="paused")run.phase="battle";
  else { startWave(run); storyId++; report=null; }
  field.focus({preventScroll:true}); update();
});
el("pause").addEventListener("click",pause);
el("frost").addEventListener("click",()=>{
  if(run.phase!=="battle" || run.frostWait>0)return;
  spellArmed=!spellArmed; notice=spellArmed?{key:"chooseTarget"}:null;
  field.focus({preventScroll:true});update();
});
el("scribe").addEventListener("click",async()=>{
  if(el("scribe").disabled)return;
  const id=++storyId;
  storyPending=true;report={key:"waiting"};update();
  const summary={wave:run.wave,outcome:run.phase,score:run.score,kills:run.kills,arrows:run.shots,hits:run.hits,keepHealth:run.hp,upgrades:run.levels};
  try{
    const result=await cove.ai.generate("Write a playful medieval chronicle for Duskbell Keep. Write two short sentences entirely in "+languages[preferences.language]+" ("+preferences.language+"). Use only these game statistics: "+JSON.stringify(summary));
    const prose=String(result||"").trim();
    if(id===storyId)report=prose?{prose:prose.slice(0,650)}:{key:"blank"};
  }catch{ if(id===storyId)report={key:"failed"}; }
  finally{storyPending=false;update();}
});

function point(e){
  const b=field.getBoundingClientRect();
  aimAt(run,(e.clientX-b.left)*WIDTH/b.width,(e.clientY-b.top)*HEIGHT/b.height);
}
function beginDraw(){ if(drawBow(run)) audio.play("draw"); }
function frost(){
  castFrost(run);spellArmed=false;notice=null;update();
}
field.addEventListener("pointerdown",e=>{
  if(run.phase!=="battle" || !e.isPrimary || e.button!==0 || pointer!==null)return;
  field.focus({preventScroll:true});point(e);e.preventDefault();
  if(spellArmed){frost();return;}
  pointer=e.pointerId;field.setPointerCapture(pointer);beginDraw();
});
field.addEventListener("pointermove",e=>{
  if(run.phase==="battle" && e.isPrimary && (pointer===e.pointerId || e.pointerType==="mouse"))point(e);
});
field.addEventListener("pointerup",e=>{
  if(pointer!==e.pointerId)return;
  point(e);loose(run);cancelDraw();
});
field.addEventListener("lostpointercapture",e=>{if(pointer===e.pointerId)cancelDraw();});
field.addEventListener("pointercancel",e=>{if(pointer===e.pointerId)cancelDraw();});
field.addEventListener("keydown",e=>{
  if(e.ctrlKey || e.metaKey || e.altKey)return;
  if(e.code==="KeyP" && !e.repeat){
    if(run.phase==="paused")el("advance").click();else pause();
    return;
  }
  if(run.phase!=="battle")return;
  if(e.code.startsWith("Arrow")){e.preventDefault();held.add(e.code);return;}
  if(e.code==="Space"){e.preventDefault();if(!e.repeat)beginDraw();}
  if(e.code==="KeyF" && !e.repeat)frost();
  if(e.code==="KeyA" && !e.repeat && run.enemies.length){
    const list=run.enemies;
    const next=list[(list.findIndex(e=>e.id===selectedEnemy)+1)%list.length];
    selectedEnemy=next.id;aimAt(run,next.x,enemyY(next,run.time));
  }
});
field.addEventListener("keyup",e=>{
  held.delete(e.code);
  if(e.code==="Space"){e.preventDefault();if(pointer===null)loose(run);}
});
field.addEventListener("blur",cancelDraw);
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
window.addEventListener("blur",pause);
let last=0, hud="", idleTime=0, lastPaint=-Infinity, paintedPhase="";
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(run.phase==="battle"){
    const dx=Number(held.has("ArrowRight"))-Number(held.has("ArrowLeft"));
    const dy=Number(held.has("ArrowDown"))-Number(held.has("ArrowUp"));
    if(dx||dy)aimAt(run,run.aim.x+dx*dt*155,run.aim.y+dy*dt*110);
    tick(run,dt);
    if(run.phase!=="battle"){
      clearAim(); storyId++; report=null;
      void record(run.score);
    }
  } else if(run.phase!=="paused") {
    ageEffects(run,dt); idleTime+=dt;
  }
  if(run.phase!=="paused"){
    for(const fx of run.effects){
      if(!sounded.has(fx)){ sounded.add(fx);audio.play(fx.kind); }
    }
  }
  const next=[run.phase,run.score,run.hp,Math.ceil(run.frostWait)].join("|");
  if(next!==hud){hud=next;update();}
  const still = run.phase==="paused" || (motion.matches && run.phase!=="battle" && run.effects.length===0);
  if (run.phase==="battle" || run.phase!==paintedPhase || (!still && (lastPaint===Infinity || now-lastPaint>=32)) || (still && lastPaint!==Infinity)) {
    if (paintedPhase!==run.phase && !motion.matches) {
      el("title").animate([{opacity:.45,transform:"translateY(3px)"},{opacity:1,transform:"none"}],{duration:210});
    }
    const ambientTime=run.phase==="battle" || run.phase==="paused" ? run.time : run.time+idleTime;
    paint(run,still && run.phase==="ready" ? 0 : ambientTime,motion.matches);
    paintedPhase=run.phase;lastPaint=still?Infinity:now;
  }
  requestAnimationFrame(frame);
}
applyPreferences();void connect();requestAnimationFrame(frame);
