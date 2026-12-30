import { light, shower, stream, silkThreads } from './spell-light.js';
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const ivory = '#ffffe4';
const pulse = (dt) => Math.max(0, 1 - Math.abs(dt) * 5) ** 2;

function widow({ c, r, tilt, targets, ground }, { stroke, glow, star, out, fade, noise }, time) {
  const a = out(time * 3) * fade(time, 2.55, 3.48);
  const bite = time < 0.3 ? 0 : pulse(Math.abs(((time + 0.1) % 0.4) - 0.2)) * fade(time, 2.5, 2.85);
  const silk = '#dda5ff',
    acid = '#ff278f';
  if (ground) {
    const radius = r * out(time * 1.9);
    glow(c, 0, 0, r, r, '#36084e', a);
    light(c, 'void', 0, 0, radius * 1.9, radius * 1.9, a * (0.41 + 0.34 * bite), -time);
    light(c, 'blood', 0, 0, radius * 1.31, radius * 1.31, bite * 0.76);
    silkThreads(c, radius, a, bite, stroke);
    return;
  }
  // Tension travels along the silk to the trapped units. Dew glints
  // chase one another inward on each bite, leaving the summons readable.
  const points = targets.length ? targets : [[0, 0]];
  for (const [i, [x, z]] of points.slice(0, 6).entries()) {
    const y = z * tilt;
    const height = (1.4 + 0.72 * noise(i)) * out(time * 3);
    for (const side of [-1, 1]) {
      const tip = x + side * (1.03 - 0.47 * bite);
      const rim = y - height * (1 - 0.34 * bite);
      stream(c, 0, -0.15, tip, rim, -0.7 * side, 0.109, silk, a * 0.62, time);
      stream(c, tip, rim, x, y, side * -0.63, 0.117, acid, a, time);
      star(c, tip, rim, 0.23 + 0.21 * bite, acid, a);
    }
    light(c, 'blood', x, y - 0.85, 2.86, 2.16, a * bite);
    shower(c, x, y - 0.42, 1.18, time, silk, a, 11, 1.3);
  }
}

function crown({ c, ground, r, tilt, targets }, { out, fade, star, glow, taper }, time) {
  const a = out(time * 3) * fade(time, 2.45, 3.36);
  const flash = pulse(time - 0.4) + pulse(time - 1.2) + pulse(time - 2.2);
  const mint = '#73ffe0';
  if (ground) {
    glow(c, 0, 0, r, r, '#101831', a);
    light(c, 'tide', 0, 0, 1.93 * r, 1.93 * r, a * 0.43, -time * 1.83);
  }
  for (let i = 0; i < 9; i++) {
    const w = (i * tau) / 9 + time * 0.53;
    const x = cos(w) * r * 0.83,
      z = sin(w) * r * 0.83;
    if (ground) {
      taper(c, x, z, 0, 0, 1.5, 0.092, mint, a * 0.74);
      glow(c, x, z, 0.95, 0.95, '#0b926c', a);
      continue;
    }
    const h = 2.41 + 1.47 * cos(w * 3 + time) + flash;
    const y = z * tilt;
    const sx = x * (1 - 0.28 * flash);
    light(c, 'soul', sx, y - h * 0.34, 1.76, h, a * 0.84, 0.13 * x);
    star(c, sx, y - h * 0.69, 0.23 + flash * 0.18, mint, a);
    if (flash) stream(c, sx, y - h * 0.69, 0, -2.1, sin(w) * 1.9, 0.23, mint, a * flash, time);
  }
  if (ground) return;
  for (const [x, z] of targets.slice(0, 5))
    stream(c, x, z * tilt - 0.54, 0, -2.1, sin(x) * 2.16, 0.22, mint, a * (0.26 + 0.74 * flash), time);
  light(c, 'soul', 0, -2.1, 3.4, 5.8, a * (0.49 + flash * 0.52));
  shower(c, 0, -1.7, r, time, mint, a, 49, 1.45);
}

function axes({ c, ground, r, tilt, physical }, { out, fade, star, glow, stroke, taper }, time) {
  const a = out(time * 4) * fade(time, 2.48, 3.31);
  const hit = pulse(time % 0.4) + pulse(0.4 - (time % 0.4));
  const red = '#ff4716',
    gold = '#ffba30';
  const radius = r * (0.78 + 0.12 * hit) * out(time * 3);
  if (ground) light(c, 'blaze', 0, 0, 2.72 * radius, 2.72 * radius, a * 0.82, -time * 3.47);
  for (let i = 0; i < 2; i++) {
    const phase = PI * i + (Math.min(time, 2.7) * tau) / 0.4;
    const x = radius * cos(phase),
      z = radius * sin(phase);
    if (ground) {
      taper(c, 0, 0, x, z, -2, 0.8, red, a);
      glow(c, x, z, 2, 2, red, a);
      continue;
    }
    const altitude = (w) => sin(w) * tilt * radius - 2.38 + sin(2 * w + time * 4) * 0.91;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 33; j++) {
      const f = (1 - j / 33) ** 1.7,
        w = phase - j * 0.105,
        h = altitude(w);
      const u = radius * cos(w),
        v = radius * cos(w - 0.11),
        y = altitude(w - 0.11);
      c.beginPath();
      c.moveTo(u, h);
      c.lineTo(v, y);
      stroke(c, red, a * f * 0.37, 0.69 * f);
      stroke(c, gold, a * f * 0.76, 0.22 * f);
      stroke(c, ivory, a * f * 0.65, 0.051);
      if (j % 4 === 0) star(c, u, h + 1.36 * (1 - f), 0.21, gold, a * f);
    }
    c.restore();
    const y = altitude(phase);
    if (!physical) light(c, 'comet', x, y, 3.86, 1.64, a, phase + PI / 2);
    star(c, x, y, 0.52 + hit * 0.31, gold, a);
    shower(c, x, y, 1.7, time, gold, a, 17);
  }
}

export function dreadUlt(params, tools) {
  const draw = { deathweb: widow, deathcrown: crown, whirlwind: axes }[params.effect];
  params.c.save();
  draw(params, tools, params.t * 3.6);
  params.c.restore();
}
