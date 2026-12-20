"use strict";
const $ = id => document.getElementById(id);
const shortcuts = "AWSEDFTGYHUJK";
const keys = new Map();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const synth = createSynth();
let busy = false, pulseAt = -2000;
let mode = "train", phase = "ready", tone = "soft", lastNote;
let round = standardRound();
let lang = "en", database = false, savingLanguage = false;
let savePending = Promise.resolve();
const t = (en,zh) => lang==="zh" ? zh : en;

function standardRound(previous) {
  const pick = items => items[Math.floor(Math.random()*items.length)];
  const targets = [];
  const remaining = [...white];
  while (remaining.length) {
    const target = pick(targets.length ? remaining : remaining.filter(m=>m!==previous));
    targets.push(target);
    remaining.splice(remaining.indexOf(target),1);
  }
  // Insert the two extra notes at random gaps, away from their first occurrence.
  const repeats = [...white];
  while (targets.length < roundSize) {
    const repeat = pick(repeats);
    repeats.splice(repeats.indexOf(repeat),1);
    const gaps = targets.map((_,i)=>i+1).filter(i=>targets[i-1]!==repeat && targets[i]!==repeat);
    targets.splice(pick(gaps),0,repeat);
  }
  const questions = targets.map((target,i)=>({number:i+1,target}));
  return {questions, answers:[], originalHits:null};
}

function mistakes() {
  return round.answers.filter(({choice,target})=>choice!==target);
}

function reviewRound() {
  const questions = mistakes().map(({number,target})=>({number,target}));
  for (let i=questions.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [questions[i],questions[j]] = [questions[j],questions[i]];
  }
  const originalHits = round.originalHits ?? (roundSize-questions.length);
  return {questions, answers:[], originalHits};
}

const icons = {
  play:'<path fill="currentColor" stroke="none" d="M5 3 Q5 1 7 2 L21 11 Q22 12 21 13 L7 22 Q5 23 5 21Z"/>',
  replay:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
  next:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  tone:'<path d="M9 17V5l10-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M19 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/>',
  wave:'<path d="M2 12c6 0 4-9 7-9s3 18 6 18 2-9 7-9"/>',
  bright:'<path d="M3 10v4M8 4v16M13 8v8M18 5v14M22 11v2"/>'
};
function show(id, label, icon, hot = false) {
  const button = $(id);
  button.hidden = false;
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+icons[icon]+'</svg>'+label;
  button.classList.toggle("hot",hot);
}
function volume(value) {
  const level = Math.max(1,Math.min(100,Math.round(value)));
  $("volume-control").value = level;
  $("amount").value = level;
  document.querySelector(".dial").setAttribute("aria-valuenow",level);
  document.documentElement.style.setProperty("--angle",(level-50)*2.52+"deg");
  document.documentElement.style.setProperty("--val",level+"%");
  synth.volume(level);
}
$("volume-control").oninput = event => volume(+event.target.value);
const dial = document.querySelector(".dial");
dial.onpointerdown = event => {
  dial.setPointerCapture(event.pointerId);
  const start = event.clientY, initial = +$("volume-control").value;
  dial.onpointermove = e => volume(initial + start - e.clientY);
};
dial.onlostpointercapture = () => dial.onpointermove = null;
dial.onkeydown = e => {
  const change = {ArrowUp:5,ArrowRight:5,ArrowDown:-5,ArrowLeft:-5,Home:-100,End:100}[e.key];
  if (change) { e.preventDefault(); volume(+$("volume-control").value+change); }
};
volume(65);

async function play(midi, highlight = false, timbre = tone) {
  if (busy) return false;
  busy = true;
  try {
    await synth.play(midi,timbre,mode==="free");
    pulseAt = performance.now();
    animateWave();
    if (highlight) {
      if (mode==="train") for (const previous of keys.values()) previous.classList.remove("strike");
      const key = keys.get(midi);
      key.classList.add("strike");
      clearTimeout(key.strikeTimer);
      key.strikeTimer = setTimeout(()=>key.classList.remove("strike"),230);
    }
    $("error").hidden = true;
    return true;
  } catch {
    $("error").textContent = t("Could not play the note. Check your audio output and try again.","无法播放声音。请检查音频输出后重试。");
    $("error").hidden = false;
    return false;
  } finally { busy = false; }
}

const canvas = document.querySelector("canvas"), ctx = canvas.getContext("2d");
let frame;
function animateWave() {
  cancelAnimationFrame(frame);
  const w=canvas.clientWidth, h=canvas.clientHeight;
  if (!w || !h) return;
  const time=performance.now(), age=time-pulseAt;
  const pulse=reduced.matches ? 0 : Math.max(0,1-age/1300)**2;
  const tick = reduced.matches ? 0 : time*.00062+pulse*3;
  const ratio = devicePixelRatio;
  if (canvas.width!==Math.round(w*ratio) || canvas.height!==Math.round(h*ratio)) {
    canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation="lighter";
  const lines=15;
  for (let i=lines;i>=0;i--) {
    ctx.beginPath();
    const offset=i/lines;
    for(let x=0;x<=w+2;x+=2) {
      const u=x/w, v=u-.5;
      const env=.03+Math.pow(Math.max(0,Math.cos(v*Math.PI)),2.15);
      const y= Math.sin(v*24 + tick - offset*2.5) + .28*Math.sin(v*48 - tick + offset);
      ctx.lineTo(x,h*(.5+env*y*(.285+pulse*.1)*(1-offset*.34)));
    }
    ctx.lineWidth=i ? 1.15 : 2.4;
    ctx.shadowBlur=i ? 0 : 9*ratio;
    ctx.shadowColor="#9dff52";
    ctx.strokeStyle=i ? "rgba(89,210,112,"+(.37-offset*.25)+")" : "#c5ff83";
    ctx.stroke();
  }
  if (pulse>0) frame=requestAnimationFrame(animateWave);
}
new ResizeObserver(animateWave).observe(canvas);

function translate() {
  document.documentElement.lang = t("en","zh-CN");
  $("train").textContent = t("Practice","听音练习");
  $("free").textContent = t("Free play","自由弹琴");
  $("modes").setAttribute("aria-label",t("Mode","模式"));
  $("keys").setAttribute("aria-label",t("Piano keys","琴键"));
  for (const [midi,key] of keys) {
    key.setAttribute("aria-label",nameOf(midi)+t(", key ","，快捷键 ")+shortcuts[midi-60]);
  }
  document.querySelector(".display").setAttribute("aria-label",t("Display","显示屏"));
  document.querySelector(".controls").setAttribute("aria-label",t("Playback","播放控制"));
  $("volume-title").textContent = t("Volume","音量");
  dial.setAttribute("aria-label",t("Volume","音量"));
  dial.title = t("Drag up or down or use arrow keys","上下拖动或按方向键调节音量");
  $("mistakes-title").textContent = t("Compare","错题回听");
  $("pair-label").innerHTML = t('Yours <b aria-hidden="true">→</b> Target','你的选择 <b aria-hidden="true">→</b> 正确答案');
  $("progress").querySelector("span").textContent = t("Progress","练习进度");
  $("language").lang = t("zh-CN","en");
  $("language").textContent = t("中文","English");
  $("language").setAttribute("aria-label",t("切换到简体中文","Switch to English"));
  $("close-history").setAttribute("aria-label",t("Close progress","关闭练习进度"));
  $("history-title").textContent = t("Accuracy by note","各音答对率");
  $("sharing").hidden = true;
}

function render() {
  const free = mode==="free", done = phase==="done", checked = phase==="checked";
  const {answers,questions,originalHits} = round;
  const reviewing = originalHits!==null;
  const total = questions.length, n = answers.length;
  const {target,choice} = answers.at(-1) ?? {};
  const hits = correctCount(answers), missed = n-hits;
  $("mistakes").hidden = free || !done || !missed;
  fillPairs($("pairs"),$("mistakes").hidden ? []:answers,lang==="zh",midi=>play(midi,true));
  $("train").setAttribute("aria-pressed",!free);
  $("free").setAttribute("aria-pressed",free);
  $("share").hidden = free || !done || !database || !!round.failed;
  $("share").disabled = !round.saved;
  $("share").textContent = round.saved ? t("Share result","分享成绩") : t("Saving…","保存中…");
  if (free || !done) $("sharing").hidden = true;
  document.querySelectorAll(".transport button").forEach(b=>b.hidden=true);
  for (const [midi,key] of keys) {
    const black = !white.includes(midi);
    key.disabled = !free && (black || phase!=="listen");
    if (!free) key.classList.remove("strike");
    key.classList.toggle("yes",!free && checked && midi===target);
    key.classList.toggle("no",!free && checked && midi===choice && choice!==target);
    if (black) key.firstChild.hidden = !free;
  }
  const progress = (n+(checked ? 0:1))+" / "+total;
  let title = reviewing ? t("Review ","复习 ")+progress : t("Note "+progress,"第 "+progress+" 题");
  if (done) title = reviewing ? t("Review","复习成绩"):t("Results","本轮成绩");
  $("counter").textContent = free ? t("Free play","自由弹琴"):title;
  $("score").textContent = free ? "C4 – C5" : t(hits+" right","答对 "+hits);
  $("steps").replaceChildren();
  if (!free) {
    for (let i=0;i<total;i++) {
      const step = document.createElement("i");
      step.className = i<n ? (answers[i].choice===answers[i].target ? "yes":"no") : i===n && !checked ? "current":"";
      $("steps").append(step);
    }
  }
  let status, detail;
  if (free) {
    status = lastNote ? nameOf(lastNote)+"  ·  "+frequency(lastNote).toFixed(2)+" Hz":t("Play a melody","试试这架琴");
    detail = t("Tap a key or type its letter.","点击琴键，或按对应的字母键");
    show("soft",t("Warm","柔和"),"wave",tone==="soft");
    show("bright",t("Bright","明亮"),"bright",tone==="bright");
    for (const id of ["soft","bright"]) $(id).setAttribute("aria-pressed",tone===id);
  } else if (done) {
    const score = hits+" / "+total;
    status = t(score+" correct",(reviewing ? "复习答对 ":"答对 ")+score+" 题");
    if (reviewing) {
      detail = t((missed ? missed+" to go":"All clear!")+" · Original "+originalHits+"/10",
        (missed ? "还剩 "+missed+" 道错题":"错题全部答对了！")+" · 原成绩 "+originalHits+" / 10");
    } else {
      detail = missed ? t(hits*10+"% accuracy · "+missed+" missed","正确率 "+hits*10+"% · 答错 "+missed+" 题")
        : t("Perfect! All eight keys by ear.","满分！每个音都听准了");
    }
    show("primary",t("New round","再来一轮"),"play",true);
    if (missed) show("review",reviewing ? t("Try again","继续复习"):t("Review","错题复习"),"replay");
    else show("reference",t("Hear A4","基准音 A4"),"tone");
  } else if (phase==="ready") {
    status = t("Match the note","听音辨键");
    detail = t("Ten notes. Find each on the white keys.","听音选键，每轮十题覆盖全部八个白键");
    show("primary",t("Start round","开始练习"),"play",true);
    show("reference",t("Hear A4","基准音 A4"),"tone");
  } else if (checked) {
    if (target===choice) {
      status = t("Yes, "+nameOf(target)+"!","答对了！是 "+nameOf(target));
      detail = frequency(target).toFixed(2)+t(" Hz · Right on pitch"," Hz · 听得真准");
    } else {
      const diff = Math.abs(choice-target);
      const direction = choice>target ? t("high","高"):t("low","低");
      status = t("It was ","正确答案是 ")+nameOf(target);
      detail = t(nameOf(choice)+" was "+diff+" semitone"+(diff===1?"":"s")+" too "+direction+".",
        "你选了 "+nameOf(choice)+"，比正确音"+direction+"了 "+diff+" 个半音");
    }
    show("primary",n===total ? t("Results","查看成绩"):t("Next note","下一题"),"next",true);
    show("replay",t("Hear "+nameOf(target),"重听答案"),"replay");
  } else {
    status = t("Which note was it?","你听到了哪个音？");
    detail = t("Pick a white key or type its letter.","点击白键，或按对应的字母键");
    show("reference",t("Hear A4","基准音 A4"),"tone");
    show("replay",t("Replay","重听"),"replay",true);
  }
  $("status").textContent = status;
  $("detail").textContent = detail;
  $("tips").textContent = free ? t("A – K   White keys     ·     W E T Y U   Black keys","A – K   白键     ·     W E T Y U   黑键") :
    done ? t("Enter   New round","回车键   再来一轮") : phase==="ready" ? t("Enter   Start     ·     A – K   Choose a key","回车键   开始     ·     A – K   选键") :
    t("Space   Replay     ·     Enter   Next","空格键   重听     ·     回车键   下一题");
}

async function ask(nextRound) {
  const question = nextRound.questions[nextRound.answers.length];
  if (!question || !await play(question.target)) return;
  round = nextRound;
  phase = "listen";
  render();
  $("replay").focus({preventScroll:true});
}

$("primary").onclick = () => {
  if (busy) return;
  if (phase==="checked" && round.answers.length===round.questions.length) {
    phase="done";
    render();
    $("primary").focus({preventScroll:true});
    saveResult(round);
    return;
  }
  ask(phase==="done" ? standardRound(round.answers.at(-1).target) : round);
};
$("review").onclick = () => ask(reviewRound());
$("replay").onclick = () => {
  const index = round.answers.length-(phase==="checked" ? 1:0);
  play(round.questions[index].target);
};
$("reference").onclick = () => play(69,true);
for (const id of ["train","free"]) $(id).onclick = () => {
  if (busy || mode===id) return;
  synth.fade();
  mode=id;
  render();
};
for (const id of ["soft","bright"]) $(id).onclick = async () => {
  if (busy || !await play(lastNote || 60,true,id)) return;
  tone=id;
  lastNote=lastNote || 60;
  render();
  $(id).focus({preventScroll:true});
};

async function press(midi) {
  const playingMode=mode;
  if (keys.get(midi).disabled || !await play(midi,mode==="free") || mode!==playingMode) return;
  if (mode==="free") lastNote=midi;
  else {
    const question = round.questions[round.answers.length];
    round.answers.push({...question,choice:midi});
    phase="checked";
  }
  render();
  if (mode==="train") $("primary").focus({preventScroll:true});
}
notes.forEach((name,i) => {
  const midi=i+60, key=document.createElement("button"), hint=document.createElement("kbd");
  key.type="button";
  key.dataset.midi=midi;
  key.setAttribute("aria-keyshortcuts",shortcuts[i]);
  hint.textContent=shortcuts[i];
  if (white.includes(midi)) key.textContent=name;
  else {
    key.className="black";
    key.style.setProperty("--pos",white.filter(x=>x<midi).length*12.5-3.75+"%");
  }
  key.append(hint);
  key.onclick=()=>press(midi);
  keys.set(midi,key);
  $("keys").append(key);
});
document.addEventListener("keydown",e=>{
  if (e.metaKey || e.altKey || e.ctrlKey || e.isComposing) return;
  if (!$("history").hidden) {
    if (e.key==="Escape") closeHistory();
    return;
  }
  const i=shortcuts.indexOf(e.key.toUpperCase());
  if (i>=0) {
    e.preventDefault();
    if (!e.repeat) press(i+60);
    return;
  }
  if (mode!=="train" || (e.target!==document.body && !e.target.closest("#primary,#replay"))) return;
  if (e.key===" " || e.key==="Enter") {
    e.preventDefault();
    if (e.repeat) return;
    if (!$("replay").hidden && (e.key===" " || phase==="listen" || e.target===$("replay"))) $("replay").click();
    else if (!$("primary").hidden) $("primary").click();
  }
});

const migrations = [[
  {sql:"CREATE TABLE pitch_settings (id INTEGER PRIMARY KEY, language TEXT NOT NULL)"},
  {sql:"CREATE TABLE pitch_rounds (id INTEGER PRIMARY KEY, completed INTEGER NOT NULL, original_hits INTEGER, answers TEXT NOT NULL)"}
]];

function storedRound(row) {
  try {
    const record = {completed:row.completed,originalHits:row.original_hits,answers:JSON.parse(row.answers)};
    return validResult(record) ? record : null;
  } catch { return null; }
}
async function recentResults() {
  const rows = await cove.sql.query("SELECT completed, original_hits, answers FROM pitch_rounds ORDER BY id DESC LIMIT 5");
  const items = rows.map(storedRound).filter(Boolean).map(record=>resultItem(record,lang));
  return items.length ? {items} : {text:t("Finish a round in Pitch to choose a score.","请先在 Pitch 完成一轮练习。")};
}

function storageMessage(message) {
  $("storage").textContent = message;
  $("storage").hidden = !message;
}

function saveResult(attempt) {
  if (!database || attempt.saved || attempt.pending) return;
  attempt.pending = true;
  const params = [Date.now(),attempt.originalHits,JSON.stringify(attempt.answers)];
  savePending = savePending.then(async ()=>{
    try {
      await cove.sql.transaction([
        {sql:"INSERT INTO pitch_rounds (completed,original_hits,answers) VALUES (?,?,?)",params},
        {sql:"DELETE FROM pitch_rounds WHERE original_hits IS NULL AND id NOT IN (SELECT id FROM pitch_rounds WHERE original_hits IS NULL ORDER BY id DESC LIMIT 20)"},
        {sql:"DELETE FROM pitch_rounds WHERE original_hits IS NOT NULL AND id NOT IN (SELECT id FROM pitch_rounds WHERE original_hits IS NOT NULL ORDER BY id DESC LIMIT 5)"}
      ]);
      attempt.saved = true;
      storageMessage("");
      if (!$("history").hidden) showHistory();
    } catch {
      attempt.failed = true;
      storageMessage(t("Could not confirm the save. Your score is still here. Reopen Pitch to check storage.",
        "无法确认是否已保存。成绩仍显示在此，重新打开 Pitch 可检查记录。"));
    } finally {
      attempt.pending = false;
      if (round===attempt) {
        $("share").hidden = mode==="free" || !attempt.saved;
        $("share").disabled = !attempt.saved;
        $("share").textContent = t("Share result","分享成绩");
      }
    }
  });
}
async function showHistory() {
  $("meters").replaceChildren();
  $("history-detail").textContent = t("Reading results…","正在读取成绩…");
  try {
    const rows = await cove.sql.query("SELECT answers, original_hits, completed FROM pitch_rounds WHERE original_hits IS NULL ORDER BY id DESC LIMIT 20");
    const records = rows.map(storedRound).filter(Boolean);
    const answers = records.flatMap(record=>record.answers);
    $("history-detail").textContent = !records.length ? t("Finish a round to see your accuracy for each white key.","完成一轮练习后，查看各白键的答对率。") :
      t("Last "+records.length+(records.length===1 ? " round":" rounds")+" · Reviews excluded · Tap to hear a note.",
        "最近 "+records.length+" 轮练习，不含复习。点击音名可试听。");
    const meters = [];
    for (const midi of white) {
      const attempts = answers.filter(a=>a.target===midi);
      if (!attempts.length) continue;
      const button = document.createElement("button");
      button.type = "button";
      const hits = correctCount(attempts);
      const bar = document.createElement("span"), value = document.createElement("small");
      bar.style.setProperty("--accuracy",hits/attempts.length*100+"%");
      button.textContent = nameOf(midi);
      value.textContent = hits+"/"+attempts.length;
      button.setAttribute("aria-label",t("Play "+nameOf(midi)+", "+hits+" correct out of "+attempts.length,
        "试听 "+nameOf(midi)+"，共 "+attempts.length+" 次，答对 "+hits+" 次"));
      button.append(bar,value);
      button.onclick = async ()=>{
        if (!await play(midi,true)) $("history-detail").textContent=$("error").textContent;
      };
      meters.push(button);
    }
    $("meters").replaceChildren(...meters);
  } catch {
    $("history-detail").textContent = t("Could not load results. Close Progress and try again.","无法读取成绩。请关闭练习进度后重试。");
  }
}
function closeHistory() {
  $("history").hidden=true;
  document.querySelector("main").inert=false;
  $("progress").setAttribute("aria-expanded",false);
  $("progress").focus({preventScroll:true});
}
$("close-history").onclick=closeHistory;
$("history").onclick=e=>{if (e.target===$("history")) closeHistory();};
$("progress").onclick = ()=>{
  $("history").hidden=false;
  document.querySelector("main").inert=true;
  $("progress").setAttribute("aria-expanded",true);
  $("close-history").focus();
  showHistory();
};
$("language").onclick = async ()=>{
  if (savingLanguage) return;
  savingLanguage = true;
  lang=t("zh","en");
  translate();
  render();
  if (!$("history").hidden) showHistory();
  try {
    if (database) {
      await cove.sql.execute("INSERT OR REPLACE INTO pitch_settings (id,language) VALUES (1,?)",[lang]);
      storageMessage("");
    } else throw new Error("Storage unavailable");
  } catch {
    storageMessage(t("Language changed for this session only. Reopen Pitch to reconnect.",
      "仅在本次使用中切换了语言。请重新打开 Pitch 恢复连接。"));
  } finally { savingLanguage=false; }
};

$("share").onclick = async ()=>{
  const message = $("sharing");
  message.hidden = true;
  const grant = t("If access is off, enable Chat access for Pitch in My apps.","如果没有权限，请在「我的应用」中允许 Pitch 访问聊天。");
  if (cove.supports?.("ui.reviewContext")) {
    try {
      await cove.ui.reviewContext();
      return;
    } catch {
      message.textContent = t("Could not open Chat review. ","无法打开分享预览。")+grant;
    }
  } else {
    message.textContent = t("In Chat, choose @Pitch, load records and select this score. ","在聊天中选择 @Pitch，加载记录后选中本次成绩。")+grant;
  }
  message.hidden = false;
  message.scrollIntoView({block:"nearest"});
};

function contextChanged({surface,width,height,readOnly}) {
  document.querySelector("main").dataset.surface=surface;
  if (width && height && !readOnly) animateWave();
}
async function connect() {
  $("progress").disabled = true;
  try {
    await cove.ready;
    contextChanged(cove.ui.getContext());
    cove.ui.onContextChange(contextChanged);
    await cove.sql.migrate(migrations);
    const [row] = await cove.sql.query("SELECT language FROM pitch_settings WHERE id=1");
    if (row?.language==="zh") lang="zh";
    database = true;
    cove.actions.register("pitch.results",recentResults);
    $("progress").disabled = false;
    if (phase==="done") saveResult(round);
  } catch {
    storageMessage(t("Practice is available. Reopen Pitch to reconnect to saved results.","仍可练习。请重新打开 Pitch 恢复成绩记录。"));
  } finally {
    $("language").disabled = false;
    translate();
    render();
  }
}
translate();
render();
connect();
