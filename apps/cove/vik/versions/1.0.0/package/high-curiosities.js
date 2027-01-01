import { armor, crest } from './carapace.js';
import { planting, diffusion } from './alpine-art.js';
import {
  T,
  Batch,
  sweep,
  surface,
  randomStream,
  finish,
  group,
  cone,
  egg,
  pole,
  pebble,
  hoop,
  sides,
  tau,
  gold,
  tar,
  honey,
  red,
  ice,
  flecks,
  cottage,
  bell,
} from './wonder-art.js';
import { smooth } from './valley.js';
const { sin, cos, PI, hypot, abs, max, min } = Math;
export function snowGarden(g) {
  const plants = planting(g);
  const b = new Batch(),
    rng = randomStream(1737);
  for (let k = 0; k < 19; k++) {
    const a = k * 2.398,
      r = 10 + 10 * rng();
    plants.tree(r * cos(a), 0, r * sin(a), 6 + 8 * rng(), 823 + k, true);
  }
  for (let i = 0; i < 108; i++) {
    const r = 4 + 16 * rng(),
      x = r * cos(i * 2.4),
      z = r * sin(i * 2.4);
    for (let k = 0; k < 7; k++) {
      const w = rng() * 1.35;
      plants.flower(
        x + w * cos(k * 2.4),
        r < 11 ? 0.077 : 0,
        z + w * sin(k * 2.4),
        0.19 + 0.33 * rng(),
        (i + (k % 2)) % 4,
        1 + i * 7 + k,
      );
    }
  }
  for (let i = 0; i < 44; i++) {
    const r = 11 * sin(i * 3.917);
    b.add(pebble, r * cos(i * 2.4), -0.046, r * sin(i * 2.4), 3.6, 0.18, 3.68, 0xe3f6ff);
  }
  finish(g, b);
  plants.draw();
  const snow = flecks(
    g,
    2140,
    (i, t) => {
      const a = 5.71 * i + t * 0.11,
        r = 14 * sin(i * 11.67);
      return [cos(a) * r + sin(i + t), 18 - ((i * 17.35 + t * (0.92 + (i % 3) * 0.36)) % 18), sin(a) * r];
    },
    0.111,
    0xffffff,
  );
  return (p) => snow(p.time);
}
export function ribs(g, map) {
  const b = new Batch();
  const ivory = 0xd5c9ae;
  for (let k = 0; k < 15; k++) {
    const z = (k - 7) * 7,
      h = 1 - 0.4 * ((k - 6) / 9) ** 2;
    for (const s of sides) {
      sweep(
        b,
        [
          [0, h * 51, z],
          [s * 18 * h, 46 * h, z],
          [s * 29 * h, 32 * h, z + 1],
          [s * 30 * h, 18 * h, z + 3],
          [s * 24 * h, -4, z + 6],
        ],
        [2.1, 2.45, 1.9, 1.14, 0.63],
        ivory,
        12,
        29,
        0.61,
      );
      sweep(
        b,
        [
          [0, h * 51, z],
          [0, h * 54, z - 2],
          [0, h * 59, z - 5],
        ],
        [1.6, 1.1, 0.24],
        ivory,
        8,
      );
      if (k % 3 === 1)
        cottage(
          b,
          s * (10 + h * 5),
          0,
          z,
          (-s * PI) / 2,
          k % 2 ? red : honey,
          k % 2 ? 0x545d6e : 0x55733b,
          1.59,
        );
    }
    b.add(egg, 0, 51 * h, z, 3.4, 3.1, 4.9, ivory);
  }
  for (const s of sides) {
    sweep(
      b,
      [
        [0, 0, -64],
        [s * 8, 1, -60],
        [s * 15, 6, -55],
        [s * 13, 12, -48],
        [s * 9, 26, -45],
        [0, 38, -49],
      ],
      [0.29, 1.5, 3, 5.6, 6, 3],
      ivory,
    );
    b.add(egg, s * 14, 12, -47, 3.4, 3.6, 3.8, 0x333638);
    for (let j = 0; j < 9; j++) b.add(cone, s * (7 + j * 0.9), 1, -62 + 1.6 * j, 0.64, 5, 0.61, 0xe6deb7);
  }
  finish(g, b, map);
}
export function miners(g, map, glow) {
  const b = new Batch(),
    rng = randomStream(4172);
  // Continuous arched vault with a cutout at the old mine entrance.
  surface(b, 64, 32, 0x283954, (u, v) => {
    const a = 0.138 + u * (tau - 0.276),
      h = (v * PI) / 2;
    const r = 38 * cos(h) * (1 + 0.055 * sin(17 * a + h * 8) + 0.037 * cos(31 * a - h * 17));
    return [r * sin(a), 32 * sin(h) - 0.65, r * cos(a)];
  });
  for (let i = 0; i < 77; i++) {
    const a = 0.265 + ((tau - 0.53) * i) / 76,
      r = 36 + rng() * 5;
    b.add(pebble, sin(a) * r, 7 + rng() * 4, cos(a) * r, 3.4 + rng() * 4, 11 + rng() * 12, 5, 0x334462);
    b.add(cone, 18 * sin(a), 23 + rng() * 3, 18 * cos(a), 1.5, 4 + 12 * rng(), 2, 0x465f81, 0, PI);
  }
  b.box(0, 21, 23, 11, 18, 21, 0x323f55);
  for (const z of [28, 33, 38, 43]) {
    for (const s of sides) b.box(s * 4.47, 4.44, z, 0.74, 9, 0.8, honey, 6);
    b.box(0, 8.69, z, 10, 0.68, 0.87, tar, 5);
    b.add(egg, 0, 7.7, z, 0.3, 0.49, 0.3, 0xffbb47);
  }
  b.add(pole, 0, -0.4, 0, 37, 0.96, 37, 0x313352);
  b.add(pole, 0, -0.043, 0, 21, 0.34, 21, 0x063257);
  for (let k = 0; k < 116; k++) {
    const a = k * 2.4;
    b.add(pebble, 21 * cos(a), -0.08, 21 * sin(a), 1.16, 0.51, 1.16, 0x42536e);
  }
  for (let j = 0; j <= 20; j++) b.box(0, 0.21, 22 - j * 0.63, 4.14, 0.24, 0.61, honey, 5);
  finish(g, b, map);
  for (let i = 0; i < 142; i++) {
    const a = 0.23 + rng() * (tau - 0.46),
      r = 21 + 10 * rng();
    b.add(
      cone,
      r * sin(a),
      0.31,
      r * cos(a),
      0.45 + rng(),
      1 + rng() * 10,
      0.8,
      i % 2 ? ice : 0x9f91d3,
      0,
      sin(i) * 0.49,
    );
  }
  finish(g, b, null, { emissive: 0x174996 });
  for (let i = 0; i < 83; i++) {
    const a = i * 2.4,
      r = 17 + 4 * Math.sin(13 * i);
    b.add(egg, Math.cos(a) * r, 0.49, Math.sin(a) * r, 0.12, 0.29, 0.12, 0x70eeff);
  }
  const shine = finish(g, b, null, { emissive: 0x87e9ff });
  shine.rotation.y = 0.3;
  const orbs = flecks(
    g,
    1860,
    (i, t) => {
      const a = 2.39 * i + 0.004 * t,
        r = 20 * sin(i * 2.67);
      return [
        cos(a) * r,
        i % 2 ? 28 - 0.014 * r * r + 2.3 * cos(i * 143 + t * 0.36) : 0.22 + 0.14 * sin(i * 67 + t * 1.2),
        sin(a) * r,
      ];
    },
    0.186,
    0xb0fffd,
  );
  glow.position.copy(g.position);
  glow.position.y += 3;
  glow.position.z += 7;
  return (p) => {
    orbs(p.time);
    glow.intensity = 63 + 12 * cos(p.time);
  };
}
export function feast(g, map) {
  const b = new Batch();
  b.add(pole, 0, -4, 0, 42, 8, 42, 0x918678, 2);
  for (const s of sides)
    for (const d of sides) {
      b.add(pebble, s * 23, -27, d * 22, 9, 26, 8, 0x777269);
      b.add(pole, s * 23, -10, d * 22, 11, 6, 11, 0x8f8372, 2);
    }
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36;
    b.at(42 * sin(a), -4, 42 * cos(a), a, () => {
      b.box(0, 0, 0, 4.6, 4.6, 0.31, 0x54483d, 0, 0.785);
      b.box(0, 0, 0.28, 3.2, 3.2, 0.31, 0xa9916c, 0, 0.785);
    });
  }
  for (const [x, z, r] of [
    [-10, 7, 8.5],
    [17, -16, 6.6],
  ]) {
    b.at(x, 0, z, 0, () => {
      for (let j = 0; j < 29; j++)
        b.at(r * sin((j * tau) / 29), r, r * cos((j * tau) / 29), (j * tau) / 29, () =>
          b.box(0, 0, 0, r * 0.21, 2 * r, 0.74, j % 3 ? honey : 0xa2582d, 6),
        );
      b.add(pole, 0, 1.83 * r, 0, r - 0.26, 0.4, r - 0.26, 0x783614);
      for (const h of [0.12, 1.83, 2]) b.add(hoop, 0, h * r, 0, r, r, r, gold, 0, 0, 0, PI / 2);
      sweep(
        b,
        [
          [-r, 1.69 * r, 0],
          [-1.58 * r, 1.47 * r, 0],
          [-1.6 * r, r * 0.62, 0],
          [-r, r * 0.42, 0],
        ],
        1,
        gold,
      );
    });
  }
  b.add(egg, 16, 1.26, 6, 13, 1.1, 7, 0xc2b39b);
  for (let j = 0; j < 12; j++) {
    const a = j * 2.4,
      r = 2 + (5 * (j % 4)) / 4;
    b.add(egg, 16 + 1.6 * cos(a) * r, 2.56, sin(a) * r + 6, 1.63, 1.9, 1.6, [red, 0xb2b735, 0xf1aa38][j % 3]);
    b.add(pole, 16 + 1.6 * cos(a) * r, 4.51, sin(a) * r + 6, 0.09, 0.65, 0.09, tar, 0, 0.31);
    b.add(egg, 16 + 1.6 * cos(a) * r + 0.56, 4.66, sin(a) * r + 6, 0.8, 0.16, 0.42, 0x7caa46, 0, 0.42);
  }
  for (let i = 0; i < 3; i++) b.box(-10 + i * 1.53, 0.47, -14, 0.85, 0.88, 7, 0xb3b8be, 7);
  b.box(-8.5, 0.47, -23, 2.6, 0.96, 14, 0x6b4633, 5);
  b.add(egg, 0, 1.8, -29, 6.2, 2, 4, 0xbd712c);
  finish(g, b, map);
}
export function chapel(g, map) {
  const plants = planting(g);
  const b = new Batch();
  cottage(b, 0, 0, 0, 0, 0x843e26, 0x364953, 2.04);
  for (const s of sides) for (const k of sides) b.box(s * 2.51, 14, k * 2.5, 0.5, 11, 0.5, tar, 6);
  b.box(0, 11, 0, 6.6, 0.62, 6.6, tar, 5);
  b.box(0, 19, 0, 6.6, 0.62, 6.6, honey, 5);
  const fir = 0x543428,
    stain = 0x8a4a29,
    brass = 0xe2a858,
    slate = 0x304859,
    powder = 0xe7f8ff;
  const rng = randomStream(3043);
  // The steep roofs shed snow onto the lower galleries. Only the gable
  // ends, cross braces and carved beam tips extend past the timber walls.
  function pyramid(y, r, h) {
    for (let i = 0; i < 4; i++) {
      b.at(0, 0, 0, (i * PI) / 2, () => {
        const n = Math.ceil(h / 0.43);
        for (let j = 0; j < n; j++) {
          const v = j / n,
            w = r * (1 - v),
            d = r / n;
          b.box(
            0,
            y + v * h,
            w,
            2 * w + 0.29,
            0.245,
            Math.hypot(d, h / n) + 0.14,
            j % 2 ? slate : 0x385768,
            3,
            0,
            0,
            Math.atan2(h, r),
          );
        }
        b.box(0, y - 0.12, r, r * 2 + 0.92, 0.33, 0.51, stain, 5);
        b.box(0, y + 0.16, r + 0.08, r * 2 + 0.32, 0.22, 0.58, powder);
        for (const s of sides) {
          b.beam([s * r, y, r], [0, y + h, 0], 0.21, 0.25, brass);
          b.beam([s * (r - 0.86), y - 0.2, r], [s * (r + 0.57), y + 0.82, r], 0.16, 0.29, brass);
        }
      });
    }
  }
  pyramid(18.65, 4.4, 6.83);
  pyramid(22.67, 2.8, 6.4);
  pyramid(26.44, 1.67, 5.87);
  for (let i = 0; i < 4; i++) {
    b.at(0, 0, 0, (i * PI) / 2, () => {
      for (const s of sides) {
        b.beam([s * 2.47, 16.9, 2.51], [s * 0.85, 18.6, 2.51], 0.26, 0.34, stain);
        b.beam([s * 2.43, 13.8, 2.51], [s * 1.44, 12.6, 2.51], 0.23, 0.28, stain);
        for (const y of [12.61, 16.71, 17.05, 18.44]) b.box(2.51 * s, y, 2.51, 0.74, 0.18, 0.74, brass);
      }
      b.box(0, 12.78, 2.66, 5.9, 0.29, 0.43, stain, 5);
      b.box(0, 14.13, 2.66, 5.9, 0.22, 0.34, fir, 5);
      for (let j = -5; j <= 5; j++) b.box(j * 0.41, 13.41, 2.66, 0.14, 1.28, 0.14, stain, 6);
    });
  }
  for (const s of sides) {
    // Paired curling ridge ends and layered planks set into the snowy verge.
    b.beam([0, 13.69, 8.85], [7.83 * s, 7.89, 8.85], 0.41, 0.62, fir);
    b.beam([0, 13.97, 8.92], [8.08 * s, 7.95, 8.92], 0.37, 0.21, brass);
    b.beam([0, 14.09, 8.81], [7.86 * s, 8.48, 8.81], 0.9, 0.26, powder);
    sweep(
      b,
      [
        [0.27 * s, 13.41, 8.82],
        [-0.6 * s, 14.84, 8.91],
        [-1.47 * s, 15.43, 8.8],
        [-2.18 * s, 15.39, 8.85],
        [-2.4 * s, 15.93, 8.89],
      ],
      [0.32, 0.28, 0.31, 0.18, 0.021],
      stain,
      9,
    );
    b.add(egg, 1.63 * s, 15.56, 9.06, 0.107, 0.11, 0.081, brass);
    for (let k = 0; k < 21; k++) {
      const x = 0.89 + k * 0.326,
        h = 0.32 + 1.04 * rng() ** 2;
      b.add(cone, s * x, 13.26 - 0.743 * x - 0.5 * h, 8.94, 0.09, h, 0.09, k % 2 ? 0x9fcaca : powder, 0, PI);
    }
    for (let j = 0; j < 13; j++) {
      const z = -7.54 + j * 1.285;
      b.add(egg, 7.26 * s, 7.77, z, 0.74, 0.24 + rng() * 0.22, 1.35, powder);
      b.box(6.27 * s, 3.56, z * 0.81, 0.44, 7.16, 0.22, fir, 6);
    }
    for (const y of [0.18, 0.57, 5.64, 7.19]) {
      b.box(s * 4.22, y, 7.23, 4.16, 0.21, 0.26, stain, 5);
      b.box(s * 6.17, y, 0, 0.29, 0.22, 14.3, stain, 5);
    }
    for (const x of [2.84, 5.43]) {
      b.box(s * x, 3.61, 7.29, 0.21, 5.46, 0.24, fir, 6);
      for (const y of [1.54, 2.24, 5.56]) b.box(s * x, y, 7.39, 0.31, 0.16, 0.32, brass);
    }
    const x = s * 4.08;
    b.box(x, 3.94, 7.42, 1.77, 2.04, 0.13, 0xffbd62);
    for (let j = -1; j < 2; j++) {
      b.box(x + j * 0.56, 3.94, 7.51, 0.096, 2.3, 0.15, fir, 6);
      b.box(x, 3.94 + j * 0.53, 7.52, 2.19, 0.084, 0.14, fir, 5);
    }
    b.box(x, 5.26, 7.63, 2.65, 0.21, 0.77, fir, 5);
    b.box(x, 5.38, 7.63, 2.7, 0.12, 0.82, powder);
    // A sheltered doorway that leaves the original walking gap intact.
    const a = 1.91 * s;
    b.box(a, 2.37, 8.94, 0.27, 4.71, 0.28, fir, 6);
    b.box(a, 4.38, 8.14, 0.37, 0.29, 2.77, stain, 5);
    for (const y of [0.22, 0.43, 0.61, 3.57, 4.11, 4.29])
      b.box(a, y, 8.94, 0.43, 0.136, 0.42, y > 3 ? brass : stain);
    b.beam([a, 3.52, 8.95], [a * 0.48, 4.61, 8.95], 0.18, 0.17, stain);
    b.box(1.22 * s, 5.48, 8.18, 3.49, 0.24, 3.28, slate, 3, -s * 0.693);
    b.box(1.22 * s, 5.67, 8.18, 3.59, 0.18, 3.38, powder, 0, -s * 0.693);
    b.beam([0, 6.61, 9.87], [2.64 * s, 4.39, 9.87], 0.22, 0.28, fir);
    b.beam([0, 6.78, 9.9], [2.64 * s, 4.55, 9.9], 0.17, 0.11, brass);
    b.add(pole, 2.08 * s, 4.31, 9.55, 0.041, 0.93, 0.041, fir);
    b.add(pole, 2.08 * s, 3.69, 9.55, 0.24, 0.6, 0.24, 0xffc56f);
    b.add(cone, 2.08 * s, 4.13, 9.55, 0.41, 0.28, 0.41, slate);
    b.add(pole, 2.08 * s, 3.34, 9.55, 0.29, 0.12, 0.29, fir);
    diffusion(g, 0xff9d37, 2.08 * s, 3.65, 9.73, 2.26, 2.26, 0.47);
    diffusion(g, 0xffc66e, x, 3.95, 7.78, 4.37, 4.6, 0.29);
  }
  // Recess the amber glass behind the raised tracery.
  b.add(pole, 0, 9.89, 7.84, 1.57, 0.22, 1.57, fir, 0, 0, 0, PI / 2);
  b.add(pole, 0, 9.89, 8, 1.21, 0.12, 1.21, 0xffcf6c, 0, 0, 0, PI / 2);
  for (const r of [1.52, 1.24, 0.38]) b.add(hoop, 0, 9.89, 8.1, r, r, r, brass);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    b.beam([0, 9.89, 8.13], [1.25 * cos(a), 9.89 + 1.25 * sin(a), 8.13], 0.084, 0.097, fir);
  }
  diffusion(g, 0xffc676, 0, 9.89, 8.26, 5.4, 5.4, 0.29);
  for (let i = 0; i < 15; i++) {
    const r = 0.73 + rng() * 0.34,
      z = 9 + i * 0.94;
    b.add(
      pebble,
      0.51 * sin(i * 0.61),
      -0.006,
      z,
      1.24 * r,
      0.13,
      r * 0.88,
      i % 2 ? 0x6e777a : 0x858788,
      0,
      0,
      rng() * PI,
    );
  }

  b.add(pole, 0, 32, 0, 0.17, 4, 0.17, gold);
  b.add(egg, 0, 33, 0, 0.53, 0.53, 0.53, gold);
  for (const s of sides)
    for (let k = 0; k < 9; k++)
      plants.tree((13 + sin(k * 2) * 3) * s, 0, k * 3 - 12, 7 + 3 * sin(k * 1.4), 137 + k + 122 * s, true);
  finish(g, b, map);
  plants.draw();
  bell(b, 0, 0, 0, 2.1);
  const bronze = finish(g, b);
  bronze.position.y = 17.9;
  return (p, gust) => {
    bronze.rotation.x = gust * 0.88 * sin(p.time * 3.6);
  };
}
export function watcher(g) {
  const b = new Batch();
  for (let i = 0; i < 33; i++) {
    const x = (i - 16) * 5;
    b.add(
      pebble,
      x,
      20,
      -50 + abs(x) * 0.33,
      12,
      73 - abs(x) * 0.46 + 9 * sin(i * 3.8),
      17,
      0x4c5967,
      0,
      x * 0.003,
      i,
    );
    b.add(pebble, x, 79 - abs(x) * 0.46 + 9 * sin(i * 3.8), -48 + abs(x) * 0.33, 10, 16, 15, 0xe1efff);
  }
  for (const s of sides)
    for (let k = 0; k < 3; k++) {
      sweep(
        b,
        [
          [-51, 36 + s * k * 6, -14],
          [-30, 37 + s * (9 + k * 6), -17],
          [1, 39 + s * (12 + k * 6), -19],
          [32, 39 + s * (9 + k * 6), -17],
          [50, 41 + s * k * 6, -14],
        ],
        [5, 6, 7.9, 6, 4],
        k % 2 ? 0x536272 : 0x384352,
      );
    }
  for (const s of sides)
    for (let j = 0; j < 58; j++) {
      const a = (j / 57) * Math.PI,
        r = 18 + 4 * Math.sin(j * 2.55);
      b.add(
        pebble,
        (36 + (j % 4) * 3) * cos(a),
        39 + s * (15 + r * sin(a)),
        -15 + 0.6 * sin(j * 8.6),
        7,
        5 + 5 * sin(a),
        5.61,
        [0x667684, 0x596a79, 0x6a7580, 0x8d9ba5][j % 4],
        0,
        s * 0.64 * cos(a),
        j,
      );
    }
  for (const d of sides) {
    for (let j = 0; j < 6; j++) {
      const h = j * 4.1;
      const ledge = (x, y, z) => [x, 38 + d * (y + h), z];
      crest(
        b,
        [
          ledge(-63, 1, -26),
          ledge(-41, 3, -10),
          ledge(-21, 11, -8.3),
          ledge(3, 12, -9.11),
          ledge(28, 9, -9.3),
          ledge(53, 3, -11.2),
          ledge(69, 7, -25),
        ],
        [0.14, 4.8, 3.7, 3.6, 4.3, 5.8, 0.05],
        [0x223342, 0x586e79, 0x3e5563, 0x516474][j % 4],
        [0, 1, 0],
        1.13,
        0.15,
        10,
        26,
      );
    }
  }
  // Fractured stone wedges cross several beds at a time.
  for (const d of sides) {
    for (let j = 0; j < 20; j++) {
      const x = j * 5.2 - 49,
        edge = abs(x / 51),
        n = sin(1.62 * j),
        h = 12 - 10 * edge * edge + 2 * abs(n);
      crest(
        b,
        [
          [x, 38 + d * (h + 2), -13],
          [x - 2 * n, 38 + d * (h + 9), -6],
          [x - 6 * n, 38 + d * (h + 16), -5],
          [x - 7 * n, 38 + d * (h + 32 + 7 * n), -18],
        ],
        [0.3, 3 + abs(n) * 1.67, 4.1, 0.38],
        [0x445968, 0x304156, 0x57707c, 0x293848][j % 4],
        [1, 0, 0],
        0.87,
        0.17,
        10,
        11,
      );
    }
  }
  for (let i = 0; i < 45; i++) {
    const x = i * 1.57 - 33,
      h = 50 - x * x * 0.0064;
    crest(
      b,
      [
        [x, h + 4, -6],
        [x - 0.09, h + 1, -6.41],
        [x - 0.66, h - 1 - 4 * abs(sin(i * 1.43)), -6.57],
      ],
      [0.94, 0.52, 0.01],
      i % 3 === 0 ? 0xd0e6ed : 0x7c9fb9,
      [0, 0, 1],
      0.71,
      0.21,
      6,
      6,
    );
  }
  armor(g, b, 0.43, 0.69);
  const eye = group(g, 0, 38, -18);
  b.add(egg, 0, 0, 0, 36, 12, 7, 0x121e2a);
  finish(eye, b);
  const iris = group(eye);
  b.add(egg, 0, 0, 6.6, 9.9, 10.99, 3.58, 0x126c7a);
  for (let k = 0; k < 118; k++) {
    const a = (k * tau) / 118,
      inner = 2.89 + 0.59 * sin(17 * a),
      outer = 8.21 + sin(k * 3.35);
    const path = (r, z) => [sin(a) * r, cos(a) * r, z];
    crest(
      b,
      [path(inner, 10.22), path(5, 9.84), path(outer, 8.6)],
      [0.11, 0.28, 0.056],
      [0x58c0be, 0x25777a, 0xb5eddb, 0x45919b][k % 4],
      [0, 0, 1],
      0.83,
      0.11,
      6,
      5,
    );
  }
  b.add(egg, 0, 0, 10.13, 1.21, 8.33, 0.52, 0x05101b);
  b.add(egg, -2.52, 2.74, 10.51, 0.84, 0.76, 0.23, 0xecffff);
  b.add(egg, -1.8, 3.57, 10.51, 0.37, 0.4, 0.16, 0xf6fafa);
  finish(iris, b, null, { emissive: 0x02151b });
  diffusion(iris, 0x67eafa, 0, 0, 11, 28, 24, 0.19);
  return (p, gust, dusk) => {
    eye.scale.y = 0.005 + 0.995 * dusk * (1 - 0.97 * max(0, cos(p.time * 0.45)) ** 115);
    iris.position.x = 12 * Math.tanh((p.x - 1008) * 0.034);
    iris.position.y = 1.54 * Math.tanh((p.y - 272) * 0.13);
  };
}
