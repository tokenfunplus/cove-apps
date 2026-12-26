"use strict";
const APP="pitstop", MIGRATION=[[{"sql":"CREATE TABLE studio(id INTEGER PRIMARY KEY, body TEXT NOT NULL, revision INTEGER NOT NULL)","params":[]}]];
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

const T = THREE,
  PI = Math.PI,
  TAU = 2 * PI,
  V = (...v) => new T.Vector3(...v),
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function random(seed = 31) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function mat(color, props) {
  return new T.MeshStandardMaterial({ color, ...props });
}
function mesh(parent, geo, material, x = 0, y = 0, z = 0) {
  let m = new T.Mesh(geo, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function tube(parent, points, r, material) {
  return mesh(
    parent,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((v) => V(...v))),
      Math.max(16, points.length * 3),
      r,
      12,
      false,
    ),
    material,
  );
}
function tex(c, repeat = false) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
function contact(parent, w, d, y, opacity = 0.45, x = 0, z = 0) {
  const texture = tex(
    drawCanvas(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#24190eff");
      g.addColorStop(0.44, "#24190e99");
      g.addColorStop(0.82, "#24190e14");
      g.addColorStop(1, "#24190e00");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
  );
  let m = mesh(
    parent,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map: texture, transparent: true, opacity, depthWrite: false }),
    x,
    y,
    z,
  );
  m.rotation.x = -PI / 2;
  return m;
}
function clearGroup(g) {
  let geometries = new Set(),
    materials = new Set();
  g.traverse((m) => {
    if (m.geometry) geometries.add(m.geometry);
    if (m.material) for (let a of [].concat(m.material)) materials.add(a);
  });
  g.clear();
  geometries.forEach((g) => g.dispose());
  for (let m of materials) {
    for (let t of Object.values(m)) if (t?.isTexture && !t.userData.retain) t.dispose();
    m.dispose();
  }
}
function studio(container, options = {}) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 8000),
    root = group(scene),
    canvas = renderer.domElement;
  container.prepend(canvas);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const sky = tex(
    drawCanvas(1024, 512, (c, w, h) => {
      let g = c.createLinearGradient(0, 0, 0, h);
      ["#fffafa", "#cbc5bf", "#726959", "#f8eee5"].forEach((v, i) => g.addColorStop(i / 3, v));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let x of [32, 330, 590, 800]) {
        c.fillStyle = "#25282b";
        c.fillRect(x - 40, 150, 130, 185);
        c.fillStyle = "#fff";
        c.fillRect(x, 114, 40, 174);
        c.fillRect(x + 44, 114, 10, 174);
      }
    }),
  );
  sky.mapping = T.EquirectangularReflectionMapping;
  scene.environment = sky;
  scene.environmentIntensity = options.env ?? 0.67;
  const hemi = new T.HemisphereLight(0xfff9ed, 0xe0c7b9, options.hemi ?? 1.03);
  scene.add(hemi);
  function light(x, y, z, intensity, color) {
    let l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  }
  let key = light(-4, 6, 5, options.key ?? 2.02, 0xfff8ef),
    rim = light(4, 4, -5, options.rim ?? 1.6, 0xf3f8ff);
  let view = {
    root,
    scene,
    camera,
    renderer,
    canvas,
    key,
    rim,
    hemi,
    yaw: options.yaw ?? 0.45,
    pitch: options.pitch ?? 0.28,
    zoom: 1,
    target: V(),
    w: 5,
    h: 5,
    paint,
    size,
  };
  function paint() {
    let ratio = canvas.clientWidth / Math.max(1, canvas.clientHeight),
      h = Math.max(view.h, view.w / ratio) / 2 / view.zoom;
    view.beforePaint?.(2 * h);
    Object.assign(camera, { left: -ratio * h, right: ratio * h, top: h, bottom: -h });
    let { yaw: a, pitch: b } = view;
    camera.position
      .set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
      .multiplyScalar(3200)
      .add(view.target);
    camera.lookAt(view.target);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    view.onPaint?.();
  }
  function size() {
    if (!container.clientWidth) return;
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    paint();
  }
  view.observer = new ResizeObserver(size);
  view.observer.observe(container);
  view.orbit = (fn) => {
    canvas.onpointerdown = (e) => {
      if (e.button || !e.isPrimary) return;
      let x = e.clientX,
        y = e.clientY,
        a = view.yaw,
        b = view.pitch;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      canvas.onpointermove = (m) => {
        view.yaw = a - (m.clientX - x) * 0.009;
        view.pitch = clamp(b + (m.clientY - y) * 0.008, 0.03, 1.52);
        paint();
      };
      canvas.onlostpointercapture = (ev) => {
        canvas.onpointermove = null;
        canvas.style.cursor = "grab";
        if (Math.hypot(ev.clientX - x, ev.clientY - y) < 5) fn?.(e);
      };
    };
    canvas.style.cursor = "grab";
  };
  return view;
}
function project(view, point) {
  let p = point.clone().project(view.camera);
  return [((p.x + 1) / 2) * view.canvas.clientWidth, ((1 - p.y) / 2) * view.canvas.clientHeight];
}
function tween(duration, fn) {
  return new Promise((done) => {
    let start = performance.now();
    function frame(t) {
      let k = reduced ? 1 : clamp((t - start) / duration, 0, 1);
      fn(k * k * (3 - 2 * k));
      if (k < 1) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  });
}
function box(g, material, x, y, z, w, h, d, r = 0, detail = 10) {
  let geo = new T.BoxGeometry(w, h, d, ...(r ? [detail, 10, 10] : [1, 1, 1]));
  if (r) {
    let p = geo.attributes.position,
      n = geo.attributes.normal;
    r = Math.min(r, w * 0.499, h * 0.499, d * 0.499);
    let bound = V(w / 2 - r, h / 2 - r, d / 2 - r);
    for (let i = 0; i < p.count; i++) {
      let v = V().fromBufferAttribute(p, i),
        b = v.clone().clamp(bound.clone().negate(), bound),
        a = v.sub(b).normalize();
      b.addScaledVector(a, r);
      p.setXYZ(i, b.x, b.y, b.z);
      n.setXYZ(i, a.x, a.y, a.z);
    }
  }
  return mesh(g, geo, material, x, y, z);
}
// Linear HDR softboxes create distinct specular bands without baking them into surface maps.
function softboxes(v, warm = false) {
  const w = 512,
    h = 256,
    f = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        b = y / h;
      let z = 0.035 + 0.35 * Math.max(0, (b - 0.4) * 1.75);
      for (let [cx, cy, dx, dy, power] of [
        [0.15, 0.59, 0.051, 0.1, 2],
        [0.176, 0.59, 0.009, 0.1, 3],
        [0.355, 0.62, 0.014, 0.128, 5],
        [0.592, 0.69, 0.09, 0.02, 3],
        [0.73, 0.62, 0.051, 0.102, 4],
        [0.791, 0.62, 0.006, 0.106, 3],
        [0.936, 0.55, 0.024, 0.067, 1.7],
        [0.36, 0.87, 0.45, 0.023, 1.6],
      ]) {
        let d = Math.max(Math.abs(u - cx) / dx, Math.abs(b - cy) / dy);
        if (d <= 1) z += power * (1 - 0.22 * d);
      }
      f.set([z * (warm ? 1.045 : 0.95), z, z * (warm ? 0.885 : 1.09), 1], (y * w + x) * 4);
    }
  const env = new T.DataTexture(f, w, h, T.RGBAFormat, T.FloatType);
  env.mapping = T.EquirectangularReflectionMapping;
  env.needsUpdate = true;
  v.scene.environment?.dispose();
  v.scene.environment = env;
}
function opticalZoom(v, reset = () => {}) {
  const c = v.canvas;
  c.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      v.zoom = clamp(v.zoom * Math.exp(-e.deltaY * 0.008), 0.68, 2.35);
      v.paint();
      reset();
    },
    { passive: false },
  );
  c.addEventListener("dblclick", () => {
    v.zoom = v.zoom > 1 ? 1 : 1.42;
    v.paint();
    reset();
  });
  c.tabIndex = 0;
  c.setAttribute("aria-label", "3D view. Arrow keys to orbit, plus and minus to zoom, zero to fit.");
  c.addEventListener("keydown", (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") v.yaw += e.key === "ArrowRight" ? 0.15 : -0.15;
      else v.pitch = clamp(v.pitch + (e.key === "ArrowUp" ? 0.1 : -0.1), 0, 1.52);
    } else if (["+", "=", "-", "0"].includes(e.key))
      v.zoom = e.key === "0" ? 1 : clamp(v.zoom * (e.key === "-" ? 0.9 : 1.1), 0.68, 2.35);
    else return;
    v.paint();
    reset();
  });
}
function shadows(v, radius, centerY = 0, bias = 0.1) {
  v.renderer.shadowMap.enabled = true;
  v.renderer.shadowMap.type = T.PCFSoftShadowMap;
  const key = v.key;
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.bias = -0.00018;
  key.shadow.normalBias = bias;
  key.position.normalize().multiplyScalar(radius * 4);
  key.target.position.y = centerY;
  v.scene.add(key.target);
  Object.assign(key.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    near: radius * 0.2,
    far: radius * 8,
  });
  key.shadow.camera.updateProjectionMatrix();
}

// Use the same compact surface for paired phones and small Cove panels.
const compact = matchMedia("(max-width:740px), (max-width:990px) and (max-height:520px)");
const phoneView = () => compact.matches;
function visualBounds() {
  const v = window.visualViewport,
    root = document.documentElement;
  root.style.setProperty("--visual-height", (v?.height || innerHeight) + "px");
  root.style.setProperty("--visual-y", (v?.offsetTop || 0) + "px");
  if (opened() && document.activeElement?.isContentEditable && phoneView())
    requestAnimationFrame(() => {
      if (!document.activeElement?.isContentEditable) return;
      let f = document.activeElement,
        r = f.getBoundingClientRect(),
        d = $(".dialog");
      if (!d) return;
      let b = d.getBoundingClientRect();
      if (r.bottom > b.bottom - 70) d.scrollTop += r.bottom - b.bottom + 70;
      else if (r.top < b.top + 70) d.scrollTop += r.top - b.top - 70;
    });
}
visualBounds();
for (let event of ["resize", "scroll"]) window.visualViewport?.addEventListener(event, visualBounds);
window.addEventListener("resize", visualBounds);
if ($("#layer"))
  new MutationObserver(() => {
    const visible = opened();
    for (let el of [$("#app"), $("#top")]) el.inert = visible;
    document.body.classList.toggle("hasSheet", visible);
    if (!visible) {
      if (document.activeElement === document.body && oldFocus?.isConnected)
        oldFocus.focus({ preventScroll: true });
      return;
    }
    let inputs = all(".dialog [data-key]");
    inputs.forEach((el, i) => {
      const key = el.dataset.key;
      el.setAttribute("aria-label", el.previousElementSibling?.textContent || key);
      el.setAttribute("aria-multiline", String(el.classList.contains("multi")));
      el.inputMode = /^(km|price|cost|qty|budget|kerf)$/.test(key)
        ? "decimal"
        : /^(r\d+|h|d|w|t|stockW|stockH)$/.test(key)
          ? "numeric"
          : "text";
      if (!el.classList.contains("multi")) el.enterKeyHint = i === inputs.length - 1 ? "done" : "next";
    });
    visualBounds();
  }).observe($("#layer"), { childList: true });
document.addEventListener("focusin", () => {
  if (phoneView() && opened()) visualBounds();
});
document.addEventListener(
  "keydown",
  (e) => {
    if (
      !phoneView() ||
      !e.target.isContentEditable ||
      e.key !== "Enter" ||
      e.isComposing ||
      e.target.classList.contains("multi")
    )
      return;
    const fields = all(".dialog [data-key]"),
      i = fields.indexOf(e.target);
    if (i < 0) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (fields[i + 1]) fields[i + 1].focus();
    else e.target.blur();
  },
  true,
);
// A vertical scroll that starts over a slider must not move its thumb.
document.addEventListener(
  "pointerdown",
  (e) => {
    let s = e.target.closest("[data-range]");
    if (!s || e.pointerType !== "touch") return;
    e.stopImmediatePropagation();
    if (
      !e.isPrimary ||
      busy ||
      dragging ||
      (!editable() && !["spread", "explode", "brushSize"].includes(s.dataset.range))
    )
      return;
    let rect = s.getBoundingClientRect(),
      down = e.clientX,
      y = e.clientY,
      sliding = false,
      skip = false,
      old = +s.ariaValueNow;
    s.setPointerCapture(e.pointerId);
    dragging = e.pointerId;
    function adjustAt(x) {
      if (!sliding) {
        sliding = true;
        checkpoint();
      }
      adjust(s, +s.ariaValueMin + ((s.ariaValueMax - s.ariaValueMin) * (x - rect.left)) / rect.width);
    }
    function move(m) {
      if (skip || m.pointerId !== e.pointerId) return;
      let dx = Math.abs(m.clientX - down),
        dy = Math.abs(m.clientY - y);
      if (!sliding && dy > 5 && dy > dx) {
        skip = true;
        return;
      }
      if (dx > 4 || sliding) adjustAt(m.clientX);
    }
    function finish(m) {
      if (m.pointerId !== e.pointerId) return;
      s.removeEventListener("pointermove", move);
      for (let t of ["pointerup", "pointercancel", "lostpointercapture"]) s.removeEventListener(t, finish);
      dragging = null;
      if (m.type === "pointerup" && !skip) adjustAt(m.clientX);
      if (sliding) {
        adjust(s, m.type === "pointerup" ? +s.ariaValueNow : old, true);
        changed(false);
      }
    }
    s.addEventListener("pointermove", move);
    for (let t of ["pointerup", "pointercancel", "lostpointercapture"]) s.addEventListener(t, finish);
  },
  true,
);
// Keep a pinch local to the model. Suppress the normal single-finger action
// until every contact is up, including the second finger on a stationary pinch.
function touchCamera(v, cancelEdit) {
  const c = v.canvas,
    points = new Map();
  let pinch = null,
    dragged = false,
    first = null;
  const spacing = () => {
    const [a, b] = [...points.values()];
    return Math.max(4, Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY));
  };
  function handle(e) {
    if (e.pointerType !== "touch") return;
    if (e.type === "pointerdown") {
      if (busy || dragging) {
        e.stopImmediatePropagation();
        return;
      }
      points.set(e.pointerId, e);
      c.setPointerCapture(e.pointerId);
      if (points.size === 1) {
        first = e;
        dragged = false;
      } else if (!pinch) {
        c.onpointermove = c.onlostpointercapture = null;
        cancelEdit?.();
        pinch = { dist: spacing(), zoom: v.zoom };
      }
    } else if (!points.has(e.pointerId)) return;
    if (e.type === "pointermove") {
      points.set(e.pointerId, e);
      if (first && Math.hypot(e.clientX - first.clientX, e.clientY - first.clientY) > 6) dragged = true;
      if (pinch && points.size === 2) {
        v.zoom = clamp((pinch.zoom * spacing()) / pinch.dist, 0.72, 2.4);
        v.paint();
      }
    }
    if (pinch) e.stopImmediatePropagation();
    if (e.type === "pointerup" || e.type === "pointercancel" || e.type === "lostpointercapture") {
      points.delete(e.pointerId);
      if (!pinch && e.type === "pointercancel") {
        c.onpointermove = c.onlostpointercapture = null;
        cancelEdit?.();
      }
      if (!points.size) {
        first = null;
        pinch = null;
        c.style.cursor = "grab";
      }
    }
  }
  for (let k of ["pointerdown", "pointermove", "pointerup", "pointercancel", "lostpointercapture"])
    c.addEventListener(k, handle, true);
  // A tap after a drag should never open a model part.
  c.addEventListener(
    "lostpointercapture",
    (e) => {
      if (dragged && e.pointerType === "touch" && !cancelEdit) {
        c.onlostpointercapture = null;
        c.onpointermove = null;
      }
    },
    true,
  );
}
function handsetStatus() {
  if (!$("#save")) return;
  let s = $("#save");
  const attention = blocked || !editable();
  s.classList.toggle("attention", attention);
  if (attention) {
    s.title = s.textContent;
    s.setAttribute("aria-label", s.textContent);
  } else {
    s.removeAttribute("title");
    s.removeAttribute("aria-label");
  }
}
new MutationObserver(handsetStatus).observe($("#top"), { childList: true, subtree: true });
