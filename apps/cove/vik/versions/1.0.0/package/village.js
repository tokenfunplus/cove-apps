// Surfaces share one painted atlas so all the details of a building fit in a single draw.
import { cel, accentInk } from './cel.js';
import { paintAtlas } from './village-surfaces.js';
import * as T from './three.js';
import { dissolve } from './regions.js';
import { cloudLight } from './landscape.js';
import { randomStream, smooth } from './valley.js';

const TAU = Math.PI * 2;
const WOOD = 1,
  STONE = 2,
  SLATE = 3,
  HIDE = 4,
  GRAIN = 5,
  UPRIGHT = 6,
  GRANITE = 7,
  GLASS = 8,
  WEAVE = 9;
const atlasCells = [
  [0.499, 0.499, 0],
  [0, 0, 0.5],
  [0.5, 0, 0.5],
  [0, 0.5, 0.5],
  [0.5, 0.5, 0.5],
];

const partBox = new T.BoxGeometry();
const partBall = new T.SphereGeometry(1, 10, 7);
const bud = new T.IcosahedronGeometry(1, 0);
const partTube = new T.CylinderGeometry(1, 1, 1, 12);
const partTip = new T.ConeGeometry(1, 1, 10);
const partRoof = new T.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4);
const gable = new T.BufferGeometry();
gable.setAttribute('position', new T.Float32BufferAttribute([-5, 0, 0, 5, 0, 0, 0, 2.2, 0], 3));
gable.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
gable.computeVertexNormals();
const vector = (x, y, z) => new T.Vector3(x, y, z);

export class Batch {
  positions = [];
  normals = [];
  colors = [];
  uv = [];
  index = [];
  origin = new T.Matrix4();
  vertexOffset = 0;
  shade = null;

  at(x, y, z, yaw, draw) {
    const prev = this.origin;
    this.origin = prev.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z));
    draw();
    this.origin = prev;
  }

  add(part, x, y, z, w, h, d, tint, tex = 0, rz = 0, ry = 0, rx = 0) {
    const v = this.positions.length / 3;
    const matrix = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(rx, ry, rz))
      .scale(vector(w, h, d))
      .setPosition(x, y, z);
    matrix.premultiply(this.origin);
    const norm = new T.Matrix3().getNormalMatrix(matrix);
    const p = new T.Vector3(),
      n = new T.Vector3(),
      rgb = new T.Color(tint);
    const { position, normal, uv } = part.attributes;
    const [u0, v0, size] = atlasCells[tex >= GRANITE ? STONE : tex >= GRAIN ? WOOD : tex];
    for (let k = 0; k < position.count; k++) {
      p.fromBufferAttribute(position, k).applyMatrix4(matrix);
      n.fromBufferAttribute(normal, k).applyNormalMatrix(norm);
      this.positions.push(p.x, p.y, p.z);
      this.normals.push(n.x, n.y, n.z);
      const light = this.shade ? this.shade(p, n, uv.getY(k)) : 1;
      this.colors.push(rgb.r * light, rgb.g * light, rgb.b * light);
      let u = uv.getX(k),
        vv = uv.getY(k);
      if (tex === STONE && w > 9) vv = vv * 0.44 + 0.15;
      if (tex === UPRIGHT) [u, vv] = [vv, u];
      if (tex === STONE) vv = 0.258 + 0.742 * vv;
      if (tex >= GRANITE) {
        if (tex === GRANITE) {
          const pos = part.attributes.position;
          u = 0.5 + (Math.abs(normal.getX(k)) > 0.5 ? pos.getZ(k) : pos.getX(k));
          vv = 0.5 + (Math.abs(normal.getY(k)) > 0.5 ? pos.getZ(k) : pos.getY(k));
          if ((this.vertexOffset + v) % 2) u = 1 - u;
        }
        u = (tex - GRANITE) * 0.32 + 0.246 * u + 0.022;
        vv = 0.011 + 0.205 * vv;
      } else if (tex >= GRAIN) vv = (vv * 0.824 + 0.071 + ((this.vertexOffset + v) % 7)) / 8;
      this.uv.push(u0 + size * (0.014 + 0.972 * u), 1 - v0 - size * (0.986 - 0.972 * vv));
    }
    if (part.index) {
      for (const i of part.index.array) this.index.push(v + i);
    } else {
      for (let i = 0; i < position.count; i++) this.index.push(v + i);
    }
  }

  box(...args) {
    this.add(partBox, ...args);
  }
  ball(...args) {
    this.add(partBall, ...args);
  }

  beam(a, b, width, height, color) {
    const [x, y, z] = a;
    const dx = b[0] - x,
      dy = b[1] - y,
      dz = b[2] - z;
    this.at(x + dx * 0.5, y + dy * 0.5, z + dz * 0.5, -Math.atan2(dz, dx), () => {
      this.box(
        0,
        0,
        0,
        Math.hypot(dx, dy, dz),
        height,
        width,
        color,
        GRAIN,
        Math.atan2(dy, Math.hypot(dx, dz)),
      );
    });
  }

  geometry() {
    const geo = new T.BufferGeometry();
    for (const [name, data, size] of [
      ['position', this.positions, 3],
      ['normal', this.normals, 3],
      ['color', this.colors, 3],
      ['uv', this.uv, 2],
    ]) {
      geo.setAttribute(name, new T.Float32BufferAttribute(data, size));
    }
    geo.setIndex(this.index);
    // BufferGeometry owns its typed copies. Do not retain construction arrays
    // through the animation closures of a finished landmark.
    this.positions = [];
    this.colors = [];
    this.normals = [];
    this.uv = [];
    this.index = [];
    return geo;
  }

  mesh(material) {
    const mesh = new T.Mesh(this.geometry(), material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

const sides = [-1, 1],
  PI = Math.PI;
const pale = 0xf9dbaa,
  oak = 0xa8673c,
  tar = 0x39251e,
  iron = 0x3c3531;
const timber = [0xb47348, 0xa76941, 0xe09a58, 0xc08356, 0xbe8151, 0xbc8865];
const pick = (arr, rand) => arr[Math.floor(rand() * arr.length)];

// Shallow, folded flowers. Ten small facets give each head a silhouette
// and a different tint along the petal edges even in the shade of the roof.
function flowerShape() {
  const head = new T.BufferGeometry(),
    position = [0, 0, -0.07],
    uv = [0.5, 0.39],
    index = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10,
      r = i % 2 ? 0.47 : 1;
    position.push(r * Math.cos(a), r * Math.sin(a), i % 2 ? 0.07 : 0.276);
    uv.push(i % 2 ? 0.67 : 0.92, i % 2 ? 0.48 : 1);
    index.push(0, 1 + i, 1 + ((i + 1) % 10));
  }
  head.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  head.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  head.setIndex(index);
  head.computeVertexNormals();
  return head;
}
const petals = flowerShape();
function blossom(b, x, y, z, color, angle) {
  b.add(petals, x, y, z, 0.067, 0.067, 0.065, color, 0, angle, Math.cos(angle * 2) * 0.455, -0.265);
  b.add(gem, x, y, z + 0.009, 0.017, 0.017, 0.017, 0xffca52);
}
function flowers(b, x, y, z, length, r, detailed) {
  b.box(x, y, z, length, 0.16, 0.26, 0xa04622, GRAIN);
  b.box(x, y + 0.077, z, length + 0.065, 0.042, 0.307, 0x995830);
  if (!detailed) {
    b.box(x, y + 0.17, z, length, 0.15, 0.27, 0x547329);
    b.box(x, y + 0.25, z, length * 0.9, 0.1, 0.23, 0xe7472a);
    return;
  }
  for (const s of sides) b.box(x + s * 0.403 * length, y, z + 0.131, 0.041, 0.171, 0.017, iron);
  const blooms = [0xff6445, 0xfff0d8, 0xff251a, 0xffce61, 0xed2937, 0xff5146];
  const count = Math.floor(length * 14);
  for (let k = 0; k < count; k++) {
    const xx = x + length * ((k + r()) / count - 0.5),
      yy = y + 0.175 + 0.064 * Math.sin(xx * 9) + 0.128 * r(),
      zz = z + 0.05 + 0.105 * (r() - 0.5);
    const color = pick(blooms, r);
    b.add(bud, xx, yy - 0.079, zz, 0.129, 0.144, 0.143, pick([0x24391f, 0x465918, 0x59821e], r), 0, k * 0.39);
    for (const s of sides) {
      b.add(
        gem,
        xx + s * 0.047,
        yy + 0.013,
        zz + 0.072,
        0.056,
        0.132,
        0.048,
        pick([0x86ac2d, 0x497322, 0x758d25], r),
        0,
        -s * 0.777,
        0.2,
        -0.62,
      );
      blossom(
        b,
        xx + s * 0.039,
        yy + 0.059 + 0.11 * r(),
        zz + 0.042 + r() * 0.099,
        color,
        k * 2.399 + s * 0.675,
      );
    }
    b.add(gem, xx, yy + 0.062, zz + 0.061, 0.061, 0.078, 0.057, color, 0, k * 0.257);
    if (r() < 0.42)
      for (let l = 0; l < 5; l++)
        b.add(
          gem,
          xx + 0.038 * Math.sin(l * 2.8),
          yy - l * 0.062 - 0.063,
          zz + 0.136,
          0.052,
          0.096,
          0.044,
          pick([0x719525, 0x558328, 0x365424], r),
          0,
          l,
        );
  }
}

// The scrolls, corner stones and inlays use the same unit outlines at several
// different scales. They get baked into the building mesh with the timber.
const ring = new T.TorusGeometry(1, 0.139, 4, 12);
const hook = new T.TorusGeometry(1, 0.117, 4, 9, 1.35 * PI);
const pot = new T.CylinderGeometry(1, 0.67, 1, 10);
const gem = new T.OctahedronGeometry(1);
function cutout(points, depth = false) {
  const path = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  if (!depth) return new T.ShapeGeometry(path);
  return new T.ExtrudeGeometry(path, {
    depth: 0.87,
    bevelThickness: 0.063,
    bevelSize: 0.042,
    bevelSegments: 1,
  }).translate(0, 0, -0.435);
}
const block = cutout(
  [
    [-0.454, -0.348],
    [-0.372, -0.46],
    [0.401, -0.46],
    [0.456, -0.309],
    [0.461, 0.33],
    [0.352, 0.451],
    [-0.41, 0.454],
    [-0.46, 0.305],
  ],
  true,
);

const curtain = sides.map((s) =>
  cutout(
    [
      [0, 0.45],
      [0.19, 0.45],
      [0.054, -0.014],
      [0.195, -0.411],
      [0.11, -0.438],
      [0.051, -0.39],
      [0, -0.421],
    ].map(([x, y]) => [x * s, y]),
  ),
);
const brass = 0xcd8c48;
const aged = 0x946338;

function rosette(b, x, y, z, r, tint) {
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4;
    b.add(
      gem,
      x - Math.sin(a) * 0.593 * r,
      y + Math.cos(a) * 0.593 * r,
      z,
      0.146 * r,
      0.404 * r,
      0.117 * r,
      k % 2 ? tint : pale,
      0,
      a,
    );
  }
  b.add(bud, x, y, z, r * 0.196, r * 0.196, r * 0.17, brass);
}

function casement(b, s, paint, r) {
  const yaw = 0.085 + Math.pow(r(), 2) * 0.51;
  b.at(0.564 * s, 0, 0.194, -s * yaw, () => {
    b.box(0.231 * s, 0, 0, 0.476, 1.075, 0.069, 0x251e22);
    for (let k = 0; k < 3; k++) {
      const patina = new T.Color(paint).multiplyScalar(0.84 + r() * 0.5);
      b.box(s * (0.073 + 0.157 * k), 0.004, 0.034, 0.149, 1.06 + r() * 0.024, 0.051, patina, UPRIGHT);
    }
    b.box(0.236 * s, 0, 0.071, 0.071, 0.804, 0.041, paint, GRAIN, -s * 0.442);
    for (const v of sides) {
      b.box(0.228 * s, v * 0.432, 0.063, 0.481, 0.083, 0.06, paint, GRAIN);
      b.box(0.147 * s, v * 0.313, 0.094, 0.39, 0.056, 0.033, iron);
      b.box(0.328 * s, v * 0.313, 0.098, 0.071, 0.071, 0.038, iron, 0, PI / 4);
      b.box(0.006 * s, v * 0.313, 0.071, 0.043, 0.165, 0.059, iron);
      for (const xx of [0.057, 0.329]) b.add(gem, s * xx, v * 0.313, 0.119, 0.024, 0.022, 0.019, brass);
    }
  });
}

function windowFrame(b, x, y, z, shutter, r, detail) {
  // Project the surrounds past the glass. A cool slab of shadow is also
  // visible on oblique views when the sun is behind this wall.
  b.at(x, y, z, 0, () => {
    b.box(0, 0, 0.029, 1.19, 1.186, 0.122, 0x1a1518);
    b.box(0, 0.003, 0.092, 0.902, 0.949, 0.021, 0x182639);
    if (detail) b.box(0, 0.001, 0.108, 0.892, 0.943, 0.012, 0xa69eb8, GLASS);
    else b.box(0, 0.269, 0.108, 0.887, 0.384, 0.011, 0x506875);
    b.box(0, 0.552, 0.161, 1.333, 0.103, 0.352, 0x714328, GRAIN);
    b.box(0, -0.576, 0.154, 1.341, 0.117, 0.431, oak, GRAIN);
    b.box(0, 0, 0.156, 0.051, 1.04, 0.092, pale);
    const fabric = detail && r() < 0.56;
    if (detail) {
      b.box(0, 0.612, 0.197, 1.413, 0.045, 0.386, 0xbe8a5a, GRAIN);
      b.box(0, 0.482, 0.265, 1.18, 0.041, 0.142, 0x402421);
      b.box(0, -0.498, 0.18, 1.284, 0.052, 0.339, 0xc58c57, GRAIN);
      b.box(0, -0.635, 0.138, 1.148, 0.065, 0.203, 0x523223, GRAIN);
    }
    for (const s of sides) {
      b.box(s * 0.461, 0, 0.158, 0.068, 1.055, 0.114, pale);
      b.box(0, s * 0.459, 0.158, 0.919, 0.055, 0.088, pale);
      b.box(0, s * 0.148, 0.161, 0.91, 0.03, 0.064, 0xf1d69e);
      if (shutter) {
        if (detail) casement(b, s, shutter, r);
        else b.box(s * 0.788, 0, 0.118, 0.43, 1.112, 0.122, shutter, UPRIGHT);
      }
      if (!detail) continue;
      b.box(s * 0.547, 0, 0.125, 0.11, 1.095, 0.245, 0x764c31, UPRIGHT);
      b.box(s * 0.508, 0, 0.231, 0.035, 1.09, 0.053, 0xb7834f, UPRIGHT);
      b.add(gem, s * 0.522, 0.545, 0.346, 0.036, 0.036, 0.016, aged);
      b.box(s * 0.434, -0.728, 0.115, 0.095, 0.192, 0.219, 0x754225, UPRIGHT);
      b.box(s * 0.434, -0.698, 0.216, 0.119, 0.172, 0.188, 0x86512e, UPRIGHT, 0, 0, 0.77);
      b.box(s * 0.227, -0.404, 0.126, 0.397, 0.052, 0.005, 0x434e45);
      if (fabric) {
        b.at(-s * 0.449, 0, 0.131, 0, () => {
          b.add(curtain[s < 0 ? 0 : 1], 0, 0, 0, 1, 1, 1, 0xe7b679);
          b.add(curtain[s < 0 ? 0 : 1], 0, 0, 0.003, 0.602, 1, 1, 0xbf8b5c);
          b.box(0.026 * s, -0.019, 0.005, 0.085, 0.027, 0.019, 0x864b31);
        });
      }
    }
  });
}

function trailingPlant(b, x, y, z, r, shade) {
  b.at(x, y, z, 0, () => {
    const drop = 0.712 + r() * 0.131;
    b.add(ring, 0, -0.043, 0, 0.063, 0.063, 0.064, iron);
    for (const s of sides) b.beam([0, -0.09, 0], [s * 0.229, -drop + 0.149, 0], 0.019, 0.016, 0xdbbd81);
    b.add(pot, 0, -drop, 0, 0.244, 0.284, 0.244, 0xbd6841);
    b.add(partTube, 0, -drop + 0.093, 0, 0.269, 0.069, 0.269, 0x8d402a);
    b.add(partTube, 0, -drop + 0.045, 0, 0.241, 0.024, 0.241, pale);
    for (let j = 0; j < 10; j++) {
      const a = (j * TAU) / 10;
      const dx = Math.cos(a),
        dz = Math.sin(a);
      const xx = dx * 0.207,
        zz = dz * 0.192;
      b.add(bud, xx * 0.72, -drop + 0.19, zz * 0.774, 0.193, 0.147, 0.139, 0x3d6123, 0, a);
      const n = 2 + Math.floor(6 * r());
      for (let i = 0; i < n; i++) {
        const rr = 0.287 + Math.sin(i * 0.56) * 0.058;
        const wave = 0.039 * Math.cos(i * 3.12);
        b.add(
          gem,
          dx * rr + wave * dz,
          -drop + 0.209 - i * 0.081,
          dz * rr - wave * dx,
          0.092,
          0.092,
          0.049,
          pick([0x799b29, 0x78912b, 0x468525, 0x355813], r),
          0,
          j + i,
          a,
          0,
        );
      }
      for (let k = 0; k < 3; k++) {
        blossom(
          b,
          xx + r() * 0.094 - 0.032,
          -drop + 0.286 + 0.074 * r(),
          zz + r() * 0.071,
          k === 2 ? 0xffdfb5 : shade,
          a * k,
        );
      }
    }
  });
}

function door(b, x, width, detail, r) {
  b.at(x, 0, 0.02, 0, () => {
    b.box(0, 1.04, 0.061, width + 0.41, 2.26, 0.19, 0x231815);
    b.box(0, 1.04, 0.152, width, 2.06, 0.1, 0x74402d, UPRIGHT);
    b.box(0, 2.105, 0.239, width + 0.57, 0.21, 0.46, 0x61381e, GRAIN);
    for (const s of sides) b.box(s * (width * 0.5 + 0.14), 1.07, 0.191, 0.17, 2.13, 0.303, oak, UPRIGHT);
    if (!detail) return;
    for (let i = 0; i < 7; i++)
      b.box((width * (i - 3)) / 7, 1.03, 0.21, width * 0.141, 1.91, 0.038, pick(timber, r), UPRIGHT);
    for (const s of sides) {
      const y = 1 + s * 0.68;
      b.box(0, y, 0.245, width, 0.13, 0.084, 0x815036, GRAIN);
      b.box(-width * 0.27, y, 0.304, width * 0.58, 0.054, 0.056, iron);
      for (let k = 0; k < 3; k++)
        b.add(bud, -width * (0.2 * k + 0.06), y, 0.334, 0.019, 0.023, 0.012, 0xa67e58);
    }
    b.box(0, 1.364, 0.231, 0.383, 0.383, 0.045, 0xc7945e, GRAIN, PI / 4);
    for (const v of sides) {
      b.add(gem, v * 0.261, 1.357, 0.273, 0.066, 0.063, 0.034, brass);
      b.add(hook, -width * 0.177, 1 + v * 0.579, 0.336, 0.098, 0.098, 0.121, iron, 0, (v * PI) / 2);
      b.add(gem, -width * 0.195, 1 + v * 0.501, 0.344, 0.033, 0.034, 0.028, brass);
      const dx = v * (width * 0.5 + 0.143);
      b.box(dx, 1.71, 0.36, 0.213, 0.102, 0.085, 0x996940, GRAIN);
      b.box(dx, 0.69, 0.36, 0.213, 0.102, 0.085, 0x996940, GRAIN);
      b.add(gem, dx, 1.22, 0.354, 0.07, 0.256, 0.042, 0xd29c5d);
    }
    b.add(ring, 0, 0.936, 0.315, 0.105, 0.115, 0.128, 0xa67841);
    b.box(0, 1.043, 0.264, 0.089, 0.089, 0.057, iron, 0, PI / 4);
    b.add(partTube, 0, 1.045, 0.326, 0.049, 0.106, 0.053, brass, 0, 0, 0, PI / 2);
    b.add(gem, 0, 0.806, 0.268, 0.065, 0.066, 0.041, iron);
    b.box(0.37, 0.969, 0.278, 0.09, 0.266, 0.04, iron);
    b.add(partBall, 0.372, 0.971, 0.326, 0.051, 0.045, 0.066, 0xe7b059);
    b.box(0, 1.357, 0.247, 0.283, 0.283, 0.035, tar, 0, 0.785);
    b.box(0, 1.357, 0.27, 0.192, 0.192, 0.032, 0xddeeff, GLASS, 0.785);
    b.box(0, 0.076, 0.277, width + 0.64, 0.149, 0.51, 0x928673);
    // A wall-mounted copper and glass lantern.
    b.box(width * 0.5 + 0.43, 1.712, 0.035, 0.154, 0.274, 0.193, iron);
    b.add(hook, width * 0.5 + 0.431, 1.704, 0.246, 0.105, 0.105, 0.134, iron, 0, 0, PI / 2);
    b.add(ring, width * 0.5 + 0.43, 1.835, 0.426, 0.063, 0.063, 0.069, brass);
    b.add(gem, width * 0.5 + 0.43, 1.336, 0.423, 0.065, 0.098, 0.063, brass);
    for (const side of sides)
      b.box(width * 0.5 + 0.43, 1.549, 0.52, 0.019, 0.293, 0.014, 0x644527, 0, side * 0.48);
    b.box(width * 0.5 + 0.43, 1.79, 0.273, 0.089, 0.074, 0.45, iron);
    b.box(width * 0.5 + 0.43, 1.56, 0.424, 0.188, 0.285, 0.188, 0xffd190);
    for (const s of sides) b.box(width * 0.5 + 0.43 + 0.083 * s, 1.56, 0.511, 0.026, 0.3, 0.026, iron);
    b.add(partRoof, width * 0.5 + 0.43, 1.72, 0.42, 0.212, 0.163, 0.212, iron);
    b.box(width * 0.5 + 0.43, 1.398, 0.42, 0.24, 0.068, 0.24, iron);
  });
}

function balcony(b, x, width, r, detail) {
  b.at(x, 2.34, 0.49, 0, () => {
    b.box(0, 0, 0, width, 0.23, 1.03, tar, GRAIN);
    b.box(0, 0.022, 0.526, width + 0.09, 0.155, 0.069, oak, GRAIN);
    b.box(0, 1.04, 0.411, width + 0.11, 0.091, 0.165, 0xb97b48, GRAIN);
    b.box(0, 0.245, 0.411, width, 0.084, 0.1, 0x774629);
    const count = Math.ceil(width / 1.28);
    for (let k = 0; k <= count; k++) {
      const xx = width * (k / count - 0.5);
      b.box(xx, 0.52, 0.421, 0.142, 1.226, 0.13, 0x906438, UPRIGHT);
      b.box(xx, -0.093, -0.07, 0.165, 0.202, 1.28, 0x583621, GRAIN);
      if (detail) {
        b.beam([xx, -0.088, 0.133], [xx, -0.535, -0.553], 0.126, 0.105, 0x754425);
        b.box(xx, 1.145, 0.421, 0.194, 0.055, 0.176, 0xe5b16f);
        b.add(partRoof, xx, 1.213, 0.421, 0.132, 0.093, 0.14, 0xac7141);
        b.add(gem, xx, 1.253, 0.421, 0.044, 0.079, 0.044, 0xd69a52);
        b.box(xx, 0.361, 0.423, 0.172, 0.112, 0.175, 0x98603c, GRAIN);
        b.add(gem, xx, 0.356, 0.513, 0.037, 0.037, 0.021, brass);
      }
    }
    if (detail) {
      const n = Math.floor(width / 0.19);
      b.box(0, -0.042, 0.576, width, 0.044, 0.044, 0xdf9e63, GRAIN);
      for (let j = 0; j < n; j++) {
        const xx = width * ((j + 0.5) / n - 0.5);
        b.box(xx, 0.621, 0.411, 0.09, 0.743, 0.079, pick(timber, r), UPRIGHT);
        b.box(xx, 0.691, 0.411, 0.105, 0.105, 0.091, 0xdc945b, 0, 0.785);
        b.add(gem, xx, 0.684, 0.462, 0.045, 0.047, 0.012, 0x66351e);
      }
    } else b.box(0, 0.58, 0.31, width, 0.72, 0.104, 0x76503a, WOOD);
    for (const s of sides) {
      b.box(s * width * 0.5, 1.031, -0.064, 0.141, 0.089, 1, oak);
      if (detail)
        for (let j = 0; j < 4; j++) b.box(s * width * 0.5, 0.56, j * 0.191 - 0.33, 0.085, 0.891, 0.07, oak);
    }
    if (width > 4) for (const s of sides) flowers(b, s * width * 0.319, 0.762, 0.577, 1.33, r, detail);
    flowers(b, 0.12, 0.795, 0.557, 1.25, r, detail);
  });
}

function loftWindow(b, side, offset, r, detail) {
  b.at(side * 4.27, 4.39, offset, (side * PI) / 2, () => {
    b.box(0, 0.514, -0.929, 1.94, 1.21, 1.853, 0x724427, WOOD);
    b.add(gable, 0, 1.12, 0.004, 0.204, 0.267, 1, 0x77472e, UPRIGHT);
    b.box(0, 0.683, 0.041, 0.81, 0.62, 0.117, tar);
    b.box(0, 0.704, 0.106, 0.65, 0.48, 0.04, 0x4b5357);
    b.box(0, 0.715, 0.138, 0.058, 0.556, 0.047, pale);
    for (const s of sides) {
      b.box(s * 0.543, 1.446, -0.94, 1.341, 0.184, 2.426, 0x4a3024, GRAIN, -s * 0.519);
      b.box(s * 0.552, 1.56, -0.94, 1.365, 0.096, 2.477, 0xb3ada0, SLATE, -s * 0.519);
      b.box(s * 0.438, 0.692, 0.134, 0.097, 0.741, 0.135, oak, UPRIGHT);
    }
    b.box(0, 0.354, 0.135, 1.02, 0.111, 0.371, 0xa97143);
    if (detail) flowers(b, 0, 0.437, 0.236, 0.806, r, true);
  });
}

// A bent spout diverts rain off the roof. Upper pieces meet the stonework
// behind the stacks of split logs, away from the player's route.
function gutter(b, side) {
  b.at(side * 5.016, 0, 0, (side * PI) / 2, () => {
    const patina = 0x625953,
      lip = 0x977149;
    b.add(partTube, 0, 4.021, 0.973, 0.106, 9.295, 0.108, patina, 0, PI / 2);
    b.box(0, 4.064, 1.069, 9.318, 0.026, 0.041, lip);
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.875;
      b.add(partTube, x, 4.018, 0.97, 0.121, 0.066, 0.122, iron, 0, PI / 2);
      b.box(x, 3.924, 0.878, 0.063, 0.051, 0.247, iron);
    }
    for (const end of sides) {
      b.add(partTube, end * 4.64, 4.021, 0.971, 0.122, 0.065, 0.122, lip, 0, PI / 2);
      b.add(gem, end * 4.683, 4.021, 0.971, 0.041, 0.072, 0.076, brass);
    }
    b.at(-3.226, 0, 0, 0, () => {
      b.add(pot, 0, 3.885, 0.976, 0.131, 0.193, 0.135, patina);
      b.add(partTube, 0, 3.639, 0.64, 0.074, 0.814, 0.074, patina, 0, 0, 0, 1.066);
      b.add(partTube, 0, 1.775, 0.301, 0.077, 3.414, 0.077, patina);
      b.add(bud, 0, 3.461, 0.301, 0.087, 0.095, 0.087, patina);
      b.add(bud, 0, 3.818, 0.976, 0.086, 0.124, 0.096, patina);
      for (const y of [0.314, 1.363, 2.747, 3.416]) {
        b.add(partTube, 0, y, 0.301, 0.094, 0.064, 0.094, iron);
        b.box(0, y, 0.149, 0.108, 0.067, 0.264, iron);
      }
      b.add(partTube, 0, 0.172, 0.425, 0.071, 0.355, 0.071, patina, 0, 0, 0, -1.165);
      b.add(partTube, 0, 0.115, 0.556, 0.086, 0.049, 0.086, lip, 0, 0, 0, -1.165);
    });
  });
}

function bargeboard(b, end, side) {
  // Alternating lower lips make each shingle read in silhouette from the
  // slope below. Follow the actual roof pitch, not screen-space vertical.
  const slope = -side * 0.419;
  for (let i = 0; i < 21; i++) {
    const x = 0.139 + i * 0.281;
    const y = 6.83 - 0.445 * x;
    const tint = [0xac876d, 0x917364, 0xc49a78, 0xa57c65][i % 4];
    b.box(
      side * x,
      y,
      end * (4.61 + 0.019 * Math.sin(i * 3)),
      0.324,
      0.046,
      0.184,
      tint,
      GRAIN,
      slope,
      0.029 * side,
    );
  }
  for (let k = 0; k < 7; k++) {
    const x = (k + 0.379) * 0.873;
    b.add(gem, side * x, 6.415 - x * 0.445, end * 4.666, 0.046, 0.051, 0.029, 0x452c21, 0, slope);
    b.box(side * x, 6.317 - x * 0.445, end * 4.406, 0.225, 0.111, 0.313, 0x60331d, GRAIN, slope);
  }
}

function hangingSign(b, kind) {
  const face = [0x307276, 0xab3f20, 0x415072][kind];
  b.at(4.495, 2.939, 0.819, 0.069, () => {
    b.box(0, 0.745, -0.379, 0.087, 0.093, 1.375, iron);
    b.add(hook, 0, 0.576, -0.647, 0.157, 0.161, 0.161, iron, 0, 0.4, PI / 2);
    b.add(gem, 0, 0.748, 0.329, 0.072, 0.126, 0.091, brass);
    b.box(0, 0.673, -0.771, 0.184, 0.57, 0.179, 0x683c26, UPRIGHT);
    for (const s of sides) {
      b.box(s * 0.224, 0.702, 0, 0.603, 0.056, 0.065, iron, 0, -0.035 * s);
      b.add(ring, s * 0.287, 0.521, 0, 0.064, 0.18, 0.086, brass);
    }
    b.add(block, 0, 0, 0, 0.983, 0.796, 0.113, 0x744426);
    b.add(block, 0, 0, 0.064, 0.879, 0.719, 0.055, brass);
    b.add(block, 0, 0, 0.091, 0.832, 0.656, 0.052, face);
    for (const s of sides) {
      b.add(gem, s * 0.376, 0, 0.125, 0.028, 0.028, 0.022, pale);
      b.add(gem, 0, s * 0.266, 0.125, 0.024, 0.024, 0.022, pale);
    }
    if (kind === 0) {
      // The pasture's twin peaks and a rising sun.
      b.add(partTube, 0.153, 0.109, 0.125, 0.086, 0.015, 0.086, 0xffbd56, 0, 0, 0, PI / 2);
      b.add(gable, -0.089, -0.134, 0.143, 0.046, 0.149, 1, 0xf0ce92);
      b.add(gable, -0.089, 0.066, 0.145, 0.018, 0.059, 1, 0xfff9e8);
      b.add(gable, 0.106, -0.134, 0.148, 0.041, 0.093, 1, 0xfff4d3);
      b.box(0, -0.186, 0.137, 0.369, 0.025, 0.018, 0xfce4b8);
    } else rosette(b, 0, 0, 0.141, 0.24, kind === 1 ? 0xffedcc : 0xf9bc54);
  });
}

function roof(b, kind, r, detail) {
  const tint = [0xcac6be, 0x96796d, 0x9297a5][kind];
  // Substantial double eaves. Individual overlapping shingles break up both
  // the reflected light and the otherwise perfectly straight roofline.
  for (const side of sides) {
    const tilt = -side * 0.419;
    if (detail) gutter(b, side);
    b.box(side * 2.935, 5.315, 0, 6.48, 0.162, 9.057, 0x482a1d, WOOD, tilt);
    b.at(side * 2.967, 5.456, 0, (side * PI) / 2, () =>
      b.box(0, 0, 0, 9.29, 0.151, 6.527, tint, SLATE, 0, 0, 0.419),
    );
    for (const end of sides) {
      if (detail) bargeboard(b, end, side);
      b.box(side * 2.941, 5.338, end * 4.541, 6.561, 0.203, 0.148, 0x835132, GRAIN, tilt);
      b.box(side * 2.927, 5.419, end * 4.613, 6.601, 0.041, 0.087, 0xe3b67a, 0, tilt);
      b.box(side * 2.48, 5.291, end * 3.873, 5.472, 0.184, 0.192, 0x603722, GRAIN, tilt);
      if (detail)
        for (let i = 0; i < 7; i++) {
          const x = (i + 0.38) * 0.873;
          b.box(x * side, 6.408 - x * 0.445, end * 4.028, 0.152, 0.233, 1.23, 0x724022, GRAIN, tilt);
          b.box(x * side, 6.395 - x * 0.445, end * 4.648, 0.109, 0.136, 0.024, 0xb97749, GRAIN, tilt);
        }
    }
    if (detail) {
      for (let i = 0; i < 32; i++) {
        const z = -4.487 + i * 0.289;
        b.box(
          side * (5.848 + 0.036 * r()),
          4.158 + r() * 0.037,
          z,
          0.268,
          0.079,
          0.289,
          pick([0xc2b6a1, 0xa69783, 0x948983, 0xe3c79f], r),
          0,
          tilt,
        );
      }
      for (let i = 0; i < 65; i++) {
        const x = 0.49 + 5.1 * r(),
          z = 8.7 * (r() - 0.5);
        const col = pick([0x7f7546, 0xaea351, 0x95913c, 0x8e823b, 0xa49e46, 0x6f7342], r);
        b.add(
          bud,
          side * x,
          6.856 - x * 0.445,
          z,
          0.095 + r() * 0.23,
          0.026 + r() * 0.039,
          0.17 + r() * 0.192,
          col,
          0,
          tilt,
        );
      }
    }
    b.box(side * 5.827, 3.974, 0, 0.227, 0.145, 9.23, 0x5d4535, GRAIN);
  }
  if (kind !== 1) loftWindow(b, kind === 0 ? -1 : 1, kind === 0 ? 0.84 : -0.38, r, detail);
  if (kind === 2) loftWindow(b, -1, 1.48, r, detail);
  b.box(0, 6.793, 0, 0.307, 0.211, 9.457, 0xc49762, GRAIN);
  if (detail)
    for (let k = 0; k < 18; k++) {
      b.box(
        0.01 * r(),
        6.855 + r() * 0.037,
        k * 0.519 - 4.421,
        0.38,
        0.105,
        0.482,
        pick([0xc0b09a, 0x80644b, 0x97886a], r),
        GRAIN,
        0,
        0,
        0.071,
      );
    }
  const chimneyX = kind === 1 ? 2.841 : -2.556;
  b.box(chimneyX, 6.124, -2.009, 0.787, 3.202, 0.847, 0xdfc8ab, STONE);
  b.box(chimneyX, 7.578, -2.009, 0.978, 0.222, 1.064, 0x837972, STONE);
  b.box(chimneyX, 7.9, -2.009, 0.64, 0.354, 0.697, tar);
  b.box(chimneyX, 8.11, -2.009, 0.9, 0.121, 0.981, 0x584235);
}

function farmTools(b, kind, r) {
  // Churns, split wood, a shovel and a pair of skis stored under the eaves.
  const edge = kind === 1 ? 1 : -1;
  for (let k = 0; k < 2; k++) {
    const x = edge * (4.551 - k * 0.61),
      z = 3.876 + r() * 0.1;
    b.add(partTube, x, 0.439, z, 0.264, 0.846, 0.264, 0xb5c2c4);
    b.add(partTube, x, 0.894, z, 0.197, 0.232, 0.197, 0xa2acad);
    for (const y of [0.052, 0.774, 0.993])
      b.add(partTube, x, y, z, y > 0.91 ? 0.227 : 0.274, 0.05, y > 0.91 ? 0.227 : 0.274, 0x657575);
    b.box(x, 1.083, z, 0.205, 0.055, 0.051, 0x42322e);
    for (const s of sides) b.box(x + 0.076 * s, 1.036, z, 0.042, 0.102, 0.049, 0x5c4a36);
  }
  for (const s of sides) {
    b.box(
      edge * (3.22 + s * 0.087),
      1.021,
      3.88,
      0.119,
      2.213,
      0.058,
      0xd3974f,
      GRAIN,
      0.182 * edge,
      0,
      -0.16,
    );
    b.box(edge * (3.22 + s * 0.087) - 0.114, 0.785, 3.951, 0.145, 0.201, 0.067, 0x493227);
  }
  for (let row = 0; row < 5; row++)
    for (let j = 0; j < 9 - row; j++) {
      const z = -1.82 + (0.51 * row + j) * 0.25,
        x = edge * (5.245 + 0.091 * r()),
        radius = 0.1 + 0.023 * r();
      b.add(partTube, x, 0.088 + row * 0.217, z, radius, 0.721, radius, 0x574535, 0, PI / 2);
      b.add(
        partTube,
        x + 0.363 * edge,
        0.088 + row * 0.217,
        z,
        radius * 0.83,
        0.015,
        radius * 0.84,
        0xe2ab77,
        0,
        PI / 2,
      );
    }
  b.box(-edge * 3.9, 0.41, 3.913, 1.787, 0.139, 0.42, 0xc5915f, GRAIN);
  for (const s of sides) b.box(-edge * 3.9 + s * 0.629, 0.184, 3.897, 0.152, 0.44, 0.368, 0x815935, UPRIGHT);
  flowers(b, -edge * 3.803, 0.587, 3.851, 1.31, r, true);
}

function entry(b, kind, r, offset) {
  // The string courses are pegged rather than painted. At eye level the
  // timber shows a narrow warm edge separating it from the stone plinth.
  const hue = [0xbb6b34, 0xaa3f29, 0x456d75][kind];
  const direction = kind === 2 ? 1 : -1;
  const x = offset + 1.52 * direction;
  b.box(x, 1.682, 0.091, 0.387, 0.544, 0.157, 0x683e2a, UPRIGHT);
  b.box(x, 1.639, 0.194, 0.332, 0.479, 0.095, hue, UPRIGHT);
  b.add(ring, x, 1.638, 0.262, 0.144, 0.144, 0.124, brass);
  rosette(b, x, 1.638, 0.255, 0.132, 0xffe895);
  b.box(x, 1.907, 0.16, 0.493, 0.079, 0.246, oak, GRAIN);
  b.box(x, 1.367, 0.16, 0.451, 0.074, 0.235, oak, GRAIN);
  for (const sign of sides) b.add(gem, x, 1.638 + 0.196 * sign, 0.239, 0.03, 0.024, 0.024, brass);
  const plank = kind === 2 ? 0x863a29 : 0x784427;
  for (const side of sides) {
    const dx = offset + side * 0.926;
    b.box(dx, 1.058, 0.057, 0.162, 2.123, 0.22, plank, UPRIGHT);
    b.box(dx, 0.29, 0.104, 0.231, 0.588, 0.296, 0x67412b, UPRIGHT);
    b.box(dx, 0.612, 0.095, 0.248, 0.066, 0.322, brass, GRAIN);
    b.box(dx, 1.921, 0.086, 0.219, 0.474, 0.236, plank, UPRIGHT);
    b.beam([dx, 1.619, 0.158], [dx + side * 0.568, 2.229, 0.158], 0.134, 0.126, plank);
  }
  const basketX = offset + 1.047 * direction;
  b.at(basketX, 0.005, 0.373, 0, () => {
    b.add(pot, 0, 0.233, 0, 0.287, 0.462, 0.284, 0xba632c, GRAIN);
    b.add(partTube, 0, 0.468, 0, 0.266, 0.037, 0.264, 0x322523);
    for (let k = 0; k < 4; k++)
      b.add(
        partTube,
        0,
        0.112 + k * 0.107,
        0,
        0.233 + k * 0.023,
        0.043,
        0.233 + k * 0.023,
        k === 3 ? 0x693624 : 0xe0a355,
        GRAIN,
      );
    for (let k = 0; k < 16; k++) {
      const a = r() * TAU,
        t = r() * 0.202;
      const color = pick([0xd54122, 0xc42e1a, 0xf25d2d, 0xf2be4a, 0xa0ba35], r);
      b.add(
        bud,
        t * Math.cos(a),
        0.566 - t * 0.363 + r() * 0.052,
        t * Math.sin(a),
        0.065,
        0.069,
        0.07,
        color,
      );
      b.add(
        gem,
        t * Math.cos(a) + 0.023,
        0.619 - t * 0.363 + r() * 0.052,
        t * Math.sin(a),
        0.046,
        0.026,
        0.021,
        0x6b8a2d,
        0,
        0.71,
      );
    }
  });
  // Flagstone step and a woven runner at the door.
  b.add(block, offset, 0.065, 0.532, 1.788, 0.688, 0.17, 0xada08b, GRANITE, 0, 0, -PI / 2);
  b.box(offset, 0.164, 0.438, 0.889, 0.387, 0.014, 0xf3ddd4, WEAVE, 0, 0, -PI / 2);
}
function carving(b, kind) {
  const panel = [0x436e62, 0x9c4432, 0x46748f][kind];
  // Two little carved sunbursts flanking the hayloft.
  for (const side of sides) {
    const x = side * 1.38;
    b.box(x, 4.95, 0.154, 0.54, 0.54, 0.146, 0x62361d, GRAIN, PI / 4);
    b.box(x, 4.95, 0.23, 0.45, 0.45, 0.067, panel, UPRIGHT, PI / 4);
    rosette(b, x, 4.95, 0.279, 0.249, 0xef993a);
    for (let j = 0; j < 7; j++) {
      const dx = side * (0.213 + j * 0.677);
      b.box(dx, 4.312, 0.272, 0.177, 0.09, 0.071, 0x6d3c24, GRAIN);
      b.add(gem, dx, 4.31, 0.316, 0.044, 0.043, 0.024, 0xbe8854);
    }
  }
  b.box(0, 5.88, 0.22, 1.388, 0.139, 0.386, 0x704123, GRAIN);
  b.box(0, 5.951, 0.22, 1.469, 0.053, 0.427, 0xb98151, GRAIN);
  b.box(0, 5.372, 0.277, 0.817, 0.053, 0.056, oak);
}
function sillCourse(b, half, r) {
  const count = Math.ceil(half * 2.23);
  const step = (2 * half) / count;
  for (let i = 0; i < count; i++) {
    const xx = -half + (i + 0.5) * step;
    const shade = pick([0xa79a83, 0xb4ae9d, 0xc9bdab, 0xaa9b88], r);
    b.add(
      block,
      xx,
      0.152 + 0.026 * r(),
      0.012,
      step,
      0.374 + 0.066 * r(),
      0.184 + r() * 0.057,
      shade,
      GRANITE,
      0.022 * (r() - 0.5),
    );
  }
}

function makeChalet(b, kind, detail) {
  const r = randomStream(195 + kind * 215);
  const shutter = [0x406c61, 0xaa4733, 0x7297a8][kind];
  const bark = [0xc78653, 0x974724, 0xdfbd8c][kind];
  // Occlusion is baked in object space as the timber courses are placed.
  // It stays visible under the porch when direct sunlight is behind the house.
  b.shade = (p, n, v) => {
    const trim = T.MathUtils.smoothstep(Math.max(Math.abs(p.z) - 3.52, Math.abs(p.x) - 5), 0, 0.6);
    const eave = T.MathUtils.smoothstep(p.y + 0.445 * Math.abs(p.x), 5.423, 6.492);
    const foot = 0.36 + 0.64 * T.MathUtils.smoothstep(p.y, -0.16, 0.724);
    const porch =
      0.37 * T.MathUtils.smoothstep(p.y, 1.44, 2.34) * (1 - T.MathUtils.smoothstep(p.y, 2.34, 2.78));
    return foot * (0.92 + 0.29 * v + 0.19 * n.y + 0.41 * trim) * Math.max(0.22, 1 - eave * 0.46 - porch);
  };
  b.box(0, -1.497, 0, 10, 3.498, 7, 0x736858, STONE);
  b.box(0, 1.211, 0, 9.995, 2.17, 7, 0xfff1d8, STONE);
  b.box(0, 3.326, 0, 10.038, 2.092, 7.154, bark, WOOD);
  for (const s of sides) {
    b.at(0, 0, s * 3.541, s < 0 ? PI : 0, () => {
      b.add(gable, 0, 4.267, 0, 1.024, 1.088, 1, 0xd3935a, WOOD);
      // Interlocking beam ends, deep eaves and knee braces.
      for (const side of sides) {
        b.box(side * 4.968, 3.318, 0.054, 0.205, 2.07, 0.34, tar, UPRIGHT);
        b.beam([side * 4.92, 3.606, 0.29], [side * 3.88, 4.523, 0.29], 0.24, 0.188, oak);
        b.beam([side * 3.237, 4.392, 0.226], [side * 0.752, 6.048, 0.226], 0.18, 0.151, 0x875537);
        if (detail) {
          for (let k = 0; k < 7; k++)
            b.box(side * 4.873, 2.441 + k * 0.268, 0.331, 0.322, 0.214, 0.41, pick(timber, r), GRAIN);
          for (let k = 0; k < 6; k++)
            b.add(
              block,
              side * 4.79,
              0.213 + k * 0.374,
              -0.094,
              0.462 + r() * 0.159,
              0.36,
              0.428 + r() * 0.08,
              pick([0xf2e7d4, 0xddc8a9, 0xbeb3a6], r),
              GRANITE,
            );
        }
      }
      for (const y of [2.32, 4.331]) b.box(0, y, 0.101, 10.831, 0.253, 0.293, 0x6d4229, GRAIN);
      for (const x of [-2.57, -0.632, 0.632, 2.57])
        b.box(
          x,
          5.399 - 0.223 * Math.abs(x),
          0.134,
          0.17,
          2.348 - 0.445 * Math.abs(x),
          0.23,
          0x6b3f21,
          UPRIGHT,
        );
      b.box(0, 5.245, 0.121, 1.086, 1.078, 0.233, tar);
      b.box(0, 5.245, 0.244, 0.731, 0.837, 0.046, 0x9f8891, GLASS);
      for (const side of sides) b.box(side * 0.074, 5.245, 0.291, 0.052, 0.937, 0.084, oak);
      b.box(0, 4.697, 0.251, 1.225, 0.134, 0.469, 0x845333, GRAIN);
      if (detail && s > 0) flowers(b, 0, 4.815, 0.323, 1.121, r, true);
      if (detail) {
        carving(b, kind);
        sillCourse(b, 4.478, r);
      }
      const back = s < 0;
      const offset = back ? -0.52 : kind === 2 ? -1.11 : 0.84;
      for (const x of back ? [-3.43, -0.2, 3.34] : [-3.33, 0.157, 3.229]) {
        windowFrame(b, x, 3.377, 0.073, shutter, r, detail);
      }
      if (!back) {
        if (kind !== 1) balcony(b, kind === 0 ? -0.398 : 0.939, kind === 0 ? 7.46 : 5.445, r, detail);
        else {
          flowers(b, -3.33, 2.887, 0.361, 1.33, r, detail);
          flowers(b, 3.229, 2.887, 0.361, 1.339, r, detail);
        }
      }
      if (detail && !back) {
        entry(b, kind, r, offset);
        hangingSign(b, kind);
        if (kind !== 1) {
          trailingPlant(b, kind === 0 ? -3.951 : 3.441, 2.236, 0.714, r, 0xdc3164);
          trailingPlant(b, kind === 0 ? -1.644 : 1.987, 2.236, 0.657, r, 0xff6947);
        }
      }
      door(b, offset, back ? 1.135 : 1.278, detail, r);
      for (const x of [-3.034, 3.224]) windowFrame(b, x, 1.278, 0, back || x > 0 ? shutter : 0, r, detail);
    });
    b.at(s * 5.016, 0, 0, (s * PI) / 2, () => {
      b.box(0, 2.329, 0.079, 7.633, 0.246, 0.245, 0x5d3825, GRAIN);
      b.box(0, 4.018, 0.295, 8.767, 0.269, 0.606, tar, GRAIN);
      for (const x of [-1.816, 1.736]) {
        windowFrame(b, x, 3.242, 0.054, shutter, r, detail);
        windowFrame(b, x, 1.196, 0.042, shutter, r, detail);
        if (detail && (s > 0 || x > 0)) {
          flowers(b, x, 0.594, 0.359, 1.139, r, true);
          b.box(x, 0.432, 0.231, 1.079, 0.144, 0.389, 0x674325, GRAIN);
        }
      }
      if (detail) {
        sillCourse(b, 3.186, r);
        for (const end of sides) {
          const dx = end * 3.019;
          b.box(dx, 1.249, 0.039, 0.142, 2.112, 0.189, 0x764029, UPRIGHT);
          b.beam([dx, 1.604, 0.053], [dx - end * 0.678, 2.2, 0.063], 0.151, 0.161, 0x723a24);
          b.box(dx, 3.142, 0.054, 0.163, 1.509, 0.231, 0x7b482d, UPRIGHT);
        }
        trailingPlant(b, kind === 1 ? -3.104 : 3.104, 3.751, 0.672, r, kind === 0 ? 0xf44e22 : 0xf3759e);
      }
      if (detail)
        for (let k = -5; k <= 5; k++) {
          b.box(k * 0.775, 3.873, 0.411, 0.134, 0.201, 1.065, oak, GRAIN);
          if (k % 2 === 0 && Math.abs(k) !== 2)
            b.beam([k * 0.775, 3.368, -0.015], [k * 0.775, 3.875, 0.77], 0.119, 0.134, 0x87512c);
        }
    });
  }
  b.shade = (p, n, v) => 0.645 + 0.25 * v + 0.24 * n.y;
  roof(b, kind, r, detail);
  if (detail) farmTools(b, kind, r);
  return b;
}

function makeTower(material) {
  const b = new Batch();
  b.shade = (p, n, v) =>
    (0.64 + 0.35 * v + 0.17 * n.y) * (0.6 + 0.4 * T.MathUtils.smoothstep(p.y, 0.01, 1.54));
  for (let i = 0; i < 3; i++) b.box(0, -3.305 + 3.43 * i, 0, 3.18, 3.43, 3.18, 0xfff9eb, STONE);
  b.box(0, 4.72, 0, 3.46, 0.206, 3.46, 0xbda484);
  b.box(0, 7.085, 0, 3.72, 0.222, 3.72, 0x543324, GRAIN);
  b.box(0, 7.281, 0, 3.867, 0.138, 3.867, 0x8aafbb);
  b.box(0, 0.385, 0, 3.327, 0.14, 3.327, 0x7e937a);

  b.box(0, 5.93, 0, 3.12, 2.37, 3.12, 0xffe8bb, STONE);
  b.box(0, 4.9, 0, 3.28, 0.21, 3.28, 0xe9d1ac);
  b.box(0, 7.13, 0, 3.42, 0.32, 3.42, 0x957a66, WOOD);
  b.box(0, 0.14, 0, 3.2, 0.37, 3.2, 0x86a7a0, STONE);
  for (let k = 0; k < 4; k++) {
    b.at(0, 0, 0, (k * Math.PI) / 2, () => {
      for (const side of [-1, 1]) {
        const x = side * 0.44;
        b.box(x, 5.91, 1.57, 0.65, 1.41, 0.085, 0x24212b);
        b.ball(x, 6.59, 1.57, 0.325, 0.36, 0.045, 0x24212b);
        for (let j = 0; j < 7; j++) {
          const t = (PI * (j + 0.5)) / 7;
          b.box(
            x + 0.382 * Math.cos(t),
            6.58 + 0.385 * Math.sin(t),
            1.648,
            0.128,
            0.155,
            0.141,
            j % 2 ? 0xe8cb95 : 0xffedbf,
            0,
            t,
          );
        }
        b.add(partTube, x, 6.391, 1.639, 0.014, 0.414, 0.014, 0x664428);
        b.add(partTip, x, 6.125, 1.637, 0.18, 0.354, 0.139, 0xc39244);
        b.box(x, 5.967, 1.645, 0.356, 0.04, 0.081, 0xf6c56c);
        b.ball(x, 5.914, 1.656, 0.052, 0.072, 0.061, 0x985124);
        for (const j of sides) b.box(x + j * 0.389, 5.91, 1.642, 0.081, 1.387, 0.138, 0xf0deb6);
        b.box(x, 5.22, 1.61, 0.79, 0.12, 0.21, 0xe2d0b6);
      }
      for (let j = 0; j < 6; j++)
        b.box(1.473, 0.738 + 0.706 * j, 1.576, 0.353 + (j % 2) * 0.22, 0.641, 0.158, 0xd5bf9d, STONE);
      b.box(0, 3.311, 1.608, 0.28, 0.86, 0.14, 0x42332a);
      b.box(0, 2.817, 1.651, 0.544, 0.142, 0.24, 0xe6ceb5);
      for (let j = 0; j < 9; j++) b.box((j - 4) * 0.4, 6.952, 1.721, 0.129, 0.188, 0.276, 0xb69573);
      b.box(1.57, 2.57, 1.57, 0.15, 4.54, 0.15, 0xf2e4ce, STONE);
      b.box(1.57, 5.93, 1.57, 0.22, 2.14, 0.22, 0xffecc3);
      b.beam([1.85, 7.34, 1.85], [0, 11.56, 0], 0.085, 0.085, 0x99abb9);
    });
  }
  // Single square copper-clad spire.
  b.shade = null;
  b.add(partRoof, 0, 9.34, 0, 2.69, 4.55, 2.69, 0x7384a4, SLATE);
  b.add(partTube, 0, 11.99, 0, 0.058, 1.5, 0.058, 0x693c24);
  b.ball(0, 11.64, 0, 0.16, 0.21, 0.16, 0xe7b64f);
  b.box(0, 12.33, 0, 0.75, 0.08, 0.1, 0xffefbf);
  b.box(0, 12.33, 0, 0.1, 0.78, 0.1, 0xffefbf);
  return b.mesh(material);
}

// Rounded tapered cross sections along the animal's spine. Shared vertices
// keep the shoulders, belly, brow and nose smooth even at grazing angles.
function contour(rings, n = 20) {
  const data = [],
    uv = [],
    ix = [];
  for (let k = 0; k < rings.length; k++) {
    const [z, cy, rx, ry] = rings[k];
    for (let i = 0; i <= n; i++) {
      const a = (i / n - 0.5) * TAU;
      data.push(rx * Math.sin(a), cy + ry * Math.cos(a), z);
      uv.push(i / n, 1 - k / (rings.length - 1));
      if (!k || !i) continue;
      const j = k * (n + 1) + i;
      ix.push(j - n - 2, j - 1, j, j - n - 2, j, j - n - 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return geo;
}

function makeCow(material, variant) {
  const cream = 0xfff6db,
    umber = [0x994421, 0xb65521, 0x713c29][variant],
    hoof = 0x372724;
  const body = new Batch(),
    head = new Batch(),
    tail = new Batch();
  body.shade = (p, n) =>
    (0.78 + 0.28 * n.y + 0.12 * Math.min(p.y, 1.4)) *
    (0.64 + 0.36 * T.MathUtils.smoothstep(p.y, 0.07, 0.641));
  const torso = contour([
    [-0.99, 1.08, 0.002, 0.004],
    [-0.94, 1.08, 0.17, 0.29],
    [-0.83, 1.047, 0.327, 0.438],
    [-0.63, 1.047, 0.386, 0.45],
    [-0.44, 1.01, 0.385, 0.416],
    [-0.23, 1.004, 0.384, 0.407],
    [0.03, 1.044, 0.395, 0.398],
    [0.25, 1.07, 0.397, 0.417],
    [0.46, 1.05, 0.338, 0.481],
    [0.63, 1.045, 0.284, 0.387],
    [0.74, 1.105, 0.15, 0.22],
    [0.77, 1.14, 0.001, 0.005],
  ]);
  const coat = [0xfff8ed, 0xffebdb, 0xe4dcd4][variant];
  if (variant) {
    const uv = torso.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i);
      uv.setXY(i, variant === 1 ? 1 - u : 0.04 + u * 0.91, variant === 1 ? v : 1 - v);
    }
  }
  body.add(torso, 0, 0, 0, 1, 1, 1, coat, HIDE);
  body.ball(0, 0.629, -0.61, 0.24, 0.169, 0.21, 0xffb39e);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const z = end * 0.59 - 0.087,
        x = side * 0.222,
        shift = side * end * 0.071;
      const knee = shift * 0.8 + 0.032 * end,
        ankle = shift - 0.012;
      const leg = contour(
        [
          [0.065, -shift, 0.063, 0.075],
          [0.145, -ankle, 0.064, 0.072],
          [0.206, -ankle, 0.053, 0.061],
          [0.33, -knee * 0.76 - ankle * 0.24, 0.074, 0.087],
          [0.411, -knee, 0.079, 0.097],
          [0.497, -shift * 0.4, 0.074, 0.081],
          [0.56, 0, 0.086, 0.108],
        ],
        10,
      );
      const thigh = contour(
        [
          [0.56, 0, 0.086, 0.108],
          [0.672, 0.043, 0.124, 0.141],
          [0.82, 0.017, 0.14, 0.172],
          [0.99, 0, 0.156, 0.204],
          [1.183, 0, 0.106, 0.091],
          [1.24, 0, 0.002, 0.006],
        ],
        12,
      );
      const foot = contour(
        [
          [-0.042, -0.028, 0.079, 0.091],
          [0.014, -0.027, 0.091, 0.109],
          [0.079, 0, 0.08, 0.077],
          [0.105, 0, 0.054, 0.05],
        ],
        10,
      );
      body.add(leg, x, 0, z, 1, 1, 1, cream, 0, 0, 0, -Math.PI / 2);
      body.add(thigh, x, 0, z, 1, 1, 1, end === 1 ? umber : cream, 0, 0, 0, -Math.PI / 2);
      body.add(foot, x, 0, z + shift, 1, 1, 1, hoof, 0, 0, 0, -Math.PI / 2);
      body.ball(side * 0.079, 0.492, -0.63 + end * 0.079, 0.026, 0.069, 0.025, 0xed9786);
    }
  }
  tail.ball(0, -0.349, 0, 0.024, 0.438, 0.025, cream);
  tail.ball(0, -0.79, 0.004, 0.047, 0.143, 0.054, 0x47211e);

  // Head pivots about the base of the neck. At full flex the muzzle meets the grass.
  const neck = contour([
    [-0.31, -0.03, 0.03, 0.07],
    [-0.11, -0.02, 0.241, 0.321],
    [0.061, 0.018, 0.237, 0.302],
    [0.238, 0.065, 0.224, 0.257],
    [0.442, 0.121, 0.179, 0.205],
    [0.585, 0.11, 0.08, 0.109],
  ]);
  head.shade = (p, n) => 0.81 + 0.26 * n.y;
  head.add(neck, 0, 0, 0, 1, 1, 1, umber);
  // Tapered brow, bridge of the nose, jaw and articulated lip.
  head.shade = (p, n) => 0.91 + 0.34 * n.y + 0.11 * Math.cos(29 * p.x) * Math.sin(p.y * 47);
  const skull = contour([
    [0.437, 0.144, 0.004, 0.004],
    [0.481, 0.153, 0.137, 0.169],
    [0.579, 0.166, 0.185, 0.226],
    [0.672, 0.151, 0.191, 0.225],
    [0.744, 0.11, 0.174, 0.212],
    [0.814, 0.051, 0.148, 0.175],
    [0.894, -0.029, 0.134, 0.14],
    [0.943, -0.068, 0.115, 0.135],
    [1.006, -0.092, 0.107, 0.114],
    [1.048, -0.117, 0.088, 0.076],
  ]);
  head.add(skull, 0, 0, 0, 1, 1, 1, cream);
  // Cattle coats form an irregular blaze down the forehead.
  const pos = skull.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i),
      k = head.colors.length - 3 * (pos.count - i);
    const line = Math.abs(x) + 0.018 * Math.sin(y * 47 + variant) + 0.013 * Math.sin(z * 68);
    const spot =
      T.MathUtils.smoothstep(line, 0.057 + 0.043 * variant, 0.126 + 0.043 * variant) *
      T.MathUtils.smoothstep(y, 0.01, 0.136);
    head.colors[k] *= 1 - spot * 0.54;
    head.colors[k + 1] *= 1 - spot * 0.859;
    head.colors[k + 2] *= 1 - spot * 0.94;
  }
  const muzzle = contour([
    [0.954, -0.072, 0.094, 0.083],
    [0.994, -0.093, 0.114, 0.087],
    [1.048, -0.101, 0.126, 0.082],
    [1.092, -0.099, 0.113, 0.064],
    [1.121, -0.102, 0.082, 0.052],
    [1.127, -0.1, 0.004, 0.002],
  ]);
  head.add(muzzle, 0, 0, 0, 1, 1, 1, 0xc17a66);
  head.ball(0, -0.156, 1.046, 0.107, 0.033, 0.072, 0x512619);
  head.ball(0, -0.177, 1.044, 0.108, 0.031, 0.069, 0xb97a61);
  for (const s of sides) {
    head.ball(s * 0.074, -0.084, 1.114, 0.026, 0.013, 0.015, 0x412322, 0, -s * 0.55, -s * 0.32);
    head.ball(s * 0.166, 0.207, 0.72, 0.032, 0.022, 0.057, 0x75391d, 0, -s * 0.239, s * 0.36, -0.24);
    head.ball(s * 0.17, 0.183, 0.732, 0.019, 0.023, 0.042, 0x271911, 0, 0, s * 0.39, -0.136);
    head.ball(s * 0.178, 0.181, 0.74, 0.012, 0.016, 0.024, 0x17131a, 0, 0, s * 0.39);
    head.ball(s * 0.188, 0.189, 0.753, 0.006, 0.006, 0.008, 0xf7f2ed);
    head.ball(s * 0.168, 0.158, 0.726, 0.017, 0.012, 0.043, 0xa65c34, 0, 0, s * 0.34);
    const ear = contour(
      [
        [0, 0, 0.019, 0.022],
        [0.054, 0.023, 0.033, 0.047],
        [0.13, 0.031, 0.03, 0.063],
        [0.2, 0.022, 0.024, 0.045],
        [0.265, 0.051, 0.002, 0.003],
      ],
      12,
    );
    head.add(ear, s * 0.117, 0.258, 0.594, 1, 1, 1, umber, 0, 0, s * 1.7);
    head.ball(s * 0.25, 0.282, 0.606, 0.088, 0.034, 0.012, 0xb97360, 0, s * 0.09, s * 0.18);
    const horn = contour(
      [
        [0, 0, 0.043, 0.039],
        [0.036, 0.019, 0.038, 0.032],
        [0.078, 0.051, 0.03, 0.025],
        [0.104, 0.086, 0.018, 0.019],
        [0.119, 0.134, 0.003, 0.003],
      ],
      10,
    );
    head.add(horn, s * 0.095, 0.333, 0.562, 1, 1, 1, 0xddbf8d, 0, 0, s * 1.36);
    head.add(partTip, s * 0.218, 0.479, 0.59, 0.011, 0.045, 0.01, 0x57351f, 0, -s * 0.236);
  }
  for (let i = -4; i <= 4; i++)
    head.add(
      bud,
      0.019 * i,
      0.365 + 0.016 * Math.sin(i * 9),
      0.666,
      0.032,
      0.041,
      0.089,
      0xe7d19f,
      0,
      0.14 * i,
      0.116 * i,
      0.27 + 0.12 * Math.sin(i * 2),
    );
  head.add(partTube, 0, 0.089, 0.308, 0.237, 0.093, 0.244, 0x41241a, 0, 0, 0, Math.PI / 2 - 0.2);
  for (const s of sides) {
    head.add(
      partTube,
      0,
      0.089 + s * 0.008,
      0.308 + s * 0.044,
      0.239,
      0.009,
      0.248,
      0xb9873c,
      0,
      0,
      0,
      Math.PI / 2 - 0.2,
    );
    head.add(bud, 0.23 * s, 0.1, 0.309, 0.012, 0.022, 0.022, 0xffcb54);
  }
  const bell = new Batch();
  bell.add(partTube, 0, -0.031, 0, 0.019, 0.067, 0.019, iron);
  bell.add(partTube, 0, -0.085, 0, 0.058, 0.084, 0.055, 0xae7739);
  bell.add(partTube, 0, -0.133, 0, 0.074, 0.019, 0.075, 0xdeb35e);
  bell.ball(0, -0.152, 0, 0.022, 0.032, 0.023, 0x4a3926);
  return [body.mesh(material), head.mesh(material), tail.mesh(material), bell.mesh(material)];
}

// A single, faint ribbon of stove smoke over the working dairy.
function stoveSmoke(clock) {
  const geo = new T.BufferGeometry();
  const phases = [];
  for (let i = 0; i < 16; i++) phases.push(i / 16, 0, 0);
  geo.setAttribute('position', new T.Float32BufferAttribute(phases, 3));
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), 7);
  const shader = new T.ShaderMaterial({
    uniforms: { clock },
    depthWrite: false,
    transparent: true,
    vertexShader: `
      uniform float clock; varying float strength;
      void main() {
        float age=fract(position.x + clock*.121);
        vec3 p=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
        p+=vec3(age*age*3.6+.29*age*sin(age*12.+clock*.8),age*3.79,age*.51);
        vec4 at=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*at;
        gl_PointSize=clamp((543.+age*1450.)/max(-at.z,1.),1.,155.);
        strength=.147*smoothstep(.0,.08,age)*(1.-smoothstep(.15,1.,age));
      }`,
    fragmentShader: `
      varying float strength;
      void main(){
        float a=1.-smoothstep(.02,.49,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.943,.964,.965,a*strength);
        #include <colorspace_fragment>
      }`,
  });
  const rising = new T.Points(geo, shader);
  rising.position.set(-2.556, 8.134, -2.009);
  return rising;
}

export function createVillage(scene, heightAt, regions, shared, Scenery) {
  const clock = { value: 0 };
  const atlas = paintAtlas();
  const material = cel(new T.MeshLambertMaterial({ map: atlas, vertexColors: true }));
  const coat = cel(new T.MeshLambertMaterial({ map: atlas, vertexColors: true }), 'coat');
  const ink = accentInk();
  const farms = [],
    stock = [],
    herd = [];
  const rails = new Batch(),
    rand = randomStream(41);
  const sight = new T.Vector3();
  let houseCount = 0;
  function place(object, x, y, z, yaw, scale) {
    object.position.set(x, y, z);
    object.rotation.y = yaw;
    object.scale.setScalar(scale);
    scene.add(object);
    return object;
  }
  return {
    woodAtlas: material.map,
    chalet(x, y, z, yaw = 0, scale = 1) {
      const index = houseCount++ % 3;
      farms[index] ??= [
        makeChalet(new Scenery(), index, true),
        makeChalet(new Batch(), index, false).geometry(),
      ];
      const [recipe, silhouette] = farms[index];
      const house = new T.Group();
      house.position.set(x, y, z);
      house.rotation.y = yaw;
      house.scale.setScalar(scale);
      const paint = () => {
        const mat = cel(new T.MeshLambertMaterial({ map: atlas, vertexColors: true }));
        cloudLight(mat, shared);
        return mat;
      };
      let horizon = 0;
      const mask = {
        get value() {
          return 1 - horizon * (1 - near.value);
        },
      };
      const far = new T.Mesh(silhouette, dissolve(paint(), mask, true));
      far.castShadow = far.receiveShadow = true;
      house.add(far);
      if (houseCount === 1) house.add(stoveSmoke(clock));
      const near = recipe.stream(regions, house, paint(), { x, z, full: 64, fade: 28, fallback: far });
      regions.add({
        x,
        z,
        radius: 2050,
        *build() {
          regions.gpu?.compile(house);
          scene.add(house);
          return {
            update(p, dt, time, gust, d, age) {
              house.visible = d < 2050;
              horizon = age * (1 - smooth(1750, 2050, d));
            },
            dispose() {
              house.removeFromParent();
            },
          };
        },
      });
      return house;
    },
    tower(x, y, z, yaw = 0, scale = 1) {
      return place(makeTower(material), x, y, z, yaw, scale);
    },
    cow(x, y, z, yaw = 0, scale = 1) {
      const index = herd.length % 3;
      stock[index] ??= makeCow(coat, index);
      const [body, head, tail, bell] = stock[index].map((part) => part.clone());
      for (const part of [body, head]) part.add(new T.Mesh(part.geometry, ink));
      place(body, x, y, z, yaw, scale);
      if (heightAt) {
        const h = scale * 0.65;
        const normal = vector(
          heightAt(x - h, z) - heightAt(x + h, z),
          2 * h,
          heightAt(x, z - h) - heightAt(x, z + h),
        ).normalize();
        body.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(vector(0, 1, 0), normal));
      }
      body.add(head, tail);
      head.position.set(0, 1.133, 0.507);
      head.rotation.order = 'YXZ';
      head.add(bell);
      bell.position.set(0, -0.14, 0.317);
      tail.position.set(0, 1.303, -0.947);
      herd.push({
        body,
        head,
        tail,
        bell,
        inverse: body.quaternion.clone().invert(),
        phase: herd.length * 1.164,
        attention: 0,
        look: 0,
      });
      return body;
    },
    fence(points) {
      let prev;
      for (let i = 0; i < points.length; i++) {
        const a = points[i],
          b = points[i + 1] || a;
        const n = i === points.length - 1 ? 1 : Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2.72);
        for (let j = 0; j < n; j++) {
          const f = j / n,
            x = a[0] + (b[0] - a[0]) * f,
            z = a[2] + (b[2] - a[2]) * f;
          const y = j > 0 && heightAt ? heightAt(x, z) : a[1] + (b[1] - a[1]) * f;
          const lean = rand() * 0.12 - 0.06;
          rails.box(x, y + 0.44, z, 0.13, 1.42, 0.15, 0xba906c, UPRIGHT, lean);
          rails.box(x + lean * -0.71, y + 1.14, z, 0.143, 0.04, 0.153, 0xefc996, 0, lean);
          if (prev)
            for (const h of [0.42, 0.91]) {
              rails.beam([prev[0], prev[1] + h, prev[2]], [x, y + h, z], 0.09, 0.122, 0xc5a278);
            }
          prev = [x, y, z];
        }
      }
    },
    finish() {
      if (rails.index.length) scene.add(rails.mesh(material));
    },
    update(dt, time, traveler) {
      clock.value = time;
      for (const cow of herd) {
        const { body, head, tail, bell, phase, inverse } = cow;
        const t = time + phase;
        let target = 0,
          yaw = 0;
        if (traveler) {
          sight.copy(traveler).sub(body.position).applyQuaternion(inverse);
          const distance = sight.length();
          // Ignore visitors well behind the animal. Damping releases the gaze
          // gently when the traveler runs past or the camera resets.
          if (distance < 4.8) {
            target =
              (1 - T.MathUtils.smoothstep(distance, 2.5, 4.8)) * T.MathUtils.smoothstep(sight.z, -1.5, -0.28);
            yaw = T.MathUtils.clamp(Math.atan2(sight.x, sight.z - 0.43), -0.95, 0.95);
          }
        }
        cow.attention = T.MathUtils.damp(cow.attention, target, 3.7, dt);
        cow.look = T.MathUtils.damp(cow.look, yaw, 5, dt);
        const raised = Math.max(
          cow.attention,
          T.MathUtils.smoothstep(Math.sin(t * 0.42 + phase), 0.22, 0.98),
        );
        head.rotation.x = 1.189 - raised * 1.24 + 0.044 * Math.sin(t * 2.23) + 0.013 * Math.cos(t * 7.77);
        head.rotation.y = T.MathUtils.lerp(Math.sin(t * 0.85) * 0.226, cow.look, cow.attention);
        head.rotation.z = Math.sin(t * 1.7) * 0.064 + 0.037 * Math.sin(t * 3.91);
        head.position.y = 1.12 + 0.008 * Math.sin(t * 2.8);
        bell.rotation.x = -head.rotation.x + 0.12 * Math.cos(t * 3.65);
        tail.rotation.z = Math.sin(t * 3.29) * (0.09 + 0.36 * Math.pow(Math.cos(t * 0.57), 8));
        tail.rotation.x = 0.143 + Math.sin(t * 1.17) * 0.066;
      }
    },
  };
}
