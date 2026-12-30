import { light, shower, stream } from './spell-light.js';

const { sin, cos, PI } = Math;
const tau = 2 * PI;
const mint = '#aefb65';
const frost = '#acdeff';

function grove({ c, r, tilt, targets, ground }, { out, noise, glow, star, stroke }, s, a, pulse) {
  // The roots are opaque only on the terrain. In the air, curls of light
  // travel from young shoots to injured allies, leaving the centre clear.
  for (let i = 0; i < 9; i++) {
    const w = (tau * (i + 0.36 * noise(i + 2))) / 9;
    const d = r * (0.65 + 0.29 * noise(i + 84)) * out(s * 1.8 - noise(i) * 0.45);
    const x = cos(w) * d,
      z = sin(w) * d;
    if (ground) {
      c.save();
      c.rotate(w);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(d * 0.4, 1.68, d * 0.76, -1.47, d, 0);
      c.bezierCurveTo(d + 0.5, 0.83, d - 1, 1, d - 0.46, 0.46);
      stroke(c, '#142814', a, 0.26);
      stroke(c, mint, a, 0.067);
      c.restore();
      continue;
    }
    const y = z * tilt;
    const h = (2.3 + 2.22 * noise(i) + pulse * 0.72) * out(s * 1.9 - noise(i));
    light(c, 'leaves', x, y - h * 0.23, h * 1.04, h, a * 0.95, sin(w + s) * 0.52);
    star(c, x, y - h * 0.45, 0.14 + 0.23 * pulse, '#ffecad', a);
    glow(c, x, y, 1.1, 0.75, '#baff38', a * 0.63);
  }
  if (ground) return;
  for (const [x, z] of targets) stream(c, 0, 0, x, z * tilt - 1.26, -1.24, 0.25, mint, a * pulse, s);
  shower(c, 0, -1.2, r, s * 0.45, mint, a, 64, 1.3);
}

function pack({ c, r, tilt, targets }, { out, fade, star }, s, a) {
  const points = targets.length ? targets : [[0, 0]];
  for (let i = 1; i <= 4; i++) {
    const u = s - i * 0.6 + 0.38;
    if (u < 0 || u > 0.89) continue;
    const [x, z] = points[(i - 1) % points.length];
    const dir = i % 2 ? 1 : -1;
    const y = z * tilt - 1.25;
    const charge = out(u * 1.63);
    const sx = x - dir * (r + 1.82) * (1 - charge);
    const sy = y - 1.59 * sin(PI * charge);
    const alpha = a * out(u * 7) * fade(u, 0.33, 0.7);
    c.save();
    c.translate(sx, sy);
    c.scale(dir, 1);
    light(c, 'wolf', -0.68, -0.63, 4.97, 4.56, alpha, 0.17 * sin(s * 4));
    c.restore();
    stream(c, x - r * dir, y - 1.27, sx, sy, -dir, 0.31, frost, alpha, u);
    if (u < 0.34) continue;
    const cut = out((u - 0.34) * 8);
    const k = a * fade(u, 0.52, 0.89);
    for (let j = -1; j <= 1; j++)
      stream(
        c,
        x - dir * 1.91 + j * 0.4,
        y - 1.84,
        x + dir * (4 * cut - 1.91) + j * 0.4,
        y + 3.34 * cut - 1.84,
        -0.63 * dir,
        0.23,
        frost,
        k,
        u,
      );
    star(c, x, y, 0.43, frost, k);
    shower(c, x, y, 1.51, u, frost, k, 14);
  }
}

function hydra({ c, r, tilt, targets }, { out, fade, glow, star }, s, a) {
  // Three poison breaths unfurl in succession, aimed at live impact points.
  for (const [i, hit] of [
    [-1, 0.4],
    [1, 1.2],
    [0, 2.2],
  ]) {
    const dt = s - hit;
    const alpha = a * out((dt + 0.57) * 3.4) * fade(dt, 0.15, 0.86);
    if (alpha <= 0) continue;
    const [x, z] = targets[i + 1] ?? [0.37 * i, 0.02];
    const y = z * tilt - 0.74;
    const sx = (i || -0.74) * r * 0.86,
      sy = -4.14 + i * 0.52 + 0.31 * sin(s * 7);
    const u = out((dt + 0.32) * 3.8);
    const dir = Math.atan2(y - sy, x - sx),
      d = Math.hypot(x - sx, y - sy);
    stream(c, 0, -0.45, sx, sy, i * 1.92, 0.41, mint, alpha, s);
    light(
      c,
      'acid',
      sx + 0.47 * u * (x - sx),
      sy + 0.47 * u * (y - sy),
      d * (0.46 + u * 0.83),
      4.94,
      alpha,
      dir,
    );
    glow(c, x, y, 1.8, 1.42, mint, alpha * 0.5);
    star(c, x, y, 0.65, mint, alpha * u);
    shower(c, x, y, 2.87, s, mint, alpha * u, 24);
  }
}

export function natureUlt(p, tools) {
  const s = p.t * 3.6;
  const a = tools.out(s * 3) * tools.fade(s, 2.51, 3.49);
  if (p.effect === 'forestwake') {
    const pulse = Math.max(0, cos(((s - 0.6) * Math.PI) / 0.3)) ** 4 * tools.fade(s, 2.51, 2.7);
    grove(p, tools, s, a, pulse);
  } else if (!p.ground) {
    if (p.effect === 'wolfpack') pack(p, tools, s, a);
    else hydra(p, tools, s, a);
  }
}
