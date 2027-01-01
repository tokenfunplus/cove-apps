import * as T from './three.js';
import { cloth, hide, metal } from './traveler-paint.js';

const { sin, cos, PI } = Math,
  tau = 2 * PI;
const brass = 0xffbf53,
  iron = 0x343742,
  oak = 0x82442a,
  maple = 0xe8a55c,
  cream = 0xffefc3,
  red = 0xda3521,
  teal = 0x1b7272;
const mix = (x, y, w) => x + (y - x) * w;
const ease = (x) => T.MathUtils.smoothstep(x, 0, 1);
// The second hand closes on the item before lifting it off its support.
const working = (w) => ease((w - 0.66) / 0.34);
const ring = (f) => Array.from({ length: 17 }, (_, i) => f((i * PI) / 8));

function strip(k, c, y, r, h) {
  k.loft(
    c,
    [
      [y - h, r, r],
      [y + h, r, r],
    ],
    14,
  );
}
function bucket(k, main) {
  const { paint, loft, cord, oval } = k;
  paint(metal, 0.39);
  loft(
    0x4e8595,
    [
      [-0.425, 0.117, 0.117],
      [-0.41, 0.122, 0.122],
      [-0.167, 0.154, 0.154],
      [-0.157, 0.152, 0.152],
      [-0.157, 0.144, 0.144],
      [-0.194, 0.142, 0.142, 0, 0, 0.41],
    ],
    20,
  );
  for (const [y, r] of [
    [-0.408, 0.13],
    [-0.203, 0.155],
    [-0.161, 0.16],
  ])
    strip(k, 0x2f445b, y, r, 0.01);
  strip(k, brass, -0.158, 0.163, 0.004);
  strip(k, brass, -0.393, 0.132, 0.003);
  paint(cloth, 0.1);
  strip(k, 0xfff9df, -0.192, 0.142, 0.003);
  paint(metal, 0.31);
  cord(
    iron,
    [
      [-0.162, -0.191, 0],
      [-0.146, -0.063, 0],
      [-0.068, -0.004, 0],
      [0, 0, 0],
      [0.068, -0.004, 0],
      [0.146, -0.063, 0],
      [0.162, -0.191, 0],
    ],
    0.007,
  );
  for (const s of [-1, 1]) oval(brass, s * 0.158, -0.19, 0, 0.011, 0.026, 0.024, 7);
  paint(hide, 0.5);
  cord(
    oak,
    [
      [-0.071, 0, 0],
      [0.071, 0, 0],
    ],
    0.017,
  );
  // The damp striped rag hangs over the near lip as she wipes it.
  const rag = k.bone(main);
  paint(cloth, 0.18);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.024;
    const z = 0.008 * sin(1.6 * i);
    cord(
      i % 3 ? cream : red,
      [
        [x, -0.084, z - 0.041],
        [x + 0.006, 0.003, z - 0.03],
        [x, 0.014, z + 0.015],
        [x, -0.04, z + 0.055],
      ],
      0.016,
      6,
      6,
    );
  }
  return ({ t, w, hold, reach, bow, n }) => {
    const a = working(w) * sin(2.73 * t);
    // The pail clears the wider hem on each stride.
    const hand = 0.346 + 0.034 * ease(n.speed || 0);
    hold(
      hand,
      0.81,
      -0.168,
      0.11,
      1.242 + 0.027 * cos(1.35 * t),
      -0.336,
      0,
      -0.25 * w,
      0.04 * w * a + 0.114 * (1 - w),
    );
    rag.position.set(-0.069 + 0.059 * a, -0.15, -0.123 - 0.026 * a);
    rag.rotation.y = 0.48 - 0.43 * a;
    reach(rag, 0, 0.027, 0.016, w);
    bow(0.11, 0.42, -0.11);
  };
}
function rake(k, main, { root }) {
  const { paint, cord, loft, block, oval } = k;
  paint(hide, 0.52);
  loft(
    maple,
    [
      [-1.172, 0.022, 0.022],
      [-0.97, 0.017, 0.017],
      [0.094, 0.019, 0.019],
      [0.152, 0.015, 0.015],
    ],
    9,
  );
  for (const y of [-1.1, -0.993, 0.094, 0.127]) strip(k, teal, y, 0.021, 0.013);
  const head = k.bone(main);
  block(oak, 0, 0, 0, 0.373, 0.035, 0.029);
  block(maple, 0, 0.022, 0, 0.374, 0.014, 0.03);
  for (const s of [-1, 1]) {
    cord(
      oak,
      [
        [0, 0.194, 0],
        [0.223 * s, 0.009, 0],
      ],
      0.012,
    );
    oval(brass, 0.224 * s, -0.001, -0.031, 0.009, 0.009, 0.004, 6);
  }
  paint(hide, 0.28);
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.064;
    cord(
      maple,
      [
        [x, -0.005, -0.033],
        [x, -0.057, 0.061],
        [x, -0.074, 0.13],
      ],
      (f) => 0.013 - 0.006 * f,
      6,
      4,
    );
  }
  const rakeAxis = new T.Vector3(),
    toGrip = new T.Vector3(),
    shoulder = new T.Vector3(-0.18, 1.308, -0.103);
  return ({ t, w, hold, reach, bow, n }) => {
    // Sample the field at the teeth (not the feet). A slope calls for
    // a steeper stroke downhill and a small roll across the rake head.
    const a = t * 2.69,
      yaw = 0.58,
      ray = (n.yaw || 0) - yaw,
      scale = root.scale.x;
    const x = 0.128,
      z = -0.253 - 0.015 * cos(a);
    let rise = 0,
      roll = 0;
    if (w > 0.001 && n.ground) {
      const sy = sin(n.yaw),
        cy = cos(n.yaw);
      const d = 0.595 + 0.147 * cos(a);
      const px = n.x + scale * (x * cy - z * sy + d * sin(ray)),
        pz = n.z + scale * (x * sy + z * cy - d * cos(ray));
      const offset = 0.32 * scale,
        dx = offset * cos(ray),
        dz = offset * sin(ray);
      const l = n.ground(px - dx, pz - dz),
        r = n.ground(px + dx, pz + dz);
      rise = T.MathUtils.clamp(((l + r) * 0.5 - n.y) / scale, -0.24, 0.24);
      roll = T.MathUtils.clamp((r - l) / (0.64 * scale), -0.3, 0.3);
    }
    const pitch = mix(0.74, 0.628 + 0.148 * cos(a) + 0.82 * rise, w);
    const lift = Math.max(0, -sin(a)) ** 2;
    const h =
      1.23 * cos(pitch) +
      0.13 * sin(pitch) +
      0.014 +
      0.111 * lift +
      rise +
      Math.max(0, rise) * 0.193 +
      Math.max(0, -rise) * 0.057;
    hold(0.346, 1.136, -0.217, x, h, z, pitch, mix(-0.135, yaw, w), 0, 'YXZ');
    head.position.set(0, -1.157, 0);
    head.rotation.z = (w * roll) / cos(pitch);
    bow(0.208 + 0.067 * cos(a), 0.229, 0.087);
    // Slide the lower hand up the shaft on the longest strokes.
    rakeAxis.set(0, 1, 0).applyQuaternion(main.quaternion);
    toGrip.copy(main.position).sub(shoulder);
    const p = toGrip.dot(rakeAxis);
    const span = p + Math.sqrt(Math.max(0, p * p + 0.574 ** 2 - toGrip.lengthSq()));
    reach(main, 0, -T.MathUtils.clamp(span, 0.117, 0.264), 0, w);
  };
}
function fishing(k, main, { root }) {
  const { paint, cord, loft, oval } = k;
  paint(hide, 0.4);
  loft(
    0xc77832,
    [
      [-0.229, 0.019, 0.019],
      [0.23, 0.013, 0.013],
      [0.822, 0.011, 0.011],
      [1.627, 0.004, 0.004],
    ],
    8,
  );
  strip(k, oak, -0.093, 0.021, 0.135);
  for (const y of [-0.212, 0.052, 0.611, 1.163, 1.609]) {
    const r = 0.019 - y * 0.0078;
    strip(k, red, y, r, 0.029);
    strip(k, brass, y + 0.022, r + 0.001, 0.006);
  }
  paint(metal, 0.32);
  oval(iron, -0.048, 0.056, 0.014, 0.028, 0.053, 0.053);
  oval(brass, -0.074, 0.056, 0.014, 0.008, 0.044, 0.044);
  cord(
    cream,
    [
      [-0.048, 0.076, 0.015],
      [-0.02, 0.61, 0.007],
      [-0.011, 1.631, 0],
    ],
    0.0026,
    4,
    4,
  );
  const offset = new T.Quaternion();
  const handle = k.bone(main);
  cord(
    brass,
    [
      [0, 0, 0],
      [-0.019, 0.055, 0],
      [-0.059, 0.055, 0],
    ],
    0.007,
  );
  oval(oak, -0.056, 0.055, 0, 0.023, 0.013, 0.013, 7);
  const line = k.bone(main);
  paint(cloth, 0.18);
  cord(
    cream,
    [
      [0, 0, 0],
      [0, -0.87, 0],
    ],
    0.003,
    5,
    2,
  );
  const cork = k.bone(main);
  oval(red, 0, 0, 0, 0.028, 0.052, 0.028);
  strip(k, cream, 0.017, 0.029, 0.011);
  strip(k, iron, -0.054, 0.006, 0.021);
  const tip = new T.Vector3(),
    drift = new T.Vector3(),
    down = new T.Vector3(0, -1, 0);
  return ({ t, w, hold, reach, bow, n, dt }) => {
    const a = t * 0.94,
      cast = ease(0.69 + 0.99 * sin(a)),
      pitch = mix(-0.26, -0.61 - 0.794 * cast, w);
    hold(
      0.335,
      0.924,
      -0.217,
      0.147,
      1.082 + 0.125 * cast,
      -0.281 - 0.111 * cast,
      pitch,
      0,
      -0.165 - 0.141 * w,
    );
    handle.position.set(-0.077, 0.056, 0.014);
    handle.rotation.x = (handle.rotation.x + dt * 3.03 * working(w) * (1 - 0.75 * cast)) % tau;
    // Pay out enough line for the cork to bob at lake level, then
    // let it swing as the line shortens and the pole is raised.
    line.position.set(0, 1.628, 0);
    tip.copy(line.position).applyQuaternion(main.quaternion).add(main.position);
    const water = -(n.y || 0) / root.scale.x + 0.021 + 0.016 * sin(t * 5.43);
    const payout = w * cast;
    drift.set(
      0.067 * sin(t * 2.31),
      mix(-0.87, water - tip.y, payout),
      mix(-0.119 * sin(t * 3.31) - 0.371 * w * cos(a), -0.51 + 0.034 * sin(t * 2.17), payout),
    );
    line.scale.y = drift.length() / 0.87;
    offset.copy(main.quaternion).invert();
    cork.position.copy(drift).applyQuaternion(offset).add(line.position);
    cork.quaternion.copy(offset);
    line.quaternion.setFromUnitVectors(down, drift.normalize()).premultiply(offset);
    reach(handle, -0.056, 0.055, 0, w);
    bow(0.054, -0.087 + 0.153 * cast, -0.224);
  };
}
function wicker(k) {
  const { paint, loft, cord } = k;
  paint(hide, 0.44);
  loft(
    0xc87c37,
    [
      [-0.353, 0.151, 0.125],
      [-0.34, 0.169, 0.129],
      [-0.212, 0.222, 0.162],
    ],
    18,
  );
  for (let j = 0; j < 5; j++) {
    const f = j / 4;
    cord(
      j % 2 ? 0xe5a144 : 0xffbf69,
      ring((a) => [
        (0.166 + f * 0.056) * sin(a),
        -0.342 + 0.13 * f + 0.005 * sin(10 * a + j * PI),
        (0.127 + f * 0.035) * cos(a),
      ]),
      0.01,
      5,
      29,
    );
  }
  for (let j = 0; j < 14; j++) {
    const a = (tau * j) / 14;
    cord(
      oak,
      [
        [0.165 * sin(a), -0.335, 0.132 * cos(a)],
        [0.22 * sin(a), -0.215, 0.164 * cos(a)],
      ],
      0.007,
      4,
      2,
    );
  }
  cord(
    maple,
    [
      [-0.215, -0.22, 0],
      [-0.176, -0.068, 0],
      [-0.089, -0.012, 0],
      [0, 0, 0],
      [0.089, -0.012, 0],
      [0.176, -0.068, 0],
      [0.215, -0.22, 0],
    ],
    0.014,
    7,
    19,
  );
}
function flower(k, x, y, z, c, r) {
  const { cord, sheet, oval } = k;
  cord(
    0x376927,
    [
      [x * 0.72, y - 0.134, z * 0.57],
      [x, y, z],
    ],
    0.004,
    4,
    2,
  );
  for (let j = 0; j < 7; j++) {
    const a = (tau * j) / 7;
    sheet(
      3,
      2,
      (u, v) => {
        const h = (0.17 + 0.82 * u) * r,
          d = (v - 0.5) * r * (0.16 + 0.74 * sin(2.75 * u));
        const l = h * cos(a) - d * sin(a),
          b = h * sin(a) + d * cos(a);
        return [x + l, y + b * 0.76 + r * 0.21 * u, z + b * 0.65 - r * 0.21 * u, c, 0.74 + u * 0.44];
      },
      true,
    );
  }
  oval(0xffac19, x, y + 0.005, z - 0.006, 0.014, 0.011, 0.011, 6);
}
function bouquet(k, main) {
  wicker(k);
  k.paint(cloth, 0.19);
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4,
      r = Math.sqrt((i + 0.2) / 19);
    const x = 0.218 * r * sin(a),
      z = 0.155 * r * cos(a),
      y = -0.12 - 0.065 * r + 0.037 * sin(i * 2.862);
    k.cord(
      i % 2 ? 0x5f9629 : 0x37703b,
      [
        [x * 0.715, -0.231, z * 0.67],
        [x * 1.28, y + 0.013, z * 1.29],
      ],
      (f) => 0.021 * sin(f * PI) + 0.002,
      5,
      4,
    );
    flower(
      k,
      x,
      y,
      z,
      [0xff4c3d, 0xffeac8, 0x7f80ff, 0xf694ca, 0xffba2d][i % 5],
      0.042 + 0.013 * cos(i * 2.1),
    );
  }
  const stem = k.bone(main);
  flower(k, 0, 0.081, 0, 0x6a8bff, 0.057);
  return ({ t, w, hold, reach, bow }) => {
    const lift = working(w) * ease(0.36 + 0.84 * sin(t * 1.38));
    hold(0.429, 0.894, -0.151, 0.144, 1.192, -0.337, 0, -0.156 * w, 0.025);
    stem.position.set(-0.133 - 0.138 * lift, -0.152 + 0.375 * lift, -0.065 + 0.12 * lift);
    stem.rotation.z = 0.29 * lift;
    reach(stem, 0, 0, 0, w);
    bow(0.08, 0.376 - 0.219 * lift, 0.079 + 0.171 * lift);
  };
}

function axe(k, main) {
  const { paint, loft, cord, block, oval } = k;
  paint(hide, 0.61);
  loft(
    0xc17535,
    [
      [-0.321, 0.029, 0.022, 0, -0.043],
      [-0.309, 0.032, 0.023, 0, -0.04],
      [-0.22, 0.021, 0.018, 0, -0.012],
      [0.032, 0.019, 0.017],
      [0.223, 0.02, 0.018],
      [0.382, 0.023, 0.02],
    ],
    10,
    0.83,
  );
  for (let i = 0; i < 8; i++) strip(k, i % 2 ? 0x6a361e : 0x8c4721, -0.067 + 0.018 * i, 0.021, 0.008);
  strip(k, red, 0.24, 0.024, 0.025);
  strip(k, brass, 0.22, 0.025, 0.004);
  // A flared beard, hardened edge and dark forged eye.
  paint(metal, 0.44);
  block(0x4c4d50, -0.011, 0.315, 0, 0.063, 0.052, 0.033);
  loft(
    0x768192,
    [
      [0.212, 0.013, 0.008, 0, 0.159],
      [0.26, 0.071, 0.018, 0, 0.097],
      [0.293, 0.088, 0.026, 0, 0.086],
      [0.357, 0.081, 0.021, 0, 0.083],
      [0.391, 0.024, 0.011, 0, 0.131],
    ],
    12,
    0.43,
  );
  loft(
    0xd5e8e5,
    [
      [0.212, 0.009, 0.004, 0, 0.167],
      [0.256, 0.024, 0.009, 0, 0.165],
      [0.318, 0.022, 0.01, 0, 0.166],
      [0.369, 0.02, 0.008, 0, 0.156],
      [0.398, 0.009, 0.006, 0, 0.147],
    ],
    10,
    0.45,
  );
  for (const s of [-1, 1]) oval(brass, 0, 0.313, s * 0.032, 0.012, 0.012, 0.005, 7);
  const stone = k.bone(main);
  paint(hide, 0.42);
  block(0x473c39, 0, 0, 0, 0.018, 0.053, 0.025);
  cord(
    0x928c82,
    [
      [-0.019, -0.044, 0],
      [-0.02, 0.044, 0],
    ],
    0.012,
  );
  return ({ t, w, hold, reach, bow }) => {
    const a = t * 3.3;
    hold(
      0.367,
      0.828,
      -0.136,
      0.199,
      1.081,
      -0.321,
      -0.208 + 0.124 * w,
      0,
      mix(-0.251, 1.35 + 0.13 * sin(0.5 * a), w),
    );
    stone.position.set(0.201, 0.299 + 0.052 * sin(a), 0.013 + 0.012 * cos(a));
    stone.scale.setScalar(0.001 + 0.999 * working(w));
    reach(stone, 0.018, 0, 0, w);
    bow(0.1, 0.295 + 0.046 * cos(a), 0.138);
  };
}
function bread(k, main) {
  const { paint, loft, cord, oval, block } = k;
  paint(hide, 0.4);
  loft(
    oak,
    [
      [0.009, 0.219, 0.124, 0, -0.084],
      [0.026, 0.229, 0.132, 0, -0.084],
      [0.072, 0.247, 0.137, 0, -0.084],
    ],
    18,
    0.52,
  );
  loft(
    maple,
    [
      [0.058, 0.249, 0.139, 0, -0.084],
      [0.072, 0.25, 0.138, 0, -0.084],
    ],
    18,
    0.52,
  );
  block(oak, 0, 0.007, 0, 0.083, 0.014, 0.042);
  paint(cloth, 0.36);
  loft(
    cream,
    [
      [0.059, 0.241, 0.135, 0, -0.084],
      [0.086, 0.253, 0.149, 0, -0.084],
      [0.092, 0.228, 0.139, 0, -0.084],
    ],
    24,
    0.58,
    0.019,
  );
  for (let i = 0; i < 9; i++) {
    const x = -0.279 + 0.022 * i;
    const f = 0.006 * sin(i * 1.88);
    cord(
      i % 5 === 1 ? red : cream,
      [
        [x, 0.091, -0.1],
        [x, 0.09, -0.149],
        [x, 0.052, f - 0.154],
        [x, -0.03 + f, -0.155],
      ],
      0.014,
      6,
      6,
    );
  }
  for (const x of [-0.217, -0.017]) {
    oval(0xd47b27, x, 0.122, 0.05, 0.091, 0.063, 0.074, 12);
    for (let i = -1; i <= 1; i++)
      cord(
        0xffd881,
        [
          [x + 0.028 * i - 0.013, 0.163, 0.002],
          [x + 0.021 * i, 0.184 - 0.003 * i * i, 0.043],
          [x + 0.025 * i + 0.015, 0.159, 0.101],
        ],
        0.006,
      );
  }
  const loaf = k.bone(main);
  paint(hide, 0.24);
  for (const x of [-0.176, 0.176]) oval(0xd58427, x, 0, 0, 0.025, 0.029, 0.032, 8);
  for (let j = 0; j < 3; j++) {
    const path = [];
    for (let i = 0; i <= 23; i++) {
      const a = i * 0.463 + (tau * j) / 3,
        m = ease(Math.min(i, 23 - i) / 3);
      path.push([0.377 * (i / 23 - 0.5), m * 0.021 * cos(a), m * 0.037 * sin(a)]);
    }
    cord(
      [0xea8c32, 0xffb444, 0xd77526][j],
      path,
      (f) => 0.011 + 0.024 * Math.pow(Math.sin(PI * f), 0.48),
      8,
      28,
    );
  }
  paint(cloth, 0.08);
  for (let i = 3; i < 21; i += 2) {
    const a = i * 0.463,
      f = i / 23;
    const r = 0.011 + 0.024 * Math.pow(sin(PI * f), 0.48);
    oval(
      cream,
      0.377 * (f - 0.5),
      0.021 * cos(a) + 0.71 * r,
      0.037 * sin(a) - 0.683 * r,
      0.005,
      0.004,
      0.0035,
      5,
    );
  }
  return ({ t, w, hold, reach, bow }) => {
    const a = ease(0.38 + 0.775 * sin(t * 1.88)) * working(w);
    hold(0.259, 0.918, -0.296, 0.121, 1.01, -0.358, -0.033, 0, 0.006);
    loaf.position.set(-0.075 - 0.096 * a, 0.144 + 0.214 * a, -0.058 + 0.054 * a);
    loaf.rotation.set(0.15 * a, 0.26 * a, -0.17 * a);
    reach(loaf, -0.113, -0.053, 0, w);
    bow(0.086, 0.34 - 0.238 * a, 0.05 + 0.131 * a);
  };
}
function letters(k, main, { torso, pelvis }) {
  const { paint, select, bone, cord, block, oval } = k;
  select(torso);
  paint(hide, 0.34);
  cord(
    0x643320,
    [
      [0.222, 0.021, -0.031],
      [0.085, 0.165, -0.146],
      [-0.094, 0.338, -0.13],
      [-0.139, 0.447, -0.028],
      [-0.113, 0.379, 0.104],
      [0.112, 0.123, 0.124],
      [0.223, 0.026, 0.063],
    ],
    0.023,
    7,
    22,
  );
  block(brass, -0.056, 0.296, -0.156, 0.018, 0.018, 0.008);
  select(pelvis);
  block(0x512c25, 0.212, -0.045, 0.017, 0.069, 0.129, 0.151);
  block(0xa74920, 0.267, -0.043, 0.017, 0.028, 0.12, 0.147);
  block(0x834025, 0.271, 0.014, 0.017, 0.038, 0.073, 0.154);
  for (const z of [-0.06, 0.106]) {
    block(0x4d3024, 0.304, -0.023, z, 0.009, 0.087, 0.022);
    block(brass, 0.313, -0.063, z, 0.008, 0.022, 0.022);
    oval(iron, 0.321, -0.061, z, 0.003, 0.009, 0.01, 5);
  }
  function envelope(x, y, z, c) {
    paint(cloth, 0.27);
    block(c, x, y, z, 0.098, 0.065, 0.005);
    for (const s of [-1, 1])
      cord(
        0xc89967,
        [
          [x + s * 0.094, y + 0.057, z - 0.006],
          [x, y - 0.01, z - 0.006],
        ],
        0.002,
        4,
        2,
      );
    oval(red, x, y - 0.009, z - 0.006, 0.017, 0.017, 0.005, 8);
    oval(brass, x, y - 0.009, z - 0.012, 0.007, 0.008, 0.002, 6);
  }
  select(main);
  for (let i = 0; i < 4; i++)
    envelope(-0.067 - i * 0.004, 0.043 + i * 0.008, i * -0.012, i % 2 ? 0xffe6a5 : 0xf8d28c);
  const first = bone(main);
  envelope(0, 0, 0, cream);
  // A sender drew the cottage instead of writing a street address.
  cord(
    oak,
    [
      [-0.063, 0.012, 0.006],
      [-0.063, 0.037, 0.006],
      [-0.042, 0.05, 0.006],
      [-0.021, 0.037, 0.006],
      [-0.021, 0.012, 0.006],
      [-0.062, 0.012, 0.006],
    ],
    0.002,
    4,
    13,
  );
  block(oak, -0.043, 0.021, 0.006, 0.006, 0.009, 0.002);
  for (const row of [0.016, -0.002, -0.02])
    cord(
      0x826047,
      [
        [0.003, row, 0.006],
        [0.025, row + 0.002, 0.006],
        [0.069, row, 0.006],
      ],
      0.0015,
      4,
      4,
    );
  return ({ t, w, hold, reach, bow }) => {
    const a = working(w) * ease(0.43 + 0.77 * sin(t * 1.7));
    hold(0.358, 0.926, -0.267, 0.128, 1.051, -0.319, 0.11 * w, 0.59 * (1 - w), -0.078 + 0.072 * w);
    first.position.set(-0.08 - 0.151 * a, 0.089 + 0.224 * a, -0.061 + 0.031 * a);
    first.rotation.set(0.256 * a, 0.195 * a, 0.237 * a);
    reach(first, -0.078, -0.042, 0.001, w);
    bow(0.064, 0.391 - 0.232 * a, 0.043 + 0.189 * a);
  };
}

// Bind all the props to the existing skinned character. A grip is the origin
// of the primary bone. The other hand follows a point on an articulated child.
const jobs = [bucket, rake, fishing, bouquet, axe, bread, letters];
export function createVillagerTools(id, kit, bones) {
  const { base, pelvis, torso, head } = bones;
  const main = kit.bone(base);
  const animate = jobs[id](kit, main, bones);
  const point = new T.Vector3();
  const pose = {
    n: null,
    dt: 0,
    t: 0,
    w: 0,
    sway: 0,
    lift: 0,
    weight: 0,
    hold(x, y, z, a, b, c, rx, ry, rz, order = 'XYZ') {
      const { w, sway, lift } = pose;
      main.position.set(mix(x, a, w), mix(y, b, w) + lift, mix(z, c, w) + sway);
      main.rotation.set(rx + 0.53 * sway, ry, rz + 0.27 * sway, order);
    },
    reach(part, x, y, z, weight) {
      point.set(x, y, z);
      for (let bone = part; bone !== base; bone = bone.parent)
        point.multiply(bone.scale).applyQuaternion(bone.quaternion).add(bone.position);
      pose.weight = ease(weight / 0.66);
    },
    bow(body, chin, yaw) {
      const { w } = pose;
      torso.rotation.x -= body * w;
      head.rotation.x -= chin * w;
      head.rotation.y += yaw * w;
    },
  };
  return (dt, n, ik) => {
    pose.n = n;
    pose.dt = dt;
    pose.t = n.time;
    pose.w = Math.min(n.work || 0, 1 - (n.talk || 0), 1 - (n.wave || 0));
    pose.sway = (0.39 * pelvis.rotation.y + 0.012 * (n.speed || 0) * sin(5.5 * n.time)) * (1 - pose.w);
    pose.lift = (1 - pose.w) * (0.015 * sin(2 * n.time) + 0.76 * (pelvis.position.y - 0.924));
    animate(pose);
    const out = id === 0 ? mix(0.27, 0.69, pose.w) : id === 1 ? mix(0.38, 0.62, pose.w) : 0.71;
    ik(1, main.position.x, main.position.y, main.position.z, 1, 0, out);
    if (pose.weight > 0.00001) ik(0, point.x, point.y, point.z, pose.weight);
  };
}
