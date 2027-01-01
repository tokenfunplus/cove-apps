import * as T from './three.js';
import { cloth, hide, iris, locks, metal } from './traveler-paint.js';

const { sin, cos, PI, abs } = Math;
const sides = [-1, 1];
const silver = 0xe5f6ff,
  ice = 0x81eaff,
  blue = 0x234ca6,
  navy = 0x132954;
const velvet = 0x684324,
  dark = 0x36262a,
  fur = 0xbd7332,
  russet = 0x9b4c26,
  ivory = 0xfff5d8,
  gold = 0xffbc4d;
const pine = 0x104934,
  leaf = 0x148863,
  aurora = 0x55ffe0;

// The base mount retains its authored paints. Substitute dyes before
// lighting, so the skin, the braided trim, and the rider still share one
// lighting model. No recoloring or duplicate materials on frame updates.
const frost = {
  0xb4542e: 0xf3f4ee,
  0x83322a: 0x8fa4bd,
  0xd7773d: 0xfbf7e7,
  0xe8ad76: 0xb4c4ce,
  0xce7147: 0xe3f1f8,
  0xc86337: 0xc7d3e5,
  0x523029: 0x8598b2,
  0x49323a: 0x333549,
  0x604552: 0x43465a,
  0x715361: 0x5a6077,
  0x705360: 0x717589,
  0x80606a: 0x989eaa,
  0x8a5550: 0xbcc2c5,
  0xaa4e31: 0xd8dce7,
  0xb37e76: 0x939aab,
  0xedc5a8: 0xadc0d1,
  0x644855: 0x474455,
  0x352632: 0x131c2f,
  0x633925: 0x233963,
  0x512e24: navy,
  0xa55729: 0x315b96,
  0xeca64a: 0xbfdcfa,
  0xffdc88: silver,
  0x172b41: 0x111c4a,
  0x18616b: blue,
  0x79cec4: ice,
  0x163055: 0x263676,
  0xd9bdac: 0x5e697b,
  0x78605a: 0x67758c,
  0xea8624: 0x29bfff,
  0xffc664: 0x84dbff,
  0xab5220: 0x217eca,
  0x6d3532: 0x2b5898,
};
const winterHair = {
  0xe2c8ac: 0x1b2039,
  0xb28f72: 0x091128,
  0xfff4e2: 0x44577b,
  0xeed5b8: 0x354059,
  0xffedce: 0x252f49,
  0xd4bca3: 0x19293c,
  0xfff9e7: 0x678fbc,
  0xfff6da: 0xaccde3,
  0xdcb892: navy,
  0xe8ccb9: 0x425d86,
  0xfff5dd: 0x131931,
  0xeacfb1: 0x293653,
  0xffedca: 0x1c253d,
  0xe7c9ab: 0x354560,
  0xfff5e6: 0x18253c,
  0xf9dca9: 0x112035,
  0xfff4ec: 0x45608c,
};
const hart = {
  0xb4542e: fur,
  0x83322a: velvet,
  0xd7773d: 0xe7a864,
  0xe8ad76: ivory,
  0xce7147: 0xe5aa65,
  0xc86337: russet,
  0x523029: 0x673220,
  0x172b41: pine,
  0x18616b: leaf,
  0x79cec4: 0x9fe7cb,
  0x163055: 0x174631,
  0xeca64a: gold,
  0xa55729: 0x915630,
  0xffedce: 0x4a3031,
  0xd9bdac: 0x4b3631,
  0xea8624: 0x36f9cf,
  0xffc664: 0xc4ffff,
  0xab5220: 0x26837d,
  0x6d3532: 0x1a645f,
};
const fjord = {
  0xb4542e: 0xdaa367,
  0x83322a: 0x92634a,
  0xd7773d: 0xf2c984,
  0xe8ad76: 0xffe5b4,
  0xce7147: 0xeaba83,
  0xc86337: 0xf1bc72,
  0x523029: 0x574238,
  0xaa4e31: 0x967265,
  0x172b41: 0x671c26,
  0x18616b: 0xc63d22,
  0x79cec4: 0xffd691,
  0x163055: 0x622b31,
  0xd9bdac: 0x483b39,
  0x78605a: 0x60473f,
  0xfff1dc: 0xffe7b9,
};
const ibex = {
  0xb4542e: 0x86746b,
  0x83322a: 0x493636,
  0xd7773d: 0xb69a7b,
  0xe8ad76: 0xffefd6,
  0xce7147: 0xcdad91,
  0xc86337: 0x574847,
  0x523029: 0x382d32,
  0xd9bdac: 0x3a3137,
  0x172b41: 0x39273e,
  0x18616b: 0xad2e3b,
  0x79cec4: 0xffb564,
  0x163055: 0x432235,
  0x104934: 0x722b31,
  0x148863: 0xc54229,
  0x128d69: 0x9f3a28,
  0x55ffe0: 0xff7a38,
  0x684324: 0x392b29,
  0xbd7332: 0x897368,
  0x9b4c26: 0x4e4142,
  0xe5a54f: 0x675957,
  0xf5cc85: 0xd0b498,
  0xe5aa65: 0xa79586,
  0xffe2b2: 0x504442,
};
const unicorn = {
  ...frost,
  0xb4542e: 0x242340,
  0x83322a: 0x12142b,
  0xd7773d: 0x635a8a,
  0xe8ad76: 0x8274ae,
  0xce7147: 0x504472,
  0xc86337: 0x393962,
  0x523029: 0x161330,
  0xaa4e31: 0x322e59,
  0x172b41: 0x271345,
  0x18616b: 0x613398,
  0x79cec4: 0x64f5f8,
  0x163055: 0x451679,
  0xeca64a: 0xffc862,
  0xffdc88: 0xffedbd,
  0xd9bdac: 0x7274c9,
  0xfff1dc: 0x9ce5ff,
};
const hairDyes = {
  frost: winterHair,
  ibex: {
    ...winterHair,
    0xb28f72: 0x443834,
    0xfff4e2: 0xe0c6a9,
    0xeed5b8: 0xab917b,
    0xffedce: 0x897667,
    0xd4bca3: 0x604b40,
    0xfff9e7: 0xe2d3bf,
  },
  fjord: {
    0xfff5dd: 0x30252b,
    0xeacfb1: 0x5b3f39,
    0xffedca: 0xffe6b4,
    0xe7c9ab: 0x38282a,
    0xf9dca9: 0x85614d,
  },
  unicorn: {
    0xb28f72: 0x53298d,
    0xfff4e2: 0xe0ffff,
    0xeed5b8: 0x83faff,
    0xffedce: 0xc4c4ff,
    0xd4bca3: 0x9382ef,
    0xfff9e7: 0xf4ffff,
    0xfff5dd: 0x5828ae,
    0xeacfb1: 0xa88ffc,
    0xffedca: 0xe1c9ff,
    0xe7c9ab: 0x75eeff,
    0xfff5e6: 0x7c50da,
    0xf9dca9: 0x5236a8,
    0xfff4ec: 0xbdfaff,
  },
};
const pegasus = {
  ...frost,
  0x18616b: 0x0d8b92,
  0x79cec4: 0xffd365,
  0x172b41: 0x10516a,
  0xeca64a: 0xffb744,
  0xffdc88: 0xffee9e,
  0x163055: 0x116583,
};
const sleipnir = {
  ...unicorn,
  0xb4542e: 0x373749,
  0xd7773d: 0x686377,
  0x83322a: 0x1d1b28,
  0x172b41: 0x351623,
  0x18616b: 0xa92217,
  0x79cec4: 0xffae4e,
  0x163055: 0x69251a,
  0xc86337: 0x4c4854,
  0xcea734: 0xc35231,
  0xd9bdac: 0x48404d,
};
const kelpie = {
  ...unicorn,
  0xb4542e: 0x127f88,
  0xd7773d: 0x62ebd8,
  0x83322a: 0x115565,
  0xce7147: 0x37bba4,
  0xc86337: 0x0c686f,
  0xe8ad76: 0xc3ffdd,
  0x18616b: 0x185367,
  0x172b41: 0x033947,
  0x79cec4: 0xfada95,
  0x163055: 0x062d48,
  0xd9bdac: 0x36b9b0,
};
hairDyes.sleipnir = {
  0xb28f72: 0x792020,
  0xfff4e2: 0xffba48,
  0xeed5b8: 0xe34818,
  0xffedce: 0xff712d,
  0xd4bca3: 0xad2c19,
  0xfff9e7: 0xffca5d,
  0xfff5dd: 0x7a1515,
  0xeacfb1: 0xf7631b,
  0xffedca: 0xffbc57,
  0xe7c9ab: 0xbb281a,
  0xfff5e6: 0xc7381d,
  0xf9dca9: 0x913031,
  0xfff4ec: 0xf3532b,
};
hairDyes.kelpie = {
  0xb28f72: 0x104e61,
  0xfff4e2: 0x95ffde,
  0xeed5b8: 0x2cecca,
  0xffedce: 0x1baaa1,
  0xd4bca3: 0x1398a0,
  0xfff9e7: 0x76ffff,
  0xfff5dd: 0x0c6670,
  0xeacfb1: 0x2db19b,
  0xffedca: 0x72fce1,
  0xe7c9ab: 0x049e9e,
  0xfff5e6: 0x45d8c4,
  0xf9dca9: 0x176b82,
  0xfff4ec: 0x55eac0,
};
const coats = { hart, frost, fjord, ibex, unicorn, pegasus, kelpie, sleipnir };
export function mountKit(kit, kind) {
  const dyes = coats[kind];
  if (!dyes) return kit;
  const hair = hairDyes[kind];
  let brush = cloth;
  const dye = (tint) => (brush === locks ? hair?.[tint] : undefined) ?? dyes[tint] ?? tint;
  const tools = {
    ...kit,
    kind,
    cloven: kind === 'hart' || kind === 'ibex',
    paint(type, weight) {
      brush = type;
      kit.paint(type, weight);
    },
    sheet(columns, rows, sample, reverse) {
      kit.sheet(
        columns,
        rows,
        (u, v, i, j) => {
          const point = sample(u, v, i, j);
          point[3] = dye(point[3]);
          return point;
        },
        reverse,
      );
    },
  };
  for (const name of ['oval', 'cord', 'loft', 'block'])
    tools[name] = (tint, ...args) => kit[name](dye(tint), ...args);
  return tools;
}

function gem(kit, x, y, z, w, h, tint, rim) {
  kit.paint(metal, 0.22);
  kit.loft(
    rim,
    [
      [y - h, 0.002, 0.002, z, x],
      [y, w, w * 0.41, z, x],
      [y + h, 0.002, 0.003, z, x],
    ],
    4,
  );
  kit.paint(iris, 0.08);
  kit.loft(
    tint,
    [
      [y - h * 0.71, 0.001, 0.002, z - w * 0.2, x],
      [y, w * 0.69, w * 0.31, z - w * 0.22, x],
      [y + h * 0.71, 0.001, 0.002, z - w * 0.2, x],
    ],
    4,
  );
}

export function frostBridle(kit) {
  const { paint, cord, loft } = kit;
  for (const s of sides) {
    paint(metal, 0.15);
    cord(
      silver,
      [
        [0, -0.096, -0.311],
        [0.064 * s, -0.09, -0.26],
        [0.12 * s, -0.062, -0.208],
        [0.157 * s, -0.027, -0.117],
        [0.146 * s, 0.074, -0.066],
      ],
      (t) => 0.007 + 0.006 * sin(PI * t),
      7,
      14,
    );
    // Each side of the browband ends in a fan of ice-blue feathers.
    for (let j = 0; j < 3; j++) {
      const x = s * (0.124 + j * 0.011),
        z = -0.088 + j * 0.042;
      const h = 0.224 - j * 0.051;
      paint(j === 1 ? cloth : metal, 0.32);
      loft(
        [silver, blue, ice][j],
        [
          [0.023, 0.008, 0.014, z, x],
          [0.095, 0.029, 0.032, z + 0.037, x + s * 0.041],
          [h, 0.022, 0.023, z + 0.066, x + s * 0.076],
          [h + 0.089, 0.001, 0.002, z + 0.158, x + s * (0.099 + 0.027 * j)],
        ],
        7,
      );
    }
    gem(kit, 0.151 * s, 0.041, -0.138, 0.022, 0.047, ice, silver);
    paint(metal, 0.14);
    cord(
      silver,
      [
        [s * 0.137, -0.047, -0.157],
        [s * 0.171, -0.149, -0.179],
        [s * 0.176, -0.213, -0.15],
      ],
      0.004,
      5,
      10,
    );
    gem(kit, 0.176 * s, -0.241, -0.15, 0.017, 0.036, ice, navy);
  }
  gem(kit, 0, -0.102, -0.32, 0.043, 0.069, 0x26d9ff, silver);
}

export function winterCape(kit, body) {
  const { select, paint, sheet, cord, loft } = kit;
  select(body);
  // Two scalloped panels follow the croup, separated at the dock so the
  // long moving tail can swing between them.
  for (const s of sides) {
    const panel = (u, v, extra = 0) => {
      const angle = 0.053 + v * 2.105;
      const width = 0.366 - 0.051 * u + 0.056 * v;
      const z = 0.359 + (0.386 - 0.092 * v) * u + 0.029 * sin(PI * v);
      const r = 1 - 0.177 * u ** 3;
      const scallop = 0.019 * sin(PI * u * 5) * v ** 5;
      return [
        s * ((width * r + extra) * sin(angle) + 0.045 * v),
        1.057 + (0.372 * r + extra) * cos(angle) + scallop,
        z + extra * 0.36,
      ];
    };
    for (const inset of [false, true]) {
      paint(cloth, 0.25);
      sheet(
        18,
        12,
        (u, v, i, j) => [
          ...panel(u, v, inset ? -0.006 : 0),
          inset
            ? navy
            : i === 17 || j === 11
              ? silver
              : j === 10
                ? ice
                : i === 18 || j === 12
                  ? navy
                  : blue,
          0.95 + 0.061 * sin(PI * u * 5),
        ],
        s < 0 !== inset,
      );
    }
    paint(metal, 0.2);
    cord(
      silver,
      Array.from({ length: 19 }, (_, i) => panel(i / 18, 1)),
      0.009,
      6,
      18,
    );
    cord(
      silver,
      Array.from({ length: 13 }, (_, i) => panel(1, i / 12)),
      0.01,
      6,
      14,
    );
    // A stitched eight-point snow star.
    paint(cloth, 0);
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      const length = k % 2 ? 0.153 : 0.251;
      sheet(
        2,
        4,
        (u, v) => {
          const d = length * v,
            w = (u - 0.5) * 0.072 * sin(PI * v);
          return [
            ...panel(0.54 + 1.3 * (sin(a) * d + cos(a) * w), 0.554 + cos(a) * d - sin(a) * w, 0.009),
            k % 2 ? ice : silver,
          ];
        },
        s < 0,
      );
    }
    for (let j = 0; j < 4; j++) {
      const [x, y, z] = panel(0.12 + 0.25 * j, 1);
      paint(metal, 0.18);
      loft(
        silver,
        [
          [y - 0.046, 0.003, 0.004, z, x],
          [y - 0.021, 0.015, 0.014, z, x],
          [y, 0.005, 0.006, z, x],
        ],
        6,
      );
    }
  }
  gem(kit, 0, 0.927, -0.834, 0.048, 0.084, 0x169dff, silver);
}

// Long suede throat ruff under a dark dorsal ridge. The upper tufts swing
// with the mane bone, while the rider's seat remains on the barrel.
export function hartCloak(kit) {
  const { loft, paint } = kit;
  for (let j = 0; j < 8; j++) {
    const f = j / 7,
      z = -0.438 + f * 0.468,
      y = 0.56 - 0.317 * f ** 1.59;
    for (const s of sides) {
      kit.silk(
        [
          [s * 0.012, y - 0.1, z],
          [s * 0.026, y + 0.028, z + 0.02],
          [s * 0.054, y + 0.057, z + 0.08],
          [s * 0.087, y + 0.037, z + 0.131],
          [s * 0.132, y - 0.013, z + 0.166],
          [s * 0.141, y - 0.072 - 0.014 * cos(j * 9.4), z + 0.175],
        ],
        0.064,
        [s, 0.72, 0.19],
        1.01 + 0.106 * cos(j * 2.4),
      );
    }
  }
  for (let j = 0; j < 5; j++) {
    const f = j / 4;
    const y = 0.094 - f * 0.31;
    for (const s of sides)
      kit.silk(
        [
          [s * 0.095, y + 0.124, -0.234],
          [s * 0.155, y + 0.039, -0.233],
          [s * 0.196, y - 0.021, -0.19],
          [s * 0.227, y - 0.094, -0.138],
          [s * 0.207, y - 0.176, -0.091],
        ],
        0.064,
        [s, 0.16, -0.22],
        1.04,
      );
  }
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.046;
    const side = abs(j) / 3;
    kit.silk(
      [
        [x * 0.81, 0.38, -0.381],
        [x * 0.89, 0.203, -0.382],
        [x, 0.052, -0.337],
        [x * 1.17, -0.045, -0.347],
        [x * 1.26, -0.153 - 0.028 * cos(j * 4.1), -0.346],
        [x * 1.33, -0.263 - 0.055 * cos(j * 2.8), -0.381 + 0.043 * side],
      ],
      0.064,
      [0.1, 0.15, -1],
      1.03,
    );
    paint(locks, 0.44);
    loft(
      j % 2 ? 0xf5cc85 : ivory,
      [
        [-0.417 + 0.073 * side + 0.039 * sin(j * 2), 0.002, 0.003, -0.389 + 0.051 * side, x * 1.27],
        [-0.25, 0.061, 0.061, -0.287 + 0.04 * side, x * 1.15],
        [-0.026, 0.068, 0.084, -0.265 + 0.034 * side, x],
        [0.164, 0.064, 0.109, -0.313 + 0.041 * side, x],
        [0.358, 0.043, 0.081, -0.393 + 0.043 * side, x * 0.74],
        [0.433, 0.011, 0.015, -0.382, x * 0.81],
      ],
      9,
    );
  }
}

// Short pale guard hairs flank a dark dorsal ridge on the fjord horse.
export function fjordMane({ paint, loft }) {
  paint(locks, 0.24);
  for (let i = 0; i < 18; i++) {
    const u = i / 17,
      y = 0.561 - 0.302 * u ** 1.46,
      z = -0.403 + 0.482 * u;
    const height = 0.082 + 0.081 * sin(PI * u);
    for (const s of [-1, 1, 0]) {
      const x = 0.038 * s,
        h = height * (s ? 0.82 : 1);
      loft(
        s ? (i % 3 ? 0xfff2d2 : 0xffdda2) : 0x392a30,
        [
          [y - 0.105, 0.046, 0.055, z - 0.037, x],
          [y - 0.025, 0.038, 0.042, z, x],
          [y + h * 0.65, 0.024, 0.034, z + 0.028, x * 0.92],
          [y + h, 0.015, 0.024, z + 0.049, x * 0.82],
          [y + h + 0.009 * cos(i * 2.4), 0.002, 0.004, z + 0.056, x * 0.74],
        ],
        8,
      );
    }
  }
}

// Each horn follows a broad backward arc. Transverse keratin ridges are
// part of the same surface and become finer toward the tip.
function ibexHorn({ paint, cord }, s) {
  const path = [
    [0.067 * s, 0.074, -0.061],
    [0.127 * s, 0.223, -0.043],
    [0.204 * s, 0.365, 0.071],
    [0.265 * s, 0.434, 0.24],
    [0.324 * s, 0.423, 0.414],
    [0.341 * s, 0.351, 0.549],
    [0.335 * s, 0.231, 0.641],
  ];
  paint(hide, 0.52);
  cord(0x423337, path, (t) => 0.002 + 0.071 * (1 - t) ** 0.78 * (1 + 0.1 * cos(PI * 24 * t)), 12, 84);
  paint(hide, 0.19);
  cord(0xbc8b5e, path, (t) => 0.001 + 0.074 * (1 - t) ** 0.78 * (0.87 + 0.29 * cos(PI * 24 * t)), 12, 96);
  paint(metal, 0.13);
  cord(0xe6b255, path, (t) => (t > 0.12 && t < 0.18 ? 0.074 : 0.001), 12, 60);
}

// The spiral and its collar follow the skull, independently of the forelock.
export function spiralHorn(kit) {
  const { paint, cord } = kit;
  const axis = (t, x = 0, r = 0) => [x, 0.061 + 0.475 * t + 0.62 * r, -0.169 - 0.39 * t + 0.77 * r];
  paint(metal, 0.27);
  cord(0xffefbd, [axis(0), axis(0.36), axis(0.8), axis(1)], (t) => 0.001 + 0.058 * (1 - t) ** 0.92, 14, 28);
  const ridge = [];
  for (let i = 0; i <= 98; i++) {
    const t = i / 98,
      phase = t * PI * 13,
      radius = 0.055 * (1 - t) ** 0.92;
    ridge.push(axis(t, cos(phase) * radius, sin(phase) * radius));
  }
  cord(0xf2ac41, ridge, (t) => 0.009 * (1 - t) + 0.002, 6, 104);
  cord(
    0xd6922f,
    [axis(0.04), axis(0.09), axis(0.15)],
    (t) => 0.066 - 0.007 * t + 0.004 * cos(t * PI * 2),
    12,
    8,
  );
  for (const s of sides) {
    cord(
      0xffd679,
      [
        [0, 0.076, -0.29],
        [0.087 * s, 0.111, -0.215],
        [0.14 * s, 0.148, -0.089],
      ],
      (t) => 0.013 * (1 - t) + 0.003,
      7,
      12,
    );
  }
  gem(kit, 0, 0.065, -0.288, 0.034, 0.056, 0x69f9ff, 0xffd677);
}

function antlers(kit, s) {
  const { cord, paint, loft } = kit;
  // Beams curve outward and then forward. Brow tines grow below the main
  // forks and their lifted tips never sweep through the rider.
  function tine(path, width) {
    const curve = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x * s, y, z)));
    const n = path.length * 4,
      centers = curve.getSpacedPoints(n);
    const frames = curve.computeFrenetFrames(n, false);
    kit.sheet(10, n, (u, v, i, j) => {
      const r = width * (1 - 0.36 * v - 0.603 * v * v);
      const x = cos(2 * PI * u) * r,
        y = sin(2 * PI * u) * r;
      const p = centers[j]
        .clone()
        .addScaledVector(frames.normals[j], x)
        .addScaledVector(frames.binormals[j], y);
      const end = j > n - 4;
      paint(end ? iris : hide, end ? 0.18 : 0.45);
      const tint = end ? (j === n ? ivory : 0xa7ffe7) : i === 1 ? gold : j < n * 0.26 ? 0x714424 : 0xa9642a;
      return [p.x, p.y, p.z, tint, 1 - 0.09 * cos(PI * v) + 0.12 * sin(2 * PI * u)];
    });
  }
  tine(
    [
      [0.062, 0.085, 0.002],
      [0.12, 0.218, 0.051],
      [0.249, 0.387, 0.159],
      [0.408, 0.511, 0.203],
      [0.558, 0.637, 0.168],
      [0.542, 0.798, 0.076],
      [0.47, 0.914, -0.016],
    ],
    0.052,
  );
  tine(
    [
      [0.114, 0.204, 0.045],
      [0.176, 0.266, -0.053],
      [0.204, 0.317, -0.215],
      [0.134, 0.434, -0.299],
    ],
    0.033,
  );
  tine(
    [
      [0.202, 0.316, -0.201],
      [0.265, 0.37, -0.248],
      [0.292, 0.462, -0.285],
    ],
    0.021,
  );
  tine(
    [
      [0.24, 0.38, 0.151],
      [0.308, 0.535, 0.099],
      [0.317, 0.694, -0.024],
      [0.277, 0.761, -0.116],
    ],
    0.033,
  );
  tine(
    [
      [0.306, 0.535, 0.101],
      [0.39, 0.633, -0.013],
      [0.406, 0.703, -0.114],
    ],
    0.021,
  );
  tine(
    [
      [0.41, 0.51, 0.2],
      [0.582, 0.535, 0.272],
      [0.738, 0.624, 0.237],
      [0.785, 0.754, 0.17],
    ],
    0.036,
  );
  tine(
    [
      [0.732, 0.62, 0.233],
      [0.823, 0.69, 0.26],
      [0.886, 0.825, 0.293],
    ],
    0.021,
  );
  tine(
    [
      [0.553, 0.632, 0.173],
      [0.639, 0.716, 0.12],
      [0.675, 0.921, 0.018],
    ],
    0.026,
  );
  paint(metal, 0.14);
  for (const y of [0.14, 0.179]) {
    const x = 0.077 + (y - 0.14) * 0.53;
    loft(
      gold,
      [
        [y - 0.015, 0.056, 0.053, 0.031, s * x],
        [y, 0.061, 0.058, 0.031, s * (x + 0.008)],
        [y + 0.012, 0.054, 0.052, 0.031, s * (x + 0.015)],
      ],
      10,
    );
  }
  paint(cloth, 0.16);
  cord(
    pine,
    [
      [0.411 * s, 0.511, 0.215],
      [0.554 * s, 0.42, 0.194],
      [0.665 * s, 0.446, 0.204],
      [0.721 * s, 0.615, 0.236],
    ],
    0.0065,
    6,
    16,
  );
  gem(kit, 0.579 * s, 0.366, 0.19, 0.031, 0.062, aurora, gold);
}

export function hartHead(kit, neck, makeEye) {
  const { bone, paint, loft, oval, cord, select } = kit;
  const head = bone(neck, 0, 0.485, -0.45);
  paint(hide, 0.71);
  loft(
    fur,
    [
      [-0.254, 0.055, 0.053, -0.244],
      [-0.201, 0.087, 0.099, -0.216],
      [-0.136, 0.117, 0.155, -0.124],
      [-0.082, 0.153, 0.192, -0.082],
      [0, 0.156, 0.19, -0.063],
      [0.065, 0.138, 0.163, -0.049],
      [0.117, 0.1, 0.12, -0.035],
      [0.146, 0.023, 0.024, -0.035],
    ],
    20,
  );
  paint(hide, 0.52);
  loft(
    ivory,
    [
      [-0.269, 0.06, 0.063, -0.251],
      [-0.217, 0.094, 0.111, -0.248],
      [-0.163, 0.095, 0.106, -0.218],
      [-0.127, 0.044, 0.071, -0.201],
    ],
    16,
  );
  loft(
    dark,
    [
      [-0.242, 0.028, 0.019, -0.326],
      [-0.201, 0.08, 0.044, -0.326],
      [-0.168, 0.073, 0.041, -0.321],
      [-0.161, 0.041, 0.023, -0.318],
    ],
    14,
    0.84,
  );
  const ears = [],
    eyes = [];
  for (const s of sides) {
    select(head);
    paint(iris, 0.08);
    oval(0x191a29, 0.045 * s, -0.19, -0.364, 0.012, 0.011, 0.006, 8);
    paint(hide, 0.17);
    cord(
      0x462a29,
      [
        [0.024 * s, -0.216, -0.359],
        [0.044 * s, -0.18, -0.365],
        [0.062 * s, -0.184, -0.352],
      ],
      0.005,
      5,
      7,
    );
    for (let j = 0; j < 4; j++) {
      const f = j / 3;
      oval(
        0xfad896,
        (0.143 + 0.012 * f) * s,
        -0.039 - 0.018 * sin(j * 2.4),
        -0.13 + 0.1 * f,
        0.008,
        0.01,
        0.005,
        6,
      );
    }
    paint(hide, 0.22);
    cord(
      velvet,
      [
        [s * 0.091, -0.175, -0.247],
        [s * 0.113, -0.158, -0.204],
        [s * 0.154, -0.047, -0.063],
        [s * 0.123, 0.06, 0.013],
      ],
      0.012,
      7,
      12,
    );
    cord(
      pine,
      [
        [s * 0.093, -0.176, -0.225],
        [s * 0.075, -0.161, -0.285],
        [0, -0.155, -0.319],
      ],
      0.011,
      7,
      9,
    );
    paint(metal, 0.16);
    oval(gold, s * 0.122, -0.181, -0.18, 0.017, 0.019, 0.014);
    cord(
      gold,
      [
        [s * 0.132, 0.031, -0.155],
        [s * 0.092, 0.068, -0.195],
        [0, 0.023, -0.259],
      ],
      0.008,
      6,
      9,
    );
    if (kit.kind === 'ibex') ibexHorn(kit, s);
    else antlers(kit, s);
    eyes.push(makeEye(kit, head, s));
    const ear = bone(head, s * 0.108, 0.062, 0.039);
    ears.push(ear);
    paint(hide, 0.39);
    loft(
      velvet,
      [
        [-0.029, 0.018, 0.029],
        [0.037, 0.049, 0.038],
        [0.114, 0.065, 0.036, 0.009],
        [0.189, 0.04, 0.021],
        [0.248, 0.002, 0.003, -0.03],
      ],
      11,
    );
    paint(hide, 0.05);
    loft(
      ivory,
      [
        [0.025, 0.011, 0.007, -0.03],
        [0.092, 0.046, 0.012, -0.033],
        [0.144, 0.042, 0.013, -0.026],
        [0.201, 0.001, 0.004, -0.026],
      ],
      8,
    );
  }
  select(head);
  gem(kit, 0, 0.026, -0.26, 0.039, 0.063, aurora, gold);
  const jaw = bone(head, 0, -0.184, -0.197);
  paint(hide, 0.26);
  oval(ivory, 0, -0.071, -0.044, 0.074, 0.04, 0.08, 13);
  cord(
    dark,
    [
      [-0.079, -0.058, -0.084],
      [0, -0.068, -0.135],
      [0.079, -0.058, -0.084],
    ],
    0.0045,
    6,
    9,
  );
  if (kit.kind === 'ibex') {
    paint(locks, 0.29);
    for (const s of [-1, 0, 1]) {
      loft(
        0x3c3232,
        [
          [-0.271 + abs(s) * 0.052, 0.002, 0.003, -0.009, s * 0.046],
          [-0.135, 0.032, 0.033, -0.045, s * 0.026],
          [-0.073, 0.037, 0.042, -0.048, s * 0.025],
          [-0.057, 0.021, 0.022, -0.045, s * 0.019],
        ],
        8,
      );
    }
  }
  const fringe = bone(head, 0, 0.109, -0.064);
  paint(locks, 0.32);
  for (const s of [-1, 0, 1]) {
    loft(
      s ? russet : 0xe5a54f,
      [
        [0.005, 0.011, 0.017, -0.097, s * 0.054],
        [0.032, 0.049, 0.078, -0.05, s * 0.048],
        [0.078, 0.033, 0.065, 0.01, s * 0.05],
        [0.13 - 0.03 * abs(s), 0.002, 0.002, 0.075, s * 0.064],
      ],
      8,
    );
  }
  return { head, ears, eyes, jaw, fringe };
}

export function splitHoof({ paint, loft }) {
  for (const s of sides) {
    paint(hide, 0.51);
    loft(
      dark,
      [
        [-0.154, 0.032, 0.087, -0.061, s * 0.043],
        [-0.139, 0.033, 0.091, -0.06, s * 0.042],
        [-0.096, 0.037, 0.073, -0.039, s * 0.032],
        [-0.069, 0.021, 0.05, -0.023, s * 0.023],
      ],
      9,
      0.81,
    );
    loft(
      0x957e57,
      [
        [-0.146, 0.034, 0.091, -0.061, s * 0.043],
        [-0.139, 0.035, 0.093, -0.06, s * 0.042],
      ],
      9,
    );
    loft(
      dark,
      [
        [-0.101, 0.001, 0.003, 0.067, s * 0.031],
        [-0.063, 0.014, 0.016, 0.049, s * 0.028],
        [-0.041, 0.01, 0.009, 0.043, s * 0.021],
      ],
      7,
    );
  }
}
export function hartTail(kit, body) {
  const { bone, paint, loft } = kit;
  const base = bone(body, 0, 1.218, 0.763);
  paint(locks, 0.41);
  loft(
    fur,
    [
      [-0.171, 0.056, 0.071],
      [-0.091, 0.087, 0.113],
      [-0.034, 0.068, 0.076],
      [0.038, 0.016, 0.026],
    ],
    9,
  );
  const brush = bone(base, 0, -0.082);
  for (const s of [-1, 0, 1]) {
    paint(locks, 0.42);
    loft(
      s ? 0xffe2b2 : ivory,
      [
        [-0.2 + 0.06 * abs(s), 0.001, 0.003, -0.031, s * 0.058],
        [-0.085, 0.051, 0.071, -0.017, s * 0.034],
        [-0.014, 0.047, 0.068, -0.03, s * 0.03],
        [0.03, 0.041, 0.034, -0.036, s * 0.024],
      ],
      8,
    );
  }
  return [base, brush];
}
