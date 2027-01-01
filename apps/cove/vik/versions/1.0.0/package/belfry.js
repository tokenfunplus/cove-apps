import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';
import { randomStream, tower } from './valley.js';

const { PI, cos, sin, exp } = Math;
const grain = 5,
  upright = 6,
  slate = 3;
const pine = 0xc2844e,
  oak = 0x895131,
  tar = 0x523124,
  honey = 0xe8b675;
const enamel = 0x227375,
  copper = 0xb26832,
  brass = 0xf9bb53,
  iron = 0x3d3540;
const dock = 0.74,
  gallery = 4.92;
const sides = [-1, 1];
const pin = new T.CylinderGeometry(1, 1, 1, 8);
const stud = new T.IcosahedronGeometry(1, 0);
const cone = new T.ConeGeometry(1, 1, 8);
const v = (...p) => new T.Vector3(...p);

function cord(b, points, r, color, steps = 12, sides = 5) {
  const path = new T.CatmullRomCurve3(points.map((p) => v(...p)));
  b.add(new T.TubeGeometry(path, steps, r, sides), 0, 0, 0, 1, 1, 1, color);
}

function post(b, x, z, y, top, r) {
  b.add(pin, x, (top + y) * 0.5, z, r, top - y, r, oak, upright);
  b.add(pin, x, top - 0.073, z, r * 1.033, 0.082, r * 1.033, iron);
  b.add(pin, x, top + 0.006, z, r * 0.88, 0.012, r * 0.88, honey);
  b.add(pin, x, top + 0.016, z, r * 0.44, 0.01, r * 0.44, pine);
}

function lantern(b, x, y, z) {
  b.add(pin, x, y, z, 0.094, 0.228, 0.094, 0xffe193);
  for (const a of sides)
    for (const s of sides) b.box(x + a * 0.069, y, z + s * 0.069, 0.014, 0.24, 0.014, iron);
  for (const side of sides) b.add(pin, x, y + side * 0.122, z, 0.116, 0.027, 0.116, iron);
  b.add(cone, x, y + 0.181, z, 0.147, 0.111, 0.147, enamel);
  b.add(stud, x, y + 0.244, z, 0.039, 0.044, 0.039, brass);
}

function garland(b, x, y, z, random) {
  b.box(x, y, z, 0.95, 0.145, 0.209, tar, grain);
  b.box(x, y + 0.057, z, 0.988, 0.044, 0.229, pine, grain);
  for (let k = 0; k < 25; k++) {
    const a = k * 2.4,
      h = y + 0.11 + random() * 0.11;
    const u = x + 0.44 * sin(a),
      w = z + 0.109 * cos(a);
    b.add(stud, u, h, w, 0.12, 0.092, 0.113, k % 4 ? 0x517c29 : 0x97ad3b);
    b.add(stud, u, h + 0.078, w, 0.061, 0.05, 0.06, [0xffcd52, 0xffebca, 0xff5630, 0xd72e2a][k % 4]);
  }
  for (const s of sides) {
    const length = 4 + Math.floor(random() * 6);
    for (let j = 0; j < length; j++)
      b.add(
        stud,
        x + s * (0.31 + 0.037 * sin(j * 1.6)),
        y + 0.15 - j * 0.061,
        z + 0.124,
        0.057,
        0.074,
        0.044,
        j % 3 ? 0x769e35 : 0x41632a,
      );
  }
}

// Small lancet and a tapering spray of ivy on the damp corner stones.
function stonework(b, face, random) {
  for (const s of sides) {
    b.box(0.166 * s, 3.321, 1.638, 0.069, 0.896, 0.083, 0xe5cba9);
    b.box(0.084 * s, 3.324, 1.695, 0.015, 0.829, 0.014, 0x846440);
    for (let j = -1; j < 2; j++)
      b.box(0, 3.32 + j * 0.241, 1.68, 0.014, 0.356, 0.012, 0xceb579, 0, s * 0.652);
  }
  b.box(0, 3.767, 1.633, 0.431, 0.103, 0.105, 0xeed6b2);
  b.box(0, 3.32, 1.624, 0.284, 0.837, 0.02, 0x294157);
  const side = face % 2 ? -1 : 1;
  const count = face === 2 ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const x0 = side * (1.051 - i * 0.128),
      length = 11 + Math.floor(random() * 9) - 3 * i;
    for (let j = 0; j < length; j++) {
      const x = x0 + 0.093 * sin(0.61 * j + i),
        y = 4.649 - j * 0.092;
      const z = 1.675 + 0.027 * sin(0.4 * j + face);
      const size = 0.11 - 0.003 * j;
      b.add(stud, x, y, z, size, size * 0.978, 0.065, j % 4 === 0 ? 0x8b9e37 : 0x365b2d);
      const dx = j % 2 === 0 ? 0.85 : -0.85;
      b.add(
        stud,
        x + dx * size,
        y - 0.052,
        z + 0.041,
        size * 0.81,
        size,
        0.041,
        j % 3 === 0 ? 0x496f34 : 0x87ae42,
        0,
        dx * 0.65,
      );
      if (random() < 0.18) b.add(stud, x, y, z + 0.077, 0.037, 0.035, 0.032, j % 2 ? 0x9cb4ff : 0xffdc97);
    }
  }
}

// Long planks on the north and south faces lap the shorter side runs.
// The shared beams sit below the planks, so the two walking planes stay level.
function decks(b) {
  const random = randomStream(375);
  const planks = [0xcf9e71, 0xddad78, 0xe9b17a, 0xd09961, 0xe0ae83, 0xc48d62];
  for (let face = 0; face < 4; face++) {
    b.at(0, 0, 0, (face * PI) / 2, () => {
      stonework(b, face, random);
      for (const y of [dock, gallery]) {
        const upper = y === gallery,
          edge = upper ? 3.55 : 4.4;
        const count = upper ? 8 : 11,
          step = (edge - 1.62) / count;
        const extent = face % 2 ? 1.62 : edge;
        b.box(0, y - 0.017, 1.607, 3.298, 0.058, 0.141, tar, grain);
        b.box(0, y - 0.164, edge - 0.135, edge * 2 - 0.08, 0.185, 0.206, tar, grain);
        b.box(0, y - 0.096, edge - 0.024, edge * 2, 0.131, 0.046, pine, grain);
        b.box(0, y - 0.204, edge - 0.023, edge * 2, 0.042, 0.056, upper ? enamel : oak, grain);
        for (let j = 0; j < count; j++) {
          const z = 1.62 + step * (j + 0.5);
          const seam = ((j % 3) - 1) * 0.98;
          const boards = face % 2 ? [-extent, extent] : [-extent, seam, extent];
          for (let i = 1; i < boards.length; i++) {
            const left = boards[i - 1],
              right = boards[i];
            const tint = planks[Math.floor(random() * planks.length)];
            b.box(
              (left + right) * 0.5,
              y - 0.054,
              z,
              right - left - 0.008,
              0.108,
              step - 0.009,
              tint,
              grain,
            );
            for (const end of [left + 0.11, right - 0.11])
              b.add(stud, end, y - 0.001, z, 0.018, 0.007, 0.018, iron);
          }
        }
        // Cantilevered gallery struts connect to the masonry, leaving
        // clearance on the lower deck, including both sides of the ladder.
        for (const s of sides) {
          const x = s * 1.348;
          b.box(x, y - 0.201, (edge + 1.48) * 0.5, edge - 1.48, 0.189, 0.184, oak, grain, 0, PI / 2);
          if (upper) {
            b.box(x, 3.984, 1.726, 0.212, 1.56, 0.191, oak, upright);
            b.beam([x, 3.386, 1.765], [x, 4.698, 3.232], 0.182, 0.216, pine);
            b.beam([x, 3.965, 1.771], [x, 4.662, 2.562], 0.105, 0.124, tar);
            b.box(x, 3.474, 1.822, 0.245, 0.139, 0.098, iron);
            b.add(stud, x, 3.523, 1.89, 0.039, 0.039, 0.029, brass);
            b.box(x, 4.697, edge + 0.01, 0.199, 0.184, 0.145, tar);
          }
        }
      }
      // Piles have a darker wet section and iron collars above the water.
      post(b, -4.338, 4.338, -1.8, 1.265, 0.142);
      b.add(pin, -4.338, 0.023, 4.338, 0.145, 0.399, 0.145, 0x39524a);
      if (face !== 0) {
        post(b, 0, 4.338, -1.8, 1.186, 0.123);
        for (const s of sides) {
          cord(
            b,
            [
              [0, 1.089, 4.338],
              [2.08 * s, 0.84, 4.338],
              [4.338 * s, 1.144, 4.338],
            ],
            0.024,
            0xd09753,
          );
          b.beam([s * 4.308, 0.13, 4.338], [s * 2.7, 0.56, 4.338], 0.106, 0.136, oak);
        }
      }
      // Carved rails with an uninterrupted opening at the ladder landing.
      const stops =
        face === 0 ? [-3.481, -2.028, -0.62, 0.62, 2.028, 3.481] : [-3.481, -1.716, 0, 1.716, 3.481];
      for (let i = 0; i < stops.length - 1; i++) {
        const left = stops[i],
          right = stops[i + 1],
          x = (left + right) / 2;
        if (face !== 1 || left !== 0) {
          b.box(left, 5.34, 3.481, 0.129, 1.05, 0.129, oak, upright);
          b.box(left, 5.895, 3.481, 0.188, 0.077, 0.188, pine);
          b.box(left, 5.935, 3.481, 0.145, 0.03, 0.145, enamel);
          b.box(left, 5.201, 3.481, 0.144, 0.071, 0.144, iron);
        }
        if (face === 0 && i === 2) continue;
        const w = right - left;
        b.box(x, 5.785, 3.481, w, 0.096, 0.138, oak, grain);
        b.box(x, 5.838, 3.481, w, 0.035, 0.154, honey, grain);
        b.box(x, 5.157, 3.481, w, 0.075, 0.089, pine, grain);
        for (const s of sides) {
          b.beam([x, 5.217, 3.481], [x + s * (w * 0.5 - 0.052), 5.731, 3.481], 0.052, 0.062, oak);
          b.box(x + s * 0.117, 5.453, 3.497, 0.054, 0.54, 0.058, pine, upright);
        }
        b.box(x, 5.47, 3.523, 0.184, 0.184, 0.042, enamel, 0, PI / 4);
        b.box(x, 5.47, 3.551, 0.091, 0.091, 0.023, brass, 0, PI / 4);
      }
      lantern(b, -3.481, 6.085, 3.481);
      if (face !== 1) garland(b, face === 0 ? -1.337 : 0.87, 5.477, 3.59, random);
    });
  }
  for (const s of sides) {
    post(b, 3.27 * s, 4.333, -1.7, 1.33, 0.126);
    lantern(b, 4.338 * s, 1.417, 4.338);
    for (let i = 0; i < 3; i++)
      b.add(pin, s * 3.27, 1.012 + i * 0.04, 4.333, 0.145, 0.035, 0.145, 0xe5b777);
  }
  // Two cork floats stored above the water beside the hawser.
  for (const side of sides) {
    const x = -3.74 + side * 0.116,
      y = 0.33 + side * 0.055;
    cord(
      b,
      [
        [-4.338, 1.09, 4.338],
        [x, 0.803, 4.23],
        [x, 0.731, 4.44],
        [x, y, 4.523],
      ],
      0.014,
      0xbd8c59,
    );
    b.ball(x, y, 4.523, 0.091, 0.175, 0.091, 0xd64f23);
    b.add(pin, x, y, 4.523, 0.096, 0.068, 0.096, 0xffe5b1);
    b.add(pin, x, y + 0.16, 4.523, 0.047, 0.054, 0.047, oak);
  }
  const coil = [];
  for (let i = 0; i < 106; i++) {
    const a = i * 0.243,
      r = 0.205 + i * 0.00147;
    coil.push([-3.36 + cos(a) * r, 0.764 + i * 0.00024, 3.39 + sin(a) * r]);
  }
  coil.push([-3.087, 0.767, 3.79], [-3.227, 0.812, 4.068], [-3.17, 1.02, 4.333]);
  cord(b, coil, 0.022, 0xd4a362, 116, 6);
}

function ladder(b) {
  for (const s of sides) {
    const x = s * 0.409;
    b.box(x, 3.28, 3.61, 0.087, 5.12, 0.105, 0xcd8652, upright);
    b.box(x, 5.687, 3.61, 0.101, 0.294, 0.116, enamel);
    b.box(x, 5.831, 3.61, 0.109, 0.043, 0.122, brass);
    for (const y of [0.86, 4.769, 5.522]) {
      b.box(x, y, 3.61, 0.11, 0.098, 0.127, iron);
      b.add(stud, x, y, 3.685, 0.023, 0.023, 0.016, brass);
    }
    b.beam([x, 5.579, 3.61], [s * 0.62, 5.783, 3.481], 0.072, 0.071, oak);
  }
  for (let i = 1; i <= 14; i++) {
    const y = dock + ((gallery - dock) * i) / 14;
    b.box(0, y, 3.61, 0.814, 0.071, 0.078, honey, grain);
    for (const s of sides) b.add(stud, s * 0.409, y, 3.666, 0.017, 0.017, 0.013, iron);
  }
}

const hubY = 8.048;
const bellX = 2.69;

// The short slate roof over the axle is carried by two posts across the
// width of the gallery. The clapper swings along the open passage.
function shelter(b) {
  for (const s of sides) {
    // One bearing sits on the stone cornice. The opposite post replaces
    // a baluster, leaving the entire width of the walk clear below the bell.
    const x = s < 0 ? 1.677 : 3.522;
    const foot = (s < 0 ? 7.256 : gallery) - hubY;
    b.box(x, (foot + 0.345) * 0.5, 0, 0.154, 0.345 - foot, 0.17, oak, upright);
    b.box(x, foot + 0.149, 0, 0.202, 0.312, 0.222, tar, upright);
    b.box(x, foot + 0.336, 0, 0.189, 0.083, 0.216, enamel);
    b.box(x, -0.217, 0, 0.183, 0.284, 0.19, pine, upright);
    b.box(x, 0, 0, 0.209, 0.206, 0.22, iron);
    b.add(pin, x + 0.109 * s, 0, 0, 0.072, 0.044, 0.072, copper, 0, PI / 2);
    b.add(stud, x + 0.138 * s, 0, 0, 0.036, 0.043, 0.043, brass);
    b.box(x, 0.275, 0, 2.424, 0.163, 0.211, tar, grain, 0, PI / 2);
    b.box(x, 0.542, 0, 0.143, 0.527, 0.149, oak, upright);
    for (const t of [-0.49, 0.49]) {
      b.box(x, 0.598, t, 0.112, 0.153, 1.262, pine, grain, 0, 0, Math.sign(t) * 0.456);
    }
    for (const d of sides) {
      b.beam([x, -0.359, d * 0.04], [x, 0.245, d * 0.791], 0.095, 0.102, pine);
      b.box(x, 0.283, d * 0.974, 0.222, 0.172, 0.129, enamel);
      b.add(stud, x + s * 0.12, 0.286, d * 0.976, 0.024, 0.044, 0.044, brass);
    }
    b.box(bellX, 0.568, s * 0.59, 2.103, 0.116, 1.389, oak, grain, 0, 0, s * 0.456);
    b.box(bellX, 0.654, s * 0.618, 2.121, 0.093, 1.419, 0x7697a7, slate, 0, 0, s * 0.456);
    b.box(bellX, 0.309, s * 1.23, 2.188, 0.149, 0.125, enamel, grain);
    b.box(bellX, 0.357, s * 1.29, 2.204, 0.042, 0.052, honey);
    b.beam([3.786, 0.253, 1.29 * s], [3.786, 0.894, 0], 0.109, 0.154, oak);
    b.beam([3.85, 0.297, 1.316 * s], [3.85, 0.956, 0], 0.039, 0.052, honey);
  }
  b.box(bellX, 0.94, 0, 2.279, 0.094, 0.187, 0x348f92, grain);
  b.box(3.826, 0.562, 0, 0.076, 0.62, 0.104, oak);
  b.box(3.798, 0.29, 0, 2.516, 0.083, 0.09, enamel, grain, 0, PI / 2);
  for (const s of sides) b.beam([3.784, 0.324, s * 0.121], [3.784, 0.619, s * 0.418], 0.071, 0.064, honey);
  b.box(3.879, 0.516, 0, 0.238, 0.238, 0.067, enamel, 0, PI / 4, PI / 2);
  b.add(stud, 3.944, 0.514, 0, 0.05, 0.093, 0.093, brass);
}

function swingingBell() {
  const b = new Batch();
  b.box(0, 0, 0, 1.339, 0.174, 0.153, pine, grain);
  b.add(pin, -0.09, 0, 0, 0.042, 1.914, 0.042, iron, 0, PI / 2);
  for (const side of sides) {
    b.box(side * 0.433, 0, 0, 0.084, 0.19, 0.166, iron);
    b.box(side * 0.109, -0.148, 0, 0.053, 0.32, 0.089, 0x89511e);
    b.add(stud, side * 0.433, 0, 0.087, 0.034, 0.034, 0.021, brass);
  }
  // A lever on the axle carries the pull rope clear of the flared lip.
  b.box(0.565, 0.005, 0.414, 0.944, 0.095, 0.074, oak, grain, 0, PI / 2);
  b.box(0.565, 0.005, 0.846, 0.085, 0.115, 0.074, iron);
  b.add(stud, 0.565, 0.005, 0.887, 0.031, 0.033, 0.019, brass);
  // Trace the inside first, then return along the outer shoulder.
  const profile = [
    [0, -0.345],
    [0.155, -0.353],
    [0.217, -0.437],
    [0.259, -0.646],
    [0.298, -0.772],
    [0.38, -0.904],
    [0.447, -0.984],
    [0.533, -0.984],
    [0.548, -0.947],
    [0.535, -0.916],
    [0.479, -0.887],
    [0.416, -0.819],
    [0.36, -0.69],
    [0.319, -0.48],
    [0.294, -0.385],
    [0.254, -0.32],
    [0.129, -0.264],
    [0, -0.257],
  ];
  b.shade = (p, n) => (n.y < -0.4 ? 0.47 : 1 + sin(5 * Math.atan2(p.x, p.z)) * 0.084);
  b.add(
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      48,
    ),
    0,
    0,
    0,
    1,
    1,
    1,
    0xdd8f39,
  );
  b.shade = null;
  for (const [y, radius, width, color] of [
    [-0.972, 0.535, 0.015, 0x8e481b],
    [-0.944, 0.543, 0.014, 0xffce67],
    [-0.904, 0.514, 0.009, 0x79411c],
    [-0.842, 0.444, 0.015, brass],
    [-0.788, 0.406, 0.012, copper],
    [-0.545, 0.334, 0.014, brass],
    [-0.512, 0.327, 0.008, 0x62331c],
    [-0.404, 0.3, 0.022, brass],
    [-0.289, 0.181, 0.031, 0x935220],
  ])
    b.add(new T.TorusGeometry(radius, width, 6, 40), 0, y, 0, 1, 1, 1, color, 0, 0, 0, PI / 2);
  for (let j = 0; j < 18; j++) {
    b.at(0, 0, 0, (j * PI) / 9, () => {
      b.box(0, -0.685, 0.366, 0.097, 0.097, 0.021, 0x814317, 0, PI / 4, 0, -0.293);
      b.box(0, -0.685, 0.38, 0.07, 0.07, 0.016, j % 3 ? brass : 0x54bab1, 0, PI / 4, 0, -0.293);
      b.add(stud, 0, -0.594, 0.347, 0.018, 0.025, 0.017, brass);
      b.add(stud, 0, -0.772, 0.397, 0.015, 0.022, 0.018, brass);
    });
  }
  return b;
}

function striker() {
  const b = new Batch();
  b.add(pin, 0, -0.309, 0, 0.032, 0.68, 0.032, iron);
  b.ball(0, -0.656, 0, 0.106, 0.113, 0.106, 0x6a371a);
  b.add(pin, 0, -0.657, 0, 0.108, 0.028, 0.108, brass);
  b.add(pin, 0, -0.761, 0, 0.044, 0.09, 0.044, iron);
  return b;
}

function pull() {
  const b = new Batch();
  const length = hubY - 5.901;
  const loop = [];
  for (let i = 0; i <= 30; i++) {
    const a = (2 * PI * i) / 30;
    loop.push([0.096 * sin(a), -length + 0.166 * cos(a), 0]);
  }
  cord(b, loop, 0.023, 0xf6c575, 30, 7);
  for (let i = 0; i < 2; i++) {
    const braid = [];
    for (let j = 0; j <= 100; j++) {
      const a = j * 0.99 + i * PI;
      braid.push([0.008 * cos(a), ((0.172 - length) * j) / 100, 0.008 * sin(a)]);
    }
    cord(b, braid, 0.014, i ? 0xbb6631 : 0xffdd84, 120, 5);
  }
  for (const h of [-0.113, 0.176 - length, -0.154 - length]) {
    b.add(pin, 0, h, 0, 0.043, 0.132, 0.043, 0xbd3023);
    for (const s of sides) b.add(pin, 0, h + s * 0.052, 0, 0.047, 0.027, 0.047, brass);
  }
  b.add(cone, 0, -0.252 - length, 0, 0.086, 0.191, 0.086, 0xd94222);
  for (let j = 0; j < 10; j++) {
    const a = j * 0.628;
    b.beam(
      [0.02 * cos(a), -0.203 - length, 0.02 * sin(a)],
      [0.073 * cos(a), -0.379 - length + 0.03 * cos(7 * a), 0.073 * sin(a)],
      0.023,
      0.029,
      j % 2 ? 0xe98d32 : 0xbb3027,
    );
  }
  return b;
}

function bronze(woodAtlas) {
  const m = cel(new T.MeshLambertMaterial({ map: woodAtlas, vertexColors: true }));
  const shade = m.onBeforeCompile;
  const key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => key + '|bronze';
  m.onBeforeCompile = function (shader, renderer) {
    shade.call(this, shader, renderer);
    shader.vertexShader =
      'varying vec3 casting;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncasting=position;');
    shader.fragmentShader =
      'varying vec3 casting;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
       if(casting.y<-.24) {
         vec3 reflected=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
         float beam=dot(reflected,normalize(vec3(-.68,.8,.36)));
         float glint=smoothstep(.82,.93,beam)*.32+smoothstep(.952,.971,beam)*.53;
         float sky=smoothstep(.15,.21,reflected.y);
         float rimLight=smoothstep(.56,.83,1.-abs(dot(normal,normalize(vViewPosition))));
         // Broken bands of copper oxide collect in the recessed mouldings.
         float h=casting.y;
         float grain=sin(casting.x*81.+27.*casting.z+h*24.)*.51+
            sin(casting.z*109.+71.*h+casting.x*13.)*.32;
         float groove=abs(h+.513)-.012*grain;
         float oxide=(1.-smoothstep(.013,.055,groove))*smoothstep(-.7,.62,grain);
         outgoingLight=mix(outgoingLight,vec3(.045,.218,.172),oxide*.45);
         outgoingLight*=.82+.24*sky+.053*grain;
         outgoingLight+=vec3(1.,.77,.32)*(glint+.17*rimLight+.096*sky);
       }
       #include <opaque_fragment>`,
      );
  };
  return m;
}

export function createBelfry(scene, woodAtlas) {
  const root = new T.Group();
  root.position.set(tower[0], 0, tower[1]);
  scene.add(root);
  const material = cel(new T.MeshLambertMaterial({ map: woodAtlas, vertexColors: true }));
  const b = new Batch();
  b.shade = (p, n) => (0.94 + 0.11 * n.y) * (0.6 + 0.4 * T.MathUtils.smoothstep(p.y, 0.18, 1.11));
  decks(b);
  ladder(b);
  b.at(0, hubY, 0, 0, () => shelter(b));
  const frame = b.mesh(material);
  const bell = swingingBell().mesh(bronze(woodAtlas));
  const clapper = striker().mesh(material);
  const line = pull().mesh(material);
  bell.position.set(bellX, hubY, 0);
  clapper.position.set(0, -0.351, 0);
  bell.add(clapper);
  root.add(frame, bell, line);
  root.traverse((o) => o.layers.enable(1));
  function update(time, ringAge = Infinity) {
    // The lever dips on the first pull. Limit the clapper swing at the
    // inside of the bronze lip and let the longer yoke settle slowly.
    const t = Math.min(12, Math.max(0, ringAge));
    const decay = t >= 12 ? 0 : exp(-1.02 * t);
    const tilt = 0.63 * decay * sin(5.84 * t);
    bell.rotation.x = tilt;
    clapper.rotation.x = T.MathUtils.clamp(-0.824 * decay * sin(8.81 * t), -0.492, 0.492);
    line.position.set(bellX + 0.565, hubY - 0.846 * sin(tilt), 0.846 * cos(tilt));
    line.rotation.x = 0.021 * sin(time * 2.2) + decay * 0.115 * sin(7.7 * t);
    line.rotation.z = 0.014 * cos(time * 1.54) + 0.062 * decay * sin(6.18 * t);
  }
  update(0);
  return update;
}
