"use strict";
const words = {
  chooseAnother: ["Choose another photo", "重新选照片"],
  noSubject: [
    "No cutout found. Use the original or restore the edges.",
    "未能分离人像，请保留原背景或用笔刷恢复。",
  ],
  maskEmpty: [
    "No subject left. Paint to restore it or undo the last stroke.",
    "人物已被擦除，请用恢复笔刷涂抹或撤销上一步。",
  ],
  soloHint: ["Multiple faces · Try a solo portrait", "检测到多人，请选择单人照"],
  noFaceHint: ["No face found · Try another photo", "未检测到人脸，请尝试其他照片"],
  limitRetry: [
    "Select a larger file size to see the JPEG preview again.",
    "选择更大的文件上限，即可重新预览 JPEG。",
  ],

  check: ["Photo check", "照片检查"],
  review: ["Review", "需留意"],
  cropHint: ["Check crop", "检查构图"],
  faceHint: ["Check face", "检查人脸"],
  checkBg: ["Check background", "检查背景"],
  low: ["Low resolution", "清晰度不足"],
  person: ["Face", "人脸"],
  oneFace: ["One face detected", "检测到一张人脸"],
  tilt: ["Your eyes appear tilted. Try a straight-on photo.", "双眼可能不水平，建议换一张正面平视的照片。"],
  framingLabel: ["Framing", "构图"],
  centered: ["Face appears centered with space above the head.", "人脸大致居中，头顶留有空间。"],
  notCentered: ["Drag the face toward the center.", "拖动照片，让人脸靠近中央。"],
  noRoom: [
    "The crop may cut off the crown or chin. Zoom out or reposition the photo.",
    "头顶或下巴可能被裁掉，请缩小或移动照片。",
  ],

  pixelsLabel: ["Crop resolution", "裁剪清晰度"],
  sufficient: ["Enough pixels for this size.", "像素足够，无需放大。"],
  enlargeRisk: [
    "Zoom out or start with a larger photo to avoid upscaling.",
    "当前裁剪需要放大，建议缩小取景倍率或换用更大的原图。",
  ],
  keepOriginal: ["Use original background", "恢复原背景"],
  recenter: ["Recenter face", "重新居中"],
  showGuides: ["Check with guides", "查看参考线"],
  originalPhoto: ["Original background retained", "使用原背景"],
  checkNote: [
    "These checks are estimates. Confirm the requirements with the issuing office.",
    "检查结果仅供参考，请向签发机构核实具体要求。",
  ],
  converting: ["Converted at", "换算分辨率"],
  backEditor: ["Back to editor", "返回编辑"],

  try: ["Samples", "样片"],
  expand: ["Enlarge preview", "放大预览"],
  shrink: ["Exit large preview", "退出大图"],
  noFace: [
    "No face detected. Check the position and background before using this photo.",
    "未检测到人脸，请确认照片构图和背景。",
  ],
  compare: ["Compare", "对比"],
  before: ["Original on the left, new background on the right", "左侧为原图，右侧为新背景"],
  dragSplit: ["Slide to compare backgrounds", "左右滑动查看换底效果"],
  all: ["All", "全部"],
  passport: ["Passport", "护照"],
  visa: ["Visa", "签证"],
  digital: ["Digital", "电子照"],
  limit: ["File size limit", "文件大小上限"],
  full: ["Best quality", "最佳画质"],
  tooSmall: [
    "This limit would blur the photo. Increase the limit or choose smaller dimensions.",
    "这个上限会让照片模糊，请放宽上限或选择较小的尺寸。",
  ],
  limited: ["Document limit", "证件上限"],
  digitalOnly: ["Digital size · Single photo only", "固定像素 · 仅支持单张"],
  limitHint: [
    "Choose a limit for an upload. The pixel dimensions stay the same.",
    "按上传要求选择大小上限，像素尺寸保持不变。",
  ],
  cream: ["Cream", "米白"],
  originalHint: ["Pick a color · + for gradients or images", "选择底色 · 点 + 添加渐变或图片"],
  find: ["Search sizes by country or document", "按国家或证件查找规格"],
  estimate: ["Estimated head height", "估算头部高度"],
  estimateNote: [
    "Check crown and chin against the guides. This estimate uses eye spacing and can vary with face shape.",
    "请对照参考线检查头顶和下巴。此数值由眼距估算，会因脸型而异。",
  ],
  tooClose: [
    "The head may be too large even at minimum zoom. Try a photo with more space around the face.",
    "已缩到最小，头部仍可能偏大。建议换一张脸部周围留白更多的照片。",
  ],
  frameWarning: [
    "The face may be too large or small. Review the guides and adjust the crop.",
    "人脸可能过大或过小，请对照参考线调整取景。",
  ],
  source: ["Official source", "官方来源"],
  sheetLabel: ["Edit crop", "返回取景"],
  sheetHint: ["Drag any photo to adjust all copies", "拖动任意照片即可同步调整全部照片"],
  local: ["On device", "本机处理"],
  import: ["Add photo", "添加照片"],
  sample: ["Sample photo", "示例照片"],
  clear: ["Clear photo", "清除照片"],
  guides: ["Guides", "参考线"],
  guideTip: [
    "Align crown, eyes and chin. Guides stay off the JPEG.",
    "三条线分别参考头顶、眼睛和下巴位置，不会导出。",
  ],
  rotate: ["Rotate 90°", "旋转 90°"],
  less: ["Zoom out", "缩小"],
  more: ["Zoom in", "放大"],
  fit: ["Reset framing", "重置构图"],
  drop: ["Drop your photo here", "松开以导入照片"],
  size: ["Country & size", "国家与尺寸"],
  custom: ["Custom", "自定义"],
  requirements: ["Guide", "规格说明"],
  bg: ["Background", "背景"],
  refine: ["Refine edges", "调整边缘"],
  output: ["Layout", "排版"],
  single: ["Single photo", "单张照片"],
  sheet: ["4 × 6 in sheet", "6 寸排版"],
  export: ["Export JPEG", "导出 JPEG"],
  share: ["Review in Chat", "在对话中预览"],
  close: ["Close", "关闭"],
  zoom: ["Zoom", "缩放"],
  move: ["Move the photo with arrow keys or drag", "拖动照片或用方向键移动"],
  hint: ["Drag to reframe · Drop or paste your own photo", "拖动调整构图 · 拖入或粘贴自己的照片"],
  reading: ["Reading photo…", "正在读取照片…"],
  aligned: ["Face centered. Drag to fine-tune.", "已按人脸取景，可拖动微调。"],
  multiple: ["Several faces detected. Use a solo portrait.", "识别到多张人脸，建议使用单人照。"],
  manual: ["Drag and zoom to center your face.", "请手动拖动、缩放并居中人脸。"],
  fileError: [
    "Choose a JPEG, PNG or WebP up to 25 MB and 60 MP. Your edit is unchanged.",
    "请选择不超过 25 MB、6000 万像素的 JPEG、PNG 或 WebP。已保留当前编辑。",
  ],
  sampleError: ["Sample unavailable. Import a portrait to begin.", "示例未加载，请导入人像。"],
  erase: ["Erase", "擦除"],
  restore: ["Restore", "恢复"],
  undo: ["Undo", "撤销"],
  brush: ["Brush size", "笔刷大小"],
  redo: ["Redo", "重做"],
  pan: ["Move", "移动"],
  inspect: ["Preview on a contrasting background", "用对比底色检查边缘"],
  previewTip: ["Preview only · Your background stays the same.", "临时对比底色，不改变导出背景。"],
  brushTip: ["Zoom in for fine detail. Use Move to pan.", "放大后可修整细节，选择「移动」拖动视图。"],
  whiteTip: ["Apply uses a white background. Zoom in for detail.", "应用后将使用白底。可放大修整细节。"],
  moveTip: ["Drag the preview or use the arrow keys.", "拖动预览或用方向键移动。"],
  apply: ["Apply", "应用"],
  orig: ["Original", "原背景"],
  white: ["White", "白色"],
  blue: ["Blue", "蓝色"],
  red: ["Red", "红色"],
  gray: ["Grey", "灰色"],
  navy: ["Navy", "深蓝"],
  other: ["Custom background", "自定义背景"],
  fitBg: ["Reset", "重置"],
  solid: ["Solid", "纯色"],
  gradient: ["Gradient", "渐变"],
  picture: ["Image", "图片"],
  selectBg: ["Choose image", "选择背景图"],
  replaceBg: ["Change image", "更换背景图"],
  photoBg: ["Image background", "自选图片"],
  imageHelp: ["Choose a JPEG, PNG or WebP.", "选择 JPEG、PNG 或 WebP 图片。"],
  posHelp: ["Drag to position", "拖动调整背景位置"],
  hue: ["Hue", "色相"],
  shade: ["Shade · Use arrow keys to adjust", "颜色深浅 · 可用方向键调整"],
  topColor: ["Top", "顶部"],
  endColor: ["Bottom", "底部"],
  customTitle: ["Custom size", "自定义尺寸"],
  swap: ["Swap width and height", "交换宽高"],
  pasteHint: [
    "Paste a size like 420 × 560 px into either field.",
    "可在任一输入框粘贴尺寸，例如 420 × 560 px。",
  ],
  badin: [
    "Use 0.39–3.55 inches, up to 3 decimal places. Keep the ratio between 1∶2 and 2∶1.",
    "请输入 0.39 至 3.55 英寸，最多三位小数，长边不超过短边的两倍。",
  ],
  rangemm: ["10–90 mm · 1∶2 – 2∶1", "10–90 毫米 · 1∶2 – 2∶1"],
  rangein: ["0.39–3.55 in · 1∶2 – 2∶1", "0.39–3.55 英寸 · 1∶2 – 2∶1"],
  rangepx: ["100–3000 px · 1∶2 – 2∶1", "100–3000 像素 · 1∶2 – 2∶1"],
  keep: ["Pick a color · + for gradients or images", "选择底色 · 点 + 添加渐变或图片"],
  adjustBg: ["+ to edit", "点 + 调整"],
  replaced: ["Background replaced", "已换底"],
  official: ["Keep original for official use.", "办证建议保留原背景。"],
  choose: ["Find a photo size", "查找照片尺寸"],
  search: ["Search country, document or size", "搜索国家、证件或尺寸"],
  empty: ["No match. Try a custom size.", "没有匹配项，请尝试自定义尺寸。"],
  width: ["Width", "宽度"],
  height: ["Height", "高度"],
  badmm: [
    "Use 10–90 mm, up to two decimal places. The long side may be at most twice the short side.",
    "请输入 10 至 90 毫米，最多两位小数，长边不超过短边的两倍。",
  ],
  badpx: [
    "Use 100–3000 whole pixels. The long side may be at most twice the short side.",
    "请输入 100 至 3000 的整数像素，长边不超过短边的两倍。",
  ],
  copies: ["copies", "张"],
  fixed: ["Fixed pixels", "固定像素"],
  quality: ["Change print resolution", "切换打印分辨率"],
  head: ["Head height", "头部高度"],
  originalOnly: [
    "Use an unedited photo with the required plain background. Confirm current rules with the issuing office. Size alone cannot guarantee acceptance.",
    "请使用符合底色要求的未编辑原图，并向签发机构确认现行规定。尺寸正确不保证通过。",
  ],
  canada: [
    "Canada requires a commercial photographer and unaltered prints. Use this layout for reference only.",
    "加拿大要求由商业摄影师拍摄，并提交未修改的照片。此排版仅供参考。",
  ],
  india: [
    "Square JPEG, at least 350 × 350 px. Check the upload file size limit.",
    "正方形 JPEG，至少 350 × 350 像素。请确认上传文件的大小限制。",
  ],
  uk: ["Use a cream or light grey background.", "使用奶油色或浅灰色背景。"],
  us: ["Use a white or off-white background. No digital edits.", "使用白色或接近白色的背景，不要数码修图。"],
  cn: ["Use white. Check head width of 15–22 mm.", "请使用白底，头宽应为 15 至 22 毫米。"],
  eu: ["Check your consulate’s instructions before printing.", "请在打印前确认对应领事馆的具体要求。"],
  save: ["Save your JPEG", "保存 JPEG"],
  saveTip: [
    "Right-click or long-press the photo and choose “Save Image As…” to keep the JPEG.",
    "右键点击或长按照片，选择“图片另存为”保存 JPEG。",
  ],
  printTip: [
    "Print on 4 × 6 inch paper at 100% scale. Turn off fit to page and borderless enlargement.",
    "使用 6 寸相纸，按 100% 原尺寸打印，关闭适应页面和无边距放大。",
  ],
  small: [
    "The crop is smaller than the output. Use a larger source for a sharper print.",
    "裁切区域小于输出像素，建议使用更清晰的原图。",
  ],
  demo: [
    "Fictional sample · Import your own portrait before applying.",
    "虚构样片 · 申请证件前请导入自己的照片。",
  ],
  edited: [
    "Background changed. Official applications may reject edited photos.",
    "已更换背景，办证机构可能拒绝修改过的照片。",
  ],

  chatHelp: [
    "Enable Chat access in App settings. In Chat, type @Forma, select Forma ID and load the current proof for review.",
    "请在应用设置开启对话权限。在对话中输入 @Forma 并选择 Forma ID，加载当前样片以供预览。",
  ],
  failed: ["Couldn’t prepare this image. Try a smaller portrait.", "处理失败，请尝试较小的照片。"],
  storage: [
    "Language could not be saved. Reopen Forma ID to retry.",
    "语言设置保存失败，请重新打开应用再试。",
  ],
  colorError: ["Enter a six-digit hex color, such as #FAFAFA.", "请输入六位十六进制颜色，例如 #FAFAFA。"],
  privacy: [
    "Your photo stays in this window until you close or clear it. A proof you attach to Chat stays in that conversation.",
    "原图仅在当前窗口中保留，清除或关闭即释放。主动附加到对话的样片会随对话保存。",
  ],
  chooseColor: ["Color hex code", "颜色代码"],
};
let lang = "en",
  persist = false,
  registered = false;
const t = (k) => words[k][lang === "zh" ? 1 : 0];
const paths = {
  undo: "M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-4",
  redo: "m15 5 5 5-5 5m5-5H10a5 5 0 0 0 0 10h4",
  inspect: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 2v20M15 4v16m3-13v10",

  swap: "M3 8h18l-4-4M21 16H3l4 4",
  check: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6",
  expand: "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
  shrink: "M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20",
  compare: "M12 2v20m-3-17H5q-2 0-2 2v10q0 2 2 2h4m6-14h4q2 0 2 2v10q0 2-2 2h-4m0-9h6m-6 4h6",
  split: "M8 8l-4 4 4 4m8-8 4 4-4 4",
  shield: "M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z M8.5 12l2.5 2.5 5-6",

  download: "M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
  grid: "M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M9 3v18m6-18v18M3 9h18M3 15h18",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  rotate: "M20 3v6h-6M20 9a8.5 8.5 0 1 0 .2 6",
  focus: "M3 8V4h5m8 0h5v4m0 8v5h-5m-8 0H3v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  ruler: "m3 15 12-12 6 6-12 12-6-6m4-4 3 3m1-7 3 3",
  down: "m6 9 6 6 6-6",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5",
  brush: "M10 13 18 3q2-2 3 0t-8 13M13 16q-1 6-10 5c4-2 0-9 7-8Z",
  chat: "M5 4h14q2 0 2 2v10q0 2-2 2h-9l-6 4v-4q-1 0-1-2V6q0-2 2-2M8 11h.1m4 0h.1m4 0h.1",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';
document.querySelectorAll("[data-icon]").forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
function label(el, s) {
  el.title = s;
  el.setAttribute("aria-label", s);
}
const pressed = (id, on) => $(id).setAttribute("aria-pressed", on);
function button(id, cl = "") {
  return '<button type="button" class="' + cl + '" id="' + id + '">' + t(id) + "</button>";
}
let timer;
function notify(text, ms = 3000) {
  clearTimeout(timer);
  $("notice").textContent = text;
  $("notice").hidden = false;
  timer = setTimeout(() => ($("notice").hidden = true), ms);
}
const swatches = {
  orig: null,
  white: "#ffffff",
  cream: "#fff1d8",
  gray: "#d5d9e4",
  blue: "#81baf9",
  navy: "#263957",
  red: "#eb5963",
  other: "",
};
function bgName() {
  if (color?.image) return t("photoBg");
  if (color?.from) return t("gradient");
  const key = Object.keys(swatches).find((k) => swatches[k] === color);
  return key ? t(key) : color.toUpperCase();
}
function px() {
  const { w, h } = sizeOf(format, dpi);
  return w + " × " + h + " px";
}
function output() {
  const plan = sheetPlan(format, dpi);
  return sheet ? plan.count + " " + t("copies") + "  ·  " + plan.width + " × " + plan.height + " px" : px();
}
function update() {
  const layout = sheet ? sheetPlan(format, dpi) : null;
  $("name").textContent = format[lang];
  $("mm").textContent = dimensions(format);
  $("width").textContent = layout ? layout.width / dpi + " in" : format.w + " " + format.unit;
  $("height").textContent = layout ? layout.height / dpi + " in" : format.h + " " + format.unit;
  $("guides").querySelector("span").textContent = layout ? t("sheetLabel") : t("guides");
  pressed("guides", !layout && guide);
  $("format").title = t("find");
  $("hint").textContent = t(comparing ? "dragSplit" : layout ? "sheetHint" : guide ? "guideTip" : "hint");
  $("stage").classList.toggle("has-guides", !layout && guide && !comparing);
  $("stage").classList.toggle(
    "has-sample",
    sample && !!subject && format.id === "standard" && !sheet && !color && !guide,
  );
  $("before").hidden = !comparing;
  $("compare").hidden = !color || sheet;
  pressed("compare", comparing);
  $("lines").hidden = !!layout || !guide || comparing;
  for (const [i, b] of [...$("portraits").children].entries()) {
    b.setAttribute("aria-pressed", i === sampleIndex);
    label(b, t("sample") + " " + (i + 1));
  }
  label($("portraits"), t("try"));
  $("rules").hidden = !format.authority;
  const custom = !Object.values(swatches).includes(color);
  for (const [k, v] of Object.entries(swatches)) pressed(k, k === "other" ? custom : color === v);
  $("other").style.background =
    !custom || color?.image
      ? ""
      : color.from
        ? "linear-gradient(" + color.from + "," + color.to + ")"
        : color;
  $("bgNote").textContent = color
    ? bgName() + " · " + (format.authority ? t("official") : custom ? t("adjustBg") : t("replaced"))
    : t(sample ? "originalHint" : "keep");
  if (source && faces.length !== 1 && !color)
    $("bgNote").textContent = t(faces.length ? "soloHint" : "noFaceHint");
  const digital = format.unit === "px";
  if (digital) sheet = false;
  $("density").textContent = digital ? t("fixed") : dpi + " dpi ⇄";
  $("density").disabled = digital;
  $("sheet").disabled = digital;
  $("resolution").textContent = output() + (sheet ? "" : " · JPEG");
  $("sheet").title = digital ? t("digitalOnly") : t("sheet");
  pressed("single", !sheet);
  pressed("sheet", sheet);
  document.querySelectorAll("#quick button").forEach((b) => pressed(b.id, b.id === "quick-" + format.id));
  const head = format.target;
  Array.from($("lines").children).forEach(
    (el, i) => (el.style.top = [0.08, 0.08 + 0.53 * head, 0.08 + head][i] * 100 + "%"),
  );
  resizePaper();
  paint();
}
function translate() {
  $("notice").hidden = true;
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  $("language").textContent = lang === "zh" ? "EN" : "中文";
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  document.querySelectorAll("[data-label]").forEach((el) => label(el, t(el.dataset.label)));
  for (const k of Object.keys(swatches)) label($(k), t(k));
  for (const b of $("quick").children) b.title = formats.find((f) => "quick-" + f.id === b.id)[lang];
  label($("zoom"), t("zoom"));
  label($("preview"), t("move"));
  label($("density"), t("quality"));
  label($("share"), t("share"));

  document.querySelector(".private").title = t("privacy");
  update();
}
let expanded = false,
  savedScroll = 0;
function enlarge() {
  expanded = !expanded;
  if (expanded) savedScroll = window.scrollY;
  document.body.classList.toggle("expanded", expanded);
  for (const id of ["header", "aside"]) document.querySelector(id).inert = expanded;
  pressed("expand", expanded);
  const b = $("expand");
  label(b, t(expanded ? "shrink" : "expand"));
  b.innerHTML = "<i>" + icon(expanded ? "shrink" : "expand") + "</i>";
  if (!expanded) window.scrollTo(0, savedScroll);
  b.focus({ preventScroll: true });
  resizePaper();
}
$("expand").onclick = enlarge;
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented || dialog.open || !expanded) return;
  if (e.target === $("split")) return;
  e.preventDefault();
  enlarge();
});
const dialog = $("modal");
function modal(title, html) {
  $("notice").hidden = true;
  $("content").onkeydown = null;
  $("title").textContent = title;
  $("content").innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function closeModal() {
  dialog.close();
}
dialog.addEventListener("close", () => {
  // A later dialog may have opened before the queued close event runs.
  if (dialog.open) return;
  $("content").onkeydown = null;
  $("content").replaceChildren();
});
$("close").onclick = closeModal;
$("privacy").onclick = () => modal(t("local"), "<p>" + t("privacy") + "</p>");
dialog.onclick = (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeModal();
  }
};
function choose(f) {
  if (dialog.open) closeModal();
  if (formatKey(format) === formatKey(f)) return;
  if (source) crops.set(formatKey(format), { ...position });
  if (f.unit === "px") sheet = false;
  format = f;
  comparing = false;
  const previous = crops.get(formatKey(f));
  if (previous) position = { ...previous };
  else if (source) fit(false);
  update();
  flash();
  if (f.authority && color) notify(t("edited"));
}
function option(text, fn) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.onclick = fn;
  return b;
}
for (const [i, name] of [
  [0, "35 × 45"],
  [4, "2 × 2 in"],
  [9, "50 × 70"],
  [3, "1 : 1"],
]) {
  const b = option(name, () => choose(formats[i]));
  b.id = "quick-" + formats[i].id;

  $("quick").append(b);
}
$("format").onclick = () => {
  modal(
    t("choose"),
    '<input type="search" id="search" aria-label="' +
      t("search") +
      '" placeholder="' +
      t("search") +
      '"><div id="filters"></div><div id="list"></div>' +
      '<button type="button" class="primary" id="customize"></button>',
  );
  $("customize").textContent = t("custom");
  $("customize").onclick = customSize;
  const search = $("search"),
    list = $("list");
  let category = "all";
  for (const type of ["all", "passport", "visa", "digital"]) {
    const b = option(t(type), () => {
      category = type;
      fill();
    });
    b.dataset.type = type;
    $("filters").append(b);
  }
  function fill() {
    for (const b of $("filters").children) b.setAttribute("aria-pressed", b.dataset.type === category);
    list.replaceChildren();
    const matches = findFormats(search.value, category);
    const proposed = parseSize(search.value);
    if (proposed && (category === "all" || (category === "digital" && proposed.unit === "px"))) {
      // Do not let a partial dimension match select a different size on Enter.
      const exact = matches.filter(
        (f) => f.w === proposed.w && f.h === proposed.h && f.unit === proposed.unit,
      );
      matches.splice(0, matches.length, ...exact, proposed, ...matches.filter((f) => !exact.includes(f)));
    }
    for (const f of matches) {
      const b = option(f[lang], () => choose(f));
      const d = document.createElement("span");
      d.textContent = dimensions(f);
      b.append(d);
      b.setAttribute("aria-pressed", formatKey(f) === formatKey(format));
      list.append(b);
    }
    if (!list.children.length) list.textContent = t("empty");
    list.scrollTop = 0;
  }
  search.oninput = fill;
  $("content").onkeydown = (e) => {
    const options = [...list.children],
      at = options.indexOf(document.activeElement);
    if (e.isComposing) return;
    if (e.target === search && e.key === "Enter") {
      e.preventDefault();
      options[0]?.click();
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key) && options.length) {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      options[
        at < 0 ? (step === 1 ? 0 : options.length - 1) : (at + step + options.length) % options.length
      ].focus();
    }
  };
  fill();
  search.focus();
};
function customSize() {
  const start = ($("search") && parseSize($("search").value)) || format;
  modal(
    t("customTitle"),
    '<div class="sizeProof"><canvas id="sizePreview"></canvas><div><strong id="sizeReport"></strong><span id="sizeHelp"></span></div></div>' +
      '<div class="row" id="unitBar"><button type="button" id="units">mm</button><button type="button" id="inches">in</button><button type="button" id="pixels">px</button></div>' +
      '<div class="row" id="sizeValues"><label>' +
      t("width") +
      '<input type="number" id="w"></label>' +
      '<button type="button" id="swap"><i>' +
      icon("swap") +
      "</i></button><label>" +
      t("height") +
      '<input type="number" id="h"></label></div>' +
      '<div id="sizeStatus"><span id="error" role="alert"></span><span id="pasteHint">' +
      t("pasteHint") +
      "</span></div>" +
      button("apply", "primary"),
  );
  label($("swap"), t("swap"));
  const fields = [$("w"), $("h")],
    units = { mm: "units", in: "inches", px: "pixels" };
  let unit,
    draft = start;
  function read() {
    return { w: $("w").valueAsNumber, h: $("h").valueAsNumber, unit };
  }
  function valid(v) {
    return validateSize(v.w, v.h, v.unit);
  }
  function refresh(showError = false) {
    const size = read(),
      ok = valid(size);
    $("error").textContent = !ok && showError ? t("bad" + unit) : "";
    $("pasteHint").hidden = !!$("error").textContent;
    const c = $("sizePreview");
    c.style.visibility = ok ? "visible" : "hidden";
    if (!ok) {
      $("sizeReport").textContent = "—";
      $("sizeHelp").textContent = t("range" + unit);
      return;
    }
    const f = customFormat(size);
    const { w, h } = sizeOf(f, dpi);
    const k = 400 / Math.max(w, h);
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    if (source) {
      const pos =
        formatKey(f) === formatKey(format)
          ? position
          : crops.get(formatKey(f)) || framing(source, faces.length === 1 ? faces[0] : null, f);
      draw(c, color ? subject : source, color, cropArea(source, f, pos));
    }
    $("sizeReport").textContent = w + " × " + h + " px";
    $("sizeHelp").textContent =
      unit === "px"
        ? t("digitalOnly")
        : dpi + " dpi · " + dimensions(convertSize(f, unit === "in" ? "mm" : "in", dpi));
  }
  function set(value) {
    unit = value.unit;
    for (const [u, id] of Object.entries(units)) pressed(id, u === unit);
    for (const field of fields) {
      field.step = unit === "mm" ? "0.01" : unit === "in" ? "0.001" : "1";
      field.value = value[field.id];
    }
    refresh(true);
  }
  for (const [u, id] of Object.entries(units))
    $(id).onclick = () => {
      if (unit === u) return;
      const current = read(),
        shown = convertSize(draft, unit, dpi);
      if (current.w !== shown.w || current.h !== shown.h) {
        if (!valid(current)) {
          // Let someone who typed the numbers first correct the unit in one click.
          set({ ...current, unit: u });
          if (valid(read())) draft = read();
          return;
        }
        draft = current;
      }
      set(convertSize(draft, u, dpi));
    };
  for (const field of fields) {
    field.oninput = () => refresh();
    field.onpaste = (e) => {
      const parsed = parseSize(e.clipboardData.getData("text"));
      if (!parsed) return;
      e.preventDefault();
      draft = parsed;
      set(parsed);
    };
  }
  $("swap").onclick = () => {
    const v = read();
    draft = { ...v, w: v.h, h: v.w };
    set(draft);
  };
  $("apply").onclick = () => {
    const v = read();
    if (!valid(v)) {
      refresh(true);
      (fields.find((field) => !validateSize(v[field.id], v[field.id], unit)) || fields[0]).focus();
      return;
    }
    choose(customFormat(v));
  };
  $("content").onkeydown = (e) => {
    if (!e.isComposing && e.key === "Enter" && e.target.matches("input")) {
      e.preventDefault();
      $("apply").click();
    }
  };
  set(start);
  $("w").focus();
  $("w").select();
}
$("custom").onclick = customSize;

function analyze() {
  return photoChecks(format, dpi, area(), faces, !!color);
}
function updateChecks() {
  const result = analyze();
  const b = $("check"),
    count = b.querySelector("b"),
    text = b.querySelector("span");
  const caption = t(
    result.count > 1
      ? "review"
      : result.low
        ? "low"
        : result.framing
          ? "cropHint"
          : result.edited
            ? "checkBg"
            : result.count
              ? "faceHint"
              : "check",
  );
  if (text.textContent !== caption) text.textContent = caption;
  const shown = result.count > 1 ? String(result.count) : "";
  if (count.textContent !== shown) {
    count.textContent = shown;
    count.hidden = !shown;
  }
  if (b.classList.contains("warn") !== !!result.count) {
    b.classList.toggle("warn", !!result.count);
    b.querySelector("i").innerHTML = icon(result.count ? "info" : "check");
  }
  const accessible = t("check") + (result.count ? " · " + caption + (shown ? " (" + shown + ")" : "") : "");
  if (b.title !== accessible) label(b, accessible);
}
function estimate() {
  if (!source) return null;
  return analyze().estimated;
}
function framingAdvice(c) {
  if (c.oversized && position.zoom <= 1.001) return t("tooClose");
  return t(c.clipped ? "noRoom" : c.offCenter ? "notCentered" : c.outside ? "frameWarning" : "centered");
}
$("check").onclick = () => {
  if (!source) return;
  const crop = area(),
    c = analyze();
  const canRecenter =
    c.framing &&
    faces.length === 1 &&
    !photoChecks(format, dpi, cropArea(source, format, framing(source, faces[0], format)), faces, !!color)
      .framing;
  const issues = [];
  function line(title, body, warn, extra = "") {
    issues.push(
      '<li class="' +
        (warn ? "needsReview" : "") +
        '"><i>' +
        icon(warn ? "info" : "check") +
        "</i><div><strong>" +
        t(title) +
        "</strong><div>" +
        body +
        "</div>" +
        extra +
        "</div></li>",
    );
  }
  line(
    "person",
    t(!faces.length ? "noFace" : faces.length > 1 ? "multiple" : c.tilted ? "tilt" : "oneFace"),
    faces.length !== 1 || c.tilted,
  );
  if (faces.length === 1) {
    const note = c.estimated
      ? "<small>" +
        t("estimate") +
        " · " +
        c.estimated +
        "<br>" +
        t("head") +
        " · " +
        format.head +
        "</small>"
      : "";
    line("framingLabel", framingAdvice(c), c.framing, note);
  }
  const pixels = Math.round(crop.w) + " × " + Math.round(crop.h) + " px → " + px();
  line("pixelsLabel", t(c.low ? "enlargeRisk" : "sufficient"), c.low, "<small>" + pixels + "</small>");
  if (c.edited) line("bg", t("edited"), true);
  else if (color) line("bg", bgName() + " · " + t("replaced"), false);
  else line("bg", t("originalPhoto"), false);
  modal(
    t("check"),
    '<div class="checkMeta">' +
      format[lang] +
      " · " +
      dimensions(format) +
      '</div><ul id="checks">' +
      issues.join("") +
      '</ul><p class="note">' +
      t(sample ? "demo" : "checkNote") +
      '</p><div class="checkActions">' +
      (c.edited ? button("keepOriginal", "back") : "") +
      (faces.length !== 1
        ? button("chooseAnother", "primary")
        : canRecenter
          ? button("recenter", "primary")
          : button("showGuides", "primary")) +
      "</div>",
  );
  if (c.edited)
    $("keepOriginal").onclick = () => {
      closeModal();
      changeColor(null);
      $("orig").focus({ preventScroll: true });
    };
  const reveal = () => {
    closeModal();
    sheet = false;
    guide = true;
    comparing = false;
    update();
    $("preview").focus();
  };
  if (faces.length !== 1)
    $("chooseAnother").onclick = () => {
      closeModal();
      $("file").click();
    };
  else if (canRecenter)
    $("recenter").onclick = () => {
      fit(false);
      reveal();
    };
  else $("showGuides").onclick = reveal;
};
function rules() {
  const value = estimate();
  return (
    "<p><strong>" +
    format[lang] +
    " · " +
    dimensions(format) +
    "</strong></p>" +
    (format.head ? "<p>" + t("head") + " · " + format.head + "</p>" : "") +
    (value
      ? "<p>" + t("estimate") + " · " + value + '</p><p class="note">' + t("estimateNote") + "</p>"
      : "") +
    (["ca", "us", "uk", "cn", "eu", "in"].includes(format.id)
      ? "<p>" + t(format.id === "ca" ? "canada" : format.id === "in" ? "india" : format.id) + "</p>"
      : "") +
    (format.maxKB ? "<p>JPEG ≤ " + format.maxKB + " KB</p>" : "") +
    "<p>" +
    t("originalOnly") +
    '</p><p class="note">' +
    format.authority +
    '</p><label class="sub">' +
    t("source") +
    '<input readonly id="sourceURL"></label>'
  );
}
$("rules").onclick = () => {
  modal(t("requirements"), rules());
  $("sourceURL").value = references[format.id];
  $("sourceURL").onfocus = (e) => e.target.select();
};
function changeColor(v) {
  if (!source) return;
  try {
    if (v) {
      getMask();
      if (!hasForeground(mask)) {
        notify(t("noSubject"));
        return;
      }
    }
    if (!v) comparing = false;
    color = v;
    update();
    flash();
    if (v && format.authority) notify(t("edited"));
  } catch {
    notify(t("failed"));
  }
}
for (const [k, v] of Object.entries(swatches)) {
  const b = option("", k === "other" ? palette : () => changeColor(v));
  b.id = k;
  if (v) b.style.background = v;
  if (k === "other") b.innerHTML = "<i>" + icon("plus") + "</i>";
  $("swatches").append(b);
}
for (const id of ["quick", "swatches", "portraits"]) {
  $(id).onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const options = [...$(id).children],
      delta = e.key === "ArrowLeft" ? -1 : 1;
    const next = options[(options.indexOf(e.target) + delta + options.length) % options.length];
    e.preventDefault();
    next.focus();
    if (next.id !== "other") next.click();
  };
}
$("refine").onclick = () => {
  if (source)
    try {
      refine();
    } catch {
      notify(t("failed"));
    }
};
$("clear").onclick = async () => {
  await load(null, sampleIndex, true);
  if (sample) $("portraits").children[sampleIndex].focus({ preventScroll: true });
};
for (const [i, b] of [...$("portraits").children].entries())
  b.onclick = () => {
    if (sampleIndex !== i) load(null, i);
  };
$("compare").onclick = () => {
  comparing = !comparing;
  if (comparing) {
    guide = false;
    $("split").value = 50;
    $("split").oninput();
  }
  update();
  if (comparing) $("split").focus({ preventScroll: true });
};
$("split").oninput = () => $("before").style.setProperty("--split", $("split").value + "%");
$("split").onkeydown = (e) => {
  if (e.key === "Escape") {
    e.preventDefault();
    $("compare").click();
    $("compare").focus({ preventScroll: true });
  }
};
$("density").onclick = () => {
  dpi = dpi === 300 ? 600 : 300;
  update();
};
$("sheet").onclick = () => {
  comparing = false;
  sheet = true;
  update();
  flash();
};
$("single").onclick = () => {
  sheet = false;
  update();
  flash();
};
function checkOutput() {
  if (!color || hasForeground(mask)) return true;
  modal(t("check"), "<p>" + t("noSubject") + "</p>" + button("keepOriginal", "primary"));
  $("keepOriginal").onclick = () => {
    closeModal();
    changeColor(null);
    $("orig").focus({ preventScroll: true });
  };
  return false;
}
$("export").onclick = () => {
  if (busy || !source || !checkOutput()) return;
  try {
    const result = exportCanvas();
    const checks = analyze();
    const warnings = [
      sample && t("demo"),
      faces.length === 0 && t("noFace"),
      faces.length > 1 && t("multiple"),
      checks.framing && framingAdvice(checks),
      checks.tilted && t("tilt"),
      color && format.authority && t("edited"),
      format.authority && !color && format.id !== "ca" && t("originalOnly"),
      format.id === "ca" && t("canada"),
      checks.low && t("small"),
      sheet && t("printTip"),
    ];
    modal(
      t("save"),
      '<div class="exportFrame"><img id="finished" alt="' +
        t("save") +
        '"><p role="alert" id="tooSmall" hidden>' +
        t("tooSmall") +
        "</p></div>" +
        '<p id="fileStats" role="status"></p>' +
        (sheet
          ? ""
          : '<div id="limits"><label for="fileLimit">' +
            t("limit") +
            '</label><select id="fileLimit"></select></div>') +
        '<p id="saveTip">' +
        t("saveTip") +
        "</p>" +
        warnings
          .filter(Boolean)
          .map((s) => '<p class="note">' + s + "</p>")
          .join("") +
        '<button type="button" id="done" class="back">' +
        t("backEditor") +
        "</button>",
    );
    const key = formatKey(format);
    const renderFile = (kb) => {
      const file = fitJPEG(result, kb);
      $("tooSmall").hidden = !!file;
      $("finished").hidden = !file;
      $("saveTip").textContent = t(file ? "saveTip" : "limitRetry");
      if (file) $("finished").src = file.url;
      else $("finished").removeAttribute("src");
      $("fileStats").textContent = output() + (file ? " · " + Math.ceil(file.bytes / 1000) + " KB" : "");
    };
    if (!sheet) {
      const menu = $("fileLimit");
      menu.title = t("limitHint");
      const cap = format.maxKB || 0;
      menu.add(new Option(cap ? cap + " KB · " + t("limited") : t("full"), String(cap)));
      for (const kb of [500, 250, 200, 150, 100, 75, 50, 30, 20]) {
        if (!cap || kb < cap) menu.add(new Option(kb + " KB", String(kb)));
      }
      menu.value = String(limitsBySize.get(key) ?? cap);
      menu.onchange = () => {
        limitsBySize.set(key, +menu.value);
        renderFile(+menu.value);
      };
    }
    renderFile(sheet ? 0 : +$("fileLimit").value);
    $("done").onclick = closeModal;
  } catch {
    notify(t("failed"));
  }
};
$("language").onclick = async () => {
  lang = lang === "en" ? "zh" : "en";
  translate();
  if (!persist) return;
  try {
    await cove.sql.execute("INSERT OR REPLACE INTO preference (id,language) VALUES(1,?)", [lang]);
  } catch {
    notify(t("storage"));
  }
};
function currentProof() {
  if (!source || busy || (color && !hasForeground(mask))) return { items: [] };
  const label = (sample ? t("sample") + " · " : "") + format[lang];
  const detail =
    dimensions(format) +
    (format.unit !== "px" ? " · " + px() : "") +
    "\n" +
    bgName() +
    " · " +
    (sheet ? t("sheet") + " · " + sheetPlan(format, dpi).count + " " + t("copies") : t("single"));
  const content = [
    label,
    detail,
    format.unit !== "px" ? dpi + " dpi" : "",
    color && format.authority ? t("edited") : "",
    format.id === "ca" ? t("canada") : "",
    format.head ? t("head") + " · " + format.head : "",
  ]
    .filter(Boolean)
    .join("\n");
  const item = { label, detail, content };
  const limits = cove.actions.thumbnailLimits;
  if (limits?.maxPreviews) {
    const edge = Math.min(limits.maxPreviewSide || 768, 720),
      max = limits.maxPreviewBytes || limits.maxBytes;
    for (let side = edge; side >= 96; side = Math.floor(side * 0.7)) {
      const k = side / Math.max(format.w, format.h),
        c = canvas(format.w * k, format.h * k);
      draw(c);
      const image = c.toDataURL("image/webp", 0.88);
      if (image.length * 0.75 < max) {
        item.previews = [{ label: t("single"), image, selected: true }];
        if (sheet) {
          const plan = sheetPlan(format, dpi);
          const scale = side / Math.max(plan.width, plan.height);
          const proof = canvas(plan.width * scale, plan.height * scale);
          compose(proof, c, plan);
          const layout = proof.toDataURL("image/webp", 0.85);
          if (layout.length * 0.75 < max) item.previews.push({ label: t("sheet"), image: layout });
        }
        break;
      }
    }
  }
  return { items: [item] };
}
$("share").onclick = async () => {
  if (!checkOutput()) return;
  if (registered && cove.supports("ui.reviewContext")) {
    try {
      if ((await cove.ui.reviewContext()).ok) return;
    } catch {}
  }
  modal(t("share"), "<p>" + t("chatHelp") + "</p><p>" + t("privacy") + "</p>");
};
async function start() {
  translate();
  await load();
  if (!window.cove) return;
  try {
    await cove.ready;
    const sync = (context) => {
      document.body.dataset.surface = context.surface;
    };
    sync(cove.ui.getContext());
    cove.ui.onContextChange(sync);
    await cove.sql.migrate([
      [{ sql: "CREATE TABLE preference (id INTEGER PRIMARY KEY, language TEXT NOT NULL)" }],
    ]);
    persist = true;
    if (cove.supports("actions.register")) {
      cove.actions.register("photo.proof", async () => currentProof());
      registered = true;
    }
    const rows = await cove.sql.query("SELECT language FROM preference WHERE id=1");
    if (rows[0]?.language === "zh") {
      lang = "zh";
      translate();
    }
  } catch {
    notify(t("storage"));
  }
}
start();
