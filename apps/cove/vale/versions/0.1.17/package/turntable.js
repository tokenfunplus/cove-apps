import * as T from './three.js';
import { makeModel } from './models.js';
import { previewRenderer } from './rehearsal.js';

const tau = Math.PI * 2;
const width = 1008,
  height = 798,
  foot = 622;
const accents = [
  '#ffbd59',
  '#63edbb',
  '#da7cff',
  '#85dcff',
  '#79b6ff',
  '#ff663f',
  '#fff19c',
  '#ff882b',
  '#79eeff',
  '#bf76ff',
  '#ffd060',
  '#8fceff',
  '#99da58',
  '#78fd83',
  '#f07427',
  '#68efca',
  '#7ef5ff',
  '#b8ecff',
  '#c457ff',
  '#77ffbd',
];

function glow(c, x, y, r, tone, strength) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, tone);
  light.addColorStop(1, tone + '00');
  c.save();
  c.fillStyle = light;
  c.globalAlpha = strength;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
function circle(c, r, ink, line = 1, fill) {
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  c.strokeStyle = ink;
  c.lineWidth = line;
  c.stroke();
}

function gem(c, x, y, size, ink) {
  c.beginPath();
  c.moveTo(x, y - size * 1.45);
  c.lineTo(x + size, y);
  c.lineTo(x, y + size * 1.45);
  c.lineTo(x - size, y);
  c.closePath();
  c.fillStyle = ink;
  c.fill();
}

// A fixed camera allows the engraved bronze base to be painted once per
// selection. The character above it is the live, articulated battlefield mesh.
function stage(tone) {
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const c = sheet.getContext('2d');
  c.translate(width / 2, 0);
  glow(c, 0, 342, 397, '#030616', 0.93);
  glow(c, 0, 314, 330, tone, 0.48);
  c.save();
  c.translate(0, 342);
  const gold = c.createLinearGradient(0, -300, 0, 265);
  gold.addColorStop(0, '#ffe7aaae');
  gold.addColorStop(0.48, '#e8c98362');
  gold.addColorStop(1, '#bb8c4800');
  circle(c, 288, gold, 1.65);
  circle(c, 276, gold, 1.1);
  for (let k = 0; k < 64; k++) {
    c.save();
    c.rotate((k * tau) / 64);
    if (k % 8 === 0) {
      gem(c, 0, -282, 11, gold);
      gem(c, 0, -282, 7, '#151322');
      gem(c, 0, -282, 4, tone);
      c.beginPath();
      c.moveTo(-22, -275);
      c.lineTo(0, -309);
      c.lineTo(22, -275);
      c.strokeStyle = gold;
      c.stroke();
    } else {
      c.fillStyle = gold;
      c.fillRect(-1, -287, 2, k % 2 ? 4 : 9);
    }
    c.restore();
  }
  c.restore();
  // Light and dark wedges read as a bevel even at small screen sizes.
  const metal = c.createLinearGradient(-335, 0, 335, 0);
  ['#463327', '#bd894e', '#594127', '#ffe6ad', '#82562f', '#c99654', '#503623'].forEach((v, i) =>
    metal.addColorStop(i / 6, v),
  );
  c.translate(0, foot);
  c.save();
  c.scale(1, 0.285);
  glow(c, 0, 97, 475, '#00030a', 0.98);
  c.restore();
  for (const [drop, r, line, fill, edge] of [
    [31, 337, 5, '#090f1b', metal],
    [25, 339, 5, '#322619', metal],
    [15, 329, 5, '#091621', '#090d18'],
    [8, 333, 4, '#131928', tone],
    [0, 339, 6, '#101722', metal],
  ]) {
    c.save();
    c.translate(0, drop);
    c.scale(1, 0.255);
    circle(c, r, edge, line, fill);
    c.restore();
  }
  c.save();
  c.scale(1, 0.255);
  const stone = c.createRadialGradient(0, 0, 0, 0, 0, 331);
  stone.addColorStop(0, tone + '60');
  stone.addColorStop(0.72, '#162236');
  stone.addColorStop(0.94, '#07101f');
  stone.addColorStop(1, '#4a392c');
  circle(c, 332, '#ffe6b5', 2, stone);
  for (const r of [237, 250, 292, 305, 325]) circle(c, r, metal, 3);
  circle(c, 258, tone, 4);
  for (let i = 0; i < 72; i++) {
    c.rotate(tau / 72);
    if (i % 6 === 0) {
      gem(c, 0, -277, 18, metal);
      gem(c, 0, -277, 10, tone);
      c.beginPath();
      c.moveTo(-15, -240);
      c.lineTo(0, -186);
      c.lineTo(15, -240);
      c.closePath();
      c.strokeStyle = metal;
      c.lineWidth = 3;
      c.stroke();
    } else {
      c.fillStyle = i % 3 === 0 ? tone : '#baa478';
      c.fillRect(-2, -289, 4, i % 3 === 0 ? 24 : 15);
    }
    c.fillStyle = metal;
    c.fillRect(-1, -324, 2, 19);
  }
  glow(c, 0, 0, 235, '#01040d', 0.96);
  c.restore();
  gem(c, 0, 104, 24, '#291c1b');
  gem(c, 0, 104, 20, metal);
  gem(c, 0, 104, 14, '#181223');
  gem(c, 0, 104, 10, tone);
  glow(c, 0, 104, 24, tone, 0.6);
  return sheet;
}
function light(scene, color, intensity, x, y, z) {
  const l = new T.DirectionalLight(color, intensity);
  l.position.set(x, y, z);
  scene.add(l);
}

export function turntable(canvas, race, hero) {
  const renderer = previewRenderer();
  if (!renderer) return null;
  const tone = accents[hero],
    backdrop = stage(tone);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 50);
  const model = makeModel('hero', 0, race, hero);
  scene.add(model, new T.HemisphereLight(0xfff9ef, 0xb6b8df, 1.32));
  light(scene, 0xffe2bf, 2.45, -4, 8, 6);
  light(scene, 0xdaeeff, 1.12, 4, 3, 4);
  light(scene, tone, 3.7, 2, 5, -6);
  const ctx = canvas.getContext('2d');
  canvas.width = width;
  canvas.height = height;
  const idle = {
    kind: 'hero',
    team: 0,
    x: 0,
    z: 0,
    hp: 100,
    maxHp: 100,
    attackTime: -50,
    angle: 0,
    order: 'idle',
  };
  model.userData.animate(0, false, Infinity, idle);
  const bounds = new T.Box3().setFromObject(model, true);
  const top = Math.max(bounds.max.y, 2.18);
  const baseScale = Math.min(
    558 / top,
    845 / Math.max(bounds.max.x - bounds.min.x, 1),
    { 11: 152, 16: 141, 17: 190, 18: 190, 20: 154 }[hero] ?? Infinity,
  );
  const initial = hero === 1 || hero === 4 ? -0.49 : hero === 9 ? -0.18 : 0.46;
  let heading = initial,
    zoom = false,
    amount = 0,
    manuallyRotated = false,
    last,
    animation,
    elapsed = 0,
    stopped = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw() {
    const t = elapsed;
    const distance = baseScale * (1 + 0.82 * amount);
    const pitch = 0.24 + amount * 0.04;
    const mid = (foot - height / 2) / distance + amount * 1.06;
    camera.position.set(0, mid + 10 * Math.sin(pitch), 10 * Math.cos(pitch));
    camera.lookAt(0, mid, 0);
    camera.right = (width * 0.5) / distance;
    camera.left = -camera.right;
    camera.top = (height * 0.5) / distance;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    model.rotation.y = heading + (manuallyRotated ? 0 : Math.sin(t * 0.82) * 0.136);
    model.userData.animate(t, false, Infinity, idle);
    renderer.render(scene, camera);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(backdrop, 0, amount * height * 0.27);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const u = (i * 0.619 + t * (0.085 + (i % 6) * 0.009)) % 1;
      const a = i * 2.4 + t * 0.22;
      const x = width / 2 + Math.cos(a) * (155 + (123 * (i % 9)) / 9);
      const y = foot - u * 491;
      const ink = i % 3 ? tone : '#ffe5af';
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.85;
      gem(ctx, x, y, 1.45 + (i % 4) * 0.38, ink);
      if (i % 4 === 0) glow(ctx, x, y, 11, ink, 0.35 * Math.sin(Math.PI * u));
    }
    ctx.restore();
    ctx.drawImage(renderer.domElement, 0, 0, width, height);
  }
  function tick(now) {
    if (stopped) return;
    const dt = last == null ? 0 : Math.min(0.12, (now - last) / 1000);
    if (last == null || dt >= 1 / 32) {
      last = now;
      elapsed += dt;
      amount += (Number(zoom) - amount) * (1 - Math.exp(-dt * 13));
      draw();
    }
    if (!still) animation = requestAnimationFrame(tick);
  }
  function repaint() {
    if (still) {
      amount = Number(zoom);
      draw();
    }
  }
  animation = requestAnimationFrame(tick);
  const image = document.getElementById('finishes');
  if (still && !image.complete) image.addEventListener('load', repaint, { once: true });
  return {
    turn(angle) {
      heading += angle;
      manuallyRotated = true;
      repaint();
    },
    reset() {
      heading = initial;
      manuallyRotated = false;
      repaint();
    },
    zoom(enabled) {
      zoom = enabled;
      repaint();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(animation);
      image.removeEventListener('load', repaint);
    },
  };
}
