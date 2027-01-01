import { cloth, hide, metal } from './traveler-paint.js';

const { sin, cos, abs, PI } = Math;
const gold = 0xffd683,
  fleece = 0xfff3d8,
  bronze = 0xb57636;
const textiles = {
  // dyed canvas, binding, lining, scarf, shadow, glint, trousers, leather
  ranger: [0x258467, 0x144943, 0x0b342e, 0xffb234, 0xae5020, 0xffda5d, 0x43343a, 0x693724],
  polar: [0x366dbc, 0x204282, 0x192659, 0x5cdeda, 0x0c608c, 0xc4ffff, 0x212d53, 0x442f42],
  raven: [0x303454, 0x4d5774, 0x161729, 0xcc193c, 0x650f2d, 0xff4a4b, 0x221d33, 0x4c2534],
};
export function dyes(style) {
  if (!style) return;
  const [coat, binding, lining, scarf, shade, light, trousers, boot] = textiles[style];
  return new Map([
    [0xffb217, coat],
    [0xd87a0b, binding],
    [0xab520c, lining],
    [0x9e4915, lining],
    [0xd47710, binding],
    [0xc9690a, lining],
    [0xffd373, style === 'polar' ? fleece : gold],
    [0xc46914, lining],
    [0xa65814, lining],
    [0xf68615, binding],
    [0xe63321, scarf],
    [0x8e1723, shade],
    [0xff5733, light],
    [0xb31f1f, shade],
    [0xc02923, scarf],
    [0xc12621, scarf],
    [0xca2622, shade],
    [0xff4922, light],
    [0x333547, trousers],
    [0x774020, boot],
    [0x344564, binding],
  ]);
}

// Bind a lined mantle to the existing pack joint. It already trails the
// shoulders on a run, lifts in the saddle and pitches forward with the oars.
function mantle({ sheet, paint }, style) {
  const royal = style === 'raven',
    winter = style === 'polar';
  const fabric = royal ? 0xb31b39 : winter ? 0x274b93 : 0x13624f;
  const hem = winter ? 0xb2f5ff : gold;
  const length = royal ? 0.72 : winter ? 0.49 : 0.55;
  function shape(u, v, tint, depth) {
    const q = 2 * u - 1;
    const pleat = cos(q * 15 + v * 1.7) * 0.013 + sin(q * 9 - v) * 0.009;
    const width = 0.163 + 0.096 * sin(PI * v * 0.72) + 0.046 * v;
    const point = royal ? 0.06 * abs(q) : winter ? 0.035 * q * q : 0.14 * abs(q);
    return [
      width * q,
      0.427 - length * v + (point - 0.017 * cos(q * PI * 4)) * v,
      0.169 + pleat + v * 0.145 - 0.12 * q * q * (1 - 0.63 * v) + depth,
      tint,
      0.85 + pleat * 9 + 0.07 * cos(q * 3),
    ];
  }
  paint(cloth, 0.58);
  for (const lining of [false, true])
    sheet(40, 14, (u, v) => shape(u, v, lining ? 0x2d2234 : fabric, lining ? -0.005 : 0), !lining);
  paint(cloth, 0.06);
  for (const start of [0.86, 0.959])
    sheet(
      40,
      1,
      (u, v, i) => shape(u, start + v * 0.022 + (start < 0.9 && i % 4 === 2 ? 0.052 : 0), hem, 0.003),
      true,
    );
  for (const s of [-1, 1]) {
    const at = (x) => 0.5 + s * x;
    sheet(2, 18, (u, v) => shape(at(0.48 + u * 0.016), v, hem, 0.003), s === 1);
    // The same paired branches appear on the clasp and the bottom border.
    for (let j = 0; j < 3; j++)
      sheet(
        10,
        2,
        (u, v) =>
          shape(
            at(0.014 + u * (0.138 - j * 0.022)),
            0.6 + j * 0.073 - 0.117 * u + 0.038 * v * (1 - u),
            hem,
            0.004,
          ),
        s === 1,
      );
  }
}

// All detailing is sewn to existing joints. Keep bone order identical on
// every pattern so changing clothes never resets the actor's animation.
export function trimOutfit(kit, style, { torso, pack, arms, head, legs }) {
  const { paint, loft, select, oval, cord, block, sheet } = kit;
  const royal = style === 'raven',
    winter = style === 'polar';
  const accent = winter ? 0xbffbff : gold;
  const fabric = royal ? 0x4c526d : winter ? 0x2c5095 : 0x1c6654;
  select(pack);
  mantle(kit, style);
  select(torso);
  paint(cloth, 0.3);
  if (winter) {
    // The lambswool ruff dips on the chest to frame the turquoise scarf.
    for (let i = 0; i < 22; i++) {
      const a = (2 * PI * i) / 22;
      oval(
        i % 3 === 0 ? 0xe9dccd : fleece,
        0.194 * sin(a),
        0.413 - 0.087 * cos(a) + 0.012 * sin(a * 7),
        -0.144 * cos(a),
        0.062,
        0.057 + 0.013 * cos(5 * a),
        0.053,
        8,
      );
    }
  } else if (!royal) {
    paint(hide, 0.24);
    const baldric = [
      [0.155, 0.442, -0.083],
      [0.105, 0.36, -0.149],
      [0.016, 0.264, -0.15],
      [-0.09, 0.151, -0.139],
      [-0.157, 0.089, -0.092],
    ];
    cord(0x4b2822, baldric, 0.029);
    cord(
      0x93562a,
      baldric.map(([x, y, z]) => [x, y, z - 0.012]),
      0.022,
    );
    for (const [x, y, z] of baldric.slice(1, -1)) oval(gold, x, y, z - 0.033, 0.007, 0.007, 0.006);
  }
  paint(metal, 0.15);
  // Enamel clasp and piping.
  const jewel = royal ? 0xe21b37 : winter ? 0x149ddc : 0x29bb79;
  const y = winter ? 0.285 : 0.347;
  oval(bronze, 0, y, -0.166, 0.045, 0.052, 0.016);
  oval(accent, 0, y + 0.002, -0.176, 0.041, 0.048, 0.016);
  oval(jewel, 0, y + 0.002, -0.184, 0.031, 0.035, 0.017, 7);
  oval(0xfffcdb, 0.009, y + 0.017, -0.199, 0.007, 0.01, 0.004, 6);
  for (const [i, s] of [-1, 1].entries()) {
    select(torso);
    if (royal) {
      for (let k = 0; k < 3; k++)
        cord(
          k === 0 ? gold : bronze,
          [
            [0, 0.27 - k * 0.044, -0.146],
            [s * 0.102, 0.299 - k * 0.045, -0.131],
            [s * 0.16, 0.354 - k * 0.055, -0.096],
          ],
          0.006,
        );
    } else if (winter) {
      for (let k = 0; k < 2; k++) block(fleece, 0, 0.224 - k * 0.058, -0.145, 0.048, 0.009, 0.009);
    }
    const { shoulder, elbow } = arms[i];
    select(shoulder);
    if (royal) {
      paint(metal, 0.44);
      for (let j = 0; j < 3; j++) {
        const h = -0.136 + 0.057 * j,
          r = 0.093 + 0.009 * j;
        loft(
          j === 1 ? 0x28324c : 0x484c6c,
          [
            [h, r, r, 0.002, 0.018 * s],
            [h + 0.053, r - 0.006, r - 0.001, 0, 0.012 * s],
            [h + 0.108, r * 0.44, r * 0.48, 0, -0.007 * s],
          ],
          12,
          0.85,
        );
        loft(
          gold,
          [
            [h - 0.009, r, r, 0, 0.018 * s],
            [h, r + 0.005, r + 0.005, 0, 0.018 * s],
            [h + 0.012, r + 0.003, r + 0.003, 0, 0.018 * s],
          ],
          12,
          0.85,
        );
      }
      oval(gold, 0.085 * s, 0.006, -0.084, 0.022, 0.026, 0.02, 6);
      select(legs[i].knee);
      oval(0x596380, 0, -0.032, -0.077, 0.085, 0.112, 0.046, 10);
      cord(
        accent,
        [
          [-0.063, 0.001, -0.112],
          [0, -0.052, -0.128],
          [0.063, 0.001, -0.112],
        ],
        0.007,
      );
    } else {
      paint(cloth, 0.2);
      loft(
        fabric,
        [
          [-0.165, 0.084, 0.093],
          [-0.032, 0.096, 0.101],
          [0.036, 0.089, 0.082, 0, -0.018 * s],
          [0.076, 0.044, 0.04, 0, -0.055 * s],
        ],
        16,
        1,
        0.036,
      );
      for (let j = 0; j < 2; j++)
        loft(
          accent,
          [
            [-0.159 + j * 0.022, 0.088, 0.096],
            [-0.147 + j * 0.022, 0.088, 0.096],
          ],
          16,
        );
    }
    select(elbow);
    paint(royal ? metal : hide, 0.36);
    loft(
      winter ? fleece : royal ? 0x3d425d : 0x663625,
      [
        [-0.242, 0.044, 0.048],
        [-0.214, 0.046, 0.051],
        [-0.108, 0.064, 0.066],
        [-0.079, 0.066, 0.071],
      ],
      14,
    );
    for (const [a, r] of [
      [-0.236, 0.051],
      [-0.132, 0.068],
      [-0.103, 0.071],
    ])
      loft(
        winter ? 0x69bbdf : gold,
        [
          [a, r, r],
          [a + 0.012, r, r],
        ],
        12,
      );
    if (winter) {
      paint(cloth, 0.31);
      select(legs[i].knee);
      loft(
        fleece,
        [
          [-0.294, 0.073, 0.084, 0.016],
          [-0.262, 0.093, 0.099, 0.016],
          [-0.204, 0.088, 0.094, 0.016],
          [-0.189, 0.079, 0.082, 0.014],
        ],
        18,
        1,
        0.05,
      );
    }
  }
  select(head);
  paint(cloth, 0.46);
  if (winter) {
    loft(
      0x3060b0,
      [
        [0.211, 0.159, 0.175, 0.015],
        [0.308, 0.158, 0.169, 0.02],
        [0.362, 0.112, 0.122, 0.042],
        [0.397, 0.042, 0.048, 0.063],
      ],
      24,
      1,
      0.025,
    );
    oval(fleece, 0, 0.412, 0.062, 0.056, 0.055, 0.055);
    loft(
      fleece,
      [
        [0.189, 0.158, 0.168, 0.016],
        [0.202, 0.175, 0.18, 0.017],
        [0.244, 0.176, 0.183, 0.016],
        [0.259, 0.155, 0.175, 0.015],
      ],
      24,
      1,
      0.018,
    );
    sheet(
      64,
      1,
      (u, v, i) => [
        0.159 * sin(u * PI * 2),
        0.275 + 0.013 * (i % 4 === 2) + v * 0.015,
        0.018 - 0.176 * cos(u * PI * 2),
        0x9eeafa,
      ],
      true,
    );
  } else if (!royal) {
    // A felt cap pinned up on one side with a golden pheasant feather.
    loft(
      fabric,
      [
        [0.222, 0.166, 0.177, 0.019],
        [0.285, 0.166, 0.179, 0.021],
        [0.351, 0.121, 0.121, 0.054, -0.008],
        [0.361, 0.061, 0.065, 0.144, 0.008],
        [0.333, 0.014, 0.018, 0.225, 0.006],
      ],
      24,
      1,
      0.024,
    );
    loft(
      0x17473d,
      [
        [0.191, 0.207, 0.202, 0.008],
        [0.212, 0.224, 0.216, 0.009],
        [0.248, 0.168, 0.177, 0.013],
      ],
      28,
      1,
      0.064,
    );
    loft(
      0x9b4a29,
      [
        [0.237, 0.173, 0.184, 0.019],
        [0.27, 0.172, 0.184, 0.019],
      ],
      24,
    );
    cord(
      gold,
      [
        [0.161, 0.213, -0.064],
        [0.196, 0.323, -0.033],
        [0.241, 0.452, 0.033],
      ],
      0.005,
    );
    for (const side of [-1, 1])
      sheet(
        2,
        14,
        (v, u) => [
          0.177 + 0.063 * u + side * 0.034 * v * sin(PI * u),
          0.245 + 0.207 * u + 0.023 * v,
          -0.067 + 0.093 * u,
          side === 1 ? 0xffaf27 : 0xffdd72,
        ],
        side === 1,
      );
    oval(gold, 0.154, 0.241, -0.082, 0.033, 0.032, 0.017);
  }
}
