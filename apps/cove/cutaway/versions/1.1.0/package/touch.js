function highlight(id) {
  if (!ready() || id < 0 || active().placed.includes(id)) return;
  const repaint = !!(view.peek || view.hint >= 0 || view.key >= 0);
  selection = id;
  view = {};
  toast("");
  all(".chip").forEach((n) => {
    const i = +n.dataset.act.split(":")[1];
    n.classList.toggle("chosen", id === i);
    n.setAttribute("aria-pressed", String(id === i));
    drawChip($("canvas", n), i);
  });
  if (repaint) {
    boardDraw();
    chromeBar();
  }
}
function endDrag() {
  if (drag?.pinch && ready()) {
    if (zoom < 1.04) {
      zoom = 1;
      fixPan();
    }
    boardDraw();
    chromeBar();
  }
  if (drag?.source) drag.source.classList.remove("lifted");
  drag = null;
  lift.style.display = "none";
  document.body.classList.remove("dragging");
  if (view.snap >= 0) {
    view.snap = -1;
    boardDraw();
  }
}
function floatPiece(id) {
  const tileInfo = model.pieces[id],
    s = face.getBoundingClientRect().width / model.w;
  const { x, y, cx, cy, w: tw, h: th } = tileInfo;
  const w = Math.ceil(2 * Math.max(cx - x, x + tw - cx, cy - y, y + th - cy) * s + 28);
  const dpr = Math.min(2, devicePixelRatio);
  lift.width = lift.height = w * dpr;
  lift.style.width = lift.style.height = w + "px";
  const g = brush(lift);
  g.setTransform(dpr, 0, 0, dpr, (w * dpr) / 2, (w * dpr) / 2);
  g.rotate(active().turns[id] * Math.PI * 0.5);
  g.scale(s, s);
  g.translate(-tileInfo.cx, -tileInfo.cy);
  tile(g, tileInfo, model, s, true, true);
  lift.style.display = "block";
  lift.style.transform = "translate(-50%,-50%)";
  lift.style.filter = liftShadow(1);
  document.body.classList.add("dragging");
}
document.addEventListener("pointerdown", (e) => {
  if (!ready() || busy || hasModal() || e.button !== 0) return;
  if (drag && !drag.chip && e.pointerType === "touch" && e.target === face && !e.isPrimary && !drag.second) {
    face.setPointerCapture(e.pointerId);
    drag.second = e.pointerId;
    drag.moved = true;
    const r = glass.getBoundingClientRect(),
      x = (drag.ax + e.clientX - r.left - r.right) / 2,
      y = (drag.ay + e.clientY - r.top - r.bottom) / 2;
    drag.pinch = {
      x: e.clientX,
      y: e.clientY,
      z: zoom,
      dx: (x - panX) / zoom,
      dy: (y - panY) / zoom,
      distance: Math.max(6, Math.hypot(e.clientX - drag.ax, e.clientY - drag.ay)),
    };
    return;
  }
  if (drag || !e.isPrimary) return;
  const chip = e.target.closest(".chip"),
    onBoard = e.target === face;
  if (!chip && !onBoard) return;
  if (!editable() && chip) {
    toast(T("readOnly"));
    return;
  }
  if (chip) {
    for (const move of $("canvas", chip).getAnimations()) move.cancel();
    highlight(+chip.dataset.act.split(":")[1]);
    clickWood(0, 1, (chooseOne().cx / model.w) * 2 - 1);
  }
  const src = chip || face;
  src.setPointerCapture(e.pointerId);
  drag = {
    id: e.pointerId,
    source: src,
    chip: !!chip,
    x: e.clientX,
    y: e.clientY,
    ax: e.clientX,
    ay: e.clientY,
    offset: e.pointerType === "touch" ? Math.min(37, Math.max(19, face.clientWidth * 0.08)) : 0,
    moved: false,
    panX,
    panY,
  };
});
document.addEventListener("pointermove", (e) => {
  if (drag?.pinch) {
    if (drag.id === e.pointerId) {
      drag.ax = e.clientX;
      drag.ay = e.clientY;
    } else if (drag.second === e.pointerId) {
      drag.pinch.x = e.clientX;
      drag.pinch.y = e.clientY;
    } else return;
    const r = glass.getBoundingClientRect(),
      a = drag.pinch;
    const distance = Math.hypot(drag.ax - a.x, drag.ay - a.y);
    zoom = clamp((a.z * distance) / a.distance, 1, 3.5);
    panX = (a.x + drag.ax - r.left - r.right) / 2 - a.dx * zoom;
    panY = (a.y + drag.ay - r.top - r.bottom) / 2 - a.dy * zoom;
    fixPan();
    face.style.transform = "translate(" + panX + "px," + panY + "px) scale(" + zoom + ")";
    return;
  }
  if (!drag || drag.id !== e.pointerId) return;
  drag.ax = e.clientX;
  drag.ay = e.clientY;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 5) return;
  if (!drag.moved) {
    drag.moved = true;
    if (drag.chip) {
      floatPiece(selection);
      drag.source.classList.add("lifted");
    }
  }
  if (drag.chip) liftPos(e);
  else if (zoom > 1) {
    panX = drag.panX + dx;
    panY = drag.panY + dy;
    fixPan();
    face.style.transform = "translate(" + panX + "px," + panY + "px) scale(" + zoom + ")";
  }
});
document.addEventListener("pointerup", (e) => {
  if (drag?.pinch && (e.pointerId === drag.id || e.pointerId === drag.second)) {
    endDrag();
    return;
  }
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag;
  if (d.chip && d.moved) {
    const ok = liftPos(e),
      r = drawer.getBoundingClientRect();
    endDrag();
    if (ok || e.clientX < r.x || e.clientY < r.y) place(ok, d);
    else flyHome(d);
  } else {
    endDrag();
    if (!d.chip && !d.moved) {
      if (view.peek) {
        view.peek = false;
        drawAll();
        return;
      }
      if (!editable()) return toast(T("readOnly"));
      if (!finished(active())) place(targetAt(e.clientX, e.clientY, true));
    }
  }
});
for (const ev of ["pointercancel", "lostpointercapture"])
  document.addEventListener(ev, (e) => {
    if (drag?.id === e.pointerId || drag?.second === e.pointerId) endDrag();
  });
window.addEventListener("blur", endDrag);
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) {
    if (e.target === $("#layer") && !blocked && !busy) closePanel();
    return;
  }
  if (b.ariaDisabled === "true" || busy || (b.classList.contains("chip") && e.detail)) return;
  run(b.dataset.act, b);
});
document.addEventListener("keydown", (e) => {
  if (e.isComposing || busy) return;
  const b = e.target.closest("[data-act]");
  if (e.key === "Escape") {
    e.preventDefault();
    if (drag) return endDrag();
    if (hasModal()) {
      if (!blocked) closePanel();
      return;
    }
    if (view.peek || view.hint >= 0 || view.key >= 0) {
      view = {};
      drawAll();
    } else if (zoom > 1) magnify(1);
    else if (focus) setFocus(false);
    return;
  }
  if (drag || (e.target.isContentEditable && e.key !== "Tab")) return;
  if ((e.key === " " || e.key === "Enter") && b) {
    e.preventDefault();
    if (b.ariaDisabled !== "true") run(b.dataset.act, b);
    return;
  }
  const arrows = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
  if (hasModal() && (e.key === "Tab" || arrows[e.key])) {
    const list = all("#layer [tabindex='0'],#layer [contenteditable]");
    if (!list.length) return;
    e.preventDefault();
    list[
      (list.indexOf(document.activeElement) + (arrows[e.key] || (e.shiftKey ? -1 : 1)) + list.length) % list.length
    ].focus();
    return;
  }
  if (!ready() || hasModal()) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    run(e.shiftKey ? "redo" : "undo");
    return;
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (arrows[e.key] && e.target === face) {
    const n = model.pieces.length;
    const span = active().style === "inlay" ? active().level + 3 : [4, 6, 8, 10][active().level];
    view.key =
      view.key >= 0
        ? (view.key + arrows[e.key] * (e.key === "ArrowUp" || e.key === "ArrowDown" ? span : 1) + n) % n
        : 0;
    if (zoom > 1) magnify(zoom, model.pieces[view.key]);
    boardDraw();
    e.preventDefault();
    return;
  }
  if (e.target === face && e.key === "Enter") {
    place(view.key === selection);
    e.preventDefault();
    return;
  }
  if (arrows[e.key] && b?.classList.contains("chip")) {
    const nodes = all(".chip");
    nodes[(nodes.indexOf(b) + arrows[e.key] + nodes.length) % nodes.length].focus();
    e.preventDefault();
    return;
  }
  if (e.key.toLowerCase() === "h") run("hint");
  if (e.key.toLowerCase() === "r") run("turn");
});
window.addEventListener("resize", () => {
  if (drag) endDrag();
  size();
});
new ResizeObserver(() => {
  if (model) size();
}).observe($("#desk"));
window.addEventListener("pagehide", () => {
  if (dirty && !blocked) flush();
});
