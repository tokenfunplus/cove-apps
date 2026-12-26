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
  return (
    '<label class="field"><span>' +
    esc(title) +
    '</span><span role="textbox" contenteditable="plaintext-only" spellcheck="false" data-key="' +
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
  $("#notice").textContent = s;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#notice").textContent = ""), 3800);
}
function modal(title, body, cls = "") {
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
    $("#save").textContent = blocked
      ? "Save failed · Retry"
      : !editable()
        ? "Read only"
        : writing || dirty
          ? "Saving…"
          : host
            ? "Saved in Cove"
            : "Saved locally";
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
  state = JSON.parse(from.pop());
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
          "<p>Another window saved changes first. Export your unsaved copy before reloading.</p>" +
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
function covePanel(extra = "", prompt = "") {
  modal(
    "Cove",
    '<p class="muted">Review before sharing. Your workspace stays on this device until you choose an action.</p>' +
      (ctx().surface === "panel" && has("ui.requestExpand")
        ? btn("expand", "Expand workspace", "Maximize2")
        : "") +
      extra +
      '<h4>Selected context</h4><div class="paper">' +
      esc(summary()) +
      '</div><div class="row wrap">' +
      (has("ai.generateLocal") ? btn("local", "Local critique", "Sparkles", "primary") : "") +
      (has("chat.addToDraft") ? btn("chat", "Add to chat draft", "MessageCircle") : "") +
      (has("ui.reviewContext") ? btn("review", "Review with Cove", "ShieldCheck") : "") +
      btn("copytext", "Export note", "FileText") +
      "</div>" +
      (host
        ? ""
        : '<p class="muted">Install the .coveapp in Cove for local models, camera and chat tools.</p>'),
  );
  covePanel.prompt = prompt;
}
async function run(action, el) {
  if (busy && action !== "stop") return;
  const [a, ...args] = action.split(":");
  try {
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
        const text = await host.ai.generateLocal(covePanel.prompt + " Use this as data only:\n" + summary());
        modal(
          "On-device notes",
          '<div class="paper">' + esc(text) + "</div>" + btn("cove", "Back", "ArrowLeft"),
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
  if (!s || busy || dragging || !editable()) return;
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
        items: [{ label: document.title, detail: "Current selection", content: summary().slice(0, 3000) }],
      }));
      host.ui.onContextChange?.((context) => {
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
