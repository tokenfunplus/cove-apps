"use strict";
// Moves commit synchronously. A moving piece owns the visible surface until contact.
const arriving = new Map(),
  returns = new Set();
function settleNow() {
  for (const v of [...arriving.values(), ...returns]) {
    v.animation.cancel();
    v.el.remove();
    v.from?.classList.remove("returning");
  }
  arriving.clear();
  returns.clear();
}
function worldCenter(it) {
  const b = face.getBoundingClientRect();
  return { x: b.x + (b.width * it.cx) / model.w, y: b.y + (b.height * it.cy) / model.h };
}
function liftShadow(z) {
  const d = lamp().direction;
  return (
    "drop-shadow(" +
    z * d * 3 +
    "px " +
    (z * 7 + 1) +
    "px " +
    (z * 4 + 0.45) +
    "px #25120473) drop-shadow(" +
    z * 5 * d +
    "px " +
    (z * 14 + 2) +
    "px " +
    (z * 10 + 1) +
    "px #100b0854)"
  );
}
function copyLift(x, y) {
  const fly = lift.cloneNode();
  brush(fly).drawImage(lift, 0, 0);
  fly.removeAttribute("id");
  fly.className = "flight";
  Object.assign(fly.style, {
    display: "block",
    top: y + "px",
    left: x + "px",
    transition: "none",
    transform: "translate(-50%,-50%)",
  });
  document.body.append(fly);
  return fly;
}
function stance(x, y, z, tilt, scale) {
  return {
    transform:
      "translate(-50%,-50%) translate3d(" +
      x +
      "px," +
      y +
      "px,0) perspective(650px) rotateX(" +
      z * 6 +
      "deg) rotateY(" +
      tilt +
      "deg) rotateZ(" +
      tilt * 0.26 +
      "deg) scale(" +
      scale +
      ")",
    filter: liftShadow(z),
  };
}
function flyHome(d) {
  const source = d.source;
  if (!source.isConnected || !d.moved || quiet.matches) {
    clickWood(2);
    return;
  }
  const box = source.getBoundingClientRect();
  const x = box.x + box.width * 0.5,
    y = box.y + box.height * 0.5 - 2.5,
    dx = d.lx - x,
    dy = d.ly - y;
  const el = copyLift(x, y);
  const k = trayRatio(source);
  source.classList.add("returning");
  const duration = clamp(165 + Math.hypot(dx, dy) * 0.23, 185, 350);
  clickWood(2, 0.74, source.getBoundingClientRect().left / innerWidth - 0.5, duration * 0.9);
  const animation = el.animate(
    [
      stance(dx, dy, 1, d.tilt, 1.04),
      { ...stance(dx * 0.32, dy * 0.32 - 19, 1.24, -6, (k + 1) * 0.52), offset: 0.57 },
      { ...stance(0, 0, 0.04, 0, k * 0.98), offset: 0.93 },
      { ...stance(0, 0, 0, 0, k), opacity: 0.36 },
    ],
    { duration, easing: "cubic-bezier(.23,.68,.33,1)" },
  );
  const v = { el, animation, from: source };
  returns.add(v);
  animation.onfinish = () => {
    returns.delete(v);
    source.classList.remove("returning");
    el.remove();
  };
}
function trayRatio(chip) {
  const scale = +chip.querySelector("canvas").dataset.scale || 1;
  return clamp((scale * model.w) / face.getBoundingClientRect().width, 0.15, 4);
}
function land(id, carry) {
  const target = model.pieces[id],
    { x, y } = worldCenter(target),
    chip = $(".chosen"),
    done = remaining().length === 1;
  const rect = glass.getBoundingClientRect();
  const size = clamp((Math.max(target.w, target.h) * 2) / model.w + 0.55, 0.6, 1.25);
  const pan = clamp((2 * target.cx) / model.w - 1, -1, 1);
  if (
    quiet.matches ||
    !chip ||
    x < rect.left - 3 ||
    y < rect.top - 3 ||
    x > rect.right + 3 ||
    y > rect.bottom + 3
  ) {
    clickWood(done ? 5 : 1, size, pan);
    return;
  }
  const src = chip.getBoundingClientRect();
  const dx = (carry?.lx ?? src.x + src.width / 2) - x,
    dy = (carry?.ly ?? src.y + src.height / 2 - 2.5) - y;
  if (!carry) {
    floatPiece(id);
    lift.style.display = "none";
    document.body.classList.remove("dragging");
  }
  const el = copyLift(x, y),
    distance = Math.hypot(dx, dy);
  const duration = carry ? clamp(140 + 0.53 * distance, 140, 215) : clamp(237 + distance * 0.125, 255, 382);
  const first = carry ? stance(dx, dy, carry.hover, carry.tilt, carry.k) : stance(dx, dy, 0, 0, trayRatio(chip));
  const arc = carry ? 3 : Math.min(58, 14 + distance * 0.1);
  const animation = el.animate(
    [
      { ...first, offset: 0, easing: "cubic-bezier(.18,.16,.24,1)" },
      {
        ...stance(dx * 0.08, dy * 0.08 - arc * 0.55, carry ? 0.3 : 1.1, carry ? -0.35 : -4, 1.04),
        offset: 0.49,
        easing: "cubic-bezier(.44,0,.86,.56)",
      },
      { ...stance(0, 0, 0, 0, 0.997), offset: 0.76, easing: "ease-out" },
      { ...stance(0, -0.75, 0.04, 0.1, 1.002), offset: 0.86, opacity: 0.62 },
      { ...stance(0, 0, 0, 0, 1), offset: 1, opacity: 0 },
    ],
    { duration, fill: "both" },
  );
  const v = { el, animation };
  arriving.set(id, v);
  clickWood(done ? 5 : 1, size, pan, duration * 0.76 - 6);
  const contact = () => {
    if (arriving.get(id) !== v) return;
    arriving.delete(id);
    boardDraw();
    if (ready() && active().placed.includes(id)) {
      // A tiny return of the wooden mount, without a flash over the artwork.
      boardBox.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(.72px)", offset: 0.22 },
          { transform: "translateY(-.14px)", offset: 0.64 },
          { transform: "none" },
        ],
        { duration: 145, easing: "ease-out" },
      );
    }
  };
  const atContact = () => {
    if (arriving.get(id) !== v) return;
    if (animation.currentTime >= duration * 0.73) contact();
    else requestAnimationFrame(atContact);
  };
  requestAnimationFrame(atContact);
  animation.onfinish = () => {
    contact();
    el.remove();
  };
}
function liftPos(e) {
  const a = chooseOne(),
    dest = worldCenter(a);
  const x = e.clientX,
    raw = e.clientY,
    above = raw - drag.offset;
  const r = glass.getBoundingClientRect();
  const over = x > r.left - 4 && x < r.right + 4 && raw > r.top - 4 && above < r.bottom + 4;
  const visible = dest.x >= r.left - 1 && dest.x <= r.right + 1 && dest.y >= r.top - 1 && dest.y <= r.bottom + 1;
  const snap = visible && over && (targetAt(x, above) || targetAt(x, raw));
  const matched = snap && !active().turns[selection];
  const dist = Math.min(Math.hypot(x - dest.x, above - dest.y), Math.hypot(x - dest.x, raw - dest.y));
  const reach = clamp((a.w / model.w) * face.getBoundingClientRect().width * 0.52, 18, 82);
  const proximity = visible && over && !active().turns[selection] ? clamp(1 - dist / reach, 0, 1) : 0;
  const pull = matched ? 1 - 0.84 * Math.pow(1 - proximity, 3) : proximity * 0.36;
  const now = performance.now(),
    vx = (x - (drag.lastX ?? x)) / Math.max(12, now - (drag.lastT ?? now));
  drag.lastX = x;
  drag.lastT = now;
  const hover = quiet.matches ? 0 : matched ? 0.19 : 1;
  const tilt = quiet.matches ? 0 : matched ? 0 : clamp((drag.tilt ?? 0) * 0.42 + vx * 3.6, -11, 11);
  drag.lx = x + (dest.x - x) * pull;
  drag.ly = above + (dest.y - above) * pull - hover * 3;
  drag.k = 1 + hover * 0.065;
  drag.tilt = tilt;
  drag.hover = hover;
  Object.assign(lift.style, { left: drag.lx + "px", top: drag.ly + "px", ...stance(0, 0, hover, tilt, drag.k) });
  const next = matched ? selection : -1;
  if (next !== view.snap) {
    if (matched && now - (drag.tapAt || -1000) > 300) {
      drag.tapAt = now;
      clickWood(6, 0.68, (a.cx / model.w) * 2 - 1);
    }
    view.snap = next;
    boardDraw();
  }
  return snap;
}
