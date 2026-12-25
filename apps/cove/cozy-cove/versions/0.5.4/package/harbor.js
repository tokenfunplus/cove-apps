import * as T from './three.js';
import { group, batch, box, post, ball, rock, random } from './shore.js';

const { sin, cos, PI } = Math,
  tau = 2 * PI;
const cream = 0xfff4d4,
  red = 0xe74a38,
  berry = 0xd53949,
  orange = 0xfd8b30,
  gold = 0xffc43d;
const ink = 0x322631,
  iron = 0x3f5266,
  steel = 0x9cb6c3,
  aqua = 0x41c7b9,
  teal = 0x147e89;
const pine = 0xe39c55,
  oak = 0xb35e30,
  timber = 0x77402a,
  rope = 0xf1c180;
const up = new T.Vector3(0, 1, 0);
const painted = new T.MeshLambertMaterial();
function shape(p, c, x, y, z, geometry) {
  const m = new T.Mesh(geometry, painted);
  m.position.set(x, y, z);
  m.userData.tint = new T.Color(c);
  p.add(m);
  return m;
}
function cone(p, c, x, y, z, top, base, h, n = 12) {
  return shape(p, c, x, y, z, new T.CylinderGeometry(top, base, h, n));
}
function rod(p, c, a, b, r) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const m = cone(p, c, a[0] + v.x / 2, a[1] + v.y / 2, a[2] + v.z / 2, r, r, v.length(), 6);
  m.quaternion.setFromUnitVectors(up, v.normalize());
  return m;
}
function facets(p, c, vertices) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices.flat(), 3));
  g.computeVertexNormals();
  return shape(p, c, 0, 0, 0, g);
}
function finish(root, nodes, blocks, beacon) {
  const separate = nodes.flatMap((n) => (n.spent ? [n.object, n.spent] : [n.object]));
  if (beacon) separate.push(beacon);
  batch(root, separate);
  for (const part of separate) batch(part);
  return { root, nodes, blocks, beacon };
}

// Curved segmented trunk and folded, notched palm fronds.
function palm(root, x, z, size, lean) {
  const p = group(root, x, 0, z);
  p.scale.setScalar(size);
  const trunk = (i) => [lean * i * i * 0.009, i * 0.29, 0];
  for (let i = 0; i < 9; i++) {
    const a = trunk(i),
      b = trunk(i + 1);
    const m = cone(
      p,
      [0xa95f32, 0xb8753e, 0xc38448][i % 3],
      (a[0] + b[0]) / 2,
      a[1] + 0.145,
      0,
      0.208 - 0.011 * i,
      0.178 - 0.01 * i,
      0.335,
      8,
    );
    m.rotation.z = -Math.atan2(b[0] - a[0], 0.29);
  }
  const crown = group(p, ...trunk(9));
  for (let j = 0; j < 11; j++) {
    const frond = group(crown);
    frond.rotation.y = j * 2.4;
    frond.scale.setScalar(1 - 0.03 * j);
    const green = [0x268553, 0x58ac44, 0x78bb36, 0xa8d540][Math.floor(j / 3)];
    const ridge = (u) => [0, u * (1.26 + 0.143 * j - 1.69 * u), u * 1.67];
    for (const side of [-1, 1]) {
      const points = [];
      for (let k = 0; k < 6; k++) {
        const a = ridge(k / 6),
          b = ridge((k + 1) / 6);
        const w = 0.332 * sin(((k + 0.49) * PI) / 6);
        const l = [side * w, a[1] - 0.12, a[2] + 0.22],
          r = [side * w * 0.84, b[1] - 0.15, b[2] + 0.134];
        points.push(a, b, l, b, r, l);
      }
      facets(frond, green, points);
    }
  }
  for (let i = 0; i < 3; i++)
    rock(crown, 0x83502f, 0.118 * cos(i * 2.1), -0.073, 0.118 * sin(i * 2.1), 0.162, 0.193, 0.162);
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7;
    rock(
      p,
      [0x31955c, 0x7dc445, 0xb8d459][i % 3],
      0.25 * cos(a),
      0.132,
      0.25 * sin(a),
      0.114,
      0.34,
      0.103,
    ).rotation.set(0.94 * sin(a), 0, -0.94 * cos(a));
  }
}

function picnic(root) {
  const p = group(root, 3.15, 0, -2.61);
  p.rotation.y = -0.31;
  box(p, cream, 0, 0.021, 0.1, 2.22, 0.042, 1.65);
  for (let i = -4; i <= 4; i++) box(p, i % 2 ? aqua : teal, i * 0.247, 0.048, 0.1, 0.128, 0.013, 1.65);
  const umbrella = group(p, 0.39, 0, -0.36);
  umbrella.rotation.z = -0.16;
  post(umbrella, oak, 0, 0.99, 0, 0.074, 1.99);
  post(umbrella, cream, 0, 1.905, 0, 0.104, 0.612);
  ball(umbrella, orange, 0, 2.246, 0, 0.082, 0.09, 0.082);
  for (let i = 0; i < 12; i++) {
    const c = i % 2 ? 0xf74e72 : cream;
    const stripe = group(umbrella);
    stripe.rotation.y = (i * tau) / 12;
    const top = [0, 2.163, 0],
      a = [0.228, 1.968, 0.842],
      b = [-0.228, 1.968, 0.842];
    const l = [0.346, 1.755, 1.288],
      r = [-0.346, 1.755, 1.288];
    facets(stripe, c, [top, a, b, a, l, r, r, b, a]);
    // The fabric edge is slightly scalloped.
    ball(stripe, c, 0, 1.737, 1.279, 0.349, 0.12, 0.046);
    rod(stripe, 0xfdd2a0, l, a, 0.014);
  }
  const bag = group(p, -0.47, 0.049, -0.057);
  cone(bag, oak, 0, 0.187, 0, 0.31, 0.24, 0.37);
  for (let i = 0; i < 4; i++) post(bag, rope, 0, 0.071 + 0.088 * i, 0, 0.548 + 0.039 * i, 0.041);
  shape(bag, timber, 0, 0.344, 0, new T.TorusGeometry(0.235, 0.031, 6, 14, PI));
  for (let j = 0; j < 3; j++)
    rock(
      bag,
      [red, gold, 0x81bb3f][j],
      0.165 * cos(2.1 * j),
      0.382,
      0.165 * sin(2.1 * j),
      0.121,
      0.129,
      0.121,
    );
  for (let i = 0; i < 2; i++) {
    post(p, i ? red : orange, 0.48 + i * 0.273, 0.195, 0.493, 0.191, 0.284);
    post(p, cream, 0.48 + i * 0.273, 0.341, 0.493, 0.212, 0.028);
    rod(p, berry, [0.48 + i * 0.273, 0.341, 0.493], [0.55 + i * 0.273, 0.532, 0.493], 0.017);
  }
}

function rowboat(root) {
  const p = group(root, 4.49, 0.017, 2.286);
  p.rotation.y = 0.676;
  // Mirrored ribs narrow into the bow. Seats and oars span the open hull.
  const ribs = [
    [-1.21, 0.328, 0.404],
    [-0.84, 0.515, 0.361],
    [0.52, 0.567, 0.394],
    [1.07, 0.361, 0.458],
    [1.44, 0, 0.592],
  ];
  const plank = (i, s, k) => {
    const [x, w, h] = ribs[i];
    return [x * (0.88 + 0.12 * k), h * k, s * w * (0.69 + 0.31 * k)];
  };
  for (let i = 1; i < ribs.length; i++) {
    for (const side of [-1, 1]) {
      for (const [a, b, c] of [
        [0, 0.42, teal],
        [0.42, 0.61, cream],
        [0.61, 1, 0x2387a7],
      ]) {
        const u = plank(i - 1, side, a),
          v = plank(i, side, a);
        const w = plank(i - 1, side, b),
          q = plank(i, side, b);
        facets(p, c, [u, w, v, v, w, q]);
      }
      rod(p, pine, plank(i - 1, side, 1), plank(i, side, 1), 0.062);
    }
    facets(p, oak, [
      plank(i - 1, -1, 0),
      plank(i, -1, 0),
      plank(i, 1, 0),
      plank(i, 1, 0),
      plank(i - 1, 1, 0),
      plank(i - 1, -1, 0),
    ]);
  }
  box(p, teal, -1.129, 0.192, 0, 0.072, 0.389, 0.697).rotation.z = 0.36;
  for (const x of [-0.743, 0.452]) box(p, pine, x, 0.332, 0, 0.283, 0.067, 1.03);
  const oar = group(p, 0.116, 0.467, 0.016);
  oar.rotation.y = 0.36;
  box(oar, timber, 0, 0, 0, 2.319, 0.065, 0.072);
  box(oar, pine, -1.116, 0, 0, 0.561, 0.071, 0.239);
}
function star(p, x, z, s, c) {
  const body = group(p, x, 0.055, z);
  body.scale.setScalar(s);
  for (let i = 0; i < 5; i++) {
    const arm = group(body);
    arm.rotation.y = (i * tau) / 5;
    cone(arm, c, 0, 0, 0.167, 0, 0.106, 0.303, 5).rotation.x = PI / 2;
    rock(arm, cream, 0, 0.063, 0.123, 0.022, 0.022, 0.022);
  }
  rock(body, c, 0, 0.017, 0, 0.144, 0.108, 0.144);
}
function glint(p, x, y, z) {
  const g = group(p, x, y, z);
  g.rotation.order = 'YXZ';
  g.rotation.set(-0.5, 0.33, 0);
  for (const a of [0, PI / 2]) {
    const m = shape(g, 0xfff5a2, 0, 0, 0, new T.OctahedronGeometry());
    m.scale.set(0.047, 0.197, 0.038);
    m.rotation.z = a;
  }
  return g;
}
function shells(p, spent, index) {
  const c = [0xfc7586, 0xa683ee, 0xff8853][index];
  for (let j = 0; j < 2; j++) {
    const shell = group(p, j ? 0.241 : -0.079, 0.071, j ? 0.177 : -0.074);
    shell.rotation.order = 'YXZ';
    shell.rotation.set(0.377, j ? 0.8 : -0.16, 0);
    shell.scale.setScalar(j ? 0.681 : 1);
    for (let i = -4; i <= 4; i++) {
      const rib = group(shell, 0, 0, 0.14);
      rib.rotation.y = i * 0.229;
      const r = 0.353 - 0.014 * Math.abs(i);
      rock(rib, i % 2 ? c : cream, 0, 0.062, -r * 0.65, 0.094, 0.126, r);
    }
    rock(shell, c, 0, 0.073, 0.105, 0.218, 0.087, 0.142);
  }
  glint(p, 0.249, 0.538, 0.019);
  for (let i = 0; i < 4; i++)
    rock(
      spent,
      i % 2 ? 0xddac6b : 0xffdf91,
      0.25 * cos(i * 1.6),
      0.019,
      0.144 * sin(i * 1.6),
      0.059,
      0.037,
      0.067,
    );
}
function buried(p, spent) {
  cone(p, 0xde9e57, 0, 0.052, 0, 0.446, 0.603, 0.102, 11);
  cone(p, 0xffcf79, 0, 0.115, 0, 0.414, 0.469, 0.065, 11);
  for (const a of [-0.511, 1.06]) box(p, 0x913d20, 0, 0.155, 0, 0.789, 0.064, 0.144).rotation.y = a;
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9;
    rock(p, 0xe6a351, 0.499 * cos(a), 0.064, 0.503 * sin(a), 0.127, 0.086, 0.098);
    rock(spent, 0xdca260, 0.379 * cos(a), 0.031, 0.309 * sin(a), 0.169, 0.095, 0.171);
  }
  post(spent, 0xaa6a3d, 0, 0.018, 0, 0.74, 0.033).scale.z = 0.565;
  glint(p, 0.458, 0.573, -0.036);
  glint(p, 0.222, 0.769, -0.071).scale.setScalar(0.592);
}

export function beach() {
  const root = group(),
    nodes = [],
    rng = random(392);
  const blocks = [
    [-3.47, -2.57, 0.471],
    [-4.82, -1.78, 0.382],
    [3.15, -2.61, 0.873],
    [4.49, 2.286, 0.831],
    [5.26, 1.67, 0.46],
    [3.67, 2.95, 0.48],
  ];
  palm(root, -3.47, -2.57, 1.083, -1);
  palm(root, -4.82, -1.78, 0.626, 1);
  picnic(root);
  rowboat(root);
  for (const [i, [x, z]] of [
    [-4.32, 1.42],
    [1.42, -2.31],
    [1.09, 3.62],
    [-1.56, -1.37],
    [-1.79, 2.38],
    [2.75, 1.17],
  ].entries()) {
    const object = group(root, x, 0, z),
      spent = group(root, x, 0, z);
    if (i < 3) shells(object, spent, i);
    else buried(object, spent);
    spent.visible = false;
    nodes.push({ id: i < 3 ? 'shell' + (i + 1) : 'dig' + (i - 2), x, z, object, spent });
  }
  for (const [x, z, s, c] of [
    [-3.25, 3.178, 0.852, orange],
    [4.976, -1.087, 0.89, red],
    [-1.382, -3.56, 0.71, red],
    [0.78, 2.47, 0.563, orange],
    [-5.43, -1.33, 0.603, berry],
  ])
    star(root, x, z, s, c);
  for (const [x, z, a] of [
    [-1.57, 3.823, 0.257],
    [1.61, -3.866, -0.677],
    [-5.012, 2.293, 0.531],
  ]) {
    const drift = group(root, x, 0, z);
    drift.rotation.y = a;
    rod(drift, oak, [-0.73, 0.06, 0], [0.446, 0.101, 0], 0.076);
    rod(drift, oak, [-0.077, 0.075, 0], [0.212, 0.202, -0.227], 0.042);
  }
  for (let i = 0; i < 164; i++) {
    const a = rng() * tau,
      s = 0.934 * Math.sqrt(rng()),
      r = 0.063 + 0.108 * rng();
    rock(
      root,
      i % 2 ? 0xffe59a : 0xf1bb6f,
      6.9 * s * cos(a),
      0.004,
      5.2 * s * sin(a),
      r,
      0.015,
      r * 0.598,
    );
  }
  return finish(root, nodes, blocks);
}

function barrel(p, x, z, s) {
  const b = group(p, x, 0, z);
  b.scale.setScalar(s);
  cone(b, oak, 0, 0.179, 0, 0.336, 0.259, 0.36, 11);
  cone(b, oak, 0, 0.535, 0, 0.259, 0.336, 0.36, 11);
  post(b, pine, 0, 0.715, 0, 0.492, 0.025);
  for (const y of [0.132, 0.578]) post(b, iron, 0, y, 0, 0.617, 0.068);
  for (const x of [-0.081, 0.081]) box(b, timber, x, 0.73, 0, 0.017, 0.009, 0.429);
}

function lantern(p, x, z) {
  const l = group(p, x, 0, z);
  cone(l, iron, 0, 0.146, 0, 0.108, 0.191, 0.292);
  post(l, timber, 0, 0.706, 0, 0.122, 1.287);
  post(l, iron, 0, 1.333, 0, 0.418, 0.076);
  cone(l, 0xffd95c, 0, 1.536, 0, 0.213, 0.141, 0.364, 6);
  for (let j = 0; j < 4; j++) {
    const a = (tau * j) / 4;
    rod(l, iron, [0.134 * cos(a), 1.36, 0.134 * sin(a)], [0.218 * cos(a), 1.707, 0.218 * sin(a)], 0.018);
  }
  cone(l, iron, 0, 1.811, 0, 0.046, 0.321, 0.218, 6);
  rock(l, gold, 0, 1.942, 0, 0.076, 0.076, 0.076);
}

function neighbor(p, x, z, job) {
  const n = group(p, x, 0, z);
  const [skin, hair, shirt, hat] = {
    kitchen: [0xcf8058, 0x492935, cream, cream],
    trade: [0xffc69b, 0x8d412a, berry, 0x3cc1b8],
    smith: [0xeaa270, 0x393346, teal, 0xe25d38],
    keeper: [0xffb98f, 0xe88033, 0x234774, 0x345683],
  }[job];
  ball(n, shirt, 0, 0.432, 0, 0.223, 0.286, 0.186);
  for (const k of [-1, 1]) {
    post(n, iron, 0.104 * k, 0.212, 0, 0.151, 0.354);
    rock(n, timber, 0.104 * k, 0.072, 0.041, 0.098, 0.099, 0.151);
    rock(n, shirt, 0.222 * k, 0.476, 0, 0.084, 0.142, 0.081).rotation.z = k * 0.153;
    rock(n, skin, 0.236 * k, 0.373, 0.065, 0.076, 0.079, 0.084);
  }
  const face = group(n, 0, 0.952, 0);
  face.rotation.x = -0.174;
  ball(face, hair, 0, 0.023, -0.062, 0.382, 0.368, 0.352);
  ball(face, skin, 0, -0.008, 0.036, 0.355, 0.317, 0.317);
  for (const k of [-1, 1]) {
    ball(face, ink, 0.117 * k, -0.018, 0.341, 0.035, 0.057, 0.018);
    rock(face, cream, 0.115 * k, 0.001, 0.355, 0.011, 0.014, 0.008);
    rock(face, 0xf18170, 0.189 * k, -0.089, 0.297, 0.051, 0.034, 0.021);
    rock(face, hair, 0.294 * k, 0.09, 0.093, 0.09, 0.185, 0.097);
    if (job === 'trade' || job === 'keeper')
      ball(face, hair, 0.318 * k, -0.142, -0.084, 0.114, 0.204, 0.144);
  }
  rock(face, hair, -0.111, 0.196, 0.227, 0.184, 0.079, 0.089).rotation.z = 0.362;
  rock(face, hair, 0.135, 0.196, 0.218, 0.154, 0.089, 0.084).rotation.z = -0.42;
  shape(face, ink, 0, -0.091, 0.34, new T.TorusGeometry(0.04, 0.012, 5, 8, PI)).rotation.z = PI;
  if (job === 'kitchen') {
    post(face, cream, 0, 0.331, 0, 0.626, 0.238);
    for (let i = -1; i <= 1; i++)
      ball(face, cream, i * 0.207, 0.456 - 0.056 * Math.abs(i), 0, 0.209, 0.186, 0.299);
    rock(n, red, 0, 0.594, 0.163, 0.171, 0.086, 0.054);
  } else if (job === 'smith') {
    ball(face, hat, 0, 0.204, 0, 0.411, 0.192, 0.392);
    post(face, red, 0, 0.21, 0, 0.796, 0.102);
    for (const k of [-1, 1])
      rock(face, hair, k * 0.076, -0.134, 0.327, 0.109, 0.043, 0.044).rotation.z = -k * 0.295;
    box(n, oak, 0, 0.457, 0.147, 0.256, 0.307, 0.069);
  } else {
    post(face, hat, 0, 0.247, 0, 0.784, 0.166);
    post(face, job === 'trade' ? hat : ink, 0, 0.185, 0.092, 0.822, 0.042);
    rock(face, gold, 0, 0.305, 0.367, 0.072, 0.072, 0.048);
    post(n, job === 'trade' ? cream : gold, 0, 0.607, 0, 0.461, 0.083);
  }
}

function stall(p, id) {
  const cafe = id === 'kitchen',
    shop = id === 'trade';
  const color = cafe ? red : shop ? teal : iron;
  const light = cafe ? 0xff8960 : shop ? aqua : 0x64829e;
  box(p, oak, 0, 0.058, 0, 2.153, 0.116, 1.386);
  box(p, cream, 0, 0.991, -0.54, 2.039, 1.833, 0.125);
  box(p, timber, 0, 1.913, -0.541, 2.184, 0.119, 0.241);
  for (const s of [-1, 1]) {
    box(p, oak, s * 1.029, 0.975, -0.543, 0.141, 1.975, 0.14);
    box(p, pine, s * 1.018, 0.975, 0.423, 0.103, 1.982, 0.1);
    box(p, oak, s * 1.019, 0.461, -0.043, 0.122, 0.812, 0.951);
  }
  const npc = group(p, shop ? 0 : -0.225, 0.217, 0.361);
  npc.rotation.y = cafe ? 0.1 : shop ? -0.18 : 0.29;
  neighbor(npc, 0, 0, id);
  box(p, timber, 0, 0.292, 0.631, 2.067, 0.572, 0.357);
  for (let i = -4; i <= 4; i++)
    box(p, i % 2 ? color : light, i * 0.221, 0.326, 0.814, 0.213, 0.397, 0.046);
  box(p, pine, 0, 0.613, 0.657, 2.247, 0.126, 0.47);
  // Glazed tiles along the roof and striped canvas over the counter.
  const roof = group(p, 0, 0.21, 0);
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.267;
    for (const k of [-1, 1]) {
      const c = (i + k) % 3 ? color : light;
      box(roof, c, x, 1.942, -0.244 + k * 0.411, 0.265, 0.107, 0.959).rotation.x = k * 0.451;
      post(roof, light, x + 0.124, 1.994, -0.244 + k * 0.411, 0.053, 0.971).rotation.set(
        PI / 2 + k * 0.451,
        0,
        0,
      );
    }
    const fabric = i % 2 ? cream : color;
    box(roof, fabric, x, 1.666, 0.69, 0.271, 0.073, 0.474).rotation.x = 0.38;
    rock(roof, fabric, x, 1.548, 0.903, 0.151, 0.116, 0.057);
  }
  box(roof, color, 0, 2.155, -0.245, 2.518, 0.141, 0.164);
  const sign = group(roof, 0, 2.173, 0.147);
  sign.rotation.x = -0.34;
  post(sign, timber, 0, 0, 0, 0.768, 0.122).rotation.x = PI / 2;
  post(sign, cream, 0, 0, 0.068, 0.672, 0.053).rotation.x = PI / 2;
  if (cafe) {
    box(sign, berry, -0.037, -0.026, 0.117, 0.324, 0.224, 0.066);
    box(sign, timber, -0.036, 0.083, 0.152, 0.324, 0.057, 0.04);
    shape(sign, berry, 0.152, -0.01, 0.116, new T.TorusGeometry(0.08, 0.026, 5, 12));
    for (const x of [-0.091, 0.024])
      box(sign, orange, x, 0.194, 0.116, 0.028, 0.103, 0.02).rotation.z = 0.223;
    cone(p, red, 0.527, 0.805, 0.673, 0.247, 0.135, 0.248);
    post(p, 0xffae35, 0.527, 0.932, 0.673, 0.437, 0.021);
    for (let i = 0; i < 5; i++)
      rock(
        p,
        i % 2 ? cream : 0xa0c848,
        0.527 + 0.112 * cos(i * 2),
        0.952,
        0.673 + 0.112 * sin(i * 2),
        0.053,
        0.042,
        0.048,
      );
    for (let i = 0; i < 3; i++)
      rock(p, pine, -0.719 + 0.052 * i, 0.742, 0.532 + i * 0.132, 0.179, 0.084, 0.079);
  } else if (shop) {
    ball(sign, red, 0, -0.054, 0.106, 0.186, 0.16, 0.075);
    rock(sign, 0x60a431, 0.083, 0.145, 0.127, 0.155, 0.064, 0.061).rotation.z = 0.54;
    for (let i = -1; i <= 1; i++) {
      const crate = group(p, i * 0.618, 0.674, 0.671);
      box(crate, oak, 0, 0.079, 0, 0.562, 0.158, 0.409);
      box(crate, rope, 0, 0.171, 0, 0.588, 0.05, 0.439);
      for (let j = 0; j < 6; j++)
        rock(
          crate,
          [red, 0x97cc31, orange][i + 1],
          ((j % 3) - 1) * 0.15,
          0.251,
          j < 3 ? -0.063 : 0.077,
          0.093,
          0.09,
          0.103,
        );
    }
  } else {
    box(sign, timber, 0, -0.038, 0.118, 0.079, 0.443, 0.045).rotation.z = -0.686;
    box(sign, iron, -0.097, 0.114, 0.122, 0.327, 0.154, 0.071).rotation.z = -0.686;
    box(roof, iron, 0.626, 1.725, -0.567, 0.476, 1.202, 0.454);
    box(roof, steel, 0.626, 2.361, -0.567, 0.552, 0.145, 0.543);
    post(p, timber, 0.68, 0.785, 0.673, 0.32, 0.24);
    box(p, steel, 0.68, 0.938, 0.673, 0.536, 0.127, 0.29);
    cone(p, steel, 0.352, 0.949, 0.673, 0, 0.091, 0.19, 7).rotation.z = PI / 2;
    for (let i = 0; i < 3; i++)
      box(p, i === 2 ? gold : steel, -0.68, 0.73 + 0.089 * i, 0.687, 0.367, 0.086, 0.164);
  }
}

function tower(p) {
  const wall = group(p, 0.116, 0, -0.143);
  post(wall, iron, 0, 0.134, 0, 1.924, 0.268);
  for (let i = 0; i < 4; i++) {
    const r = 0.846 - 0.096 * i;
    cone(wall, i % 2 ? cream : red, 0, 0.593 + 0.666 * i, 0, r - 0.096, r, 0.666, 18);
    if (i > 0) {
      const slit = group(wall, 0, 0.593 + 0.666 * i, 0);
      slit.rotation.y = i % 2 ? -0.185 : 0.686;
      box(slit, timber, 0, 0, r - 0.056, 0.267, 0.392, 0.084);
      box(slit, iron, 0, 0, r, 0.17, 0.312, 0.041);
      box(slit, gold, 0, 0, r + 0.028, 0.111, 0.215, 0.02);
      box(slit, timber, 0, 0, r + 0.059, 0.148, 0.041, 0.012);
    }
  }
  box(wall, timber, 0, 0.624, 0.792, 0.516, 0.784, 0.116);
  box(wall, teal, 0, 0.605, 0.862, 0.423, 0.667, 0.061);
  rock(wall, gold, 0.143, 0.569, 0.911, 0.054, 0.054, 0.053);
  post(wall, iron, 0, 2.964, 0, 1.573, 0.145);
  post(wall, 0x486877, 0, 3.394, 0, 0.888, 0.711);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    if (i % 2 === 0) post(wall, ink, 0.497 * cos(a), 3.394, 0.497 * sin(a), 0.054, 0.744);
    post(wall, iron, 0.709 * cos(a), 3.171, 0.709 * sin(a), 0.04, 0.316);
  }
  shape(wall, iron, 0, 3.334, 0, new T.TorusGeometry(0.709, 0.026, 5, 18)).rotation.x = PI / 2;
  cone(wall, berry, 0, 3.943, 0, 0.064, 0.702, 0.448, 18);
  post(wall, iron, 0, 4.213, 0, 0.072, 0.394);
  rock(wall, gold, 0, 4.42, 0, 0.106, 0.108, 0.102);
  const mira = group(p, -1.078, 0, 0.362);
  mira.rotation.y = 0.264;
  neighbor(mira, 0, 0, 'keeper');
}
function pennants(p) {
  const point = (i) => [-1.431 + i * 0.331, 2.08 - 0.412 * sin((PI * i) / 9), -2.642];
  for (const x of [-1.431, 1.548]) {
    post(p, pine, x, 1.046, -2.642, 0.083, 2.092);
    rock(p, gold, x, 2.125, -2.642, 0.1, 0.1, 0.1);
  }
  for (let i = 0; i < 9; i++) {
    const a = point(i),
      b = point(i + 1);
    rod(p, timber, a, b, 0.022);
    facets(p, [red, gold, cream, aqua][i % 4], [a, b, [a[0] + 0.174, a[1] - 0.327, a[2] + 0.072]]);
  }
}
function fountain(p) {
  const f = group(p, 1.594, 0, 3.216);
  post(f, 0x98948c, 0, 0.119, 0, 1.579, 0.238);
  post(f, 0xf3d6a2, 0, 0.296, 0, 1.431, 0.141);
  post(f, 0x48c7ce, 0, 0.369, 0, 1.27, 0.013);
  cone(f, 0xdab889, 0, 0.643, 0, 0.109, 0.195, 0.56);
  cone(f, cream, 0, 0.929, 0, 0.391, 0.128, 0.218);
  post(f, aqua, 0, 1.047, 0, 0.667, 0.023);
  rock(f, aqua, 0, 1.178, 0, 0.121, 0.193, 0.121);
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7;
    rod(
      f,
      0x8ce5eb,
      [0.34 * cos(a), 1.006, 0.34 * sin(a)],
      [0.446 * cos(a), 0.36, 0.446 * sin(a)],
      0.031,
    );
    rock(f, cream, 0.446 * cos(a), 0.376, 0.446 * sin(a), 0.091, 0.044, 0.081);
  }
}

export function village() {
  const root = group(),
    nodes = [],
    rng = random(671);
  for (const [id, x, z, radius, turn] of [
    ['kitchen', -2.7, -2.36, 1.17, 0.199],
    ['trade', -3.38, 2, 1.18, 0.495],
    ['smith', 3.85, 1.9, 1.22, -0.086],
    ['keeper', 3.22, -2.32, 1.14, 0],
  ]) {
    const object = group(root, x, 0, z);
    object.rotation.y = turn;
    if (id === 'keeper') tower(object);
    else stall(object, id);
    nodes.push({ id, x, z, object, radius });
  }
  const beacon = group(root, 3.336, 3.394, -2.463);
  post(beacon, 0xffed6c, 0, 0, 0, 0.92, 0.669);
  post(beacon, 0xffac2c, 0, -0.21, 0, 0.928, 0.174);
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5;
    glint(beacon, 1.019 * cos(a), sin(2 * a) * 0.457, 1.017 * sin(a));
  }
  beacon.visible = false;
  const blocks = [
    [1.594, 3.216, 0.831],
    [-4.461, -1.709, 0.373],
    [4.566, -1.797, 0.384],
    [-4.834, 1.472, 0.377],
    [5.115, 1.107, 0.364],
  ];
  for (const [x, z] of blocks.slice(1)) barrel(root, x, z, 1);
  for (const [x, z] of [
    [-1.28, 3.601],
    [-5.34, -0.936],
    [5.254, -1.082],
  ]) {
    lantern(root, x, z);
    blocks.push([x, z, 0.213]);
  }
  fountain(root);
  pennants(root);
  // Light stone tracks link the central square with the bridges.
  for (let i = -10; i < 10; i++) {
    for (const k of [-1, 1]) {
      const c = [0xffdfa2, 0xf3c994, 0xf3d69f][Math.floor(rng() * 3)];
      box(root, c, i * 0.535 + 0.111 * k, 0.019, 0.227 * k, 0.516, 0.043, 0.429);
      if ((i > 0 && i < 9) || (i < -1 && i > -8))
        box(root, c, 0.227 * k, 0.017, i * 0.535 + 0.085 * k, 0.428, 0.037, 0.518);
    }
  }
  post(root, oak, 0, 0.048, 0, 1.72, 0.016);
  post(root, cream, 0, 0.06, 0, 1.53, 0.016);
  for (let i = 0; i < 8; i++) {
    const ray = group(root);
    ray.rotation.y = (i * tau) / 8;
    const needle = cone(ray, i % 2 ? teal : red, 0, 0.083, 0.287, 0.003, 0.155, i % 2 ? 0.418 : 0.682, 4);
    needle.rotation.x = PI / 2;
    needle.scale.z = 0.081;
  }
  post(root, gold, 0, 0.123, 0, 0.279, 0.064);
  for (let i = 0; i < 25; i++) {
    const a = (i * tau) / 25;
    const x = 5.873 * cos(a),
      z = 4.473 * sin(a);
    if (Math.abs(x) < 1 || Math.abs(z) < 0.85) continue;
    for (let j = 0; j < 6; j++) {
      const l = group(root, x + 0.315 * cos(2.4 * j), 0, z + 0.231 * sin(2.4 * j));
      l.rotation.y = rng() * tau;
      rock(l, j % 2 ? 0x469c4c : 0x78ba36, 0, 0.115, 0, 0.224, 0.211, 0.19);
      if (j % 3 !== 1) rock(l, [cream, 0xff7483, gold][i % 3], 0, 0.308, 0, 0.084, 0.091, 0.084);
    }
  }
  return finish(root, nodes, blocks, beacon);
}
