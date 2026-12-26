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

  // A cut crystal with a lightning-shaped reflection. Keep its silhouette
  // different from the gold stars that travel to the scoreboard.
  function starflare(t) {
    ctx.save();
    ctx.rotate(-0.34 + t * 0.82);
    const jewel = 'M0 -54 L15 -20 L39 -32 L31 -11 L60 0 L26 13 L32 33 L12 25 L0 52 L-13 21 L-41 32 L-30 10 L-57 0 L-23 -11 L-32 -34 L-12 -24Z';
    art(jewel, '#f12ba5', ink, 6);
    art('M0 -52 L2 -13 L15 -17 L39 -30 L20 -3 L57 0 L13 10 L30 30 L-1 14 L0 50 L-9 18 L-41 31 L-15 2 L-53 0 L-17 -6 L-30 -32 L-6 -14Z', '#9223cf');
    art(jewel, null, '#ff9ef1', 2.5);
    art('M0 -38 L11 -10 L42 -1 L9 10 L-1 36 L-10 10 L-39 0 L-9 -9Z', '#29edff', '#321451', 3);
    art('M0 -35 L0 1 L-37 0 L-8 -8Z M40 0 L0 1 L-1 34 L8 9Z', '#abffff');
    art('M9 -23 L4 -3 L20 -8 L-11 23 L-5 4 L-21 8Z', '#fff', '#217dd8', 1.6);
    glint(-17, -19, 9 + 4 * Math.sin(8 * t));
    glint(30, 10, 7);
    ctx.restore();
  }

  function railSlug(t) {
    // Hot sabot, split ruby casing and the lit bore of the shell.
    const ejection = 5 * Math.sin(12 * t);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      ctx.translate(0, 21 + ejection);
      art('M-41 -13 L-62 15 L-27 15 L-2 -5Z', '#f63515', ink, 4);
      art('M-54 10 L-28 8 L-16 0 L-25 12 L-56 12Z', '#ffb511');
      ctx.restore();
    }
    art('M-45 -25 H15 L59 -7 L65 0 L59 7 L15 25 H-45Z', '#b32531', ink, 6);
    art('M-40 -22 H16 L58 -6 L31 -4 H-44Z', '#ff5031');
    art('M-40 -20 L13 -20 L38 -12 L7 -14 L-40 -14Z', '#fff18b');
    art('M-40 19 H14 L56 7 L18 23 H-40Z', '#700e36');
    art('M-49 -29 H-28 L-18 -18 V18 L-28 29 H-49 L-55 16 V-18Z', '#41354f', ink, 4);
    art('M-49 -26 H-29 L-23 -19 H-52Z M-52 13 H-22 L-29 20 H-49Z', '#a99db7');
    art('M-41 -25 L-34 -25 L-29 -17 V17 L-34 25 H-41 L-37 15 V-15Z', '#ffcd20', ink, 2);
    art('M-26 -9 H12 L56 0 L12 9 H-26Z', '#ffc519', ink, 4);
    art('M-23 -3 H15 L44 0 L15 3 H-23Z', '#ffffc5');
    oval(33, 0, 10, 18, '#ff6a13', ink, 3);
    oval(36, 0, 7, 13, '#ffe436');
    oval(38, 0, 4, 9, '#ffffdf');
    glint(53, -7, 10 + 5 * Math.sin(t * 11));
  }

  // Volt's yellow mitt carries the black lightning from the sprite. The cuff
  // trails the fist, so the bolt stays legible as the glove snaps around.
  function voltHook(t) {
    ctx.rotate(-0.24 + 0.29 * Math.sin(t * Math.PI) - 0.14 * t);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.scale(1, side);
      ctx.translate(0, Math.sin(t * 12 + side) * 4);
      art('M24 18 L-9 44 L-8 33 L-52 54 L-38 40 L-76 46 L-20 24 L-27 35 L4 13Z', '#00e5dd', ink, 3);
      art('M15 17 L-3 34 L-3 28 L-42 47 L-28 36 L-58 42 L-25 30 L-32 39 L2 17Z', '#f8ffff');
      ctx.restore();
    }
    art('M-60 -21 L-19 -24 L-16 24 L-56 21 Q-68 3 -60 -21Z', '#62268d', ink, 5);
    art('M-58 -18 Q-42 -23 -24 -20 L-24 6 L-61 9Z', '#b540da');
    art('M-53 -20 L-49 22 M-39 -23 L-34 23', null, '#251345', 4);
    art('M-56 -13 L-46 -16 M-39 -15 L-30 -16', null, '#fff4ff', 4);
    art('M-26 -25 Q-8 -42 21 -39 C57 -36 65 -2 49 21 Q40 39 18 37 L-8 34 Q-35 23 -26 -25Z', '#ffcb05', ink, 5);
    art('M-24 -24 Q-10 -37 19 -36 Q45 -34 50 -11 Q33 -25 12 -20 Q-7 -19 -26 5Z', '#fff06b');
    art('M-23 2 Q-5 23 24 18 Q45 17 54 -1 Q54 26 31 33 Q-12 41 -23 18Z', '#f08a08');
    art('M-17 16 Q5 31 34 23 Q24 43 -8 30Z', '#b44114');
    art('M1 -31 Q28 -38 42 -20 L28 -24 L23 -21Z', '#fff');
    art('M-15 -30 L8 -35 L-1 -7 L17 -17 L0 29 L3 3 L-14 11Z', '#201942', ink, 2);
    art('M17 -7 Q33 -23 47 -6 M28 7 Q44 -4 51 7 M31 19 Q42 17 43 22', null, '#662809', 3);
    art('M-30 9 C-12 4 -3 20 15 22 Q11 41 -14 33 Q-29 28 -30 9Z', '#ffb305', ink, 4);
    art('M-26 12 Q-15 10 4 24 Q-16 23 -26 12Z', '#fff77a');
    glint(31, -28, 10 + 4 * Math.sin(t * 8));
  }

  // Caldera's shell spins around a molten core. The cracks rotate with the
  // plates while the hot rim and the speed lines face the direction of travel.
  function magmaShell(t) {
    art('M26 -18 L-20 -36 L-12 -25 L-71 -34 L-55 -20 L-91 -22 L-42 -3 L-65 7 L-44 8 L-74 24 L-8 18 L-23 36 L32 22Z', '#ff3d0a', ink, 4);
    art('M25 -17 L-52 -27 L-30 -13 L-69 -17 L-17 0 L-51 17 L-19 11 L-24 23 L26 17Z', '#ffe121');
    ctx.save();
    ctx.rotate(4.2 * t);
    for (let i=0; i<6; i++) {
      ctx.rotate(tau / 6);
      art('M-16 -30 L-4 -54 L13 -33 L0 -23Z', '#d1161b', ink, 4);
      art('M-12 -32 L-4 -50 L-3 -36Z', '#ff956a');
      art('M-4 -49 L9 -34 L-1 -35Z', '#ff4228');
      art('M-9 -36 L-4 -49 L-5 -38Z', '#fff4e2');
    }
    oval(0,0,40,40,'#ff5d04',ink,4);
    oval(0,0,36,36,'#ffe437');
    for (let i=0; i<6; i++) {
      ctx.rotate(tau / 6);
      art('M-16 -32 Q-2 -41 16 -32 L11 -23 L12 -17 L-8 -17 L-7 -23Z', '#331c40', '#a22023', 2.5);
      art('M-14 -32 L-4 -37 L9 -35 L-1 -29 L-7 -24Z', '#745776');
      art('M-13 -32 L-4 -36 L2 -35 L-8 -32Z', '#ffc1c2');
      art('M-16 -29 L-11 -23 L-10 -18 L-14 -21 L-13 -24Z', '#fffad3');
    }
    art('M-13 -7 L-3 -16 L11 -12 L16 2 L7 15 L-7 13 L-15 5Z', '#481832', '#fa2707', 3.5);
    art('M-8 -6 L1 -13 L11 -6 L9 7 L-4 9Z', '#f72212');
    art('M-5 -6 L1 -11 L7 -4 L3 5 L-3 2Z', '#ffaf04');
    art('M-3 -5 L1 -8 L2 -4 L-1 1Z', '#fff7c1');
    ctx.restore();
    art('M27 -40 Q57 -17 42 18 L50 11 Q44 34 21 42 Q47 23 39 -8 L46 0 Q41 -27 27 -40Z', '#fff387', '#ff5607', 2);
    glint(32, -18, 10 + 4 * Math.cos(t * 8));
  }

  // Pack art stays local to the projectile. A source drawing faces right
  // and is mirrored along the flight tangent by launch().
  function stampAt(x, y, angle, sx, sy, paint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(sx, sy);
    paint();
    ctx.restore();
  }

  function arcBolt(t) {
    const swing = Math.sin(13*t);
    for (const side of [-1,1]) {
      stampAt(-17, side*12, -side*.11*swing, 1, side, () => {
        art('M54 1 L19 24 L24 13 L-16 32 L-12 21 L-62 25 L-9 10 L-14 20 L29 4Z', '#35f6ff', ink, 3);
        art('M45 4 L25 16 L29 8 L-9 26 L-6 18 L-44 23 L-10 14 L-12 21 L27 6Z', '#fff');
      });
    }
    art('M72 0 L10 -41 L20 -15 L-12 -18 L-31 -5 L-67 -7 L-39 15 L-4 9 L-13 25 L23 11 L12 38Z', '#117dce', ink, 6);
    art('M66 0 L14 -35 L27 -10 L-12 -14 L-32 0 L-57 -3 L-32 9 L-4 -4 L27 1 L21 26Z', '#12eeed');
    art('M62 0 L22 -25 L31 -6 L-10 -10 L-26 1 L-3 -2 L38 5 L28 15Z', '#fffde0');
    art('M-70 0 L-24 -18 L-34 -6 L4 -26 L-8 -6 L20 -3 L-19 15 L-13 2 L-46 18 L-40 7Z', '#ffe30f', ink, 3.5);
    art('M-59 0 L-34 -11 L-38 -4 L-3 -20 L-13 -7 L-18 -7 L-36 3Z', '#fff');
    glint(47,-7,9+4*swing);
  }

  // Reversing the draw order at each half-wave makes the eels weave through
  // one another. Their jaws stay separated even on very short flights.
  function twinCoil(t) {
    const wobble = Math.sin(10*t)*6;
    for (let j=0; j<3; j++) {
      for (const side of [-1,1]) {
        const k = j%2 ? -side : side;
        const start = -83+j*40;
        const y = (j%2 ? -1 : 1)*k;
        const a = (j%2 ? 19-wobble*.45 : 17+wobble)*y;
        const b = (j%2 ? 17+wobble : 19-wobble*.45)*-y;
        const body = new Path2D();
        body.moveTo(start,a);
        body.bezierCurveTo(start+19,a*1.43,start+22,b*1.43,start+40,b);
        const thick = 7+j*6;
        art(body,null,ink,thick+5);
        art(body,null,k>0?'#00cdbe':'#6243dc',thick);
        art(body,null,k>0?'#83fff3':'#ffc0fb',thick*.32);
      }
    }
    for (const side of [-1,1]) {
      const scale = side*.9;
      stampAt(36,-side*(19-wobble*.45),-.14*side,.9,scale,()=>{
        art('M-16 8 L-25 -13 L-6 -7 L-11 -24 L5 -10 L13 -18 L17 0Z', '#ffe525', ink, 3);
        art('M-17 -10 Q3 -20 28 -8 L37 7 L19 3 L13 9 L32 11 Q9 24 -12 10Z', side>0?'#0cd4c2':'#8951fc', ink, 4);
        art('M-12 -8 Q8 -20 27 -6 L8 -8 L-11 -2Z', '#f3ffff');
        art('M-2 -9 L20 -2 Q1 12 -2 -9Z', '#fff879', ink, 3);
        oval(9,0,2.8,4,ink);
        art('M25 3 L29 10 L31 5Z', '#fff', ink, 1.4);
        glint(3,-10,6);
      });
    }
  }

  function iceLance(t) {
    for (const side of [-1,1]) {
      stampAt(-20,side*9,side*(.29+.08*Math.sin(t*10)),1,side,()=>{
        art('M-37 1 L-66 20 L-41 20 L-28 13 L-39 37 L-14 19 L-3 21 L34 0Z','#5489fa',ink,4);
        art('M-60 18 L-27 2 L13 3 L-28 9 L-44 18Z M-33 29 L-16 6 L-9 15Z','#abffff');
      });
    }
    art('M-64 -1 L-37 -22 L-12 -23 L0 -36 L81 0 L-1 33 L-16 21 L-42 19Z','#4288e9',ink,5);
    art('M-63 0 L-38 -19 H-15 L0 -33 L76 0Z','#c4fbff');
    art('M-39 -18 L-17 -3 L-9 -20 L-17 -19Z M0 -32 L7 -10 L72 -1Z','#fff');
    art('M-57 1 L-16 20 L-37 16Z M-8 -21 L-20 21 L3 28 L10 -6Z','#7ebeff');
    art('M8 -6 L-5 0 L0 31 L71 1Z','#b4faff');
    art('M1 29 L22 3 L65 2Z','#6483d4');
    art('M-52 -3 L47 -1 L11 3Z','#fff');
    glint(-9,-21,10+4*Math.sin(t*12));
    glint(61,0,10);
  }

  function frostBite(t) {
    const snap = Math.sin(Math.PI*t);
    art('M-42 -23 L-65 -52 L-21 -36 L3 -27 L30 -8 L21 25 L-19 44 L-26 32 L-55 47 L-44 22 L-73 29 L-51 0 L-73 -12Z','#487be1',ink,5);
    art('M-38 -27 L-59 -49 L-20 -25 L-41 -3 L-60 -10Z M-32 7 L-57 29 L-40 22 L-50 41 L-13 21Z','#91ebff');
    stampAt(-6,8,.38*snap,1,1,()=>{
      art('M-25 2 L10 -10 L37 1 L56 6 Q47 25 7 24 L-15 34Z','#c4faff',ink,4);
      art('M-11 -2 L17 -9 L56 6 Q12 12 -11 1Z','#341e5c');
      art('M25 6 L31 -8 L35 7 L44 -4 L43 8Z','#fff',ink,2);
      art('M-2 20 L21 14 L45 13 L7 21Z','#589bfc');
    });
    stampAt(-10,8,-.21*snap,1,1,()=>{
      art('M-27 -17 L-32 -57 L-4 -36 L22 -32 L37 -19 L68 -16 L62 2 L49 7 L14 -4 L-12 18 L-9 7 L-33 14 L-22 -6 L-46 0Z','#c6f7ff',ink,5);
      art('M-25 -45 L-8 -34 L-22 -24Z M-29 -5 L-11 -19 L19 -10 L12 -4 L-21 8Z','#5c85df');
      art('M-7 -31 L20 -29 L38 -17 L57 -14 L24 -16Z','#fff');
      art('M-2 -24 L25 -16 Q7 -1 -2 -24Z','#33ffff',ink,4);
      art('M12 -19 L18 -17 L14 -13Z',ink);
      art('M49 -13 L69 -16 L62 -3 L55 -5Z',ink);
      art('M19 -2 L24 10 L33 2 L43 20 L49 4Z','#fff',ink,2.4);
      glint(10,-20,7);
    });
  }

  function quasar(t) {
    stampAt(-11,0,.07*Math.sin(8*t),1,1,()=>{
      art('M52 1 Q-4 -51 -87 -23 L-53 -12 L-82 -5 L-60 3 L-95 22 Q-15 42 52 1Z','#f11b82',ink,4);
      art('M52 1 Q-7 -39 -74 -21 Q-29 -24 17 1 Q-28 27 -79 19 Q-20 37 52 1Z','#ff8235');
      art('M46 0 Q-16 -27 -57 -8 L-21 -5 L-65 6 L-47 14Z','#fff48b');
      art('M30 -2 L-34 -10 L9 -4 L-57 10Z','#fff');
    });
    stampAt(16,0,t*2.9-.32,1,1,()=>gold(47));
    glint(27,-21,11+5*Math.sin(13*t));
    glint(-41,26,9);
  }

  function gravityWell(t) {
    ctx.rotate(-.38+.23*Math.sin(t*7));
    oval(0,0,44,44,'#6520ed',ink,5);
    oval(0,0,38,38,'#080519','#ffaaef',3);
    for (const side of [-1,1]) stampAt(0,0,t*5,side,side,()=>{
      art('M-54 -7 C-47 -52 6 -62 30 -28 Q4 -47 -18 -26 Q-35 -26 -54 -7Z','#bd39fc',ink,3);
      art('M-50 -14 Q-23 -53 16 -36 Q-24 -46 -50 -14Z','#fff2f9');
      glint(38,12,10);
    });
    oval(0,0,27,27,'#060219','#7529dd',3);
    art('M-35 -10 C-105 -9 -72 23 7 21 C87 19 90 -9 37 -12 L40 -5 Q102 6 6 6 Q-74 4 -36 -2Z','#ffa83e',ink,4);
    art('M-65 0 Q-51 17 25 9 Q77 5 57 -5 C104 9 -47 28 -65 0Z','#fffcc3');
    oval(0,-3,24,22,'#070312');
    art('M-26 0 Q-14 18 26 9 Q-4 21 -26 11Z','#ff95dc');
    glint(45,5,10+3*Math.cos(t*14));
  }

  function fireFang(t) {
    const gape = Math.sin(Math.PI*t);
    art('M-43 3 Q-62 -31 1 -40 Q66 -39 47 13 Q28 53 -22 29Z','#480523',ink,4);
    stampAt(-8,21+10*gape,0,1,.88,()=>{
      art('M-65 -13 L-27 0 Q31 17 58 -12 Q31 30 -11 19 L-47 8 L-27 8Z','#ff4503', ink,4);
      art('M-18 1 L-13 -17 L-4 4 L12 -10 L18 5 L40 -7 L35 10Z','#ffdf51',ink,2.5);
    });
    ctx.translate(0,-6*gape);
    for(const side of [-1,1]) stampAt(0,0,0,side,1,()=>{
      art('M11 -19 L43 -21 Q53 27 17 43 Q32 14 11 -19Z','#fff7b9',ink,5);
      art('M14 -17 L38 -13 Q44 16 20 37 Q35 3 14 -17Z','#ff9512');
      art('M37 -15 L43 -17 Q49 19 21 38 Q45 8 37 -15Z','#fff');
    });
    art('M-62 5 Q-55 -13 -84 -37 L-54 -24 L-68 -47 Q-23 -30 -6 -56 Q-5 -36 17 -46 Q47 -58 61 -12 Q29 -27 2 -14 Q-46 -20 -62 5Z','#ff3d0d',ink,5);
    art('M-55 -5 L-71 -28 L-41 -18 L-55 -37 Q-18 -21 -9 -45 Q-4 -31 23 -42 Q44 -42 53 -21 Q34 -29 16 -24 Q-36 -20 -55 -5Z','#ffb61c');
    art('M-42 -15 L-46 -29 Q-23 -17 4 -35 Q2 -25 28 -37 Q27 -28 2 -24Z','#fffbae');
    glint(34,-18,13);
  }

  function cinderFist(t) {
    stampAt(-24,-3,Math.sin(8*t)*.09,.85,.85,()=>{
      art('M49 15 Q-7 48 -92 32 L-51 21 L-87 9 L-61 2 Q-95 -18 -80 -48 Q-60 -15 -49 -31 L-60 -49 L-32 -39 L3 -45Z','#fd3710',ink,5);
      art('M20 -12 L-56 -42 L-39 -19 L-75 -25 L-43 2 L-68 8 L-33 17 L-71 29 L31 19Z','#ffb702');
      art('M0 -13 L-35 -27 L-20 -6 L-53 -17 L-17 9 L-45 17 L21 16Z','#fff486');
    });
    art('M-46 -23 L-6 -39 L26 -35 L48 -9 L43 30 L8 40 L-39 23Z','#ff6204',ink,6);
    art('M-41 -19 L-7 -34 L12 -25 L-8 -7 L-31 0 L-24 24 L-39 20Z','#4e1c42',ink,3);
    art('M-36 -18 L-7 -32 L-21 -19 L-36 -16Z','#af4062');
    ctx.rotate(-.12);
    for(let i=0;i<4;i++) stampAt(18+Math.sin(i*.99)*10,-29+i*18,0,1-i*.04,1,()=>{
      art('M-16 -9 L13 -10 L26 -5 L27 4 L17 9 L-12 8 L-20 1Z','#391930',ink,3.5);
      art('M-15 -6 L14 -8 L7 -1 L-18 2Z','#893a46');
      art('M9 0 L15 -8 L24 -4 L25 3 L18 7Z','#ff5605');
      art('M14 -2 L16 -7 L23 -3 L19 2Z','#fff578');
      art('M-12 4 L-4 -4 L0 -1 L10 -6 L1 2 L-3 0Z','#f85e0b');
    });
    art('M-18 -8 L4 -8 L18 6 L13 19 L2 26 L-29 10Z','#5b1d36',ink,4);
    art('M-20 -5 L-2 -5 L5 3 L-9 5 L-15 15 L-26 9Z','#f3490b');
    art('M-20 -3 L-4 -3 L-16 2 L-22 8Z','#ffdc4d');
    glint(46,-7,11);
  }

  // Show drawings live on the card owner's side. Each has a distinct move
  // through the hold, with a quiet midpoint for the reduced motion badge.
  function fluxWall(t) {
    const shield = 'M0 -58 L50 -29 L46 28 L0 60 L-46 28 L-50 -29Z';
    art(shield,'#2056cc',ink,5);
    art('M-47 -26 L0 -54 L47 -27 L9 -9 L-4 24Z','#28eecf');
    art('M-44 -17 L-6 49 L-42 25Z M4 53 L20 0 L43 -16 L42 25Z','#20a6f8');
    art('M-37 -22 L0 -44 L37 -22 L35 20 L0 46 L-35 20Z','#16266e','#83fffb',4);
    for(const side of [-1,1]) stampAt(side*(54+4*Math.sin(t*10)),0,0,side,1,()=>{
      art('M-27 -57 L6 -23 L-2 -25 L13 7 L1 3 L-22 51 L-12 -4 L1 0 L-12 -34 L-4 -31Z','#56fff3',ink,2.7);
      art('M-10 -1 L6 6 L-15 34 L1 6 L-9 4Z','#fff');
    });
    art('M9 -36 L-24 6 L-6 6 L-11 37 L26 -8 L7 -8Z','#ffba07',ink,4);
    art('M5 -26 L-18 3 L-1 1 L-7 26 L18 -5 L1 -4Z','#fff56a');
    glint(-23,-31,9);
    glint(25,18,7+4*Math.sin(t*10));
  }

  function jumpStart(t) {
    const heart='M0 56 C-17 39 -63 11 -54 -22 Q-42 -58 0 -29 Q40 -59 54 -23 C64 9 21 37 0 56Z';
    const pulse = 1+.11*Math.sin(t*11);
    ctx.scale(pulse,pulse);
    art('M-36 -30 L-31 -52 H-17 L-16 -34 M16 -32 L17 -52 H31 L36 -30','#94fdf9',ink,4);
    art(heart,'#029c82',ink,5);
    art('M-52 -20 Q-41 -54 0 -25 Q33 -51 50 -26 Q13 -34 0 -7 Q-16 -30 -52 -14Z','#5affeb');
    art('M-43 1 Q-39 -16 -25 -15 H24 Q42 -14 43 0 L0 46Z','#0b4d68',ink,3);
    for(let j=0;j<4;j++){
      const w=24-5*j;
      const y=-8+10*j;
      polygon([[-w,y],[w,y],[w-3,y+7],[3-w,y+7]], t>.33-.09*j?'#cfff25':'#187c87');
    }
    art('M-66 0 L-46 0 L-35 -12 L-25 15 L-13 -29 L1 5 L9 -8 L17 1 L64 1',null,ink,8);
    art('M-66 0 L-46 0 L-35 -12 L-25 15 L-13 -29 L1 5 L9 -8 L17 1 L64 1',null,'#fff',3.8);
    glint(31,-28,10);
  }

  function snowflake() {
    for(let k=0;k<6;k++){
      ctx.rotate(tau/6);
      art('M0 1 V-15 M-5 -12 L0 -8 L5 -12',null,'#226ac4',4);
      art('M0 1 V-15 M-5 -12 L0 -8 L5 -12',null,'#fff',2.2);
    }
  }

  function glacier(t) {
    for(const i of [-2,2,-1,1,0]) {
      const k=Math.abs(i);
      const rise=out(limit((t-k*.07)*4));
      stampAt(i*13,33,i*.26,.97-.15*k,(1.14-.20*k)*(.42+.58*rise),()=>{
        art('M-25 -42 L-8 -87 L22 -58 L20 -4 L-4 10 L-21 -4Z','#56d7ff',ink,4.2);
        art('M-21 -43 L-7 -82 L18 -57 L-8 -45Z','#e8ffff');
        art('M-7 -80 L-6 -49 L16 -57Z','#a2c4ff');
        art('M18 -55 L16 -6 L-3 4 L-6 -43Z','#497be8');
        art('M-20 -40 L-11 -44 L-10 -20 L-18 -9Z M-4 -18 L12 -45 L11 -36Z','#fff');
      });
    }
    art('M-68 36 L-38 26 L-21 29 L4 23 L28 30 L42 26 L66 37 L42 47 L-31 47Z','#8cceff',ink,4);
    art('M-52 35 L-30 31 L-22 36 L4 26 L29 36 L42 30 L55 36 L33 41 L7 35 L-7 41Z','#fff');
    glint(-17,-40,11);
    glint(39,-24,9);
  }

  function snowBell(t) {
    ctx.rotate(.37*Math.cos(t*13)*(1-.72*t));
    for(const side of [-1,1])stampAt(55*side,2,0,side,1,()=>{
      art('M0 -18 Q13 -2 4 15 M9 -23 Q26 -3 14 20',null,ink,7);
      art('M0 -18 Q13 -2 4 15 M9 -23 Q26 -3 14 20',null,'#afffff',3.5);
    });
    oval(0,-40,12,15,'#a7f7ff',ink,4);
    oval(0,-42,5,6,ink);
    oval(-12*Math.sin(t*13),35,13,15,'#ffb921',ink,4);
    art('M-50 32 Q-26 6 -31 -13 Q-26 -38 0 -38 Q26 -38 31 -13 Q26 6 50 32 Q0 47 -50 32Z','#4873c6',ink,5);
    art('M-43 31 Q-25 2 -26 -16 Q-17 -35 2 -35 Q14 -5 32 32Z','#9deefe');
    art('M-19 -12 L-21 12 L-11 3 L-9 -28Z M6 -34 Q26 -29 27 -11 L21 -16 L17 -11Z','#fff');
    art('M-44 21 H44 L49 32 Q0 38 -49 32Z','#ffd539',ink,3);
    stampAt(2,-1,t,1.25,1.25,snowflake);
    glint(-32,26,10);
  }

  function starDust(t) {
    ctx.rotate(-.42);
    oval(0,0,65,25,'#fc5bad6b',ink,8);
    oval(0,0,65,25,null,'#ff91eb',5);
    for (const front of [false,true]) {
      if (front) stampAt(0,-4,.5+t*.8,1,1,()=>gold(46));
      for(let i=0;i<3;i++){
        const a=t*5+i*tau/3;
        if((Math.sin(a)>=0)!==front)continue;
        stampAt(63*Math.cos(a),25*Math.sin(a),a,.88,.88,()=>gold(20));
      }
    }
    glint(-29,-36,14);
    glint(42,27,11);
  }

  function moonwalk(t) {
    oval(0,1,50,50,'#555ddd',ink,4);
    art('M18 -45 C-34 -38 -18 43 43 22 Q5 74 -41 24 Q-67 -23 -15 -44Z','#b9f9ff',ink,3);
    oval(-36,10,6,9,'#579ced');
    oval(3,35,6,4,'#579ced');
    for(const i of [-1,1]) {
      const step=Math.sin(10*t)*i;
      stampAt(24*i-8*step,-4-14*step,-.19+step*.3,.91,.91,()=>{
        art('M-18 -28 H10 L8 3 Q29 4 32 17 L30 27 H-21Z','#eeeaff',ink,4.5);
        art('M-17 -18 L-8 -19 L-10 4 L12 15 L26 14 L26 20 H-17Z','#8b95e9');
        art('M-21 -32 L12 -34 L13 -18 L-20 -17Z','#fd6ac3',ink,3);
        art('M-24 15 L-8 21 L29 17 L30 27 L-21 29Z','#28f9ff',ink,3);
        art('M-16 -24 L8 -26 M-3 -10 H10 M-4 -3 H10',null,ink,3);
        glint(19,9,7);
      });
    }
    glint(-42,-37,9);
  }

  function phoenix(t) {
    for (const side of [-1,1]) {
      stampAt(0,6,side*.24*Math.sin(9*t),side,1,()=>{
        art('M2 23 Q16 -2 22 -29 L34 -23 L56 -67 L57 -34 L74 -46 Q65 -17 50 -12 L65 -14 L41 6 L51 7 L29 18 L31 22Z','#ef2d12',ink,4);
        art('M8 17 L25 -20 L33 -14 L53 -49 L47 -22 L64 -32 L36 -2 L47 -4 L26 10Z','#ff9222');
        art('M14 10 L25 -11 L29 -6 L46 -28 L36 -8 L43 -10 L23 8Z','#fff584');
      });
    }
    art('M-4 63 Q-29 43 -17 12 Q-16 -2 -34 -12 L-15 -10 L-24 -35 L-8 -25 L-5 -53 L10 -31 Q27 -27 33 -9 L13 -12 Q6 2 15 16 L21 36 L10 32 L14 51 L2 44Z','#f54512',ink,4);
    art('M-4 54 Q-13 31 -6 13 L-16 -3 L-7 0 L-12 -19 L-3 -12 L-4 -37 L6 -17 Q2 3 9 22 L6 18 L6 36 L1 31Z','#ffc928');
    art('M7 -30 L20 -25 L10 -20Z M12 -15 L32 -10 L22 -20Z','#ffef68',ink,2.5);
    glint(0,16,13);
  }

  function magmaGuard(t) {
    const body='M0 -56 L22 -43 L53 -37 L43 9 L20 44 L0 60 L-24 42 L-45 9 L-53 -37 L-22 -43Z';
    art(body,'#e9250c',ink,6);
    art('M0 -49 L21 -37 L46 -32 L38 7 L16 39 L0 51 L-18 38 L-40 7 L-46 -32 L-18 -38Z','#ff9a0a',ink,3);
    for(const side of [-1,1]) stampAt(0,0,0,side,1,()=>{
      art('M3 -45 L23 -34 L43 -31 L35 -15 L16 -20 L4 -14Z M42 -23 L31 16 L17 21 L20 -4Z M27 22 L3 46 L5 26Z','#3e2444',ink,3);
      art('M6 -42 L27 -31 L7 -34Z M36 -13 L28 14 L21 17Z','#8b4050');
      art('M43 -25 L25 -8 L21 18 L8 24 L17 15 L20 -12Z','#ffe33b');
      art('M1 -42 L7 -28 L3 -12 L-2 -21Z','#fff68d');
    });
    const pulse=1+.08*Math.sin(t*10);
    stampAt(0,1,0,pulse,pulse,()=>{
      art('M-18 9 Q-23 -1 -11 -18 L-7 -8 Q2 -15 1 -32 Q30 -1 14 14 Q2 30 -18 9Z','#ff3207',ink,3.5);
      art('M-7 14 Q-16 4 -9 -5 L-6 1 L5 -15 Q19 15 -1 16Z','#ffd029');
      glint(1,9,7);
    });
  }

  // One accent shared by all four cards in a pack. Activated cards release
  // these marks on an expanding ring, or show a still halo in quiet mode.
  function ion() {
    art('M5 -16 L-12 3 L-2 2 L-7 16 L13 -5 L3 -4Z','#fdff45',ink,3);
    art('M3 -9 L-7 1 L-3 0Z','#fff');
  }
  function ember() {
    art('M-8 7 Q-14 -1 -6 -10 L-4 -4 Q2 -9 0 -17 Q15 0 7 9 Q0 15 -8 7Z','#ff5415',ink,2.8);
    art('M-4 7 Q-8 3 2 -6 Q11 7 0 9Z','#ffef53');
  }
  const families = [
    ['#0562b3','#38fff2',ion],
    ['#254ccf','#afffff',snowflake],
    ['#9c25f1','#ffea68',()=>gold(13)],
    ['#c80e2f','#ff9108',ember]
  ];
  const charms = {
    fluxwall:[fluxWall,0], jumpstart:[jumpStart,0],
    glacier:[glacier,1], snowbell:[snowBell,1],
    stardust:[starDust,2], moonwalk:[moonwalk,2],
    phoenix:[phoenix,3], magma:[magmaGuard,3]
  };

  function halo(family,t,still=false) {
    const [base,edge,mark] = families[family];
    const reach = still ? 72 : 63+22*Math.sin(t*Math.PI);
    const phase = still ? 0 : t*1.8;
    ctx.save();
    ctx.rotate(phase);
    for (let k=0;k<6;k++) {
      ctx.rotate(tau/6);
      const r=reach+(k%2?4:-5);
      const size = still ? .8 : .85+.21*Math.sin(9*t+k);
      stampAt(0,-r,0,r/78,1,()=>{
        art('M-8 -2 Q14 -5 40 10 Q13 0 -8 3Z',base,edge,2.4);
      });
      stampAt(0,-r,.5,size,size,mark);
    }
    ctx.restore();
  }

  function charm(at,id,activated=false) {
    const spell=charms[id];
    if (!Array.isArray(spell)) return false;
    const [paint,family]=spell;
    const [base,edge,mark]=families[family];
    if (motion.matches) {
      badge(at,()=>{
        if(activated) halo(family,.5,true);
        paint(.5);
      });
      return true;
    }
    run(activated?730:625,t=>{
      field();
      const swell=out(limit(t*4.5));
      const settle=1+.13*Math.sin(t*10)*(1-t);
      const fade=limit((1-t)*3.8);
      place(at,(activated?1.12:1)*settle);
      ctx.translate(0,12-31*out(t));
      ctx.globalAlpha=fade*swell;
      glow(base+'c5',112);
      wave(t,activated?139:110,edge,-.21);
      if(activated)halo(family,t);
      for(let j=0;j<4;j++){
        const u=(t+j*.23)%1;
        const scale=.68*Math.sin(Math.PI*u);
        const x=(j%2?-1:1)*(60+20*u);
        stampAt(x,53-132*u,u*1.7+j,scale,scale,mark);
      }
      ctx.scale(swell,swell);
      paint(t);
    });
    return true;
  }

  const attacks = {
    arcbolt: [arcBolt, '#0a70ee', '#13ffec', 0],
    twincoil: [twinCoil, '#5826e6', '#28f7ed', 0],
    icicle: [iceLance, '#3485ff', '#c3ffff', 1],
    frostbite: [frostBite, '#504ad5', '#65daff', 1],
    quasar: [quasar, '#f01d8d', '#ffe832', 2],
    gravity: [gravityWell, '#340885', '#ea70ff', 2],
    firefang: [fireFang, '#f11b28', '#ff9500', 3],
    cinder: [cinderFist, '#ab101f', '#ff6200', 3],
    bolt: [voltHook, '#047bc2', '#28ffe6'],
    shell: [magmaShell, '#d9141e', '#ff8e04'],
    fin: [bite, '#0467df', '#19f8ef'],
    frenzy: [bite, '#0849af', '#a4ffff'],
    pounce: [glove, '#fc6111', '#ffcb20'],
    wildfire: [glove, '#c20b0b', '#ff8b07'],
    inkjet: [rings, '#561aa4', '#f560fd'],
    vortex: [rings, '#9024e9', '#69f8fe'],
    comet: [starflare, '#cb1d92', '#ea70ef'],
    meteor: [starflare, '#ff214c', '#5deeff'],
    jab: [voltHook, '#00859b', '#c0ff4f'],
    thunder: [voltHook, '#5b2eea', '#24ffed'],
    bite: [bite, '#09acfc', '#52f9fa'],
    flare: [starflare, '#fb1288', '#7dfcfa'],
    rail: [railSlug, '#fc2b12', '#ff9e00'],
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

  function comet(t, fade) {
    // Two tapered tails peel away from the same star in opposite directions.
    const roll = Math.sin(9 * t - 0.55);
    ctx.save();
    ctx.translate(-8, -36 - 5 * roll + 7 * fade);
    ctx.rotate(roll * 0.09 - fade * 0.12);
    art('M-104 -25 Q-59 6 -12 -21 Q10 -33 23 -15 L15 -27 Q60 -21 87 20 Q39 -2 0 6 Q-55 17 -104 -25Z', '#0ddaf7', ink, 4);
    art('M-98 -21 Q-58 6 -15 -17 Q11 -30 22 -14 Q-14 -23 -33 -4 Q-65 4 -98 -21Z', '#ebffff');
    art('M-88 8 Q-73 10 -46 0 L-61 -9 Q-43 -5 -15 -11 Q29 -24 75 15 Q34 1 11 10 L23 13 Q-5 27 -42 9 Q-60 20 -88 8Z', '#fb2589', ink, 3.5);
    art('M-74 8 Q-42 6 -26 -5 Q8 -17 38 0 Q13 -4 -6 5 Q-37 2 -42 6 Q-55 13 -74 8Z', '#ffacef');
    art('M-26 6 Q-3 11 26 4 L7 12 L12 14 Q-9 17 -26 6Z', '#9223cf');
    ctx.translate(-7, -6);
    ctx.scale(0.56, 0.56);
    starflare(1 - t);
    ctx.restore();
    ctx.save();
    ctx.scale(1, 0.86 + roll * 0.12);
    art('M-99 9 Q-50 37 -11 18 Q29 3 85 15 Q29 12 -9 35 Q-56 53 -99 9Z', '#ff2481', ink, 3);
    art('M-90 16 Q-50 41 -17 23 Q23 8 53 13 Q21 13 -12 31 Q-55 49 -90 16Z', '#46fffa');
    glint(-51, 33, 8 - 4 * roll);
    ctx.restore();
  }

  function induction(t, fade) {
    // Segmented guide rails move apart on discharge. Tracer lights chase the
    // projectile down each rail instead of blinking over the entire arena.
    const phase = (t * 1.8 + fade * 0.6) % 1;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      ctx.translate(3 - 9 * fade, -28 - 4 * Math.sin(Math.PI * t) - 12 * fade);
      art('M-102 -9 L-68 -24 H-6 L2 -17 H42 L77 -4 L44 3 H-65 L-52 -7Z', '#47354f', ink, 4);
      art('M-94 -10 L-67 -21 H-9 L-3 -14 H39 L57 -8 H-62Z', '#ff3920');
      art('M-81 -13 L-65 -20 H-9 L-6 -17 H-64Z', '#ffb962');
      art('M-56 -7 H38 L66 -3 L37 0 H-60Z', '#ffbc06');
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.translate(k * 12 - 46, -21);
        art('M0 0 H6 L-1 10 H-7Z', '#321331');
        ctx.restore();
      }
      oval(-62, -15, 3.2, 3.2, '#ffcc4e', ink, 1.6);
      streak(-30 + phase * 89, -3, 31, 2.7, '#fff8af');
      ctx.restore();
    }
    ctx.save();
    ctx.translate(-57 + phase * 108, 0);
    ctx.scale(0.75, 0.76 + Math.sin(Math.PI * phase) * 0.31);
    ctx.globalAlpha *= Math.sin(Math.PI * phase);
    art('M-8 -66 Q31 -62 33 -7 L22 -13 Q29 22 -3 64 Q52 46 40 1 L51 9 Q48 -50 -8 -66Z', '#ff4912', ink, 3.4);
    art('M3 -60 Q34 -43 35 -2 L30 -6 Q32 27 8 56 Q45 35 36 -10 L46 2 Q35 -48 3 -60Z', '#fff556');
    glint(21, -46, 12);
    ctx.restore();
  }

  // Two swept bat wings open from the glove's wake. The discharge follows
  // their leading edges, with smaller forks peeling away at the joints.
  function arcWings(t, fade) {
    for (const side of [-1,1]) {
      const flap = Math.sin(t * 8 + side * 0.6 + fade * 3);
      ctx.save();
      ctx.scale(1, side * (0.87 + 0.11 * flap + 0.1 * fade));
      ctx.rotate(0.04 * flap);
      art('M85 -4 Q32 -23 2 -58 Q-30 -78 -92 -66 Q-69 -43 -108 -21 Q-68 -38 -58 -12 Q-33 -35 -23 -5 Q-5 -17 20 6Z', '#372474', ink, 4);
      art('M42 -21 L-3 -53 Q-39 -65 -80 -60 Q-70 -46 -89 -33 Q-67 -45 -58 -25 Q-42 -42 -25 -20 Q-19 -30 0 -21Z', '#0388a4');
      art('M-79 -59 Q-26 -60 8 -38 Q-42 -53 -56 -32 L-51 -48 L-73 -48Z', '#0af2cf');
      art('M2 -57 Q-27 -54 -58 -13 M2 -57 Q-16 -39 -23 -6', null, ink, 4);
      art('M0 -56 Q-27 -50 -57 -16 M-1 -50 Q-17 -36 -22 -14', null, '#6dffec', 2);
      const joint=5*flap;
      const path=new Path2D();
      for(const [x,y] of [[-109,-44],[-66,-67+joint],[-77,-54],[-9,-69],[-18,-57],[32,-49-joint],[22,-38],[88,-14]]) path.lineTo(x,y);
      path.moveTo(-18,-57);
      path.lineTo(-43,-39-joint);
      path.lineTo(-33,-40);
      path.lineTo(-58,-11);
      art(path,null,ink,12);
      art(path,null,'#00e1dc',8);
      art(path,null,'#f6ffff',3.5);
      glint(-9,-69,8+4*flap);
      glint(32,-49-joint,10-4*flap,'#ffffaf');
      ctx.restore();
    }
  }

  // A moving fault throws up a staggered row of obsidian spikes. After
  // contact the incandescent seams sink back into the trailing jet.
  function lavaFault(t, fade) {
    art('M-108 -11 L-52 -28 L-61 -11 L-13 -21 L-29 7 L57 -15 L104 10 L35 15 L46 24 L-49 22 L-85 13 L-68 7Z', '#b51824', ink, 4);
    art('M-101 -7 L-44 -16 L-56 -4 Q-15 -21 76 4 L32 7 L43 17 L-48 14Z', '#ff9102');
    for(let k=0; k<4; k++) {
      const age=limit(t*1.7-k*0.19);
      const lift=out(age)*(1-fade*fade);
      ctx.save();
      ctx.translate(62-k*41,5);
      ctx.scale((k===1?1.12:0.94),lift*(k===1?1.05:k===3?0.64:0.86));
      ctx.rotate(-0.24+0.08*k-0.28*fade);
      art('M-30 -2 L-41 -44 L-27 -39 L-32 -78 L-19 -62 L-12 -73 L-6 -55 Q17 -64 11 -73 Q32 -49 26 -20 L37 -26 L32 2Z', '#ff4113', ink, 3.6);
      art('M-23 -12 L-32 -38 L-20 -34 L-25 -64 L-11 -45 L0 -54 L-5 -41 Q15 -44 16 -58 L21 -21 L25 -34 L23 -8Z', '#ffde23');
      art('M-20 -3 L-28 -29 L-17 -22 L-10 -57 L13 -42 L21 -16 L18 1Z', '#39223c', ink, 3.1);
      art('M-9 -54 L13 -41 L10 -32 L-2 -39 L-17 -20Z', '#974651');
      art('M-9 -54 L-8 -45 L-15 -31Z', '#ffeb96');
      art('M-9 -8 L-6 -26 L7 -31 L2 -45 L10 -32 L1 -23Z', '#ff9122','#ff3512',1.7);
      art('M-5 -24 L6 -30 L0 -24 L-7 -15Z', '#fff2a0');
      glint(12,-44,5+age*3,'#fff696');
      ctx.restore();
    }
    art('M-89 18 Q-22 47 46 17 L32 33 L84 20 Q49 57 -34 44 L-22 51 Q-57 45 -89 18Z', '#f22e06', ink, 4);
    art('M-77 25 Q-5 55 40 27 L34 38 L71 27 Q51 46 -13 42 L-6 46Z', '#ffe445');
    art('M-45 39 L-20 41 L12 37 L-2 42Z', '#fffcee');
  }

  const signatures = [surf, wildfire, inkCurl, comet, induction, arcWings, lavaFault];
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
        if (i === 5) {
          art('M-13 3 L1 -11 L-1 -3 L12 -7 L-3 10 L-1 2Z',k%2?'#28fff1':'#ffe51b',ink,2.2);
          glint(0,-2,5);
        } else if (i === 6) {
          ctx.rotate(age*5);
          art('M-9 0 L-4 -8 L6 -5 L9 5 L0 9Z','#57233a',ink,2);
          art('M-7 -1 L-4 -7 L5 -4 L1 -2 L3 5Z','#ff5113');
          art('M-6 -2 L-3 -6 L3 -4Z','#fff995');
        } else if (i === 3) {
          ctx.rotate(t * 2 + k);
          art('M0 -11 L3 -3 L9 0 L3 3 L0 11 L-3 3 L-9 0 L-3 -3Z', k % 2 ? '#ff43af' : '#45fffc', ink, 2);
          glint(0, 0, 6);
        } else if (i === 4) {
          ctx.rotate(-age * 4);
          art('M-7 0 L-4 -6 H4 L7 0 L4 6 H-4Z', '#ff610d', ink, 2);
          oval(0, 0, 3, 3, ink, '#ffdd4c', 1.6);
        } else if (i === 1) {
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

  function launch(from, to, id, duration = 420, boosted = false, activated = false) {
    const [icon, color, edge, family] = attacks[id] || attacks.slam;
    if (motion.matches) {
      badge(to, () => {
        if (activated && family!=null) halo(family,.5,true);
        icon(.5);
      }, Math.max(0, duration - 160));
      return;
    }
    run(duration, t => {
      field();
      const { dx, dy, sign, arc, point, q, p } = flight(from, to, t);
      const [x, y] = point(p);
      const radius = unit * (activated ? (boosted ? 1.29 : 1.13) : boosted ? 1.24 : 1) * (0.42 + 0.58 * out(limit(t / 0.28)));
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
      // Leave both sides of the narrow elemental core clear for the wing
      // outline and rising fault, even when a combo widens the projectile.
      const core = icon===voltHook || icon===magmaShell ? 0.57 : family!=null ? 0.76 : 1;
      ribbon(33*core, 0, color + 'dd');
      ribbon(20*core, 0, edge);
      ribbon(8*core, -2, '#fff');
      ribbon(3*core, -32*core, '#fff', 0.84);
      ribbon(2*core, 35*core, edge, 0.64);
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
      glow(color + 'f0', activated ? 119 : 94);
      if (activated && family!=null) halo(family,t);
      else if (boosted) {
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

  return Object.freeze({ init, launch, signature, hit, smash, charm, shield, heal, star, confetti, transfer, ko, opening, clear });
})();
