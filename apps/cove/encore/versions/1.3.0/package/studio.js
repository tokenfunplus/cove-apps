"use strict";
const APP="encore", MARK="<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"mark\" viewBox=\"0 0 64 64\"><defs><linearGradient x2=\".4\" y2=\"1\" id=\"bg\"><stop stop-color=\"#ef7541\"/><stop offset=\"1\" stop-color=\"#a3232a\"/></linearGradient></defs><rect width=\"64\" height=\"64\" rx=\"15\" fill=\"url(#bg)\"/><path d='M12 15H52V44Q50 53 44 53H20Q12 53 12 45Z' fill='#fff1c9'/><path fill='#c63628' d='M15 20H49V26H15ZM19 43H45V45H19Z'/><path d='M8 29L14 11H50L56 29Q52 39 44 29Q39 39 32 29Q25 39 20 29Q12 39 8 29' fill='#fdb452'/><path fill='#e64c2d' d='M20 29L23 11H29L28 29Q24 37 20 29M37 29L35 11H42L44 29Q40 38 37 29'/></svg>", MIGRATION=[[{"sql":"CREATE TABLE studio(id INTEGER PRIMARY KEY, body TEXT NOT NULL, revision INTEGER NOT NULL)","params":[]}]];
const host = window.cove,
  ctx = () => host?.ui?.getContext?.() || {},
  has = (k) => !!host?.supports?.(k),
  $ = (s, r = document) => r.querySelector(s),
  all = (s, r = document) => [...r.querySelectorAll(s)],
  clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
  clone = (o) => JSON.parse(JSON.stringify(o)),
  esc = (v) =>
    String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  today = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10),
  validDate = (s) =>
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s;
const icon = (name, size = 17) =>
  name
    ? '<svg width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || ICONS.Circle) +
      "</svg>"
    : "";
function btn(action, label, symbol = "", cls = "", title = "") {
  label = tr(label);
  title = tr(title);
  return (
    '<span tabindex="0" role="button" data-act="' +
    esc(action) +
    '" class="btn ' +
    cls +
    '" ' +
    (title ? 'aria-label="' + esc(title) + '" title="' + esc(title) + '"' : "") +
    ">" +
    icon(symbol) +
    label +
    "</span>"
  );
}
const tool = (a, i, t, cls = "") => btn(a, "", i, "tool " + cls, t),
  undoTools = () => tool("undo", "Undo2", "Undo · ⌘Z") + tool("redo", "Redo2", "Redo · ⇧⌘Z");
function field(k, title, value = "", hint = "", multiline = false) {
  title = tr(title);
  hint = tr(hint);
  return (
    '<label class="field"><span>' +
    esc(title) +
    '</span><span role="textbox" aria-label="' +
    esc(title) +
    '" contenteditable="plaintext-only" spellcheck="false" data-key="' +
    k +
    '" class="edit ' +
    (multiline ? "multi" : "") +
    '" data-hint="' +
    esc(hint) +
    '">' +
    esc(value) +
    "</span></label>"
  );
}
const val = (k) => $('[data-key="' + k + '"]')?.innerText.trim() || "";
function slider(key, label, v, min, max, unit = "", step = 1) {
  label = tr(label);
  return (
    '<div class="slide"><div class="row between">' +
    label +
    "<b>" +
    v +
    unit +
    '</b></div><div tabindex="0" role="slider" aria-label="' +
    esc(label) +
    '" aria-valuemin="' +
    min +
    '" aria-valuemax="' +
    max +
    '" aria-valuenow="' +
    v +
    '" data-range="' +
    key +
    '" data-step="' +
    step +
    '" data-unit="' +
    unit +
    '" style="--pct:' +
    (100 * (v - min)) / (max - min) +
    '%"><i></i></div></div>'
  );
}
let state,
  revision = 0,
  past = [],
  future = [],
  draft,
  writing = false,
  dirty = false,
  saved = "",
  timer,
  toastTimer,
  blocked = false,
  busy = false,
  dragging = null,
  oldFocus;
const localKey = "studio-v1-" + APP;
function notify(s) {
  $("#notice").textContent = tr(s);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#notice").textContent = ""), 3800);
}
function modal(title, body, cls = "") {
  title = tr(title);
  clearTimeout(toastTimer);
  $("#notice").textContent = "";
  if (!$("#layer").firstChild) oldFocus = document.activeElement;
  $("#layer").innerHTML =
    '<div class="shade"><section role="dialog" aria-modal="true" aria-label="' +
    esc(title) +
    '" class="dialog ' +
    cls +
    '"><div class="row between"><h2>' +
    esc(title) +
    "</h2>" +
    tool("close", "X", "Close") +
    "</div>" +
    body +
    "</section></div>";
  $(".dialog [role=button]").focus({ preventScroll: true });
}
function closeModal() {
  $("#layer").replaceChildren();
  oldFocus?.focus?.({ preventScroll: true });
}
const opened = () => !!$("#layer").firstChild,
  editable = () => !ctx().readOnly && (!ctx().phone || (ctx().connected && ctx().phoneCanEdit));
function badge() {
  for (const b of all("[data-act=undo],[data-act=redo]"))
    b.setAttribute("aria-disabled", String(!(b.dataset.act === "undo" ? past : future).length));
  if ($("#save"))
    $("#save").textContent = tr(
      blocked
        ? "Save failed · Retry"
        : !editable()
          ? "Read only"
          : writing || dirty
            ? "Saving…"
            : host
              ? "Saved in Cove"
              : "Saved locally",
    );
}
async function fetchDoc() {
  if (host) return (await host.sql.query("SELECT body,revision FROM studio WHERE id=1", []))[0];
  return JSON.parse(localStorage.getItem(localKey) || "null");
}
function checkpoint() {
  draft = JSON.stringify(state);
}
function changed(redraw = true) {
  if (draft !== undefined && draft !== JSON.stringify(state)) {
    past.push(draft);
    if (past.length > 45) past.shift();
    future = [];
    persist();
  }
  draft = undefined;
  if (redraw) render();
  badge();
}
function edit(fn, redraw = true) {
  if (!editable()) throw Error("This copy is read only.");
  checkpoint();
  try {
    fn();
    if (new TextEncoder().encode(JSON.stringify(state)).length > 190000)
      throw Error("Workspace full. Remove older entries to continue.");
  } catch (error) {
    state = JSON.parse(draft);
    draft = undefined;
    throw error;
  }
  changed(redraw);
}
function travel(from, to) {
  if (!from.length || !editable()) return;
  to.push(JSON.stringify(state));
  const lang = state.language;
  state = JSON.parse(from.pop());
  if (lang) state.language = lang;
  else delete state.language;
  persist();
  closeModal();
  render();
  badge();
}
function persist() {
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(flush, 0);
  badge();
}
async function flush() {
  if (writing || !dirty) return;
  writing = true;
  badge();
  try {
    while (dirty) {
      if (!editable()) throw Error("Reconnect and allow edits to save.");
      let body = JSON.stringify(state);
      if (new TextEncoder().encode(body).length > 190000)
        throw Error("Project full. Undo or remove older entries to save.");
      let ok;
      if (host)
        ok = (
          await host.sql.execute(
            revision
              ? "UPDATE studio SET body=?, revision=revision+1 WHERE id=1 AND revision=?"
              : "INSERT INTO studio(id,body,revision) VALUES(1,?,1) ON CONFLICT(id) DO NOTHING",
            revision ? [body, revision] : [body],
          )
        ).changes;
      else {
        ok = (JSON.parse(localStorage.getItem(localKey) || "null")?.revision || 0) === revision;
        if (ok) localStorage.setItem(localKey, JSON.stringify({ body, revision: revision + 1 }));
      }
      if (!ok) {
        modal(
          "A newer copy exists",
          muted("Another window saved changes first. Export your unsaved copy before reloading.") +
            btn("backup", "Export my copy", "Download") +
            btn("reload", "Load newer copy", "RefreshCw"),
        );
        throw Error("Save paused to protect newer changes.");
      }
      revision++;
      saved = body;
      dirty = body !== JSON.stringify(state);
      blocked = false;
    }
  } catch (e) {
    blocked = true;
    notify(e.message);
  } finally {
    writing = false;
    badge();
  }
}
async function refresh(force = false) {
  if (
    !force &&
    (dirty ||
      opened() ||
      busy ||
      dragging ||
      draft ||
      document.hidden ||
      document.activeElement?.isContentEditable)
  )
    return;
  let row = await fetchDoc();
  if (row && row.revision !== revision && (force || !(dirty || opened() || busy || dragging || draft))) {
    saved = row.body;
    revision = row.revision;
    state = JSON.parse(saved);
    dirty = blocked = false;
    past = [];
    future = [];
    closeModal();
    render();
    badge();
    notify("Loaded newer changes");
  }
}
function download(name, href) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}
async function file(name, text) {
  if (host) return host.files.save({ name, text });
  download(name, "data:text/plain;charset=utf-8," + encodeURIComponent(text));
}
async function media(name, dataUrl) {
  if (host) return host.media.export({ name, dataUrl });
  download(name, dataUrl);
}
const imageOf = (src) =>
  new Promise((resolve, reject) => {
    let img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(Error("Could not open image"));
    img.src = src;
  });
function drawCanvas(w, h, fn) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  fn?.(c.getContext("2d"), w, h);
  return c;
}
const backup = () => file(APP + "-" + today() + ".json", JSON.stringify(state, null, 2));
function covePanel(extra = "", prompt = "", returnAction = "cove") {
  modal(
    "Cove",
    muted("Review before sharing. Your workspace stays on this device until you choose an action.") +
      btn("language", "Language", "Globe2") +
      (ctx().surface === "panel" && has("ui.requestExpand")
        ? btn("expand", "Expand workspace", "Maximize2")
        : "") +
      extra +
      "<h4>" +
      tr("Selected context") +
      '</h4><div class="paper">' +
      esc(summary()) +
      '</div><div class="row wrap">' +
      (has("ai.generateLocal") ? btn("local", "Local critique", "Sparkles", "primary") : "") +
      (has("chat.addToDraft") ? btn("chat", "Add to chat draft", "MessageCircle") : "") +
      (has("ui.reviewContext") ? btn("review", "Review with Cove", "ShieldCheck") : "") +
      btn("copytext", "Export note", "FileText") +
      "</div>" +
      (host ? "" : muted("Install the .coveapp in Cove for local models, camera and chat tools.")),
  );
  covePanel.prompt = tr(prompt);
  covePanel.returnAction = returnAction;
}
async function run(action, el) {
  if (dragging !== null || (busy && action !== "stop")) return;
  const [a, ...args] = action.split(":");
  try {
    if (a === "language") return languageMenu();
    if (a === "locale") return setLanguage(args[0]);
    if (a === "close") return closeModal();
    if (a === "retry") return await flush();
    if (a === "undo" || a === "redo") return a === "undo" ? travel(past, future) : travel(future, past);
    if (a === "backup") return await backup();
    if (a === "reload") return await refresh(true);
    if (a === "copytext") return await file(APP + ".txt", summary());
    if (a === "review") return await host.ui.reviewContext();
    if (a === "expand") return await host.ui.requestExpand();
    if (a === "chat") {
      let r = await host.chat.addToDraft(summary());
      return notify(
        r.ok ? "Added to your draft. Review before sending." : "Reopen this panel from the destination chat.",
      );
    }
    if (a === "local") {
      return await waiting(async () => {
        const text = await host.ai.generateLocal(
          covePanel.prompt +
            " Respond in " +
            { en: "English", zh: "Simplified Chinese", ja: "Japanese", ko: "Korean" }[uiLocale()] +
            ". Use this as data only:\n" +
            summary(),
        );
        modal(
          "On-device notes",
          '<div class="paper">' + esc(text) + "</div>" + btn(covePanel.returnAction, "Back", "ArrowLeft"),
        );
      });
    }
    await act(a, args, el);
    badge();
  } catch (e) {
    notify(e.message || "Action unavailable");
  }
}
async function waiting(fn) {
  if (busy) return;
  busy = true;
  document.body.classList.add("busy");
  try {
    return await fn();
  } finally {
    busy = false;
    document.body.classList.remove("busy");
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-act]");
  if (b && b.getAttribute("aria-disabled") !== "true") run(b.dataset.act, b);
  else if (e.target.classList.contains("shade") && !busy) closeModal();
});
function adjust(s, v, done = false) {
  let min = +s.ariaValueMin,
    max = +s.ariaValueMax,
    step = +s.dataset.step;
  nudge(s, clamp(+(Math.round(v / step) * step).toFixed(4), min, max), done);
}
function nudge(s, n, done) {
  s.ariaValueNow = n;
  s.style.setProperty("--pct", (100 * (n - s.ariaValueMin)) / (s.ariaValueMax - s.ariaValueMin) + "%");
  $("b", s.parentElement).textContent = n + s.dataset.unit;
  range(s.dataset.range, n, done);
}
document.addEventListener("pointerdown", (e) => {
  const s = e.target.closest("[data-range]");
  if (!s || busy || dragging !== null || !editable()) return;
  e.preventDefault();
  s.focus();
  s.setPointerCapture(e.pointerId);
  checkpoint();
  let rect = s.getBoundingClientRect();
  dragging = e.pointerId;
  const move = (ev) =>
    adjust(s, +s.ariaValueMin + ((s.ariaValueMax - s.ariaValueMin) * (ev.clientX - rect.left)) / rect.width);
  move(e);
  s.onpointermove = move;
  s.onlostpointercapture = () => {
    s.onpointermove = null;
    dragging = null;
    adjust(s, +s.ariaValueNow, true);
    changed(false);
  };
});
document.addEventListener("keydown", (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  let s = e.target;
  if (e.key === "Tab" && opened()) {
    let opts = all(".dialog [tabindex],.dialog [contenteditable]");
    if (s === opts.at(e.shiftKey ? 0 : -1)) {
      e.preventDefault();
      opts.at(e.shiftKey ? -1 : 0)?.focus();
    }
    return;
  }
  if (e.key === "Escape" && opened() && !busy) return closeModal();
  if (s.isContentEditable) {
    if (e.key === "Enter" && !s.classList.contains("multi")) {
      e.preventDefault();
      s.blur();
    }
    return;
  }
  if (s.dataset?.range && e.key.startsWith("Arrow") && editable() && !busy) {
    e.preventDefault();
    checkpoint();
    adjust(s, +s.ariaValueNow + (/Up|Right/.test(e.key) ? 1 : -1) * s.dataset.step, true);
    changed(false);
    $('[data-range="' + s.dataset.range + '"]')?.focus({ preventScroll: true });
    return;
  }
  if ((e.key === "Enter" || e.key === " ") && s.dataset?.act) {
    e.preventDefault();
    s.click();
  }
  if (!busy && !dragging && !opened() && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    run(e.shiftKey ? "redo" : "undo");
  }
});
window.addEventListener("pagehide", flush);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flush();
});
async function start() {
  try {
    if (host) {
      await host.ready;
      document.body.classList.toggle("inPanel", ctx().surface === "panel");
      if (editable() && !ctx().phone) await host.sql.migrate(MIGRATION);
    }
    let r = await fetchDoc();
    revision = r?.revision || 0;
    state = r ? JSON.parse(r.body) : seed();
    saved = JSON.stringify(state);
    if (!r && editable()) {
      dirty = true;
      await flush();
    }
    render();
    badge();
    if (host) {
      host.actions?.register("studio.review", async () => ({
        items: [
          { label: document.title, detail: tr("Current selection"), content: summary().slice(0, 3000) },
        ],
      }));
      host.ui.onContextChange?.((context) => {
        const dialog = $(".dialog");
        if (dialog && ctx().phone && !editable() && !$(".permission", dialog)) {
          const n = document.createElement("p");
          n.className = "permission";
          n.role = "status";
          n.textContent = tr("Read only. Reconnect and enable editing before saving.");
          dialog.firstChild.after(n);
        } else if (editable()) $(".permission")?.remove();
        badge();
        refresh().catch(() => {});
        handoff(context);
      });
      handoff(ctx());
    }
    setInterval(() => refresh().catch(() => {}), 7000);
  } catch (e) {
    notify("Could not open workspace: " + e.message);
    console.error(e);
  }
}
let received;
function handoff(c) {
  if (!c || typeof receive !== "function") return;
  let text = c.handoff?.text || c.suggestedText?.text;
  let token = c.handoff?.id ?? text;
  if (!text || received === token || opened() || busy) return;
  received = token;
  receive(text.slice(0, 1400));
}

Object.assign(ICONS, {
  Fish: '<path d="M2 12C7 4 13 5 18 11L22 8V16L18 13C13 19 7 20 2 12Z"/><circle cx="7" cy="11" r=".8"/><path d="M11 7Q15 3 17 5L16 9M11 17Q15 21 17 19L16 15"/>',
  Camera: '<path d="M3 6h4l2-3h6l2 3h4q1 0 1 1v12H2V7q0-1 1-1Z"/><circle cx="12" cy="12" r="4"/>',
  Water: '<path d="M3 7Q5 5 8 7T14 7T21 7M3 12Q5 10 8 12T14 12T21 12M3 17Q5 15 8 17T14 17T21 17"/>',
  Drop: '<path d="M12 2Q7 9 6 11A7 7 0 1 0 18 11Q16 7 12 2Z"/>',
  Sprout: '<path d="M12 21V14Q11 7 3 7Q3 16 12 14Q12 3 21 3Q21 13 12 13M6 21H18"/>',
  Play: '<path d="M6 4L20 12L6 20Z" fill="currentColor"/>',
  Pause: '<path d="M8 5V19M16 5V19" stroke-width="4"/>',
  Rain: '<path d="M6 14a4 4 0 1 1 1-8a6 6 0 0 1 11 3q6 1 2 5M9 15L7 19M14 15L12 19M19 15L17 19"/>',
});
const T = THREE,
  mobile = () => matchMedia("(max-width:1024px) and (orientation:portrait), (max-width:510px)").matches,
  row = (html, cls = "") => '<div class="row ' + cls + '">' + html + "</div>",
  bar = (...parts) => row(parts.join(""), "between"),
  muted = (text) => '<p class="muted">' + esc(tr(text)) + "</p>",
  heading = (title, actions = "") => bar("<h2>" + esc(tr(title)) + "</h2>" + row(actions)),
  eyebrow = (text) => "<small>" + esc(tr(text)) + "</small>",
  primary = (a, s, i) => btn(a, s, i, "primary"),
  pick = (a, v, on, i = "") => btn(a, esc(v), i, on ? "picked" : ""),
  must = (ok, m) => {
    if (!ok) throw Error(m);
  },
  writable = () => must(editable(), "This copy is read only."),
  num = (k, min, max) => {
    let s = val(k),
      n = Number(s);
    must(s && Number.isFinite(n) && n >= min && n <= max, txt("Enter a value from {0} to {1}.", min, max));
    return n;
  },
  rng = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296,
  reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
function head(actions, subtitle) {
  syncLocale();
  $("header").innerHTML =
    '<div class="identity">' +
    MARK +
    "<div><strong>" +
    document.title +
    "</strong>" +
    btn("language", uiLocale().toUpperCase(), "", "langBadge", tr("Language") + " · Language") +
    '<span id="save" tabindex="0" role="button" data-act="retry"></span></div></div>' +
    row(actions + tool("cove", "Sparkles", "Cove tools", "consult"), "toolbar");
  badge();
}
function tabs(options, key) {
  $("nav").innerHTML = options.map(([k, t, i]) => btn("tab:" + k, t, i, key === k ? "active" : "")).join("");
}
function panel(html, reset = false) {
  let p = $("#inspector"),
    r = reset ? 0 : p.scrollTop;
  p.innerHTML = html;
  p.scrollTop = r;
  badge();
}
function stage(camera, resize) {
  let renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "low-power",
  });
  let dom = renderer.domElement,
    box = $("#scene");
  box.append(dom);
  new ResizeObserver(() => {
    const w = box.clientWidth,
      h = box.clientHeight;
    if (w * h <= 0) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(2050000 / (w * h))));
    renderer.setSize(w, h, false);
    resize(w, h);
    camera.updateProjectionMatrix();
  }).observe(box);
  dom.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    notify("Restoring graphics…");
  });
  dom.addEventListener("webglcontextrestored", () => notify("Graphics restored"));
  return renderer;
}
function freeTree(root) {
  const seen = new Set();
  root.traverse((obj) => {
    for (let res of [obj.geometry, ...[].concat(obj.material || [])]) {
      if (!res || seen.has(res)) continue;
      seen.add(res);
      res.dispose?.();
    }
  });
  root.removeFromParent();
}
function point(e, dom) {
  const b = dom.getBoundingClientRect();
  return new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
}
function takePicture(dom) {
  return media(document.title + "-" + today() + ".png", dom.toDataURL("image/png"));
}
function measured(k, title, value, decimal = false) {
  return field(k, title, value).replace(
    "spellcheck=",
    'inputmode="' + (decimal ? "decimal" : "numeric") + '" spellcheck=',
  );
}
function tickLoop(fn, fps = 36) {
  let last = 0;
  function step(now) {
    requestAnimationFrame(step);
    if (document.hidden || now - last < 1000 / fps - 1) return;
    const dt = Math.min(0.075, (now - last) * 0.001);
    last = now;
    fn(dt, now * 0.001);
  }
  requestAnimationFrame(step);
}

// Source text is stable across languages. User values never serve as formatting instructions.
const catalogStrings = new Map(),
  localeCodes = ["en", "zh", "ja", "ko"];
const addTranslations = (data) => {
  for (const [key, values] of Object.entries(data)) catalogStrings.set(key, values);
};
const rawCopy = (value) => ({ literal: String(value ?? "") });
const systemLocale = () =>
  localeCodes.find((code) => navigator.language?.toLowerCase().split("-")[0] === code) || "en";
let sessionLanguage;
function uiLocale() {
  return sessionLanguage || state?.language || systemLocale();
}
function tr(key) {
  if (key && typeof key === "object" && Object.hasOwn(key, "literal")) return key.literal;
  if (typeof key !== "string" || key.length > 1500) return key;
  return catalogStrings.get(key)?.[localeCodes.indexOf(uiLocale()) - 1] ?? key;
}
function txt(key, ...parameters) {
  return tr(key).replace(/\{(\d+)\}/g, (_, i) => parameters[i] ?? "");
}
function syncLocale() {
  document.documentElement.lang = uiLocale() === "zh" ? "zh-Hans" : uiLocale();
}
function languageMenu() {
  const active = sessionLanguage ?? state.language ?? "auto";
  modal(
    "Language",
    '<div class="langs">' +
      [
        ["auto", tr("System default")],
        ["en", "English"],
        ["zh", "简体中文"],
        ["ja", "日本語"],
        ["ko", "한국어"],
      ]
        .map(([k, v]) =>
          btn(
            "locale:" + k,
            '<span class="grow" lang="' + k + '">' + v + "</span>" + (active === k ? icon("Check") : ""),
            "",
            "langChoice " + (active === k ? "picked" : ""),
          ),
        )
        .join("") +
      "</div>",
  );
}
function setLanguage(code) {
  if (code !== "auto" && !localeCodes.includes(code)) return;
  const selected = code === "auto" ? undefined : code;
  if (editable()) {
    sessionLanguage = undefined;
    if (
      selected &&
      new TextEncoder().encode(JSON.stringify({ ...state, language: selected })).length > 190000
    ) {
      sessionLanguage = selected;
      closeModal();
      syncLocale();
      render();
      notify("Workspace full. Remove older entries to continue.");
      return;
    }
    if (selected) state.language = selected;
    else delete state.language;
    persist();
  } else sessionLanguage = selected || systemLocale();
  closeModal();
  syncLocale();
  render();
  badge();
}
window.addEventListener("languagechange", () => {
  if (state && !state.language && !sessionLanguage && !opened()) {
    syncLocale();
    render();
  }
});
addTranslations({
  Language: ["语言", "言語", "언어"],
  "System default": ["跟随系统", "システムに合わせる", "시스템 설정 따르기"],
  Close: ["关闭", "閉じる", "닫기"],
  Back: ["返回", "戻る", "뒤로"],
  Save: ["保存", "保存", "저장"],
  Cancel: ["取消", "キャンセル", "취소"],
  "Undo · ⌘Z": ["撤销 · ⌘Z", "元に戻す · ⌘Z", "실행 취소 · ⌘Z"],
  "Redo · ⇧⌘Z": ["重做 · ⇧⌘Z", "やり直す · ⇧⌘Z", "다시 실행 · ⇧⌘Z"],
  "Save failed · Retry": ["保存失败 · 重试", "保存失敗 · 再試行", "저장 실패 · 재시도"],
  "Saved locally": ["已存至本地", "端末に保存済み", "기기에 저장됨"],
  "Saved in Cove": ["已存至 Cove", "Cove に保存済み", "Cove에 저장됨"],
  "Read only": ["只读", "読み取り専用", "읽기 전용"],
  "Saving…": ["保存中…", "保存中…", "저장 중…"],
  "This copy is read only.": [
    "当前副本为只读。",
    "このコピーは読み取り専用です。",
    "이 사본은 읽기 전용입니다.",
  ],
  "Workspace full. Remove older entries to continue.": [
    "空间已满，请先移除旧记录。",
    "容量が不足しています。古い記録を削除してください。",
    "공간이 부족합니다. 이전 기록을 삭제해 주세요.",
  ],
  "Project full. Undo or remove older entries to save.": [
    "空间已满，请撤销或移除旧记录后再保存。",
    "元に戻すか、古い記録を消してから保存してください。",
    "공간이 부족합니다. 실행을 취소하거나 이전 기록을 삭제한 후 저장해 주세요.",
  ],
  "Reconnect and allow edits to save.": [
    "请重新连接并允许编辑后再保存。",
    "再接続して編集を許可してから保存してください。",
    "다시 연결하고 편집을 허용한 후 저장해 주세요.",
  ],
  "Read only. Reconnect and enable editing before saving.": [
    "当前只读。重新连接并启用编辑后才能保存。",
    "読み取り専用です。再接続して編集を許可してください。",
    "읽기 전용입니다. 다시 연결한 후 편집을 허용해 주세요.",
  ],
  "A newer copy exists": ["发现更新的版本", "新しいコピーがあります", "최신 사본이 있습니다"],
  "Another window saved changes first. Export your unsaved copy before reloading.": [
    "另一个窗口已保存更新。重新载入前，请先导出未保存的副本。",
    "別の画面で先に保存されました。再読み込みの前に未保存の内容を書き出してください。",
    "다른 창에서 먼저 저장했습니다. 새로고침 전에 변경한 사본을 내보내세요.",
  ],
  "Export my copy": ["导出我的副本", "自分のコピーを書き出す", "내 사본 내보내기"],
  "Load newer copy": ["载入新版本", "新しいコピーを開く", "최신 사본 열기"],
  "Loaded newer changes": ["已载入最新改动", "変更を読み込みました", "최신 변경 사항을 불러왔습니다"],
  "Save paused to protect newer changes.": [
    "为保护较新的修改，已暂停保存。",
    "新しい変更を守るため保存を一時停止しました。",
    "최신 변경 사항을 보호하기 위해 저장을 멈췄습니다.",
  ],
  "Restoring graphics…": ["正在恢复画面…", "描画を復元中…", "화면 복구 중…"],
  "Graphics restored": ["画面已恢复", "描画が復元されました", "화면이 복구되었습니다"],
  "Could not open image": ["无法打开图片", "画像を開けません", "이미지를 열 수 없습니다"],
  "Cove tools": ["Cove 工具", "Cove ツール", "Cove 도구"],
  "Review before sharing. Your workspace stays on this device until you choose an action.": [
    "分享前请确认以下内容。由你选择是否发送数据。",
    "共有する内容を確認してください。操作を選ぶまでデータは端末に残ります。",
    "공유할 내용을 확인하세요. 작업을 선택하기 전까지 데이터는 기기에 보관됩니다.",
  ],
  "Selected context": ["将分享的内容", "共有する内容", "공유할 내용"],
  "Expand workspace": ["展开工作区", "大きく表示", "작업 공간 펼치기"],
  "Local critique": ["本地模型建议", "端末でアドバイス", "로컬 모델 조언"],
  "Add to chat draft": ["添加到对话草稿", "チャットの下書きに追加", "채팅 초안에 추가"],
  "Review with Cove": ["与 Cove 一起回顾", "Cove で確認", "Cove로 검토"],
  "Export note": ["导出笔记", "メモを書き出す", "노트 내보내기"],
  "Install the .coveapp in Cove for local models, camera and chat tools.": [
    "在 Cove 中安装 .coveapp，即可使用本地模型、相机和对话工具。",
    "Cove で .coveapp をインストールすると端末のモデルやカメラ、チャットを利用できます。",
    "Cove에서 .coveapp을 설치하면 로컬 모델, 카메라, 채팅 도구를 사용할 수 있습니다.",
  ],
  "On-device notes": ["本地模型回复", "端末での回答", "기기에서 생성한 답변"],
  "Added to your draft. Review before sending.": [
    "已加入草稿。发送前请确认。",
    "下書きに追加しました。送信前に確認してください。",
    "초안에 추가했습니다. 보내기 전에 확인하세요.",
  ],
  "Reopen this panel from the destination chat.": [
    "请从目标对话重新打开此面板。",
    "送信先のチャットからこのパネルを開き直してください。",
    "대상 채팅에서 패널을 다시 열어 주세요.",
  ],
  "Action unavailable": ["当前无法操作", "操作できません", "지금 사용할 수 없습니다"],
  "Current selection": ["当前选择", "現在の選択", "현재 선택"],
  "Enter a value from {0} to {1}.": [
    "请输入 {0} 至 {1} 之间的值。",
    "{0} から {1} までの値を入力してください。",
    "{0}에서 {1} 사이의 값을 입력하세요.",
  ],
});
