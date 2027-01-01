import { cloudWhale, ancient, plesiosaur } from './titans.js';
import { mountainDrake } from './mountain-drake.js';
import * as T from './three.js';
import { cel } from './cel.js';

const { sin, cos, PI, hypot, max, min } = Math;
const sides = [-1, 1],
  V = (x, y, z) => new T.Vector3(x, y, z);
const paint = cel(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 'coat');
export function joint(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent?.add(g);
  return g;
}
// Each joint has one vertex-painted mesh. The spine sections carry both
// radii, so a cheekbone, a rib cage and a fluke all have different profiles.
export function painter(parent) {
  const verts = [],
    inks = [],
    color = new T.Color();
  function face(a, b, c, tint) {
    color.set(tint);
    verts.push(...a, ...b, ...c);
    for (let j = 0; j < 3; j++) inks.push(color.r, color.g, color.b);
  }
  function skin(rows, top, belly = top, n = 12) {
    let last;
    for (const [z, y, rx, ry, x = 0] of rows) {
      const row = [];
      for (let j = 0; j < n; j++) {
        const a = (PI * 2 * j) / n;
        row.push([x + sin(a) * rx, y + cos(a) * ry, z]);
      }
      if (last)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n,
            m = cos(((j + 0.5) * 2 * PI) / n) < -0.38 ? belly : top;
          face(last[j], row[j], last[k], m);
          face(last[k], row[j], row[k], m);
        }
      last = row;
    }
  }
  function oval(x, y, z, rx, ry, rz, tint, angle = 0, n = 9) {
    const rings = [];
    for (let j = 0; j <= 6; j++) {
      const a = (PI * j) / 6;
      rings.push([z - rz * cos(a), y + angle * cos(a), rx * sin(a), ry * sin(a), x]);
    }
    skin(rings, tint, tint, n);
  }
  function rod(a, b, r, s, tint, n = 8) {
    const d = V(...b)
        .sub(V(...a))
        .normalize(),
      u = V(absY(d) > 0.9 ? 1 : 0, absY(d) > 0.9 ? 0 : 1, 0)
        .cross(d)
        .normalize(),
      v = d.clone().cross(u);
    let prev;
    for (let i = 0; i <= n; i++) {
      const t = (i * 2 * PI) / n;
      const w = u.clone().multiplyScalar(cos(t)).addScaledVector(v, sin(t));
      const l = V(...a)
          .addScaledVector(w, r)
          .toArray(),
        k = V(...b)
          .addScaledVector(w, s)
          .toArray();
      if (prev) {
        face(prev[0], l, k, tint);
        face(prev[0], k, prev[1], tint);
        face(a, l, prev[0], tint);
        face(b, prev[1], k, tint);
      }
      prev = [l, k];
    }
  }
  function absY(d) {
    return Math.abs(d.y);
  }
  function end() {
    if (!verts.length) return;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(inks, 3));
    g.computeVertexNormals();
    const m = new T.Mesh(g, paint);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  return { rod, oval, face, skin, end };
}
const coal = 0x281f34,
  belly = 0xffc079,
  bone = 0xffdf9e,
  rust = 0xae382d,
  red = 0xd95336,
  scale = 0x802839,
  gold = 0xffb847,
  blue = 0x315788,
  foam = 0xf4f7dd,
  sea = 0x158891,
  sky = 0x75d8dc;
function eyes(b, x, y, z, r, iris = gold) {
  for (const s of sides) {
    b.oval(s * x, y, z, r * 0.48, r * 0.84, r, coal);
    b.oval(s * (x + r * 0.16), y, z - r * 0.19, r * 0.43, r * 0.65, r * 0.83, iris);
    b.oval(s * (x + r * 0.47), y, z - r * 0.48, r * 0.19, r * 0.49, r * 0.24, coal);
    b.oval(s * (x + r * 0.58), y + r * 0.27, z - r * 0.53, r * 0.13, r * 0.17, r * 0.17, foam);
  }
}
function quadruped(root, wolf) {
  const b = painter(root),
    fur = wolf ? 0x62657a : 0xede3c4,
    feet = [],
    dark = wolf ? 0x404157 : 0xb9865a;
  b.skin(
    [
      [-1, 1, 0, 0],
      [-0.59, 1.02, 0.36, 0.45],
      [0, 0.94, 0.33, 0.34],
      [0.59, 0.98, 0.32, 0.41],
      [0.94, 0.91, 0, 0],
    ],
    fur,
    foam,
  );
  b.rod([0, 1, -0.49], [0, wolf ? 1.25 : 1.72, -0.93], 0.38, 0.23, fur);
  const head = joint(root, 0, wolf ? 1.25 : 1.72, -0.93),
    q = painter(head);
  q.skin(
    [
      [-0.62, -0.1, 0, 0],
      [-0.46, -0.1, 0.15, 0.14],
      [-0.15, 0.053, 0.235, 0.245],
      [0.09, 0.08, 0.25, 0.24],
      [0.27, 0, 0.05, 0.1],
    ],
    fur,
    foam,
  );
  eyes(q, 0.18, 0.11, -0.29, 0.074, 0x18b8b7);
  q.oval(0, -0.06, -0.57, 0.11, 0.074, 0.094, coal);
  for (const s of sides) {
    q.rod([s * 0.16, 0.16, 0], [s * (wolf ? 0.23 : 0.46), 0.51, 0.12], 0.135, 0.005, dark);
    if (!wolf)
      for (let i = 0; i < 5; i++) {
        const x = s * (0.15 + i * 0.098),
          y = 0.22 + i * 0.185;
        q.rod(
          [x, y, 0.08 * i],
          [x + s * 0.098, y + 0.185, 0.08 * i + 0.08],
          0.062 - i * 0.009,
          0.048 - i * 0.01,
          bone,
        );
        q.rod([x, y, 0.08 * i], [x + s * 0.16, y + 0.31, -0.21], 0.048, 0, gold);
      }
    for (const back of [false, true]) {
      const g = joint(root, s * 0.2, 0.94, back ? 0.49 : -0.54),
        l = painter(g);
      l.rod([0, 0, 0], [0, -0.4, back ? -0.17 : 0.08], 0.177, 0.092, fur);
      l.rod([0, -0.4, back ? -0.17 : 0.08], [0, -0.86, 0], 0.093, 0.048, dark);
      l.oval(0, -0.88, -0.036, 0.086, 0.08, 0.14, coal);
      l.end();
      feet.push(g);
    }
  }
  b.rod([0, 1, 0.7], [0, 0.54, wolf ? 1.59 : 0.92], 0.18, 0.04, fur);
  b.end();
  q.end();
  return (a, t) => {
    const walk = ['flee', 'hunt', 'roam', 'stalk'].includes(a.mode);
    head.rotation.x = a.mode === 'graze' ? -0.84 : a.aim ? 0.4 : 0.079 * sin(t * 2);
    feet.forEach(
      (g, i) =>
        (g.rotation.x = walk
          ? 0.54 * sin(t * (a.mode === 'hunt' ? 16 : 8)) * (i === 0 || i === 3 ? 1 : -1)
          : 0),
    );
  };
}
function eagle(root) {
  const b = painter(root),
    wings = [];
  b.oval(0, 0, 0, 0.56, 0.52, 1.54, 0x61322b);
  b.oval(0, 0.24, -1.18, 0.49, 0.55, 0.75, foam);
  eyes(b, 0.37, 0.28, -1.59, 0.11);
  b.rod([0, 0.2, -1.61], [0, -0.13, -2.29], 0.33, 0, gold);
  for (const s of sides) {
    const g = joint(root, 0.38 * s, 0, 0),
      f = painter(g);
    f.rod([0, 0, 0], [s * 3, 0.12, 0], 0.61, 0.36, 0x794630);
    for (let i = 0; i < 11; i++)
      f.oval(
        s * (1 + i * 0.37),
        0,
        i < 7 ? 0.65 : 1 - (i - 6) * 0.31,
        0.39,
        0.105,
        i < 7 ? 1 : 1.42,
        i < 7 ? 0xaa6944 : coal,
      );
    f.end();
    wings.push(g);
  }
  b.end();
  return (a, t) => wings.forEach((g, i) => (g.rotation.z = sides[i] * 0.5 * sin(t * 4)));
}
export function model(id, parent) {
  const root = joint(parent);
  const animate = (
    { whale: cloudWhale, dragon: mountainDrake, eagle, giant: ancient, serpent: plesiosaur }[id] ||
    ((g) => quadruped(g, id === 'wolf'))
  )(root);
  return { root, animate };
}
