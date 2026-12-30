import { light, shower } from './spell-light.js';
// The world-space layer marks the affected ground. The camera-facing layer
// uses the same anchors so the figures and particles stay on the cast site.
const { sin, cos, PI } = Math,
  tau = 2 * PI;
const snow = '#efffff',
  sky = '#74ebff',
  amber = '#ffdf72',
  mint = '#83ffba';
const sides = [-1, 1];
function wave(c, x, y, r, flat, width, alpha, color, { stroke }) {
  if (r < 0.02 || alpha < 0.01) return;
  c.beginPath();
  c.ellipse(x, y, r, r * flat, 0, 0, tau);
  stroke(c, color, 0.24 * alpha, width * 4);
  stroke(c, color, alpha, width);
  stroke(c, snow, 0.8 * alpha, width * 0.3);
}

function gem(c, x, y, w, h, color, a, { polygon }) {
  polygon(c, color, a, [x - w, y, x, y - h, x + w, y, x, y + h]);
  polygon(c, '#133868', a * 0.58, [x - w, y, x, y + h, x, y - h]);
  polygon(c, snow, a, [x - w, y, x, y - h, x + w, y, x, y - h * 0.53]);
}

function petals(c, x, y, r, n, angle, a, pink, { taper, star }) {
  for (let i = 0; i < n; i++) {
    const u = (i * tau) / n + angle;
    const tx = x + cos(u) * r,
      ty = y + sin(u) * r;
    taper(c, x, y, tx, ty, 0.07 * r, 0.48 * r, pink ? '#dd3c89' : '#238a5c', a);
    taper(c, x, y, tx, ty, 0.16 * r, 0.33 * r, pink ? '#ff9dcc' : '#adff70', a);
    taper(c, x, y, tx, ty, 0.09 * r, 0.058 * r, '#fff8b5', a);
  }
  star(c, x, y, r * 0.27, amber, a);
}

// Seedlings emerge at the same three offsets used by the summon.
function grove(p, key, k, a) {
  const { c, t, r, ground, targets, tilt } = p;
  const { taper, glow, star, noise, out, fade, stroke, polygon } = k;
  const seeds = key === 'saplings',
    bind = key === 'roots',
    bloom = key === 'bloom';
  if (ground) {
    const reach = r * out(2.3 * t);
    glow(c, 0, 0, r * 1.2, r * 1.2, bind ? '#43550e' : '#13d85e', 0.63 * a);
    if (bind) {
      for (let i = 0; i < 9; i++) {
        const d = reach * (0.8 + 0.25 * noise(i)),
          v = d * (0.12 + noise(i + 13) * 0.26);
        c.save();
        c.rotate((i * tau) / 9);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(0.65 * d, -v, 0.58 * d, v, d, 0);
        stroke(c, '#382216', a, 0.24);
        stroke(c, '#c6e747', a, 0.063);
        for (const side of sides)
          taper(c, d * 0.78, 0.21 * v, d * 0.97, side * 0.55, side * 0.28, 0.15, '#efff8b', a);
        c.restore();
      }
    } else if (bloom) {
      light(c, 'leaves', 0, 0, 1.8 * reach, 1.8 * reach, a, 1.48 - t * 1.32);
      shower(c, 0, 0, reach, t, amber, a, 37, 0);
      wave(c, 0, 0, r * out(1.32 * t), 1, 0.08, a, amber, k);
    } else if (seeds) {
      for (let i = 0; i < 3; i++) {
        const u = (i * tau) / 3,
          v = u + tau / 3;
        taper(c, 1.6 * cos(u), 1.6 * sin(u), 1.6 * cos(v), 1.6 * sin(v), -0.55, 0.12, amber, a);
        wave(c, 1.6 * cos(u), 1.6 * sin(u), 1.05 * out(t * 6), 1, 0.085, a, mint, k);
      }
    } else {
      // Offset growth rings mark the reach of Heartwood.
      for (let i = 0; i < 4; i++) {
        const b = reach * (0.52 + 0.16 * i);
        c.beginPath();
        for (let j = 0; j <= 60; j++) {
          const u = (j * tau) / 60,
            d = b * (1 + 0.032 * sin(u * 5 + i) + 0.019 * cos(u * 9 + i));
          c.lineTo(cos(u) * d, sin(u) * d);
        }
        stroke(c, '#64340f', 0.54 * a, 0.14);
        stroke(c, amber, 0.83 * a, 0.06);
      }
    }
    return;
  }
  if (bloom) {
    for (let i = 0; i < 22; i++) {
      const phase = (t * 1.15 + noise(i + 11)) % 1,
        u = t * 2.1 + 2.4 * i,
        d = r * (0.15 + 0.79 * noise(i + 50)) * out(t * 3);
      const x = cos(u) * d,
        y = sin(u) * d * tilt - phase * 2.5;
      const size = (0.28 + noise(i) * 0.4) * sin(phase * PI);
      if (i % 3 === 0) petals(c, x, y, size, 5, u, a, true, k);
      else {
        taper(
          c,
          x,
          y,
          x + size * cos(t * 7 + i),
          y - size,
          0.14,
          0.29,
          i % 2 ? amber : '#ffd8f5',
          a * sin(phase * PI),
        );
        if (i % 4 === 0) star(c, x, y, 0.14, amber, a);
      }
    }
    for (const [x, z] of targets) {
      const y = z * tilt - 1.6 - 1.2 * out(t * 3);
      glow(c, x, y, 0.95, 0.92, '#ffcb55', a * 0.75);
      petals(c, x, y, 0.73 * out(t * 4), 6, t * 1.9, a, true, k);
    }
    return;
  }
  const anchors = seeds
    ? Array.from({ length: 3 }, (_, i) => [cos((i * tau) / 3) * 1.6, sin((i * tau) / 3) * 1.6])
    : targets.length
      ? targets
      : [[0, 0]];
  for (const [i, [x, z]] of anchors.entries()) {
    const u = out(5 * t - 0.36 * noise(i + 8)),
      h = u * (seeds ? 2.7 : bind ? 1.82 : 2.05);
    c.save();
    c.translate(x, z * tilt);
    if (bind || seeds) {
      for (const side of sides) {
        const dx = side * (seeds ? 1.03 : 0.21 + 0.2 * sin(6 * t + i)),
          dy = -h * (side === 1 ? 0.88 : 1.05) + 0.14 * sin(11 * t + side + i);
        c.beginPath();
        c.moveTo(side * (seeds ? 0.28 : 1.2), 0.22);
        c.bezierCurveTo(-side * 0.5, -0.12, side * 1.8, -h * 0.67, dx, dy);
        stroke(c, '#342414', a, 0.3);
        stroke(c, seeds ? '#72a43f' : '#ae7339', a, 0.21);
        stroke(c, '#f8ff96', 0.86 * a, 0.056);
        if (seeds) petals(c, dx, dy, 0.73 * u, 5, side * (t + 0.18), a, false, k);
        else
          for (let j = 0; j < 3; j++) {
            const y = -h * (0.18 + j * 0.24),
              tip = side * (j === 1 ? 1.19 : 0.72);
            polygon(c, '#ecff7b', a, [side * 0.65, y, tip, y - 0.51 * u, side * 0.53, y - 0.17]);
          }
      }
      if (seeds) {
        const height = 3.8 * out(t * 2.8) + 0.28 * sin(8 * t + i);
        glow(c, 0, -height, 0.95, 1.3, '#91ff62', a);
        gem(c, 0, -height, 0.23, 0.55, '#baff67', a, k);
        star(c, 0, -height, 0.28, snow, a);
      } else {
        for (let j = 0; j < 2; j++) {
          const y = -h * (0.38 + j * 0.26);
          taper(c, -0.85, y - 0.23, 0.87, y + 0.16, 0.65, 0.22, '#365924', a);
          taper(c, -0.85, y - 0.23, 0.87, y + 0.16, 0.64, 0.087, '#eafa52', a);
        }
      }
    } else {
      glow(c, 0, -1, 1.65, 1.85, '#8bff63', a * 0.7);
      for (let j = -2; j <= 2; j++) {
        const angle = j * 0.64 + sin(t * 6) * 0.17;
        const px = sin(angle) * 1.04,
          y = cos(angle) * 0.56;
        const w = 0.32 * cos(angle * 0.8),
          height = h * (1 - Math.abs(j) * 0.13);
        const top = y - height;
        polygon(c, '#4c3019', a * 0.83, [
          px - w,
          y,
          px - w * 0.89,
          top + 0.17,
          px,
          top - 0.2,
          px + w,
          top + 0.12,
          px + w * 0.68,
          y,
        ]);
        polygon(c, '#ac712e', a * 0.88, [
          px - w,
          y,
          px - w * 0.79,
          top + 0.19,
          px,
          top - 0.16,
          px + 0.04,
          y,
        ]);
        taper(c, px - w, y, px - 0.08, top, 0.13, 0.091, '#ffe578', a);
        taper(c, px + w * 0.4, top + 0.24, px, y, -0.12, 0.06, '#eead59', a);
        if (!j) {
          gem(c, px, y - height * 0.64, 0.21, 0.45, mint, a, k);
          star(c, px, y - height * 0.64, 0.24 + 0.11 * sin(t * 18), mint, a);
        }
      }
      for (const d of sides)
        taper(c, 0.82 * d, -h * 0.82, 1.28 * d, -h - 0.34, d * 0.21, 0.43, '#bdff68', a);
    }
    for (let j = 0; j < 5; j++) {
      const life = (noise(j + 17 * i) + t) % 1;
      const x = 1.27 * cos(j * 2.4 + t * 2.45);
      const y = 0.23 * sin(j * 2.4 + t * 2.45) - 2.85 * life;
      const b = sin(PI * life) * a;
      taper(c, x, y, x + 0.22 * sin(16 * t + j), y - 0.32, 0.13, 0.17, j % 2 ? amber : mint, b);
      if (j === 0) star(c, x, y, 0.14, mint, b);
    }
    c.restore();
  }
}

function moonWolf(c, h, mirror, chorus, a, { glow }) {
  c.save();
  c.scale(mirror, 1);
  c.rotate(-0.42 * h);
  light(c, 'wolf', 0, -0.12, 4.72, 4.21 + h * 0.47, a * (chorus ? 0.82 : 1));
  glow(c, 0, -0.34, 2.23, 1.98, '#43b3ff', a * 0.51);
  c.restore();
}
function pack(p, key, k, a) {
  const { c, t, r, ground, tilt, targets, source } = p;
  const { taper, glow, star, noise, out, fade, stroke, polygon, bolt, sat } = k;
  const fang = key === 'stormfang',
    howl = key === 'howl',
    totem = key === 'totem';
  if (fang) {
    if (ground) {
      for (const sign of sides) {
        for (let i = 0; i < 3; i++) {
          const x = (i - 1) * 0.78;
          const reach = (i === 1 ? r : r * 0.86) * out(t * 7);
          taper(
            c,
            x - sign * reach * 0.8,
            -reach,
            x + sign * reach * 0.8,
            reach,
            -0.55 * sign,
            0.46,
            '#153665',
            0.78 * a,
          );
          taper(
            c,
            x - sign * reach * 0.8,
            -reach,
            x + sign * reach * 0.8,
            reach,
            -0.51 * sign,
            0.16,
            sky,
            a,
          );
        }
      }
      return;
    }
    const flicker = 0.5 + 0.5 * sin(t * 87);
    bolt(c, ...source, 0, -0.61, 0.115, a * fade(t, 0.34, 0.62), Math.floor(t * 14), sky, true);
    for (let i = 0; i < 2; i++) {
      const u = sat(t * 1.78 - i * 0.52);
      if (!u || u >= 1) continue;
      const power = a * fade(u, 0.45),
        h = 4 * (1 - out(u * 2.7));
      for (const sign of sides) {
        const x = sign * (1.31 + 0.16 * i);
        const y = -2.2 - h;
        glow(c, x, y + 0.7, 0.72, 1.7, sky, power);
        light(c, 'thunder', x * 0.72, y, 2.86, 5.18, power, sign * 0.37);
        taper(c, x, y - 0.37, x * 0.45, y + 2.2, -sign * 0.42, 0.15, snow, power);
        if (u > 0.22) {
          star(c, x * 0.45, -0.25, 0.64, sky, power);
          for (const [tx, tz] of targets)
            bolt(
              c,
              x * 0.45,
              -0.22,
              tx,
              tz * tilt - 1,
              0.058,
              power * (0.6 + flicker * 0.4),
              tx + Math.floor(t * 13),
              sky,
            );
        }
      }
    }
    return;
  }
  if (ground) {
    if (howl) {
      for (let j = 0; j < 3; j++) {
        const u = sat(t * 1.63 - j * 0.3);
        wave(c, 0, 0, r * out(u), 1, 0.13, a * fade(u, 0.62), sky, k);
      }
    } else if (totem) {
      const reach = r * out(t * 2);
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((tau * i) / 8);
        const b = reach * 0.82;
        taper(c, 0, 0.9, 0, b, 0.4, 0.14, mint, a);
        gem(c, 0, b, 0.25, 0.68, amber, a, k);
        c.restore();
      }
      wave(c, 0, 0, reach * 0.98, 1, 0.061, a, mint, k);
    } else {
      c.save();
      c.rotate(-t * 4.65);
      for (const d of sides) {
        taper(c, -d * r, 0, d * r, 0, 1.76 * r, 0.56, '#4cbaf5', a);
        taper(c, -d * r, 0, d * r, 0, 1.81 * r, 0.08, snow, a);
        star(c, d * r, 0, 0.42, snow, a);
      }
      c.restore();
    }
    return;
  }
  if (totem) {
    // A carved, feathered spirit pole rises behind the first healing wave.
    const lift = out(t * 4);
    c.save();
    c.translate(0, -1.55 * lift);
    c.scale(0.9, lift);
    const facet = (tone, points, light = 1) => polygon(c, tone, light * a, points);
    glow(c, 0, -2, 2.1, 2.65, '#53f1b3', a * 0.6);
    facet('#512a22', [-0.4, 1.42, -0.51, -2.8, 0, -3.5, 0.51, -2.8, 0.4, 1.42]);
    for (const sign of sides) {
      c.save();
      c.scale(sign, 1);
      facet('#b56930', [0, -3.47, 0.54, -2.9, 0.34, 1, 0.13, -2.06]);
      for (let j = 0; j < 4; j++) {
        const x = 0.76 + 0.39 * j,
          y = -2.13 - 0.18 * j;
        const h = (1.48 - 0.18 * j) * (0.92 + 0.09 * sin(8 * t + j));
        taper(c, x, y, x + 0.31, y + h, 0.18, 0.48, j % 2 ? '#177998' : '#267363', a);
        taper(c, x, y, x + 0.31, y + h, 0.18, 0.084, mint, a);
        facet(amber, [x - 0.21, y + 0.11, x + 0.26, y - 0.05, x + 0.14, y + 0.27]);
      }
      facet('#ed9943', [0.05, -1.86, 0.64, -2.5, 2.67, -3.09, 2.37, -2.55, 0.43, -1.68]);
      facet('#ffe28c', [0.05, -1.86, 0.64, -2.5, 2.67, -3.09, 0.72, -2.26]);
      facet('#48231a', [0, -2.17, 0.91, -2.43, 0.72, -1.25, 0, -0.73]);
      facet(amber, [0.06, -2.11, 0.87, -2.45, 0.26, -1.81]);
      taper(c, 0.12, -1.63, 0.69, -1.88, 0.08, 0.18, mint, a);
      star(c, 0.39, -1.72, 0.22, mint, a);
      c.restore();
    }
    gem(c, 0, -3.2, 0.32, 0.68, mint, a, k);
    gem(c, 0, -0.44, 0.27, 0.53, amber, a, k);
    star(c, 0, -3.26, 0.56, mint, a);
    c.restore();
    for (const [x, z] of targets) {
      const y = z * tilt - 1.2;
      taper(c, 0, -3.1, x, y, -0.84, 0.09, mint, a);
      star(c, x, y, 0.36, mint, a);
    }
    return;
  }
  const swell = out(t * 4.3),
    note = 0.5 - 0.5 * cos(t * 4 * PI);
  if (howl) {
    for (const sign of sides) {
      c.save();
      c.translate(sign * 1.42 * swell, -2.83 * swell - 0.44 * note);
      c.scale(0.84 * swell, 0.84 * swell);
      moonWolf(c, note, sign, true, 0.82 * a, k);
      c.restore();
    }
    for (let j = 0; j < 4; j++) {
      const u = sat(t * 2 - j * 0.33);
      if (u <= 0 || u >= 1) continue;
      for (const sign of sides) {
        c.beginPath();
        c.arc(
          2.57 * sign,
          -3.54,
          0.22 + 1.75 * u,
          sign > 0 ? -1.58 : PI - 0.33,
          sign > 0 ? 0.33 : PI + 1.58,
        );
        stroke(c, sky, a * fade(u, 0.6), 0.13);
      }
    }
  } else {
    const width = 0.7 + 0.28 * swell - 0.5 * out((t - 0.64) * 3);
    c.save();
    c.translate(0, -3.07 * swell + 1.85 * out((t - 0.63) * 3));
    c.scale(width, width);
    moonWolf(c, swell, 1, false, 0.94 * a, k);
    c.restore();
    for (let j = 0; j < 9; j++) {
      const u = (t * 1.5 + j / 9) % 1,
        d = 2.44 * (1 - u);
      const x = d * cos(8 * u),
        y = sin(8 * u) * d * tilt - 2.65 * u;
      taper(c, x, y, 0.23 * cos(8 * u + 2), -2.8, d * 0.68, 0.18, sky, a * (1 - u));
      star(c, x, y, 0.18, sky, a);
    }
  }
}

function print(c, x, y, angle, size, a, { polygon, stroke }) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.beginPath();
  c.moveTo(-0.84, 0.62);
  c.bezierCurveTo(-1.18, 0.24, -0.55, -0.46, 0, -0.44);
  c.bezierCurveTo(0.64, -0.45, 1.17, 0.26, 0.81, 0.65);
  c.bezierCurveTo(0.48, 0.99, 0.35, 0.49, 0, 0.59);
  c.bezierCurveTo(-0.4, 0.47, -0.55, 0.96, -0.84, 0.62);
  c.fillStyle = '#164579';
  c.globalAlpha = 0.78 * a;
  c.fill();
  stroke(c, sky, a, 0.098);
  for (let i = -1.5; i <= 1.5; i++) {
    const x = i * 0.53,
      y = -0.96 + 0.14 * i * i;
    c.beginPath();
    c.ellipse(x, y, 0.18, 0.27, -0.18 * i, 0, tau);
    c.fillStyle = sky;
    c.globalAlpha = a;
    c.fill();
    polygon(c, snow, a, [x - 0.1, y - 0.29, x, y - 0.69, x + 0.09, y - 0.29]);
  }
  c.restore();
}

function challenge(c, t, a, { out, glow, stroke }) {
  // Three expanding pressure fronts mark the taunt; the bear's own
  // silhouette remains visible all the way through its roar.
  for (let j = 0; j < 3; j++) {
    const u = t * 1.91 - j * 0.21;
    if (u < 0 || u > 1) continue;
    const d = out(u) * 3.53;
    c.beginPath();
    c.ellipse(0, -1.41, d, d * 0.56, 0, 0, tau);
    stroke(c, sky, a * (1 - u), 0.114);
  }
  glow(c, 0, -1.29, 2.2, 1.46, sky, a * 0.45);
  light(c, 'shatter', 0, -1.14, 6.74 * out(t * 6), 5.26, a * 0.71, 0.37 * t);
  shower(c, 0, -1, 3.17, t, sky, a, 36);
}
function bear(p, key, k, a) {
  const { c, r, targets, source, t, tilt, ground } = p;
  const { glow, taper, star, noise, out, sat, fade, stroke, polygon } = k;
  const bash = key === 'paw',
    guard = key === 'snowguard',
    taunt = key === 'roar';
  const reach = r * out(3.6 * t);
  if (guard) {
    if (ground) {
      for (let i = 0; i < 6; i++) {
        c.rotate(PI / 3);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, reach);
        for (const sign of sides)
          for (let j = 0; j < 2; j++) {
            const d = reach * (0.31 + 0.3 * j);
            c.moveTo(0, d);
            c.lineTo(sign * 0.24 * reach, d + 0.18 * reach);
          }
        stroke(c, '#1d75a2', a * 0.84, 0.21);
        stroke(c, snow, a * 0.88, 0.047);
      }
      wave(c, 0, 0, reach, 1, 0.06, 0.74 * a, sky, k);
    } else {
      const group = targets.length ? targets : [[0, 0]];
      for (const [x, z] of group) {
        const height = out(t * 5),
          y = z * tilt;
        glow(c, x, y - 1, 1.5, 1.8, sky, a * 0.5);
        for (let j = -2; j <= 2; j++) {
          const fy = y + 0.62 - 0.14 * Math.abs(j);
          const h = (1.6 + 0.65 * Math.abs(j)) * height;
          const dx = 0.52 * j;
          if (Math.abs(j) === 2) light(c, 'spires', x + dx, fy - h * 0.26, 1.86, h, a * 0.79, j * 0.17);
          if (Math.abs(j) === 2) star(c, x + dx + 0.13 * j, fy - h, 0.22, snow, a);
        }
        gem(c, x, y - 1.05, 0.3, 0.54, sky, a, k);
      }
      for (let i = 0; i < 19; i++) {
        const life = (noise(i) + t) % 1;
        const x = (noise(23 + i) - 0.5) * r * 1.55 + 0.57 * sin(i + t * 7);
        const y = tilt * sin(23 * i) * r * 0.63 - 3.4 * (1 - life);
        star(c, x, y, 0.12 + 0.075 * noise(i + 8), snow, a * sin(life * PI));
      }
    }
    return;
  }
  if (taunt) {
    if (ground) {
      for (let j = 0; j < 3; j++) {
        const s = sat(1.78 * t - j * 0.4);
        wave(c, 0, 0, r * out(s), 1, 0.17, a * fade(s, 0.45), sky, k);
      }
      for (const [x, z] of targets) {
        const u = 1 - ((2 * t) % 1) * 0.71;
        const v = Math.atan2(z, x);
        taper(c, x, z, x * 0.16, z * 0.16, 0.48, 0.21, amber, a);
        const tipX = x * u,
          tipY = z * u;
        polygon(c, amber, a, [
          tipX,
          tipY,
          tipX + 0.78 * cos(v - 0.48),
          tipY + 0.78 * sin(v - 0.48),
          tipX + 0.78 * cos(v + 0.48),
          tipY + 0.78 * sin(v + 0.48),
        ]);
      }
    } else {
      challenge(c, t, a, k);
      for (const [x, z] of targets) {
        const y = z * tilt - 2.35 + 0.13 * cos(t * 18);
        taper(c, x, y - 1.17, x, y, 0.02, 0.21, amber, a);
        star(c, x, y, 0.2, amber, a);
      }
    }
    return;
  }
  if (bash) {
    if (ground) {
      print(c, 0, 0, 0.39, 2.31 * out(t * 8), a, k);
      for (let i = 0; i < 12; i++) {
        c.rotate(tau / 12);
        const x = 1.62,
          y = reach * (0.78 + 0.25 * noise(i));
        taper(c, x, 0, y, 0.53 * sin(i), 0.41, 0.22, '#133467', a);
        taper(c, x, 0, y, 0.53 * sin(i), 0.41, 0.055, sky, a);
      }
    } else {
      for (let j = 0; j < 4; j++) {
        const s = sat((t - 0.037 * j) * 2.3);
        const x = -3.8 + j * 0.71,
          y = -3 + j * 0.09;
        const dx = out(s * 1.6) * (4.7 - 0.11 * j),
          dy = out(s * 1.65) * 3.8;
        const alpha = a * fade(s, 0.48);
        taper(c, x, y, x + dx, y + dy, 1.87, 0.54, '#125699', alpha);
        taper(c, x, y, x + dx, y + dy, 1.66, 0.28, sky, alpha);
        taper(c, x, y, x + dx, y + dy, 1.53, 0.097, snow, alpha);
        star(c, x + dx, y + dy, 0.43, sky, alpha);
      }
    }
  } else {
    // The bear drives a wedge through the earth. Draw the gouges and tracks
    // along the real charge vector, with debris kicked out to either side.
    const dx = source[0],
      dz = (source[1] + 1.25) / tilt;
    const u = Math.atan2(-dz, -dx),
      length = Math.max(1.6, Math.hypot(dx, dz));
    const spread = out(5 * t),
      width = Math.min(2.8, r * 0.64);
    c.save();
    if (!ground) c.scale(1, tilt);
    c.rotate(u);
    if (ground) {
      for (const side of sides) {
        const w = side * width * spread;
        polygon(c, '#342537', a * 0.74, [-length, 0, -0.2, w * 0.55, 1.9, w, 1.15, w * 0.4, 2.9, w * 0.25]);
        taper(c, -length, 0, 2, w, side * 0.36, 0.18, '#ecaf60', a);
        taper(c, -length, 0, 2, w * 0.46, side * 0.23, 0.086, snow, a);
      }
      const steps = Math.min(7, Math.ceil(length / 1.6));
      for (let i = 0; i < steps; i++)
        print(c, -length * (1 - i / steps), (i % 2 ? 1 : -1) * 0.62, PI * 0.5, 0.55, a, k);
      print(c, 1.6, 0, PI * 0.5, 1.39 * spread, a, k);
    } else {
      for (const side of sides) {
        for (let i = 0; i < 4; i++) {
          const off = side * (i + 1) * 0.4;
          taper(c, -length, off, 2.8 * spread, off * 1.74, off * 0.38, 0.15, sky, a * 0.86);
        }
      }
    }
    c.restore();
    if (!ground)
      for (let i = 0; i < 32; i++) {
        const side = i % 2 ? 1 : -1;
        const f = sat(t * 1.47 - noise(i) * 0.34),
          v = noise(i + 15);
        const x = (v - 0.84) * length + spread * 2.2,
          z = (1.1 + noise(i + 63) * 2.45) * side * spread;
        const ox = x * cos(u) - z * sin(u),
          oy = (z * cos(u) + x * sin(u)) * tilt;
        const up = 4 * f * (1 - f) * (1.1 + 1.8 * noise(i + 91));
        const scale = (0.24 + 0.58 * noise(i + 88)) * (1 - 0.4 * f);
        glow(c, ox, oy, 0.72, 0.33, '#e5ba85', a * 0.6);
        c.save();
        c.translate(ox, oy - up);
        c.rotate(i + side * f * 5);
        c.scale(scale, scale);
        polygon(c, '#3e3340', a, [-0.55, -0.23, 0.25, -0.65, 0.68, 0, 0.14, 0.59, -0.39, 0.41]);
        polygon(c, '#ac8064', a, [-0.55, -0.23, 0.25, -0.65, 0.68, 0, 0.1, 0.07]);
        taper(c, -0.55, -0.23, 0.25, -0.65, 0, 0.12, snow, a);
        c.restore();
      }
    return;
  }
  if (!ground) {
    for (let i = 0; i < 23; i++) {
      const v = i * 2.4,
        d = (0.36 + 0.72 * noise(i)) * r * out(2 * t);
      const x = cos(v) * d,
        y = sin(v) * d * tilt - (1 + noise(i + 52) * 2.4) * 4 * t * (1 - t);
      gem(c, x, y, 0.06 + noise(3 + i) * 0.11, 0.16 + noise(33 + i) * 0.24, sky, a, k);
    }
  }
}

const effects = {
  roots: grove,
  bark: grove,
  saplings: grove,
  bloom: grove,
  stormfang: pack,
  wolfshape: pack,
  totem: pack,
  howl: pack,
  paw: bear,
  snowguard: bear,
  roar: bear,
  stampede: bear,
};
export function primalFX(p, key, tools) {
  const alpha = tools.out(p.t * 7) * tools.fade(p.t, 0.66);
  p.c.save();
  effects[key](p, key, tools, alpha);
  p.c.restore();
}
