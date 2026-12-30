import * as T from './three.js';
import { Sculpt, tile } from './models.js';

// Use the same hammered iron, leather, timber and stone as the combatants.
// A prop is a single batched mesh, even when it includes separate steel inlays.
const iron = 0x344152,
  edge = 0xe0ecf0,
  brass = 0xc47c2c,
  gilt = 0xffd67c,
  shade = 0x482719;
const pi = Math.PI,
  both = [-1, 1];
const die = new T.DodecahedronGeometry(0.5);
const ore = new T.IcosahedronGeometry(0.5, 1);
const frost = new T.OctahedronGeometry(0.5, 0);
const cache = new Map();
const rand = (i) => {
  const k = Math.sin(i * 11.247 + 5.33) * 2517.327;
  return k - Math.floor(k);
};

function binding(m, x, y, z, r, h, metal) {
  m.post(8, 1, metal, x, y, z, r, h, r);
}

function haft(m, height, scale) {
  m.finishType = tile.timber;
  binding(m, 0, height * 0.5, 0, 0.3 * scale, height, 0x69391b);
  m.finishType = tile.metal;
  for (let i = 0; i < 6; i++) {
    const p = height * (0.34 + 0.088 * i);
    m.post(
      8,
      0.94,
      i % 2 ? 0x643220 : 0x392022,
      0,
      p,
      0,
      0.37 * scale,
      Math.abs(height) * 0.086,
      0.37 * scale,
      0.115,
    );
  }
  for (const a of [0.27, 0.87, 0.98]) binding(m, 0, a * height, 0, 0.41 * scale, 0.114, brass);
  m.jewel(gilt, 0, height, 0, 0.44 * scale, 0.54 * scale, 0.44 * scale);
}

function hammer(m) {
  haft(m, 3.34, 1.16);
  m.post(8, 1, iron, 0, 0, 0, 1.44, 4.26, 1.44, 0, 0, pi / 2);
  for (const sign of both) {
    for (const [d, r, w, c] of [
      [1.12, 1.49, 0.1, brass],
      [1.57, 1.6, 0.31, shade],
      [1.59, 1.64, 0.17, gilt],
      [1.95, 1.59, 0.29, brass],
      [2.16, 1.77, 0.31, iron],
      [2.34, 1.66, 0.09, edge],
    ]) {
      m.post(8, 1, c, sign * d, 0, 0, r, w, r, 0, 0, pi / 2);
    }
    for (const z of both) {
      for (const y of both) {
        m.beam(brass, 0.084, [0, 0.62 * y, 0.72 * z], [1.75 * sign, 0.62 * y, 0.72 * z]);
        m.beam(gilt, 0.062, [0.28 * sign, 0.58 * y, 0.73 * z], [0.91 * sign, 0.07 * y, 0.76 * z]);
      }
      m.jewel(gilt, sign * 1.37, 0, z * 0.756, 0.32, 0.65, 0.14);
    }
    m.post(10, 1, brass, 0, 0, 0.78 * sign, 1.59, 0.24, 1.59, pi / 2);
    m.post(10, 1, shade, 0, 0, 0.93 * sign, 1.22, 0.1, 1.22, pi / 2);
    for (let k = 0; k < 8; k++) {
      const a = (k * pi) / 4;
      m.jewel(gilt, 0.48 * Math.sin(a), 0.48 * Math.cos(a), sign * 0.99, 0.12, 0.38, 0.13, 0, 0, -a);
    }
    m.jewel(0xffb328, 0, 0, sign * 1.03, 0.72, 0.83, 0.41);
    m.jewel(0xfff8b3, 0, 0, sign * 1.21, 0.35, 0.43, 0.12);
  }
}

function axe(m, cold) {
  const accent = cold ? 0x54d3ea : 0xff6921;
  haft(m, -2.1, 0.85);
  for (const side of both) {
    // Concave cheek, forged bevel, polished edge and colored spine.
    const body = new T.Shape();
    body.moveTo(0.04, 0.29);
    body.lineTo(0.83, 0.51);
    body.lineTo(1.26, 1.05);
    body.quadraticCurveTo(1.92, 0, 1.2, -1.11);
    body.lineTo(0.87, -0.6);
    body.lineTo(0.06, -0.22);
    body.closePath();
    const g = new T.ExtrudeGeometry(body, {
      depth: 0.2,
      bevelSize: 0.05,
      bevelThickness: 0.052,
      bevelSegments: 1,
      curveSegments: 7,
    });
    g.translate(0, 0, -0.1);
    m.add(g, iron, 0, 0, 0, 1, 1, 1, 0, side === 1 ? 0 : pi);
    for (let k = 0; k < 8; k++) {
      const p = (i, depth) => [side * (1.24 + 1.34 * (i / 8) * (1 - i / 8)), 1.05 - (2.16 * i) / 8, depth];
      m.beam(edge, 0.14, p(k, 0), p(k + 1, 0), 1, 5);
      for (const z of both) {
        const q = (i) => {
          const [x, y] = p(i, 0.165 * z);
          return [x * 0.83, y * 0.72, 0.165 * z];
        };
        m.beam(accent, 0.079, q(k), q(k + 1));
      }
    }
    for (const z of both) {
      m.beam(brass, 0.122, [0.11 * side, 0.25, 0.17 * z], [1.07 * side, 0.42, 0.17 * z], 0.23);
      m.jewel(gilt, 0.72 * side, 0, 0.17 * z, 0.46, 0.68, 0.14);
      m.jewel(accent, 0.72 * side, 0, 0.225 * z, 0.26, 0.49, 0.14);
    }
    g.dispose();
  }
  binding(m, 0, 0, 0, 0.55, 1.16, brass);
  m.jewel(accent, 0, 0.83, 0, 0.48, 0.92, 0.45);
}

function lance(m) {
  m.post(7, 0.91, brass, 0, 1.52, 0, 0.14, 2.87, 0.14);
  for (const s of both) {
    m.jewel(gilt, s * 0.105, 0.94, 0, 0.18, 1.17, 0.13, 0, 0, -s * 0.22);
    m.beam(gilt, 0.064, [0, 2.38, 0], [s * 0.22, 2.89, 0]);
  }
  m.jewel(0xffecb1, 0, 0.34, 0, 0.45, 1.46, 0.34);
  m.jewel(0xff8d2d, 0, 0.48, 0.14, 0.18, 0.6, 0.09);
}

// Split the crust along actual face boundaries. A smaller hot core is visible
// through the gaps, even on the unlit side of the tumbling meteor.
function meteor(m) {
  m.add(ore, 0xff9427, 0, 0, 0, 1.98, 1.98, 1.98);
  const p = ore.attributes.position;
  m.finishType = tile.stone;
  for (let j = 0; j < p.count; j += 3) {
    const v = [0, 1, 2].map((k) => new T.Vector3().fromBufferAttribute(p, j + k).multiplyScalar(2));
    const center = v.reduce((c, a) => c.add(a), new T.Vector3()).multiplyScalar(1 / 3);
    const offset = center
      .clone()
      .normalize()
      .multiplyScalar(0.065 + rand(j + 2) * 0.13);
    const color = new T.Color([0x471e19, 0x241821, 0x1b1620, 0x662816, 0x954120][j % 5]);
    const vertices = v.map((q) => q.lerp(center, 0.08 + 0.12 * rand(j)).add(offset));
    const tri = (a, b, c, shade) => {
      for (const [i, q] of [a, b, c].entries()) {
        m.positions.push(q.x, q.y, q.z);
        m.uvs.push(0.28 + (i === 1 ? 0.17 : 0), 0.12 + (i === 2 ? 0.21 : 0));
        m.colors.push(color.r * shade, color.g * shade, color.b * shade);
      }
    };
    tri(...vertices, 1.1 + rand(j + 12) * 1.7);
    for (let k = 0; k < 3; k++) {
      const a = vertices[k],
        b = vertices[(k + 1) % 3],
        d = a.clone().multiplyScalar(0.77),
        e = b.clone().multiplyScalar(0.77);
      tri(a, d, b, 4);
      tri(b, d, e, 4);
    }
  }
}
function shard(m) {
  m.finishType = tile.metal;
  m.post(5, 0.72, 0x35658e, 0, 0.275, 0, 0.82, 0.55, 0.79, 0, 0.19);
  m.post(5, 0.04, 0x90d8f1, 0, 0.772, 0, 0.587, 0.46, 0.584, 0, 0.19);
  for (let i = 0; i < 5; i++) {
    const a = (2 * i * pi) / 5 + 0.19;
    const x = Math.cos(a),
      z = Math.sin(a);
    m.beam(0xb4efff, 0.045, [x * 0.35, 0.13, z * 0.35], [x * 0.29, 0.57, z * 0.29], 0.48);
    m.beam(0xf2ffff, 0.041, [x * 0.29, 0.57, z * 0.29], [0, 1, 0], 0.22);
  }
  m.add(frost, 0x7cd2fe, 0.29, 0.21, 0.12, 0.35, 0.65, 0.3, 0.11, 0, -0.56);
  m.add(frost, 0xafedff, -0.24, 0.23, 0.25, 0.27, 0.53, 0.3, 0.66, 0.15, 0.46);
}

const recipes = {
  hammer,
  axe: (m) => axe(m, false),
  frostAxe: (m) => axe(m, true),
  lance,
  meteor,
  shard,
  rubble: (m) => m.painted(tile.stone, die, 0x796555, 0, 0, 0, 1.98, 1.55, 1.75, 0.27, 0.13),
  cinder: (m) => m.painted(tile.stone, die, 0x6d3626, 0, 0, 0, 2, 1.57, 1.91, 0.11, 0.34, 0.13),
  splinter: (m) => m.add(frost, 0xabebff, 0, 0, 0, 1, 2.23, 0.89),
  hail: (m) => m.add(ore, 0x83cafd, 0, 0, 0, 1.98, 1.95, 1.65),
  spark: (m) => m.jewel(0xffbd50, 0, 0, 0, 1, 2.5, 1),
};
export function spellProp(key) {
  if (!cache.has(key)) {
    const m = new Sculpt();
    recipes[key](m);
    cache.set(key, m.finish());
  }
  return cache.get(key);
}
