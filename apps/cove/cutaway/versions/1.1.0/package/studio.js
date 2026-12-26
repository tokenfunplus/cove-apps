"use strict";
Object.assign(ICONS, {
  Sound: '<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14"/>',
  Mute: '<path d="M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5"/>',
  Eye: '<path d="M2 12Q12-4 22 12Q12 28 2 12"/><circle cx="12" cy="12" r="3.2"/>',
  Bulb: '<path d="M9 18v-1q0-1-2-3a7 7 0 1 1 10 0q-2 2-2 3v1zM10 21h4"/>',
  Puzzles:
    '<path d="M9 3H4a1 1 0 0 0-1 1v5q6-2 6 2.5T3 14v6a1 1 0 0 0 1 1h5q-2-6 2.5-6t2.5 6h5a1 1 0 0 0 1-1v-6q-5 2-5-2t5-2V4a1 1 0 0 0-1-1h-5q2 6-2.5 6T9 3Z"/>',
  Photo:
    '<rect x="2" y="5" width="20" height="16" rx="3"/><path d="m7 5 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>',
  Frame:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 17 6-6 3 3 3-4 5 6"/><circle cx="7" cy="8" r="1"/>',
  Cove: '<path fill="currentColor" stroke="none" d="M2 13.5C-.5 5.6 9-1 17.1 3c4.8 2.2 4.1 7.6.2 7.3-1.6-.1-3.5-2.7-6.1-1.3-2.2 1.1-2.4 3.2-2 5Q5 9.7 2 13.5Zm1.2 2.2q2.7-4.2 7-.7 3.3 2.7 6.6-.6c4.2-3.3 7 1.3 2.9 5-4.2 4.1-14.5 4-16.5-3.7"/>',
});
const icon = (k, s = 19) =>
  k
    ? '<svg width="' +
      s +
      '" height="' +
      s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">' +
      ICONS[k] +
      "</svg>"
    : "";
const control = (act, label, body, cls = "", off = false) =>
  '<span role="button" class="btn ' +
  cls +
  '" tabindex="' +
  (off ? -1 : 0) +
  '" data-act="' +
  act +
  '" title="' +
  esc(label) +
  '" aria-label="' +
  esc(label) +
  '"' +
  (off ? ' aria-disabled="true"' : "") +
  ">" +
  body +
  "</span>";
const btn = (a, k, s, c = "", off = false) => control(a, T(k), icon(s) + "<span>" + esc(T(k)) + "</span>", c, off);
const tool = (a, k, s, on = false, off = false) =>
  control(a, T(k), icon(s, 20), "tool" + (on ? " active" : ""), off);
const face = $("#board"),
  drawer = $("#drawer"),
  glass = $("#window"),
  lift = $("#lift"),
  boardBox = $("#frame");
const quiet = matchMedia("(prefers-reduced-motion:reduce)");
let model,
  selection = 0,
  drag = null,
  filter = "all",
  page = 0,
  order = [],
  historyBack = [],
  historyNext = [],
  focus = false,
  zoom = 1,
  panX = 0,
  panY = 0,
  noteTimer,
  master = 0;
let view = {};
const version = () => data.current;
const ready = () => !!model && model.key === version();
const hasModal = () => !!$("#layer").firstChild;
const chooseOne = () => model.pieces[selection];
const remaining = () => order.filter((id) => !active().placed.includes(id));
const visible = () => remaining().filter((id) => filter === "all" || model.pieces[id][filter]);
function motion(el, keyframes, ms = 320) {
  if (el && !quiet.matches) return el.animate(keyframes, { duration: ms, easing: "cubic-bezier(.22,.74,.32,1)" });
}
function mix(arr, rand = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function setFocus(on) {
  focus = on;
  document.body.classList.toggle("focus", focus);
  chromeBar();
  size();
}
function chromeBar() {
  const p = active(),
    num = p.placed.length,
    total = count(p),
    ratio = num / total;
  const text = T("progress", { a: num, b: total });
  document.documentElement.lang = currentLanguage();
  document.body.dataset.frame = data.frame;
  document.body.dataset.light = data.light || "day";
  $("#top").innerHTML =
    '<div class="word"><img alt="" src="' +
    MARK +
    '">Cutaway<i id="saveMark" role="status"></i></div><div class="nav">' +
    painted("library", "library", "navlink") +
    btn("make", "create", "Plus", "navlink major") +
    '<i class="rule"></i>' +
    lampControl() +
    tool("sound", "sound", data.sound ? "Sound" : "Mute") +
    tool("prefs", "prefs", "Settings2") +
    tool("cove", "cove", "Cove") +
    "</div>";
  $("#edition").innerHTML =
    '<div class="workName">' +
    (typeof p.art === "number"
      ? '<span aria-hidden="true" class="indexTab">' + digits(p.art + 1) + "</span>"
      : "") +
    control("library", T("library"), "<h1>" + esc(title(p.art)) + "</h1>" + icon("ChevronDown", 17), "title") +
    control(
      "edit",
      T("edit"),
      icon("Puzzles", 15) +
        "<span>" +
        esc(T(p.style)) +
        " · " +
        esc(T("pieces", { n: total })) +
        "</span>" +
        icon("SlidersHorizontal", 14),
      "cut",
    ) +
    "</div>" +
    '<div class="count" role="progressbar" aria-label="' +
    esc(text) +
    '" aria-valuenow="' +
    num +
    '" aria-valuemax="' +
    total +
    '"><div class="numbers">' +
    (ratio === 1 ? icon("Check", 18) : "") +
    "<b>" +
    num +
    "</b> / " +
    total +
    "</div>" +
    meter(p) +
    "</div>";
  const ended = finished(p);
  $("#tools").innerHTML =
    '<div class="cluster">' +
    tool("undo", "undo", "Undo2", false, !historyBack.length) +
    tool("redo", "redo", "Redo2", false, !historyNext.length) +
    "</div>" +
    '<div class="cluster center">' +
    painted("peek", "peek", view.peek ? "active" : "") +
    (ended
      ? btn("export", "export", "Download", "primary")
      : painted("hint", "hint", view.hint >= 0 ? "active" : "") + (p.rot ? btn("turn", "turn", "RotateCw") : "")) +
    '</div><div class="cluster">' +
    tool("zoom", zoom === 1 ? "zoom" : "resetView", zoom === 1 ? "ZoomIn" : "ZoomOut", zoom > 1) +
    tool("focus", focus ? "leave" : "focus", focus ? "Minimize2" : "Maximize", focus) +
    "</div>";
  $("#fit").innerHTML = "";
  const status = view.peek ? T("referenceMode") : zoom > 1 ? T("dragZoom") : "";
  if ($("#magnify").textContent !== status) $("#magnify").textContent = status;
  face.setAttribute("aria-label", title(p.art) + ". " + text + ". " + T("help3"));
  badge();
}
function boardDraw() {
  if (!model) return;
  const rect = glass.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const w = Math.ceil(rect.width * Math.min(2.6, devicePixelRatio * zoom)),
    h = Math.ceil(rect.height * Math.min(2.6, devicePixelRatio * zoom));
  if (face.width !== w || face.height !== h) {
    face.width = w;
    face.height = h;
  }
  const g = brush(face);
  g.setTransform(w / model.w, 0, 0, h / model.h, 0, 0);
  g.imageSmoothingQuality = "high";
  playfield(g, model, active(), { ...view, guide: data.guide, arriving, illuminate: true });
  face.style.transform = "translate(" + panX + "px," + panY + "px) scale(" + zoom + ")";
}
function drawChip(el, id) {
  const dpr = Math.min(devicePixelRatio * 1.35, 3),
    w = el.clientWidth,
    h = el.clientHeight;
  if (!w || !h) return;
  const item = model.pieces[id],
    a = active().turns[id],
    odd = a % 2;
  const key = [w, h, dpr, a, id === selection, data.light].join("-");
  if (el.width > 0 && el.dataset.tile === key) return;
  el.dataset.tile = key;
  el.width = w * dpr;
  el.height = h * dpr;
  const g = brush(el);
  const scale = Math.max(0.01, Math.min((w - 13) / (odd ? item.h : item.w), (h - 18) / (odd ? item.w : item.h)));
  el.dataset.scale = scale;
  g.setTransform(dpr, 0, 0, dpr, (w * dpr) / 2, ((h - 5) * dpr) / 2);
  g.rotate((a * Math.PI) / 2);
  g.scale(scale, scale);
  g.translate(-item.x - item.w / 2, -item.y - item.h / 2);
  tile(g, item, model, scale, id === selection);
}
let rackSize = 6;
function pageSize() {
  return rackSize;
}
function filters() {
  const left = remaining();
  return ["all", "edges", ...(active().style === "wild" ? ["special"] : [])]
    .map((k) => {
      const key = k === "edges" ? "edge" : k;
      return btn(
        "filter:" + key,
        k,
        "",
        filter === key ? "current" : "",
        key !== "all" && !left.some((i) => model.pieces[i][key]),
      );
    })
    .join("");
}
function trayDraw() {
  const p = active(),
    size = pageSize(),
    left = remaining();
  if (!left.length) {
    drawer.innerHTML =
      '<div class="seal">' +
      sealMark() +
      "<h2>" +
      esc(T("done")) +
      "</h2><span>" +
      esc(hintsUsed(p.clues)) +
      '</span><div class="row">' +
      btn("library", "newOne", "LibraryBig", "pale") +
      btn("restart", "replay", "RotateCcw") +
      "</div></div>";
    return;
  }
  if (!visible().length) filter = "all";
  const slots = new Map();
  if (!quiet.matches && drawer.dataset.key === model.key) {
    for (const old of all(".chip")) slots.set(old.dataset.act, old.getBoundingClientRect());
  }
  drawer.dataset.key = model.key;
  let list = visible(),
    pages = Math.ceil(list.length / size);
  page = clamp(page, 0, pages - 1);
  if (!list.slice(page * size, page * size + size).includes(selection)) selection = list[page * size];
  const ids = list.slice(page * size, page * size + size);
  const tabs =
    p.style === "inlay"
      ? ""
      : '<div class="filter">' +
        filters() +
        "</div>" +
        control(
          "filterMenu",
          T("loose"),
          icon("SlidersHorizontal", 17) + (filter === "all" ? "" : "<i></i>"),
          "quickFilter tool",
        );
  const pager =
    pages > 1
      ? '<div class="pager">' +
        tool("prev", "previous", "ChevronLeft", false, page === 0) +
        "<span>" +
        digits(page + 1) +
        " / " +
        digits(pages) +
        "</span>" +
        tool("next", "next", "ChevronRight", false, page === pages - 1) +
        "</div>"
      : "";
  drawer.innerHTML =
    '<div class="traytop">' +
    (tabs || "<h3>" + esc(T("loose")) + "</h3>") +
    pager +
    '<div class="trayTools">' +
    inspectControl() +
    tool("shuffle", "shuffle", "Shuffle", false, list.length < 2) +
    "</div>" +
    "</div>" +
    '<div id="rack">' +
    ids
      .map((i) =>
        control(
          "piece:" + i,
          T("piece", { n: i + 1 }),
          '<canvas aria-hidden="true"></canvas>',
          "chip" + (i === selection ? " chosen" : ""),
        ),
      )
      .join("") +
    "</div>" +
    '<div class="tip">' +
    icon("Hand", 16) +
    "<span>" +
    esc(T("move")) +
    "</span></div>";
  all(".chip").forEach((n, i) => {
    n.setAttribute("aria-pressed", String(ids[i] === selection));
    drawChip($("canvas", n), ids[i]);
    const old = slots.get(n.dataset.act);
    if (old) {
      const box = n.getBoundingClientRect(),
        dx = old.x - box.x,
        dy = old.y - box.y;
      if (old.width === box.width && old.height === box.height && Math.hypot(dx, dy) > 6)
        motion(
          $("canvas", n),
          [{ transform: "translate(" + dx + "px," + dy + "px) rotate(-2deg)" }, { transform: "translate(0,0)" }],
          220,
        );
    }
  });
}
function drawAll() {
  chromeBar();
  trayDraw();
  boardDraw();
}
function size() {
  if (!model) return;
  settleNow();
  const w = $("#desk").clientWidth,
    deskH = $("#desk").clientHeight,
    stacked = matchMedia(
      "(max-width:700px) and (orientation:portrait),(max-width:520px),(max-aspect-ratio: 9/10)",
    ).matches;
  const avail = deskH - $("#tools").offsetHeight - $("#edition").offsetHeight;
  const layout = $(".bench");
  layout.classList.toggle("stack", stacked);
  const gap = stacked ? 12 : clamp(w * 0.025, 12, 32);
  const fw = stacked
    ? Math.min(w, Math.max(210, (avail - gap - 144) * 1.31))
    : Math.min((w - gap) * 0.725, w - gap - 194, Math.max(204, (avail - 3) / 0.763));
  const rim = clamp(fw * 0.026, 8, 26);
  const fh = fw * 0.75 + rim * 0.5;
  const bin = Math.min(w - gap - fw, Math.max(326, fw * 0.4));
  const storage = clamp(avail - fh - gap, 142, Math.min(356, fw * 0.78));
  const shallow = stacked ? storage < 195 : fh < 307 && bin > 244;
  drawer.classList.toggle("shallow", shallow);
  drawer.classList.toggle("roomy", stacked && storage > 236);
  const nextSize = stacked && shallow ? 3 : 6;
  if (rackSize !== nextSize) {
    rackSize = nextSize;
    page = Math.max(0, Math.floor(visible().indexOf(selection) / rackSize));
  }
  $("#desk").style.setProperty("--deskWidth", (stacked ? fw : fw + gap + bin) + "px");
  layout.style.setProperty("--gap", gap + "px");
  layout.style.setProperty("--face", fw + "px");
  layout.style.setProperty("--depth", fh + "px");
  layout.style.setProperty("--lip", rim + "px");
  layout.style.setProperty("--bin", bin + "px");
  layout.style.setProperty("--storage", storage + "px");
  fixPan();
  boardDraw();
  trayDraw();
}
function fixPan() {
  const x = glass.clientWidth * (zoom - 1) * 0.5,
    y = glass.clientHeight * (zoom - 1) * 0.5;
  panX = clamp(panX, -x, x);
  panY = clamp(panY, -y, y);
}
function magnify(z, item) {
  settleNow();
  zoom = z;
  panX = panY = 0;
  if (item) {
    panX = (0.5 - item.cx / model.w) * glass.clientWidth * z;
    panY = (0.5 - item.cy / model.h) * glass.clientHeight * z;
  }
  fixPan();
  boardDraw();
  chromeBar();
}
function setupSelection() {
  filter = "all";
  page = 0;
  order = mix(
    model.pieces.map((t) => t.id),
    randomFrom(active().seed + 3),
  );
  if (data.current === "0-inlay-0-0") order = [0, 1, 3, 2, 4, 5];
  selection = remaining()[0] ?? -1;
  view = {};
  zoom = 1;
  panX = panY = 0;
}
let maple;
async function mount() {
  const seq = ++master;
  clearTimeout(noteTimer);
  settleNow();
  endDrag();
  model = null;
  view = {};
  historyBack = [];
  historyNext = [];
  zoom = 1;
  completionArt = false;
  chromeBar();
  drawer.innerHTML = "";
  face.style.visibility = "hidden";
  const p = active(),
    info = woodcut(p);
  try {
    const [img, wood] = await Promise.all([picture(p.art).then(loadImage), (maple ??= loadImage(MAPLE))]);
    if (seq !== master) return;
    model = { key: version(), ...info, ...block(p, img, wood, info) };
    face.style.visibility = "visible";
    setupSelection();
    size();
    drawAll();
    motion(boardBox, [
      { opacity: 0.65, transform: "translateY(4px)" },
      { opacity: 1, transform: "translateY(0)" },
    ]);
  } catch (e) {
    toast(T("noimage"), 4800);
    library();
  }
}
function snapshot() {
  historyBack.push({ placed: active().placed.slice(), turns: active().turns.slice(), selection });
  if (historyBack.length > 120) historyBack.shift();
  historyNext = [];
}
function travel(back) {
  const from = back ? historyBack : historyNext,
    to = back ? historyNext : historyBack;
  if (!from.length) return;
  settleNow();
  const p = active();
  to.push({ placed: p.placed.slice(), turns: p.turns.slice(), selection });
  const prev = from.pop();
  Object.assign(p, { placed: prev.placed, turns: prev.turns });
  selection = prev.selection;
  filter = "all";
  page = Math.max(0, Math.floor(visible().indexOf(selection) / pageSize()));
  view = {};
  drawAll();
  persist();
  clickWood(2);
}
function markProgress() {
  let p = active();
  if (finished(p)) {
    const a = data.awards[version()] || { best: Infinity };
    data.awards[version()] = { best: Math.min(p.clues, a.best) };
  }
}
function playHint() {
  if (finished(active())) return;
  if (view.hint === selection) {
    view.hint = -1;
    drawAll();
    return;
  }
  data.hints++;
  active().clues++;
  view = { hint: selection };
  if (zoom > 1) magnify(zoom, chooseOne());
  drawAll();
  clickWood(0);
  persist();
}
function turn() {
  if (!active().rot || selection < 0 || finished(active())) return;
  snapshot();
  active().turns[selection] = (active().turns[selection] + 1) % 4;
  view.peek = false;
  drawAll();
  clickWood(3);
  persist();
  motion($(".chosen canvas"), [{ transform: "rotate(-90deg)" }, { transform: "rotate(0deg)" }], 240);
}
function targetAt(x, y, precise = false) {
  const a = face.getBoundingClientRect(),
    px = ((x - a.left) * model.w) / a.width,
    py = ((y - a.top) * model.h) / a.height;
  const s = chooseOne();
  if (!s) return false;
  const dx = (px - s.cx) / (s.w * 0.5),
    dy = (py - s.cy) / (s.h * 0.5);
  if (Math.hypot(dx, dy) < (precise ? 0.85 : 0.71)) return true;
  const ctx = brush(face);
  ctx.save();
  ctx.resetTransform();
  let hit = ctx.isPointInPath(s.shape, px, py);
  ctx.restore();
  return hit;
}
function place(ok, carry = null) {
  if (!editable() || !ready() || selection < 0 || finished(active())) return;
  const id = selection,
    p = active();
  view.peek = false;
  view.key = -1;
  view.snap = -1;
  if (!ok || p.turns[id] !== 0) {
    if (ok) view.hint = id;
    toast(T(ok ? "rotateFirst" : "tryAgain"), 1400);
    if (carry) flyHome(carry);
    else
      motion(
        $(".chosen"),
        [
          { transform: "translateX(-4px)" },
          { transform: "translateX(4px)" },
          { transform: "translateX(-3px)" },
          { transform: "translateX(0)" },
        ],
        230,
      );
    if (!carry) clickWood(2);
    boardDraw();
    chromeBar();
    return false;
  }
  land(id, carry);
  toast("");
  snapshot();
  p.placed.push(id);
  view = {};
  const ids = visible();
  selection = ids[page * pageSize()] ?? ids.at(-1) ?? -1;
  markProgress();
  persist();
  drawAll();
  if (finished(p)) {
    const last = version();
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      if (version() === last && finished(active()) && !hasModal()) {
        magnify(1);
        celebrate();
      }
    }, 850);
  }
  return true;
}
