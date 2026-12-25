/* A fixed optical trace keeps the scanner readable with reduced motion. */
function drawTrace(canvas) {
  if (!canvas) return;
  const box = canvas.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2),
    w = box.width,
    h = box.height;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const c = canvas.getContext("2d");
  if (!c) return;
  c.scale(ratio, ratio);
  for (let layer = 0; layer < 39; layer++) {
    const v = layer / 38;
    for (let i = 0; i < 148; i++) {
      const t = i / 147;
      const x = w * (0.14 + t * 0.96);
      const base =
        0.54 -
        Math.sin((t - 0.19) * Math.PI * 2.05) * 0.2 +
        Math.cos(t * 8 + v * 2.6) * 0.07;
      const y =
        h *
        (base +
          (v - 0.5) * (0.18 + Math.pow(t, 1.4) * 0.74) +
          Math.sin(t * 12 + v * 5) * 0.056);
      const glow = Math.max(0, Math.sin(t * 8 - v * 5));
      const alpha =
        (0.13 + 0.48 * glow) *
        Math.min(1, t * 3) *
        (0.6 + 0.4 * Math.sin(v * Math.PI));
      const red = Math.round(94 + 77 * t),
        green = Math.round(205 - 68 * t);
      c.fillStyle = "rgba(" + red + "," + green + ",255," + alpha + ")";
      const size = 0.54 + glow * 0.4;
      c.fillRect(x, y, size * 1.35, size);
    }
  }
}
let traceFrame;
function scheduleTrace() {
  cancelAnimationFrame(traceFrame);
  traceFrame = requestAnimationFrame(() =>
    document.querySelectorAll("canvas.trace").forEach(drawTrace),
  );
}
window.addEventListener("resize", scheduleTrace);
function demoScanner(key) {
  const labels = {
    name: L("Name", "姓名"),
    people: L("People", "人数"),
    session: L("Session", "场次"),
  };
  const entries = {
    name: L("Maya Chen", "林初"),
    people: L("Two of us", "两个人"),
    session: L("Saturday morning", "周六上午"),
  };
  const quote = L(
    "Maya Chen: Two of us for Saturday morning.",
    "林初：我们两个人参加周六上午场。",
  );
  return (
    '<div class="scanner"><div class="scanner-head"><span>' +
    UI.icon("scan") +
    L("Source scanner", "原文扫描台") +
    '</span><span class="signal-led">' +
    L("Live sample", "交互示例") +
    '</span></div><div class="stage"><div class="scope-corners"><span class="source-chip">' +
    UI.icon("quote") +
    L("Source message", "来源消息") +
    "</span><blockquote>" +
    UI.mark(quote, entries[key]) +
    '</blockquote></div><div class="scan-sweep"></div></div><div class="scan-rail"><i></i><span>' +
    L("Select a field to trace its source", "点选字段，定位原文") +
    '</span><i></i></div><div class="demo-fields">' +
    Object.keys(labels)
      .map(
        (k) =>
          '<button type="button" data-action="demo-field" data-key="' +
          k +
          '" aria-pressed="' +
          (key === k) +
          '"><small>' +
          labels[k] +
          "</small><b>" +
          UI.esc(k === "people" ? "2" : entries[k]) +
          "</b></button>",
      )
      .join("") +
    "</div></div>"
  );
}
