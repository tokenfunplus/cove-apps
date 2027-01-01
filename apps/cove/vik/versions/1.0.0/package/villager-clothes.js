import { cloth, face, metal, hide } from './traveler-paint.js';

const { sin, cos, PI, abs, max, min } = Math,
  tau = 2 * PI;
const sides = [-1, 1],
  clamp = (x) => max(0, min(1, x)),
  mix = (a, b, f) => a + (b - a) * f;
const brass = 0xf4b346,
  flax = 0xffeac8,
  umber = 0x573027,
  ink = 0x30202b;
// A radial warp holds the apron to the pleats. Weight over each thigh
// rolls off at the centre seam so the dress swings as a single textile.
function dress(k, c, legs) {
  const { id, trouser, accent, wool } = c,
    { sheet, paint } = k;
  const length = id === 3 ? 0.552 : id === 0 ? 0.613 : 0.583;
  const pleat = (a, u, hue, trim = 0) => {
    const x = sin(a),
      z = -cos(a);
    const flare = 0.161 + 0.141 * u + 0.014 * sin(PI * u);
    const fold = (0.003 + 0.009 * u) * cos(14 * a + u * 0.5) + 0.004 * cos(7 * a - u * 0.6);
    const r = flare + fold + trim;
    const y = 0.051 - u * length + 0.007 * u * sin(6 * a + 0.8);
    // At home the thighs carry the front of the apron up over the
    // knees. The back panel stays tucked beneath the occupant.
    const weight = c.indoors
      ? clamp(u * 3.55) * (0.39 - 0.39 * z + 0.16 * abs(x)) * (1 - 0.23 * clamp((u - 0.76) / 0.24))
      : clamp(u * 1.73) * (0.16 + 0.42 * abs(x));
    return [
      x * r,
      y,
      z * r * (0.786 + 0.113 * u),
      hue,
      0.963 + 4.7 * fold - 0.11 * u,
      () => [legs[x < 0 ? 0 : 1].thigh.joint, weight],
    ];
  };
  paint(cloth, 0.46);
  sheet(56, 8, (u, v) => pleat(tau * u, v, trouser));
  for (const [v, h, color] of [
    [0.861, 0.049, accent],
    [0.929, 0.012, flax],
    [0.977, 0.022, wool],
  ])
    sheet(56, 1, (a, u) => pleat(tau * a, v + h * u, color, 0.003));
  const apron = id === 0 ? 0xf3dcb3 : id === 3 ? 0x4d8272 : 0xffedcc;
  const arc = id === 3 ? 0.635 : id === 5 ? 1.03 : 0.781;
  paint(cloth, 0.19);
  const panel = (a, v, color, d = 0) =>
    pleat((a - 0.5) * arc * (2.25 - 0.36 * v), v * (0.869 - 0.052 * cos(a * tau)), color, 0.019 + d);
  sheet(40, 10, (u, v) => panel(u, v, apron));
  for (const [v, h, color] of [
    [0.894, 0.029, accent],
    [0.953, 0.012, wool],
    [0.98, 0.02, flax],
  ])
    sheet(24, 1, (a, u) => panel(a, v + h * u, color, 0.003));
  for (let i = 0; i < 8; i++) {
    sheet(2, 2, (a, v) =>
      panel(
        (i + 0.5 + (a - 0.5) * (0.092 + 0.68 * sin(PI * v))) / 8,
        0.818 + 0.064 * v,
        i % 2 === 0 ? accent : wool,
        0.006,
      ),
    );
  }
}
// Follow the front of the fitted vest with needlework and the hanging
// clasp. The blouse is gathered into the neckline and folded over it.
function bodice(k, c) {
  const { loft, paint, sheet, cord, oval } = k,
    { wool, shirt, id, accent } = c;
  const edge = id === 0 ? 0x7b292e : id === 3 ? 0x331e46 : 0x692a22;
  const linen = id === 0 ? 0xfff4db : shirt;
  const vest = [
    [-0.042, 0.188, 0.134, 0, 0, 0.72, 0.72],
    [0.025, 0.171, 0.126, 0, 0, 0.87, 0.31],
    [0.072, 0.149, 0.112],
    [0.124, 0.144, 0.106],
    [0.178, 0.149, 0.11, -0.004],
    [0.233, 0.156, 0.119, -0.008],
    [0.277, 0.167, 0.124, -0.011],
    [0.31, 0.174, 0.122, -0.012],
    [0.339, 0.176, 0.114, -0.009],
    [0.379, 0.172, 0.099, -0.005],
    [0.401, 0.158, 0.094],
    [0.421, 0.113, 0.075],
  ];
  const front = (x, y, raise = 0) => {
    const j = max(
      1,
      vest.findIndex((r) => r[0] >= y),
    );
    const a = vest[j - 1],
      b = vest[j],
      f = clamp((y - a[0]) / (b[0] - a[0]));
    const width = mix(a[1], b[1], f),
      depth = mix(a[2], b[2], f);
    return [
      x,
      y,
      mix(a[3] || 0, b[3] || 0, f) - depth * clamp(1 - (abs(x) / width) ** 2.25) ** 0.444 - raise,
    ];
  };
  paint(cloth, 0.38);
  loft(wool, vest, 36, 0.89);
  loft(
    linen,
    [
      [0.315, 0.122, 0.101, -0.014],
      [0.353, 0.144, 0.124, -0.009],
      [0.39, 0.161, 0.117, -0.005],
      [0.421, 0.145, 0.098, -0.002],
      [0.439, 0.105, 0.086],
      [0.453, 0.084, 0.076],
      [0.47, 0.069, 0.068],
      [0.497, 0.073, 0.066],
    ],
    36,
    0.96,
    0.055,
  );
  if (id === 5) {
    // The baker pins her bib to two narrow, chequered linen straps.
    paint(cloth, 0.4);
    for (const s of sides) {
      const points = [
        [s * 0.076, 0.24, -0.119],
        [s * 0.095, 0.324, -0.123],
        [s * 0.123, 0.397, -0.087],
        [s * 0.114, 0.442, -0.031],
        [s * 0.107, 0.436, 0.049],
        [s * 0.103, 0.328, 0.112],
        [s * 0.086, 0.084, 0.108],
      ];
      cord(0xffedce, points, 0.016, 9, 20);
      cord(
        0xad482b,
        points.map(([x, y, z]) => [x + 0.008 * s, y + 0.006, z - 0.012]),
        0.003,
        7,
        20,
      );
    }
    const panel = (u, v, tint, depth) => {
      const y = 0.045 + 0.246 * v + 0.017 * v * Math.cos(tau * u);
      const x = (u - 0.5) * (0.279 - 0.092 * v);
      const [a, b, z] = front(x, y, 0.017 + depth);
      return [
        a,
        b,
        z - 0.017 * (1 - v) + 0.004 * cos(10 * PI * u),
        tint,
        0.88 + 0.11 * v + 0.054 * cos(10 * PI * u),
      ];
    };
    sheet(32, 12, (u, v) => panel(u, v, 0xffedcd, 0), true);
    for (const y of [0.898, 0.96]) sheet(32, 1, (u, v) => panel(u, y + 0.022 * v, 0xb53824, 0.003), true);
    paint(metal, 0.2);
    for (const s of sides) oval(brass, s * 0.083, 0.289, -0.143, 0.01, 0.01, 0.008, 8);
    paint(cloth, 0.43);
    loft(
      0xb13c26,
      [
        [0.345, 0.094, 0.07, -0.062],
        [0.399, 0.114, 0.109, -0.015],
        [0.45, 0.111, 0.098],
        [0.473, 0.083, 0.078],
      ],
      22,
      0.91,
      0.061,
    );
    cord(
      0xffcc73,
      [
        [-0.084, 0.37, -0.098],
        [0, 0.368, -0.138],
        [0.07, 0.421, -0.106],
        [0.095, 0.457, -0.013],
      ],
      0.0035,
      6,
      10,
    );
    return;
  }
  // Piped stand collar, a small split at the throat.
  for (const s of sides) {
    const edgeLine = [
      [0.032, 0.08],
      [0.034, 0.145],
      [0.04, 0.258],
      [0.041, 0.305],
      [0.067, 0.332],
      [0.103, 0.367],
      [0.128, 0.395],
    ];
    cord(
      edge,
      edgeLine.map(([x, y]) => front(s * x, y, 0.001)),
      0.012,
      9,
      20,
    );
    cord(
      accent,
      edgeLine.map(([x, y]) => front(s * x, y, 0.011)),
      0.005,
      7,
      20,
    );
    cord(
      0xffce79,
      edgeLine.map(([x, y]) => front(s * (x + 0.005), y, 0.01)),
      0.0018,
      6,
      20,
    );
    const border = [
      [0, 0.305, -0.145],
      [s * 0.053, 0.321, -0.133],
      [s * 0.107, 0.368, -0.108],
      [s * 0.126, 0.413, -0.071],
      [s * 0.103, 0.44, 0.004],
      [s * 0.086, 0.418, 0.08],
      [0, 0.405, 0.103],
    ];
    cord(edge, border, 0.014, 10, 24);
    cord(
      accent,
      border.map(([x, y, z]) => [x, y + 0.005, z - 0.006]),
      0.008,
      9,
      24,
    );
    cord(
      brass,
      border.map(([x, y, z]) => [x, y + 0.01, z - 0.012]),
      0.0024,
      6,
      20,
    );
    cord(
      0xf7dba8,
      [
        [0, 0.408, -0.13],
        [s * 0.048, 0.429, -0.102],
        [s * 0.065, 0.467, -0.047],
        [s * 0.056, 0.475, 0.022],
      ],
      0.005,
      8,
      10,
    );
    for (let j = 0; j < 6; j++) {
      const x = s * (0.016 + j * 0.014),
        y = 0.397 + 0.0015 * j * j;
      oval(linen, x, y, -0.124 + 0.00166 * j * j, 0.011, 0.012, 0.008, 7);
    }
    // Winding embroidered stems, leaves and small cloudberry blossoms.
    const stalk = [
      [0.074, 0.1],
      [0.091, 0.155],
      [0.081, 0.205],
      [0.1, 0.249],
      [0.094, 0.287],
    ];
    paint(cloth, 0);
    cord(
      0xdcae61,
      stalk.map(([x, y]) => front(s * x, y, 0.003)),
      0.0021,
      6,
      15,
    );
    for (let j = 0; j < 4; j++) {
      const x = stalk[j][0],
        y = stalk[j][1];
      for (const dir of sides)
        sheet(
          6,
          3,
          (u, v) => {
            const a = x + dir * (0.002 + 0.021 * u);
            return [
              ...front(s * a, y + 0.015 + 0.021 * u + sin(u * PI) * (v - 0.5) * 0.018, 0.004),
              j % 2 ? 0x95d2af : 0x72bdae,
              1.04 - 0.18 * v,
            ];
          },
          s * dir > 0,
        );
    }
    for (const [x, y] of [
      [0.094, 0.296],
      [0.066, 0.195],
    ]) {
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5;
        const pt = front(s * (x + 0.009 * sin(a)), y + 0.009 * cos(a), 0.006);
        oval(id === 3 ? 0xffdb7b : 0xe98a61, ...pt, 0.0056, 0.006, 0.003, 6);
      }
      oval(flax, ...front(s * x, y, 0.007), 0.0048, 0.0047, 0.0035, 7);
    }
  }
  if (id === 3) {
    paint(cloth, 0.37);
    // A short green shoulder wrap, its edge dotted with embroidered petals.
    const wrap = (u, v, tint, out) => {
      const a = tau * u,
        x = sin(a),
        z = -cos(a);
      const width = 0.101 + v * 0.106 + out;
      const bottom = 0.116 + 0.058 * Math.pow(abs(z), 3);
      const shape = Math.sin(v * PI) * 0.017;
      return [
        (width + shape) * x,
        0.468 - bottom * v + 0.003 * sin(a * 6) * v,
        z * (0.104 + 0.056 * v + 0.005 * shape + out),
        tint,
        0.9 + 0.09 * cos(a * 9 - 0.5 * v) + 0.14 * (1 - v),
      ];
    };
    sheet(64, 9, (u, v) => wrap(u, v, 0x276364, 0));
    for (const [level, stripe, color] of [
      [0.826, 0.019, 0x91cdaa],
      [0.891, 0.032, 0xffb751],
      [0.968, 0.031, flax],
    ]) {
      sheet(64, 1, (u, v) => wrap(u, level + v * stripe, color, 0.003));
    }
    for (let j = 0; j < 24; j++) {
      sheet(6, 2, (u, v) =>
        wrap(
          (j + (u - 0.5) * (0.1 + 0.57 * sin(v * PI))) / 24,
          0.697 + v * 0.088,
          j % 2 ? flax : 0x8cc1ad,
          0.004,
        ),
      );
    }
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6;
      oval(0xffb0a2, 0.023 * sin(a), 0.329 + 0.023 * cos(a), -0.16, 0.014, 0.014, 0.009, 9);
    }
    paint(metal, 0.17);
    oval(brass, 0, 0.329, -0.169, 0.014, 0.014, 0.009, 10);
    for (let j = 0; j < 2; j++) oval(brass, 0, 0.12 + j * 0.045, -0.132, 0.008, 0.008, 0.01, 8);
    return;
  }
  // Looped front lacing and a small pierced sun brooch.
  paint(metal, 0.09);
  for (let j = 0; j < 4; j++)
    for (const s of sides) {
      const y = 0.108 + j * 0.055,
        x = 0.029 + 0.002 * j;
      oval(brass, ...front(s * x, y, 0.014), 0.006, 0.006, 0.0045, 7);
      if (j < 3)
        cord(
          flax,
          [
            front(s * x, y, 0.014),
            front(0, y + 0.027, 0.012 + 0.002 * s),
            front(-s * (x + 0.002), y + 0.055, 0.014),
          ],
          0.0026,
          6,
          6,
        );
    }
  oval(0xae6428, 0, 0.347, -0.137, 0.032, 0.032, 0.012, 16);
  oval(brass, 0, 0.347, -0.148, 0.028, 0.028, 0.009, 16);
  oval(edge, 0, 0.347, -0.154, 0.022, 0.022, 0.006, 16);
  for (let j = 0; j < 10; j++) {
    const a = (j * tau) / 10;
    oval(
      j % 2 ? 0xffecbc : brass,
      0.024 * cos(a),
      0.347 + 0.024 * sin(a),
      -0.158,
      0.0048,
      0.0048,
      0.0048,
      6,
    );
  }
  oval(0x62cebd, 0, 0.347, -0.162, 0.012, 0.014, 0.006, 10);
  oval(0xfff6dc, -0.004, 0.354, -0.167, 0.0035, 0.004, 0.002, 7);
  for (const s of [-1, 0, 1]) {
    const y = 0.294 + 0.01 * abs(s);
    cord(
      brass,
      [
        [s * 0.013, 0.327, -0.155],
        [s * 0.016, y, -0.156],
      ],
      0.0019,
      5,
      2,
    );
    oval(brass, s * 0.016, y, -0.156, 0.005, 0.01, 0.004, 7);
  }
}
function trim(k, c, w) {
  const { loft, paint, cord, oval, block, sheet } = k,
    { id, accent, wool, woman } = c;
  const band = (tint, y, width, depth, h) =>
    loft(
      tint,
      [
        [y, width, depth],
        [y + h, width * 0.989, depth * 0.997],
      ],
      18,
      0.88,
    );
  paint(hide, 0.25);
  if (woman) {
    loft(
      umber,
      [
        [0.021, 0.178, 0.15],
        [0.03, 0.18, 0.151],
        [0.051, 0.166, 0.139],
        [0.086, 0.152, 0.118],
        [0.09, 0.151, 0.116],
      ],
      32,
      0.86,
    );
    loft(
      0xbc6b37,
      [
        [0.073, 0.158, 0.127],
        [0.079, 0.156, 0.124],
      ],
      32,
      0.86,
    );
    loft(
      0xa9542e,
      [
        [0.029, 0.181, 0.152],
        [0.037, 0.177, 0.149],
      ],
      32,
      0.86,
    );
  } else {
    band(umber, 0.027, 0.182 * w, 0.138, 0.063);
    band(0xb76238, 0.03, 0.184 * w, 0.139, 0.008);
    band(0x914627, 0.079, 0.184 * w, 0.138, 0.009);
  }
  paint(metal, 0.2);
  block(brass, 0, 0.061, -0.139, 0.037, 0.026, 0.007);
  block(umber, 0, 0.061, -0.145, 0.025, 0.015, 0.005);
  cord(
    brass,
    [
      [0, 0.059, -0.154],
      [0.033, 0.059, -0.154],
    ],
    0.004,
    5,
    2,
  );
  for (const s of sides) {
    for (let j = 0; j < 3; j++)
      oval(brass, s * (0.061 + 0.027 * j) * w, 0.059, -0.137 + j * 0.009, 0.005, 0.005, 0.006, 6);
    if (!woman && id !== 6 && id !== 4 && id !== 2) {
      paint(cloth, 0.24);
      for (let j = 0; j < 4; j++) {
        const y = 0.143 + j * 0.053,
          z = -0.117 - j * 0.011;
        cord(
          j % 2 === 0 ? brass : flax,
          [
            [s * 0.064, y - 0.012, z],
            [s * 0.087, y + 0.01, z + 0.006],
            [s * 0.072, y + 0.023, z],
          ],
          0.0033,
          5,
          4,
        );
      }
    }
  }
  paint(cloth, 0.33);
  if (!woman) {
    if (id === 1 || id === 4) {
      paint(hide, 0.34);
      if (id === 4) {
        loft(
          0x8e452e,
          [
            [-0.193, 0.218, 0.149],
            [-0.148, 0.22, 0.154],
            [0.031, 0.204, 0.146],
            [0.121, 0.153, 0.139],
            [0.311, 0.123, 0.061, -0.108],
          ],
          18,
          0.81,
          0.028,
        );
        block(0x74351e, 0, 0.189, -0.166, 0.081, 0.047, 0.009);
        block(0xb46235, 0, 0.228, -0.177, 0.081, 0.007, 0.009);
      }
      for (const s of sides) {
        cord(
          0x774127,
          [
            [s * 0.121, 0.079, -0.111],
            [s * 0.127, 0.257, -0.123],
            [s * 0.141, 0.395, -0.095],
            [s * 0.116, 0.45, 0.009],
            [s * 0.109, 0.377, 0.107],
            [s * 0.116, 0.086, 0.106],
          ],
          0.019,
          8,
          14,
        );
        paint(metal, 0.2);
        block(brass, s * 0.125, 0.278, -0.139, 0.024, 0.018, 0.006);
        block(umber, s * 0.125, 0.278, -0.146, 0.014, 0.009, 0.005);
        paint(hide, 0.27);
      }
    }
    paint(cloth, 0.41);
    loft(
      accent,
      [
        [0.363, 0.115, 0.115, -0.027],
        [0.391, 0.166, 0.138],
        [0.453, 0.126, 0.124],
        [0.47, 0.109, 0.104],
      ],
      16,
      0.88,
      0.07,
    );
    if (id !== 4)
      cord(
        accent,
        [
          [0.026, 0.408, -0.123],
          [0.059, 0.334, -0.153],
          [0.052, 0.273, -0.16],
          [0.028, 0.242, -0.172],
        ],
        (f) => 0.026 * (1 - 0.61 * f),
        8,
        8,
      );
    if (id === 2)
      for (let j = 0; j < 5; j++) {
        const z = -0.004 - j * 0.002;
        const r = 0.184 + 0.005 * j,
          d = 0.118 + 0.005 * j,
          y = 0.152 + 0.032 * j;
        loft(
          j % 2 ? 0xe7bd69 : 0xadcdc2,
          [
            [y, r, d, z],
            [y + 0.013, r + 0.002, d + 0.002, z],
          ],
          19,
          0.87,
          0.013,
        );
      }
  }
}
export function outfit(k, c, pelvis, torso) {
  const { loft, paint, cord, bone, select, oval } = k,
    { id, skin, wool, accent, shirt, trouser, woman, old } = c;
  const w = woman ? 0.94 : old ? 1.15 : 1;
  select(torso);
  paint(face, 0.37);
  loft(
    skin,
    [
      [0.372, 0.077, 0.068],
      [0.46, 0.057, 0.054],
      [0.557, 0.044, 0.046],
    ],
    10,
  );
  paint(cloth, 0.49);
  if (woman) bodice(k, c);
  else {
    loft(
      wool,
      [
        [-0.086, (id === 4 ? 0.167 : 0.193) * w, 0.131, 0, 0, 0.85, 0.79],
        [-0.014, 0.17 * w, 0.122, 0, 0, 0.9, 0.57],
        [0.079, 0.143 * w, 0.102, 0, 0, 0.99, 0.38],
        [0.13, 0.153 * w, 0.108],
        [0.232, 0.159 * w, 0.121, -0.009],
        [0.302, 0.18 * w, 0.128, -0.012],
        [0.386, 0.187 * w, 0.11],
        [0.433, 0.141 * w, 0.085],
        [0.452, 0.071, 0.067],
      ],
      20,
      0.87,
      0.026,
    );
    loft(
      shirt,
      [
        [0.38, 0.168, 0.109],
        [0.424, 0.14, 0.103],
        [0.446, 0.099, 0.088],
        [0.497, 0.066, 0.067],
      ],
      18,
      0.95,
      0.036,
    );
    paint(hide, 0.45);
    loft(
      umber,
      [
        [0.037, 0.165 * w, 0.119],
        [0.085, 0.157 * w, 0.113],
      ],
      16,
      0.89,
    );
    paint(metal, 0.22);
    oval(brass, 0, 0.065, -0.119, 0.031, 0.025, 0.011);
    for (let j = 0; j < 4; j++)
      oval(brass, 0, 0.126 + j * 0.069, -0.119 - 0.029 * sin(j * 0.86), 0.009, 0.009, 0.008, 7);
    for (const s of sides) {
      paint(cloth, 0.36);
      cord(
        accent,
        [
          [s * 0.029, 0.09, -0.113],
          [s * 0.041, 0.245, -0.134],
          [s * 0.05, 0.359, -0.122],
          [s * 0.125, 0.433, -0.053],
          [s * 0.091, 0.428, 0.058],
        ],
        0.012,
        7,
        10,
      );
    }
  }
  trim(k, c, w);
  const legs = [],
    arms = [];
  for (const s of sides) {
    paint(cloth, 0.46);
    const thigh = bone(pelvis, s * 0.087);
    if (!woman)
      loft(
        trouser,
        [
          [-0.445, 0.053, 0.061],
          [-0.37, 0.069, 0.076],
          [-0.218, 0.082, 0.091],
          [-0.09, 0.081, 0.086],
          [0.028, 0.069, 0.067, 0, 0, 0.93, 0.79],
        ],
        11,
        0.96,
        0.04,
      );
    const knee = bone(thigh, 0, -0.416);
    loft(
      woman ? 0xe9d5b6 : trouser,
      [
        [-0.245, 0.054, 0.053],
        [-0.16, 0.058, 0.065],
        [-0.064, 0.064, 0.075],
        [0.049, 0.06, 0.067, 0, 0, 0.94, 0.74],
      ],
      10,
    );
    paint(hide, 0.41);
    loft(
      umber,
      [
        [-0.417, 0.065, 0.07],
        [-0.33, 0.059, 0.067],
        [-0.25, 0.071, 0.083],
        [-0.166, 0.077, 0.081],
      ],
      11,
    );
    loft(
      0x955034,
      [
        [-0.199, 0.079, 0.086],
        [-0.152, 0.082, 0.086],
      ],
      12,
    );
    loft(
      0x3f2a29,
      [
        [-0.331, 0.069, 0.078],
        [-0.301, 0.07, 0.079],
      ],
      12,
    );
    loft(
      0xbc6b3b,
      [
        [-0.172, 0.083, 0.088],
        [-0.161, 0.083, 0.089],
      ],
      12,
    );
    paint(metal, 0.21);
    oval(brass, s * 0.063, -0.313, -0.041, 0.009, 0.012, 0.014, 7);
    paint(hide, 0.37);
    const foot = bone(knee, 0, -0.407);
    loft(
      umber,
      [
        [-0.103, 0.069, 0.143, -0.062],
        [-0.051, 0.071, 0.142, -0.058],
        [-0.029, 0.067, 0.108, -0.041],
        [0.032, 0.056, 0.072],
      ],
      13,
      0.78,
    );
    loft(
      ink,
      [
        [-0.115, 0.07, 0.144, -0.06],
        [-0.098, 0.072, 0.149, -0.06],
      ],
      13,
      0.73,
    );
    for (let j = 0; j < 3; j++)
      cord(
        0xc8956a,
        [
          [-0.034, -0.021 + j * 0.014, -0.109 + j * 0.014],
          [0, -0.017 + j * 0.014, -0.109 + j * 0.014],
          [0.034, -0.021 + j * 0.014, -0.109 + j * 0.014],
        ],
        0.0039,
        5,
        4,
      );
    legs.push({ thigh, knee, foot });
    const shoulder = bone(torso, (woman ? 0.167 : 0.183) * s, woman ? 0.376 : 0.388, -0.004);
    const sleeve = id === 5 ? 0xc5643f : woman || id === 4 || id === 1 ? shirt : wool;
    const r = woman ? 0.94 : 1.04;
    paint(cloth, 0.54);
    // High sleeve cap drapes in toward the neck. The lower half is
    // gathered under a woven band, with shallow pleats above the seam.
    loft(
      sleeve,
      [
        [-0.161, 0.063 * r, 0.071 * r, 0.004, 0, 0.78],
        [-0.137, 0.065 * r, 0.074 * r, 0, 0, 0.85],
        [-0.12, 0.078 * r, 0.078 * r, -0.002, 0, 0.86],
        [-0.109, 0.082 * r, 0.087 * r],
        [-0.086, 0.087 * r, 0.089 * r, -0.003, 0, 1.03],
        [-0.049, 0.088 * r, 0.091 * r],
        [-0.014, 0.082 * r, 0.087 * r],
        [0.013, 0.077 * r, 0.081 * r, 0.001, -s * 0.005, 1, 0.04],
        [0.037, 0.065 * r, 0.072 * r, 0, -s * 0.014, 1.02, 0.14],
        [0.052, 0.049 * r, 0.059 * r, 0, -s * 0.024, 1.025, 0.29],
        [0.066, 0.034 * r, 0.043 * r, 0, -s * 0.036, 1.04, 0.47],
        [0.072, 0.017 * r, 0.026 * r, 0, -s * 0.052, 1.04, 0.72],
      ],
      24,
      1,
      woman ? 0.065 : 0.047,
    );
    // Continue the material through the elbow instead of intersecting two tubes.
    const elbow = bone(shoulder, 0, -0.278);
    loft(
      sleeve,
      [
        [-0.216, 0.046 * r, 0.046 * r, 0, 0, 0.77],
        [-0.186, 0.047 * r, 0.047 * r, 0, 0, 0.83],
        [-0.17, 0.052 * r, 0.05 * r, -0.002],
        [-0.155, 0.066 * r, 0.063 * r, -0.002, 0, 1.07],
        [-0.144, 0.064 * r, 0.061 * r, 0, 0, 0.99],
        [-0.129, 0.069 * r, 0.071 * r, 0, 0, 1.01],
        [-0.091, 0.074 * r, 0.074 * r],
        [-0.067, 0.073 * r, 0.074 * r, 0.004],
        [-0.042, 0.068 * r, 0.066 * r, 0.002, 0, 0.96, 0.05],
        [-0.029, 0.071 * r, 0.076 * r, 0.003, 0, 1.04, 0.17],
        [-0.014, 0.069 * r, 0.071 * r, 0.004, 0, 0.98, 0.31],
        [0.002, 0.067 * r, 0.07 * r, 0.005, 0, 0.91, 0.5],
        [0.019, 0.07 * r, 0.074 * r, 0.001, 0, 1.03, 0.72],
        [0.043, 0.066 * r, 0.069 * r, 0, 0, 0.94, 0.91],
        [0.059, 0.069 * r, 0.071 * r, -0.002, 0, 1.025, 1],
        [0.08, 0.074 * r, 0.074 * r, -0.003, 0, 1, 1],
        [0.11, 0.075 * r, 0.079 * r, -0.002, 0, 0.97, 1],
        [0.131, 0.069 * r, 0.075 * r, 0, 0, 0.91, 1],
        [0.153, 0.062 * r, 0.069 * r, 0, 0, 0.79, 1],
      ],
      22,
      1,
      0.062,
    );
    paint(cloth, 0.23);
    select(shoulder);
    loft(
      wool,
      [
        [-0.154, 0.074 * r, 0.079 * r],
        [-0.145, 0.076 * r, 0.081 * r],
        [-0.12, 0.079 * r, 0.084 * r],
        [-0.115, 0.079 * r, 0.084 * r],
      ],
      24,
    );
    for (const [y, width, color] of [
      [-0.151, 0.0045, brass],
      [-0.142, 0.016, accent],
      [-0.122, 0.0043, flax],
    ]) {
      const a = r * (0.076 + (y + 0.151) * 0.155);
      loft(
        color,
        [
          [y, a, a + 0.005],
          [y + width, a + 0.0019, a + 0.0069],
        ],
        24,
      );
    }
    select(elbow);
    // A bound linen cuff with a contrasting edge and metal buttons.
    loft(
      wool,
      [
        [-0.236, 0.043 * r, 0.044 * r],
        [-0.228, 0.048 * r, 0.047 * r],
        [-0.178, 0.055 * r, 0.056 * r],
        [-0.168, 0.057 * r, 0.056 * r],
      ],
      22,
    );
    loft(
      accent,
      [
        [-0.224, 0.049 * r, 0.049 * r],
        [-0.203, 0.053 * r, 0.053 * r],
      ],
      20,
    );
    loft(
      flax,
      [
        [-0.197, 0.054 * r, 0.054 * r],
        [-0.193, 0.056 * r, 0.055 * r],
      ],
      20,
    );
    loft(
      brass,
      [
        [-0.176, 0.058 * r, 0.058 * r],
        [-0.17, 0.059 * r, 0.058 * r],
      ],
      20,
    );
    paint(metal, 0.12);
    for (let i = 0; i < 2; i++)
      oval(brass, s * (0.047 + 0.004 * i) * r, -0.213 + 0.024 * i, -0.015, 0.0068, 0.0072, 0.007, 8);
    paint(face, 0.28);
    loft(
      skin,
      [
        [-0.275, 0.028, 0.03],
        [-0.242, 0.032, 0.034],
        [-0.219, 0.036, 0.036],
      ],
      14,
    );
    const hand = bone(elbow, 0, -0.253);
    loft(
      skin,
      [
        [-0.087, 0.014, 0.027],
        [-0.072, 0.022, 0.038],
        [-0.054, 0.024, 0.041],
        [-0.028, 0.023, 0.038],
        [-0.01, 0.026, 0.032],
        [0.009, 0.028, 0.032],
      ],
      14,
      0.91,
    );
    cord(
      skin,
      [
        [-s * 0.009, -0.024, -0.019],
        [-s * 0.02, -0.042, -0.032],
        [-s * 0.032, -0.064, -0.038],
        [-s * 0.036, -0.078, -0.033],
      ],
      (u) => 0.017 - 0.007 * u,
      8,
      8,
    );
    oval(skin, -s * 0.036, -0.078, -0.033, 0.01, 0.012, 0.01, 8);
    const fingers = bone(hand, 0.014 * s, -0.065, 0),
      tips = bone(fingers, 0, -0.034, 0);
    for (let j = 0; j < 4; j++) {
      const z = -0.028 + 0.0184 * j,
        length = 0.023 + 0.012 * sin(1.16 * j + 0.45);
      select(fingers);
      cord(
        skin,
        [
          [0, 0.012, z],
          [0.003 * s, -0.016, z],
          [0, -0.035, z],
        ],
        0.0096,
        8,
        4,
      );
      select(tips);
      cord(
        skin,
        [
          [0, 0.006, z],
          [0, -0.013, z],
          [-s * 0.007, -length, z],
        ],
        (u) => 0.0097 - u * 0.0022,
        8,
        4,
      );
      oval(skin, -s * 0.007, -length, z, 0.0085, 0.009, 0.008, 6);
    }
    arms.push({ shoulder, elbow, hand, fingers, tips });
  }
  if (woman) {
    select(torso);
    paint(cloth, 0.5);
    dress(k, c, legs);
  }
  return { arms, legs };
}
