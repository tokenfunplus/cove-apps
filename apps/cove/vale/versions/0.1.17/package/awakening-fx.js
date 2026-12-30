import { light, rim } from './spell-light.js';
const { sin, cos, PI } = Math;
const tau = PI * 2;
const ivory = '#fffadd',
  gold = '#ffbd38',
  lava = '#ff480f',
  basalt = '#291527';

function circle(c, stroke, r, color, alpha, width) {
  rim(c, 0, 0, r, color, alpha, width);
}

// A closing warning ring gives way to two shock fronts and a cooling lava bed.
function fault({ c, r }, { glow, out, fade, stroke, taper, noise }, age) {
  const a = fade(age, 1.02, 2.15);
  glow(c, 0, 0, r, r, basalt, a);
  circle(c, stroke, r, lava, a, 0.074);
  if (age < 0) {
    const d = r * (-age / 0.6);
    circle(c, stroke, d, gold, 1, 0.1);
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4);
      taper(c, r, 0, d * 0.65, 0, 0, 0.19, gold, 0.84);
    }
    return;
  }
  for (const u of [age, age - 0.6]) {
    if (u < 0 || u > 0.7) continue;
    const front = r * out(u * 1.44),
      flash = fade(u, 0, 0.7);
    glow(c, 0, 0, r * 1.1, r * 1.1, lava, flash);
    circle(c, stroke, front, lava, flash * 0.54, 0.56);
    circle(c, stroke, front, ivory, flash, 0.071);
  }
  for (let i = 0; i < 14; i++) {
    c.rotate(tau / 14);
    const reach = r * (0.76 + noise(i) * 0.26);
    let x = 0,
      y = 0;
    for (let j = 1; j <= 7 && j <= out(age * 2.5) * 7; j++) {
      const u = (j * reach) / 7,
        v = (noise(i * 11 + j) - 0.5) * (0.65 + j * 0.095);
      const heat = a * (0.55 + 0.35 * cos(age * 9 - j + i));
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      if (j === 4) c.lineTo(u + 0.58, v - 0.89);
      stroke(c, basalt, a, 0.51 - j * 0.038);
      stroke(c, lava, heat, 0.24 - j * 0.022);
      stroke(c, ivory, heat * fade(age, 0.42, 1.5), 0.081 - j * 0.008);
      x = u;
      y = v;
    }
  }
}

function meteor({ c, physical }, { noise, polygon, glow, taper, stroke, star }, age) {
  const height = 9.5 * (1 - ((age + 0.6) / 0.6) ** 1.75);
  c.translate(height * 0.35, -height - 0.67);
  c.rotate(0.34);
  glow(c, 0, -0.62, 3.8, 3.5, lava, physical ? 0.47 : 0.8);
  for (let i = 0; i < 13; i++) {
    const x = (noise(i) - 0.5) * 2.85;
    const y = -2.3 - 4.2 * noise(41 + i) + 0.6 * sin(age * 36 + i);
    taper(c, x, 0.55, x * 0.72, y, 0.35 * sin(i), 0.77, lava, 0.92);
    taper(c, x, 0.85, x * 0.72, y * 0.82, 0.25 * sin(i), 0.26, gold, 1);
  }
  if (physical) return;
  c.rotate(age * 4);
  for (let i = 0; i < 8; i++) {
    c.rotate(PI / 4);
    const d = 1.1 + 0.35 * noise(i);
    polygon(c, basalt, 1, [0.07, 0, d, -0.54, d + 0.09, 0.39, 0.45, 0.16]);
    stroke(c, gold, 0.83, 0.053);
    taper(c, d, -0.54, d + 0.09, 0.39, 0.12, 0.21, ivory, 0.88);
  }
  star(c, 0, 0, 0.65, lava, 1);
}

function ejecta({ c, r, tilt, physical }, { glow, star, fade, noise, taper, polygon }, age) {
  for (const u of [age, age - 0.6]) {
    if (u < 0) continue;
    const flash = fade(u, 0.03, 0.36);
    glow(c, 0, -0.4, r * 1.45, 2.6, gold, flash);
    star(c, 0, -0.33, 2.4 * flash, ivory, flash);
    for (let i = 0; i < (physical ? 10 : 24); i++) {
      const v = u / (0.55 + 0.97 * noise(i + 13));
      if (v >= 1) continue;
      const angle = i * 2.4 + (u === age ? 0 : 0.8);
      const dx = r * cos(angle),
        dz = r * sin(angle) * tilt;
      const h = 4.5 + 16 * noise(i + 21);
      const x = dx * v,
        y = dz * v - v * (1 - v) * h;
      const due = Math.max(0, v - 0.14);
      const a = fade(v, 0.64),
        size = 0.055 + noise(i) * 0.22;
      taper(c, dx * due, dz * due - due * (1 - due) * h, x, y, 0.1, size, lava, a);
      glow(c, x, y, size * 4, size * 3, gold, a * 0.82);
      if (physical) continue;
      c.save();
      c.translate(x, y);
      c.rotate(angle + v * 8);
      c.scale(size, size);
      polygon(c, basalt, a, [-1, 0, -0.5, -1.25, 0.85, -0.6, 1, 0.47, -0.24, 1]);
      polygon(c, gold, a, [-1, 0, -0.5, -1.25, 0.85, -0.6, -0.37, -0.57]);
      c.restore();
    }
  }
}

function coronation({ c, t, ground, r, tilt }, { out, fade, noise, glow, stroke, star, taper }) {
  const a = out(t * 12) * fade(t, 0.51);
  const d = r * out(t * 2.65);
  const flash = fade(t, 0.08, 0.41);
  if (ground) {
    glow(c, 0, 0, r, r, '#ffa225', a * 0.72);
    circle(c, stroke, d, gold, a, 0.13);
    circle(c, stroke, d * 0.79, ivory, a, 0.051);
    c.rotate(t * 1.2);
    for (let i = 0; i < 16; i++) {
      c.rotate(PI / 8);
      const w = 0.042 * d;
      c.beginPath();
      c.moveTo(d * 0.82, w);
      c.lineTo(d * 0.96, 0);
      c.lineTo(d * 0.82, -w);
      if (i % 2) c.lineTo(d * 0.88, 0);
      stroke(c, ivory, a, 0.061);
      if (i % 4 === 0) star(c, d, 0, 0.37, gold, a);
    }
    return;
  }
  glow(c, 0, -3.2, 2.3, 9.5, gold, a * 0.54 + flash * 0.4);
  for (let i = 0; i < 22; i++) {
    const angle = i * 2.4 + 1.3 * t;
    const x = cos(angle) * 1.8,
      y = sin(angle) * 1.8 * tilt;
    const v = (t * 2 + noise(i)) % 1;
    taper(c, x, y, x * 1.26, y - 9, 0, 0.12 + flash * 0.36, gold, a * 0.32 + flash * 0.42);
    taper(c, x, y - v * 6, x, y - v * 6 - 1.4, 0, 0.07, ivory, a);
    if (i % 2) star(c, x, y - 6 * v, 0.16, ivory, a);
  }
  light(c, 'pillar', 0, -3.46 - t, 5.82, 9.2, a * 0.79);
  const y = -3.6 - out(t * 4) - t * t;
  c.beginPath();
  c.ellipse(0, y, 0.88, 0.22, 0, 0, PI * 2);
  stroke(c, ivory, a, 0.082);
  star(c, 0, y, 0.41, gold, a);
}

export function awakeningFX(p, tools) {
  p.c.save();
  if (p.effect === 'shield') coronation(p, tools);
  else {
    const age = 2.75 * p.t - 0.6;
    if (p.ground) fault(p, tools, age);
    else if (age < 0) meteor(p, tools, age);
    else ejecta(p, tools, age);
  }
  p.c.restore();
}
