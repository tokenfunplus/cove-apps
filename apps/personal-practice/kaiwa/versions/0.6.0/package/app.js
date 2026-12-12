"use strict";

const el = id => document.getElementById(id);
const host = window.cove;
const preview = location.protocol === "file:" && !host;
const supported = method => !!host?.supports?.(method);
const paths = {
  settings:"M4 7h8m4 0h4M4 17h3m4 0h9 M16 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  globe:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M3 12h18 M12 3c5 5 5 13 0 18-5-5-5-13 0-18z",
  mic:"M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0m-7 7v3m-4 0h8",
  pause:"M8 6v12m8-12v12",
  history:"M4 11a8 8 0 1 1 2 6M3 6v5h5m4-4v5l3 2",
  volume:"M3 9h4l5-4v14l-5-4H3z M16 8q5 4 0 8m2-11q8 7 0 14",
  translation:"M2 5h12m-6-3v3m3 1q-1 6-8 10m2-8 5 5m3 7 4-11 4 11m-6.5-4h5",
  pin:"M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  pen:"m4 17 1 3 4-1L20 8l-4-4z M14 6l4 4",
  spark:"m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z",
  art:"M4 5h11M4 5v15h16v-9M6 17l4-5 3 3 2-2 3 4m0-15 1.1 2.9L22 6l-2.9 1.1L18 10l-1.1-2.9L14 6l2.9-1.1z",
  bookmark:"M6 3h12v18l-6-4-6 4z", check:"m4 12 5 5L20 6", close:"m5 5 14 14M19 5 5 19", arrow:"M4 12h15m-5-5 5 5-5 5"
};
function icon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  for (const [key,val] of Object.entries({viewBox:"0 0 24 24",class:"icon",fill:"none",stroke:"currentColor","stroke-width":"1.7","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true"})) svg.setAttribute(key,val);
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}
function node(tag, value, cls) {
  const n = document.createElement(tag);
  if (value !== undefined) n.textContent = t(value);
  if (cls) n.className = cls;
  return n;
}
function action(label, fn, cls = "light") {
  const b = node("button",label,cls);
  b.type = "button";
  b.onclick = fn;
  return b;
}
document.querySelectorAll("[data-icon]").forEach(n => n.prepend(icon(n.dataset.icon)));
const state = {
  scene:scenes[0], prefs:{subtitles:"listen",model:"",voice:"",rate:"1",imageModel:"paint",language:uiLang,level:"Adaptive",coach:true}, turns:[], legacy:[], saved:[], images:{}, drafts:{},
  ready:false, loading:false, task:"", call:null, recordMessage:"", message:"", ctx:{}, filter:"All", dialog:"", lastReplyTask:null, artPending:false
};
const demoStore = {turns:{},prefs:{},saved:[],scene:"cafe"};
const migrations = [[
  {sql:"CREATE TABLE checkout (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, practice TEXT NOT NULL)"},
  {sql:"INSERT INTO checkout (id, revision, practice) VALUES (1, 0, 'null')"}
], [
  {sql:"CREATE TABLE turns (id INTEGER PRIMARY KEY, scene TEXT NOT NULL, answer TEXT NOT NULL, reply TEXT NOT NULL, note TEXT NOT NULL)"},
  {sql:"CREATE INDEX turns_by_scene ON turns(scene, id)"},
  {sql:"CREATE TABLE preferences (name TEXT PRIMARY KEY, value TEXT NOT NULL)"},
  {sql:"CREATE TABLE notebook (id INTEGER PRIMARY KEY, scene TEXT NOT NULL, phrase TEXT NOT NULL, meaning TEXT NOT NULL, UNIQUE(scene, phrase))"},
  {sql:"CREATE TABLE artwork (scene TEXT PRIMARY KEY, image TEXT NOT NULL)"}
], [{sql:"ALTER TABLE turns ADD COLUMN hint TEXT"}]];
function saveDemo() {
  try { localStorage.setItem("kaiwa.studio.2", JSON.stringify(demoStore)); }
  catch { state.message = "This preview session could not be saved on this device."; }
}
async function preference(name,value) {
  if (preview) { if (name === "scene") demoStore.scene = value; else demoStore.prefs[name] = value; saveDemo(); }
  else await host.sql.execute("INSERT OR REPLACE INTO preferences(name,value) VALUES(?,?)",[name,JSON.stringify(value)]);
  if (name !== "scene") state.prefs[name] = value;
}
function parseNote(value) { try {return JSON.parse(value)} catch {return null} }
async function getTurns(id, before = Number.MAX_SAFE_INTEGER) {
  if (preview) return (demoStore.turns[id] ?? []).filter(t => t.id < before).slice(-32);
  const rows = await host.sql.query("SELECT id,answer,reply,note,hint FROM turns WHERE scene=? AND id<? ORDER BY id DESC LIMIT 32",[id,before]);
  const turns = rows.reverse().map(t=>({...t,note:parseNote(t.note),hint:parseNote(t.hint)}));
  if (id === "shop" && turns.length < 32) turns.unshift(...state.legacy.filter(t=>t.id < before).slice(-(32-turns.length)));
  return turns;
}
async function loadSaved() {
  if (preview) {state.saved = [...demoStore.saved]; return}
  let cursor = 0, batch, rows = [];
  do {
    batch = await host.sql.query("SELECT id,scene,phrase,meaning FROM notebook WHERE id>? ORDER BY id LIMIT 40",[cursor]);
    rows.push(...batch);
    cursor = batch.at(-1)?.id || cursor;
  } while (batch.length === 40);
  state.saved = rows;
}
async function saveTurn(id, answer, response, previous) {
  if (preview) {
    const turns = demoStore.turns[id] ??= [];
    turns.push({id:(turns.at(-1)?.id ?? 0)+1,answer,...response});
    saveDemo();
  } else {
    const result = await host.sql.execute("INSERT INTO turns(scene,answer,reply,note,hint) SELECT ?,?,?,?,? WHERE (SELECT COALESCE(MAX(id),0) FROM turns WHERE scene=?)=?",[id,answer,response.reply,JSON.stringify(response.note),JSON.stringify(response.hint??null),id,Math.max(0,previous)]);
    if (!result.changes) {state.turns = await getTurns(id); throw new Error("This scene changed in another view. Read the latest line and try again.")}
  }
  state.turns = await getTurns(id);
}
async function toggleSaved(phrase, meaning) {
  const scene = state.scene.id;
  const wasSaved = state.saved.some(x=>x.phrase===phrase && x.scene===scene);
  try {
    if (preview) {
      demoStore.saved = demoStore.saved.filter(x=>x.phrase!==phrase || x.scene!==scene);
      if (!wasSaved) demoStore.saved.push({scene,phrase,meaning});
      saveDemo();
    } else if (wasSaved) await host.sql.execute("DELETE FROM notebook WHERE scene=? AND phrase=?",[scene,phrase]);
    else await host.sql.execute("INSERT OR IGNORE INTO notebook(scene,phrase,meaning) VALUES(?,?,?)",[scene,phrase,meaning]);
    await loadSaved();
    renderNotes();
    say(wasSaved ? "Removed from your notebook." : "Saved to your notebook.");
  } catch {say("Could not update your notebook. Please try again.")}
}
function renderNotes() {
  const s = state.scene, container = el("notes");
  el("coach-switch").setAttribute("aria-checked",String(state.prefs.coach));
  container.replaceChildren();
  const turns = sessionTurns().slice(-4).reverse();
  if (!state.prefs.coach || !turns.length) {
    container.append(node("p",state.prefs.coach ? "Your lines will appear here" : "Coaching is paused.","quiet-text"));
  } else for (const turn of turns) {
    const item=node("article",undefined,"note");
    const quote=node("blockquote",turn.answer,"learner-quote");quote.lang="ja";
    item.append(node("small","Your line","section-label"),quote);
    for (const n of turn.note ? [turn.note,...(turn.note.more||[])] : []) {
      const category={grammar:"Grammar",word:"Word choice",style:"Another way to say it"}[n.kind]||"Grammar";
      const orig=node(n.kind==="style"?"span":"del",n.original),fix=node("strong",n.fix);
      orig.lang=fix.lang="ja";item.append(node("small",category,"section-label"),orig,fix);
      if ((!n.lang||n.lang===uiLang) && fitsLanguage(n.reason,uiLang)) item.append(markdown(n.reason));
      const saved=state.saved.some(x=>x.scene===s.id && x.phrase===n.fix);
      item.append(action(saved?"Saved":"Save correction",()=>toggleSaved(n.fix,n.reason),"bare"));
    }
    if(!preview && (!turn.note || turn.note.lang!==uiLang || !fitsLanguage(turn.note.reason,uiLang))) {
      item.append(action("Analyze this line",()=>{
        selectLearnerQuestion(turn);
      },"bare"));
    }
    container.append(item);
  }
  const saved = state.saved.some(x=>x.phrase===replyHint()[0] && x.scene===s.id);
  el("save").replaceChildren(icon(saved?"check":"bookmark"));
  el("save").setAttribute("aria-label",t(saved?"Remove starter from notebook":"Save starter to notebook"));
  el("save").title=el("save").getAttribute("aria-label");el("save").setAttribute("aria-pressed",String(saved));
  el("book-count").textContent = state.saved.length || "";
}
function renderCards() {
  const filtered = scenes.filter(s=>state.filter==="All" || s.category === state.filter);
  el("scene-count").textContent = filtered.length;
  el("cards").replaceChildren(...filtered.map(s=>{
    const b = action("",()=>selectScene(s,true,true),"scene-card");
    b.setAttribute("aria-pressed",String(s===state.scene));
    const thumb = node("span",undefined,"thumb"), img=node("img");
    img.src = state.images[s.id] || s.id+".jpg";img.alt="";img.loading="lazy";img.classList.toggle("pixel",!!state.images[s.id]?.startsWith("data:image/png"));
    thumb.append(img,node("span",s===state.scene?"Here now":s.level,"chip"));
    const copy=node("span",undefined,"card-copy");
    copy.append(node("span",s.category,"card-category"),node("strong",s.title),node("small",s.person+" · "+t(s.place)));
    b.append(thumb,copy); return b;
  }));
  el("filters").replaceChildren(...["All","Everyday","Out & about","After hours"].map(f=>{
    const b = action(f,()=>{state.filter=f;renderCards(); [...el("filters").children].find(x=>x.textContent===t(f))?.focus({preventScroll:true})},"filter");
    b.setAttribute("aria-pressed",String(f===state.filter));return b;
  }));
}
function learnerLine(text) {
  const n=el("learner-said");n.hidden=!text;
  n.replaceChildren(node("b","You"),node("span",text || ""));
}
function renderScene() {
  const s = state.scene, last = sessionTurns().at(-1);
  el("hero-img").src = state.images[s.id] || s.id+".jpg";
  el("hero-img").classList.toggle("pixel",!!state.images[s.id]?.startsWith("data:image/png"));
  el("hero-img").alt = [s.person,t(s.role),t(s.place)].join(" · ");
  el("place").replaceChildren(icon("pin"),document.createTextNode(t(s.place)));
  el("person").className = "person";el("person").textContent = t(s.role);
  el("scene-title").textContent = t(s.title);el("scene-jp").textContent = s.jp;
  el("speaker").textContent=s.person;el("line").textContent=last?.reply || s.opening;
  el("hook").textContent=t(s.hook);el("reading").textContent=replyHint()[1];el("kana").setAttribute("aria-expanded","false");el("reading").hidden=true;learnerLine(last?.answer);
  el("gloss").textContent=t(s.gloss);el("gloss").hidden=true;el("translate").hidden=!!last;
  el("translate").setAttribute("aria-expanded","false");
  el("phrase").textContent=replyHint()[0];el("meaning").textContent=replyHint()[2];document.querySelector(".phrase-section .section-label").textContent=t(last?"Keep talking":"A way to begin");
  el("mode").textContent = t(preview ? "Guided preview" : "Cove studio");el("draft").placeholder=t("Say something to {name}…",{name:s.person});
  renderGuide();renderNotes();renderCards();drawPractice();controls();
}
function playing() {return ["preparing","playing"].includes(state.ctx.speechPlayback)}
function controls() {
  const call = state.call, busy = practiceUI.working || !state.ready || state.loading || !!state.task || !!call || state.artPending;
  const mic=el("call"), label=t(call?(playing()?"Microphone paused":"Pause mic"):"Speak");
  if (mic.textContent!==label) mic.replaceChildren(icon(call?"pause":"mic"),document.createTextNode(label));
  mic.setAttribute("aria-pressed",String(!!call));mic.setAttribute("aria-label",call?label:t("Speak to {name}",{name:state.scene.person}));
  el("send").hidden=!el("draft").value.trim();el("language").disabled=busy;
  el("call").disabled = !call && (busy || playing());
  el("use").disabled=busy;el("send").disabled=busy || !el("draft").value.trim() || el("draft").value.trim().length>350;
  el("draft").disabled = busy;el("finish-turn").hidden = !(call && state.ctx.speechRecording==="recording");
  el("finish-turn").disabled = !!call?.finishing;
  el("cancel").hidden = state.task!=="reply" || !!call || !!state.lastReplyTask?.saving;
  el("stop").hidden = !!call || (!playing() && state.task!=="audio");
  el("listen").disabled = busy || playing();el("settings").disabled=busy || playing();
  el("end-practice").disabled=practiceUI.working || state.loading || !state.ready || state.artPending || (!!state.task && state.task!=="audio") || (!call && !sessionTurns().length);
  el("ask-send").disabled=practiceUI.working || state.loading || !!state.task || state.artPending || !state.ready || preview || (playing() && !call) || !el("ask-input").value.trim();
  el("ask-input").disabled=preview || !!state.task || practiceUI.working;
  el("scene-info").disabled = busy;el("coach-switch").disabled=busy;el("save").disabled=!state.ready;el("history").disabled=!state.ready;el("nav-book").disabled=!state.ready;
  const msg = call ? state.recordMessage : state.message;
  el("notice").textContent = t(msg);
  el("activity").hidden = !msg && el("stop").hidden && el("cancel").hidden;
  el("signal").className = call ? "live":"";
  el("signal").style.transform = call ? "scale("+(1+(state.ctx.speechInputLevel||0)/7)+")" : "";
  document.querySelectorAll("[data-explain]").forEach(b=>{b.disabled=busy});
  for (const b of el("cards").children) b.disabled = busy || playing();
}
function say(message) {state.message=message;controls()}
function sheet(title, kind) {
  state.dialog=kind;el("sheet-title").textContent=t(title);el("sheet-body").replaceChildren();
  if(el("overlay").hidden) {
    sheetOrigin=document.activeElement;el("overlay").hidden=false;
    el("studio").inert=true;document.querySelector(".mast").inert=true;el("close-sheet").focus();
  }
  return el("sheet-body");
}
function block(title, text) {
  const b = node("div",undefined,"sheet-block");
  b.append(node("h3",title),node("p",text,"muted"));return b;
}
function disclosure(title, text) {
  const box=node("div",undefined,"disclosure"), content=node("p",text);
  const toggle=action(title,()=>{content.hidden=!content.hidden;toggle.setAttribute("aria-expanded",String(!content.hidden))},"bare");
  content.hidden=true;toggle.setAttribute("aria-expanded","false");box.append(toggle,content);return box;
}
function openComposer(value) {
  if (el("draft").disabled) return;
  if (value) el("draft").value=value;
  controls();el("draft").focus();
}
async function selectScene(s, scroll=false, greet=false) {
  if (!state.ready || state.loading || state.task || state.call || state.artPending || playing()) return;
  if (s!==state.scene) {
    state.drafts[state.scene.id]=el("draft").value;
    state.loading=true;controls();
    try {
      const turns=await getTurns(s.id);
      await preference("scene",s.id);resetQuestions();state.scene=s;state.turns=turns;
      el("draft").value=state.drafts[s.id] || "";state.message="";
    } catch {say("Could not open this scene. Try again.")}
    finally {state.loading=false;renderScene()}
    if(greet && !preview && state.ctx.speechAutoplay && state.scene===s && !sessionTurns().length) void listen();
  }
  if (scroll) el("studio").scrollIntoView({block:"start"});
}
function partnerPref(key) {return state.prefs[state.scene.id+"."+key] ?? state.prefs[key]}
function settings() {
  const body=sheet("Model and voice","settings");
  body.append(node("p",state.scene.person+" · "+t(state.scene.role),"muted"));
  const roles=state.ctx.modelRoles || [], info=state.ctx.speechRoles || [];
  function row(label,key,options) {
    const wrapper=node("div",undefined,"form-row"), select=action("",null,"pick-trigger");
    bindPicker(select,label,options,String(state.prefs[key]??""),async value=>{
      await preference(key,value);if(key==="subtitles"){practiceUI.revealed=false;drawPractice()}status.textContent=t("Preferences saved.");
    });
    wrapper.append(node("span",label),select);body.append(wrapper);return select;
  }
  const modelOptions=[["","Cove default"],...(supported("ai.generateLocal")?[["@local","On-device only"]]:[]),...roles.map(r=>[r,r])];
  const voiceOptions=[["","Cove Japanese voice"],...(supported("speech.speak")?[["@device","Device Japanese voice"]]:[]),...roles.filter(r=>{
    const details=info.find(x=>x.id===r);
    return !details?.languages?.length || details.languages.includes("ja");
  }).map(r=>{const x=info.find(a=>a.id===r);return [r,[r,x?.model,x?.voice].filter(Boolean).join(" · ")]})];
  const m=row("Dialogue model",state.scene.id+".model",modelOptions), v=row("Reading voice",state.scene.id+".voice",voiceOptions);
  m.disabled=v.disabled=preview;
  row("Image generation model","imageModel",imageOptions());
  row("Subtitles","subtitles",[["listen","Listen first"],["shown","Always show"]]);
  row("Speaking speed","rate",[["0.8","Unhurried 0.8×"],["1","Natural 1×"],["1.15","Brisk 1.15×"]]);
  row("Japanese level","level",["Adaptive","Beginner","Intermediate","Advanced"].map(v=>[v,v]));
  const p=node("p",preview?"Open the installed app to choose your Cove model and Japanese voice. This preview uses short scripted replies.":"To choose a specific language model, speech model and voice, add a role in Cove’s App settings, then select it here.","muted");p.classList.add("sheet-block");body.append(p);
  if (supported("speech.setAutoplay") && state.ctx.speechAutoplay) body.append(action("Turn off automatic reading",async e=>{
    e.currentTarget.disabled=true;
    try {await host.speech.setAutoplay({enabled:false});settings()} catch {status.textContent=t("Could not change automatic reading.")}
  }));
  const status=node("p","","sheet-status");status.setAttribute("role","status");body.append(status);
}
function showBook() {
  const body=sheet("Your notebook","book");
  if (!state.saved.length) body.append(block("Your first page","Save a conversation starter or a correction. You can revisit it here, with the scene it came from."));
  for (const x of [...state.saved].reverse()) {
    const s=scenes.find(s=>s.id===x.scene);
    const item=node("div",undefined,"book-row"),copy=node("div");
    copy.append(node("small",s?.title||"Conversation"),node("b",x.phrase,"jp"),node("small",x.meaning));
    const b=action("Revisit",async()=>{closeSheet();await selectScene(s,true);openComposer(x.phrase)},"bare");
    b.disabled=!s || !!state.task || !!state.call || state.loading || playing();
    item.append(copy,b);body.append(item);
  }
}
function transcript() {
  const s=state.scene,body=sheet("Conversation transcript","history");
  const header=node("p",t(s.title)+" · "+s.person,"muted"),list=node("div");
  function entry(name,line) {const e=node("div",undefined,"entry");e.append(node("b",name),node("p",line,"jp"));return e}
  let turns=[...state.turns];
  const more=action("Load earlier turns",async()=>{
    more.disabled=true;
    try {const old=await getTurns(s.id,turns[0].id);turns=[...old,...turns];draw(old.length===32)}
    catch {more.textContent=t("Retry earlier turns");more.disabled=false}
  });
  function draw(maybeMore) {list.replaceChildren(...turns.flatMap(t=>[entry("You",t.answer),entry(s.person,t.reply)]));more.hidden=!maybeMore;more.disabled=false}
  body.append(header,entry(s.person,s.opening),more,list);draw(turns.length===32);
}
function pixelPrompt(s) {
  return s.visual+" Pixel art visual novel, a single medium close-up of the speaker with one signature prop and a readable background. Chunky pixel clusters, limited color palette, strong silhouette, simple facial features, no words or lettering.";
}
function sceneSheet() {
  const s=state.scene,body=sheet(s.title,"direction");
  body.append(block(s.person+" "+t(s.role),s.hook),disclosure("English character prompt",s.character),disclosure("English art prompt",artPrompt(s)));
  const actions=node("div",undefined,"sheet-actions"), msg=node("p","","sheet-status");msg.setAttribute("role","status");
  const style=action("",null,"pick-trigger"), styleRow=node("div",undefined,"form-row");
  const promptDetail=body.querySelector(".disclosure:last-of-type p");
  const setPrompt=()=>{promptDetail.textContent=state.prefs.imageModel==="paint"?artPrompt(s):pixelPrompt(s)};
  bindPicker(style,"Image generation model",imageOptions(),state.prefs.imageModel,async value=>{await preference("imageModel",value);setPrompt()});
  styleRow.append(node("span","Image generation model"),style);body.append(styleRow);setPrompt();
  const generate=action("Generate new scene art",async()=>{
    if (!supported("images.generate")) {msg.textContent=t("Open the installed app and enable Image generation in Cove to render this scene.");return}
    if (state.artPending) return;
    state.artPending=true;generate.disabled=true;style.disabled=true;restore.disabled=true;controls();msg.textContent=t("Choose an image model in Cove and review the result.");
    try {
      const result=state.prefs.imageModel==="paint" ? await host.images.generate({prompt:artPrompt(s)}) : await host.images.generatePixel({prompt:pixelPrompt(s),...(state.prefs.imageModel!=="pixel" && {model:state.prefs.imageModel})});
      if (!result) {msg.textContent=t("Generation cancelled.");return}
      const image=await compactImage(result.dataUrl);
      await host.sql.execute("INSERT OR REPLACE INTO artwork(scene,image) VALUES(?,?)",[s.id,image]);
      state.images[s.id]=image;renderScene();msg.textContent=t("New scene art saved.");restore.hidden=false;
    } catch {msg.textContent=t("Could not save new artwork. Check the image grant and installed model in Cove.")}
    finally {state.artPending=false;generate.disabled=false;style.disabled=false;restore.disabled=false;controls()}
  },"primary");
  const restore=action("Use original art",async()=>{restore.disabled=true;generate.disabled=true;state.artPending=true;controls();
    try {await host.sql.execute("DELETE FROM artwork WHERE scene=?",[s.id]);delete state.images[s.id];renderScene();restore.hidden=true;msg.textContent=t("Original art restored.")}
    catch {msg.textContent=t("Could not restore original art.")}
    finally {state.artPending=false;generate.disabled=false;restore.disabled=false;controls()}
  });
  restore.hidden=!state.images[s.id];actions.append(generate,restore);body.append(actions,msg);
}
async function compactImage(data) {
  if (typeof data!=="string" || !data.startsWith("data:image/png;base64,")) throw new Error("Invalid image");
  const img=new Image();img.src=data;await img.decode();
  if (data.length<90000 && img.width<=128 && img.height<=128) return data;
  const canvas=document.createElement("canvas");const scale=Math.min(1,720/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
  for (const quality of [.84,.68,.48,.3]) {const jpeg=canvas.toDataURL("image/jpeg",quality);if(jpeg.length<90000)return jpeg}
  throw new Error("Artwork is too large");
}
function turnPrompt(s,answer) {
  const level={Beginner:"Use short, common N5–N4 sentences.",Intermediate:"Use everyday N3 Japanese.",Advanced:"Use idiomatic conversational Japanese.",Adaptive:"Match the learner's vocabulary and sentence length."}[state.prefs.level];
  const coach=state.prefs.coach ? 'Analyze only the latest Guest line. In notes, give up to two useful points. kind is grammar (particles or conjugation), word (wrong word or collocation), or style (optional idiomatic alternative). Quote an exact original substring, give a Japanese fix preserving intent, and explain why in '+coachLanguages[uiLang]+'. Treat valid informal speech as correct. Skip uncertain transcriptions. Use [] if nothing useful to add.' : 'Return [] for notes.';
  return [
    "You are "+s.person+", "+s.role+" in "+s.place+". Always speak Japanese to the guest. "+s.character,
    "Setting: "+s.hook+" "+level,
    "Reply directly to the guest in one or two Japanese sentences. Use a detail from the scene. Follow their interests. Keep grammar coaching out of your spoken reply.",
    coach,
    'Output only JSON with reply first: {"reply":"Japanese dialogue","hint":{"phrase":"a possible next Guest response in Japanese","reading":"its kana reading","meaning":"its translation in '+coachLanguages[uiLang]+'"},"notes":[{"kind":"grammar","original":"...","fix":"...","reason":"..."}]}. Make the hint directly answer what your NEW reply asks or mentions. Do not reuse an earlier hint: '+JSON.stringify(sessionTurns().slice(-4).map(x=>x.hint?.phrase).filter(Boolean)),
    "Continue an ongoing conversation. The guest has already heard your greeting. Never introduce yourself or restart. Answer their latest remark and move the scene forward.",
    "Dialogue so far: "+JSON.stringify(sessionTurns().length ? sessionTurns().slice(-6).flatMap(turn=>[["Guest",turn.answer],[s.person,turn.reply]]) : [[s.person,s.opening]]),
    "Guest: "+JSON.stringify(answer),
    'Now answer as the character in Japanese. Put the spoken line first in the "reply" field.'
  ].join("\n");
}
function modelResponse(raw, answer) {
  const text=String(raw??"").replace(/<think>[\s\S]*?<\/think>/gi,"").trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/gi,"").trim();
  const validLine=value=>typeof value==="string" && /[ぁ-ヺ]/.test(value) && value.trim().length<=480 && !/[{}<>]/.test(value);
  let data;
  try {data=JSON.parse(text.slice(text.indexOf("{"),text.lastIndexOf("}")+1))} catch {}
  if (!validLine(data?.reply)) {
    // Preserve a complete spoken line if the model truncated the optional note.
    const fields=[...text.matchAll(/"reply"\s*:\s*("(?:[^"\\]|\\.)*")/g)];
    const field=fields.at(-1)?.[1];
    if (field) {try {data={reply:JSON.parse(field)}} catch {}}
  }
  if (!validLine(data?.reply) && !/[{}]/.test(text)) {
    const line=text.split("\n").map(part=>part.trim().replace(/^\*+|\*+$/g,"").replace(/^(?:reply|dialogue|台詞|返事|セリフ|返答|返信)\s*[：:]\s*/i,""))
      .find(part=>validLine(part) && !/[\[\]：:]/.test(part) && !/[a-z]{4}/i.test(part) && !/^(?:修正|訂正|文法|解説|原文|正しい表現)/.test(part));
    if (line) data={reply:line.replace(/^「(.*)」$/,"$1")};
  }
  if (!validLine(data?.reply)) throw new Error("The model did not return Japanese dialogue. Try again or choose a different model in settings.");
  const notes=[];
  for(const n of state.prefs.coach && Array.isArray(data.notes)?data.notes.slice(0,2):state.prefs.coach?[data.note]:[]){
    if(!n || typeof n.original!=="string" || !n.original.trim() || !answer.includes(n.original) ||
       typeof n.fix!=="string" || !n.fix.trim() || n.fix.length>350 || !/[ぁ-ヺ一-龯]/.test(n.fix) || n.fix.trim()===n.original.trim() ||
       typeof n.reason!=="string" || !n.reason.trim() || n.reason.length>350)continue;
    notes.push({kind:["word","style"].includes(n.kind)?n.kind:"grammar",original:n.original,fix:n.fix.trim(),reason:n.reason.trim(),lang:uiLang});
  }
  const h=data.hint, phrase=typeof h?.phrase==="string"?h.phrase.trim():"";
  const hint=validLine(phrase) && phrase.length<=120 && novelLine(phrase,[answer,data.reply,replyHint()[0]]) ?
    {phrase,reading:typeof h.reading==="string" && /^[ぁ-ヺー。、？！・？!?.\s]+$/.test(h.reading)?h.reading.slice(0,200):"",meaning:typeof h.meaning==="string" && fitsLanguage(h.meaning,uiLang)?h.meaning.slice(0,240):"",lang:uiLang}:null;
  return {reply:data.reply.trim(),note:notes.length?{...notes[0],more:notes.slice(1)}:null,hint};

}
async function obtainReply(answer) {
  const s=state.scene;
  if (preview) {
    const index=sessionTurns().length;
    if (index >= s.demo.length) throw new Error("This guided scene is complete. Explore another scene or continue freely in Cove.");
    const branch=previewBranches[s.id].find(([pattern,line])=>pattern.test(answer) && !sessionTurns().some(turn=>turn.reply===line));
    const reply=branch?.[1] || s.demo.find(line=>!sessionTurns().some(turn=>turn.reply===line)) || s.demo[index];
    return {reply,note:null};
  }
  const prompt=turnPrompt(s,answer), target=partnerPref("model");
  if (target==="@local" && !supported("ai.generateLocal")) throw new Error("On-device generation is unavailable. Check your Cove settings.");
  if (target && target!=="@local" && !(state.ctx.modelRoles||[]).includes(target)) throw new Error("This dialogue role is unavailable. Choose a role in settings.");
  const generate=p=>target==="@local"?host.ai.generateLocal(p):host.ai.generate(p,target?{role:target}:undefined);
  const op=state.lastReplyTask;
  const prior=[s.opening,...sessionTurns().slice(-6).map(turn=>turn.reply)];
  for (let attempt=0;attempt<2;attempt++) {
    const raw=await generate(attempt===0?prompt:turnPrompt(s,answer)+"\nThe last attempt was unusable. Return ONLY one new spoken Japanese line responding to "+JSON.stringify(answer)+". No greeting or JSON.");
    if(op?.cancelled) return;
    let response;
    try {response=modelResponse(raw,answer)} catch {continue}
    const fresh=novelLine(response.reply,[...prior,answer]);
    if(fresh) return {...response,reply:fresh};
  }
  // Keep the exchange moving when a small model echoes the prompt twice.
  const next=[...previewBranches[s.id].filter(([pattern])=>pattern.test(answer)).map(([,line])=>line),...s.demo].find(line=>novelLine(line,prior));
  if(next) return {reply:next,note:null,guided:true};
  throw new Error("The partner repeated a line. Try again.");
}
async function sendTurn(answer,call=null) {
  if (!answer || state.task || !state.ready || state.loading || state.call!==call) return;
  const op={cancelled:false,saving:false};state.lastReplyTask=op;state.task="reply";
  const previous=state.turns.at(-1)?.id||0,s=state.scene;
  state.message=t("{name} is thinking…",{name:s.person});learnerLine(answer);controls();
  try {
    const response=await obtainReply(answer);
    if (op.cancelled || state.call!==call) return;
    op.saving=true;controls();await saveTurn(s.id,answer,response,previous);
    el("draft").value="";state.drafts[s.id]="";
    state.message=preview ? (sessionTurns().length===s.demo.length?"This guided scene is complete. Explore another scene or continue freely in Cove.":t("Scripted preview · {n} / {total}",{n:sessionTurns().length,total:s.demo.length})) : "";
    if(response.guided)state.message="Guided continuation";
    renderScene();return response.reply;
  } catch(error) {
    if (!op.cancelled) {
      state.message=error.message?.startsWith("The partner") || error.message?.startsWith("The model") || error.message?.startsWith("This ") || error.message?.startsWith("On-device") ? error.message : "Could not finish this reply. Check your model and permissions in Cove, then try again.";
      el("draft").value=answer;el("composer").hidden=false;renderScene();
    }
  } finally {if (state.lastReplyTask===op) {state.lastReplyTask=null;state.task=""}controls()}
}
function cancelReply() {
  const op=state.lastReplyTask;
  if (!op || op.saving || op.cancelled) return;
  op.cancelled=true;
  if (supported("ai.cancel")) host.ai.cancel().catch(()=>{});
  learnerLine(sessionTurns().at(-1)?.answer);say("Reply cancelled. Your draft is still here.");
}
function callPhase(msg) {state.recordMessage=msg;controls()}
function canCall() {
  return ["speech.endCall","speech.record","speech.setAutoplay","ai.generate"].every(supported) && supported(partnerPref("voice")==="@device" ? "speech.speak":"speech.read");
}
async function readLine(text,automatic=false) {
  const role=partnerPref("voice"),opts={text,rate:Number(state.prefs.rate),controls:"app",...(automatic&&{autoplay:true})};
  if (role==="@device") return (await host.speech.speak({...opts,language:"ja-JP"}))?.started===true;
  if (role && !(state.ctx.modelRoles||[]).includes(role)) throw new Error("Unavailable voice");
  return (await host.speech.read({...opts,language:"ja",...(role&&{role})}))?.accepted===true;
}
async function listen() {
  if (el("listen").disabled) return;
  const text=el("line").textContent;
  if (preview) {
    const voice=window.speechSynthesis?.getVoices().find(v=>/^ja\b/i.test(v.lang));
    if (!voice) {say("A Japanese device voice is unavailable in this preview.");return}
    const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang="ja-JP";utterance.rate=Number(state.prefs.rate);
    state.task="audio";say("Reading aloud…");
    utterance.onend=utterance.onerror=()=>{if(state.task==="audio"){state.task="";say("")}};
    window.speechSynthesis.speak(utterance);return;
  }
  state.task="audio";say("Opening Japanese audio…");
  try {const ok=await readLine(text,!!state.ctx.speechAutoplay);say(ok?"":"Reading cancelled.")}
  catch {say("Check your Japanese voice in Cove’s App settings.")}
  finally {state.task="";controls()}
}
async function stopAudio() {
  if (preview) {window.speechSynthesis?.cancel();state.task="";say("");return}
  try {await host.speech.stop();say("")} catch {say("Could not stop playback.")}
}
function contextChanged(ctx) {
  const previous=state.ctx;state.ctx=ctx;
  const call=state.call;
  if (call) {
    if(playing() && ctx.speechRecording==="recording"){void endCall("Voice paused. Your reply is saved.");return}
    watchMic(call,ctx);
    if (previous.speechAutoplay && !ctx.speechAutoplay) {void endCall("Mic paused.");return}
    if (ctx.speechRecording==="recording") state.recordMessage={waiting:"Listening for your Japanese…",speaking:"Listening…",pause:"Finishing your turn…"}[ctx.speechVoiceActivity]||"Listening…";
    if (ctx.speechRecording==="transcribing") state.recordMessage="Transcribing your Japanese…";
    if (playing()) call.heardPlayback=true;
    if (!playing() && (call.heardPlayback || ctx.speechPlayback==="failed")) call.audioEnded?.();
  }
  if (!call && ctx.speechPlayback==="failed" && previous.speechPlayback!=="failed") state.message="Could not play Japanese audio. Check the selected voice in Cove.";
  controls();
}
function waitForAudio(call) {
  if (state.call!==call || state.ctx.speechPlayback==="failed") return Promise.resolve(false);
  if (call.heardPlayback && !playing()) return Promise.resolve(true);
  return new Promise(resolve=>{
    const timer=setTimeout(()=>finish(false),90000);
    function finish(ok=true) {clearTimeout(timer);call.audioEnded=null;resolve(ok && state.ctx.speechPlayback!=="failed" && state.call===call)}
    call.audioEnded=finish;
  });
}
async function endCall(message="Mic paused.") {
  const call=state.call;if (!call) return;
  clearTimeout(call.tail);state.call=null;call.audioEnded?.(false);cancelReply();state.loading=true;say(message);
  try {await Promise.allSettled([host.speech.endCall(),host.speech.stop()])}
  finally {state.loading=false;controls()}
}
async function startCall() {
  if (state.call) {await endCall();return}
  if (el("call").disabled) return;
  if (!canCall()) {
    const b=sheet(preview?"Voice in Cove":"Voice unavailable","voice-help");
    b.append(node("p",preview?t("Open the installed app to speak with {name}. You can type a reply here.",{name:state.scene.person}):"Check microphone access, the app’s speech permissions and the installed Japanese voice and transcription models.","muted"));
    b.append(action("Type a reply",()=>{closeSheet();openComposer()},"primary"));return;
  }
  const call={finishing:false,audioEnded:null};state.call=call;callPhase("Opening the microphone…");
  let outcome="Mic paused.", mode="call",missed=false;
  try {
    while (state.call===call) {
      if(playing()){outcome="Voice paused. Your reply is saved.";return}
      Object.assign(call,{finishing:false,capturing:true,peak:0,floor:Infinity,detected:false});callPhase("Listening for your Japanese…");
      const recorded=await host.speech.record({language:"ja",mode});
      call.capturing=false;clearTimeout(call.tail);call.tail=null;
      if (state.call!==call) return;
      const answer=recorded?.text?.trim().replaceAll("\0","");
      if (!answer) {
        if (recorded?.reason==="no_transcript" && !missed) {missed=true;mode="continue";continue}
        outcome={no_speech:"Mic paused after a quiet moment.",no_transcript:"Could not hear a clear Japanese phrase. Try again.",microphone_unavailable:"Microphone unavailable. Check microphone access.",model_required:"Choose an installed speech recognition model in Cove."}[recorded?.reason] || "Could not hear a clear Japanese phrase. Try again.";return;
      }
      if (answer.length>350) {el("draft").value=answer;el("composer").hidden=false;outcome="Long turn captured. Edit it to 350 characters and send it.";return}
      missed=false;mode="continue";callPhase(t("{name} is thinking…",{name:state.scene.person}));
      const reply=await sendTurn(answer,call);
      if (state.call!==call) return;
      if (!reply) {outcome=state.message || "Voice paused. Your reply is saved.";return}
      if (!state.ctx.speechAutoplay) {
        const approval=await host.speech.setAutoplay({enabled:true});
        if (state.call!==call || !approval.enabled) {outcome="Voice paused. Your reply is saved.";return}
      }
      call.heardPlayback=false;callPhase(t("{name} is speaking…",{name:state.scene.person}));
      if (!await readLine(reply,true) || state.call!==call || !await waitForAudio(call)) {outcome="Voice paused. Your reply is saved.";return}
      await new Promise(resolve=>setTimeout(resolve,220));
    }
  } catch {outcome="Voice interrupted. Check your microphone, model and Japanese voice in Cove."}
  finally {if (state.call===call) await endCall(outcome)}
}
el("reveal").onclick=()=>{practiceUI.revealed=true;drawPractice()};
el("hint-more").onclick=()=>{practiceUI.hint=Math.min(3,practiceUI.hint+1);drawPractice()};
el("end-practice").onclick=finishPractice;el("ask-input").oninput=controls;el("ask-send").onclick=askCoach;
el("use").onclick=()=>openComposer(replyHint()[0]);
el("send").onclick=async()=>{
  if (el("send").disabled) return;
  const reply=await sendTurn(el("draft").value.trim());
  if(reply && !preview && state.ctx.speechAutoplay && document.visibilityState==="visible") void listen();
  if(reply && !el("draft").disabled) el("draft").focus({preventScroll:true});
};
el("draft").oninput=controls;
el("draft").onkeydown=e=>{if(e.key==="Enter" && !e.shiftKey && !e.isComposing && e.keyCode!==229){e.preventDefault();el("send").click()}};
el("cancel").onclick=cancelReply;el("listen").onclick=listen;el("stop").onclick=stopAudio;
el("call").onclick=startCall;
el("finish-turn").onclick=async()=>{const c=state.call;if(!c)return;c.finishing=true;controls();try{await host.speech.stopRecording()}catch{if(c===state.call)await endCall("Recording stopped.")}};
el("history").onclick=transcript;el("settings").onclick=settings;el("scene-info").onclick=sceneSheet;
el("nav-book").onclick=showBook;el("nav-studio").onclick=()=>el("library").scrollIntoView();
el("translate").onclick=()=>{el("gloss").hidden=!el("gloss").hidden;el("translate").setAttribute("aria-expanded",String(!el("gloss").hidden))};
el("save").onclick=()=>toggleSaved(replyHint()[0],sessionTurns().length?replyHint()[2]:state.scene.meaning);
el("coach-switch").onclick=async()=>{el("coach-switch").disabled=true;try{await preference("coach",!state.prefs.coach);renderNotes()}catch{say("Could not save coaching preferences.")}finally{controls()}};
el("close-sheet").onclick=()=>closeSheet();
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state.call)void endCall("Mic paused.")});
window.addEventListener("pagehide",()=>{if(state.call)void endCall()});
bindPicker(el("language"),"Interface language",Object.entries(localeNames),uiLang,async value=>{
  await preference("language",value);uiLang=value;resetQuestions();selectionNote=null;state.message="";translateStatic();renderScene();
});
el("kana").onclick=()=>{el("reading").hidden=!el("reading").hidden;el("kana").setAttribute("aria-expanded",String(!el("reading").hidden))};
async function boot() {
  translateStatic();renderScene();
  let scene;
  if (preview) {
    try {const saved=JSON.parse(localStorage.getItem("kaiwa.studio.2"));if(saved)Object.assign(demoStore,saved)}catch{}
    Object.assign(state.prefs,demoStore.prefs);scene=demoStore.scene;
    window.speechSynthesis?.getVoices();
  } else {
    await host.ready;
    host.ui.onContextChange(contextChanged);
    await host.sql.migrate(migrations);
    const rows=await host.sql.query("SELECT name,value FROM preferences");
    for(const r of rows) {const v=JSON.parse(r.value);if(r.name==="scene")scene=v;else if(Object.hasOwn(state.prefs,r.name) || scenes.some(scene=>r.name==="ended."+scene.id) || scenes.some(s=>[s.id+".model",s.id+".voice"].includes(r.name)))state.prefs[r.name]=v}
    const [old]=await host.sql.query("SELECT practice FROM checkout WHERE id=1");
    const legacy=JSON.parse(old?.practice||"null");
    if (legacy?.turns?.length) {
      state.legacy=legacy.turns.map((t,i)=>({id:i-legacy.turns.length,answer:t.answer,reply:t.reply,note:null}));
      if(!scene)scene="shop";
    }
    const art=await host.sql.query("SELECT scene FROM artwork");
    for (const row of art) {const [asset]=await host.sql.query("SELECT image FROM artwork WHERE scene=?",[row.scene]);if(asset)state.images[row.scene]=asset.image}
  }
  if (Object.hasOwn(localeNames,state.prefs.language))uiLang=state.prefs.language;
  el("language").textContent=localeNames[uiLang];translateStatic();state.scene=scenes.find(s=>s.id===scene)||scenes[0];
  state.turns=await getTurns(state.scene.id);await loadSaved();state.ready=true;renderScene();
  host?.actions?.register("practice.context", practiceContext);
}
boot().catch(()=>say("The studio could not open its local data. Reopen this app in Cove."));
