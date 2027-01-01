import * as T from './three.js';
import { tailor } from './traveler.js';
import { dragon } from './sea-dragon.js';
import { pinions, seaCrest, seaEars, flukes, browGuard } from './mythic-art.js';
import { addInk, cloth, hide, iris, locks, metal } from './traveler-paint.js';
import { randomStream } from './valley.js';
import {
  mountKit,
  fjordMane,
  spiralHorn,
  hartHead,
  hartCloak,
  hartTail,
  splitHoof,
  frostBridle,
  winterCape,
} from './mount-art.js';

const { PI, sin, cos, abs } = Math;
const tau = PI * 2,
  sides = [-1, 1];
const dun = 0xb4542e,
  cream = 0xfff1dc,
  ochre = 0x83322a,
  fawn = 0xd7773d;
const soot = 0x352632,
  bark = 0x633925,
  tack = 0x512e24,
  russet = 0xa55729;
const gold = 0xeca64a,
  pale = 0xffdc88,
  midnight = 0x172b41,
  indigo = 0x18616b,
  trim = 0x79cec4;

function fitting(kit, x, y, z, r, mode = 0) {
  const path = [];
  for (let j = 0; j <= 12; j++) {
    const u = sin((tau * j) / 12) * r,
      v = cos((tau * j) / 12) * r;
    path.push([x + (mode ? u : 0), y + v, z + (mode ? 0 : u)]);
  }
  kit.paint(metal, 0.19);
  kit.cord(gold, path, 0.0057, 6, 18);
}

// Barrel sections from the base of the brisket to the dock. The tucked
// flank, pronounced croup, narrow wither and broad ribs share one surface.
function barrel({ sheet, paint, kind }) {
  const sections = [
    [-0.812, 1.064, 0.072, 0.074],
    [-0.773, 1.028, 0.155, 0.166],
    [-0.695, 1.014, 0.218, 0.246],
    [-0.569, 1.043, 0.267, 0.303],
    [-0.45, 1.059, 0.281, 0.322],
    [-0.314, 1.042, 0.283, 0.324],
    [-0.157, 1.014, 0.316, 0.333],
    [0.006, 1.006, 0.332, 0.341],
    [0.149, 1.022, 0.32, 0.327],
    [0.286, 1.058, 0.302, 0.311],
    [0.414, 1.077, 0.306, 0.325],
    [0.553, 1.072, 0.33, 0.342],
    [0.684, 1.054, 0.313, 0.325],
    [0.775, 1.035, 0.267, 0.272],
    [0.842, 1.026, 0.184, 0.204],
    [0.885, 1.044, 0.107, 0.116],
    [0.909, 1.045, 0.004, 0.006],
  ];
  paint(hide, 0.79);
  sheet(
    32,
    sections.length - 1,
    (u, v, i, j) => {
      const [z, y, w, h] = sections[j];
      const phi = (u - 0.5) * tau;
      const a = cos(phi),
        x = w * sin(phi);
      const mid = i === 16;
      const tint =
        kind === 'hart' && z > 0.76 && !mid && a > -0.71
          ? cream
          : mid
            ? bark
            : a < -0.89
              ? 0xe8ad76
              : a < -0.56
                ? 0xce7147
                : a > 0.65
                  ? 0xc86337
                  : dun;
      const shade = 0.93 + 0.081 * cos(6 * phi + v) + 0.054 * sin(v * 21) + 0.092 * a;
      return [x, y + h * a, z, tint, shade];
    },
    true,
  );
  if (kind === 'hart') {
    // Painted dapples under the saddle pad and across the croup. Anchor
    // them to interpolated barrel rings instead of floating above the skin.
    paint(cloth, 0);
    for (const s of sides)
      for (let i = 0; i < 14; i++) {
        const fraction = (i * 0.618034) % 1;
        const y = 0.724 - (i % 3) * 0.244 + 0.117 * sin(i * 3.5);
        const z = 0.443 + 0.254 * fraction;

        const radius = 0.01 + 0.012 * (0.5 + 0.5 * cos(i * 4.12));
        sheet(
          8,
          2,
          (u, v) => {
            const f = u * tau;
            const a = 1.57 - y + v * radius * 3 * cos(f);
            const pz = z + radius * v * sin(f);
            const k = sections.findIndex((row) => row[0] >= pz);
            const A = sections[k - 1],
              B = sections[k];
            const t = (pz - A[0]) / (B[0] - A[0]);
            const sample = (n) => A[n] * (1 - t) + B[n] * t;
            return [
              s * (sample(2) + 0.004) * sin(a),
              sample(1) + (sample(3) + 0.004) * cos(a),
              pz,
              cream,
              1 - v * 0.28,
            ];
          },
          s < 0,
        );
      }
  }
  // Continue the dorsal stripe from beneath the cantle to the root of
  // the tail. A narrow, lighter fringe breaks up the edge of the stripe.
  paint(hide, 0.12);
  sheet(5, 5, (u, v, i, j) => {
    const [z, y, w, h] = sections[j + 10];
    return [(0.5 - u) * 0.049, y + h + 0.003, z, i === 0 || i === 5 ? ochre : 0x523029, 0.97];
  });
}

function neckAndMane(kit, body, r) {
  const { bone, loft, paint, sheet, cord } = kit;
  const neck = bone(body, 0, 1.182, -0.49);
  paint(hide, 0.73);
  loft(
    dun,
    [
      [-0.278, 0.137, 0.121, -0.024, 0, 0.84, 1],
      [-0.195, 0.189, 0.199, -0.05, 0, 0.9, 0.94],
      [-0.099, 0.224, 0.248, -0.063, 0, 0.97, 0.82],
      [-0.015, 0.221, 0.268, -0.074, 0, 0.95, 0.62],
      [0.082, 0.203, 0.259, -0.094, 0, 0.98, 0.42],
      [0.157, 0.182, 0.246, -0.135, 0, 0.94, 0.26],
      [0.235, 0.162, 0.226, -0.173, 0, 0.98, 0.17],
      [0.315, 0.144, 0.211, -0.227, 0, 1.01, 0.071],
      [0.382, 0.133, 0.194, -0.287, 0, 1.03, 0.045],
      [0.45, 0.125, 0.171, -0.354, 0, 1.05, 0.012],
      [0.513, 0.115, 0.134, -0.41, 0, 0.96],
      [0.56, 0.092, 0.104, -0.441, 0, 0.98],
      [0.586, 0.053, 0.056, -0.461, 0, 0.8],
    ],
    30,
  );

  // Platinum locks share a silver underlayer. An asymmetric section makes a
  // broad brush mark on the crest, with a much thinner highlight on the edge.
  function lock(points, width, out, light = 1) {
    // Round the control polygon before sweeping to avoid hard corners.
    const knots = points.map((p) => new T.Vector3(...p));
    const pathPoints = [knots[0]];
    for (let j = 1; j < knots.length; j++) {
      pathPoints.push(knots[j - 1].clone().lerp(knots[j], 0.33), knots[j - 1].clone().lerp(knots[j], 0.67));
    }
    pathPoints.push(knots.at(-1));
    const path = new T.CatmullRomCurve3(pathPoints);
    const normal = new T.Vector3(...out).normalize(),
      rows = [];
    const count = width > 0.035 ? 18 : 12;
    for (let i = 0; i <= count; i++) {
      const v = i / count,
        tangent = path.getTangent(v),
        edge = normal.clone().cross(tangent).normalize();
      const lift = tangent.clone().cross(edge);
      const w = width * (0.48 + 1.26 * sin(v * PI)) * (1 - v) ** 1.02;
      rows.push({ center: path.getPoint(v), edge, lift, w });
    }
    const sample = (j, angle, extra = 0) => {
      const { center, edge, lift, w } = rows[j],
        x = cos(angle),
        y = sin(angle);
      return center
        .clone()
        .addScaledVector(edge, w * x)
        .addScaledVector(lift, w * y * (0.41 + 0.17 * (1 - abs(x))) + extra);
    };
    sheet(10, count, (u, v, i, j) => {
      const a = u * tau;
      const pt = sample(j, a);
      const tint =
        sin(a) < 0 ? 0xb28f72 : i === 2 ? 0xfff4e2 : i === 3 ? 0xeed5b8 : i === 1 ? 0xffedce : 0xd4bca3;
      paint(locks, 0.261 * Math.min(1, 6 * (1 - v)));
      return [
        pt.x,
        pt.y,
        pt.z,
        tint,
        light * (0.68 + 0.127 * sin(v * PI) - 0.082 * v),
        0.54 * (1 - v) ** 3,
      ];
    });
    if (width > 0.037) {
      paint(locks, 0);
      const trace = [];
      for (let j = 2; j < count - 1; j++)
        trace.push(sample(j, 1.87 + 0.29 * sin(j * 0.49), 0.001).toArray());
      cord(0xfff9e7, trace, (f) => 0.00224 * sin(PI * f), 4, count - 3);
    }
  }
  kit.silk = lock;
  const mane = bone(neck);
  if (kit.kind === 'kelpie') {
    seaCrest(kit);
    return { neck, mane };
  }
  if (kit.cloven || kit.kind === 'fjord') {
    if (kit.cloven) hartCloak(kit);
    else fjordMane(kit);
    return { neck, mane };
  }
  // Offset the two falls so the tips of the longer side show beyond the poll.
  for (const s of sides) {
    for (let layer = 0; layer < 2; layer++) {
      const n = layer ? 6 : 8;
      for (let j = n - 1; j >= 0; j--) {
        const f = (j + 0.25 * layer) / n;
        const z = -0.469 + 0.533 * f,
          y = 0.545 - 0.329 * f ** 1.53;
        const h = (layer ? 0.211 : 0.315) * (s < 0 ? 1 : 0.91) * (0.63 + 0.58 * r()) * (1 - 0.26 * f);
        const x = s * (0.126 + 0.078 * f + 0.026 * layer);
        const sweep = 0.117 + 0.132 * r() + 0.044 * sin(j * 1.74);
        const rise = 0.066 + 0.025 * sin(5 * f + 0.6) + 0.018 * layer;
        const wave = (0.021 + 0.024 * r()) * sin(2.8 * j + s);
        const tip = 0.044 * cos(5 * j + layer);
        lock(
          [
            [0.012 * s, y - 0.062, z],
            [s * 0.035, y + rise * 0.82, z + 0.039],
            [x * 0.58, y + rise, z + 0.065 + wave * 0.65],
            [x * 0.9, y + 0.013, z + 0.11 + wave],
            [x * 1.065, y - h * 0.42, z + 0.156 + wave * 0.84],
            [x * 1.12, y - h * 0.83, z + 0.056 + sweep * 0.81],
            [x + s * (0.045 + tip * 0.32), y - h, z + sweep + 0.089 + tip],
          ],
          (layer ? 0.053 : 0.078) * (0.87 + 0.27 * r()),
          [s, 0.31, 0.17],
          layer ? 1.045 : 0.86,
        );
      }
    }
    for (let j = 0; j < 4; j++) {
      const f = j / 4,
        z = -0.427 + 0.49 * f,
        y = 0.546 - 0.31 * f ** 1.54;
      lock(
        [
          [0, y - 0.01, z],
          [s * 0.067, y + 0.061, z + 0.088],
          [s * 0.137, y + 0.028, z + 0.113],
          [s * (0.17 + 0.049 * f), y - 0.112, z + 0.091],
          [s * (0.188 + 0.04 * f), y - 0.173 - 0.053 * sin(f * 13), z + 0.138],
          [s * (0.201 + 0.031 * f), y - 0.218 - 0.068 * sin(f * 13), z + 0.248],
        ],
        0.017 + 0.013 * sin(f * 9),
        [s, 0.315, 0.03],
        1.19,
      );
    }
    lock(
      [
        [0, 0.522, -0.421],
        [s * 0.077, 0.624, -0.317],
        [s * 0.124, 0.581, -0.227],
        [s * 0.133, 0.522, -0.209],
        [s * 0.172, 0.476, -0.145],
        [s * 0.201, 0.499, -0.074],
      ],
      0.032,
      [s, 0.61, 0.07],
    );
  }
  return { neck, mane };
}

function makeEye(kit, head, s) {
  const { bone, paint, cord, sheet, oval } = kit;
  // Lids, limbal ring, iris and catchlights ride the same blink bone.
  paint(hide, 0.092);
  cord(
    fawn,
    [
      [s * 0.074, 0.042, -0.208],
      [s * 0.109, 0.049, -0.188],
      [s * 0.14, 0.043, -0.144],
      [s * 0.152, 0.032, -0.107],
    ],
    (f) => 0.002 + 0.012 * sin(PI * f),
    8,
    13,
  );
  const eye = bone(head, s * 0.126, 0.002, -0.175);

  const eyePoint = (x, y, h) => [s * (0.557 * x + 0.831 * h), y, 0.831 * x - 0.557 * h];
  const depth = (x, y) => 0.024 - 0.018 * (x / 0.055) ** 2 - 0.011 * (y / 0.036) ** 2;
  paint(iris, 0.016);
  const bounds = (u) => {
    const h = sin(PI * u) ** 0.75;
    return [0.003 * u - 0.033 * h, 0.009 * u + 0.034 * h];
  };
  sheet(
    24,
    8,
    (u, v) => {
      const [lo, hi] = bounds(u),
        x = (u - 0.5) * 0.114,
        y = lo + (hi - lo) * v;
      return [...eyePoint(x, y, depth(x, y)), v < 0.16 || v > 0.82 ? 0x2a1823 : 0x70413c];
    },
    s > 0,
  );
  sheet(
    28,
    9,
    (u, v, i, j) => {
      const x = -0.004 + v * 0.038 * cos(tau * u),
        y = 0.001 + v * 0.034 * sin(tau * u);
      const tint =
        j === 9
          ? 0x201527
          : y > 0.01
            ? 0x302038
            : y > -0.005
              ? 0x6d3532
              : y > -0.015
                ? 0xab5220
                : j === 7
                  ? 0xffc664
                  : 0xea8624;
      return [...eyePoint(x, y, 0.002 + depth(x, y)), tint, 1 + 0.096 * sin(71 * u + v)];
    },
    s < 0,
  );
  sheet(
    20,
    4,
    (u, v) => {
      const x = -0.005 + v * 0.027 * cos(tau * u),
        y = 0.008 + v * 0.025 * sin(tau * u);
      return [...eyePoint(x, y, 0.004 + depth(x, y)), y > 0 ? 0x1d1428 : 0x32192c];
    },
    s < 0,
  );
  for (const [x, y, h, tint] of [
    [-0.017, 0.017, 0.0095, 0xfffdf8],
    [-0.029, 0.006, 0.0031, 0xfffdf0],
    [0.013, -0.017, 0.0041, 0xffedb7],
    [0.006, -0.023, 0.002, 0xffeab2],
  ]) {
    oval(tint, ...eyePoint(x, y, 0.006 + depth(x, y)), h, h, h, 10);
  }
  const lid = (top, tint, weight) => {
    const path = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14,
        x = (u - 0.5) * 0.114,
        y = bounds(u)[top];
      path.push(eyePoint(x, y, depth(x, y) + 0.003));
    }
    cord(tint, path, (f) => 0.001 + weight * sin(PI * f) ** 0.67, 6, 20);
  };
  lid(1, 0x241725, 0.0067);
  lid(0, 0x3f1f29, 0.0021);
  cord(
    0x231425,
    [eyePoint(0.022, 0.037, 0.016), eyePoint(0.047, 0.023, 0.011), eyePoint(0.063, 0.022, 0.006)],
    (f) => 0.0057 * (1 - f),
    5,
    7,
  );

  return eye;
}
function muzzle(kit, neck, r) {
  if (kit.cloven) return hartHead(kit, neck, makeEye);
  const { bone, select, loft, cord, oval, paint, sheet, silk } = kit;
  const head = bone(neck, 0, 0.485, -0.45);
  // Cross sections from the lip to the poll. The jowl curves up behind
  // the eye, then tapers into a long, gently dished nasal bridge.
  const cheek = [
    [-0.37, 0.055, 0.05, -0.326, 0, 0x49323a],
    [-0.361, 0.09, 0.076, -0.317, 0, 0x604552],
    [-0.345, 0.105, 0.097, -0.309, 0, 0x715361],
    [-0.313, 0.114, 0.107, -0.299, 0, 0x705360],
    [-0.28, 0.108, 0.106, -0.287, 0.006, 0x80606a],
    [-0.257, 0.098, 0.101, -0.271, 0.014, 0x8a5550],
    [-0.225, 0.096, 0.105, -0.248, 0.02, 0xaa4e31],
    [-0.18, 0.099, 0.113, -0.217, 0.019, dun],
    [-0.149, 0.109, 0.135, -0.182, 0.023, dun],
    [-0.124, 0.123, 0.168, -0.135, 0.025, dun],
    [-0.107, 0.139, 0.185, -0.108, 0.021, dun],
    [-0.081, 0.151, 0.191, -0.087, 0.026, dun],
    [-0.052, 0.156, 0.194, -0.072, 0.038, dun],
    [-0.019, 0.159, 0.194, -0.063, 0.057, dun],
    [0.014, 0.156, 0.184, -0.058, 0.066, dun],
    [0.043, 0.148, 0.17, -0.054, 0.058, dun],
    [0.071, 0.134, 0.154, -0.051, 0.042, dun],
    [0.093, 0.12, 0.138, -0.05, 0.029, dun],
    [0.12, 0.099, 0.103, -0.044, 0.021, dun],
    [0.139, 0.059, 0.063, -0.04, 0.008, dun],
    [0.145, 0.003, 0.004, -0.04, 0, ochre],
  ];
  paint(hide, 0.73);
  sheet(
    48,
    cheek.length - 1,
    (u, v, i, j) => {
      const [y, w, d, z, , tint] = cheek[j],
        a = (u - 0.5) * tau;
      const gain =
        0.96 +
        0.057 * cos(3 * a + 0.8) +
        0.035 * sin(6 * a) +
        0.049 * cos(19 * y) -
        0.23 * Math.max(0, -cos(a));
      return [w * sin(a), y, z - d * cos(a), tint, gain];
    },
    true,
  );
  // A broken white star connects to the winding blaze over the bridge.
  paint(cloth, 0);
  sheet(
    12,
    16,
    (u, v, i, j) => {
      const [y, w, d, z, b] = cheek[j + 4];
      const x =
        (2 * u - 1) * b * (0.97 + 0.056 * cos(j * 4.3 + 2 * u)) +
        Math.min(0.005, w * 0.14) * sin(j * 0.942);
      return [
        x,
        y,
        z - d * Math.sqrt(1 - (x / w) ** 2) - 0.0024,
        i === 0 || i === 12 ? 0xedc5a8 : 0xfff9ea,
        0.99,
      ];
    },
    true,
  );
  const jaw = bone(head, 0, -0.24, -0.192);
  paint(hide, 0.41);
  loft(
    0x644855,
    [
      [-0.164, 0.028, 0.026, -0.11, 0, 0.72],
      [-0.158, 0.059, 0.06, -0.111, 0, 0.77],
      [-0.143, 0.082, 0.081, -0.111],
      [-0.128, 0.094, 0.089, -0.113],
      [-0.113, 0.096, 0.087, -0.111],
      [-0.099, 0.093, 0.076, -0.094],
      [-0.076, 0.079, 0.058, -0.068],
      [-0.021, 0.053, 0.027, -0.032],
    ],
    24,
  );
  paint(iris, 0.045);
  cord(
    0x2c1c2a,
    [
      [-0.101, -0.088, -0.071],
      [-0.094, -0.107, -0.136],
      [-0.072, -0.117, -0.183],
      [0, -0.121, -0.207],
      [0.072, -0.117, -0.183],
      [0.094, -0.107, -0.136],
      [0.101, -0.088, -0.071],
    ],
    (f) => 0.0011 + 0.0039 * sin(PI * f),
    6,
    24,
  );
  const ears = [],
    eyes = [];
  for (const s of sides) {
    select(head);
    paint(hide, 0.11);
    // A velvet nostril curls around the outer edge of the muzzle.

    paint(iris, 0.063);
    sheet(
      20,
      4,
      (u, v) => {
        const a = tau * u,
          dy = sin(a) * v;
        const x = 0.083 + 0.022 * v * cos(a) - 0.004 * dy;
        const y = -0.293 + 0.022 * dy;
        const z = -0.401 + 4.47 * x * x + 0.008 * dy;
        return [s * x, y, z, v > 0.87 ? 0x503345 : y > -0.3 ? 0x1f1521 : 0x372330];
      },
      s < 0,
    );
    paint(hide, 0.095);
    cord(
      0xb37e76,
      [
        [s * 0.058, -0.301, -0.387],
        [s * 0.061, -0.28, -0.382],
        [s * 0.079, -0.27, -0.369],
        [s * 0.099, -0.276, -0.351],
        [s * 0.107, -0.288, -0.339],
        [s * 0.105, -0.307, -0.337],
      ],
      (f) => 0.001 + 0.0057 * sin(PI * f),
      6,
      14,
    );
    for (let k = 0; k < 5; k++) {
      const x = 0.022 + k * 0.013;
      oval(
        0x49303e,
        s * x,
        -0.329 + 0.008 * r(),
        -0.403 + 0.041 * (x / 0.084) ** 2,
        0.0027,
        0.003,
        0.003,
        6,
      );
    }
    eyes.push(makeEye(kit, head, s));
    const ear = bone(head, s * 0.079, 0.102, -0.005);
    ears.push(ear);
    paint(hide, 0.53);
    const shell = [
      [-0.026, 0.034, 0.035, 0.008],
      [0.009, 0.038, 0.043, 0.009],
      [0.047, 0.042, 0.042, 0.006],
      [0.089, 0.038, 0.036, -0.003],
      [0.125, 0.029, 0.026, -0.015],
      [0.149, 0.02, 0.02, -0.026],
      [0.169, 0.011, 0.011, -0.035],
      [0.18, 0.002, 0.003, -0.043],
    ];
    loft(ochre, shell, 18);
    paint(hide, 0.06);
    sheet(
      10,
      shell.length - 2,
      (u, v, i, j) => {
        const [y, w, d, z] = shell[1 + j],
          a = (u - 0.5) * 2.32;
        return [
          sin(a) * w * 1.01,
          y,
          z - cos(a) * d - 0.0019,
          i === 0 || i === 10 ? fawn : i === 1 || i === 9 ? 0xf2ba85 : j < 2 ? 0xbf6852 : 0x55273a,
          0.91 + 0.225 * v,
        ];
      },
      true,
    );
  }
  select(head);
  paint(hide, 0.19);
  const band = [
    [-0.107, -0.259, -0.218],
    [-0.113, -0.25, -0.274],
    [-0.09, -0.236, -0.323],
    [0, -0.222, -0.352],
    [0.09, -0.236, -0.323],
    [0.113, -0.25, -0.274],
    [0.107, -0.259, -0.218],
  ];
  cord(tack, band, 0.017, 9, 19);
  cord(
    russet,
    band.map(([x, y, z]) => [x * 1.055, y + 0.008, z - 0.01]),
    0.007,
    6,
    17,
  );
  cord(
    tack,
    [
      [-0.137, 0.047, -0.035],
      [-0.122, 0.071, -0.135],
      [0, 0.084, -0.217],
      [0.122, 0.071, -0.135],
      [0.137, 0.047, -0.035],
    ],
    0.015,
    8,
    17,
  );
  for (const s of sides) {
    paint(hide, 0.32);
    cord(
      tack,
      [
        [s * 0.117, -0.302, -0.236],
        [s * 0.121, -0.217, -0.178],
        [s * 0.147, -0.101, -0.112],
        [s * 0.159, -0.015, -0.071],
        [s * 0.14, 0.059, -0.029],
        [s * 0.07, 0.11, 0.019],
      ],
      0.015,
      8,
    );
    cord(
      russet,
      [
        [s * 0.128, -0.281, -0.231],
        [s * 0.134, -0.216, -0.178],
        [s * 0.158, -0.11, -0.112],
        [s * 0.171, -0.016, -0.067],
        [s * 0.152, 0.05, -0.028],
      ],
      0.0065,
      6,
    );
    fitting(kit, s * 0.117, -0.306, -0.238, 0.039);
    fitting(kit, s * 0.158, -0.037, -0.083, 0.022);
    paint(metal, 0.18);
    oval(gold, s * 0.134, -0.246, -0.204, 0.009, 0.01, 0.011);
    oval(pale, s * 0.145, 0.061, -0.079, 0.014, 0.015, 0.017);
    oval(gold, s * 0.079, -0.23, -0.353, 0.011, 0.012, 0.009);
  }
  paint(locks, 0.19);
  oval(0xe2c8ac, 0, 0.123, -0.072, 0.096, 0.052, 0.129, 16);
  const fringe = bone(head, 0, 0.1, -0.085);
  for (const [x, y, drift, width] of [
    [-0.112, -0.04, -0.028, 0.037],
    [-0.097, -0.069, -0.031, 0.042],
    [0.118, -0.021, 0.03, 0.037],
    [0.08, -0.065, 0.018, 0.039],
    [-0.063, -0.084, -0.052, 0.051],
    [-0.023, -0.123, -0.046, 0.052],
    [0.03, -0.092, -0.031, 0.045],
    [0.047, -0.053, -0.025, 0.03],
    [-0.054, -0.112, -0.044, 0.018],
  ]) {
    silk(
      [
        [0.024, 0.019, 0.082],
        [0.032 + x * 0.1, 0.078, -0.004],
        [0.019 + x * 0.39, 0.072, -0.1],
        [x - drift * 1.35, 0.021, -0.16 + 4.2 * x * x],
        [x - drift * 0.78, y + 0.037, -0.184 + 5 * x * x],
        [x, y, -0.181 + 4.85 * x * x],
      ],
      width,
      [x * 3.6, 0.33, -1],
      1.035,
    );
  }
  // A fine braid caught in a little brass ferrule at the temple.
  for (let i = 0; i < 3; i++) {
    paint(locks, 0.13);
    const strand = [];
    for (let j = 0; j <= 28; j++) {
      const u = j / 28,
        a = tau * (u * 3.23 + i / 3);
      strand.push([
        0.075 + 0.1 * sin(u * 1.7) + 0.0086 * sin(a),
        0.066 - 0.183 * u,
        -0.099 + 0.005 * u + 0.071 * u * u + 0.006 * cos(a),
      ]);
    }
    cord([0xfff6da, 0xdcb892, 0xe8ccb9][i], strand, 0.0068, 6, 28);
  }
  paint(metal, 0.083);
  oval(gold, 0.174, -0.117, -0.023, 0.015, 0.016, 0.014);
  paint(hide, 0.061);
  oval(indigo, 0.182, -0.117, -0.03, 0.009, 0.009, 0.008);
  silk(
    [
      [0.174, -0.117, -0.023],
      [0.184, -0.141, -0.011],
      [0.175, -0.157, 0.014],
      [0.18, -0.166, 0.044],
    ],
    0.014,
    [1, 0.1, -0.5],
  );
  if (kit.kind === 'frost') {
    select(head);
    frostBridle(kit);
  } else if (kit.kind === 'unicorn') {
    select(head);
    spiralHorn(kit);
  } else if (kit.kind === 'kelpie' || kit.kind === 'sleipnir') {
    select(head);
    if (kit.kind === 'kelpie') seaEars(kit);
    else browGuard(kit);
  }
  return { head, ears, eyes, fringe, jaw };
}
// Appliqued wool bands and a row of interlocking lozenges. Geometry uses
// the same ribcage surface as the pad, avoiding floating flat ornaments.
function braid({ paint, sheet }, cover, s) {
  paint(cloth, 0.13);
  const stripe = (a, b, tint) => {
    sheet(22, 1, (u, v) => [...cover(0.012 + 0.976 * u, a + (b - a) * v, 0.006), tint, 0.94], s < 0);
  };
  stripe(0.691, 0.706, pale);
  stripe(0.73, 0.744, trim);
  stripe(0.944, 0.955, cream);
  stripe(0.97, 0.991, ochre);
  function diamond(x, y, w, h, tint, lift) {
    sheet(
      2,
      2,
      (u, v) => {
        const span = 1 - Math.abs(v * 2 - 1);
        return [...cover(x + (2 * u - 1) * w * (0.011 + 0.989 * span), y + (v * 2 - 1) * h, lift), tint, 1];
      },
      s < 0,
    );
  }
  for (let j = 0; j < 9; j++) {
    const x = 0.083 + j * 0.104;
    diamond(x, 0.848, 0.056, 0.094, j % 2 ? trim : cream, 0.009);
    diamond(x, 0.848, 0.034, 0.062, indigo, 0.012);
    diamond(x, 0.848, 0.016, 0.029, j % 2 ? cream : gold, 0.016);
    if (j < 8) {
      diamond(x + 0.052, 0.786, 0.015, 0.03, gold, 0.011);
      diamond(x + 0.052, 0.909, 0.015, 0.026, trim, 0.011);
    }
  }
}

function pack(kit, s) {
  const { paint, loft, block, oval, cord } = kit;
  const x = s * 0.341,
    z = 0.274;
  // Rounded saddlebags ride behind the calf, tied into the cantle.
  paint(hide, 0.52);
  loft(
    bark,
    [
      [-0.339, 0.041, 0.09, z, x, 0.72],
      [-0.329, 0.061, 0.108, z, x, 0.83],
      [-0.308, 0.073, 0.124, z, x, 0.94],
      [-0.222, 0.074, 0.122, z, x],
      [-0.156, 0.065, 0.114, z, x - s * 0.01, 1.12],
      [-0.134, 0.052, 0.099, z, x - s * 0.024, 1.04],
    ],
    14,
    0.46,
  );
  loft(
    russet,
    [
      [-0.256, 0.039, 0.094, z, x + s * 0.047, 0.76],
      [-0.236, 0.043, 0.122, z, x + s * 0.046, 0.89],
      [-0.164, 0.064, 0.131, z, x + s * 0.018, 1],
      [-0.126, 0.059, 0.123, z, x - s * 0.012, 1.05],
      [-0.121, 0.042, 0.103, z, x - s * 0.027, 1.17],
    ],
    14,
    0.55,
  );
  for (const v of sides) {
    const zz = z + 0.067 * v;
    cord(
      tack,
      [
        [s * 0.118, 0.019, zz],
        [s * 0.23, -0.027, zz],
        [s * 0.302, -0.109, zz],
        [s * 0.376, -0.145, zz],
        [s * 0.417, -0.193, zz],
        [s * 0.422, -0.297, zz],
      ],
      0.015,
      8,
    );
    paint(metal, 0.19);
    block(gold, s * 0.43, -0.243, zz, 0.009, 0.02, 0.019);
    block(soot, s * 0.438, -0.242, zz, 0.004, 0.012, 0.011);
    oval(pale, s * 0.439, -0.282, zz, 0.005, 0.007, 0.007, 7);
    paint(hide, 0.37);
  }
  cord(
    ochre,
    [
      [s * 0.412, -0.214, z - 0.103],
      [s * 0.429, -0.245, z],
      [s * 0.412, -0.214, z + 0.103],
    ],
    0.0045,
    5,
  );
  fitting(kit, s * 0.43, -0.193, z, 0.026);
  oval(gold, s * 0.434, -0.193, z, 0.006, 0.014, 0.014, 10);
}

function chest(kit) {
  const { paint, cord, oval, loft } = kit;
  for (const s of sides) {
    const path = [
      [s * 0.211, 1.325, -0.207],
      [s * 0.308, 1.269, -0.313],
      [s * 0.295, 1.182, -0.534],
      [s * 0.267, 1.094, -0.687],
      [s * 0.173, 1.023, -0.764],
      [0, 1.009, -0.801],
    ];
    paint(hide, 0.36);
    cord(tack, path, 0.024, 8, 21);
    cord(
      russet,
      path.map(([x, y, z]) => [x * 1.023, y + 0.014, z - 0.016]),
      0.008,
      6,
      18,
    );
    paint(metal, 0.22);
    for (const [x, y, z] of [
      [0.266, 1.081, -0.723],
      [0.25, 1.061, -0.742],
      [0.226, 1.041, -0.759],
    ])
      oval(gold, s * x, y, z, 0.011, 0.011, 0.009, 8);
    fitting(kit, s * 0.308, 1.177, -0.545, 0.033);
    fitting(kit, s * 0.31, 1.252, -0.336, 0.021);
    oval(gold, s * 0.317, 1.252, -0.336, 0.007, 0.009, 0.012, 8);
  }
  fitting(kit, 0, 1.008, -0.811, 0.053, 1);
  oval(midnight, 0, 1.008, -0.811, 0.047, 0.047, 0.013, 14);
  oval(gold, 0, 1.008, -0.832, 0.014, 0.026, 0.007, 6);
  loft(
    gold,
    [
      [0.876, 0.013, 0.014, -0.81],
      [0.882, 0.031, 0.018, -0.81],
      [0.922, 0.017, 0.014, -0.81],
      [0.943, 0.009, 0.01, -0.81],
    ],
    8,
  );
}

function saddle(kit, body, head) {
  const { bone, sheet, paint, cord, select, block } = kit;
  const seat = bone(body, 0, 1.43, 0.05);
  paint(hide, 0.56);
  // The seat is scooped lengthwise. Padded flaps and a woven pad
  // continue down the curved ribcage on either side of the spine.
  const path = [
    [-0.335, 1.418, 0.107],
    [-0.29, 1.476, 0.142],
    [-0.22, 1.481, 0.158],
    [-0.131, 1.44, 0.165],
    [0.025, 1.428, 0.171],
    [0.129, 1.441, 0.178],
    [0.217, 1.496, 0.174],
    [0.26, 1.507, 0.169],
    [0.31, 1.433, 0.176],
  ];
  sheet(
    16,
    path.length - 1,
    (u, v, i, j) => {
      const [z, y, w] = path[j],
        a = (u - 0.5) * tau;
      return [
        w * sin(a),
        y - 1.493 + 0.071 * cos(a),
        z,
        j < 3 || j > 5 ? tack : russet,
        0.81 + 0.15 * cos(a),
      ];
    },
    true,
  );
  for (const s of sides) {
    select(seat);
    const cover = (u, v, extra = 0) => {
      const a = 0.05 + v * 1.75;
      const z = (u - 0.5) * (0.978 - 0.074 * v) - 0.05 + 0.018 * sin(v * 4);
      const w = 0.378 - (kit.kind ? 0.044 : 0.064) * abs(z * 1.88) ** 2;
      const h = 0.356 + (kit.kind ? 0.074 : 0.048) * abs(z * 1.81) ** 2;
      return [s * (w * sin(a) + extra), -0.413 + h * cos(a), z];
    };
    paint(cloth, 0.44);
    sheet(
      24,
      14,
      (u, v, i, j) => {
        const color =
          i === 0 || i === 24 || j === 14
            ? midnight
            : j > 9
              ? 0x163055
              : i === 1 || i === 23
                ? trim
                : indigo;
        return [...cover(u, v), color, 1 - 0.11 * cos(v * 4) + 0.055 * sin(u * 27)];
      },
      s < 0,
    );
    braid(kit, cover, s);
    if (!kit.cloven && (!kit.kind || kit.kind === 'frost' || kit.kind === 'fjord')) pack(kit, s);
    paint(cloth, 0.33);
    cord(
      midnight,
      Array.from({ length: 19 }, (_, i) => cover(i / 18, 1, 0.002)),
      0.016,
      7,
      24,
    );
    for (const side of [0, 1])
      cord(
        midnight,
        Array.from({ length: 9 }, (_, i) => cover(side, i / 8, 0.002)),
        0.015,
        6,
        14,
      );
    for (let i = 0; i < 17; i++) {
      const [x, y, z] = cover(i / 16, 1, 0.003);
      cord(
        i % 2 ? pale : trim,
        [
          [x, y, z],
          [x - 0.008 * s, y - 0.032, z + 0.004],
          [x - 0.016 * s, y - 0.058, z + 0.002],
        ],
        (t) => 0.009 - 0.004 * t,
        6,
        4,
      );
    }
    paint(hide, 0.46);
    const flap = (u, v) => {
      const [x, y, z] = cover(0.245 + 0.49 * u, 0.056 + 0.61 * v);
      return [x + s * 0.022, y + 0.026 * (1 - v) + 0.036 * (u - 0.5) ** 2, z];
    };
    sheet(13, 12, (u, v) => [...flap(u, v), v > 0.83 ? bark : russet, 0.88 + 0.09 * cos(u * 8)], s < 0);
    cord(
      tack,
      Array.from({ length: 16 }, (_, i) => flap(i / 15, 1)),
      0.016,
    );
    // Girth and adjustable stirrup leathers.
    cord(
      tack,
      [
        [s * 0.31, -0.229, -0.261],
        [s * 0.353, -0.412, -0.246],
        [s * 0.293, -0.591, -0.236],
        [s * 0.194, -0.716, -0.229],
        [0, -0.733, -0.224],
      ],
      0.029,
    );
    const strap = [
      [s * 0.175, -0.035, -0.148],
      [s * 0.307, -0.158, -0.193],
      [s * 0.394, -0.321, -0.219],
      [s * 0.409, -0.516, -0.277],
    ];
    cord(bark, strap, 0.021, 8);
    cord(
      ochre,
      strap.map(([x, y, z]) => [x + s * 0.018, y, z]),
      0.006,
    );
    paint(metal, 0.22);
    cord(
      gold,
      [
        [s * 0.33, -0.602, -0.277],
        [s * 0.336, -0.524, -0.277],
        [s * 0.375, -0.48, -0.277],
        [s * 0.432, -0.466, -0.277],
        [s * 0.482, -0.51, -0.277],
        [s * 0.495, -0.609, -0.277],
      ],
      0.01,
    );
    block(soot, s * 0.414, -0.624, -0.277, 0.091, 0.016, 0.043);
    block(pale, s * 0.414, -0.614, -0.277, 0.094, 0.007, 0.047);
    fitting(kit, s * 0.385, -0.343, -0.222, 0.023);
    // The bit follows the jaw, the other end follows the rider's fist.
    const grip = bone(seat, s * 0.154, 0.333, -0.4);
    bone(head);
    const blend = (u) => () => [grip.joint, u];
    paint(hide, 0.41);
    sheet(
      7,
      22,
      (u, v) => {
        const q = sin(v * PI);
        return [
          s * (0.119 + 0.035 * v + 0.103 * q) + 0.008 * cos(tau * u),
          -0.304 + 0.4 * v - 0.115 * q + 0.009 * sin(tau * u) + (kit.cloven ? 0.123 * (1 - v) : 0),
          -0.238 + 0.828 * v + (kit.cloven ? 0.058 * (1 - v) : 0),
          tack,
          0.99,
          blend(v),
        ];
      },
      false,
    );

    if (!seat.grips) seat.grips = [];
    seat.grips.push(grip);
  }
  // The ends loop between the rider's hands and fall over the wither
  // when the reins are laid down.
  const [left, right] = seat.grips;
  bone(left);
  paint(hide, 0.29);
  sheet(6, 12, (u, v) => [
    0.308 * v,
    -0.084 * sin(PI * v) + 0.007 * cos(tau * u),
    0.082 * sin(PI * v) + 0.007 * sin(tau * u),
    tack,
    1,
    () => [right.joint, v],
  ]);
  return seat;
}

function leg(kit, body, s, front, extra = false) {
  const { bone, loft, paint } = kit;
  const x = s * (extra ? 0.115 : kit.kind === 'sleipnir' ? 0.21 : front ? 0.151 : 0.169);
  const offset = extra ? (front ? 0.28 : -0.29) : 0;
  const upper = bone(body, x, front ? 1.013 : 1.09, (front ? -0.557 : 0.563) + offset);
  paint(hide, 0.65);
  const a = front ? 0.285 : 0.361,
    b = front ? 0.319 : 0.432,
    c = front ? 0.303 : 0.289;
  // Limb sections are authored along -Y. The IK solution supplies their
  // individual angles, including reverse flexion of the rear hock.
  const radius = front ? 0.145 : 0.174;
  loft(
    dun,
    [
      [-a - 0.059, 0.021, 0.024, 0, 0, 0.76],
      [-a - 0.019, 0.071, 0.084, 0, 0, 0.88],
      [-a + 0.041, front ? 0.084 : 0.113, front ? 0.116 : 0.136, front ? -0.017 : 0.016, 0, 0.94],
      [-a + 0.128, radius * 0.884, radius * 1.18, front ? -0.013 : 0.029, 0, 1, 0.07],
      [-0.069, radius, radius * 1.39, 0, 0, 1, 0.42],
      [0.014, radius, radius * 1.33, 0, 0, 0.94, 0.88],
      [0.117, radius * 0.859, radius * 1.08, 0.014, -0.019 * s, 1, 1],
      [0.187, 0.07, 0.086, 0.016, -0.05 * s, 1, 1],
      [0.22, 0.028, 0.032, 0.012, -0.074 * s, 1, 1],
    ],
    15,
  );
  // Blend the proximal portion of each leg back into the shoulder and
  // croup to keep a full muscle contour even with a flexed knee.
  const lower = bone(upper, 0, -a, 0);
  loft(
    ochre,
    [
      [-b - 0.044, 0.021, 0.022, 0, 0, 0.72],
      [-b + 0.004, 0.051, 0.059, 0.006, 0, 0.87],
      [-b + 0.068, 0.05, 0.061, 0.004, 0, 0.91],
      [-b + 0.122, 0.056, 0.067, 0.003, 0, 0.91],
      [-0.143, 0.076, front ? 0.092 : 0.104, 0.008, 0, 0.97],
      [-0.074, front ? 0.086 : 0.108, front ? 0.097 : 0.129, 0, 0, 0.98, 0.06],
      [0.009, 0.076, 0.083, 0, 0, 0.88, 0.52],
      [0.061, 0.039, 0.047, 0, 0, 0.86, 0.96],
    ],
    13,
  );
  const cannon = bone(lower, 0, -b, 0);
  loft(
    0xffedce,
    [
      [-c - 0.035, 0.032, 0.036, 0.011, 0, 0.83],
      [-c, 0.053, 0.056, 0.011],
      [-c + 0.059, 0.042, 0.044, 0.008],
      [-0.114, 0.034, 0.042, 0.003],
      [-0.059, 0.04, 0.047, 0.003],
      [-0.009, 0.061, 0.067, 0.006],
      [0.024, 0.054, 0.061, 0.008, 0, 1, 0.63],
      [0.064, 0.026, 0.031, 0.007, 0, 1, 0.96],
    ],
    12,
  );
  if (kit.cloven || kit.kind === 'unicorn' || (kit.kind === 'frost' && front)) {
    paint(metal, 0.18);
    const frost = !kit.cloven;
    for (const y of [-0.181, -0.134]) {
      loft(
        gold,
        [
          [y - 0.006, 0.041, 0.049, 0.005],
          [y, 0.046, 0.051, 0.005],
          [y + 0.006, 0.042, 0.048, 0.005],
        ],
        9,
      );
    }
    paint(cloth, 0.13);
    loft(
      frost ? indigo : 0x128d69,
      [
        [-0.175, 0.042, 0.048, 0.005],
        [-0.142, 0.041, 0.048, 0.005],
      ],
      10,
    );
    paint(iris, 0.05);
    kit.oval(frost ? 0xb2f4ff : 0x56ffe4, 0, -0.157, -0.044, 0.011, 0.02, 0.006, 7);
  }
  const foot = bone(cannon, 0, -c, 0);
  paint(hide, 0.57);
  loft(
    0xd9bdac,
    [
      [-0.107, 0.051, 0.052, -0.038],
      [-0.074, 0.058, 0.058, -0.03],
      [-0.029, 0.049, 0.054, -0.017],
      [0.006, 0.041, 0.047, 0],
    ],
    12,
  );
  if (kit.cloven) splitHoof(kit);
  else {
    loft(
      0x302735,
      [
        [-0.154, 0.07, 0.079, -0.052],
        [-0.14, 0.076, 0.085, -0.052],
        [-0.095, 0.068, 0.073, -0.043],
        [-0.078, 0.058, 0.063, -0.036],
      ],
      14,
      0.88,
    );
    loft(
      0x78605a,
      [
        [-0.147, 0.076, 0.085, -0.052],
        [-0.136, 0.077, 0.087, -0.052],
      ],
      14,
      0.89,
    );
    for (let i = -1; i <= 1; i++) {
      loft(
        i ? 0xe5cbb1 : 0xffecd9,
        [
          [-0.121 + 0.021 * abs(i), 0.002, 0.003, 0.05, i * 0.023],
          [-0.065, 0.019, 0.024, 0.042, i * 0.021],
          [-0.021, 0.024, 0.021, 0.039, i * 0.018],
        ],
        7,
      );
    }
  }
  return {
    s,
    front,
    upper,
    lower,
    cannon,
    foot,
    a,
    b,
    c,
    dx: x,
    extra,
    z: (front ? -0.562 : 0.63) + offset,
    target: new T.Vector3(),
    anchor: new T.Vector3(),
    sole: new T.Quaternion(),
    orientation: new T.Euler(),
    planted: false,
  };
}

function plume(kit, body, r) {
  const { bone, paint, loft } = kit;
  const bones = [];
  for (let i = 0; i < 6; i++)
    bones.push(bone(i ? bones[i - 1] : body, 0, i ? -0.167 : 1.249, i ? 0 : 0.762));
  bone(bones[0]);
  // The downy undercoat is shorter and warmer than the outer guard hairs.
  // Radial locks curl through the joints so the silhouette tapers in motion.
  for (let k = 0; k < 25; k++) {
    const a = k * 2.3999;
    const strand = k > 0;
    const tint = [0xfff5dd, 0xeacfb1, 0xffedca, 0xe7c9ab, 0xfff5e6, 0xf9dca9, 0xfff4ec][k % 7];
    paint(locks, strand ? 0.43 : 0.77);
    const length = strand ? 0.727 + r() * 0.311 : 0.956;
    const rows = [];
    for (let j = 0; j <= 14; j++) {
      const u = j / 14,
        d = length * u;
      const spread = 0.048 + 0.069 * sin(u * 2.74) + 0.024 * u;
      const rad =
        (strand ? (k % 4 === 0 ? 0.017 : 0.036) : 0.09) * (0.74 + 0.53 * sin(PI * u)) * (1 - u ** 5);
      const spiral = a + 0.53 * u + 0.2 * sin(6 * u);
      const z = (strand ? cos(spiral) * spread : 0) + 0.018 * sin(u * 6 + k) + 0.055 * sin(u * 5.9);
      const x = (strand ? sin(spiral) * spread + u * 0.034 * sin(u * 8 + k) : 0) + 0.024 * sin(u * 6);
      const weight = Math.min(4.999, d / 0.167);

      rows.push([-d, Math.max(0.001, rad), Math.max(0.002, rad * 1.4), z, x, 0.69 + 0.36 * u, weight]);
    }
    // The base bone's joint index is immediately followed by all six links.

    const rootIndex = bones[0].joint;
    loft(
      tint,
      rows.reverse().map(([y, w, d, z, x, l, weight]) => {
        const joint = Math.floor(weight);
        return [y, w, d, z, x, l, () => [rootIndex + joint + 1, weight - joint]];
      }),
      7,
    );
  }
  return bones;
}

export function horseModel(kind = 'bay') {
  const work = prepareHorse(kind);
  let step;
  do step=work.next(); while(!step.done);
  return step.value;
}

export function* prepareHorse(kind) {
  if(kind==='wyrm') return dragon(tailor());
  const k = mountKit(tailor(), kind),
    r = randomStream(571);
  const body = k.bone(null);
  barrel(k);
  chest(k);
  yield;
  const neck = neckAndMane(k, body, r);
  yield;
  const face = muzzle(k, neck.neck, r);
  yield;
  const seat = saddle(k, body, face.head);
  yield;
  const legs = [];
  for (const front of [true, false]) {
    for (const sign of sides) legs.push(leg(k, body, sign, front));
    yield;
  }
  if (kind === 'sleipnir')
    for (const front of [true, false]) for (const sign of sides) legs.push(leg(k, body, sign, front, true));
  const wings = kind === 'pegasus' ? pinions(k, body) : null;
  const tail = k.cloven ? hartTail(k, body) : plume(k, body, r);
  if (kind === 'kelpie') flukes(k, tail);
  if (kind === 'frost') winterCape(k, body);
  yield;
  const root = new T.Group(),
    skin = k.finish();
  // Tail locks are continuous lofts. Replace the fixed root influence with
  // the predecessor of the selected link, preserving the local blend.
  const indices = skin.geometry.attributes.skinIndex;
  if (!k.cloven)
    for (let i = 0; i < indices.count; i++) {
      if (indices.getX(i) === tail[0].joint && indices.getY(i) > tail[0].joint)
        indices.setX(i, indices.getY(i) - 1);
    }
  skin.boundingSphere = new T.Sphere(
    new T.Vector3(0, 1, 0),
    wings ? 4.5 : k.cloven || kind === 'unicorn' ? 2.66 : 2.25,
  );
  root.add(skin);
  addInk(root, skin);
  return { root, skin, body, seat, legs, tail, wings, ...neck, ...face };
}
