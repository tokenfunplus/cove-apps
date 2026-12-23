let prefs, session, frame, hideTimer, messageTimer, pendingRecord, visualAt = 0;
const unsaved = new Map();
const visual = createTideScene($("land"));
const music = createTideMusic(() => announce("musicError"));
const guide = createTideGuide({
  show:text => { $("guide").textContent = text; },
  duck:value => music.setNarration(value),
  notify:announce,
  generating:busy => { $("generating").hidden = !busy; },
});

function copy(key) { return tideCopy[prefs.language][key]; }
function profile() { return prefs.scenes[prefs.scene]; }
function voiceEnabled() { return prefs.voice && speechReady() && !prefs.muted && profile().frequency !== "off"; }

function describe(pattern, lang = prefs.language) {
  const seconds = new Intl.NumberFormat(lang,{style:"unit",unit:"second",unitDisplay:"short"});
  return patterns[pattern].map(([key,length]) => tideCopy[lang][key] + " " + seconds.format(length)).join(" · ");
}

function durationLabel(minutes, unitDisplay = "long") {
  return new Intl.NumberFormat(prefs.language,{style:"unit",unit:"minute",unitDisplay}).format(minutes);
}

function practiceDate(stamp) {
  return new Intl.DateTimeFormat(prefs.language,{dateStyle:"medium"}).format(stamp);
}

function announce(key) {
  clearTimeout(messageTimer);
  const el = $($("sheet").open ? "sheet-status" : "status");
  $("status").textContent = $("sheet-status").textContent = "";
  el.textContent = key ? copy(key) : "";
  messageTimer = setTimeout(() => { el.textContent = ""; },4800);
}

function reveal() {
  clearTimeout(hideTimer);
  $("app").classList.remove("quiet");
  if (!session || session.paused || !prefs.immersive || $("sheet").open) return;
  hideTimer = setTimeout(() => $("app").classList.add("quiet"),4200);
}

function render() {
  if (!session || session.paused) return;
  const elapsed = session.elapsed + (performance.now() - session.started) / 1000;
  const remaining = session.total - elapsed;
  if (remaining <= 0) return finish(true);
  const phase = breathPhase(session.pattern,session.total,elapsed);
  if (phase.key !== session.phase) {
    session.phase = phase.key;
    $("phase").textContent = copy(phase.key);
    if (phase.key !== "settle" && phase.offset < .65) music.cue(phase.key,phase.seconds);
  }
  // The monotonic clock owns both cues and captions, independent of paint rate.
  if (remaining <= 8) music.fade(remaining / 8);
  guide.tick(elapsed);
  const seconds = Math.ceil(remaining);
  if (session.displayed !== seconds) {
    session.displayed = seconds;
    $("time").textContent = clock(seconds);
    $("progress").value = elapsed / session.total;
  }
  if (elapsed >= visualAt) {
    const speechLevel = voiceEnabled() ? cove.ui.getContext().speechOutputLevel || 0 : 0;
    visual.breath(phase.scale,true,Math.max(music.level(),speechLevel));
    visualAt = elapsed + (prefs.power ? .095 : .029);
  }
  frame = requestAnimationFrame(render);
}

function play() {
  announce();
  const first = !session;
  if (first) {
    const {pattern,minutes,theme} = profile();
    session = {id:recordId(), pattern, minutes, scene:prefs.scene, theme, total:minutes * 60, elapsed:0};
    $("top").hidden = $("home").hidden = true;
    $("practice").hidden = false;
    $("scene-title").textContent = copy(prefs.scene);
    $("preview-mix").hidden = true;
  }
  session.paused = false;
  visualAt = 0;
  session.started = performance.now();
  $("end").classList.remove("paused");
  $("end").replaceChildren(glyph("end"));
  $("toggle").replaceChildren(glyph("pause"),copy("stop"));
  $("toggle").focus({preventScroll:true});
  try { music.start(); } catch { announce("musicError"); }
  if (first) {
    const {intent,frequency} = profile();
    const ai = prefs.ai && supports("ai.generateLocal");
    guide.start({total:session.total,scene:prefs.scene,intent,frequency,ai,
      note:ai ? $("note").value.trim() : "",language:prefs.language,voice:voiceEnabled(),
      rate:prefs.rate,role:prefs.voices[prefs.language]});
    $("note").value = "";
  } else guide.resume();
  reveal();
  render();
}

function pausePractice() {
  if (!session || session.paused) return;
  session.elapsed += (performance.now() - session.started) / 1000;
  if (session.elapsed >= session.total) return finish(true);
  session.paused = true;
  session.phase = null;
  cancelAnimationFrame(frame);
  guide.pause();
  music.pause();
  visual.breath(.88,false);
  $("phase").textContent = copy("paused");
  $("end").classList.add("paused");
  $("end").replaceChildren(glyph("end"),copy("end"));
  $("toggle").replaceChildren(glyph("play"),copy("resume"));
  reveal();
}

function finish(completed) {
  if (!session) return;
  const ended = session;
  session = null;
  cancelAnimationFrame(frame);
  guide.stop();
  if (completed) music.finish();
  else music.stop();
  visual.breath(.88,false);
  reveal();
  if ($("sheet").open) $("sheet").close();
  stopPreviews();
  $("top").hidden = $("home").hidden = false;
  $("practice").hidden = true;
  $("preview-mix").hidden = false;
  $("start").focus({preventScroll:true});
  if (!completed) return announce("ended");
  pendingRecord = {...ended,finished:Date.now()};
  showCompletion();
}

function showCompletion() {
  const record = pendingRecord;
  $("retry-home").hidden = true;
  $("summary").textContent = copy(record.scene) + " · " + durationLabel(record.minutes);
  $("check-in").hidden = $("retry").hidden = true;
  $("moods").replaceChildren();
  openPanel("complete");
  if (!editable()) {
    $("saved").textContent = copy("readOnly");
    const context = cove.ui.getContext();
    if (context.phone && context.phoneCanEdit && !context.connected) unsaved.set(record.id,record);
    else pendingRecord = null;
    return;
  }
  saveCompletion(record);
}

function markSaved(record) {
  unsaved.delete(record.id);
  pendingRecord = null;
  $("saved").textContent = copy("saved");
  $("check-in").hidden = !editable();
  renderMoods($("moods"),record,() => {
    $("saved").textContent = copy(record.mood ? "moodSaved" : "moodRemoved");
  });
}

async function saveCompletion(record) {
  if (!editable()) return announce("readOnly");
  $("retry").hidden = true;
  $("saved").textContent = copy("saving");
  $("done").disabled = $("close").disabled = true;
  try {
    await storeSession(record);
    markSaved(record);
  } catch {
    unsaved.set(record.id,record);
    $("saved").textContent = copy("saveFail");
    $("retry").hidden = !editable();
  } finally {
    $("done").disabled = $("close").disabled = false;
  }
}

function bindPractice() {
  $("start").onclick = play;
  $("toggle").onclick = () => session?.paused ? play() : pausePractice();
  $("end").onclick = () => finish(false);
  $("generating").onclick = () => guide.cancelAI();
  $("retry-home").onclick = () => {
    pendingRecord = unsaved.values().next().value;
    if (pendingRecord) showCompletion();
  };
  $("retry").onclick = () => { if (pendingRecord) saveCompletion(pendingRecord); };
  $("sheet").addEventListener("cancel",event => {
    if ($("close").disabled) event.preventDefault();
  });
  document.addEventListener("keydown",event => {
    if (!session || event.defaultPrevented || $("sheet").open) return;
    reveal();
    if (event.key === "Escape") {
      event.preventDefault();
      if (event.repeat) return;
      if (session.paused) finish(false);
      else pausePractice();
    }
  });
  for (const name of ["pointerdown","pointermove","focusin"]) {
    $("app").addEventListener(name,() => { if (session) reveal(); },{passive:true});
  }
  function leave() {
    pausePractice();
    if (!session) music.stop();
    if (previewSpeech || previewing) stopPreviews();
    cancelReview();
  }
  document.addEventListener("visibilitychange",() => {
    if (document.hidden) leave();
  });
  window.addEventListener("pagehide",leave);
}

boot(async () => {
  await cove.sql.migrate(tideMigrations);
  prefs = await readSettings();
  buildControls();
  translate();
  bindPractice();
  registerJournal();
  visual.setTheme(profile().theme);
  visual.setPowerSave(prefs.power);
  syncUI();
  let canSave = editable(), available = speechReady(), knownRoles = JSON.stringify(cove.ui.getContext().speechRoles);
  cove.ui.onContextChange(context => {
    if (available !== speechReady() || knownRoles !== JSON.stringify(context.speechRoles)) {
      available = speechReady();
      knownRoles = JSON.stringify(context.speechRoles);
      guide.setVoice(voiceEnabled());
      syncUI();
    }
    if (canSave === editable(context)) return;
    canSave = editable(context);
    if (!canSave) announce("readOnly");
    $("retry-home").hidden = !canSave || !unsaved.size;
    if (!$("sheet").open) return;
    if ($("sheet").dataset.panel === "journal") loadMonth(month);
    if ($("sheet").dataset.panel === "complete") {
      $("check-in").hidden = !canSave || !!pendingRecord;
      $("retry").hidden = true;
      if (canSave && pendingRecord) {
        const record = pendingRecord;
        cove.sql.query("SELECT id FROM practice WHERE id=?",[record.id]).then(rows => {
          if (pendingRecord !== record || !editable()) return;
          if (rows.length) markSaved(record);
          else $("retry").hidden = false;
        }).catch(() => announce("saveFail"));
      }
    }
  });
});
