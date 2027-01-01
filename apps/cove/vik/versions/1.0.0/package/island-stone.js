import * as T from './three.js';
import { lamp, barrel, creel } from './haven.js';

const { PI, sin, cos } = Math;
const sides = [-1, 1];
const cylinder = new T.CylinderGeometry(0.9, 1, 1, 10);
const basalt = new T.CylinderGeometry(0.84, 1, 1, 6);
const rock = new T.DodecahedronGeometry(1);
const point = new T.ConeGeometry(1, 1, 5);
const hoop = new T.TorusGeometry(1, 0.061, 5, 40);
const brass = 0xe7a449,
  stone = 0xb6ab96,
  shade = 0x495466,
  moss = 0x78884c;
const row = [0x536178, 0x59677a, 0x405065, 0x354259, 0x667887];

function crystal(ctx, x, y, z, h, lean, tip, body) {
  const r = h * 0.117;
  const glass = ctx.glass;
  const gleam = (_, n, v) => (0.6 + 0.28 * n.x + 0.19 * n.z) * (0.17 + v * 0.86);
  glass.shade = gleam;
  glass.add(basalt, x, y + h * 0.37, z, r, h * 0.8, r, body, 0, lean);
  glass.shade = (_, n, v) => gleam(null, n, v) * 1.38 + 0.11;
  glass.add(
    point,
    x - sin(lean) * h * 0.51,
    y + h * 0.37 + cos(lean) * h * 0.51,
    z,
    r * 0.95,
    h * 0.29,
    r * 0.95,
    tip,
    0,
    lean,
  );
  glass.shade = null;
}

export function grotto(ctx) {
  const { b, glass, s, rng, hit, ground } = ctx;
  const ice = s.kind === 'ice',
    warm = s.kind === 'amber',
    pirates = s.kind === 'smugglers';
  const tip = warm ? 0xffde74 : ice ? 0xe1fcff : 0x6ffff4;
  const body = warm ? 0xff7929 : ice ? 0x83c6ff : 0x35e7d9;
  // Overlapping strata form a concave walk-through roof. The roof is
  // independent of the sampled floor, which remains continuous out to sea.
  for (let j = 0; j < 10; j++) {
    const z = -j * 2.72;
    const roof = 9.45 + 0.63 * sin(j * 1.6);
    for (const side of sides) {
      for (let k = 0; k < 3; k++) {
        const x = side * (6.19 + 2.16 * k + 0.4 * rng());
        const height = (k === 0 ? roof + 0.32 : k === 1 ? roof + 2.6 : roof * 0.71) + rng() * 3.1;
        b.add(
          basalt,
          x,
          height * 0.49 - 1,
          z,
          2.35,
          height + 2.8,
          2.66,
          ice ? 0x7d94b7 : row[(j + k) % 5],
          7,
          side * 0.085,
          rng(),
        );
        b.add(
          rock,
          x,
          height + 0.24,
          z,
          2.5,
          1.13,
          2.43,
          ice ? 0xedffff : k === 0 ? row[j % 5] : moss,
          7,
          0.08 * side,
          rng(),
        );
      }
      b.add(rock, side * 4.9, roof - 1.62, z, 2.47, 2.34, 2.5, row[(j + 3) % 5], 7, -0.35 * side, rng());
      b.add(rock, side * 3.2, roof - 0.02, z, 2.74, 2.46, 2.86, row[(j + 4) % 5], 7, side * 0.26, rng());
      for (let i = 0; i < 4; i++) {
        const u = (1.8 + 2.3 * rng()) * side,
          length = 0.65 + rng() * 1.69;
        b.add(
          point,
          u,
          roof - 1.57,
          z + rng(),
          0.18 + length * 0.096,
          length,
          0.32,
          ice ? 0xb3eafa : row[i],
          7,
          PI + 0.12 * sin(j),
        );
      }
      for (let k = 0; k < 6; k++) {
        const x = side * (3.4 + rng() * 1.05),
          v = z + rng() * 2,
          y = ground(x, v),
          r = 0.28 + 0.65 * rng();
        b.add(rock, x, y + 0.13, v, r, r * (0.4 + rng()), r * 0.85, row[k % 5], 7, rng());
        if (!pirates && j > 0 && j < 9 && (k === 1 || k === 3))
          crystal(ctx, x, y + 0.27, v, 0.85 + 2.3 * rng(), side * (0.14 + rng() * 0.57), tip, body);
      }
    }
    b.add(rock, 0, roof + 0.36, z, 4.8, 2.28, 3.86, row[j % 5], 7, 0.13 * sin(j), 0.17);
    b.add(rock, 0.6, roof + 2.1, z, 5.34, 2.02, 3.3, ice ? 0xe6faff : row[(j + 3) % 5], 7, 0.03, rng());
    if (j < 3) {
      for (let k = 0; k < 7; k++) {
        const x = (rng() - 0.5) * 12;
        b.add(rock, x, roof + 2.43, z, 2.8, 1.5 + rng(), 3.23, ice ? 0xe5fbff : moss, 7, 0.16 * sin(k));
      }
    }
  }
  // The last layer is centred 24.48 m inland, and projects a further
  // 3.86 m into the slope. Cover the cap and the outermost basalt row
  // so a downhill approach cannot slip inside the hollow rock mesh.
  hit(0, -24.8, 13.3, 3.56, 16, 'house');
  for (const side of sides) {
    hit(side * 8.4, -9.5, 4.9, 12.08, 16, 'house');
    hit(side * 7.66, 3.5, 3.68, 1.58, 4, 'house');
    // Salt spray clings to the mouth. Leave an unmarked slot to enter.
    for (let j = 0; j < 8; j++) {
      const x = side * (5.35 + j * 0.65),
        z = 2 + rng() * 1.58;
      b.add(rock, x, ground(x, z), z, 1.5, 1.16 + rng() * 2.85, 1.74, row[j % 5], 7, 0.19, j);
    }
    for (let j = 0; j < 8; j++) {
      const x = side * (3.13 + rng() * 1.85);
      b.add(rock, x, 3.4, -22.91, 1.86, 4.65, 1.69, row[j % 5], 7, 0, j);
    }
  }
  for (let j = 0; j < 7; j++)
    b.add(rock, (j - 3) * 1.43, 4.89, -24.12, 2.17, 6.27, 1.94, row[j % 5], 7, 0.14 * cos(j), j);
  if (pirates) {
    for (const z of [-3, -10, -17]) {
      b.box(0, 6.1, z, 8.6, 0.38, 0.46, 0x6b3924, 5);
      for (const k of sides) {
        b.box(k * 3.46, 3.63, z, 0.37, 5.21, 0.41, 0x8c4928, 6);
        b.beam([k * 3.46, 4.28, z], [k * 1.47, 6.11, z], 0.25, 0.25, 0x513624);
      }
      lamp(ctx, 2.13, 6, z, 0.76, 0.31);
      barrel(b, 2.95, ground(2.95, z + 1), z + 1, 0.56);
      creel(b, 2.56, ground(2.56, z + 1.62), z + 1.62, 0.39);
    }
  } else {
    for (let i = 0; i < 14; i++)
      crystal(
        ctx,
        (i - 6.5) * 0.47,
        1.37,
        -21.43 + 0.41 * sin(i),
        0.64 + 3.9 * rng(),
        (7 - i) * 0.09,
        tip,
        body,
      );
    // A broken screen of crystal and beach rubble hides the chest from sea level.
    const side = s.key === 'blue' ? -1 : 1;
    for (let i = 0; i < 16; i++) {
      const x = side * (0.98 + rng() * 2.52),
        z = -12.67 + rng() * 1.63;
      b.add(rock, x, 1.33, z, 0.79, 0.45 + rng() * 0.85, 0.91, row[i % 5], 7, rng());
      crystal(ctx, x, 1.64, z, 1.32 + 2.21 * rng(), 0.72 * sin(i), tip, body);
    }
    hit(2.37 * side, -11.9, 1.34, 1.03, 3.28, 'rock');
    for (let j = 0; j < 48; j++) {
      const x = side * 1.66 * sin(j / 7);
      const z = -j * 0.37;
      glass.add(rock, x + rng() - 0.5, ground(x, z) + 0.062, z, 0.023 + rng() * 0.082, 0.041, 0.077, tip);
    }
  }
}

function pillar(ctx, x, z, h, w) {
  const { b, hit, ground } = ctx;
  const y = ground(x, z);
  b.box(x, y + 0.18, z, w * 2.76, 0.69, w * 2.76, shade, 7);
  b.box(x, y + 0.58, z, w * 2.48, 0.16, w * 2.48, stone, 7);
  const count = Math.ceil((h - 0.74) / 1.1);
  const segment = (h - 0.68) / count;
  for (let i = 0; i < count; i++) {
    const r = w * (1 - 0.023 * i);
    b.add(
      basalt,
      x,
      y + 0.64 + segment * (i + 0.5),
      z,
      r,
      segment - 0.017,
      r,
      i % 2 ? 0xad9b88 : 0xccc1a6,
      7,
    );
    b.add(basalt, x, y + 0.59 + segment * i, z, r * 1.016, 0.08, r * 1.016, shade, 7);
  }
  for (const dy of [0.93, 1.22, h - 0.44]) b.add(cylinder, x, y + dy, z, w * 1.05, 0.098, w * 1.05, brass);
  b.box(x, y + h, z, 2.34 * w, 0.52, 2.34 * w, shade, 7);
  b.box(x, y + h + 0.32, z, 2.69 * w, 0.17, 2.69 * w, stone, 7);
  hit(x, z, w * 1.28, w * 1.28, h + 0.44, 'rock');
}

function king({ b, glass, hit, ground }, y) {
  const velvet = 0x912332,
    slate = 0x344056,
    gold = 0xf8c56c;
  // A throne cut into the cliff, with the prow of a longship on each arm.
  for (let i = 0; i < 5; i++) {
    b.box(0, y + 0.2 + i * 0.43, -17.6, 8.6 - i * 0.82, 0.41, 5 - i * 0.52, row[i], 7);
    b.box(0, y + 0.2 + i * 0.43, -15.09 - i * 0.26, 2, 0.41, 0.05, velvet);
  }
  hit(0, -17.6, 4.3, 2.5, 10, 'house');
  b.box(0, y + 2.74, -17.54, 4.98, 1.18, 2.69, slate, 7);
  b.box(0, y + 3.34, -17.45, 3.55, 0.24, 2.63, velvet);
  for (let i = -3; i <= 3; i++) {
    const h = 7.43 - Math.abs(i) * 0.9;
    const x = i * 0.69;
    b.box(x, y + 3 + h / 2, -18.58, 0.72, h, 0.84, row[3], 7);
    b.box(x, y + 3 + h / 2, -18.14, 0.56, h - 0.33, 0.09, velvet, 6);
    b.add(point, x, y + 3.33 + h, -18.58, 0.51, 1.42, 0.52, brass);
  }
  for (const r of [1.36, 1.17]) b.add(hoop, 0, y + 7.14, -18, r, r, r, gold);
  for (const side of sides) {
    b.box(side * 0.48, y + 7.14, -17.92, 0.19, 2.36, 0.17, gold, 0, side * 0.43);
    b.box(side * 2.17, y + 3.75, -17.45, 0.79, 1.53, 3.06, shade, 7);
    b.beam([side * 2.17, y + 4.28, -16.94], [side * 2.17, y + 5.36, -15.95], 0.51, 0.6, brass);
    b.add(rock, side * 2.17, y + 5.31, -15.86, 0.53, 0.41, 0.79, gold);
    glass.ball(side * 2.17, y + 5.38, -15.16, 0.14, 0.12, 0.11, 0xff8334);
    for (let i = 0; i < 3; i++) {
      const x = side * (7.5 + 1.48 * i),
        z = -15.5 + 3.45 * i;
      const h = 14.4 - 3.6 * i,
        base = ground(x, z);
      b.add(basalt, x, base + h / 2, z, 1.45, h, 1.44, slate, 7);
      b.add(point, x, base + h + 0.94, z, 1.28, 2.13, 1.31, shade, 7);
      hit(x, z, 1.29, 1.26, h + 2, 'rock');
      for (const a of [0.12, 0.19, 0.92, 0.95])
        b.add(basalt, x, base + h * a, z, 1.5 - a * 0.19, 0.17, 1.48 - a * 0.19, brass);
      if (i === 2) continue;
      const top = base + h - 1.67;
      b.box(x, top, z + 1.34, 3.4, 0.17, 0.19, gold);
      for (let j = -5; j <= 5; j++) {
        const len = h * 0.49 - Math.abs(j) * 0.28;
        b.box(
          x + j * 0.24,
          top - len / 2,
          z + 1.53 + 0.11 * sin(j * 1.46),
          0.25,
          len,
          0.16,
          Math.abs(j) === 5 ? brass : velvet,
        );
      }
      b.box(x, top - 2.51, z + 1.81, 1.19, 1.19, 0.09, gold, 0, PI / 4);
      b.box(x, top - 2.51, z + 1.87, 0.77, 0.77, 0.09, velvet, 0, PI / 4);
    }
  }
}

export function monument(ctx) {
  const { s, b, glass, rng, hit, ground } = ctx;
  const y = ground(0, -9);
  if (s.kind === 'grave' || s.kind === 'ring') {
    const grave = s.kind === 'grave';
    const count = grave ? 24 : 9;
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * PI) / count;
      const x = (grave ? 4.35 : 9.4) * sin(a),
        z = -9 + (grave ? 8.4 : 9.2) * cos(a);
      if (grave && (i === 0 || i === 1 || i === count - 1)) continue;
      const h = grave ? 1.3 + 4 * cos(a) ** 8 : 4.6 + i * 0.46;
      b.add(basalt, x, ground(x, z) + 0.42 * h, z, 1.04, h * 1.22, 0.69, row[i % 5], 7, 0.1 * cos(a), a);
      hit(x, z, 0.88, 0.6, h, 'rock', a);
      for (let j = 0; j < 3; j++)
        b.add(
          basalt,
          x,
          ground(x, z) + h * (0.67 + j * 0.06),
          z,
          0.97,
          0.071,
          0.7,
          brass,
          0,
          0.1 * cos(a),
          a,
        );
    }
    if (grave) return;
  }
  b.add(hoop, 0, y + 0.091, -9, 4.6, 4.6, 0.93, brass, 0, 0, 0, PI / 2);
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 16;
    b.box(
      4.54 * sin(a),
      y + 0.089,
      -9 + 4.54 * cos(a),
      0.16,
      0.115,
      i % 4 ? 0.49 : 1.11,
      i % 4 ? stone : brass,
      7,
      0,
      a,
    );
  }
  if (s.kind === 'ring') return;
  if (s.kind === 'dial') {
    // An armillary in the old meridian plane above a split gnomon.
    for (const k of sides) pillar(ctx, 4.8 * k, -16.86, 4.17, 1.07);
    for (let i = 0; i < 3; i++)
      b.add(hoop, 0, y + 5.89, -16.86, 4.61, 4.61, 4.61, i === 0 ? shade : brass, 0, 0, i * 0.92, i * 0.58);
    glass.ball(0, y + 5.89, -16.86, 0.92, 0.92, 0.92, 0xbafaff);
    return;
  }
  if (s.kind === 'bells') {
    for (const k of [-1, 0, 1]) {
      const x = 6 * k,
        h = k === 0 ? 12 : 8.4;
      for (const v of sides) pillar(ctx, x + v * 2.16, -17, h, 0.66);
      b.box(x, y + h + 0.58, -17, 5.2, 0.58, 1.7, shade, 7);
      b.box(x, y + h - 0.53, -17, 0.2, 2.29, 0.2, brass);
      for (const [dy, w, l] of [
        [-1.2, 0.73, 0.72],
        [-2, 1.02, 1.23],
        [-2.74, 1.28, 0.39],
      ])
        b.add(cylinder, x, y + h + dy, -17, w, l, w, 0xcf903d);
      b.ball(x, y + h - 3.06, -17, 0.34, 0.44, 0.34, 0x5e5035);
    }
    return;
  }
  if (s.kind === 'crown') return king(ctx, y);
  for (const side of sides) {
    for (let i = 0; i < 5; i++) {
      const h = i === 4 ? 9.32 : (i === 2 && side < 0) || i === 0 ? 2.41 : 5.17 + rng() * 2.66;
      const x = side * 9.66,
        z = -0.82 - i * 4.1;
      pillar(ctx, x, z, h, 0.82);
      for (let k = 0; k < 6; k++) {
        const u = x + (rng() - 0.5) * 2.32;
        for (let j = 0; j < 3 + (k % 3); j++)
          b.add(
            rock,
            u + 0.09 * sin(j),
            y + h + 0.41 - j * 0.28,
            z + 1.12,
            0.26,
            0.31,
            0.23,
            j % 2 ? moss : 0x536c38,
            7,
            k,
          );
        b.add(
          rock,
          x - side * rng() * 1.95,
          y + 0.04,
          z + rng() * 2.5,
          0.49,
          0.47 * rng(),
          0.46,
          stone,
          7,
          k,
        );
      }
    }
    pillar(ctx, side * 5.96, -17.4, 10.6, 1.14);
    b.beam([side * 3.4, y + 15.66, -17.4], [side * 1.85, y + 12.14, -17.4], 0.093, 0.11, brass);
  }
  // Leave an opening around the hanging sun.
  for (let j = 0; j < 21; j++) {
    const a = ((j + 0.5) * PI) / 21;
    b.box(5.91 * cos(a), y + 11.1 + 5.91 * sin(a), -17.4, 1.59, 0.884, 1.68, j % 4 ? stone : shade, 7, a);
  }
  const cy = y + 9.5;
  for (const r of [2.84, 3.25]) b.add(hoop, 0, cy, -17.38, r, r, r, brass);
  for (let i = 0; i < 12; i++) {
    const a = (PI * i) / 6;
    b.add(point, 1.97 * cos(a), cy + 1.97 * sin(a), -17.38, 0.33, 1.86, 0.21, brass, 0, a - PI / 2);
  }
  glass.shade = (_, n) => 0.47 + 0.4 * n.z + 0.25 * n.y;
  glass.add(rock, 0, cy, -17.37, 1.41, 1.41, 1.14, 0x8af3ed);
  glass.shade = null;
}
