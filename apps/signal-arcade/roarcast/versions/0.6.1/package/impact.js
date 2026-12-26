// Self-contained foreground effects. All scene positions are fractions of the arena.
globalThis.Impact = (() => {
  'use strict';

  const ink = '#160d2b';
  const tau = Math.PI * 2;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const limit = t => Math.max(0, Math.min(1, t));
  const mix = (a, b, t) => a + (b - a) * t;
  const out = t => 1 - (1 - t) ** 3;
  const paths = new Map();
  let canvas, ctx, observer, frame, width, height, unit;
  let lastFinish = -Infinity;
  let effects = [];

  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    unit = Math.max(0.32, Math.min(1.65, width / 1060, height / 310));
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
  }

  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    effects = [];
    lastFinish = -Infinity;
    ctx?.clearRect(0, 0, width, height);
  }

  function init(element) {
    clear();
    observer?.disconnect();
    canvas = element;
    ctx = canvas.getContext('2d');
    resize();
    observer = new ResizeObserver(resize);
    observer.observe(canvas);
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    effects = effects.filter(({ start, duration, paint }) => {
      const t = (now - start) / duration;
      if (t >= 1) return false;
      if (t >= 0) {
        ctx.save();
        paint(t);
        ctx.restore();
      }
      return true;
    });
    frame = effects.length ? requestAnimationFrame(draw) : 0;
  }

  function run(duration, paint, delay = 0, behind = false) {
    if (!ctx || document.hidden) return;
    const effect = { start: performance.now() + delay, duration, paint };
    if (behind) effects.unshift(effect);
    else effects.push(effect);
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function place(at, size = 1) {
    ctx.translate(at[0] * width, at[1] * height);
    ctx.scale(unit * size, unit * size);
  }

  // Keep combat effects above the score plates. Award stars have their own route.
  function field() {
    ctx.beginPath();
    ctx.rect(0, height * 0.11, width, height * 0.68);
    ctx.clip();
  }

  function streak(x, y, length, halfWidth, color, slope = 0) {
    polygon([[x, y], [x - length * 0.21, y - halfWidth - slope * 0.21],
      [x - length, y - slope], [x - length * 0.36, y + halfWidth - slope * 0.36]], color);
  }

  // The still badges used for reduced motion have no travel or flashing particles.
  function badge(at, paint, delay = 0) {
    run(260, t => {
      place(at, 0.84);
      ctx.globalAlpha = Math.min(1, (1 - t) * 4);
      paint();
    }, delay);
  }

  function art(path, fill, stroke, weight = 3) {
    if (typeof path === 'string') {
      if (!paths.has(path)) paths.set(path, new Path2D(path));
      path = paths.get(path);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke(path);
    }
  }

  function polygon(points, fill, stroke, weight) {
    const path = new Path2D();
    for (const [x, y] of points) path.lineTo(x, y);
    path.closePath();
    art(path, fill, stroke, weight);
  }

  function oval(x, y, rx, ry, fill, stroke, weight) {
    const path = new Path2D();
    path.ellipse(x, y, rx, ry, 0, 0, tau);
    art(path, fill, stroke, weight);
  }

  function glow(color, radius) {
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + '00');
    ctx.fillStyle = light;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  }

  function glint(x, y, r, fill = '#fff') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    art('M0 -1 Q.08 -.12 .8 0 Q.08 .08 0 1 Q-.11 .08 -.8 0 Q-.12 -.12 0 -1', fill);
    ctx.restore();
  }

  function gold(r) {
    const points = Array.from({ length: 10 }, (_, i) => {
      const a = i * tau / 10, d = i % 2 ? r * 0.50 : r;
      return [d * Math.sin(a), -d * Math.cos(a)];
    });
    polygon(points, '#ffbc13', '#482008', r * 0.24);
    const faces = ['#ffbd14','#fff99b','#ff8c07','#ffd329','#d55c01','#ff9510','#fff153','#f58b02','#fff694','#fffad8'];
    points.forEach((p, i) => polygon([[0, 0], p, points[(i + 1) % 10]], faces[i]));
    polygon(points, null, '#ffec73', r * 0.062);
    glint(-r * 0.24, -r * 0.23, r * 0.35);
  }

  function glove() {
    ctx.rotate(-0.12);
    art('M-50 -20 L-10 -25 L-7 23 L-50 23 Q-57 1 -50 -20', '#c31028', ink, 5);
    art('M-47 -18 L-37 -19 Q-41 0 -36 21 L-46 21 Q-51 2 -47 -18', '#fff');
    art('M-51 8 L-9 5 L-8 22 H-49 Z', '#54002288');
    art('M-19 -24 C-8 -42 39 -45 49 -21 Q63 9 41 24 Q25 39 -17 24 Q-25 22 -24 -8Z', '#f62630', ink, 5);
    art('M-22 3 Q7 22 27 8 L27 3 Q40 3 52 -11 Q57 8 38 24 Q21 36 -16 22Z', '#a80529');
    art('M-11 -25 Q12 -45 42 -27 Q5 -29 0 -13 L-12 -12Z', '#ff7261');
    art('M17 -28 Q35 -30 41 -18 L32 -20 L24 -17Z', '#fff7ed');
    art('M5 4 Q19 -3 19 -17 M17 -2 L32 -8 M26 8 Q44 5 49 0', null, '#78041c', 3);
    art('M-18 13 Q-9 -7 12 1 C35 8 28 29 9 30 Q-17 28 -18 13Z', '#f92932', ink, 4);
    art('M-13 15 Q1 27 22 13 Q21 31 -1 26Z', '#a30525');
    art('M-6 7 Q6 0 15 8', null, '#ff9870', 3);
    art('M-38 0 L-27 -13 L-15 0 L-26 13Z', '#ffda41', ink);
    art('M-35 0 L-27 -8 L-26 1Z', '#fff');
    art('M-26 1 L-18 0 L-26 10Z', '#d75700');
    glint(36, -27, 14);
  }

  function rings(t) {
    for (let i = 3; i >= 0; i--) {
      const x = 27 - i * 23;
      const r = 48 - 7 * i + Math.sin(t * 16 + i) * 4;
      oval(x, 0, r * 0.41, r, '#6e29f064', '#231141', 14);
      oval(x, 0, r * 0.41, r, null, '#b534ff', 9);
      oval(x + 1, -2, r * 0.41, r, null, '#ffecff', 4);
      glint(x - 5, -r, 8);
    }
    art('M-52 1 L-40 -11 L-8 1 L10 -17 L10 9 L49 -1 L2 22 L0 2 L-17 15Z', '#fff', '#ff70ea', 2);
  }

  function bite(t) {
    const gap = 9 * Math.sin(Math.PI * t);
    oval(0, 0, 44, 23 + gap, '#210524', ink);
    ctx.save();
    ctx.translate(0, gap);
    art('M-52 -3 Q0 34 52 -3 Q20 44 0 37 Q-26 42 -52 -3Z', '#f80988', ink, 5);
    art('M-26 19 Q-10 30 7 26', null, '#ffbfec', 5);
    art('M-22 14 L-15 -2 L-8 17 M12 16 L19 -3 L25 14', '#fff', '#570636', 2);
    ctx.restore();
    ctx.save();
    ctx.translate(0, -gap);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.scale(side, 1);
      art('M12 -18 L37 -16 Q37 4 21 19 Q22 0 12 -18Z', '#fffdec', ink, 4);
      art('M32 -12 Q34 -4 24 11 L25 -15Z', '#c0a1fd');
      ctx.restore();
    }
    art('M-54 3 Q-19 -43 0 -28 Q19 -43 54 3 Q16 -17 0 -11 Q-15 -17 -54 3Z', '#ff1184', ink, 5);
    art('M-33 -13 Q-15 -31 -3 -22 M8 -23 Q14 -28 21 -22', null, '#ff9cd8', 4);
    glint(26, -17, 14);
    ctx.restore();
  }

  function bolt(t) {
    const phase = Math.floor(t * 12);
    for (let i = 0; i < 4; i++) {
      const side = i % 2 ? -1 : 1;
      const y = side * (33 + 16 * Math.sin(phase * 6.8 + i * 3.7));
      ctx.save();
      ctx.translate(i < 2 ? 12 : -33, 0);
      polygon([[13, 0], [-21, y], [-22, y - 11 * side], [-71, y * 1.16],
        [-18, y - 21 * side], [-16, y - 10 * side]], '#fffdd9', '#ff9d00', 2);
      polygon([[-30, y - 12 * side], [-59, y * 0.66], [-77, y], [-57, y * 0.49]], '#fff8a7');
      ctx.restore();
    }
    const shape = 'M-61 17 L10 -44 L5 -12 L61 -24 L-13 42 L-7 8Z';
    art(shape, '#ff9506', ink, 6);
    art(shape, null, '#ffde16', 3);
    art('M-49 11 L5 -34 L-1 -7 L50 -19 L-8 32 L-2 2Z', '#fffb65');
    art('M-34 5 L0 -26 L-5 -3 L37 -13 L-2 19 L3 -3Z', '#fff');
    glint(41, -20, 12);
  }

  const attacks = {
    slam: [glove, '#ff3630', '#ffc52a'],
    blast: [rings, '#772dff', '#ffc9ff'],
    rush: [bolt, '#ff9310', '#fff134'],
    drain: [bite, '#d40082', '#ff95fd']
  };

  // Opposing attacks pass on different sides of the line of sight.
  function flight(from, to, t) {
    const dx = (to[0] - from[0]) * width, dy = (to[1] - from[1]) * height;
    const sign = dx < 0 ? -1 : 1;
    const room = sign > 0 ? Math.min(from[1], to[1]) - 0.11 : 0.79 - Math.max(from[1], to[1]);
    const arc = -sign * Math.min(height * 0.19, Math.abs(dx) * 0.16, Math.max(0, height * room - 57 * unit));
    const point = p => [from[0] * width + dx * p, from[1] * height + dy * p + arc * 4 * p * (1 - p)];
    const q = Math.min(1, t / 0.92);
    const p = q * (0.56 + 0.44 * q) + 0.024 * Math.max(0, 1 - Math.abs(t - 0.92) / 0.08);
    return { dx, dy, sign, arc, point, q, p };
  }

  function surf(t, fade) {
    // Two dorsal fins break the surface at different times and dive after contact.
    for (let i = 1; i >= 0; i--) {
      const rise = Math.sin(Math.PI * limit((t + 0.28 * i) * 0.76 + fade * 0.32));
      ctx.save();
      ctx.translate(i ? -68 : 0, -12 - rise * (i ? 5 : 15));
      ctx.rotate(0.17 - rise * 0.32 + fade * 0.35);
      const scale = i ? 0.58 : 1;
      ctx.scale(scale, scale * (0.38 + rise * 0.62));
      art('M-30 4 Q-15 -18 -33 -50 Q2 -47 28 -6 L35 4Z', '#0760aa', ink, 4);
      art('M-28 -47 Q-2 -39 16 -5 L26 0 Q3 -39 -28 -47', '#5ffcff');
      art('M-28 -32 L-11 -21 L-25 -26 L-21 -16 L-5 -10 L-24 -12 L-28 0 L-3 -1Z', '#0a285c');
      art('M-29 -47 Q-12 -45 0 -30', null, '#efffff', 3);
      ctx.restore();
    }
    art('M-112 4 Q-84 -1 -97 -26 Q-75 -6 -61 -18 L-75 -33 Q-49 -14 -19 -18 Q15 -16 36 -42 Q60 -72 83 -48 Q64 -54 63 -38 Q92 -52 99 -21 Q82 -36 64 -19 Q47 0 20 4 L32 11 Q8 12 -27 4 L-51 8 L-42 1Z', '#06dbc9', ink, 4);
    art('M-95 1 Q-68 -8 -41 -6 Q6 1 41 -26 Q33 -15 27 -11 Q49 -22 58 -39 Q55 -14 15 0 L-22 -3Z', '#0083cb');
    art('M-80 -11 Q-54 -5 -41 -12 Q-5 -3 27 -27 Q0 -2 -29 -6 L-25 -4Z', '#ddffff');
    art('M4 -18 Q26 -28 40 -44 Q55 -63 76 -51 Q62 -51 59 -33 Q54 -36 53 -30 Q52 -40 45 -34 Q38 -25 36 -28 Q30 -23 31 -21 Q26 -26 4 -18Z', '#fff');
    art('M-92 15 Q-12 34 60 17 Q-1 48 -92 15', '#04cbdd', ink, 2.5);
    art('M-85 17 Q-20 32 25 22 Q-16 35 -85 17', '#ddffff');
    glint(51, -50, 7 + 4 * Math.sin(t * 14));
  }

  function wildfire(t, fade) {
    // A hot spiral rolls up inside the flame. The thin shock front opens outward.
    ctx.save();
    ctx.translate(42 - 44 * fade, 0);
    ctx.scale(1 + fade, 0.82 + 0.22 * Math.sin(t * 9) + fade * 0.5);
    art('M-27 -58 C40 -52 37 45 -29 55 Q45 42 41 0 Q37 -56 -27 -58Z', '#ff6105', ink, 3);
    art('M-16 -57 C51 -38 44 40 -16 53 C56 40 58 -41 -16 -57Z', '#fffca2');
    ctx.restore();
    art('M100 0 Q70 -39 48 -28 Q57 -35 54 -49 Q39 -33 21 -40 Q-18 -62 -43 -32 Q-58 -18 -78 -33 L-64 -18 L-111 -22 L-76 -8 L-92 -3 Q-49 -6 -21 7 Q-57 17 -98 8 Q-61 39 -2 26 L-18 38 Q21 35 47 19Z', '#ff4915', ink, 4);
    art('M88 2 Q64 -22 41 -16 L45 -29 Q31 -22 17 -29 Q-14 -49 -39 -25 Q-53 -15 -68 -22 L-53 -11 L-83 -15 Q-27 -2 2 13 Q-22 25 -67 19 Q-30 31 18 19 L8 28 Q55 14 88 2Z', '#ffae06');
    art('M78 -2 L54 -11 L58 -6 Q35 -4 21 -17 L22 -11 L-25 -25 Q-8 -14 -9 -10 L-46 -12 Q5 0 20 11 L9 16 Q46 14 78 -2Z', '#fff9a2');
    ctx.save();
    ctx.translate(-13, -32);
    ctx.rotate(-0.2 + 0.18 * Math.sin(11 * t) - fade * 0.36);
    art('M31 1 Q18 -8 18 -23 Q14 -37 -5 -38 Q5 -35 4 -27 C-22 -45 -54 -15 -42 5 L-54 -4 Q-53 13 -35 15 C-48 -30 5 -32 1 -6 Q6 7 31 1Z', '#ff7320', ink, 3.5);
    art('M22 0 Q11 -9 12 -19 Q9 -27 -3 -29 Q-32 -35 -38 -8 Q-33 -19 -22 -19 C-44 -8 -28 21 -9 10 Q4 1 -6 -8 Q-16 -16 -22 -5 Q-12 -10 -12 -2 Q-18 6 -23 0 C-31 -16 -6 -25 1 -10 Q7 -1 22 0Z', '#ffef34');
    art('M-35 -15 Q-25 -32 -5 -25 Q-30 -24 -35 -15 M-25 -9 Q-33 3 -17 10 Q-37 9 -25 -9', '#fff');
    ctx.restore();
  }

  function inkCurl(t, fade) {
    // Animate the curl and its foreshortened cups as one arm.
    ctx.save();
    ctx.translate(-9, -33 + fade * 7);
    ctx.rotate(0.12 * Math.sin(t * 9) - 0.35 * fade);
    ctx.scale(1, 0.84);
    art('M95 7 Q61 -17 30 -3 C1 12 -45 16 -57 -13 C-72 -51 -23 -70 -3 -44 C11 -21 -19 -9 -29 -27 C-30 -32 -26 -34 -22 -30 C-13 -21 -7 -35 -18 -39 C-37 -45 -47 -17 -21 -13 Q-2 -8 23 -26 Q61 -46 95 7Z', '#7132d5', ink, 4.5);
    art('M-52 -5 Q-25 9 12 -11 Q53 -36 82 -5 Q58 -14 26 -1 Q-24 23 -52 -5Z', '#ff72dc', ink, 2.5);
    art('M-53 -30 Q-48 -57 -20 -52 Q-43 -51 -53 -30 M-27 -14 Q-3 -9 14 -19 Q-13 -3 -27 -14 M22 -23 Q53 -45 72 -18 Q49 -35 22 -23', '#ecceff');
    art('M-85 6 Q-63 1 -64 -32 Q-57 -12 -70 0 L-64 -4 Q-66 10 -85 6', '#9929f9', ink, 3);
    for (const [x,y,r] of [[-44,-27,4],[-47,-14,5],[-38,-3,6],[-21,2,7],[-2,0,8],[17,-7,9],[37,-12,8],[56,-12,7]]) {
      oval(x, y, r, r * 0.86, '#ffd5ff', '#32004e', 2);
      oval(x, y + 1, r * 0.55, r * 0.42, '#ad1d86');
    }
    glint(-45, -44, 9 + 3 * Math.sin(12 * t));
    ctx.restore();
    art('M-102 21 Q-81 34 -55 22 Q-28 10 9 18 Q39 18 79 -27 L89 -17 Q60 24 -11 23 C-41 17 -75 55 -102 21Z', '#8333e2', ink, 3);
    art('M-93 27 Q-79 36 -58 25 Q-69 38 -93 27 M13 20 Q39 17 76 -18 Q47 17 13 20', '#fa9cfd');
  }

  const signatures = [surf, wildfire, inkCurl];
  function signature(i, from, to, duration = 248) {
    if (motion.matches || duration < 180 || !signatures[i]) return;
    const linger = 225;
    run(duration + linger, progress => {
      if (motion.matches) return;
      field();
      const elapsed = progress * (duration + linger);
      const t = limit(elapsed / duration), fade = limit((elapsed - duration) / linger);
      const { dx, dy, sign, arc, point, p } = flight(from, to, t);
      const range = Math.abs(dx) / unit;
      if (range < 1) return;
      // Hang the illustration from the tangent behind the projectile. Keep
      // its outer edge inside the arena even on short or mirrored shots.
      const span = Math.min(220, range * p + 10);
      const center = Math.max(0, p - (span * 0.53 + 22 * fade) / range);
      const [x,y] = point(center);
      const room = (sign > 0 ? y - height * 0.11 : height * 0.79 - y) / unit;
      const rise = Math.min(1.06, room / 83) * out(limit(t * 3)) * (1 - fade * fade * 0.55);
      ctx.globalAlpha = limit(t * 5) * (1 - fade * fade);
      ctx.translate(x,y);
      ctx.scale(sign * unit, unit);
      ctx.rotate(Math.atan2(dy + 4 * arc * (1 - 2 * center), Math.abs(dx)));
      ctx.scale(span / 220, sign * rise);
      signatures[i](t, fade);
      // Small pieces of the wake carry on after the main sprite has landed.
      for (let k = 0; k < 8; k++) {
        const age = (k * 0.37 + t * 1.26) % 1 + fade * 0.42;
        if (age >= 1) continue;
        const size = (0.62 + (k % 3) * 0.22) * Math.sin(age * Math.PI);
        ctx.save();
        ctx.translate(55 - k * 19 - age * 39, (k % 3 ? -1 : 1) * (18 + age * 56 + (k % 4) * 7));
        ctx.rotate(0.45 - k % 3 * 0.54 - age * 0.55);
        ctx.scale(size, size);
        if (i === 1) {
          art('M-14 0 L-1 -5 L8 -1 L2 4Z', '#ff940c', '#6e1308', 2);
          art('M-8 0 L0 -2 L6 0 L1 2Z', '#fff79e');
        } else {
          art('M-11 0 Q-16 -9 -5 -7 L9 0 Q-7 9 -11 0Z', i ? '#a637ea' : '#14fafa', ink, 2.5);
          oval(-7,-3,3,1.5,'#fff');
        }
        ctx.restore();
      }
    }, 0, true);
  }

  function launch(from, to, id, duration = 420, boosted = false) {
    const [icon, color, edge] = attacks[id] || attacks.slam;
    if (motion.matches) {
      badge(to, () => icon(0.5), Math.max(0, duration - 160));
      return;
    }
    run(duration, t => {
      field();
      const { dx, dy, sign, arc, point, q, p } = flight(from, to, t);
      const [x, y] = point(p);
      const radius = unit * (boosted ? 1.24 : 1) * (0.42 + 0.58 * out(limit(t / 0.28)));
      const length = Math.min(p, Math.min(0.82, radius * 265 / Math.max(1, Math.abs(dx))));
      function ribbon(wide, offset, color, fraction = 1) {
        const points = [];
        for (const side of [-1, 1]) {
          for (let i = 0; i <= 10; i++) {
            const u = (side < 0 ? i : 10 - i) / 10;
            const [mx, my] = point(p - u * length * fraction);
            points.push([mx, my + radius * (offset + side * wide * (1 - u))]);
          }
        }
        polygon(points, color);
      }
      ribbon(33, 0, color + 'dd');
      ribbon(20, 0, edge);
      ribbon(8, -2, '#fff');
      ribbon(3, -32, '#fff', 0.84);
      ribbon(2, 35, edge, 0.64);
      // Tapered strokes break off the wake. They follow the tangent of the arc.
      for (let i = 0; i < 6; i++) {
        const u = (t * 1.54 + i * 0.39) % 1;
        const s = p - u * length * 0.78;
        const [sx, sy] = point(s);
        const extent = Math.sin(Math.PI * u) * Math.min(0.42 * length, 96 * radius / Math.max(1, Math.abs(dx)));
        const slope = (dy + 4 * arc * (1 - 2 * s)) * extent;
        streak(sx, sy + (i % 2 ? 1 : -1) * (34 + i * 5) * radius, extent * dx,
          2 * radius * Math.sin(Math.PI * u), i % 3 ? edge : '#fff', slope);
      }
      for (let i = 0; i < 8; i++) {
        const u = (i * 0.373 + t * 1.85) % 1;
        const [sx, sy] = point(p - u * length);
        glint(sx, sy + (i % 2 ? 1 : -1) * (18 + i * 6) * radius, radius * (1 - u) * (boosted ? 15 : 9), i % 3 ? '#fff' : edge);
      }
      ctx.translate(x, y);
      ctx.scale(sign * radius, radius);
      ctx.rotate(Math.atan2(dy + 4 * arc * (1 - 2 * p), Math.abs(dx)) * 0.72);
      glow(color + 'f0', 94);
      if (boosted) {
        ctx.save();
        ctx.rotate(t * 5);
        for (let i = 0; i < 6; i++) {
          ctx.rotate(tau / 6);
          glint(0, -57, 12, '#ffef70');
        }
        ctx.restore();
      }
      const stretch = 0.14 * Math.sin(q * Math.PI) - 0.12 * out(limit((t - 0.83) / 0.13));
      ctx.scale(1 + stretch, 1 - stretch * 0.7);
      icon(t);
    });
  }

  function burst(size, fill, edge, turn) {
    const points = Array.from({ length: 32 }, (_, i) => {
      const a = i * tau / 32 + turn;
      const r = size * (i % 2 ? 0.4 : 0.87 + 0.21 * Math.cos(i * 2.3));
      return [r * Math.cos(a), r * Math.sin(a)];
    });
    polygon(points, fill, edge, 3);
  }

  function wave(t, radius, color, tilt = 0) {
    if (t >= 1) return;
    ctx.save();
    ctx.rotate(tilt);
    ctx.scale(1, 0.74);
    ctx.globalAlpha *= (1 - t) ** 1.7;
    const r = radius * (0.19 + 0.81 * out(t));
    oval(0, 0, r, r, null, color, 9 - 5 * t);
    const arcs = new Path2D();
    for (let i = 0; i < 3; i++) {
      const a = i * tau / 3 + t;
      arcs.moveTo(r * Math.cos(a), r * Math.sin(a));
      arcs.arc(0, 0, r, a, a + 1.37);
    }
    art(arcs, null, '#fffedb', 3);
    ctx.restore();
  }

  // The chips rotate in free fall. The lighter sparks decelerate much sooner.
  function scatter(t, seed, edge, count) {
    const f = out(t), size = 1 - t * t;
    for (let i = 0; i < count; i++) {
      const angle = i * 2.4 + seed;
      const reach = 80 + (i * 17) % 83;
      const heavy = i % 3 === 0;
      const x = Math.cos(angle) * reach, y = Math.sin(angle) * reach;
      ctx.save();
      if (heavy) {
        ctx.translate(x * 1.45 * t, (y - 90) * t + 137 * t * t);
        ctx.rotate(angle + 7 * t);
        ctx.scale(size, size);
        art('M-9 1 L0 -6 L9 -2 L2 6Z', '#493663', ink, 1.6);
        art('M-7 1 L0 -5 L8 -2 L0 -1Z', '#e5cdff');
      } else {
        ctx.rotate(angle);
        streak(reach * f, 0, (18 + 18 * (i % 2)) * size, 3.5 * size, i % 2 ? edge : '#fff7d3');
        if (!(i % 4)) glint(reach * f, 0, 8 * size, edge);
      }
      ctx.restore();
    }
  }

  function hit(at, damage = 1, combo = false) {
    if (motion.matches) return badge(at, () => burst(45, '#ffdb34', ink, 0));
    const size = 0.80 + Math.min(6, damage) * 0.07;
    const chain = [
      [0, 0, 0, 1, '#ff3713', '#ffe02f'],
      [176, 46, -25, 0.68, '#a6159e', '#ff91c7'],
      [379, -42, 7, 0.85, '#3b2ec6', '#67fbff']
    ];
    for (const [n, [delay, x, y, scale, hot, edge]] of chain.entries()) {
      if (n && !combo) break;
      run(n ? 452 : 592, t => {
        field();
        place(at, size);
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.globalAlpha = 1 - t * t;
        glow(hot + '91', 78 + 65 * out(t));
        wave(t * 1.4, 138, edge, n % 2 ? 0.36 : -0.22);
        scatter(t, n * 2.81, edge, n ? 12 : 21);
        if (t >= 0.53) return;
        ctx.rotate(n * 0.69 - 0.21 + 0.19 * t);
        ctx.globalAlpha = limit((0.53 - t) * 4.3);
        const r = 98 * out(limit(t * 6.6)) * (1 - 0.48 * t);
        if (combo) {
          for (let i = 0; i < 4; i++) {
            ctx.rotate(tau / 4);
            const reach = (i % 2 ? 1.58 : 1.16) * r;
            streak(reach, 0, reach * 0.95, r * 0.076, hot);
            streak(reach * 0.9, 0, reach * 0.84, r * 0.038, edge);
          }
        }
        burst(r, hot, ink, 0);
        burst(r * 0.86, edge, null, 0.14);
        burst(r * 0.57, '#fffdf4', null, 0.23);
      }, delay);
    }
  }

  // Hand-cut lettering. Build each word once so the outline follows the
  // silhouette across overlapping corners, without depending on a display font.
  const letters = {
    P:[31,'M0 44V1L24 0L31 7V23L24 30H12V43Z M12 10V20H19V10Z'],
    O:[34,'M0 8L7 1L27 0L34 7V36L27 43L7 44L0 37Z M12 11V33H22V11Z'],
    W:[48,'M0 1L12 0L15 26L20 4H29L33 26L36 0L48 1L40 43L28 44L24 25L20 43L7 44Z'],
    B:[32,'M0 1L24 0L31 6V17L26 21L32 25V37L26 43L0 44Z M12 9V17H19V9Z M12 26V34H20V26Z'],
    A:[35,'M0 44L8 1L26 0L35 43L22 44L21 36H13L12 43Z M14 27H20L17 11Z'],
    M:[41,'M0 44V1L13 0L20 20L27 1L41 0V43L29 44L30 22L23 38H17L11 22L12 43Z'],
    Z:[32,'M0 2L32 0L31 10L15 33L32 31V43L0 44L1 34L17 11L0 13Z'],
    K:[34,'M0 1L12 0V16L21 1L34 0L21 20L34 43L20 44L12 26V43L0 44Z'],
    R:[33,'M0 1L25 0L31 7V23L24 28L33 43L19 44L12 29V43L0 44Z M12 10V20H19V10Z'],
    '!':[16,'M0 1L16 0L12 30L3 31Z M2 35L13 34L12 44H1Z']
  };
  function lettering(word) {
    if (!paths.has(word)) {
      const path = new Path2D();
      const length = [...word].reduce((w,c) => w + letters[c][0] + 3, -3);
      let x = -length / 2;
      for (const [n,c] of [...word].entries()) {
        const [w, d] = letters[c];
        const s = c === '!' ? 1.18 : n % 2 ? 0.93 : 1;
        path.addPath(new Path2D(d), new DOMMatrix([1, 0, -0.18, s, x + 4, -22 * s]));
        x += w + 3;
      }
      paths.set(word, path);
    }
    return paths.get(word);
  }

  const punches = {
    hit:     ['POW!',  470, 0.84, '#ff4117', '#fff271'],
    combo:   ['BAM!',  630, 1.01, '#e30676', '#fff044'],
    perfect: ['ZAP!',  600, 0.97, '#2943d2', '#59fffc'],
    ko:      ['KRAK!', 780, 1.08, '#f32122', '#ffe42a']
  };
  const blastCut = 'M-127 -40L-68 -31L-79 -57L-35 -35L-26 -73L-8 -44L32 -65L23 -40L101 -60L76 -32L132 -35L91 -10L144 5L85 13L114 45L56 34L66 60L26 40L-4 72L-15 39L-80 56L-64 32L-131 41L-92 10L-151 1L-89 -10Z';
  const brush = 'M-174 34Q-134 -29 -43 -51L-95 -46Q-39 -74 35 -68L16 -64L64 -59Q-13 -62 -76 -30L-57 -42Q-114 -20 -174 34Z';
  function smash(at, kind = 'hit', delay = 0) {
    if (motion.matches) return;
    const [word, duration, size, hot, edge] = punches[kind] || punches.hit;
    const type = lettering(word);
    run(duration, t => {
      if (motion.matches) return;
      field();
      const scale = Math.min(width / 930, 0.18 + width / 1400, height / 368, 1.60) * size;
      const y = Math.max(height * 0.51, Math.min(at[1] * height + 22 * unit, height * 0.60));
      ctx.translate(at[0] * width, y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = limit((1 - t) * 4.5);
      const spread = out(limit(t * 3.7));
      if (kind === 'ko') {
        ctx.save();
        ctx.globalAlpha *= 0.72;
        ctx.scale(spread, spread * 0.7);
        const cracks = 'M-61 6L-114 -22L-158 -12L-191 -40L-245 -49L-310 -99 M-158 -12L-172 20L-213 41L-225 85 M-114 -22L-125 -69L-160 -89L-172 -139 M61 9L129 14L157 -28L218 -35L259 -79 M157 -28L147 -64L173 -121 M129 14L174 54L179 83L218 110 M174 54L229 50L288 76';
        art(cracks, null, ink, 4);
        art(cracks, null, '#fffbdf', 1.5);
        art('M-158 -12L-123 -6L-135 -17Z M157 -28L168 -24L203 -33Z M174 54L172 71L180 87Z', '#ceffffaa');
        ctx.restore();
      }
      // Two ink sweeps peel apart while fragments spin past the paper edge.
      for (let i = 0; i < 2; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI - 0.65 + 0.64 * spread + t * 0.4);
        const r = 0.5 + 0.48 * spread + 0.23 * t;
        ctx.scale(r, r);
        ctx.globalAlpha *= limit((0.8 - t) * 3);
        art(brush, '#0c0619', '#fff1b1', 1.8);
        art('M-158 7Q-125 -29 -49 -45Q-132 -23 -171 25Z M-89 -52L-34 -77L-4 -75Z', ink);
        art('M-106 -25Q-67 -54 -18 -58L-63 -45Z', edge);
        ctx.restore();
      }
      for (let n = 0; n < 9; n++) {
        const a = 0.3 + n * 2.4;
        const d = spread * (104 + n % 4 * 22) + t * 23;
        ctx.save();
        ctx.translate(Math.cos(a) * d, Math.sin(a) * d * 0.55 + 27 * t * t);
        ctx.rotate(a + (n % 2 ? 1 : -1) * t * 4);
        const s = (n % 3 ? 0.85 : 1.4) * (1 - t * t);
        ctx.scale(s, s);
        art('M-18 1L-3 -5L10 -2L4 5Z', n % 2 ? edge : hot, ink, 2.8);
        art('M-12 0L-3 -4L7 -2Z', '#fffeee');
        ctx.restore();
      }
      const pop = out(limit((t - 0.05) * 5.8));
      if (!pop) return;
      const recoil = Math.sin(limit((t - 0.10) * 3.6) * Math.PI);
      const zoom = pop * (0.94 + 0.15 * recoil - 0.13 * limit((t - 0.73) * 4));
      ctx.rotate(-0.14 + 0.07 * t);
      ctx.scale(zoom, zoom * (1.04 - 0.14 * recoil));
      art(blastCut, hot, '#fff5cc', 8);
      art(blastCut, null, '#10061d', 5);
      ctx.save();
      ctx.scale(0.83, 0.82);
      ctx.rotate(0.08);
      art(blastCut, '#ffce07');
      ctx.clip(paths.get(blastCut));
      if (!paths.has('dots')) {
        const dots = new Path2D();
        for (let j = -8; j <= 8; j++) {
          const r = 0.55 + 0.28 * Math.abs(j);
          for (let x = -138 + j % 2 * 4; x < 140; x += 8) {
            dots.moveTo(x + r, j * 8);
            dots.arc(x, j * 8, r, 0, tau);
          }
        }
        paths.set('dots', dots);
      }
      art(paths.get('dots'), '#de220995');
      ctx.restore();
      ctx.scale(word.length > 4 ? 1.02 : 1.22, 1.14);
      ctx.save();
      ctx.translate(2, 5);
      art(type, ink, ink, 9);
      ctx.restore();
      const face = ctx.createLinearGradient(0,-20,0,20);
      face.addColorStop(0, '#fff');
      face.addColorStop(0.48, '#fffced');
      face.addColorStop(0.49, edge);
      face.addColorStop(1, kind === 'perfect' ? '#23baff' : '#ff9314');
      art(type, null, '#11051d', 7);
      ctx.fillStyle = face;
      ctx.fill(type, 'evenodd');
      glint(-54, -23, 10 * Math.sin(Math.PI * t));
    }, delay);
  }

  function crest() {
    const outline = 'M0 -55 L47 -34 Q43 34 0 58 Q-43 34 -47 -34Z';
    art(outline, '#a4d6f5', ink, 5);
    art('M0 -52 L43 -32 L0 -18 L-43 -32Z', '#fff');
    art('M-42 -24 Q-29 37 0 53 L0 33Z', '#5385b4');
    art('M0 -41 L34 -25 Q32 15 0 42 Q-32 15 -34 -25Z', '#0e66f9', '#0b2064', 4);
    art('M0 -39 L1 37 Q-31 12 -32 -24Z', '#23d9ff');
    art('M0 -38 L0 -9 L-29 -23Z', '#bdfdff');
    art('M0 -10 L31 -24 L17 3 L0 32Z', '#39a3ff');
    art('M0 -11 L-28 -23 L-16 9Z', '#0896ff');
    glint(0, -11, 24);
    glint(31, -32, 12);
  }

  function shield(at, blocked = 1) {
    if (motion.matches) return badge(at, crest);
    run(685, t => {
      place(at, 0.89 + Math.min(5, blocked) * 0.035);
      const p = out(limit(t * 4));
      ctx.globalAlpha = limit((1 - t) * 4);
      glow('#2deeffc9', 108);
      const r = 42 + 64 * out(t);
      oval(0, 0, r, r * 0.83, '#1a9cff33', '#50eeff', 3 * (1 - t));
      for (let i = 0; i < 10; i++) {
        ctx.rotate(tau / 10);
        glint(r, 0, 6 + 5 * Math.sin(t * 8 + i), '#d2ffff');
      }
      ctx.scale(p, p);
      ctx.rotate(Math.sin(t * 21) * 0.19 * (1 - t) ** 2);
      crest();
    });
  }

  function cross() {
    art('M-11 -30 H11 V-11 H30 V11 H11 V30 H-11 V11 H-30 V-11 H-11Z', '#80ff5d', '#054d38', 4);
    art('M-8 -27 H8 V-22 H-3 V-4 H-26 V-8 H-8Z', '#f0ffbe');
    art('M-8 21 H6 V6 H26 V10 H10 V26 H-8Z', '#18bd67');
  }

  function heal(at) {
    if (motion.matches) return badge(at, cross);
    run(850, t => {
      place(at);
      ctx.globalAlpha = limit((1 - t) * 3.8);
      glow('#30fa74c0', 98);
      for (let i = 0; i < 8; i++) {
        const p = limit((t - i * 0.04) / 0.68);
        const s = Math.sin(p * Math.PI);
        ctx.save();
        ctx.translate(Math.cos(i * 2.43) * 74, 48 - 143 * p);
        ctx.scale(s * 0.34, s * 0.34);
        if (i % 2) cross();
        else glint(0, 0, 32, '#ccff8b');
        ctx.restore();
      }
      const p = 1.27 * out(limit(t * 5));
      ctx.translate(0, 23 - 51 * t);
      ctx.scale(p, p);
      cross();
    });
  }

  function star(from, to, amount = 1) {
    if (motion.matches) return badge(to, () => gold(20));
    for (let i = 0; i < Math.min(5, amount); i++) {
      run(615, t => {
        const p = limit((t - 0.10) / 0.80);
        const arc = Math.sin(p * Math.PI);
        const dir = i % 2 ? 1 : -1;
        const x = mix(from[0], to[0], p) * width + dir * 43 * unit * arc;
        const y = mix(from[1], to[1], p) * height - 36 * unit * arc;
        ctx.translate(x, y);
        ctx.scale(unit, unit);
        ctx.globalAlpha = limit(t * 10) * limit((1 - t) * 10);
        glow('#ffd538e6', 49);
        for (let j = 0; j < 4; j++) {
          const u = (j * 0.25 + t * 2.2) % 1;
          glint((j % 2 ? -1 : 1) * (14 + 13 * u), u * 39, (1 - u) * 11, '#fffdb2');
        }
        ctx.rotate(tau * p);
        ctx.scale(0.27 + 0.73 * Math.abs(Math.cos(tau * p)), 1);
        gold(27 - 13 * p + 6 * Math.sin(t * Math.PI));
      }, i * 88);
    }
  }

  function sparks(t, size, count) {
    for (let i = 0; i < count; i++) {
      const u = limit((t - (i * 0.07) % 0.24) / 0.76);
      const a = i * 2.4;
      const distance = size * (0.45 + out(u) * (0.62 + 0.28 * Math.sin(i)));
      const x = Math.cos(a) * distance, y = Math.sin(a) * distance * 0.60 - 40 * u;
      const r = (i % 3 ? 8 : 16) * Math.sin(u * Math.PI);
      if (r > 0.1) {
        glint(x, y, r * 1.45, '#ffad1d');
        glint(x, y, r, '#fffeb5');
      }
    }
  }

  function transfer(from, to) {
    if (motion.matches) return badge(to, () => glint(0, -34, 19, '#ffe76b'));
    run(688, t => {
      field();
      const position = p => [
        mix(from[0], to[0], p) * width,
        mix(from[1], to[1], p) * height - unit * 30 - height * 0.15 * 4 * p * (1 - p)
      ];
      const lead = limit(t * 1.74);
      // Follow the moving light with a tapered wake and a shower of sparks.
      const trail = [];
      for (let i = 17; i >= 0; i--) {
        const p = t * 1.74 - i * 0.022;
        if (p < 0 || p > 1) continue;
        const [x, y] = position(p);
        const k = 1 - i / 18;
        trail.push([x, y, unit * k]);
        const rise = Math.sin(i * 2.5 + t * 11) * (8 + 30 * (1 - k));
        glint(x, y + unit * rise, (i % 3 ? 7 : 13) * k * unit, i % 2 ? '#fff' : '#ffdc5c');
      }
      if (trail.length > 1) {
        const ribbon = size => polygon([
          ...trail.map(([x, y, k]) => [x, y - size * k]),
          ...trail.map(([x, y, k]) => [x, y + size * k]).reverse()
        ], size === 4 ? '#ff9709' : '#ffff98');
        ribbon(4);
        ribbon(2);
      }
      const [x, y] = position(lead);
      ctx.translate(x, y);
      ctx.scale(unit, unit);
      const arrive = limit((t - 0.54) / 0.46);
      if (arrive > 0) {
        wave(arrive, 106, '#ffe352');
        sparks(arrive, 85, 14);
      }
      ctx.globalAlpha = limit(t * 15) * (1 - arrive);
      glow('#ffb71aec', 53 + 34 * arrive);
      ctx.rotate(t * 4);
      glint(0, 0, 38, '#ffb31d');
      glint(0, 0, 28, '#fffcd4');
      ctx.rotate(tau / 8);
      glint(0, 0, 18, '#fff');
    });
  }

  // Lines appear in pairs at the margins. The center stays clear for the actors.
  function sweep(at, t, color, count) {
    if (t >= 1) return;
    const x = at[0] * width, y = at[1] * height;
    for (const side of [-1, 1]) {
      for (let i = 0; i < count; i++) {
        const u = limit((t - (i % 4) * 0.047) / 0.84);
        const distance = side < 0 ? x : x - width;
        const rise = (0.12 + 0.63 * ((i * 0.618) % 1)) * height - y;
        const s = Math.sin(u * Math.PI);
        const head = (0.48 + (i % 3) * 0.11) * out(u);
        const length = (0.23 + (i % 4) * 0.055) * s;
        const tx = x - distance * (1 - head), ty = y + rise * (1 - head);
        streak(tx, ty, distance * length, (i % 3 ? 2 : 5) * unit * s, i % 3 ? color : '#fff6c2b0', -rise * length);
      }
    }
  }

  function opening(at) {
    if (motion.matches) return;
    run(788, t => {
      field();
      sweep(at, t * 1.6, '#ffc928c7', 10);
      place(at);
      sparks(t, 113, 20);
      // A crescent of light travels around the floor disc below the spotlight.
      ctx.translate(0, (0.758 - at[1]) * height / unit);
      ctx.scale(1, 0.16);
      const half = Math.sin(Math.PI * t);
      const angle = t * tau - 1.1;
      const path = new Path2D();
      path.arc(0, 0, Math.min(width * 0.15, height * 0.36) / unit, angle - half * 2, angle + half * 2);
      ctx.globalAlpha = half;
      art(path, null, '#ff9c15', 18);
      art(path, null, '#fffdd5', 8);
    });
  }

  function ko(at) {
    if (motion.matches) return badge(at, () => burst(46, '#ff984a', ink, 0));
    const now = performance.now();
    const wide = now - lastFinish > 128;
    lastFinish = now;
    run(925, t => {
      field();
      if (wide) sweep(at, t * 1.87, '#ff75bab0', 16);
      const strike = limit(t * 4.25);
      const sx = at[0] * width, sy = at[1] * height;
      // A single inked fork draws down from the sky and fades without a flash.
      ctx.save();
      ctx.globalAlpha = limit((0.53 - t) * 4);
      for (const side of [-1, 1]) {
        const path = new Path2D();
        const spread = Math.min(width * 0.23, height * 0.73);
        const fork = side > 0
          ? [[1,0],[0.54,0.25],[0.72,0.22],[0.28,0.58],[0.5,0.48],[0,1]]
          : [[1,0],[0.63,0.19],[0.75,0.24],[0.29,0.49],[0.54,0.45],[0,1]];
        const top = Math.max(0.14 * height, 39);
        path.moveTo(sx + spread * side, top);
        for (let i = 1; i < fork.length; i++) {
          const u = limit(strike * 5 - i + 1);
          const [ax, ay] = fork[i - 1], [bx, by] = fork[i];
          path.lineTo(sx + spread * side * mix(ax, bx, u), mix(top, sy, mix(ay, by, u)));
          if (u < 1) break;
        }
        if (strike > 0.57) {
          const strand = limit((strike - 0.57) / 0.43);
          const [fx, fy] = fork[3];
          ctx.save();
          ctx.translate(sx + spread * side * fx, mix(top, sy, fy));
          ctx.scale(side * strand * unit, strand * unit);
          art('M0 0 L55 12 L46 3 L98 25 L62 16 L67 20Z', '#fffed7', '#aa39e7', 1);
          ctx.restore();
        }
        art(path, null, '#411253b8', 14 * unit);
        art(path, null, side > 0 ? '#fa259b' : '#982af6', 9 * unit);
        art(path, null, '#fffacb', 4 * unit);
      }
      ctx.restore();
      if (strike < 1) return;
      place(at);
      const p = limit((t - 1 / 4.25) / (1 - 1 / 4.25));
      ctx.globalAlpha = (1 - p) ** 1.5;
      glow('#f13596b8', 153);
      wave(p, 196, '#ec53ff', -0.27);
      scatter(p, 5, '#ffa2ed', 24);
      const size = Math.sin(Math.PI * limit(p * 2.1));
      ctx.rotate(-0.12);
      ctx.scale(1.6, 0.8);
      glint(0, 0, size * 108, '#ff228a');
      glint(0, 0, size * 82, '#fff0a4');
    });
  }

  function confetti(at) {
    if (motion.matches) return badge(at, () => gold(34));
    const colors = ['#ff4d84', '#ffdf40', '#73ff98', '#00dbff', '#ff843d', '#f3eeff'];
    const paper = Array.from({ length: 94 }, (_, i) => ({
      x: Math.cos(i * 2.4) * (0.20 + 0.57 * Math.random()),
      y: 0.38 + Math.random() * 0.76,
      spin: i + Math.random() * 18,
      color: colors[i % colors.length]
    }));
    run(1940, t => {
      ctx.translate(at[0] * width, at[1] * height);
      ctx.globalAlpha = limit((1 - t) * 4);
      for (const { x, y, spin, color } of paper) {
        ctx.save();
        ctx.translate(x * width * out(t) + unit * 14 * Math.sin(spin + t * 16),
          height * (t * t * 3.15 - 2.28 * y * t));
        ctx.rotate(spin * (0.25 + t * 0.6));
        ctx.scale(unit * Math.cos(spin + t * 15), unit);
        ctx.fillStyle = color;
        ctx.fillRect(-4, -9, 8, 18);
        ctx.restore();
      }
    });
  }

  return Object.freeze({ init, launch, signature, hit, smash, shield, heal, star, confetti, transfer, ko, opening, clear });
})();
