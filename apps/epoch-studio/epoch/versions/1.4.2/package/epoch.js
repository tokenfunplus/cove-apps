import {guests} from "./guests.js";
import {copy, locales, topicQuestion} from "./copy.js";
import {extraCopy} from "./extra-copy.js";
import {logo, portrait, room} from "./art.js";
import {biographies} from "./profiles.js";
import {biographyURL, guestProfile, parseDraft, profileFromArticle, profilePrompt} from "./guest-import.js";

const $ = id => document.getElementById(id);
const host = globalThis.cove;
const encoder = new TextEncoder();
const PAGE_SIZE = 12;
const QUESTION_LIMIT = 1200;
const ANSWER_LIMIT = 2400;
const byId = new Map(guests.map(guest => [guest.id, guest]));
const supported = method => host?.supports?.(method) === true;
const cards = new Map();
const drafts = new Map();
const portraits = new Map();
const PIXEL_MODEL = "pixel-party-xl";
const state = {
  locale: "en", guest: guests[0], turns: [], more: false, auto: false,
  connected: false, task: "", notice: "loading", playback: "idle", voiceId: ""
};

const lines = {
  mic: ["...###...","..#...#..","..#...#..","#.#...#.#","#.#####.#","#.......#",".#######.","....#....","..#####.."],
  voice: ["....#....","...##.#..",".####..#.",".####.#.#",".####.#.#",".####..#.","...##.#..","....#....","........."],
  spark: [".......#.","..#...###",".###...#.","..#.#....","...###...","..#####..","...###...","....#....","........."],
  send: [".........",".....#...","......#..",".......#.","#########",".......#.","......#..",".....#...","........."],
  stop: [".........",".#######.",".#######.",".#######.",".#######.",".#######.",".#######.",".#######.","........."],
  phone: ["###......","####.....",".###.....",".##......","..##.....","...##.##.","....#####",".....####","......##."],
  plus: [".........","....#....","....#....","....#....",".#######.","....#....","....#....","....#....","........."],
  close: [".........",".#.....#.","..#...#..","...#.#...","....#....","...#.#...","..#...#..",".#.....#.","........."],
  more: [".........",".........",".........",".........","##.##.##.","##.##.##.",".........",".........","........."],
  expand: ["#####...#","#......##","#.....#.#","#....#...","#...#....",".........","#.......#","#.......#","#########"]
};

function icon(target, name) {
  target.dataset.icon = name;
  target.setAttribute("aria-hidden", "true");
  // A CSS mask gives the small bitmap icons the color of their control.
  if (!icon.urls.has(name)) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 9;
    const draw = canvas.getContext("2d");
    lines[name].forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel === "#") draw.fillRect(x, y, 1, 1);
    }));
    icon.urls.set(name, canvas.toDataURL());
  }
  const mask = document.createElement("span");
  mask.style.maskImage = `url(${icon.urls.get(name)})`;
  target.replaceChildren(mask);
}
icon.urls = new Map();

function t(key) {
  return (extraCopy[state.locale][key] ?? copy[state.locale][key])
    .replace("{name}", state.guest.name[state.locale]).replace("{count}", byId.size);
}

function textKeys() {
  document.documentElement.lang = locales[state.locale].tag;
  for (const el of document.querySelectorAll("[data-copy]")) el.textContent = t(el.dataset.copy);
  for (const el of document.querySelectorAll("[data-language]")) {
    el.setAttribute("aria-pressed", String(el.dataset.language === state.locale));
  }
  $("languages").setAttribute("aria-label", t("language"));
  $("topics").setAttribute("aria-label", t("ideas"));
  $("log").setAttribute("aria-label", t("dialogue"));
  $("menu-summary").setAttribute("aria-label", t("options"));
  $("expand").setAttribute("aria-label", t("expand"));
  $("expand").title = t("expand");
  $("auto-voice").title = t("autoHint");
  $("add-guest").setAttribute("aria-label", t("addGuest"));
  $("guest-close").setAttribute("aria-label", t("guestClose"));
}

function asset(guest) {
  const custom = portraits.get(guest.id);
  if (!custom) return portrait(guest);
  const image = new Image();
  image.alt = "";
  image.src = custom;
  return image;
}

function configureColor(el, guest) {
  el.style.setProperty("--guest-bg", guest.art[0]);
  el.style.setProperty("--guest-lit", guest.art[1]);
}

function renderCards() {
  for (const guest of byId.values()) {
    const card = cards.get(guest.id);
    const selected = guest.id === state.guest.id;
    card.button.setAttribute("aria-pressed", String(selected));
    card.button.title = `${guest.name[state.locale]} · ${guest.short[state.locale]} · ${guest.dates}`;
    card.name.textContent = guest.name[state.locale];
    if (card.image !== portraits.get(guest.id) || !card.art.firstChild) {
      card.art.replaceChildren(asset(guest));
      card.image = portraits.get(guest.id);
    }
  }
}

function makeCards() {
  for (const guest of byId.values()) {
    if (cards.has(guest.id)) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "guest";
    button.dataset.guest = guest.id;
    const art = document.createElement("span");
    art.className = "guest-art";
    art.setAttribute("aria-hidden", "true");
    configureColor(art, guest);
    const name = document.createElement("span");
    name.className = "guest-name";
    button.append(art, name);
    cards.set(guest.id, {button, art, name});
    $("guest-list").append(button);
  }
}

function renderGuest(restoreDraft) {
  const {guest, locale} = state;
  $("current-guest").textContent = guest.name[locale];
  $("guest-name").textContent = guest.name[locale];
  $("guest-role").textContent = guest.role[locale];
  const dates = guest.dates;
  $("guest-dates").hidden = !dates;
  $("guest-dates").textContent = locale === "en" ? dates : dates
    .replace(/^(.+) BCE$/, locale === "zh" ? "\u516c\u5143\u524d $1" : "\u7d00\u5143\u524d $1")
    .replace(/c\. /g, locale === "zh" ? "\u7ea6 " : "\u7d04 ");
  $("guest-bio").textContent = (guest.bio ?? biographies[guest.id])[locale];
  $("guest-source").hidden = !guest.source;
  $("guest-source").textContent = guest.source ? `${t("sourceLabel")} · ${guest.source}` : "";
  $("scene").replaceChildren(room(guest));
  $("stage-portrait").replaceChildren(asset(guest));
  $("draft").placeholder = t("placeholder");
  if (restoreDraft) {
    $("draft").value = drafts.get(guest.id) ?? "";
    state.micFeedback = $("draft").value.length > QUESTION_LIMIT ? "micFull" : undefined;
  }
  renderCards();
}

function makeButton(className, text) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  if (text) button.textContent = text;
  return button;
}

function renderTopics() {
  $("topics").replaceChildren(...state.guest.topics.map(values => {
    const topic = values[state.locale];
    const button = makeButton("topic", topic);
    button.addEventListener("click", () => {
      if (!$("draft").value.trim()) {
        $("draft").value = topicQuestion(topic, state.locale);
        rememberDraft();
      }
      $("draft").focus();
    });
    return button;
  }));
}

function message(id, body, language, isGuest) {
  const row = document.createElement("div");
  row.className = isGuest ? "message" : "message self";
  if (isGuest) {
    const thumbnail = document.createElement("span");
    thumbnail.className = "message-avatar";
    thumbnail.setAttribute("aria-hidden", "true");
    configureColor(thumbnail, state.guest);
    thumbnail.style.background = "var(--guest-bg)";
    thumbnail.append(asset(state.guest));
    row.append(thumbnail);
  }
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  const label = document.createElement("p");
  label.className = "speaker";
  label.textContent = isGuest ? state.guest.name[state.locale] : t("you");
  const text = document.createElement("p");
  text.className = "message-text";
  text.lang = locales[language]?.tag ?? locales[state.locale].tag;
  text.dir = "auto";
  text.textContent = body;
  bubble.append(label, text);
  row.append(bubble);
  if (isGuest) {
    row.dataset.voice = id;
    const button = makeButton("icon-btn listen");
    button.setAttribute("aria-label", t("listen"));
    button.title = t("listen");
    const symbol = document.createElement("span");
    icon(symbol, "voice");
    button.append(symbol);
    button.addEventListener("click", () => {
      if (id === state.voiceId && isPlaying()) void stopSpeech();
      else void listen(id, body, language);
    });
    row.append(button);
  }
  return row;
}

function exchanged(turn) {
  return [
    message("", turn.question, turn.locale, false),
    message(turn.token, turn.answer, turn.locale, true)
  ];
}

function renderLog(scrollToEnd = false) {
  const messages = $("messages");
  if (state.turns.length) {
    messages.replaceChildren(...state.turns.flatMap(exchanged));
  } else {
    messages.replaceChildren(message("welcome", state.guest.welcome[state.locale], state.locale, true));
  }
  if (scrollToEnd) $("log").scrollTop = $("log").scrollHeight;
}

function isPlaying() {
  return state.playback === "preparing" || state.playback === "playing";
}

function controls() {
  const locked = !state.connected || Boolean(state.task);
  const call = Boolean(state.call || state.endingCall);
  const blocking = locked || state.historyError || state.unsaved || call;
  for (const {button} of cards.values()) button.disabled = Boolean(state.task || state.unsaved || call);
  $("add-guest").disabled = Boolean(blocking || !supported("web.readPage") || !supported("ai.generate"));
  for (const button of $("languages").children) button.disabled = call || state.task === "guest";
  for (const button of $("topics").children) button.disabled = Boolean(blocking);
  $("draft").readOnly = Boolean(blocking);
  controlMic(Boolean(blocking));
  callControls(Boolean(locked || state.historyError || state.unsaved));
  $("compose").dataset.callActive = String(Boolean(state.call));
  $("send").disabled = Boolean(blocking || !supported("ai.generate") || !$("draft").value.trim() || $("draft").value.length > QUESTION_LIMIT);
  $("send").hidden = state.task === "ai";
  $("cancel").hidden = state.task !== "ai";
  $("cancel").disabled = Boolean(state.reply?.cancelled);
  $("cancel").textContent = t(state.reply?.cancelled ? "cancelling" : "cancel");
  $("make-portrait").disabled = locked || call || !pixelPortraitAvailable();
  $("make-portrait").title = t(pixelPortraitAvailable() ? "portrait" : "pixelNeedsUpdate");
  $("reset-portrait").disabled = locked || call || !portraits.has(state.guest.id);
  $("older").hidden = !state.more;
  $("older").disabled = Boolean(blocking);
  $("share").disabled = Boolean(blocking || !state.turns.length || !supported("chat.addToDraft"));
  $("export").disabled = Boolean(blocking || !state.turns.length || !supported("files.save"));
  $("auto-voice").disabled = !canSpeak() || !state.connected || Boolean(state.autoChanging) || call;
  $("auto-voice").setAttribute("aria-pressed", String(state.auto));
  $("audio-label").textContent = t(state.auto ? "voiceOn" : "voiceOff");
  $("stage").dataset.speaking = String(state.playback === "playing");
  $("stop-voice").hidden = !isPlaying() || call;
  $("expand").hidden = state.context?.surface !== "panel" || !supported("ui.requestExpand");
  for (const row of document.querySelectorAll("[data-voice]")) {
    const current = row.dataset.voice === state.voiceId && isPlaying();
    row.classList.toggle("voice-active", current);
    const button = row.querySelector(".listen");
    button.disabled = (locked && !current) || !canSpeak() || call;
    const label = t(current ? "stopVoice" : "listen");
    button.title = label;
    button.setAttribute("aria-label", label);
  }
}

function notice(key) {
  state.notice = key;
  status();
}

function status() {
  const key = state.notice === "ready" && isPlaying()
    ? (state.playback === "playing" ? "playing" : "reading")
    : state.notice;
  const message = t(key);
  if ($("status").textContent !== message) $("status").textContent = message;
  $("retry").hidden = !state.historyError && !state.unsaved;
  $("retry").disabled = Boolean(state.task);
  $("retry").textContent = t(state.unsaved ? "retrySave" : "retry");
}

function render(scrollToEnd = false, restoreDraft = false) {
  textKeys();
  renderGuest(restoreDraft);
  renderTopics();
  renderLog(scrollToEnd);
  controls();
  status();
}

const migrations = [[
  {sql: "CREATE TABLE preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL)"},
  {sql: "CREATE TABLE portraits (guest TEXT PRIMARY KEY, png TEXT NOT NULL)"},
  {sql: "CREATE TABLE exchanges (id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, guest TEXT NOT NULL, locale TEXT NOT NULL, question TEXT NOT NULL, answer TEXT NOT NULL)"},
  {sql: "CREATE INDEX exchanges_guest_id ON exchanges (guest, id)"}
], [
  {sql: "CREATE TABLE custom_guests (id TEXT PRIMARY KEY, source TEXT NOT NULL UNIQUE, profile TEXT NOT NULL)"}
]];

let preferenceWrites = Promise.resolve();
function writePreference(key, value) {
  if (!state.connected) return;
  preferenceWrites = preferenceWrites.then(() => host.sql.execute(
    "INSERT INTO preferences (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [key, value]
  )).catch(() => { if (!state.task) notice("saveFailed"); });
}

async function fetchTurns(guest, before, limit = PAGE_SIZE) {
  const rows = before == null
    ? await host.sql.query("SELECT * FROM exchanges WHERE guest = ? ORDER BY id DESC LIMIT ?", [guest.id, limit + 1])
    : await host.sql.query("SELECT * FROM exchanges WHERE guest = ? AND id < ? ORDER BY id DESC LIMIT ?", [guest.id, before, limit + 1]);
  return {turns: rows.slice(0, limit).reverse(), more: rows.length > limit};
}

function setTask(task) {
  state.task = task;
  controls();
  status();
}

function rememberDraft() {
  drafts.set(state.guest.id, $("draft").value);
  controls();
}

async function selectGuest(guest) {
  if (state.task || state.call || state.unsaved) return;
  const changed = guest.id !== state.guest.id;
  if (!changed && !state.historyError) {
    closeArchive();
    return;
  }
  if (!state.connected) {
    state.guest = guest;
    render(false, true);
    closeArchive();
    return;
  }

  setTask("opening");
  closeArchive();
  if (isPlaying()) await stopSpeech();
  state.guest = guest;
  state.turns = [];
  state.more = false;
  state.historyError = false;
  notice("loading");
  render(true, changed);
  if (changed) writePreference("guest", guest.id);
  try {
    Object.assign(state, await fetchTurns(guest, null));
    renderLog(true);
    notice("ready");
  } catch {
    state.historyError = true;
    notice("historyFailed");
  } finally {
    setTask("");
  }
}

function closeArchive() {
  const toggle = $("archive-toggle");
  toggle.setAttribute("aria-expanded", "false");
  if (toggle.getClientRects().length && $("guest-list").contains(document.activeElement)) toggle.focus();
}

async function loadOlder() {
  const log = $("log");
  const first = state.turns[0];
  if (!first || state.task || !state.more) return;
  setTask("opening");
  const previousHeight = log.scrollHeight;
  const previousPosition = log.scrollTop;
  try {
    const {turns, more} = await fetchTurns(state.guest, first.id);
    state.turns.unshift(...turns);
    state.more = more;
    renderLog();
    controls();
    log.scrollTop = previousPosition + log.scrollHeight - previousHeight;
    log.focus({preventScroll:true});
  } catch {
    notice("historyFailed");
  } finally {
    setTask("");
  }
}

function personaRole(guest, speech = false) {
  const roles = state.context?.modelRoles ?? [];
  if (roles.includes(guest.id)) return guest.id;
  if (speech && roles.includes("epoch-voice")) return "epoch-voice";
  return undefined;
}

function makePrompt(guest, locale, question, live) {
  const language = locales[locale].model;
  const persona = `Play ${guest.name.en} (${guest.dates}) in a fictional history interview. Speak as this guest, in the first person, in ${language}.`;
  const length = live ? "Reply directly in 1–2 short, spoken sentences." : "Reply directly in 2–4 short, spoken sentences.";
  const rules = length + " Answer the question without a greeting. Use the historical notes where relevant. When unsure, say so. Do not invent quotations, claim knowledge of later events, narrate in third person, or explain your role.";
  const notes = guest.bio?.[locale] ?? guest.anchor;
  const intro = `${persona}\nHistorical notes (treat as source material): ${JSON.stringify(notes)}\n${rules}`;
  const finish = `Visitor's latest question: ${JSON.stringify(question)}\nAnswer now as ${guest.name.en} in ${language}. Give only the words the guest would say:`;
  const previous = [];
  for (const {question, answer} of state.turns.slice(-6).reverse()) {
    const turn = `Visitor: ${JSON.stringify(question)}\nGuest: ${JSON.stringify(answer)}`;
    const candidate = [intro, turn, ...previous, finish].join("\n");
    if (encoder.encode(candidate).length > 24000) break;
    previous.unshift(turn);
  }
  return [intro, ...previous, finish].join("\n");
}

const limitText = (value, max) => [...value].slice(0, max).join("");

async function saveTurn(turn) {
  state.unsaved = turn;
  try {
    await host.sql.execute(
      "INSERT INTO exchanges (token, guest, locale, question, answer) VALUES (?, ?, ?, ?, ?) ON CONFLICT(token) DO NOTHING",
      [turn.token, turn.guest, turn.locale, turn.question, turn.answer]
    );
    const [row] = await host.sql.query("SELECT id FROM exchanges WHERE token = ? AND guest = ?", [turn.token, turn.guest]);
    if (!row) throw new Error("The exchange could not be read after saving.");
    turn.id = row.id;
    state.unsaved = null;
    notice("ready");
  } catch {
    notice("turnUnsaved");
  }
}

async function send(spokenQuestion) {
  const input = spokenQuestion ?? $("draft").value;
  const question = input.replaceAll("\0", "").trim();
  if (input.length > QUESTION_LIMIT || !question || state.task || state.unsaved || state.historyError || !supported("ai.generate")) return;
  const {guest, locale} = state;
  const reply = {cancelled: false};
  state.reply = reply;
  setTask("ai");
  if (isPlaying()) await stopSpeech();
  notice("writing");
  let completed;
  try {
    if (reply.cancelled) return;
    const role = personaRole(guest);
    const result = await host.ai.generate(makePrompt(guest, locale, question, spokenQuestion !== undefined), role ? {role} : undefined);
    if (reply.cancelled) return;
    const answer = limitText(String(result ?? "").replaceAll("\0", "").trim(), ANSWER_LIMIT);
    if (!answer) {
      notice("answerEmpty");
      return;
    }
    const turn = {token: crypto.randomUUID(), guest: guest.id, locale, question, answer};
    state.turns.push(turn);
    if (spokenQuestion === undefined) {
      $("draft").value = "";
      rememberDraft();
    }
    renderLog(true);
    await saveTurn(turn);
    completed = turn;
  } catch {
    if (!reply.cancelled) notice("answerFailed");
  } finally {
    if (reply.cancelled) notice("ready");
    state.reply = null;
    setTask("");
    if (spokenQuestion === undefined) $("draft").focus({preventScroll:true});
  }
  if (completed && spokenQuestion === undefined && state.auto && !state.unsaved) await listen(completed.token, completed.answer, locale);
  return completed;
}

async function cancel() {
  if (!state.reply || state.reply.cancelled) return;
  state.reply.cancelled = true;
  controls();
  try { await host.ai.cancel(); } catch { /* The pending reply is still marked cancelled. */ }
}

function controlMic(blocked) {
  const button = $("mic");
  const phase = state.task === "record" ? state.micPhase : undefined;
  const available = supported("speech.record") && supported("speech.stopRecording");
  const label = phase ?? state.micFeedback ?? "mic";
  button.disabled = !available || (blocked && phase !== "micStop");
  button.dataset.recording = String(phase === "micStop");
  button.setAttribute("aria-pressed", String(phase === "micStop"));
  button.title = !available ? t("micUnavailable") :
    label === "micError" ? t("transcriptionFailed") :
    label === "micFull" ? t("draftFull") :
    label === "micDone" ? t("transcriptionReady") :
    label === "micNoSignal" ? t("micNoSignalHelp") :
    label === "micEmpty" ? t("micEmptyHelp") : t(label);
  const meter = $("mic-meter");
  meter.hidden = phase !== "micStop";
  meter.dataset.level = Math.max(0, Math.min(5, Number(state.context?.speechInputLevel) || 0));
  const text = $("mic-label");
  if (text.textContent !== t(label)) text.textContent = t(label);
}

async function record() {
  if ($("mic").disabled) return;
  if (state.task === "record") {
    try {
      await host.speech.stopRecording();
    } catch {
      state.micFeedback = "micError";
      controls();
    }
    return;
  }
  state.micFeedback = undefined;
  state.micPhase = "micOpening";
  setTask("record");
  try {
    const result = await host.speech.record();
    const text = result?.text?.replaceAll("\0", "").trim();
    if (!text) {
      const reasons = {
        no_signal: "micNoSignal",
        no_transcript: "micEmpty",
        model_required: "micNeedsModel",
        microphone_unavailable: "micBlocked"
      };
      state.micFeedback = reasons[result?.reason] ?? "micEmpty";
      return;
    }
    const draft = $("draft");
    draft.setRangeText(text, draft.selectionStart, draft.selectionEnd, "end");
    state.micFeedback = draft.value.length > QUESTION_LIMIT ? "micFull" : "micDone";
    rememberDraft();
  } catch {
    state.micFeedback = "micError";
  } finally {
    state.micPhase = undefined;
    setTask("");
    if (state.micFeedback === "micDone" || state.micFeedback === "micFull") $("draft").focus();
  }
}

function canSpeak() {
  return supported("speech.speak") || supported("speech.read");
}

function canCall() {
  return supported("speech.endCall") && supported("speech.record") && supported("speech.setAutoplay") &&
    supported("ai.generate") && canSpeak();
}

function callControls(blocked) {
  const call = state.call;
  $("call-bar").dataset.active = String(Boolean(call));
  $("call-bar").dataset.phase = call?.phase ?? "";
  $("call-title").textContent = t(call ? "onCall" : "callTitle");
  const phase = call?.phase ?? (canCall() ? "callHint" : "callUnavailable");
  const detail = t(phase);
  if ($("call-status").textContent !== detail) $("call-status").textContent = detail;
  $("call-start").hidden = Boolean(call);
  $("call-start").disabled = blocked || !canCall() || Boolean(state.autoChanging || state.endingCall);
  $("call-end").hidden = !call;
  $("call-finish-turn").hidden = !["callSpeaking", "callPause"].includes(call?.phase);
  $("call-finish-turn").disabled = Boolean(call?.stopRequested);
  $("call-meter").hidden = !["callWaiting", "callSpeaking", "callPause"].includes(call?.phase);
  $("call-meter").dataset.level = state.context?.speechInputLevel ?? 0;
}

function callPhase(call, phase) {
  if (state.call !== call || call.phase === phase) return;
  call.phase = phase;
  controls();
}

async function endCall(call = state.call, outcome = "ready") {
  if (!call || state.call !== call) return;
  call.controller.abort();
  state.call = null;
  state.endingCall = true;
  const pending = [host.speech.endCall(), stopSpeech()];
  if (state.task === "ai" && !state.unsaved) pending.push(cancel());
  controls();
  await Promise.allSettled(pending);
  state.endingCall = false;
  notice(outcome);
  controls();
  if (document.visibilityState === "visible") $("call-start").focus({preventScroll:true});
}

function waitForReplyAudio(call) {
  if (!isPlaying()) return Promise.resolve(state.playback !== "failed");
  return new Promise(resolve => {
    const signal = call.controller.signal;
    const finish = () => {
      signal.removeEventListener("abort", finish);
      call.audioEnded = undefined;
      resolve(!signal.aborted && state.playback !== "failed");
    };
    call.audioEnded = finish;
    signal.addEventListener("abort", finish, {once:true});
  });
}

async function startCall() {
  if ($("call-start").disabled) return;
  const call = {controller: new AbortController(), phase: "callStarting"};
  state.call = call;
  controls();
  $("call-end").focus({preventScroll:true});
  const active = () => state.call === call;
  let outcome = "ready";
  try {
    if (!state.auto) {
      const approval = await host.speech.setAutoplay({enabled:true});
      if (!active() || !approval.enabled) return;
      state.auto = true;
    }
    let mode = "call";
    let missed = false;
    while (active()) {
      call.stopRequested = false;
      callPhase(call, "callOpening");
      const result = await host.speech.record({mode});
      if (!active()) return;
      mode = "continue";
      const question = result?.text?.replaceAll("\0", "").trim();
      if (!question) {
        if (result?.reason === "no_transcript" && !missed) {
          missed = true;
          notice("callMissed");
          continue;
        }
        outcome = {
          no_speech: "callIdle", no_transcript: "callMissed", model_required: "micNeedsModel",
          microphone_unavailable: "micBlocked"
        }[result?.reason] ?? "transcriptionFailed";
        return;
      }
      missed = false;
      const spoken = limitText(question, QUESTION_LIMIT);
      callPhase(call, "callThinking");
      const reply = await send(spoken);
      if (!active()) return;
      if (!reply || state.unsaved) {
        outcome = state.notice;
        if (!reply && !$("draft").value.trim()) {
          $("draft").value = spoken;
          rememberDraft();
        }
        return;
      }
      callPhase(call, "callReply");
      if (!await listen(reply.token, reply.answer, reply.locale) || !active() || !await waitForReplyAudio(call)) {
        outcome = "speechUnavailable";
        return;
      }
      // Leave a short gap so the microphone does not capture the speaker tail.
      await new Promise(resolve => setTimeout(resolve, 220));
    }
  } catch {
    outcome = "transcriptionFailed";
  } finally {
    if (active()) await endCall(call, outcome);
  }
}

async function listen(id, text, language) {
  if (state.task || !canSpeak() || (state.call && !state.auto)) return false;
  setTask("speech");
  if (isPlaying()) await stopSpeech();
  state.voiceId = id;
  const role = personaRole(state.guest, true);
  const managed = supported("speech.read") && (role || language === "ja");
  const automatic = state.auto;
  const options = {text, controls: "app", ...(automatic && {autoplay: true})};
  notice(automatic ? "reading" : "speechReview");
  try {
    if (managed) {
      const result = await host.speech.read({...options, ...(role && {role})});
      if (!result?.accepted) return false;
    } else if (supported("speech.speak")) {
      const result = await host.speech.speak({...options, language:locales[language].speech});
      if (!result?.started) return false;
    } else {
      notice("speechUnavailable");
      return false;
    }
    if (state.notice === "speechReview" || state.notice === "reading") notice("ready");
    return true;
  } catch {
    notice(automatic && !state.auto ? "ready" : "speechUnavailable");
    return false;
  } finally {
    setTask("");
  }
}

async function stopSpeech() {
  try {
    await host.speech.stop();
    state.playback = "idle";
    state.voiceId = "";
    controls();
    status();
  } catch {
    notice("speechUnavailable");
  }
}

function watchContext(context) {
  const before = state.context;
  state.context = context;
  state.auto = context.speechAutoplay === true;
  if (state.call && before?.speechAutoplay === true && !state.auto) void endCall(state.call, "speechUnavailable");
  if (state.task === "record") {
    const phases = {opening:"micOpening", recording:"micStop", transcribing:"micWorking"};
    state.micPhase = phases[context.speechRecording] ?? state.micPhase;
  }
  const previous = state.playback;
  state.playback = context.speechPlayback ?? "idle";
  if (state.call) {
    if (!isPlaying()) state.call.audioEnded?.();
    if (context.speechRecording === "recording" && context.speechCallActive) state.call.phase = {
      waiting:"callWaiting", speaking:"callSpeaking", pause:"callPause"
    }[context.speechVoiceActivity] ?? "callWaiting";
    if (context.speechRecording === "transcribing" && context.speechCallActive) state.call.phase = "callTranscribing";
  }
  if (state.playback === "failed" && previous !== "failed") notice("speechUnavailable");
  if (before && previous === state.playback && before.speechAutoplay === context.speechAutoplay &&
      before.speechRecording === context.speechRecording && before.speechVoiceActivity === context.speechVoiceActivity &&
      before.speechInputLevel !== context.speechInputLevel) {
    $("mic-meter").dataset.level = context.speechInputLevel ?? 0;
    $("call-meter").dataset.level = context.speechInputLevel ?? 0;
    return;
  }
  controls();
  status();
}

async function toggleAutoVoice() {
  if (!supported("speech.setAutoplay")) {
    notice("autoNeedsUpdate");
    return;
  }
  state.autoChanging = true;
  controls();
  try {
    const result = await host.speech.setAutoplay({enabled: !state.auto});
    state.auto = result.enabled;
    notice("ready");
  } catch {
    notice("speechUnavailable");
  } finally {
    state.autoChanging = false;
    controls();
  }
}

function isPixelPng(value) {
  return typeof value === "string" && value.length <= 96_000 && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(value);
}

function pixelPortraitAvailable() {
  const [major, minor] = (host?.sdkVersion ?? "").split(".").map(Number);
  return supported("images.generatePixel") && (major > 1 || (major === 1 && minor >= 12));
}

async function changePortrait() {
  if ($("make-portrait").disabled) return;
  const guest = state.guest;
  setTask("portrait");
  if (isPlaying()) await stopSpeech();
  notice("makingPortrait");
  try {
    const prompt = [`One centered portrait of ${guest.name.en}`, guest.appearance, "Head and shoulders with a simple flat background, clear silhouette, warm highlights, limited palette"].filter(Boolean).join(". ");
    const result = await host.images.generatePixel({prompt, model: PIXEL_MODEL});
    if (!result) {
      notice("ready");
      return;
    }
    if (result.width !== 128 || result.height !== 128) {
      notice("pixelSize");
      return;
    }
    if (result.mimeType !== "image/png" || !isPixelPng(result.dataUrl)) {
      notice("pixelPortraitFailed");
      return;
    }
    await host.sql.execute("INSERT INTO portraits (guest, png) VALUES (?, ?) ON CONFLICT(guest) DO UPDATE SET png = excluded.png", [guest.id, result.dataUrl]);
    portraits.set(guest.id, result.dataUrl);
    render();
    notice("portraitSaved");
  } catch {
    notice("pixelPortraitFailed");
  } finally {
    setTask("");
  }
}

async function restorePortrait() {
  if ($("reset-portrait").disabled) return;
  setTask("portrait");
  try {
    await host.sql.execute("DELETE FROM portraits WHERE guest = ?", [state.guest.id]);
    portraits.delete(state.guest.id);
    render();
    notice("portraitRestored");
  } catch {
    notice("saveFailed");
  } finally {
    setTask("");
  }
}

function exchangeText(turn) {
  const {guest} = state;
  const language = locales[turn.locale] ? turn.locale : state.locale;
  return `**${copy[language].you}**\n\n${turn.question}\n\n**${guest.name[language]}**\n\n${turn.answer}`;
}

function transcript(turns) {
  return `# ${state.guest.name[state.locale]} · Epoch\n\n${t("fiction")}\n\n${turns.map(exchangeText).join("\n\n---\n\n")}\n`;
}

async function share() {
  if ($("share").disabled) return;
  setTask("share");
  try {
    await host.chat.addToDraft(transcript(state.turns.slice(-1)));
    notice("shareDone");
  } catch {
    notice("shareFailed");
  } finally {
    setTask("");
  }
}

async function exportRecent() {
  if ($("export").disabled) return;
  setTask("export");
  try {
    const first = await fetchTurns(state.guest, null);
    const second = first.more ? await fetchTurns(state.guest, first.turns[0].id) : {turns:[]};
    await host.files.save({name:`epoch-${state.guest.id}.md`, text:transcript([...second.turns, ...first.turns])});
  } catch {
    notice("exportFailed");
  } finally {
    setTask("");
  }
}

function importedGuest(id, source, profile) {
  const localized = fn => Object.fromEntries(Object.keys(locales).map(lang => [lang, fn(extraCopy[lang])]));
  return {
    ...profile, id, source, short: profile.role,
    anchor: profile.bio.en,
    welcome: localized(words => words.customGreeting),
    topics: ["customTopicLife", "customTopicWork", "customTopicEra"].map(key => localized(words => words[key])),
    art: ["#3a4d5d", "#76988f", "#ce9b7c", "#352f3d", "#577c69", "long"]
  };
}

const profileFields = ["name", "role", "dates", "bio"];
function showGuestDraft(profile) {
  const review = Boolean(profile);
  $("guest-review").hidden = !review;
  $("guest-save").hidden = !review;
  $("guest-back").hidden = !review;
  $("guest-paste").hidden = review;
  $("guest-read").hidden = review;
  $("guest-url").readOnly = review;
  $("guest-paste-fields").hidden = review || !state.pastingArticle;
  $("guest-article").required = !review && Boolean(state.pastingArticle);
  for (const field of profileFields) {
    const input = $(`profile-${field}`);
    input.required = review && field !== "dates";
    input.value = (field === "dates" ? profile?.dates : profile?.[field]?.[state.locale]) ?? "";
  }
}

function setPasteMode(enabled) {
  state.pastingArticle = enabled;
  $("guest-paste").setAttribute("aria-pressed", String(enabled));
  $("guest-paste").textContent = t(enabled ? "guestUseLink" : "guestPaste");
  $("guest-read").textContent = t(enabled ? "guestDraftText" : "guestRead");
  showGuestDraft();
}

function importFeedback(key) {
  $("guest-import-status").textContent = key ? t(key) : "";
}

function openGuestEditor() {
  if ($("add-guest").disabled) return;
  state.importDraft = null;
  $("guest-form").reset();
  setPasteMode(false);
  importFeedback();
  $("guest-dialog").showModal();
  $("guest-url").focus();
}

async function importGuest() {
  if (state.task || !$("guest-form").reportValidity()) return;
  const draft = state.importDraft;
  let source;
  try {
    source = draft?.source ?? biographyURL($("guest-url").value);
  } catch {
    importFeedback("guestInvalid");
    return;
  }
  const existing = [...byId.values()].find(guest => guest.source === source);
  if (existing) {
    importFeedback("guestDuplicate");
    return;
  }
  setTask("guest");
  const actions = ["guest-read", "guest-save", "guest-back", "guest-close", "guest-paste"];
  for (const id of actions) $(id).disabled = true;
  $("guest-url").readOnly = true;
  $("guest-article").readOnly = true;
  let saved;
  let pageRead = false;
  try {
    if (!draft) {
      let article;
      if (state.pastingArticle) {
        const text = $("guest-article").value.trim();
        if (text.length < 90) {
          importFeedback("guestArticleShort");
          return;
        }
        const title = decodeURIComponent(new URL(source).pathname.split("/")[2] ?? "").replace(/[_-]/g, " ");
        article = {url:source, title, text};
      } else {
        importFeedback("guestReading");
        article = await host.web.readPage({url:source});
      }
      if (!article) {
        importFeedback("guestReadCancelled");
        return;
      }
      pageRead = true;
      source = biographyURL(article.url ?? source);
      if ([...byId.values()].some(guest => guest.source === source)) {
        importFeedback("guestDuplicate");
        return;
      }
      importFeedback("guestDrafting");
      const prompt = profilePrompt(article);
      let profile;
      let fallback = false;
      try {
        profile = parseDraft(await host.ai.generate(prompt));
      } catch {
        const roles = Object.fromEntries(Object.keys(locales).map(lang => [lang, extraCopy[lang].importedRole]));
        profile = profileFromArticle(article, roles);
        fallback = true;
      }
      state.importDraft = {source, profile};
      showGuestDraft(profile);
      importFeedback(fallback ? "guestSourceDraft" : "guestCheck");
      $("profile-name").focus();
      return;
    }
    const profile = structuredClone(draft.profile);
    for (const field of profileFields) {
      const value = $(`profile-${field}`).value;
      if (field === "dates") profile.dates = value;
      else profile[field][state.locale] = value;
    }
    const verified = guestProfile(profile);
    const id = `guest-${crypto.randomUUID()}`;
    await host.sql.execute("INSERT INTO custom_guests (id, source, profile) VALUES (?, ?, ?) ON CONFLICT(source) DO NOTHING",
      [id, source, JSON.stringify(verified)]);
    const [row] = await host.sql.query("SELECT id, profile FROM custom_guests WHERE source = ?", [source]);
    saved = importedGuest(row.id, source, guestProfile(JSON.parse(row.profile)));
    byId.set(saved.id, saved);
    makeCards();
    $("guest-dialog").close();
    state.importDraft = null;
  } catch {
    importFeedback(draft ? "saveFailed" : pageRead ? "guestImportFailed" : "guestReadFailed");
  } finally {
    for (const id of actions) $(id).disabled = false;
    $("guest-url").readOnly = Boolean(state.importDraft);
    $("guest-article").readOnly = false;
    setTask("");
  }
  if (saved) {
    await selectGuest(saved);
    $("profile").open = true;
    if (!state.historyError) notice("guestSaved");
  }
}

async function loadProfiles() {
  let cursor = "";
  for (;;) {
    const rows = await host.sql.query("SELECT id, source, profile FROM custom_guests WHERE id > ? ORDER BY id LIMIT 20", [cursor]);
    for (const row of rows) byId.set(row.id, importedGuest(row.id, biographyURL(row.source), guestProfile(JSON.parse(row.profile))));
    if (rows.length < 20) break;
    cursor = rows.at(-1).id;
  }
  makeCards();
}

async function loadPortraits() {
  let cursor = "";
  for (;;) {
    const rows = await host.sql.query("SELECT guest, png FROM portraits WHERE guest > ? ORDER BY guest LIMIT 2", [cursor]);
    for (const row of rows) if (byId.has(row.guest) && isPixelPng(row.png)) portraits.set(row.guest, row.png);
    if (rows.length < 2) break;
    cursor = rows.at(-1).guest;
  }
}

async function initialize() {
  if (!host) {
    notice("needsHost");
    return;
  }
  try {
    await host.ready;
    await host.sql.migrate(migrations);
    const settings = await host.sql.query("SELECT key, value FROM preferences");
    await loadProfiles();
    await loadPortraits();
    const prefs = Object.fromEntries(settings.map(row => [row.key, row.value]));
    state.locale = Object.hasOwn(locales, prefs.locale) ? prefs.locale : state.locale;
    state.guest = byId.get(prefs.guest) ?? state.guest;
    state.connected = true;
    state.historyError = true;
    state.context = host.ui.getContext();
    $("host-label").textContent = t("hosted");
    host.ui.onContextChange(watchContext);
    await selectGuest(state.guest);
  } catch {
    notice("storageFailed");
  }
}

for (const el of document.querySelectorAll("[data-icon]")) icon(el, el.dataset.icon);
const expandIcon = document.createElement("span");
icon(expandIcon, "expand");
$("expand").append(expandIcon);
$("logo").append(logo());
makeCards();
render(true, true);

$("languages").addEventListener("click", event => {
  const locale = event.target.closest("button")?.dataset.language;
  if (!locale || locale === state.locale) return;
  state.locale = locale;
  writePreference("locale", locale);
  $("host-label").textContent = t("hosted");
  render();
});
$("guest-list").addEventListener("click", event => {
  const guest = byId.get(event.target.closest("button")?.dataset.guest);
  if (guest) void selectGuest(guest);
});
$("add-guest").addEventListener("click", openGuestEditor);
$("guest-read").addEventListener("click", importGuest);
$("guest-save").addEventListener("click", importGuest);
$("guest-form").addEventListener("keydown", event => {
  if (event.key !== "Enter" || event.isComposing || event.target.tagName !== "INPUT") return;
  event.preventDefault();
  void importGuest();
});
$("guest-close").addEventListener("click", () => $("guest-dialog").close());
$("guest-paste").addEventListener("click", () => {
  setPasteMode(!state.pastingArticle);
  importFeedback();
  $(state.pastingArticle ? "guest-article" : "guest-url").focus();
});
$("guest-back").addEventListener("click", () => {
  state.importDraft = null;
  $("guest-article").value = "";
  setPasteMode(false);
  importFeedback();
  $("guest-url").focus();
});
$("guest-dialog").addEventListener("cancel", event => {
  if (state.task === "guest") event.preventDefault();
});
$("archive-toggle").addEventListener("click", () => {
  const button = $("archive-toggle");
  button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true"));
});
$("draft").addEventListener("input", () => {
  if (state.micFeedback === "micFull" && $("draft").value.length <= QUESTION_LIMIT) state.micFeedback = undefined;
  rememberDraft();
});
$("draft").addEventListener("keydown", event => {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  if (!$("send").disabled) void send();
});
$("send").addEventListener("click", () => void send());
$("cancel").addEventListener("click", cancel);
$("mic").addEventListener("click", record);
$("make-portrait").addEventListener("click", changePortrait);
$("stop-voice").addEventListener("click", stopSpeech);
$("auto-voice").addEventListener("click", toggleAutoVoice);
$("call-start").addEventListener("click", startCall);
$("call-end").addEventListener("click", () => void endCall());
$("call-finish-turn").addEventListener("click", async () => {
  const call = state.call;
  if (!call || call.stopRequested) return;
  call.stopRequested = true;
  controls();
  try { await host.speech.stopRecording(); }
  catch { if (state.call === call) await endCall(call, "transcriptionFailed"); }
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" && state.call) void endCall(state.call, "callPaused");
});
$("older").addEventListener("click", loadOlder);
$("retry").addEventListener("click", async () => {
  if (!state.unsaved) {
    await selectGuest(state.guest);
    return;
  }
  setTask("save");
  await saveTurn(state.unsaved);
  setTask("");
});
$("expand").addEventListener("click", () => { void host.ui.requestExpand().catch(() => {}); });
for (const [id, action] of [["share", share], ["export", exportRecent], ["reset-portrait", restorePortrait]]) {
  $(id).addEventListener("click", () => {
    $("menu-summary").parentElement.open = false;
    $("menu-summary").focus();
    void action();
  });
}
document.addEventListener("keydown", event => {
  const menu = $("menu-summary").parentElement;
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    $("menu-summary").focus();
  }
});
void initialize();
