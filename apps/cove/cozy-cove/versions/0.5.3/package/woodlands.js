import * as T from './three.js';
import { batch, box, group, post, random, rock } from './shore.js';

const tau = Math.PI * 2;
const iron = 0x413e4c,
  bark = 0x784432,
  cedar = 0xa96037,
  pine = 0xe0904d;
const cut = 0xffd08a,
  cream = 0xfff3c7,
  brass = 0xf6ad36;
const moss = [0x3a8954, 0x6dab42, 0x9dc447, 0xb9d650];
const stone = [0x83748b, 0x67596e, 0xae8b89, 0x947f91, 0x89788c];

// Revolve a profile with hard edges for cut rock, fir branches and gem facets.
const paint = new T.MeshLambertMaterial();
function profile(steps, n) {
  const vertices = [];
  const point = ([r, y], i) => [r * Math.cos((i * tau) / n), y, r * Math.sin((i * tau) / n)];
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < steps.length; j++) {
      const lower = steps[j - 1],
        upper = steps[j];
      const a = point(lower, i),
        b = point(upper, i);
      const c = point(upper, i + 1),
        d = point(lower, i + 1);
      if (upper[0]) vertices.push(...a, ...b, ...c);
      if (lower[0]) vertices.push(...a, ...c, ...d);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.computeVertexNormals();
  return g;
}
const fir = profile(
  [
    [0, 0],
    [1, 0.14],
    [0.72, 0.44],
    [0, 1],
  ],
  8,
);
const column = profile(
  [
    [1, 0],
    [0.94, 0.86],
    [0.74, 1],
    [0, 1],
  ],
  7,
);
const shard = profile(
  [
    [0.78, 0],
    [1, 0.74],
    [0, 1],
  ],
  6,
);
const cap = profile(
  [
    [0, 0],
    [1, 0.1],
    [0.94, 0.48],
    [0.62, 0.87],
    [0, 1],
  ],
  10,
);
const flake = new T.OctahedronGeometry(1);
function mesh(p, geometry, color, x, y, z, w, h, d = w) {
  const piece = new T.Mesh(geometry, paint);
  piece.userData.tint = new T.Color(color);
  piece.position.set(x, y, z);
  piece.scale.set(w, h, d);
  p.add(piece);
  return piece;
}

function island(seed) {
  const root = group(),
    blocks = [],
    nodes = [],
    rng = random(seed);
  function node(id, x, z, draw) {
    const object = group(root, x, 0, z);
    draw(object, true);
    batch(object);
    let spent;
    if (id !== 'cave') {
      spent = group(root, x, 0, z);
      draw(spent, false);
      batch(spent);
      spent.visible = false;
    }
    nodes.push({ id, x, z, object, spent });
  }
  function finish(spin) {
    const separate = nodes.flatMap(({ object, spent }) => (spent ? [object, spent] : [object]));
    if (spin) {
      batch(spin);
      separate.push(spin);
    }
    batch(root, separate);
    return { root, nodes, blocks, spin };
  }
  return { root, rng, blocks, node, finish };
}

function sprig(p, x, z, s, color) {
  const tuft = group(p, x, 0, z);
  for (let j = -1; j <= 1; j++) {
    mesh(tuft, flake, color, j * s * 0.4, s * 0.44, 0, s * 0.29, s * 0.76, s * 0.19).rotation.z =
      -j * 0.72;
  }
}

function tree(area, x, z, s, blue = false) {
  const p = group(area.root, x, 0, z);
  p.scale.setScalar(s);
  area.blocks.push([x, z, s * 0.47]);
  post(p, bark, 0, 0.51, 0, 0.32, 1.05);
  const greens = blue
    ? [0x225e56, 0x298570, 0x4ca879, 0x7fc279]
    : [0x387749, 0x59963d, 0x7ab945, 0xa5c748];
  for (let i = 0; i < 4; i++) {
    const r = 0.98 - 0.142 * i;
    mesh(p, fir, greens[i], 0, 0.39 + i * 0.48, 0, r, 1.36 - 0.134 * i).rotation.y = i * 0.41;
    for (let j = 0; j < 4; j++) {
      const a = (j * tau) / 4 + i * 1.37;
      mesh(
        p,
        fir,
        greens[i],
        r * 0.55 * Math.cos(a),
        0.37 + i * 0.48,
        r * 0.55 * Math.sin(a),
        r * 0.43,
        0.68,
      );
    }
  }
  sprig(p, 0.18, 0.21, 0.32, moss[2]);
}

function maple(area, x, z, s) {
  const p = group(area.root, x, 0, z);
  p.scale.setScalar(s);
  area.blocks.push([x, z, s * 0.488]);
  post(p, bark, 0, 0.68, 0, 0.327, 1.44);
  for (const side of [-1, 1]) {
    post(p, bark, side * 0.254, 1.085, 0, 0.162, 0.926).rotation.z = -side * 0.69;
  }
  const colors = [0xd65529, 0xef7624, 0xff982c, 0xffbb39, 0xffd958];
  for (let i = 0; i < 27; i++) {
    const a = i * 2.4,
      r = Math.min(0.791, (27 - i) * 0.056);
    const size = 0.431 + 0.081 * Math.sin(a);
    rock(
      p,
      colors[Math.floor(i / 6)],
      r * Math.cos(a),
      1.476 + 0.046 * i,
      r * Math.sin(a),
      size,
      0.412,
      size,
    ).rotation.y = a;
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      r = 0.32 + (i % 5) * 0.134;
    mesh(
      p,
      flake,
      colors[i % 5],
      r * Math.cos(a),
      0.036,
      r * Math.sin(a),
      0.119,
      0.018,
      0.054,
    ).rotation.y = a;
  }
}

function thicket(area, x, z, s, flowers = 0) {
  const { root, rng } = area;
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      r = s * Math.sqrt(i / 7);
    const u = x + r * Math.cos(a),
      v = z + r * Math.sin(a) * 0.67;
    const h = s * 0.51 - r * 0.28;
    rock(root, moss[i % 3], u, h, v, s * 0.55, s * 0.49, s * 0.48).rotation.y = a;
    if (flowers) {
      rock(root, i % 3 ? flowers : cream, u, h + s * 0.42, v + s * rng() * 0.2, 0.07, 0.07, 0.07);
    }
  }
}

function lantern(p, x, y, z) {
  post(p, 0xffdf55, x, y, z, 0.238, 0.305);
  for (const s of [-1, 1]) {
    post(p, iron, x + s * 0.108, y, z, 0.024, 0.31);
    post(p, iron, x, y + s * 0.164, z, 0.284, 0.056);
  }
  post(p, brass, x, y + 0.211, z, 0.132, 0.075);
  post(p, iron, x, y + 0.296, z, 0.038, 0.128);
}

function mill(area) {
  const p = group(area.root, -3.72, 0, -2.26);
  area.blocks.push([-3.72, -2.26, 1.17], [-2.2, -2.08, 1.01], [-2.2, -3.35, 0.87]);
  // The mill race drops from a timber sluice into a small foaming pool.
  const stream = group(p, 1.61, 0, 0);
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9;
    const h = 1.23 - Math.sin(a) * 0.81;
    mesh(
      stream,
      column,
      [0x8b866e, 0xb4a58b, 0x868271][i % 3],
      Math.cos(a) * 0.52,
      -0.02,
      -1.08 + Math.sin(a) * 0.49,
      0.44,
      h,
    );
  }
  for (let i = 0; i < 22; i++) {
    const a = (i * tau) / 22;
    const s = 0.15 + area.rng() * 0.17;
    rock(
      stream,
      [0xb1ac90, 0x8d886d, 0xb9a78a][i % 3],
      1.18 * Math.cos(a),
      0.08,
      0.55 + 0.77 * Math.sin(a),
      s,
      s * 0.72,
      s,
    );
  }
  mesh(stream, column, 0x2fadb2, 0, 0, 0.53, 1.36, 0.097, 0.89);
  mesh(stream, column, 0x62dabe, 0.16, 0.08, 0.53, 1.02, 0.044, 0.67);
  mesh(stream, column, 0x97846a, 0, -0.03, -1.52, 0.662, 2.23);
  mesh(stream, column, 0x6ea33d, 0, 2.152, -1.52, 0.535, 0.112);
  rock(stream, 0x8bbd3e, -0.257, 2.27, -1.417, 0.362, 0.241, 0.289);
  for (const side of [-1, 1]) {
    box(stream, cedar, side * 0.52, 1.83, -0.84, 0.132, 0.5, 1.98);
    box(stream, pine, side * 0.52, 2.1, -0.84, 0.162, 0.067, 2);
  }
  box(stream, 0x45bfca, 0, 1.914, -0.79, 1, 0.168, 1.89);
  for (let i = 0; i < 7; i++) {
    box(
      stream,
      [0x49c7dc, 0x93f7ea, 0x56cfea][i % 3],
      i * 0.137 - 0.41,
      1.01,
      0.162,
      0.15,
      1.98,
      0.245,
    ).rotation.x = -0.054;
  }
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4;
    rock(
      stream,
      i % 2 ? 0x95f8ff : 0xeaffff,
      Math.cos(a) * 0.76,
      0.18,
      0.59 + 0.42 * Math.sin(a),
      0.177,
      0.098,
      0.141,
    );
  }
  // Board-and-batten gable, sea green shingles, and a flour hatch.
  box(p, 0xffe09d, 0, 0.99, 0, 1.95, 1.98, 1.75);
  for (let i = 0; i < 10; i++) {
    box(p, i % 2 ? 0xf2b565 : 0xffcb82, 0, 2 + i * 0.1, 0, 1.91 - 0.19 * i, 0.106, 1.74);
  }
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) box(p, cedar, s * 0.928, 0.97, t * 0.856, 0.152, 1.96, 0.133);
    const roof = group(p, 0, 3.02);
    roof.rotation.z = -s * 0.771;
    box(roof, bark, s * 0.843, 0, 0, 1.79, 0.145, 2.21);
    for (let j = 0; j < 5; j++) {
      for (let k = 0; k < 7; k++) {
        const green = [0x208d74, 0x38aa90, 0x2d9687, 0x27816f][(j * 3 + k * 5 + ((k * j) % 3)) % 4];
        box(roof, green, s * (j + 0.52) * 0.343, 0.102, (k - 3) * 0.318, 0.393, 0.108, 0.314).rotation.z =
          s * 0.168;
      }
    }
    box(roof, pine, s * 0.833, 0.028, 1.113, 1.863, 0.196, 0.104);
    box(roof, bark, s * 0.846, -0.06, 1.117, 1.84, 0.051, 0.116);
    box(p, cedar, 0, 1.89, s * 0.88, 2.05, 0.12, 0.123);
  }
  post(p, 0x2e6454, 0, 3.137, 0, 0.253, 2.37).rotation.x = Math.PI / 2;
  for (const [r, z, color] of [
    [0.67, 0.918, bark],
    [0.55, 0.958, pine],
    [0.43, 1, 0xffeb72],
  ]) {
    post(p, color, 0, 2.267, z, r, 0.124).rotation.x = Math.PI / 2;
  }
  box(p, bark, 0, 2.267, 1.064, 0.046, 0.452, 0.076);
  box(p, bark, 0, 2.267, 1.066, 0.452, 0.046, 0.076);
  box(p, bark, -0.26, 0.675, 0.9, 0.914, 1.35, 0.152);
  for (let i = 0; i < 4; i++) {
    box(p, i % 2 ? 0xc16a35 : 0xd47a3b, -0.54 + i * 0.188, 0.646, 0.985, 0.17, 1.203, 0.066);
  }
  for (const y of [0.21, 1.06]) box(p, pine, -0.26, y, 1.037, 0.77, 0.1, 0.066);
  box(p, pine, -0.26, 0.64, 1.032, 0.996, 0.113, 0.067).rotation.z = 0.866;
  box(p, cut, -0.26, 1.37, 0.974, 1.031, 0.102, 0.184);
  box(p, bark, 0.481, 1.49, 1, 0.09, 0.092, 0.4);
  lantern(p, 0.481, 1.1, 1.133);
  // Twin rims and scoops of the overshot wheel.
  const wheel = group(p, 1.61, 1.073, 0.773);
  const rim = new T.TorusGeometry(0.854, 0.078, 6, 20);
  for (const z of [-0.232, 0.232]) mesh(wheel, rim, bark, 0, 0, z, 1, 1);
  for (let i = 0; i < 16; i++) {
    const arm = group(wheel);
    arm.rotation.z = (i * tau) / 16;
    if (i % 2 === 0) box(arm, pine, 0, 0.45, 0.159, 0.105, 0.88, 0.1);
    box(arm, i % 2 ? pine : cedar, 0, 0.883, 0, 0.097, 0.224, 0.55);
    post(arm, brass, 0, 0.861, 0.304, 0.071, 0.047).rotation.x = Math.PI / 2;
  }
  for (const [w, d, color] of [
    [0.42, 0.734, bark],
    [0.328, 0.81, pine],
    [0.17, 0.872, iron],
  ]) {
    post(wheel, color, 0, 0, 0, w, d).rotation.x = Math.PI / 2;
  }
  return wheel;
}

function logs(p, ready) {
  sprig(p, -0.31, 0.19, 0.271, moss[2]);
  if (!ready) {
    post(p, bark, 0, 0.092, 0, 0.46, 0.214);
    post(p, cut, 0, 0.202, 0, 0.37, 0.026);
    return;
  }
  p.rotation.y = 0.74;
  for (const [x, y, z] of [
    [-0.193, 0.193, 0.018],
    [0.193, 0.193, -0.051],
    [0, 0.52, 0.06],
  ]) {
    post(p, y > 0.4 ? cedar : bark, x, y, z, 0.393, 0.82).rotation.x = Math.PI / 2;
    post(p, cut, x, y, z, 0.302, 0.84).rotation.x = Math.PI / 2;
    post(p, pine, x, y, z, 0.152, 0.86).rotation.x = Math.PI / 2;
  }
  for (const z of [-0.214, 0.228]) {
    for (const s of [-1, 1]) {
      box(p, brass, s * 0.259, 0.387, z, 0.062, 0.492, 0.08).rotation.z = s * 0.48;
    }
    box(p, brass, 0, 0.708, z, 0.226, 0.037, 0.08);
  }
}

function apple(p, ready) {
  post(p, bark, 0, 0.46, 0, 0.22, 0.92);
  for (const s of [-1, 1]) {
    post(p, cedar, s * 0.124, 0.63, 0, 0.12, 0.67).rotation.z = -s * 0.6;
  }
  for (let j = 0; j < 10; j++) {
    const a = j * 2.4,
      r = j < 6 ? 0.358 : 0.271;
    rock(
      p,
      moss[j < 6 ? j % 2 : 1 + (j % 2)],
      r * Math.cos(a),
      0.95 + 0.051 * j,
      r * Math.sin(a),
      0.361,
      0.34,
      0.357,
    ).rotation.y = a;
  }
  rock(p, moss[2], 0, 1.577, 0, 0.385, 0.32, 0.39);
  sprig(p, -0.13, 0.13, 0.238, moss[3]);
  if (!ready) return;
  for (const [x, y, z] of [
    [0.388, 1.023, 0.399],
    [-0.271, 1.092, 0.54],
    [0.077, 1.512, 0.532],
    [-0.34, 1.593, 0.244],
    [0.53, 1.438, 0.145],
    [0.122, 1.815, 0.09],
  ]) {
    rock(p, 0xfa3821, x, y, z, 0.166, 0.164, 0.156);
    mesh(p, flake, 0xffae4b, x + 0.034, y + 0.086, z + 0.099, 0.048, 0.041);
    mesh(p, flake, 0x397234, x + 0.062, y + 0.177, z, 0.093, 0.048).rotation.z = 0.43;
  }
}

function mushrooms(p, ready) {
  sprig(p, 0.318, -0.071, 0.297, moss[0]);
  sprig(p, -0.284, 0.15, 0.215, moss[2]);
  if (!ready) return;
  for (const [x, z, s] of [
    [-0.16, -0.18, 1],
    [0.25, 0.078, 0.78],
    [-0.1, 0.278, 0.507],
  ]) {
    const shroom = group(p, x, 0, z);
    shroom.scale.setScalar(s);
    shroom.rotation.z = -x * 0.83;
    mesh(shroom, column, 0xffdfae, 0, 0, 0, 0.145, 0.425);
    post(shroom, cream, 0, 0.39, 0, 0.519, 0.08);
    mesh(shroom, cap, s > 0.9 ? 0xed3020 : 0xff6926, 0, 0.396, 0, 0.321, 0.321);
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5;
      rock(shroom, cream, 0.24 * Math.cos(a), 0.613, 0.24 * Math.sin(a), 0.051, 0.059, 0.05);
    }
    rock(shroom, cream, -0.056, 0.7, 0.049, 0.072, 0.031, 0.077);
  }
}

export function forest() {
  const area = island(173);
  const { root, node, rng } = area;
  const wheel = mill(area);
  maple(area, -5.51, -1.55, 1.04);
  maple(area, 3.01, -3.68, 1.255);
  maple(area, 5.867, 1.469, 0.548);
  for (const [x, z, s] of [
    [-4.64, -2.86, 1.07],
    [-2.97, -3.78, 0.81],
    [-1.39, -4.08, 0.88],
    [1.39, -4.14, 0.8],
    [4.32, -2.78, 0.905],
    [-5.44, 2.23, 0.68],
    [3.744, 3.277, 0.521],
  ])
    tree(area, x, z, s, s > 0.88);
  for (const [x, z, s] of [
    [-5.61, -0.87, 0.543],
    [-4.773, -1.092, 0.402],
    [-1.33, -1.178, 0.423],
    [1.311, -3.647, 0.594],
    [3.614, -2.651, 0.49],
    [5.42, -1.954, 0.38],
    [5.691, 0.956, 0.535],
    [3.801, 2.937, 0.47],
    [-2.375, 4.031, 0.415],
    [-4.612, 2.82, 0.429],
    [-5.855, 1.462, 0.449],
  ])
    thicket(area, x, z, s, x > 0 ? 0xff9c36 : 0xff8d97);
  for (let i = 0; i < 104; i++) {
    const a = rng() * tau,
      r = 0.51 + rng() * 0.434;
    const x = 6.9 * r * Math.cos(a),
      z = 5.2 * r * Math.sin(a);
    if (Math.abs(x) < 0.74 || Math.abs(z) < 0.77 || (z < 0 && x < 0)) continue;
    sprig(root, x, z, 0.097 + rng() * 0.132, moss[1 + (i % 3)]);
    if (i % 3) continue;
    const flower = group(root, x, 0.173, z);
    flower.rotation.x = 0.91;
    for (let j = 0; j < 5; j++) {
      const b = (j * tau) / 5;
      mesh(
        flower,
        flake,
        i % 2 ? cream : 0xffb97e,
        0.071 * Math.cos(b),
        0,
        0.071 * Math.sin(b),
        0.064,
        0.048,
      );
    }
    mesh(flower, flake, brass, 0, 0.027, 0, 0.058, 0.058);
  }
  node('wood1', 4.75, -1.24, logs);
  node('wood2', -1.44, 1.49, logs);
  node('wood3', 2.36, 3.16, logs);
  node('apple1', 2.03, -2.37, apple);
  node('apple2', -4.65, 1.34, apple);
  node('mushroom1', -3.08, 3.17, mushrooms);
  node('mushroom2', 4.58, 1.61, mushrooms);
  return area.finish(wheel);
}

const quartz = [0xa477d0, 0xd7a5ed, 0x805ccd, 0xf0b8df];
const sapphire = [0x258cee, 0x37c8fe, 0x5e78ee, 0x7debff];
function crystals(p, x, y, z, s, colors) {
  const cluster = group(p, x, y, z);
  cluster.scale.setScalar(s);
  for (let i = 0; i < 5; i++) {
    const spike = group(cluster);
    spike.rotation.y = i * 2.4;
    const r = i ? 0.126 : 0.211;
    const h = i ? 0.42 + 0.096 * i : 1.1;
    mesh(spike, shard, colors[i % 4], i ? 0.162 : 0, 0, 0, r, h).rotation.z = i ? -0.439 : 0.084;
  }
}

function prospect(p, ready, precious) {
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      s = 0.151 + 0.046 * Math.sin(a);
    rock(p, stone[i % 5], 0.39 * Math.cos(a), s * 0.48, 0.37 * Math.sin(a), s * 1.15, s, s);
  }
  if (!ready) {
    rock(p, iron, 0, 0.022, 0, 0.394, 0.112, 0.381);
    return;
  }
  if (precious) {
    rock(p, 0x514b75, 0, 0.101, 0, 0.492, 0.203, 0.498);
    crystals(p, 0, 0.173, 0, 1.052, sapphire);
  } else {
    rock(p, 0x586582, -0.04, 0.271, 0, 0.552, 0.525, 0.518);
    rock(p, 0x8598a9, 0.267, 0.247, 0.12, 0.321, 0.278, 0.306);
    for (const [x, y, z, s] of [
      [-0.093, 0.617, 0.02, 0.154],
      [0.195, 0.464, 0.313, 0.109],
      [-0.221, 0.249, 0.37, 0.107],
    ]) {
      const ore = mesh(p, shard, brass, x, y, z, s, s * 1.962);
      ore.rotation.x = 0.561;
      ore.rotation.z = -x * 2.18;
      mesh(p, flake, 0xffdd85, x, y + s * 1.2, z + s * 1.46, s * 0.466, s * 0.789, s * 0.472);
    }
  }
}

function entrance(p) {
  // Three darkening frames and a pair of tunnel lights suggest the shaft beyond the ridge.
  box(p, 0x18172c, 0, 0.926, -0.018, 1.781, 1.889, 0.045);
  for (const s of [-1, 1]) {
    post(p, 0xffbf46, s * 0.356, 0.764, 0.025, 0.07, 0.145);
  }
  for (let i = 0; i < 3; i++) {
    const frame = group(p, 0, 0, -0.054 + 0.069 * i);
    const radius = 0.552 + 0.168 * i,
      h = 1.283 + 0.323 * i;
    const beam = [0x402935, 0x734132, cedar][i];
    for (const s of [-1, 1]) {
      box(frame, beam, s * radius, h / 2, 0.089, 0.219, h, 0.232).rotation.z = s * 0.036;
      box(frame, beam, s * (radius - 0.203), h - 0.302, 0.167, 0.174, 0.647, 0.143).rotation.z =
        s * 0.763;
    }
    box(frame, beam, 0, h, 0.122, 2 * radius + 0.375, 0.22, 0.293);
  }
  for (const s of [-1, 1]) {
    box(p, pine, s * 0.868, 1.018, 0.251, 0.106, 1.807, 0.058).rotation.z = s * 0.036;
    for (const y of [0.221, 1.595]) {
      box(p, iron, s * (0.918 - 0.034 * y), y, 0.121, 0.254, 0.103, 0.352);
      mesh(p, flake, brass, s * (0.918 - 0.034 * y), y, 0.31, 0.031, 0.031);
    }
    box(p, bark, s * 0.824, 1.978, 0.079, 0.165, 0.438, 0.429);
    post(p, brass, s * 0.824, 1.978, 0.315, 0.103, 0.057).rotation.x = Math.PI / 2;
    box(p, iron, s * 0.861, 1.779, 0.377, 0.078, 0.061, 0.431);
    lantern(p, s * 0.861, 1.387, 0.537);
  }
  box(p, pine, 0, 2.036, 0.291, 2.314, 0.158, 0.093);
  // An enameled crest of crossed picks above the adit.
  post(p, bark, 0, 2.078, 0.351, 0.883, 0.154).rotation.x = Math.PI / 2;
  post(p, 0x245a6a, 0, 2.078, 0.427, 0.729, 0.06).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    const pick = group(p, 0, 2.088, 0.484 + s * 0.018);
    pick.rotation.z = s * 0.741;
    box(pick, cut, 0, 0, 0, 0.069, 0.664, 0.045);
    for (const sign of [-1, 1]) {
      box(pick, cream, sign * 0.083, 0.223, 0.028, 0.205, 0.076, 0.049).rotation.z = -sign * 0.26;
    }
  }
}

function railway(area) {
  const p = group(area.root, -2.45, 0, -2.33);
  for (let i = 0; i < 14; i++) {
    const z = i * 0.345;
    box(p, i % 2 ? cedar : bark, 0, 0.043, z, 1.187, 0.072, 0.144);
    for (const s of [-1, 1]) {
      mesh(p, flake, iron, s * 0.463, 0.086, z, 0.044, 0.027);
    }
  }
  for (const s of [-1, 1]) {
    box(p, iron, s * 0.357, 0.102, 2.22, 0.096, 0.074, 4.683);
    box(p, 0xa4a4a4, s * 0.357, 0.146, 2.22, 0.061, 0.021, 4.683);
  }
  const cart = group(p, 0, 0, 3.88);
  area.blocks.push([-2.45, 1.55, 0.671]);
  box(cart, iron, 0, 0.386, 0, 0.941, 0.171, 0.888);
  for (let i = 0; i < 3; i++) {
    box(cart, i % 2 ? cedar : pine, 0, 0.515 + i * 0.136, 0, 0.943 + i * 0.104, 0.132, 0.844 + i * 0.078);
  }
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      post(cart, iron, x * 0.384, 0.299, z * 0.276, 0.328, 0.135).rotation.z = Math.PI / 2;
      post(cart, brass, x * 0.454, 0.299, z * 0.276, 0.141, 0.042).rotation.z = Math.PI / 2;
      box(cart, iron, x * 0.368, 0.634, z * 0.481, 0.087, 0.498, 0.118).rotation.x = z * 0.23;
      post(cart, brass, x * 0.367, 0.755, z * 0.583, 0.057, 0.071).rotation.x = Math.PI / 2;
    }
  }
  box(cart, iron, 0, 0.88, 0, 1.234, 0.11, 1.107);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 14);
    rock(
      cart,
      i % 3 ? 0x6d667c : 0xe49f58,
      0.427 * r * Math.cos(a),
      1.121 - r * 0.18,
      0.364 * r * Math.sin(a),
      0.196,
      0.193,
      0.168,
    );
  }
}

function ridge(area) {
  const { root, blocks, rng } = area;
  // Broad ledges of weathered mauve basalt with broken seams of pale stone.
  for (const [x, z, r, h] of [
    [-5.43, -1.33, 0.84, 1.03],
    [-4.54, -2.033, 1.034, 1.984],
    [-3.989, -2.973, 0.955, 2.664],
    [-3.37, -3.458, 0.933, 3.167],
    [-2.571, -3.01, 1.22, 3.32],
    [-1.63, -3.65, 1.207, 2.954],
    [-1.004, -2.722, 1.175, 2.418],
    [-0.673, -1.732, 0.81, 1.315],
    [-0.174, -3.925, 0.977, 2.025],
    [1.214, -4.038, 0.793, 1.312],
    [2.479, -3.736, 0.872, 1.974],
    [3.511, -3.659, 0.778, 1.129],
    [5.45, -1.631, 0.768, 0.766],
    [-5.802, 1.598, 0.511, 0.401],
  ]) {
    blocks.push([x, z, r * 0.91]);
    const ridgelet = group(root, x, 0, z);
    ridgelet.rotation.y = rng() * tau;
    mesh(ridgelet, column, stone[Math.floor(rng() * 5)], 0, -0.1, 0, r, h + 0.1);
    mesh(ridgelet, column, 0x75647c, 0, 0, 0, r * 1.06, h * 0.42);
    mesh(ridgelet, column, 0xb99b9c, 0, h * 0.4, 0, r * 1.018, h * 0.035);
    for (let i = 0; i < 4; i++) {
      const a = i * 2.4;
      rock(
        ridgelet,
        stone[i],
        r * 0.445 * Math.cos(a),
        h,
        r * 0.47 * Math.sin(a),
        r * 0.228,
        r * 0.137,
        r * 0.218,
      );
    }
    if (h > 1.95) crystals(ridgelet, 0, h - 0.07, 0, 0.27 + 0.49 * rng(), quartz);
  }
  // A canopy of stone cantilevers above the supports, clear of the tunnel.
  for (let i = 0; i < 5; i++) {
    const x = -2.45 + (i - 2) * 0.519;
    const h = 0.692 + rng() * 0.476;
    mesh(root, column, stone[(i + 2) % 5], x, 2.012, -1.93, 0.629, h, 0.693);
    if (i % 2 === 0) {
      for (let j = 0; j < 3; j++) {
        rock(root, stone[(i + j) % 5], x + j * 0.167, 2.031 + h, -1.938, 0.123, 0.091, 0.156);
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = -2.45 + s * 1.243;
    blocks.push([x, -1.591, 0.603]);
    mesh(root, column, 0x8e7c8b, x, -0.12, -1.89, 0.552, 2.478, 0.724);
    for (let i = 0; i < 5; i++) {
      rock(root, stone[i], x, 0.094 + i * 0.432, -1.537, 0.322, 0.332, 0.273);
    }
  }
  // A weathered winch for lowering buckets into the old shaft.
  const frame = group(root, 2.44, 0, -2.773);
  blocks.push([2.44, -2.773, 0.818]);
  for (const s of [-1, 1]) {
    box(frame, cedar, s * 0.721, 1.295, 0, 0.159, 2.682, 0.181);
    box(frame, pine, s * 0.5, 2.214, 0.044, 0.128, 0.712, 0.131).rotation.z = s * 0.706;
    box(frame, iron, s * 0.726, 2.584, 0.061, 0.129, 0.352, 0.271);
  }
  box(frame, pine, 0, 2.63, 0, 1.927, 0.183, 0.202);
  for (const [color, z, d] of [
    [iron, 0.19, 0.498],
    [pine, 0.237, 0.361],
    [bark, 0.29, 0.138],
  ]) {
    post(frame, color, 0, 2.459, z, d, 0.074).rotation.x = Math.PI / 2;
  }
  box(frame, cut, 0.205, 1.975, 0.226, 0.046, 1.193, 0.043);
  post(frame, cedar, 0.204, 1.233, 0.217, 0.491, 0.438);
  for (const y of [1.085, 1.387]) post(frame, iron, 0.204, y, 0.217, 0.505, 0.062);
}

export function mine() {
  const area = island(92);
  const { root, node, rng } = area;
  ridge(area);
  railway(area);
  tree(area, -5.508, -2.017, 0.963, true);
  tree(area, 4.264, -3.214, 0.649, true);
  tree(area, 5.678, 1.191, 0.623, true);
  for (let i = 0; i < 94; i++) {
    const a = rng() * tau,
      r = 0.678 + rng() * 0.274;
    const x = r * 6.9 * Math.cos(a),
      z = r * 5.2 * Math.sin(a);
    if (Math.abs(z) < 0.76 || Math.abs(x) < 0.8 || (x < 0 && z < 0)) continue;
    const s = 0.079 + rng() * 0.122;
    rock(root, stone[i % 5], x, 0.042, z, s, s * 0.72, s * 0.83);
    if (i % 3) sprig(root, x + s, z, s * 0.876, i % 2 ? 0xa4af67 : 0x7f9e6a);
  }
  for (const [x, z] of [
    [-5.38, -0.915],
    [-4.125, -1.262],
    [-4.217, 3.094],
    [-3.076, 3.721],
    [1.455, 4.042],
    [2.637, 3.619],
    [4.425, 2.706],
    [5.556, 1.526],
    [5.655, -1.194],
  ]) {
    thicket(area, x, z, 0.428, 0xffbd42);
    crystals(root, x - 0.234, 0, z + 0.077, 0.528, quartz);
  }
  node('ore1', 1.61, -1.55, prospect);
  node('ore2', -4.78, 1.2, prospect);
  node('ore3', 3.93, 1.61, prospect);
  node('gem1', 4.13, -2.29, (p, ready) => prospect(p, ready, true));
  node('gem2', -1.78, 3.33, (p, ready) => prospect(p, ready, true));
  node('cave', -2.45, -1.6, entrance);
  return area.finish();
}
