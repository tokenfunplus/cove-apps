import { light as element, shower } from './spell-light.js';
// Motion starts at contact. Ground etching uses map axes, while suspended
// fragments are measured in world units on the camera-facing plane.
const { cos, sin, PI } = Math;
const tau = PI * 2,
  light = '#fffef0',
  gold = '#ffc640',
  ember = '#f2831b',
  air = '#74feff',
  ice = '#a2ffff',
  blue = '#448dff',
  navy = '#263eb2';
const sides = [-1, 1];

function crystal(c, { polygon }, x, y, size, rotation, alpha) {
  if (alpha < 0.01 || size < 0.01) return;
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(size, size);
  polygon(c, navy, alpha, [0, 0.23, -0.35, -0.21, -0.29, -0.86, 0.06, -1.52, 0.34, -0.67, 0.26, -0.18]);
  polygon(c, blue, alpha, [0, 0.19, -0.32, -0.2, -0.25, -0.85, 0.06, -1.52, -0.04, -0.32]);
  polygon(c, ice, alpha, [-0.04, -0.32, 0.06, -1.52, 0.34, -0.67, 0.26, -0.18]);
  polygon(c, light, alpha, [-0.32, -0.2, -0.25, -0.85, 0.06, -1.52, -0.16, -0.72]);
  polygon(c, '#fff', alpha * 0.84, [0.06, -1.52, 0.34, -0.67, 0.12, -0.85]);
  c.restore();
}
function feather(c, { polygon, taper }, x, y, s, angle, tone, a) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s, s);
  polygon(
    c,
    tone,
    a,
    [
      0, 0, -0.25, -0.19, -0.4, -0.65, -0.25, -0.54, -0.38, -0.72, -0.47, -1.34, -0.25, -1.94, 0.09, -1.33,
      0.17, -0.82, 0.09, -0.75, 0.16, -0.75, 0.14, -0.46,
    ],
  );
  taper(c, 0, 0.26, -0.25, -1.88, -0.12, 0.071, light, a);
  polygon(c, light, a * 0.53, [-0.1, -0.54, -0.23, -1.81, 0.065, -1.28, 0.135, -0.84]);
  c.restore();
}

function fork({ c, t, ground, source, targets, tilt }, tools) {
  const { glow, star, out, fade, bolt, stroke } = tools;
  const list = targets.length ? targets.slice(0, 3) : [[0, 0]];
  const a = fade(t, 0.56),
    beat = 0.73 + 0.27 * cos(29 * t);
  const junction = [list[0][0] * 0.4, list[0][1] * tilt * 0.4 - 2.56];
  if (!ground) {
    bolt(c, ...source, ...junction, 0.122, a * beat, Math.floor(t * 8), gold, true);
    star(c, ...junction, 0.72 * beat, gold, a);
  }
  list.forEach(([x, z], i) => {
    const n = t - i * 0.046;
    if (n < 0) return;
    const power = fade(n, 0.47, 0.89),
      flash = fade(n, 0.07, 0.27);
    if (ground) {
      glow(c, x, z, 1.55, 1.55, ember, power);
      for (let j = 0; j < 3; j++) {
        const u = t * 4 + (j * tau) / 3;
        c.beginPath();
        c.arc(x, z, 1.23 * out(n * 5), u, u + 1.51);
        stroke(c, light, power, 0.05);
      }
      return;
    }
    const y = z * tilt - 0.93;
    bolt(c, ...junction, x, y, 0.084, power * beat, Math.floor(n * 9) + 6 * i, air, true);
    bolt(c, x - 0.38, y - 3.21, x, y, 0.071, power * 0.72, Math.floor(n * 7) + 2, gold);
    star(c, x, y, 0.34 + 0.61 * flash, gold, power);
    for (let j = 0; j < 6; j++) {
      const b = (j * tau) / 6 + i,
        dist = out(n * 4) * (1.28 + 0.34 * sin(j * 4));
      const dx = cos(b) * dist,
        dy = sin(b) * dist;
      tools.taper(c, x + 0.19 * dx, y + 0.19 * dy, x + dx, y + dy, 0.18, 0.074, gold, flash);
    }
  });
}

function gust({ c, t, r, ground }, tools) {
  const { out, fade, taper, glow, noise } = tools;
  const spread = out(t * 3.4),
    a = fade(t, 0.52),
    turn = t * 8;
  if (ground) {
    glow(c, 0, 0, r, r, '#138abb', a * 0.6);
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      const angle = (i * tau) / 7 - turn;
      for (let j = 0; j <= 15; j++) {
        const p = j / 15,
          span = r * (0.18 + 0.8 * p) * spread;
        c.lineTo(span * cos(angle + p * 1.8), span * sin(angle + p * 1.8));
      }
      tools.stroke(c, air, a * 0.81, 0.051);
    }
    return;
  }
  element(c, 'squall', 0, -1.25, 5.41, 4.72, a * 0.62);
  // The outer feathers unfurl in sequence, then break free in the updraft.
  for (const sign of sides) {
    c.save();
    c.scale(sign, 1);
    c.translate(0.51, -1.13);
    c.rotate(0.55 - 0.69 * spread + 0.19 * sin(t * 8));
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const open = out(t * 4 - 0.27 * u);
      const x = (1 + 0.39 * u) * open,
        y = -0.93 + 0.88 * u - 0.53 * spread;
      const angle = 0.53 + u * 1.28;
      feather(c, tools, x, y, (1.14 - 0.51 * u) * open, angle, i % 2 ? air : '#44d5ff', a * 0.87);
    }
    taper(c, -0.25, 0.13, 1.73, -1.7, -0.71, 0.26, air, a);
    taper(c, -0.25, 0.13, 1.73, -1.7, -0.68, 0.091, light, a);
    c.restore();
  }
  for (let i = 0; i < 16; i++) {
    const u = (noise(i) + t * 1.19) % 1,
      dist = 1.36 + 1.39 * u,
      b = turn * 1.13 + i * 2.4;
    const x = cos(b) * dist,
      y = sin(b) * dist * 0.42 - u * 3.96;
    const alpha = a * sin(PI * u);
    feather(c, tools, x, y, 0.19 + 0.15 * noise(i + 2), b + 1, air, alpha);
    taper(
      c,
      x,
      y,
      cos(b - 0.78) * dist,
      sin(b - 0.78) * dist * 0.42 - u * 3.96 + 0.61,
      0.22,
      0.07,
      air,
      alpha,
    );
  }
}

// Trails stretch from the hero's actual take-off coordinates to the landing.
// Golden Dive ends with raking claws. Glacier Dive leaves a crown of ice.
function dive({ c, t, r, source, tilt, ground }, tools, frozen) {
  const { taper, out, fade, sat, glow, star, noise } = tools;
  const a = fade(t, 0.42),
    reach = out(t * 4.3),
    tone = frozen ? ice : gold,
    edge = frozen ? blue : ember;
  if (ground) {
    glow(c, 0, 0, r, r, edge, a * 0.81);
    if (!frozen) {
      c.save();
      c.rotate(-0.68);
      for (let i = -1; i <= 1; i++) {
        const x = i * 0.73;
        const z = 2.98 - 0.66 * Math.abs(i),
          y = -z + 2 * z * out(t * 5);
        taper(c, x, -z, x - 0.75, y, 0.69, 0.77, '#562011', a);
        taper(c, x, -z, x - 0.75, y, 0.69, 0.51, ember, a);
        taper(c, x, -z, x - 0.75, y, 0.66, 0.21, light, a);
      }
      c.restore();
    } else {
      for (let i = 0; i < 12; i++) {
        const b = (i * tau) / 12;
        tools.bolt(c, 0, 0, cos(b) * reach * r, sin(b) * reach * r, 0.034, a, i, ice);
      }
    }
    return;
  }
  const [sx, sy] = source;
  const length = Math.max(0.5, Math.hypot(sx, sy + 1));
  const nx = -(sy + 1) / length,
    ny = sx / length;
  const trail = fade(t, 0.21, 0.65);
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const shift = s * (0.4 + 0.37 * i);
      const x = sx + nx * shift,
        y = sy + ny * shift;
      if (frozen) {
        // High arcs leave a split wake of ice around the actual dash path.
        const lift = 1.3 + 0.58 * i;
        c.beginPath();
        for (let j = 0; j <= 14; j++) {
          const q = j / 14;
          const cross = shift * Math.sin(q * PI);
          c.lineTo(x * (1 - q) + nx * cross, y * (1 - q) - q + ny * cross - lift * 4 * q * (1 - q));
        }
        tools.stroke(c, blue, 0.3 * trail, 0.29);
        tools.stroke(c, ice, 0.85 * trail, 0.069);
        const q = sat(t * 1.27 + i * 0.08);
        const cross = shift * Math.sin(q * PI);
        crystal(
          c,
          tools,
          x * (1 - q) + nx * cross,
          y * (1 - q) - q + ny * cross - lift * 4 * q * (1 - q),
          0.31,
          Math.atan2(-sx, sy + 1 + lift * (1 - 2 * q)),
          trail,
        );
        continue;
      }
      const bow = shift * 0.43;
      taper(c, x, y, 0.4 * shift * nx, -1 + 0.4 * shift * ny, bow, 0.31, edge, 0.66 * trail);
      taper(c, x, y, 0.4 * shift * nx, -1 + 0.4 * shift * ny, bow, 0.094, tone, trail);
      const u = sat(0.74 * t + i * 0.116);
      const h = sin(PI * u) * bow * 0.5;
      const xp = x * (1 - u) + nx * h,
        yp = y * (1 - u) - u + ny * h;
      const heading = Math.atan2(-sx, sy + 1);
      feather(c, tools, xp, yp, 0.33, heading, gold, trail);
    }
  }
  star(c, 0, -0.62, 1.25 * fade(t, 0.22, 0.61), tone, a);
  for (let i = 0; i < 16; i++) {
    const b = (i * tau) / 16,
      u = out(t * 4 - (i % 3) * 0.15),
      d = r * u * (0.62 + 0.33 * noise(i));
    const x = cos(b) * d,
      y = sin(b) * d * tilt;
    if (frozen) {
      const h = (0.48 + noise(i + 9) * 0.86) * u * fade(t, 0.68);
      crystal(c, tools, x, y, h, cos(b) * 0.65, a);
      star(c, x + 0.83 * cos(b) * h, y - 1.13 * h, 0.17, ice, a);
    } else {
      const high = (2.41 + noise(i) * 1.7) * 4 * t * (1 - t);
      feather(c, tools, x, y - high, 0.23 + 0.19 * noise(i), b + 6 * t, gold, a);
    }
  }
}

function twister({ c, t, r, tilt, ground, targets }, tools) {
  if (!ground)
    element(c, 'dust', 0, -2.36, 7.19, 6.17, tools.out(t * 5) * tools.fade(t, 0.61), 0.087 * sin(t * 10));
  const { out, fade, glow, stroke, noise, taper } = tools;
  const a = fade(t, 0.69),
    spin = -t * 17,
    rise = out(t * 4),
    h = 5 * rise * (0.62 + 0.38 * a);
  if (ground) {
    glow(c, 0, 0, r, r, '#10234f', a * 0.75);
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      for (let j = 0; j <= 20; j++) {
        const u = j / 20,
          d = r * (0.13 + 0.89 * u) * rise,
          b = (i * tau) / 8 + spin * 0.53 + u * 1.97;
        c.lineTo(cos(b) * d, sin(b) * d);
      }
      stroke(c, air, a * 0.65, 0.062);
    }
    return;
  }
  for (const [x, z] of targets) {
    taper(c, x, z * tilt - 0.7, 0, -0.54, 1.09, 0.22, air, fade(t, 0.17, 0.5));
  }
  // The funnel fills from its base. A tilted lip and the rotating dark/light
  // pairs make the direction of the pull legible against bright terrain.
  glow(c, 0, -h * 0.53, r * 0.57, h * 0.78, '#326ac5', a * 0.83);
  for (let j = 0; j < 7; j++) {
    const u = j / 6,
      rad = (0.55 + 0.52 * u + 1.74 * u * u) * rise;
    const x = 0.42 * u * sin(spin * 0.4 + 2 * u);
    const y = -h * u;
    const b = spin + j * 0.6;
    c.beginPath();
    c.ellipse(x, y, rad, rad * 0.27, 0.14 * sin(4 * u + t * 5), b, b + 4.4);
    stroke(c, '#2656a5', a * 0.51, 0.38);
    stroke(c, air, a * 0.61, 0.23);
    stroke(c, light, a * 0.88, 0.054);
    c.beginPath();
    c.ellipse(x, y - 0.35, rad * 0.92, rad * 0.26, 0.12, b + 3.34, b + 5.49);
    stroke(c, gold, a * 0.88, 0.053);
  }
  for (let i = 0; i < 42; i++) {
    const u = (noise(i) + t * (0.93 + 0.42 * noise(i + 13))) % 1;
    const b = i * 2.4 + spin * 0.92,
      d = (1.3 + 1.98 * u * u) * rise;
    const x = cos(b) * d,
      y = sin(b) * d * 0.35 - u * h;
    const show = a * sin(u * PI);
    if (i % 3 === 0) feather(c, tools, x, y, 0.27, b + 1.09, gold, show);
    else
      taper(c, x, y, d * cos(b + 0.57), d * sin(b + 0.57) * 0.35 - u * h - 0.66, -0.21, 0.089, ice, show);
  }
}

function flake(c, r, rotation, a, stroke) {
  c.save();
  c.rotate(rotation);
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6 + 0.15 * sin(i * 7));
    const span = r * (0.81 + 0.16 * cos(i * 23));
    c.moveTo(0, 0);
    for (let j = 1; j < 7; j++) {
      const d = (span * j) / 6,
        h = 0.035 * span * sin(i * 7 + j * 17);
      c.lineTo(d, h);
      if (j === 3 || j === 5) {
        const side = j === 3 ? -1 : 1;
        c.lineTo(d + 0.06 * span, h + side * 0.11 * span);
        c.lineTo(d + 0.18 * span, h + side * 0.14 * span);
        c.moveTo(d, h);
      }
    }
  }
  stroke(c, blue, a * 0.32, 0.085);
  stroke(c, ice, a * 0.58, 0.029);
  c.restore();
}

function breath({ c, t, r, tilt, source, ground, targets }, tools) {
  const { out, fade, stroke, glow, taper, noise, sat } = tools;
  const a = fade(t, 0.53);
  if (ground) {
    glow(c, 0, 0, r, r, blue, a * 0.72);
    flake(c, r * out(t * 4), 0.37, a * 0.84, stroke);
    for (const [x, z] of targets) glow(c, x, z, 1.17, 1.17, ice, a * 0.6);
    return;
  }
  const [x, y] = source;
  const b = Math.atan2(-0.49 - y, -x);
  const distance = Math.max(1, Math.hypot(x, y + 0.49));
  c.save();
  c.translate(x, y);
  c.rotate(b);
  const size = r * 0.68;
  const end = distance * out(t * 8);
  const stream = fade(t, 0.47, 0.78);
  glow(c, 0, 0, 0.78, 0.78, ice, stream);
  element(c, 'frost', end * 0.47, 0, end * 1.24, 4.1 + 0.51 * sin(t * 15), stream * 0.71);
  shower(c, end, 0, 2.41, t * 1.54, ice, a, 19);
  for (let i = -4; i <= 4; i += 2) {
    const width = (size * i) / 4;
    taper(c, 0, 0, end, width, 0.18 * sin(17 * t + i), 0.54, blue, 0.24 * stream);
    taper(c, 0, 0, end, width, 0.17 * sin(17 * t + i), 0.069, ice, 0.62 * stream);
  }
  for (let i = 0; i < 46; i++) {
    const u = (noise(i) + t * (1.7 + noise(i))) % 1;
    const d = u * distance;
    const offset = (noise(2 * i) - 0.5) * size * 2.23 * u + 0.12 * sin(17 * t + i);
    const alpha = sin(PI * u) * stream * 0.68;
    if (i % 4 === 0) crystal(c, tools, d, offset, 0.29, PI / 2, alpha);
    else glow(c, d, offset, 0.74 + u, 0.19 + 0.45 * u, ice, alpha * 0.74);
  }
  c.restore();
  const affected = targets.length ? targets : [[0, 0]];
  affected.forEach(([x, z], i) => {
    const height = (1.29 + 0.36 * sin(i)) * out((t - 0.08) * 5) * fade(t, 0.76);
    for (const sign of sides)
      crystal(c, tools, x + sign * 0.33, z * tilt, height * 0.41, sign * 0.29, a * 0.73);
    tools.star(c, x, z * tilt - height, 0.3, ice, a * sat(t * 9));
  });
}

function scales({ c, t, ground }, tools) {
  const { out, fade, stroke, glow, polygon, star } = tools;
  const a = fade(t, 0.68),
    expansion = out(t * 3.7);
  if (ground) {
    flake(c, 2.62 * expansion, t * 0.39, a, stroke);
    c.beginPath();
    c.arc(0, 0, 2.08 * expansion, 0, tau);
    stroke(c, ice, a, 0.07);
    return;
  }
  // Faceted scales spiral up in offset rows. Front faces are translucent so
  // the ice dragon stays visible through its shield.
  glow(c, 0, -1.23, 2.58, 2.58, blue, 0.46 * a);
  for (const near of [false, true])
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 10; i++) {
        const b = t * 2.7 + ((i + j * 0.5) * tau) / 10;
        const front = sin(b);
        if (front > 0 !== near) continue;
        const d = (1.81 - 0.17 * (j - 1) ** 2) * expansion;
        const x = cos(b) * d,
          y = -0.37 - j * 0.77 * expansion + front * 0.65 - 0.23 * expansion;
        const w = 0.59 * Math.max(0.09, Math.abs(front)) * expansion,
          h = 0.67 * out((t - j * 0.059) * 4);
        const alpha = a * (near ? 0.54 : 0.26) * out((t - j * 0.059) * 4);
        const face = [
          x,
          y - h,
          x + w,
          y - 0.53 * h,
          x + w * 0.73,
          y + 0.34 * h,
          x,
          y + h,
          x - w * 0.73,
          y + 0.34 * h,
          x - w,
          y - 0.53 * h,
        ];
        polygon(c, blue, 0.76 * alpha, face);
        polygon(c, ice, alpha * 0.81, [
          x,
          y - h,
          x - w,
          y - 0.53 * h,
          x - w * 0.73,
          y + 0.34 * h,
          x,
          y + h,
        ]);
        stroke(c, ice, alpha, 0.031);
        if (i % 3 === 0 && near) star(c, x, y - h, 0.144, light, alpha * 1.7);
      }
}

function comet({ c, t, ground, tilt, r, physical }, tools) {
  const { out, sat, fade, star, glow, taper, noise } = tools;
  const u = sat((t - 0.19) / 0.81);
  const a = fade(u, 0.64),
    reach = out(u * 3.41);
  if (ground) {
    glow(c, 0, 0, r, r, navy, a * 0.83);
    flake(c, r * (1 - 0.64 * sat(t * 5)), 0, fade(t, 0.15, 0.28), tools.stroke);
    for (let i = 0; i < 12; i++) {
      const b = (tau * i) / 12;
      tools.bolt(c, 0, 0, cos(b) * r * reach, sin(b) * r * reach, 0.075, a, 21 + i, ice, true);
    }
    return;
  }
  if (t < 0.32) {
    const k = 1 - sat(t / 0.19) ** 2;
    const x = 4.35 * k,
      y = -7.21 * k - 0.24,
      alpha = fade(t, 0.19, 0.32);
    for (let i = -2; i <= 2; i++) {
      taper(
        c,
        x,
        y,
        x + 4.75 + i * 0.8,
        y - 8,
        0.46 * i,
        physical ? 0.41 : 0.89,
        i % 2 ? blue : ice,
        alpha * 0.59,
      );
    }
    glow(c, x, y, 2.1, 2.1, ice, alpha * (physical ? 0.48 : 1));
    if (!physical) crystal(c, tools, x + 1.27, y - 2.13, 1.88, -2.63, alpha);
    star(c, x, y, 0.89, light, alpha);
  }
  if (!u) return;
  element(c, 'shatter', 0, -0.38, r * reach * 2.31, r * reach * 1.6, a * 0.93, u * 0.44);
  const flash = fade(u, 0.09, 0.37);
  star(c, 0, -0.37, r * 0.66 * flash, ice, flash);
  for (let i = 0; i < 18; i++) {
    const b = (i * tau) / 18;
    const d = r * (0.58 + 0.31 * noise(i)) * reach;
    const h = out((u - 0.06 * noise(i)) * 6) * fade(u, 0.59) * (1.31 + noise(i) * 1.31);
    if (i % 2 === 0)
      element(
        c,
        'spires',
        cos(b) * d,
        sin(b) * d * tilt - h * 0.38,
        2.68,
        h * 1.54,
        a * (sin(b) > 0 ? 0.54 : 0.85),
        0.56 * cos(b),
      );
  }
  for (let i = 0; i < (physical ? 9 : 23); i++) {
    const v = sat(u * (1.04 + noise(i) * 0.71));
    const angle = i * 2.4,
      d = r * (0.24 + 0.86 * noise(i)) * out(v);
    const x = cos(angle) * d,
      y = sin(angle) * d * tilt - (2 + 4 * noise(i + 33)) * 4 * v * (1 - v);
    const alpha = sin(PI * v) * a;
    if (i % 3) crystal(c, tools, x, y, 0.16 + 0.31 * noise(i + 1), angle + 8 * v, alpha);
    else star(c, x, y, 0.25, ice, alpha);
  }
}

export function flightFX(p, key, tools) {
  switch (key) {
    case 'fork':
      return fork(p, tools);
    case 'gust':
      return gust(p, tools);
    case 'talon':
      return dive(p, tools, false);
    case 'twister':
      return twister(p, tools);
    case 'breath':
      return breath(p, tools);
    case 'scales':
      return scales(p, tools);
    case 'swoop':
      return dive(p, tools, true);
    case 'hailstone':
      return comet(p, tools);
  }
}
