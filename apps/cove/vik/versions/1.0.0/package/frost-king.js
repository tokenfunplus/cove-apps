import * as T from './three.js';
import { tailor } from './traveler.js';
import { addInk, cloth, hide, locks, metal, iris } from './traveler-paint.js';

const { sin, cos, atan2, acos, PI, max, min, hypot, abs } = Math;
const clamp = (x) => max(0, min(x, 1));
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const sides = [-1, 1];
const ink = 0x101425,
  deep = 0x192446,
  fur = 0x2b4476,
  cloud = 0x7dadd7,
  snow = 0xe8faff,
  pearl = 0xa8d0e5;
const brass = 0xf7ad45,
  bronze = 0x885032,
  gold = 0xe8993e,
  sun = 0xffda7e,
  felt = 0x7c1f44,
  silk = 0xe24744;
const ice = 6,
  sapphire = 0x1777c5,
  aqua = 0x36ebff,
  glass = 0xb8fcff;
const ember = 0xff5627,
  heart = 0xffdd69;

// An irregular cone built from separate faces. The front edge keeps a
// sharp reflection from root to tip even as it crosses the key light.
function spire(kit, root, tip, w, d, palette) {
  const [x, y, z] = root,
    [u, v, t] = tip;
  const dx = u - x,
    dy = v - y,
    dz = t - z;
  const axis = new T.Vector3(dx, dy, dz).normalize();
  const side = new T.Vector3(0, 0, 1).cross(axis).normalize();
  const front = new T.Vector3().crossVectors(axis, side);
  const vertex = (a, f, r, shade) => [
    x + dx * f + r * (cos(a) * w * side.x + sin(a) * d * front.x),
    y + dy * f + r * (cos(a) * w * side.y + sin(a) * d * front.y),
    z + dz * f + r * (cos(a) * w * side.z + sin(a) * d * front.z),
    shade,
  ];
  for (let j = 0; j < 6; j++) {
    const a = (PI * (j + 0.35)) / 3,
      b = a + PI / 3;
    const tint = palette[j % palette.length];
    const peak = j === 2 || j === 5 ? 0.64 : 0.49;
    const ridge = (j + 1) % 3 === 2 ? 0.64 : 0.49;
    const corners = [
      [vertex(a, 0, 0.85, palette[0]), vertex(b, 0, 0.85, palette[0])],
      [vertex(a, peak, 1, tint), vertex(b, ridge, 1, tint)],
      [vertex(a, 1, 0.005, palette.at(-1)), vertex(b, 1, 0.005, palette.at(-1))],
    ];
    kit.sheet(1, 2, (_, __, i, k) => corners[k][i]);
  }
}

function diamond(kit, x, y, z, w, h, d, c) {
  kit.loft(
    c,
    [
      [y - h, 0.001, 0.001, z, x],
      [y, w, d, z, x],
      [y + h, 0.001, 0.001, z, x],
    ],
    4,
  );
}

// Hard enamel ridges mirror across the bridge of the nose. Edges and
// enamel have separate normals, so a gold rim survives a dark side view.
function plate(kit, s, border, ridge, c, trim = gold) {
  const [rx, ry, rz] = ridge;
  const A = border.map(([x, y, z]) => [s * x, y, z, trim]);
  const B = border.map(([x, y, z]) => [
    s * (x * 0.86 + rx * 0.14),
    y * 0.86 + ry * 0.14,
    z * 0.86 + rz * 0.14,
    c,
  ]);
  const C = [s * rx, ry, rz, c];
  for (let j = 0; j < A.length; j++) {
    const k = (j + 1) % A.length;
    const rings = [
      [A[j], A[k]],
      [B[j], B[k]],
      [C, C],
    ];
    kit.sheet(1, 2, (_, __, i, r) => rings[r][i], s < 0);
  }
}

function headpiece(kit, body) {
  const { bone, paint, select, loft, cord, oval } = kit;
  const head = bone(body, 0, 0.52, -1.36);
  paint(hide, 1);
  loft(
    deep,
    [
      [-0.45, 0.16, 0.25],
      [-0.35, 0.39, 0.37],
      [-0.14, 0.496, 0.489],
      [0.18, 0.506, 0.445],
      [0.37, 0.391, 0.37, 0.03],
      [0.47, 0.18, 0.22, 0.05],
    ],
    16,
    0.88,
  );
  const eyes = [],
    pendants = [],
    horns = [];
  for (const s of sides) {
    select(head);
    paint(locks, 0.7);
    // Nine pale locks form a broad, swept ruff. The different lengths
    // leave a serrated outline that reads from across the arena.
    for (let i = 0; i < 9; i++) {
      const f = i / 8;
      const x = 0.48 + 0.19 * sin(PI * f),
        y = 0.33 - f * 0.91;
      const len = 0.21 + 0.17 * cos(i * 2.16) ** 2;
      loft(
        [snow, pearl, cloud][i % 3],
        [
          [y - 0.38 - 0.18 * f, 0.004, 0.005, (f - 0.3) * 0.23, s * (x + len * (1 - f * 0.55) - f * 0.28)],
          [y - 0.09, 0.161, 0.238, 0.044, s * x],
          [y + 0.13, 0.139, 0.295, 0.092, s * (x - 0.181)],
          [y + 0.18, 0.045, 0.13, 0.064, s * (x - 0.209)],
        ],
        8,
        0.8,
      );
    }
    paint(hide, 0.63);
    loft(
      deep,
      [
        [0.2, 0.12, 0.14, 0.12, s * 0.352],
        [0.385, 0.157, 0.11, 0.14, s * 0.47],
        [0.67, 0.019, 0.018, 0.096, s * 0.673],
      ],
      7,
    );
    paint(metal, 0.64);
    plate(
      kit,
      s,
      [
        [0.351, 0.265, 0.015],
        [0.633, 0.596, 0.06],
        [0.552, 0.294, -0.008],
        [0.412, 0.195, -0.06],
      ],
      [0.49, 0.376, -0.058],
      felt,
      sun,
    );
    // Eye socket, mask and long cut cheek guards.
    plate(
      kit,
      s,
      [
        [0.047, 0.069, -0.595],
        [0.401, 0.178, -0.354],
        [0.568, 0.111, -0.181],
        [0.461, -0.219, -0.307],
        [0.211, -0.288, -0.514],
        [0.086, -0.14, -0.593],
      ],
      [0.245, -0.043, -0.578],
      ink,
      deep,
    );
    plate(
      kit,
      s,
      [
        [0, 0.449, -0.168],
        [0.238, 0.4, -0.253],
        [0.606, 0.394, -0.148],
        [0.481, 0.157, -0.364],
        [0.124, 0.001, -0.65],
        [0, -0.129, -0.723],
      ],
      [0.187, 0.234, -0.537],
      snow,
      sun,
    );
    plate(
      kit,
      s,
      [
        [0.199, -0.189, -0.59],
        [0.427, -0.076, -0.428],
        [0.562, 0.025, -0.168],
        [0.557, -0.238, -0.23],
        [0.414, -0.515, -0.219],
        [0.34, -0.301, -0.446],
      ],
      [0.372, -0.23, -0.53],
      pearl,
      sun,
    );
    plate(
      kit,
      s,
      [
        [0.414, -0.114, -0.47],
        [0.696, 0.19, -0.115],
        [0.736, 0.138, -0.088],
        [0.595, -0.173, -0.335],
        [0.492, -0.346, -0.404],
      ],
      [0.554, -0.067, -0.423],
      fur,
      gold,
    );
    paint(iris, 0);
    cord(
      aqua,
      [
        [s * 0.495, -0.196, -0.438],
        [s * 0.514, -0.122, -0.45],
        [s * 0.608, 0.018, -0.29],
      ],
      0.016,
      5,
      5,
    );
    eyes.push(bone(head, s * 0.268, -0.042, -0.566));
    paint(iris, 0);
    plate(
      kit,
      s,
      [
        [-0.153, -0.03, -0.064],
        [0.087, 0.099, 0.045],
        [0.196, 0.127, 0.11],
        [0.095, -0.007, 0.042],
        [-0.038, -0.087, -0.035],
      ],
      [-0.011, -0.018, -0.042],
      heart,
      ember,
    );
    oval(ember, 0.012 * s, -0.007, -0.036, 0.071, 0.061, 0.024);
    diamond(kit, 0.012 * s, -0.007, -0.067, 0.018, 0.058, 0.008, ink);
    oval(0xfff9cc, -0.019 * s, 0.015, -0.074, 0.021, 0.021, 0.008);
    select(head);
    // Gold climbing the brows and curving down the side of the muzzle.
    paint(metal, 0.52);
    cord(
      gold,
      [
        [s * 0.075, -0.01, -0.699],
        [s * 0.21, 0.073, -0.59],
        [s * 0.379, 0.177, -0.438],
        [s * 0.588, 0.325, -0.212],
      ],
      (t) => 0.035 * (1 - t * 0.62),
      6,
      10,
    );
    cord(
      bronze,
      [
        [s * 0.104, -0.15, -0.657],
        [s * 0.181, -0.255, -0.579],
        [s * 0.31, -0.366, -0.419],
      ],
      0.018,
      5,
      5,
    );
    paint(metal, 0.67);
    loft(
      snow,
      [
        [-0.566, 0.002, 0.003, -0.687, s * 0.174],
        [-0.38, 0.061, 0.043, -0.651, s * 0.206],
        [-0.296, 0.056, 0.047, -0.637, s * 0.231],
      ],
      7,
    );
    paint(hide, 0.59);
    // Stout branching crown. A swept beam of bronze supports a fan of
    // individually cut prismatic tines. The jewels flare in phase two.
    const branch = bone(head, s * 0.262, 0.33, 0.045);
    horns.push(branch);
    const path = [
      [0, 0, 0],
      [0.274, 0.241, 0.074],
      [0.69, 0.394, 0.137],
      [1.093, 0.418, 0.092],
      [1.382, 0.69, 0.014],
      [1.61, 1.048, -0.122],
    ].map(([x, y, z]) => [s * x, y, z]);
    paint(metal, 0.8);
    cord(bronze, path, (t) => 0.136 * (1 - 0.92 * t * t), 8, 14);
    cord(
      sun,
      path.map(([x, y, z], i) => [x, y + 0.056, z - 0.068 * (1 - i * 0.14)]),
      (t) => 0.062 * (1 - 0.92 * t),
      6,
      14,
    );
    paint(ice, 0.4);
    cord(
      aqua,
      path.map(([x, y, z], i) => [x, y - 0.024, z - 0.125 * (1 - (i / 5) ** 2)]),
      (t) => 0.023 * (1 - 0.78 * t),
      6,
      13,
    );
    const tines = [
      [0.326, 0.26, 0.09, 0.19, 1.05, 0.26, 0.106],
      [0.64, 0.39, 0.126, 0.68, 1.34, 0.044, 0.158],
      [0.67, 0.83, 0.12, 0.445, 1.13, 0.045, 0.078],
      [1.014, 0.4, 0.09, 1.204, 1.471, 0.037, 0.145],
      [1.105, 0.92, 0.047, 1.466, 1.262, -0.12, 0.075],
      [1.255, 0.537, 0.038, 1.956, 1.186, -0.18, 0.113],
      [1.42, 0.741, 0.017, 2.005, 0.795, -0.099, 0.074],
      [0.734, 0.419, 0.07, 0.939, 0.84, -0.178, 0.071],
    ];
    for (const [x, y, z, u, v, w, r] of tines) {
      paint(ice, 0.52);
      spire(kit, [s * x, y, z], [s * u, v, w], r, r * 0.8, [sapphire, aqua, glass]);
      if (r > 0.1) {
        paint(metal, 0.7);
        cord(
          gold,
          [
            [s * x, y, z],
            [s * (x + (u - x) * 0.147), y + (v - y) * 0.147, z + (w - z) * 0.147],
          ],
          (t) => r * (1.013 + 0.135 * cos(3 * PI * t)),
          8,
          5,
        );
      }
    }
    const bell = bone(branch, s * 1.024, 0.39, 0.126);
    pendants.push(bell);
    paint(metal, 0.4);
    cord(
      brass,
      [
        [0, 0, 0],
        [0, -0.291, 0],
      ],
      0.013,
      5,
      2,
    );
    for (let i = 0; i < 3; i++) oval(sun, 0, -0.12 - 0.06 * i, 0, 0.027, 0.031, 0.026, 6);
    diamond(kit, 0, -0.44, 0, 0.094, 0.195, 0.07, gold);
    paint(iris, 0);
    diamond(kit, 0, -0.44, -0.022, 0.062, 0.14, 0.076, ember);
  }
  select(head);
  paint(hide, 0.8);
  loft(
    ink,
    [
      [-0.378, 0.226, 0.205, -0.483],
      [-0.292, 0.279, 0.252, -0.495],
      [-0.167, 0.241, 0.243, -0.493],
      [0.009, 0.115, 0.193, -0.423],
    ],
    12,
    0.68,
  );
  paint(metal, 0.66);
  loft(
    cloud,
    [
      [-0.301, 0.228, 0.212, -0.565],
      [-0.189, 0.203, 0.244, -0.56],
      [-0.074, 0.105, 0.219, -0.556],
      [0.101, 0.074, 0.172, -0.473],
    ],
    12,
    0.68,
  );
  paint(hide, 0.7);
  loft(
    ink,
    [
      [-0.295, 0.069, 0.049, -0.793],
      [-0.188, 0.154, 0.081, -0.772],
      [-0.131, 0.102, 0.069, -0.758],
    ],
    8,
    0.75,
  );
  const jaw = bone(head, 0, -0.29, -0.18);
  paint(hide, 0.83);
  loft(
    felt,
    [
      [-0.112, 0.161, 0.167, -0.337],
      [-0.058, 0.172, 0.189, -0.33],
      [-0.039, 0.128, 0.127, -0.336],
    ],
    10,
    0.73,
  );
  loft(
    ink,
    [
      [-0.227, 0.127, 0.137, -0.309],
      [-0.139, 0.21, 0.202, -0.284],
      [-0.067, 0.207, 0.227, -0.252],
    ],
    12,
    0.68,
  );
  paint(metal, 0.63);
  loft(
    pearl,
    [
      [-0.285, 0.09, 0.089, -0.365],
      [-0.155, 0.19, 0.17, -0.327],
      [-0.117, 0.186, 0.205, -0.293],
    ],
    9,
    0.72,
  );
  select(head);
  paint(metal, 0.5);
  diamond(kit, 0, 0.288, -0.567, 0.153, 0.374, 0.096, gold);
  diamond(kit, 0, 0.288, -0.608, 0.115, 0.303, 0.083, ink);
  paint(iris, 0.17);
  diamond(kit, 0, 0.288, -0.645, 0.076, 0.237, 0.068, aqua);
  diamond(kit, 0, 0.288, -0.657, 0.04, 0.162, 0.088, snow);
  // The separate sun wheel counter-rotates as the head moves.
  const disc = bone(head, 0, 1.087, -0.037);
  paint(metal, 0.48);
  for (const r of [0.279, 0.402]) {
    const ring = Array.from({ length: 25 }, (_, i) => [r * sin((PI * i) / 12), r * cos((PI * i) / 12), 0]);
    cord(sun, ring, 0.014, 6, 32);
  }
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4,
      u = sin(a),
      v = cos(a);
    paint(metal, 0.64);
    cord(
      brass,
      [
        [u * 0.282, v * 0.282, 0],
        [u * 0.399, v * 0.399, 0],
      ],
      0.017,
      5,
      2,
    );
    paint(iris, 0.08);
    spire(
      kit,
      [u * 0.339, v * 0.339, 0],
      [u * (j % 2 ? 0.461 : 0.586), v * (j % 2 ? 0.461 : 0.586), 0],
      0.051,
      0.037,
      [ember, heart, snow],
    );
  }
  paint(metal, 0.45);
  diamond(kit, 0, 0, 0, 0.167, 0.271, 0.078, bronze);
  diamond(kit, 0, 0, -0.038, 0.119, 0.217, 0.068, sun);
  paint(iris, 0);
  diamond(kit, 0, 0, -0.065, 0.079, 0.161, 0.056, ember);
  return { head, jaw, disc, horns, pendants, eyes };
}

function harness(kit, body) {
  const { bone, select, cord, loft, paint, sheet } = kit;
  const ribs = [
    [-1.27, 0.18, 0.18, 0.25],
    [-1.087, 0.21, 0.505, 0.544],
    [-0.782, 0.1, 0.632, 0.723],
    [-0.415, 0, 0.524, 0.609],
    [0.03, 0.026, 0.464, 0.481],
    [0.387, 0.053, 0.391, 0.407],
    [0.715, 0.016, 0.486, 0.48],
    [1.01, 0.03, 0.509, 0.499],
    [1.227, 0.002, 0.289, 0.34],
    [1.255, 0.01, 0.082, 0.123],
  ];
  select(body);
  paint(hide, 1);
  sheet(18, ribs.length - 1, (u, v, i, j) => {
    const [z, y, w, h] = ribs[j],
      a = u * 2 * PI;
    return [
      w * sin(a),
      y - h * cos(a),
      z,
      abs(i - 9) < 2 ? fur : abs(i - 9) > 6 ? ink : deep,
      0.94 - 0.16 * cos(a),
    ];
  });
  // Cuirass and snow mane hanging below the chin.
  paint(hide, 0.85);
  loft(
    deep,
    [
      [-0.561, 0.135, 0.162, -0.787],
      [-0.098, 0.579, 0.487, -0.791],
      [0.27, 0.549, 0.491, -0.93],
      [0.52, 0.41, 0.44, -1.138],
      [0.693, 0.221, 0.213, -1.122],
    ],
    14,
  );
  const fins = [],
    streamers = [];
  for (const s of sides) {
    select(body);
    paint(locks, 0.65);
    for (let j = 0; j < 8; j++) {
      const z = -0.71 + 0.21 * j;
      const x = 0.522 - 0.08 * sin(0.62 * j);
      loft(
        [fur, deep, cloud][j % 3],
        [
          [-0.415 - 0.119 * sin(j * 2), 0.001, 0.003, z + 0.359, s * x],
          [-0.127, 0.116, 0.224, z + 0.094, s * (x - 0.025)],
          [0.178, 0.129, 0.205, z, s * (x - 0.03)],
          [0.327, 0.051, 0.19, z + 0.025, s * (x - 0.104)],
        ],
        7,
      );
    }
    for (let j = 0; j < 6; j++) {
      const z = -0.566 + 0.285 * j;
      paint(metal, 0.54);
      // Faceted overlapping scales. Each lip has a brass lower edge.
      for (const seam of [0, 1]) {
        const depth = 0.48 - 0.078 * sin(j * 0.73) + seam * 0.022;
        loft(
          seam ? fur : gold,
          [
            [0.078 + 0.045 * seam, 0.082, 0.154, z + 0.206, depth * s],
            [0.321, 0.134, 0.236, z, depth * 0.78 * s],
            [0.512 - 0.124 * sin(j * 0.663), 0.216, 0.211, z - 0.053, depth * 0.48 * s],
            [0.54 - 0.1 * sin(j * 0.663), 0.062, 0.076, z - 0.05, depth * 0.306 * s],
          ],
          8,
          0.77,
        );
      }
    }
    // Two lapis pauldrons ringed with polished gold.
    for (let j = 0; j < 2; j++) {
      const z = j ? 0.826 : -0.788;
      paint(metal, 0.64);
      for (const [lift, c] of [
        [0, bronze],
        [0.059, sun],
        [0.105, fur],
      ]) {
        loft(
          c,
          [
            [-0.17 + lift, 0.108, 0.198, z + 0.218, s * 0.806],
            [0.125 + lift, 0.194, 0.333, z + 0.078, s * 0.727],
            [0.369 + lift, 0.232, 0.34, z, s * 0.521],
            [0.51 + lift, 0.082, 0.103, z, s * 0.343],
          ],
          8,
          0.83,
        );
      }
      paint(iris, 0.13);
      diamond(kit, s * 0.91, 0.207, z + 0.112, 0.04, 0.131, 0.094, aqua);
      for (let i = 0; i < 4; i++) {
        const startX = (0.424 + 0.101 * i) * s;
        const spike = bone(body, startX, 0.382 - 0.04 * i, z + 0.138 * i - 0.138);
        const k = j ? 0.82 : 1;
        fins.push({ spike, s, k, i });
        paint(ice, 0.52);
        spire(
          kit,
          [0, 0, 0],
          [k * s * (0.506 + i * 0.077), k * (0.907 - 0.189 * i), 0.37 + 0.061 * i],
          0.15,
          0.176,
          [sapphire, aqua, glass],
        );
        paint(metal, 0.71);
        spire(
          kit,
          [0, -0.05, -0.037],
          [k * s * (0.34 + i * 0.059), k * (0.584 - 0.113 * i), 0.23 + 0.048 * i],
          0.158,
          0.18,
          [bronze, gold, sun],
        );
        select(body);
      }
    }
    for (let j = 0; j < 5; j++) {
      const u = j / 4;
      paint(locks, 0.88);
      loft(
        [snow, pearl, snow, cloud, pearl][j],
        [
          [-0.81 + 0.467 * u, 0.005, 0.003, -1.021 + 0.244 * u, s * (0.163 + 0.638 * u)],
          [-0.388 + 0.36 * u, 0.169, 0.179, -1.106 + 0.179 * u, s * (0.122 + 0.52 * u)],
          [0.029 + 0.29 * u, 0.16, 0.238, -1.055 + 0.213 * u, s * (0.085 + 0.388 * u)],
          [0.273, 0.084, 0.239, -1.013 + 0.18 * u, s * (0.093 + 0.326 * u)],
        ],
        7,
        0.77,
      );
    }
    paint(metal, 0.48);
    const chains = [
      [s * 0.649, 0.326, -0.979],
      [s * 0.547, -0.044, -1.216],
      [s * 0.318, -0.33, -1.359],
      [0, -0.51, -1.444],
    ];
    cord(bronze, chains, 0.055, 6, 13);
    cord(
      sun,
      chains.map(([x, y, z]) => [x, y + 0.028, z - 0.037]),
      0.031,
      6,
      13,
    );
    // Split carmine banners, bound at their roots and free at the ends.
    let parent = body;
    for (let j = 0; j < 4; j++) {
      const node = bone(parent, j ? s * 0.108 : s * 0.707, j ? -0.036 : 0.296, j ? 0.396 : -0.493);
      streamers.push({ node, s, j });
      for (const face of sides) {
        paint(cloth, 0.3);
        sheet(
          5,
          3,
          (u, v, i, k) => [
            (0.046 * sin(u * PI) + 0.108 * v) * s,
            (u - 0.5) * 0.28 - 0.036 * v,
            0.396 * v - (j === 3 ? 0.155 * (1 - abs(u - 0.5) * 2) * v : 0),
            i === 0 || i === 5 ? sun : i === 1 || i === 4 ? felt : silk,
            0.72 + 0.39 * u,
            j ? 1 - v : 0,
          ],
          face < 0,
        );
      }
      parent = node;
    }
  }
  select(body);
  paint(metal, 0.7);
  diamond(kit, 0, -0.504, -1.441, 0.272, 0.349, 0.101, gold);
  diamond(kit, 0, -0.504, -1.482, 0.223, 0.305, 0.09, deep);
  paint(iris, 0.18);
  diamond(kit, 0, -0.504, -1.525, 0.152, 0.225, 0.096, ember);
  diamond(kit, 0, -0.504, -1.552, 0.073, 0.145, 0.125, heart);
  for (let j = 0; j < 6; j++) {
    const z = -0.623 + j * 0.297;
    paint(ice, 0.46);
    spire(kit, [0, 0.362, z], [0, 0.895 + 0.12 * cos(j * 1.3), z + 0.337], 0.119, 0.163, [
      sapphire,
      aqua,
      glass,
    ]);
  }
  return { fins, streamers };
}

function paw(kit, body, s, front) {
  const { bone, loft, paint, cord } = kit;
  const leg = bone(body, (front ? 0.46 : 0.398) * s, 0.04, front ? -0.737 : 0.82);
  paint(hide, 0.91);
  loft(
    fur,
    [
      [-0.822, 0.128, 0.137],
      [-0.63, 0.185, 0.177],
      [-0.341, 0.237, 0.31],
      [0.033, 0.28, 0.326],
      [0.267, 0.154, 0.181],
    ],
    10,
    0.83,
  );
  paint(metal, 0.66);
  loft(
    gold,
    [
      [-0.501, 0.218, 0.24],
      [-0.449, 0.251, 0.281],
      [-0.387, 0.248, 0.29],
    ],
    10,
  );
  const shin = bone(leg, 0, -0.713, 0);
  paint(hide, 0.82);
  loft(
    ink,
    [
      [-0.75, 0.122, 0.13],
      [-0.53, 0.136, 0.121],
      [-0.23, 0.174, 0.204],
      [0.021, 0.222, 0.217],
      [0.146, 0.097, 0.125],
    ],
    10,
    0.77,
  );
  // Conical fluted greave, interrupted by two glowing bands.
  for (const [y, w, c, mat] of [
    [-0.598, 0.164, bronze, metal],
    [-0.544, 0.182, sun, metal],
    [-0.501, 0.16, aqua, iris],
    [-0.41, 0.173, deep, cloth],
    [-0.228, 0.216, cloud, metal],
    [-0.132, 0.25, gold, metal],
    [-0.072, 0.231, bronze, metal],
  ]) {
    const h = mat === iris ? 0.017 : 0.046;
    paint(mat, 0.41);
    loft(
      c,
      [
        [y - h, w * 0.967, w],
        [y, w, w * 1.06],
        [y + h, w * 0.976, w],
      ],
      10,
      0.76,
    );
  }
  paint(metal, 0.65);
  loft(
    pearl,
    [
      [-0.49, 0.133, 0.08, -0.122],
      [-0.269, 0.198, 0.096, -0.135],
      [-0.129, 0.21, 0.079, -0.151],
      [0.038, 0.018, 0.033, -0.176],
    ],
    8,
    0.71,
  );
  paint(ice, 0.57);
  spire(kit, [s * 0.104, -0.302, -0.004], [s * 0.276, 0.067, 0.23], 0.1, 0.135, [sapphire, aqua, glass]);
  paint(iris, 0.21);
  diamond(kit, 0, -0.22, -0.241, 0.054, 0.113, 0.022, aqua);
  const foot = bone(shin, 0, -0.674, 0);
  paint(hide, 0.74);
  loft(
    deep,
    [
      [-0.169, 0.206, 0.232, -0.087],
      [-0.11, 0.257, 0.291, -0.073],
      [0.019, 0.221, 0.25, -0.058],
      [0.164, 0.136, 0.136, 0.013],
    ],
    10,
    0.75,
  );
  for (const toe of [-1, 0, 1]) {
    const x = 0.145 * toe,
      z = -0.237 + 0.042 * abs(toe);
    paint(metal, 0.59);
    loft(
      fur,
      [
        [-0.167, 0.077, 0.114, z, x],
        [-0.104, 0.098, 0.144, z, x],
        [0.02, 0.084, 0.114, z, x],
        [0.057, 0.032, 0.058, z, x],
      ],
      8,
      0.73,
    );
    paint(ice, 0.45);
    cord(
      glass,
      [
        [x, -0.071, z - 0.088],
        [1.11 * x, -0.073, z - 0.16],
        [1.17 * x, -0.16, z - 0.226],
      ],
      (t) => 0.055 * (1 - 0.97 * t * t),
      6,
      5,
    );
  }
  return { leg, shin, foot, s, front };
}

// The hock and foreleg bend in opposite directions. Track a planted paw
// in body space before lifting it into the next step or the ice slam.
function plant(part, pitch, level, sweep, raise, air) {
  const { leg, shin, foot, front } = part;
  const z = leg.position.z;
  const y = level + leg.position.y * cos(pitch) - z * sin(pitch) - 0.17 - raise;
  const x = sweep + z * (1 - cos(pitch)) - leg.position.y * sin(pitch);
  const d = max(0.113, min(1.3869, hypot(x, y)));
  const a = 0.713,
    b = 0.674,
    theta = atan2(-x, y),
    k = front ? -1 : 1;
  const thigh = theta + k * acos((a * a + d * d - b * b) / (2 * a * d)),
    knee = theta - k * acos((b * b + d * d - a * a) / (2 * b * d));
  leg.rotation.x = thigh - pitch;
  shin.rotation.x = knee - thigh;
  foot.rotation.x = -knee - (front ? 0.63 : 0.88) * air - 0.31 * raise;
}

function plume(kit, body) {
  let base = body;
  const tail = [];
  for (let j = 0; j < 5; j++) {
    const node = kit.bone(base, 0, j ? 0.36 : 0.115, j ? 0 : 1.121);
    const r = [0.14, 0.216, 0.245, 0.22, 0.168][j];
    kit.paint(locks, 0.64);
    kit.loft(
      j < 2 ? fur : j === 2 ? cloud : snow,
      [
        [0, r * 0.7, r * 0.7, 0, 0, 0.92, j ? 0.86 : 0],
        [0.18, r, r],
        [0.387, j === 4 ? 0.01 : r * 0.91, j === 4 ? 0.01 : r * 0.87],
      ],
      8,
      0.75,
    );
    // Jointed brush: the dorsal seam carries on from the back armour.
    // Each ring is mounted on a single segment so it keeps its shape.
    if (j === 0 || j === 2) {
      kit.paint(metal, 0.66);
      kit.loft(
        bronze,
        [
          [0.133, r, r],
          [0.143, r + 0.023, r + 0.023],
          [0.221, r + 0.017, r + 0.017],
          [0.237, r, r],
        ],
        10,
      );
      kit.loft(
        gold,
        [
          [0.148, r + 0.022, r + 0.022],
          [0.176, r + 0.034, r + 0.034],
          [0.196, r + 0.025, r + 0.025],
        ],
        10,
      );
    }
    if (j < 4) {
      kit.paint(ice, 0.54);
      spire(kit, [0, 0.114, -r * 0.83], [0, 0.466, -r - 0.135], 0.076, 0.084, [sapphire, aqua, glass]);
      for (const s of sides) {
        kit.paint(locks, 0.74);
        kit.loft(
          j < 2 ? cloud : pearl,
          [
            [0.141, 0.074, 0.106, 0, s * r * 0.54],
            [0.262, 0.075, 0.122, 0, s * r * 0.85],
            [0.49, 0.007, 0.003, -0.03, s * (r + 0.077)],
          ],
          6,
        );
      }
    }
    tail.push(node);
    base = node;
  }
  return tail;
}

// The same skinned mesh carries the matte fur, gold, light sources and
// beveled ice. Tint the cores of the crystals, leaving their edges white.
function enchant(mesh) {
  const material = mesh.material;
  const shade = material.onBeforeCompile;
  const energy = new T.Vector4();
  material.customProgramCacheKey = () => 'vik:frost-king';
  material.onBeforeCompile = (shader, renderer) => {
    shade.call(material, shader, renderer);
    shader.uniforms.rime = { value: energy };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec4 rime;')
      .replace(
        '#include <opaque_fragment>',
        `
     if(vBrush.w>5.5){
       float facet=smoothstep(.26,.92,abs(dot(eye,normal)));
       vec3 frost=mix(pigment*vec3(.36,.7,.93),vec3(.61,1.08,1.42),.50*(1.-facet));
       vec3 flare=vec3(.22,.044,.57)+vec3(.86,.42,.58)*pigment.b;
       vec3 gem=mix(frost,flare,rime.w*.84);
       gem+=vec3(.51,.88,1.0)*smoothstep(.94,.966,highlight)+vec3(.48,.8,1.)*rim;
       gem+=vec3(.17,.34,.62)*rime.y;
       outgoingLight=gem;
     } else if(vBrush.w>4.5){
       outgoingLight=mix(pigment,pigment*vec3(1.34,.29,.3)+vec3(.25,.05,.07),rime.w*step(.21,pigment.r));
       outgoingLight*=1.31+.65*rime.y;
     } else {
       float gilded=step(3.5,vBrush.w)*step(pigment.b,pigment.r*.78);
       outgoingLight*=mix(vec3(.74,.963,1.31),vec3(1.13,1.014,.93),gilded);
       outgoingLight+=facingEdge*vec3(.023,.087,.147)+vec3(.42,.109,.022)*rime.y*rim;
       outgoingLight+=vec3(.132,.05,.189)*rime.w*(rim+.41*keyBand);
     }
     vec3 stone=vec3(.37,.65,.83)*dot(outgoingLight,vec3(.226,.646,.128));
     outgoingLight=mix(stone,outgoingLight,.22+.78*rime.x);
     outgoingLight=mix(outgoingLight,vec3(1.73,1.37,.99),rime.z*.8);
     #include <opaque_fragment>
   `,
      );
  };
  return energy;
}

// Small drifting fragments pull inwards at the apex of the cast and
// scatter again on release. This is a single draw in either phase.
function fragments(root) {
  const count = 36;
  const mat = new T.MeshBasicMaterial({
    color: 0xc0f6ff,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const snow = new T.InstancedMesh(new T.OctahedronGeometry(1), mat, count);
  const tmp = new T.Object3D();
  snow.frustumCulled = false;
  root.add(snow);
  return (time, awake, second, charge, cast) => {
    snow.visible = awake > 0.02;
    if (!snow.visible) return;
    mat.opacity = (0.41 + 0.23 * second + 0.34 * charge) * awake;
    for (let j = 0; j < count; j++) {
      const f = (time * (0.26 + 0.09 * sin(8 * j)) + j * 0.618) % 1;
      const a = time * (0.58 + 0.21 * cos(j * 0.976)) + j * 2.35;
      const r =
        (1.15 + 0.74 * (0.5 + 0.5 * sin(j * 66)) + second * 0.21 + charge * 0.5) * (1 - 0.49 * cast);
      const h = sin(f * PI);
      tmp.position.set(r * cos(a), f * (3.49 + 0.67 * second) + 0.5 + cast * 0.72, r * sin(a) - 0.39);
      tmp.rotation.set(0.15 * sin(a * 4), a, 0.31 * cos(a * 4));
      const scale = (0.021 + 0.008 * second + 0.017 * charge) * h;
      tmp.scale.set(scale, scale * (2.52 + charge * 2), scale);
      tmp.updateMatrix();
      snow.setMatrixAt(j, tmp.matrix);
    }
    snow.instanceMatrix.needsUpdate = true;
  };
}

export function createFrostKing() {
  const kit = tailor();
  const body = kit.bone(null, 0, 1.44);
  const { fins, streamers } = harness(kit, body);
  const { head, jaw, disc, horns, eyes, pendants } = headpiece(kit, body);
  const paws = [];
  for (const s of sides) for (const front of [true, false]) paws.push(paw(kit, body, s, front));
  const tail = plume(kit, body);
  const root = new T.Group();
  const skin = kit.finish();
  const frost = enchant(skin);
  skin.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), 4.84);
  root.add(skin);
  addInk(root, skin);
  const flakes = fragments(root);
  let gait = 0,
    pace = 0,
    second = 0;
  function update(e, dt, time) {
    const { state, progress: t = 0, speed = 0, flash = 0 } = e;
    root.visible = state !== 'dead' && !(state === 'fall' && t >= 1);
    if (!root.visible) return;
    const off = state === 'sleep';
    const rising = state === 'wake';
    const fallen = state === 'fall';
    const pounce = state === 'pounce';
    const charging = state === 'windup';
    const cast = state === 'cast';
    const dying = fallen ? ease(t * 1.7) : 0;
    const melt = fallen ? ease((t - 0.36) / 0.64) : 0;
    const awake = off ? 0 : rising ? ease(t) : state === 'return' ? 1 - ease((t - 0.83) / 0.17) : 1;
    const live = awake * (1 - dying),
      low = 1 - awake;
    const fury = e.phase === 2 || e.hp <= e.maxHp * 0.5;
    if (off || rising) second = 0;
    else if (!fallen) second = clamp(second + dt * (fury ? 2.12 : -2.12));
    const storm = ease(second);
    const surge = sin(PI * second);
    const wave = cast ? ease(t / 0.62) * (1 - ease((t - 0.83) / 0.17)) : 0;
    const shock = cast ? ease((t - 0.86) / 0.14) : 0;
    const charge = charging ? ease(t) : pounce ? 1 - ease(t * 3.3) : 0;
    const landing = state === 'recover' ? 1 - ease(t * 1.71) : pounce ? ease((t - 0.75) * 4) : shock;
    const reach = pounce ? sin(PI * t) : 0;
    const recoil = state === 'stagger' ? sin(PI * t) : 0;
    const roar = rising ? sin(PI * t) * ease(t * 2.8) : 0;
    const flinch = flash * (1 - flash) * 4;
    const moving = state === 'stalk' || state === 'return';
    pace += ((moving ? clamp(speed / 1.3) : 0) - pace) * (1 - Math.exp(-19 * dt));
    if (rising || off) pace = 0;
    const stride = min(0.627, 0.244 + speed * 0.086);
    if (moving) gait = (gait + (dt * speed * 0.277) / stride) % 1;
    const breath = sin(2.51 * time) * live;
    const bob = cos(gait * 4 * PI);
    const pitch =
      -0.129 * low +
      0.548 * wave -
      0.203 * charge +
      0.171 * reach -
      0.159 * landing +
      0.18 * recoil +
      0.131 * roar +
      0.14 * dying +
      0.018 * breath +
      0.025 * bob * pace;
    const level =
      1.44 -
      0.393 * low +
      0.412 * wave -
      0.278 * charge -
      0.29 * landing +
      0.063 * roar +
      0.022 * breath +
      (0.043 * bob - 0.068) * pace +
      0.548 * reach -
      0.61 * dying;
    body.position.y = level - melt * 3.72;
    body.rotation.set(
      pitch,
      0.046 * pace * sin(gait * 2 * PI),
      0.027 * pace * cos(gait * 2 * PI) - 0.64 * dying,
    );
    head.position.set(
      0,
      0.52 - 0.271 * low - 0.11 * charge + 0.056 * roar + 0.021 * breath - 0.27 * dying,
      -1.36 - 0.136 * reach + 0.16 * recoil + 0.067 * flinch,
    );
    head.rotation.set(
      -0.252 * low +
        0.142 * charge +
        0.272 * roar -
        0.173 * reach -
        0.351 * dying +
        0.184 * recoil +
        0.066 * flinch +
        0.021 * breath -
        0.47 * pitch -
        0.21 * landing,
      0.096 * cos(time * 1.64) * live * (1 - charge) + 0.114 * recoil,
      0.22 * recoil + 0.016 * live * cos(time * 1.45) + 0.056 * wave * sin(time * 18),
    );
    jaw.rotation.x =
      -0.026 -
      0.064 * live * (1 + 0.4 * breath) -
      0.57 * roar -
      0.438 * charge -
      0.633 * wave -
      0.32 * reach -
      0.21 * recoil;
    const brilliance = max(charge, wave, landing * 0.68, reach, surge, roar);
    const halo = live * (0.8 + 0.18 * storm + 0.125 * brilliance);
    disc.scale.setScalar(max(0.001, halo));
    disc.rotation.set(-head.rotation.x - pitch, 0, time * 0.153 + storm * 1.41 + wave * 1.07);
    disc.position.y = 1.194 + 0.21 * storm + 0.071 * sin(time * 2.75) + wave * 0.16;
    for (let j = 0; j < 2; j++) {
      const s = sides[j];
      horns[j].rotation.z = s * (0.43 * low - 0.13 * brilliance - 0.12 * storm);
      const spread = 0.905 + 0.115 * storm + 0.053 * brilliance;
      horns[j].scale.set(spread, spread + 0.195 * live, spread);
      pendants[j].rotation.set(
        -pitch - head.rotation.x + 0.195 * live * sin(time * 3.8 + j) - 0.39 * reach,
        0,
        -horns[j].rotation.z - head.rotation.z + 0.195 * sin(time * 2.37 + j) * live,
      );
      eyes[j].scale.y = 0.04 + 0.96 * live - 0.14 * charge - 0.22 * flinch * live;
    }
    for (const { spike, s, k, i } of fins) {
      spike.rotation.z = s * (-0.65 * low + 0.363 * brilliance + 0.117 * storm + 0.034 * cos(3 * time + i));
      spike.scale.setScalar((0.88 + 0.095 * awake + 0.626 * storm + 0.298 * brilliance) * k);
    }
    for (const { node, s, j } of streamers) {
      node.rotation.set(
        (j === 0 ? 0.536 : 0.046) + 0.112 * sin(time * 3.7 - j * 1.25) - 0.161 * pace - 0.159 * brilliance,
        0.111 * sin(time * 2.36 - j * 0.65 + s * 0.25),
        0.13 * sin(time * 3 - j * 0.81),
      );
    }
    for (const leg of paws) {
      const { s, front } = leg;
      const f = (gait + (s > 0 ? 0.5 : 0) + (front ? 0 : 0.458)) % 1,
        swing = clamp((f - 0.564) / 0.436);
      const step = f < 0.564 ? f / 0.282 - 1 : 1 - 2 * ease(swing);
      const sweep =
        (front ? -0.118 : 0.14) +
        (front ? -0.469 : 0.246) * low +
        (front ? -0.146 : 0.251) * charge +
        stride * step * pace +
        (front ? -0.64 : 0.64) * reach -
        (front ? 0.42 : 0) * landing +
        (front ? -0.569 : 0.09) * wave;
      const raise =
        0.305 * sin(PI * swing) * pace +
        0.718 * reach +
        (front ? 0.173 : 0) * recoil +
        (front ? 1.294 : 0) * wave;
      plant(leg, pitch, level, sweep, raise, reach + (front ? wave : 0));
    }
    tail.forEach((part, j) => {
      const arc = sin(time * 2.29 - j * 0.518);
      part.rotation.set(
        j === 0 ? 1.664 + 0.357 * low - 0.115 * reach : 0.126 - 0.224 * live * sin(time * 1.95 - j * 0.62),
        0,
        (j === 0 ? 0.388 : 0.21) * arc * live + 0.204 * low,
      );
    });
    flakes(time, live, storm, brilliance, wave);
    frost.set(live, brilliance, max(flash, fallen ? 0.66 * sin(PI * t) ** 4 : 0), storm);
  }
  return { root, update };
}
