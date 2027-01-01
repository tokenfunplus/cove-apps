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
} from './keeper-art.js';
const { PI, sin, cos, max } = Math;
const ocean = 0x152752,
  blue = 0x195494,
  sea = 0x129bac,
  night = 0x292150,
  opal = 0xa1f9ff,
  shell = 0xffd286,
  coral = 0xf7653d,
  stone = 0xaea8cc,
  plum = 0x742759;

// Leaded glass sits slightly below the raised mullions. The tower footprint
// is a rounded square, so it nests into the broader spiral carapace.
function belfry(k, parent, x, y, z, scale, top) {
  const { bone, paint, block, cord, loft, oval } = k;
  const tower = bone(parent, x, y, z);
  paint(metal, 0.74);
  block(bronze, 0, 0.114, 0, 0.317, 0.152, 0.304);
  block(shell, 0, 0.24, 0, 0.344, 0.046, 0.326);
  block(ocean, 0, 0.683, 0, 0.285, 0.455, 0.263);
  for (const s of sides) {
    block(gold, s * 0.226, 0.663, -0.231, 0.054, 0.403, 0.062);
    block(cream, s * 0.227, 0.663, -0.258, 0.026, 0.397, 0.046);
    block(blue, s * 0.29, 0.642, 0.034, 0.021, 0.328, 0.13);
    paint(glow, 0.21);
    jewel(k, opal, s * 0.321, 0.642, 0.034, 0.025, 0.287, 0.116);
    paint(metal, 0.63);
    block(gold, s * 0.225, 1.061, -0.206, 0.087, 0.061, 0.093);
  }
  paint(glow, 0.22);
  loft(
    opal,
    [
      [0.396, 0.142, 0.052, -0.257],
      [0.771, 0.142, 0.052, -0.257],
      [0.96, 0.03, 0.05, -0.257],
    ],
    6,
    0.33,
  );
  paint(metal, 0.48);
  cord(
    gold,
    [
      [-0.177, 0.744, -0.337],
      [-0.123, 0.926, -0.338],
      [0, 1.04, -0.333],
      [0.123, 0.926, -0.338],
      [0.177, 0.744, -0.337],
    ],
    0.034,
    5,
    7,
  );
  block(bronze, 0, 0.57, -0.321, 0.016, 0.231, 0.012);
  block(gold, 0, 0.611, -0.324, 0.156, 0.018, 0.018);
  block(bronze, 0, 1.145, 0, 0.365, 0.062, 0.358);
  block(gold, 0, 1.193, 0, 0.367, 0.032, 0.356);
  loft(
    top ? blue : night,
    [
      [1.223, 0.398, 0.398],
      [1.34, 0.306, 0.306],
      [1.648, 0.185, 0.185],
      [1.981, 0.02, 0.02],
    ],
    8,
    0.74,
  );
  for (const s of sides)
    for (const t of sides) {
      cord(
        gold,
        [
          [s * 0.298, 1.21, t * 0.298],
          [s * 0.14, 1.649, t * 0.14],
          [0, 1.986, 0],
        ],
        0.026,
        5,
        4,
      );
    }
  oval(gold, 0, 1.929, 0, 0.087, 0.106, 0.087, 8);
  paint(glow, 0.43);
  jewel(k, cream, 0, 2.087, 0, 0.081, 0.19, 0.08);
  return () => tower.scale.setScalar(scale);
}
function cathedral(k, body) {
  const { bone, paint, block, oval, cord, loft } = k;
  const abbey = bone(body, 0, 0.255, 0.588),
    towers = [];
  paint(hide, 0.91);
  loft(
    ocean,
    [
      [-0.49, 0.453, 0.386, 0.191],
      [-0.22, 0.875, 0.684, 0.096],
      [0.078, 1.078, 0.861],
      [0.519, 1.124, 0.919],
      [0.972, 0.913, 0.803],
      [1.224, 0.642, 0.643],
      [1.4, 0.343, 0.343],
    ],
    18,
    0.79,
  );
  // A nautilus ridge winds round the rear of the shell. Mantle scales
  // overlap it in the two flanks of the cathedral.
  const volute = [];
  for (let i = 0; i <= 44; i++) {
    const t = i / 44,
      a = t * PI * 3.8,
      r = 0.031 + 0.973 * t;
    volute.push([r * cos(a), 0.503 + r * 0.889 * sin(a), 0.826 + 0.303 * Math.sqrt(max(0.01, 1 - r * r))]);
  }
  paint(metal, 0.76);
  cord(shell, volute, (t) => 0.039 + 0.068 * t, 7, 62);
  cord(
    gold,
    volute.map(([x, y, z]) => [x, y, z + 0.083]),
    0.031,
    5,
    62,
  );
  for (const s of sides) {
    k.select(abbey);
    paint(hide, 0.82);
    for (let i = 0; i < 4; i++) {
      const sx = s * (0.936 - 0.031 * i),
        h = 0.466 + 0.107 * i,
        z = -0.42 + 0.297 * i;
      loft(
        i % 2 ? sea : blue,
        [
          [h - 0.564, 0.08, 0.096, z, sx * 0.882],
          [h - 0.29, 0.266, 0.264, z, sx],
          [h, 0.24, 0.233, z + 0.056, sx],
          [h + 0.38, 0.121, 0.184, z + 0.099, sx * 0.846],
          [h + 0.49, 0.011, 0.015, z + 0.15, sx * 0.713],
        ],
        8,
      );
      cord(
        gold,
        [
          [sx * 0.986, h - 0.431, z - 0.208],
          [sx * 1.259, h - 0.187, z - 0.088],
          [sx * 1.23, h + 0.036, z],
          [sx, h + 0.332, z + 0.046],
        ],
        0.032,
        5,
        5,
      );
    }
    paint(metal, 0.77);
    block(stone, s * 0.638, 0.758, -0.493, 0.181, 0.396, 0.286);
    block(gold, s * 0.637, 0.927, -0.501, 0.197, 0.051, 0.314);
    cord(
      shell,
      [
        [s * 0.968, 0.449, -0.259],
        [s * 0.85, 1.049, -0.306],
        [s * 0.47, 1.336, -0.246],
        [0, 1.493, -0.228],
      ],
      0.081,
      6,
      6,
    );
    k.select(abbey);
    towers.push(belfry(k, abbey, s * 0.748, 0.823, -0.17, 0.653, false));
    towers.push(belfry(k, abbey, s * 1.043, 0.583, 0.416, 0.459, false));
  }
  towers.push(belfry(k, abbey, 0, 0.954, 0.041, 0.941, true));
  k.select(abbey);
  // The rose window is the most legible face of the shell seen head-on.
  paint(metal, 0.7);
  oval(night, 0, 0.961, -0.637, 0.721, 0.711, 0.187, 16);
  arc(k, bronze, 0, 0.961, -0.752, 0.678, 0.678, 0.069, 30);
  arc(k, gold, 0, 0.961, -0.823, 0.67, 0.67, 0.041, 30);
  arc(k, cream, 0, 0.961, -0.832, 0.548, 0.548, 0.017, 28);
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5,
      u = cos(a),
      v = sin(a);
    paint(metal, 0.51);
    spike(
      k,
      gold,
      [u * 0.154, 0.961 + v * 0.154, -0.857],
      [u * 0.646, 0.961 + v * 0.646, -0.786],
      0.031,
      0.024,
    );
    oval(cream, u * 0.665, 0.961 + v * 0.665, -0.862, 0.043, 0.043, 0.025, 7);
    const b = a + PI / 10,
      dx = cos(b),
      dy = sin(b);
    paint(glow, 0.19);
    oval(i % 2 ? opal : coral, dx * 0.387, 0.961 + dy * 0.387, -0.823, 0.101, 0.101, 0.029, 8);
  }
  paint(metal, 0.66);
  arc(k, gold, 0, 0.961, -0.857, 0.19, 0.19, 0.042, 16);
  paint(glow, 0.21);
  oval(cream, 0, 0.961, -0.86, 0.146, 0.146, 0.105, 10);
  return ({ time, sleep, breath, leap, cast, slam, recoil, death, storm, pace, gait }) => {
    for (const set of towers) set();
    abbey.rotation.set(
      -0.083 - 0.096 * sleep + 0.056 * leap - 0.11 * cast + 0.12 * slam + 0.036 * breath + 0.16 * recoil,
      -0.056 * storm * sin(time),
      0.046 * pace * sin(gait) - 0.21 * death,
    );
  };
}
function mandible(k, body, s) {
  const { bone, paint, oval, cord, loft } = k;
  const feeler = bone(body, s * 0.283, 0.075, -0.942);
  paint(metal, 0.43);
  cord(
    bronze,
    [
      [0, 0, 0],
      [s * 0.277, 0.021, -0.278],
      [s * 0.574, 0.289, -0.375],
      [s * 0.936, 0.352, -0.369],
    ],
    (t) => 0.035 - 0.024 * t,
    5,
    8,
  );
  paint(glow, 0.19);
  oval(cream, s * 0.936, 0.352, -0.369, 0.039, 0.043, 0.041, 6);
  const lip = bone(body, s * 0.113, -0.141, -0.938);
  paint(hide, 0.73);
  loft(
    coral,
    [
      [-0.184, 0.017, 0.013, -0.168, -s * 0.093],
      [-0.074, 0.088, 0.104, -0.105, s * 0.047],
      [0.064, 0.101, 0.073, -0.014, s * 0.046],
      [0.136, 0.037, 0.056, 0, 0],
    ],
    8,
  );
  const stem = bone(body, s * 0.364, 0.133, -0.692);
  paint(hide, 0.74);
  loft(
    ocean,
    [
      [0, 0.112, 0.108],
      [0.271, 0.089, 0.096, -0.114, s * 0.04],
      [0.511, 0.073, 0.083, -0.165, s * 0.145],
    ],
    9,
  );
  paint(metal, 0.72);
  oval(gold, s * 0.14, 0.484, -0.18, 0.182, 0.18, 0.18, 9);
  oval(night, s * 0.14, 0.558, -0.21, 0.198, 0.205, 0.195, 13);
  paint(iris, 0.15);
  oval(0xff8c35, s * 0.105, 0.556, -0.365, 0.129, 0.159, 0.086);
  oval(cream, s * 0.095, 0.55, -0.389, 0.114, 0.119, 0.083);
  oval(ink, s * 0.084, 0.558, -0.449, 0.044, 0.122, 0.039);
  oval(ivory, s * 0.122, 0.616, -0.491, 0.029, 0.032, 0.022, 6);
  paint(metal, 0.63);
  cord(
    bronze,
    [
      [s * -0.079, 0.585, -0.334],
      [s * 0.121, 0.722, -0.296],
      [s * 0.271, 0.756, -0.276],
      [s * 0.397, 0.849, -0.21],
    ],
    (t) => 0.072 * (1 - t) + 0.014,
    6,
    7,
  );
  return ({ live, time, sleep, light, breath, slam }) => {
    stem.rotation.z = s * (-0.91 * sleep + 0.078 * live * sin(time * 2 + s) + 0.118 * light);
    stem.rotation.x = 0.031 * breath - 0.236 * slam;
    feeler.rotation.y = 0.086 * live * sin(time * 3 + s);
    feeler.rotation.x = 0.157 * breath;
    lip.rotation.z = s * (0.04 + live * (0.207 + 0.151 * sin(time * 9.63)) + 0.398 * light);
  };
}
function claw(k, body, s) {
  const { bone, paint, oval, loft, cord } = k;
  const elbow = bone(body, s * 0.716, -0.084, -0.404);
  paint(hide, 0.93);
  cord(
    ocean,
    [
      [0, 0, 0],
      [s * 0.61, -0.125, -0.068],
      [s * 0.847, 0.019, -0.451],
    ],
    (t) => 0.171 + 0.07 * sin(PI * t),
    8,
    6,
  );
  paint(metal, 0.84);
  oval(bronze, s * 0.575, -0.12, -0.112, 0.277, 0.243, 0.209);
  const palm = bone(elbow, s * 0.874, 0.032, -0.507);
  // Deep blue shells curl to ivory at the tips. The thicker outer finger
  // stays fixed and the inner finger pivots at its own second hinge.
  paint(hide, 1);
  loft(
    blue,
    [
      [-0.375, 0.079, 0.103, 0.042],
      [-0.26, 0.31, 0.27],
      [0.097, 0.462, 0.416],
      [0.416, 0.506, 0.428],
      [0.732, 0.321, 0.316, -0.076, s * 0.199],
      [1.038, 0.215, 0.231, -0.129, s * 0.29],
      [1.323, 0.103, 0.165, -0.211, s * 0.249],
      [1.556, 0.009, 0.006, -0.302, s * 0.026],
    ],
    12,
    0.88,
  );
  paint(metal, 0.67);
  loft(
    shell,
    [
      [1.139, 0.169, 0.211, -0.177, s * 0.276],
      [1.338, 0.128, 0.177, -0.214, s * 0.246],
      [1.591, 0.004, 0.004, -0.321, s * 0.021],
    ],
    9,
  );
  for (let i = 0; i < 3; i++) {
    const y = 0.303 + i * 0.254,
      x = 0.393 + 0.044 * sin(i * 1.815);
    spike(k, gold, [s * x, y, -0.029], [s * (x + 0.285 - i * 0.039), y + 0.312, -0.155], 0.114);
  }
  cord(
    gold,
    [
      [0, -0.318, -0.156],
      [s * 0.219, -0.107, -0.322],
      [s * 0.461, 0.332, -0.189],
      [s * 0.523, 0.597, -0.165],
      [s * 0.404, 1.017, -0.294],
    ],
    0.043,
    6,
    8,
  );
  cord(
    shell,
    [
      [s * -0.153, -0.139, -0.325],
      [s * -0.355, 0.17, -0.31],
      [s * -0.362, 0.442, -0.279],
      [s * -0.135, 0.689, -0.267],
    ],
    0.027,
    6,
    6,
  );
  jewel(k, bronze, 0.051 * s, 0.274, -0.461, 0.283, 0.371, 0.087);
  jewel(k, gold, 0.051 * s, 0.274, -0.504, 0.222, 0.291, 0.069);
  paint(glow, 0.4);
  jewel(k, opal, 0.051 * s, 0.274, -0.547, 0.142, 0.224, 0.061);
  const finger = bone(palm, -0.224 * s, 0.303, -0.052);
  paint(hide, 0.79);
  loft(
    sea,
    [
      [-0.019, 0.136, 0.128],
      [0.264, 0.218, 0.263, -0.137, -0.079 * s],
      [0.579, 0.168, 0.201, -0.227, -0.157 * s],
      [0.846, 0.091, 0.106, -0.297, -0.141 * s],
      [1.066, 0.004, 0.004, -0.348, 0.004 * s],
    ],
    9,
  );
  paint(metal, 0.61);
  loft(
    ivory,
    [
      [0.696, 0.136, 0.151, -0.262, -0.167 * s],
      [0.867, 0.092, 0.106, -0.307, -0.129 * s],
      [1.079, 0.003, 0.003, -0.354, 0.023 * s],
    ],
    8,
  );
  for (let i = 0; i < 3; i++)
    spike(
      k,
      ivory,
      [-s * 0.017, 0.361 + i * 0.147, -0.167 - i * 0.037],
      [s * (0.183 - i * 0.029), 0.464 + i * 0.142, -0.21 - i * 0.03],
      0.078 - i * 0.013,
    );
  return ({ time, live, sleep, cast, slam, prep, leap, breath, recoil, storm, death }) => {
    const striking = s === 1 ? 1 : 0.56;
    const drop = slam * 0.41 + leap * 0.32 * striking;
    const lift = cast * 1.18 + 0.53 * prep * striking + 0.13 * storm;
    elbow.position.y = -0.084 + 0.086 * breath - 0.118 * sleep + 0.211 + lift * 0.3 + 0.178 * slam;
    elbow.rotation.set(
      0.69 * lift - 0.43 * drop,
      0.43 * s * (drop - 0.62 * lift),
      s * (0.047 * live * sin(time * 3.29 + s) - 0.13 + 0.19 * lift - 0.19 * sleep),
    );
    palm.rotation.set(
      -0.32 - 0.13 * sleep - 0.341 * lift - 1.91 * drop - 0.367 * death + 0.074 * breath,
      -s * 0.26,
      s * (-0.086 + 0.158 * sin(time * 2 + s) * live + 0.249 * cast + 0.174 * recoil - 0.188 * sleep),
    );
    finger.rotation.z =
      s *
      (0.161 +
        0.212 * cast +
        0.277 * prep +
        0.083 * sin(time * 4 + s) * live -
        0.187 * drop -
        0.191 * sleep);
  };
}
function leg(k, rig, s, i) {
  const { bone, paint, cord, oval } = k;
  const x = 0.746 * s,
    z = 0.071 + i * 0.399;
  const upper = bone(rig, x, 1.004, z);
  const span = [1.52, 1.35, 1.095][i],
    dz = [-0.398, 0.226, 0.659][i];
  const knee = [span * 0.526 * s, 0.171, dz * 0.52];
  paint(hide, 0.82);
  cord(ocean, [[0, 0, 0], knee], (t) => 0.16 - 0.04 * t, 8, 3);
  oval(gold, ...knee, 0.159, 0.163, 0.141, 8);
  const shin = bone(upper, ...knee);
  paint(metal, 0.73);
  cord(
    blue,
    [
      [0, 0, 0],
      [s * 0.189, -0.104, dz * 0.113],
      [s * span * 0.349, -0.377, dz * 0.348],
    ],
    (t) => 0.094 + 0.088 * sin(PI * t),
    8,
    5,
  );
  cord(
    shell,
    [
      [s * 0.15, 0.004, dz * 0.027],
      [s * 0.311, -0.089, dz * 0.149],
      [s * span * 0.467, -0.451, dz * 0.372],
      [s * span * 0.48, -0.769, dz * 0.417],
      [s * span * 0.462, -1.175, dz * 0.46],
    ],
    (t) => 0.133 * (1 - t) + 0.008,
    8,
    8,
  );
  return ({ gait, pace, leap, time, live, breath, cast, slam, sleep }, rise) => {
    const a = gait + ((i % 2 === 0) === s > 0 ? PI : 0),
      stride = pace * sin(a);
    const lift = 0.223 * max(0, cos(a)) * pace + 0.376 * leap + 0.074 * cast * (1 + sin(time * 17 + i));
    upper.position.y = rise - 0.044 + 0.033 * breath;
    upper.rotation.y = stride * 0.26 + s * 0.148 * sleep;
    upper.rotation.z = s * (0.124 * live * sin(time * 2 + i) * leap - 0.29 * slam);
    shin.scale.y = max(0.15, (upper.position.y + 0.171 + upper.rotation.z * knee[0] - lift) / 1.175);
    shin.rotation.z = -upper.rotation.z;
  };
}
export function abbeyCrab(k, rig) {
  const { bone, paint, loft, oval, cord } = k;
  const body = bone(rig, 0, 1.048, 0);
  paint(hide, 0.97);
  loft(
    ocean,
    [
      [-0.589, 0.447, 0.404, 0.01],
      [-0.413, 0.813, 0.796, 0.041],
      [-0.078, 1.06, 1.028, 0.07],
      [0.213, 1.117, 0.874, 0.061],
      [0.464, 0.854, 0.702, 0.044],
      [0.608, 0.517, 0.574],
    ],
    14,
    0.84,
  );
  paint(metal, 0.91);
  for (let i = 0; i < 3; i++)
    cord(
      i === 2 ? gold : blue,
      [
        [-0.77, -0.273 + 0.201 * i, -0.519],
        [-0.39, -0.319 + 0.172 * i, -0.847],
        [0, -0.34 + 0.166 * i, -0.911],
        [0.39, -0.319 + 0.172 * i, -0.847],
        [0.77, -0.273 + 0.201 * i, -0.519],
      ],
      0.048,
      6,
      9,
    );
  for (const s of sides) {
    oval(blue, 0.796 * s, 0.081, -0.459, 0.399, 0.366, 0.479);
    for (let i = 0; i < 3; i++)
      spike(
        k,
        cream,
        [(0.743 + i * 0.12) * s, 0.218 + 0.045 * i, -0.588 + i * 0.173],
        [(0.957 + i * 0.155) * s, 0.48 + 0.131 * i, -0.743 + i * 0.233],
        0.096 + 0.028 * i,
      );
  }
  paint(metal, 0.68);
  for (const side of sides) {
    cord(
      shell,
      [
        [0, 0.347, -0.831],
        [side * 0.136, 0.213, -0.946],
        [side * 0.293, 0.207, -0.963],
        [side * 0.527, 0.339, -0.845],
      ],
      0.029,
      6,
      8,
    );
    for (let i = 0; i < 3; i++)
      oval(cream, side * (0.175 + i * 0.079), 0.132 + 0.024 * (i % 2), -0.98, 0.019, 0.019, 0.026, 6);
  }
  jewel(k, bronze, 0, 0.179, -0.982, 0.137, 0.229, 0.056);
  paint(glow, 0.28);
  jewel(k, opal, 0, 0.177, -1.033, 0.076, 0.131, 0.033);
  const parts = [cathedral(k, body)];
  for (const s of sides) {
    parts.push(mandible(k, body, s), claw(k, body, s));
    for (let i = 0; i < 3; i++) parts.push(leg(k, rig, s, i));
  }
  return (pose) => {
    const { breath, cast, slam, prep, leap, death, sleep, pace, gait, recoil, roar } = pose;
    const rise =
      1.048 +
      0.039 * breath +
      0.034 * pace * cos(2 * gait) +
      0.282 * cast -
      0.318 * slam -
      0.128 * prep +
      0.364 * leap -
      0.346 * sleep -
      0.377 * death +
      0.231 * roar;
    body.position.y = rise;
    body.rotation.set(
      0.116 * cast - 0.127 * slam + 0.137 * recoil + 0.08 * roar,
      0.058 * pace * cos(gait),
      0.039 * pace * sin(gait) - 0.039 * breath - 0.091 * death,
    );
    for (const animate of parts) animate(pose, rise);
  };
}
