import { light, shower, rim } from './spell-light.js';
import { bloodCuts, bloodDuration } from './ultimates.js';
// The moon reaches its target at 2.5 on the animation timeline.
const moonScale = 2.5 / bloodCuts.at(-1);
const strikes = bloodCuts.map((seconds) => seconds * moonScale);
const { sin, cos, PI } = Math;
const tau = 2 * PI,
  white = '#fff7fe';
const lerp = (a, b, t) => a + (b - a) * t;
const shine = (x, d) => Math.max(0, 1 - Math.abs(x) / d) ** 2;
function arc(c, x, y, r, stroke, color, alpha, width, a = 0, b = tau) {
  rim(c, x, y, r, color, alpha, width, a, b);
}
function disc(c, x, y, r, color, alpha) {
  if (r <= 0 || alpha < 0.005) return;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = color;
  c.globalAlpha = Math.min(1, alpha);
  c.fill();
}

// A narrow advancing front, followed by a slower luminous wash.
function shock({ c, r }, tools, time, tone) {
  if (time <= 0 || time >= 1.1) return;
  const { out, fade, stroke, glow } = tools;
  const k = out(time * 0.94),
    radius = r * k;
  c.save();
  c.globalCompositeOperation = 'lighter';
  glow(c, 0, 0, radius * 1.21, radius * 1.21, tone, fade(time, 0.08));
  arc(c, 0, 0, radius, stroke, tone, fade(time, 0.09), 0.46 - 0.35 * k);
  arc(c, 0, 0, radius + 0.096, stroke, white, fade(time, 0.18), 0.068);
  arc(c, 0, 0, radius * 0.74, stroke, tone, fade(time, 0.22), 0.036);
  c.restore();
}

function bloodmoon(p, tools, time) {
  const { c, r, tilt, ground } = p;
  const { out, fade, sat, glow, taper, star, noise, polygon, stroke } = tools;
  const red = '#ff183f',
    violet = '#bf48ff';
  const a = out(time * 2.3) * fade(time, 2.58, 3.6);
  const descent = sat((time - 2.13) / 0.37) ** 2;
  const moonY = -5.81 * out(time * 2.52) + 4.94 * descent;
  const burst = shine(time - 2.5, 0.44);
  const hit = strikes.reduce((n, s) => n + shine(time - s, 0.27), 0);
  if (ground) {
    const d = r * out(time * 2.35);
    light(c, 'blood', 0, 0, d * 2.51, d * 2.51, a * (0.58 + 0.37 * hit), time * 0.72);
    glow(c, 0, 0, d, d, red, 0.42 * a + burst);
    arc(c, 0, 0, d, stroke, red, a, 0.09);
    arc(c, 0, 0, d * 0.955, stroke, '#ff6482', a * 0.79, 0.034);
    for (let i = 0; i < 5; i++) {
      const b = (i * tau) / 5 - PI / 2 + time * 0.23;
      const x = cos(b) * d,
        y = sin(b) * d;
      taper(
        c,
        x * 0.92,
        y * 0.92,
        cos(b + (2 * tau) / 5) * d * 0.92,
        sin(b + (2 * tau) / 5) * d * 0.92,
        0.36,
        0.081,
        violet,
        a * 0.71,
      );
      const charge = shine(time - (strikes[i] ?? 2.5), 0.42);
      star(c, x * 0.924, y * 0.924, 0.24 + 0.81 * charge, red, a);
      arc(c, x * 0.924, y * 0.924, 0.32, stroke, violet, 0.85 * a, 0.047);
    }
    for (let i = 0; i < 30; i++) {
      const b = (i * tau) / 30 - time * 0.51;
      arc(c, 0, 0, d * 0.774, stroke, violet, 0.62 * a, 0.06, b, b + 0.12);
    }
    shock(p, tools, time - 2.46, red);
    return;
  }
  // A crimson moon, crossed by a dark moving disk. The cutout is
  // confined to a clip, preserving the sky, units and particle layers.
  light(c, 'blood', 0, moonY, 6.76, 6.54, a * (0.53 + 0.46 * hit), -time * 0.55);
  shower(c, 0, moonY, 2.49, time, red, a, 23, -1.25);
  const orb = 1.44 * out(time * 2.4) * (1 - 0.79 * descent);
  const moonA = a * fade(time, 2.48, 2.57);
  if (orb > 0.01 && moonA > 0) {
    c.save();
    c.translate(0, moonY);
    glow(c, 0, 0, orb * 2.32, orb * 2.34, red, moonA);
    glow(c, 0, 0, orb * 3.12, 0.43, red, moonA * 0.72);
    for (let i = 0; i < (p.physical ? 13 : 48); i++) {
      const b = (i * tau) / 48 + time * 0.28;
      const d = orb * (1.15 + (i % 6 === 0 ? 0.48 : 0.08 * noise(i)) + 0.09 * hit);
      taper(
        c,
        cos(b) * orb,
        sin(b) * orb,
        cos(b) * d,
        sin(b) * d,
        0,
        i % 6 === 0 ? 0.097 : 0.032,
        '#ff96a3',
        moonA,
      );
    }
    arc(c, 0, 0, orb * 1.12, stroke, '#ffafa2', moonA * 0.7, 0.032);
    const globe = c.createRadialGradient(orb * 0.28, orb * 0.24, 0.01, 0, 0, orb);
    globe.addColorStop(0, '#4e052a');
    globe.addColorStop(0.58, '#bb073d');
    globe.addColorStop(0.85, '#fa2641');
    globe.addColorStop(1, '#ff9778');
    disc(c, 0, 0, orb, globe, moonA);
    c.save();
    c.clip();
    for (let i = 0; i < 34; i++) {
      const b = i * 2.4,
        d = orb * Math.sqrt(noise(i + 17)),
        sz = orb * (0.04 + 0.14 * noise(i + 45));
      glow(c, d * cos(b), d * sin(b), sz * 1.6, sz, '#640530', moonA * 0.68);
    }
    const occlusion = sat(time / 2.2);
    disc(
      c,
      orb * 0.78 * (1 - occlusion),
      -orb * 0.5 * (1 - occlusion),
      orb * 0.95,
      '#100215',
      moonA * 0.98,
    );
    c.restore();
    arc(c, 0, 0, orb, stroke, '#ffddc2', moonA, 0.086);
    star(c, -orb * 0.85, orb * 0.53, 0.7 + hit * 0.45, red, moonA);
    c.restore();
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  // Four different cutting planes cross the battlefield. Each dart
  // has a transparent violet skirt, a bright edge and a travelling point.
  for (let i = 0; i < strikes.length; i++) {
    const x = time - strikes[i];
    if (x < -0.21 || x > 0.56) continue;
    const sweep = sat((x + 0.16) / 0.335);
    const fadeOut = out((x + 0.21) * 6) * fade(x, 0.06, 0.56);
    const y = -1.12 + 0.33 * sin(i * 4.3);
    const len = r * (0.83 + 0.15 * noise(i));
    c.save();
    c.translate(0, y);
    c.rotate([-0.48, 0.55, -0.82, 0.24, -0.17][i] + (i % 2) * PI);
    const point = lerp(-len, len, sweep);
    const start = lerp(-len, len, sat((x - 0.04) / 0.53));
    const bend = (x) => 0.86 * (1 - (x / len) ** 2);
    const curve = 0.43 * ((point - start) / len) ** 2;
    for (const [w, tone, k] of [
      [1.04, '#7b07ff', 0.68],
      [0.46, violet, 1],
      [0.106, white, 1],
    ])
      taper(c, start, bend(start), point, bend(point), curve, w, tone, k * fadeOut);
    taper(c, start, bend(start) - 0.43, point, bend(point), curve - 0.54, 0.065, '#e8abff', fadeOut);
    star(c, point, bend(point), 1.17, violet, fadeOut);
    for (let j = 0; j < 15; j++) {
      const u = noise(j + i * 65),
        z = sweep - u;
      if (z < 0) continue;
      const px = len * (2 * u - 1),
        py = bend(px) - 1.7 * z * noise(j + 15);
      taper(c, px, py, px + 0.14, py - 0.22, 0, 0.053, '#ffabff', fadeOut * fade(z, 0.08, 0.89));
    }
    c.restore();
  }
  for (let i = 0; i < 38; i++) {
    const b = i * 2.4 + time * 1.14,
      u = (noise(i) + time * 0.51) % 1;
    const d = r * (1 - u * 0.76);
    const x = cos(b) * d,
      y = sin(b) * d * tilt - u * 5.68;
    taper(
      c,
      x,
      y,
      x + 0.08 * cos(b),
      y - 0.08 - 0.28 * noise(i + 60),
      0,
      0.037,
      i % 3 ? red : violet,
      sin(PI * u) * a,
    );
  }
  if (time > 2.19) {
    const strength = out((time - 2.19) * 3.5) * fade(time, 2.5, 3.09);
    taper(c, 0, -8.4, 0, 0.21, 0, 0.71, red, strength);
    taper(c, 0, -8.4, 0, 0.21, 0, 0.16, white, strength);
    star(c, 0, -0.9, 2.76 * burst, red, burst);
    glow(c, 0, -0.74, r * 1.25, 0.89, red, burst);
    for (let i = 0; i < 29; i++) {
      const u = sat((time - 2.49 - noise(i) * 0.12) / 0.85);
      const b = i * 2.4;
      const d = out(u) * r * (0.53 + 0.56 * noise(20 + i));
      const x = cos(b) * d,
        y = sin(b) * d * tilt - 1.35 * sin(u * PI);
      polygon(c, i % 3 ? red : violet, fade(u, 0.16) * out(u * 7), [
        x,
        y,
        x * 0.69 - 0.12,
        y * 0.69,
        x * 0.39,
        y * 0.39,
        x * 0.73 + 0.12,
        y * 0.73,
      ]);
    }
  }
  c.restore();
}

function singularity(p, tools, time) {
  const { c, r, ground, tilt, targets } = p;
  const { sat, out, fade, glow, stroke, star, taper, noise, bolt } = tools;
  const violet = '#9439ff',
    pink = '#f097ff',
    blue = '#3e8bff';
  const a = out(time * 2.89) * fade(time, 2.15, 3.4);
  const pull = shine(time - 0.4, 0.38) + shine(time - 1.2, 0.38);
  const collapse = sat((time - 1.68) / 0.52) ** 3;
  const live = fade(time, 2.14, 2.23);
  const flash = shine(time - 2.2, 0.61);
  if (ground) {
    light(c, 'void', 0, 0, r * 2.35, r * 2.35, a * 0.93, time * 1.86);
    glow(c, 0, 0, r * 1.2, r * 1.2, violet, a * 0.72);
    for (let j = 0; j < 3; j++) {
      const v = sat((time - j * 0.8) / 0.6);
      arc(c, 0, 0, r * (1 - 0.79 * v ** 2), stroke, pink, sin(PI * v), 0.054);
    }
    for (let i = 0; i < 12; i++) {
      const b = (i * tau) / 12 + time * 1.91 + collapse * 3;
      const d = r * (1 - collapse * 0.93);
      taper(
        c,
        d * cos(b),
        d * sin(b),
        0,
        0,
        d * 0.82,
        0.13 + 0.12 * pull,
        i % 2 ? violet : pink,
        a * 0.63 * live,
      );
    }
    shock(p, tools, time - 2.18, violet);
    return;
  }
  const radius = (0.93 + 0.16 * pull + 0.09 * time) * out(time * 2.9) * (1 - collapse);
  const height = -1.37 - 0.73 * out(time * 1.6);
  if (radius > 0.01) {
    c.save();
    c.translate(0, height);
    c.rotate(-0.266 + 0.152 * sin(time * 2.2));
    glow(c, 0, 0, radius * 3.6, radius * 3.6, violet, 0.91 * a);
    c.save();
    c.scale(1, 0.62);
    light(c, 'void', 0, 0, radius * 7.51, radius * 7.51, a * 0.92, -time * 2.12);
    c.restore();
    for (const near of [false, true]) {
      // Rear half of the accretion disk is eclipsed by the event horizon.
      if (near) {
        disc(c, 0, 0, radius * 1.21, '#17062b', a);
        arc(c, 0, 0, radius * 1.1, stroke, pink, a, 0.19);
        arc(c, 0, 0, radius * 1.06, stroke, white, a, 0.097);
        disc(c, 0, 0, radius, '#02010a', a);
        arc(c, 0, 0, radius * 0.91, stroke, violet, a * 0.7, 0.039);
        star(c, radius * 0.37, -radius, 0.56 + pull * 0.5, pink, a);
      }
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 20; i++) {
        const d = radius * (1.36 + 1.93 * noise(i));
        const v = near ? 0 : PI;
        const y = 0.214 * d;
        c.beginPath();
        c.ellipse(0, 0, d, y, 0, v, v + PI);
        stroke(c, i % 3 ? violet : blue, a * (0.093 + 0.21 * noise(i + 17)), 0.11);
        const phase = (noise(i + 3) + time * (1 + 0.66 * noise(i + 9))) % 1;
        const b = v + phase * PI;
        c.beginPath();
        c.ellipse(0, 0, d, y, 0, Math.max(v, b - 0.76), b);
        stroke(c, i % 4 ? pink : white, a * sin(phase * PI), 0.046);
      }
      c.restore();
    }
    c.restore();
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 62; i++) {
      const u = (time * (0.46 + 0.54 * noise(48 + i)) + noise(i + 3)) % 1;
      const b = 2.4 * i + u * 4.28 + time * 1.03;
      const d = lerp(r, radius * 1.07, u * u);
      const x = d * cos(b),
        y = d * sin(b) * tilt + height * u;
      taper(
        c,
        x,
        y,
        d * cos(b - 0.112),
        d * sin(b - 0.112) * tilt + height * u,
        0.018,
        0.057,
        i % 3 ? pink : blue,
        a * sin(u * PI),
      );
      if (i % 6 === 0) star(c, x, y, 0.22, pink, a * sin(u * PI));
    }
    for (const [i, [x, z]] of targets.entries()) {
      bolt(c, x, z * tilt - 1, 0, height, 0.064, pull, Math.floor(time * 16) + i * 7, violet);
    }
    c.restore();
  }
  if (time > 2.1) {
    const progress = sat((time - 2.2) / 1.4);
    c.save();
    c.globalCompositeOperation = 'lighter';
    glow(c, 0, height, r * 1.4, 1.5 * flash, pink, flash);
    star(c, 0, height, flash * 3.25, blue, flash);
    for (let i = 0; i < 42; i++) {
      const b = i * 2.4;
      const d = r * out(progress) * (noise(i) * 0.7 + 0.48);
      const x = cos(b) * d,
        y = sin(b) * d * 0.87 + height * 0.73;
      taper(
        c,
        x * 0.51,
        height * 0.73 + (y - height * 0.73) * 0.51,
        x,
        y,
        0,
        0.12 * (1 - progress),
        i % 3 ? violet : blue,
        fade(progress, 0.36),
      );
      if (i % 4 === 0) star(c, x, y, 0.31 * (1 - progress), pink, fade(progress, 0.38));
    }
    c.restore();
  }
}

// A six-faceted spire has a pale upper bevel, deep blue core and a single
// polished edge. The same geometry forms the fragments of the final blast.
function shard(c, tools, x, y, w, h, angle, a, shine) {
  if (w < 0.001 || h < 0.001 || a < 0.008) return;
  const { polygon, taper } = tools;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(w, h);
  polygon(c, '#154ba9', a, [0, 0, -0.94, -0.13, -1, -0.74, 0, -1, 0.87, -0.71, 1, -0.14]);
  polygon(c, '#2d94f2', a * 0.91, [0, 0, -0.94, -0.13, -1, -0.74, -0.19, -0.56]);
  polygon(c, '#a2f8ff', a * (0.72 + 0.23 * shine), [-0.19, -0.56, 0.87, -0.71, 1, -0.14, 0, 0]);
  polygon(c, '#e3fcff', a, [-1, -0.74, 0, -1, -0.19, -0.56]);
  polygon(c, '#6fe6ff', a, [-0.19, -0.56, 0, -1, 0.87, -0.71]);
  taper(c, -0.19, -0.56, 0, 0, 0, 0.102, white, a);
  taper(c, -0.19, -0.56, 0, -1, 0, 0.073, white, a);
  polygon(c, '#c1f7ff', a * 0.51, [-0.86, -0.252, -0.19, -0.498, 0.68, -0.64, -0.23, -0.452]);
  c.restore();
}
function icepalace(p, tools, time) {
  const { c, r, ground, tilt, targets } = p;
  const { out, sat, fade, noise, glow, stroke, taper, bolt, star } = tools;
  const blue = '#398fff',
    cyan = '#59f6ff',
    ice = '#d4faff';
  const a = out(time * 3) * fade(time, 2.41, 3.6);
  const rise = out((time - 0.13) * 1.9);
  const flash = shine(time - 0.6, 0.39) + shine(time - 2.4, 0.44);
  const fracture = sat((time - 2.36) * 6);
  if (ground) {
    const d = r * out(time * 1.8);
    glow(c, 0, 0, d * 1.19, d * 1.19, cyan, a * 0.63);
    arc(c, 0, 0, d, stroke, white, a, 0.064);
    arc(c, 0, 0, d * 0.81, stroke, cyan, a, 0.084);
    for (let i = 0; i < 8; i++) {
      const b = i * 2.39996;
      const len = d * (0.54 + noise(i) * 0.42);
      bolt(c, 0, 0, len * cos(b), len * sin(b), 0.046, a * (0.31 + 0.69 * flash), i * 9, cyan, true);
    }
    shock(p, tools, time - 0.56, cyan);
    shock(p, tools, time - 2.38, cyan);
    return;
  }
  // Alternate large back spires with short, translucent foreground
  // shards. Ice gathering around a target never covers its face.
  if (!p.physical)
    for (let i = 0; i < 11; i++) {
      const angle = (i * tau) / 11 - PI * 0.5;
      const front = sin(angle) > 0;
      const d = r * (0.84 + fracture * 0.34);
      const x = d * cos(angle),
        y = d * sin(angle) * tilt;
      const h =
        (front ? 1.42 : 4.85) * (0.74 + noise(i) * 0.5) * out((time - 0.12 - 0.23 * noise(i + 6)) * 3.12);
      const alpha = a * (1 - fracture) * (front ? 0.54 : 0.81);
      light(c, 'spires', x, y - h * 0.34, 2.09 + h * 0.34, h * 1.15, alpha, cos(angle) * (0.14 + fracture));
      star(c, x, y - h * 0.8, 0.2 + 0.18 * sin(i + time * 4), cyan, alpha);
    }
  for (const [x, z] of targets) {
    const strength = out((time - 0.47) * 5) * fade(time, 2.32, 2.51);
    light(c, 'spires', x, z * tilt - 0.44, 2.39, 1.87, strength * 0.58);
  }
  light(c, 'shatter', 0, -0.91, 2.18 * r, 1.72 * r, flash);
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 48; i++) {
    const u = (time * 0.47 + noise(i)) % 1;
    const b = i * 2.4 + time * 0.45;
    const d = r * (0.55 + noise(i + 11) * 0.51);
    const x = d * cos(b),
      y = d * sin(b) * tilt - 5.62 * u;
    taper(c, x, y, x - 0.094, y + 0.22, 0, 0.059, ice, sin(PI * u) * a * rise);
  }
  glow(c, 0, -0.88, r * 1.2, 4, cyan, flash);
  glow(c, 0, -0.88, r, 0.44, ice, flash);
  if (time > 2.13) {
    const power = shine(time - 2.4, 0.23);
    taper(c, 0, -8.4, 0, -0.01, 0, 0.41, cyan, power);
    star(c, 0, -1.53, 2.6, ice, power);
  }
  c.restore();
  // Gently accelerated fall, with fragments spinning about their base.
  if (time > 2.36) {
    for (let i = 0; i < 52; i++) {
      const u = sat((time - 2.36 - 0.08 * noise(i)) / (0.75 + 0.38 * noise(i + 9)));
      const b = i * 2.4;
      const d = r * (noise(i) * 0.69 + 0.22 + u * 0.44);
      const x = cos(b) * d;
      const y = sin(b) * d * tilt - 1.39 * (1 - u) - u * (1 - u) * (8 + noise(i + 7) * 8);
      const size = 0.099 + 0.21 * noise(i + 6);
      shard(c, tools, x, y, size, size * 3.56, b + u * 9, fade(u, 0.46) * out(u * 12), noise(i));
    }
  }
}

export function voidFX(params, tools) {
  const time = params.t * 3.6;
  switch (params.effect) {
    case 'bloodmoon':
      return bloodmoon(params, tools, params.t * bloodDuration * moonScale);
    case 'singularity':
      return singularity(params, tools, time);
    case 'icepalace':
      return icepalace(params, tools, time);
  }
}
