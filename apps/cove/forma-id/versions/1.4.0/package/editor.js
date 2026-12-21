"use strict";
const $ = (id) => document.getElementById(id);
const ctx = (c) => c.getContext("2d");
function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c;
}
let source,
  mask,
  subject,
  position,
  faces = [],
  sample = true,
  sampleIndex = 0,
  comparing = false,
  guide = false,
  busy = false,
  loadId = 0;
let format = formats[0],
  dpi = 300,
  sheet = false,
  color = null,
  lastBackdrop = null;
// Keep adjustments per size during this edit. Never persist photos or face data.
const crops = new Map();
const limitsBySize = new Map();
const formatKey = (f) => [f.id, f.w, f.h, f.unit].join("/");
const detect = FaceKit.createFaceSampler();
let segment;
function fit(redraw = true) {
  position = framing(source, faces.length === 1 ? faces[0] : null, format);
  if (redraw) paint();
}
function area() {
  const a = cropArea(source, format, position);
  position.x = a.x;
  position.y = a.y;
  return a;
}
// Keep the background fixed as the portrait is moved. Use the same cover crop
// for the dialog, edge editor, Chat proof, print tiles and full JPEG.
function fillBackground(c, background) {
  const g = ctx(c),
    { width: w, height: h } = c;
  let fill = background || "#fff";
  if (background?.from) {
    fill = g.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, background.from);
    fill.addColorStop(1, background.to);
  }
  g.fillStyle = background?.image ? "#fff" : fill;
  g.fillRect(0, 0, w, h);
  if (background?.image) {
    const { image, x, y, zoom } = background;
    const scale = Math.max(w / image.width, h / image.height) * zoom;
    const sw = w / scale,
      sh = h / scale;
    g.drawImage(image, (image.width - sw) * x, (image.height - sh) * y, sw, sh, 0, 0, w, h);
  }
}
function draw(c, fg = color ? subject : source, background = color, crop = area()) {
  const g = ctx(c),
    { x, y, w, h } = crop;
  g.imageSmoothingQuality = "high";
  fillBackground(c, background);
  g.drawImage(fg, x - w / 2, y - h / 2, w, h, 0, 0, c.width, c.height);
}
function cut(m) {
  const cutout = canvas(source.width, source.height),
    g = ctx(cutout);
  g.drawImage(source, 0, 0);
  if (edgeColors) g.drawImage(edgeColors, 0, 0, cutout.width, cutout.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(m, 0, 0, cutout.width, cutout.height);

  return cutout;
}
let edgeColors;
function getMask() {
  if (mask) return;
  segment ??= FaceKit.segment();
  const m = segment(source, 0, 0, source.width, source.height);
  const k = Math.min(1, 1680 / Math.max(source.width, source.height));
  const matte = canvas(source.width * k, source.height * k);
  ctx(matte).drawImage(m, 0, 0, matte.width, matte.height);
  edgeColors = refineMatte(source, matte, faces.length === 1 ? faces[0] : null);
  subject = cut(matte);
  mask = matte;
}
// Require a band of foreground pixels near the face, ignoring isolated flyaways.
// If segmentation is inconclusive the editor still supports manual cropping.
function locateCrown() {
  if (faces.length !== 1 || !Number.isFinite(faces[0].span)) return;
  const face = faces[0];
  try {
    getMask();
    const { width: w, height: h } = mask;
    const k = h / source.height,
      span = face.span * k;
    const start = Math.max(0, Math.round(face.x * k - span));
    const end = Math.min(w, Math.ceil(face.x * k + span));
    const data = ctx(mask).getImageData(0, 0, w, h).data;
    for (let y = 0; y < face.y * k; y++) {
      let count = 0;
      for (let x = start; x < end; x++) if (data[(y * w + x) * 4 + 3] > 128) count++;
      if (count < span * 0.14) continue;
      const distance = (face.y - y / k) / face.span;
      if (distance > 1.3 && distance < 3.5) face.crown = y / k;
      break;
    }
  } catch {
    mask = subject = null;
  }
}
// Test the same visible crop that will be exported, not the whole source image.
const matteProbe = canvas(48, 48);
function hasForeground(m) {
  if (!m || !source) return false;
  const a = area(),
    g = ctx(matteProbe);
  const sx = m.width / source.width,
    sy = m.height / source.height;
  g.clearRect(0, 0, 48, 48);
  g.imageSmoothingQuality = "high";
  g.drawImage(m, (a.x - a.w / 2) * sx, (a.y - a.h / 2) * sy, a.w * sx, a.h * sy, 0, 0, 48, 48);
  const pixels = g.getImageData(0, 0, 48, 48).data;
  let coverage = 0;
  for (let i = 3; i < pixels.length; i += 4) coverage += pixels[i];
  return coverage > 48 * 48 * 255 * 0.005;
}
function scaledImage(photo) {
  const scale = Math.min(1, 3200 / Math.max(photo.naturalWidth, photo.naturalHeight));
  if (
    !photo.naturalWidth ||
    photo.naturalWidth * photo.naturalHeight > 60000000 ||
    Math.min(photo.naturalWidth, photo.naturalHeight) * scale < 48
  )
    throw Error("Image dimensions");
  const next = canvas(photo.naturalWidth * scale, photo.naturalHeight * scale);
  ctx(next).imageSmoothingQuality = "high";
  ctx(next).drawImage(photo, 0, 0, next.width, next.height);
  return next;
}
function showPhoto(photo, isSample, index, reset) {
  const next = scaledImage(photo);
  const found = detect(next, 0, 0, next.width, next.height);
  const chosenColor = reset ? null : color;
  const keepSheet = !reset && sheet;
  crops.clear();
  if (reset) {
    limitsBySize.clear();
    lastBackdrop = null;
  }
  source = next;
  $("original").width = tilePreview.width = 0;
  $("leftPrint").width = $("rightPrint").width = 0;
  sample = isSample;
  sampleIndex = index;
  comparing = false;
  faces = found;
  mask = subject = color = edgeColors = null;
  locateCrown();
  fit(false);
  if (chosenColor && found.length === 1) {
    try {
      getMask();
      if (hasForeground(mask)) color = chosenColor;
    } catch {
      mask = subject = null;
    }
  }
  sheet = keepSheet;
  guide = false;
  $("sample").hidden = !sample;
  $("clear").hidden = sample;
  update();
  flash();
  $("notice").hidden = true;
  if (!sample && found.length === 1) notify(t(chosenColor && !color ? "noSubject" : "aligned"), 1900);
}
function turn(c) {
  const next = canvas(c.height, c.width),
    g = ctx(next);
  g.translate(next.width, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(c, 0, 0);
  return next;
}
async function readImage(file, url) {
  if (file) {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 25 * 1024 * 1024)
      throw Error("Unsupported file");
    url = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onabort = r.onerror = reject;
      r.readAsDataURL(file);
    });
  }
  const photo = new Image();
  photo.crossOrigin = "anonymous";
  photo.src = url;
  await photo.decode();
  return photo;
}
async function load(file, index = sampleIndex, reset = false) {
  const request = ++loadId;
  busy = true;
  $("export").disabled = $("share").disabled = true;
  try {
    if (file) notify(t("reading"));
    const photo = await readImage(file, $("portraits").children[index].dataset.src);
    if (request !== loadId) return;
    if (dialog.open) closeModal();
    showPhoto(photo, !file, index, reset);
  } catch {
    if (request === loadId) notify(t(file ? "fileError" : "sampleError"), 5200);
  } finally {
    if (request === loadId) {
      busy = false;
      $("export").disabled = $("share").disabled = !source;
    }
  }
}
function compose(c, photo, plan) {
  const g = ctx(c);
  if (!plan) {
    g.drawImage(photo, 0, 0, c.width, c.height);
    return;
  }
  const { width, height, rows, cols, x, y, gap } = plan,
    { w, h } = sizeOf(format, dpi);
  g.save();
  g.scale(c.width / width, c.height / height);
  g.fillStyle = "#fff";
  g.fillRect(0, 0, width, height);
  g.strokeStyle = "#505050";
  g.lineWidth = dpi / 240;
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++) {
      const left = x + k * (w + gap),
        top = y + r * (h + gap);
      g.drawImage(photo, left, top, w, h);
      g.beginPath();
      for (const dx of [-1, 1])
        for (const dy of [-1, 1]) {
          const px = dx < 0 ? left : left + w,
            py = dy < 0 ? top : top + h;
          g.moveTo(px + dx * gap * 0.42, py);
          g.lineTo(px + dx * 2, py);
          g.moveTo(px, py + dy * gap * 0.42);
          g.lineTo(px, py + dy * 2);
        }
      g.stroke();
    }
  g.restore();
}
function resizePaper() {
  const space = $("space"),
    paper = $("paper"),
    small = innerWidth <= 800;
  const border = 2 * parseFloat(getComputedStyle(paper).paddingLeft);
  const room = innerWidth < 400 ? 26 : small ? 48 : 82;
  const plan = sheet && sheetPlan(format, dpi);
  const { w, h } = plan ? { w: plan.width, h: plan.height } : format;
  const scale = Math.max(
    0.01,
    Math.min((space.clientWidth - border - 12) / w, (space.clientHeight - border - room) / h),
  );
  paper.style.width = w * scale + border + "px";
  paper.style.height = h * scale + border + "px";
  paper.style.setProperty("--fan", Math.min(38, space.clientWidth * 0.05) + "px");
}
const tilePreview = canvas(1, 1);
function paint() {
  if (!source) return;
  const p = sheet ? tilePreview : $("preview"),
    s = (sheet ? 600 : 1200) / Math.max(format.w, format.h);
  if (p.width !== Math.round(format.w * s) || p.height !== Math.round(format.h * s)) {
    p.width = Math.round(format.w * s);
    p.height = Math.round(format.h * s);
  }
  draw(p);
  updateChecks();
  if ($("stage").classList.contains("has-sample")) {
    for (const side of ["leftPrint", "rightPrint"]) {
      const print = $(side);
      print.width = Math.round(p.width / 3);
      print.height = Math.round(p.height / 3);
      draw(print, subject, side === "leftPrint" ? "#ffcb9f" : "#99d7f5");
    }
  }
  if (comparing) {
    const original = $("original");
    if (original.width !== p.width || original.height !== p.height) {
      original.width = p.width;
      original.height = p.height;
    }
    draw(original, source, null);
  }
  $("zoom").value = Math.round(position.zoom * 100);
  $("percent").value = $("zoom").value + "%";
  $("less").setAttribute("aria-disabled", position.zoom <= 1);
  $("more").setAttribute("aria-disabled", position.zoom >= 4);
  const plan = sheetPlan(format, dpi);
  if (sheet && plan) {
    if (view.width !== (plan.width / dpi) * 260 || view.height !== (plan.height / dpi) * 260) {
      view.width = (plan.width / dpi) * 260;
      view.height = (plan.height / dpi) * 260;
    }
    compose(view, p, plan);
  }
  for (const key of ["single", "sheet"]) {
    const c = $(key).querySelector("canvas"),
      tile = key === "sheet";
    if (tile && !plan) {
      c.width = 0;
      continue;
    }
    const ratio = tile ? plan.width / plan.height : format.w / format.h;
    if (c.width !== Math.round(200 * ratio) || c.height !== 200) {
      c.height = 200;
      c.width = Math.round(200 * ratio);
    }
    compose(c, p, tile ? plan : null);
  }
}
function flash() {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("preview").animate([{ opacity: 0.56 }, { opacity: 1 }], { duration: 240 });
}
function setZoom(v) {
  position.zoom = clampTo(v / 100, 1, 4);
  paint();
}
function move(x, y) {
  const a = area();
  const plan = sheet && sheetPlan(format, dpi);
  position.x -= x * a.w * (plan?.cols || 1);
  position.y -= y * a.h * (plan?.rows || 1);
  paint();
}
let drag;
const view = $("preview");
view.onpointerdown = (e) => {
  if (!source || e.button !== 0) return;
  view.setPointerCapture(e.pointerId);
  drag = e;
};
view.onpointermove = (e) => {
  if (!drag || !view.hasPointerCapture(e.pointerId)) return;
  move((e.clientX - drag.clientX) / view.clientWidth, (e.clientY - drag.clientY) / view.clientHeight);
  drag = e;
};
view.onlostpointercapture = () => {
  drag = null;
};
view.onkeydown = (e) => {
  const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  if (!dirs[e.key] || !source) return;
  e.preventDefault();
  move(...dirs[e.key].map((n) => n * (e.shiftKey ? 0.05 : 0.005)));
};
$("rotate").onclick = () => {
  if (!source) return;
  crops.clear();
  source = turn(source);
  if (edgeColors) edgeColors = turn(edgeColors);
  if (mask) {
    mask = turn(mask);
    subject = turn(subject);
  }
  faces = detect(source, 0, 0, source.width, source.height);
  locateCrown();
  fit();
  flash();
};
$("fit").onclick = () => {
  if (source) {
    fit();
    notify(t(faces.length === 1 ? "aligned" : "manual"));
    flash();
  }
};
$("zoom").oninput = (e) => setZoom(+e.target.value);
$("less").onclick = () => setZoom(+$("zoom").value - 10);
$("more").onclick = () => setZoom(+$("zoom").value + 10);
$("guides").onclick = () => {
  if (sheet) {
    $("single").click();
    return;
  }
  guide = !guide;
  comparing = false;
  update();
};
new ResizeObserver(resizePaper).observe($("space"));
$("import").onclick = () => $("file").click();
$("file").onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (f) load(f);
};
document.addEventListener("paste", (e) => {
  if (!$("modal").open && e.clipboardData?.files.length) load(e.clipboardData.files[0]);
});
document.addEventListener("dragover", (e) => {
  e.preventDefault();
  if (!$("modal").open && e.dataTransfer.types.includes("Files")) $("drop").hidden = false;
});
document.addEventListener("dragleave", (e) => {
  if (!e.relatedTarget) $("drop").hidden = true;
});
document.addEventListener("drop", (e) => {
  e.preventDefault();
  $("drop").hidden = true;
  if (!$("modal").open && e.dataTransfer.files.length) load(e.dataTransfer.files[0]);
});
function exportCanvas() {
  const { w, h } = sizeOf(format, dpi),
    photo = canvas(w, h);
  draw(photo);
  let result = photo;
  if (sheet) {
    const plan = sheetPlan(format, dpi);
    result = canvas(plan.width, plan.height);
    compose(result, photo, plan);
  }
  return result;
}
function encodeJPEG(result, quality) {
  const url = result.toDataURL("image/jpeg", quality);
  if (!url.startsWith("data:image/jpeg;base64,")) throw Error("JPEG unavailable");
  const encoded = url.slice(url.indexOf(",") + 1);
  if (format.unit === "px") return { url, bytes: atob(encoded).length };
  const bytes = withDensity(
    Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)),
    dpi,
  );
  let text = "";
  for (let i = 0; i < bytes.length; i += 16384) text += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return { url: "data:image/jpeg;base64," + btoa(text), bytes: bytes.length };
}
// Preserve the exact dimensions and density. Do not present an oversized download as a match.
function fitJPEG(result, maxKB) {
  const encode = (q) => encodeJPEG(result, q / 100);
  const upper = encode(96);
  if (!maxKB || upper.bytes <= maxKB * 1000) return upper;
  let lo = 32,
    hi = 95,
    best = null;
  while (lo <= hi) {
    const q = Math.floor((lo + hi) / 2),
      candidate = encode(q);
    if (candidate.bytes <= maxKB * 1000) {
      best = candidate;
      lo = q + 1;
    } else hi = q - 1;
  }
  return best;
}
// The editor operates on a draft. Zoom and contrast affect only the loupe,
// never the crop, selected background or finished pixels.
function refine() {
  getMask();
  const iconButton = (id) => '<button type="button" id="' + id + '"><i>' + icon(id) + "</i></button>";
  const scales = [1, 2, 4];
  modal(
    t("refine"),
    '<div id="edgeTools"><div class="row" id="edgeZoom">' +
      scales.map((z) => '<button type="button" id="mag' + z + '">' + z + "×</button>").join("") +
      "</div>" +
      iconButton("inspect") +
      iconButton("undo") +
      iconButton("redo") +
      "</div>" +
      '<div id="workspace"><canvas id="maskView" tabindex="0"></canvas><div id="tip" hidden></div></div>' +
      '<div class="row" id="edgeModes">' +
      button("erase") +
      button("restore") +
      button("pan") +
      "</div>" +
      '<label class="row" id="brushSize">' +
      t("brush") +
      '<input id="radius" type="range" min="1" max="15" value="5"></label>' +
      '<p class="note" id="brushTip"></p><p role="alert" id="maskError" hidden></p>' +
      button("apply", "primary"),
  );
  const board = $("maskView"),
    tip = $("tip");
  for (const id of ["inspect", "undo", "redo"]) label($(id), t(id));
  label(board, t("moveTip"));
  const factor = 1050 / Math.max(format.w, format.h);
  board.width = Math.round(format.w * factor);
  board.height = Math.round(format.h * factor);
  const crop = area(),
    sx = mask.width / source.width,
    sy = mask.height / source.height;
  const working = canvas(mask.width, mask.height),
    cleanup = canvas(mask.width, mask.height);
  const fg = canvas(board.width, board.height),
    backdrop = canvas(board.width, board.height);
  const b = ctx(board),
    g = ctx(fg),
    bg = color || "#ffffff";
  fillBackground(backdrop, bg);
  const pixel = ctx(backdrop).getImageData(0, 0, 1, 1).data;
  const contrast = pixel[0] + pixel[1] * 2 + pixel[2] > 505 ? "#172036" : "#fff";
  const history = [],
    future = [];
  let tool = "erase",
    zoom = 1,
    u = 0.5,
    v = 0.5,
    inspect = false,
    drag = null;
  const rect = () => ({
    x: crop.x + crop.w * (u - 0.5),
    y: crop.y + crop.h * (v - 0.5),
    w: crop.w / zoom,
    h: crop.h / zoom,
  });
  function drawLayer(context, layer, x, y, w, h) {
    context.drawImage(layer, x, y, w, h, 0, 0, board.width, board.height);
  }
  function render() {
    const a = rect(),
      x = a.x - a.w / 2,
      y = a.y - a.h / 2;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, board.width, board.height);
    drawLayer(g, source, x, y, a.w, a.h);
    drawLayer(g, cleanup, x * sx, y * sy, a.w * sx, a.h * sy);
    g.globalCompositeOperation = "destination-in";
    drawLayer(g, working, x * sx, y * sy, a.w * sx, a.h * sy);
    if (inspect) fillBackground(board, contrast);
    else
      drawLayer(
        b,
        backdrop,
        (u - 0.5 / zoom) * board.width,
        (v - 0.5 / zoom) * board.height,
        board.width / zoom,
        board.height / zoom,
      );
    b.drawImage(fg, 0, 0);
    $("undo").disabled = !history.length;
    $("redo").disabled = !future.length;
  }
  function tools() {
    if (zoom === 1 && tool === "pan") tool = "erase";
    for (const k of ["erase", "restore", "pan"]) pressed(k, tool === k);
    $("pan").disabled = zoom === 1;
    $("radius").disabled = tool === "pan";
    board.style.cursor = tool === "pan" ? "grab" : "none";
    tip.hidden = true;
    pressed("inspect", inspect);
    for (const z of scales) pressed("mag" + z, z === zoom);
    $("brushTip").textContent = t(
      inspect ? "previewTip" : tool === "pan" ? "moveTip" : !color ? "whiteTip" : "brushTip",
    );
    $("brushTip").hidden = !$("maskError").hidden;
  }
  function center(x, y) {
    const bound = 0.5 / zoom;
    u = clampTo(x, bound, 1 - bound);
    v = clampTo(y, bound, 1 - bound);
    render();
  }
  for (const z of scales)
    $("mag" + z).onclick = () => {
      zoom = z;
      tools();
      center(u, v);
    };
  for (const id of ["erase", "restore", "pan"])
    $(id).onclick = () => {
      tool = id;
      tools();
    };
  $("inspect").onclick = () => {
    inspect = !inspect;
    tools();
    render();
  };
  // Replay vector strokes for undo. A full bitmap per stroke is expensive,
  // especially on large portraits. Restore also recovers the original RGB.
  function ink(context, line, x, y, erase) {
    context.globalCompositeOperation = erase ? "destination-out" : "source-over";
    context.lineWidth = line.width;
    context.lineCap = "round";
    context.strokeStyle = "#fff";
    context.beginPath();
    context.moveTo(x[0], x[1]);
    context.lineTo(y[0] + 0.01, y[1]);
    context.stroke();
  }
  function paintPoint(line, i) {
    const x = line.points[Math.max(0, i - 1)],
      y = line.points[i];
    ink(ctx(working), line, x, y, line.erase);
    if (!line.erase) ink(ctx(cleanup), line, x, y, true);
  }
  function replay() {
    for (const [dest, src] of [
      [working, mask],
      [cleanup, edgeColors],
    ]) {
      const context = ctx(dest);
      context.globalCompositeOperation = "copy";
      context.drawImage(src, 0, 0);
    }
    for (const line of history) for (let i = 0; i < line.points.length; i++) paintPoint(line, i);
    $("maskError").hidden = true;
    tools();
    render();
  }
  function undo(from, to, id) {
    if (!from.length || drag) return;
    to.push(from.pop());
    replay();
    if ($(id).disabled) $(tool).focus({ preventScroll: true });
  }
  $("undo").onclick = () => undo(history, future, "undo");
  $("redo").onclick = () => undo(future, history, "redo");
  function move(e) {
    const r = board.getBoundingClientRect();
    if (tool !== "pan") {
      const parent = $("workspace").getBoundingClientRect();
      tip.hidden = false;
      tip.style.width = (r.width * $("radius").value) / 100 + "px";
      tip.style.left = e.clientX - parent.left + "px";
      tip.style.top = e.clientY - parent.top + "px";
    }
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.line) {
      center(drag.u - (e.clientX - drag.x) / r.width / zoom, drag.v - (e.clientY - drag.y) / r.height / zoom);
      return;
    }
    const a = rect(),
      line = drag.line;
    const x = (a.x + ((e.clientX - r.left) / r.width - 0.5) * a.w) * sx;
    const y = (a.y + ((e.clientY - r.top) / r.height - 0.5) * a.h) * sy;
    line.points.push([x, y]);
    paintPoint(line, line.points.length - 1);
    render();
  }
  board.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return;
    board.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, u, v };
    if (tool !== "pan") {
      $("maskError").hidden = true;
      tools();
      future.length = 0;
      drag.line = { erase: tool === "erase", width: $("radius").value * 0.01 * rect().w * sx, points: [] };
      history.push(drag.line);
    }
    move(e);
  };
  board.onpointermove = move;
  board.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) drag = null;
    tip.hidden = true;
  };
  board.onpointerleave = () => (tip.hidden = true);
  board.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow") || drag || zoom === 1) return;
    e.preventDefault();
    const step = 0.15 / zoom;
    center(
      u + step * ((e.key === "ArrowRight") - (e.key === "ArrowLeft")),
      v + step * ((e.key === "ArrowDown") - (e.key === "ArrowUp")),
    );
  };
  $("content").onkeydown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      $(e.shiftKey ? "redo" : "undo").click();
    }
  };
  $("apply").onclick = () => {
    if (!hasForeground(working)) {
      $("maskError").textContent = t("maskEmpty");
      $("maskError").hidden = false;
      tool = "restore";
      tools();
      $("restore").focus();
      return;
    }
    mask = working;
    edgeColors = cleanup;
    subject = cut(mask);
    color = bg;
    comparing = false;
    closeModal();
    update();
    flash();
  };
  replay();
}
