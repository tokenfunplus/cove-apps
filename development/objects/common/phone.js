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
