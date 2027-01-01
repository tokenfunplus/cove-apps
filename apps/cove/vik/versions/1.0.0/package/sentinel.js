import * as T from './three.js';
import { tailor } from './traveler.js';
import { metal, iris, hide, cloth, locks, addInk } from './traveler-paint.js';

const { sin, cos, PI, max, min, abs, hypot, atan2, acos } = Math;
const sides = [-1, 1];
const ink = 0x131b31,
  dark = 0x212e42,
  ash = 0x3d5a68,
  sea = 0x14757b,
  jade = 0x31bab0,
  mist = 0xc0d7d2,
  ivory = 0xfff2cb,
  gold = 0xe79529,
  brass = 0xffd57b,
  warm = 0x99602e,
  moss = 0x8ba845,
  lichen = 0xcdd663;
const clamp = (t) => min(1, max(0, t));
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));

// Carve the mask from mirrored plates. The first ring follows the outline,
// the second turns in at a bevel. A ridge over the eye casts a deep shadow.
function mask(kit, head, alpha) {
  const { bone, select, paint, loft, oval, sheet, cord } = kit;
  const ears = [],
    eyes = [],
    pendants = [];
  const crown = alpha ? brass : ivory;
  paint(hide, 0.84);
  loft(
    dark,
    [
      [-0.245, 0.087, 0.08, -0.02],
      [-0.19, 0.206, 0.202],
      [-0.06, 0.296, 0.257],
      [0.106, 0.276, 0.238, 0.025],
      [0.196, 0.224, 0.199, 0.033],
      [0.261, 0.075, 0.09, 0.041],
    ],
    16,
    0.86,
  );
  for (const s of sides) {
    select(head);
    // The contour runs clockwise as seen in x/y coordinates.
    function plaque(color, points, ridge, trim = color, edge = 0.014) {
      const A = points.map(([x, y, z]) => [x * s, y, z, trim, 0.78]);
      const B = A.map(([x, y, z]) => [
        0.904 * x + 0.096 * s * ridge[0],
        0.904 * y + 0.096 * ridge[1],
        z - edge,
        color,
      ]);
      const C = [ridge[0] * s, ridge[1], ridge[2], color, 1.1];
      const quad = (a, b, c, d) => sheet(1, 1, (_, __, i, j) => (j ? (i ? d : c) : i ? b : a), s < 0);
      for (let i = 0; i < A.length; i++) {
        const k = (i + 1) % A.length;
        quad(A[i], A[k], B[i], B[k]);
        quad(B[i], B[k], C, C);
      }
    }
    // Swept side whiskers, with separate silvery and dark-tipped tines.
    for (let j = 0; j < 3; j++) {
      paint(locks, 0.68);
      const x = 0.232 - 0.026 * j,
        y = 0.087 - 0.082 * j;
      loft(
        [ash, sea, dark][j],
        [
          [y - 0.19, 0.003, 0.008, 0.173, s * (x + 0.173 - j * 0.024)],
          [y - 0.103, 0.06, 0.14, 0.112, s * (x + 0.076)],
          [y, 0.078, 0.156, 0.05, s * x],
          [y + 0.063, 0.028, 0.079, 0.045, s * x],
        ],
        8,
        0.86,
      );
    }
    paint(cloth, 0.8);
    loft(
      ink,
      [
        [-0.117, 0.09, 0.072, -0.162, s * 0.123],
        [-0.051, 0.116, 0.098, -0.196, s * 0.121],
        [0.027, 0.136, 0.096, -0.192, s * 0.128],
        [0.076, 0.126, 0.053, -0.144, s * 0.122],
        [0.092, 0.047, 0.044, -0.139, s * 0.102],
      ],
      12,
    );
    plaque(
      ink,
      [
        [0.032, -0.051, -0.33],
        [0.102, 0.02, -0.29],
        [0.297, 0.088, -0.135],
        [0.277, -0.051, -0.14],
        [0.1, -0.146, -0.262],
        [0.047, -0.101, -0.315],
      ],
      [0.147, 0.001, -0.296],
    );
    plaque(
      ivory,
      [
        [0, 0.253, -0.07],
        [0.124, 0.235, -0.148],
        [0.24, 0.207, -0.146],
        [0.332, 0.113, -0.09],
        [0.268, 0.077, -0.201],
        [0.142, 0.056, -0.275],
        [0.056, -0.017, -0.339],
        [0.019, -0.113, -0.384],
        [0, -0.115, -0.386],
      ],
      [0.072, 0.122, -0.292],
      mist,
    );
    plaque(
      mist,
      [
        [0.072, -0.102, -0.287],
        [0.208, -0.013, -0.233],
        [0.294, 0.043, -0.19],
        [0.352, 0.043, -0.096],
        [0.285, -0.057, -0.186],
        [0.368, -0.13, -0.059],
        [0.195, -0.173, -0.216],
      ],
      [0.218, -0.066, -0.271],
      ash,
    );
    paint(metal, 0.28);
    cord(
      gold,
      [
        [0.027 * s, -0.084, -0.388],
        [0.074 * s, 0.005, -0.365],
        [0.145 * s, 0.066, -0.305],
        [0.234 * s, 0.092, -0.243],
        [0.286 * s, 0.112, -0.175],
      ],
      (t) => 0.004 + 0.01 * sin(t * PI),
      6,
      10,
    );
    cord(
      brass,
      [
        [0.113 * s, -0.083, -0.304],
        [0.211 * s, -0.048, -0.29],
        [0.324 * s, 0.027, -0.162],
      ],
      (t) => 0.012 * (1 - t * 0.7),
      5,
      5,
    );
    paint(cloth, 0.1);
    plaque(
      sea,
      [
        [0.119, 0.141, -0.264],
        [0.256, 0.16, -0.173],
        [0.209, 0.12, -0.215],
      ],
      [0.189, 0.133, -0.244],
      ash,
      0.002,
    );
    plaque(
      ash,
      [
        [0.192, -0.091, -0.274],
        [0.277, -0.071, -0.212],
        [0.21, -0.13, -0.245],
      ],
      [0.222, -0.1, -0.269],
      sea,
      0.003,
    );
    paint(iris, 0.04);
    // All eye pigments and luminous grooves share a material, allowing the
    // light inside the animal to go completely out while it is a statue.
    const eye = bone(head, 0.143 * s, 0.005, -0.293);
    eye.rotation.y = -s * 0.522;
    eyes.push(eye);
    plaque(
      ink,
      [
        [-0.138, -0.038, 0.009],
        [-0.043, 0.046, 0.008],
        [0.123, 0.065, 0.036],
        [0.083, -0.018, 0.017],
        [0.004, -0.07, -0.011],
      ],
      [0, 0, -0.034],
      ink,
      0.008,
    );
    plaque(
      0xff710b,
      [
        [-0.099, -0.04, -0.015],
        [-0.03, 0.022, -0.027],
        [0.095, 0.05, -0.012],
        [0.057, -0.012, -0.027],
        [-0.008, -0.049, -0.032],
      ],
      [0, -0.006, -0.041],
      0xef5008,
      0.004,
    );
    oval(0xffd33a, 0, -0.009, -0.034, 0.038, 0.033, 0.011);
    loft(
      ink,
      [
        [-0.047, 0.001, 0.001, -0.042],
        [-0.009, 0.009, 0.004, -0.045],
        [0.026, 0.002, 0.002, -0.041],
      ],
      6,
    );
    oval(0xffffd9, 0.014 * s, 0.005, -0.046, 0.008, 0.008, 0.004, 6);
    const ear = bone(head, 0.159 * s, 0.154, 0.022);
    ears.push(ear);
    paint(cloth, 0.7);
    loft(
      ash,
      [
        [-0.062, 0.113, 0.113, 0.068],
        [0.062, 0.123, 0.084, 0.041, 0.038 * s],
        [0.218, 0.07, 0.052, 0.051, 0.112 * s],
        [0.306, 0.013, 0.015, 0.067, 0.146 * s],
      ],
      9,
      0.82,
    );
    plaque(
      ivory,
      [
        [-0.066, 0.011, -0.027],
        [0.156, 0.323, 0.039],
        [0.155, 0.158, 0.01],
        [0.115, 0.031, -0.018],
      ],
      [0.062, 0.096, -0.071],
      gold,
    );
    plaque(
      dark,
      [
        [-0.02, 0.032, -0.065],
        [0.139, 0.267, 0.011],
        [0.094, 0.058, -0.077],
      ],
      [0.06, 0.094, -0.088],
      sea,
      0.009,
    );
    paint(locks, 0.54);
    loft(
      ink,
      [
        [0.201, 0.034, 0.042, 0.077, s * 0.131],
        [0.306, 0.025, 0.024, 0.067, s * 0.15],
        [0.392, 0.001, 0.002, 0.087, s * 0.183],
      ],
      6,
    );
    if (alpha) {
      select(head);
      paint(metal, 0.52);
      const fork = (pts, width) =>
        cord(
          brass,
          pts.map(([x, y, z]) => [s * x, y, z]),
          (t) => width * (1 - 0.94 * t * t),
          7,
          pts.length * 2,
        );
      fork(
        [
          [0.203, 0.199, 0.093],
          [0.354, 0.319, 0.105],
          [0.538, 0.392, 0.018],
          [0.589, 0.53, -0.078],
          [0.563, 0.656, -0.122],
        ],
        0.045,
      );
      fork(
        [
          [0.356, 0.319, 0.104],
          [0.418, 0.443, 0.088],
          [0.403, 0.604, 0.141],
        ],
        0.03,
      );
      fork(
        [
          [0.534, 0.39, 0.022],
          [0.688, 0.444, 0.029],
          [0.76, 0.536, -0.003],
        ],
        0.028,
      );
      fork(
        [
          [0.584, 0.514, -0.069],
          [0.514, 0.584, -0.16],
        ],
        0.023,
      );
      pendants.push(bone(head, s * 0.503, 0.352, 0));
      paint(iris, 0);
      cord(
        0xff8221,
        [
          [-0.015 * s, 0.03, 0.02],
          [-0.002 * s, 0.007, -0.005],
          [0, -0.02, -0.003],
        ],
        0.009,
        6,
        4,
      );
      loft(
        0xffaa28,
        [
          [-0.18, 0.001, 0.001],
          [-0.097, 0.031, 0.024],
          [-0.046, 0.013, 0.014],
        ],
        5,
      );
      paint(metal, 0.32);
      loft(
        gold,
        [
          [-0.064, 0.021, 0.016],
          [-0.055, 0.024, 0.019],
          [-0.024, 0.012, 0.014],
        ],
        7,
      );
      select(head);
      for (const [x, y, z] of [
        [0.475, 0.366, 0.044],
        [0.44, 0.353, 0.063],
      ]) {
        const hoop = [];
        for (let i = 0; i <= 10; i++) {
          const a = (i * PI) / 5;
          hoop.push([s * (x + 0.021 * cos(a) - 0.01 * sin(a)), y + 0.039 * sin(a), z + 0.036 * cos(a)]);
        }
        cord(warm, hoop, 0.01, 5, 12);
      }
    }
  }
  select(head);
  paint(metal, 0.4);
  loft(
    gold,
    [
      [0.016, 0.001, 0.007, -0.362],
      [0.139, 0.084, 0.028, -0.284],
      [0.235, 0.036, 0.018, -0.157],
      [0.288, 0.003, 0.008, -0.083],
    ],
    4,
  );
  paint(iris, 0.24);
  loft(
    alpha ? 0xf75b19 : jade,
    [
      [0.076, 0.002, 0.006, -0.347],
      [0.14, 0.05, 0.016, -0.315],
      [0.225, 0.001, 0.004, -0.204],
    ],
    4,
  );
  loft(
    alpha ? 0xffee92 : 0xbaffdf,
    [
      [0.098, 0.001, 0.003, -0.346],
      [0.141, 0.016, 0.009, -0.334],
      [0.198, 0.001, 0.001, -0.263],
    ],
    4,
  );
  paint(cloth, 0.54);
  for (const s of sides) oval(ivory, 0.071 * s, -0.127, -0.3, 0.092, 0.062, 0.083);
  loft(
    ink,
    [
      [-0.156, 0.01, 0.016, -0.356],
      [-0.107, 0.078, 0.047, -0.37],
      [-0.091, 0.063, 0.036, -0.354],
    ],
    9,
    0.73,
  );
  for (const s of sides)
    loft(
      crown,
      [
        [-0.279, 0.001, 0.004, -0.294, 0.099 * s],
        [-0.188, 0.026, 0.031, -0.324, 0.114 * s],
        [-0.149, 0.034, 0.043, -0.304, 0.111 * s],
      ],
      8,
    );
  const jaw = bone(head, 0, -0.14, -0.089);
  paint(hide, 0.39);
  oval(ink, 0, -0.047, -0.118, 0.15, 0.059, 0.153);
  oval(0xbc5233, 0, -0.006, -0.152, 0.108, 0.023, 0.099);
  paint(cloth, 0.7);
  loft(
    mist,
    [
      [-0.144, 0.03, 0.039, -0.174],
      [-0.101, 0.103, 0.099, -0.172],
      [-0.066, 0.132, 0.121, -0.154],
    ],
    10,
  );
  return { ears, eyes, jaw, pendants };
}

// Lay the ribs out along the spine. The belly rises sharply behind the
// shoulders, then falls again to meet the hindquarters.
function trunk(kit, alpha) {
  const { bone, paint, sheet, loft, cord, select } = kit;
  const body = bone(null, 0, 0.79);
  const bonePlate = alpha ? 0xeee2bd : mist;
  const ribs = [
    [-0.73, 0.053, 0.031, 0.033],
    [-0.636, 0.067, 0.219, 0.261],
    [-0.515, 0.026, 0.287, 0.352],
    [-0.4, 0.002, 0.31, 0.363],
    [-0.216, -0.023, 0.29, 0.302],
    [0.038, -0.003, 0.248, 0.235],
    [0.183, 0.023, 0.209, 0.214],
    [0.32, 0.027, 0.214, 0.217],
    [0.435, 0.015, 0.258, 0.256],
    [0.564, 0.002, 0.233, 0.239],
    [0.676, 0.003, 0.143, 0.122],
    [0.694, 0.028, 0.005, 0.005],
  ];
  paint(hide, 0.78);
  sheet(18, ribs.length - 1, (u, v, i, j) => {
    const [z, y, w, h] = ribs[j];
    const a = u * PI * 2;
    return [
      sin(a) * w,
      y - cos(a) * h,
      z,
      abs(i - 9) < 3 ? ash : abs(i - 9) > 6 ? ink : dark,
      0.78 + 0.25 * v - 0.18 * cos(a),
    ];
  });
  // Slate and bronze scales overlap on the back like roof tiles.
  for (let j = 0; j < 6; j++) {
    const z = -0.44 + j * 0.169;
    const y = [0.32, 0.303, 0.23, 0.205, 0.214, 0.24][j];
    const w = [0.194, 0.196, 0.184, 0.17, 0.165, 0.146][j];
    paint(cloth, 0.55);
    loft(
      j === 0 || j === 4 ? bonePlate : ash,
      [
        [y - 0.113, 0.85 * w, 0.132, z, 0, 0.57],
        [y - 0.036, w, 0.127, z],
        [y + 0.04, 0.8 * w, 0.141, z + 0.047],
        [y + 0.081, 0.44 * w, 0.101, z + 0.075],
        [y + 0.11, 0.002, 0.004, z + 0.154],
      ],
      8,
      0.68,
    );
    paint(metal, 0.29);
    cord(
      j % 3 === 0 ? brass : sea,
      [
        [-0.8 * w, y - 0.012, z + 0.094],
        [0, y + 0.058, z + 0.199],
        [0.8 * w, y - 0.012, z + 0.094],
      ],
      (t) => 0.009 + 0.006 * sin(PI * t),
      6,
      5,
    );
  }
  // Alternating light and dark ribs beneath the saddle of scales.
  for (const s of sides)
    for (let i = 0; i < 3; i++) {
      const z = -0.183 + i * 0.134,
        x = [0.28, 0.255, 0.229][i];
      paint(locks, 0.3);
      loft(
        alpha ? 0x73404a : 0x2f5667,
        [
          [-0.101 + i * 0.034, 0.003, 0.009, z + 0.092, s * (x - 0.016)],
          [-0.012, 0.018, 0.041, z + 0.038, s * x],
          [0.092, 0.026, 0.073, z, s * (x - 0.021)],
          [0.196, 0.003, 0.012, z - 0.051, s * (x - 0.083)],
        ],
        7,
      );
      paint(iris, 0.03);
      cord(
        alpha ? gold : jade,
        [
          [s * (x - 0.006), 0.013, z + 0.027],
          [s * (x - 0.011), 0.077, z - 0.008],
          [s * (x - 0.039), 0.132, z - 0.05],
        ],
        (t) => 0.001 + 0.01 * sin(PI * t),
        5,
        4,
      );
    }
  // Ragged mantle. Separate tines let the collar flare as the beast rears.
  const mane = bone(body, 0, 0.103, -0.446);
  for (const s of sides) {
    for (let j = 0; j < 5; j++) {
      const x = 0.142 + 0.039 * j,
        y = 0.288 - 0.087 * j;
      paint(locks, 0.59);
      loft(
        (alpha ? [brass, 0xa24732, 0x263147, 0xc55227, ink] : [ivory, sea, ash, jade, dark])[j],
        [
          [y - 0.205, 0.039, 0.041, -0.144, x * s, 0.69],
          [y - 0.09, 0.083, 0.159, -0.091, x * s],
          [y, 0.086, 0.187, -0.041, s * (x + 0.054)],
          [y + 0.048, 0.049, 0.146, 0.031, s * (x + 0.081)],
          [y + 0.115, 0.001, 0.002, 0.22, s * (x + 0.137)],
        ],
        8,
        0.83,
      );
    }
    for (let j = 0; j < 3; j++) {
      const x = 0.215 - 0.073 * j;
      paint(locks, 0.69);
      loft(
        (alpha ? [0x913d2a, brass, ink] : [ash, sea, dark])[j],
        [
          [j * 0.027 - 0.509, 0.001, 0.004, -0.334, s * x * 0.68],
          [-0.302, 0.085, 0.066, -0.274, s * x, 0.68],
          [-0.175, 0.098, 0.11, -0.261, s * x],
          [0.042, 0.101, 0.125, -0.218, s * x],
          [0.163, 0.026, 0.056, -0.133, s * x],
        ],
        8,
      );
    }
    paint(metal, 0.4);
    cord(
      gold,
      [
        [s * 0.285, 0.034, -0.207],
        [s * 0.237, -0.137, -0.312],
        [s * 0.082, -0.262, -0.389],
        [0, -0.293, -0.394],
      ],
      0.018,
      7,
      9,
    );
    // Small lichen leaves between the carved ridges.
    for (let j = 0; j < 8; j++) {
      const a = j * 2.06,
        x = 0.176 + 0.06 * sin(a),
        z = 0.014 + 0.06 * cos(a);
      paint(cloth, 0.13);
      loft(
        j % 3 === 0 ? lichen : moss,
        [
          [0.219, 0.006, 0.016, z, x * s],
          [0.314, 0.034, 0.046, z + 0.004, s * (x + 0.018)],
          [0.362 + 0.045 * sin(a * 3.26), 0.001, 0.003, z + 0.082, s * (x + 0.062)],
        ],
        5,
      );
    }
  }
  paint(metal, 0.58);
  loft(
    brass,
    [
      [-0.437, 0.002, 0.006, -0.391],
      [-0.292, 0.111, 0.044, -0.396],
      [-0.159, 0.014, 0.026, -0.399],
    ],
    4,
  );
  paint(iris, 0.2);
  loft(
    alpha ? 0xff7b18 : jade,
    [
      [-0.391, 0.002, 0.003, -0.411],
      [-0.289, 0.078, 0.022, -0.423],
      [-0.201, 0.003, 0.003, -0.418],
    ],
    4,
  );
  select(body);
  paint(hide, 0.67);
  loft(
    dark,
    [
      [-0.093, 0.218, 0.197, -0.467],
      [0.16, 0.284, 0.221, -0.542],
      [0.273, 0.255, 0.231, -0.604],
      [0.359, 0.161, 0.157, -0.613],
    ],
    12,
  );
  const head = bone(body, 0, 0.234, -0.787);
  return { body, mane, head, ...mask(kit, head, alpha) };
}

// The front carpus and rear hock fold in opposite directions. Carved
// greaves stop short of each ankle to expose the moving turquoise links.
function limb(kit, body, s, front, alpha) {
  const { bone, paint, loft, oval, cord } = kit;
  const leg = bone(body, s * (front ? 0.228 : 0.202), front ? 0 : 0.014, front ? -0.419 : 0.413);
  const stone = alpha ? (front ? ivory : 0xddb475) : mist;
  const kneeZ = front ? 0.017 : -0.019;
  paint(hide, 0.68);
  loft(
    dark,
    [
      [-0.423, 0.042, 0.048, kneeZ],
      [-0.37, 0.092, 0.096, kneeZ],
      [-0.292, 0.11, 0.136, kneeZ, 0.005 * s],
      [-0.086, 0.151, front ? 0.166 : 0.198, 0, s * 0.013],
      [0.046, 0.15, 0.179, 0.004],
      [0.176, 0.125, 0.14, 0.036],
      [0.235, 0.04, 0.061, 0.041],
    ],
    11,
  );
  // Shoulder scales with a cut bronze border and a luminous compass point.
  paint(cloth, 0.71);
  loft(
    ash,
    [
      [-0.193, 0.018, 0.073, 0, s * 0.125],
      [-0.06, 0.109, 0.164, -0.012, s * 0.088],
      [0.054, 0.121, 0.162, -0.003, s * 0.074],
      [0.151, 0.126, 0.161, 0.02, s * 0.045],
      [0.22, 0.071, 0.11, 0.067, s * 0.047],
    ],
    9,
    0.76,
  );
  loft(
    stone,
    [
      [-0.134, 0.008, 0.038, -0.013, s * 0.191],
      [-0.059, 0.048, 0.141, -0.021, s * 0.17],
      [0.036, 0.07, 0.207, -0.013, s * 0.156],
      [0.129, 0.104, 0.209, 0.01, s * 0.107],
      [0.207, 0.099, 0.152, 0.056, s * 0.092],
      [0.27, 0.034, 0.086, 0.077, s * 0.113],
      [0.318, 0.002, 0.005, 0.16, s * 0.182],
    ],
    9,
    0.76,
  );
  paint(metal, 0.3);
  // Tiny tufts sprout from the seam at the top of each stone.
  for (let i = 0; i < 5; i++) {
    const a = sin(i * 5 + s),
      z = 0.126 + 0.067 * a;
    paint(cloth, 0.25);
    loft(
      i % 3 === 2 ? lichen : 0x79943b,
      [
        [0.175, 0.03, 0.026, z, 0.115 * s],
        [0.249, 0.034, 0.048, z, s * (0.153 + 0.021 * a)],
        [0.276 + 0.073 * abs(sin(i * 3.72)), 0.002, 0.006, z + 0.035, s * (0.193 + 0.043 * cos(i * 3))],
      ],
      5,
    );
  }
  paint(metal, 0.3);
  const markX = s * 0.228;
  if (front) {
    cord(
      gold,
      [
        [s * 0.206, 0.034, -0.136],
        [s * 0.218, 0.104, -0.106],
        [s * 0.19, 0.187, 0.029],
        [s * 0.16, 0.18, 0.136],
      ],
      (t) => 0.004 + 0.009 * sin(PI * t),
      6,
      8,
    );
  }
  cord(
    gold,
    [
      [s * 0.192, 0.053, -0.165],
      [markX, -0.021, -0.059],
      [s * 0.203, -0.112, -0.015],
      [markX, -0.019, 0.034],
      [s * 0.205, 0.051, 0.123],
    ],
    0.012,
    6,
    8,
  );
  loft(
    warm,
    [
      [-0.011, 0.003, 0.004, -0.026, markX],
      [0.084, 0.021, 0.076, -0.026, markX],
      [0.161, 0.004, 0.015, -0.026, markX * 0.91],
    ],
    4,
  );
  paint(iris, 0.14);
  loft(
    alpha ? 0xfa5817 : jade,
    [
      [0.019, 0.002, 0.004, -0.026, markX * 1.063],
      [0.079, 0.014, 0.046, -0.026, markX * 1.079],
      [0.134, 0.001, 0.003, -0.026, markX],
    ],
    4,
  );
  for (let j = 0; j < 2; j++) {
    paint(cloth, 0.44);
    const y = -0.252 + 0.05 * j;
    loft(
      j ? sea : gold,
      [
        [y - 0.019, 0.13, 0.163, kneeZ],
        [y, 0.144, 0.177, kneeZ],
        [y + 0.019, 0.136, 0.169, kneeZ],
      ],
      10,
    );
  }
  const shin = bone(leg, 0, -0.37, 0);
  paint(iris, 0.34);
  oval(alpha ? 0xff801f : 0x219f99, 0, 0, 0, 0.096, 0.093, 0.091, 9);
  paint(hide, 0.58);
  loft(
    ink,
    [
      [-0.372, 0.062, 0.062],
      [-0.31, 0.07, 0.075],
      [-0.177, 0.072, 0.085, 0.004],
      [-0.095, 0.084, 0.079, 0.011],
      [-0.018, 0.079, 0.072],
    ],
    10,
  );
  paint(cloth, 0.64);
  loft(
    stone,
    [
      [-0.276, 0.062, 0.068, -0.046],
      [-0.2, 0.101, 0.118, -0.013],
      [-0.083, 0.12, 0.124, -0.017],
      [-0.036, 0.102, 0.113, -0.023],
      [0.048, 0.023, 0.028, -0.088],
    ],
    9,
    0.75,
  );
  paint(metal, 0.39);
  loft(
    gold,
    [
      [-0.302, 0.089, 0.082, -0.009],
      [-0.276, 0.106, 0.101, -0.007],
      [-0.234, 0.112, 0.107, -0.011],
      [-0.226, 0.098, 0.109, -0.015],
    ],
    10,
  );
  // Split stave carved into the greave.
  paint(cloth, 0.13);
  loft(
    ash,
    [
      [-0.202, 0.002, 0.002, -0.135],
      [-0.098, 0.045, 0.015, -0.139],
      [-0.022, 0.002, 0.004, -0.143],
    ],
    4,
  );
  paint(iris, 0.08);
  loft(
    alpha ? gold : jade,
    [
      [-0.164, 0.001, 0.002, -0.144],
      [-0.093, 0.022, 0.01, -0.151],
      [-0.051, 0.001, 0.002, -0.148],
    ],
    4,
  );
  paint(iris, 0.26);
  loft(
    alpha ? 0xffbe27 : jade,
    [
      [-0.321, 0.079, 0.083],
      [-0.304, 0.084, 0.088],
    ],
    10,
  );
  const foot = bone(shin, 0, -0.356, 0);
  paint(hide, 0.62);
  loft(
    dark,
    [
      [-0.105, 0.101, 0.142, -0.051],
      [-0.083, 0.126, 0.149, -0.05],
      [-0.013, 0.113, 0.131, -0.043],
      [0.067, 0.079, 0.1, -0.016],
      [0.092, 0.041, 0.046],
    ],
    11,
    0.69,
  );
  for (let j = -1; j <= 1; j++) {
    const x = 0.077 * j,
      z = -0.143 + 0.019 * abs(j);
    paint(cloth, 0.54);
    loft(
      ash,
      [
        [-0.11, 0.038, 0.058, z, x],
        [-0.074, 0.05, 0.081, z, x],
        [-0.014, 0.046, 0.074, z + 0.008, x],
        [0.022, 0.019, 0.041, z + 0.021, x],
      ],
      8,
      0.75,
    );
    paint(metal, 0.3);
    loft(
      brass,
      [
        [-0.109, 0.002, 0.003, z - 0.136, x * 1.13],
        [-0.063, 0.026, 0.046, z - 0.084, x * 1.08],
        [-0.03, 0.012, 0.043, z - 0.051, x],
      ],
      6,
    );
  }
  return { leg, shin, foot, s, front };
}

function plume(kit, body, alpha) {
  const { bone, paint, loft } = kit;
  const bones = [];
  for (let i = 0; i < 5; i++) {
    const joint = bone(bones.at(-1) || body, 0, i === 0 ? 0.073 : 0.128, i === 0 ? 0.583 : 0);
    const r = [0.09, 0.077, 0.072, 0.103, 0.103][i];
    paint(locks, 0.61);
    loft(
      (alpha ? [ash, dark, warm, dark, 0xd56035] : [ash, dark, sea, dark, sea])[i],
      [
        [-0.039, r * 0.76, r * 0.82, 0, 0, 0.9, 0.55],
        [0.03, r, r, 0, 0, 1, 0.25],
        [0.113, r * 0.93, r * 0.89],
        [0.162, r * 0.65, r * 0.65],
      ],
      9,
    );
    if (i === 2) {
      paint(metal, 0.33);
      loft(
        gold,
        [
          [0.042, r, r],
          [0.051, r * 1.08, r * 1.08],
          [0.086, r * 1.04, r * 1.04],
        ],
        9,
      );
    }
    if (i === 4) {
      for (const s of [-1, 0, 1]) {
        paint(locks, 0.5);
        loft(
          s ? (alpha ? brass : jade) : ivory,
          [
            [0.074, 0.051, 0.062, 0, s * 0.058],
            [0.135, 0.044, 0.084, 0, s * 0.053],
            [s ? 0.231 : 0.324, 0.001, 0.002, s ? 0.031 : -0.032, s * 0.092],
          ],
          8,
        );
      }
    }
    bones.push(joint);
  }
  return bones;
}

// Keep the traveler shader's shadow steps and ink pass. Extinguish the inlays
// at rest and change their glow during anticipation without extra draw calls.
function enchant(mesh) {
  const pulse = new T.Vector4();
  const mat = mesh.material;
  const paint = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => 'vik:sentinel';
  mat.onBeforeCompile = (shader, renderer) => {
    paint.call(mat, shader, renderer);
    shader.uniforms.impulse = { value: pulse };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
      #include <common>
      uniform vec4 impulse;
    `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      // Grain follows the bind pose. Select the pale stone by pigment,
      // leaving the gold edges and dark fur unweathered.
      float fleck = grain(floor(vBrush.xyz*86.));
      float limestone = smoothstep(.26,.5,min(pigment.r,pigment.b)) * (1.-step(.5,vBrush.w));
      outgoingLight *= 1.+limestone*(paper*.14 + (.5-fleck)*.075 - step(.985,fleck)*.22);
      vec3 slate = vec3(.48,.65,.71) * dot(outgoingLight, vec3(.22,.64,.14));
      outgoingLight = mix(slate,outgoingLight,.23+.77*impulse.x);
      outgoingLight += vec3(.48,.107,.01)*impulse.y*impulse.y*(limestone*.4+facingEdge);
      if(vBrush.w>4.5) {
        vec3 ember = pigment*(1.+impulse.y*1.25);
        vec3 flare = vec3(1.75,.24,.012) * max(pigment.x,pigment.y);
        outgoingLight = mix(vec3(.015,.062,.06),mix(ember,flare,impulse.y*.84),impulse.x);
      }
      if(impulse.w>.5) {
        float lum=dot(outgoingLight,vec3(.34,.51,.15));
        vec3 basalt=mix(vec3(.016,.013,.032),vec3(.203,.116,.096),min(1.,lum*1.4));
        vec3 molten=vec3(1.96,.23,.025)*(1.+.61*impulse.y);
        float metal=smoothstep(.03,.28,pigment.r-pigment.b);
        float fissure=smoothstep(.988,.999,fract(vBrush.y*3.7+vBrush.z*1.63+paper*.07));
        outgoingLight=mix(basalt,vec3(1.,.332,.057)*(.45+lum),metal);
        outgoingLight+=molten*(.3+.55*impulse.x)*(fissure*limestone+.59*facingEdge);
        if(vBrush.w>4.5)outgoingLight=molten*vec3(1.,2.1,1.)*(.6+impulse.x);
      }
      outgoingLight = mix(outgoingLight,vec3(1.89,1.04,.56),impulse.z*.82);
      #include <opaque_fragment>
    `,
      );
  };
  return pulse;
}

function placePaw(part, pitch, level, travel, lift, airborne) {
  const { leg, shin, foot, front } = part;
  // Solve in the sagittal plane, accounting for the angle of the chest.
  // The feet stay at ground level until the back of their stance cycle.
  const x = leg.position.z;
  const vertical = level + cos(pitch) * leg.position.y - sin(pitch) * x - 0.111 - lift;
  const horizontal = travel + x * (1 - cos(pitch)) - leg.position.y * sin(pitch);
  const d = min(0.7259, max(0.122, hypot(vertical, horizontal)));
  const A = 0.37,
    B = 0.356;
  const aim = atan2(-horizontal, vertical);
  const sign = front ? -1 : 1;
  const thigh = aim + sign * acos((A * A + d * d - B * B) / (2 * A * d));
  const knee = aim - sign * acos((B * B + d * d - A * A) / (2 * B * d));
  leg.rotation.x = thigh - pitch;
  shin.rotation.x = knee - thigh;
  foot.rotation.x = -knee + airborne * (front ? -0.46 : -0.83) - lift * 0.29;
}

export function createSentinel(alpha = false) {
  const kit = tailor();
  const { body, mane, head, ears, eyes, jaw, pendants } = trunk(kit, alpha);
  const legs = [];
  for (const front of [true, false]) for (const s of sides) legs.push(limb(kit, body, s, front, alpha));
  const tail = plume(kit, body, alpha);
  const root = new T.Group(),
    skin = kit.finish();
  const pulse = enchant(skin);
  skin.boundingSphere = new T.Sphere(new T.Vector3(0, 0.84, 0), 2.17);
  root.add(skin);
  addInk(root, skin);
  root.scale.setScalar(alpha ? 1.17 : 1);
  let gait = 0,
    pace = 0;
  function update(enemy, dt, time) {
    const { state, progress: t = 0, speed = 0, flash = 0 } = enemy;
    const fallen = state === 'fall';
    root.visible = state !== 'dead' && !(fallen && t >= 1);
    if (!root.visible) return;
    const phase = time * 2.78 + (alpha ? 2.15 : 0);
    const dying = fallen ? smooth(t * 1.62) : 0;
    const wake =
      state === 'sleep'
        ? 0
        : state === 'wake'
          ? smooth(t)
          : state === 'return'
            ? 1 - smooth((t - 0.865) / 0.135)
            : 1;
    const live = wake * (1 - dying);
    const soaring = state === 'pounce';
    const crouch = state === 'windup' ? smooth(t) : soaring ? 1 - smooth(3 * t) : 0;
    const charge = soaring ? 1 - smooth(t) : crouch;
    const landing = state === 'recover' ? 1 - smooth(t) : soaring ? smooth((t - 0.72) / 0.28) : 0;
    const reach = soaring ? sin(PI * t) : 0;
    const jolt = state === 'stagger' ? sin(PI * t) : 0;
    const flinch = flash * (1 - flash) * 4;
    const collapse = fallen ? smooth((t - 0.337) * 1.51) : 0;
    const low = 1 - wake;
    const recoil = state === 'wake' ? sin(PI * t) * smooth(t * 3) : 0;
    const move = state === 'stalk' || state === 'return';
    pace += ((move ? clamp(speed / 0.89) : 0) - pace) * (1 - Math.exp(-17 * dt));
    if (state === 'sleep' || state === 'wake') pace = 0;
    const stride = min(0.36, 0.125 + 0.054 * min(speed, 4));
    if (move) gait = (gait + (dt * speed * 0.28) / stride) % 1;
    const ripple = cos(gait * 4 * PI);
    const breath = 0.014 * sin(phase) * live * (1 - charge);
    const pitch =
      -0.145 * low -
      0.186 * crouch +
      0.16 * reach -
      0.153 * landing +
      0.235 * jolt +
      0.139 * recoil +
      0.17 * dying +
      live * 0.019 * sin(phase + 0.36) +
      0.024 * ripple * pace;
    const level =
      0.789 -
      0.324 * low -
      0.245 * crouch -
      0.189 * landing +
      0.058 * recoil +
      breath +
      (0.024 * ripple - 0.034) * pace +
      0.326 * reach -
      0.385 * dying;
    body.position.y = level - collapse * 1.69;
    body.rotation.set(
      pitch,
      0.043 * pace * sin(gait * 2 * PI),
      0.023 * pace * cos(gait * 2 * PI) - 0.43 * dying,
    );
    head.rotation.set(
      -0.181 * low +
        0.174 * charge +
        0.243 * recoil -
        0.25 * reach -
        0.25 * dying +
        0.19 * jolt +
        0.072 * flinch +
        live * 0.024 * sin(phase + 1.86) -
        pitch * 0.38,
      live * (0.079 * cos(phase * 0.71) * (1 - charge) - 0.14 * jolt),
      0.34 * jolt + 0.019 * live * cos(phase * 0.45),
    );
    head.position.z = -0.787 - 0.085 * reach + 0.116 * jolt + 0.042 * flinch;
    head.position.y =
      0.234 - 0.107 * low - 0.075 * crouch + 0.035 * recoil + 0.014 * live * cos(phase * 0.73);
    mane.rotation.x = 0.035 * live * sin(phase - 0.93) + 0.15 * reach + 0.22 * landing + 0.176 * low;
    jaw.rotation.x =
      -0.017 -
      (0.043 + 0.031 * sin(phase)) * live -
      0.46 * charge -
      0.566 * reach -
      0.439 * recoil -
      0.18 * jolt;
    for (let i = 0; i < 2; i++) {
      const flick = Math.pow(max(0, cos(phase * 1.37 + i * 2)), 12) * live;
      ears[i].rotation.set(
        0.31 * low + 0.34 * charge + 0.154 * flick,
        0.067 * sin(phase) * live,
        -sides[i] * (0.2 * low + 0.19 * charge + 0.069 * flick),
      );
      eyes[i].scale.y = 0.034 + 0.97 * live - 0.23 * charge - 0.28 * flinch * live;
      if (alpha)
        pendants[i].rotation.set(
          -pitch -
            head.rotation.x -
            0.47 * reach +
            0.15 * landing +
            0.082 * live * sin(phase * 1.54 + i * 0.59),
          0,
          -head.rotation.z + 0.095 * live * cos(phase + i * 0.27),
        );
    }
    for (const part of legs) {
      const { front, s } = part;
      const u = (gait + (s > 0 ? 0.5 : 0) + (front ? 0 : 0.458)) % 1;
      const swing = clamp((u - 0.56) / 0.44);
      const step = u < 0.56 ? u / 0.28 - 1 : 1 - 2 * smooth(swing);
      const travel =
        (front ? -0.055 : 0.068) +
        (front ? -0.282 : 0.11) * low +
        (front ? -0.084 : 0.117) * crouch +
        stride * step * pace +
        (front ? -0.416 : 0.451) * reach -
        (front ? 0.232 : 0) * landing;
      const lift = 0.158 * sin(PI * swing) * pace + 0.448 * reach + (front ? 0.143 : 0) * jolt;
      placePaw(part, pitch, level, travel, lift, reach);
    }
    for (let j = 0; j < tail.length; j++) {
      const arc = sin(phase * 0.804 - j * 0.49);
      tail[j].rotation.set(
        j === 0 ? 1.75 + 0.28 * low - 0.2 * reach : -0.121 - 0.152 * live * sin(phase * 0.68 - 0.54 * j),
        0,
        (j === 0 ? 0.394 : 0.207) * arc * live + 0.139 * low,
      );
    }
    pulse.set(
      clamp(live * 1.23),
      max(charge, reach, landing * 0.4),
      max(flash, fallen ? sin(PI * t) ** 4 * 0.44 : 0),
      enemy.cinder ? 1 : 0,
    );
  }
  return { root, update };
}
