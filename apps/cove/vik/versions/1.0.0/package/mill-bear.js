import {
  hide,
  metal,
  iris,
  glow,
  sides,
  gold,
  bronze,
  cream,
  ivory,
  ink,
  jewel,
  arc,
  spike,
  facets,
} from './keeper-art.js';
const { PI, sin, cos, max } = Math;
const stone = 0x53697b,
  dark = 0x253751,
  blue = 0x476485,
  slate = 0x829eae,
  foam = 0xd9f8ef,
  teal = 0x117f86,
  verdigris = 0x25aba8,
  clay = 0x704035,
  water = 0x75eaff,
  amber = 0xff5b14;

// Front and back hoops hold a row of buckets around the mill. The small
// triangular teeth keep the turning silhouette clear even at arena distance.
function waterwheel(k, body) {
  const { bone, select, paint, cord, block, oval } = k;
  select(body);
  paint(metal, 1);
  for (const s of sides) {
    cord(
      bronze,
      [
        [s * 0.91, 0.21, -0.26],
        [s * 0.78, 0.94, 0.07],
        [s * 0.23, 1.23, 0.2],
      ],
      0.14,
      8,
      5,
    );
    cord(
      gold,
      [
        [s * 0.89, 0.25, -0.39],
        [s * 0.76, 0.92, -0.06],
        [s * 0.21, 1.24, 0.07],
      ],
      0.037,
      6,
      5,
    );
  }
  const wheel = bone(body, 0, 1.17, 0.26);
  paint(metal, 0.99);
  for (const side of sides) {
    arc(k, clay, 0, 0, side * 0.177, 1.188, 1.188, 0.111, 40);
    arc(k, gold, 0, 0, side * 0.257, 1.244, 1.244, 0.042, 40);
    arc(k, gold, 0, 0, side * 0.247, 1.104, 1.104, 0.032, 40);
    paint(glow, 0.23);
    arc(k, water, 0, 0, side * 0.199, 0.923, 0.923, 0.041, 38);
    paint(metal, 0.9);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      x = cos(a),
      y = sin(a);
    const bucket = bone(wheel, x * 1.177, y * 1.177, 0);
    paint(metal, 0.75);
    block(i % 2 ? teal : blue, 0, 0.04, 0, 0.102, 0.17, 0.215);
    block(gold, 0, 0.16, 0, 0.105, 0.041, 0.246);
    oval(cream, 0, 0.01, -0.29, 0.042, 0.042, 0.032, 6);
    if (i % 2 === 0) {
      block(bronze, 0, -0.473, 0, 0.071, 0.542, 0.074);
      block(gold, 0, -0.473, -0.066, 0.033, 0.49, 0.019);
      oval(bronze, 0, -0.27, 0, 0.122, 0.17, 0.132, 7);
      paint(glow, 0.24);
      jewel(k, cream, 0, -0.268, -0.149, 0.067, 0.132, 0.025);
    }
    // Rotate in animate, after all bind matrices have been established.
    bucket.angle = a - PI / 2;
  }
  select(wheel);
  paint(metal, 0.8);
  oval(bronze, 0, 0, 0, 0.34, 0.34, 0.37);
  arc(k, gold, 0, 0, 0.353, 0.22, 0.22, 0.056, 18);
  paint(glow, 0.2);
  oval(water, 0, 0, 0.353, 0.19, 0.19, 0.065);
  let spin = 0;
  return ({ live, storm, light, rush, cast }, dt) => {
    spin = (spin + dt * live * (0.53 + storm * 1.4 + light * 3 + cast * 3.3 + rush * 6)) % (2 * PI);
    wheel.rotation.z = spin;
    for (const bucket of wheel.children) bucket.rotation.z = bucket.angle;
  };
}

function mask(k, body) {
  const { bone, select, loft, paint, block, oval, cord } = k;
  const head = bone(body, 0, 0.38, -1.16);
  paint(hide, 1);
  loft(
    stone,
    [
      [-0.54, 0.37, 0.33, -0.015],
      [-0.36, 0.633, 0.54, -0.04],
      [0.04, 0.76, 0.616, -0.016],
      [0.411, 0.66, 0.5],
      [0.617, 0.423, 0.41, 0.076],
      [0.677, 0.31, 0.27, 0.12],
    ],
    14,
    0.71,
    0.015,
  );
  paint(metal, 0.84);
  for (const s of sides) {
    // Round ears are disks of basalt in a thick hammered brass setting.
    oval(dark, s * 0.593, 0.515, 0.035, 0.298, 0.288, 0.157, 12);
    arc(k, bronze, s * 0.595, 0.515, -0.091, 0.191, 0.197, 0.055, 16);
    arc(k, gold, s * 0.595, 0.515, -0.147, 0.197, 0.2, 0.022, 16);
    oval(ink, s * 0.595, 0.515, -0.124, 0.164, 0.166, 0.063, 10);
    paint(glow, 0.17);
    arc(k, teal, s * 0.595, 0.515, -0.191, 0.092, 0.094, 0.02, 12);
    paint(hide, 1);
    for (let i = 0; i < 3; i++) {
      const x = 0.616 + i * 0.051,
        y = 0.215 - 0.22 * i,
        z = 0.083 - 0.141 * i;
      loft(
        [blue, slate, dark][i],
        [
          [y - 0.511, 0.004, 0.006, z + 0.15, (x + 0.18 - i * 0.046) * s],
          [y - 0.18, 0.203, 0.317, z + 0.075, x * s, 0.81],
          [y + 0.059, 0.213, 0.279, z, x * s],
          [y + 0.252, 0.053, 0.107, z - 0.04, (x - 0.147) * s],
        ],
        8,
        0.74,
      );
    }
    paint(metal, 0.65);
    // Clockwise enamel insets on the cheek plates.
    facets(
      k,
      s,
      [
        [0.286, -0.023, -0.578],
        [0.592, 0.124, -0.513],
        [0.834, 0.016, -0.345],
        [0.768, -0.249, -0.376],
        [0.492, -0.441, -0.517],
      ],
      [0.637, -0.161, -0.591],
      teal,
      bronze,
    );
    paint(glow, 0.2);
    cord(
      water,
      [
        [s * 0.46, -0.076, -0.63],
        [s * 0.592, -0.13, -0.603],
        [s * 0.697, -0.052, -0.543],
      ],
      0.029,
      5,
      5,
    );
    paint(hide, 0.7);
    oval(ink, s * 0.352, 0.097, -0.557, 0.264, 0.173, 0.098);
    paint(iris, 0.31);
    oval(amber, s * 0.346, 0.089, -0.642, 0.145, 0.082, 0.047);
    oval(cream, s * 0.331, 0.092, -0.68, 0.102, 0.052, 0.023);
    oval(ivory, s * 0.315, 0.107, -0.702, 0.033, 0.025, 0.009, 6);
    // Heavy downward scowl. Each arch has a ledge and sunken eyebrow.
    paint(hide, 0.82);
    cord(
      dark,
      [
        [s * 0.088, 0.141, -0.653],
        [s * 0.328, 0.226, -0.616],
        [s * 0.532, 0.323, -0.526],
        [s * 0.75, 0.364, -0.278],
      ],
      (t) => 0.092 + 0.05 * sin(t * PI),
      7,
      6,
    );
    paint(metal, 0.64);
    cord(
      gold,
      [
        [s * 0.097, 0.148, -0.765],
        [s * 0.39, 0.264, -0.744],
        [s * 0.636, 0.35, -0.577],
        [s * 0.765, 0.449, -0.333],
      ],
      (t) => 0.049 - 0.03 * t,
      6,
      6,
    );
    cord(
      bronze,
      [
        [s * 0.102, 0.45, -0.557],
        [s * 0.322, 0.502, -0.49],
        [s * 0.525, 0.484, -0.33],
      ],
      0.064,
      6,
      4,
    );
    paint(glow, 0.33);
    jewel(k, water, s * 0.285, 0.41, -0.627, 0.034, 0.061, 0.046);
  }
  select(head);
  paint(metal, 0.88);
  jewel(k, bronze, 0, 0.406, -0.541, 0.237, 0.338, 0.117);
  jewel(k, gold, 0, 0.427, -0.616, 0.182, 0.27, 0.103);
  paint(glow, 0.43);
  jewel(k, water, 0, 0.416, -0.71, 0.099, 0.174, 0.049);
  paint(hide, 0.84);
  // Deep mouth cavity behind mobile lower jaw and four polished tusks.
  block(ink, 0, -0.337, -0.631, 0.32, 0.183, 0.147, 0.51);
  loft(
    slate,
    [
      [-0.217, 0.277, 0.192, -0.729],
      [-0.15, 0.369, 0.286, -0.708],
      [0.008, 0.323, 0.269, -0.694],
      [0.149, 0.137, 0.155, -0.541],
    ],
    12,
    0.68,
  );
  for (const s of sides) {
    oval(foam, s * 0.137, -0.146, -0.911, 0.179, 0.116, 0.102);
    spike(k, ivory, [s * 0.265, -0.183, -0.884], [s * 0.256, -0.48, -0.952], 0.077);
  }
  loft(
    ink,
    [
      [-0.111, 0.078, 0.04, -1.004],
      [-0.039, 0.189, 0.093, -0.994],
      [0.045, 0.216, 0.128, -0.945],
      [0.099, 0.151, 0.093, -0.918],
    ],
    10,
    0.56,
  );
  paint(iris, 0.21);
  for (const s of sides) oval(blue, s * 0.084, 0.025, -1.069, 0.038, 0.017, 0.013, 6);
  const jaw = bone(head, 0, -0.296, -0.44);
  paint(hide, 0.91);
  loft(
    dark,
    [
      [-0.276, 0.176, 0.199, -0.21],
      [-0.179, 0.329, 0.314, -0.179],
      [-0.044, 0.346, 0.323, -0.185],
      [0.005, 0.296, 0.269, -0.218],
    ],
    12,
    0.72,
  );
  oval(0x922637, 0, -0.011, -0.206, 0.244, 0.035, 0.221);
  for (const s of sides) spike(k, ivory, [s * 0.15, -0.053, -0.421], [s * 0.136, 0.067, -0.463], 0.042);
  paint(metal, 0.53);
  cord(
    gold,
    [
      [-0.243, -0.13, -0.453],
      [0, -0.154, -0.512],
      [0.243, -0.13, -0.453],
    ],
    0.035,
    6,
    5,
  );
  return ({ time, live, sleep, death, roar, recoil, cast, prep, leap, slam, breath, rush }, tilt) => {
    head.position.y = 0.38 - 0.33 * sleep - 0.099 * prep + 0.08 * roar + 0.04 * breath;
    head.rotation.set(
      -0.19 * sleep - 0.46 * tilt - 0.18 * cast + 0.21 * roar + 0.16 * recoil - 0.408 * death - 0.16 * rush,
      0.056 * live * sin(time * 1.29),
      0.033 * breath + 0.14 * recoil,
    );
    jaw.rotation.x =
      -0.07 -
      0.05 * breath -
      0.632 * roar -
      0.37 * cast -
      0.176 * prep -
      0.441 * leap -
      0.144 * recoil -
      0.093 * slam;
  };
}

function limb(k, rig, s, front) {
  const { bone, paint, loft, oval, block, cord } = k;
  const x = s * (front ? 0.927 : 0.766),
    z = front ? -0.689 : 0.84;
  // Independent planting space keeps the soles stationary as the shoulders
  // rise, then rolls the elbow forward into the impact.
  const shoulder = bone(rig, x, 1.43, z),
    a = front ? 1 : 0.827;
  paint(hide, 1);
  loft(
    dark,
    [
      [-0.672, 0.26 * a, 0.279 * a, 0.068],
      [-0.292, 0.423 * a, 0.37 * a, 0.093],
      [-0.085, 0.512 * a, 0.449 * a],
      [0.339, 0.484 * a, 0.417 * a],
      [0.636, 0.31 * a, 0.298 * a],
      [0.736, 0.126, 0.124],
    ],
    10,
    0.7,
  );
  paint(metal, 0.82);
  if (front) {
    loft(
      stone,
      [
        [-0.07, 0.46, 0.383],
        [0.073, 0.589, 0.511],
        [0.44, 0.574, 0.538],
        [0.702, 0.486, 0.4],
        [0.835, 0.211, 0.152],
      ],
      10,
      0.63,
    );
    loft(
      gold,
      [
        [0.021, 0.571, 0.487],
        [0.078, 0.61, 0.539],
        [0.127, 0.611, 0.542],
      ],
      10,
      0.63,
    );
    jewel(k, bronze, 0, 0.36, -0.512, 0.309, 0.346, 0.117);
    jewel(k, teal, 0, 0.36, -0.584, 0.237, 0.288, 0.087);
    paint(glow, 0.26);
    jewel(k, water, 0, 0.36, -0.648, 0.129, 0.174, 0.061);
    for (let i = 0; i < 3; i++) {
      const y = 0.56 + 0.066 * i,
        ox = 0.069 + i * 0.151;
      loft(
        i % 2 ? water : teal,
        [
          [y, 0.152, 0.182, 0.112, s * ox],
          [y + 0.211, 0.135, 0.198, 0.139, s * (ox + 0.069)],
          [y + 0.485 - i * 0.086, 0.001, 0.001, 0.215, s * (ox + 0.264)],
        ],
        5,
      );
    }
  } else {
    oval(stone, 0, 0.16, 0.031, 0.45, 0.492, 0.512);
  }
  const wrist = bone(shoulder, 0, -0.576, 0.102);
  paint(hide, 0.94);
  loft(
    blue,
    [
      [-0.593, 0.318 * a, 0.34 * a, -0.089],
      [-0.442, 0.39 * a, 0.373 * a, -0.092],
      [-0.111, 0.425 * a, 0.406 * a],
      [0.049, 0.327 * a, 0.318 * a],
      [0.193, 0.142, 0.188, 0.024],
    ],
    10,
    0.56,
  );
  paint(metal, 0.82);
  for (const y of [-0.118, -0.376]) block(bronze, 0, y, 0.222 * y, 0.406 * a, 0.058, 0.408 * a);
  block(gold, 0, -0.374, -0.08, 0.412 * a, 0.027, 0.41 * a);
  paint(glow, 0.39);
  block(teal, 0, -0.237, -0.047, 0.418 * a, 0.044, 0.402 * a);
  const palm = bone(wrist, 0, -0.594, -0.156);
  paint(hide, 0.91);
  loft(
    stone,
    [
      [-0.258, 0.401 * a, 0.421 * a, -0.075],
      [-0.167, 0.478 * a, 0.493 * a, -0.104],
      [0.059, 0.391 * a, 0.411 * a, -0.073],
      [0.142, 0.212, 0.262, -0.02],
    ],
    12,
    0.67,
  );
  for (let i = -1; i < 2; i++) {
    const dx = 0.25 * i * a,
      toe = -(0.58 - 0.066 * i * i) * a;
    oval(slate, dx, -0.119, toe + 0.127, 0.157 * a, 0.149, 0.19, 8);
    cord(
      cream,
      [
        [dx, -0.103, toe],
        [dx, -0.158, toe - 0.135],
        [dx, -0.249, toe - 0.176],
      ],
      (t) => 0.079 * a * (1 - t) + 0.005,
      6,
      3,
    );
  }
  return ({ sleep, cast, prep, leap, slam, pace, gait, breath }, rise, tilt) => {
    const phase = gait + (front === s > 0 ? PI : 0),
      swing = sin(phase) * pace;
    const drop = rise - 1.66 - z * tilt;
    const crouch = 0.52 * sleep + 0.403 * slam + 0.32 * prep + 0.24 * cast;
    const lift = 0.288 * max(0, cos(phase)) * pace + 0.544 * leap + (front ? 0.096 * cast : 0);
    const extension = 0.39 * leap * (front ? 1 : -1);
    shoulder.position.set(x, 1.43 + drop, z + 0.056 * breath);
    shoulder.rotation.x = 0.284 * swing - 0.384 * crouch + extension;
    wrist.rotation.x = 0.64 * crouch + 0.137 * swing;
    palm.rotation.x = -shoulder.rotation.x - wrist.rotation.x;
    // Compute the target ankle offset along the pitched forearm.
    const u = shoulder.rotation.x,
      v = -palm.rotation.x;
    wrist.position.y = (-1.17 - drop + lift + 0.594 * cos(v) + 0.102 * sin(u) - 0.156 * sin(v)) / cos(u);
  };
}

export function millBear(k, rig) {
  const { bone, paint, loft, oval, cord } = k;
  const body = bone(rig, 0, 1.66, 0);
  paint(hide, 1.1);
  loft(
    dark,
    [
      [-0.937, 0.46, 0.711, 0.232],
      [-0.692, 0.754, 1.204, 0.102],
      [-0.23, 0.98, 1.454, 0.067],
      [0.233, 1.044, 1.364, -0.123],
      [0.628, 0.961, 1.078, -0.215],
      [0.919, 0.704, 0.767, -0.183],
      [1.031, 0.462, 0.498, -0.171],
    ],
    16,
    0.79,
    0.019,
  );
  oval(stone, 0, -0.114, 1.263, 0.717, 0.729, 0.493, 12);
  // A cistern suspended behind the mill, visible as the bear charges past.
  paint(metal, 0.78);
  loft(
    bronze,
    [
      [0.221, 0.402, 0.402, 1.06],
      [0.453, 0.637, 0.538, 1.066],
      [0.549, 0.61, 0.49, 1.066],
    ],
    14,
  );
  paint(glow, 0.49);
  loft(
    teal,
    [
      [0.526, 0.577, 0.461, 1.066],
      [0.818, 0.547, 0.444, 1.066],
      [0.969, 0.498, 0.391, 1.066],
    ],
    14,
  );
  paint(metal, 0.66);
  loft(
    gold,
    [
      [0.932, 0.531, 0.446, 1.066],
      [1.031, 0.55, 0.466, 1.066],
    ],
    14,
  );
  loft(
    blue,
    [
      [1.028, 0.534, 0.411, 1.066],
      [1.21, 0.339, 0.262, 1.066],
      [1.274, 0.208, 0.156, 1.066],
    ],
    14,
  );
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    cord(
      gold,
      [
        [0.571 * cos(a), 0.501, 1.066 + 0.469 * sin(a)],
        [0.519 * cos(a), 0.968, 1.066 + 0.422 * sin(a)],
      ],
      0.033,
      5,
      3,
    );
  }
  oval(slate, 0, 0.013, 1.73, 0.239, 0.242, 0.228);
  paint(metal, 0.9);
  for (const s of sides) {
    cord(
      bronze,
      [
        [0, -0.708, -1.12],
        [s * 0.747, -0.339, -1.06],
        [s * 0.968, 0.387, -0.501],
        [s * 0.709, 0.818, -0.03],
      ],
      0.137,
      7,
      8,
    );
    cord(
      gold,
      [
        [0, -0.726, -1.244],
        [s * 0.827, -0.349, -1.133],
        [s * 1.013, 0.413, -0.636],
        [s * 0.826, 0.807, -0.1],
      ],
      0.056,
      6,
      8,
    );
    for (let i = 0; i < 3; i++) {
      const z = 0.118 + i * 0.366;
      loft(
        i % 2 ? teal : stone,
        [
          [-0.43, 0.157, 0.212, z, s * 0.825],
          [0.158, 0.243, 0.368, z, s * 0.877],
          [0.66 - 0.118 * i, 0.167, 0.276, z, s * 0.646],
        ],
        9,
        0.73,
      );
    }
  }
  jewel(k, bronze, 0, -0.614, -1.169, 0.333, 0.388, 0.145);
  paint(glow, 0.31);
  jewel(k, water, 0, -0.614, -1.277, 0.192, 0.272, 0.088);
  const face = mask(k, body),
    wheel = waterwheel(k, body),
    legs = [];
  for (const s of sides) for (const front of [true, false]) legs.push(limb(k, rig, s, front));
  return (pose, dt) => {
    const { sleep, breath, roar, cast, prep, leap, slam, recoil, death, pace, gait, rush } = pose;
    const rise =
      1.66 -
      0.34 * sleep -
      0.206 * cast -
      0.157 * prep +
      0.233 * leap -
      0.212 * slam +
      0.044 * roar +
      0.026 * breath +
      0.034 * cos(gait * 2) * pace -
      0.343 * death;
    const tilt =
      -0.077 * sleep +
      0.145 * roar +
      0.175 * recoil -
      0.158 * cast -
      0.114 * prep +
      0.11 * leap -
      0.164 * slam -
      0.218 * rush;
    body.position.y = rise;
    body.rotation.set(tilt, 0.055 * sin(gait) * pace, 0.037 * cos(gait) * pace + 0.072 * recoil);
    face(pose, tilt);
    wheel(pose, dt);
    for (const plant of legs) plant(pose, rise, tilt);
  };
}
