import * as T from './three.js';
import { group, batch, box, post, ball, rock, random } from './shore.js';

const tau = Math.PI * 2;
const cream = 0xfff6d9,
  ivory = 0xfffcf0,
  peach = 0xffae85,
  cocoa = 0x7b4839,
  ink = 0x35222a;
const red = 0xed4f36,
  tile = 0xba3728,
  teal = 0x188479,
  gold = 0xffbb25;
const oak = 0xb36335,
  timber = 0x79422c,
  pine = 0xe29b51,
  flax = 0xffdf94;
const mat = new T.MeshLambertMaterial();
function tapered(p, c, x, y, z, top, base, height, n = 12) {
  const m = new T.Mesh(new T.CylinderGeometry(top, base, height, n), mat);
  p.add(m);
  m.position.set(x, y, z);
  m.userData.tint = new T.Color(c);
  return m;
}

function windmill(p) {
  tapered(p, 0x93715d, 0, 0.152, 0, 1.041, 1.127, 0.304, 14);
  tapered(p, 0xffe3a4, 0, 1.665, 0, 0.642, 1, 2.749, 14);
  for (let i = 0; i < 14; i++) {
    const side = group(p);
    side.rotation.y = ((i + 0.5) * tau) / 14;
    box(side, i % 2 ? 0xaa7456 : 0xc5885c, 0, 0.436, 0.965, 0.407, 0.214, 0.129);
    if (i % 2) box(side, pine, 0, 2.603, 0.675, 0.128, 0.661, 0.108).rotation.x = -0.139;
  }
  post(p, timber, 0, 2.992, 0, 1.711, 0.177);
  for (let i = 0; i < 5; i++) {
    const r = 1.011 - 0.19 * i;
    tapered(p, i % 2 ? red : tile, 0, 3.151 + i * 0.196, 0, r - 0.226, r, 0.237, 16);
  }
  post(p, timber, 0, 4.149, 0, 0.069, 0.444);
  rock(p, gold, 0, 4.344, 0, 0.094, 0.093, 0.099);
  box(p, red, 0.23, 4.183, 0, 0.43, 0.221, 0.045);
  box(p, gold, 0.23, 4.179, 0, 0.443, 0.059, 0.054);
  box(p, timber, 0, 0.696, 0.952, 0.683, 0.96, 0.118);
  box(p, teal, 0, 0.695, 1.021, 0.534, 0.891, 0.07);
  for (const y of [0.424, 0.933]) box(p, 0x61b597, 0, y, 1.057, 0.516, 0.077, 0.034);
  rock(p, flax, 0.153, 0.662, 1.104, 0.042, 0.053, 0.054);
  box(p, 0x9e7c61, 0, 0.104, 1.101, 1.034, 0.208, 0.408);
  box(p, 0xdabb8c, 0, 0.211, 1.075, 0.904, 0.118, 0.278);
  for (const s of [-1, 1]) {
    const w = group(p);
    w.rotation.y = s * 1.198;
    box(w, timber, 0, 1.305, 0.847, 0.495, 0.709, 0.14);
    box(w, 0xffb327, 0, 1.322, 0.927, 0.353, 0.515, 0.046);
    box(w, cream, 0, 1.322, 0.957, 0.042, 0.509, 0.027);
    box(w, cream, 0, 1.322, 0.957, 0.363, 0.042, 0.031);
    box(w, oak, 0, 0.925, 0.943, 0.617, 0.147, 0.218);
    for (let i = -2; i <= 2; i++) {
      rock(w, 0x55943b, i * 0.122, 1.035, 0.984, 0.142, 0.083, 0.128);
      rock(w, i % 2 ? cream : red, i * 0.118, 1.084, 0.989, 0.062, 0.074, 0.06);
    }
  }
}

// Keep the sails as one rotating assembly, separate from the masonry.
function sails(root, x, z, angle) {
  const axle = group(root, x, 2.827, z);
  axle.rotation.y = angle;
  const spin = group(axle, 0, 0, 1.232);
  post(spin, timber, 0, 0, -0.319, 0.218, 1.024).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const blade = group(spin);
    blade.rotation.z = (i * tau) / 4 + 0.673;
    box(blade, timber, 0, 1.127, 0, 0.111, 2.294, 0.108);
    box(blade, oak, -0.437, 1.528, 0, 0.065, 1.542, 0.073);
    for (let j = 0; j < 6; j++) {
      const y = 0.774 + 0.283 * j;
      box(blade, pine, -0.229, y, 0.038, 0.642, 0.042, 0.061);
      if (j < 5) box(blade, j === 4 ? flax : ivory, -0.219, y + 0.148, 0.015, 0.421, 0.277, 0.046);
    }
    box(blade, red, -0.221, 2.254, 0.03, 0.623, 0.099, 0.075);
  }
  post(spin, red, 0, 0, 0.077, 0.461, 0.212).rotation.x = Math.PI / 2;
  post(spin, gold, 0, 0, 0.217, 0.262, 0.124).rotation.x = Math.PI / 2;
  return spin;
}

function sheep(p, index, shorn) {
  const fleece = [ivory, 0xffba84, 0x935849][index],
    skin = [0x644042, 0xffd3a6, 0xffe2b9][index];
  p.rotation.y = [1.077, -0.345, 0.827][index];
  for (const k of [-1, 1])
    for (const s of [-1, 1]) {
      post(p, skin, k * 0.199, 0.27, s * 0.275, 0.143, 0.399);
      post(p, ink, k * 0.199, 0.09, s * 0.275, 0.162, 0.176);
    }
  if (shorn) {
    ball(p, index === 0 ? 0xe5bfac : 0xffddbb, 0, 0.561, 0, 0.337, 0.306, 0.498);
    rock(p, fleece, 0, 0.614, -0.501, 0.132, 0.133, 0.148);
  } else {
    ball(p, fleece, 0, 0.61, 0, 0.492, 0.449, 0.652);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 8; j++) {
        const a = ((j + 0.5 * (i % 2)) * tau) / 8;
        const r = i === 1 ? 0.345 : 0.281;
        rock(
          p,
          fleece,
          r * Math.sin(a),
          0.647 + r * 0.865 * Math.cos(a),
          0.34 * (i - 1),
          0.227,
          0.238,
          0.251,
        ).rotation.y = a;
      }
    ball(p, fleece, 0, 0.693, -0.608, 0.154, 0.154, 0.149);
  }
  const neck = group(p, 0, 0.741, 0.431);
  post(neck, index === 1 ? teal : red, 0, -0.112, 0.043, 0.549, 0.091);
  tapered(neck, gold, 0, -0.221, 0.302, 0.065, 0.133, 0.159, 8);
  rock(neck, oak, 0, -0.316, 0.302, 0.045, 0.059, 0.046);
  const head = group(neck, 0, 0.096, 0.084);
  head.rotation.x = -0.319;
  head.rotation.z = [0.093, -0.137, 0.025][index];
  ball(head, skin, 0, 0.011, 0, 0.346, 0.322, 0.312);
  ball(head, index === 0 ? 0xb67966 : peach, 0, -0.128, 0.232, 0.166, 0.108, 0.115);
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.303, 0.078, -0.03);
    ear.rotation.z = s * 0.444;
    ball(ear, skin, s * 0.092, 0, 0, 0.214, 0.102, 0.081);
    rock(ear, peach, s * 0.113, -0.016, 0.075, 0.126, 0.059, 0.027);
    ball(head, ink, s * 0.122, 0.032, 0.294, 0.042, 0.061, 0.038);
    rock(head, ivory, s * 0.117 - 0.009, 0.056, 0.33, 0.015, 0.019, 0.014);
    rock(head, 0xf68276, s * 0.194, -0.064, 0.257, 0.064, 0.029, 0.022);
    rock(head, ink, s * 0.042, -0.124, 0.344, 0.018, 0.019, 0.012);
  }
  for (let j = -2; j <= 2; j++)
    rock(head, fleece, j * 0.113, 0.294 - 0.023 * j * j, 0.099, 0.137, 0.125, 0.168).rotation.y =
      j * 0.48;
  if (index === 1) {
    for (let i = 0; i < 5; i++)
      rock(
        head,
        cream,
        0.217 + 0.078 * Math.sin((i * tau) / 5),
        0.271 + 0.078 * Math.cos((i * tau) / 5),
        0.208,
        0.053,
        0.058,
        0.04,
      );
    rock(head, gold, 0.217, 0.275, 0.243, 0.053, 0.057, 0.041);
  }
}

function hay(p, x, z, scale) {
  const bale = group(p, x, 0, z);
  bale.rotation.y = 0.29;
  bale.scale.setScalar(scale);
  for (const [u, v] of [
    [-0.433, 0.383],
    [0.433, 0.383],
    [0, 1.093],
  ]) {
    const roll = group(bale, u, v, 0);
    roll.rotation.x = Math.PI / 2;
    post(roll, 0xe69924, 0, 0, 0, 0.795, 0.987);
    for (const s of [-1, 1]) {
      post(roll, timber, 0, s * 0.327, 0, 0.821, 0.054);
      post(roll, gold, 0, s * 0.501, 0, 0.707, 0.03);
      post(roll, 0xe39b21, 0, s * 0.52, 0, 0.535, 0.022);
      post(roll, 0xffda5c, 0, s * 0.535, 0, 0.409, 0.022);
      post(roll, oak, 0, s * 0.55, 0, 0.131, 0.017);
    }
  }
}
function fence(root, blocks, x, z, n, angle) {
  const row = group(root, x, 0, z);
  row.rotation.y = angle;
  for (let i = 0; i <= n; i++) {
    box(row, oak, i, 0.324, 0, 0.142, 0.648, 0.142);
    box(row, flax, i, 0.697, 0, 0.171, 0.101, 0.171);
    blocks.push([x + i * Math.cos(angle), z - i * Math.sin(angle), 0.305]);
    if (i < n) {
      for (const y of [0.243, 0.519]) box(row, pine, i + 0.5, y, 0.028, 1, 0.101, 0.086);
      blocks.push([x + (i + 0.5) * Math.cos(angle), z - (i + 0.5) * Math.sin(angle), 0.27]);
    }
  }
}
function meadow(root) {
  const rng = random(758);
  const facet = new T.OctahedronGeometry(1);
  function bud(p, c, x, y, z, w, h, d) {
    const m = new T.Mesh(facet, mat);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.userData.tint = new T.Color(c);
    p.add(m);
    return m;
  }
  // A few hummocks and patches of daisies, lavender and buttercups.
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24,
      x = 5.768 * Math.cos(a),
      z = 4.348 * Math.sin(a);
    if (Math.abs(x) < 0.959 || Math.abs(z) < 0.933) continue;
    rock(root, 0x8fc443, x, -0.14, z, 0.738, 0.331, 0.581);
    for (let j = 0; j < 8; j++) {
      const b = j * 2.4,
        r = 0.25 + 0.375 * rng();
      const u = x + r * Math.cos(b),
        v = z + r * 0.765 * Math.sin(b);
      const h = 0.252 + rng() * 0.17;
      const plant = group(root, u, 0, v);
      plant.rotation.y = b;
      bud(plant, j % 2 ? 0x669d30 : 0x87b83e, 0, 0.118, 0, 0.085, h * 0.831, 0.087).rotation.z = 0.4;
      if (j % 3 === 0) continue;
      box(plant, 0x529044, 0, h / 2, 0, 0.023, h, 0.023);
      if (i % 3 === 0) {
        for (let k = 0; k < 3; k++)
          bud(plant, k ? 0xb484eb : 0x8553bc, 0, h + k * 0.084, 0, 0.083, 0.105, 0.083);
      } else {
        for (let k = 0; k < 5; k++)
          bud(
            plant,
            j % 2 ? cream : gold,
            0.078 * Math.cos((k * tau) / 5),
            h,
            0.078 * Math.sin((k * tau) / 5),
            0.078,
            0.045,
            0.078,
          );
        bud(plant, 0xff902b, 0, h + 0.023, 0, 0.066, 0.053, 0.066);
      }
    }
  }
}

export function pasture() {
  const root = group(),
    nodes = [],
    blocks = [];
  const mill = group(root, -2.73, 0, -2.45);
  mill.rotation.y = 0.3;
  windmill(mill);
  const spin = sails(root, -2.73, -2.45, 0.3);
  nodes.push({ id: 'mill', x: -2.73, z: -2.45, radius: 1.17, object: mill });
  for (const [i, [x, z]] of [
    [-3.2, 1.98],
    [2.66, -2.1],
    [2.44, 2.04],
  ].entries()) {
    const object = group(root, x, 0, z),
      spent = group(root, x, 0, z);
    sheep(object, i, false);
    sheep(spent, i, true);
    spent.visible = false;
    nodes.push({ id: 'wool' + (i + 1), x, z, radius: 0.68, object, spent });
  }
  hay(root, 4.54, -1.91, 0.924);
  hay(root, -4.856, -1.677, 0.631);
  blocks.push([4.54, -1.91, 0.826], [-4.856, -1.677, 0.584]);
  fence(root, blocks, 1.29, -3.861, 3, -0.379);
  fence(root, blocks, -4.932, 2.417, 3, -0.51);
  fence(root, blocks, 1.427, 4.088, 3, 0.454);
  meadow(root);
  const separate = [spin, ...nodes.flatMap((n) => (n.spent ? [n.object, n.spent] : [n.object]))];
  batch(root, separate);
  for (const part of separate) batch(part);
  return { root, nodes, blocks, spin };
}
