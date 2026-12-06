const patterns = {
  ease: [["inhale", 4], ["exhale", 6]],
  even: [["inhale", 4], ["exhale", 4]],
  pause: [["inhale", 4], ["hold", 2], ["exhale", 6]],
};
const preferredLanguage = navigator.language.toLowerCase().split("-")[0];
let language = Object.hasOwn(tideCopy, preferredLanguage) ? preferredLanguage : "en";
let phase = "ready", practice, pendingRecord, frame = 0, writing = false, rows = [];
let preferencesWrite = Promise.resolve();
let guideTask, guideCancellation = Promise.resolve();
let speechTask, speechStop = Promise.resolve();
let selectedVoices = {}, speechRoles, speechAvailable;
const defaultRate = .8;
const missingModel = ":missing";
const music = createTideMusic(() => status(copy("musicError")));
const visual = createTideSurface();

function copy(key) {
  return tideCopy[language][key];
}

function describe(pattern, locale = language) {
  const seconds = new Intl.NumberFormat(locale, {style:"unit", unit:"second", unitDisplay:"short"});
  return patterns[pattern].map(([key, length]) => `${tideCopy[locale][key]} ${seconds.format(length)}`).join(" · ");
}

function durationLabel(minutes) {
  return new Intl.NumberFormat(language, {style:"unit", unit:"minute", unitDisplay:"long"}).format(minutes);
}

function practiceDate(stamp) {
  return new Intl.DateTimeFormat(language, {dateStyle:"medium"}).format(new Date(stamp));
}

function preferences() {
  return {pattern: $("pattern").value, minutes: Number($("duration").value)};
}

function reportPracticeError(error) {
  status(language === "en" && error?.message ? error.message : copy("error"), true);
}

function save(sql, values) {
  preferencesWrite = preferencesWrite.catch(() => {}).then(() => cove.sql.execute(sql, values));
  preferencesWrite.catch(reportPracticeError);
}

function setPhase(key) {
  phase = key;
  $("phase").textContent = copy(key);
}

function updatePreferences() {
  const {pattern, minutes} = preferences();
  $("pattern-help").textContent = describe(pattern);
  if (!practice && !pendingRecord) {
    $("time").textContent = clock(minutes * 60);
    setPhase("ready");
    $("progress").value = 0;
  }
}

function saveRhythm() {
  updatePreferences();
  const {pattern, minutes} = preferences();
  save("INSERT INTO preferences(id, pattern, minutes) VALUES(1, ?, ?) ON CONFLICT(id) DO UPDATE SET pattern=excluded.pattern, minutes=excluded.minutes",
    [pattern, minutes]);
}

function applyLanguage() {
  document.documentElement.lang = language;
  for (const element of document.querySelectorAll("[data-copy]")) element.textContent = copy(element.dataset.copy);
  for (const element of document.querySelectorAll("[data-label]")) element.setAttribute("aria-label", copy(element.dataset.label));
  for (const option of $("pattern").options) option.textContent = copy(option.value);
  for (const option of $("duration").options) option.textContent = durationLabel(Number(option.value));
  $("pattern-help").textContent = describe(preferences().pattern);
  syncVoiceSettings();
  drawRate();
  setPhase(phase);
  controls();
  drawLog();
}

function compatibleRoles() {
  return (speechRoles ?? []).filter(role => role.model && role.languages?.includes(language));
}

function selectedRole() {
  return selectedVoices[language] ?? "";
}

function syncVoiceSettings() {
  const roles = compatibleRoles();
  const role = roles.find(item => item.id === selectedRole());
  const missing = Boolean(selectedRole() && !role);
  const model = $("tts-model");
  const voice = $("tts-voice");
  model.replaceChildren(new Option(copy("ttsAutomatic"), ""),
    ...[...new Set(roles.map(item => item.model))].map(name => new Option(name, name)));
  if (missing) {
    const option = new Option(copy("ttsUnavailable"), missingModel);
    option.disabled = true;
    model.append(option);
  }
  model.value = role?.model ?? (missing ? missingModel : "");
  const options = role ? roles.filter(item => item.model === role.model)
    .map(item => new Option(item.voice || copy("ttsDefaultVoice"), item.id)) : [new Option(copy("ttsDefaultVoice"), "")];
  voice.replaceChildren(...options);
  voice.value = role?.id ?? "";
  model.disabled = !speechAvailable;
  voice.disabled = !speechAvailable || !role;
  $("voice-rate").disabled = !speechAvailable;
  $("tts-help").textContent = !speechAvailable ? copy("ttsUnsupported") : missing ? copy("ttsMissing") : copy("ttsHelp");
}

function drawRate() {
  const rate = $("voice-rate").valueAsNumber;
  const value = `${new Intl.NumberFormat(language, {maximumFractionDigits:2}).format(rate)}×`;
  $("rate-value").textContent = value;
  $("voice-rate").setAttribute("aria-valuetext", value);
}

function saveNarration() {
  save("INSERT INTO narration_preferences(id, language, voices, rate) VALUES(1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET language=excluded.language, voices=excluded.voices, rate=excluded.rate",
    [language, JSON.stringify(selectedVoices), $("voice-rate").valueAsNumber]);
}

function reference(row) {
  return `Date: ${localDate(row.finished)}\nPattern: ${tideCopy.en[row.pattern]} (${describe(row.pattern, "en")})\nDuration: ${row.minutes} minute${row.minutes === 1 ? "" : "s"}`;
}

function recent() {
  return cove.sql.query("SELECT id, finished, pattern, minutes FROM practice ORDER BY finished DESC, id DESC LIMIT 12");
}

function drawLog() {
  $("log-empty").hidden = rows.length > 0;
  $("export").hidden = !rows.length || !supports("files.save");
  $("log").replaceChildren(...rows.map(row => {
    const entry = itemNode("li");
    const text = itemNode("div");
    text.append(itemNode("strong", copy(row.pattern)),
      itemNode("p", `${practiceDate(row.finished)} · ${durationLabel(row.minutes)}`, "small muted"));
    entry.append(text);
    if (supports("chat.addToDraft")) {
      entry.append(button(copy("attach"), async () => {
        const result = await cove.chat.addToDraft(reference(row));
        if (result.ok) notice(copy("attached"));
      }, `${copy("attach")}: ${copy(row.pattern)} · ${practiceDate(row.finished)}`));
    }
    return entry;
  }));
}

function controls() {
  const playing = practice?.started != null;
  const paused = Boolean(practice && !playing);
  document.documentElement.classList.toggle("tide-playing", playing);
  $("sidebar").hidden = playing;
  $("pattern").disabled = $("duration").disabled = Boolean(practice || pendingRecord);
  $("start").disabled = Boolean(pendingRecord);
  $("start").textContent = copy(playing ? "stop" : paused ? "resume" : "start");
  $("end-hint").hidden = !paused;
  if (paused) $("start").setAttribute("aria-describedby", "end-hint");
  else $("start").removeAttribute("aria-describedby");
  $("retry").hidden = !pendingRecord || writing;
}

function phaseAt(elapsed, pattern) {
  const phases = patterns[pattern];
  const cycle = phases.reduce((total, [, seconds]) => total + seconds, 0);
  let offset = (elapsed / 1000) % cycle;
  for (const [label, seconds] of phases) {
    if (offset < seconds) return {label, fraction: offset / seconds};
    offset -= seconds;
  }
  return {label: phases[0][0], fraction: 0};
}

function hideGuide() {
  $("guide").hidden = true;
  $("guide").textContent = "";
}

function cancelGuide() {
  hideGuide();
  const previous = guideTask;
  guideTask = undefined;
  if (previous?.started && supports("ai.cancel")) {
    guideCancellation = guideCancellation.then(() => cove.ai.cancel()).catch(() => {});
  }
}

function showGuide(line) {
  if ($("guide").textContent !== line) $("guide").textContent = line;
  $("guide").hidden = false;
}

function requestGuide(session, refill = false) {
  if (refill) {
    if (guideTask || session.guideRefillUnavailable || !supports("ai.generateLocal")) return;
  } else {
    if (!supports("ai.generate") || session.guideLanguage === language) return;
    cancelGuide();
    session.guideLanguage = language;
    session.guide = [];
  }
  const elapsed = session.elapsed + (session.started == null ? 0 : performance.now() - session.started);
  const remaining = session.minutes * 60000 - elapsed;
  if (refill && remaining < 12000) return;
  const count = Math.min(refill ? 24 : 128, Math.ceil(remaining / 5000) + 4);
  const prompt = tideGuidePrompt(language, count, session.guide.slice(-12), refill);
  const task = {language, started:false};
  guideTask = task;
  void guideCancellation.then(async () => {
    if (guideTask !== task) return;
    task.started = true;
    try {
      const output = await (refill ? cove.ai.generateLocal(prompt) : cove.ai.generate(prompt));
      if (guideTask === task && practice === session && language === task.language) {
        const lines = tideGuideLines(output, task.language, count, session.seenGuides);
        session.guide.push(...lines);
        if (lines.length && !refill && !speechAvailable && session.started != null) showGuide(lines[0]);
        if (!lines.length && refill) session.guideRefillUnavailable = true;
        if (!lines.length && !refill) status(copy("guideUnavailable"));
      }
    } catch {
      if (guideTask === task && practice === session) {
        if (refill) session.guideRefillUnavailable = true;
        else status(copy("guideUnavailable"));
      }
    } finally {
      if (guideTask === task) {
        guideTask = undefined;
        requestNarration(session);
      }
    }
  });
}

function stopNarration() {
  const previous = speechTask;
  speechTask = undefined;
  previous?.controller.abort();
  if (practice && previous?.speaking) practice.nextSpeechAt = performance.now() + tideSpeechGap();
  if (previous?.requested) speechStop = speechStop.then(() => cove.speech.stop()).catch(() => {});
  music.setNarration(false);
}

function requestNarration(session) {
  if (speechTask || practice !== session || session.started == null || !session.guide?.[session.guideCursor] ||
      session.guideLanguage !== language || !speechAvailable) return;
  const role = selectedRole();
  if (role && !compatibleRoles().some(item => item.id === role)) {
    status(copy("ttsMissing"));
    return;
  }
  const task = {controller:new AbortController(), requested:false, speaking:false};
  const {signal} = task.controller;
  const rate = $("voice-rate").valueAsNumber;
  const selectedLanguage = language;
  speechTask = task;
  void speechStop.then(async () => {
    if (signal.aborted) return;
    let autoplay = cove.ui.getContext().speechAutoplay === true;
    if (!autoplay && supports("speech.setAutoplay")) {
      session.speechApproval ??= cove.speech.setAutoplay({enabled:true});
      autoplay = (await session.speechApproval).enabled;
      if (signal.aborted) return;
      if (!autoplay) {
        status(copy("ttsDeclined"));
        return;
      }
    }
    while (!signal.aborted) {
      const index = session.guideCursor;
      if (session.guide.length - index <= 3) requestGuide(session, true);
      const sentence = session.guide[index];
      if (!sentence) return;
      await waitForTideSpeech(session.nextSpeechAt, signal);
      if (signal.aborted) return;
      const requestedAt = performance.now();
      let synthesisTime = 0;
      task.requested = true;
      const finished = await readTideSentence(sentence, {
        language:selectedLanguage, role, rate, autoplay, signal,
        onStart: () => {
          task.speaking = true;
          synthesisTime = performance.now() - requestedAt;
          session.guideCursor = index + 1;
          showGuide(sentence);
          music.setNarration(true);
        },
      });
      task.requested = false;
      if (signal.aborted) return;
      task.speaking = false;
      hideGuide();
      music.setNarration(false);
      if (!finished || !autoplay) return;
      session.nextSpeechAt = performance.now() + tideSpeechGap(synthesisTime);
    }
  }).catch(() => {
    if (speechTask === task && !signal.aborted) status(copy("ttsError"));
  }).finally(() => {
    if (speechTask !== task) return;
    speechTask = undefined;
    hideGuide();
    music.setNarration(false);
  });
}

function playPractice() {
  practice.started = performance.now();
  status("");
  controls();
  try { music.start(); }
  catch { status(copy("musicError")); }
  requestGuide(practice);
  requestNarration(practice);
  if (!speechAvailable && practice.guide?.length) showGuide(practice.guide[0]);
  render();
}

function togglePractice() {
  if (!practice) {
    practice = {id: recordId(), ...preferences(), elapsed: 0, started: null,
      seenGuides: new Set(), guideCursor: 0, nextSpeechAt: 0};
    playPractice();
  } else if (practice.started == null) {
    playPractice();
  } else {
    practice.elapsed += performance.now() - practice.started;
    if (practice.elapsed >= practice.minutes * 60000) {
      finishPractice(true);
      return;
    }
    practice.started = null;
    cancelAnimationFrame(frame);
    stopNarration();
    music.pause();
    hideGuide();
    visual.breath(.88, false);
    setPhase("paused");
    controls();
  }
}

function finishPractice(completed) {
  if (!practice) return;
  const session = practice;
  practice = null;
  cancelAnimationFrame(frame);
  stopNarration();
  music.stop();
  cancelGuide();
  visual.breath(.88, false);
  if (completed) {
    pendingRecord = {...session, finished:Date.now()};
    setPhase("complete");
    $("time").textContent = "0:00";
    $("progress").value = 1;
    persistCompletion().catch(reportPracticeError);
  } else {
    updatePreferences();
    status(copy("ended"));
  }
  controls();
}

function render() {
  if (practice?.started == null) return;
  const elapsed = practice.elapsed + performance.now() - practice.started;
  const total = practice.minutes * 60000;
  if (elapsed >= total) {
    finishPractice(true);
    return;
  }
  const time = clock(Math.ceil((total - elapsed) / 1000));
  if ($("time").textContent !== time) $("time").textContent = time;
  $("progress").value = elapsed / total;
  const {label, fraction} = phaseAt(elapsed, practice.pattern);
  if (phase !== label) setPhase(label);
  const scale = label === "inhale" ? .74 + .25 * fraction : label === "exhale" ? .99 - .25 * fraction : .99;
  const speechLevel = speechTask?.speaking ? (cove.ui.getContext().speechOutputLevel ?? 0) : 0;
  visual.breath(scale, true, Math.max(music.level(), speechLevel));
  frame = requestAnimationFrame(render);
}

async function persistCompletion() {
  if (!pendingRecord || writing) return;
  writing = true;
  controls();
  const {id, finished, pattern, minutes} = pendingRecord;
  try {
    await cove.sql.execute("INSERT INTO practice(id, finished, pattern, minutes) VALUES(?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
      [id, finished, pattern, minutes]);
    pendingRecord = null;
    notice(copy("saved"));
    rows = await recent();
    drawLog();
  } finally {
    writing = false;
    controls();
  }
}

function bindPracticeButton() {
  const control = $("start");
  let hold, held = false;
  const clearHold = () => clearTimeout(hold);
  control.addEventListener("pointerdown", event => {
    held = false;
    if (event.button !== 0 || !practice || practice.started != null) return;
    control.setPointerCapture(event.pointerId);
    hold = setTimeout(() => {
      held = true;
      finishPractice(false);
    }, 650);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) control.addEventListener(event, clearHold);
  control.addEventListener("contextmenu", event => { if (practice) event.preventDefault(); });
  control.addEventListener("click", event => {
    if (held && event.detail) { held = false; return; }
    if (!pendingRecord) togglePractice();
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented || !practice) return;
    event.preventDefault();
    clearHold();
    finishPractice(false);
    control.focus({preventScroll:true});
  });
}

boot(async () => {
  await cove.sql.migrate([[
    {sql: "CREATE TABLE preferences(id INTEGER PRIMARY KEY CHECK(id = 1), pattern TEXT NOT NULL, minutes INTEGER NOT NULL)"},
    {sql: "CREATE TABLE practice(id TEXT PRIMARY KEY, finished INTEGER NOT NULL, pattern TEXT NOT NULL, minutes INTEGER NOT NULL)"},
  ], [
    {sql: "CREATE TABLE voice_preferences(id INTEGER PRIMARY KEY CHECK(id = 1), role TEXT NOT NULL, rate REAL NOT NULL)"},
  ], [
    {sql: "CREATE TABLE narration_preferences(id INTEGER PRIMARY KEY CHECK(id = 1), language TEXT NOT NULL, voices TEXT NOT NULL)"},
  ], [
    {sql: "ALTER TABLE narration_preferences ADD COLUMN rate REAL NOT NULL DEFAULT 0.8"},
  ]]);
  const [saved] = await cove.sql.query("SELECT pattern, minutes FROM preferences WHERE id=1");
  if (saved && Object.hasOwn(patterns, saved.pattern)) $("pattern").value = saved.pattern;
  if ([1, 3, 5, 10].includes(saved?.minutes)) $("duration").value = String(saved.minutes);
  const [narration] = await cove.sql.query("SELECT language, voices, rate FROM narration_preferences WHERE id=1");
  if (Object.hasOwn(tideCopy, narration?.language)) language = narration.language;
  if (narration?.voices) {
    try {
      const saved = JSON.parse(narration.voices);
      selectedVoices = Object.fromEntries(Object.keys(tideCopy)
        .filter(code => typeof saved?.[code] === "string" && saved[code] !== "system")
        .map(code => [code, saved[code]]));
    } catch { /* Invalid saved settings leave voice selection on automatic. */ }
  }
  const savedRate = narration?.rate;
  $("voice-rate").value = String(Number.isFinite(savedRate) ? savedRate : defaultRate);
  $("language").value = language;
  cove.ui.onContextChange(context => {
    const available = supports("speech.read") && context.speechNarrationAvailable === true;
    if (speechRoles === context.speechRoles && speechAvailable === available) return;
    speechRoles = context.speechRoles;
    speechAvailable = available;
    syncVoiceSettings();
  });
  rows = await recent();
  applyLanguage();
  updatePreferences();
  for (const id of ["pattern", "duration"]) $(id).addEventListener("change", saveRhythm);
  $("language").addEventListener("change", () => {
    language = $("language").value;
    stopNarration();
    cancelGuide();
    if (practice) {
      practice.guideLanguage = undefined;
      practice.guide = [];
      practice.guideCursor = 0;
      practice.guideRefillUnavailable = false;
    }
    applyLanguage();
    status("");
    saveNarration();
  });
  $("tts-model").addEventListener("change", () => {
    const model = $("tts-model").value;
    selectedVoices[language] = compatibleRoles().find(role => role.model === model)?.id ?? "";
    syncVoiceSettings();
    saveNarration();
  });
  $("tts-voice").addEventListener("change", () => {
    selectedVoices[language] = $("tts-voice").value;
    saveNarration();
  });
  $("voice-rate").addEventListener("input", drawRate);
  $("voice-rate").addEventListener("change", saveNarration);
  bindPracticeButton();
  click("retry", () => persistCompletion().catch(reportPracticeError));
  click("export", async () => {
    const date = new Intl.DateTimeFormat("sv-SE", {year:"numeric", month:"2-digit", day:"2-digit"});
    const data = ["Date,Pattern,Minutes", ...rows.map(row =>
      `${date.format(new Date(row.finished))},${tideCopy.en[row.pattern]},${row.minutes}`)];
    const {downloaded} = await cove.files.save({name:"tide-practice.csv", text:data.join("\n") + "\n"});
    status(copy(downloaded ? "download" : "exportCancelled"));
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && practice?.started != null) togglePractice();
  });
  addEventListener("pagehide", () => {
    stopNarration();
    music.stop();
  });
  cove.actions.register("practice.recent", async () => ({items: (await recent()).map(row => ({
    label: `${copy(row.pattern)} · ${practiceDate(row.finished)}`, detail: durationLabel(row.minutes), content: reference(row),
  }))}));
});
