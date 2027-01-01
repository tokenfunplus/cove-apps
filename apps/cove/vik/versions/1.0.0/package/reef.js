import * as T from './three.js';
import { city } from './drowned.js';
import { randomStream } from './valley.js';

const { sin, cos, PI, abs, sqrt, max, min } = Math;
const tau = 2 * PI;
const point = (x, y, z) => new T.Vector3(x, y, z);

// Batch each habitat once. Small colonies share a mesh, and are scattered
// from a world-space seed so they stay put when a player circles the reef.
export function sculpt() {
  const pos = [],
    colors = [],
    index = [],
    normal = [];
  const tint = new T.Color(),
    at = new T.Vector3(),
    n = new T.Vector3();
  const boxShape = new T.BoxGeometry(),
    rockShape = new T.DodecahedronGeometry(1, 0);
  const ellipsoid = new T.SphereGeometry(1, 9, 6),
    branchShape = new T.CylinderGeometry(1, 1, 1, 6);
  const m = new T.Matrix4(),
    nm = new T.Matrix3(),
    axis = point(0, 1, 0),
    q = new T.Quaternion();
  function add(shape, color, p, scale, quat, ratio = 1) {
    m.compose(p, quat, scale);
    nm.getNormalMatrix(m);
    const a = shape.attributes,
      b = pos.length / 3;
    tint.setHex(color);
    for (let i = 0; i < a.position.count; i++) {
      at.fromBufferAttribute(a.position, i);
      if (ratio !== 1 && at.y > 0) {
        at.x *= ratio;
        at.z *= ratio;
      }
      at.applyMatrix4(m);
      n.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize();
      pos.push(at.x, at.y, at.z);
      normal.push(n.x, n.y, n.z);
      colors.push(tint.r, tint.g, tint.b);
    }
    if (shape.index) for (const i of shape.index.array) index.push(b + i);
    else for (let i = 0; i < a.position.count; i++) index.push(b + i);
  }
  function block(color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, shape = boxShape) {
    add(shape, color, point(x, y, z), point(w, h, d), q.setFromEuler(new T.Euler(rx, ry, rz)));
  }
  function tube(color, a, b, r, r2 = r) {
    const v = point(...b).sub(point(...a)),
      h = v.length();
    add(
      branchShape,
      color,
      point(...a).addScaledVector(v, 0.5),
      point(r, h, r),
      q.setFromUnitVectors(axis, v.normalize()),
      r2 / r,
    );
  }
  function oval(...args) {
    while (args.length < 10) args.push(0);
    block(...args, ellipsoid);
  }
  function rock(...args) {
    while (args.length < 10) args.push(0);
    block(...args, rockShape);
  }
  function finish() {
    const g = new T.BufferGeometry();
    for (const [key, data] of [
      ['position', pos],
      ['normal', normal],
      ['color', colors],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, 3));
    g.setIndex(index);
    return g;
  }
  return { block, oval, rock, tube, finish };
}

function colony(type) {
  const { oval, rock, tube, finish } = sculpt(),
    rng = randomStream(305 + type);

  if (type === 0) {
    rock(0x25485d, 0, -0.89, 0, 2.51, 1.36, 2.5, 0.091, 0.51);
    for (let i = 0; i < 6; i++) {
      const r = 0.78 + rng() * 0.68;
      rock(
        i === 0 ? 0x245164 : i % 2 ? 0x488781 : 0x407478,
        1.26 * cos(i * 2.4),
        0.12 + rng() * 0.27,
        1.16 * sin(i * 2.4),
        r,
        0.92 * r,
        r * 0.8,
        rng(),
        i * 2.41,
        0.2,
      );
    }
    for (let i = 0; i < 9; i++) {
      const x = 1.4 * cos(i * 2.4),
        z = 1.25 * sin(i * 2.4);
      rock(i % 2 ? 0x57af77 : 0x34ab9e, x, 0.86 + rng() * 0.38, z, 0.61, 0.25, 0.58, 0.21, i, 0.27);
    }
  } else if (type < 3) {
    const red = type === 1 ? 0xf14139 : 0xdd2b75;
    function stem(a, angle, len, r, d) {
      const b = [a[0] + sin(angle) * len, a[1] + cos(angle) * len, a[2] + (rng() - 0.5) * len * 0.68];
      tube(d > 0 ? red : type === 1 ? 0xff7855 : 0xff6aa3, a, b, r, r * 0.69);
      if (d) {
        stem(b, angle * 0.71 + 0.22 + rng() * 0.59, len * (0.61 + 0.24 * rng()), r * 0.7, d - 1);
        stem(b, angle * 0.71 - 0.22 - rng() * 0.59, len * (0.64 + 0.22 * rng()), r * 0.7, d - 1);
      } else
        tube(
          type === 1 ? 0xffc77e : 0xffb1c4,
          b,
          [b[0] + sin(angle) * 0.038, b[1] + 0.071, b[2]],
          r * 0.79,
          0.004,
        );
    }
    for (let i = -1; i <= 1; i++) stem([0, -0.05, 0], i * 0.89, 0.43, 0.086, 3);
  } else if (type === 3) {
    for (let i = 0; i < 7; i++) {
      const x = 0.42 * sin(2.4 * i),
        z = 0.4 * cos(2.4 * i),
        y = 0.36 + i * 0.145;
      const r = 0.49 + 0.21 * rng();
      oval(i % 2 ? 0xec623e : 0xd64370, x, y, z, r, 0.121, r * 0.88, 0, i, 0.048);
      oval(i % 2 ? 0xffbf59 : 0xff8292, x, y + 0.037, z, r * 1.045, 0.058, r * 0.96, 0, i, 0.048);
    }
  } else if (type === 4) {
    for (let i = 0; i < 8; i++) {
      const x = 0.36 * sin(i * 2.42),
        z = 0.36 * cos(i * 2.42),
        h = 0.35 + rng() * 0.94;
      tube(i % 2 ? 0x8f42cd : 0xc84598, [x * 0.54, 0, z * 0.54], [x, h, z], 0.084, 0.16);
      oval(0xff8977, x, h, z, 0.18, 0.073, 0.18);
      oval(0x53115f, x, h + 0.046, z, 0.123, 0.039, 0.127);
    }
  } else if (type === 5) {
    for (let i = 0; i < 10; i++) {
      const a = tau * rng(),
        h = 0.48 + rng() * 1.71,
        x = 0.29 * cos(a),
        z = 0.29 * sin(a);
      tube(i % 2 ? 0x269b83 : 0x91c541, [x, 0, z], [x * 2.5, h, z * 2.5], 0.066, 0.01);
      for (let j = 0; j < 3; j++) {
        const f = 0.22 + 0.22 * j;
        oval(
          j === 2 ? 0x9ecb40 : 0x4ea547,
          x * (1 + f * 2),
          h * f,
          z * (1 + f * 2),
          0.085,
          h * 0.187,
          0.051,
          cos(a + j) * 0.64,
          a,
          0.63 * sin(i + j),
        );
      }
    }
  } else {
    for (let i = 0; i < 41; i++) {
      const a = i * 2.39,
        r = 0.78 * sqrt(rng()),
        h = 0.31 + rng() * 0.65;
      tube(
        i % 2 ? 0x60ac7c : 0x82d672,
        [r * cos(a), 0, r * sin(a)],
        [r * 1.2 * cos(a) + 0.16, h, r * 1.2 * sin(a)],
        0.036,
        0.003,
      );
    }
  }
  return finish();
}

export function gardens(parent, mat, height) {
  const tools = new T.Object3D();
  const meshes = Array.from({ length: 7 }, (_, i) => {
    const m = new T.InstancedMesh(colony(i), mat, 550);
    m.frustumCulled = false;
    parent.add(m);
    return m;
  });
  let lastX, lastZ, lastBand;
  return (x, z, y) => {
    const j = Math.floor(x / 17),
      k = Math.floor(z / 17);
    const band = Math.round(y / 18);
    if (lastX === j && lastZ === k && lastBand === band) return;
    lastBand = band;
    lastX = j;
    lastZ = k;
    for (const m of meshes) m.count = 0;
    for (let i = j - 4; i <= j + 4; i++)
      for (let l = k - 4; l <= k + 4; l++) {
        if ((i - j) ** 2 + (l - k) ** 2 > 20) continue;
        const rng = randomStream((Math.imul(i, 7361209) ^ Math.imul(l, 5302033)) >>> 0);
        function scatter(type, a, b, h, s, angle) {
          const mesh = meshes[type];
          if (mesh.count >= 550 || abs(h - band * 18) > 78) return;
          tools.position.set(a, h, b);
          tools.scale.setScalar(s);
          tools.rotation.set(0.055 * sin(a), angle, 0.066 * sin(b));
          tools.updateMatrix();
          mesh.setMatrixAt(mesh.count++, tools.matrix);
        }
        const count = 3 + Math.floor(rng() * 4);
        for (let q = 0; q < count; q++) {
          const a = (i + rng()) * 17,
            b = (l + rng()) * 17,
            base = height(a, b);
          if (base > -4 || (Math.abs(a - city.x) < 62 && Math.abs(b - city.z) < 13)) continue;
          const near = Math.abs(a + 958) < 40 && Math.abs(b + 149) < 22;
          const s = (0.48 + 1.28 * rng()) * (near ? 1.18 : 0.94);
          const rich = rng() > 0.24 || near;
          if (rich) scatter(0, a, b, base - 0.25 * s, s, 0);
          for (let v = 0; v < 6; v++) {
            const th = 2.4 * v,
              offset = (v < 4 ? 1.23 : 2.5) * s;
            const u = a + offset * sin(th),
              w = b + offset * cos(th);
            const recipe =
              base < -76
                ? v % 3 === 0
                  ? 4
                  : 1 + ((v + q) % 2)
                : rich && v < 4
                  ? 1 + Math.floor(rng() * 5)
                  : rng() < 0.3
                    ? 5
                    : 6;
            if (base < -76 && (!rich || v > 3)) continue;
            const ledge = height(u, w);
            const root = rich && v < 4 && abs(ledge - base) < 1.2 * s ? base + 0.63 * s : ledge - 0.11;
            scatter(recipe, u, w, root, (0.52 + rng() * 0.7) * s, th + rng());
            if (near && v < 3)
              scatter(
                1 + ((q + v) % 2),
                (u + a) * 0.5,
                (w + b) * 0.5,
                base + 0.76 * s,
                (0.94 + 0.58 * v) * s,
                th + 1.27,
              );
          }
        }
      }
    for (const m of meshes) m.instanceMatrix.needsUpdate = true;
  };
}

// A stranded clinker-built longship. The end posts curve back above the
// weathered strakes, and daylight shows through gaps in the ribs and sail.
export function longship() {
  const { tube, oval, block, rock, finish } = sculpt(),
    rng = randomStream(8301);
  const timber = [0x974626, 0xab6430, 0x643326, 0xbb7749, 0x884428],
    gold = 0xe4aa45;
  const width = (z) => 3.29 * Math.pow(max(0, 1 - (z * z) / 151), 0.74);
  const plank = (z, k, s) => [
    s * width(z) * (0.29 + 0.75 * sin((k + 0.3) * 0.141)) - 0.22 * k * 0.3,
    0.27 + k * 0.345 + z * z * 0.021 + s * 0.17 * width(z),
    z,
  ];
  for (const side of [-1, 1]) {
    for (let k = 0; k < 11; k++)
      for (let j = -12; j < 12; j++) {
        if (side === -1 && j < 0 && j > -6 && k > 2 && k < 9 && rng() < 0.7) continue;
        const a = plank(j, k, side),
          b = plank(j + 1, k, side);
        const dx = b[0] - a[0],
          dy = b[1] - a[1];
        block(
          timber[Math.floor(rng() * 5)],
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          j + 0.5,
          0.215,
          0.386,
          Math.hypot(dx, dy, 1) + 0.13,
          -Math.atan2(dy, Math.hypot(dx, 1)),
          Math.atan2(dx, 1),
          -0.46 * side * (1 - k / 10),
        );
        if (k === 10) tube(gold, a, b, 0.078);
      }
    for (let j = -11; j <= 11; j += 2) {
      let p = [0, -0.8, j];
      for (let k = 0; k < 12; k += 2) {
        const a = plank(j, k, side);
        tube(0x5e3628, p, a, 0.164);
        p = a;
      }
      if (Math.abs(j) < 9) {
        const [x, y, z] = plank(j, 9, side);
        oval(j % 4 === 1 ? 0xc94130 : 0x2b6975, x + side * 0.18, y, z, 0.119, 0.735, 0.735);
        oval(gold, x + side * 0.208, y, z, 0.106, 0.61, 0.61);
        oval(0x743126, x + side * 0.228, y, z, 0.101, 0.51, 0.51);
        oval(0xd5a358, x + side * 0.23, y, z, 0.19, 0.19, 0.19);
      }
    }
    let a = [-0.71, 6.66, 12 * side];
    for (let i = 1; i <= 21; i++) {
      const u = i * 0.202,
        b = [-0.71, 6.6 + 1.69 * (1 - Math.cos(u)), (12 + 1.59 * sin(u)) * side];
      tube(i > 14 ? gold : 0x8a4a2c, a, b, 0.37 - i * 0.009);
      a = b;
    }
    oval(gold, ...a, 0.4, 0.34, 0.49);
    for (let j = 0; j < 7; j++) {
      const x = side * (0.2 + 0.38 * j);
      block(timber[j % 5], x - 0.41, 2.73 + side * j * 0.071, 0.24, 0.37, 0.18, 18 - j * 1.17, 0, 0, 0.15);
    }
  }
  for (let j = -11; j < 12; j++) {
    block(0x573329, -0.11, -0.94 + 0.022 * j * j, j, width(j) * 0.67, 2.9, 1.11, -j * 0.044);
    rock(0x275355, 1.6, -1.02, j, 1.94, 1.5, 1.54, 0, j);
    if (j % 3 !== 0) {
      const a = plank(j, 10, 1);
      for (let k = 0; k < 6; k++) {
        const x = a[0] + rng() * 0.16,
          z = j + rng() * 0.56;
        tube(
          k % 2 ? 0xb43f44 : 0xe46237,
          [x, a[1] - 0.22, z],
          [x + rng() * 0.35, a[1] + rng() * 0.65, z + 0.24 * rng()],
          0.069,
          0.021,
        );
      }
    }
  }
  tube(0x723c28, [0, 1, 0], [-3.19, 15, 0], 0.365, 0.207);
  tube(0x774734, [-2.5, 10.3, -5.2], [-3.16, 14, 5.2], 0.16);
  for (const side of [-1, 1]) {
    tube(0x61402d, [-2.85, 13.2, 0], [-0.55, 6.3, side * 11.4], 0.048);
    tube(0x6c5241, [-2.51, 11.88, 0], [side * 3.12, 3.48, 1.16], 0.053);
  }
  for (let i = -9; i < 10; i++) {
    const z = i * 0.5,
      top = 12.08 + z * 0.353,
      length = 1 + rng() * 1.58 + 3.18 * (0.5 + 0.5 * sin(i * 0.56));
    const hue = Math.floor((i + 9) / 3) % 2 ? 0xf2d59e : 0xcd4932;
    for (let j = 0; j < 5; j++) {
      const u = (j + 0.5) / 5;
      block(
        hue,
        -2.82 - z * 0.061 + sin(PI * u) * 1.09 + u * 0.65,
        top - length * u,
        z + 0.25 * u,
        0.069,
        length * 0.219,
        0.52,
        0.049,
        0,
        Math.atan2(3.4 * cos(PI * u) + 0.65, length),
      );
    }
  }
  for (let i = 0; i < 89; i++) {
    const z = rng() * 29 - 14;
    rock(
      i % 3 ? 0x407f78 : 0xb84844,
      -2 - rng() * 2.1,
      0.21 + sin(z) * 0.32,
      z,
      0.42 + rng(),
      rng() * 0.82,
      0.61,
      rng(),
      i,
      rng(),
    );
  }
  return finish();
}

export function gateway() {
  const { block, tube, rock, finish } = sculpt(),
    rng = randomStream(8312);
  const stone = [0x537486, 0x577d8c, 0x74a099, 0x65928e],
    gilt = 0xecc168;
  for (let s of [-1, 1]) {
    for (let k = -7; k < 8; k++) {
      block(stone[(k + 8) % 4], 0, k + 0.15, s * 6, 1.74, 0.967, 1.64, 0, rng() * 0.07);
      if (k === 0 || k === 6 || k === 7) block(0x304f63, 0, k + 0.11, s * 6, 2.21, 0.47, 2.4);
    }
    for (let side of [-1, 1]) {
      block(gilt, side * 0.88, 3.3, s * 6, 0.043, 5.62, 0.098);
      block(0x1d5766, side * 0.92, 3.6, s * 6, 0.11, 1.56, 1.56, 0.785);
      block(gilt, side * 1.01, 3.6, s * 6, 0.09, 1.27, 1.27, 0.785);
      block(0x115764, side * 1.08, 3.6, s * 6, 0.09, 1.01, 1.01, 0.785);
      block(0x78ffe4, side * 1.15, 3.6, s * 6, 0.11, 0.57, 0.57, 0.785);
    }
    for (let j = 0; j < 4; j++) {
      block(stone[j % 4], 0, -0.53 - j * 0.72, s * 6, 2.86 + j * 0.51, 0.69, 2.56 + j * 0.52);
    }
    for (let k = 0; k < 6; k++) {
      if (s < 0)
        block(
          k % 2 ? 0x607d85 : 0x648d90,
          k * 2 - 5,
          -2.44,
          0,
          1.92,
          0.58,
          9.32,
          0.01,
          0.021 * rng(),
          0.036 * rng(),
        );
      block(k % 2 ? 0x41867d : 0x2a776d, k * 2 - 5, -2.12, s * 4.47, 1.983, 0.38, 0.63);
    }
    for (let i = 0; i < 30; i++) {
      rock(
        i % 3 ? 0x469080 : 0x1b7f72,
        rng() * 5 - 2.5,
        -1.93 + rng(),
        s * (4.91 + rng() * 2.5),
        0.4 + rng(),
        0.42,
        0.73,
        rng(),
        i,
      );
    }
  }
  for (let i = 0; i < 21; i++) {
    const t = ((i + 0.5) / 21) * PI,
      z = cos(t),
      y = sin(t);
    block(stone[i % 4], 0, 6.62 + 5.9 * y, 6 * z, 1.87, i === 10 ? 2.54 : 1.79, 0.932, PI / 2 - t);
    for (let side of [-1, 1]) {
      block(0x315669, side * 0.938, 6.62 + 5.9 * y, 6 * z, 0.14, 1.21, 0.89, PI / 2 - t);
      block(gilt, side * 1.026, 6.62 + 5.9 * y, 6 * z, 0.084, 0.098, 0.93, PI / 2 - t);
      if (i % 2 === 0)
        block(0x7cfff1, side * 1.064, 6.62 + 5.9 * y, 6 * z, 0.11, 0.29, 0.29, PI / 2 - t + 0.78);
    }
    if (i % 3 === 0)
      for (let j = 0; j < 5; j++) {
        const tip = [rng() * 1.1, 5.6 + 5.9 * y - rng() * 2.53, 6 * z + rng() * 0.7];
        tube(0x238776, [0.2, 6.74 + 5.9 * y, 6 * z], tip, 0.094, 0.016);
      }
  }
  return finish();
}

function fish(kind) {
  const { tube, oval, block, finish } = sculpt();
  const skin = [0x1cc9ec, 0xffb923, 0xff7845, 0x87dbdc][kind];
  const fin = [0xcaff44, 0xff701f, 0xffad25, 0x459bcc][kind];
  const h = [0.139, 0.23, 0.167, 0.11][kind];
  oval(skin, 0, 0, 0, 0.119, h, 0.381);
  oval(0xffecd1, 0, -0.36 * h, -0.069, 0.105, 0.681 * h, 0.261);
  for (const s of [-1, 1]) {
    oval(0x153256, s * 0.086, h * 0.23, -0.21, 0.03, 0.043, 0.049);
    oval(0xe1ffff, s * 0.111, h * 0.27, -0.225, 0.012, 0.017, 0.018);
    oval(fin, s * 0.108, -h * 0.21, 0.01, 0.077, 0.021, 0.128, 0.11, s * 0.72);
    oval(fin, 0, s * 0.091, 0.42, 0.028, 0.168, 0.081, s * 0.848);
    if (kind === 1 || kind === 2) {
      oval(kind === 1 ? 0x173456 : 0xfff2d9, 0, 0, s * 0.128, 0.117, h * 0.982, 0.043, -0.174);
    }
  }
  oval(fin, 0, h * 0.83, 0.031, 0.04, h * 0.24, 0.195, -0.22);
  return finish();
}

export function shoals(parent, mat, height) {
  const dummy = new T.Object3D(),
    rng = randomStream(1683);
  const fishMeshes = Array.from({ length: 4 }, (_, i) => {
    const m = new T.InstancedMesh(fish(i), mat, 220);
    m.frustumCulled = false;
    parent.add(m);
    return m;
  });
  const schools = [];
  const add = (x, y, z, species, count, span, phase) => {
    const swarm = [];
    for (let i = 0; i < count; i++)
      swarm.push([rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1, rng() * tau, 0.48 + rng() * 0.93]);
    schools.push({ x, y, z, species, swarm, span, phase });
  };
  add(-955, -7.7, -144, 1, 32, 6, 1.3);
  add(-971, -11.6, -147, 0, 76, 10, 2.8);
  add(-984, -8, -141, 2, 27, 5, 5.3);
  add(-991, -28, -147, 3, 63, 11, 2.3);
  add(-1052, -48, -151, 1, 56, 8, 4.1);
  add(-1078, -54, -156, 0, 75, 13, 2.1);
  add(-1038, -37, -145, 2, 36, 8, 5.03);
  const main = schools.length;
  let cell;
  return (p, t) => {
    const j = Math.floor(p.x / 43),
      k = Math.floor(p.z / 43);
    if (cell !== j + ',' + k) {
      cell = j + ',' + k;
      schools.length = main;
      for (let i = j - 2; i <= j + 2; i++)
        for (let l = k - 2; l <= k + 2; l++) {
          const pick = randomStream((Math.imul(i, 336121) ^ Math.imul(l, 966869)) >>> 0);
          const a = (i + 0.22 + pick() * 0.56) * 43,
            b = (l + 0.25 + pick() * 0.5) * 43;
          const ground = height(a, b);
          if (ground > -9) continue;
          // Separate layers of life keep open water legible when neither
          // the sea floor nor the swell above is in view.
          for (
            let depth = 19 + pick() * 11;
            depth < -ground - 5 && ground < -50;
            depth += 29 + pick() * 8
          ) {
            add(
              a + pick() * 21 - 10,
              -depth,
              b + pick() * 21 - 10,
              Math.floor(pick() * 4),
              18 + Math.floor(pick() * 24),
              7 + pick() * 8,
              pick() * tau,
            );
          }
          add(
            a,
            ground * (0.24 + 0.49 * pick()),
            b,
            Math.floor(pick() * 4),
            18 + Math.floor(pick() * 29),
            5 + pick() * 6,
            pick() * tau,
          );
        }
    }
    for (const m of fishMeshes) m.count = 0;
    for (const school of schools) {
      const { x, y, z, species, swarm, span, phase } = school;
      if ((x - p.x) ** 2 + (z - p.z) ** 2 > 58 * 58 || abs(y - p.y) > 51) continue;
      const m = fishMeshes[species];
      const speed = 0.311 + 0.04 * species;
      for (const [u, v, w, r, s] of swarm) {
        if (m.count >= m.instanceMatrix.count) break;
        const a = phase + t * speed + u * 0.85 + sin(t + r) * 0.049;
        let px = x + span * (1 + w * 0.238) * cos(a),
          pz = z + span * (1 + w * 0.29) * sin(a) * 0.81,
          py = y + v * 0.19 * span + 0.55 * sin(r + t * 0.86);
        const dx = px - p.x,
          dy = py - p.y - 1,
          dz = pz - p.z;
        const avoid = max(0, 1 - Math.hypot(dx, dy, dz) / 6);
        px += dx * avoid * 1.24;
        pz += dz * avoid * 1.24;
        py += avoid * (dy < 0 ? -1.46 : 1.46);
        if (height(px, pz) > py - 0.54) continue;
        dummy.position.set(px, py, pz);
        dummy.rotation.set(
          0.12 * cos(r + t),
          PI - a + 0.092 * sin(r + 8 * t) + avoid * 0.7 * v,
          0.113 * cos(t + r),
          'YXZ',
        );
        dummy.scale.setScalar(s * (species === 3 ? 1.31 : 1));
        dummy.updateMatrix();
        m.setMatrixAt(m.count++, dummy.matrix);
      }
    }
    for (const m of fishMeshes) m.instanceMatrix.needsUpdate = true;
  };
}
