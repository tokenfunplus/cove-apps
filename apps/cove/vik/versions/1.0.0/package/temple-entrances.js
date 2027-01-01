import * as T from './three.js';
import { sanctums } from './sanctums.js';
import { randomStream } from './valley.js';

const { sin, cos, PI } = Math;
const rock = new T.DodecahedronGeometry(1, 0);
const gem = new T.OctahedronGeometry(1);
const ball = new T.IcosahedronGeometry(1, 1);
function mesh(parent, geo, mat, x, y, z, sx = 1, sy = sx, sz = sx) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = !mat.isMeshBasicMaterial;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function basic(color) {
  return new T.MeshBasicMaterial({ color });
}
function clay(color) {
  return new T.MeshLambertMaterial({ flatShading: true, color });
}
function bough(root, path, r, mat) {
  const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)));
  const tube = new T.TubeGeometry(curve, 10, r, 7);
  return mesh(root, tube, mat, 0, 0, 0);
}
function arch(root, wood) {
  const amber = basic(wood ? 0xffd172 : 0x8affff),
    rim = clay(wood ? 0x89522c : 0xdba45d);
  const c = wood ? 0x26431f : 0x174977;
  for (let i = 0; i < 6; i++) {
    const color = new T.Color(c).multiplyScalar((i + 1) * 0.17);
    mesh(
      root,
      new T.SphereGeometry(1, 26, 18),
      basic(color),
      0,
      0.71,
      -1.75 + i * 0.07,
      2.45 - i * 0.31,
      4.5 - i * 0.43,
      0.31,
    );
  }
  const path = [
    [-2.38, -1, -1.3],
    [-2.25, 2.76, -1.32],
    [-1.68, 4.15, -1.31],
    [0, 5.3, -1.25],
    [1.68, 4.15, -1.31],
    [2.25, 2.76, -1.32],
    [2.38, -1, -1.3],
  ];
  bough(root, path, 0.23, rim);
  bough(
    root,
    path.map(([x, y, z]) => [x, y, z + 0.2]),
    0.057,
    amber,
  );
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) mesh(root, gem, amber, 2.45 * s, 1.31 + k * 0.43, -1, 0.115, 0.2, 0.115);
    mesh(root, gem, rim, 0.56 * s, 5.09, -0.87, 0.26, 0.73, 0.16).rotation.z = 0.56 * s;
  }
  mesh(root, gem, amber, 0, 5.41, -0.73, 0.26, 0.65, 0.2);
}
function oak(root) {
  const rand = randomStream(3265);
  const bark = [0x68442a, 0x442b26, 0x845737, 0x573322].map(clay);
  const greens = [0x4f862b, 0x84aa21, 0xa9b725, 0x286633, 0x317e44].map(clay);
  const cap = clay(0xd47532),
    stem = clay(0xf4dcac);
  for (let i = 0; i < 13; i++) {
    const a = (i * PI * 2) / 13,
      b = i * 0.37;
    const x = 3.15 * sin(a),
      z = -4.95 + 3.18 * cos(a);
    const front = cos(a) > 0.3;
    const sign = sin(a) > 0 ? 1 : -1;
    const sx = front ? sign * (3.1 + rand()) : x,
      sz = front ? z + 1.3 : z;
    const path = [
      [sx * 1.52, -2.55, sz + cos(a) * 3],
      [sx, 2, sz],
      [sx * 0.94, 4.34, sz],
      [x + 0.34 * sin(b), 8, z],
      [x - 0.81, 13, z - 1],
      [x * 2.2, 17 + rand() * 3, z + 1.26],
    ];
    bough(root, path, 1.24 + rand() * 0.61, bark[i % 4]);
    if (front) {
      bough(
        root,
        [
          [sign * (2.55 + rand()), 1.5, 0.2],
          [sign * 3.5, 0.33, 1.47],
          [sign * 4, -0.32, 4.3],
          [sign * 6.6, -2.3, 6.3],
        ],
        0.67,
        bark[(i + 2) % 4],
      );
    }
    const branch = [
      [x, 9 + rand() * 3, z],
      [x * 1.7, 12 + rand() * 2, z + cos(a) * 2],
      [x * 3.26, 15 + rand() * 2, z + cos(a) * 5],
    ];
    bough(root, branch, 0.77, bark[i % 4]);
    for (let j = 0; j < 6; j++) {
      const s = 2.5 + rand() * 3;
      mesh(
        root,
        ball,
        greens[(i + j) % 5],
        (6 + rand() * 5) * sin(a) + rand(),
        15 + rand() * 6,
        -4 + (7 + rand() * 5) * cos(a),
        s * 1.22,
        s * 0.74,
        s,
      );
    }
  }
  mesh(root, rock, bark[2], 0, 9.1, -4.52, 4, 6, 4.3);
  for (const s of [-1, 1]) {
    bough(
      root,
      [
        [s * 3.68, -2, 0],
        [s * 3.45, 3.1, 0],
        [s * 2.68, 4.68, -0.3],
        [0, 6.1, -1.05],
        [s * -1.69, 7, -2],
      ],
      0.94,
      bark[3],
    );
    for (let k = 0; k < 13; k++) {
      const x = s * (2.64 + rand() * 1.45),
        z = rand() * 2.34,
        h = rand() * 0.49 + 0.13;
      mesh(root, rock, greens[k % 5], x, 0.05, z, 0.64, 0.44, 0.59);
      mesh(root, ball, stem, x, h, z, 0.068, h, 0.065);
      mesh(root, rock, cap, x, 2 * h, z, 0.26, 0.127, 0.26);
      mesh(root, ball, greens[(k + 1) % 5], x, 4.65 + rand() * 1.81, -rand(), 1.09, 0.67, 0.84);
    }
  }
  arch(root, true);
}
function falls(root) {
  const rand = randomStream(83);
  const rocks = [0x2e4558, 0x355563, 0x293b4d, 0x567281].map(clay);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++)
      mesh(
        root,
        rock,
        rocks[i % 4],
        s * (3.62 + rand() * 1.72),
        0.7 + rand() * 4,
        -2.68 + rand() * 1.14,
        1.8,
        3.3,
        1.65,
      );
    mesh(root, rock, rocks[2], s * 1.4, 6.36, -2.6, 3.8, 1.72, 1.91);
  }
  arch(root, false);
  // A pair of old bronze spillway lamps stands just outside the curtain.
  const bronze = clay(0x82511f),
    brass = clay(0xe7ae56),
    core = basic(0xfff5a5);
  for (const s of [-1, 1]) {
    const x = 2.11 * s,
      z = 5.27;
    mesh(root, new T.CylinderGeometry(0.15, 0.27, 3.32, 8), rocks[1], x, -3.99, z);
    for (const y of [-2.43, -2.06, -1.17]) {
      mesh(root, new T.CylinderGeometry(0.33, 0.39, 0.12, 8), brass, x, y, z);
    }
    mesh(root, new T.CylinderGeometry(0.27, 0.26, 0.47, 8), bronze, x, -2.26, z);
    mesh(root, new T.TorusGeometry(0.45, 0.07, 6, 22), brass, x, -1.6, z);
    mesh(root, gem, core, x, -1.6, z, 0.214, 0.391, 0.19);
    mesh(root, gem, brass, x, -0.95, z, 0.138, 0.207, 0.12);
  }
}
function ripple(root, col, r, opacity) {
  const mat = new T.MeshBasicMaterial({
    color: col,
    transparent: true,
    opacity,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const m = mesh(root, new T.RingGeometry(0.965, 1, 64), mat, 0, 0.18, 0, r);
  m.rotation.x = -PI / 2;
  return m;
}
function bubbles(root) {
  const glow = basic(0xcffeff),
    gold = basic(0xffeda6);
  const rings = [0, 1, 2].map(() => ripple(root, 0x87ffff, 1, 0.85));
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    mesh(root, gem, i % 2 ? glow : gold, 2.45 * sin(a), 0.4, 2.45 * cos(a), 0.099, 0.29, 0.099);
  }
  const dots = Array.from({ length: 46 }, (_, i) => mesh(root, ball, i % 3 ? glow : gold, 0, 0, 0, 0.045));
  return (t) => {
    rings.forEach((m, i) => {
      const f = (i / 3 + t * 0.47) % 1;
      m.scale.setScalar(0.58 + 2.71 * f);
      m.material.opacity = 1 - f;
    });
    dots.forEach((d, i) => {
      const f = (i * 0.186 + t * 0.58) % 1,
        r = 1.85 * (1 - f * 0.48) + 0.22 * cos(i);
      const a = i * 7.471 + t * 1.5;
      d.position.set(r * sin(a), 0.12 + f * f * 2.46, r * cos(a));
      d.scale.setScalar(0.06 * (1 - f * f));
    });
  };
}
export function templeEntrances(scene, height) {
  const entries = Object.entries(sanctums).map(([id, v]) => {
    const root = new T.Group();
    root.position.set(v.x, id === 'lake' ? 0 : height(v.x, v.z), v.z);
    root.rotation.y = v.yaw;
    scene.add(root);
    root.visible = false;
    return { id, root, v };
  });
  const wake = new T.Group();
  scene.add(wake);
  const steps = Array.from({ length: 4 }, () => ripple(wake, 0xfffac3, 0.4, 0.81));
  let stamp = 0;
  return (p, dt, t) => {
    for (const e of entries) {
      const { root, v, id } = e;
      root.visible = Math.hypot(v.x - p.x, v.z - p.z) < (id === 'wood' ? 172 : 84);
      if (!root.visible) continue;
      if (!e.frame) {
        if (id === 'lake') e.frame = bubbles(root);
        else {
          (id === 'wood' ? oak : falls)(root);
          const tint = basic(id === 'wood' ? 0xffe395 : 0xc6fffb);
          const flecks = Array.from({ length: 24 }, () =>
            mesh(root, gem, tint, 0, 0, 0, 0.048, 0.089, 0.048),
          );
          e.frame = (time) =>
            flecks.forEach((o, i) => {
              const a = i * 2.39 + time * 0.58;
              o.position.set(1.8 * sin(a), 0.43 + ((i * 0.65 + time * 0.68) % 3.7), 0.61 + 1.37 * cos(a));
            });
        }
      }
      e.frame(t);
    }
    wake.visible = p.treading;
    if (wake.visible) {
      if (t - stamp > 0.215 && p.grounded) {
        const m = steps.shift();
        steps.push(m);
        stamp = m.userData.birth = t;
        m.position.set(p.x, 0.101, p.z);
        m.visible = true;
      }
      for (const m of steps) {
        const f = (t - (m.userData.birth ?? -1)) / 0.85;
        m.scale.setScalar(0.14 + 0.67 * f);
        m.material.opacity = Math.max(0, 1 - f);
      }
    }
  };
}
