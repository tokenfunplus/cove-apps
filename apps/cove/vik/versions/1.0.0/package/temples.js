import * as T from './three.js';
import { Batch } from './village.js';
import { randomStream } from './valley.js';
import { templePaints } from './temple-paints.js';

export const templeLight = {
  falls: [0x93e0e7, 0x86ced2, 0.021, 0xfff3d5, 0x9ac1c9, 1.41, 0xffecb7, 2.05],
  lake: [0x132c64, 0x296aa0, 0.027, 0xaccfff, 0x977dcc, 1.42, 0xabebff, 2.05],
  wood: [0x18443e, 0x85ad69, 0.019, 0xffedb9, 0x9eb193, 1.41, 0xffedb0, 2.02],
};

const { PI, sin, cos, max, min, atan2, hypot, floor } = Math;
const tau = 2 * PI,
  sides = [-1, 1];
const ink = 0x17223a,
  tar = 0x351e22,
  plank = 0x995032,
  cedar = 0xbc7141,
  oak = 0x643328;
const brass = 0xb7793c,
  gold = 0xf6be57,
  pale = 0xffe79a,
  ivory = 0xfff7c7;
const jade = 0x42ffe2,
  sea = 0x258b86,
  moss = 0x5c9831,
  grass = 0xadd63d;
const stone = 0x375685,
  slate = 0x263e63,
  pearl = 0x85bcd1,
  ice = 0x83ffff;
const blue = 0x468bf8,
  magenta = 0xf775aa,
  amber = 0xff952f;
const rock = new T.IcosahedronGeometry(1),
  gem = new T.OctahedronGeometry(1);
const mound = new T.IcosahedronGeometry(1, 1);
const paper = new T.PlaneGeometry(1, 1);
const facet = (g) => {
  const p = g.toNonIndexed();
  p.computeVertexNormals();
  return p;
};
const post = facet(new T.CylinderGeometry(1, 1, 1, 8).rotateY(PI / 8));
const tip = facet(new T.CylinderGeometry(0.07, 1, 1, 6));
const disc = new T.CylinderGeometry(1, 1, 1, 40).rotateX(PI / 2);
const broad = new T.TorusGeometry(1, 0.084, 6, 44),
  thin = new T.TorusGeometry(1, 0.026, 4, 44);
const petal = new T.SphereGeometry(1, 7, 4);
const bud = facet(new T.CylinderGeometry(0.67, 1, 1, 9));
const cap = facet(new T.CylinderGeometry(0.44, 1, 1, 8));
const barks = [0x492532, 0x663228, 0x844336, 0x6e3428, 0x51252b, 0x7a3c2c];
const greenery = [0x266f51, 0x32854a, 0x549939, 0x71ac2c, 0x9bc941, 0x45874c];
const cliff = [0x224452, 0x244656, 0x2f6261, 0x26515a, 0x456775, 0x29485c, 0x376061];
const select = (r, a) => a[floor(r() * a.length)];

function pack(parent, batch, material) {
  if (!batch.index.length) return;
  const mesh = new T.Mesh(batch.geometry(), material);
  parent.add(mesh);
  return mesh;
}
function both(room, x, y, z, yaw, fn) {
  const { b, l } = room;
  b.at(x, y, z, yaw, () => l.at(x, y, z, yaw, fn));
}
function ornament(room, x, y, z, yaw = 0) {
  const node = new T.Group();
  node.applyMatrix4(room.b.origin);
  node.translateX(x);
  node.translateY(y);
  node.translateZ(z);
  node.rotateY(yaw);
  room.group.add(node);
  return node;
}
function veil(room, mat, x, y, z, w, h, tilt = 0) {
  const pane = new T.Mesh(paper, mat);
  pane.applyMatrix4(room.b.origin);
  pane.translateX(x);
  pane.translateY(y);
  pane.translateZ(z);
  pane.rotateZ(tilt);
  pane.scale.set(w, h, 1);
  room.group.add(pane);
  return pane;
}
function glow(room, x, y, z, size) {
  veil(room, room.fx.halo, x, y, z, size, size);
}
function ring(b, x, y, z, s, tint, heavy = false) {
  b.add(heavy ? broad : thin, x, y, z, s, s, s, tint);
}
function path(b, xy, z, d, tint) {
  for (let i = 1; i < xy.length; i++) {
    const [x, y] = xy[i - 1],
      [a, h] = xy[i];
    b.beam([x, y, z], [a, h, z], d, d, tint);
  }
}
function drop(b, x, y, z, w, h, d, tint) {
  path(
    b,
    [
      [x, y + h],
      [x - w, y - h * 0.27],
      [x - w * 0.85, y - h * 0.77],
      [x, y - h],
      [x + w * 0.85, y - h * 0.77],
      [x + w, y - h * 0.27],
      [x, y + h],
    ],
    z,
    d,
    tint,
  );
}
function band(b, x, y, z, radius, hh, c) {
  b.add(post, x, y, z, radius, hh, radius, c);
}
function lockPlate(room, x, y, z, s) {
  const { b, l, id } = room;
  const tint = id === 'lake' ? ice : id === 'falls' ? jade : amber;
  b.add(disc, x, y, z, s, s, 0.198 * s, ink);
  ring(b, x, y, z + 0.115 * s, s, brass, true);
  ring(l, x, y, z + 0.14 * s, 0.83 * s, pale);
  if (id === 'wood') {
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8;
      l.add(
        gem,
        x + 0.48 * s * sin(a),
        y + 0.48 * s * cos(a),
        z + 0.18 * s,
        0.124 * s,
        0.298 * s,
        0.09 * s,
        tint,
        0,
        -a,
      );
    }
    l.add(gem, x, y, z + 0.17 * s, s * 0.2, s * 0.2, s * 0.14, ivory);
  } else if (id === 'lake') {
    for (const a of [0, PI / 4]) {
      l.add(gem, x, y, z + 0.16 * s, 0.14 * s, (a ? 0.53 : 0.77) * s, 0.082 * s, tint, 0, a);
      l.add(gem, x, y, z + 0.16 * s, 0.14 * s, (a ? 0.53 : 0.77) * s, 0.082 * s, tint, 0, a + PI / 2);
    }
    l.add(gem, x, y, z + 0.24 * s, 0.26 * s, 0.26 * s, 0.1 * s, ivory);
  } else {
    drop(l, x, y, z + 0.18 * s, 0.39 * s, 0.65 * s, 0.066 * s, tint);
    l.add(gem, x, y - 0.13 * s, z + 0.19 * s, 0.23 * s, 0.37 * s, 0.09 * s, jade);
  }
}

// A sequence of tapered segments with a shared ring at each bend. A
// transported normal keeps the grooves in the bark flowing through an elbow.
function limb(b, coords, tint, n = 7, groove = 0.24) {
  const points = coords.map(([x, y, z]) => new T.Vector3(x, y, z)),
    c = new T.Color(tint);
  const v = b.positions.length / 3;
  const side = new T.Vector3(),
    axis = new T.Vector3(),
    out = new T.Vector3(),
    pos = new T.Vector3();
  const norm = new T.Matrix3().getNormalMatrix(b.origin);
  for (let k = 0; k < coords.length; k++) {
    axis.subVectors(points[min(k + 1, points.length - 1)], points[max(0, k - 1)]).normalize();
    if (!k) {
      if (Math.abs(axis.z) < 0.93) side.set(0, 0, 1);
      else side.set(0, 1, 0);
    }
    side.addScaledVector(axis, -axis.dot(side)).normalize();
    const radius = coords[k][3];
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n;
      out.copy(side).applyAxisAngle(axis, a);
      pos
        .copy(points[k])
        .addScaledVector(out, radius * (1 + 0.06 * sin(i * 43.1)))
        .applyMatrix4(b.origin);
      out.applyMatrix3(norm).normalize();
      b.positions.push(pos.x, pos.y, pos.z);
      b.normals.push(out.x, out.y, out.z);
      const shade = (1 + groove * cos(i * 7.27 + k * 0.24)) * (k === 0 ? 0.76 : 1);
      b.colors.push(c.r * shade, c.g * shade, c.b * shade);
      b.uv.push(i / n, k / coords.length);
      if (k) {
        const m = v + k * n + i,
          next = v + k * n + ((i + 1) % n);
        b.index.push(m - n, next - n, m, m, next - n, next);
      }
    }
  }
}

function lantern(room, x, y, z, s, hook = 0) {
  const { b, l, id } = room;
  if (hook > 0) b.box(x, y + hook * 0.5, z, 0.039, hook, 0.039, ink);
  band(b, x, y, z, 0.248 * s, 0.71 * s, ink);
  band(l, x, y, z, 0.275 * s, 0.62 * s, id === 'lake' ? ice : ivory);
  for (const a of sides) {
    band(b, x, y + a * 0.362 * s, z, 0.34 * s, 0.098 * s, brass);
    for (const sign of sides)
      b.box(x + a * 0.201 * s, y, z + sign * 0.201 * s, 0.05 * s, 0.75 * s, 0.05 * s, tar);
  }
  b.add(cap, x, y + 0.5 * s, z, 0.46 * s, 0.24 * s, 0.46 * s, oak);
  b.add(gem, x, y - 0.55 * s, z, 0.14 * s, 0.27 * s, 0.14 * s, brass);
  l.add(gem, x, y - 0.61 * s, z, 0.104 * s, 0.14 * s, 0.16 * s, id === 'lake' ? ice : amber);
  glow(room, x, y, z + 0.31 * s, 5.3 * s);
}

// Timberwork and falling water
function mill(room, x, y, z, R) {
  const { solid } = room;
  const node = ornament(room, x, y, z);
  const b = new Batch();
  for (const q of sides) {
    const d = q * 0.32;
    ring(b, 0, 0, d, 1, tar, true);
    ring(b, 0, 0, d + 0.03 * q, 0.84, plank, true);
    ring(b, 0, 0, d + 0.08 * q, 0.97, gold);
    ring(b, 0, 0, d + 0.065 * q, 0.79, brass);
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10,
        dx = sin(a),
        dy = cos(a);
      b.beam([0, 0, d], [dx * 0.94, dy * 0.94, d], 0.083, 0.07, cedar);
      b.add(gem, dx * 0.876, dy * 0.876, d + 0.079 * q, 0.036, 0.036, 0.047, pale);
    }
  }
  for (let i = 0; i < 20; i++) {
    const a = (tau * i) / 20;
    b.box(sin(a), cos(a), 0, 0.079, 0.32, 0.76, i % 2 ? cedar : plank, 0, -a);
  }
  b.add(disc, 0, 0, 0, 0.24, 0.24, 1.12, tar);
  b.add(disc, 0, 0, 0.52, 0.19, 0.19, 0.19, brass);
  ring(b, 0, 0, 0.62, 0.16, pale, true);
  b.add(gem, 0, 0, 0.62, 0.12, 0.12, 0.04, sea);
  pack(node, b, solid);
  node.scale.setScalar(R);
  room.tick.push((t) => {
    node.rotation.z = -0.36 * t;
  });
}

function mossRock(room, x, y, z, s, h, depth) {
  const { b, r } = room;
  const tilt = (r() - 0.5) * 0.35;
  b.add(rock, x, y, z, s, h, depth, select(r, cliff), 0, tilt, r() * PI);
  b.add(rock, x, y + h * 0.67, z, s * 0.83, h * 0.35, depth * 0.92, select(r, greenery), 0, tilt, r() * PI);
  if (s > 1.5) {
    for (let j = 0; j < 4; j++) {
      const u = (r() - 0.5) * s;
      b.add(
        gem,
        x + u,
        y + h * 0.72,
        z + 0.53 * depth,
        0.167,
        0.31 + r() * 0.54,
        0.14,
        select(r, greenery),
        0,
        (r() - 0.5) * 1.5,
      );
    }
  }
}
function tailrace(room, x, y, z, w, h) {
  veil(room, room.fx.stream, x, y + h * 0.5, z, w, h);
  const { l, b, r } = room;
  for (let k = 0; k < 14; k++) {
    const a = x + (r() - 0.5) * w * 0.98;
    l.add(
      rock,
      a,
      y + r() * 0.4,
      z + r() * 0.32,
      0.36 + r() * 0.59,
      0.1 + r() * 0.34,
      0.31 + r() * 0.14,
      k % 3 ? 0xc7fff3 : 0x8bdedc,
    );
  }
  for (let k = 0; k < 18; k++) {
    l.add(
      gem,
      x + (r() - 0.5) * w,
      y + r() ** 2 * 1.85,
      z + r() * 0.39,
      0.034,
      r() * 0.11 + 0.02,
      0.043,
      ivory,
    );
  }
  b.box(x, y + 0.021, z, w + 0.2, 0.08, 1.66, sea);
}
function braces(room, x, top, z) {
  const { b, l } = room;
  b.box(x, top * 0.5, z, 0.49, top, 0.55, oak);
  b.box(x, top * 0.5, z + 0.28, 0.28, top, 0.05, plank);
  for (const s of sides) b.box(x + 0.19 * s, top * 0.5, z + 0.287, 0.036, top, 0.04, brass);
  for (const hh of [1.12, 1.36, top - 1.1, top - 0.38]) {
    b.box(x, hh, z, 0.59, 0.147, 0.64, ink);
    b.add(gem, x, hh, z + 0.34, 0.056, 0.059, 0.08, gold);
  }
  b.box(x, 0.45, z, 0.79, 0.91, 0.74, ink);
  b.box(x, 0.91, z, 0.81, 0.12, 0.81, brass);
  l.add(gem, x, top - 2.1, z + 0.29, 0.13, 0.38, 0.05, jade);
}
function gallery(room, x, z, w, h) {
  const { b } = room;
  b.box(x, h - 0.17, z, w, 0.39, 0.81, oak);
  b.box(x, h - 0.42, z, w, 0.1, 0.85, brass);
  b.box(x, h + 0.19, z, w, 0.38, 0.62, plank);
  b.box(x, h + 0.86, z, w, 0.13, 0.31, tar);
  for (let i = -w * 0.5 + 0.16; i < w * 0.5; i += 0.81)
    b.box(x + i, h + 0.59, z, 0.091, 0.72, 0.103, cedar);
}
function pennant(room, x, y, z, w, h) {
  const { b, l } = room;
  b.box(x, y, z, w + 0.38, 0.083, 0.12, brass);
  b.box(x, y - h * 0.5, z, w, h, 0.04, 0x1f7272);
  for (const s of sides) {
    b.box(x + s * w * 0.43, y - h * 0.5, z + 0.026, 0.039, h, 0.045, gold);
    b.beam([x, y - h - 0.3, z], [x + s * w * 0.5, y - h, z], 0.068, 0.078, gold);
    b.box(x + s * w * 0.36, y - h - 0.13, z, 0.04, 0.25, 0.042, amber);
  }
  drop(l, x, y - h * 0.47, z + 0.066, w * 0.28, w * 0.6, 0.034, pale);
  b.box(x, y - h + 0.27, z + 0.05, w, 0.08, 0.05, gold);
}
function gorge(room, width, count, wheels) {
  const { b, r } = room;
  const span = width / count;
  b.box(0, 7, -5.1, width + 2, 23, 1.2, 0x144054);
  for (let i = 0; i < width * 0.9; i++) {
    const x = (r() - 0.5) * width;
    b.add(
      rock,
      x,
      7 + r() * 4,
      -4,
      1.82 + r() * 3,
      11 + r() * 8,
      2.76,
      select(r, cliff),
      0,
      r() * 0.3,
      r(),
    );
    mossRock(room, x, 0.38 + r() * 0.28, -1.18, 1.45, 0.88 + r() * 0.86, 1.6);
    mossRock(room, x, 8 + r() * 2, -2, 2.7, 2.8, 2.53);
  }
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * span - width * 0.5;
    const big = wheels && span > 6;
    const h = big ? 8.5 : 7.1;
    gallery(room, x, -0.78, span + 0.04, h);
    if (big) mill(room, x, 0.48 + span * 0.381, -2.31, min(3.26, span * 0.344));
    const side = i % 2 ? -1 : 1;
    tailrace(
      room,
      x + (big ? side * span * 0.27 : 0),
      0,
      big ? -0.85 : -0.4,
      big ? 1.89 : span * 0.72,
      h - 0.11,
    );
    for (const s of sides) {
      const a = x + s * (span * 0.5 - 0.38);
      braces(room, a, h + 1.42, -0.2);
      b.beam([a, h - 2.23, -0.12], [a - s * 1.68, h - 0.07, -0.12], 0.28, 0.27, cedar);
      if (s === side) {
        lantern(room, a, h - 3.28, 0.21, 1.19, 2.86);
        pennant(room, a - s * 0.83, h - 0.41, 0.29, 1.12, 2.45);
      }
    }
    b.box(x, 0.359, -0.26, span, 0.72, 0.52, slate);
    b.box(x, 0.78, -0.19, span, 0.14, 0.54, brass);
    b.box(x, 1.45, -0.26, span, 0.17, 0.18, cedar);
  }
}

// The nave under the lake is open to the water along both flanks.
// Moving fish pass behind the glasswork and the ribs of the arcade.
function lancet(room, x, y, z, w, h, tint) {
  const { b, l } = room;
  for (const s of sides) {
    const xx = x + s * w * 0.5;
    const arc = [
      [xx, y],
      [xx, y + h * 0.58],
      [x + s * w * 0.42, y + h * 0.79],
      [x + s * w * 0.19, y + h * 0.94],
      [x, y + h],
    ];
    path(b, arc, z, 0.22, slate);
    path(l, arc, z + 0.106, 0.04, ice);
    b.box(x + s * w * 0.3, y + h * 0.32, z - 0.16, w * 0.36, h * 0.64, 0.04, stone);
    l.box(x + s * w * 0.294, y + h * 0.305, z - 0.09, w * 0.238, h * 0.58, 0.04, tint);
    for (let j = 0; j < 3; j++)
      l.add(
        gem,
        x + s * w * 0.294,
        y + (0.11 + 0.181 * j) * h,
        z - 0.04,
        w * 0.111,
        h * 0.095,
        0.035,
        j === 1 ? ice : magenta,
      );
    l.add(gem, x + s * w * 0.206, y + h * 0.698, z - 0.12, w * 0.19, h * 0.169, 0.046, s > 0 ? blue : tint);
  }
  b.box(x, y, z, w + 0.59, 0.27, 0.44, brass);
  b.box(x, y + 0.36 * h, z, 0.084, 0.72 * h, 0.096, brass);
  l.add(gem, x, y + h * 0.77, z, w * 0.22, 0.18 * h, 0.041, 0x698ce8);
  l.add(gem, x, y + h * 0.75, z + 0.084, w * 0.13, 0.144 * h, 0.03, ivory);
  ring(l, x, y + h * 0.733, z + 0.15, w * 0.186, ice, true);
}
function rose(room, x, y, z, R) {
  const { b, l } = room;
  b.add(disc, x, y, z, R * 1.03, R * 1.03, 0.16, slate);
  for (const [radius, tint, heavy] of [
    [1, brass, true],
    [0.968, pale, false],
    [0.914, stone, false],
    [0.53, ice, false],
    [0.31, gold, true],
  ]) {
    ring(heavy ? b : l, x, y, z + 0.15, radius * R, tint, heavy);
  }
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16;
    const at = (dist, w, h, col, off = 0) => {
      l.add(
        gem,
        x + sin(a) * R * dist,
        y + cos(a) * R * dist,
        z + 0.18 + off,
        w * R,
        h * R,
        0.09,
        col,
        0,
        -a,
      );
    };
    at(0.711, 0.127, 0.19, i % 2 ? magenta : 0x28c6ec);
    at(0.711, 0.075, 0.127, i % 2 ? 0xb84cb7 : 0x318ce1, 0.05);
    at(0.748, 0.026, 0.064, i % 2 ? 0xffcf9a : 0xc4fff7, 0.11);
    at(0.408, 0.066, 0.11, i % 2 ? 0x3943af : ice);
    at(0.95, 0.018, 0.033, ivory, 0.13);
  }
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    l.add(
      gem,
      x + R * 0.175 * sin(a),
      y + R * 0.175 * cos(a),
      z + 0.27,
      0.064 * R,
      0.14 * R,
      0.05,
      i % 2 ? blue : ice,
      0,
      -a,
    );
  }
  l.add(gem, x, y, z + 0.245, R * 0.085, R * 0.087, 0.24, ivory);
}
function coral(room, x, y, z, s) {
  const { l, b, r } = room;
  const color = select(r, [magenta, 0xfe766c, 0xff9351, 0x3a9bbf, 0x53cad5]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 4 - 0.5) * 2.08,
      h = s * (0.52 + r() * 0.5);
    const u = x + sin(a) * h * 0.7,
      v = y + cos(a) * h * 0.8;
    const d = z + (r() - 0.5) * s * 0.5;
    b.beam([x, y, z], [u, v, d], s * 0.09, s * 0.09, color);
    b.box(u, v + 0.135 * s, d, s * 0.073, s * 0.3, s * 0.073, color);
    l.add(rock, u, v + 0.3 * s, d, 0.046 * s, 0.066 * s, 0.046 * s, color);
    const w = u + sin(a * 5.26) * s * 0.13;
    b.beam([u, v + 0.09 * s, d], [w, v + 0.22 * s, d], s * 0.06, s * 0.06, color);
    l.add(rock, w, v + 0.22 * s, d, 0.032 * s, 0.047 * s, 0.032 * s, ivory);
  }
}
function buttress(room, x, z, h, w = 1) {
  const { b, l } = room;
  band(b, x, h / 2, z, 0.71 * w, h, slate);
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    band(b, x + w * 0.61 * cos(a), h * 0.5, z + w * 0.61 * sin(a), 0.133 * w, h, i % 2 ? pearl : stone);
  }
  for (const [y, width, hh, c] of [
    [0.38, 1.01, 0.81, slate],
    [0.8, 1.08, 0.16, brass],
    [1.28, 0.87, 0.87, stone],
    [1.72, 0.91, 0.12, pearl],
    [1.93, 0.76, 0.22, slate],
    [h - 0.4, 0.89, 0.74, stone],
    [h - 0.89, 0.9, 0.14, gold],
    [h - 1.09, 0.8, 0.06, pearl],
    [h, 1.11, 0.25, ink],
  ]) {
    band(b, x, y, z, width * w, hh, c);
  }
  band(l, x, 1.87, z, 0.82 * w, 0.042, ice);
  for (const s of sides) {
    for (let j = 0; j < 3; j++)
      b.add(tip, x + w * (j - 1) * 0.39, h + 0.98, z + s * 0.41, 0.3 * w, 1.93, 0.3 * w, slate);
  }
  for (const d of [2.63, h - 2.15]) {
    b.add(gem, x, d, z + 0.72 * w, 0.32 * w, 0.68, 0.117, brass);
    l.add(gem, x, d, z + 0.805 * w, 0.213 * w, 0.51, 0.089, ice);
  }
}
function arch(room, x, y, z, span, height) {
  const { b, l } = room;
  for (const s of sides) {
    const points = [
      [1.0, 0],
      [0.86, 0.34],
      [0.69, 0.58],
      [0.37, 0.85],
      [0, 1],
    ].map(([a, h]) => [x + s * a * span * 0.5, y + h * height]);
    path(b, points, z, 0.61, slate);
    path(b, points, z + 0.3, 0.182, pearl);
    path(l, points, z + 0.401, 0.042, ice);
    path(
      b,
      points.map(([x, y]) => [x, y + 0.59]),
      z,
      0.28,
      brass,
    );
  }
  b.add(gem, x, y + height, z + 0.42, 0.38, 0.72, 0.29, brass);
  l.add(gem, x, y + height, z + 0.61, 0.244, 0.47, 0.13, ice);
}
function school(room, x, y, z, w, seed) {
  const { r } = room;
  const node = ornament(room, x, y, z);
  const b = new Batch();
  for (let i = 0; i < 9; i++) {
    const s = (w < 3 ? 0.48 : 1) * (0.28 + r() ** 2 * 0.73);
    b.at((r() - 0.5) * w, (r() - 0.5) * 3.45, (r() - 0.5) * 2.75, r() - 0.5, () => {
      const col = i % 3 ? 0x143462 : 0x77caed;
      b.add(gem, 0, 0, 0, s, 0.36 * s, 0.196 * s, col);
      b.add(gem, -s * 0.83, 0, 0, 0.25 * s, 0.45 * s, 0.048 * s, col);
      b.add(gem, -s * 0.24, 0.31 * s, 0, 0.19 * s, 0.22 * s, 0.046 * s, col);
      b.add(gem, 0.38 * s, 0.094 * s, 0.129 * s, 0.034, 0.034, 0.034, ice);
    });
  }
  pack(node, b, room.flat);
  room.tick.push((t) => {
    node.position.y = y + sin(t * 0.76 + seed) * 0.31;
    node.rotation.y = node.userData.base + sin(t * 0.72 + seed) * 0.1;
    const u = sin(t * 0.26 + seed) * w * 0.46;
    node.position.x = node.userData.x + u * cos(node.userData.base);
    node.position.z = node.userData.z - u * sin(node.userData.base);
  });
  node.userData = { base: node.rotation.y, x: node.position.x, z: node.position.z };
}
function nave(room, width, count) {
  const { b, l, r } = room;
  const span = width / count;
  b.box(0, 0.48, -0.47, width + 0.07, 1.02, 1.04, slate);
  b.box(0, 1.08, -0.47, width + 0.12, 0.26, 1.19, stone);
  l.box(0, 1.16, 0.14, width, 0.038, 0.04, ice);
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * span - width * 0.5;
    const h = 5.95 + r() * 0.94;
    arch(room, x, h, -0.41, span, 3.4);
    if (i % 2 === 0 || count === 1) lancet(room, x, 1.22, -0.89, span * 0.49, 7.81, 0x3a9edd);
    else {
      rose(room, x, 7.65, -0.51, 1.83);
      b.box(x, 5.86, -0.44, span, 0.22, 0.42, brass);
      b.box(x, 6.23, -0.44, span, 0.35, 0.32, slate);
    }
    for (let j = 0; j < 7; j++) {
      const u = x + (r() - 0.5) * span,
        v = 1 + r() * 0.6;
      b.add(rock, u, v - 0.22, -0.49, 1.06, 0.81, 0.69, select(r, [0x164270, 0x144d76, 0x227680]));
      if (j % 2 === 0) coral(room, u, v, -0.14, 0.56 + r() * 1.19);
      else {
        for (let k = 0; k < 3; k++)
          b.add(tip, u, v + 0.42, -0.1, 0.13, 1.47 + r(), 0.09, sea, 0, r() - 0.5);
      }
    }
    // Distant submerged towers and schools remain visible through the arches.
    if (count > 1) {
      const a = x + (0.5 - r()) * 2;
      const depth = -8 - r() * 7,
        ht = 4 + r() * 7;
      b.add(post, a, ht * 0.5, depth, 1.47, ht, 1.47, 0x174977);
      b.add(tip, a, ht + 1.79, depth, 1.89, 4, 1.89, 0x173d59);
      l.add(gem, a, ht * 0.75, depth + 1.5, 0.31, 0.94, 0.08, blue);
    }
    if (i % 2 !== 0) school(room, x, 3.84, -3.45, span, r() * tau);
    if (i === 0) buttress(room, x - span * 0.5, -0.68, h + 0.27, 0.85);
    buttress(room, x + span * 0.5, -0.68, h + 0.27, 0.85);
    if (i % 2 === 0) glow(room, x, 5, -0.2, 7.3);
  }
}

// A single enormous hollow tree. The crown is woven into a barrel vault
// overhead while buttress roots and bracket fungi break up the lower walls.
function tuft(room, x, y, z, s) {
  const { b, r } = room;
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.224 + (r() - 0.5) * 0.3;
    const len = s * (0.54 + r() * 0.54);
    b.add(
      gem,
      x + sin(a) * len * 0.47,
      y + cos(a) * len * 0.5,
      z + r() * 0.2,
      0.088 * len,
      0.53 * len,
      0.063 * len,
      select(r, greenery),
      0,
      -a,
    );
  }
}
function flower(room, x, y, z, s) {
  const { r, l, b } = room;
  const col = select(r, [0xfef3b2, 0xffc336, 0xff8166, 0xe1e5ff]);
  b.box(x, y + 0.18 * s, z, 0.025, 0.36 * s, 0.024, moss);
  for (let j = 0; j < 5; j++) {
    const a = (tau * j) / 5;
    b.add(
      gem,
      x + 0.107 * s * cos(a),
      y + 0.36 * s + sin(a) * s * 0.089,
      z + 0.04 * s * sin(a),
      0.11 * s,
      0.062 * s,
      0.091 * s,
      col,
      0,
      a,
    );
  }
  l.add(gem, x, y + 0.36 * s, z + 0.065 * s, 0.084 * s, 0.082 * s, 0.074 * s, amber);
}
function fungus(room, x, y, z, s) {
  const { b, l, r } = room;
  b.add(bud, x, y + 0.32 * s, z, 0.106 * s, 0.8 * s, 0.106 * s, ivory);
  const col = r() < 0.4 ? 0xdd5d34 : 0xff9224;
  b.add(cap, x, y + 0.78 * s, z, 0.49 * s, 0.368 * s, 0.49 * s, col);
  l.add(bud, x, y + 0.59 * s, z, 0.47 * s, 0.083 * s, 0.47 * s, pale);
  for (let j = 0; j < 5; j++) {
    const a = (tau * j) / 5;
    b.add(
      rock,
      x + 0.343 * s * sin(a),
      y + 0.818 * s,
      z + 0.343 * s * cos(a),
      0.066 * s,
      0.055 * s,
      0.079 * s,
      ivory,
    );
  }
}
function crown(room, x, y, z, s) {
  const { r, b } = room;
  const a = select(r, greenery);
  b.add(mound, x, y, z, s, s * 0.73, s * 0.94, a);
  for (let i = 0; i < 8; i++) {
    const direction = (i * tau) / 8;
    b.add(
      rock,
      x + s * cos(direction) * 0.79,
      y + s * (r() - 0.28) * 0.85,
      z + s * sin(direction) * 0.77,
      s * 0.53,
      s * (r() * 0.35 + 0.35),
      s * 0.55,
      select(r, greenery),
      0,
      r() * 0.5,
      r() * 2,
    );
  }
}
function ivy(room, x, y, z, length) {
  const { b, l, r } = room;
  const points = [[x, y, z, 0.04]];
  const tint = select(r, greenery);
  const steps = 4 + floor(length * 2);
  for (let j = 1; j <= steps; j++) {
    const u = x + sin(j * 0.73) * 0.16,
      v = y - (length * j) / steps;
    const side = j % 2 ? 1 : -1;
    points.push([u, v, z, 0.04 * (1 - j / steps) + 0.011]);
    b.add(gem, u + side * 0.123, v - 0.11, z + 0.035, 0.13, 0.245, 0.049, tint, 0, side * 0.82);
  }
  limb(b, points, moss, 4);
  if (r() < 0.52) {
    const [u, v] = points[steps];
    l.add(gem, u, v - 0.15, z, 0.077, 0.186, 0.07, amber);
  }
}
function hollow(room, width, count) {
  const { r, b, l } = room;
  const span = width / count;
  b.box(0, 7.5, -4.94, width + 1, 16, 0.7, 0x293935);
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * span - width * 0.5;
    for (let k = 0; k < 4; k++) {
      const a = x + (k - 1.5) * span * 0.25;
      const d = -2.9 - r() * 0.49;
      limb(
        b,
        [
          [a, -0.4, d, 2.09],
          [a + 0.42, 4, d - 0.1, 1.54],
          [a - 0.42, 7, d, 1.26],
          [a + 0.6, 15, d, 1.86],
        ],
        select(r, barks),
        8,
      );
    }
    const stem = x - 0.93;
    limb(
      b,
      [
        [stem, -0.3, -1.71, 1.85],
        [stem + 0.43, 2, -1.54, 1.53],
        [stem - 0.23, 5, -1.26, 1.2],
        [stem + 0.6, 8, -1.18, 1.41],
        [stem + 0.32, 13, -1, 1.36],
      ],
      select(r, barks),
      12,
      0.38,
    );
    for (const s of sides) {
      limb(
        b,
        [
          [stem, 4.8, -1.3, 0.93],
          [stem + s * 1.34, 6.7, -0.76, 0.65],
          [stem + s * 2.47, 7.58, 0.72, 0.41],
          [stem + s * 3.69, 9.28, 1.1, 0.21],
          [stem + s * 4.05, 10, 1.4, 0.03],
        ],
        select(r, barks),
      );
      limb(
        b,
        [
          [stem, 3.8, -1.18, 0.78],
          [stem + s * 0.65, 1.68, -0.41, 0.5],
          [stem + s * 2.98, 0.38, -0.06, 0.47],
          [stem + s * 4, -0.12, -0.19, 0.1],
        ],
        select(r, barks),
        7,
      );
      for (let j = 0; j < 3; j++) {
        const y = j * 0.35 + 2.85;
        const a = stem + s * (0.44 + j * 0.19) - 0.22;
        const sz = 0.35 + r() * 0.28;
        b.add(cap, a, y, 0.07, sz, 0.23, sz, amber);
        l.add(bud, a, y - 0.12, 0.09, sz, 0.037, sz, ivory);
      }
      crown(room, stem + s * 2.1, 8, 0.48, 2.13);
      crown(room, stem + s * 1.1, 8.94, 2.21, 2.46);
      ivy(room, stem + s * 0.78, 7, 1.18, 2.4 + r() * 2.47);
      ivy(room, stem + s * 1.6, 7.3, 1.42, 1.63 + r() * 2.19);
    }
    const lanternX = x + 1.47;
    lantern(room, lanternX, 3.85, 0.38, 1.18, 3.67);
    for (let j = 0; j < 7; j++) {
      const a = x + span * (j / 7 - 0.5);
      const s = 0.33 + r() * 0.9;
      b.add(rock, a, 0.34, -0.63, 1.17, s, 1.1, select(r, greenery));
      tuft(room, a, s * 0.47, 0.19, 0.59 + r() * 0.72);
      if (j % 2 === 0) fungus(room, a, 0.07, 0.43, 0.46 + r() * 0.81);
      for (let k = 0; k < 3; k++)
        flower(room, a + (r() - 0.5) * 0.61, r() * 0.22, 0.5 + r() * 0.24, 0.54 + r() * 0.74);
    }
  }
}

// Every chamber shares a six-metre clear throat. The leaf itself sinks
// below grade, including its trim. The frame is part of the static wall.
function leaf(room, z, key) {
  const { id, solid, flat, r } = room;
  const node = ornament(room, 0, 0, z);
  const b = new Batch(),
    l = new Batch(),
    detail = { ...room, b, l };
  b.box(0, 3.42, -0.31, 6.54, 6.89, 0.58, id === 'lake' ? ink : tar);
  if (id === 'lake') {
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const x = s * (0.4 + i * 0.81);
        b.box(x, 3.32, -0.021, 0.77, 6.64, 0.188, i % 2 ? stone : slate);
        b.box(x, 3.4, 0.1, 0.062, 6.8, 0.07, pearl);
        for (const q of sides) {
          const v = 3.27 + q * (1.84 - i * 0.37);
          l.add(gem, x, v, 0.17, 0.19, 0.38, 0.041, blue);
        }
      }
      for (let i = 0; i < 2; i++) {
        const y = 3.22 + (i ? 1 : -1) * 1.01;
        const pts = [
          [0, y + (i ? 1 : -1) * 1.89],
          [s * 1.6, y + (i ? 1 : -1) * 0.94],
          [s * 3.17, y],
        ];
        path(b, pts, 0.18, 0.18, brass);
        path(l, pts, 0.27, 0.034, ice);
      }
    }
    ring(l, 0, 3.28, 0.205, 2.42, pearl);
    rose(detail, 0, 3.28, 0.28, 1.84);
    lockPlate(detail, 0, 3.28, 0.61, 0.61);
  } else if (id === 'falls') {
    for (let i = 0; i < 15; i++) {
      const y = 0.23 + i * 0.44;
      b.box(0, y, 0.021, 6.42, 0.409, 0.18, i % 3 === 0 ? plank : i % 2 ? 0x643329 : 0x814435);
      for (const s of sides) b.add(gem, s * 2.69, y, 0.103, 0.064, 0.064, 0.075, brass);
    }
    for (const s of sides) {
      b.box(s * 2.94, 3.25, 0.14, 0.34, 6.5, 0.14, tar);
      b.box(s * 2.94, 3.25, 0.21, 0.072, 6.5, 0.04, gold);
      b.box(0, 3.24 + s * 2.31, 0.165, 6.41, 0.32, 0.19, ink);
      b.box(0, 3.24 + s * 2.31, 0.275, 6.41, 0.047, 0.04, brass);
      for (const q of sides) {
        b.beam([s * 2.89, 3.24 + q * 2.32, 0.11], [0, 3.24, 0.11], 0.17, 0.32, tar);
        b.beam([s * 2.89, 3.24 + q * 2.32, 0.22], [0, 3.24, 0.22], 0.05, 0.06, brass);
      }
    }
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16;
      b.box(sin(a) * 1.88, 3.24 + cos(a) * 1.88, 0.34, 0.26, 0.46, 0.19, brass, 0, -a);
      l.add(gem, sin(a) * 1.71, 3.24 + cos(a) * 1.71, 0.46, 0.064, 0.082, 0.061, jade);
    }
    ring(b, 0, 3.24, 0.28, 1.72, ink, true);
    ring(l, 0, 3.24, 0.44, 1.61, pale);
    lockPlate(detail, 0, 3.24, 0.41, 1.32);
  } else {
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.58;
      limb(
        b,
        [
          [x, -0.4, -0.18, 0.42],
          [x + 0.18, 2.14, -0.13, 0.37],
          [x - 0.18, 4.1, -0.21, 0.39],
          [x + 0.14, 6.9, -0.19, 0.41],
        ],
        select(r, barks),
        7,
      );
    }
    for (const s of sides) {
      const branch = [
        [s * 2.91, 0, 0.26, 0.26],
        [s * 1.66, 0.92, 0.39, 0.23],
        [s * 1.71, 2.04, 0.43, 0.17],
        [s * 2.36, 3.02, 0.35, 0.143],
        [s * 2.17, 4.32, 0.33, 0.087],
        [s * 0.17, 6.38, 0.32, 0.062],
      ];
      limb(b, branch, gold);
      limb(
        l,
        branch.map(([x, y, z]) => [x * 0.91, y, z + 0.11, 0.038]),
        pale,
        5,
      );
      for (let k = 0; k < 5; k++) {
        const [x, y, z] = branch[k];
        for (const q of sides)
          b.add(
            gem,
            x + s * 0.29 * q,
            y + 0.44,
            z + 0.037,
            0.159,
            0.59,
            0.091,
            q > 0 ? 0x96ac38 : moss,
            0,
            -s * q * 0.74,
          );
      }
    }
    ring(b, 0, 3.16, 0.33, 1.55, 0x8a5c23, true);
    lockPlate(detail, 0, 3.16, 0.4, 1.37);
    for (const q of sides) l.add(gem, 0, 3.16 + q * 2.01, 0.35, 0.21, 0.66, 0.045, pale);
  }
  pack(node, b, solid);
  pack(node, l, flat);
  let position;
  return (p, dt) => {
    const target = p.vault[key] ? 1 : 0;
    if (position === undefined || !target) position = target;
    position = min(target, position + dt * 1.1);
    node.position.y = -7.19 * position * position * (3 - 2 * position);
    node.visible = position < 1;
  };
}

function frame(room) {
  const { b, l, id, r } = room;
  const dark = id === 'lake' ? ink : id === 'wood' ? 0x372225 : tar;
  b.box(0, 11.4, -0.96, 8.2, 10.2, 1.8, dark);
  if (id === 'falls') {
    gallery(room, 0, 0.06, 9.94, 6.82);
    for (const s of sides) {
      braces(room, s * 3.45, 8.83, 0.03);
      braces(room, s * 4.35, 8.1, 0.02);
      b.beam([s * 4.68, 6.65, 0.11], [0, 9.47, 0.11], 0.48, 0.52, cedar);
      b.beam([s * 4.68, 6.87, 0.43], [0, 9.69, 0.43], 0.082, 0.08, gold);
      if (s === 1) {
        b.box(0, 6.29, 0.1, 8.3, 0.57, 0.53, oak);
        b.box(0, 6.16, 0.39, 8.4, 0.1, 0.09, brass);
      }
      lantern(room, s * 3.91, 3.18, 0.55, 1.28, 3.09);
      pennant(room, s * 3.91, 5.9, 0.44, 0.91, 1.68);
    }
    mill(room, 0, 8.17, 1.29, 1.39);
    lockPlate(room, 0, 8.17, 2.14, 0.47);
  } else if (id === 'lake') {
    arch(room, 0, 5.57, 0.05, 7.11, 4.58);
    for (const s of sides) {
      buttress(room, s * 3.97, -0.19, 7.85, 0.93);
      lancet(room, s * 2.66, 6.4, 0.14, 1.01, 2.18, 0x2878be);
      lantern(room, s * 4.51, 3.78, 0.83, 1.19, 2.9);
    }
    b.box(0, 6.43, 0.14, 6.41, 0.65, 0.67, stone);
    b.box(0, 6.18, 0.49, 6.49, 0.087, 0.14, gold);
    rose(room, 0, 8.01, 0.39, 1.64);
    glow(room, 0, 8, 0.89, 8);
  } else {
    for (const s of sides) {
      const trunk = [
        [s * 4.52, -0.2, -0.45, 1.45],
        [s * 4.25, 2.16, -0.47, 1.07],
        [s * 4.41, 3.91, -0.56, 1.24],
        [s * 3.61, 6.44, -0.46, 1.33],
        [s * 1.98, 7.47, -0.44, 1.44],
        [0, 8, -0.19, 1.13],
      ];
      limb(b, trunk, 0x6f3621, 12, 0.42);
      limb(
        b,
        trunk.map(([x, y, z]) => [x + 0.21 * s, y, z + 1.16, 0.267]),
        0x57332a,
        6,
      );
      limb(
        l,
        trunk.map(([x, y, z]) => [x + 0.18 * s, y, z + 1.413, 0.044]),
        amber,
        4,
      );
      for (let i = 0; i < 7; i++) {
        const x = s * (i * 0.67 + 0.1);
        const y = 7.19 + sin(i * 3.821) * 0.49;
        b.add(rock, x, y, 0.11, 1.23, 1.29, 1.06, select(r, greenery));
        ivy(room, x, y, 1.21, 0.6 + r() * 0.93);
      }
      crown(room, s * 3.1, 8.75, 1.29, 1.74);
      lantern(room, s * 3.89, 3.39, 1.11, 1.38, 4.35);
      for (let j = 0; j < 6; j++) {
        const x = s * (3.62 + j * 0.32);
        tuft(room, x, 0.05, 0.95, 1.06 + r() * 0.69);
        fungus(room, x, 0.12, 0.81 + r() * 0.48, 0.73 + r() * 0.81);
      }
    }
    lockPlate(room, 0, 7.66, 1.19, 1.03);
  }
}

function threshold(room, z, size, side) {
  both(room, 0, 0, z, side, () => {
    const { b, l, id } = room;
    const tint = id === 'falls' ? jade : id === 'lake' ? ice : pale;
    for (const s of sides) {
      const w = size - 3.22;
      const mark = b.positions.length,
        glint = l.positions.length;
      both(room, s * (3.22 + w * 0.5), 0, 0, 0, () => {
        if (id === 'wood') hollow(room, w, 1);
        else if (id === 'falls') gorge(room, w, 1, false);
        else nave(room, w, 1);
      });
      // Clamp the procedural margin along the walkable portal, even if a
      // boulder behind one arch protrudes into the next hall.
      const sign = side === 0 ? s : -s;
      for (const [points, offset] of [
        [b.positions, mark],
        [l.positions, glint],
      ]) {
        for (let i = offset; i < points.length; i += 3) {
          points[i] = sign * max(3.18, sign * points[i]);
          points[i + 2] = z + max(-2.44, min(2.44, points[i + 2] - z));
        }
      }
      b.box(s * 3.57, 3.24, -0.51, 0.91, 6.58, 1.07, id === 'lake' ? slate : id === 'wood' ? oak : plank);
      l.box(s * 3.18, 3.21, 0.06, 0.066, 6.33, 0.08, tint);
    }
    frame(room);
  });
}
function throat(room, z, len) {
  const { b, l, id } = room;
  const c = id === 'lake' ? slate : id === 'wood' ? oak : tar;
  const edge = id === 'lake' ? pearl : id === 'wood' ? brass : cedar;
  const hue = id === 'lake' ? ice : id === 'wood' ? amber : jade;
  for (const s of sides) {
    b.box(3.62 * s, 3.39, z - len * 0.5, 1.11, 6.97, len, c);
    b.box(s * 3.17, 1.19, z - len * 0.5, 0.19, 0.17, len, edge);
    l.box(s * 3.055, 1.19, z - len * 0.5, 0.025, 0.037, len, hue);
    for (let i = 1; i < len; i++) {
      b.box(3.11 * s, 3.3, z - i, 0.17, 6.81, 0.146, edge);
      if (i % 2 === 1) l.add(gem, 3.01 * s, 2.67, z - i, 0.08, 0.685, 0.19, hue);
    }
    glow(room, s * 2.96, 2.82, z - len * 0.55, 4.5);
  }
  b.box(0, 7.5, z - len * 0.5, 8, 2.4, len, c);
}

function vista(room) {
  const { b, l, r, id } = room;
  throat(room, 9, 6);
  const tint = id === 'falls' ? jade : id === 'lake' ? ice : pale;
  l.box(0, 3.51, 9.1, 7.6, 8.44, 0.29, tint);
  for (const s of sides) {
    for (let j = 0; j < 6; j++) {
      const x = s * (1.83 + r() * 1.53);
      b.add(rock, x, 0.58, 8.73, 1.57, 1.21 + r() * 1.02, 0.49, id === 'wood' ? moss : pearl);
      if (id === 'wood') tuft(room, x, 1.08, 8.11, 2.91);
      if (id === 'lake') coral(room, x, 1.37, 8.11, 2.11);
    }
  }
  const portal = id === 'wood' ? moss : id === 'falls' ? sea : blue;
  for (const s of sides) {
    for (let i = 0; i < 8; i++) {
      const x = s * (1.93 + r() * 1.71);
      b.add(rock, x, 6.3 + r(), 8.53, 0.92, 0.8 + r(), 0.59, portal);
      if (id === 'wood') ivy(room, x, 6.45, 8.28, r() * 2.53);
    }
  }
  if (id === 'falls') tailrace(room, 0, 0, 8.22, 6.48, 6.67);
  if (id === 'lake') school(room, 0, 3.46, 8.39, 2.61, 1.51);
  veil(room, room.fx.shaft, 0, 3.51, 8.14, 8, 8.15);
}
function inlay(room, z, R) {
  const { id, l, b } = room;
  const tint = id === 'lake' ? ice : id === 'wood' ? amber : jade;
  const pt = (a, d) => [sin(a) * d, 0.015, z + cos(a) * d];
  for (const [d, w, c] of [
    [1, 0.091, ink],
    [0.978, 0.031, gold],
    [1.02, 0.023, brass],
  ]) {
    for (let i = 0; i < 64; i++)
      b.beam(pt((tau * i) / 64, R * d), pt((tau * (i + 1)) / 64, R * d), w, 0.006, c);
  }
  const n = id === 'lake' ? 12 : id === 'wood' ? 8 : 6;
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n;
    const inner = id === 'lake' ? 0.59 : id === 'wood' ? 0.69 : 0.84;
    for (const s of sides) {
      const m = pt(a + s * 0.105, R * 0.86);
      l.beam(pt(a, R * 0.96), m, 0.027, 0.005, tint);
      b.beam(pt(a, R * inner), m, 0.048, 0.005, brass);
    }
    const [x, y, u] = pt(a, R);
    l.add(gem, x, y + 0.012, u, 0.175, 0.009, 0.33, tint, 0, 0, a);
  }
}

function sanctuary(room, width) {
  const { b, l, r, id } = room;
  if (id === 'lake') {
    nave(room, width * 2, 4);
    b.box(0, 8.1, -1.91, 12.8, 17.5, 0.69, ink);
    rose(room, 0, 7.61, -0.19, 5.64);
    for (const s of sides) {
      buttress(room, s * 5.83, -0.25, 10.5, 1.58);
      arch(room, s * 9.37, 7.26, -0.55, 7.22, 4.24);
      lancet(room, s * 3.8, 0.41, 0.15, 1.21, 3.57, blue);
    }
    glow(room, 0, 7.47, 0.95, 15);
  } else if (id === 'falls') {
    gorge(room, width * 2, 4, false);
    mill(room, 0, 6.79, 0.21, 5.28);
    for (const s of sides) {
      braces(room, s * 6.22, 13.16, -0.25);
      tailrace(room, s * 5.83, 0, 2.17, 2.18, 12.11);
      pennant(room, s * 7.66, 8.91, 0.33, 1.46, 4.28);
    }
    lockPlate(room, 0, 6.79, 3.48, 1.71);
  } else {
    for (const sign of sides) both(room, sign * 9.58, 0, 0, 0, () => hollow(room, width - 3.42, 2));
    b.box(0, 8, -4.67, 9.91, 16, 0.71, 0x25242a);
    crown(room, 0, 13.2, -1.83, 4.2);
    for (const s of sides) {
      limb(
        b,
        [
          [s * 1.26, -0.51, -3.31, 3.25],
          [s * 2.41, 2.52, -2.95, 2.22],
          [s * 3.34, 5.2, -2.19, 2.19],
          [s * 2.62, 8.83, -2.77, 2.99],
          [s * 4.98, 14, -2.86, 3.67],
        ],
        oak,
        13,
        0.48,
      );
      limb(
        b,
        [
          [s * 1.76, 6.76, -0.71, 1.19],
          [s * 4.77, 5.73, -0.33, 0.73],
          [s * 7.92, 8.69, 0.03, 0.35],
          [s * 11.31, 12, 1.1, 0.04],
        ],
        plank,
        9,
      );
      for (let i = 0; i < 6; i++) {
        const x = s * (4.6 + i * 0.58);
        crown(room, x, 8.31 + r() * 1.41, 0.78, 1.67);
        ivy(room, x, 8.81, 1.62, 2 + r() * 3.47);
      }
      for (let i = 0; i < 12; i++) {
        const x = s * (0.81 + r() * 4.76);
        fungus(room, x, 0.02, 0.47, 1.21 + r() * 1.83);
        tuft(room, x, 0.08, 0.99, 1.73);
      }
    }
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16,
        size = i % 2 ? 2.91 : 2.27;
      b.add(
        gem,
        3.81 * sin(a),
        6.43 + 3.81 * cos(a),
        0.26,
        0.86,
        size,
        0.42,
        i % 2 ? greenery[2] : brass,
        0,
        -a,
      );
      l.add(gem, 3.81 * sin(a), 6.43 + 3.81 * cos(a), 0.64, 0.062, size * 0.73, 0.092, pale, 0, -a);
    }
    lockPlate(room, 0, 6.43, 2.27, 2.56);
    glow(room, 0, 6.43, 2.96, 11);
  }
}

function hall(scene, base, index, width, start, end) {
  const { id, r, fx, solid, flat } = base;
  const group = new T.Group(),
    b = new Batch(),
    l = new Batch(),
    tick = [];
  const room = { ...base, b, l, group, tick };
  const length = start - end,
    mid = (start + end) * 0.5;
  const boss = index === 2;
  for (const s of sides) {
    both(room, s * width, 0, mid, (-s * PI) / 2, () => {
      if (id === 'falls') gorge(room, length, boss ? 4 : 2, true);
      if (id === 'wood') hollow(room, length, boss ? 6 : 4);
      if (id === 'lake') nave(room, length, boss ? 5 : 3);
    });
  }
  b.box(
    0,
    16.1,
    mid,
    width * 2 + 11,
    1,
    length + 3,
    id === 'wood' ? 0x263c2a : id === 'lake' ? 0x16355a : 0x235262,
  );
  for (let i = 0; i < (boss ? 5 : 3); i++) {
    const z = end + (length * (i + 0.52)) / (boss ? 5 : 3);
    if (id === 'lake') {
      arch(room, 0, 7.32, z, width * 2, 7.22);
    } else if (id === 'wood') {
      for (const s of sides) {
        limb(
          b,
          [
            [s * width, 7.3, z, 1.38],
            [s * (width - 3.71), 8.69, z + 0.18, 0.73],
            [s * 2.81, 11.62, z + 0.27, 0.5],
            [0, 13, z, 0.19],
          ],
          select(r, barks),
          8,
        );
        crown(room, s * 0.42 * width, 11.67, z, 3.65);
        ivy(room, s * 0.62 * width, 10.46, z, 2.07 + r() * 3.37);
      }
    } else {
      gallery(room, 0, z, width * 2, 11.62);
      for (const s of sides) {
        b.beam([s * width, 6.31, z], [s * (width - 5.4), 11.59, z], 0.57, 0.62, oak);
        lantern(room, s * width * 0.46, 8.12, z, 1.34, 3.38);
      }
    }
    veil(room, fx.shaft, (-0.78 + r() * 1.52) * width, 6.42, z, 6.2 + r() * 5.2, 15.5, -0.48);
  }
  threshold(room, start, width, PI);
  if (index === 0) vista(room);
  if (boss) both(room, 0, 0, end, 0, () => sanctuary(room, width));
  else {
    threshold(room, end, width, 0);
    throat(room, end, index === 0 ? 5 : 6);
  }
  if (index > 0) inlay(room, boss ? -68 : -34.5, boss ? 10.4 : 7.19);
  const door = boss ? null : leaf(room, end, index === 0 ? 'solved' : 'guards');
  pack(group, b, solid);
  pack(group, l, flat);
  scene.add(group);
  return (p, dt, t) => {
    group.visible =
      (index === 0 || p.vault.solved) &&
      (index < 2 || p.vault.guards) &&
      p.z > end - 22 &&
      p.z < start + 37;
    if (!group.visible) return;
    for (const animate of tick) animate(t);
    if (door) door(p, dt);
  };
}

export function temples(scene, id) {
  const r = randomStream(id === 'lake' ? 1216 : id === 'falls' ? 415 : 6673);
  const time = { value: 0 };
  const solid = new T.MeshLambertMaterial({ vertexColors: true });
  const flat = new T.MeshBasicMaterial({ vertexColors: true });
  const fx = templePaints(scene, id, r, time);
  const base = { id, r, fx, solid, flat };
  const halls = [
    hall(scene, base, 0, 9, 3, -19),
    hall(scene, base, 1, 11, -24, -45),
    hall(scene, base, 2, 15, -51, -84),
  ];
  return (p, dt, t) => {
    time.value = t;
    for (const draw of halls) draw(p, dt, t);
  };
}
