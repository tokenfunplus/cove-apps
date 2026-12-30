import * as T from './three.js';

const tau = Math.PI * 2;
const tiers = [
  { jewel: 0x18db9c, deep: 0x08645e, light: 0xb6ffeb, trim: 0xe7b466, glow: 0x35ffbe },
  { jewel: 0x357eff, deep: 0x213481, light: 0xb0faff, trim: 0xd5e5ff, glow: 0x30aaff },
  { jewel: 0xc146ff, deep: 0x601182, light: 0xffcfff, trim: 0xffca48, glow: 0xc061ff },
];
const cache = new Map();
const solid = new T.MeshBasicMaterial({ vertexColors: true });
const shine = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  opacity: 0.74,
});
const aura = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  blending: T.AdditiveBlending,
  forceSinglePass: true,
});
const box = new T.BoxGeometry();
const gem = new T.OctahedronGeometry();
const normal = new T.Vector3(),
  vertex = new T.Vector3();
const sun = new T.Vector3(-0.55, 0.72, 0.65).normalize();

// Bake the small highlights and facets once. Each bottle or chest, including
// all its metalwork and luminous inlays, is a single opaque draw.
function artisan() {
  const xyz = [],
    rgb = [];
  function piece(geometry, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, emissive = 0) {
    const matrix = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz));
    matrix.scale(new T.Vector3(w, h, d)).setPosition(x, y, z);
    const normals = new T.Matrix3().getNormalMatrix(matrix);
    const tint = new T.Color(color);
    const { position, normal: ns } = geometry.attributes;
    const index = geometry.index;
    for (let n = 0; n < (index ? index.count : position.count); n++) {
      const i = index ? index.getX(n) : n;
      vertex.fromBufferAttribute(position, i).applyMatrix4(matrix);
      normal.fromBufferAttribute(ns, i).applyMatrix3(normals).normalize();
      const shade = 0.31 + 0.91 * Math.max(0, normal.dot(sun)) + 0.14 * normal.y + emissive;
      xyz.push(vertex.x, vertex.y, vertex.z);
      rgb.push(tint.r * shade, tint.g * shade, tint.b * shade);
    }
  }
  return {
    piece,
    finish() {
      const shape = new T.BufferGeometry();
      shape.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
      shape.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
      return shape;
    },
  };
}

function chest(t) {
  const { piece, finish } = artisan();
  const amber = 0x9b4e20,
    edge = 0x542e24;
  piece(box, 0x37181a, 0, 0.23, 0, 1.19, 0.43, 0.74);
  for (let i = 0; i < 3; i++)
    piece(box, i === 1 ? 0x9d4c26 : 0x813b20, 0, 0.09 + 0.135 * i, 0, 1.21, 0.12, 0.77);
  for (const y of [0.063, 0.43]) piece(box, t.trim, 0, y, 0, 1.29, 0.076, 0.82);
  piece(box, t.jewel, 0, 0.478, 0, 1.19, 0.067, 0.75, 0, 0, 0, 0.7);
  piece(box, t.light, 0, 0.544, -0.012, 1.13, 0.078, 0.68, 0, 0, 0, 0.85);
  for (const side of [-1, 1]) {
    const x = side * 0.494;
    piece(box, edge, x, 0.237, 0, 0.187, 0.45, 0.844);
    piece(box, t.trim, x, 0.24, 0, 0.127, 0.47, 0.866);
    for (const y of [0.1, 0.357]) piece(gem, 0xfff0bd, x, y, 0.438, 0.045, 0.045, 0.019);
    piece(box, amber, side * 0.616, 0.24, 0, 0.078, 0.22, 0.31);
    piece(box, t.trim, side * 0.66, 0.26, 0, 0.046, 0.074, 0.28);
  }
  // Arched stave lid tilted around its back edge.
  const tilt = 0.42;
  const lid = (geometry, color, x, y, z, w, h, d, angle = 0, turn = 0, glow = 0) => {
    const Y = 0.454 + y * Math.cos(tilt) + (z + 0.39) * Math.sin(tilt);
    const Z = -0.39 - y * Math.sin(tilt) + (z + 0.39) * Math.cos(tilt);
    piece(geometry, color, x, Y, Z, w, h, d, angle - tilt, 0, turn, glow);
  };
  lid(box, edge, 0, 0.018, 0, 1.27, 0.1, 0.81);
  lid(box, t.trim, 0, -0.013, 0, 1.3, 0.057, 0.839);
  const roof = new T.CylinderGeometry(1, 1, 1, 14);
  // Cylinder axis is along the width of the chest.
  lid(roof, t.deep, 0, 0.092, 0, 0.155, 1.23, 0.391, 0, Math.PI * 0.5);
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.4;
    const y = 0.075 + 0.218 * Math.cos(a),
      z = 0.354 * Math.sin(a);
    const slope = Math.atan(0.615 * Math.tan(a));
    lid(box, i % 2 ? 0x8c3821 : 0xaa5228, 0, y, z, 1.2, 0.092, 0.157 - 0.003 * i * i, slope);
    for (const side of [-1, 1]) {
      lid(box, edge, side * 0.494, y, z, 0.191, 0.119, 0.166 - 0.003 * i * i, slope);
      lid(box, t.trim, side * 0.494, y, z, 0.125, 0.143, 0.171 - 0.003 * i * i, slope);
    }
  }
  lid(gem, edge, 0, 0.337, 0, 0.284, 0.069, 0.281);
  lid(gem, t.trim, 0, 0.357, 0, 0.243, 0.08, 0.235);
  lid(gem, t.jewel, 0, 0.4, 0, 0.165, 0.083, 0.165, 0, 0, 0.4);
  lid(gem, t.light, -0.035, 0.462, 0.014, 0.05, 0.028, 0.047, 0, 0, 0.9);
  piece(box, edge, 0, 0.325, 0.437, 0.235, 0.235, 0.07, 0, 0, Math.PI / 4);
  piece(box, t.trim, 0, 0.325, 0.472, 0.18, 0.18, 0.052, 0, 0, Math.PI / 4);
  piece(gem, t.jewel, 0, 0.325, 0.495, 0.092, 0.105, 0.055, 0, 0, 0, 0.55);
  return finish();
}

function bottle(t) {
  const { piece, finish } = artisan();
  const coat = (bottom, top, y0, y1, color, glow = 0) => {
    const shape = new T.CylinderGeometry(top, bottom, 1, 16, 1, true);
    piece(shape, color, 0, (y0 + y1) / 2, 0, 1, y1 - y0, 1, 0, 0, 0, glow);
  };
  coat(0.09, 0.31, 0.032, 0.093, t.trim);
  coat(0.31, 0.343, 0.093, 0.161, 0xa85720);
  coat(0.33, 0.47, 0.15, 0.335, t.deep, 0.18);
  coat(0.47, 0.486, 0.335, 0.485, t.jewel, 0.35);
  coat(0.486, 0.437, 0.485, 0.627, t.jewel, 0.5);
  coat(0.437, 0.403, 0.627, 0.659, t.light, 0.67);
  coat(0.403, 0.285, 0.659, 0.77, t.deep, 0.3);
  coat(0.285, 0.169, 0.77, 0.848, t.jewel, 0.2);
  coat(0.17, 0.17, 0.84, 1, t.light, 0.3);
  coat(0.242, 0.253, 0.828, 0.89, 0x82361c);
  coat(0.255, 0.202, 0.89, 0.946, t.trim);
  coat(0.204, 0.208, 0.973, 1.045, t.trim);
  coat(0.208, 0.143, 1.045, 1.073, 0xffeabb);
  piece(new T.CylinderGeometry(0.158, 0.132, 1, 12), 0xbe733b, 0, 1.118, 0, 1, 0.139, 1);
  for (const a of [-0.88, -0.7, 0.21]) {
    const size = a === -0.7 ? 0.07 : 0.032;
    piece(
      gem,
      0xecffff,
      0.45 * Math.sin(a),
      0.59,
      0.45 * Math.cos(a),
      size,
      size * 2,
      0.036,
      -0.36,
      a,
      -0.2,
      0.85,
    );
  }
  for (const side of [-1, 1]) {
    piece(box, t.trim, side * 0.101, 0.749, 0.279, 0.03, 0.294, 0.031, -0.87, 0.23 * side, side * 0.55);
  }
  piece(gem, t.trim, 0, 0.608, 0.451, 0.16, 0.195, 0.066);
  piece(gem, t.deep, 0, 0.606, 0.486, 0.105, 0.132, 0.06);
  piece(gem, t.light, 0, 0.617, 0.528, 0.059, 0.085, 0.029, 0, 0, 0, 0.9);
  return finish();
}

// A radial gradient for the rotating floor glyph and an upright tapered
// column share the same additive material. No image assets or canvas needed.
function glowShape(t, beam) {
  const pos = [],
    rgba = [],
    indices = [];
  const append = (x, y, z, color, alpha) => {
    const c = new T.Color(color);
    pos.push(x, y, z);
    rgba.push(c.r, c.g, c.b, alpha);
  };
  function strip(n, points) {
    let a = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      points(i / n);
      if (i) indices.push(a - 2, a - 1, a, a, a - 1, a + 1);
      a += 2;
    }
  }
  if (beam) {
    for (const [w, opacity, color] of [
      [0.67, 0.31, t.glow],
      [0.27, 0.53, t.glow],
      [0.059, 0.75, t.light],
    ]) {
      for (const s of [-1, 1])
        strip(8, (f) => {
          const y = 0.11 + f * 2.5;
          append(0, y, -0.15, color, opacity * (1 - f ** 1.88) * Math.min(1, f * 3.3));
          append(w * s * (1 - 0.58 * f), y, -0.15, color, 0);
        });
    }
  } else {
    const stops = [
      [0, 0.13],
      [0.62, 0.055],
      [0.79, 0.23],
      [0.826, 0.95],
      [0.858, 0.21],
      [1.08, 0],
    ];
    for (let k = 1; k < stops.length; k++)
      strip(48, (f) => {
        for (const [r, a] of [stops[k - 1], stops[k]])
          append(Math.cos(f * tau) * r, 0, Math.sin(f * tau) * r, t.glow, a);
      });
    for (let k = 0; k < 4; k++) {
      const a = k * tau * 0.25;
      strip(1, (f) => {
        for (const s of [-1, 1]) {
          const b = a + s * (f ? 0.071 : 0),
            r = f ? 0.823 : 1.02;
          append(Math.cos(b) * r, 0, Math.sin(b) * r, t.light, 0.93);
        }
      });
    }
  }
  const shape = new T.BufferGeometry();
  shape.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  shape.setAttribute('color', new T.Float32BufferAttribute(rgba, 4));
  shape.setIndex(indices);
  return shape;
}

function sparks(t) {
  const { piece, finish } = artisan();
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      x = Math.sin(a) * 0.58,
      z = Math.cos(a) * 0.58;
    const tint = i % 2 ? t.trim : t.glow;
    const y = (i - 2) * 0.15;
    piece(gem, tint, x, y, z, 0.029, 0.133, 0.029, 0, 0, 0, 0.86);
    piece(gem, tint, x, y, z, 0.087, 0.018, 0.087, 0, 0, 0, 0.76);
  }
  return finish();
}

export function makeLootModel(tier, active) {
  const t = tiers[tier - 1] || tiers[0];
  if (!cache.has(t))
    cache.set(t, {
      ring: glowShape(t, false),
      beam: glowShape(t, true),
      sparks: sparks(t),
      chest: chest(t),
      bottle: bottle(t),
    });
  const shapes = cache.get(t),
    root = new T.Group();
  const item = new T.Mesh(active ? shapes.bottle : shapes.chest, solid);
  const floor = new T.Mesh(shapes.ring, aura),
    beam = new T.Mesh(shapes.beam, aura);
  const stars = [new T.Mesh(shapes.sparks, shine), new T.Mesh(shapes.sparks, shine)];
  root.add(item, floor, beam, ...stars);
  floor.position.y = 0.085;
  if (active) item.scale.y = 0.94;
  else item.scale.setScalar(0.9);
  root.userData.animate = (time) => {
    const phase = time * 2.6 + root.position.x * 0.65 + root.position.z * 0.48;
    item.position.y = (active ? 0.25 : 0.32) + 0.061 * Math.sin(phase);
    item.rotation.set(
      active ? -0.17 : -0.26,
      0.39 + 0.105 * Math.sin(0.64 * phase),
      active ? -0.275 + 0.065 * Math.cos(phase) : 0,
    );
    floor.rotation.y = -time * 0.54;
    beam.scale.x = 0.96 + 0.15 * Math.sin(phase);
    for (let i = 0; i < stars.length; i++) {
      const age = time * 0.57 + i * 0.5;
      const f = age - Math.floor(age);
      const star = stars[i];
      star.position.y = 0.48 + 1.98 * f;
      star.rotation.y = phase * 0.52 + Math.PI * i;
      star.scale.setScalar(Math.sin(Math.PI * f) ** 0.6);
    }
  };
  root.userData.animate(0);
  return root;
}
