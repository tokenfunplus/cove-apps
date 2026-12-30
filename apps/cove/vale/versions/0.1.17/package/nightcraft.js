import { light, shower, stream, silkThreads } from './spell-light.js';
// All paths are in world units. Ground sigils lie under the models and the air
// pass uses the tilt of the current camera for each captured hit position.
const { cos, sin, PI } = Math,
  tau = 2 * PI;
const ivory = '#ffffdf',
  ink = '#120c20',
  jade = '#50ffd2',
  acid = '#caff36',
  silk = '#ffe6ff',
  iris = '#d889ff',
  bruised = '#6634b2';
function fill(c, color, a) {
  c.fillStyle = color;
  c.globalAlpha = Math.max(0, Math.min(a, 1));
  c.fill();
}
function oval(c, x, y, rx, ry, color, a, tilt = 0) {
  if (rx <= 0 || ry <= 0 || a <= 0) return;
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, tau);
  fill(c, color, a);
}
function line(c, x, y, u, v) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
}
function knot(c, x, y, size, color, a) {
  oval(c, x, y, size, size * 0.95, ink, a);
  oval(c, x, y, size * 0.82, size * 0.79, color, a);
  oval(c, x - size * 0.25, y - size * 0.32, size * 0.34, size * 0.2, ivory, a);
}
function triple(i) {
  const angle = (i * tau) / 3;
  return [1.6 * cos(angle), 1.6 * sin(angle)];
}

// Syth. The poison spreads over an uneven edge. Droplets arc out and
// change from bright suspended beads to flat splashes at ground contact.
function venom({ c, t, r, tilt, ground }, { out, fade, noise, stroke, glow, taper }, burst) {
  const a = fade(t, 0.52),
    d = r * out(t * (burst ? 2.9 : 3.6));
  if (ground) {
    glow(c, 0, 0, r * 1.2, r * 1.2, '#0b1505', a);
    c.beginPath();
    for (let i = 0; i < 54; i++) {
      const w = (i * tau) / 54;
      const q = d * (0.85 + 0.09 * sin(w * 6 + t * 10) + noise(i) * 0.12);
      c.lineTo(q * cos(w), q * sin(w));
    }
    c.closePath();
    fill(c, '#346509', a * 0.58);
    stroke(c, '#78d311', a * 0.72, 0.13);
    stroke(c, acid, a, 0.042);
    glow(c, 0, 0, d, d, '#96fb21', a * 0.74);
  }
  const n = burst ? 29 : 16;
  for (let i = 0; i < n; i++) {
    const u = (t - noise(i) * 0.22) / (0.44 + noise(i + 9) * 0.33);
    if (u <= 0) continue;
    const angle = i * 2.39996,
      sz = 0.078 + 0.12 * noise(i + 80);
    const dist = (0.45 + 0.57 * noise(i + 19)) * r * Math.min(1, u);
    const x = dist * cos(angle),
      z = dist * sin(angle);
    if (ground) {
      if (u >= 1) oval(c, x, z, sz * 1.75, sz, acid, a * 0.84, angle);
    } else if (u < 1) {
      const h = (burst ? 4.6 : 2.1) * (0.5 + noise(i + 2) * 0.7);
      const y = z * tilt - 4 * u * (1 - u) * h;
      taper(c, x, y, x - 0.16 * r * cos(angle), y + 0.33 * h * (1 - 2 * u), 0.08, sz, acid, a * 0.62);
      knot(c, x, y, sz, acid, a);
    }
  }
}
function snakeHead(c, { glow, taper, star }, x, y, scale, a) {
  c.save();
  c.translate(x, y);
  glow(c, 0, 0, 1.46 * scale, 1.2 * scale, '#81dd40', a * 0.56);
  for (const side of [-1, 1]) {
    const dx = 0.59 * side * scale;
    taper(c, dx, -0.66 * scale, dx * 0.42, scale, 0.47 * side * scale, 0.28 * scale, acid, a);
    star(c, dx, 0.08, 0.19 * scale, ivory, a);
  }
  c.restore();
}
function fang(p, b) {
  const {
    c,
    t,
    ground,
    source: [x, y],
  } = p;
  const { out, fade, taper, star } = b;
  venom(p, b, false);
  if (ground) return;
  const a = fade(t, 0.39, 0.82),
    strike = out(t * 5);
  const h = -3.65 + 2.19 * strike - 0.61 * out((t - 0.26) * 3);
  for (const side of [-1, 1]) {
    taper(c, x, y, 0, h, 0.88 * side, 0.53, '#8ce239', a * 0.67);
    taper(c, x, y, 0, h, 0.88 * side, 0.12, ivory, a * 0.85);
    star(c, 0.42 * side, h + 1.32, 0.44 * fade(t, 0.24), acid, a);
  }
  const angle = Math.atan2(h - y, -x);
  const size = Math.hypot(x, h - y);
  light(c, 'acid', x * 0.45, (y + h) * 0.5, size * 1.23 + 1.41, 3.73, a * 0.89, angle);
  snakeHead(c, b, 0, h, 0.85 + strike * 0.23, a);
}
function mist({ c, t, r, ground }, { fade, out, stroke, glow, star, taper }) {
  const a = fade(t, 0.68),
    u = out(t * 4);
  if (ground) {
    for (let i = 0; i < 5; i++) {
      const w = t * 4 + (i * tau) / 5;
      glow(c, cos(w) * u, sin(w) * u, r * 0.77, r * 0.77, '#5cffae', a * 0.6);
      taper(c, r * cos(w), r * sin(w), 0.4 * cos(w + 2), 0.4 * sin(w + 2), 2.1, 0.25, '#caffcf', a * 0.7);
    }
    return;
  }
  // Overlapping translucent scales peel upwards as the veil dissolves.
  const lift = out((t - 0.55) * 1.65);
  for (let i = 0; i < 4; i++) {
    const y = -0.22 - i * 0.66 * u - lift * (1.5 + i * 0.46);
    const rad = 1.64 - 0.16 * i + 0.1 * sin(t * 9 + i);
    for (let j = 0; j < 9; j++) {
      const w = t * 3.3 + (j * tau) / 9 + i * 0.33;
      const x = cos(w) * rad,
        cy = y + 0.47 * sin(w);
      const strength = a * u * (0.8 + 0.2 * sin(w));
      c.beginPath();
      c.moveTo(x - 0.46, cy - 0.26);
      c.quadraticCurveTo(x, cy - 0.48, x + 0.46, cy - 0.26);
      c.quadraticCurveTo(x + 0.35, cy + 0.17, x, cy + 0.5);
      c.quadraticCurveTo(x - 0.35, cy + 0.17, x - 0.46, cy - 0.26);
      fill(c, '#37c578', strength * 0.28);
      stroke(c, '#b9ffd3', strength * 0.76, 0.044);
      if (j === i) star(c, x, cy + 0.45, 0.27, ivory, strength);
    }
  }
  glow(c, 0, -1.4 - lift, 2.3, 2.45, '#67ffb8', a * 0.36);
}
function coil(p, b) {
  const { c, t, r, ground, tilt } = p,
    { out, fade, stroke, star } = b;
  venom(p, b, false);
  if (ground) return;
  // The constriction climbs from the victim’s feet in tightening coils.
  const u = out(t * 2.8),
    a = fade(t, 0.72),
    n = Math.floor(67 * u);
  let x = 0,
    y = 0;
  for (let i = 0; i <= n; i++) {
    const angle = i * 0.226 + t * 4.2;
    const radius = (1 - (0.48 * i) / 67) * r * (0.87 - 0.22 * u + 0.09 * sin(t * 16));
    const tx = cos(angle) * radius,
      ty = sin(angle) * radius * tilt - 0.044 * i;
    if (i) {
      line(c, x, y, tx, ty);
      stroke(c, '#237119', a * 0.71, 0.31);
      stroke(c, i % 4 ? '#a7ff51' : acid, a, 0.15);
      line(c, x, y - 0.115, tx, ty - 0.115);
      stroke(c, '#e1ff86', a * 0.76, 0.042);
    }
    x = tx;
    y = ty;
  }
  shower(c, 0, -1, r * 0.79, t, acid, a, 23);
  if (n) snakeHead(c, b, x, y, 0.57, a * u);
  for (const [x, z] of p.targets) star(c, x, z * tilt - 2, 0.31, acid, a);
}
function rupture(p, b) {
  const { c, t, r, ground, targets, tilt } = p,
    { out, fade, taper, glow, star, noise } = b;
  venom(p, b, true);
  const u = out((t - 0.08) * 2.5),
    a = fade(t, 0.42);
  for (let i = 0; i < 15; i++) {
    const angle = (i * tau) / 15;
    const rad = u * r * (0.75 + noise(i) * 0.44);
    const x = rad * cos(angle),
      y = rad * sin(angle);
    if (ground) taper(c, x, y, 0, 0, 0.32, 0.38, ivory, a * 0.85);
    else {
      const h = (0.5 + noise(i) * 3.7) * u;
      taper(c, x, y * tilt - h, 0, -0.57, cos(angle) * 1.45, 0.35, '#a4fb07', a * 0.88);
      taper(c, x, y * tilt - h, 0, -0.57, cos(angle) * 1.45, 0.073, ivory, a);
      star(c, x, y * tilt - h, 0.24, '#e5ff41', a);
    }
  }
  if (!ground)
    for (const [x, z] of targets) {
      const y = z * tilt - 1.08;
      glow(c, x, y, 1.53, 2.1, '#cbff17', a);
      star(c, x, y, 0.96 * fade(t, 0.17, 0.8), ivory, a);
    }
}

// Velka. A web made of tensioned radial cords and bowed cross-threads.
function webDisk(c, b, x, z, r, a, twist = 0) {
  if (r <= 0) return;
  c.save();
  c.translate(x, z);
  c.rotate(twist);
  b.glow(c, 0, 0, r * 1.2, r * 1.2, '#411564', a);
  silkThreads(c, r, a, 0, b.stroke);
  c.restore();
}
function mandible({ c, t, r, ground, tilt, targets }, { glow, polygon, star, taper, stroke, out, fade }) {
  const bite = out(t * 4.8) - out((t - 0.35) * 2.1) * 0.48,
    a = fade(t, 0.46);
  if (ground) {
    glow(c, 0, 0, r, r, bruised, a);
    for (const [x, z] of targets) glow(c, x, z, 1.4, 1.4, acid, a);
    for (const s of [-1, 1]) taper(c, s * r, 0, 0, 0, -2.5, 0.41, acid, a * 0.6);
    return;
  }
  // Toothed black hooks snap shut around the bite point.
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.translate(1.74 * (1 - bite), -0.85);
    c.rotate(-0.54 * (1 - bite));
    polygon(
      c,
      ink,
      a,
      [
        0.36, -2.54, 1.59, -2.24, 2.05, -1.24, 1.74, -0.24, 1.38, 0.45, -0.18, 1.08, 0.67, 0.14, 0.28, 0.13,
        1, -0.52, 0.52, -0.76, 1.1, -1.09, 0.99, -1.91,
      ],
    );
    stroke(c, iris, a, 0.1);
    taper(c, 1.7, -1.5, -0.18, 1.08, -0.46, 0.37, silk, a);
    taper(c, 1.37, -1.02, -0.18, 1.08, -0.33, 0.16, acid, a);
    for (let j = 0; j < 3; j++) knot(c, 1.23 + j * 0.21, -2.05 + j * 0.32, 0.115, '#ff438b', a);
    c.restore();
  }
  for (const [x, z] of targets) star(c, x, z * tilt - 0.81, 0.47 * bite, acid, a);
  glow(c, 0, -0.11, 1.58, 0.82, acid, a * bite);
}
function web(p, b) {
  const { c, t, r, targets, ground, tilt } = p,
    { fade, out, taper, stroke, star } = b;
  const a = fade(t, 0.69),
    u = out(t * 3);
  if (ground) webDisk(c, b, 0, 0, u * r, a * 0.67);
  const hits = targets.length ? targets : [[0, 0]];
  for (const [x, z] of hits) {
    if (ground) {
      for (const side of [-1, 1]) taper(c, x, z, side * r, 0, side * 0.34, 0.09, iris, a);
      continue;
    }
    const y = z * tilt;
    const width = 1.12 - 0.37 * u + 0.055 * sin(t * 23);
    const h = 2.35 * u;
    for (let i = -1; i <= 1; i++) taper(c, x + i * 1.38, y + 0.28, x, y - h, 0.23 * i, 0.11, silk, a * 0.7);
    // Threads wind alternately over and under the trapped unit.
    for (let i = 0; i < 7; i++) {
      const v = i / 6;
      const w = width * (0.58 + 0.5 * sin(PI * v));
      const cy = y - h * v;
      c.beginPath();
      c.ellipse(x, cy, w, 0.24, (i % 2 ? 1 : -1) * 0.44, 0, tau);
      stroke(c, bruised, a * 0.63, 0.12);
      stroke(c, silk, a * 0.87, 0.052);
    }
    star(c, x + width * cos(t * 10), y - h, 0.28, iris, a);
  }
}
function brood(p, b) {
  const { c, t, ground, tilt } = p,
    { fade, out, glow, polygon, stroke, star } = b;
  for (let i = 0; i < 3; i++) {
    const [x, z] = triple(i);
    const age = t - i * 0.065,
      crack = out((age - 0.18) * 2.25),
      open = out(age * 5),
      a = fade(t, 0.67);
    if (age <= 0) continue;
    if (ground) {
      webDisk(c, b, x, z, open * 1.69, a * 0.85, i);
      continue;
    }
    const y = z * tilt - 0.5;
    glow(c, x, y, 1.57, 1.46, iris, a);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(x + s * crack * 0.87, y + 0.44 * crack);
      c.scale(s * open, open);
      c.rotate(crack * 0.92);
      polygon(
        c,
        '#513170',
        a,
        [
          0, -1.24, 0.42, -1.01, 0.8, -0.28, 0.74, 0.44, 0.36, 0.68, 0, 0.7, 0.2, 0.18, -0.12, -0.11, 0.16,
          -0.61,
        ],
      );
      stroke(c, silk, a, 0.056);
      for (let j = 0; j < 3; j++) knot(c, 0.31 + j * 0.09, j * 0.39 - 0.76, 0.136, iris, a);
      c.restore();
    }
    if (crack === 0) continue;
    const tx = x * (1 + crack * 0.46),
      ty = y + z * tilt * 0.4 * crack - 1.7 * sin(PI * crack) - 0.54 * crack;
    c.save();
    c.translate(tx, ty);
    c.scale(crack, crack);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const knee = (k - 1.7) * 0.39 + 0.09 * sin(t * 28 + k);
        c.beginPath();
        c.moveTo(0, 0.07);
        c.lineTo(s * 0.59, knee - 0.21);
        c.lineTo(s * (0.97 - 0.065 * k), knee + 0.4);
        stroke(c, iris, a, 0.19);
        stroke(c, ink, a, 0.1);
      }
    }
    oval(c, 0, -0.24, 0.4, 0.55, ink, a);
    oval(c, 0, 0.24, 0.32, 0.27, ink, a);
    for (const s of [-1, 1]) star(c, s * 0.134, 0.18, 0.139, '#ff4e94', a);
    c.restore();
  }
}
function silkVortex(p, b) {
  const { c, t, r, tilt, ground, targets } = p,
    { fade, out, taper, glow, polygon, star } = b;
  const a = fade(t, 0.64),
    draw = out(t * 1.9);
  if (ground) {
    webDisk(c, b, 0, 0, r * (1 - 0.71 * draw), a, t * 4.9);
    glow(c, 0, 0, r, r, '#8c41ff', a * 0.8);
    return;
  }
  for (const [x, z] of targets) {
    taper(c, x, z * tilt - 1, 0, -1.2, 0.33, 0.16, silk, a * fade(t, 0.33));
    star(c, x * (1 - draw), z * tilt * (1 - draw) - 1, 0.33, iris, a);
  }
  for (let i = 0; i < 9; i++) {
    const w = t * 6.3 + (i * tau) / 9;
    const d = r * (1 - 0.5 * draw);
    const x = d * cos(w),
      y = d * tilt * sin(w) - 0.75;
    const vx = 0.1 * d * cos(w + 2),
      vy = 0.1 * d * sin(w + 2) - 1.3;
    const bend = 3.6 * sin(t * PI * 0.74) + 0.8;
    taper(c, x, y, vx, vy, bend, 0.34, bruised, a);
    taper(c, x, y, vx, vy, bend, 0.098, silk, a);
    c.save();
    c.translate(x, y);
    c.rotate(w - 0.26);
    polygon(c, iris, a, [-0.38, -0.66, 0, -0.17, 0.39, -0.28, 0, 0.55]);
    taper(c, -0.33, -0.57, 0, 0.55, 0.13, 0.12, ivory, a);
    c.restore();
  }
  const flash = out((t - 0.28) * 4) * fade(t, 0.63);
  glow(c, 0, -1.18, 2, 2, iris, flash);
  star(c, 0, -1.18, 1.03, '#f6cbff', flash);
}

// Spirits surface from the ground as a green flame with a pale core.
function wisp(c, b, x, y, s, a, color) {
  light(c, 'soul', x, y - s * 0.56, 3.24 * s, 3.94 * s, a);
  b.star(c, x, y + 0.21 * s, 0.42 * s, color, a);
}
function skull({ c, t, r, source: [sx, sy], ground }, b) {
  const { fade, out, taper, star, glow } = b;
  const u = out(t * 4),
    a = fade(t, 0.45);
  if (ground) {
    glow(c, 0, 0, r, r, '#217b79', a);
    for (let i = 0; i < 11; i++) {
      const w = (tau * i) / 11;
      taper(c, 0, 0, r * u * cos(w), r * u * sin(w), 0.65, 0.2, jade, a);
    }
    return;
  }
  const x = sx * 0.32 * (1 - u),
    y = sy * 0.3 * (1 - u) - 1.42 - 1.43 * sin(u * PI) - 1.2 * out((t - 0.38) * 1.3);
  stream(c, sx, sy, x, y, -0.41, 0.31, jade, a, t);
  shower(c, x, y, 1.8, t, jade, a, 16);
  for (let i = -3; i <= 3; i++) {
    const spread = i * 0.43;
    const v = 1 + 0.7 * sin(t * 15 + i) + 0.5 * cos(i);
    taper(c, x + spread * 0.45, y - 0.1, sx * 0.74 + spread, sy * 0.74 - v, -0.6, 0.29, jade, a * 0.7);
    taper(
      c,
      x + spread * 0.62,
      y,
      x + spread + 0.45 * cos(i + t * 14),
      y - 1.83 - v,
      0.55,
      0.39,
      '#34ffbd',
      a * 0.69,
    );
    star(c, x + spread, y - 1.5 - v, 0.16, jade, a);
  }
  wisp(c, b, x, y, 1.28 - 0.54 * (1 - u), a, jade);
}
function leech({ c, t, r, tilt, ground, targets }, b) {
  const { out, fade, stroke, glow, star, taper } = b;
  const a = fade(t, 0.7);
  if (ground) {
    glow(c, 0, 0, r, r, '#0c332d', a * 0.78);
    for (let i = 0; i < 6; i++) {
      const w = (i * tau) / 6 + t;
      taper(c, r * cos(w), r * sin(w), 0, 0, 3.4, 0.23, '#21c890', a * 0.77);
    }
    return;
  }
  targets.forEach(([x, z], i) => {
    const u = b.sat((t - (i % 5) * 0.047) * 1.34),
      y = z * tilt - 0.97;
    const mx = x * 0.7 + (x < 0 ? -1.11 : 1.11),
      my = y * 0.5 - 3.6;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(mx, my, 0, -1.21);
    stroke(c, '#008e7e', a * 0.6, 0.21);
    stroke(c, '#c7ffcd', a, 0.049);
    const v = 1 - u,
      tx = v * v * x + 2 * u * v * mx,
      ty = v * v * y + 2 * u * v * my - u * u * 1.21;
    const ax = (mx - x) * v - u * mx,
      ay = (my - y) * v - u * (1.21 + my);
    taper(c, tx, ty, tx - ax * 0.46, ty - ay * 0.46, 0.36, 0.34, '#72ffae', a);
    wisp(c, b, tx, ty, 0.52 - 0.19 * u, a * fade(u, 0.87), '#82ff8b');
  });
  glow(c, 0, -1.23, 2.04, 1.91, '#33f092', a * out(t * 1.6));
  star(c, 0, -1.23, 0.76 * out(t * 1.8), jade, a);
}
function raise({ c, t, ground, tilt }, b) {
  const { out, fade, stroke, glow, polygon, noise, taper } = b;
  for (let i = 0; i < 3; i++) {
    const [x, z] = triple(i);
    const age = t - i * 0.08,
      u = out(age * 3.7),
      a = fade(t, 0.62);
    if (age <= 0) continue;
    if (ground) {
      oval(c, x, z, u * 1.32, u * 0.91, ink, a, -0.4);
      stroke(c, jade, a, 0.082);
      for (let j = 0; j < 6; j++) {
        const w = (j * tau) / 6;
        const ex = x + 1.8 * u * cos(w),
          ey = z + 1.6 * u * sin(w);
        taper(c, x, z, ex, ey, 0.38, 0.085, jade, a);
      }
      continue;
    }
    const y = z * tilt;
    const curl = out((age - 0.24) * 3.1);
    glow(c, x, y - 1.22, 1.38, 2.74, jade, a * 0.65);
    c.save();
    c.translate(x, y);
    c.scale(0.93, u);
    c.rotate(0.15 * sin(i * 2 + t * 4));
    for (const dx of [-0.19, 0.19]) {
      line(c, dx, 0, dx * 0.72, -1.3);
      stroke(c, ink, a, 0.27);
      stroke(c, '#bccba9', a, 0.14);
    }
    polygon(
      c,
      '#cee2bc',
      a,
      [-0.26, -1.07, -0.61, -1.86, -0.38, -2.07, 0.51, -2, 0.51, -1.72, 0.26, -1.07],
    );
    stroke(c, '#38423d', a, 0.057);
    // Two joints per finger fold in sequence as the fist closes.
    for (let j = 0; j < 5; j++) {
      const dx = (j - 2) * 0.274;
      const by = -1.83 + (j === 0 ? 0.43 : 0);
      const ex = dx * (1.73 - 0.58 * curl),
        ey = by - 0.48 + 0.11 * cos(j);
      const tx = ex - (0.21 + dx * 0.33) * curl,
        ty = ey - 0.45 + curl * 0.58;
      c.beginPath();
      c.moveTo(dx * 0.54, -1.23);
      c.lineTo(dx, by);
      c.lineTo(ex, ey);
      c.lineTo(tx, ty);
      stroke(c, '#21352e', a, 0.215);
      stroke(c, ivory, a, 0.132);
      oval(c, ex, ey, 0.087, 0.087, '#7f998c', a);
    }
    c.restore();
    for (let j = 0; j < 5; j++) {
      const h = 4 * u * (1 - u) * (0.9 + 1.4 * noise(j));
      const ex = x + (noise(i + j * 8) - 0.5) * 3 * u;
      oval(c, ex, y - h, 0.125, 0.091, '#423637', a, t * 6 + j);
    }
  }
}
function curse({ c, t, r, targets, ground, tilt }, b) {
  const { out, fade, stroke, taper, glow } = b;
  const a = fade(t, 0.67),
    u = out(t * 4),
    flame = '#a6abff';
  if (ground) {
    glow(c, 0, 0, r * 1.13, r * 1.13, '#2a0076', a);
    c.beginPath();
    for (let j = 0; j < 7; j++) c.lineTo(r * u * cos((j * 2 * tau) / 7), r * u * sin((j * 2 * tau) / 7));
    c.closePath();
    stroke(c, flame, a * 0.56, 0.057);
    for (const [x, z] of targets) {
      oval(c, x, z, 0.96, 0.95, ink, a * 0.72);
      stroke(c, flame, a, 0.078);
    }
    return;
  }
  for (let j = 0; j < 7; j++) {
    const w = (j * tau) / 7;
    const x = r * cos(w),
      y = r * tilt * sin(w);
    const h = out((t - j * 0.027) * 4) * fade(t, 0.8);
    if (!h) continue;
    c.save();
    c.translate(x, y);
    c.scale(1, h);
    c.rotate(0.13 * sin(j * 5));
    glow(c, 0, -1.03, 1.6, 2.55, '#7159ff', a);
    taper(c, 0, 0, 0.57 * sin(j + t * 9), -2.92 + 0.5 * cos(8 * t + j), 0.82, 0.43, flame, a * 0.69);
    light(c, 'soul', 0, -1.16, 1.91, 3.46, a * 0.72);
    stream(c, 0, -0.15, 0, -2.43, -0.47, 0.18, flame, a, t);
    c.restore();
  }
  for (const [x, z] of targets) {
    const y = z * tilt - 1.88 - 0.71 * u - 0.15 * sin(t * 8 + x);
    for (const s of [-1, 1]) taper(c, x, y + 0.19, x + s * 0.92, y - 0.8, 0.21 * s, 0.17, flame, a);
    wisp(c, b, x, y, 0.48 * u, a, flame);
  }
}
const effects = {
  fang,
  mist,
  coil,
  rupture,
  mandible,
  web,
  brood,
  silk: silkVortex,
  skull,
  leech,
  raise,
  curse,
};
export function nightcraft(p, key, tools) {
  effects[key](p, tools);
}
