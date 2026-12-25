import * as T from './three.js';
import { ripe } from './island.js';

export function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
const rng = random(17);
const pick = (a) => a[Math.floor(rng() * a.length)];
const tau = Math.PI * 2;
const up = new T.Vector3(0, 1, 0);
const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const geom = {
  pebble: new T.DodecahedronGeometry(1),
  ball: new T.DodecahedronGeometry(1, 1),
  cube: new T.BoxGeometry(1, 1, 1),
  post: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  cone: new T.ConeGeometry(0.5, 1, 10),
  plank: new T.CylinderGeometry(1, 1, 1, 7),
};

export function group(parent, x = 0, y = 0, z = 0) {
  const obj = new T.Group();
  if (parent) parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}

function piece(parent, shape, color, x, y, z, w, h, d) {
  const obj = new T.Mesh(shape, material);
  obj.userData.tint = new T.Color(color);
  obj.position.set(x, y, z);
  obj.scale.set(w, h, d);
  parent.add(obj);
  return obj;
}
export const box = (p, c, ...a) => piece(p, geom.cube, c, ...a);
export const rock = (p, c, x, y, z, w, h = w, d = w) => piece(p, geom.pebble, c, x, y, z, w, h, d);
export const ball = (p, c, x, y, z, w, h = w, d = w) => piece(p, geom.ball, c, x, y, z, w, h, d);
export const post = (p, c, x, y, z, w, h) => piece(p, geom.post, c, x, y, z, w, h, w);
function branch(p, c, a, b, r) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const m = post(p, c, a[0] + v.x / 2, a[1] + v.y / 2, a[2] + v.z / 2, 2 * r, v.length());
  m.quaternion.setFromUnitVectors(up, v.normalize());
  return m;
}

// One vertex-coloured draw per static assembly, including parts with different paints.
export function batch(root, skip = []) {
  const parts = [];
  root.updateWorldMatrix(true, true);
  function visit(obj) {
    if (skip.includes(obj)) return;
    if (obj.isMesh) parts.push(obj);
    obj.children.forEach(visit);
  }
  visit(root);
  if (!parts.length) return;
  const inv = root.matrixWorld.clone().invert();
  let count = 0;
  for (const o of parts) count += o.geometry.attributes.position.count;
  const pos = new Float32Array(count * 3),
    norm = new Float32Array(count * 3),
    colors = new Float32Array(count * 3);
  const indices = [],
    v = new T.Vector3(),
    color = new T.Color();
  let offset = 0;
  for (const o of parts) {
    const g = o.geometry,
      a = g.attributes;
    const matrix = inv.clone().multiply(o.matrixWorld);
    const normal = new T.Matrix3().getNormalMatrix(matrix);
    const tint = o.userData.tint || o.material.color;
    if (!a.normal) g.computeVertexNormals();
    for (let i = 0; i < a.position.count; i++) {
      const k = (i + offset) * 3;
      v.fromBufferAttribute(a.position, i).applyMatrix4(matrix).toArray(pos, k);
      v.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal).normalize().toArray(norm, k);
      color.copy(tint);
      if (a.color) color.multiply(v.fromBufferAttribute(a.color, i));
      color.toArray(colors, k);
    }
    if (g.index) for (const index of g.index.array) indices.push(index + offset);
    else for (let i = 0; i < a.position.count; i++) indices.push(i + offset);
    offset += a.position.count;
    o.removeFromParent();
  }
  const g = new T.BufferGeometry();
  for (const [name, arr] of [
    ['position', pos],
    ['normal', norm],
    ['color', colors],
  ])
    g.setAttribute(name, new T.BufferAttribute(arr, 3));
  g.setIndex(indices);
  const obj = new T.Mesh(g, material);
  obj.castShadow = obj.receiveShadow = true;
  root.add(obj);
  return obj;
}

const leaf = ['#499342', '#6cac3e', '#96c646', '#bbd94c'];
const stone = ['#8e8981', '#a5998c', '#bfb399', '#777875', '#737a79'];
const wood = ['#ca8651', '#df9b60', '#d08a4d', '#e3a765'];
const pink = ['#de647d', '#fa8e93', '#ffb4ad', '#ffd5c7'];
const blooms = ['#fffcda', '#fffcda', '#ffc935', '#ffa4a7', '#f67c63'];
function flower(p, x, z, h, c) {
  post(p, 0x539738, x, h / 2, z, 0.024, h);
  const head = group(p, x, h, z);
  head.rotation.x = rng() * 0.75;
  for (let j = 0; j < 5; j++) {
    const a = (tau * j) / 5;
    rock(head, c, 0.058 * Math.cos(a), 0, 0.058 * Math.sin(a), 0.049, 0.034, 0.049);
  }
  rock(head, 0xffaf23, 0, 0.024, 0, 0.043, 0.039, 0.043);
}
function shrub(p, x, z, w, h, flowers = 0) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 9);
    const s = 0.44 + rng() * 0.16;
    rock(
      p,
      leaf[i < 2 ? 2 : Math.floor(rng() * 3)],
      x + w * r * Math.cos(a),
      h * (0.59 - 0.38 * r),
      z + w * 0.74 * r * Math.sin(a),
      s * w,
      s * h,
      s * w,
    ).rotation.y = a;
  }
  for (let i = 0; i < flowers; i++) {
    const a = 2.4 * i;
    rock(
      p,
      pick(blooms),
      x + w * 0.73 * Math.cos(a),
      h * (0.68 + rng() * 0.23),
      z + w * 0.46 * Math.sin(a),
      0.08,
      0.08,
      0.08,
    );
  }
}
function tree(parent, x, z, scale, palette) {
  const p = group(parent, x, 0, z);
  p.scale.setScalar(scale);
  const bark = 0x885238;
  post(p, bark, 0, 0.65, 0, 0.38, 1.45);
  for (let j = 0; j < 5; j++) {
    const a = j * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a);
    branch(p, bark, [0, 0.29, 0], [dx * 0.45, 0.02, dz * 0.45], 0.09);
    branch(p, bark, [0, 0.66, 0], [dx * 0.65, 1.65, dz * 0.65], 0.116);
    const c = group(p, dx * 0.73, 1.72 + rng() * 0.34, dz * 0.73);
    for (let i = 0; i < 7; i++) {
      const k = 2.4 * i,
        r = 0.22 + 0.32 * rng();
      const h = rng() * 0.48;
      rock(
        c,
        palette[h < 0.13 ? 0 : h < 0.34 ? 1 : 2],
        r * Math.cos(k),
        h,
        r * Math.sin(k),
        0.57,
        0.53,
        0.56,
      ).rotation.y = k;
    }
  }
  for (let i = 0; i < 16; i++) {
    const k = i * 2.4,
      y = i / 16,
      r = (1 - y) * 0.95;
    rock(
      p,
      palette[1 + Math.floor(y * 3)],
      r * Math.cos(k),
      2.33 + 0.73 * y,
      r * Math.sin(k),
      0.56,
      0.46,
      0.56,
    ).rotation.y = k;
  }
  shrub(p, -0.29, 0.13, 0.45, 0.47, 4);
  shrub(p, 0.36, 0.09, 0.37, 0.35);
}

function edge(t) {
  const r = 1 + 0.031 * Math.sin(5 * t) + 0.024 * Math.sin(8 * t + 0.4) + 0.009 * Math.cos(17 * t);
  return [Math.cos(t) * 6.4 * r, Math.sin(t) * 4.45 * r];
}
export function bank(parent, levels) {
  const n = 96;
  for (let j = 1; j < levels.length; j++) {
    const vertices = [];
    for (let i = 0; i < n; i++) {
      const [x, z] = edge((i * tau) / n),
        [u, v] = edge(((i + 1) * tau) / n);
      const [r, h] = levels[j - 1],
        [r2, h2] = levels[j];
      vertices.push(
        x * r,
        h,
        z * r,
        u * r,
        h,
        v * r,
        x * r2,
        h2,
        z * r2,
        u * r,
        h,
        v * r,
        u * r2,
        h2,
        v * r2,
        x * r2,
        h2,
        z * r2,
      );
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    piece(parent, g, levels[j][2], 0, 0, 0, 1, 1, 1);
  }
}

function dock(p) {
  box(p, 0x855140, -0.47, -0.26, 5, 0.15, 0.17, 3.22);
  box(p, 0x855140, 0.47, -0.26, 5, 0.15, 0.17, 3.22);
  for (let i = 0; i < 11; i++)
    box(
      p,
      pick(wood),
      0,
      -0.012 - i * 0.011,
      3.66 + i * 0.29,
      1.55 + rng() * 0.09,
      0.15,
      0.266,
    ).rotation.y = (rng() - 0.5) * 0.03;
  for (const x of [-0.77, 0.77]) {
    for (let i = 0; i < 3; i++) {
      const z = 3.75 + i * 1.26;
      post(p, 0x8b5236, x, -0.31, z, 0.215, 1.33);
      post(p, 0xf4ca87, x, 0.36, z, 0.22, 0.034);
      post(p, 0xc2884c, x, 0.38, z, 0.126, 0.01);
      for (let j = 0; j < 3; j++) post(p, 0xe2bd86, x, 0.135 + j * 0.051, z, 0.244, 0.038);
      if (i < 2)
        for (let j = 0; j < 7; j++) {
          const knot = (k) => [x, 0.165 - 0.25 * Math.sin((k * Math.PI) / 7), z + k * 0.18];
          branch(p, 0xe2b377, knot(j), knot(j + 1), 0.024);
        }
    }
  }
}
function lighthouse(p, x, z) {
  const isle = group(p, x, -0.75, z);
  isle.scale.setScalar(0.717);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    rock(isle, pick(stone), Math.cos(a) * 1.35, rng() * 0.39, Math.sin(a), 0.48, 0.65, 0.53);
  }
  rock(isle, 0x8da652, 0, 0.37, 0, 1.76, 0.64, 1.35);
  for (let i = 0; i < 3; i++) {
    const g = new T.CylinderGeometry(0.51 - i * 0.06, 0.57 - i * 0.06, 0.64, 14);
    piece(isle, g, i === 1 ? 0xe54732 : 0xfff6df, 0, 1.18 + i * 0.64, 0, 1, 1, 1);
    box(isle, 0x263c48, 0.04, 1.2 + i * 0.64, 0.56 - i * 0.06, 0.16, 0.26, 0.06);
  }
  post(isle, 0x733827, 0, 2.86, 0, 1.13, 0.12);
  post(isle, 0xffda67, 0, 3.17, 0, 0.65, 0.56);
  for (let i = 0; i < 8; i++)
    post(
      isle,
      0x913e29,
      0.36 * Math.cos((i * tau) / 8),
      3.18,
      0.36 * Math.sin((i * tau) / 8),
      0.043,
      0.55,
    );
  piece(isle, geom.cone, 0xdc4127, 0, 3.63, 0, 1.12, 0.53, 1.12);
  post(isle, 0x793520, 0, 3.96, 0, 0.07, 0.29);
  rock(isle, 0xffcd5d, 0, 4.11, 0, 0.09, 0.09, 0.09);
}
function fence(p, x, z, n, rot = 0) {
  const row = group(p, x, 0, z);
  row.rotation.y = rot;
  for (let i = 0; i <= n; i++) {
    const h = 0.66 + rng() * 0.13;
    box(row, 0xf9c989, i, h / 2, 0, 0.155, h, 0.16);
    box(row, 0xffe2a5, i, h, 0, 0.19, 0.066, 0.19);
    if (i < n) for (const y of [0.24, 0.5]) box(row, 0xc58752, i + 0.5, y, 0, 1, 0.115, 0.09);
  }
}

export function mailbox(p) {
  const mail = group(p, -3.38, 0, 1.39);
  mail.rotation.y = 0.43;
  post(mail, 0x9b5938, 0, 0.44, 0, 0.133, 0.88);
  post(mail, 0xfde2a1, 0, 0.75, 0, 0.156, 0.096);
  box(mail, 0x923825, 0, 0.83, 0, 0.54, 0.07, 0.6);
  box(mail, 0xe74828, 0, 0.99, 0, 0.49, 0.29, 0.54);
  post(mail, 0xe74828, 0, 1.11, 0, 0.494, 0.54).rotation.x = Math.PI / 2;
  box(mail, 0x862c20, 0, 1.16, 0.272, 0.325, 0.051, 0.02);
  box(mail, 0xffeeac, 0, 1, 0.275, 0.258, 0.105, 0.029);
  box(mail, 0x894832, 0.27, 1.21, 0.06, 0.044, 0.47, 0.065);
  box(mail, 0xffb325, 0.27, 1.43, 0.19, 0.051, 0.17, 0.28);
  batch(mail);
  return mail;
}
export const beds = Array.from({ length: 6 }, (_, i) => [
  1.18 + (i % 3) * 1.31,
  -0.17 + Math.floor(i / 3) * 1.29,
]);
export function landscape(world) {
  const p = group(world);
  bank(p, [
    [0, 0],
    [0.945, 0, 0x98c754],
    [0.994, -0.1, 0x88bc45],
    [1, -0.26, 0x81a43f],
    [1.045, -0.62, 0xd7a85c],
    [1.07, -0.87, 0xe7c37b],
  ]);
  for (let i = 0; i < 115; i++) {
    const a = (tau * i) / 115;
    const [x, z] = edge(a);
    if (z > 3 && Math.abs(x) < 1) continue;
    const r = 0.989 + rng() * 0.066;
    const s = 0.21 + rng() * 0.4;
    rock(p, pick(stone), x * r, -0.59, z * r, s * 1.34, 0.18 + s * 0.65, s).rotation.y = a;
    if (rng() > 0.61) rock(p, pick(stone), x * r * 1.1, -0.72, z * r * 1.1, s * 0.57, s * 0.46, s * 0.48);
  }
  for (let i = 0; i < 420; i++) {
    const a = rng() * tau,
      r = 0.12 + Math.sqrt(rng()) * 0.85;
    const x = Math.cos(a) * 6.4 * r,
      z = Math.sin(a) * 4.44 * r;
    if ((x > 0.46 && x < 4.58 && z > -0.83 && z < 1.8) || (x < -0.55 && z < 0.54 && x > -4.4)) continue;
    if (Math.abs(x) < 0.82 && z > 3.38) continue;
    if (i % 2)
      piece(
        p,
        geom.plank,
        pick([0xa3cf5e, 0x91bd48, 0xaacc53]),
        x,
        0.003,
        z,
        0.08 + rng() * 0.21,
        0.004,
        0.065 + rng() * 0.09,
      );
    if (r > 0.71 || Math.abs(x) > 4.44) {
      if (i % 5 === 0) flower(p, x, z, 0.15 + rng() * 0.18, pick(blooms));
      else
        for (let k = 0; k < 3; k++)
          rock(
            p,
            pick([0x6eac3f, 0xb0db4a, 0x7ebc38]),
            x + k * 0.048,
            0.063,
            z,
            0.028,
            rng() * 0.1 + 0.05,
            0.038,
          ).rotation.z = 0.6 - k * 0.6;
    }
  }
  // Winding limestone path between the doorstep and the jetty.
  for (const [i, [x, z]] of [
    [-2.44, 0.66],
    [-2.29, 1.14],
    [-1.78, 1.44],
    [-1.21, 1.69],
    [-0.7, 2],
    [-0.32, 2.47],
    [-0.12, 2.96],
    [0, 3.39],
  ].entries()) {
    const tile = piece(
      p,
      geom.plank,
      pick([0xf2d799, 0xffe6b3, 0xe7c793]),
      x,
      0.035,
      z,
      0.407,
      0.075,
      0.287,
    );
    tile.rotation.y = i * 0.37;
  }
  dock(p);
  tree(p, -4.75, 0.47, 0.84, leaf);
  tree(p, 3.66, -2.29, 1.02, pink);
  tree(p, 1.43, -3.36, 0.54, leaf);
  tree(p, 5.32, -0.73, 0.57, leaf);
  fence(p, 0.82, -2.23, 2);
  fence(p, 4.68, 1.28, 2, 1.48);
  fence(p, -3.92, 2.79, 2, -0.25);
  for (const [x, z, w, h] of [
    [-3.6, 0.3, 0.56, 0.57],
    [-3.9, 1.22, 0.39, 0.4],
    [-1.16, 0.1, 0.45, 0.45],
    [1.02, -2.17, 0.38, 0.46],
    [2, -1.84, 0.67, 0.53],
    [4.27, 1.46, 0.28, 0.37],
    [-2.1, 3.24, 0.45, 0.45],
    [2.5, 3, 0.37, 0.39],
    [5.18, 0.64, 0.49, 0.49],
  ])
    shrub(p, x, z, w, h, 6);
  for (const [x, z] of [
    [-3.03, 2],
    [-3.51, 1],
    [-1.49, 0.73],
    [1.69, 2.92],
    [4.8, 1.28],
    [0.43, -1.45],
    [1.15, -1.36],
  ]) {
    const color = pick(blooms);
    for (let i = 0; i < 8; i++)
      flower(
        p,
        x + (rng() - 0.5) * 0.84,
        z + (rng() - 0.5) * 0.55,
        0.14 + rng() * 0.25,
        i % 3 ? color : 0xfffcdf,
      );
  }
  lighthouse(p, 5.1, -5.5);
  for (const [x, z, s] of [
    [-7.7, 1, 0.48],
    [-7.22, 1.73, 0.3],
    [6.33, 4, 0.7],
    [7.23, 3.68, 0.39],
    [-6.3, -4, 0.6],
    [-5.68, -4.3, 0.38],
    [2.37, -6.77, 0.2],
  ])
    rock(p, pick(stone), x, -0.73, z, s, s * 0.86, s * 0.93);
  return batch(p);
}

// Build a small reusable set of meshes. A crop's age changes only on rest.
export function bedModel(crop) {
  const p = group();
  box(p, 0x965735, 0, 0.063, 0, 1.28, 0.13, 1.25);
  box(p, crop?.wet ? 0x6a3829 : 0xb47544, 0, 0.138, 0, 1.2, 0.062, 1.17);
  for (const k of [-1, 1]) {
    box(p, 0xe3a85d, k * 0.612, 0.128, 0, 0.055, 0.126, 1.24);
    box(p, 0xf3be76, 0, 0.128, k * 0.591, 1.26, 0.126, 0.055);
  }
  for (const x of [-0.34, 0, 0.34]) {
    box(p, crop?.wet ? 0x7b422e : 0xc58750, x, 0.16, 0, 0.245, 0.051, 1.08);
  }
  if (crop)
    for (const [i, [x, z]] of [
      [-0.26, -0.22],
      [0.23, -0.19],
      [0, 0.24],
    ].entries()) {
      const base = group(p, x, 0.17, z);
      const size = ripe(crop) ? 1 : crop.age === 0 ? 0.51 : 0.78;
      base.scale.setScalar(size);
      base.rotation.y = (i - 1) * 0.38;
      const h = crop.kind === 2 ? 0.84 : 0.29;
      post(base, 0x54823c, 0, h / 2, 0, 0.05, h);
      for (let j = 0; j < 4; j++) {
        const leaf = group(base, 0, h * 0.54, 0);
        leaf.rotation.y = j * 2.4;
        rock(leaf, j % 2 ? 0x389339 : 0x70b935, 0.126, 0.12, 0, 0.2, 0.072, 0.105).rotation.z = 0.81;
      }
      if (ripe(crop)) {
        if (crop.kind === 0) {
          ball(base, 0xff7819, 0, 0.052, 0, 0.147, 0.19, 0.147);
          ball(base, 0xffa339, 0.02, 0.093, 0.015, 0.134, 0.144, 0.133);
        } else if (crop.kind === 1) {
          ball(base, 0xf13235, 0.02, 0.158, 0.103, 0.147, 0.158, 0.14);
          rock(base, 0xffab76, 0.05, 0.2, 0.23, 0.023, 0.025, 0.02);
          rock(base, 0x438a34, 0.02, 0.295, 0.09, 0.118, 0.045, 0.1);
        } else {
          const head = group(base, 0, h, 0);
          head.rotation.x = -0.47;
          for (let j = 0; j < 9; j++) {
            const a = (j * tau) / 9;
            rock(
              head,
              0xffc127,
              0.168 * Math.cos(a),
              0.168 * Math.sin(a),
              0,
              0.11,
              0.074,
              0.052,
            ).rotation.z = a;
          }
          ball(head, 0x87402a, 0, 0, 0.01, 0.134, 0.134, 0.081);
        }
      }
    }
  batch(p);
  return p;
}
