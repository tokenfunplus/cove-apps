import { descendants, magnet, place, center, origin, itemOf } from "./free-layout.js";
import { layoutMap, fitScale, isCover, previewText } from "./canvas-layout.js";
export { layoutMap, fitScale };
import { button, element, words } from "./words.js";
import { sourceArt } from "./art.js";

const svgNS = "http://www.w3.org/2000/svg";
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const modes = ["tree", "split", "outline", "free"];
const copy = {
  free: ["Free", "\u81ea\u7531"],
  regions: ["Branch regions", "\u5206\u652f\u5206\u7ec4\u6846"],
  box: ["Box select", "\u6846\u9009"],
  add: ["Add child", "\u6dfb\u52a0\u5b50\u8282\u70b9"],
  pinNode: ["Pin in free layout", "\u5728\u81ea\u7531\u5e03\u5c40\u4e2d\u56fa\u5b9a"],
  unpinNode: ["Unpin", "\u53d6\u6d88\u56fa\u5b9a"],
  link: ["Drag to connect", "\u62d6\u52a8\u8fde\u63a5"],
  linking: [
    "Choose a second idea. Esc cancels.",
    "\u9009\u62e9\u76ee\u6807\u8282\u70b9，\u6309 Esc \u53d6\u6d88。",
  ],
  editLink: ["Double-click to edit the relationship", "\u53cc\u51fb\u7f16\u8f91\u5173\u7cfb"],
  before: ["Insert before", "\u63d2\u5165\u4e0a\u65b9"],
  after: ["Insert after", "\u63d2\u5165\u4e0b\u65b9"],
  child: ["Add as child", "\u8bbe\u4e3a\u5b50\u8282\u70b9"],
  move: ["Move to", "\u79fb\u81f3"],
  preview: ["Read full text", "\u5c55\u5f00\u5168\u6587"],
  close: ["Close", "\u5173\u95ed"],
  locked: ["Unpin this idea to move it.", "\u8bf7\u5148\u53d6\u6d88\u56fa\u5b9a\u518d\u79fb\u52a8。"],
  tree: ["Tree", "\u6811\u72b6"],
  split: ["Split", "\u53cc\u5411"],
  outline: ["Outline", "\u5927\u7eb2"],
  canvas: ["Map controls", "\u5bfc\u56fe\u63a7\u4ef6"],
  source: ["Source", "\u539f\u6587"],
  focus: ["Focus branch", "\u805a\u7126\u5206\u652f"],
  unfocus: ["All branches", "\u5168\u90e8\u5206\u652f"],
  enter: ["Full screen", "\u5168\u5c4f"],
  exit: ["Exit full screen", "\u9000\u51fa\u5168\u5c4f"],
  immersive: ["Immersive canvas", "\u6c89\u6d78\u753b\u5e03"],
  leave: ["Exit immersive canvas", "\u9000\u51fa\u6c89\u6d78\u753b\u5e03"],
  cause: ["Causes", "\u5bfc\u81f4"],
  depends: ["Depends on", "\u4f9d\u8d56"],
  opposes: ["Contradicts", "\u77db\u76fe"],
  relates: ["Related to", "\u76f8\u5173"],
  task: ["Task", "\u4efb\u52a1"],
  note: ["Note", "\u7b14\u8bb0"],
  ai: ["AI suggestion", "AI \u5efa\u8bae"],
  todo: ["To do", "\u5f85\u529e"],
  doing: ["In progress", "\u8fdb\u884c\u4e2d"],
  done: ["Done", "\u5df2\u5b8c\u6210"],
  important: ["Important", "\u91cd\u8981"],
  navigator: ["Mini map", "\u7f29\u7565\u56fe"],
  collapse: ["Collapse", "\u6536\u8d77"],
  expand: ["Expand", "\u5c55\u5f00"],
  hint: [
    "Drag empty space to pan. Scroll or pinch to zoom.",
    "\u62d6\u52a8\u7a7a\u767d\u5904\u5e73\u79fb\uff0c\u6eda\u52a8\u6216\u53cc\u6307\u7f29\u653e\u3002",
  ],
  drag: ["Drag a node to move it.", "\u62d6\u52a8\u8282\u70b9\u5373\u53ef\u79fb\u52a8\u3002"],
};
const icons = {
  free: "M12 2v20M8 6l4-4 4 4M8 18l4 4 4-4M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4",
  regions: "M3 7V3h4m10 0h4v4M3 17v4h4m10 0h4v-4M7 8h10v8H7Z",
  box: "M3 7V3h4m3 0h4m3 0h4v4M3 10v4m0 3v4h4m3 0h2m9-11v2m-10-1 2 10 2.5-5 5-2.5Z",
  add: "M4 12h16M12 4v16",
  link: "M2 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M16 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M8 7h2q2 0 2 3v4q0 3 3 3h1",
  tack: "M7 3h10M8 3v6l-3 4v1h14v-1l-3-4V3M12 14v7",
  tree: "M3 12h5m0-7v14m0-14h6m-6 7h6m-6 7h6M15 3h6v4h-6zM15 10h6v4h-6zM15 17h6v4h-6z",
  split: "M2 4h6v4H2zM16 4h6v4h-6zM2 16h6v4H2zM16 16h6v4h-6zM8 6l8 12M16 6L8 18",
  outline: "M3 5h2m3 0h12M7 12h2m3 0h8M7 19h2m3 0h8",
  locate: "M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0M12 11v2",
  navigator: "M3 4h18v16H3zM7 8h7v7H7z",
  focus: "M4 5v8q0 4 4 4h6m-10-6h10M15 9h5v4h-5zM15 15h5v4h-5z",
  enter: "M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",
  exit: "M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5",
  immersive: "M3 12Q12-3 21 12Q12 27 3 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  leave: "M3 3l18 18M6 6l12 12m-12-2q-2-1-3-4l2-3M9 6q6-3 12 6l-2 3m-4 3q-3 2-6 0",
  note: "M4 3h16v12l-6 6H4ZM14 21v-6h6M8 8h8M8 12h4",
  ai: "M10 4Q10 12 2 13q8 1 8 9 1-8 9-9-8-1-9-9ZM18 2q0 4-4 4 4 0 4 4 0-4 4-4-4 0-4-4Z",
  todo: "M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3Z",
  doing: "M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7 12h10",
  done: "M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7 12l3.5 3.5 6-7",
  pin: "M20 10c0 5.4-8 12-8 12S4 15.4 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  film: "M5 5.5h8a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 16V8A2.5 2.5 0 0 1 5 5.5ZM15.5 10l6-3.6v11.2l-6-3.6",
  printer:
    "M6 8V3h12v5M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6zM17 11h1",
  calendar:
    "M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM8 3v4m8-4v4M3 10h18m-12 5 2 2 4-4",
  layers: "M12 2 2 7l10 5 10-5-10-5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.6 5.4L8 16l2.6-5.4L16 8Z",
  star: "m12 2 3 6.3 7 1-5 4.9 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-4.9 7-1L12 2Z",
  cube: "m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10",
  target:
    "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 11.5v1",
  page: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M8 12h8m-8 5h6",
};

function topicIcon(name, index) {
  if (/\b(venue|site|location|travel|places?)\b|\u573a\u5730|\u5730\u70b9|\u884c\u7a0b/iu.test(name))
    return "pin";
  if (
    /\b(live\s?stream|broadcast|videos?|camera|film)\b|\u76f4\u64ad|\u6444\u50cf|\u89c6\u9891/iu.test(
      name,
    )
  )
    return "film";
  if (/\b(print|printing|prints|printer)\b|\u5370\u5237|\u6253\u5370/iu.test(name)) return "printer";
  if (/\b(dates?|deadlines?|schedule|timeline)\b|\u65e5\u7a0b|\u65f6\u95f4/iu.test(name))
    return "calendar";
  return ["layers", "compass", "target", "cube", "star", "page"][index % 6];
}

function svg(name, attrs = {}) {
  const el = document.createElementNS(svgNS, name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

function icon(id) {
  const el = svg("svg", { viewBox: "0 0 24 24", width: 17, height: 17, "aria-hidden": true });
  el.append(
    svg("path", {
      d: icons[id],
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 1.65,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }),
  );
  return el;
}

function control(id, label, value, fn) {
  const b = button("", fn);
  b.id = id;
  b.title = label;
  b.setAttribute("aria-label", label);
  b.append(value);
  return b;
}

export function createCanvas(host, options) {
  const board = host.closest(".board");
  const workspace = board.closest(".workspace");
  const nav = board.querySelector(".map-navigation");
  const world = element("div", "bl-world", "");
  const navigator = element("div", "bl-minimap", "");
  const indicator = element("div", "bl-view", "");
  const ghost = element("div", "bl-ghost", "");
  const ctx = document.createElement("canvas").getContext("2d");
  let map, lang, route, stop, scene, overview, frozen;
  let layout, mode, focused, mini, collapsed, fitMode, camera, regions, boxing, hand, linking;
  const overlay = svg("svg", { class: "bl-overlay", "aria-hidden": true });
  const notice = element("div", "bl-notice", "");
  notice.hidden = true;
  notice.setAttribute("role", "status");
  let zen = false,
    edgeTimer,
    frameTimer;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const reduceMotion = () => motion.matches || !!host.closest(".motion-off");
  let controls,
    previousSize,
    expanded = false,
    initial,
    saved;
  host.replaceChildren(world, navigator, ghost, overlay, notice);
  ghost.hidden = true;
  const text = (key) => copy[key]?.[lang === "zh" ? 1 : 0] ?? words(lang, key);
  const data = (el) => el?.closest?.(".bl-node")?.nodeInfo;
  const selectedNode = () =>
    scene.nodes.find((n) => n.i === route && n.part === "idea" && n.j === stop) ||
    scene.nodes.find((n) => n.i === route && n.part === "branch");
  const dimensions = () => ({ w: host.clientWidth, h: host.clientHeight });

  function reset() {
    map = scene = mode = previousSize = undefined;
    overview = false;
    layout = null;
    focused = false;
    regions = boxing = hand = false;
    linking = null;
    host.classList.remove("bl-boxing", "bl-hand", "bl-connecting");
    notice.hidden = true;
    mini = null;
    collapsed = new Set();
    camera = { x: 0, y: 0, z: 1 };
    initial = true;
    fitMode = "read";
    saved = undefined;
  }
  function state() {
    return {
      layout,
      mode,
      focused,
      regions,
      mini,
      collapsed: [...collapsed],
      fitMode,
      camera: { ...camera },
      width: previousSize?.w,
    };
  }
  function restore(value) {
    if (!value || typeof value !== "object") return;
    layout = modes.includes(value.layout) ? value.layout : null;
    mode = modes.includes(value.mode) ? value.mode : undefined;
    previousSize = { w: value.width };
    focused = value.focused === true;
    regions = value.regions === true;
    mini = typeof value.mini === "boolean" ? value.mini : null;
    collapsed = new Set(Array.isArray(value.collapsed) ? value.collapsed.filter(Number.isInteger) : []);
    const c = value.camera;
    if (c && [c.x, c.y, c.z].every(Number.isFinite) && c.z >= 0.001 && c.z <= 3) {
      camera = { ...c };
      fitMode = ["free", "fit"].includes(value.fitMode) ? value.fitMode : "read";
    }
    initial = false;
    if (map) draw();
  }
  reset();
  function changed() {
    options.change?.(state());
  }
  function setLayout(id) {
    if (!modes.includes(id)) return;
    layout = id;
    fitMode = "read";
    draw();
    changed();
  }
  function toggleRegions(value) {
    regions = typeof value === "boolean" ? value : !regions;
    host.classList.toggle("bl-regions", regions);
    controls.regionButton.setAttribute("aria-pressed", String(regions));
    changed();
  }
  function boxSelect(value) {
    if (frozen) return;
    boxing = typeof value === "boolean" ? value : !boxing;
    stopLink();
    host.classList.toggle("bl-boxing", boxing);
    controls.selectButton.setAttribute("aria-pressed", String(boxing));
    if (boxing) host.focus({ preventScroll: true });
  }
  function makeToolbar() {
    const layoutButtons = element("div", "bl-set bl-layouts", "");
    const zoomButtons = element("div", "bl-set bl-zooms", "");
    const actions = element("div", "bl-set bl-actions", "");
    nav.setAttribute("role", "group");
    nav.setAttribute("aria-label", text("canvas"));
    const level = element("output", "", "100%");
    level.id = "zoomLevel";
    const less = control("zoomOut", text("zoomOut"), "−", () => zoomBy(0.8));
    const more = control("zoomIn", text("zoomIn"), "+", () => zoomBy(1.25));
    zoomButtons.append(
      less,
      level,
      more,
      control("fitMap", text("fitMap"), text("fitMap"), fit),
      control("locate", text("locate"), icon("locate"), locate),
    );
    const layouts = modes.map((id) => {
      const b = control("layout" + id[0].toUpperCase() + id.slice(1), text(id), icon(id), () => {
        setLayout(id);
      });
      b.append(element("span", "", text(id)));
      return b;
    });
    layoutButtons.append(...layouts);
    const focusButton = control("focusBranch", text("focus"), icon("focus"), focus);
    const miniButton = control("minimapToggle", text("navigator"), icon("navigator"), () => {
      mini = navigator.hidden;
      paint();
      changed();
    });
    const fullButton = control("canvasFullscreen", text("enter"), icon("enter"), toggleFullscreen);
    const zenButton = control("canvasImmersive", text("immersive"), icon("immersive"), immersive);
    const regionButton = control("toggleRegions", text("regions"), icon("regions"), toggleRegions);
    const selectButton = control("boxSelect", text("box"), icon("box"), boxSelect);
    actions.append(selectButton, regionButton, focusButton, miniButton, zenButton, fullButton);
    nav.replaceChildren(layoutButtons, zoomButtons, actions);
    controls = {
      level,
      less,
      more,
      layouts,
      focusButton,
      miniButton,
      zenButton,
      fullButton,
      regionButton,
      selectButton,
    };
  }
  function toolbarState() {
    controls.layouts.forEach((b, index) =>
      b.setAttribute("aria-pressed", String(modes[index] === mode)),
    );
    const { focusButton, fullButton } = controls;
    controls.regionButton.setAttribute("aria-pressed", String(regions));
    controls.regionButton.disabled = mode === "outline";
    controls.selectButton.setAttribute("aria-pressed", String(boxing));
    controls.selectButton.hidden = frozen || !options.selectMany;
    host.classList.toggle("bl-regions", regions);
    focusButton.disabled = overview || (map.routes.length < 2 && !focused);
    for (const [b, value, active, id] of [
      [focusButton, focused, "unfocus", "focus"],
      [fullButton, expanded, "exit", "enter"],
      [controls.zenButton, zen, "leave", "immersive"],
    ]) {
      const label = text(value ? active : id);
      b.setAttribute("aria-pressed", String(value));
      b.title = label;
      b.setAttribute("aria-label", label);
      b.replaceChildren(icon(b === focusButton ? "focus" : value ? active : id));
      if (b === focusButton) b.append(element("span", "", label));
    }
  }

  function styleIdea(n, el, b) {
    const stop = map.routes[n.i].stops[n.j];
    const style = stop.style || {};
    if (n.uid) el.dataset.uid = n.uid;
    if (["number", "formula", "code"].includes(stop.format)) el.dataset.format = stop.format;
    el.dataset.depth = n.depth;
    if (["pill", "box", "plain"].includes(style.shape)) el.dataset.shape = style.shape;
    if (["small", "large"].includes(style.size)) el.dataset.size = style.size;
    if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(style.color)) {
      el.style.setProperty("--tone", style.color);
      el.classList.add("bl-colored");
      n.wire?.style.setProperty("--tone", style.color);
    }
    const descriptions = [];
    if (style.icon) {
      const badge = element("i", "bl-emoji", String(style.icon));
      badge.setAttribute("aria-hidden", "true");
      b.prepend(badge);
    }
    if (style.important) {
      el.classList.add("bl-important");
      b.append(icon("star"));
      descriptions.push(text("important"));
    }
    if (["task", "note", "ai"].includes(stop.kind)) {
      el.dataset.kind = stop.kind;
      descriptions.push(text(stop.kind));
    }
    if (stop.kind === "ai") b.prepend(icon("ai"));
    if (stop.kind === "task" || ["todo", "doing", "done"].includes(stop.status)) {
      const status = ["doing", "done"].includes(stop.status) ? stop.status : "todo";
      el.dataset.status = status;
      descriptions.push(text(status));
      b.prepend(icon(status));
    } else if (stop.kind === "note" || (stop.note && !stop.kind)) {
      b.prepend(icon("note"));
    }
    if (stop.sourceId && !stop.kind) {
      const source = map.sources?.find((s) => s.id === stop.sourceId);
      const badge = icon("page");
      badge.classList.add("bl-quote-badge");
      b.prepend(badge);
      descriptions.push(text("source") + " · " + (source?.title || map.title));
    }
    if (stop.due) descriptions.push(stop.due);
    if (isCover(stop.cover)) {
      const img = element("img", "bl-cover", "");
      img.src = stop.cover;
      img.alt = stop.label;
      img.draggable = false;
      el.append(img);
      el.classList.add("bl-rich");
    }
    const preview = previewText(stop);
    if (preview) {
      const excerpt = button("", () => detail(n, preview), "bl-detail bl-aux");
      excerpt.append(element("span", "", preview));
      excerpt.dataset.format = stop.format || "text";
      excerpt.title = text("preview");
      el.append(excerpt);
      el.classList.add("bl-rich");
    }
    if (stop.tags?.length || stop.due || Number.isFinite(stop.progress)) {
      const meta = element("div", "bl-meta", "");
      if (stop.tags?.length) {
        const tags = stop.tags.map((t) => "#" + t).join(" ");
        meta.append(element("span", "bl-tags", tags));
        descriptions.push(tags);
      }
      if (stop.due) meta.append(element("time", "bl-date", stop.due));
      if (Number.isFinite(stop.progress)) {
        const value = clamp(Math.round(stop.progress), 0, 100);
        const display = element("span", "bl-percent", value + "%");
        display.style.setProperty("--value", value + "%");
        meta.append(display);
        descriptions.push(value + "%");
      }
      el.append(meta);
      el.classList.add("bl-rich");
    }
    for (const edge of scene.edges) {
      if (edge.from === n || edge.to === n)
        descriptions.push([edge.from.name, text(edge.type), edge.to.name].join(" "));
    }
    if (stop.note) descriptions.push(stop.note);
    if (descriptions.length) {
      b.setAttribute("aria-description", descriptions.join(". "));
      b.title = [n.name, ...descriptions].join("\n");
    }
  }

  function detail(n, preview) {
    const dialog = element("dialog", "bl-reader", "");
    const item = itemOf(map, n);
    const body = element("pre", "", preview);
    body.dataset.format = item?.format || "text";
    dialog.append(
      element("h2", "", n.name),
      body,
      button(text("close"), () => dialog.close(), "primary"),
    );
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
  }

  function stopLink() {
    if (linking) linking.el.classList.remove("bl-start");
    linking = null;
    host.classList.remove("bl-connecting");
    notice.hidden = true;
  }
  function startLink(n) {
    if (boxing) boxSelect(false);
    if (linking === n) return stopLink();
    stopLink();
    linking = n;
    n.el.classList.add("bl-start");
    host.classList.add("bl-connecting");
    notice.textContent = text("linking");
    notice.hidden = false;
  }
  function applyPositions(node, moving, dx, dy, locked) {
    if (!options.apply || frozen) return;
    try {
      const next = place(map, scene, moving, dx, dy, locked);
      fitMode = "free";
      options.apply({ map: next, route: node.i, stop: node.j });
    } catch (error) {
      options.notify?.(error.message);
    }
  }
  function pin(i = route, j = stop, value) {
    if (frozen || !scene) return;
    if (mode !== "free") setLayout("free");
    const n = scene.nodes.find(
      (n) => n.i === i && (j === null ? n.part === "branch" : n.part === "idea" && n.j === j),
    );
    if (n) applyPositions(n, new Set([n]), 0, 0, value ?? !itemOf(map, n).pinned);
  }
  function addHandles(n, el) {
    if (frozen || !n.uid || (!options.addChild && !options.connect)) return;
    const rail = element("div", "bl-handles", "");
    for (const [action, description, handler] of [
      ["add", text("add"), options.addChild && (() => options.addChild(n.i, n.j))],
      ["link", text("link"), options.connect && (() => startLink(n))],
    ]) {
      if (!handler) continue;
      const b = button("", handler, "bl-aux bl-" + action);
      b.title = description;
      b.setAttribute("aria-label", description);
      b.append(icon(action));
      rail.append(b);
    }
    el.append(rail);
    el.addEventListener("pointerenter", () => {
      const edge = host.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      el.classList.toggle(
        "bl-tip-left",
        edge.right - box.right < 60 * camera.z && box.left - edge.left > 60 * camera.z,
      );
    });
  }
  function nodeElement(n) {
    const { part, i, j, name } = n;
    const el = element("div", "bl-node bl-" + part, "");
    el.nodeInfo = n;
    n.el = el;
    el.style.left = n.x + "px";
    el.style.top = n.y + "px";
    el.style.width = n.w + "px";
    if (n.left) el.classList.add("bl-left");
    if (part === "source") {
      el.title = name;
      el.append(sourceArt(map), element("span", "", name));
      return el;
    }
    el.dataset.tone = i % 6;
    const b = button(
      name,
      (event) => {
        if (event.defaultPrevented) return;
        if (linking) {
          const source = linking;
          stopLink();
          if (source !== n && n.uid && !frozen) options.connect?.(source.uid, n.uid);
          return;
        }
        if (part === "branch" && !overview && collapsed.has(i)) collapse(i);
        options.pick(i, j, part === "branch" ? "route" : part === "group" ? "subtopic" : "station");
      },
      "bl-label",
    );
    n.button = b;
    b.title = name;
    b.replaceChildren(element("span", "", name));
    if (part === "branch") {
      b.dataset.route = i;
      b.prepend(icon(topicIcon(name, i)));
      if (!overview) {
        const closed = collapsed.has(i);
        const action = text(closed ? "expand" : "collapse") + " " + name;
        const fold = button(
          closed ? "+" + map.routes[i].stops.length : "−",
          () => collapse(i),
          "bl-fold",
        );
        fold.dataset.collapse = i;
        fold.title = action;
        fold.setAttribute("aria-label", action);
        fold.setAttribute("aria-expanded", String(!closed));
        el.append(fold);
      }
    } else if (part === "group") {
      b.dataset.subnode = i;
      b.dataset.subtopic = name;
    } else {
      b.dataset.point = i + "-" + j;
      styleIdea(n, el, b);
      addHandles(n, el);
    }
    if (mode === "free" && !frozen && itemOf(map, n)) {
      const pinned = !!itemOf(map, n).pinned;
      const lock = button(
        "",
        () => pin(n.i, n.part === "branch" ? null : n.j, !pinned),
        "bl-aux bl-pin",
      );
      lock.append(icon("tack"));
      lock.setAttribute("aria-pressed", String(pinned));
      lock.title = text(pinned ? "unpinNode" : "pinNode");
      lock.setAttribute("aria-label", lock.title);
      el.append(lock);
    }
    el.prepend(b);
    return el;
  }

  function makeMini() {
    const content = svg("svg", {
      viewBox: "0 0 " + scene.w + " " + scene.h,
      preserveAspectRatio: "none",
      "aria-hidden": true,
    });
    for (const n of scene.nodes) {
      if (n.part === "source") continue;
      const line = svg("rect", {
        x: n.x,
        y: n.y - 9,
        width: n.w,
        height: 18,
        rx: 9,
        fill: "var(--tone)",
      });
      line.dataset.tone = n.i % 6;
      content.append(line);
    }
    navigator.style.setProperty("--ratio", clamp(scene.w / scene.h, 0.75, 1.9));
    navigator.replaceChildren(content, indicator);
    navigator.title = text("navigator");
  }

  function relations(wires) {
    const layer = svg("g", {
      transform: "translate(" + scene.margin.left + " " + scene.margin.top + ")",
    });
    for (const edge of scene.edges) {
      const group = (edge.el = svg("g", {
        class: "bl-relation",
        "data-type": edge.type,
        "data-from": edge.from.uid,
        "data-to": edge.to.uid,
      }));
      group.append(svg("path", { d: edge.d }), svg("path", { d: edge.arrow }));
      if (!frozen && options.connect) {
        const hit = svg("path", { class: "bl-link-hit", d: edge.d });
        const title = svg("title");
        title.textContent = (edge.label || text(edge.type)) + " · " + text("editLink");
        hit.append(title);
        hit.addEventListener("dblclick", (event) => {
          event.stopPropagation();
          options.connect(edge.from.uid, edge.to.uid, edge.type);
        });
        group.append(hit);
      }
      layer.append(group);
    }
    wires.append(layer);
    const legend = element("div", "bl-legend", "");
    legend.style.top = scene.legendTop + "px";
    for (const edge of scene.edges) {
      const type = edge.type;
      const label = edge.label || text(type);
      const name = edge.from.name + " → " + label + " → " + edge.to.name;
      const key = element("button", "bl-relation bl-link-label", label);
      key.type = "button";
      key.title = (!frozen ? text("editLink") + " · " : "") + name;
      key.setAttribute("aria-label", name);
      key.disabled = frozen || !options.connect;
      key.addEventListener("mouseenter", () => edge.el.classList.add("bl-trace"));
      key.addEventListener("mouseleave", () => edge.el.classList.remove("bl-trace"));
      const edit = () => options.connect?.(edge.from.uid, edge.to.uid, type);
      key.ondblclick = edit;
      key.onclick = (e) => {
        if (e.detail === 0 || e.pointerType === "touch") edit();
      };
      key.dataset.type = type;
      const sample = svg("svg", { width: 20, height: 10, "aria-hidden": true });
      sample.append(svg("path", { d: "M1 5 H19" }), svg("path", { d: "M14 1 L19 5 L14 9" }));
      key.replaceChildren(sample, element("b", "", label));
      legend.append(key);
    }
    return legend;
  }

  function groupRegions() {
    const bounds = new Map();
    for (const n of scene.nodes) {
      if (n.i < 0 || n.part === "branch") continue;
      const b = bounds.get(n.i) || { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
      b.minX = Math.min(b.minX, n.x - 13);
      b.maxX = Math.max(b.maxX, n.x + n.w + 13);
      b.minY = Math.min(b.minY, n.y - n.h / 2 - 3);
      b.maxY = Math.max(b.maxY, n.y + n.h / 2 + 3);
      bounds.set(n.i, b);
    }
    const regions = [];
    for (const [i, b] of bounds) {
      const el = element("div", "bl-region", "");
      el.dataset.tone = i % 6;
      Object.assign(el.style, {
        left: b.minX + "px",
        top: b.minY + "px",
        width: b.maxX - b.minX + "px",
        height: b.maxY - b.minY + "px",
      });
      regions.push(el);
    }
    return regions;
  }
  const identity = (n) => n.part + ":" + (n.uid || n.i + "-" + n.j);
  function animateLayout(previous, wires) {
    const effects = { duration: 280, easing: "cubic-bezier(.22,.7,.15,1)" };
    for (const node of scene.nodes) {
      const box = previous.get(identity(node));
      const next = node.el.getBoundingClientRect();
      const start = box
        ? {
            translate:
              (box.left + box.right - next.left - next.right) / (2 * camera.z) +
              "px " +
              (box.top + box.bottom - next.top - next.bottom) / (2 * camera.z) +
              "px",
            scale: box.width / next.width + " " + box.height / next.height,
          }
        : { opacity: 0 };
      node.el.animate([start, { translate: "0 0", scale: "1 1", opacity: 1 }], {
        ...effects,
        delay: box ? 0 : Math.min(90, (node.depth || 0) * 20 + node.j * 12),
        fill: "backwards",
      });
      if (!box && node.wire && node.wire.getTotalLength) {
        const width = node.wire.getTotalLength();
        node.wire.animate(
          [
            { strokeDasharray: width + "px", strokeDashoffset: width + "px" },
            { strokeDasharray: width + "px", strokeDashoffset: "0px" },
          ],
          effects,
        );
      }
    }
    wires.animate([{ opacity: 0 }, { opacity: 0, offset: 0.38 }, { opacity: 1 }], effects);
    if (options.onFrame) {
      const until = performance.now() + effects.duration;
      function track() {
        options.onFrame();
        if (performance.now() < until) frameTimer = requestAnimationFrame(track);
      }
      frameTimer = requestAnimationFrame(track);
    }
  }

  function draw(animate = false) {
    stopLink();
    if (drag) cancelDrag();
    if (!map) return;
    const { w, h } = dimensions();
    if (!w || !h) {
      // An alternate view can edit the map while the canvas has no box.
      scene = previousSize = undefined;
      return;
    }
    const next = layout || (w < 470 ? "outline" : "tree");
    cancelAnimationFrame(frameTimer);
    const previous =
      mode &&
      (mode !== next || animate) &&
      scene &&
      scene.nodes.length < 120 &&
      !reduceMotion() &&
      world.animate
        ? new Map(scene.nodes.map((n) => [identity(n), n.el.getBoundingClientRect()]))
        : null;
    const resized = previousSize && previousSize.w !== w;
    if (mode && mode !== next && fitMode === "free") fitMode = "read";
    previousSize = { w, h };
    const prior = scene && mode === "free" ? origin(scene) : null;
    mode = next;
    ctx.font = "600 15px -apple-system, BlinkMacSystemFont, system-ui, sans-serif";
    scene = layoutMap(map, {
      layout: mode,
      focused,
      route,
      collapsed,
      overview,
      width: w,
      measure: (name) => Math.ceil(ctx.measureText(name).width),
    });
    if (prior && mode === "free" && fitMode === "free") {
      const current = origin(scene);
      camera.x += current.x - prior.x;
      camera.y += current.y - prior.y;
    }
    world.dataset.layout = mode;
    world.style.width = scene.w + "px";
    world.style.height = scene.h + "px";
    const wires = svg("svg", {
      width: scene.w,
      height: scene.h,
      "aria-hidden": true,
      class: "bl-paths",
    });
    const { left, top } = scene.margin || { left: 0, top: 0 };
    const layer = svg("g", { transform: "translate(" + ((scene.offset || 0) + left) + " " + top + ")" });
    for (const { d, node } of scene.paths) {
      node.wire = svg("path", { d });
      node.wire.dataset.tone = node.i % 6;
      if (node.part === "branch") node.wire.classList.add("bl-trunk");
      layer.append(node.wire);
    }
    wires.append(layer);
    world.replaceChildren(
      ...(mode === "outline" ? [] : groupRegions()),
      wires,
      ...scene.nodes.map(nodeElement),
    );
    if (scene.edges.length) world.append(relations(wires));
    makeMini();
    toolbarState();
    highlight();
    if (fitMode !== "free") autoFrame();
    else if (mode === "outline" && resized) camera.x = scene.w / 2;
    paint();
    if (previous) animateLayout(previous, wires);
  }

  function highlight() {
    const current = map.routes[route].stops[stop];
    const path = new Set();
    for (let n = selectedNode(); n; n = n.parent) path.add(n);
    const group = current.subtopic;
    for (const edge of scene.edges)
      edge.el.classList.toggle(
        "is-current",
        edge.from.uid === current.uid || edge.to.uid === current.uid,
      );
    for (const n of scene.nodes) {
      const active =
        n.i === route && (n.part === "branch" || (n.part === "group" ? n.name === group : n.j === stop));
      n.el.classList.toggle("is-current", active);
      n.button?.setAttribute("aria-pressed", String(active));
      n.el.classList.toggle("bl-ancestor", path.has(n) && !active);
      n.wire?.classList.toggle("is-current", active || path.has(n));
    }
  }

  function render(value, language, i, j, opts = {}) {
    if (drag) cancelDrag();
    const wasOverview = overview,
      previous = map;
    if (!controls || lang !== language) {
      lang = language;
      makeToolbar();
    }
    map = value;
    route = i;
    stop = j;
    frozen = Boolean(opts.frozen);
    if (frozen && boxing) {
      boxing = false;
      host.classList.remove("bl-boxing");
    }
    overview = Boolean(opts.overview);
    if (overview) focused = false;
    if (initial) {
      if (map.routes.reduce((sum, r) => sum + r.stops.length, 0) > 22)
        map.routes.forEach((_, k) => {
          if (k !== i) collapsed.add(k);
        });
    } else if (wasOverview !== overview) {
      if (!overview) collapsed.clear();
      fitMode = "read";
    } else if (previous && previous !== value && !overview) {
      collapsed.delete(i);
      for (const k of collapsed) if (!map.routes[k]) collapsed.delete(k);
    }
    initial = false;
    host.title = text("hint") + (frozen ? "" : " " + text("drag"));
    draw((previous && previous !== value && mode !== "free") || wasOverview !== overview);
    if (scene && previous && previous !== value && fitMode === "free") reveal();
  }

  function select(i, j) {
    const refocus = focused && i !== route;
    const different = route !== i || stop !== j;
    route = i;
    stop = j;
    if (!scene || host.hidden) return;
    if (refocus || (!overview && different && collapsed.delete(i))) {
      if (refocus) {
        collapsed.delete(i);
        fitMode = "read";
      }
      draw();
      changed();
    } else {
      highlight();
      options.onFrame?.();
    }
    if (different) {
      reveal();
      if (!reduceMotion()) {
        selectedNode()?.button?.animate?.([{ scale: 1 }, { scale: 1.055 }, { scale: 1 }], {
          duration: 245,
          easing: "ease-out",
        });
      }
    }
  }

  function collapse(i) {
    if (!collapsed.delete(i)) collapsed.add(i);
    fitMode = "read";
    draw(true);
    const fold = world.querySelector('[data-collapse="' + i + '"]');
    fold?.focus({ preventScroll: true });
    changed();
  }

  function focus() {
    if (controls.focusButton.disabled) return;
    focused = !focused;
    if (focused) {
      saved = { camera: { ...camera }, fitMode, mode, width: previousSize.w };
      collapsed.delete(route);
      fitMode = "read";
    } else {
      const compatible = saved && saved.mode === mode && saved.width === previousSize.w;
      fitMode = compatible ? saved.fitMode : "read";
      if (compatible) camera = saved.camera;
      saved = undefined;
    }
    draw(true);
    reveal();
    changed();
  }
  function revealControls() {
    clearTimeout(edgeTimer);
    board.classList.remove("bl-quiet");
    if (zen) edgeTimer = setTimeout(() => board.classList.add("bl-quiet"), 1850);
  }
  function expand(full, quiet) {
    expanded = full;
    zen = quiet;
    workspace.classList.toggle("bl-immersive", expanded);
    workspace.classList.toggle("bl-zen", zen);
    document.body.classList.toggle("bl-expanded", expanded);
    revealControls();
    toolbarState();
    options.onFrame?.();
  }
  function immersive(value) {
    const next = typeof value === "boolean" ? value : !zen;
    if (next === zen) return;
    expand(next, next);
    (next ? host : controls.zenButton).focus({ preventScroll: true });
  }
  function toggleFullscreen() {
    expand(!expanded, false);
    controls.fullButton.focus({ preventScroll: true });
  }
  board.addEventListener("pointermove", (event) => {
    if (!zen || event.buttons) return;
    const box = board.getBoundingClientRect();
    if (event.clientY < box.top + 66 || event.clientY > box.bottom - 80) revealControls();
  });
  board.addEventListener("pointerdown", (event) => {
    if (zen && (event.pointerType === "touch" || event.target === host)) revealControls();
  });
  board.addEventListener("focusin", (event) => {
    if (zen && event.target.closest(".map-tools")) revealControls();
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      !e.defaultPrevented &&
      expanded &&
      !document.querySelector("dialog[open],.cv-popup,:popover-open") &&
      !drag
    ) {
      e.preventDefault();
      if (zen) immersive(false);
      else toggleFullscreen();
    }
  });

  // A camera stores the world coordinate under the viewport centre. Restoring
  // on another screen leaves that point in view and avoids rescaling the DOM.
  function autoFrame() {
    const { w, h } = dimensions();
    const fitted = fitScale(scene, w, h);
    camera = { x: scene.w / 2, y: scene.h / 2, z: fitted };
    if (fitMode === "read") {
      const node = selectedNode();
      camera.z = mode === "outline" ? 1 : Math.max(mode === "split" ? 0.63 : 0.78, fitted);
      const place = (pos, size, span) => {
        const half = (span - 28) / (2 * camera.z);
        return 2 * half >= size ? size / 2 : clamp(pos, half, size - half);
      };
      if (node) {
        camera.x = place(node.x + node.w / 2, scene.w, w);
        camera.y = place(node.y, scene.h, h);
      }
    }
  }
  function paint() {
    if (!scene) return;
    const { x, y, z } = camera,
      { w, h } = dimensions();
    const dx = w / 2 - x * z,
      dy = h / 2 - y * z;
    world.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + z + ")";
    const spacing = 20 * clamp(z, 0.65, 1.6);
    host.style.backgroundSize = spacing + "px " + spacing + "px";
    host.style.backgroundPosition = dx + "px " + dy + "px";
    controls.level.value = Math.round(z * 100) + "%";
    controls.less.disabled = z <= Math.min(0.16, fitScale(scene, w, h)) + 0.00001;
    controls.more.disabled = z >= 3;
    navigator.hidden = !(mini ?? (w > 490 && (scene.h * z > h || scene.w * z > w)));
    controls.miniButton.setAttribute("aria-pressed", String(!navigator.hidden));
    if (!navigator.hidden) {
      indicator.style.left = (-100 * dx) / (scene.w * z) + "%";
      indicator.style.top = (-100 * dy) / (scene.h * z) + "%";
      indicator.style.width = (100 * w) / (scene.w * z) + "%";
      indicator.style.height = (100 * h) / (scene.h * z) + "%";
    }
    options.onFrame?.();
  }
  function fit() {
    if (!scene) return;
    for (const animation of world.getAnimations({ subtree: true }))
      if (!animation.animationName) animation.cancel();
    fitMode = "fit";
    autoFrame();
    paint();
    changed();
  }
  function reveal(center = false) {
    const n = selectedNode();
    if (!n) return;
    const { w, h } = dimensions(),
      { x, y, z } = camera;
    const dx = (n.x - x) * z + w / 2,
      dy = (n.y - y) * z + h / 2;
    if (
      !center &&
      dx >= 8 &&
      dx + n.w * z < w - 8 &&
      dy > (n.h / 2) * z &&
      dy < h - (n.h / 2) * z &&
      (navigator.hidden || dy < h - 120 || dx + n.w * z < w - 152)
    )
      return;
    fitMode = "free";
    camera.x = n.x + n.w / 2;
    camera.y = n.y;
    if (center) camera.z = Math.max(camera.z, Math.min(1, (w - 28) / n.w));
    // Preserve the context of a small map when jumping to an off-center idea.
    const bounded = (pos, size, span) => {
      const half = (span - 28) / (camera.z * 2);
      return half * 2 >= size ? size / 2 : clamp(pos, half, size - half);
    };
    camera.x = bounded(camera.x, scene.w, w);
    camera.y = bounded(camera.y, scene.h, h);
    paint();
    changed();
  }
  function locate() {
    if (host.hidden) return;
    if (!scene) draw();
    if (!scene) return;
    if (!overview && collapsed.delete(route)) draw();
    const before = world.style.transform;
    reveal(true);
    if (!reduceMotion() && world.animate && before && before !== world.style.transform) {
      world.animate([{ transform: before }, { transform: world.style.transform }], {
        duration: 240,
        easing: "cubic-bezier(.23,.72,.25,1)",
      });
    }
    selectedNode()?.button.focus({ preventScroll: true });
  }

  function zoomBy(factor, dx = 0, dy = 0) {
    if (!scene || !Number.isFinite(factor)) return;
    const { w, h } = dimensions();
    const next = clamp(camera.z * factor, Math.min(0.16, fitScale(scene, w, h)), 3);
    camera.x += dx * (1 / camera.z - 1 / next);
    camera.y += dy * (1 / camera.z - 1 / next);
    camera.z = next;
    fitMode = "free";
    paint();
    changed();
  }
  function pan(dx, dy) {
    camera.x += dx / camera.z;
    camera.y += dy / camera.z;
    fitMode = "free";
    paint();
    changed();
  }
  host.addEventListener(
    "wheel",
    (e) => {
      if (!scene || (!e.deltaX && !e.deltaY)) return;
      const box = host.getBoundingClientRect();
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.height : 1;
      if (e.ctrlKey || e.metaKey || e.altKey || (!e.deltaX && !e.shiftKey && mode !== "outline")) {
        e.preventDefault();
        const multiplier = e.ctrlKey || e.metaKey ? 0.008 : 0.002;
        zoomBy(
          Math.exp(clamp(-e.deltaY * k * multiplier, -0.6, 0.6)),
          e.clientX - box.left - box.width / 2,
          e.clientY - box.top - box.height / 2,
        );
      } else if (expanded || scene.h * camera.z > box.height || scene.w * camera.z > box.width) {
        if (mode === "outline" && !e.deltaX) {
          const limit = Math.max(0, (scene.h * camera.z - box.height) / 2 + 14);
          const offset = (camera.y - scene.h / 2) * camera.z;
          const delta = clamp(offset + k * e.deltaY, -limit, limit) - offset;
          if (Math.abs(delta) < 0.01) return;
          pan(0, delta);
        } else pan(k * e.deltaX, k * e.deltaY);
        e.preventDefault();
      }
    },
    { passive: false },
  );

  let drag,
    pinch,
    blocked = false,
    autoPan;
  const pointers = new Map();
  function pointerPair() {
    const [a, b] = pointers.values(),
      box = host.getBoundingClientRect();
    return {
      distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      x: (a.x + b.x - box.width) / 2 - box.left,
      y: (a.y + b.y - box.height) / 2 - box.top,
    };
  }
  function clearTarget() {
    drag?.target?.el.classList.remove(
      "bl-target",
      "bl-before",
      "bl-after",
      "bl-child",
      "bl-link",
      "bl-move",
    );
    overlay.replaceChildren();
  }
  function cancelDrag() {
    clearTarget();
    cancelAnimationFrame(autoPan);
    if (drag?.moving && drag.free && drag.family) {
      for (const n of drag.family) {
        n.el.style.translate = "";
        n.el.classList.remove("bl-lift");
      }
    }
    drag = null;
    host.classList.remove("bl-panning", "bl-dragging");
    ghost.hidden = true;
  }
  function setHand(enabled) {
    hand = enabled;
    host.classList.toggle("bl-hand", hand);
  }
  // The hand and selection tools also work when the pointer has left the
  // canvas. Release on blur so returning to the tab never moves a node.
  window.addEventListener("blur", () => {
    setHand(false);
    pointers.clear();
    pinch = null;
    cancelDrag();
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") setHand(false);
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        host.hidden ||
        !scene ||
        e.isComposing ||
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector("dialog[open],.cv-popup,:popover-open") ||
        e.target.closest("input,textarea,select,[contenteditable=true]")
      )
        return;
      if (
        e.code === "Space" &&
        (host.contains(e.target) ||
          e.target === document.body ||
          (host.matches(":hover") && !e.target.closest("button,a")))
      ) {
        e.preventDefault();
        setHand(true);
        return;
      }
      if (e.key !== "Escape" || (!drag && !boxing && !linking)) return;
      e.preventDefault();
      e.stopPropagation();
      if (drag) {
        blocked = true;
        cancelDrag();
      } else if (linking) stopLink();
      else boxSelect(false);
    },
    true,
  );
  function at(x, y) {
    const box = world.getBoundingClientRect(),
      o = origin(scene);
    return { x: (x - box.left) / camera.z - o.x, y: (y - box.top) / camera.z - o.y };
  }
  host.addEventListener("dblclick", (e) => {
    if (
      frozen ||
      !options.createAt ||
      !scene ||
      e.defaultPrevented ||
      hand ||
      linking ||
      e.target.closest(".bl-node,.bl-minimap,.bl-relation,.bl-link-label,.bl-aux")
    )
      return;
    e.preventDefault();
    options.createAt(at(e.clientX, e.clientY));
  });
  function rectangle() {
    const { startX, startY, x, y } = drag;
    return {
      left: Math.min(x, startX),
      right: Math.max(x, startX),
      top: Math.min(y, startY),
      bottom: Math.max(y, startY),
    };
  }
  function selectArea() {
    const r = rectangle(),
      box = host.getBoundingClientRect();
    overlay.replaceChildren(
      svg("rect", {
        x: r.left - box.left,
        y: r.top - box.top,
        width: r.right - r.left,
        height: r.bottom - r.top,
      }),
    );
  }
  function freeDrop() {
    const { node, family, start } = drag;
    const pt = at(drag.x, drag.y),
      dx = pt.x - start.x,
      dy = pt.y - start.y;
    const drop = (drag.placement = drag.suppressSnap
      ? { dx, dy }
      : magnet(scene, node, family, { x: dx, y: dy }, 7 / camera.z));
    overlay.replaceChildren();
    const { w, h } = dimensions();
    if (drop.sx != null) {
      const x = w / 2 + (drop.sx - camera.x) * camera.z;
      overlay.append(svg("line", { x1: x, y1: 0, x2: x, y2: h }));
    }
    if (drop.sy != null) {
      const y = h / 2 + (drop.sy - camera.y) * camera.z;
      overlay.append(svg("line", { x1: 0, y1: y, x2: w, y2: y }));
    }
    for (const n of family)
      if (!itemOf(map, n)?.pinned) {
        n.el.style.translate = drop.dx + "px " + drop.dy + "px";
        n.el.classList.add("bl-lift");
      }
    // Preview the new edge from the stationary parent to the dragged root.
    if (node.parent) {
      const sx = w / 2 + (node.parent.x + node.parent.w - camera.x) * camera.z,
        sy = h / 2 + (node.parent.y - camera.y) * camera.z;
      const tx = w / 2 + (node.x + drop.dx - camera.x) * camera.z,
        ty = h / 2 + (node.y + drop.dy - camera.y) * camera.z;
      showEdge(sx, sy, tx, ty);
    }
  }
  function showEdge(x, y, tx, ty) {
    const mid = (x + tx) / 2;
    overlay.append(
      svg("path", { d: ["M", x, y, "C", mid, y, mid, ty, tx, ty].join(" ") }),
      svg("circle", { cx: tx, cy: ty, r: 4 }),
    );
  }
  function navigate(x, y) {
    const box = navigator.getBoundingClientRect();
    camera.x = clamp((x - box.left) / box.width, 0, 1) * scene.w;
    camera.y = clamp((y - box.top) / box.height, 0, 1) * scene.h;
    fitMode = "free";
    paint();
    changed();
  }

  function markDrop() {
    if (drag.free) return freeDrop();
    clearTarget();
    const { x, y, node, link, family } = drag;
    const other = data(document.elementFromPoint(x, y));
    const valid =
      other &&
      other.i >= 0 &&
      other !== node &&
      (link
        ? other.part === "idea"
        : !family.has(other) && (node.part !== "branch" || node.i !== other.i));
    drag.target = valid ? other : null;
    const vp = host.getBoundingClientRect();
    const from = node.el.getBoundingClientRect();
    let tx = x,
      ty = y;
    if (valid) {
      const box = other.el.getBoundingClientRect();
      const ratio = (y - box.top) / Math.max(box.height, 1);
      if (link) drag.zone = "link";
      else if (
        node.part === "idea" &&
        other.part === "idea" &&
        other.uid &&
        ratio >= 0.28 &&
        ratio <= 0.72
      )
        drag.zone = "child";
      else drag.zone = other.part === "idea" ? (ratio > 0.5 ? "after" : "before") : "move";
      other.el.classList.add("bl-target", "bl-" + drag.zone);
      tx = from.right < box.left ? box.left : box.right;
      ty =
        drag.zone === "before" ? box.top : drag.zone === "after" ? box.bottom : box.top + box.height / 2;
    }
    const sx = from.left + (tx > from.left + from.width / 2 ? from.width : 0);
    showEdge(sx - vp.left, from.top + from.height / 2 - vp.top, tx - vp.left, ty - vp.top);
    ghost.textContent = valid ? text(drag.zone) + " · " + other.name : link ? text("link") : node.name;
    ghost.style.left = clamp(x - vp.left + 12, 4, vp.width - ghost.offsetWidth - 5) + "px";
    ghost.style.top = clamp(y - vp.top + 14, 5, vp.height - ghost.offsetHeight - 5) + "px";
  }
  function nearEdge() {
    if (!drag?.moving || !drag.node) return;
    const box = host.getBoundingClientRect();
    const speed = (d, size) => (d < 24 ? -7 : d > size - 24 ? 7 : 0);
    const dx = speed(drag.x - box.left, box.width),
      dy = speed(drag.y - box.top, box.height);
    if (dx || dy) {
      pan(dx, dy);
      markDrop();
    }
    autoPan = requestAnimationFrame(nearEdge);
  }
  host.addEventListener("pointerdown", (e) => {
    blocked = false;
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.target.closest(".bl-fold,.bl-link-label,.bl-link-hit,.bl-aux:not(.bl-link)") ||
      !scene
    )
      return;
    const n = data(e.target);
    const link = !!e.target.closest(".bl-link");
    const selecting = !hand && !frozen && options.selectMany && (boxing || (!n && e.shiftKey));
    if (!selecting && (e.shiftKey || e.metaKey || e.ctrlKey || e.altKey)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.target.setPointerCapture(e.pointerId);
    if (pointers.size >= 2) {
      cancelDrag();
      pinch = pointerPair();
      blocked = true;
      return;
    }
    const free = mode === "free" && !link;
    drag = {
      startX: e.clientX,
      startY: e.clientY,
      start: at(e.clientX, e.clientY),
      x: e.clientX,
      y: e.clientY,
      time: e.timeStamp,
      node: !hand && !selecting && !frozen && n?.i >= 0 ? n : null,
      mini: navigator.contains(e.target),
      selecting,
      link,
      free,
    };
    if (drag.mini) navigate(e.clientX, e.clientY);
  });
  host.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const x = e.clientX,
      y = e.clientY;
    pointers.set(e.pointerId, { x, y });
    if (pinch && pointers.size >= 2) {
      const next = pointerPair();
      zoomBy(next.distance / pinch.distance, pinch.x, pinch.y);
      pan(pinch.x - next.x, pinch.y - next.y);
      pinch = next;
      return;
    }
    if (!drag) return;
    if (drag.mini) return navigate(x, y);
    if (!drag.moving) {
      if (Math.hypot(x - drag.startX, y - drag.startY) < 6) return;
      // A scroll that starts on a label should not move a user's saved idea.
      if (!drag.link && e.pointerType === "touch" && e.timeStamp - drag.time < 320) drag.node = null;
      if (drag.node && drag.free && itemOf(map, drag.node)?.pinned) {
        blocked = true;
        cancelDrag();
        options.notify?.(text("locked"));
        return;
      }
      drag.moving = blocked = true;
      if (!drag.selecting) host.classList.add(drag.node ? "bl-dragging" : "bl-panning");
      if (drag.node) {
        drag.family = descendants(scene, drag.node);
        ghost.hidden = drag.free;
        autoPan = requestAnimationFrame(nearEdge);
      }
    }
    if (!drag.node && !drag.selecting) pan(drag.x - x, drag.y - y);
    drag.x = x;
    drag.y = y;
    drag.suppressSnap = e.altKey;
    if (drag.node) markDrop();
    if (drag.selecting) selectArea();
  });
  function endPointer(e) {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size < 2) pinch = null;
    if (!drag) return;
    const { target, node, zone, link, selecting, moving, placement, family } = drag;
    const r = rectangle();
    cancelDrag();
    if (frozen || e.type !== "pointerup") return;
    if (selecting && moving) {
      const selected = scene.nodes
        .filter((n) => {
          if (!n.uid) return false;
          const box = n.el.getBoundingClientRect();
          return (
            box.left <= r.right && box.right >= r.left && box.bottom >= r.top && box.top <= r.bottom
          );
        })
        .map((n) => n.uid);
      boxSelect(false);
      if (selected.length) options.selectMany?.(selected);
      return;
    }
    if (placement) {
      if (Math.abs(placement.dx) + Math.abs(placement.dy) > 0.001)
        applyPositions(node, family, placement.dx, placement.dy);
      return;
    }
    if (!target) return;
    if (link) {
      stopLink();
      options.connect?.(node.uid, target.uid);
      return;
    }
    const move = { part: node.part, route: node.i, stop: node.j, destination: target.i };
    if (node.part !== "branch") {
      if (target.part === "idea") move.before = target.j + (zone !== "before" ? 1 : 0);
      if (node.part === "idea") {
        const peer = map.routes[target.i].stops[target.j];
        move.parentId =
          target.part !== "idea" ? null : zone === "child" ? target.uid : peer.parentId || null;
        move.subtopic = target.part === "branch" ? "" : peer.subtopic || "";
      }
    }
    options.move(move);
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    host.addEventListener(type, endPointer);
  host.addEventListener(
    "click",
    (e) => {
      if ((blocked || hand) && e.detail) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      blocked = false;
    },
    true,
  );

  host.addEventListener("focusin", (e) => {
    const n = data(e.target);
    if (!n || !e.target.matches(":focus-visible")) return;
    const box = host.getBoundingClientRect(),
      child = n.el.getBoundingClientRect();
    if (
      child.left < box.left ||
      child.right > box.right ||
      child.top < box.top ||
      child.bottom > box.bottom
    )
      pan(
        (child.left + child.right - box.left - box.right) / 2,
        (child.top + child.bottom - box.top - box.bottom) / 2,
      );
  });
  host.addEventListener("keydown", (e) => {
    if (
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest("input,textarea,select,[contenteditable=true]")
    )
      return;
    if (e.shiftKey && e.key.startsWith("Arrow")) {
      e.preventDefault();
      pan(
        e.key === "ArrowRight" ? 48 : e.key === "ArrowLeft" ? -48 : 0,
        e.key === "ArrowDown" ? 48 : e.key === "ArrowUp" ? -48 : 0,
      );
      return;
    }
    const n = data(e.target) || selectedNode();
    if (!n) return;
    if (e.key === "Escape" && drag) {
      blocked = true;
      cancelDrag();
    } else if (e.key === "+" || e.key === "=") zoomBy(1.25);
    else if (e.key === "-") zoomBy(0.8);
    else if (e.key === "0") fit();
    else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      const next = e.key === "ArrowRight" || e.key === "ArrowDown";
      const within = e.key === "ArrowLeft" || e.key === "ArrowRight";
      const list = scene.nodes.filter(
        (item) => item.button && (!within || item.i === n.i) && (within || item.part !== "group"),
      );
      const index = Math.max(0, list.indexOf(n));
      const to =
        e.key === "Home"
          ? list[0]
          : e.key === "End"
            ? list.at(-1)
            : list[(index + (next ? 1 : -1) + list.length) % list.length];
      options.pick(to.i, to.j, to.part === "branch" ? "route" : "station");
      (to.button.isConnected ? to : selectedNode())?.button.focus({ preventScroll: true });
    } else return;
    e.preventDefault();
  });

  const appearance = new MutationObserver(() => {
    if (scene && !host.hidden) options.onFrame?.();
  });
  appearance.observe(board.closest(".shell"), { attributes: true, attributeFilter: ["data-style"] });

  const resize = new ResizeObserver(() => {
    const { w, h } = dimensions();
    if (!map || !w || !h || (w === previousSize?.w && h === previousSize?.h)) return;
    if ((!layout && w < 470 !== (mode === "outline")) || mode === "outline" || !scene) draw();
    else {
      previousSize = { w, h };
      if (fitMode !== "free") autoFrame();
      paint();
    }
  });
  resize.observe(host);
  return {
    render,
    select,
    zoomBy,
    fit,
    locate,
    focus,
    restore,
    state,
    reset,
    toggleFullscreen,
    immersive,
    setLayout,
    toggleRegions,
    boxSelect,
    pin,
  };
}
