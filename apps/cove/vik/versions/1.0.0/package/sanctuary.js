import * as T from './three.js';
import { cloudLight } from './landscape.js';
import { fadeGroup } from './regions.js';
import { Scenery } from './scenery.js';
import { Batch } from './village.js';
import { cel } from './cel.js';
import { randomStream, smooth } from './valley.js';

const { PI, sin, cos, hypot, atan2, min, max, abs, floor } = Math;
const tau = 2 * PI,
  sides = [-1, 1];
const X = 391,
  Z = -2094,
  zenith = 9.06,
  span = 7.12;
const ash = 0x93b0bc,
  slate = 0x52718b,
  deep = 0x253c56,
  chalk = 0xc3d8d3,
  obsidian = 0x162b42;
const bronze = 0xa8652b,
  gilt = 0xf6af43,
  brass = 0xffdd89,
  jade = 0x1ce7cf,
  glow = 0xabfff4;
const gem = new T.IcosahedronGeometry(1),
  chip = new T.DodecahedronGeometry(1),
  prism = new T.OctahedronGeometry(1);

const palette = [0x859dac, 0xa9b9bc, 0x7998ad, 0x8eacbb, 0xa1b3c4];

// The last course narrows into a chamfer. The same profile with
// diverging sides makes the individual voussoirs of a circular arch.
function cut(taper = 0, broken = 0) {
  const pos = [],
    uv = [];
  const edge = [
    [0.39, 0.5],
    [0.5, 0.39],
    [0.5, -0.39],
    [0.39, -0.5],
    [-0.39, -0.5],
    [-0.5, -0.39],
    [-0.5, 0.39],
    [-0.39, 0.5],
  ];
  const levels = [
    [0, -0.5],
    [0.91, -0.5],
    [1, -0.439],
    [1, 0.432],
    [0.906, 0.5],
    [0, 0.5],
  ];
  function v(i, j) {
    const [scale, h] = levels[j],
      [a, b] = edge[i % 8];
    const x = a * scale * (1 + taper * h),
      z = b * scale;
    const y = h + (h > 0.3 ? broken * (a * 0.47 + 0.28 * b + 0.131 * cos((i * PI) / 2)) : 0);
    pos.push(x, y, z);
    uv.push(0.5 + x, 0.5 + y);
  }
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 8; i++) {
      v(i, j);
      v(i + 1, j);
      v(i + 1, j + 1);
      v(i, j);
      v(i + 1, j + 1);
      v(i, j + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
const slab = cut(),
  wedge = cut(0.294),
  fracture = cut(-0.24, 0.89);
function line(b, x, y, z, u, v, d, w, color) {
  const dx = u - x,
    dy = v - y;
  b.box((x + u) * 0.5, (y + v) * 0.5, z, hypot(dx, dy) + w * 0.18, w, d, color, 0, atan2(dy, dx));
}
function diamond(b, x, y, z, w, h, d, color) {
  b.add(prism, x, y, z, w, h, d, color);
}

// A little family of invented sighting marks based on the pole star,
// its reflected rays and pairs of notches on a measuring staff.
function mark(b, x, y, z, size, which, color, angle = 0) {
  const a = cos(angle),
    s = sin(angle);
  const stroke = (p, q, r, v) =>
    line(
      b,
      x + size * (p * a - q * s),
      y + size * (p * s + q * a),
      z,
      x + size * (r * a - v * s),
      y + size * (r * s + v * a),
      size * 0.039,
      size * 0.074,
      color,
    );
  stroke(0, -0.52, 0, 0.52);
  switch (which % 4) {
    case 0:
      for (const d of sides) {
        stroke(0, 0.45, d * 0.28, 0.122);
        stroke(d * 0.28, 0.122, 0, -0.128);
      }
      break;
    case 1:
      for (const d of sides) {
        stroke(0, 0.235, d * 0.244, 0.436);
        stroke(0, -0.3, d * 0.243, -0.066);
      }
      break;
    case 2:
      stroke(-0.23, 0.267, 0.23, -0.22);
      stroke(-0.23, -0.22, 0.23, 0.267);
      break;
    case 3:
      stroke(-0.27, 0.2, 0, 0.49);
      stroke(0, 0.49, 0.27, 0.2);
      stroke(0, 0, 0.281, -0.21);
      break;
  }
}

function masonry(b, lit, leaf, rng, colliders) {
  const tint = () => palette[floor(rng() * palette.length)];
  const green = [0x5b8529, 0x859925, 0x315f2b, 0xb1b733, 0x436f2c];
  function bind(x, z, w, d, r, h) {
    colliders.box(X + x, Z + z, w * 0.5, d * 0.5, r, h, 'ruin');
  }
  function ivy(x, y, z, width, length, face = 1) {
    leaf.add(chip, x, y, z - face * 0.152, width * 0.67, 0.24, 0.513, 0x547a2e);
    for (let i = 0; i < 5; i++) {
      const px = x + width * (rng() - 0.5),
        len = (0.25 + 0.75 * rng()) * length;
      const a = 7 * rng();
      let lastX = px,
        lastY = y;
      const n = Math.ceil(len / 0.2);
      for (let j = 1; j <= n; j++) {
        const u = j / n;
        const dx = px + 0.131 * sin(u * 9 + a),
          dy = y - len * u;
        line(leaf, lastX, lastY, z, dx, dy, 0.034, 0.032, 0x385124);
        lastX = dx;
        lastY = dy;
        const flip = j % 2 ? 1 : -1;
        const size = (0.241 + 0.083 * rng()) * (1 - 0.58 * u);
        leaf.add(
          gem,
          dx + flip * 0.302 * size,
          dy,
          z + face * 0.068,
          size * 0.71,
          size,
          0.068,
          green[floor(rng() * green.length)],
          0,
          flip * 0.729,
          0.28 * sin(j),
          0.16,
        );
      }
    }
  }
  function pillar(x, z, h, w, d, style) {
    bind(x, z, w * 1.145, d * 1.185, 0, h);
    b.add(slab, x, 0.17, z, w * 1.378, 0.644, d * 1.396, deep, 7);
    b.add(slab, x, 0.631, z, w * 1.259, 0.346, d * 1.29, ash, 7);
    b.add(slab, x, 1.014, z, w * 1.129, 0.51, d * 1.181, slate, 7);
    b.box(x, 1.227, z, w * 1.071, 0.104, d * 1.108, bronze);
    const count = max(1, Math.ceil((h - 1.7) / 1.94)),
      rise = (h - 1.723) / count;
    for (let j = 0; j < count; j++) {
      const off = (rng() - 0.5) * 0.062;
      b.add(
        style === 0 && j === count - 1 ? fracture : slab,
        x + off,
        1.257 + rise * (0.5 + j),
        z,
        w * (1 - 0.018 * j),
        rise + 0.013,
        d,
        tint(),
        7,
        0.021 * off,
        0.039 * (rng() - 0.5),
      );
    }
    if (style !== 0) {
      b.add(slab, x, h - 0.435, z, w * 1.142, 0.219, d * 1.108, deep, 7);
      b.add(slab, x, h - 0.236, z, w * 1.173, 0.14, d * 1.179, bronze);
      b.add(slab, x, h - 0.07, z, w * 1.214, 0.338, d * 1.224, chalk, 7);
    }
    if (h < 3.3) return;
    for (const s of sides) {
      const face = z + s * d * 0.5,
        mid = (h + 0.63) * 0.5;
      for (const side of sides) {
        const u = x + side * w * 0.32;
        b.add(slab, u, mid, face, 0.141, h - 2.103, 0.246, slate);
        b.add(slab, u, h - 1.12, face, 0.214, 0.742, 0.291, bronze);
        b.add(slab, u, 1.467, face, 0.228, 0.301, 0.307, gilt);
      }
      if (!style) continue;
      const width = 0.386 * w;
      b.add(slab, x, mid, face, width, h - 2.184, 0.213, deep);
      b.add(slab, x, mid, face + s * 0.103, width * 0.756, h - 2.344, 0.073, obsidian);
      const glyphs = max(1, floor((h - 2.735) / 1.213));
      for (let j = 0; j < glyphs; j++) {
        const cy = mid + (j - (glyphs - 1) * 0.5) * 1.136;
        mark(lit, x, cy, face + s * 0.158, min(0.759, 0.39 * w), style + j, j % 2 ? jade : glow);
      }

      // Gilt saddles clamp the split monoliths. Insets on their inner
      // faces keep the sighting lines legible from beneath the arch.
      if (style && h > 4.632) {
        const sx = x + s * w * 0.49;
        const H = h - 2.658;
        b.add(slab, sx, mid, z, 0.159, H, d * 0.343, slate, 7);
        b.add(slab, sx + s * 0.076, mid, z, 0.093, H * 0.886, d * 0.204, deep);
        for (const dir of sides) {
          const shift = d * dir * 0.156;
          b.box(sx + s * 0.075, mid, z + shift, 0.062, H * 0.913, 0.044, bronze);
          b.box(sx + s * 0.085, mid + dir * H * 0.462, z, 0.084, 0.087, d * 0.388, gilt);
        }
        b.add(prism, sx + s * 0.135, mid, z, 0.162, 0.917, 0.396, bronze);
        b.add(prism, sx + s * 0.219, mid, z, 0.137, 0.732, 0.31, brass);
        diamond(lit, sx + s * 0.29, mid, z, 0.126, 0.52, 0.187, jade);
        for (const side of sides) {
          const zFace = face + s * 0.033;
          const cx = x + w * side * 0.319;
          for (let j = 0; j < 4; j++) {
            b.box(cx, 1.812 + j * 0.126, zFace, 0.184, 0.044, 0.25, j % 2 ? gilt : bronze);
          }
        }
        for (let i = 0; i < glyphs - 1; i++) {
          const cy = mid + (i + 0.5 - (glyphs - 1) * 0.5) * 1.136;
          diamond(b, x, cy, face + s * 0.161, 0.062, 0.078, 0.045, brass);
          for (const dir of sides)
            b.box(x + dir * 0.148, cy, face + s * 0.158, 0.128, 0.037, 0.042, bronze);
        }
      }
      if (h > 5) {
        diamond(b, x, h - 0.991, face + s * 0.16, 0.418, 0.607, 0.136, bronze);
        diamond(b, x, h - 0.991, face + s * 0.213, 0.328, 0.483, 0.156, gilt);
        diamond(lit, x, h - 0.991, face + s * 0.325, 0.211, 0.341, 0.119, jade);
      }
    }
  }
  function arch(x, z, y, r, thickness, depth, count, gaps) {
    const step = PI / count;
    for (let i = 0; i < count; i++) {
      if (gaps.includes(i)) continue;
      const a = (i + 0.5) * step - PI / 2,
        dx = sin(a),
        dy = cos(a);
      const px = x + r * dx,
        py = y + r * dy;
      const width = r * 2 * Math.tan(step / 2);
      const key = i === (count - 1) / 2;
      const size = thickness * (key ? 1.39 : 1);
      const crumbled = gaps.includes(i - 1) || gaps.includes(i + 1);
      b.add(wedge, px, py, z, width * 0.988, size, depth, key ? deep : tint(), 7, -a);
      for (const side of sides) {
        const front = z + side * depth * 0.5;
        for (const sign of sides) {
          const off = sign * size * 0.349;
          b.box(
            px + off * dx,
            py + off * dy,
            front,
            width * (1 + off / r),
            0.116,
            0.165,
            sign < 0 ? bronze : deep,
            0,
            -a,
          );
          b.box(
            px + off * dx,
            py + off * dy,
            front + side * 0.084,
            width * 0.842,
            0.045,
            0.049,
            gilt,
            0,
            -a,
          );
        }
        if (key) {
          b.add(prism, px, py, front, 0.64, size * 0.52, 0.248, gilt, 0, -a);
          b.add(prism, px, py, front + side * 0.157, 0.419, size * 0.339, 0.148, obsidian, 0, -a);
          diamond(lit, px, py, front + side * 0.259, 0.229, size * 0.199, 0.111, glow);
        } else if (r > 5) {
          b.add(slab, px, py, front, width * 0.571, 0.976, 0.212, slate, 0, -a);
          mark(lit, px, py, front + side * 0.122, 0.689, i, jade, -a);
        } else b.add(prism, px, py, front, 0.183, 0.249, 0.121, gilt, 0, -a);

        // Projecting tooth and gilded grooves on the inward soffit.
        const under = -size * 0.504;
        b.box(
          px + under * dx,
          py + under * dy,
          z + side * depth * 0.313,
          width * 0.814,
          0.089,
          0.114,
          bronze,
          0,
          -a,
        );
        b.add(
          prism,
          px + under * dx,
          py + under * dy,
          z + side * depth * 0.146,
          0.183,
          0.106,
          0.198,
          gilt,
          0,
          -a,
        );
        if ((crumbled || rng() < 0.137) && side === 1)
          ivy(px, py + 0.386 * size, front + 0.073, width * 0.853, 0.934 + 2.263 * rng());
      }
      if (rng() < 0.21 || crumbled)
        b.add(
          chip,
          px + dx * 0.47 * size,
          py + dy * 0.47 * size,
          z,
          width * 0.481,
          0.284,
          depth * 0.515,
          0x718732,
          0,
          -a,
        );
    }
  }
  for (const s of sides) {
    const x = s * span;
    pillar(x, 0, zenith, 2.306, 3.024, s < 0 ? 2 : 1);
    for (const j of sides) {
      b.add(slab, x + s * 1.288, 2.284, j * 0.719, 0.939, 4.863, 1.407, slate, 7, -s * 0.119);
      b.add(slab, x + s * 1.09, 4.638, j * 0.719, 1.05, 0.291, 1.515, ash, 7);
    }
    bind(x + s * 1.27, 0, 0.876, 2.657, 0, 4.72);
    ivy(x, zenith + 0.145, 1.874, 2.427, s === 1 ? 2.879 : 4.411);
    ivy(x - 0.52, zenith, -1.863, 1.789, 3.148, -1);
    const high = s === 1 ? 11.554 : 7.465;
    pillar(s * 15.984, -0.778, high, 2.343, 2.623, s === 1 ? 2 : 0);
    arch(s * 11.551, -0.589, 6.277, 4.456, 1.407, 1.841, 11, s === 1 ? [3, 4] : [4, 5, 6, 7]);
    ivy(s * 15.984, high - 0.228, 0.793, 1.931, 3.035);
    // Angle the lower ring of the colonnade around an open courtyard.
    for (const [u, v, h, w] of [
      [11, 11, 5.577, 1.761],
      [8.18, 22.381, 4.081, 1.452],
      [13.7, -11.21, 6.89, 2.218],
      [5.98, -19.3, 4.11, 1.644],
    ]) {
      const intact = rng() > 0.408;
      const rise = intact ? h : h * 0.577;
      pillar(s * u, v, rise, w, w * 1.067, intact ? 3 : 0);
      if (intact) {
        b.add(prism, s * u, h + 0.763, v, 0.465, 1.082, 0.465, slate);
        b.add(slab, s * u, h + 0.17, v, w * 0.754, 0.19, w * 0.794, deep, 7);
        b.add(slab, s * u, h + 0.35, v, w * 0.48, 0.18, w * 0.48, bronze);
        for (const face of sides) {
          diamond(b, s * u, h + 0.769, v + face * 0.342, 0.207, 0.667, 0.234, gilt);
          diamond(lit, s * u, h + 0.769, v + face * 0.466, 0.121, 0.407, 0.153, glow);
        }
        b.add(prism, s * u, h + 1.299, v, 0.219, 0.57, 0.219, gilt);
        ivy(u * s + 0.224, h + 0.138, v + 0.68 * w, w * 0.836, 1.496);
      }
    }
  }
  arch(0, 0, zenith, span, 2.229, 2.714, 19, [12, 13]);
  // Remains of a second turn, with one standing spire over the hillside.
  pillar(-21.329, -8.693, 12.348, 2.408, 2.324, 3);
  b.add(prism, -21.329, 13.16, -8.693, 0.754, 2.299, 0.754, deep);
  b.add(prism, -21.329, 14.462, -8.693, 0.423, 1.437, 0.423, bronze);
  pillar(20.291, -6.819, 3.544, 2.405, 2.811, 0);
  // Pieces split off the sill into the grass. They stop short of both
  // entrances to the calendar and leave the meridian passable on a horse.
  for (const side of sides) {
    for (const z of [-1.89, 1.895]) {
      for (let j = 0; j < 8; j++) {
        const w = 0.12 + 0.322 * rng();
        const x = side * (6.139 + 2.046 * rng());
        b.add(chip, x, 0.268 * w, z + 0.476 * (rng() - 0.5), w, 0.743 * w, w * 0.81, tint(), 7, 0.217);
        if (j % 2 === 0) leaf.add(gem, x, 0.499 * w, z + 0.19 * (rng() - 0.5), w, 0.72 * w, w, 0x67892d);
      }
    }
  }
  for (let i = 0; i < 62; i++) {
    const a = rng() * tau,
      r = 13.9 + 13.5 * rng();
    const x = r * sin(a),
      z = r * cos(a);
    if (abs(x) < 3.89) continue;
    const w = 0.631 + rng() ** 3 * 1.832;
    const h = 0.317 + w * rng() * 0.437;
    b.add(fracture, x, h * 0.186, z, w * 1.26, h, w, tint(), 7, rng() * 0.434, rng() * tau, 0.101);
    if (h > 0.81) colliders.rock(X + x, Z + z, w * 0.624, h * 0.629);
    else if (i % 2) leaf.add(chip, x, 0.318 * h, z, w * 0.716, 0.257, w * 0.649, 0x5b862d);
  }
}

// Brass meridian lines and a broken calendar under the player's feet.
function pavement(b, lit, rng) {
  const disc = new T.CylinderGeometry(1, 1, 1, 64);
  for (let j = -8; j <= 12; j++) {
    const z = j * 2.038;
    if (abs(z) < 9) continue;
    for (let i = -1; i <= 1; i++) {
      if (i && rng() < 0.25) continue;
      b.add(
        slab,
        i * 1.529,
        -0.106,
        z,
        1.522,
        0.285,
        2.002,
        palette[floor(5 * rng())],
        7,
        0,
        (rng() - 0.5) * 0.047,
      );
    }
    for (const s of sides) {
      b.box(s * 0.584, 0.044, z, 0.079, 0.019, 1.73, bronze);
      b.box(s * 0.584, 0.058, z, 0.043, 0.019, 1.003, 0x80afa8);
    }
  }
  b.add(disc, 0, -0.089, 0, 8.19, 0.245, 8.19, slate, 7);
  b.add(disc, 0, 0.016, 0, 5.742, 0.054, 5.742, deep);
  for (const [r, w, c] of [
    [8.143, 0.069, bronze],
    [6.65, 0.048, deep],
    [5.743, 0.073, gilt],
    [5.513, 0.033, brass],
    [3.81, 0.041, bronze],
    [1.3, 0.067, bronze],
  ]) {
    const torus = new T.TorusGeometry(r, w, 6, 96);
    b.add(torus, 0, 0.048, 0, 1, 1, 0.5, c, 0, 0, 0, PI / 2);
  }
  for (let i = 0; i < 40; i++) {
    const a = (i * tau) / 40;
    if (rng() > 0.287)
      b.at(0, 0, 0, a, () =>
        b.add(slab, 0, -0.19, 9.041, 1.264, 0.494, 1.563, ash, 7, 0, (rng() - 0.5) * 0.083),
      );
    b.at(0, 0, 0, a, () => {
      b.add(slab, 0, 0.027, 7.431, 1.112, 0.061, 1.202, i % 5 === 0 ? deep : ash, 7);
      b.box(0, 0.064, 6.196, 0.06, 0.019, i % 5 === 0 ? 0.691 : 0.302, i % 5 === 0 ? gilt : bronze);
      if (i % 5 !== 0) b.box(0, 0.052, 5.221, 0.053, 0.016, 0.316, brass);
    });
    if (i % 5) continue;
    b.at(0, 0, 0, a, () => {
      const tall = i % 10 === 0;
      const len = tall ? 2.115 : 1.484,
        at = tall ? 3.052 : 2.411;
      b.add(prism, 0, 0.039, at, 0.702, 0.066, len, gilt);
      b.add(prism, 0, 0.052, at, 0.586, 0.064, len * 0.903, obsidian);
    });
    lit.at(0, 0, 0, a, () => {
      lit.add(prism, 0, 0.078, 7.431, 0.329, 0.018, 0.469, glow);
      lit.add(
        prism,
        0,
        0.111,
        i % 10 === 0 ? 3.052 : 2.411,
        0.214,
        0.036,
        i % 10 === 0 ? 1.708 : 1.204,
        jade,
      );
    });
  }
  // Incised markers for the eight bearings. The inner disk is
  // deliberately worn clear where the shaft strikes the calendar.
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) * tau) / 16;
    b.at(0, 0, 0, a, () => {
      for (const dir of sides) {
        b.box(dir * 0.179, 0.063, 4.426, 0.029, 0.019, 0.653, bronze, 0, -dir * 0.492);
        b.box(dir * 0.179, 0.062, 4.977, 0.032, 0.019, 0.647, bronze, 0, dir * 0.492);
      }
      b.box(0, 0.064, 4.676, 0.256, 0.018, 0.264, i % 2 === 0 ? brass : slate, 0, PI / 4);
      b.box(0, 0.079, 4.676, 0.163, 0.018, 0.163, deep, 0, PI / 4);
      b.box(0, 0.077, 3.909, 0.04, 0.02, 0.132, gilt);
    });
    lit.at(0, 0, 0, a, () => {
      lit.add(prism, 0, 0.091, 4.676, 0.08, 0.027, 0.08, glow);
    });
  }
  for (const radius of [1.177, 5.38, 6.75])
    lit.add(new T.TorusGeometry(radius, 0.043, 4, 96), 0, 0.071, 0, 1, 1, 0.51, jade, 0, 0, 0, PI / 2);
  for (let i = 0; i < 8; i++)
    b.at(0, 0, 0, (tau * i) / 8, () => b.add(prism, 0, 0.059, 0.486, 0.159, 0.041, 0.494, brass));
}

function attach(parent, batch, material, shadow = true) {
  const mesh = batch.mesh(material);
  mesh.castShadow = mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}

// The dial opens in sequence. A narrow shaft finds the pole star first,
// then a ripple of light travels to the fragments of the outer calendar.
function atmosphere(root, rng) {
  const count = 780,
    particles = new T.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < positions.length; i++) positions[i] = rng();
  particles.setAttribute('position', new T.BufferAttribute(positions, 3));
  const uniforms = {
    clock: { value: 0 },
    wake: { value: 0 },
    pulse: { value: 0 },
    gust: { value: 0 },
    pixels: { value: 450 },
  };
  const sparks = new T.Points(
    particles,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      uniform float clock,wake,pulse,gust,pixels;
      varying vec3 v;
      void main(){
        float seed=position.x*6.283;
        float a=seed+clock*(.16+.306*position.z);
        float h=fract(position.y+clock*(.074+.083*position.x));
        float flick=pow(.5+.5*cos(clock*(3.7+position.z)+seed*7.),4.);
        float r=.64+position.z*12.;
        float y=h*(9.+4.*position.z);
        if(position.z<.31){
          r=.342+position.z*5.+h*.882;
          y=8.6*h;
          a+=.91*clock;
        }
        vec3 p=vec3(cos(a)*r,y,sin(a)*r);
        p.x+=sin(a*4.+clock)*(.19+.54*gust);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        float k=smoothstep(.06,.23,h)*(1.-smoothstep(.71,.991,h));
        float brightness=(.09+.773*wake+.23*pulse)*(.23+.821*flick);
        float size=(.029+.138*flick)*pixels*projectionMatrix[1][1]/max(-eye.z,1.);
        float visibility=smoothstep(.47,2.66,size)*smoothstep(.83,2.42,-eye.z);
        v=vec3(visibility*k*brightness,position.z,flick);
        gl_PointSize=clamp(size,1.,19.);
        gl_Position=projectionMatrix*eye;
      }
    `,
      fragmentShader: `
      varying vec3 v;
      void main(){
        vec2 p=abs(gl_PointCoord*2.-1.);
        float d=length(p);
        float star=min(p.x,p.y)*(3.69+8.51*d)+d;
        float mark=1.-smoothstep(.05,1.,star);
        float flare=1.-smoothstep(.001,.81,d);
        vec3 col=v.y>.756?vec3(1.,.83,.265):vec3(.37,1.,.962);
        gl_FragColor=vec4(col,v.x*(mark+flare*.886));
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  const viewport = new T.Vector2();
  sparks.onBeforeRender = (renderer) => {
    uniforms.pixels.value = renderer.getDrawingBufferSize(viewport).y * 0.5;
  };
  particles.boundingSphere = new T.Sphere(new T.Vector3(0, 6, 0), 16);
  sparks.renderOrder = 7;
  root.add(sparks);

  const shaft = new T.Mesh(
    new T.CylinderGeometry(0.15, 1.331, 8.959, 42, 1, true),
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec2 tex;
      void main(){
        tex=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
      fragmentShader: `
      varying vec2 tex;
      uniform float wake,clock,pulse;
      void main(){
        float a=tex.x*6.283;
        float ray=pow(1.-abs(cos(a*8.+clock*.31+.674*tex.y)),12.);
        float mist=.055+.121*ray+.06*pow(1.-tex.y,5.);
        float light=smoothstep(.08,.87,wake)*(.58+.483*pulse);
        gl_FragColor=vec4(.21,.96,.912,mist*light);
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  shaft.position.y = 4.492;
  shaft.renderOrder = 4;
  shaft.material.forceSinglePass = true;
  root.add(shaft);
  const wave = new T.Mesh(
    new T.RingGeometry(0.868, 1, 96),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying float r;
      void main(){
        r=length(position.xy);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
      fragmentShader: `
      varying float r;
      uniform float wake,pulse;
      void main(){
        float light=pow(smoothstep(.871,.988,r),3.)*(1.-smoothstep(.984,1.,r));
        gl_FragColor=vec4(.13,.95,1.,light*wake*pulse);
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  wave.rotation.x = -PI / 2;
  wave.position.y = 0.173;
  root.add(wave);

  // Soft falloff sprites sit behind the crystal and lamp caps.
  const data = new Uint8Array(96 * 96 * 4);
  for (let j = 0; j < 96; j++)
    for (let i = 0; i < 96; i++) {
      const d = hypot(i - 47.5, j - 47.5) / 47.5,
        alpha = max(0, 1 - d) ** 2;
      data.set([255, 255, 255, alpha * 255], (j * 96 + i) * 4);
    }
  const haloMap = new T.DataTexture(data, 96, 96);
  haloMap.magFilter = T.LinearFilter;
  haloMap.needsUpdate = true;
  function halo(color, w, h, x, y, z) {
    const m = new T.SpriteMaterial({
      color,
      map: haloMap,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
    const sprite = new T.Sprite(m);
    sprite.position.set(x, y, z);
    sprite.scale.set(w, h, 1);
    root.add(sprite);
    return sprite;
  }
  const aura = halo(0x32ffe6, 13.4, 12.711, 0, zenith, 0);
  const gleam = halo(0x42edff, 15.13, 1.521, 0, zenith, 0);
  const foot = halo(0x1affde, 7.29, 3.16, 0, 0.29, 0);
  let cycle = 1,
    opened = false;
  return (dt, t, gust, wake, range) => {
    if (range < 8.31 && !opened) {
      cycle = 0;
      opened = true;
    }
    if (range > 12.75) opened = false;
    cycle = min(1, cycle + dt * 0.414);
    const pulse = sin(cycle * PI);
    uniforms.wake.value = wake;
    uniforms.pulse.value = pulse;
    uniforms.clock.value = t;
    uniforms.gust.value = gust;
    sparks.visible = range < 83;
    shaft.visible = wake > 0.131;
    wave.visible = cycle < 1;
    wave.scale.setScalar(0.52 + cycle * 10.63);
    aura.position.y = gleam.position.y = zenith + 0.134 * sin(t * 1.43) + 0.539 * wake;
    aura.material.opacity = 0.427 + 0.437 * wake + 0.298 * pulse;
    gleam.material.opacity = 0.514 + 0.367 * wake;
    foot.material.opacity = 0.91 * wake + 0.33 * pulse;
  };
}

function crystal() {
  const pos = [],
    rgb = [],
    geometry = new T.BufferGeometry();
  const tiers = [
    [0.024, -2.467],
    [1.029, -0.542],
    [1.162, 0.008],
    [0.834, 1.307],
    [0.014, 2.417],
  ];
  const lacquers = [0x05798c, 0x5afdd8, 0x12b0c4, 0x56ecdc, 0x28a4b1, 0x53fbeb, 0x38acc5, 0x22f5dc];
  function vertex(i, j, lit) {
    const [radius, y] = tiers[j];
    const a = (i * PI) / 4;
    const c = new T.Color(lit ? 0x87fff0 : lacquers[i % 8]);
    c.multiplyScalar([0.467, 0.847, 1.179, 0.977, 0.63][j]);
    pos.push(radius * sin(a), y, radius * cos(a));
    rgb.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 4; j++) {
      const lit = (i + j * 2) % 5 === 1;
      vertex(i, j, lit);
      vertex(i + 1, j, lit);
      vertex(i + 1, j + 1, lit);
      vertex(i, j, !lit && i % 2 === 0);
      vertex(i + 1, j + 1, false);
      vertex(i, j + 1, false);
    }
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  return geometry;
}

function orrery(root, solid, fire, rng) {
  const axis = new T.Group();
  root.add(axis);
  const circles = [];
  for (let i = 0; i < 3; i++) {
    const r = [4.855, 4.147, 3.347][i];
    const b = new Batch(),
      sparks = new Batch();
    const radius = i === 0 ? 0.164 : 0.114;
    b.add(new T.TorusGeometry(r, radius, 8, 96), 0, 0, 0, 1, 1, 1, i === 1 ? bronze : gilt);
    b.add(new T.TorusGeometry(r - 0.215, 0.038, 5, 92), 0, 0, 0, 1, 1, 1, brass);
    const ticks = i === 0 ? 72 : 36;
    for (let j = 0; j < ticks; j++) {
      const a = (j * tau) / ticks;
      const major = j % (ticks / 4) === 0;
      const x = sin(a) * r,
        y = cos(a) * r;
      if (major) {
        b.add(prism, x, y, 0, 0.367, 0.887, 0.303, deep, 0, -a);
        for (const s of sides) {
          b.add(prism, x, y, s * 0.23, 0.284, 0.624, 0.173, gilt, 0, -a);
          sparks.add(prism, x, y, s * 0.377, 0.146, 0.318, 0.091, glow, 0, -a);
        }
      } else if (j % 3 === 0) {
        b.add(gem, x, y, 0, 0.219, 0.219, 0.219, bronze);
        sparks.add(gem, x, y, 0, 0.146, 0.296, 0.143, jade, 0, -a);
      } else b.box(x, y, 0, 0.047, 0.498, 0.054, brass, 0, -a);
    }
    const frame = new T.Group();
    axis.add(frame);
    attach(frame, b, solid);
    attach(frame, sparks, fire, false);
    circles.push(frame);
  }
  const core = new Batch(),
    flame = new Batch();
  for (const side of sides) flame.add(prism, 0, side * 2.553, 0, 0.107, 0.324, 0.107, glow);
  for (let i = 0; i < 4; i++)
    core.at(0, 0, 0, (i * PI) / 2, () => {
      for (const s of sides) line(core, 1.224, 0, 0, 0, s * 2.392, 0.145, 0.113, gilt);
      core.add(prism, 1.172, 0, 0, 0.256, 0.701, 0.172, bronze);
    });
  const coreFrame = new T.Group();
  axis.add(coreFrame);
  attach(coreFrame, core, solid);
  attach(coreFrame, flame, fire, false);
  coreFrame.add(new T.Mesh(crystal(), fire));
  const drift = new T.InstancedMesh(chip, cel(new T.MeshLambertMaterial()), 38);
  drift.castShadow = true;
  const tmp = new T.Object3D(),
    rocks = [];
  for (let i = 0; i < drift.count; i++) {
    const a = rng() * tau;
    const size = 0.079 + 0.51 * rng() ** 3;
    rocks.push({ a, size, r: 5.015 + rng() * 0.734, z: (rng() - 0.5) * 4.117, b: rng() * tau });
    drift.setColorAt(i, new T.Color(i % 7 === 0 ? gilt : palette[i % palette.length]));
  }
  drift.boundingSphere = new T.Sphere(new T.Vector3(), 8);
  axis.add(drift);
  let sweep = 0;
  return (dt, t, wake) => {
    sweep += dt * (0.055 + 0.291 * wake);
    axis.position.y = zenith + 0.134 * sin(t * 1.43) + 0.539 * wake;
    circles[0].rotation.set(0.131 * cos(sweep), 0.117 * sin(sweep * 0.734), sweep * 0.847);
    circles[1].rotation.set(0.311 + 1.616 * sweep, 0.701 + sin(sweep), -0.656 + sweep);
    circles[2].rotation.set(0.962 + 0.291 * sin(sweep), -0.446 - sweep * 1.337, sweep);
    coreFrame.rotation.y = -2.4 * sweep;
    rocks.forEach(({ a, r, z, b, size }, i) => {
      const phi = a + 0.067 * sin(t * 0.73 + b) + sweep * 0.31;
      // Round the lowest orbit up above the saddle and rider.
      const vertical = r * sin(phi);
      tmp.position.set(
        r * cos(phi),
        vertical + 0.593 * smooth(4.6, 5.74, -vertical),
        z + 0.527 * sin(phi * 4 + t * 0.57),
      );
      tmp.rotation.set(a + t * 0.138, b - sweep, a + b + sin(t * 0.451));
      tmp.scale.set(size, size * 1.373, size * 0.79);
      tmp.updateMatrix();
      drift.setMatrixAt(i, tmp.matrix);
    });
    drift.instanceMatrix.needsUpdate = true;
  };
}

export function sanctuary(scene, height, colliders, shared, atlas, regions) {
  const root = new T.Group();
  root.name = 'Observatory';
  root.position.set(X, height(X, Z), Z);
  root.visible = false;
  scene.add(root);
  const rng = randomStream(5817);
  const b = new Scenery(),
    lit = new Scenery(),
    leaves = new Scenery();
  masonry(b, lit, leaves, rng, colliders);
  pavement(b, lit, rng);
  const masonryMat = cel(new T.MeshLambertMaterial({ map: atlas, vertexColors: true }));
  const solid = cel(new T.MeshLambertMaterial({ vertexColors: true }));
  const fire = new T.MeshBasicMaterial({ vertexColors: true });
  cloudLight(masonryMat, shared);
  const stone = b.stream(regions, root, masonryMat, {
    x: X,
    z: Z,
    full: 624,
    fade: 150,
    shadow: 61,
    extras: root,
  });
  const lettering = fire.clone();
  lettering.color = fire.color;
  leaves.stream(regions, root, cel(new T.MeshLambertMaterial({ vertexColors: true })), {
    x: X,
    z: Z,
    full: 204,
    fade: 55,
  });
  lit.stream(regions, root, lettering, { x: X, z: Z, full: 361, fade: 70, shadow: 0 });
  const celestial = orrery(root, solid, fire, rng);
  const light = atmosphere(root, rng);
  fadeGroup(root, stone);
  let wake = 0;
  return (p, dt, time, gust = shared?.gust?.value || 0) => {
    const range = hypot(X - p.x, Z - p.z);
    root.visible = stone.value > 0;
    if (!root.visible) return;
    const awake = p.combat?.cleared && !p.combat.replay;
    const power = awake ? 1 : p.combat?.active ? 0.31 : 0.09;
    wake += (power * (1 - smooth(10, 48, range)) - wake) * (1 - Math.exp(-dt * 2.56));
    fire.color.setScalar(0.618 + wake * (0.927 + 0.121 * sin(time * 3.29)));
    celestial(dt, time, wake);
    light(dt, time, gust, wake, range);
  };
}
