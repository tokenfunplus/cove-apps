import { light, shower, stain, rim as boundary } from './spell-light.js';
// These cues use seconds from the spell's contact, including each delayed hit.
const { sin, cos, PI } = Math;
const tau = PI * 2;
const pearl = '#fffde5',
  amber = '#ff941b',
  sun = '#ffdb59',
  ice = '#e5fff7',
  leaf = '#60ffa2';
const sides = [-1, 1];

export function radianceFX(params, tools) {
  const { c, t, r, ground, effect, color } = params;
  const { out, fade, glow, diadem, noise } = tools;
  const s = t * 3.6;
  const alpha = out(s * 3.8) * fade(s, 2.6, 3.6);
  const hunt = effect === 'wildhunt';
  const impacts = effect === 'judgment' ? [1.2, 2.1] : hunt ? [0.6, 1.2, 1.8, 2.4] : [0.4, 1.2, 2, 2.8];
  c.save();
  if (ground) {
    const size = r * out(s * 2.4);
    glow(c, 0, 0, size * 1.1, size * 1.1, hunt ? '#046557' : '#9a420b', 0.8 * alpha);
    const rim = hunt ? leaf : sun;
    if (effect === 'apotheosis') diadem(c, size * 0.84, -t * 0.38, 0.17 * alpha, color);
    boundary(c, 0, 0, size * 0.97, rim, alpha * 0.69, 0.054);
    for (const hit of impacts) {
      const u = (s - hit) / 0.91;
      if (u < 0 || u >= 1) continue;
      const front = r * out(u * 1.1);
      boundary(c, 0, 0, front, rim, (1 - u) * 0.76, 0.18);
      glow(c, 0, 0, r, r, rim, 0.82 * (1 - u) ** 3);
    }
    if (effect === 'judgment' && s > 1.2) {
      stain(c, 'char', 0, 0, r * 0.69 * out((s - 1.2) * 6), alpha, 0.29);
      const strength = alpha * (0.48 + fade(s, 1.2, 1.8) * 0.52);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.399963 + noise(i) * 0.28;
        const d = (0.56 + 0.4 * noise(i)) * size * out((s - 1.2) * 3);
        tools.bolt(
          c,
          0.38 * cos(a),
          0.38 * sin(a),
          d * cos(a),
          d * sin(a),
          0.053,
          strength * 0.48,
          i,
          amber,
          i % 2 === 0,
        );
      }
    }
  } else {
    if (effect === 'judgment') verdict(params, tools, s, alpha);
    else if (hunt) wildHunt(params, tools, s, alpha);
    else if (effect === 'apotheosis') sixfold(params, tools, s, alpha);
  }
  c.restore();
}

function verdict({ c, r, tilt, targets, physical }, fx, s, alpha) {
  const { out, sat, fade, glow, taper, star, diadem, polygon, stroke, noise, bolt } = fx;
  const drop = sat((s - 0.76) / 0.44) ** 3;
  const rebound = sat((s - 1.2) / 0.48);
  const lift = sat((s - 1.65) / 0.45);
  const y =
    -0.87 - (2.96 + 0.26 * sin(s * 6)) * (1 - drop) - 0.64 * sin(rebound * PI) - 0.62 * sin(lift * PI);
  const a = alpha * fade(s, 2.1, 2.61);
  if (a > 0) {
    c.save();
    c.translate(-0.78 * (1 - drop), y);
    c.rotate(0.37 * (1 - drop) - 0.074 * sin(rebound * PI));
    c.scale(0.57 + 0.22 * out(s * 2.6), 0.57 + 0.22 * out(s * 2.6));
    // Let the forged head occlude the sky glow. Only two glints run
    // down the striking faces as the hammer starts its final drop.
    const lightning = fade(s, 1.11, 1.24);
    light(c, 'pillar', 0, -4.21, 3.79, 6.91, a * (physical ? 0.31 : 0.53) * lightning);
    glow(c, 0, -0.07, 3.54, 1.04, amber, a * (physical ? 0.23 : 0.45));
    for (const side of sides) {
      const x = side * 1.86;
      taper(c, x, -0.41, x + side * 0.37, -5.72, 0.19, 0.093, amber, a * lightning * 0.87);
      glow(c, x, 0.68, 0.76, 0.26, amber, a * 0.54);
    }
    if (!physical) {
      const steel = c.createLinearGradient(0, -0.97, 0, 0.82);
      ['#fffed1', '#ffc455', '#934419', '#431922', '#a85217', '#ffdb74'].forEach((col, i) =>
        steel.addColorStop(i / 5, col),
      );
      // Bound hilt, beveled striking faces, a sun dial in the pommel.
      polygon(c, '#7d3422', a, [-0.23, -3.47, 0.23, -3.47, 0.16, -0.56, -0.16, -0.56]);
      stroke(c, sun, a, 0.08);
      for (let i = 0; i < 6; i++) {
        const d = -1 - i * 0.398;
        taper(c, -0.23, d, 0.23, d - 0.26, 0.12, 0.086, pearl, a);
      }
      star(c, 0, -3.47, 0.52, sun, a);
      polygon(
        c,
        steel,
        a,
        [
          -2.45, -0.51, -2.13, -0.83, 2.13, -0.83, 2.45, -0.51, 2.45, 0.46, 2.13, 0.78, -2.13, 0.78, -2.45,
          0.46,
        ],
      );
      stroke(c, amber, a, 0.17);
      stroke(c, pearl, a, 0.058);
      for (const side of sides) {
        c.save();
        c.scale(side, 1);
        for (const x of [1.52, 2.04]) {
          polygon(c, x < 2 ? amber : steel, a, [
            x - 0.09,
            -0.84,
            x + 0.11,
            -0.84,
            x + 0.11,
            0.78,
            x - 0.09,
            0.78,
          ]);
          stroke(c, pearl, 0.9 * a, 0.035);
        }
        for (let j = 0; j < 3; j++) {
          const x = 1.32 - 0.3 * j;
          polygon(c, sun, a, [x, -0.32, x + 0.16, 0, x, 0.32, x - 0.16, 0]);
        }
        for (let i = 0; i < 4; i++) {
          const x = 2.38 - 0.56 * i;
          taper(c, 0.22, -0.84, x, -1.5 + 0.139 * i, 0.46, 0.203, sun, a);
          taper(c, 0.22, -0.89, x, -1.5 + 0.139 * i, 0.43, 0.072, pearl, a);
        }
        c.restore();
      }
      c.beginPath();
      c.arc(0, 0, 0.89, 0, tau);
      c.fillStyle = '#542417';
      c.globalAlpha = a;
      c.fill();
      stroke(c, pearl, a, 0.066);
      diadem(c, 1.03, s * 0.9, a, sun);
      star(c, 0, 0, 0.51 + 0.2 * drop, sun, a);
    }
    const charge = fade(s, 1.13, 1.2) * a;
    for (let i = 0; i < 4; i++) {
      const b = (i * PI) / 2 + s * 3;
      const d = r * (0.5 + 0.52 * fade(s, 0.3, 1.17));
      bolt(
        c,
        d * cos(b),
        -y + d * sin(b) * tilt,
        0,
        0,
        0.043,
        0.42 * charge,
        i + Math.floor(s * 11),
        amber,
      );
    }
    c.restore();
  }
  for (const hit of [1.2, 2.1]) {
    const u = (s - hit) / 1.49;
    if (u < 0 || u >= 1) continue;
    const spark = fade(u, 0, 0.39);
    glow(c, 0, -0.46, 5.6, 1.18, sun, spark * 0.53);
    for (let j = 0; j < 9; j++) {
      const angle = j * 2.39996 + hit;
      const radius = r * (0.38 + 0.54 * noise(j)) * out(u * 2.67);
      const x = cos(angle) * radius;
      const y = sin(angle) * radius * tilt;
      const h = 0.38 + noise(j + 56) * 0.63;
      stain(
        c,
        'dust',
        x,
        y - u * h * 1.26,
        (0.4 + h * 2.7 * u) * 1.37,
        alpha * fade(u, 0.12, 0.83) * 0.48,
        j + u * 0.3,
        0.46 + 0.31 * u,
      );
    }
    star(c, 0, -0.49, 2.29, sun, spark);
    for (let i = 0; i < (physical ? 11 : 23); i++) {
      const b = i * 2.4 + hit,
        m = noise(i + 41);
      const d = r * (0.37 + 0.58 * m) * out(u * 1.64);
      const h = (2.9 + 4 * noise(i)) * u * (1 - u) * 2;
      const x = cos(b) * d,
        y = sin(b) * d * tilt - h;
      const k = fade(u, 0.15, 0.67 + 0.32 * m) * alpha;
      taper(c, x, y, x * 0.73, y + 0.68 - 1.34 * u, 0.18, 0.084, amber, k);
      if (i % 4 === 0) star(c, x, y, 0.29, sun, k);
      else polygon(c, pearl, k, [x, y - 0.13, x + 0.062, y, x, y + 0.13, x - 0.062, y]);
    }
    for (const [x, z] of targets.slice(0, 5)) {
      const y = z * tilt;
      bolt(c, 0, -0.35, x, y - 0.22, 0.051, spark * 0.79, Math.floor(s * 13) + x, sun, true);
      star(c, x, y - 0.5, 0.79, sun, spark);
    }
  }
}

// A stag in profile. Each limb swings from its own shoulder or haunch,
// folding at the knee before extending through the next bound.
function stag(c, fx, s, a) {
  const { glow, stroke, taper, star, polygon } = fx;
  const pale = '#baffc0',
    mint = '#43ffbf';
  const coat = c.createLinearGradient(0, -1.8, 0, 0.5);
  coat.addColorStop(0, ice);
  coat.addColorStop(0.37, '#b7ff99');
  coat.addColorStop(0.65, '#2ee7af');
  coat.addColorStop(1, '#085344');
  glow(c, 0, -0.3, 3.65, 2.3, mint, 0.56 * a);
  for (let j = 0; j < 4; j++) {
    const front = j % 2 === 1;
    const phase = 14 * s + j * 1.62;
    const x = front ? 0.76 : -0.98;
    const bend = front ? -1 : 1;
    const knee = x + sin(phase) * 0.63 + 0.2 * bend,
      ky = 0.98 + 0.34 * cos(phase);
    const foot = knee + sin(phase - 0.82) * 0.74 - 0.28 * bend,
      fy = ky + 0.62 + 0.27 * sin(phase - 0.91);
    const k = a * (j < 2 ? 0.58 : 1);
    taper(c, x, 0.05, knee, ky, -0.22 * bend, 0.32, mint, k);
    c.beginPath();
    c.moveTo(x, 0.12);
    c.quadraticCurveTo(x + 0.3 * sin(phase), 0.67, knee, ky);
    c.lineTo(foot, fy);
    c.lineTo(foot + 0.11, fy + 0.15);
    stroke(c, '#038e79', k, 0.19);
    stroke(c, pale, k, 0.073);
    polygon(c, ice, k, [foot - 0.082, fy, foot + 0.194, fy + 0.168, foot - 0.009, fy + 0.211]);
  }
  c.beginPath();
  c.moveTo(-1.38, -0.08);
  c.bezierCurveTo(-1.58, -0.62, -1.02, -0.67, -0.4, -0.57);
  c.bezierCurveTo(0.31, -0.49, 0.67, -0.61, 0.94, -1.36);
  c.lineTo(1.23, -1.85);
  c.lineTo(1.59, -1.83);
  c.lineTo(2.08, -1.47);
  c.lineTo(1.99, -1.31);
  c.lineTo(1.54, -1.36);
  c.bezierCurveTo(1.36, -0.97, 1.59, 0.25, 0.83, 0.44);
  c.bezierCurveTo(0.12, 0.57, -0.15, 0.12, -0.85, 0.36);
  c.quadraticCurveTo(-1.42, 0.5, -1.38, -0.08);
  c.fillStyle = coat;
  c.globalAlpha = a;
  c.fill();
  stroke(c, ice, a, 0.045);
  polygon(c, leaf, a, [1.32, -1.65, 0.87, -2.13, 1.27, -1.96, 1.43, -1.79]);
  polygon(c, '#076557', a, [1.43, -1.66, 1.63, -1.66, 1.55, -1.57]);
  star(c, 1.54, -1.62, 0.094, sun, a);
  for (let j = 0; j < 11; j++) {
    const x = -1.09 + 1.69 * (j / 11),
      y = -0.34 + 0.05 * sin(j * 2) + 0.17 * (j % 2);
    polygon(c, ice, a, [x - 0.061, y, x, y - 0.036, x + 0.055, y, x, y + 0.032]);
  }
  taper(c, -1.116, -0.384, 0.849, 0.164, -0.263, 0.046, ice, 0.92 * a);
  taper(c, -1.237, -0.31, 0.539, 0.223, -0.183, 0.022, ice, 0.7 * a);
  star(c, 0.933, -0.144, 0.196, sun, a);
  taper(c, -1.27, -0.24, -1.93, -0.85, -0.21, 0.28, ice, a);
  for (let i = 0; i < 6; i++) {
    taper(c, 0.94, -1.28 + 0.14 * i, -1.4 - i * 0.26, -1.55 + 0.1 * i, 0.72, 0.085, leaf, a * 0.78);
    taper(c, 0.92 - i * 0.11, -0.51, 1.29, -1.21 + 0.22 * i, 0.39, 0.081, pale, a);
  }
  for (const side of sides) {
    c.save();
    c.translate(1.39, -1.82);
    c.rotate(0.26 * side);
    c.scale(side === 1 ? 0.92 : 1.19, side === 1 ? 0.91 : 1.02);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-0.11, -1.04, -1.73, -0.08, -2.12, -1.43);
    stroke(c, '#24b686', a, 0.19);
    stroke(c, ice, a, 0.097);
    for (let i = 0; i < 5; i++) {
      const x = -0.12 - i * 0.431,
        y = -0.35 - i * 0.058 - 0.37 * (i / 4) ** 5;
      c.beginPath();
      c.moveTo(x, y + 0.055);
      c.quadraticCurveTo(x + 0.11, y - 0.32, x - 0.19, y - 0.79);
      stroke(c, ice, a, 0.069);
      taper(c, x + 0.02, y - 0.26, x + 0.32, y - 0.61, 0.09, 0.063, pale, a);
      star(c, x - 0.19, y - 0.79, 0.115, leaf, a);
    }
    c.restore();
  }
}

function wildHunt({ c, tilt, r, targets }, fx, s, alpha) {
  const { sat, out, fade, glow, noise, taper, star, polygon, stroke } = fx;
  const charge = alpha * fade(s, 0.79, 1.31);
  if (charge > 0.005) {
    const pos = (s - 0.6) * 10 - 0.82;
    const y = -1.54 - 0.46 * Math.sin(s * 11) ** 2;
    for (let i = 0; i < 12; i++) {
      const h = y + 1.88 * noise(i) - 0.85;
      taper(
        c,
        pos,
        h,
        Math.max(-r - 2, pos - 6),
        h + sin(i + s * 5) * 0.84,
        0.37,
        0.115,
        leaf,
        charge * 0.5,
      );
    }
    c.save();
    c.translate(pos, y);
    c.rotate(0.094 * cos(s * 11));
    stag(c, fx, s, charge);
    c.restore();
  }
  const hit = out((s - 0.6) * 12) * fade(s, 0.65, 1.34);
  glow(c, 0, -1, 3.69, 2.5, leaf, hit * 0.78);
  for (let j = 0; j < 3; j++) {
    const time = s - 1.2 - 0.6 * j;
    if (time < -0.52 || time > 1.18) continue;
    const land = out((time + 0.52) / 0.52);
    const count = Math.max(12, targets.length + 5);
    for (let i = 0; i < count; i++) {
      const th = i * 2.4 + j * 0.47,
        d = r * (0.22 + 0.62 * noise(i + j * 21));
      const [x, z] = targets[i] || [d * cos(th), d * sin(th)];
      const y = z * tilt - 0.25;
      const flight = sat(1 + time / (0.32 + 0.18 * noise(i)));
      const a = sat(flight * 5) * fade(time, 0, 0.38) * alpha;
      const dx = (j % 2 ? 1 : -1) * (1.54 + noise(i) * 2.32);
      const X = x + dx * (1 - flight),
        Y = y - 9 * (1 - flight);
      if (a > 0) {
        taper(c, X, Y, X + dx * 0.83, Y - 7.47, 0, 0.31, leaf, 0.43 * a);
        taper(c, X, Y, X + dx * 0.6, Y - 5.4, 0, 0.085, ice, a);
        c.save();
        c.translate(X, Y);
        c.rotate(Math.atan2(dx, 9));
        polygon(c, ice, a, [0, 0.24, -0.17, -0.36, 0, -0.25, 0.17, -0.36]);
        for (const side of sides) taper(c, 0, -1.06, 0.25 * side, -1.74, side * 0.13, 0.145, leaf, a);
        c.restore();
      }
      if (time >= 0) {
        const u = time / 1.18,
          k = alpha * (1 - u) ** 2;
        if (i % 2 === 0) star(c, x, y, 0.53, leaf, k);
        c.beginPath();
        c.ellipse(x, y, 0.89 * out(u * 2), 0.89 * tilt * out(u * 2), 0, 0, tau);
        stroke(c, ice, k, 0.048);
        const b = th + s * 4,
          h = u * (1 - u) * 8;
        taper(
          c,
          x + sin(b) * u,
          y - h,
          x + sin(b) * u + 0.41 * cos(b),
          y - h + 0.41 * sin(b),
          0.124,
          0.187,
          i % 2 ? leaf : '#dbff6c',
          alpha * sin(u * PI),
        );
      }
    }
    if (time < 0) glow(c, 0, -4, 6, 1.1, leaf, 0.31 * land);
  }
}

function sixfold({ c, tilt, targets }, fx, s, alpha) {
  const { out, fade, noise, taper, star, stroke } = fx;
  const opening = out(s * 1.7);
  const pulse = s < 0.4 ? 0 : (s - 0.4 + 1e-6) % 0.8;
  const flash = s < 0.4 ? 0 : fade(pulse, 0, 0.53) * alpha;
  const y = -2.68 - 0.38 * opening - 0.16 * cos(7.854 * s);
  const span = 9.71 * opening;
  light(c, 'pillar', 0, y, 4.12 + 0.71 * flash, 10.41, alpha * (0.62 + 0.26 * flash));
  for (const side of [-1, 1]) {
    light(
      c,
      'wings',
      0,
      y + 0.39 * side,
      span * 0.74,
      5.51,
      alpha * 0.55,
      side * (0.84 + 0.093 * sin(s * 7.854)),
    );
  }
  light(c, 'wings', 0, y, span, 7.46 + sin(s * 7.854), alpha);
  shower(c, 0, y, 4.18, s * 0.67, sun, alpha, 27, -1.37);
  star(c, 0, y, 0.64 + 0.33 * flash, sun, alpha);
  for (const [x, z] of targets) {
    const y = z * tilt - 1.02;
    c.beginPath();
    c.ellipse(x, y, 0.91, 1.25, 0, 0, tau);
    stroke(c, sun, 0.19 * alpha + 0.59 * flash, 0.097);
    stroke(c, pearl, 0.28 * alpha + 0.56 * flash, 0.03);
    const h = out(pulse * 1.67);
    c.beginPath();
    c.ellipse(x, y + 0.98 - h * 2.31, 0.89, 0.29, 0, 0, tau);
    stroke(c, pearl, flash, 0.066);
    star(c, x, y - 1.23, 0.44, sun, flash);
  }
  for (let i = 0; i < 37; i++) {
    const u = (s * 0.52 + noise(i)) % 1;
    const b = i * 2.4 + s * 0.6;
    const x = (noise(i + 9) - 0.5) * 12.45 + 0.27 * sin(s * 5 + i);
    const y = -5.27 + u * 6.41 + 0.45 * sin(b);
    const a = alpha * sin(u * PI);
    if (i % 3 === 0) star(c, x, y, 0.131, sun, a);
    else taper(c, x, y, x + sin(s * 5 + i) * 0.36, y + 0.53, 0.16, 0.129, i % 2 ? sun : pearl, a);
  }
}
