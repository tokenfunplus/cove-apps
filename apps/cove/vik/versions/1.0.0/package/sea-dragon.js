import * as T from './three.js';
import { addInk, cloth, hide, iris, locks, metal } from './traveler-paint.js';

const { sin, cos, PI, abs } = Math;
const sides = [-1, 1],
  jade = 0x107b88,
  teal = 0x21b9bc,
  deep = 0x123e5d,
  pearl = 0xffe8b5,
  gold = 0xf9b444,
  seafoam = 0x83ffdf,
  coral = 0xf57346;

// A swimmer with a flexible neck, a deep breast and four paddle fins.
// All of the landmarks are in saddle space, including the moving handhold.
export function dragon(kit) {
  const { bone, select, paint, loft, oval, cord, sheet } = kit;
  const body = bone(null);
  function keel(points, colors) {
    const spline = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
    const r = points.length - 1;
    const rows = Array.from({ length: 33 }, (_, j) => {
      const t = j / 32,
        a = Math.min(r - 1, Math.floor(t * r)),
        k = t * r - a;
      const center = spline.getPoint(t),
        axis = spline.getTangent(t);
      const right = new T.Vector3(1, 0, 0),
        up = right.clone().cross(axis).normalize();
      right.copy(axis).cross(up).normalize();
      return { center, right, up, w: points[a][3] * (1 - k) + points[a + 1][3] * k };
    });
    paint(hide, 0.5);
    sheet(32, 32, (u, v, i, j) => {
      const { center, right, up, w } = rows[j],
        phi = 2 * PI * u;
      const p = center
        .clone()
        .addScaledVector(right, w * sin(phi))
        .addScaledVector(up, w * cos(phi));
      const a = cos(phi),
        c = a < -0.43 ? pearl : a < -0.25 ? colors[1] : a > 0.78 ? colors[2] : colors[0];
      return [p.x, p.y, p.z, c, 1 + 0.09 * cos(phi * 6) + 0.045 * sin(v * 55)];
    });
    return rows;
  }
  paint(hide, 0.71);
  oval(jade, 0, 0.797, 0.04, 0.548, 0.563, 1.31, 24);
  oval(pearl, 0, 0.612, 0.02, 0.503, 0.43, 1.2, 20);
  for (const s of sides) {
    for (let j = 0; j < 8; j++) {
      const z = 0.5 + j * 0.084,
        w = Math.sqrt(1 - ((z - 0.04) / 1.31) ** 2);
      oval(j % 2 ? teal : deep, 0.427 * w * s, 1.013, z, 0.117, 0.147, 0.135, 10);
      oval(seafoam, 0.52 * w * s, 0.868, z, 0.038, 0.046, 0.046, 8);
    }
  }
  paint(cloth, 0.43);
  oval(0xad3824, 0, 1.212, 0, 0.447, 0.157, 0.554, 18);
  paint(hide, 0.42);
  oval(0x502c2a, 0, 1.311, -0.004, 0.355, 0.088, 0.462, 16);
  for (const s of sides) {
    const path = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      path.push([s * (0.34 + 0.205 * sin(PI * t)), 1.23 - 0.81 * t, -0.242]);
    }
    cord(deep, path, 0.061, 8, 17);
    paint(metal, 0.177);
    cord(
      gold,
      path.map(([x, y, z]) => [x * 1.06, y, z - 0.04]),
      0.014,
      6,
      18,
    );
    oval(gold, 0.563 * s, 0.86, -0.245, 0.038, 0.113, 0.091, 10);
    paint(iris, 0.14);
    oval(seafoam, 0.594 * s, 0.87, -0.25, 0.016, 0.07, 0.055, 8);
    paint(hide, 0.42);
  }
  cord(
    0x6c341b,
    [
      [-0.23, 1.362, -0.315],
      [-0.15, 1.721, -0.38],
      [0.15, 1.721, -0.38],
      [0.23, 1.362, -0.315],
    ],
    0.036,
    8,
    20,
  );
  paint(metal, 0.14);
  cord(
    gold,
    [
      [-0.17, 1.71, -0.38],
      [0, 1.759, -0.38],
      [0.17, 1.71, -0.38],
    ],
    0.038,
  );

  const neck = bone(body, 0, 0.839, -0.706);
  const ridge = keel(
    [
      [0, -0.075, 0.33, 0.473],
      [0, 0.172, -0.194, 0.428],
      [-0.092, 0.536, -0.499, 0.338],
      [-0.212, 1.067, -0.603, 0.257],
      [-0.355, 1.565, -0.668, 0.214],
      [-0.369, 1.954, -0.957, 0.206],
      [-0.332, 2.132, -1.253, 0.24],
    ],
    [jade, teal, deep],
  );
  for (let j = 7; j < 31; j += 2) {
    const { center: c, up, w } = ridge[j],
      p = c.clone().addScaledVector(up, w * 0.91);
    paint(locks, 0.25);
    const len = 0.164 + j * 0.004;
    loft(
      j % 4 === 1 ? 0x40dfcc : teal,
      [
        [p.y - 0.09, 0.079, 0.131, p.z, p.x],
        [p.y + 0.072, 0.057, 0.114, p.z + 0.082, p.x],
        [p.y + len, 0.003, 0.004, p.z + 0.24, p.x],
      ],
      9,
    );
    for (const s of sides) {
      const a = c.x + s * w;
      paint(hide, 0.12);
      oval(j % 4 === 1 ? seafoam : teal, a, c.y, c.z, 0.018, 0.043, 0.049, 8);
    }
  }
  const head = bone(neck, -0.332, 2.129, -1.27);
  paint(hide, 0.5);
  oval(teal, 0, 0.015, 0, 0.324, 0.293, 0.429, 20);
  oval(pearl, 0, -0.127, -0.293, 0.276, 0.156, 0.433, 18);
  oval(jade, 0, -0.024, -0.338, 0.277, 0.179, 0.413, 18);
  paint(hide, 0.26);
  oval(deep, 0, -0.108, -0.704, 0.162, 0.083, 0.07, 12);
  const eyes = [];
  for (const s of sides) {
    select(head);
    paint(hide, 0.13);
    oval(0x142c47, s * 0.115, -0.043, -0.743, 0.039, 0.027, 0.022, 8);
    cord(
      deep,
      [
        [0, -0.17, -0.73],
        [s * 0.178, -0.164, -0.642],
        [s * 0.266, -0.132, -0.451],
        [s * 0.282, -0.109, -0.316],
      ],
      0.011,
      6,
      12,
    );
    paint(metal, 0.26);
    cord(
      gold,
      [
        [s * 0.161, 0.2, 0.005],
        [s * 0.226, 0.386, 0.17],
        [s * 0.31, 0.47, 0.413],
        [s * 0.424, 0.661, 0.656],
      ],
      (t) => 0.004 + 0.084 * (1 - t) ** 0.91,
      11,
      25,
    );
    cord(
      pearl,
      [
        [s * 0.252, 0.421, 0.236],
        [s * 0.38, 0.524, 0.319],
        [s * 0.47, 0.623, 0.35],
      ],
      (t) => 0.048 * (1 - t) + 0.002,
      9,
      10,
    );
    for (let i = 0; i < 4; i++) {
      const a = i / 3;
      paint(locks, 0.28);
      cord(
        i === 3 ? coral : i === 2 ? gold : teal,
        [
          [s * 0.202, 0.107 - 0.19 * a, -0.129],
          [s * 0.349, 0.17 - 0.27 * a, 0.117],
          [s * (0.57 - 0.17 * a), 0.32 - 0.53 * a, 0.433],
          [s * (0.62 - 0.12 * a), 0.41 - 0.71 * a, 0.603],
        ],
        (t) => 0.001 + 0.112 * (1 - t) ** 0.72,
        9,
        15,
      );
    }
    paint(hide, 0.32);
    cord(
      deep,
      [
        [0.12 * s, 0.23, -0.31],
        [0.245 * s, 0.194, -0.224],
        [s * 0.323, 0.18, -0.12],
        [s * 0.392, 0.249, 0.111],
      ],
      (t) => 0.053 * (1 - t) + 0.009,
    );
    paint(metal, 0.21);
    cord(
      gold,
      [
        [s * 0.197, -0.108, -0.58],
        [s * 0.382, -0.234, -0.526],
        [s * 0.46, -0.359, -0.118],
        [s * 0.53, -0.236, 0.39],
      ],
      (t) => 0.021 * (1 - t) + 0.004,
      7,
      17,
    );
    const eye = bone(head, s * 0.254, 0.076, -0.234);
    eyes.push(eye);
    paint(iris, 0.14);
    oval(0x122039, 0, 0, 0, 0.071, 0.111, 0.12, 14);
    oval(0xffb43b, s * 0.044, 0, -0.018, 0.05, 0.089, 0.087, 12);
    oval(0x182841, s * 0.074, 0.005, -0.044, 0.028, 0.064, 0.042, 10);
    oval(0xffffff, s * 0.096, 0.041, -0.068, 0.014, 0.022, 0.019, 9);
  }
  select(head);
  paint(metal, 0.14);
  oval(gold, 0, 0.234, -0.191, 0.087, 0.081, 0.148, 10);
  paint(iris, 0.08);
  oval(seafoam, 0, 0.272, -0.219, 0.05, 0.057, 0.084, 10);
  const paddles = [];
  for (const s of sides)
    for (const z of [-0.697, 0.741]) {
      const fin = bone(body, 0.338 * s, 0.656, z);
      paddles.push({ fin, s, front: z < 0 });
      paint(hide, 0.43);
      for (let i = 0; i < 4; i++) {
        const f = i / 3;
        cord(
          i === 0 ? deep : teal,
          [
            [0, 0, 0],
            [s * 0.265, -0.106, -0.13 + 0.32 * f],
            [s * 0.493, -0.201, 0.07 + 0.346 * f],
            [s * (0.693 - 0.227 * f), -0.25, 0.34 + 0.267 * f],
          ],
          (t) => 0.007 + 0.119 * (1 - t ** 2),
          9,
          13,
        );
      }
      paint(metal, 0.2);
      cord(
        gold,
        [
          [0, 0.066, -0.042],
          [s * 0.284, -0.059, -0.219],
          [s * 0.55, -0.19, 0.017],
          [s * 0.683, -0.24, 0.327],
        ],
        0.016,
        6,
        11,
      );
    }
  const tail = [];
  for (let i = 0; i < 8; i++) {
    const link = bone(i ? tail[i - 1] : body, 0, i ? 0 : 0.741, i ? 0.329 : 0.96);
    tail.push(link);
    const w = 0.319 - i * 0.033;
    paint(hide, 0.39);
    oval(i % 2 ? jade : 0x16818e, 0, 0, 0.123, w, w, 0.339, 12);
    loft(
      teal,
      [
        [w * 0.6, 0.064, 0.175, 0.12],
        [w + 0.059, 0.049, 0.093, 0.18],
        [w + 0.157, 0.001, 0.003, 0.338],
      ],
      8,
    );
  }
  for (const s of sides) {
    paint(locks, 0.22);
    cord(
      teal,
      [
        [0, 0, 0],
        [0.206 * s, 0.012, 0.229],
        [s * 0.466, 0.054, 0.426],
        [s * 0.686, 0.165, 0.694],
      ],
      (t) => 0.004 + 0.138 * sin(PI * (0.15 + 0.85 * t)),
      10,
      17,
    );
    cord(
      seafoam,
      [
        [0, 0.064, 0],
        [s * 0.251, 0.16, 0.257],
        [s * 0.489, 0.178, 0.459],
        [s * 0.68, 0.169, 0.69],
      ],
      (t) => 0.044 * (1 - t) + 0.006,
    );
  }
  const root = new T.Group(),
    skin = kit.finish();
  skin.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 5.8);
  root.add(skin);
  addInk(root, skin);
  const state = { phase: 0, lift: 0, seatX: 0, seatZ: 0, hoof: false, move: 0 };
  let t = 0,
    swim = 0,
    phase = 0;
  function update(dt, p) {
    t = p.time ?? t + dt;
    const speed = p.speed || 0,
      turn = p.turn || 0;
    swim = T.MathUtils.damp(swim, p.swimming ? 1 : 0, 8, dt);
    phase += dt * (2.3 + Math.min(6, speed * 0.43));
    const beat = sin(phase),
      stride = Math.min(1, speed / 6),
      idle = sin(t * 1.43);
    const pitch = (p.pitchSwim || 0) + 0.037 * beat + 0.072 * (1 - swim) * Math.atan(p.slope || 0);
    const roll = 0.044 * cos(phase) - 0.062 * turn;
    body.position.y = 0.032 * idle + 0.054 * stride * beat - 0.24 * (1 - swim);
    body.rotation.set(pitch, 0, roll);
    neck.rotation.set(
      -0.08 - (p.pitchSwim || 0) * 0.52 + 0.091 * idle - 0.235 * swim * stride,
      0.1 * sin(t * 1.5) - 0.095 * turn,
      0.053 * cos(phase) + 0.196 * stride,
    );
    head.rotation.set(
      0.094 + 0.071 * beat + 0.25 * swim * stride,
      0.16 * sin(t * 1.66) + 0.53 * (p.look || 0),
      -0.054 * idle,
    );
    for (const e of eyes) e.scale.y = 1 - 0.94 * Math.pow(Math.max(0, cos(t * 1.49)), 38);
    for (const { fin, s, front } of paddles) {
      const f = phase + (front ? 0 : PI) + (s < 0 ? PI * (1 - swim) : 0);
      fin.rotation.set(
        0.131 * sin(f),
        s * (0.3 + 0.52 * stride * sin(f)),
        s * (-0.227 + 0.308 * cos(f) * stride),
      );
    }
    tail.forEach((link, i) => {
      link.rotation.x = (i === 0 ? 0.212 : 0) + 0.06 * sin(0.82 * phase - i * 0.72);
      link.rotation.y = 0.198 * sin(phase * 0.91 - i * 0.67) - 0.024 * turn;
    });
    Object.assign(state, {
      phase: (phase / (PI * 2)) % 1,
      seatY: body.position.y + 1.393,
      seatZ: 1.393 * pitch,
      seatX: -1.393 * roll,
      pitch,
      roll,
      move: stride,
    });
    return state;
  }
  update(0, {});
  return { root, skin, update };
}
