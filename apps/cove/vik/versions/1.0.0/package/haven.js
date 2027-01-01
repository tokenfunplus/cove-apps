import { havenPlots } from './cabin-layout.js';
import { createSkiff } from './skiff.js';
import * as T from './three.js';
import { fadeGroup } from './regions.js';
import { Scenery } from './scenery.js';
import { Batch } from './village.js';
import { randomStream } from './valley.js';
import { cel } from './cel.js';
import { lake } from './hinterland.js';

const { sin, cos, abs, hypot, PI, min, max, floor } = Math;
const tau = PI * 2,
  sides = [-1, 1];
const tar = 0x39232a,
  wood = 0x925134,
  oak = 0xbd774a,
  iron = 0x293138,
  gold = 0xe6a444,
  bone = 0xffe5b8,
  red = 0xb8382e,
  sea = 0x1c646d,
  grain = 5,
  post = 6,
  stone = 7;
const cylinder = new T.CylinderGeometry(1, 1, 1, 10),
  cap = new T.CylinderGeometry(0.28, 1, 1, 8);
const rim = new T.TorusGeometry(1, 0.077, 5, 16);
const bud = new T.IcosahedronGeometry(1),
  leaf = new T.OctahedronGeometry();
const urn = new T.CylinderGeometry(0.86, 1, 1, 12);
const pick = (arr, r) => arr[floor(r() * arr.length)];
const local = (b, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(b.origin);
const light = (tint, q) => new T.Color(tint).multiplyScalar(q);
function hoop(b, x, y, z, r, c, rx = PI / 2) {
  b.add(rim, x, y, z, r, r, r, c, 0, 0, 0, rx);
}
function radial(b, x, y, z, width, h, tint) {
  b.add(cylinder, x, y, z, width, h, width, tint, post);
}

function lamp({ b, glass, lights }, x, y, z, drop, r = 0.193) {
  const mid = y - drop;
  radial(b, x, mid + drop * 0.5, z, 0.019, drop, iron);
  hoop(b, x, mid + 1.54 * r, z, r * 0.38, gold, 0);
  b.add(cap, x, mid + r * 0.998, z, r * 1.34, r * 0.67, r * 1.34, sea);
  b.add(cap, x, mid - r * 0.987, z, r * 1.1, r * 0.653, r * 1.1, gold, 0, PI);
  for (const s of sides) {
    radial(b, x, mid + s * 0.691 * r, z, r * 0.98, r * 0.163, gold);
    for (const t of sides)
      b.beam(
        [x + s * r * 0.61, mid - 0.72 * r, z + t * r * 0.61],
        [x + s * r * 0.61, mid + 0.72 * r, z + t * r * 0.61],
        0.021,
        0.019,
        tar,
      );
  }
  b.add(leaf, x, mid - 1.572 * r, z, 0.047, 0.116, 0.047, gold);
  const at = local(b, x, mid, z);
  lights.push(at);
  glass.add(cylinder, at.x, at.y, at.z, r * 0.85, r * 1.4, r * 0.85, 0x85fff1);
}

function barrel(b, x, y, z, r = 0.354) {
  const h = 2.39 * r;
  for (const s of sides) {
    b.add(urn, x, y + h * (0.5 + s * 0.25), z, r, h * 0.5, r, oak, post, s === 1 ? 0 : PI);
    for (const t of [0.254, 0.434]) hoop(b, x, y + h * (0.5 + s * t), z, r * (1.016 - 0.233 * t), iron);
  }
  radial(b, x, y + h, z, r * 0.815, 0.035, wood);
}

function creel(b, x, y, z, r) {
  const twine = 0xe5bd7c;
  for (let i = 0; i < 8; i++) {
    hoop(
      b,
      x,
      y + r * (0.069 + 0.161 * i),
      z,
      r * (0.91 + 0.11 * sin(i * 0.485) - 0.42 * (i / 7) ** 4),
      i % 2 ? twine : oak,
    );
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    const v = (d, h) => [x + r * d * cos(a), y + r * h, z + r * d * sin(a)];
    b.beam(v(0.91, 0.067), v(0.98, 0.87), 0.025, 0.026, wood);
    b.beam(v(0.98, 0.87), v(0.477, 1.228), 0.025, 0.026, wood);
  }
}

function windowBay(b, x, y, z, w, h, trim) {
  b.box(x, y, z, w + 0.192, h + 0.186, 0.105, tar);
  b.box(x, y, z + 0.069, w, h, 0.074, bone, 5);
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 2; k++) {
      const u = x + (j - 0.5) * w * 0.47,
        v = y + (k - 0.5) * h * 0.462;
      b.box(u, v, z + 0.116, w * 0.428, h * 0.422, 0.037, k ? 0x94c3dc : 0x39536a, 8);
      b.box(u - 0.083 * w, v + 0.13 * h, z + 0.137, 0.264 * w, 0.026, 0.012, 0xb8e3dd, 0, 0.485);
    }
  for (const s of sides) {
    b.box(x, y + s * (h * 0.5 + 0.067), z + 0.115, w + 0.31, 0.139, 0.26, trim, grain);
    b.box(x + s * (w * 0.5 + 0.034), y, z + 0.085, 0.111, h + 0.135, 0.162, trim, post);
    if (h > 0.9) {
      b.box(x + s * w * 0.792, y, z + 0.067, w * 0.343, h, 0.117, sea, post);
      for (const t of sides)
        b.box(x + s * w * 0.792, y + t * h * 0.328, z + 0.138, w * 0.369, 0.091, 0.056, gold, 5);
    }
  }
}

function rose(b, x, y, z, r) {
  b.add(cylinder, x, y, z, r, 0.093, r, sea, 0, 0, 0, PI / 2);
  hoop(b, x, y, z + 0.056, r, gold, 0);
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    b.add(
      leaf,
      x + 0.493 * r * sin(a),
      y + 0.493 * r * cos(a),
      z + 0.089,
      0.116 * r,
      0.36 * r,
      0.055,
      i % 2 ? gold : bone,
      0,
      -a,
    );
  }
  b.add(bud, x, y, z + 0.099, 0.117, 0.109, 0.074, red);
}

function threshold(ctx, x, z, accent, trim) {
  const { b } = ctx;
  b.box(x, 1.419, z, 1.527, 2.427, 0.139, tar);
  for (let j = 0; j < 7; j++)
    b.box(
      x + (j - 3) * 0.18,
      1.392,
      z + 0.08,
      0.178,
      2.182,
      0.092,
      light(accent, 0.92 + (j % 3) * 0.065),
      post,
    );
  for (const s of sides) {
    b.box(x + s * 0.719, 1.438, z + 0.126, 0.183, 2.42, 0.2, trim, post);
    b.box(x, 1.373 + s * 0.744, z + 0.141, 1.25, 0.149, 0.072, wood, grain);
    b.box(x - 0.323, 1.373 + s * 0.744, z + 0.196, 0.673, 0.058, 0.032, iron);
    b.box(x, 1.373 + s * 0.744, z + 0.211, 0.052, 0.102, 0.047, gold, 0, PI / 4);
  }
  b.ball(x + 0.474, 1.316, z + 0.17, 0.068, 0.068, 0.074, gold);
  b.box(x, 2.65, z + 0.132, 1.803, 0.202, 0.228, trim, 5);
  for (let i = 0; i < 2; i++)
    b.box(
      x,
      0.077 + i * 0.145,
      z + 0.611 - i * 0.195,
      2.229 - i * 0.239,
      0.162,
      1.053 - i * 0.334,
      0xc6b3a3,
      stone,
    );
  for (const s of sides) {
    b.beam([x + s * 1.108, 2.696, z + 0.31], [x, 3.215, z + 0.31], 0.809, 0.094, tar);
    b.beam([x + s * 1.108, 2.706, z + 0.73], [x, 3.235, z + 0.73], 0.087, 0.127, gold);
  }
  lamp(ctx, x, 3.12, z + 0.479, 0.349, 0.125);
}

// Lapped roof boards follow a rising curve. Exposed birch fascia and
// crossed, carved ridge ends frame the turf above the wooden deck.
function roof(ctx, w, d, h, rise, skin, sod) {
  const { b, rng } = ctx;
  const lift = (t) => h + rise * (1 - t * 0.81 - t * t * 0.19);
  const rw = w + 0.643,
    depth = d + 0.704;
  for (const s of sides) {
    const v = (t, z, up = 0) => [s * t * rw, lift(t) + up, z];
    for (let j = 0; j < 7; j++) {
      const u = j / 7,
        t = (j + 1) / 7;
      b.beam(v(u, 0), v(t, 0), depth * 2, 0.255, tar);
      b.beam(
        v(u, 0, 0.178),
        v(t + 0.011, 0, 0.178),
        depth * 2 + 0.046,
        0.182,
        light(skin, (sod ? 1.05 : 1.58) * (0.829 + 0.385 * rng())),
      );
      if (!sod) {
        const a = v(u, 0),
          c = v(t, 0);
        b.at(0.5 * (a[0] + c[0]), 0.5 * (a[1] + c[1]) + 0.31, 0, (s * PI) / 2, () => {
          for (let k = -2; k <= 2; k++) {
            b.box(
              k * depth * 0.4,
              0,
              0,
              depth * 0.399,
              0.052,
              hypot(c[0] - a[0], c[1] - a[1]) + 0.052,
              light(skin, 2.35 + 0.48 * rng()),
              3,
              0,
              0,
              Math.atan2(a[1] - c[1], abs(a[0] - c[0])),
            );
          }
        });
      }
      for (const sign of sides) {
        const z = sign * (depth + 0.09);
        b.beam(v(u, z, 0.108), v(t + 0.016, z, 0.108), 0.231, 0.333, wood);
        b.beam(v(u, z + sign * 0.123, 0.112), v(t + 0.011, z + sign * 0.123, 0.112), 0.048, 0.118, bone);
        b.add(bud, ...v(t, z + sign * 0.165, 0.12), 0.042, 0.042, 0.04, gold);
      }
    }
    for (let j = 0; j < 15; j++) {
      const z = (j / 14 - 0.5) * depth * 1.95;
      for (let k = 0; k < 3; k++)
        b.beam(v(k / 3, z, 0.287), v((k + 1) / 3, z, 0.288), 0.079, 0.071, light(skin, 0.707));
    }
    b.box(s * rw, lift(1), 0, 0.185, 0.286, depth * 2 + 0.194, wood, post);
    b.box(s * (rw + 0.083), lift(1) + 0.091, 0, 0.057, 0.087, depth * 2 + 0.195, gold, post);
    for (let i = -5; i <= 5; i++) {
      const z = (i * depth) / 5.73;
      b.beam([s * (rw - 0.67), h - 0.482, z], [s * (rw - 0.047), h - 0.049, z], 0.129, 0.124, wood);
      b.add(bud, s * (rw + 0.115), h - 0.025, z, 0.043, 0.056, 0.056, bone);
    }
    for (const sign of sides) {
      const z = sign * (depth + 0.087),
        y = h + rise;
      b.beam(v(0.112, z, 0.094), [-s * 0.561, y + 0.762, z], 0.23, 0.216, tar);
      b.beam([-s * 0.562, y + 0.761, z], [-s * 0.664, y + 0.975, z], 0.212, 0.216, gold);
      b.add(bud, -s * 0.609, y + 0.929, z, 0.093, 0.152, 0.126, bone);
      b.beam(v(0.965, z, 0.216), v(1.064, z, 0.627), 0.158, 0.145, gold);
    }
    if (sod)
      for (let j = 0; j < 308; j++) {
        const t = rng(),
          z = depth * (rng() * 2 - 1);
        const c = pick([0x8a9931, 0x8b9c35, 0xb5b54b, 0xadb333, 0x6d852b, 0xc5bf61], rng);
        b.add(
          bud,
          ...v(t, z, 0.273),
          0.198 + 0.25 * rng(),
          0.138 + 0.065 * rng(),
          0.257 + 0.286 * rng(),
          c,
          0,
          -s * 0.609,
        );
        if (j % 3 === 0) b.add(leaf, ...v(t, z, 0.466), 0.05, 0.167, 0.09, 0xcad457, 0, rng() - 0.5);
      }
  }
  b.box(0, h + rise + 0.316, 0, 0.386, 0.227, depth * 2 + 0.502, wood, post);
}

function gallery(ctx, w, h, d, base, hall) {
  const { b } = ctx;
  b.at(0, h - 0.276, d, 0, () => {
    const span = w * 0.661,
      reach = hall ? 1.234 : 0.896;
    for (const s of sides) {
      b.beam([s * (span - 0.181), -0.812, 0.16], [s * (span - 0.181), -0.077, reach], 0.126, 0.137, wood);
      b.box(s * span, 0.352, reach, 0.16, 1.1, 0.16, tar, post);
      b.add(bud, s * span, 0.928, reach, 0.115, 0.087, 0.115, gold);
      b.box(s * span, 0.742, reach * 0.5, 0.102, 0.087, reach, wood, post);
      b.box(s * span, 0.37, reach * 0.531, 0.083, 0.079, reach * 0.807, bone);
      lamp(ctx, s * (span - 0.083), -0.048, reach - 0.011, 0.437, 0.199);
      if (hall) {
        b.box(s * 1.79, -1.841, reach - 0.238, 0.169, 3.541, 0.168, tar, post);
        b.box(s * 1.79, -3.45, reach - 0.238, 0.28, 0.849, 0.28, 0xc3ada2, 7);
        b.beam(
          [s * 1.79, -0.86, reach - 0.241],
          [s * 1.093, -0.09, reach - 0.241],
          0.152,
          0.138,
          trimColor(base),
        );
      }
    }
    b.box(0, -0.032, 0.567 * reach, span * 2 + 0.223, 0.18, reach + 0.037, wood, grain);
    b.box(0, 0.033, reach, span * 2, 0.097, 0.121, base, grain);
    b.box(0, 0.772, reach, span * 2 + 0.096, 0.132, 0.173, wood, grain);
    b.box(0, 0.837, reach + 0.04, span * 2 + 0.078, 0.042, 0.116, gold);
    for (let i = 1; i < 21; i++) {
      const x = span * (i / 10 - 1);
      b.box(x, 0.394, reach, 0.067, 0.644, 0.065, i % 2 ? bone : oak, post);
      b.add(leaf, x, 0.406, reach + 0.006, 0.104, 0.177, 0.08, i % 2 ? oak : bone);
    }
    if (hall)
      for (let k = -1; k <= 1; k++) {
        const x = k * 1.34;
        b.box(x, 0.35, reach + 0.105, 0.824, 1.044, 0.053, sea, 9);
        b.add(leaf, x, -0.155, reach + 0.104, 0.444, 0.243, 0.042, sea);
        for (const s of sides) {
          b.box(x + s * 0.341, 0.306, reach + 0.148, 0.039, 0.894, 0.018, gold);
          b.box(x, 0.335 + s * 0.286, reach + 0.144, 0.564, 0.038, 0.019, gold);
        }
        b.add(leaf, x, 0.336, reach + 0.143, 0.252, 0.252, 0.068, bone);
        b.add(leaf, x, 0.336, reach + 0.204, 0.109, 0.109, 0.038, red);
      }
  });
}
function trimColor(base) {
  return base === 0xe5a440 ? 0xfff3d4 : 0xffddae;
}

function dormer(b, w, d, h, rise, base, side) {
  const peak = h + rise * 0.376;
  b.at(side * (w + 0.62) * 0.702, peak, d * 0.156, (side * PI) / 2, () => {
    b.box(0, 0.549, -0.891, 1.834, 1.569, 1.87, base, 1);
    for (let i = 0; i < 7; i++)
      b.box(0, 1.301 + i * 0.092, -0.832, 1.927 - i * 0.261, 0.1, 1.822, base, grain);
    for (const t of sides) {
      b.box(0.913 * t, 0.504, 0.069, 0.094, 1.59, 0.092, wood, post);
      b.beam([1.087 * t, 1.226, -1.019], [0, 1.965, -1.019], 2.762, 0.145, tar);
      b.beam([1.126 * t, 1.251, 0.363], [0, 1.961, 0.363], 0.091, 0.118, bone);
      b.beam([1.096 * t, 1.231, -1.019], [0, 2.046, -1.019], 2.691, 0.136, sea);
    }
    windowBay(b, 0, 0.657, 0.084, 1.09, 0.869, bone);
  });
}

function cottage(ctx, x, z, yaw, w, d, h, rise, base, skin, sod = false, hall = false) {
  const { b, height, colliders, rng, smoke } = ctx,
    y = height(x, z);
  const trim = trimColor(base);
  colliders.box(x, z, w + 0.205, d + 0.398, yaw, h + rise + 0.6, 'house');
  b.at(x, y, z, yaw, () => {
    b.box(0, 0.008, 0, w * 2 + 0.246, 0.858, d * 2 + 0.127, 0xb09981, 2);
    b.box(0, h * 0.5, 0, w * 2 - 0.029, h, d * 2 - 0.052, tar);
    b.box(0, h + 0.174, 0, w * 2 - 0.073, 0.491, d * 2 - 0.107, tar, 1);
    b.box(0, 0.424, 0, w * 2 + 0.24, 0.167, d * 2 + 0.219, wood, grain);
    for (const s of sides) {
      for (let j = 0; j < 20; j++)
        b.box(
          s * w,
          h * 0.5 + 0.172,
          (j - 9.5) * d * 0.1,
          0.111,
          h - 0.39,
          d * 0.098,
          light(base, 0.74 + 0.353 * rng()),
          post,
        );
      for (const t of sides) {
        b.box(s * w, h * 0.5 + 0.13, t * d, 0.214, h - 0.12, 0.226, trim, post);
        b.box(s * w, h - 0.048, t * d, 0.304, 0.286, 0.343, tar, 5);
        b.box(s * w, 0.514, t * d, 0.306, 0.437, 0.312, 0x8d8376, stone);
        b.box(s * w, 0.784, t * d, 0.259, 0.117, 0.269, wood, post);
      }
      b.at(s * (w + 0.058), 0, 0, s * PI * 0.5, () => {
        for (const t of sides) windowBay(b, t * d * 0.44, 1.781, 0, 1.11, 1.232, trim);
        b.box(0, 2.907, 0, d * 2 + 0.189, 0.158, 0.116, trim, grain);
      });
      b.at(0, 0, s * d, s === 1 ? 0 : PI, () => {
        for (let j = 0; j < 19; j++)
          b.box(
            ((j - 9) * w * 2) / 19,
            h * 0.5 + 0.187,
            0,
            (w * 2) / 19 - 0.009,
            h - 0.382,
            0.137,
            light(base, 0.829 + 0.279 * rng()),
            post,
          );
        const rows = 14;
        for (let j = 0; j < rows; j++)
          b.box(
            0,
            h + (rise * (j + 0.5)) / rows,
            0,
            w * 2 * (1 - j / rows),
            rise / rows + 0.012,
            0.204,
            light(base, 0.819 + 0.274 * rng()),
            grain,
          );
        b.box(0, h - 0.046, 0.119, 2 * w + 0.14, 0.249, 0.167, tar, grain);
        b.box(0, h + 0.062, 0.215, 2 * w + 0.139, 0.08, 0.048, gold, grain);
        for (const t of sides) {
          b.beam([t * (w - 0.067), h - 0.1, 0.14], [t * 0.012, h + rise + 0.062, 0.14], 0.185, 0.262, tar);
          b.beam([t * (w - 0.11), h - 0.217, 0.168], [t * (w - 0.966), h - 0.998, 0.168], 0.112, 0.152, trim);
          windowBay(b, t * w * 0.594, 1.752, 0.063, 1.036, 1.223, trim);
          if (s === 1) {
            b.box(t * w * 0.594, 1.073, 0.323, 1.511, 0.214, 0.271, sea, grain);
            for (let j = 0; j < 28; j++) {
              const u = t * w * 0.594 + 0.674 * (rng() * 2 - 1),
                v = 1.171 + 0.153 * rng();
              b.add(leaf, u, v, 0.36, 0.096, 0.199, 0.105, 0x4f802b, 0, rng() - 0.5);
              b.add(bud, u, v + 0.134, 0.398, 0.069, 0.063, 0.071, pick([bone, 0xfeaf38, 0xf14833], rng));
            }
          }
        }
        if (s === 1) threshold(ctx, 0, 0.086, base === sea ? red : sea, trim);
        else windowBay(b, 0, 1.769, 0.075, 1.05, 1.25, trim);
        if (hall || (s === 1 && sod)) rose(b, 0, h + rise * 0.403, 0.178, rise * 0.215);
        else windowBay(b, 0, h + rise * 0.349, 0.107, 0.964, 0.848, trim);
        if (hall) {
          for (const t of sides) windowBay(b, t * w * 0.39, h + rise * 0.249, 0.112, 0.816, 0.816, trim);
        }
      });
    }
    roof(ctx, w, d, h, rise, skin, sod);
    if (hall || h > 3.876) gallery(ctx, w, h, d, base, hall);
    if (hall || (!sod && w > 3.25)) {
      dormer(b, w, d, h, rise, base, -1);
      if (hall || d > 4.17) dormer(b, w, d, h, rise, base, 1);
    }
    const chimney = h + rise * 0.83 + 0.75;
    b.box(-w * 0.523, chimney - 1.32, -d * 0.459, 0.732, 2.864, 0.794, 0xd2be9d, 2);
    b.box(-w * 0.523, chimney + 0.13, -d * 0.459, 0.891, 0.217, 0.932, 0x665460, 7);
    b.box(-w * 0.523, chimney + 0.33, -d * 0.459, 0.51, 0.29, 0.56, tar);
    b.box(-w * 0.523, chimney + 0.519, -d * 0.459, 0.684, 0.117, 0.691, 0x584034, 7);
    smoke.push(local(b, -w * 0.523, chimney + 0.571, -d * 0.459));
    if (hall) {
      for (const s of sides) {
        const q = local(b, s * 1.79, 0, d + 0.993);
        colliders.box(q.x, q.z, 0.14, 0.14, yaw, h, 'house');
      }
      const top = h + rise + 0.25;
      b.box(0, top + 0.6, -0.275, 1.531, 2.145, 1.572, base, 1);
      for (const s of sides)
        for (const t of sides)
          b.box(s * 0.706, top + 1.851, -0.275 + t * 0.704, 0.178, 1.9, 0.158, trim, post);
      b.box(0, top + 1.39, -0.275, 1.943, 0.202, 1.931, gold, grain);
      b.box(0, top + 2.838, -0.275, 2.109, 0.196, 2.116, tar, grain);
      lamp(ctx, 0, top + 2.827, -0.275, 0.717, 0.395);
      b.add(new T.ConeGeometry(1, 1, 4).rotateY(PI / 4), 0, top + 4.017, -0.275, 1.739, 2.579, 1.732, sea);
      radial(b, 0, top + 5.42, -0.275, 0.054, 1.053, gold);
      b.add(leaf, 0, top + 5.84, -0.275, 0.158, 0.361, 0.157, gold);
      b.ball(0, top + 5.758, -0.267, 0.474, 0.164, 0.081, gold);
      for (const s of sides)
        b.add(leaf, -0.479, top + 5.758 + s * 0.074, -0.267, 0.149, 0.177, 0.069, gold, 0, s * 0.51);
      b.add(bud, 0.311, top + 5.81, -0.191, 0.039, 0.037, 0.018, iron);
    }
  });
}

function drying(ctx, x, z, yaw) {
  const { b, colliders, height, rng } = ctx,
    y = height(x, z);
  colliders.box(x, z, 2.44, 0.429, yaw, 2.43, 'fence');
  b.at(x, y, z, yaw, () => {
    for (const s of sides) {
      b.box(2.193 * s, 0.773, 0, 0.157, 3.586, 0.171, wood, post);
      b.beam([2.193 * s, 0.579, 0], [2.193 * s, -0.47, 0.547], 0.119, 0.112, wood);
      b.beam([2.193 * s, 1.483, 0], [1.633 * s, 2.167, 0], 0.109, 0.089, oak);
    }
    b.box(0, 2.216, 0, 4.946, 0.119, 0.165, oak, grain);
    for (let i = 0; i < 7; i++) {
      const u = 0.12 + i * 0.273,
        v = 1.821 - rng() * 0.093;
      b.box(u, 2.034, 0.023, 0.023, 0.46, 0.028, tar);
      b.ball(u, v - 0.281, 0.042, 0.114, 0.325, 0.062, i % 2 ? 0xa3bdc1 : 0x87a2a7);
      b.add(leaf, u - 0.084, v - 0.259, 0.037, 0.052, 0.254, 0.053, 0x34606b);
      for (const s of sides)
        b.add(leaf, u + 0.054 * s, v + 0.081, 0.043, 0.063, 0.158, 0.042, sea, 0, -s * 0.41);
      b.add(bud, u - 0.021, v - 0.482, 0.094, 0.024, 0.023, 0.021, iron);
      b.add(bud, u + 0.061, v - 0.24, 0.04, 0.071, 0.079, 0.039, 0xeb8b56);
    }
    const knot = (i, j) => [
      -2.083 + i * 0.124,
      2.198 - j * 0.126 - 0.2 * sin(i * 0.199) * (j / 12),
      0.106 + 0.078 * sin(j * 0.472),
    ];
    for (let j = 0; j < 12; j++)
      for (let i = j % 2; i <= 16; i += 2) {
        for (const s of sides)
          if (i + s >= 0 && i + s <= 16) b.beam(knot(i, j), knot(i + s, j + 1), 0.012, 0.016, 0xe0bd86);
        if (j === 0) b.add(bud, ...knot(i, j), 0.068, 0.092, 0.063, i % 4 ? red : bone);
      }
    lamp(ctx, -1.026, 2.245, -0.205, 0.347, 0.137);
  });
}

const flag = new T.BufferGeometry();
flag.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, -1, 0], 3));
flag.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
flag.computeVertexNormals();
function garland(ctx, x, z, yaw, r, h, count) {
  const { b, cloth, height, colliders } = ctx;
  const y = height(x, z);
  const point = (i) => [
    r * ((2 * i) / count - 1),
    h - (0.98 * 4 * (1 - i / count) * i) / count,
    0.017 * sin(i),
  ];
  b.at(x, y, z, yaw, () => {
    for (const s of sides) {
      const v = local(b, s * r, 0, 0);
      colliders.box(v.x, v.z, 0.161, 0.16, 0, h + 0.53, 'fence');
      b.box(r * s, h * 0.5, 0, 0.185, h + 0.54, 0.186, wood, post);
      for (const i of [0, 1, 2])
        b.box(r * s, h + 0.171 - i * 0.263, 0, 0.213, 0.111, 0.213, i === 1 ? sea : gold);
      b.add(leaf, r * s, h + 0.51, 0, 0.131, 0.297, 0.131, gold);
      lamp(ctx, r * s, 0.75 * h, 0.308, 0.463, 0.226);
      b.box(r * s, 0.75 * h, 0.116, 0.14, 0.142, 0.584, oak, post);
    }
    for (let j = 0; j < count; j++) {
      b.beam(point(j), point(j + 1), 0.022, 0.022, tar);
      if (j % 6 === 3) lamp(ctx, ...point(j), 0.588, 0.211);
    }
  });
  cloth.at(x, y, z, yaw, () => {
    for (let j = 1; j < count; j++) {
      if (j % 6 === 3) continue;
      const angle = Math.atan2(point(j + 1)[1] - point(j - 1)[1], (4 * r) / count);
      cloth.add(
        flag,
        ...point(j),
        (1.48 * r) / count,
        0.438 + 0.126 * sin(j * 5),
        1,
        [red, sea, gold, red, bone][j % 5],
        0,
        angle,
      );
    }
  });
}

function market(ctx, x, z, yaw) {
  const { b, colliders, height } = ctx,
    y = height(x, z);
  colliders.box(x, z, 1.85, 0.967, yaw, 2.7, 'house');
  b.at(x, y, z, yaw, () => {
    for (const s of sides)
      for (const t of sides) b.box(1.54 * s, 1.255, t * 0.694, 0.115, 2.72 - 0.22 * t, 0.121, oak, post);
    for (let j = 0; j < 11; j++) {
      const a = (j - 5) * 0.34,
        c = j % 2 ? bone : red;
      b.box(a, 2.481, 0, 0.346, 0.061, 2.164, c, 9, 0, 0, 0.225);
      b.box(a, 2.125, 1.041, 0.34, 0.257, 0.05, c, 9);
      b.add(leaf, a, 1.996, 1.035, 0.171, 0.141, 0.04, c);
    }
    b.box(0, 0.415, 0.19, 3.302, 0.755, 1.073, wood, 1);
    b.box(0, 0.839, 0.19, 3.481, 0.131, 1.248, oak, grain);
    for (let i = -1; i <= 1; i++) {
      b.box(i * 1.091, 0.972, 0.258, 0.993, 0.147, 1.011, 0xd99958, grain);
      for (let k = 0; k < 8; k++) {
        const u = i * 1.089 + ((k % 4) - 1.5) * 0.226,
          v = 1.094 + (k >= 4 ? 0.096 : 0);
        b.ball(u, v, 0.224, 0.105, 0.097, 0.31, i === 0 ? 0xe4ad66 : 0xa5c4c1);
        b.add(leaf, u, v, 0.536, 0.12, 0.021, 0.152, i === 0 ? gold : sea);
      }
    }
    lamp(ctx, -1.098, 2.627, -0.464, 0.416);
    lamp(ctx, 1.098, 2.627, -0.464, 0.416);
  });
}

function flock(ctx, group, material) {
  const { height, colliders, rng } = ctx;
  const wool = new Batch(),
    muzzle = new Batch();
  const tuft = new T.IcosahedronGeometry(1, 1);
  const fleece = 0xffefcf,
    dark = 0x413036;
  wool.ball(0, 0.782, 0, 0.393, 0.396, 0.588, fleece);
  for (let j = 0; j < 42; j++) {
    const v = ((j + 0.5) / 42) * 2 - 1,
      r = Math.sqrt(1 - v * v),
      a = 2.4 * j + 0.361 * sin(8.52 * j) + 0.116 * cos(j * 7.43);
    const x = 0.283 * cos(a) * r,
      y = 0.79 + 0.316 * sin(a) * r,
      z = 0.463 * v + 0.033 * cos(7.29 * j);
    wool.add(
      tuft,
      x,
      y,
      z,
      0.145 + 0.027 * rng(),
      0.142 + 0.046 * rng(),
      0.167 + 0.045 * rng(),
      light(fleece, 0.846 + rng() * 0.172),
      0,
      j * 0.425,
    );
  }
  for (const s of sides) {
    for (const t of sides) {
      radial(wool, s * 0.216, 0.231, t * 0.339, 0.065, 0.471, dark);
      wool.ball(s * 0.216, 0.433, t * 0.339, 0.098, 0.175, 0.105, fleece);
      wool.ball(s * 0.216, 0.038, t * 0.339 + 0.022, 0.063, 0.054, 0.081, iron);
    }
    muzzle.ball(0.115 * s, -0.026, 0.17, 0.048, 0.047, 0.041, tar);
    muzzle.ball(0.122 * s, -0.009, 0.193, 0.017, 0.016, 0.016, bone);
    muzzle.add(bud, s * 0.208, 0.037, 0.039, 0.145, 0.056, 0.078, dark, 0, 0.26 * s);
    muzzle.add(bud, s * 0.057, -0.224, 0.309, 0.019, 0.022, 0.017, tar);
  }
  muzzle.ball(0, -0.08, 0.102, 0.158, 0.235, 0.147, dark);
  muzzle.ball(0, -0.192, 0.224, 0.126, 0.097, 0.105, 0x87605a);
  for (let j = 0; j < 7; j++)
    muzzle.add(
      bud,
      0.094 * sin(j),
      0.082 + 0.042 * cos(j),
      0.093 * cos(j) + 0.059,
      0.089,
      0.083,
      0.096,
      fleece,
    );
  wool.ball(0, 0.764, -0.556, 0.109, 0.162, 0.116, fleece);
  muzzle.ball(0, -0.047, -0.161, 0.155, 0.17, 0.289, fleece);
  hoop(muzzle, 0, -0.046, -0.096, 0.169, red, -0.119);
  muzzle.add(cap, 0, -0.24, -0.088, 0.049, 0.081, 0.049, gold);
  const solid = wool.mesh(material),
    face = muzzle.mesh(material);
  const lambs = [
    [636, -1733, 1.633, 1],
    [639, -1733, -0.814, 0.78],
    [635, -1731, -1.97, 0.689],
    [641, -1735, -1.2, 0.85],
  ].map(([x, z, a, size]) => {
    const body = solid.clone(),
      head = face.clone(),
      y = height(x, z);
    body.add(head);
    body.scale.setScalar(size);
    body.position.set(x, y, z);
    body.rotation.y = a;
    head.position.set(0, 0.898, 0.528);
    colliders.box(x, z, 0.323 * size, 0.547 * size, a, 1.11 * size, 'cow');
    group.add(body);
    return { head, phase: rng() * tau };
  });
  return (time) => {
    for (const { head, phase } of lambs) {
      const t = time + phase * 3;
      const graze = Math.min(1, Math.max(0, 0.576 + 0.811 * sin(0.631 * t)));
      head.position.y = 0.992 - 0.431 * graze + 0.018 * cos(9 * t);
      head.position.z = 0.524 + 0.151 * graze;
      head.rotation.set(0.22 + 0.651 * graze, 0.322 * sin(t * 0.916), 0.145 * sin(t * 1.364), 'YXZ');
    }
  };
}

function mist(group, source, shared, glow) {
  const geo = new T.BufferGeometry(),
    position = [],
    seeds = [];
  for (const [j, a] of source.entries()) {
    const count = glow ? 1 : 22;
    for (let i = 0; i < count; i++) {
      position.push(a.x, a.y, a.z);
      seeds.push(i / count, j * 1.51);
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  geo.setAttribute('seed', new T.Float32BufferAttribute(seeds, 2));
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: glow ? T.AdditiveBlending : T.NormalBlending,
    uniforms: { clock: shared.clock, gust: shared.gust },
    vertexShader: `
    uniform float clock,gust; attribute vec2 seed; varying float alpha;
    void main(){
      vec3 p=position;
      float size;
      ${
        glow
          ? `
       alpha=.48+.05*sin(clock*2.+seed.y);
       size=1160.;
      `
          : `
       float age=fract(seed.x+seed.y+.099*clock);
       // From the far bank the cottages sit below the trees. Carry a few
       // distinct trails of smoke above the canopy, still rooted in each flue.
       float farBank=smoothstep(52.,158.,distance(cameraPosition,p));
       float plume=farBank*(.65+.35*cos(seed.y));
       p+=vec3(age*age*(2.9+2.29*gust+plume*(12.+6.*gust))+(.23+plume*2.6)*age*sin(12.*age+clock+seed.y),
         .133+age*(4.3+plume*39.),.493*age*sin(clock*.71+seed.y)-age*.584);
       alpha=(.11+.52*plume)*smoothstep(.0,.16,age)*(1.-smoothstep(.43,1.,age));
       size=516.+1350.*age+plume*(2600.+age*9000.);
      `
      }
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(size/max(1.,-v.z),1.,186.);
    }`,
    fragmentShader: `
    varying float alpha;
    void main(){
      float a=1.-smoothstep(.0,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(${glow ? 'vec3(.116,.932,.861)' : 'vec3(.96,.942,.937)'},a*a*alpha);
      #include <colorspace_fragment>
    }`,
  });
  const mesh = new T.Points(geo, mat);
  group.add(mesh);
}

function cutter(ctx, group, material) {
  const { b, height, colliders } = ctx;
  const { root, update } = createSkiff();
  const x = 537,
    z = -1736;
  root.position.set(x, lake.y, z);
  root.rotation.y = -0.205;
  root.scale.setScalar(1.35);
  group.add(root);
  const rig = new Batch();
  radial(rig, 0, 2.014, -0.552, 0.057, 3.85, oak);
  rig.beam([0, 1.281, -1.847], [0, 1.033, 1.789], 0.066, 0.074, tar);
  rig.beam([0, 3.76, -0.552], [0, 0.59, 1.84], 0.017, 0.019, bone);
  rig.beam([0, 3.76, -0.552], [0, 0.59, -1.864], 0.017, 0.019, bone);
  for (let i = 0; i < 17; i++) {
    const z = (i - 8) * 0.192;
    rig.add(
      cylinder,
      0.086,
      1.195 - 0.059 * z,
      z,
      0.124,
      0.211,
      0.15,
      i % 4 === 1 ? red : bone,
      9,
      0,
      0,
      1.524,
    );
    if (i % 4 === 0) hoop(rig, 0.084, 1.2 - 0.059 * z, z, 0.163, wood, 0);
  }
  rig.box(0.012, 3.732, -0.063, 0.038, 0.249, 0.865, red, 9);
  rig.box(0.013, 3.733, -0.223, 0.044, 0.255, 0.07, bone);
  for (const s of sides) rig.add(leaf, 0.012, 3.728 + s * 0.081, 0.296, 0.023, 0.059, 0.311, red);
  creel(rig, 0.061, 0.366, 0.718, 0.335);
  const gear = rig.mesh(material);
  root.children[0].add(gear);
  const px = 541.75,
    pz = -1735.8,
    py = height(px, pz);
  radial(b, px, py + 0.128, pz, 0.093, 0.812, tar);
  b.beam([px, py + 0.387, pz], [539.44, lake.y + 0.33, -1734.83], 0.043, 0.042, oak);
  b.beam([539.44, lake.y + 0.33, -1734.83], [536.498, lake.y + 0.826, -1733.55], 0.043, 0.042, oak);
  colliders.rock(px, pz, 0.087, 0.451);
  return (dt, time) => update(dt, { time });
}

export { cottage, drying, garland, barrel, creel, lamp, mist };

export function haven(scene, height, colliders, shared, atlas, regions, shells) {
  const group = new T.Group();
  group.name = 'Nes';
  const material = cel(new T.MeshLambertMaterial({ vertexColors: true, map: atlas }));
  const clothMat = cel(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  const glassMat = new T.MeshBasicMaterial({ vertexColors: true });
  const ctx = {
    b: new Scenery(),
    cloth: new Batch(),
    glass: new Batch(),
    smoke: [],
    lights: [],
    rng: randomStream(692),
    height,
    colliders,
  };
  const { b, cloth, glass } = ctx;
  const slate = 0x637597,
    turf = 0x858b3d,
    green = 0x3e8880;
  const finishes = [
    [3.687, 3.12, red, turf, true],
    [4.083, 3.681, sea, slate],
    [4.272, 4.153, red, green, false, true],
    [3.488, 2.938, 0xe5a440, turf, true],
    [3.263, 2.737, red, slate],
    [3.618, 3.458, 0xe5a440, slate],
    [3.597, 3.318, red, turf, true],
    [3.937, 3.61, sea, green],
    [3.598, 3.419, red, slate],
    [3.429, 3.127, red, slate],
  ];
  // Keep each house in its own stream so a view from inside it can omit
  // that shell, without losing the village, street stalls or neighbours.
  havenPlots.forEach((plot, i) => {
    const home = new T.Group();
    const walls = new Scenery();
    cottage({ ...ctx, b: walls }, ...plot, ...finishes[i]);
    walls.stream(regions, home, cel(new T.MeshLambertMaterial({ vertexColors: true, map: atlas })), {
      x: 612, z: -1742, full: 653, fade: 165,
    });
    shells?.push([home]);
    group.add(home);
  });
  for (const [x, z, yaw] of [
    [599, -1752, 0.56],
    [645, -1745, -0.443],
    [614, -1733, PI + 0.026],
    [547, -1749, 1.298],
  ])
    drying(ctx, x, z, yaw);
  for (const [x, z, yaw] of [
    [613, -1751, 0.101],
    [622, -1733, PI - 0.177],
    [598, -1735, PI + 0.404],
  ])
    market(ctx, x, z, yaw);
  for (const [x, z] of [
    [593, -1752],
    [611, -1752],
    [625, -1752],
    [628, -1750],
    [631, -1733],
    [608, -1731],
    [544, -1748],
    [548, -1733],
  ]) {
    const y = height(x, z);
    barrel(b, x, y, z);
    barrel(b, x + 0.704, height(x + 0.704, z + 0.226), z + 0.226, 0.289);
    creel(b, x - 0.676, height(x - 0.676, z), z, 0.349);
    for (let j = 0; j < 5; j++) hoop(b, x, y + 0.888 + j * 0.04, z, 0.237 + 0.03 * sin(j), bone);
    colliders.box(x, z, 1.062, 0.469, 0, 0.981, 'rock');
  }
  garland(ctx, 604, -1742, PI / 2, 8.104, 6.316, 26);
  garland(ctx, 627, -1742, PI / 2 - 0.129, 8.225, 6.125, 26);
  garland(ctx, 619, -1751, 0, 3.44, 5.584, 14);
  garland(ctx, 595, -1731.48, 0.424, 4.101, 5.541, 14);
  const boat = cutter(ctx, group, material);
  const sheep = flock(ctx, group, material);
  const flags = cloth.mesh(clothMat);
  const { position } = flags.geometry.attributes;
  const still = new Float32Array(position.array);
  const lit = glass.mesh(glassMat);
  lit.castShadow = lit.receiveShadow = false;
  const housesInRange = b.stream(regions, group, material, {
    x: 612,
    z: -1742,
    full: 653,
    fade: 165,
    extras: group,
  });
  group.add(flags, lit);
  mist(group, ctx.lights, shared, true);
  mist(group, ctx.smoke, shared, false);
  fadeGroup(group, housesInRange, material);
  scene.add(group);
  return (p, dt, time, gust) => {
    const d = hypot(p.x - 612, p.z + 1742);
    group.visible = housesInRange.value > 0;
    if (d > 165) return;
    boat(dt, time);
    sheep(time);
    // Only the third corner of each pennant is loose. The top two
    // corners remain fixed to the catenary as the cloth bends downwind.
    const wind = gust ?? shared.gust.value;
    for (let i = 2; i < position.count; i += 3) {
      const k = i * 3,
        a = still[k] * 0.814 + still[k + 2] * 0.516 - time * 3.85;
      const dx = (0.113 + 0.296 * wind) * (0.75 + 0.46 * sin(a) + 0.21 * sin(a * 2.3));
      position.setXYZ(
        i,
        still[k] + dx,
        still[k + 1] + dx * 0.238,
        still[k + 2] - 0.267 * dx + 0.087 * cos(a),
      );
    }
    position.needsUpdate = true;
  };
}
