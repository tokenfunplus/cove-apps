import { light, shower, stream, stain, rim } from './spell-light.js';
// Screen-facing flourishes use world units. Ground effects are already
// projected by the caller, while the flying silhouettes use the camera tilt.
const { sin, cos, PI } = Math;
const tau = PI * 2;
const ice = '#97fffb',
  white = '#fffce7',
  sky = '#448bff',
  gold = '#ffbd36',
  fire = '#ff4b10';
const peak = (t, w) => Math.max(0, 1 - Math.abs(t) / w) ** 2;
function arc(c, tools, r, tone, a, w, from = 0, to = tau) {
  rim(c, 0, 0, r, tone, a, w, from, to);
}
function surge({ c, r }, tools, t, tone) {
  if (t < 0 || t >= 0.88) return;
  const progress = tools.out(t / 0.88),
    a = tools.fade(t, 0.04, 0.88);
  c.save();
  c.globalCompositeOperation = 'lighter';
  tools.glow(c, 0, 0, r * progress, r * progress, tone, a);
  arc(c, tools, r * progress, tone, a, 0.38 - 0.27 * progress);
  arc(c, tools, r * progress + 0.06, white, a, 0.052);
  c.restore();
}

function phoenix(p, tools, time) {
  const { c, r, ground, tilt, targets } = p;
  const { sat, out, star, glow, bolt, taper, fade, noise } = tools;
  const a = out(time * 2.25) * fade(time, 2.32, 3.53);
  const pulses = [0.6, 1.4, 2.2];
  const power = pulses.reduce((v, b) => v + peak(time - b, 0.38), 0);
  const flap = sin(((time - 0.8) * tau) / 0.8);
  const y =
    -4.2 - out(time * 2.7) * 0.76 - 0.38 * flap + 2.62 * power + 1.37 * sat((time - 2.6) / 0.7) ** 2;
  if (ground) {
    const d = r * out(time * 2);
    stain(c, 'ash', 0, 0, d, a * 0.72);
    glow(c, 0, 0, r, r, sky, a * 0.74);
    arc(c, tools, d, sky, a, 0.14);
    for (const t of pulses) surge(p, tools, time - t, sky);
    for (let i = 0; i < 8; i++) {
      const b = (i * tau) / 8 - time * 0.65;
      arc(c, tools, d * 0.91, ice, a, 0.047, b, b + 0.66);
      const x = d * cos(b),
        z = d * sin(b);
      taper(c, x, z, x * 0.54, z * 0.54, 0.48, 0.124, sky, a);
      bolt(c, x * 0.96, z * 0.96, x * 0.2, z * 0.2, 0.041, power, Math.floor(time * 17) + i * 13, sky);
      star(c, x, z, 0.22 + 0.37 * power, sky, a);
    }
    return;
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [j, t] of pulses.entries()) {
    const dt = time - t;
    if (dt < -0.28 || dt > 0.54) continue;
    const z = out((dt + 0.28) * 3.9) * fade(dt, 0.03, 0.44);
    const seed = Math.floor(time * 17) + j * 9;
    const offset = [-2.9, 2.58, -0.83][j];
    const bend = 0.56 * sin(time * 29);
    bolt(c, offset, -9.4, bend, -0.42, 0.131, z, seed, sky, true);
    bolt(c, offset + 0.18, -9.4, bend, -0.42, 0.071, z, seed + 31, ice);
    glow(c, 0, -0.69, r * 1.16, 1.56, sky, z * 0.68);
    star(c, bend, -0.66, 1.08, sky, z * 0.85);
    for (const [i, [x, w]] of targets.entries()) {
      bolt(c, 0, -1.56, x, w * tilt - 1.19, 0.069, z, seed + i + 45, sky, true);
      star(c, x, w * tilt - 1.19, 0.54, ice, z);
    }
  }
  c.restore();

  // Each dive contracts the silhouette and releases a branching bolt.
  const open = out(time * 2.4) * fade(time, 2.46, 3.37);
  const span = (8.46 + 0.56 * flap - 1.34 * power) * open;
  light(c, 'stormbird', 0, y - 0.23, span, open * (6.86 - 0.6 * flap), a * 0.86, 0.06 * flap);
  light(c, 'thunder', 0, y * 0.47, 5.4, 7.21, a * power * 0.69);
  for (const side of [-1, 1])
    stream(
      c,
      side * span * 0.41,
      y - 1.84 + 0.31 * flap,
      0,
      -0.17,
      side * 1.28,
      0.13,
      ice,
      a * power,
      time,
    );
  shower(c, 0, y + 0.36, 3.47, time * 0.87, ice, a, 28, -1.3);
  for (let i = 0; i < 31; i++) {
    const u = (time * 0.69 + noise(i)) % 1;
    const x = sin(i * 17.5 + u) * r;
    const h = y + u * 5 - 1;
    taper(c, x, h, x + 0.139, h - 0.47, 0, 0.054, ice, a * sin(u * PI));
  }
}

// Angular slabs of cooled basalt with incandescent seams.
function shard(c, tools, x, y, size, b, a) {
  if (a < 0.01 || size < 0.006) return;
  const { polygon, taper } = tools;
  c.save();
  c.translate(x, y);
  c.rotate(b);
  c.scale(size, size);
  polygon(c, '#291424', a, [-0.93, -0.33, -0.62, -0.96, 0.23, -0.83, 1, -0.25, 0.68, 0.74, -0.32, 0.98]);
  polygon(c, '#8f221a', a, [-0.93, -0.33, -0.62, -0.96, 0.23, -0.83, 0.08, 0.14]);
  polygon(c, '#4c1d21', a, [0.08, 0.14, 0.23, -0.83, 1, -0.25, 0.68, 0.74]);
  polygon(c, '#ef4b12', a, [0.08, 0.14, 0.68, 0.74, -0.32, 0.98]);
  taper(c, 0.23, -0.83, 0.08, 0.14, 0.09, 0.091, gold, a);
  taper(c, 0.08, 0.14, 0.68, 0.74, -0.12, 0.085, gold, a);
  c.restore();
}

function fissure(c, tools, r, seed, a) {
  const { noise, stroke } = tools;
  c.beginPath();
  c.moveTo(0, 0);
  r *= 0.73 + noise(seed + 42) * 0.32;
  for (let i = 1; i <= 8; i++) {
    const x = (r * i) / 8,
      y = (noise(seed * 12 + i) - 0.5) * Math.min(0.77, r * 0.18);
    c.lineTo(x, y);
    if (i === (seed % 2 ? 4 : 6) && r > 1.72) {
      const sign = i === 4 ? -1 : 1;
      c.lineTo(x + 0.29, y + sign * 0.36);
      c.lineTo(x + 0.45, y + sign * 0.29);
      c.lineTo(x + 0.51 + 0.43 * noise(seed), y + sign * (0.35 + 0.46 * noise(seed + 21)));
      c.moveTo(x, y);
    }
  }
  stroke(c, '#260f17', a * 0.81, 0.239);
  stroke(c, fire, a * 0.7, 0.117);
  stroke(c, gold, a * 0.54, 0.042);
}
function plume(c, tools, time, x, y, height, width, seed) {
  const size = Math.max(0, Math.min(1, time * 6, (1 - time) * 1.68));
  light(c, 'flare', x, y - height * 0.34, width * 3.17, height * 1.42, size * 0.82);
  if (time < 0 || time >= 1.15) return;
  const { glow, noise, taper, out, fade, star } = tools;
  const strength = out(time * 5) * fade(time, 0.34, 1.15);
  c.save();
  c.translate(x, y);
  glow(c, 0, 0, width * 3.4, 1.52, fire, strength);
  for (let i = 0; i < 13; i++) {
    const u = (time * (1.08 + 0.57 * noise(i)) + noise(seed + i)) % 1;
    const h = height * (0.27 + 0.79 * noise(i + 17)) * strength;
    const base = width * (noise(i + seed * 41) - 0.5) * 1.52;
    const tx = base * 1.16 + 0.61 * sin(u * tau + i),
      ty = -h * (0.45 + 0.55 * u);
    const bow = 0.49 * sin(9 * time + i);
    const alpha = strength * 0.41 + sin(u * PI) * strength * 0.59;
    taper(c, base, 0.14, tx, ty, bow, width * 0.66, fire, alpha * 0.78);
    taper(c, base, 0.14, tx * 0.91, ty * 0.79, bow, width * 0.32, gold, alpha * 0.71);
    taper(c, base, 0.14, tx * 0.71, ty * 0.54, bow, width * 0.18, white, alpha * 0.67);
  }
  c.globalCompositeOperation = 'lighter';
  glow(c, 0, -height * 0.33, width * 2.4, height * 0.8, fire, 0.53 * strength);
  star(c, 0, -0.5, width * 0.85, gold, strength);
  c.restore();
}

function cataclysm(p, tools, time) {
  const { c, r, ground, tilt } = p;
  const { glow, out, fade, noise, sat, taper } = tools;
  const a = out(time * 1.8) * fade(time, 2.54, 3.6);
  const pulses = [0.8, 1.6, 2.4];
  if (ground) {
    stain(c, 'char', 0, 0, r * out(time * 1.72), a * 0.71, 0.72);
    glow(c, 0, 0, r * 1.16, r * 1.16, fire, a);
    for (let i = 0; i < 13; i++) {
      c.save();
      c.rotate((i * tau) / 13);
      const d = r * (0.78 + 0.22 * noise(i)) * out(time * 1.58);
      fissure(c, tools, d, i, a);
      c.restore();
    }
    for (const beat of pulses) surge(p, tools, time - beat, fire);
    return;
  }
  for (const [i, beat] of pulses.entries()) {
    const age = time - beat;
    if (age < -0.26 || age > 1.25) continue;
    const vents = i === 0 ? 3 : i === 1 ? 4 : 7;
    for (let j = 0; j < vents; j++) {
      const b = (j * tau) / vents + 1.78 * i,
        d = r * (i === 0 ? 0.48 : i === 1 ? 0.74 : 0.83);
      const x = d * cos(b),
        y = d * sin(b) * tilt;
      const warning = peak(age, 0.27);
      glow(c, x, y, 1.93, 0.85, fire, warning);
      plume(c, tools, age + 0.095 - 0.09 * noise(j), x, y, 3.47 + i * 0.6, 1.09 - 0.09 * i, 1 + i * 7 + j);
    }
    if (i === 2) plume(c, tools, age + 0.136, 0, 0.2, 8.31, 1.73, 91);
    for (let j = 0; j < (p.physical ? 12 : 26); j++) {
      const k = i * 35 + j,
        life = 0.75 + 0.4 * noise(k + 9),
        u = sat((age + 0.04 - 0.1 * noise(k)) / life);
      if (u <= 0 || u >= 1) continue;
      const b = 2.4 * k;
      const reach = r * (0.44 + 0.61 * noise(k + 92)),
        d = reach * (0.37 + 0.69 * u);
      const x = d * cos(b),
        y = d * sin(b) * tilt - u * (1 - u) * (9.1 + 15 * noise(k + 13));
      const s = 0.08 + 0.36 * noise(k * 3 + 17),
        alpha = fade(u, 0.73);
      glow(c, x, y, s * 2.1, s * 2.1, fire, alpha);
      if (!p.physical && j % 2) shard(c, tools, x, y, s, b + u * 8, alpha);
      else taper(c, x, y, x - 0.16 * cos(b), y + 0.72 * (1 - 2 * u), 0, 0.107, gold, alpha);
    }
  }
}
function starfall(p, tools, time) {
  const { c, r, ground, tilt } = p;
  const { out, sat, glow, star, taper, noise, fade } = tools;
  for (let i = 0; i < 5; i++) {
    const age = time - 0.6 - i * 0.5;
    if (age < -0.6) continue;
    const last = i === 4;
    const mass = last ? 1.36 : 1;
    const angle = i * 2.4 + 1.2;
    const x = last ? 0 : r * 0.54 * cos(angle),
      y = last ? 0 : r * 0.54 * sin(angle) * (ground ? 1 : tilt);
    const a = out((age + 0.6) * 2) * fade(age, 0.38, 1.3) * fade(time, 2.72, 3.6);
    if (ground) {
      c.save();
      c.translate(x, y);
      const hole = mass * 2.24 * out((age + 0.63) * 2.73);
      if (age > 0) {
        stain(c, 'char', 0, 0, hole * 1.28, a, i * 2.41);
        c.save();
        for (let j = 0; j < 7; j++) {
          c.rotate(tau / 7);
          fissure(c, tools, hole * 0.93, j + i * 7, a);
        }
        c.restore();
      }
      const impending = 1 - out(age * 5);
      glow(c, 0, 0, hole * 1.31, hole * 1.31, fire, a * (0.26 + 0.61 * impending));
      // Keep the warning before a falling rock lands, leave only its
      // charred crater under the debris once the impact has passed.
      arc(c, tools, hole, gold, a * impending, 0.095);
      surge({ c, r: last ? r : 3.98 }, tools, age, gold);
      c.restore();
      continue;
    }
    c.save();
    c.translate(x, y);
    if (age < 0.26) {
      const u = sat((age + 0.6) / 0.6) ** 1.63;
      const dx = (1 - u) * (i % 2 ? 5.18 : 6.27),
        dy = -9.14 * (1 - u);
      const width = mass * (0.27 + 0.83 * u) * fade(age, 0.003, 0.25);
      c.save();
      c.translate(dx, dy);
      glow(c, 0, 0, width * 2.73, width * 2.73, fire, a);
      light(
        c,
        'comet',
        1.94 * width,
        -2.92 * width,
        width * 8.81,
        4.82 * width,
        a * (p.physical ? 0.58 : 0.96),
        2.14,
      );
      stream(c, 3.75, -5.8, 0, 0, 0.39, width * 0.48, gold, a, time);
      for (let j = 0; j < 12; j++) {
        const v = (time * 1.8 + noise(i * 19 + j)) % 1;
        const px = 4.34 * v + width * (noise(51 + j) - 0.5) * 3.65,
          py = -v * 5.82;
        taper(c, px, py, px + 0.21, py - 0.35, 0, 0.061, white, a * sin(v * PI));
      }
      glow(c, 0, 0, width * 1.62, width * 1.62, gold, a * (p.physical ? 0.25 : 0.81));
      if (!p.physical) {
        shard(c, tools, 0, 0, width * 0.49, time * 5, a * 0.56);
        arc(c, tools, width, gold, a, 0.108, 0.31, 3.56);
        arc(c, tools, width * 1.06, white, a, 0.058, 0.64, 2.59);
        star(c, -width * 0.63, width * 0.73, 0.58, gold, a);
      }
      c.restore();
    }
    if (age > -0.09 && age < 1.15) {
      const power = 0.81 * peak(age, 0.29);
      glow(c, 0, 0, mass * 4.22, 1.46, gold, power);
      star(c, 0, -0.31, mass * 2.16, gold, power);
      light(c, 'flare', 0, -1.43 * mass, mass * 4.41, mass * (4.49 + age), a * out(age * 6));
      plume(c, tools, age * 1.17, 0, 0.22, mass * 2.63, mass * 0.89, i * 27 + 5);
      for (let j = 0; j < (p.physical ? 9 : 18); j++) {
        const u = sat(age / (0.46 + 0.57 * noise(j * 2 + 35)));
        if (!(u > 0 && u < 1)) continue;
        const b = j * 2.4 + i * 2.63;
        const d = mass * (2.58 + noise(j + 7) * 2.41) * out(u);
        const height = u * (1 - u) * (3.2 + noise(j + 30) * 10.8);
        const sx = d * cos(b),
          sy = d * sin(b) * tilt - height;
        taper(c, sx, sy, sx * 0.87, sy + 0.43 * (1 - u * 2), 0, 0.085, gold, a);
        if (!p.physical && j % 3) shard(c, tools, sx, sy, 0.21, b + u * 8.3, a);
        else star(c, sx, sy, 0.29, fire, a);
      }
    }
    c.restore();
  }
}

function axe(c, tools, x, y, size, angle, a) {
  const { polygon, glow, taper, stroke, star } = tools;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  glow(c, 0, 0, 2.68, 1.62, '#00ffe1', a * 0.74);
  polygon(c, '#092f54', a, [-0.14, -0.54, 0.14, -0.54, 0.11, 2.17, -0.11, 2.17]);
  taper(c, 0, -0.51, 0, 2.15, 0, 0.086, ice, a);
  for (let i = 0; i < 5; i++)
    polygon(c, '#91def9', a, [
      -0.13,
      0.67 + i * 0.29,
      0.14,
      0.56 + i * 0.29,
      0.14,
      0.67 + i * 0.29,
      -0.13,
      0.79 + i * 0.29,
    ]);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    // Broad curved ice edges on opposite sides of a narrow dark socket.
    c.beginPath();
    c.moveTo(0.11, -0.25);
    c.quadraticCurveTo(0.88, -0.21, 1.12, -1.16);
    c.bezierCurveTo(1.84, -0.18, 1.61, 0.84, 1.21, 1.19);
    c.quadraticCurveTo(0.82, 0.36, 0.11, 0.27);
    c.closePath();
    c.fillStyle = '#1473b9';
    c.globalAlpha = a;
    c.fill();
    stroke(c, ice, a, 0.057);
    polygon(
      c,
      '#113467',
      a,
      [0.16, -0.2, 0.73, -0.31, 1.05, -0.75, 1.19, -0.03, 1.06, 0.63, 0.57, 0.33, 0.16, 0.23],
    );
    polygon(c, '#36eadd', a, [0.16, 0, 0.98, -0.26, 0.76, 0, 0.98, 0.23]);
    c.beginPath();
    c.moveTo(1.12, -1.16);
    c.bezierCurveTo(1.84, -0.18, 1.61, 0.84, 1.21, 1.19);
    stroke(c, white, a, 0.138);
    polygon(c, ice, a, [1.12, -1.16, 1.49, -0.1, 1.21, 1.19, 1.19, -0.11]);
    star(c, 1.31, -0.81, 0.26, ice, a);
    c.restore();
  }
  polygon(c, '#102b62', a, [0, -0.86, 0.41, 0.01, 0, 0.72, -0.41, 0.01]);
  stroke(c, ice, a, 0.054);
  polygon(c, white, a, [0, -0.56, 0.21, 0.01, 0, 0.43, -0.21, 0.01]);
  star(c, 0, 0.03, 0.46, ice, a);
  c.restore();
}

function maelstrom(p, tools, time) {
  const { c, r, ground, tilt } = p;
  const { out, fade, taper, glow, star, stroke, noise, sat } = tools;
  const a = out(time * 2.12) * fade(time, 2.46, 3.56);
  const spin = (Math.min(time, 2.4) * PI) / 0.8;
  const strike = peak(time - Math.max(1, Math.round(time / 0.4)) * 0.4, 0.18) * (time > 2.64 ? 0 : 1);
  const lock = out((time - 2.02) / 0.38);
  const release = sat((time - 2.41) / 0.92);
  if (ground) {
    const size = r * out(time * 2.43);
    stain(c, 'ash', 0, 0, size, a * 0.46, 0.21);
    light(c, 'tide', 0, 0, 2.14 * size, 2.14 * size, a * 0.98, spin);
    glow(c, 0, 0, size * 1.23, size * 1.23, '#1fb8cb', a * 0.94);
    for (let i = 0; i < 11; i++) {
      const b = (i * tau) / 11 + spin;
      const x = size * cos(b),
        z = size * sin(b);
      taper(c, x, z, 0.17 * x, 0.17 * z, 0.64 * size, 0.17, ice, a * 0.73);
      arc(c, tools, size, i % 2 ? white : ice, a, 0.066, b, b + 0.48);
    }
    for (let i = 0; i < 6; i++) surge(p, tools, time - (i + 1) * 0.4, '#32e5eb');
    return;
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  light(c, 'squall', 0, -2.48, r * 1.61 + release * 2, 6.96, a * 0.7);
  for (let i = 0; i < 7; i++) {
    const u = (noise(31 + i) + time * 0.97) % 1;
    const d = (r * 0.41 + 2.98 * u) * out(time * 2.53);
    const y = -0.24 - u * 4.73;
    const k = a * sin(u * PI);
    const b = i * 2.4 + time * (3.6 + 1.72 * noise(i + 1));
    c.beginPath();
    c.ellipse(0, y, d, 0.355 * d, 0.14 * sin(time * 1.87), b, b + 2.52);
    stroke(c, sky, k * 0.31, 0.19);
    stroke(c, i % 3 ? ice : white, k * 0.58, 0.048);
  }
  for (let i = 0; i < 49; i++) {
    const u = (noise(9 + i) + time * 0.76) % 1;
    const b = i * 2.4 + time * 4.9;
    const d = 1.28 + u * 4.91;
    const x = d * cos(b),
      y = sin(b) * d * tilt * 0.75 - 6.2 * u;
    taper(c, x, y, x - 0.33 * sin(b), y + 0.11 + 0.2 * cos(b), 0, 0.079, ice, a * sin(PI * u));
    if (i % 6 === 1) star(c, x, y, 0.19, ice, a * sin(PI * u));
  }
  c.restore();
  for (let i = 0; i < 2; i++) {
    const side = i ? -1 : 1;
    const b = spin + i * PI;
    const lift = sin(b);
    const radius = 4.62 * out(time * 2.34) + release * 6;
    const x = cos(b) * radius * (1 - lock) + side * lock * (1.07 + release * 5.71);
    const y = -2.31 + lift * 2.21 * (1 - lock) - 1.07 * lock + 1.09 * strike - 4.91 * release;
    const angle = (b + PI / 2) * (1 - lock) + lock * (4 * PI + side * 0.71 + side * release * 4.5);
    if (lock < 1) {
      c.beginPath();
      c.ellipse(0, -2.31, radius, 2.21, 0, b - 1.48, b);
      stroke(c, sky, a * 0.53 * (1 - lock), 0.44);
      stroke(c, ice, a * (1 - lock), 0.14);
    }
    if (!p.physical)
      axe(
        c,
        tools,
        x,
        y,
        (0.44 + 0.093 * lift + 0.17 * lock) * out(time * 3.4),
        angle,
        a * fade(time, 2.55, 3.31),
      );
  }
  if (time > 2.21) {
    const burst = peak(time - 2.4, 0.47);
    glow(c, 0, -1.39, r * 1.31, 2.38, ice, burst);
    star(c, 0, -1.39, 2.32, ice, burst);
  }
}

export function tempestFX(params, tools) {
  const time = params.t * 3.6;
  switch (params.effect) {
    case 'thunderlord':
      return phoenix(params, tools, time);
    case 'cataclysm':
      return cataclysm(params, tools, time);
    case 'starfall':
      return starfall(params, tools, time);
    case 'maelstrom':
      return maelstrom(params, tools, time);
  }
}
