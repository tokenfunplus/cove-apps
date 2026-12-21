import * as T from './three.js';
import { group, batch, box, ball, rock, post } from './shore.js';

const { sin, cos, PI } = Math;
const honey = 0xffb832,
  buff = 0xffd992,
  milk = 0xfff7e2,
  coral = 0xf04f39;
const red = 0xd83343,
  pink = 0xff9c92,
  umber = 0x854126,
  pine = 0xc47738;
const navy = 0x204160,
  mint = 0x54dbb7,
  teal = 0x118987,
  leaf = 0x68b93b;
const up = new T.Vector3(0, 1, 0);
const paint = new T.MeshLambertMaterial();
function part(g, c, geometry, x, y, z) {
  const m = new T.Mesh(geometry, paint);
  m.userData.tint = new T.Color(c);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function handle(g, c, x, y, z, r, d, angle = 0) {
  const hoop = part(g, c, new T.TorusGeometry(r, d, 6, 18, PI), x, y, z);
  hoop.rotation.y = angle;
  return hoop;
}
function stick(g, c, a, b, d) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const m = post(g, c, a[0] + v.x / 2, a[1] + v.y / 2, a[2] + v.z / 2, d, v.length());
  m.quaternion.setFromUnitVectors(up, v.normalize());
  return m;
}
function wateringCan(g, side) {
  post(g, teal, 0, 0, 0, 0.284, 0.212);
  post(g, mint, 0, 0.102, 0, 0.306, 0.042);
  post(g, 0x197faf, 0, 0.124, 0, 0.241, 0.012);
  rock(g, 0x83ebf3, 0.034, 0.135, -0.043, 0.056, 0.012, 0.019);
  rock(g, 0xb2fbff, -0.03, 0.135, -0.012, 0.025, 0.012, 0.013);
  post(g, mint, 0, -0.099, 0, 0.296, 0.034);
  const loop = handle(g, honey, 0, 0.029, 0.139, 0.124, 0.027, PI / 2);
  loop.rotation.order = 'YXZ';
  loop.rotation.z = PI / 2;
  stick(g, teal, [0, -0.069, -0.111], [0, 0.117, -0.357], 0.069);
  const tip = part(g, honey, new T.CylinderGeometry(0.078, 0.038, 0.083, 10), 0, 0.133, -0.39);
  tip.rotation.x = -1.01;
  const rose = post(g, buff, 0, 0.159, -0.43, 0.167, 0.025);
  rose.rotation.x = -1.01;
  // Daisies on the two outward-facing panels.
  for (let i = 0; i < 6; i++) {
    const a = (PI * i) / 3;
    rock(g, milk, 0.145 * side, 0.044 * cos(a), 0.044 * sin(a), 0.013, 0.027, 0.026);
  }
  rock(g, honey, 0.151 * side, 0, 0, 0.017, 0.031, 0.031);
  batch(g);
}
function garden(parent) {
  const g = group(parent);
  const cans = [group(g, 0.773, 0.495, 1.923), group(g, 2.67, 0.49, 1.923)];
  cans.forEach((can, i) => wateringCan(can, i ? 1 : -1));
  const drops = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 24);
  drops.frustumCulled = false;
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage);
  g.add(drops);
  const dot = new T.Object3D(),
    spout = new T.Vector3();
  const colors = [0x51bdff, 0x9cecff, 0xe2ffff].map((c) => new T.Color(c));
  for (let i = 0; i < drops.count; i++) drops.setColorAt(i, colors[i % 3]);
  function animate(t) {
    for (let i = 0; i < 2; i++) {
      const can = cans[i];
      const amount = Math.min(1, t * 4, Math.max(0, 2.1 - t) * 4);
      can.rotation.x = -0.146 - amount * (0.354 + 0.077 * sin(t * 7 + i));
      can.rotation.y = i === 0 ? -0.31 : 0.31;
      // Follow the spout as it tips, then accelerate each drop toward the soil.
      spout.set(0, 0.159, -0.43).applyQuaternion(can.quaternion).add(can.position);
      const flight = spout.y - 0.216;
      for (let j = 0; j < 12; j++) {
        const phase = (t * 2.89 + j / 12) % 1,
          fan = sin(2.4 * j);
        dot.position.set(
          spout.x + fan * (0.042 + 0.079 * phase),
          spout.y - flight * phase * phase,
          spout.z - phase * (0.252 + 0.061 * cos(j)),
        );
        const r = 0.028 * amount * (1 - phase * 0.386);
        dot.scale.set(r, 1.868 * r, r);
        dot.rotation.x = 1.38 - phase * 1.12;
        dot.updateMatrix();
        drops.setMatrixAt(i * 12 + j, dot.matrix);
      }
    }
    drops.instanceMatrix.needsUpdate = true;
  }
  return { g, animate };
}

function basket(g) {
  const b = group(g, -0.23, 0.019, -0.227);
  b.rotation.y = 0.216;
  part(b, pine, new T.CylinderGeometry(0.23, 0.173, 0.225, 12), 0, 0.113, 0);
  for (let i = 0; i < 4; i++)
    post(b, i === 3 ? buff : 0xe79b4e, 0, 0.045 + 0.058 * i, 0, 0.402 + 0.031 * i, 0.036);
  handle(b, umber, 0, 0.206, 0, 0.215, 0.025);
  for (let i = 0; i < 4; i++) {
    const a = i * 2.345,
      x = i === 3 ? 0 : cos(a) * 0.126,
      z = i === 3 ? 0 : sin(a) * 0.126,
      y = i === 3 ? 0.361 : 0.264;
    ball(b, [coral, leaf, red, coral][i], x, y, z, 0.105, 0.101, 0.101);
    post(b, umber, x, y + 0.102, z, 0.018, 0.063);
    rock(b, leaf, x + 0.038, y + 0.119, z, 0.061, 0.024, 0.027).rotation.z = 0.433;
    rock(b, milk, x - 0.038, y + 0.055, z + 0.066, 0.018, 0.016, 0.017);
  }
}
function sandwich(g, x, z, angle) {
  const s = group(g, x, 0.076, z);
  s.rotation.y = angle;
  for (const [color, y, w, h] of [
    [pine, 0.016, 0.196, 0.035],
    [buff, 0.035, 0.199, 0.027],
    [leaf, 0.059, 0.216, 0.03],
    [coral, 0.084, 0.185, 0.024],
    [honey, 0.101, 0.211, 0.017],
    [pine, 0.124, 0.201, 0.034],
    [buff, 0.145, 0.193, 0.024],
  ]) {
    box(s, color, 0, y, 0, w, h, w).rotation.y = color === honey ? 0.176 : 0;
  }
  post(s, umber, 0, 0.179, 0, 0.011, 0.074);
  rock(s, red, 0, 0.216, 0, 0.03, 0.029, 0.029);
}
function picnic(parent) {
  // Raise the blanket just over the stone path running to the jetty.
  const g = group(parent, -0.96, 0.082, 2.38);
  const still = group(g);
  box(still, red, 0, 0, 0, 1.35, 0.024, 1.2);
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 8; j++) {
      const c = [milk, pink, red][(i % 2) + (j % 2)];
      box(still, c, (i - 4) * 0.149, 0.013, (j - 3.5) * 0.149, 0.149, 0.009, 0.149);
    }
    for (const k of [-1, 1]) box(still, milk, (i - 4) * 0.144, 0.008, k * 0.62, 0.073, 0.015, 0.053);
  }
  basket(still);
  const jar = group(still, 0.287, 0.017, -0.297);
  post(jar, red, 0, 0.116, 0, 0.205, 0.21);
  post(jar, milk, 0, 0.123, 0, 0.209, 0.082);
  post(jar, coral, 0, 0.227, 0, 0.224, 0.04);
  for (let i = -1; i <= 1; i++) box(jar, milk, i * 0.055, 0.249, 0, 0.025, 0.005, 0.185);
  rock(jar, red, 0, 0.121, 0.109, 0.031, 0.036, 0.013);
  post(still, teal, -0.059, 0.052, 0.24, 0.54, 0.053);
  post(still, milk, -0.059, 0.078, 0.24, 0.491, 0.018);
  sandwich(still, -0.173, 0.216, -0.263);
  sandwich(still, 0.065, 0.26, 0.139);
  for (const k of [-1, 1]) {
    const x = k * 0.453;
    post(still, k === 1 ? teal : honey, x, 0.092, 0.161, 0.165, 0.148);
    post(still, milk, x, 0.17, 0.161, 0.174, 0.024);
    post(still, umber, x, 0.183, 0.161, 0.139, 0.006);
    handle(still, milk, x + k * 0.073, 0.105, 0.161, 0.053, 0.013).rotation.z = (-k * PI) / 2;
  }
  batch(still);
  const steam = group(g);
  for (const k of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      rock(steam, milk, 0.453 * k + 0.025 * sin(j * 4), j * 0.063, 0.155, 0.033, 0.046, 0.038);
  }
  batch(steam);
  function animate(t) {
    const u = (t * 1.723) % 1;
    steam.position.set(0.049 * u * u, 0.206 + 0.143 * u, 0);
    steam.scale.y = 0.264 + 0.695 * sin(PI * u);
    steam.scale.z = steam.scale.y;
    steam.position.z = 0.155 * (1 - steam.scale.z);
  }
  return { g, animate };
}

function canvasPicture(parent) {
  const g = group(parent, 0, 0.544, 0);
  g.rotation.x = -0.448;
  const panel = group(g);
  box(panel, umber, 0, 0, 0, 0.951, 0.692, 0.077);
  box(panel, milk, 0, 0, 0.044, 0.909, 0.648, 0.03);
  box(panel, 0xffb67b, 0, 0.11, 0.065, 0.81, 0.33, 0.013);
  box(panel, pink, 0, 0.228, 0.076, 0.81, 0.098, 0.012);
  const sun = post(panel, 0xffed92, 0.186, 0.113, 0.092, 0.185, 0.012);
  sun.rotation.x = PI / 2;
  for (const [x, y, w] of [
    [-0.209, 0.138, 0.158],
    [-0.121, 0.168, 0.086],
    [0.318, 0.202, 0.139],
  ])
    ball(panel, milk, x, y, 0.096, w * 0.5, 0.017, 0.006);
  box(panel, 0x1489b2, 0, -0.151, 0.084, 0.813, 0.242, 0.012);
  box(panel, 0x60d5d3, 0, -0.214, 0.092, 0.812, 0.118, 0.009);
  for (let i = 0; i < 3; i++) {
    box(panel, 0xffdc85, 0.186, -0.051 - 0.038 * i, 0.104, 0.16 - 0.036 * i, 0.019, 0.011);
  }
  for (let i = 0; i < 4; i++)
    box(panel, milk, -0.32 + 0.204 * i, -0.188 - 0.038 * (i % 2), 0.107, 0.088, 0.012, 0.009);
  for (const k of [-1, 1])
    box(panel, navy, -0.16 + k * 0.036, 0.22, 0.109, 0.081, 0.016, 0.008).rotation.z = k * 0.329;
  batch(panel);
  const sail = group(g, -0.132, -0.087, 0.115);
  ball(sail, red, 0, 0, 0, 0.164, 0.049, 0.014);
  box(sail, navy, 0, 0.029, 0.009, 0.327, 0.019, 0.014);
  box(sail, umber, 0, 0.137, 0, 0.018, 0.252, 0.013);
  for (const k of [-1, 1]) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute([0.01 * k, 0.241, 0, 0.01 * k, 0.055, 0, 0.137 * k, 0.055, 0], 3),
    );
    part(sail, k === 1 ? milk : coral, geometry, 0, 0, 0.015);
  }
  batch(sail);
  return sail;
}
function painting(parent) {
  const g = group(parent, 0, 0.012, 5.14);
  const frame = group(g);
  for (const k of [-1, 1]) stick(frame, pine, [k * 0.359, 0, 0.192], [k * 0.104, 0.843, -0.18], 0.057);
  stick(frame, umber, [0, 0.002, -0.311], [0, 0.836, -0.17], 0.06);
  box(frame, pine, 0, 0.202, 0.159, 1.038, 0.065, 0.131);
  box(frame, honey, 0, 0.883, -0.147, 0.174, 0.074, 0.102);
  post(frame, teal, 0.446, 0.108, 0.324, 0.162, 0.216);
  post(frame, mint, 0.446, 0.203, 0.324, 0.178, 0.044);
  for (let i = -1; i <= 1; i++) {
    stick(frame, umber, [0.446, 0.191, 0.324], [0.446 + 0.111 * i, 0.394, 0.324], 0.023);
    rock(
      frame,
      [red, milk, navy][i + 1],
      0.446 + 0.119 * i,
      0.406,
      0.324,
      0.029,
      0.05,
      0.027,
    ).rotation.z = -i * 0.411;
  }
  batch(frame);
  const sail = canvasPicture(g);
  function animate(t) {
    sail.position.x = -0.05 + 0.117 * sin(t - 1.35);
    sail.position.y = -0.085 + 0.012 * sin(t * 6);
    sail.rotation.z = 0.059 * sin(t * 5);
  }
  return { g, animate };
}

export function keepsakes(parent) {
  const moments = [garden(parent), picnic(parent), painting(parent)];
  let current;
  function hide() {
    for (const { g } of moments) g.visible = false;
    current = null;
  }
  hide();
  return {
    show(i) {
      hide();
      current = moments[i];
      if (current) {
        current.g.visible = true;
        current.animate(0);
      }
    },
    animate(time) {
      current?.animate(time);
    },
    hide,
  };
}
