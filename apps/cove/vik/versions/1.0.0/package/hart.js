import { crest, armor } from './carapace.js';
import * as T from './three.js';
import { Batch } from './village.js';
import { randomStream } from './valley.js';
import { idol } from './longwalk.js';
const { PI, abs, cos, sin, max, pow } = Math,
  tau = PI * 2;
import { sweep, surface, lathe, section, gauss } from './relief-sculpt.js';
import { cliff, grove } from './outcrop.js';
const limestone = 0x768588,
  chalk = 0xb2b7ad,
  seam = 0x3c4841,
  patina = 0x3d5b5a,
  flint = 0x2f3e46;
const globe = new T.SphereGeometry(1, 32, 19);
const sides = [-1, 1];
const muzzle = [
  [-24, 0.02, 0.06, 1],
  [-20, 12, 13, 1],
  [-11, 18, 21, 0],
  [1, 19.6, 21, 0],
  [10, 18, 18, 0],
  [19, 13.4, 13.1, -1.8],
  [27, 10.6, 10, -3.5],
  [39, 10, 9, -4.4],
  [46, 10.4, 9, -4.1],
  [51, 8.5, 6.3, -4.3],
  [54, 0.05, 0.21, -3.7],
];
function facePoint(a, z) {
  const [x, h, m] = section(muzzle, z);
  const inset = gauss(abs(a) - 1.19, z - 10, 0.263, 7.1);
  const bridge = gauss(a, z - 22, 0.41, 14);
  const cheek = gauss(abs(a) - 1.86, z - 2, 0.55, 13);
  return [sin(a) * (x - 2.9 * inset + 1.8 * cheek), m + cos(a) * (h - 1.6 * inset + 1.4 * bridge), z];
}
function head(b) {
  surface(b, 92, 68, chalk, (u, v) => facePoint((u - 0.5) * tau, -24 + 78 * v), true);
  b.add(globe, 0, -1.53, 50.1, 7.86, 3.2, 5.04, flint, 0, 0, 0, 0.23);
  for (const s of sides) {
    b.add(globe, s * 6.1, -1.8, 53.59, 2.34, 1.29, 1.07, 0x222e2a, 0, s * 0.38, s * 0.6);
    function cut(path, width, c) {
      sweep(
        b,
        path.map(([a, z, r]) => {
          const [x, y] = facePoint(a, z);
          return [s * (x + r), y, z];
        }),
        width,
        c,
        12,
        23,
      );
    }
    cut(
      [
        [1.13, 1, 0],
        [1.24, 6, 0.34],
        [1.34, 11, 0.38],
        [1.39, 14, 0.41],
        [1.42, 18, 0.16],
      ],
      [0.04, 1.04, 1.16, 0.78, 0.02],
      seam,
    );
    cut(
      [
        [1.1, -1, 0.16],
        [1.12, 5, 0.28],
        [1.18, 10, 0.28],
        [1.29, 15, 0.3],
        [1.4, 18, 0.1],
      ],
      [0.14, 1.43, 1.56, 0.89, 0.09],
      limestone,
    );
    cut(
      [
        [1.51, 6, 0.16],
        [1.66, 12, 0.28],
        [1.92, 14, 0.31],
        [2.11, 12, 0.11],
      ],
      [0.13, 1, 0.59, 0.04],
      patina,
    );
    cut(
      [
        [1.86, 30, 0],
        [1.89, 38, 0.13],
        [1.87, 47, 0.16],
        [1.91, 52, 0.07],
      ],
      [0.02, 0.39, 0.53, 0.07],
      seam,
    );
    for (let j = 0; j < 4; j++) {
      cut(
        [
          [0.52 + j * 0.16, -13, 0.6],
          [0.58 + j * 0.16, -2, 1.62],
          [0.68 + j * 0.16, 9, 1.94],
          [1.01 + j * 0.075, 16, 0.53],
          [1.23, 24, 0.08],
        ],
        [0.18, 2.38 - j * 0.2, 1.44, 0.86, 0.03],
        j === 2 ? 0xa78755 : j === 3 ? seam : limestone,
      );
    }
    cut(
      [
        [1.46, 11, 0.24],
        [1.71, 20, 0.69],
        [1.72, 31, 0.26],
        [1.69, 46, 0.04],
      ],
      [0.42, 0.82, 0.52, 0.04],
      0xad8955,
    );
    // Narrow cheek flutes along the temple.
    for (let i = 0; i < 4; i++)
      cut(
        [
          [1.16 + i * 0.148, -17, 0],
          [1.38 + i * 0.158, -10, 0.31],
          [1.56 + i * 0.17, -3, 0.03],
        ],
        [0.01, 1.06, 0.04],
        limestone,
      );
  }
}
function ear(b, s) {
  for (const back of [0, 1]) {
    const point = (t, f) => {
      const w = pow(max(0.0001, sin(t * PI)), 0.72);
      return [
        s * (13 + 31 * t + f * 6 * w),
        137 + 24 * t - 9 * t * t - f * 10 * w,
        9 - 18 * t + (back ? -6 : 5 * f * f - 1) * w + sin(t * PI) * 6,
      ];
    };
    surface(b, 24, 30, back ? limestone : patina, (u, v) => point(v, u * 2 - 1), (s === 1) !== !!back);
    if (!back)
      for (const f of [-1, 1]) {
        const points = Array.from({ length: 9 }, (_, j) => point(j / 8, f));
        sweep(b, points, [1.1, 2.2, 2.35, 2.14, 1.96, 1.54, 1.02, 0.64, 0.074], chalk);
      }
  }
}
function antler(b, s) {
  const beam = (path, r, c = limestone) => {
    const points = path.map(([x, y, z]) => [
      x * s,
      y + (s > 0 ? 0 : sin((y - 140) * 0.034) * 7),
      z + (s > 0 ? 0 : -(y - 140) * 0.21),
    ]);
    crest(b, points, r, c, [0, 0, 1], 0.91, 0.197, 16, Math.max(12, 7 * points.length));
    const grain = points.map(([x, y, z], i) => [x + 0.22 * r[i] * s, y, z + 0.85 * r[i]]);
    sweep(
      b,
      grain,
      r.map((d) => 0.13 * d),
      0xb29361,
      7,
      12,
    );
  };
  beam(
    [
      [10, 141, 17],
      [19, 154, 12],
      [33, 165, 2],
      [54, 177, -14],
      [66, 191, -25],
      [69, 207, -30],
      [67, 220, -24],
    ],
    [6.8, 5.7, 4.76, 4.49, 3.58, 2.37, 0.06],
  );
  beam(
    [
      [19, 153, 13],
      [23, 162, 22],
      [24, 176, 34],
      [21, 188, 38],
    ],
    [4.58, 3.31, 2.19, 0.07],
    chalk,
  );
  beam(
    [
      [23, 166, 26],
      [27, 171, 39],
      [26, 179, 48],
    ],
    [2.8, 1.82, 0.03],
  );
  beam(
    [
      [31, 164, 3],
      [35, 177, 8],
      [33, 191, 8],
      [28, 209, 1],
    ],
    [4.21, 3.51, 2.02, 0.1],
    chalk,
  );
  beam(
    [
      [53, 176, -14],
      [57, 187, -10],
      [57, 205, 3],
      [50, 218, 7],
    ],
    [4.36, 3.12, 2.31, 0.09],
    chalk,
  );
  beam(
    [
      [57, 202, 2],
      [59, 209, 13],
      [57, 216, 22],
    ],
    [2.4, 1.94, 0.08],
  );
  beam(
    [
      [63, 186, -21],
      [72, 192, -39],
      [78, 209, -50],
      [77, 224, -51],
    ],
    [3.8, 3.03, 2.04, 0.1],
  );
  beam(
    [
      [69, 202, -29],
      [66, 210, -41],
      [57, 224, -46],
      [54, 235, -42],
    ],
    [2.79, 2.43, 1.33, 0.07],
    chalk,
  );
  beam(
    [
      [73, 194, -41],
      [86, 202, -49],
      [92, 214, -52],
    ],
    [2.38, 1.63, 0.08],
  );
}
export function carvedHart(scene) {
  const b = new Batch(),
    rng = randomStream(36);
  b.shade = (p, n) => 0.92 + 0.11 * n.y + 0.045 * sin(0.58 * p.y + 0.14 * p.x);
  const neck = [
    [-16, 38, 52, -7],
    [0, 42, 49, -7],
    [29, 34, 41, -5],
    [55, 27, 33, -3],
    [86, 21, 25, -1],
    [114, 17, 21, 4],
    [129, 15, 18, 9],
    [140, 0.4, 0.6, 11],
  ];
  lathe(
    b,
    neck,
    limestone,
    (a, y) => [
      (0.7 + 0.45 * cos(a)) * sin(16 * a + 0.023 * y) + 1.2 * cos(8 * a + 0.03 * y),
      0.71 * cos(a * 9),
    ],
    72,
    100,
  );
  b.at(0, 128, 19, 0, () => {
    b.origin.multiply(new T.Matrix4().makeRotationX(0.63));
    head(b);
  });
  const trees = [];
  for (const s of sides) {
    antler(b, s);
    ear(b, s);
    // Long, swept locks cut through the dark planes of the neck.
    for (let j = 0; j < 10; j++) {
      const x = (u) => s * (u + j * 1.94);
      crest(
        b,
        [
          [x(5), 122 - j, 32 - 1.9 * j],
          [x(9), 97 - j, 32 - 1.83 * j],
          [x(14), 67 - j, 36 - 2.03 * j],
          [x(16), 42 - j, 42 - 2.31 * j],
          [x(9), 26 - j * 1.52, 47 - 2.36 * j],
        ],
        [1, 3.37, 4.01, 3.3, 0.19],
        [0x3a5257, 0x708384, 0x9a9f91][j % 3],
        [1, 0, 0],
        0.78,
        0.11,
        11,
        18,
      );
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (5 + 6 * j);
      sweep(
        b,
        [
          [x, 97, 21 - j * 4],
          [x * 1.19, 85 - j * 3, 27 - j * 3.1],
          [x * 1.54, 70 - j * 4, 33 - j * 3],
          [x * 1.67, 50 - j * 5, 41 - j * 4],
        ],
        [0.11, 0.85, 1.11, 0.02],
        0xcda66a,
        9,
        13,
      );
    }
    for (let i = 0; i < 10; i++) {
      const a = 0.27 + i * 0.247;
      const strand = [];
      for (let j = 0; j < 6; j++) {
        const t = j / 5,
          y = 119 - 9 * cos(a) - (84 - 12 * sin(2 * a)) * t + 3 * cos(i * 1.24);
        const [w, d, z] = section(neck, y),
          f = a - 0.29 * sin(t * PI) + 0.2 * t;
        strand.push([s * (w + 2.9 * sin(t * PI)) * sin(f), y, z + (d + 4 * sin(t * PI)) * cos(f)]);
      }
      sweep(b, strand, [0.13, 3.54, 5.83, 5.15, 3.21, 0.12], i % 2 ? 0x526368 : limestone);
    }
    sweep(
      b,
      [
        [s * 25, 42, -5],
        [s * 30, 21, 7],
        [s * 26, 12, 29],
        [s * 18, 9, 59],
        [s * 14, 7, 76],
      ],
      [13, 16, 13.6, 8.6, 7.2],
      limestone,
      22,
    );
    b.add(globe, s * 14, 6, 78, 8, 7.7, 11, flint, 0, 0, -s * 0.34);
  }
  b.add(globe, 0, 18, -48, 49, 38, 71, 0x8a9083);
  for (let j = 0; j < 66; j++) {
    const a = (j * tau) / 66,
      h = 8 + 11 * rng(),
      x = 49 * sin(a),
      z = 66 * cos(a) - 33;
    cliff(b, x, h * 0.37, z, 13, h, 16, j % 3 ? 0x69756d : 0x8b8f80, 0.19 * cos(a), a);
    if (j % 3 === 0) trees.push([x, h * 0.99, z, 10 + rng() * 15]);
  }
  for (let j = 0; j < 24; j++) {
    const a = tau * rng(),
      x = sin(a) * 31,
      z = -55 + cos(a) * 28;
    cliff(b, x, 41, z, 24, 14, 21, j % 3 ? 0x60705b : 0x717e55, 0.07, a);
    trees.push([x, 50, z, 14 + rng() * 21]);
  }

  const model = armor(scene, b, 0.22, 0.31);
  model.name = 'The Sleeping Hart';
  model.position.set(idol.x, idol.y, idol.z);
  model.rotation.y = idol.yaw;

  return { model, trees };
}
export function hart(scene, shared) {
  const { model, trees } = carvedHart(scene);
  grove(model, shared, trees);
  return model;
}
