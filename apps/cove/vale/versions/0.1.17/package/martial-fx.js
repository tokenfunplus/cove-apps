import { light, shower, stream } from './spell-light.js';
// Military spellwork is directional. Cast from the real wind-up position and
// bind protective sigils to the allies who actually received the effect.
const { sin, cos, PI } = Math;
const tau = PI * 2,
  ivory = '#fffcdf',
  gold = '#ffc457',
  copper = '#ff8032',
  ink = '#1b1121';
function pose(c, x, y, angle, sx, sy, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
  draw();
  c.restore();
}
function buckler(c, a, { glow, stroke, star }) {
  glow(c, 0, 0, 1.58, 1.86, gold, a * 0.29);
  c.beginPath();
  c.ellipse(0, 0, 1.04, 1.53, 0, 0, 2 * PI);
  stroke(c, gold, a * 0.29, 0.22);
  stroke(c, ivory, a * 0.81, 0.042);
  star(c, -0.34, -1.43, 0.31, gold, a);
}
function blade(c, a, { polygon, taper, star }) {
  polygon(c, ink, a, [-0.16, 0.62, 0.16, 0.61, 0.19, -1.08, -0.12, -1.01]);
  taper(c, -0.06, 0.6, -0.03, -1.18, 0, 0.058, gold, a);
  polygon(
    c,
    '#581e1e',
    a,
    [-0.34, -1.13, 0.82, -1.91, 1.24, -1.2, 1.32, -0.44, 0.81, 0.12, 0.63, -0.53, -0.25, -0.48],
  );
  polygon(
    c,
    '#ba4542',
    a,
    [-0.27, -1.07, 0.81, -1.82, 1.03, -1.03, 0.81, -0.43, 0.58, -0.68, -0.22, -0.53],
  );
  polygon(c, ivory, a, [0.82, -1.91, 1.24, -1.2, 1.32, -0.44, 0.81, 0.12, 1.03, -0.75]);
  polygon(c, gold, a, [0.82, -1.91, 1.17, -0.71, 0.88, -0.05, 1.03, -0.75]);
  star(c, 0, -0.87, 0.25, copper, a);
}
function echoes(p, k) {
  const {
      c,
      r,
      t,
      source: [x, y],
    } = p,
    { glow, polygon, taper, star, out, fade } = k;
  const a = fade(t, 0.35),
    f = 1 - out(6 * t);
  for (let i = 0; i < 4; i++) {
    const q = (i + 1) * 0.25 * (0.5 + 0.5 * f);
    const d = a * (1 - i * 0.16);
    const dx = x * q,
      dy = (y + 1.25) * q;
    pose(c, dx, dy - 0.06, -0.1, Math.sign(x || 1), 1, () => {
      glow(c, 0, -1.35, 1.1, 2.3, '#8524fc', d);
      polygon(
        c,
        '#1d0c34',
        0.88 * d,
        [
          0, -2.92, 0.57, -2.4, 0.45, -1.77, 1.25, -1.16, 2.1, -0.26, 0.6, -0.52, 0.2, 0.06, -0.4, -1,
          -0.84, -1.68, -0.42, -2.5,
        ],
      );
      taper(c, -0.78, -1.7, 0, -2.94, -0.44, 0.084, '#f6bbff', d);
      taper(c, 0, -2.94, 2.1, -0.28, -0.51, 0.12, '#c95aff', d);
      taper(c, -0.48, -2.1, 0.22, -2.19, 0.13, 0.12, '#ff82fc', d);
    });
    taper(c, dx, dy - 1.6, 0, -1, -q, 0.2, '#dfa7ff', d);
  }
  for (const side of [-1, 1]) {
    const len = r * (0.7 + out(t * 6) * 0.65);
    taper(c, -len, side * len * 0.64 - 1, len, -1 - side * 0.64 * len, 0.66, 0.29, '#ce41ff', a);
    taper(c, -len, side * len * 0.64 - 1, len, -1 - side * 0.64 * len, 0.77, 0.095, '#fff2ff', a);
  }
  star(c, 0, -1, 1.05, '#ef8bfc', a);
}
export function martialFX(p, key, k) {
  const {
    c,
    t,
    r,
    source: [sx, sy],
    targets,
    tilt,
    ground,
  } = p;
  const { star, taper, polygon, glow, noise, sat, out, fade } = k;
  const a = fade(t, 0.44);
  const rise = out(t * 5);
  const hits = targets.length ? targets.slice(0, 7) : [[0, 0]];
  if (ground) {
    const impact = ['stomp', 'bash', 'leap'].includes(key);
    const power = impact ? 1 : 0.33;
    glow(c, 0, 0, r, r, impact ? '#762111' : '#71360e', a * power);
    if (!impact) return;
    const n = key === 'bash' ? 8 : 15;
    for (let i = 0; i < n; i++) {
      const theta = (i * tau) / n;
      const len = r * rise * (0.72 + 0.35 * noise(i * 8));
      pose(c, 0, 0, theta, 1, 1, () => {
        if (key === 'bash') {
          polygon(c, gold, a, [len - 0.65, -0.71, len, -0.08, len - 0.65, 0.71, len - 0.35, 0]);
          return;
        }
        c.beginPath();
        c.moveTo(0.2, 0);
        c.lineTo(len * 0.4, -0.32);
        c.lineTo(len * 0.54, 0.08);
        c.lineTo(len * 0.79, -0.06);
        c.lineTo(len, noise(i) - 0.5);
        k.stroke(c, '#221213', a, 0.24);
        k.stroke(c, copper, a, 0.11);
        k.stroke(c, ivory, a, 0.036);
      });
    }
    return;
  }
  if (key === 'blink') return echoes(p, k);
  if (key === 'pike') {
    const length = Math.max(2.4, Math.hypot(sx, sy + 1.25));
    pose(c, 0, -1.17, Math.atan2(-sy - 1.25, -sx), 1, 1, () => {
      const shift = 2 * rise - 1;
      glow(c, -length * 0.42, 0, length, 0.75, gold, a);
      for (const side of [-1, 1]) {
        taper(c, -length, side * 0.28, shift + 0.92, 0, side * 0.42, 0.14, gold, a);
        polygon(c, gold, a, [
          shift - 1,
          0,
          shift - 0.1,
          0.56 * side,
          shift - 0.2,
          0.23 * side,
          shift + 1.6,
          0,
        ]);
      }
      polygon(c, ivory, a, [-length, 0, shift - 0.2, -0.17, shift + 1.6, 0, shift - 0.17, 0.16]);
      for (let j = 0; j < 4; j++) star(c, shift - j * 0.77, 0, 0.34, gold, a);
    });
    for (const [x, z] of hits) star(c, x, z * tilt - 1, 0.51, gold, a);
  } else if (key === 'wall') {
    for (const [i, [x, z]] of hits.entries()) {
      const q = out(6 * t - 0.25 * i);
      pose(c, x, tilt * z - 0.7 - 1.2 * q, 0, 0.9 * q, 0.9 * q, () => buckler(c, 0.88 * a, k));
      for (const sign of [-1, 1])
        taper(
          c,
          x + sign * 0.38,
          tilt * z,
          x + sign * 0.96,
          tilt * z - 2.3 * q,
          sign * 0.21,
          0.1,
          ivory,
          a,
        );
    }
  } else if (key === 'banner') {
    pose(c, 0, -0.7, 0, 1, rise, () => {
      taper(c, 0, 0.8, 0, -5.4, 0, 0.18, gold, a);
      for (let i = 0; i < 24; i++) {
        const f = i / 24,
          h = (i + 1) / 24,
          y = -4.8 + 0.28 * sin(7 * f - t * 13) * f + 0.44 * f;
        const length = 1.48 - 0.52 * f + 0.2 * sin(6 * f * PI);
        polygon(c, i % 8 === 0 ? gold : cos(7 * f - t * 13) > 0.3 ? '#ca4834' : '#861d24', a, [
          2.55 * f,
          y,
          2.55 * h + 0.035,
          y,
          2.55 * h + 0.035,
          y + length,
          2.55 * f,
          y + length,
        ]);
      }
      star(c, 0, -5, 0.69, gold, a);
      star(c, 0.99, -3.86, 0.46, ivory, a);
    });
    for (const [x, z] of hits)
      for (let i = 0; i < 2; i++) {
        const y = tilt * z - ((t * 3 + i * 0.7) % 2.2);
        polygon(c, ivory, a * rise, [x - 0.41, y, x, y - 0.45, x + 0.41, y, x, y - 0.21]);
      }
  } else if (key === 'bash') {
    for (let i = 0; i < 8; i++) {
      const angle = (i * PI) / 4,
        d = r * (0.1 + 0.9 * rise),
        x = cos(angle) * d,
        y = sin(angle) * d * tilt;
      taper(c, 0, -1, x, y - 0.7, 0, 0.3, gold, a * 0.72);
      stream(c, 0, -0.48, x, y - 0.16, 0.18, 0.33, gold, a, t);
      light(c, 'pillar', x, y - 0.44, 1.27, 2.58, a * 0.76, cos(angle) * 0.49);
      shower(c, x, y, 1.11, t * 1.3, gold, a, 7);
    }
  } else if (key === 'twinaxe' || key === 'leap') {
    // A pair of axes sweeps across the victim. The leaping finisher
    // uses an overhead arc and a rising stream of hot stone.
    const leap = key === 'leap';
    if (leap) {
      for (let i = 0; i < 10; i++) {
        const q = i * 0.1;
        star(c, sx * q, (sy + 1.25) * q - 1 - 3 * sin(PI * q), 0.42, copper, a * (1 - q));
      }
    }
    for (const sign of [-1, 1]) {
      const turn = out(t * 4);
      const x = sign * r * (leap ? 0.38 : 0.87 - 1.47 * turn);
      const y = leap ? -1 - (1 - turn) * 4 : -2.9 + turn * 2.7;
      for (let j = 0; j < 3; j++) {
        const u = sign * r * 0.97,
          v = leap ? -5.8 : -3.8;
        taper(
          c,
          u,
          v,
          x,
          y,
          sign * (0.7 + j * 0.32),
          j === 0 ? 0.39 : 0.105,
          j === 1 ? ivory : '#c44613',
          a * fade(t, 0.14, 0.54),
        );
      }
      light(
        c,
        'comet',
        (x + sign * r * 0.91) * 0.5,
        (y - 3.61) * 0.5,
        6.33,
        p.physical ? 1.23 : 2.11,
        p.physical ? a * fade(t, 0.08, 0.47) * 0.63 : a,
        Math.atan2(y + 3.61, x - sign * r * 0.91),
      );
      if (!p.physical) pose(c, x, y, sign * (turn - 0.5) * -2, -sign * 0.72, 0.72, () => blade(c, a, k));
      star(c, x, y, 0.56, gold, a * fade(t, 0.14, 0.46));
    }
    if (!leap) return;
  } else if (key === 'fury') {
    const wave = sin(PI * t * 4);
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const x = side * (0.4 + 0.46 * i),
          y = -3.5 + 0.35 * i + wave * 0.24;
        taper(c, x, y, side * 0.56, -0.22, -side * 0.65, 0.54, '#810b19', a);
        taper(c, x, y, side * 0.56, -0.22, -side * 0.76, 0.28, '#ff3520', a);
        taper(c, x, y, side * 0.56, -0.22, -side * 0.78, 0.065, ivory, a);
      }
    for (let i = 0; i < 19; i++) {
      const h = (t * 1.7 + noise(i)) % 1;
      star(c, cos(i * 2.4 + h) * 1.7, -h * 3.7, 0.18, '#ff7037', a * sin(PI * h));
    }
  }
  if (!p.physical && (key === 'stomp' || key === 'leap')) {
    for (let i = 0; i < 22; i++) {
      const theta = i * 2.4,
        u = sat(1.42 * t - noise(i) * 0.31);
      const d = r * rise * (0.45 + 0.57 * noise(i + 29));
      const x = cos(theta) * d,
        y = sin(theta) * d * tilt;
      const height = sin(PI * u) * (1.5 + noise(i + 10));
      pose(c, x, y - height, theta + u * 4, 0.5 + noise(i) * 0.8, 0.5 + noise(i) * 0.8, () => {
        polygon(c, '#48251b', a, [-0.43, -0.22, -0.07, -0.64, 0.36, -0.21, 0.18, 0.28, -0.36, 0.19]);
        polygon(c, '#a5572e', a, [-0.43, -0.22, -0.07, -0.64, 0.36, -0.21, 0, -0.1]);
        taper(c, -0.43, -0.22, 0.36, -0.21, -0.12, 0.1, '#ff9a3b', a);
      });
      glow(c, x, y, 0.8, 0.23, copper, a * 0.7);
    }
  }
}
