import {
  hide,
  locks,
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
const { PI, sin, cos, pow, max, min, abs } = Math;
const green = 0x088c70,
  deep = 0x114344,
  lime = 0xc3ec4e,
  jade = 0x41dda0,
  sky = 0x8cf6cb,
  marine = 0x143554,
  orange = 0xef6125,
  plum = 0x531449,
  berry = 0xf04455,
  silk = 0xffe8b0;

// Paired sail surfaces use span and chord coordinates. All embroidered
// bars, veins and margin spots live in the same curved frame as the membrane.
function wing(k, body, s, fore) {
  const { bone, paint, oval, cord, sheet } = k;
  const joint = bone(body, s * 0.132, fore ? 0.17 : 0.059, 0.075);
  const z0 = fore ? 0 : 0.213;
  const wave = (u, v) => {
    const x = fore ? 2.71 : 2.18;
    const rise = fore ? 1.661 : -0.97;
    const arc = pow(max(0, sin(PI * u)), 0.627);
    const top = fore ? rise * u + 0.897 * arc : rise * u + 0.847 * arc;
    const lower = fore ? rise * u - 1.039 * arc : rise * u - (1.058 + 0.54 * u ** 4) * arc;
    const teeth = pow(0.5 + 0.5 * cos(19 * u * PI), 1.2);
    return [
      s * (x * u + 0.08 * arc * sin(v * PI)),
      top * (1 - v) + lower * v + 0.162 * teeth * arc * v ** 5,
      z0 + 0.28 * u * u - 0.24 * arc * sin(PI * v) + 0.078 * sin(u * 6 + 0.26) * v,
    ];
  };
  const sample = (u, v, h) => {
    const pt = wave(u, v);
    pt[2] += h;
    return pt;
  };
  // Serrated dark border, gilt costa and a jade wash towards the base.
  paint(hide, 0.74);
  for (const back of [false, true]) {
    const outer = back ? 0.025 : 0;
    const reverse = back ? s > 0 : s < 0;
    sheet(
      44,
      12,
      (u, v) => {
        const edge = min(v, 1 - v, u, 1 - u);
        const c = edge < 0.09 ? marine : edge < 0.151 ? deep : u < 0.235 ? green : v < 0.42 ? jade : green;
        return [...sample(u, v, outer), c, 0.77 + 0.23 * sin(u * 4 + v * 0.8)];
      },
      reverse,
    );
  }
  // Chordwise arcs are sampled densely enough to remain on the rounded edge.
  const line = (col, path, r, h = -0.028, n = 15) => {
    const rows = Array.from({ length: n + 1 }, (_, i) => sample(...path(i / n), h));
    cord(col, rows, r, 5, n);
  };
  paint(metal, 0.41);
  line(
    gold,
    (t) => [t, 0.021],
    (t) => 0.032 - 0.023 * t,
    -0.025,
    30,
  );
  line(cream, (t) => [t, 0.133], 0.013, -0.033, 22);
  line(gold, (t) => [0.041 + 0.93 * t, 0.882 - 0.063 * sin(t * 5 * PI)], 0.019, -0.043, 31);
  paint(hide, 0.18);
  for (let j = 0; j < 8; j++) {
    const xend = 0.297 + j * 0.092;
    line(
      deep,
      (t) => [0.048 + t * (xend - 0.048), 0.435 - 0.328 * sin(PI * t) + 0.484 * t],
      (t) => 0.023 - 0.012 * t,
      -0.037,
      16,
    );
    line(
      jade,
      (t) => [0.049 + t * (xend - 0.049), 0.43 - 0.326 * sin(PI * t) + 0.478 * t],
      (t) => 0.012 - 0.008 * t,
      -0.046,
      13,
    );
  }
  for (let i = 0; i < 9; i++) {
    const u = 0.272 + i * 0.079;
    const [x, y, z] = sample(u, 0.91 - 0.039 * sin(i * 1.46), -0.055);
    paint(iris, 0.14);
    oval(i % 2 ? cream : sky, x, y, z, 0.047 + 0.018 * sin(i * 2), 0.067, 0.033, 7);
  }
  for (let i = 0; i < 6; i++) {
    const u = 0.36 + i * 0.101;
    const [x, y, z] = sample(u, 0.064, -0.044);
    paint(glow, 0.12);
    oval(sky, x, y, z, 0.027, 0.023, 0.024, 6);
  }
  // Concentric eyespots, with a crescent band displaced toward the tip.
  const u = fore ? 0.605 : 0.66,
    v = fore ? 0.475 : 0.46;
  const [x, y, z] = sample(u, v, -0.109);
  const spot = fore ? 0.457 : 0.321;
  paint(hide, 0.69);
  oval(marine, x, y, z, spot * 1.16, spot, 0.071, 18);
  paint(metal, 0.41);
  arc(k, gold, x, y, z - 0.049, spot * 1.08, spot * 0.91, 0.027, 24);
  paint(iris, 0.24);
  oval(fore ? orange : berry, x + s * 0.018, y, z - 0.057, spot * 0.882, spot * 0.756, 0.057, 16);
  oval(plum, x - s * 0.031, y - 0.021, z - 0.104, spot * 0.653, spot * 0.545, 0.031, 14);
  oval(ink, x - s * 0.038, y - 0.021, z - 0.117, spot * 0.502, spot * 0.447, 0.042, 12);
  paint(glow, 0.12);
  jewel(k, lime, x - s * 0.052, y - 0.021, z - 0.169, spot * 0.214, spot * 0.392, 0.031, 5);
  paint(iris, 0.14);
  oval(ivory, x + s * spot * 0.349, y + spot * 0.28, z - 0.161, 0.058, 0.057, 0.026, 7);
  paint(metal, 0.35);
  for (const a of [0, PI * 0.5, PI, PI * 1.5]) {
    const fx = x + spot * cos(a) * 1.13,
      fy = y + spot * sin(a);
    jewel(k, cream, fx, fy, z - 0.071, 0.037, 0.081, 0.032, 5);
  }
  // The underside has an unbroken gilt ring around a dark ocellus.
  paint(hide, 0.34);
  oval(marine, x, y, z + 0.268, spot * 1.09, spot * 0.88, 0.129, 14);
  paint(metal, 0.37);
  arc(k, gold, x, y, z + 0.34, spot * 0.85, spot * 0.72, 0.025, 21);
  paint(glow, 0.22);
  jewel(k, jade, x, y, z + 0.386, spot * 0.292, spot * 0.497, 0.059);
  paint(metal, 0.24);
  line(gold, (t) => [0.03 + 0.956 * t, 0.85 - 0.067 * sin(t * 5 * PI)], 0.021, 0.064, 26);
  for (let j = 0; j < 6; j++) {
    const u = 0.302 + j * 0.11;
    const [ox, oy, oz] = sample(u, 0.925, 0.055);
    oval(cream, ox, oy, oz, 0.041, 0.045, 0.029, 6);
  }
  if (!fore) {
    const [x, y, z] = sample(0.832, 0.86, 0.038);
    paint(hide, 0.73);
    cord(
      marine,
      [
        [x, y, z],
        [s * 2.048, y - 0.392, z - 0.058],
        [s * 2.145, y - 0.731, z - 0.177],
        [s * 2.019, y - 0.991, z - 0.221],
      ],
      (t) => 0.132 * (1 - t) + 0.022,
      8,
      12,
    );
    paint(metal, 0.36);
    cord(
      gold,
      [
        [x, y, z - 0.114],
        [s * 2.047, y - 0.398, z - 0.153],
        [s * 2.144, y - 0.723, z - 0.232],
        [s * 2.02, y - 0.989, z - 0.257],
      ],
      0.021,
      5,
      9,
    );
    paint(glow, 0.29);
    jewel(k, lime, s * 2.022, y - 0.968, z - 0.246, 0.076, 0.186, 0.066);
  }
  return ({ time, live, cast, sleep, prep, leap, storm, slam, death, recoil, light }) => {
    const beat = sin(time * 6.52 + (fore ? 0 : -0.69)) * live;
    const fold = sleep * (fore ? 1.25 : 1.09) + death * 0.88;
    joint.rotation.order = 'ZXY';
    joint.rotation.set(
      0.093 * beat + 0.243 * cast - 0.31 * slam,
      -s * (0.391 + 0.41 * beat + fold - 0.215 * cast + 0.344 * prep + 0.216 * leap + 0.068 * recoil),
      s *
        ((fore ? -0.103 : 0.297) +
          0.121 * beat +
          0.184 * cast +
          0.079 * prep -
          0.119 * slam -
          (fore ? 0.422 : -0.084) * sleep -
          0.521 * death),
    );
    joint.scale.setScalar(0.911 + 0.049 * storm + 0.024 * light);
  };
}
function feeler(k, head, s) {
  const { bone, paint, cord, oval } = k;
  const stalk = bone(head, s * 0.201, 0.197, 0.021);
  const line = (t) => [
    s * (0.68 * t + 0.173 * t * t),
    0.943 * t + 0.172 * sin(t * PI),
    0.12 * t - 0.318 * t * t,
  ];
  paint(metal, 0.47);
  cord(
    gold,
    Array.from({ length: 7 }, (_, i) => line(i / 6)),
    (t) => 0.035 - 0.024 * t,
    6,
    12,
  );
  for (let j = 1; j <= 7; j++) {
    const t = 0.19 + 0.103 * j;
    const [x, y, z] = line(t);
    const len = 0.121 + 0.116 * sin(t * PI);
    paint(locks, 0.42);
    for (const direction of sides) {
      const tip = x + s * len * (direction > 0 ? 1.06 : 0.017);
      const ty = y + len * (direction > 0 ? 0.207 : 1.06);
      cord(
        j % 2 ? lime : jade,
        [
          [x, y, z],
          [0.5 * (x + tip), 0.5 * (y + ty) + 0.024, z - 0.031],
          [tip, ty, z - 0.01],
        ],
        (q) => 0.003 + 0.037 * sin(PI * q),
        5,
        4,
      );
    }
  }
  const [x, y, z] = line(1);
  paint(glow, 0.2);
  oval(lime, x, y, z, 0.058, 0.068, 0.059, 8);
  return ({ time, live, cast, sleep, breath }) => {
    stalk.rotation.x = 0.12 * live * sin(time * 4 + s * 0.5) + 0.255 * cast - 0.348 * sleep;
    stalk.rotation.z = s * (0.15 * breath + 0.149 * cast - 0.207 * sleep);
  };
}
function crown(k, head) {
  const { bone, paint, loft, cord, oval } = k;
  const tiara = bone(head, 0, 0.222, -0.063);
  paint(metal, 0.64);
  loft(
    bronze,
    [
      [0.032, 0.404, 0.381],
      [0.119, 0.371, 0.35],
      [0.22, 0.273, 0.291],
    ],
    14,
  );
  loft(
    gold,
    [
      [0.082, 0.418, 0.381],
      [0.137, 0.39, 0.357],
    ],
    14,
  );
  for (let i = 0; i < 7; i++) {
    const a = (i * PI * 2) / 7,
      x = sin(a),
      z = -cos(a);
    const h = i === 0 ? 0.689 : 0.379 + 0.096 * (i % 2);
    loft(
      gold,
      [
        [0.128, 0.143, 0.104, z * 0.297, x * 0.302],
        [0.23, 0.118, 0.101, z * 0.278, x * 0.296],
        [h * 0.738, 0.067, 0.06, z * 0.341, x * 0.34],
        [h, 0.004, 0.004, z * 0.425, x * 0.403],
      ],
      6,
    );
    oval(cream, x * 0.409, h, z * 0.427, 0.041, 0.041, 0.044, 7);
  }
  jewel(k, bronze, 0, 0.181, -0.387, 0.161, 0.201, 0.087);
  paint(glow, 0.31);
  jewel(k, ivory, 0, 0.192, -0.464, 0.092, 0.139, 0.058);
  paint(metal, 0.49);
  const halo = bone(head, 0, 0.501, 0.463);
  arc(k, cream, 0, 0, 0, 0.669, 0.669, 0.019, 40);
  arc(k, gold, 0, 0, 0.036, 0.739, 0.739, 0.013, 40);
  for (let i = 0; i < 16; i++) {
    const x = 0.714 * cos((PI * i) / 8),
      y = 0.714 * sin((PI * i) / 8);
    paint(i % 2 ? glow : metal, 0.2);
    jewel(k, i % 2 ? lime : cream, x, y, 0, 0.031, i % 2 ? 0.048 : 0.112, 0.022, 5);
  }
  return ({ live, cast, storm, time, death, breath }) => {
    halo.scale.setScalar(max(0.002, live * (0.769 + 0.296 * cast + 0.185 * storm)));
    halo.rotation.z = time * 0.24 + 1.08 * cast;
    halo.position.y = 0.514 + 0.034 * breath + 0.169 * cast;
    tiara.rotation.z = -0.168 * death;
  };
}
function headpiece(k, body) {
  const { bone, paint, loft, oval, cord } = k;
  const head = bone(body, 0, 0.419, -0.245);
  paint(locks, 0.85);
  loft(
    silk,
    [
      [-0.317, 0.177, 0.186, -0.016],
      [-0.17, 0.414, 0.359],
      [0.065, 0.498, 0.459],
      [0.249, 0.427, 0.367],
      [0.34, 0.311, 0.296],
    ],
    16,
    0.83,
  );
  const details = [crown(k, head)];
  for (const s of sides) {
    k.select(head);
    paint(hide, 0.81);
    oval(deep, s * 0.236, 0.017, -0.341, 0.211, 0.253, 0.159, 14);
    paint(hide, 0.26);
    cord(
      green,
      [
        [s * 0.098, 0.025, -0.473],
        [s * 0.244, -0.034, -0.509],
        [s * 0.395, 0.038, -0.471],
      ],
      0.031,
      6,
      7,
    );
    const eye = bone(head, s * 0.239, 0.019, -0.39);
    paint(iris, 0.28);
    oval(marine, 0, 0, -0.015, 0.176, 0.213, 0.134, 14);
    oval(green, -s * 0.013, -0.029, -0.063, 0.167, 0.173, 0.102, 13);
    oval(lime, -s * 0.016, -0.069, -0.106, 0.145, 0.126, 0.064, 12);
    oval(ink, -s * 0.034, 0.017, -0.118, 0.103, 0.165, 0.072, 13);
    oval(ivory, s * 0.031, 0.093, -0.169, 0.05, 0.057, 0.034, 8);
    oval(cream, -s * 0.081, -0.058, -0.184, 0.022, 0.022, 0.013, 6);
    paint(hide, 0.43);
    cord(
      deep,
      [
        [-s * 0.181, 0.093, -0.071],
        [0, 0.218, -0.071],
        [s * 0.162, 0.193, -0.023],
        [s * 0.296, 0.273, -0.012],
      ],
      (t) => 0.041 * (1 - t * t) + 0.003,
      6,
      7,
    );
    details.push(({ time, live, sleep, death }) => {
      const blink = max(0, 1 - abs(((time + s * 0.002) % 4.811) - 3.716) * 11);
      eye.scale.y = max(0.002, (0.999 - 0.955 * blink) * live);
      eye.position.y = 0.019 - 0.059 * (sleep + death);
    });
    k.select(head);
    paint(metal, 0.36);
    cord(
      gold,
      [
        [s * 0.09, -0.047, -0.496],
        [s * 0.158, -0.173, -0.446],
        [s * 0.312, -0.219, -0.417],
        [s * 0.47, -0.128, -0.311],
      ],
      0.027,
      6,
      6,
    );
    for (let i = 0; i < 3; i++) {
      paint(locks, 0.48);
      const x = 0.31 + i * 0.047,
        y = 0.142 - i * 0.129;
      loft(
        i === 1 ? jade : green,
        [
          [y - 0.233, 0.009, 0.011, 0.098, s * (x + 0.234)],
          [y - 0.058, 0.157, 0.129, -0.034, s * x],
          [y + 0.104, 0.125, 0.119, -0.054, s * x],
          [y + 0.242, 0.009, 0.015, 0.005, s * (x + 0.249)],
        ],
        7,
      );
    }
    details.push(feeler(k, head, s));
  }
  k.select(head);
  paint(metal, 0.53);
  jewel(k, gold, 0, -0.109, -0.414, 0.087, 0.111, 0.077);
  paint(iris, 0.29);
  oval(cream, 0, -0.061, -0.483, 0.034, 0.026, 0.019, 6);
  return (pose) => {
    const { sleep, cast, breath, recoil, death, time, live, slam, prep } = pose;
    head.rotation.set(
      0.056 * breath - 0.46 * sleep + 0.286 * cast - 0.189 * slam - 0.291 * death + 0.097 * prep,
      0.056 * live * sin(time * 1.76),
      0.069 * live * sin(time * 2.681) + 0.151 * recoil,
    );
    for (const move of details) move(pose);
  };
}
function limb(k, body, s, i) {
  const { bone, paint, cord, oval } = k;
  const arm = bone(body, s * 0.226, -0.051 - 0.168 * i, -0.121 + i * 0.091),
    l = 1 - i * 0.176;
  paint(hide, 0.71);
  cord(
    deep,
    [
      [0, 0, 0],
      [s * 0.275 * l, -0.213, -0.079],
      [s * 0.467 * l, -0.276, -0.386],
    ],
    (t) => 0.044 + 0.042 * (1 - t),
    7,
    6,
  );
  paint(metal, 0.49);
  oval(gold, s * 0.467 * l, -0.276, -0.386, 0.092, 0.091, 0.094, 8);
  const forearm = bone(arm, s * 0.467 * l, -0.276, -0.386);
  paint(hide, 0.59);
  cord(
    green,
    [
      [0, 0, 0],
      [-s * 0.121, -0.117, -0.276],
      [-s * 0.288, -0.017, -0.454],
    ],
    (t) => 0.039 + 0.041 * sin(PI * t),
    7,
    6,
  );
  paint(metal, 0.39);
  cord(
    gold,
    [
      [0, 0, 0],
      [-s * 0.118, -0.167, -0.287],
      [-s * 0.288, -0.033, -0.494],
    ],
    0.019,
    5,
    6,
  );
  spike(k, cream, [-s * 0.252, -0.032, -0.427], [-s * 0.39, 0.07, -0.583], 0.057);
  return ({ time, live, breath, cast, slam, prep, leap, sleep, death }) => {
    arm.rotation.set(
      0.063 * breath +
        0.123 * live * cos(time * 3 + i) +
        cast * (1.481 - i * 0.361) -
        0.587 * slam -
        0.251 * i -
        0.532 * sleep -
        0.177 * death,
      s * (0.419 * i - 0.434 * cast - 0.208 * prep + 0.092 * leap),
      s * (0.124 * breath - 0.171 * i + 0.467 * cast),
    );
    forearm.rotation.x = 0.304 * live * sin(time * 3.76 + i) - 0.786 * prep + 0.388 * cast + 0.356 * leap;
    forearm.rotation.y = -s * (0.411 * cast + 0.254 * i + 0.256 * leap);
  };
}
function tail(k, body) {
  const { bone, paint, oval, cord, loft } = k;
  const joints = [];
  let parent = body;
  for (let i = 0; i < 6; i++) {
    const joint = bone(parent, 0, i ? -0.193 : -0.442, i ? 0.035 : 0.041);
    const size = (1 - i * 0.111) * 0.299;
    paint(hide, 0.57);
    oval(i % 2 ? deep : green, 0, 0, 0, size, 0.226 - i * 0.012, size * 0.88, 11);
    paint(metal, 0.35);
    loft(
      gold,
      [
        [-0.074, size * 0.973, size * 0.899],
        [-0.038, size * 1.032, size * 0.947],
      ],
      11,
    );
    paint(glow, 0.21);
    jewel(k, lime, 0, -0.046, -size * 0.965, 0.042, 0.084, 0.022);
    joints.push(joint);
    parent = joint;
  }
  paint(metal, 0.54);
  for (const s of sides)
    cord(
      gold,
      [
        [0, 0, 0],
        [s * 0.138, -0.143, 0.027],
        [s * 0.071, -0.316, 0.073],
        [0, -0.397, 0.064],
      ],
      (t) => 0.043 * (1 - t) + 0.013,
      6,
      8,
    );
  paint(glow, 0.29);
  jewel(k, cream, 0, -0.269, 0.031, 0.074, 0.173, 0.077);
  return ({ time, live, sleep, breath, leap, cast, prep }) => {
    for (let i = 0; i < joints.length; i++) {
      const j = joints[i];
      j.rotation.x =
        (i ? -0.113 : -0.141) -
        0.248 * sleep +
        0.101 * live * sin(time * 3.89 - i * 0.611) -
        0.118 * prep -
        0.101 * leap +
        0.088 * cast;
      j.rotation.z = 0.054 * live * cos(time * 3.41 - i * 0.728) + 0.038 * breath;
    }
  };
}
export function silkQueen(k, rig) {
  const { bone, paint, loft, oval } = k;
  const body = bone(rig, 0, 2.179, 0);
  paint(hide, 0.86);
  oval(deep, 0, -0.168, 0, 0.352, 0.558, 0.303, 12);
  paint(locks, 0.62);
  // White silk ruff edged by trailing petals.
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7,
      x = sin(a),
      z = cos(a);
    const h = 0.287 + 0.123 * sin(i * 3.76);
    loft(
      i % 2 ? ivory : silk,
      [
        [-h, 0.003, 0.004, z * 0.507, x * 0.513],
        [-0.023, 0.154, 0.178, z * 0.362, x * 0.391],
        [0.122, 0.186, 0.177, z * 0.321, x * 0.353],
        [0.247, 0.018, 0.061, z * 0.416, x * 0.421],
      ],
      7,
    );
  }
  paint(metal, 0.58);
  jewel(k, bronze, 0, -0.149, -0.506, 0.144, 0.211, 0.093);
  paint(glow, 0.31);
  jewel(k, lime, 0, -0.137, -0.579, 0.097, 0.163, 0.062);
  const parts = [headpiece(k, body), tail(k, body)];
  for (const s of sides) {
    for (const fore of [false, true]) parts.push(wing(k, body, s, fore));
    for (let i = 0; i < 3; i++) parts.push(limb(k, body, s, i));
  }
  return (pose) => {
    const { time, live, sleep, death, cast, prep, slam, leap, storm, recoil, pace, gait, roar } = pose;
    body.position.y =
      2.179 +
      0.146 * live * sin(time * 3.516) +
      0.091 * storm +
      0.657 * cast -
      0.115 * prep -
      0.442 * slam +
      0.143 * leap -
      0.165 * sleep -
      0.294 * death +
      0.372 * roar;
    body.rotation.set(
      -0.071 +
        0.03 * live * cos(time * 3.516) -
        0.224 * leap -
        0.12 * pace +
        0.123 * prep -
        0.217 * slam +
        0.231 * recoil,
      0.029 * pace * sin(gait),
      0.04 * live * sin(time * 2.55) + 0.168 * recoil,
    );
    for (const move of parts) move(pose);
  };
}
