"use strict";

// Build the side wall of the selected die once, then project the two faces
// and individual plies in their own planes. No model state changes on a flip.
const inspectPiece = (() => {
  const resolution = 768,
    maskSize = 176;
  const tau = Math.PI * 2;
  const goldStar = "M0 -7 Q0 -1 6 0 Q0 1 0 7 Q0 1 -6 0 Q0 -1 0 -7Z";
  const backLabel = (n) => T("piece", { n: digits(n + 1) });
  function outline(p) {
    const n = maskSize,
      span = Math.max(p.w, p.h) * 1.1,
      scale = (n - 4) / span;
    const matrix = new DOMMatrix()
      .translate(n / 2, n / 2)
      .scale(scale)
      .translate(-p.x - p.w / 2, -p.y - p.h / 2);
    const grid = canvas(n, n),
      c = brush(grid);
    c.setTransform(matrix);
    c.fill(p.shape);
    const raw = c.getImageData(0, 0, n, n).data;
    const inside = (i) => raw[i * 4 + 3] >= 128;
    const links = new Map(),
      distance = new Float32Array(n * n);
    let left = n,
      top = n,
      right = 0,
      bottom = 0;
    for (let i = n + 1; i < n * n - n - 1; i++) {
      if (!inside(i)) continue;
      let x = i % n,
        y = Math.floor(i / n);
      left = Math.min(x, left);
      top = Math.min(y, top);
      right = Math.max(right, x + 1);
      bottom = Math.max(bottom, y + 1);
      if (!inside(i - n)) links.set(i, i + 1);
      if (!inside(i + 1)) links.set(i + 1, i + 1 + n);
      if (!inside(i + n)) links.set(i + 1 + n, i + n);
      if (!inside(i - 1)) links.set(i + n, i);
      distance[i] = Math.min(
        distance[i - 1] + 1,
        distance[i - n] + 1,
        distance[i - n - 1] + 1.414,
        distance[i - n + 1] + 1.414,
      );
    }
    // Place the maker's burn in the widest usable area of irregular pieces.
    let center = 0;
    for (let i = n * n - n - 2; i >= n + 1; i--) {
      if (!distance[i]) continue;
      distance[i] = Math.min(
        distance[i],
        distance[i + 1] + 1,
        distance[i + n] + 1,
        distance[i + n - 1] + 1.414,
        distance[i + n + 1] + 1.414,
      );
      if (distance[i] > distance[center]) center = i;
    }
    const unit = Math.max(right - left, bottom - top),
      ox = (left + right) / 2,
      oy = (top + bottom) / 2;
    const local = new DOMMatrix()
      .scale(1 / unit)
      .translate(-ox, -oy)
      .multiply(matrix);
    const die = new Path2D();
    die.addPath(p.shape, local);
    const points = [];
    // Smooth pixel steps along the edge without fitting curves through the tabs.
    while (links.size) {
      const contour = [];
      let i = links.keys().next().value;
      while (links.has(i)) {
        contour.push([((i % n) - ox) / unit, (Math.floor(i / n) - oy) / unit]);
        const next = links.get(i);
        links.delete(i);
        i = next;
      }
      const count = contour.length;
      if (count < 10) continue;
      const size = Math.ceil(count / 3);
      function sample(k) {
        let x = 0,
          y = 0;
        for (let j = -3; j <= 3; j++) {
          const pt = contour[(k + count + j) % count],
            w = (4 - Math.abs(j)) / 16;
          x += pt[0] * w;
          y += pt[1] * w;
        }
        return [x, y];
      }
      let a = sample(0);
      for (let j = 1; j <= size; j++) {
        const b = sample(Math.round((j * count) / size)),
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          len = Math.hypot(dx, dy);
        if (len > 0.001) points.push({ x: a[0], y: a[1], dx, dy, len });
        a = b;
      }
    }
    const stamp = [((center % n) - ox) / unit, (Math.floor(center / n) - oy) / unit, distance[center] / unit];
    return { points, stamp, local, die };
  }
  function brand(c, position, id) {
    const [x, y, r] = position;
    c.save();
    c.translate(x, y);
    c.scale(-r / 110, r / 110);
    c.lineJoin = "round";
    c.lineCap = "round";
    function stamp(ink) {
      c.strokeStyle = c.fillStyle = ink;
      c.lineWidth = 2.25;
      c.beginPath();
      c.arc(0, 0, 95, 0, tau);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, 88, 0, tau);
      c.lineWidth = 1;
      c.stroke();
      c.lineWidth = 4;
      c.stroke(
        new Path2D(
          "M-37 -10Q-44 -26 -37 -37C-53 -44 -39 -62 -29 -48C-21 -59 -6 -60 -5 -59L-9 -65Q-2 -65 5 -59Q17 -57 26 -48M36 -36Q45 -26 37 -11M-48 -10Q-32 0 -11 -7T31 -9Q41 -5 49 -10M-29 -22L-49 -25M-29 -17L-46 -15M29 -22L49 -25M29 -17L46 -15",
        ),
      );
      c.fill(
        new Path2D(
          "M-9 -29C-9 -37 9 -37 9 -29Q0 -18 -9 -29ZM36 -64L39 -54L50 -51L41 -44L41 -34L32 -40L21 -36L24 -47L17 -55L29 -55Z",
        ),
      );
      c.lineWidth = 2.3;
      c.stroke(new Path2D("M-11 -21Q-6 -16 0 -23Q6 -16 11 -21"));
      for (const side of [-1, 1]) {
        c.beginPath();
        c.arc(side * 18, -36, 4.3, 0, tau);
        c.fill();
        c.save();
        c.translate(side * 59, -37);
        c.fill(new Path2D(goldStar));
        c.restore();
      }
      c.textAlign = "center";
      c.font = "bold 33px Print, Georgia, serif";
      c.fillText("Cutaway", 0, 30, 132);
      c.font = "600 21px Cut,sans-serif";
      c.fillText(digits(id + 1), 0, 63);
      c.beginPath();
      for (const side of [-1, 1]) {
        c.moveTo(side * 21, 55);
        c.lineTo(side * 42, 55);
      }
      c.lineWidth = 2;
      c.stroke();
    }
    c.translate(0, 2);
    stamp("#fff0c5b3");
    c.translate(0, -2);
    stamp("#5b2a0fe8");
    c.restore();
  }
  function material(p, shape, back) {
    const img = canvas(resolution, resolution),
      c = brush(img);
    c.setTransform(resolution, 0, 0, resolution, resolution / 2, resolution / 2);
    c.clip(shape.die);
    if (back) {
      c.drawImage(model.base, -0.59, -0.53, 1.17, 1.08);
      // Tight grain, including broken rays and small pores across the veneer.
      const rnd = randomFrom(87 + p.id);
      for (let i = 0; i < 680; i++) {
        let y = rnd() - 0.5;
        c.beginPath();
        c.strokeStyle = i % 3 ? "rgba(110,48,12," + rnd() * 0.105 + ")" : "rgba(255,248,208," + rnd() * 0.57 + ")";
        c.lineWidth = 0.0004 + rnd() * 0.002;
        const x = rnd() * 1.4 - 0.9,
          end = x + 0.04 + rnd() * 0.79;
        for (let u = x; u < end; u += 0.015)
          c.lineTo(
            u,
            y +
              0.026 * u +
              0.018 * Math.sin(6 * u + 2 * y) +
              0.004 * Math.sin(16 * u + 30 * y) +
              (rnd() - 0.5) * 0.002,
          );
        c.stroke();
      }
      brand(c, shape.stamp, p.id);
    } else {
      c.save();
      c.transform(shape.local.a, 0, 0, shape.local.d, shape.local.e, shape.local.f);
      c.imageSmoothingQuality = "high";
      c.drawImage(model.ink, 0, 0, model.w, model.h);
      c.restore();
    }
    c.lineJoin = "round";
    for (const [size, color] of [
      [0.034, "#60320f91"],
      [0.025, "#d99851"],
      [0.016, "#ffde9c"],
      [0.005, "#864718"],
    ]) {
      c.lineWidth = size;
      c.strokeStyle = color;
      c.stroke(shape.die);
    }
    return img;
  }
  function plies(id) {
    const tex = canvas(640, 128),
      c = brush(tex),
      pixels = c.createImageData(640, 128),
      rnd = randomFrom(16 + id);
    const rays = Array.from({ length: 640 }, () => rnd());
    for (let y = 0; y < 128; y++) {
      const band =
        y < 4 || y > 123
          ? 48
          : y < 6 || y > 121
            ? -22
            : y < 24 || y > 103
              ? 14
              : y < 32 || y > 95
                ? -51
                : y < 36 || y > 91
                  ? -23
                  : y < 54 || y > 73
                    ? -4
                    : y < 58 || y > 69
                      ? -42
                      : 9;
      const v = band + (rnd() - 0.5) * 17;
      for (let x = 0; x < 640; x++) {
        const b =
          v +
          (rnd() - 0.5) * 19 +
          (rays[x] - 0.5) * 33 +
          Math.sin(x * 0.14 + y * 0.02) * 8 +
          Math.sin(x * 0.38) * 4;
        pixels.data.set([193 + b, 132 + b * 0.86, 78 + b * 0.68, 255], 4 * (x + y * 640));
      }
    }
    c.putImageData(pixels, 0, 0);
    return tex;
  }
  function render(c, obj, yaw, pitch, turns) {
    const w = c.canvas.width,
      h = c.canvas.height,
      size = Math.min(w, h) * 0.765;
    const ca = Math.cos(yaw),
      sa = Math.sin(yaw),
      cb = Math.cos(pitch),
      sb = Math.sin(pitch);
    const cr = Math.cos(turns),
      sr = Math.sin(turns);
    const u = ca * cr + sa * sb * sr,
      v = cb * sr,
      b = -ca * sr + sa * sb * cr,
      d = cb * cr;
    const zx = sa * cb,
      zy = -sb,
      uz = ca * sb * sr - sa * cr,
      vz = ca * sb * cr + sa * sr;
    const front = ca * cb >= 0,
      side = front ? 1 : -1,
      thickness = 0.135;
    const light = data.light,
      dx = light === "amber" ? 0.61 : -0.47,
      dy = -0.64;
    const depth = thickness * side * 0.5,
      fx = zx * depth,
      fy = zy * depth;
    c.resetTransform();
    c.clearRect(0, 0, w, h);
    c.setTransform(size, 0, 0, size, w * 0.5, h * 0.47);
    // The shadow plane is behind the block, offset away from the chosen lamp.
    c.save();
    c.translate(-0.095 * dx - 2, 0.026 - 0.096 * dy);
    c.shadowColor = "#06100cab";
    c.shadowBlur = size * 0.074;
    c.shadowOffsetX = size * 2;
    c.transform(u, v, b, d, -fx, -fy);
    c.fill(obj.die);
    c.shadowBlur = size * 0.025;
    c.shadowOffsetY = -0.043 * size;
    c.shadowColor = "#02080669";
    c.fill(obj.die);
    c.restore();
    c.save();
    c.translate(-fx, -fy);
    c.transform(u, v, b, d, 0, 0);
    c.fillStyle = "#5b321a";
    c.fill(obj.die);
    c.restore();
    const visible = [];
    for (const edge of obj.points) {
      const x = u * edge.x + b * edge.y,
        y = v * edge.x + d * edge.y,
        ex = u * edge.dx + b * edge.dy,
        ey = v * edge.dx + d * edge.dy;
      const nz = (uz * edge.dy - vz * edge.dx) / edge.len;
      if (nz < -0.012) continue;
      const facing = ((u * edge.dy - b * edge.dx) * dx + (v * edge.dy - d * edge.dx) * dy) / edge.len;
      visible.push({
        x,
        y,
        ex,
        ey,
        facing,
        z: uz * (edge.x + edge.dx * 0.5) + vz * (edge.y + edge.dy * 0.5),
        i: edge.index,
        len: edge.len,
      });
    }
    visible.sort((a, b) => a.z - b.z);
    for (const edge of visible) {
      const { x, y, ex, ey, facing, len, i } = edge;
      c.save();
      c.transform(ex, ey, 2 * fx, 2 * fy, x - fx, y - fy);
      // A fractional overlap closes subpixel gaps between adjacent slices.
      const overlap = Math.min(0.32, 1 / (size * len));
      c.drawImage(obj.ply, i, 0, 9, 128, -overlap, 0, 1 + overlap * 2, 1.018);
      const k = facing * 0.52 - 0.18;
      c.fillStyle = k < 0 ? "rgba(46,15,4," + -k + ")" : "rgba(255,229,160," + k + ")";
      c.fillRect(-overlap, 0, 1 + overlap * 2, 1.018);
      c.restore();
    }
    if (Math.abs(ca) < 0.005) return;
    c.save();
    c.transform(u, v, b, d, fx, fy);
    c.drawImage(front ? obj.face : obj.back, -0.5, -0.5, 1, 1);
    c.clip(obj.die);
    const glint = clamp(0.47 + side * (zx * dx + zy * dy) + ca * cb * side * 0.22, 0.06, 0.98);
    const hue = light === "moon" ? "176,220,255" : light === "amber" ? "255,204,118" : "255,250,220";
    const sheen = c.createLinearGradient(-0.47, -0.29, 0.48, 0.32);
    const axis = clamp(0.31 - zx * side * 0.75 + zy * side * 0.31, 0.09, 0.91);
    sheen.addColorStop(0, "rgba(" + hue + "," + 0.16 * glint + ")");
    sheen.addColorStop(axis - 0.085, "rgba(" + hue + "," + 0.17 * glint + ")");
    sheen.addColorStop(axis, "rgba(" + hue + "," + 0.36 * glint + ")");
    sheen.addColorStop(axis + 0.05, "rgba(" + hue + "," + 0.11 * glint + ")");
    sheen.addColorStop(1, "rgba(31,13,4," + (0.03 + 0.24 * (1 - glint)) + ")");
    c.fillStyle = sheen;
    c.fillRect(-0.5, -0.5, 1, 1);
    c.lineJoin = "round";
    c.strokeStyle = "#57281299";
    c.lineWidth = 0.011;
    const gx = dx * u + dy * v,
      gy = dx * b + dy * d;
    c.translate(-0.008 * gx, -0.008 * gy);
    c.stroke(obj.die);
    c.translate(0.015 * gx, 0.015 * gy);
    c.strokeStyle = "#ffefbee0";
    c.stroke(obj.die);
    c.restore();
  }
  return function inspectPiece() {
    const p = chooseOne();
    if (!p || finished(active())) return;
    const label = backLabel(p.id);
    panel(
      T("inspect"),
      '<div class="loupe" data-light="' +
        (data.light === "amber" ? "amber" : data.light === "moon" ? "moon" : "day") +
        '"><canvas tabindex="0" role="application" aria-label="' +
        esc(label + ". " + T("tilt")) +
        '" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space"></canvas><span class="pieceCode">' +
        esc(label) +
        '</span><div class="compass">' +
        icon("Move", 18) +
        '</div></div><div class="loupeControls">' +
        text("tilt") +
        btn("flip", "flip", "RotateCw", "primary") +
        "</div>",
    );
    const el = $(".loupe canvas"),
      c = brush(el),
      obj = outline(p);
    obj.points.forEach((pt, i) => (pt.index = (i * 8) % 631));
    obj.face = material(p, obj, false);
    obj.back = material(p, obj, true);
    obj.ply = plies(p.id);
    const turns = ((active().turns[p.id] || 0) * Math.PI) / 2;
    let x = -0.24,
      y = 0.34,
      turn = 0,
      back = false,
      anim = null,
      drag = null,
      queued = null;
    const draw = () => render(c, obj, x + turn, y, turns);
    function resize() {
      const dpi = Math.min(2.5, devicePixelRatio);
      el.width = Math.round(el.clientWidth * dpi);
      el.height = Math.round(el.clientHeight * dpi);
      draw();
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const cleanup = new MutationObserver(() => {
      if (!el.isConnected) {
        ro.disconnect();
        cleanup.disconnect();
        cancelAnimationFrame(anim);
        cancelAnimationFrame(queued);
      }
    });
    cleanup.observe($("#layer"), { childList: true });
    function updateLabel() {
      const knob = $('.loupeControls [data-act="flip"]'),
        label = T(back ? "unflip" : "flip");
      $("span", knob).textContent = label;
      knob.setAttribute("aria-label", label);
      knob.title = label;
      el.dataset.side = back ? "back" : "front";
    }
    el.turnOver = () => {
      cancelAnimationFrame(anim);
      drag = null;
      back = !back;
      updateLabel();
      clickWood(3, 0.8);
      const from = turn,
        to = back ? Math.PI : 0,
        start = performance.now();
      function animate(now) {
        const q = quiet.matches ? 1 : clamp((now - start) / 510, 0, 1);
        turn = from + (to - from) * (q * q * (3 - 2 * q));
        draw();
        if (q < 1) anim = requestAnimationFrame(animate);
      }
      animate(start);
    };
    updateLabel();
    function tilt(a, b) {
      x = clamp(a, -1.08, 1.08);
      y = clamp(b, -0.95, 0.95);
      if (queued === null)
        queued = requestAnimationFrame(() => {
          queued = null;
          draw();
        });
    }
    el.onkeydown = (e) => {
      if (!["Enter", " ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Enter" || e.key === " ") {
        if (!e.repeat) el.turnOver();
        return;
      }
      tilt(
        x + (e.key === "ArrowLeft" ? -0.14 : e.key === "ArrowRight" ? 0.14 : 0),
        y + (e.key === "ArrowUp" ? 0.14 : e.key === "ArrowDown" ? -0.14 : 0),
      );
    };
    el.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x, y };
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const unit = 3 / Math.min(el.clientWidth, el.clientHeight);
      tilt(drag.x + (e.clientX - drag.x0) * unit, drag.y - (e.clientY - drag.y0) * unit);
    };
    el.onlostpointercapture = el.onpointercancel = el.onpointerup = () => (drag = null);
    el.focus({ preventScroll: true });
  };
})();
function flipPiece() {
  $(".loupe canvas")?.turnOver();
}
