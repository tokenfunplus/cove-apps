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
} from './wonder-art.js';
const { sin, cos, abs, PI, max, min } = Math;
// Waterline sections meet at two curled stems. The deck, rail, ribs and
// planking all follow this profile, including the narrowing of the ends.
function ship(b) {
  const width = (x) => 8.55 * (1 - (x / 51) ** 2);
  const line = (s, x, h) => [
    x,
    0.92 - 10 * h + 7 * (x / 51) ** 8,
    s * (width(x) * Math.sqrt(1 - h * h) + 0.21),
  ];
  for (const s of sides) {
    for (let j = 0; j < 15; j++) {
      surface(b, 64, 3, [0x7c3921, 0x915330, 0xb06c39, 0x65391e][j % 4], (u, v) => {
        const q = line(s, (u - 0.5) * 102, (j + v) / 15);
        q[2] += 0.16 * s * v;
        return q;
      });
    }
    for (const k of [0, 0.14, 0.43])
      sweep(
        b,
        Array.from({ length: 23 }, (_, i) => line(s, (i - 11) * 4.62, k)),
        0.24,
        k === 0.14 ? gold : tar,
        8,
        50,
      );
    for (let i = -10; i <= 10; i++) {
      const x = i * 4.1,
        z = (width(x) + 0.54) * s;
      b.at(x, 0.08 + 5 * (x / 51) ** 8, z, Math.atan(0.00657 * x * s), () => {
        b.add(pole, 0, 0, 0, 1.65, 0.31, 1.65, tar, 0, 0, 0, PI / 2);
        b.add(pole, 0, 0, s * 0.17, 1.48, 0.12, 1.48, i % 2 ? 0x126072 : red, 0, 0, 0, PI / 2);
        b.add(hoop, 0, 0, s * 0.29, 1.51, 1.51, 1.51, gold);
        b.add(egg, 0, 0, s * 0.28, 0.53, 0.53, 0.34, gold);
        for (let j = 0; j < 4; j++) b.box(0, 0, s * 0.24, 2.85, 0.078, 0.05, 0xffda8f, 0, j * 0.785);
      });
      b.add(pole, x, 0.37, z - 0.95 * s, 0.13, 1.8, 0.13, honey);
    }
    const tip = [
      [39, 1],
      [47, 3.8],
      [51, 8],
      [52, 13],
      [54.4, 16],
      [58, 15.7],
      [58.7, 12.9],
      [57.3, 12.1],
      [56.3, 13.1],
    ].map(([x, y]) => [s * x, y, 0]);
    sweep(b, tip, [1.7, 1.6, 1.35, 1.2, 1, 1, 0.84, 0.61, 0.29], tar);
    for (const k of sides)
      sweep(
        b,
        tip.map(([x, y], j) => [x, y, k * (1.38 - j * 0.132)]),
        0.16,
        gold,
        7,
      );
    for (let j = 0; j < 5; j++)
      sweep(
        b,
        [
          [0, 31, 0],
          [s * (9 + j * 3), 13, -1.35],
          [s * (25 + 4 * j), 1, 0],
        ],
        0.09,
        tar,
        5,
      );
    sweep(
      b,
      [
        [0, 29, 0],
        [s * 2.3, 12, -3.48],
        [s * 6, 0, -7.89],
      ],
      0.12,
      tar,
      6,
    );
    for (let j = 0; j < 2; j++) b.beam([s * 21, 31, 0], [s * 21, 9.8, 1.54], 0.17, 0.16, honey);
  }
  for (let i = -19; i <= 19; i++) {
    const z = i * 0.438;
    b.box(
      0,
      -0.16,
      z,
      Math.min(92, 102 * Math.sqrt(max(0, 1 - abs(z) / 8.58))),
      0.33,
      0.423,
      i % 3 ? honey : 0xa66736,
      5,
    );
  }
  b.add(pole, 0, 18, 0, 0.81, 36, 0.81, tar, 6);
  b.add(pole, 0, 31, 0, 0.48, 47, 0.48, honey, 5, PI / 2);
  for (let i = 0; i < 18; i++)
    surface(b, 5, 20, i % 2 ? 0xffe7ae : 0xb83322, (u, v) => {
      const x = (i + u) / 18 - 0.5;
      return [
        x * (42 - 2 * v),
        30.72 - 21 * v + 1.2 * x * x + v ** 17 * (0.28 * sin(202 * x) + 0.53 * cos(x * 87)),
        0.67 + 1.29 * v + 6.4 * sin(PI * v) * (1 - 0.61 * x * x) + 0.16 * sin(93 * x),
      ];
    });
  b.box(-38, 5.1, 0, 12.8, 0.46, 10.4, 0x4b3123, 5);
  b.box(-43.62, 2.45, 0, 0.6, 5, 8.7, honey, 5);
  for (const s of sides) {
    b.box(-38.2, 2.45, s * 4.19, 11.65, 4.9, 0.5, honey, 5);
    b.box(-32.32, 2.45, 3 * s, 0.58, 4.9, 2.98, honey, 6);
    for (const x of [-43, -38, -33]) b.box(x, 2.5, s * 4.5, 0.42, 5.5, 0.4, tar, 6);
    b.box(-38, 2, 3.68 * s, 2, 1.44, 0.14, 0xffbf66);
  }
  b.box(-39, 0.48, 0.12, 2.11, 0.94, 3, tar, 5);
  b.box(-38.2, 1, 0, 0.84, 0.12, 1.1, 0xffedbf, 0, 0.13);
  b.box(31, 1, 0, 0.48, 2, 0.48, tar, 6);
  b.box(0, 34.1, 0, 1.8, 1.35, 1.8, gold);
  for (let j = 0; j < 64; j++) b.box(-13, -0.625 * j, 7.93, 0.96, 0.13, 0.17, honey, 5);
  for (const s of sides) b.add(pole, -13 + s * 0.41, -20, 7.9, 0.076, 41, 0.076, tar);
}
export function glacierShip(g, map) {
  const b = new Batch(),
    rng = randomStream(6119);
  ship(b);
  finish(g, b, map);
  const rig = group(g, 30, 2, 0);
  rig.rotation.y = PI / 2;
  for (let i = 0; i < 8; i++) b.box(0, 0, 0, 3.75, 0.106, 0.13, honey, 5, (i * PI) / 8);
  b.add(hoop, 0, 0, 0, 1.38, 1.38, 1.38, gold);
  b.add(egg, 0, 0, 0, 0.32, 0.32, 0.27, 0xf9b84d);
  const wheel = finish(rig, b);
  for (const s of sides)
    for (let i = 0; i < 31; i++) {
      const z = (i - 15) * 5,
        x = s * (56 + rng() * 9 + 9 * sin(i * 0.47)),
        h = 57 + 25 * rng() + 14 * sin(i * 0.27);
      b.add(pebble, x, -22, z, 14, h, 10, [0x5093c2, 0x87c5ea, 0x74b4db][i % 3], 0, s * 0.08, 0.25 * i);
      b.add(pebble, x, h * 0.84 - 20, z, 11, h * 0.17, 8, 0xe2f7ff);
      for (let k = 0; k < 3; k++) {
        const y = rng() * h * 0.72 - 36;
        b.add(pebble, x - s * 11, y, z, 2, 6 + rng() * 18, 5, 0x95ddf3, 0, 0.1 * s, 0.27);
      }
    }
  for (let i = 0; i < 111; i++) {
    const x = (rng() - 0.5) * 97,
      s = rng() > 0.5 ? 1 : -1,
      h = 1 + 7 * rng() ** 4;
    b.add(cone, x, -9.3 - h / 2 + 7 * (x / 51) ** 8 + rng(), s * rng() * 2, 0.43, h + 1, 0.48, ice, 0, PI);
  }
  for (let i = 0; i < 23; i++) {
    b.add(pebble, (i - 11) * 5, -17, -61 - rng() * 7, 9, 55 + rng() * 17, 12, 0x609ec3);
  }
  finish(g, b);
  // A dark silhouette swims just behind a broken translucent plane.
  const animal = group(g);
  const ink = 0x234a64;
  sweep(
    b,
    [
      [-23, 0, 0],
      [-20, 1, 0],
      [-13, 1.6, 0],
      [-3, 1.7, 0],
      [8, 0, 0],
      [20, -1, 0],
      [24, 0, 0],
    ],
    [0.1, 4.6, 6.4, 5.6, 3.7, 1.3, 0.6],
    ink,
  );
  for (const s of sides) {
    sweep(
      b,
      [
        [21, 0, 0],
        [24, s * 2, 0],
        [26, s * 6, 0],
        [31, s * 10, 0],
      ],
      [1.1, 2.3, 2, 0.1],
      ink,
      9,
      18,
      0.42,
    );
    sweep(
      b,
      [
        [-9, 0, 0],
        [-7, -4, s * 5],
        [1, -7, s * 7],
        [6, -8, s * 9],
      ],
      [1.7, 1.9, 1, 0.1],
      ink,
    );
  }
  b.add(egg, -17, 1, 5, 0.52, 0.45, 0.39, ice);
  finish(animal, b);
  animal.scale.setScalar(1.5);
  surface(b, 29, 13, 0x82dbf5, (u, v) => [
    (u - 0.5) * 116,
    -43 + v * 86,
    -35 + sin(u * 32) * 1.6 + sin(v * 18),
  ]);
  finish(g, b, null, { transparent: true, opacity: 0.59, depthWrite: false });
  const birds = [];
  for (let j = 0; j < 13; j++) {
    const bird = group(g);
    const wings = sides.map((s) => {
      const wing = group(bird);
      sweep(
        b,
        [
          [0, 0, 0],
          [s * 0.83, 0.31, 0.08],
          [s * 1.45, 0.19, 0.25],
        ],
        [0.17, 0.157, 0.013],
        0xffffeb,
        5,
        6,
        0.31,
      );
      finish(wing, b);
      return wing;
    });
    b.add(egg, 0, 0, 0, 0.15, 0.12, 0.44, 0xfcf6e4);
    b.add(egg, 0, 0.02, -0.41, 0.1, 0.093, 0.15, 0xff9e36);
    finish(bird, b);
    birds.push({ bird, wings });
  }
  const snow = flecks(
    g,
    700,
    (i, t) => [53 * sin(i * 27.8 + t * 0.04), 44 - ((i * 33.74 + t * 1.8) % 85), 53 * sin(i * 5.83)],
    0.17,
    0xf6ffff,
  );
  return (p) => {
    const age = p.time - p.helm;
    wheel.rotation.z = age < 15 ? min(age, 3) * 2.1 : 0;
    animal.visible = age < 22;
    animal.position.set(56 - 5.7 * age, 9 + 4 * sin(age * 0.49), -46);
    animal.rotation.z = 0.14 * sin(age * 0.78);
    birds.forEach(({ bird, wings }, i) => {
      const u = (p.time * 0.054 + i * 0.087) % 1;
      bird.position.set(
        32 * (1 - u) + 11 * sin(3.3 * u + i * 2.61),
        -30 + 40 * Math.sin(1.9 * u) + 3 * sin(3 * i),
        176 - 190 * u,
      );
      bird.rotation.y = 0.35 + 0.34 * sin(u * 6 + i * 0.37);
      bird.scale.setScalar(1.32 * Math.min(1, u * 21, (1 - u) * 16));
      wings.forEach((w, j) => (w.rotation.z = sides[j] * 0.65 * sin(8 * p.time + 3 * i)));
    });
    snow(p.time);
  };
}
