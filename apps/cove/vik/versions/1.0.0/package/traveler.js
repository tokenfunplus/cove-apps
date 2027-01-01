import * as T from './three.js';
import { dyes, trimOutfit } from './garments.js';
import { worn, outfits, weapons } from './wardrobe.js';
import { swordplay, stowedWeapon } from './sword.js';
import { makePlumes } from './plumes.js';
import { cloth, face, locks, hide, metal, iris, paintMaterial, addInk } from './traveler-paint.js';

const { PI, sin, cos, abs, max, min } = Math;
const tau = 2 * PI;
const sides = [-1, 1];
const sat = (x) => max(0, min(1, x));
const ease = (x) => x * x * (3 - 2 * x);
const mix = (a, b, t) => a + (b - a) * t;

// Author the character in a relaxed standing bind pose. Clothes, equipment and
// skin share one vertex-colored mesh, including the flexible cloth at the joints.
export function tailor(pigments) {
  const pos = [],
    color = [],
    paintData = [],
    indices = [],
    joints = [],
    weights = [],
    bones = [];
  const palette = new Map();
  let active,
    kind = cloth,
    stroke = 0.64;
  function paint(type, width = 0.62) {
    kind = type;
    stroke = width;
  }
  function bone(parent, x = 0, y = 0, z = 0) {
    const node = new T.Bone();
    node.position.set(x, y, z);
    node.origin = node.position.clone();
    if (parent) {
      parent.add(node);
      node.origin.add(parent.origin);
    }
    node.joint = bones.length;
    bones.push(node);
    return (active = node);
  }
  function select(node) {
    active = node;
  }
  function point(x, y, z, tint, shade = 1, weight = 0) {
    const o = active.origin;
    pos.push(x + o.x, y + o.y, z + o.z);
    paintData.push(kind, stroke);
    if (!palette.has(tint)) palette.set(tint, new T.Color(pigments?.get(tint) ?? tint));
    const col = palette.get(tint);
    color.push(col.r * shade, col.g * shade, col.b * shade);
    if (typeof weight === 'function') {
      const [joint, amount] = weight(x, y, z);
      joints.push(active.parent.joint, joint, 0, 0);
      weights.push(1 - amount, amount, 0, 0);
    } else {
      joints.push(active.joint, active.parent?.joint ?? 0, 0, 0);
      weights.push(1 - weight, weight, 0, 0);
    }
  }
  function join(start, count, reverse) {
    for (let j = 0; j < count; ++j) {
      const a = start + j,
        b = start + ((j + 1) % count);
      if (reverse) indices.push(a, b, a + count, b, b + count, a + count);
      else indices.push(a, a + count, b, b, a + count, b + count);
    }
  }
  // A row is [height, half-width, half-depth, centerZ, centerX, shade, parent weight].
  function loft(tint, rows, n = 12, power = 1, ripple = 0) {
    const curve = (v) => Math.sign(v) * Math.pow(abs(v), power);
    let start = pos.length / 3;
    rows.forEach(([y, w, d, z = 0, x = 0, light = 1, blend = 0], i) => {
      for (let j = 0; j < n; ++j) {
        const a = (j * tau) / n;
        const crease = ripple * (0.7 * sin(a * 4 + 10 * y) + 0.3 * cos(a * 7 - y * 7));
        point(
          x + curve(cos(a)) * w * (1 + crease),
          y + crease * 0.145,
          z + curve(sin(a)) * d * (1 + crease),
          tint,
          light + crease * 1.6,
          blend,
        );
      }
      if (i) join(start - n, n, false);
      start += n;
    });
    // Duplicate cap edges so the side normals remain round.
    for (const top of [false, true]) {
      const row = top ? rows.at(-1) : rows[0];
      const base = pos.length / 3;
      const offset = start - (top ? n : rows.length * n);
      for (let i = 0; i < n; ++i) {
        const k = (offset + i) * 3;
        const o = active.origin;
        point(pos[k] - o.x, pos[k + 1] - o.y, pos[k + 2] - o.z, tint, row[5], row[6]);
        if (i > 1) {
          if (top) indices.push(base, base + i, base + i - 1);
          else indices.push(base, base + i - 1, base + i);
        }
      }
    }
  }
  function oval(tint, x, y, z, w, h, d, n = 10) {
    const rows = [];
    for (let j = 0; j <= 6; ++j) {
      const a = (j / 6 - 0.5) * 3.08;
      rows.push([y + h * sin(a), w * cos(a), d * cos(a), z, x]);
    }
    loft(tint, rows, n);
  }
  function block(tint, x, y, z, w, h, d, bevel = 0.14) {
    loft(
      tint,
      [
        [y - h, w * 0.8, d * 0.78, z, x, 0.73],
        [y - h + h * bevel, w, d, z, x],
        [y + h - h * bevel, w, d, z, x],
        [y + h, w * 0.8, d * 0.78, z, x, 1.08],
      ],
      12,
      0.35,
    );
  }
  function cord(tint, path, radius, edges = 6, segments = path.length * 2) {
    const spline = new T.CatmullRomCurve3(path.map((v) => new T.Vector3(...v)));
    const basis = spline.computeFrenetFrames(segments, false);
    for (let j = 0; j <= segments; ++j) {
      const f = j / segments;
      const center = spline.getPointAt(f);
      const r = typeof radius === 'function' ? radius(f) : radius;
      const a = basis.normals[j],
        b = basis.binormals[j];
      const start = pos.length / 3;
      for (let i = 0; i < edges; ++i) {
        const u = cos((tau * i) / edges) * r,
          v = sin((tau * i) / edges) * r;
        point(center.x + u * a.x + v * b.x, center.y + u * a.y + v * b.y, center.z + u * a.z + v * b.z, tint);
      }
      if (j) join(start - edges, edges, true);
    }
  }
  // Tessellate a parametric patch with distinct color and rig weights at
  // each sample. Winding follows the u and v derivatives, in that order.
  function sheet(columns, rows, sample, reverse = false) {
    for (let i = 0; i <= rows; ++i) {
      for (let j = 0; j <= columns; ++j) {
        point(...sample(j / columns, i / rows, j, i));
        if (i && j) {
          const d = pos.length / 3 - 1,
            b = d - columns - 1;
          if (reverse) indices.push(b - 1, d - 1, b, b, d - 1, d);
          else indices.push(b - 1, b, d - 1, b, d, d - 1);
        }
      }
    }
  }
  // Keep the fringe below the brim. Tuck only the crown locks under a hat.
  function hatHair(head, build) {
    const start = pos.length;
    const crown = build();
    const o = head.origin;
    for (let i = start; i < pos.length; i += 3) {
      const y = pos[i + 1] - o.y;
      const f = ease(sat((y - 0.15) * 20));
      pos[i] = mix(pos[i], o.x, f * 0.3);
      pos[i + 2] = mix(pos[i + 2], o.z + 0.024, f * 0.31);
      pos[i + 1] -= max(0, y - 0.21) * 0.39;
    }
    return crown;
  }
  function geometry() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
    const JointAttribute = bones.length <= 256 ? T.Uint8BufferAttribute : T.Uint16BufferAttribute;
    geo.setAttribute('skinIndex', new JointAttribute(joints, 4));
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
    geo.setAttribute('paint', new T.Float32BufferAttribute(paintData, 2));
    geo.setIndex(indices);
    for (const buffer of [pos, color, joints, weights, paintData, indices]) buffer.length = 0;
    palette.clear();
    geo.computeVertexNormals();
    return geo;
  }
  function finish() {
    const mesh = new T.SkinnedMesh(geometry(), paintMaterial());
    mesh.add(bones[0]);
    mesh.bind(new T.Skeleton(bones));
    mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.35);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  return { bone, loft, oval, cord, block, finish, geometry, hatHair, sheet, paint, select };
}

const oilskin = 0xffb217,
  amber = 0xd87a0b,
  ocher = 0xab520c,
  leather = 0x774020;
const trim = 0xbe6531,
  dark = 0x442923,
  brass = 0xf6c470,
  navy = 0x333547;
const skin = 0xffc59a,
  hair = 0x231e2b,
  wool = 0xf7dfad;

function makeCoat({ loft, cord, oval, block, sheet, paint }, legs) {
  paint(cloth, 0.71);
  // Two independently weighted tails and a box pleat below the waist
  // let the hem part over the raised leg at the front of each stride.
  const hem = (x, y) => [legs[x < 0 ? 0 : 1].tail.joint, sat((0.06 - y) * 6) * sat(abs(x) * 21)];
  const bands = [
    [-0.126, 0.226, 0.162, 0.007, 0.63, hem],
    [-0.118, 0.228, 0.165, 0.009, 0.88, hem],
    [-0.105, 0.223, 0.164, 0.009, 1.04, hem],
    [-0.099, 0.224, 0.164, 0.009, 0.88, hem],
    [-0.059, 0.212, 0.159, 0.006, 0.98, hem],
    [-0.022, 0.205, 0.154, 0.005, 0.95, hem],
    [0.034, 0.198, 0.143, 0.004, 0.9, hem],
    [0.077, 0.17, 0.125, 0.006, 0.81, 0.84],
    [0.105, 0.16, 0.114, 0.004, 0.65, 0.5],
    [0.117, 0.166, 0.121, 0.005, 0.85, 0.31],
    [0.135, 0.171, 0.12, 0.005, 1.04, 0.22],
    [0.155, 0.161, 0.116, 0.004, 0.9, 0.15],
    [0.184, 0.172, 0.123, -0.004, 0.97, 0.08],
    [0.25, 0.168, 0.121, -0.008, 1, 0],
    [0.317, 0.18, 0.124, -0.012, 1.025, 0],
    [0.37, 0.189, 0.116, -0.01, 1, 0],
    [0.411, 0.199, 0.102, -0.004, 0.88, 0],
    [0.45, 0.189, 0.088, 0, 0.83, 0],
    [0.472, 0.111, 0.079, 0, 0.75, 0],
    [0.486, 0.064, 0.067, 0, 0.71, 0],
  ];
  function shell(u, j, offset = 0) {
    const [y, w, d, z, light, weight] = bands[j];
    const a = (u - 0.5) * tau;
    const collar = sat((j - 15) * 0.27);
    const f = 3.1 * a + y * 15;
    const fold1 = sin(a * 8 + y * 8 + 0.5 * cos(f));
    const fold2 = sin(a * 5 - y * 17 + 0.35 * cos(3 * a + y * 8));
    const gather = 1 + 0.035 * fold1 + 0.033 * fold2;
    const x = sin(a) * Math.pow(max(0.0001, abs(sin(a))), -0.26);
    const zEdge = cos(a) * Math.pow(max(0.0001, abs(cos(a))), -0.26);
    const px = x * (w * gather + offset);
    const py =
      y +
      0.008 * fold1 -
      0.007 * fold2 +
      0.018 * collar * x +
      sat(1 - j / 5) * (0.038 * sat(1 - abs(x) * 5) - 0.014 * (1 + cos(a + PI)));
    return [
      px,
      py,
      z - zEdge * (d * gather + offset),
      light * (0.97 + 0.092 * fold1 + 0.071 * fold2),
      weight,
    ];
  }
  function sample(u, j, tint, offset = 0) {
    const [x, y, z, gain, blend] = shell(u, j, offset);
    return [x, y, z, tint, gain, blend];
  }
  sheet(
    64,
    bands.length - 1,
    (u, v, i, j) => sample(u, j, j === 0 ? ocher : j === 1 ? amber : j === 2 ? 0xffd373 : oilskin),
    true,
  );
  // Dark lining inside the hem.
  sheet(64, 8, (u, v, i, j) => sample(u, j, 0x713b30, -0.004));
  paint(cloth, 0.08);
  // The hem is cut on a bias and bound with a narrow woven braid.
  for (const j of [2, 3])
    sheet(
      96,
      1,
      (u, v, i) => {
        const [x, y, z, gain, blend] = shell(u, j, 0.0021);
        return [x, y + 0.008 * v + 0.011 * (i % 2), z, j === 2 ? 0xc46914 : 0xffdf82, gain, blend];
      },
      true,
    );
  // Zip, piping and stitch marks lie directly on the pattern pieces.
  for (const s of sides) {
    sheet(
      3,
      17,
      (u, v, i, j) =>
        sample(
          0.5 + s * (0.002 + 0.008 * u),
          j + 1,
          i === 0 ? 0x67412b : i === 1 ? 0xffd591 : i === 2 ? 0xd47710 : oilskin,
          0.0025,
        ),
      s > 0,
    );
    sheet(
      2,
      3,
      (u, v, i, j) =>
        sample(
          0.5 + s * (0.056 + 0.013 * v + 0.009 * u),
          4 + j,
          i === 0 ? 0xa65814 : i === 1 ? 0xf68615 : 0xffdf77,
          0.004,
        ),
      s > 0,
    );
    sheet(
      3,
      2,
      (u, v, i, j) => sample(0.5 + s * (0.018 + 0.105 * u), 13 + j, j === 0 ? 0xc9690a : oilskin, 0.004),
      s > 0,
    );
    sheet(
      1,
      1,
      (u, v, i, j) => sample(0.5 + s * (0.018 + 0.105 * u), 13 + j, j === 0 ? 0xffdf77 : oilskin, 0.005),
      s > 0,
    );
  }
  paint(hide, 0.47);
  // Worn belt and buckle.
  sheet(
    56,
    3,
    (u, v, i, j) => {
      const [x, y, z] = shell(u, 7, 0.012);
      return [
        x * (1 + 0.1 * (1 - v)),
        0.049 + 0.057 * v - 0.014 * x * 6,
        z * (1 + 0.075 * (1 - v)),
        j === 0 || j === 3 ? 0xb5693a : 0x543330,
        1,
        0.77,
      ];
    },
    true,
  );
  block(leather, 0, 0.076, -0.142, 0.057, 0.032, 0.012, 0.11);
  paint(metal, 0.11);
  block(brass, 0, 0.076, -0.155, 0.038, 0.029, 0.008);
  block(0x593e39, 0, 0.076, -0.16, 0.028, 0.019, 0.005);
  block(brass, 0.017, 0.076, -0.166, 0.02, 0.003, 0.003);
  block(amber, 0, 0.27, -0.146, 0.008, 0.026, 0.004);
  oval(brass, 0, 0.289, -0.149, 0.009, 0.009, 0.006, 9);
  for (const s of sides) {
    // Padded harness crossing the shoulders and stitched brass adjusters.
    paint(hide, 0.38);
    const path = new T.CatmullRomCurve3(
      [
        [0.115, 0.387, 0.119],
        [0.138, 0.468, 0.012],
        [0.129, 0.44, -0.077],
        [0.113, 0.316, -0.129],
        [0.117, 0.254, -0.114],
        [0.15, 0.181, -0.097],
        [0.169, 0.151, 0.026],
        [0.111, 0.167, 0.134],
      ].map(([x, y, z]) => new T.Vector3(x * s, y, z)),
    );
    sheet(
      12,
      25,
      (u, v, j) => {
        const p = path.getPoint(v),
          tangent = path.getTangent(v);
        const a = new T.Vector3(1, 0, 0).cross(tangent).normalize(),
          b = tangent.cross(a);
        p.addScaledVector(b, 0.024 * cos(tau * u)).addScaledVector(a, 0.012 * sin(tau * u));
        return [p.x, p.y, p.z, j === 0 || j === 6 ? dark : j === 1 || j === 5 ? trim : leather];
      },
      true,
    );
    block(dark, s * 0.113, 0.296, -0.139, 0.024, 0.043, 0.009, 0.28);
    block(0x995432, s * 0.113, 0.295, -0.147, 0.019, 0.041, 0.004, 0.27);
    paint(metal, 0.22);
    block(brass, s * 0.113, 0.292, -0.15, 0.023, 0.019, 0.004);
    block(dark, s * 0.113, 0.292, -0.155, 0.015, 0.011, 0.004);
    oval(brass, s * 0.113, 0.317, -0.155, 0.006, 0.006, 0.004, 7);
  }
  paint(face, 0.29);
  loft(skin, [
    [0.429, 0.059, 0.062],
    [0.563, 0.051, 0.058, -0.027, 0, 0.86],
  ]);
  paint(cloth, 0.6);
  loft(
    oilskin,
    [
      [0.333, 0.035, 0.022, 0.135, 0, 0.55],
      [0.375, 0.117, 0.049, 0.124, 0, 0.78],
      [0.412, 0.157, 0.093, 0.106, 0, 0.91],
      [0.459, 0.174, 0.121, 0.096],
      [0.485, 0.145, 0.106, 0.069],
      [0.498, 0.089, 0.084, 0.028, 0, 0.78],
    ],
    22,
    0.89,
    0.058,
  );
  cord(
    amber,
    [
      [-0.119, 0.482, -0.021],
      [-0.15, 0.462, 0.138],
      [-0.091, 0.431, 0.198],
      [0, 0.424, 0.209],
      [0.096, 0.439, 0.192],
      [0.156, 0.467, 0.129],
      [0.117, 0.476, -0.037],
    ],
    0.007,
  );
}

const vermilion = 0xe63321,
  wine = 0x8e1723,
  poppy = 0xff5733;
function makeScarf({ bone, select, paint, sheet, oval, cord }, torso) {
  paint(cloth, 0.49);
  // Angled folds, open at the back where the tail is knotted.
  const folds = [
    [0.347, 0.029, 0.016, -0.142, 0.033, 0.57],
    [0.395, 0.096, 0.037, -0.109, 0.017, 0.84],
    [0.418, 0.133, 0.085, -0.059, 0.007, 1],
    [0.441, 0.14, 0.096, -0.044, 0, 0.77],
    [0.457, 0.138, 0.1, -0.059, -0.004, 1.04],
    [0.486, 0.134, 0.123, -0.023, -0.005, 0.86],
    [0.503, 0.124, 0.116, -0.013, 0.002, 1.03],
    [0.525, 0.114, 0.097, -0.01, 0.006, 0.84],
    [0.539, 0.083, 0.09, -0.009, 0.009, 1.03],
    [0.532, 0.055, 0.057, -0.018, 0, 0.68],
  ];
  sheet(
    30,
    folds.length - 1,
    (u, v, i, j) => {
      const [y, w, r, z, x, gain] = folds[j],
        a = (u - 0.5) * tau;
      const crease = 0.021 * sin(a + j * 0.52);
      return [
        x + w * sin(a),
        y + crease + 0.004 * sin(3 * a + 0.81 * j),
        z - r * cos(a),
        [wine, 0xb31f1f, vermilion, wine, poppy, vermilion, 0xff5733, 0xc02923, poppy, wine][j],
        gain,
      ];
    },
    true,
  );
  oval(0xc12621, 0.12, 0.486, 0.095, 0.058, 0.052, 0.062);
  // Tiny woven chevrons follow the scarf's bias cut.
  paint(cloth, 0.04);
  for (let i = 0; i < 2; i++) {
    const y = 0.363 + 0.011 * i;
    cord(
      i ? 0xf88c32 : 0xffbc55,
      [
        [-0.039, y + 0.038, -0.143],
        [-0.004, y + 0.018, -0.153],
        [0.026, y, -0.158],
        [0.056, y + 0.018, -0.145],
        [0.082, y + 0.034, -0.131],
      ],
      (u) => 0.001 + 0.0018 * sin(u * PI),
      5,
      15,
    );
  }
  paint(cloth, 0.45);
  const links = [];
  const count = 10,
    step = new T.Vector3(0.044, -0.004, 0.047);
  for (let j = 0; j <= count; j++) {
    links.push(j ? bone(links[j - 1], step.x, step.y, step.z) : bone(torso, 0.133, 0.495, 0.106));
  }
  for (const back of [false, true]) {
    sheet(
      8,
      count * 4,
      (u, v, i, j) => {
        const at = v * count;
        const index = min(count, Math.ceil(at));
        select(links[index]);
        const blend = index - at;
        const d = at - index;
        const taper = 1 - 0.31 * v + 0.08 * sin(PI * v);
        const rise = (u - 0.5) * 0.109 * taper;
        const fold = 0.014 * cos(8 * u + v * 8) * sin(v * PI) - 0.011 * (u - 0.5);
        const fork = v > 0.99 ? 0.016 * (1 - abs(u - 0.5) * 2) : 0;
        const tint =
          i === 0 || i === 8
            ? wine
            : i === 1 || j === 36 || j === 38
              ? 0xffb548
              : i === 7 || j === 39
                ? 0xca2622
                : i === 3
                  ? 0xff4922
                  : vermilion;
        return [
          d * step.x - fold - fork,
          d * step.y + rise,
          d * step.z + fold - fork + (back ? -0.001 : 0.001),
          tint,
          0.96 + 0.12 * sin(5 * u + 7 * v),
          blend,
        ];
      },
      back,
    );
  }
  let wind,
    pull = 0;
  return (t, travel, turn, stride, phase, lift, yaw, dt, squall, spread) => {
    // Draw the free end into the knot as the two wing streamers unroll.
    links[0].scale.setScalar(1 - 0.96 * spread);
    // Transform the meadow breeze into the character's frame and let the
    // relative headwind take over at speed. The tip lags turns and sags.
    const wx = cos(yaw) + 0.24 * sin(yaw),
      wz = sin(yaw) - 0.24 * cos(yaw);
    const target = Math.atan2(
      (0.94 + 1.61 * squall) * wx + 0.09,
      1.04 + (0.74 + 0.215 * squall) * wz + 2.8 * travel,
    );
    wind = mix(wind ?? target, target, 1 - Math.exp(-dt * 5));
    pull = mix(pull, travel, 1 - Math.exp(-dt * 6));
    const gust = sin(t * 1.57 + 0.62 * sin(t * 2.1));
    for (let j = 0; j <= count; j++) {
      const node = links[j];
      if (j === 0) {
        node.rotation.set(
          0.123 + 0.176 * pull - 0.159 * squall * (1 - 0.73 * pull),
          -0.55 + 0.61 * wind + 0.073 * gust,
          -0.061 + 0.053 * pull,
          'YXZ',
        );
      } else {
        const v = j / count;
        const ripple =
          sin(5.4 * t + 0.42 * sin(1.22 * t) - 0.88 * j) + 0.34 * stride * sin(tau * 2 * phase - j * 0.27);
        const sag = (0.034 + 0.133 * v) * (1 - 0.69 * pull - 0.27 * lift) * (1 - 0.62 * squall);
        node.rotation.set(
          sag - 0.028 * gust + (0.092 + 0.048 * squall) * ripple,
          (0.66 * wind - 0.184) * 0.122 + 0.049 * sin(t * 3.13 - 0.72 * j) + 0.047 * turn * v,
          -0.72 * sag - (0.063 + 0.029 * squall) * ripple + 0.014 * lift,
          'YXZ',
        );
      }
    }
  };
}

function makePack({ loft, cord, block, oval, sheet, paint }) {
  paint(hide, 0.67);
  // Curved, leather-bound canvas satchel.
  loft(
    0x74452e,
    [
      [0.035, 0.137, 0.072, 0.191, 0, 0.77],
      [0.054, 0.16, 0.092, 0.191],
      [0.24, 0.163, 0.095, 0.193],
      [0.295, 0.153, 0.092, 0.193],
      [0.323, 0.14, 0.07, 0.193],
    ],
    20,
    0.43,
    0.024,
  );
  block(0x693625, 0, 0.161, 0.271, 0.137, 0.092, 0.04, 0.32);
  block(0x97532c, 0, 0.16, 0.284, 0.131, 0.085, 0.038, 0.41);
  loft(
    0xa75c32,
    [
      [0.204, 0.121, 0.045, 0.263, 0, 0.56],
      [0.223, 0.149, 0.061, 0.253],
      [0.258, 0.165, 0.072, 0.246],
      [0.308, 0.163, 0.068, 0.237],
      [0.338, 0.148, 0.049, 0.222],
    ],
    20,
    0.37,
  );
  paint(hide, 0.2);
  cord(
    0xeda457,
    [
      [-0.134, 0.248, 0.306],
      [-0.079, 0.224, 0.314],
      [0, 0.217, 0.316],
      [0.079, 0.224, 0.314],
      [0.134, 0.248, 0.306],
    ],
    0.0025,
  );
  for (const s of sides) {
    const x = 0.092 * s;
    block(dark, x, 0.207, 0.322, 0.017, 0.095, 0.008, 0.12);
    block(leather, x, 0.198, 0.329, 0.014, 0.089, 0.004, 0.13);
    // Pale saddle stitching around each leather tab.
    for (const edge of sides)
      for (let n = 0; n < 11; n++) {
        const px = x + edge * 0.0103,
          py = 0.114 + n * 0.016;
        if (n === 3 || n === 4 || n === 5) continue;
        cord(
          0xf2b363,
          [
            [px, py, 0.3336],
            [px, py + 0.009, 0.3336],
          ],
          0.00105,
          4,
          1,
        );
      }
    block(trim, s * 0.15, 0.159, 0.181, 0.034, 0.082, 0.064, 0.3);
    block(dark, s * 0.151, 0.212, 0.187, 0.036, 0.023, 0.069, 0.27);
    block(0x914127, s * 0.15, 0.22, 0.182, 0.04, 0.026, 0.073, 0.24);
    paint(metal, 0.22);
    block(brass, x, 0.18, 0.334, 0.023, 0.02, 0.004);
    block(dark, x, 0.18, 0.34, 0.015, 0.013, 0.004);
    oval(brass, x, 0.146, 0.337, 0.005, 0.006, 0.003, 6);
    paint(hide, 0.19);
    for (let k = 0; k < 2; k++) oval(dark, x, 0.234 + k * 0.02, 0.3338, 0.0025, 0.003, 0.001, 6);
    // Two carved fir branches frame the compass clasp.
    cord(
      0xf1ae61,
      [
        [s * 0.016, 0.22, 0.324],
        [s * 0.048, 0.23, 0.325],
        [s * 0.061, 0.253, 0.324],
        [s * 0.065, 0.278, 0.319],
      ],
      0.00175,
      5,
      10,
    );
    for (let k = 0; k < 3; k++) {
      const u = 0.04 + 0.011 * k,
        v = 0.222 + 0.013 * k;
      cord(
        0xd78b42,
        [
          [s * u, v, 0.325],
          [s * (u - 0.003), v + 0.008, 0.326],
          [s * (u - 0.012), v + 0.014, 0.323],
        ],
        (f) => 0.0029 * sin(PI * f) + 0.0008,
        5,
        6,
      );
      if (k < 2)
        cord(
          0xffc478,
          [
            [s * u, v, 0.325],
            [s * (u + 0.012), v - 0.002, 0.324],
            [s * (u + 0.022), v + 0.002, 0.323],
          ],
          (f) => 0.0026 * sin(PI * f) + 0.0008,
          5,
          6,
        );
    }
    cord(
      trim,
      [
        [s * 0.123, 0.12, 0.306],
        [s * 0.102, 0.091, 0.316],
        [s * 0.01, 0.088, 0.322],
      ],
      0.003,
      5,
    );
  }
  // Brass and enamel compass rose inset in the clasp.
  paint(metal, 0.18);
  oval(brass, 0, 0.257, 0.324, 0.035, 0.035, 0.006, 16);
  paint(hide, 0.08);
  oval(0x145357, 0, 0.257, 0.327, 0.029, 0.029, 0.006, 16);
  paint(metal, 0.085);
  sheet(8, 1, (u, v, i) => {
    const a = tau * u,
      r = (i % 2 ? 0.008 : 0.026) * v;
    return [sin(a) * r, 0.257 + cos(a) * r, 0.335, 0xffdf88];
  });
  paint(hide, 0.1);
  oval(0x8d2b29, 0, 0.257, 0.336, 0.0058, 0.0058, 0.003, 8);
  paint(cloth, 0.04);
  // Stamped peaks in the flap, using the same motif as the sleeve patch.
  for (const [dy, dz, tint] of [
    [0, 0.322, 0x663423],
    [0.004, 0.324, 0xd98e50],
  ]) {
    cord(
      tint,
      [
        [-0.081, 0.132 + dy, dz],
        [-0.048, 0.141 + dy, dz],
        [-0.035, 0.157 + dy, dz],
        [-0.02, 0.143 + dy, dz],
        [0.003, 0.171 + dy, dz],
        [0.04, 0.138 + dy, dz],
        [0.058, 0.147 + dy, dz],
        [0.08, 0.119 + dy, dz],
      ],
      0.00225,
      4,
      15,
    );
  }
  // Coiled wool bedroll, contrasting selvage, spiral ends and straps.
  const y = 0.346,
    z = 0.23;
  paint(cloth, 0.6);
  sheet(20, 36, (u, v, i, j) => {
    const a = tau * u,
      x = (v - 0.5) * 0.402,
      k = abs(j - 18);
    const r = 0.059 + 0.003 * sin(a * 3 + x * 44) + 0.001 * cos(a * 8) - 0.004 * sat(k - 17);
    const tint = k === 17 || k === 12 ? 0xd2d5ad : k === 16 ? 0x448489 : k === 15 ? 0x103a44 : 0x27636c;
    return [x, y + r * cos(a), z + r * sin(a), tint, 0.93 + 0.087 * sin(6 * a + x * 11) + 0.06 * cos(x * 41)];
  });
  for (const s of sides) {
    oval(0x21535b, s * 0.199, y, z, 0.006, 0.055, 0.055, 14);
    const spiral = Array.from({ length: 34 }, (_, j) => {
      const r = 0.006 + j * 0.00143;
      return [0.205 * s, y + r * cos(j * 0.48), z + r * sin(j * 0.48)];
    });
    paint(cloth, 0.09);
    cord(0x558887, spiral, 0.004, 5, 36);
    paint(hide, 0.27);
    sheet(20, 4, (u, v, i, j) => {
      const a = tau * u,
        r = 0.065;
      return [
        s * 0.091 + 0.038 * (v - 0.5),
        y + r * cos(a),
        z + r * sin(a),
        j === 0 || j === 4 ? trim : dark,
      ];
    });
    block(leather, s * 0.092, 0.298, 0.306, 0.018, 0.048, 0.014);
    paint(metal, 0.11);
    oval(brass, s * 0.092, 0.288, 0.321, 0.006, 0.006, 0.004, 6);
  }
  paint(hide, 0.3);
  block(dark, -0.142, 0.233, 0.252, 0.024, 0.026, 0.038);
  block(brass, -0.143, 0.224, 0.279, 0.024, 0.006, 0.008);
  // A small camp axe with an ash handle, grip winding and a bright ground edge.
  cord(
    0xa75b2c,
    [
      [0.117, -0.14, 0.249],
      [0.17, 0.033, 0.204],
      [0.185, 0.11, 0.187],
    ],
    0.021,
    9,
  );
  oval(dark, 0.118, -0.139, 0.249, 0.022, 0.014, 0.022, 8);
  for (let i = 0; i < 4; i++)
    cord(
      i % 2 ? trim : leather,
      [
        [0.118 + i * 0.005, -0.139 + i * 0.017, 0.249 - i * 0.005],
        [0.124 + i * 0.005, -0.121 + i * 0.017, 0.244 - i * 0.005],
      ],
      0.023,
      8,
      1,
    );
  block(dark, 0.171, 0.048, 0.181, 0.03, 0.04, 0.032);
  paint(metal, 0.25);
  block(0x69758a, 0.183, 0.095, 0.181, 0.041, 0.035, 0.032);
  loft(
    0xb3c2cc,
    [
      [0.017, 0.017, 0.009, 0.18, 0.242],
      [0.059, 0.042, 0.018, 0.18, 0.217],
      [0.105, 0.039, 0.024, 0.18, 0.21],
      [0.118, 0.027, 0.019, 0.18, 0.205],
    ],
    8,
    0.35,
  );
  cord(
    0xf8f3db,
    [
      [0.256, 0.016, 0.18],
      [0.253, 0.064, 0.18],
      [0.246, 0.1, 0.18],
    ],
    0.005,
  );
  paint(cloth, 0.25);
}

function makeRope({ cord }) {
  for (let i = 0; i < 4; i++) {
    const x = -0.047 + 0.002 * i,
      y = -0.289 + 0.021 * i,
      z = 0.035 + 0.005 * i;
    cord(
      [0x9b7445, 0xe7bd79, 0xd2a267, 0xf0d194][i],
      [
        [0, 0, 0],
        [x - 0.021, -0.117, z],
        [x - 0.065 + 0.016 * i, y + 0.05, z],
        [x - 0.021, y, z],
        [x + 0.046 - 0.009 * i, y + 0.017, z],
        [x + 0.052 - 0.007 * i, -0.078, z],
        [0, 0, 0],
      ],
      0.008,
      6,
      21,
    );
  }
}

function makeHead({ loft, cord, oval, bone, paint, sheet, select }, head) {
  paint(face, 0.51);
  // At the cheek, the face turns very gently, then sharply at the jaw.
  const profile = [
    [0.002, 0.013, 0.038, -0.071, 0, 0.81],
    [0.012, 0.034, 0.063, -0.05, 0, 0.86],
    [0.034, 0.068, 0.089, -0.029, 0, 0.96],
    [0.062, 0.091, 0.107, -0.014],
    [0.085, 0.105, 0.114, -0.008],
    [0.117, 0.108, 0.112, -0.007],
    [0.153, 0.113, 0.115, -0.005, 0, 0.98],
    [0.183, 0.115, 0.119, -0.004, 0, 0.85],
    [0.226, 0.108, 0.108, 0, 0, 0.76],
    [0.254, 0.082, 0.082],
    [0.271, 0.038, 0.032],
  ];
  loft(skin, profile, 64, 0.846);
  const curve = (x, y) => {
    let i = 0;
    while (profile[i + 1][0] < y) ++i;
    const at = (k) =>
      mix(profile[i][k], profile[i + 1][k], sat((y - profile[i][0]) / (profile[i + 1][0] - profile[i][0])));
    return at(3) - at(2) * Math.pow(sat(1 - Math.pow(abs(x) / at(1), 2 / 0.846)), 0.423);
  };
  const line = (tint, points, radius, z = 0.0019) => {
    cord(
      tint,
      points.map(([x, y]) => [x, y, curve(x, y) - z]),
      radius,
      6,
      8,
    );
  };
  paint(face, 0.13);
  loft(
    0xffc298,
    [
      [0.073, 0.004, 0.004, -0.119, 0, 0.68],
      [0.078, 0.008, 0.008, -0.121, 0, 0.89],
      [0.082, 0.006, 0.012, -0.122, 0, 1.055],
      [0.087, 0.004, 0.009, -0.121, 0, 1.025],
      [0.102, 0.005, 0.004, -0.118],
      [0.12, 0.007, 0.002, -0.116],
    ],
    14,
  );
  paint(iris, 0);
  const mouth = bone(head);
  const brows = [],
    pupils = [];
  line(
    0x783133,
    [
      [-0.021, 0.054],
      [-0.011, 0.05],
      [0.001, 0.049],
      [0.013, 0.051],
      [0.019, 0.052],
    ],
    (f) => 0.00025 + 0.00108 * sin(f * PI) + 0.00097 * sin(f * tau) ** 2,
  );
  line(
    0xffdac2,
    [
      [-0.008, 0.044],
      [0, 0.043],
      [0.008, 0.044],
    ],
    0.001,
  );
  // A dark inner lip and a slim tooth highlight open as the smile widens.
  const lips = bone(head, 0, 0.049);
  sheet(
    24,
    6,
    (u, v) => {
      const x = (u - 0.5) * 0.037;
      const arch = 4 * u * (1 - u);
      const y = 0.0034 * (1 - arch) - 0.0105 * (1 - v) * Math.pow(arch, 0.78);
      const shade = v > 0.82 && arch > 0.36 ? 0xffebd2 : v < 0.34 ? 0xda5451 : 0x70232f;
      return [x, y, curve(x, 0.049 + y) - 0.0025, shade];
    },
    true,
  );
  for (const s of sides) {
    select(head);
    paint(face, 0.33);
    oval(0xf7ae7c, 0.108 * s, 0.103, 0.002, 0.023, 0.033, 0.023, 12);
    paint(face, 0.08);
    oval(0xd27151, 0.12 * s, 0.106, -0.009, 0.012, 0.02, 0.015);
    paint(metal, 0.16);
    const hoop = [];
    for (let j = 0; j <= 17; j++) {
      const a = (j / 17) * tau;
      hoop.push([s * (0.119 + 0.006 * cos(a)), 0.073 + 0.011 * sin(a), -0.008 + 0.007 * cos(a)]);
    }
    cord(0xffd170, hoop, 0.00223, 6, 17);
    oval(brass, 0.121 * s, 0.08, -0.006, 0.005, 0.006, 0.005);
    paint(iris, 0);
    brows.push(bone(head));
    line(
      hair,
      [
        [s * 0.022, 0.143],
        [s * 0.045, 0.151],
        [s * 0.066, 0.151],
        [s * 0.081, 0.146],
      ],
      (f) => 0.0004 + 0.0045 * sin((0.19 + 0.81 * f) * PI),
    );
    select(head);
    line(
      0xd48269,
      [
        [s * 0.029, 0.133],
        [s * 0.049, 0.137],
        [s * 0.074, 0.133],
      ],
      (f) => 0.0014 * sin(PI * f),
    );
    for (let i = 0; i < 6; ++i) {
      const x = s * (0.035 + 0.008 * i + 0.0012 * sin(i * 3.7)),
        y = 0.085 + 0.0037 * sin(i * 3.63 + s);
      oval(
        i % 2 ? 0xda795b : 0xeb885d,
        x,
        y,
        curve(x, y) - 0.001,
        0.0011 + 0.00023 * sin(i * 1.5),
        0.00125,
        0.001,
        6,
      );
    }
  }
  const eyes = bone(head, 0, 0.113);
  paint(iris, 0);
  for (const s of sides) {
    // A single upper lash silhouette flares at the outside corner. The
    // sclera and iris share the cheek curvature, even in profile.
    const bounds = (u) => {
      const h = Math.pow(max(0, sin(PI * u)), 0.72);
      const middle = 0.108 + 0.006 * u;
      return [middle - 0.0127 * h, middle + (0.0168 + 0.0022 * u) * h];
    };
    const eyeX = (u) => s * (0.019 + u * 0.059);
    sheet(
      24,
      6,
      (u, v) => {
        const x = eyeX(u),
          [a, b] = bounds(u),
          y = mix(a, b, v);
        return [x, y - 0.113, curve(x, y) - 0.00165, v > 0.79 ? 0xd5b5b1 : v < 0.1 ? 0xffedde : 0xfff9ed];
      },
      s > 0,
    );
    sheet(
      24,
      3,
      (u, v) => {
        const x = eyeX(u),
          y = bounds(u)[1] + (v - 0.31) * (0.0011 + 0.0053 * sin(PI * u) + 0.0031 * u);
        return [x, y - 0.113, curve(x, y) - 0.0056, v > 0.82 ? 0x542830 : 0x211324];
      },
      s > 0,
    );
    pupils.push(bone(eyes));
    const center = 0.046 * s;
    // Paint the limbal ring, a shaded upper lid and a broken band of
    // gold reflected in the lower iris, followed by two pin lights.
    sheet(32, 9, (u, v, i, j) => {
      const x = center + cos(tau * u) * v * 0.0149;
      const y = 0.1123 + sin(tau * u) * v * 0.0158;
      const glow = cos(91 * u + 8 * v);
      const tint =
        j === 9
          ? 0x27152a
          : j === 8
            ? 0x61302b
            : y > 0.119
              ? 0x412030
              : y > 0.113
                ? 0x7f4030
                : y > 0.109
                  ? 0xac5324
                  : j === 6
                    ? 0xffc751
                    : 0xef7f26;
      return [x, y - 0.113, curve(x, y) - 0.00345, tint, 1 + glow * 0.14];
    });
    sheet(20, 3, (u, v) => {
      const x = center + cos(tau * u) * v * 0.0071,
        y = 0.1147 + sin(tau * u) * v * 0.0097;
      return [x, y - 0.113, curve(x, y) - 0.00435, y > 0.11 ? 0x28152a : 0x562430];
    });
    for (const [dx, dy, r, tint] of [
      [0.0057, 0.0059, 0.00384, 0xffffff],
      [0.0097, 0.0016, 0.00135, 0xffeee0],
      [-0.0068, -0.0067, 0.00198, 0xfff5b6],
      [-0.0035, -0.0095, 0.00107, 0xffedaa],
    ])
      oval(tint, center + dx, dy, curve(center + dx, 0.113 + dy) - 0.0053, r, r, 0.0012, 8);
    select(eyes);
    const trace = (points, radius, tint = 0x391c27) =>
      cord(
        tint,
        points.map(([x, y]) => [s * x, y - 0.113, curve(x, y) - 0.00315]),
        radius,
        5,
        8,
      );
    trace(
      [
        [0.056, 0.1003],
        [0.068, 0.103],
        [0.076, 0.111],
        [0.081, 0.118],
      ],
      (f) => 0.0002 + 0.00137 * sin(PI * f),
    );
    trace(
      [
        [0.069, 0.126],
        [0.076, 0.119],
        [0.083, 0.122],
      ],
      (f) => 0.0032 * (1 - f) + 0.00036,
    );
    trace(
      [
        [0.056, 0.0965],
        [0.063, 0.097],
        [0.069, 0.1],
      ],
      (f) => 0.00065 * sin(PI * f),
      0xc36d56,
    );
    trace(
      [
        [0.023, 0.111],
        [0.025, 0.107],
        [0.028, 0.105],
      ],
      (f) => 0.00086 * sin(f * PI),
      0x97413c,
    );
  }
  return { eyes, brows, pupils, mouth, lips };
}

function makeHair({ oval, paint, sheet, bone, cord }, head) {
  paint(locks, 0.53);
  oval(0x201e2a, 0, 0.164, 0.05, 0.133, 0.128, 0.114, 20);
  oval(0x211e2b, 0, 0.213, -0.003, 0.129, 0.092, 0.126, 20);
  // Each tress is a tapered, flattened ribbon. The central ridge catches
  // the sky; two thin enamel streaks follow the sweep rather than the camera.
  function lock(points, width, normal, offset = 0) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    const outward = new T.Vector3(...normal).normalize();
    const ink = width < 0.019 ? 0.22 : 0.45;
    const steps = width < 0.019 ? 10 : 14,
      samples = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const tangent = path.getTangent(t);
      const a = outward.clone().cross(tangent).normalize();
      const b = tangent.clone().cross(a);
      const q = path.getPoint(t);
      const scale = width * Math.pow(1 - t, 1.11) * (0.73 + 1.14 * sin(t * PI));
      samples.push({ a, b, q, scale });
    }
    sheet(12, steps, (u, v, j, i) => {
      paint(locks, ink * sat(6 * (1 - v)));
      const { a, b, q, scale } = samples[i];
      const x = cos(tau * u),
        y = sin(tau * u);
      const w = x * scale,
        d = y * scale * (0.45 + 0.21 * (1 - abs(x)));
      const shine = v + 0.092 * x + 0.035 * cos(12 * x) + offset;
      const color =
        y < 0.1
          ? 0x181822
          : shine > 0.275 && shine < 0.42 && j !== 2
            ? 0x54414c
            : j === 2 || j === 4
              ? 0x3c313e
              : 0x292632;
      return [
        q.x + a.x * w + b.x * d,
        q.y + a.y * w + b.y * d,
        q.z + a.z * w + b.z * d,
        color,
        (1.04 - 0.39 * v) * (0.86 + 0.14 * cos(j * 6 + offset * 21)),
      ];
    });
    paint(locks, 0);
    // Tapered lines of reflected sky break up the larger silhouettes.
    if (width > 0.03 && offset > -0.12) {
      const filament = (start, stop, angle, tint, radius) => {
        const points = [];
        for (let k = start; k <= stop; k++) {
          const { a, b, q, scale } = samples[k];
          const theta = angle + 0.14 * sin(k * 0.33 + offset * 20);
          const x = cos(theta),
            y = sin(theta);
          const w = x * scale,
            d = y * scale * (0.45 + 0.21 * (1 - abs(x)));
          points.push(q.clone().addScaledVector(a, w).addScaledVector(b, d).toArray());
        }
        cord(tint, points, (f) => radius * Math.pow(max(0, sin(f * PI)), 0.55), 4, stop - start);
      };
      filament(5, 13, 2.41, 0x161422, 0.00146);
      filament(3, 8, 1.36, 0x957270, 0.00115);
    }
  }
  for (let i = 0; i <= 11; i++) {
    const a = (i / 11 - 0.5) * 3.28;
    const x = sin(a),
      z = cos(a),
      y = 0.047 + 0.024 * cos(i * 4.7);
    lock(
      [
        [0.077 * x, 0.199, 0.047 + 0.069 * z],
        [0.117 * x, 0.136, 0.038 + 0.101 * z],
        [0.116 * x - 0.006, 0.091, 0.035 + 0.117 * z],
        [0.143 * x - 0.039, y, 0.029 + 0.135 * z],
      ],
      0.042,
      [x, 0, z],
      -0.22,
    );
  }
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10 - 0.5) * 3.47;
    const x = sin(a),
      z = cos(a);
    lock(
      [
        [0.043 + 0.019 * x, 0.276, -0.019 + 0.033 * z],
        [0.109 * x + 0.019, 0.246, 0.027 + 0.099 * z],
        [0.136 * x - 0.022, 0.176, 0.027 + 0.128 * z],
        [0.166 * x - 0.051, 0.125 + 0.023 * cos(i * 3.8), 0.035 + 0.146 * z],
      ],
      0.062,
      [x, 0.46, z],
      0.08 * sin(i * 1.6),
    );
  }
  for (const s of sides) {
    lock(
      [
        [s * 0.037, 0.276, -0.045],
        [s * 0.093, 0.214, -0.067],
        [s * 0.113, 0.142, -0.054],
        [s * 0.102, 0.075, -0.073],
      ],
      0.044,
      [s, 0.3, -0.46],
    );
    lock(
      [
        [s * 0.047, 0.252, -0.04],
        [s * 0.114, 0.205, -0.045],
        [s * 0.13, 0.155, -0.031],
        [s * 0.117, 0.113, -0.035],
      ],
      0.036,
      [s, 0.15, -0.5],
    );
  }
  // An offset part and individual forelocks leave room for the expression.
  for (const [x, y, bend, width] of [
    [-0.116, 0.108, -0.028, 0.026],
    [-0.12, 0.158, -0.025, 0.045],
    [-0.082, 0.137, -0.048, 0.05],
    [-0.041, 0.167, -0.044, 0.048],
    [-0.018, 0.134, -0.038, 0.032],
    [0.007, 0.166, -0.029, 0.034],
    [0.097, 0.134, 0.039, 0.048],
    [0.109, 0.108, 0.011, 0.035],
  ]) {
    lock(
      [
        [0.046, 0.283, -0.037],
        [x * 0.22 + 0.036, 0.254, -0.113],
        [x * 0.58, 0.205, -0.143 + 3.2 * x * x],
        [x - bend * 0.51, y + 0.034, -0.148 + 3.8 * x * x],
        [x, y, -0.147 + 3.4 * x * x],
      ],
      width,
      [x * 4, 0.21, -1],
      0.043 * cos(x * 44),
    );
  }
  paint(locks, 0.27);
  // An arc across the part, two loose strands and a pair of swept tips.
  for (const s of sides) {
    lock(
      [
        [0.04, 0.277, -0.064],
        [0.032 + s * 0.048, 0.255, -0.123],
        [0.049 + s * 0.069, 0.213, -0.11],
        [0.059 + s * 0.083, 0.196, -0.097],
        [0.075 + s * 0.087, 0.186, -0.097],
      ],
      0.011,
      [s * 0.52, 0.4, -1],
    );
    lock(
      [
        [s * 0.11, 0.164, -0.073],
        [s * 0.113, 0.123, -0.076],
        [s * 0.102, 0.095, -0.085],
        [s * 0.097, 0.071, -0.078],
      ],
      0.012,
      [s, 0.05, -0.8],
    );
    lock(
      [
        [s * 0.094, 0.148, 0.081],
        [s * 0.122, 0.112, 0.093],
        [s * 0.144, 0.105, 0.102],
        [s * 0.166, 0.114, 0.1],
      ],
      0.013,
      [s, 0, 0.75],
    );
  }
  lock(
    [
      [0.044, 0.267, -0.079],
      [0.016, 0.234, -0.139],
      [-0.005, 0.19, -0.154],
      [-0.018, 0.16, -0.153],
      [-0.037, 0.146, -0.141],
    ],
    0.013,
    [-0.13, 0.13, -1],
  );
  const crown = bone(head, 0, 0.24);
  paint(locks, 0.275);
  lock(
    [
      [0.055, 0.016, -0.036],
      [0.011, 0.073, -0.038],
      [-0.08, 0.081, 0.024],
      [-0.133, 0.048, 0.105],
      [-0.158, 0.054, 0.138],
    ],
    0.012,
    [0, 1, 0.21],
  );
  lock(
    [
      [0.047, 0.018, -0.02],
      [0.056, 0.08, 0.052],
      [0.09, 0.079, 0.093],
      [0.114, 0.046, 0.094],
    ],
    0.01,
    [0.5, 1, 0.4],
  );
  paint(locks, 0.41);
  lock(
    [
      [0.054, 0.006, -0.093],
      [0.003, 0.059, -0.031],
      [-0.094, 0.043, 0.074],
      [-0.156, -0.017, 0.104],
      [-0.211, -0.003, 0.078],
    ],
    0.047,
    [-0.6, 1, 0.46],
  );
  lock(
    [
      [0.07, -0.017, -0.067],
      [0.086, 0.032, 0.032],
      [0.015, 0.033, 0.138],
      [-0.077, -0.039, 0.178],
      [-0.138, -0.056, 0.156],
    ],
    0.039,
    [0, 0.5, 1],
  );
  lock(
    [
      [0.047, -0.017, 0.084],
      [-0.052, -0.058, 0.131],
      [-0.146, -0.085, 0.101],
      [-0.199, -0.063, 0.044],
    ],
    0.033,
    [-0.8, 0, 0.63],
  );
  lock(
    [
      [0.076, 0.004, -0.012],
      [0.026, 0.067, -0.01],
      [-0.035, 0.079, 0.032],
      [-0.111, 0.052, 0.018],
    ],
    0.038,
    [0, 1, 0.4],
  );
  lock(
    [
      [0.071, 0.004, 0.013],
      [0.004, 0.084, 0.041],
      [-0.039, 0.066, 0.037],
    ],
    0.015,
    [0, 1, 0.44],
  );
  lock(
    [
      [0.031, 0.024, -0.047],
      [0.111, 0.019, -0.028],
      [0.158, -0.018, -0.039],
      [0.181, -0.058, -0.051],
    ],
    0.039,
    [0.79, 0.34, -0.475],
  );
  return crown;
}

function makeArm({ bone, loft, oval, cord, paint, block, sheet }, torso, s) {
  paint(cloth, 0.64);
  const shoulder = bone(torso, 0.18 * s, 0.403, -0.004);
  loft(
    oilskin,
    [
      [-0.283, 0.066, 0.068, 0.002, 0, 0.74],
      [-0.234, 0.076, 0.075, 0, 0, 0.94],
      [-0.206, 0.075, 0.079],
      [-0.185, 0.064, 0.07, 0, 0, 0.77],
      [-0.173, 0.074, 0.081, 0.001, 0, 1.12],
      [-0.135, 0.071, 0.081, -0.006, 0, 0.94],
      [-0.058, 0.084, 0.086],
      [0.013, 0.073, 0.079],
      [0.046, 0.052, 0.067, 0, -s * 0.017],
      [0.065, 0.029, 0.042, 0, -s * 0.033, 1.08],
    ],
    14,
    1,
    0.06,
  );
  // Woven shoulder tab with embroidered twin peaks.
  paint(cloth, 0.2);
  const tab = (x, y, z, w, h, d, tint) => block(tint, s * x, y, z, d, h, w, 0.3);
  tab(0.079, -0.083, -0.003, 0.039, 0.044, 0.008, leather);
  tab(0.085, -0.083, -0.003, 0.034, 0.039, 0.005, 0x285659);
  cord(
    wool,
    [
      [s * 0.091, -0.097, -0.023],
      [s * 0.091, -0.072, -0.009],
      [s * 0.091, -0.096, 0.002],
      [s * 0.091, -0.065, 0.012],
      [s * 0.091, -0.096, 0.023],
    ],
    0.0034,
    5,
    8,
  );
  cord(
    amber,
    [
      [s * 0.052, 0.047, 0.009],
      [s * 0.082, -0.048, 0.018],
      [s * 0.075, -0.173, 0.025],
    ],
    0.003,
  );
  paint(cloth, 0.67);
  const elbow = bone(shoulder, 0, -0.278, 0);
  loft(
    oilskin,
    [
      [-0.063, 0.068, 0.07, 0, 0, 0.74],
      [-0.03, 0.08, 0.082],
      [-0.003, 0.082, 0.079, 0, 0, 0.83, 0.4],
      [0.022, 0.078, 0.076, 0, 0, 1, 0.71],
      [0.051, 0.067, 0.07, 0, 0, 0.85, 1],
    ],
    14,
    0.94,
    0.065,
  );
  loft(
    amber,
    [
      [-0.092, 0.064, 0.063],
      [-0.081, 0.073, 0.076],
      [-0.048, 0.073, 0.072],
      [-0.043, 0.06, 0.066, 0, 0, 0.72],
    ],
    14,
    0.93,
    0.028,
  );
  paint(cloth, 0.16);
  loft(
    wool,
    [
      [-0.115, 0.049, 0.05],
      [-0.1, 0.061, 0.061],
      [-0.074, 0.058, 0.062],
    ],
    20,
    0.94,
    0.025,
  );
  loft(
    0x9e4915,
    [
      [-0.064, 0.077, 0.082],
      [-0.057, 0.077, 0.083],
    ],
    15,
    0.93,
    0.024,
  );
  paint(hide, 0.24);
  block(leather, s * 0.071, -0.059, 0, 0.011, 0.045, 0.015, 0.34);
  paint(metal, 0.08);
  oval(brass, s * 0.082, -0.079, 0, 0.004, 0.007, 0.007, 8);
  paint(face, 0.58);
  loft(skin, [
    [-0.264, 0.029, 0.032],
    [-0.224, 0.031, 0.033],
    [-0.134, 0.047, 0.049],
    [-0.092, 0.049, 0.05, 0, 0, 0.77],
    [-0.064, 0.048, 0.05, 0, 0, 0.67],
  ]);
  paint(hide, 0.39);
  loft(
    dark,
    [
      [-0.264, 0.033, 0.036],
      [-0.228, 0.035, 0.043],
      [-0.178, 0.042, 0.046],
    ],
    16,
    0.96,
    0.031,
  );
  for (let i = 0; i < 2; i++) {
    const y = -0.245 + 0.05 * i,
      r = 0.04 + 0.007 * i;
    loft(
      trim,
      [
        [y, r, r + 0.004],
        [y + 0.018, r + 0.001, r + 0.005],
      ],
      14,
    );
    paint(metal, 0.12);
    block(brass, s * r, y + 0.009, 0, 0.004, 0.012, 0.013);
    paint(hide, 0.29);
  }
  const hand = bone(elbow, 0, -0.253, 0);
  loft(
    dark,
    [
      [-0.123, 0.024, 0.035],
      [-0.101, 0.037, 0.048],
      [-0.044, 0.035, 0.048],
      [-0.009, 0.027, 0.038],
      [0.016, 0.026, 0.028],
    ],
    10,
    0.82,
  );
  block(leather, s * 0.031, -0.066, 0, 0.007, 0.033, 0.033, 0.52);
  paint(face, 0.39);
  for (let i = 0; i < 4; ++i)
    oval(skin, -s * 0.008, -0.113 + 0.003 * i, (i - 1.5) * 0.022, 0.025, 0.027, 0.013, 7);
  cord(
    skin,
    [
      [0, -0.036, -0.023],
      [-s * 0.018, -0.069, -0.045],
      [-s * 0.03, -0.094, -0.031],
    ],
    0.016,
  );
  return { shoulder, elbow, hand };
}

function makeLeg({ bone, loft, block, cord, paint, oval, sheet }, hip, s) {
  paint(cloth, 0.61);
  const thigh = bone(hip, s * 0.091, 0, 0);
  loft(
    navy,
    [
      [-0.434, 0.085, 0.092, 0.013, 0, 0.77],
      [-0.377, 0.094, 0.099],
      [-0.335, 0.084, 0.092, 0, 0, 0.72],
      [-0.31, 0.091, 0.092],
      [-0.248, 0.098, 0.101],
      [-0.156, 0.101, 0.104],
      [-0.096, 0.096, 0.105],
      [-0.027, 0.091, 0.095, 0.005, 0, 0.82, 0.43],
      [0.024, 0.074, 0.074, 0, 0, 0.69, 0.88],
    ],
    14,
    0.94,
    0.049,
  );
  paint(cloth, 0.26);
  cord(
    0x4a4b63,
    [
      [s * 0.096, -0.092, 0],
      [s * 0.102, -0.2, 0],
      [s * 0.092, -0.32, 0.014],
      [s * 0.092, -0.405, 0.011],
    ],
    0.004,
  );
  loft(
    0x2a293d,
    [
      [-0.236, 0.106, 0.113],
      [-0.21, 0.107, 0.115],
    ],
    14,
  );
  block(0x242433, s * 0.092, -0.211, 0, 0.013, 0.068, 0.064, 0.24);
  block(0x42465b, s * 0.103, -0.205, 0, 0.014, 0.054, 0.06, 0.18);
  block(0x535267, s * 0.11, -0.172, 0, 0.013, 0.016, 0.061);
  oval(brass, s * 0.124, -0.178, 0, 0.004, 0.005, 0.005, 7);
  paint(cloth, 0.56);
  const knee = bone(thigh, 0, -0.416, 0);
  loft(
    navy,
    [
      [-0.174, 0.078, 0.081, 0.015, 0, 0.68],
      [-0.148, 0.093, 0.101, 0.015],
      [-0.109, 0.086, 0.094, 0.021],
      [-0.075, 0.076, 0.092, 0.019, 0, 0.76],
      [-0.053, 0.092, 0.098, 0.007],
      [-0.01, 0.093, 0.101, 0.002, 0, 0.89, 0.28],
      [0.048, 0.088, 0.096, 0.005, 0, 0.95, 0.96],
    ],
    14,
    0.92,
    0.054,
  );
  loft(
    0x344564,
    [
      [-0.21, 0.067, 0.071, 0.012, 0, 0.71],
      [-0.196, 0.081, 0.082, 0.011],
      [-0.157, 0.081, 0.084, 0.014],
      [-0.15, 0.071, 0.078, 0.01, 0, 0.83],
    ],
    14,
    0.89,
    0.031,
  );
  loft(
    wool,
    [
      [-0.359, 0.051, 0.055, 0.011, 0, 0.76],
      [-0.284, 0.049, 0.057, 0.014],
      [-0.244, 0.056, 0.065, 0.014],
      [-0.216, 0.054, 0.062, 0.014, 0, 0.83],
      [-0.18, 0.056, 0.057, 0.014, 0, 0.68],
    ],
    12,
  );
  paint(cloth, 0.07);
  sheet(
    48,
    7,
    (u, v, i, j) => {
      const a = tau * u,
        y = -0.308 + 0.094 * v;
      const rib = i % 2 ? 0.001 : -0.001;
      return [
        (rib + 0.053 + 0.005 * v) * sin(a),
        y,
        0.014 - (rib + 0.061 + 0.005 * v) * cos(a),
        j === 2 || j === 5 ? 0xc58b55 : wool,
        i % 2 ? 1.04 : 0.77,
      ];
    },
    true,
  );
  paint(hide, 0.51);
  loft(0xb58050, [
    [-0.243, 0.057, 0.066, 0.014],
    [-0.232, 0.057, 0.066, 0.014],
  ]);
  loft(
    leather,
    [
      [-0.393, 0.056, 0.061],
      [-0.361, 0.061, 0.069, 0.004],
      [-0.311, 0.071, 0.076, 0.008],
      [-0.304, 0.067, 0.073, 0.01],
    ],
    12,
  );
  loft(
    dark,
    [
      [-0.323, 0.071, 0.077, 0.009],
      [-0.304, 0.071, 0.078, 0.009],
      [-0.298, 0.064, 0.072, 0.009],
    ],
    12,
  );
  loft(
    trim,
    [
      [-0.367, 0.063, 0.072, 0.006],
      [-0.339, 0.069, 0.076, 0.006],
    ],
    14,
  );
  block(dark, s * 0.062, -0.35, 0, 0.01, 0.017, 0.023);
  paint(metal, 0.16);
  block(brass, s * 0.07, -0.348, 0, 0.005, 0.012, 0.018);
  block(leather, s * 0.075, -0.348, 0, 0.005, 0.007, 0.011);
  paint(hide, 0.57);
  const foot = bone(knee, 0, -0.407, 0);
  loft(
    leather,
    [
      [-0.072, 0.072, 0.145, -0.069, 0, 0.76],
      [-0.045, 0.072, 0.145, -0.069],
      [-0.017, 0.069, 0.134, -0.065],
      [0.001, 0.057, 0.107, -0.04],
      [0.034, 0.057, 0.071, -0.001],
      [0.072, 0.055, 0.061, 0.005],
    ],
    16,
    0.76,
  );
  loft(
    0x312626,
    [
      [-0.108, 0.071, 0.143, -0.069],
      [-0.089, 0.078, 0.153, -0.069],
      [-0.069, 0.076, 0.152, -0.069],
    ],
    16,
    0.73,
  );
  loft(
    trim,
    [
      [-0.074, 0.077, 0.151, -0.069],
      [-0.065, 0.077, 0.151, -0.069],
    ],
    16,
    0.75,
  );
  for (let i = 0; i < 6; ++i) {
    block(0x332627, 0, -0.107, 0.026 - i * 0.041, i === 5 ? 0.047 : 0.062, 0.008, 0.013);
  }
  for (let i = 0; i < 3; ++i) {
    const z = -0.089 - i * 0.024,
      y = 0.037 - i * 0.013;
    for (const side of sides) {
      oval(brass, side * 0.041, y - 0.01, z + 0.008, 0.009, 0.007, 0.006, 7);
      cord(
        0xf9c47c,
        [
          [side * 0.041, y - 0.01, z + 0.008],
          [0, y - 0.001, z - 0.009],
          [-side * 0.041, y - 0.023, z - 0.015],
        ],
        0.0036,
      );
    }
    cord(
      trim,
      [
        [-0.047, y - 0.012, z + 0.016],
        [0, y, z],
        [0.047, y - 0.012, z + 0.016],
      ],
      0.005,
    );
  }
  return {
    thigh,
    knee,
    foot,
    target: new T.Vector3(),
    anchor: new T.Vector3(),
    planted: false,
    ankle: new T.Quaternion(),
    sole: new T.Euler(),
    support: 0,
  };
}

// A single ground-space cycle drives the two legs. During support, the
// contact point moves back one metre per metre travelled. The heel rolls
// down first, and the ankle arcs over the front tread during toe-off.
function targetStep(leg, phase, side, stride, contact, travel, run, grade, cross, root, moving) {
  const support = sat(phase / contact);
  const swing = sat((phase - contact) / (1 - contact));
  const width = stride * contact;
  const heel = 0.164 - 0.095 * run;
  const toe = 0.245 + 0.148 * run;
  // Hermite recovery: keep the backwards velocity at the two ends, but
  // sweep the heel much further behind the hip than in front of it.
  const envelope = swing * (1 - swing);
  const forward =
    width * (0.461 + 0.289 * grade - support + ease(swing)) -
    stride * (1 - contact) * envelope * (1 - 2 * swing) * (1 - 3.27 * envelope);
  const kick = sin(PI * ease(sat(swing / 0.843)));
  const roll =
    (heel * (1 - ease(sat(support * 3.9))) -
      toe * ease(sat((support - 0.61) / 0.39)) +
      (toe + heel) * ease(swing) -
      (0.541 + 0.895 * run) * kick) *
    travel;
  // Release the toe pivot when the heel is folding up behind the body.
  const pivot = 1 - ease(sat(swing * 6.7));
  const strike = ease(sat((swing - 0.73) / 0.27));
  const contactRoll = swing > 0 ? mix(-toe, heel, ease(swing)) * travel : roll;
  const edge = contactRoll > 0 ? -0.066 : 0.201;
  const pivotZ = edge * (1 - cos(contactRoll)) - 0.115 * sin(contactRoll);
  const pivotY = 0.115 * (cos(contactRoll) - 1) - edge * sin(contactRoll);
  let f = forward + side * 0.086 * (1 - travel);
  let x = side * (0.14 - 0.04 * travel + 0.019 * travel * sin(swing * PI));
  const a = cos(root.rotation.y),
    b = sin(root.rotation.y);
  // Anchor a planted tread in the world through a change of heading.
  // Keep the tread's heading as well as its position through a pivot.
  // Allow more room on the outside of the curve, then release as the
  // heel rises to keep the shoe from twisting under the other knee.
  let pivotYaw = 0;
  if (!moving || swing > 0.19) leg.planted = false;
  if (moving && swing === 0 && !leg.planted) {
    leg.anchor.set(root.position.x + a * x - b * f, 0, root.position.z - b * x - a * f);
    leg.planted = true;
    leg.contactYaw = root.rotation.y;
  }
  if (leg.planted) {
    if (swing === 0) {
      const u = leg.anchor.x - root.position.x,
        v = leg.anchor.z - root.position.z;
      leg.sideDelta = side * T.MathUtils.clamp(side * (a * u - b * v - x), -0.118, 0.165);
      leg.frontDelta = T.MathUtils.clamp(-b * u - a * v - f, -0.192, 0.192);
      const twist = leg.contactYaw - root.rotation.y;
      leg.twist = T.MathUtils.clamp(Math.atan2(sin(twist), cos(twist)), -0.73, 0.73);
    }
    const weight = (1 - ease(sat(swing / 0.19))) * travel;
    x += weight * leg.sideDelta;
    f += weight * leg.frontDelta;
    pivotYaw = weight * leg.twist;
  }
  f += (pivot + strike) * pivotZ;
  const clearance = travel * (0.082 + 0.19 * run) * sin(PI * swing);
  const recovery = travel * (0.026 + 0.176 * run) * sin(PI * sat(swing / 0.67)) ** 2;
  const height = 0.115 * Math.hypot(1, grade, cross) + (pivot + strike) * pivotY + clearance + recovery;
  // Lift on the opposite side of the pivot during recovery.
  const minHeight = 0.115 * cos(roll) - (roll > 0 ? 0.066 : 0.201) * sin(roll);
  leg.target.set(x, max(height, minHeight) + grade * f + cross * x, -f);
  leg.sole.set(Math.atan(grade) + roll, pivotYaw - side * (0.113 - 0.079 * travel), Math.atan(cross), 'ZXY');
  leg.support = 1 - ease(sat(7 * envelope));
  leg.bearing = 1 - ease(sat(33 * envelope));
}

// Solve the hip and knee in pelvis space, then cancel the hip's counter-
// rotation in the ankle so the whole sole can lie flat on a bank.
function plant(leg, pelvis, inverseHip, side, front, lift, jump) {
  const { thigh, knee, foot, target, sole, ankle } = leg;
  target.sub(pelvis.position).applyQuaternion(inverseHip).sub(thigh.position);
  const a = 0.416,
    b = 0.407;
  // A soft extension stop keeps the knee moving smoothly through the
  // transition from toe-off to free flight, away from the straight-leg
  // singularity. Full support is solved without damping or phase lag.
  const distance = target.length();
  const soft = 0.722 + 0.092 * leg.support;
  const room = 0.821 - soft;
  const reach = distance < soft ? distance : soft + room * (1 - Math.exp((soft - distance) / room));
  const folded = Math.acos(T.MathUtils.clamp((reach * reach - a * a - b * b) / (2 * a * b), -0.85, 0.998));
  const raised =
    Math.atan2(-target.z, Math.hypot(target.x, target.y)) + Math.atan2(b * sin(folded), a + b * cos(folded));
  const hipRoll = T.MathUtils.clamp(Math.atan2(target.x, -target.y), -0.26, 0.26);
  thigh.rotation.set(raised, 0, hipRoll, 'ZXY');
  knee.rotation.x = -folded;
  ankle.setFromEuler(sole);
  foot.quaternion
    .copy(thigh.quaternion)
    .multiply(knee.quaternion)
    .invert()
    .multiply(inverseHip)
    .multiply(ankle);
  if (lift > 0.001) {
    const up = front ? 1.094 + 0.167 * jump : -0.28 + 0.22 * jump;
    const bend = front ? 1.183 + 0.23 * jump : 1.273 + 0.477 * jump;
    thigh.rotation.set(mix(raised, up, lift), -0.05 * side * lift, mix(hipRoll, 0.124 * side, lift), 'ZXY');
    knee.rotation.x = -mix(folded, bend, lift);
    sole.set((front ? -0.405 : -1.294) - up + bend, 0, 0);
    foot.quaternion.slerp(ankle.setFromEuler(sole), lift);
  }
}

// Reach a moving target without changing the length of the limb. The pole
// chooses the side of the plane on which the elbow or knee opens. Arms and
// legs have opposite hinge directions in the bind pose.
function contactPoses(pelvis, torso, head, arms, legs, pack, rope, crown) {
  const axis = new T.Vector3(),
    lateral = new T.Vector3(),
    up = new T.Vector3(),
    back = new T.Vector3();
  const seat = new T.Vector3(),
    origin = new T.Vector3(),
    aim = new T.Vector3(),
    pole = new T.Vector3();
  const frame = new T.Matrix4(),
    rotation = new T.Quaternion(),
    joint = new T.Quaternion();
  const saddle = new T.Quaternion(),
    chest = new T.Quaternion(),
    angles = new T.Euler();
  function reach(upper, lower, parent, length, bend, amount, exact = false) {
    axis.subVectors(aim, origin);
    const a = -lower.position.y,
      b = length;
    const reachDistance = T.MathUtils.clamp(axis.length(), abs(a - b) + 0.019, a + b);
    const limit = a + b - 0.044;
    const span =
      !exact && bend > 0 && reachDistance > limit
        ? a + b - 0.044 * Math.exp((limit - reachDistance) / 0.044)
        : min(reachDistance, a + b - 0.0005);
    axis.normalize();
    const along = (span * span + a * a - b * b) / (2 * span);
    const out = Math.sqrt(max(0, a * a - along * along));
    pole.addScaledVector(axis, -axis.dot(pole)).normalize();
    up.copy(axis).multiplyScalar(-along).addScaledVector(pole, -out).normalize();
    back.copy(axis).addScaledVector(up, -axis.dot(up)).normalize().multiplyScalar(-bend);
    lateral.crossVectors(up, back).normalize();
    rotation.setFromRotationMatrix(frame.makeBasis(lateral, up, back));
    joint.copy(parent).invert().multiply(rotation);
    upper.quaternion.slerp(joint, amount);
    lower.rotation.x = mix(
      lower.rotation.x,
      bend * Math.acos((span * span - a * a - b * b) / (2 * a * b)),
      amount,
    );
  }

  // Trailing boot in saddle space, from the launch on one side to the
  // other iron. Its highest point passes behind the cantle.
  const arc = new T.CatmullRomCurve3(
    [
      [0.79, -1.265, -0.029],
      [0.741, -0.87, 0.085],
      [0.605, -0.466, 0.339],
      [0.475, -0.075, 0.604],
      [0.15, 0.257, 0.704],
      [-0.265, 0.246, 0.625],
      [-0.561, -0.016, 0.398],
      [-0.551, -0.346, 0.023],
      [-0.395, -0.495, -0.168],
    ].map((p) => new T.Vector3(...p)),
  );
  const range = (lo, hi, v) => ease(sat((v - lo) / (hi - lo)));
  const whistle = (amount) => {
    const { shoulder, elbow, hand } = arms[1];
    // Follow the jaw when the traveler turns to look at the approaching horse.
    origin.copy(shoulder.position);
    aim.set(0.025, -0.002, -0.166).applyQuaternion(head.quaternion).add(head.position);
    pole.set(0.5, -0.82, -0.73);
    reach(shoulder, elbow, chest.identity(), 0.324, 1, amount);
    hand.rotation.set(
      mix(hand.rotation.x, -0.19, amount),
      mix(hand.rotation.y, -0.16, amount),
      mix(hand.rotation.z, 0.089, amount),
    );
  };
  const ridePose = (p, ride, t, turn, breathe, wind, canter, gallop) => {
    const m = sat(p.mount),
      side = p.mountSide > 0 ? 1 : -1;
    const horse = p.horse;
    const dx = horse ? horse.x - p.x : -side * 0.9 * (1 - range(0, 0.62, m));
    const dz = horse ? horse.z - p.z : 0;
    const heading = p.yaw ?? 0;
    seat.set(
      dx * cos(heading) + dz * sin(heading) + (ride.seatX ?? 0),
      ride.seatY + (horse ? horse.y - p.y : 0),
      ride.seatZ + dz * cos(heading) - dx * sin(heading),
    );
    saddle.setFromEuler(angles.set(ride.pitch, 0, ride.roll, 'ZXY'));
    const beat = ride.phase * tau;
    const rise = range(0.105, 0.49, m);
    const vault = sin(PI * range(0.27, 0.855, m));
    const push = sin(PI * range(0, 0.325, m));
    const mount = range(0, 0.31, m) * (1 - range(0.31, 0.81, m));
    const seated = range(0.63, 0.95, m);
    const take = range(0, 0.21, m);
    const follow =
      (0.026 * canter + 0.055 * gallop) * (0.58 + 0.42 * sin(beat - 0.98)) + 0.039 * (ride.lift ?? 0);
    // Fold into the long gallop, or stay upright to absorb a bounding landing.
    const brace = ride.frost
      ? 0.082
      : ride.hart
        ? -0.069 + 0.044 * cos(beat + 1.18)
        : ride.ibex
          ? 0.036 + 0.052 * cos(2 * beat + 2.25)
          : ride.fjord
            ? -0.096
            : ride.unicorn
              ? -0.037
              : 0;
    const tilt = 0.071 + (0.128 + brace) * canter + 0.19 * gallop + 0.042 * canter * sin(beat - 0.74);
    const lean = tilt + 0.261 * mount + 0.233 * vault + 0.13 * (ride.lift ?? 0);
    const hold = 0.045 * canter * sin(beat + 0.32);
    // The lead iron carries the rider's weight. The hips clear the saddle,
    // settle, and then rise with the horse's back as the stride lengthens.
    aim.set(0.01 * canter * sin(beat + 0.71), 0.098 + follow, -0.021 * canter - 0.059 * gallop + hold * 0.45);
    aim.applyQuaternion(saddle).add(seat);
    pelvis.position.y =
      mix(pelvis.position.y, aim.y, rise) - 0.087 * push + 0.167 * vault - 0.021 * sin(PI * seated);
    pelvis.position.x = mix(pelvis.position.x, aim.x, seated) + side * (0.137 * mount + 0.104 * vault);
    pelvis.position.z = mix(pelvis.position.z, aim.z, take) + 0.089 * push - 0.047 * vault;
    rotation.setFromEuler(
      angles.set(
        -0.063 * gallop + 0.029 * canter * sin(beat),
        side * (0.782 * mount - 0.22 * vault),
        -0.147 * side * mount + 0.05 * canter * sin(beat + 0.62),
        'YXZ',
      ),
    );
    pelvis.quaternion.slerp(rotation.premultiply(saddle), take);
    torso.rotation.set(
      mix(torso.rotation.x, -lean + 0.012 * breathe, take),
      mix(torso.rotation.y, side * (0.096 * mount + 0.214 * vault) - 0.197 * turn, take),
      mix(torso.rotation.z, side * 0.415 * mount - 0.337 * turn - 0.52 * ride.roll, take),
      'YXZ',
    );
    chest.copy(pelvis.quaternion).multiply(torso.quaternion);
    head.rotation.set(
      mix(head.rotation.x, lean * 0.81 - 0.47 * mount - 0.144 * vault - 0.25 * ride.pitch, take),
      mix(head.rotation.y, -0.71 * turn + 0.124 * (1 - canter) * sin(t * 0.72) - side * 0.37 * mount, take),
      mix(head.rotation.z, 0.086 * turn - 0.179 * side * mount, take),
      'YXZ',
    );
    pack.position.y += 0.021 * canter * sin(beat - 1.31) - 0.024 * push;
    pack.position.z += 0.036 * vault + 0.021 * gallop;
    pack.rotation.x -= 0.096 * vault + 0.065 * canter * (1 + cos(beat));
    pack.rotation.z += 0.061 * canter * sin(beat + 0.28);
    rope.rotation.x -= 0.25 * vault + 0.28 * canter + 0.128 * cos(beat + 0.42) * canter;
    crown.rotation.x += 0.097 * canter * sin(beat - 0.36) - 0.106 * vault;

    for (let i = 0; i < 2; i++) {
      const s = sides[i],
        lead = s === side;
      const { thigh, knee, foot, tail } = legs[i];
      const { shoulder, elbow, hand } = arms[i];
      const amount = range(0, 0.065, m);
      const sweep = lead ? 1 : range(0.197, 0.915, m);
      origin.copy(thigh.position).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      if (lead) aim.set(s * 0.395, -0.495, -0.168);
      else {
        arc.getPoint(sat((m - 0.197) / 0.718), aim);
        aim.x *= side;
      }
      aim.applyQuaternion(saddle).add(seat);
      const step = lead ? range(0.018, 0.286, m) : range(0.139, 0.223, m);
      if (step < 1) {
        aim.x = mix(seat.x + side * 0.9 + s * 0.14, aim.x, step);
        aim.y = mix(0.115, aim.y, step) + (lead ? 0.058 : 0.014) * sin(PI * step);
        aim.z = mix(-s * 0.086, aim.z, step) - (lead ? 0.199 : 0) * sin(PI * step);
      }
      pole.set(s * 0.73, -0.23, -0.88);
      if (!lead) {
        pole.x = s * mix(-0.83, 0.73, range(0.27, 0.645, m));
        pole.y -= 0.69 * sin(PI * sweep);
        pole.z += 0.82 * sin(PI * sweep);
      }
      const open = range(0.025, 0.315, m);
      pole.x = mix(s * 0.093, pole.x, open);
      pole.applyQuaternion(saddle);
      reach(thigh, knee, pelvis.quaternion, 0.407, -1, amount);
      const point = lead ? 0 : sin(PI * sweep) + 0.113 * sin(PI * step);
      rotation.copy(pelvis.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert();
      joint.setFromEuler(angles.set(0.035 - 1.49 * point, -s * 0.171, side * 0.254 * point, 'ZXY'));
      foot.quaternion.slerp(rotation.multiply(saddle).multiply(joint), amount);
      // Hold the coat clear of the moving thigh during the leg sweep.
      joint.setFromEuler(angles.set(0.751 - 0.11 * wind, -s * 0.379, s * (0.579 + 0.05 * wind), 'YXZ'));
      rotation.copy(thigh.quaternion).invert().multiply(joint);
      tail.quaternion.slerp(rotation, amount);

      origin
        .copy(shoulder.position)
        .applyQuaternion(torso.quaternion)
        .add(torso.position)
        .applyQuaternion(pelvis.quaternion)
        .add(pelvis.position);
      const reachTime = lead ? range(0.015, 0.264, m) : range(0.035, 0.251, m);
      const rein = lead ? range(0.185, 0.464, m) : range(0.425, 0.758, m);
      aim
        .set(
          mix(side * (lead ? 0.205 : 0.108), s * 0.154, rein),
          mix(lead ? 0.099 : 0.043, 0.333 - 0.353 * (1 - m), rein) + 0.082 * sin(PI * rein),
          mix(lead ? -0.286 : -0.121, -0.4 - 0.056 * (1 - m), rein),
        )
        .applyQuaternion(saddle)
        .add(seat);
      pole
        .set(s * (0.62 + 0.146 * mount), -0.93 + 0.147 * mount, 0.51 + 0.35 * mount)
        .applyQuaternion(saddle);
      reach(shoulder, elbow, chest, 0.328, 1, reachTime);
      hand.rotation.set(
        mix(hand.rotation.x, -0.041, reachTime),
        mix(hand.rotation.y, s * 0.08, reachTime),
        mix(hand.rotation.z, -s * 0.115, reachTime),
      );
    }
  };
  // The grip center is 75 mm beyond the wrist, in line with the
  // forearm. Axial wrist rotation leaves that point fixed in space.
  function reachGrip(i, amount, twist) {
    const { shoulder, elbow, hand } = arms[i];
    origin
      .copy(shoulder.position)
      .applyQuaternion(torso.quaternion)
      .add(torso.position)
      .applyQuaternion(pelvis.quaternion)
      .add(pelvis.position);
    reach(shoulder, elbow, chest, 0.328, 1, amount, true);
    hand.rotation.set(
      hand.rotation.x * (1 - amount),
      mix(hand.rotation.y, twist, amount),
      hand.rotation.z * (1 - amount),
    );
  }

  function setBoot(i, amount, pitch, toe, roll) {
    const { thigh, knee, foot } = legs[i];
    origin.copy(thigh.position).applyQuaternion(pelvis.quaternion).add(pelvis.position);
    reach(thigh, knee, pelvis.quaternion, 0.407, -1, amount);
    rotation.copy(pelvis.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert();
    joint.setFromEuler(angles.set(pitch, toe, roll, 'ZXY'));
    foot.quaternion.slerp(rotation.multiply(joint), amount);
  }

  const lowerDeck = 0.74,
    upperDeck = 4.92;
  const hull = new T.Vector3();
  const rowPose = (p, rowing, t, wind, breathe) => {
    const b = p.boat,
      m = sat(b.aboard),
      c = cos(b.yaw),
      d = sin(b.yaw);
    const dx = b.x - p.x,
      dz = b.z - p.z;
    // Both oar grips and the seat have already been rocked by the hull.
    // The rower faces aft, so the local X and Z axes point the other way.
    hull.set(-dx * c - dz * d, -p.y, dx * d - dz * c);
    seat.set(-rowing.seatX, rowing.seatY, -rowing.seatZ).add(hull);
    saddle.setFromEuler(angles.set(-rowing.pitch, 0, -rowing.roll, 'ZXY'));
    const side = b.side ?? 1;
    const enter = range(0, 0.188, m),
      sit = range(0.49, 0.909, m);
    const balance = sin(PI * range(0, 0.766, m));
    const transfer = sin(PI * range(0.126, 0.717, m));
    const crouch = sin(PI * range(0.32, 0.926, m));
    const weight = range(0.412, 0.74, m);
    const effort = sat(b.power ?? 0) * sit;
    const reachStroke = effort * (2 * rowing.reach - 1);
    const catchLean = max(0, reachStroke);
    const beat = (b.phase ?? 0) * tau,
      pull = effort * sin(beat + 0.076);
    const bank = (b.turn ?? 0) * sit;

    // Shift to the drive foot before dropping onto the thwart. At the
    // catch, hinge forward from the hip. Unfold the legs before the draw.
    aim
      .set(0.018 * bank, 0.111 + 0.007 * pull, -0.046 * reachStroke + 0.038 * catchLean - 0.015 * pull)
      .applyQuaternion(saddle)
      .add(seat);
    pelvis.position.x = mix(pelvis.position.x, aim.x, weight) - 0.043 * side * balance;
    pelvis.position.z = mix(pelvis.position.z, aim.z, weight) - 0.091 * crouch;
    const stepY = 0.924 - 0.098 * balance - 0.074 * crouch + 0.077 * sin(PI * range(0, 0.386, m));
    pelvis.position.y =
      mix(mix(pelvis.position.y, stepY, enter), aim.y, sit) - 0.027 * sin(PI * range(0.72, 1, m));
    pelvis.rotation.set(
      -0.071 * reachStroke + 0.041 * catchLean - 0.047 * crouch,
      mix(pelvis.rotation.y, side * 0.583 * transfer + 0.034 * bank, enter),
      -0.056 * side * balance - rowing.roll * sit,
    );
    pelvis.rotation.x -= rowing.pitch * sit;
    const lean =
      0.055 + 0.304 * reachStroke - 0.143 * catchLean - 0.051 * pull + 0.49 * crouch + 0.117 * balance;
    torso.rotation.set(
      mix(torso.rotation.x, -lean + 0.012 * breathe, enter),
      mix(torso.rotation.y, side * 0.161 * transfer + 0.133 * bank, enter),
      mix(torso.rotation.z, side * 0.144 * balance + 0.081 * bank, enter),
      'YXZ',
    );
    chest.copy(pelvis.quaternion).multiply(torso.quaternion);
    head.rotation.set(
      mix(head.rotation.x, 0.741 * lean - 0.395 * balance - 0.245 * crouch + 0.026 * pull, enter),
      mix(head.rotation.y, side * 0.389 * balance - 0.41 * bank + 0.156 * sin(0.85 * t) * sit, enter),
      mix(head.rotation.z, -0.062 * bank - side * 0.061 * balance, enter),
      'YXZ',
    );
    pack.position.z += 0.021 * crouch + 0.018 * effort;
    pack.position.y += 0.012 * pull - 0.016 * crouch;
    pack.rotation.x -= 0.065 * crouch + 0.071 * effort * cos(beat - 0.56);
    rope.rotation.x -= 0.164 * crouch + 0.184 * effort * sin(beat - 0.39);
    crown.rotation.x += 0.097 * pull + 0.081 * balance;
    for (let i = 0; i < 2; i++) {
      const s = sides[i],
        lead = s !== side;
      const cross = lead ? range(0.042, 0.499, m) : range(0.126, 0.628, m);
      const liftFoot = sin(PI * cross);
      const feet = range(0.641, 0.929, m);
      const dock = side * (side > 0 ? 1.38 : 1.32);
      // The first boot steps past the gunwale just behind the oarlock.
      // The trailing boot pushes off and folds back behind the body.
      const lower = lead ? range(0.209, 0.503, m) : range(0.296, 0.637, m);
      aim.set(mix(lead ? 0.031 * side : 0.324 * side, s * 0.16, feet), 0.161, mix(-0.212, -0.447, feet));
      aim.applyQuaternion(saddle).add(hull);
      aim.y += rowing.bob ?? 0;
      aim.x = mix(hull.x + dock + s * 0.127, aim.x, cross);
      aim.y =
        mix(lowerDeck + 0.115 - p.y, aim.y, lower) +
        liftFoot * (lead ? 0.147 : 0.092) +
        0.093 * sin(PI * feet);
      aim.z = mix(hull.z + s * 0.086, aim.z, cross) + (lead ? -0.079 : 0.074) * liftFoot;
      pole.set(s * (0.21 + 0.207 * transfer), 0.054, -1).applyQuaternion(pelvis.quaternion);
      setBoot(
        i,
        range(0, 0.081, m),
        0.172 * feet - (lead ? 0.063 : 0.41) * liftFoot - rowing.pitch * weight,
        -s * 0.111 + side * 0.467 * transfer,
        -rowing.roll * weight,
      );
      const { thigh, tail } = legs[i];
      joint.setFromEuler(angles.set(1.16 - 0.093 * wind, -s * 0.111, s * 0.136, 'YXZ'));
      rotation.copy(thigh.quaternion).invert().multiply(joint);
      tail.quaternion.slerp(rotation, sit);

      const { shoulder, elbow } = arms[i];
      shoulder.rotation.z += s * (lead ? 0.424 : 0.859) * balance;
      shoulder.rotation.x += (lead ? 0.711 : -0.289) * balance;
      elbow.rotation.x += 0.61 * balance;
      const grip = s < 0 ? rowing.left : rowing.right;
      const folded = range(0, 0.58, (s < 0 ? rowing.foldLeft : rowing.foldRight) ?? 0);
      const handle = lead ? range(0.21, 0.708, m) : range(0.433, 0.809, m);
      aim.set(-grip.x, grip.y, -grip.z).add(hull);
      if (folded > 0) {
        // While the oar by the pier is folded, brace on the near knee.
        // Lift the wrist over the handle as it swings back into place.
        back
          .copy(legs[i].knee.position)
          .applyQuaternion(thigh.quaternion)
          .add(thigh.position)
          .applyQuaternion(pelvis.quaternion)
          .add(pelvis.position);
        back.x += 0.019 * s;
        back.y += 0.106;
        back.z += 0.028;
        aim.lerp(back, folded);
        aim.y += 0.078 * sin(PI * folded);
      }
      pole.set(s * (0.703 + 0.22 * pull), -0.73, 0.453 - 0.1 * pull).applyQuaternion(saddle);
      reachGrip(i, handle, -s * (0.531 + 0.041 * pull + 0.551 * folded));
    }
  };
  // Phase comes from height so each hand and boot can stay planted on
  // a rung, including when the same motion plays backward on descent.
  const climbPose = (p, t, breathe) => {
    const step = (upperDeck - lowerDeck) / 14,
      u = 14 * sat((p.y - lowerDeck) / (upperDeck - lowerDeck));
    const onLadder = range(0, 0.83, u) * (1 - range(12.57, 14, u));
    const hold = range(0, 0.53, u) * (1 - range(12.09, 13.22, u));
    const swing = cos(PI * u),
      rock = sin(PI * u);
    const push = sin(PI * range(12.3, 14, u));
    const wall = -0.41 + range(4.48, upperDeck, p.y);
    pelvis.position.x = mix(pelvis.position.x, -0.047 * swing, onLadder);
    pelvis.position.y = mix(pelvis.position.y, 0.764 + 0.021 * cos(u * tau) - 0.086 * push, onLadder);
    pelvis.position.z += onLadder * (0.043 + 0.019 * rock - 0.092 * push);
    pelvis.rotation.set(
      mix(pelvis.rotation.x, 0.04, onLadder),
      mix(pelvis.rotation.y, 0.123 * rock, onLadder),
      mix(pelvis.rotation.z, -0.079 * swing, onLadder),
    );
    torso.rotation.set(
      mix(torso.rotation.x, -0.186 - 0.063 * rock - 0.28 * push + 0.012 * breathe, onLadder),
      mix(torso.rotation.y, -0.233 * rock, onLadder),
      mix(torso.rotation.z, 0.169 * swing, onLadder),
      'YXZ',
    );
    chest.copy(pelvis.quaternion).multiply(torso.quaternion);
    head.rotation.x += onLadder * (0.462 + 0.065 * sin(t * 2.1) - 0.395 * push);
    head.rotation.y += onLadder * 0.17 * swing;
    pack.position.y -= onLadder * 0.019 * sin(u * tau - 0.31);
    pack.rotation.x += onLadder * 0.056 * cos(u * tau);
    rope.rotation.x += onLadder * 0.191 * rock;
    crown.rotation.x += onLadder * 0.074 * sin(u * tau);
    for (let i = 0; i < 2; i++) {
      const s = sides[i],
        base = 2 * Math.floor((u + 0.46 - i) / 2) + i;
      const foot = range(1.02, 2, u + 0.46 - base);
      const lift = sin(PI * foot);
      const rung = T.MathUtils.clamp(base + 2 * foot, 0, 14);
      aim.set(
        s * (0.134 + 0.016 * lift),
        0.152 + (rung - u) * step,
        min(-0.128, wall + 0.136) + 0.113 * lift,
      );
      pole.set(s * 0.688, 0.13, -0.717);
      setBoot(i, onLadder, -0.011 - 0.33 * lift, -s * 0.152, 0.044 * s * lift);
      const other = 1 - i,
        at = 2 * Math.floor((u + 0.49 - other) / 2) + other;
      const hand = range(1.07, 2, u + 0.49 - at),
        bar = at + 2 * hand + 5;
      // The uprights extend beyond the final rung to serve as handrails.
      const rail = range(13.32, 15, bar),
        flick = sin(PI * hand);
      aim.set(
        s * mix(0.237, 0.407, rail),
        min(bar * step, 5.797 - lowerDeck) - u * step,
        min(-0.141, wall + 0.023) + 0.143 * flick,
      );
      pole.set(s * 0.94, -0.68, 0.41);
      reachGrip(i, hold, -s * (0.612 - 0.48 * rail));
    }
  };
  function bellPose(t, age) {
    const grip = range(-0.34, -0.045, age) * (1 - range(0.27, 0.58, age));
    const brace = range(-0.34, -0.026, age) * (1 - range(0.34, 0.73, age));
    const pull = range(-0.057, 0.224, age) * (1 - range(0.243, 0.594, age));
    const look = range(-0.34, -0.135, age) * (1 - range(0.57, 0.85, age));
    const follow = sin(PI * range(0.284, 0.811, age));
    pelvis.position.y -= 0.032 * brace + 0.161 * pull;
    pelvis.position.x += 0.037 * brace;
    pelvis.position.z += 0.068 * pull;
    torso.rotation.x -= 0.128 * brace + 0.467 * pull - 0.086 * follow;
    torso.rotation.y += 0.14 * brace + 0.08 * pull;
    torso.rotation.z -= 0.072 * brace + 0.079 * pull;
    chest.copy(pelvis.quaternion).multiply(torso.quaternion);
    head.rotation.x += 0.104 * brace + 0.278 * pull + 0.421 * follow;
    head.rotation.y -= 0.444 * look + 0.146 * pull;
    pack.rotation.x -= 0.132 * pull;
    rope.rotation.x += 0.174 * (pull - follow);
    arms[0].shoulder.rotation.x -= 0.166 * brace + 0.379 * pull;
    arms[0].shoulder.rotation.z -= 0.185 * brace + 0.202 * pull;
    arms[0].elbow.rotation.x += 0.374 * brace;
    for (let i = 0; i < 2; i++) {
      const s = sides[i];
      aim.set(s * 0.14, 0.115, -s * 0.086);
      pole.set(s * 0.19, 0, -1);
      setBoot(i, brace, 0, -s * 0.113, 0);
    }
    // Track the upper-left bend of the loop in belfry.js. The lever
    // lowers its pivot before the braided line swings away from the hand.
    const phase = max(0, age);
    const decay = Math.exp(-1.02 * phase);
    const tilt = 0.63 * decay * sin(5.84 * phase);
    const pitch = 0.021 * sin(t * 2.2) + decay * 0.115 * sin(7.7 * phase);
    const roll = 0.014 * cos(t * 1.54) + 0.062 * decay * sin(6.18 * phase);
    aim.set(-0.056, 5.901 + 0.135 - 8.048, 0).applyEuler(angles.set(pitch, 0, roll, 'XYZ'));
    aim.x += 3.255 - 2.91;
    aim.y += 8.048 - upperDeck - 0.846 * sin(tilt);
    aim.z += 0.846 * cos(tilt) - 1.21;
    pole.set(0.767, -0.821, 0.558);
    reachGrip(1, grip, -0.763);
  }
  return { ridePose, whistle, rowPose, climbPose, bellPose };
}

const patterns = new Map();
function cutPattern(style) {
  const kit = tailor(dyes(style));
  const pelvis = kit.bone(null, 0, 0.938);
  const legs = sides.map((s) => makeLeg(kit, pelvis, s));
  for (const leg of legs) leg.tail = kit.bone(leg.thigh);
  const torso = kit.bone(pelvis);
  makeCoat(kit, legs);
  const scarf = makeScarf(kit, torso);
  const pack = kit.bone(torso);
  kit.paint(hide, 0.52);
  if (!style) makePack(kit);
  const rope = kit.bone(pack, -0.142, 0.23, 0.253);
  if (!style) makeRope(kit);
  const head = kit.bone(torso, 0, 0.518, -0.022);
  const { eyes, brows, pupils, mouth, lips } = makeHead(kit, head);
  kit.select(head);
  const crown =
    style === 'polar' || style === 'ranger'
      ? kit.hatHair(head, () => makeHair(kit, head))
      : makeHair(kit, head);
  kit.paint(cloth);
  const arms = sides.map((s) => makeArm(kit, torso, s));
  if (style) trimOutfit(kit, style, { torso, pack, arms, legs, head });
  return { kit, pelvis, legs, torso, scarf, pack, rope, head, eyes, brows, pupils, mouth, lips, crown, arms };
}

export function createTraveler(sampleGround) {
  const { kit, pelvis, legs, torso, scarf, pack, rope, head, eyes, brows, pupils, mouth, lips, crown, arms } =
    cutPattern();
  const { ridePose, whistle, rowPose, climbPose, bellPose } = contactPoses(
    pelvis,
    torso,
    head,
    arms,
    legs,
    pack,
    rope,
    crown,
  );
  const root = new T.Group();
  const previous = new T.Vector3();
  const body = kit.finish();
  root.add(body);
  const outline = addInk(root, body);
  const original = body.geometry;
  let dressed;
  const carry = stowedWeapon(pack);
  // Swap only the indexed skin. Both render passes use the live skeleton
  // and the two views can share immutable pattern buffers.
  function dress(state) {
    const style = worn(state, outfits);
    if (style !== dressed) {
      if (style && !patterns.has(style)) patterns.set(style, cutPattern(style).kit.geometry());
      body.geometry = outline.geometry = style ? patterns.get(style) : original;
      dressed = style;
    }
    carry(worn(state, weapons), !!style, state.combat?.draw ?? 0);
  }
  const plumes = makePlumes(torso);
  let blade;

  // Keep a shallow arch from the shoulder blades to the hips. A bank
  // rolls the entire frame; the head levels out and looks into the turn.
  function soar(state, t, open) {
    const bank = state.bank ?? 0,
      dive = state.dive ?? 0,
      rise = state.lift ?? 0;
    const lean = 0.821 + 0.525 * dive - 0.284 * rise + 0.037 * sin(t * 2.77);
    const weight = open * (0.28 + 0.72 * lift);
    function pose(joint, x, y, z, order = joint.rotation.order) {
      const r = joint.rotation;
      r.set(mix(r.x, x, weight), mix(r.y, y, weight), mix(r.z, z, weight), order);
    }
    pelvis.position.y += weight * (0.046 + 0.021 * sin(t * 2.33));
    pose(pelvis, -lean * 0.75, 0, -bank * 0.52, 'ZXY');
    pose(torso, -lean * 0.25, 0, 0);
    pose(head, 0.7 * lean - 0.18 * dive, -0.259 * bank, 0.152 * bank);
    for (let i = 0; i < 2; i++) {
      const side = sides[i],
        tip = side * bank;
      const { shoulder, elbow, hand } = arms[i];
      const { thigh, knee, foot } = legs[i];
      const drift = 0.044 * sin(t * 3.08 + side);
      pose(
        shoulder,
        -0.162 - 0.126 * dive,
        -side * 0.242,
        side * (0.991 + 0.075 * rise - 0.73 * dive - 0.18 * tip + drift),
      );
      pose(elbow, 0.24 + 0.075 * tip + 0.04 * rise, 0, 0);
      pose(hand, -0.012, side * 0.312, -side * 0.109);
      const forward = (i === 0 ? 1 : 0) * (1 - dive);
      pose(
        thigh,
        -0.141 + 0.617 * forward + 0.146 * rise + drift,
        -0.149 * side,
        side * (0.122 - 0.095 * dive + 0.069 * tip),
      );
      pose(knee, -0.286 - 0.205 * forward - 0.17 * rise + 0.09 * dive + drift, 0, 0);
      pose(foot, -0.48 + 0.18 * forward, 0.09 * side, 0);
    }
  }

  let phase = 0,
    speed = 0,
    lift = 0,
    turn = 0,
    slope = 0,
    impact = 0;
  let airborne = false,
    landing = 0,
    leapSide = 1,
    elapsed = 0;
  const inverseHip = new T.Quaternion(),
    hipOffset = new T.Vector3();
  let wind = 0,
    thrust = 0,
    landedAt = -1,
    call = 0,
    glance = 0,
    smile = 0,
    gaze = 0,
    attention = 0,
    listeningPitch = 0,
    ridingSpeed = 0,
    calledAt = -2,
    wasCalling = false;
  function update(dt, state, gust = 0, ride, rowing) {
    dress(state);
    elapsed = state.time ?? elapsed + dt;
    const t = elapsed;
    const smooth = 1 - Math.exp(-dt * 14);
    const riding = ride && state.mount > 0;
    const mount = riding ? sat(state.mount) : 0;
    const aboard = rowing && state.boat?.aboard > 0;
    const climbing = !!state.climbing;
    const targetSpeed = (aboard || climbing ? 0 : (state.speed ?? 0)) * (1 - ease(sat(mount / 0.23)));
    if (t < calledAt) calledAt = -2;
    const calling = state.rideState === 'calling' && state.horse;
    const direction = calling ? Math.atan2(state.horse.x - state.x, state.z - state.horse.z) - state.yaw : 0;
    const look = calling ? T.MathUtils.clamp(Math.atan2(sin(direction), cos(direction)), -0.89, 0.89) : 0;
    if (calling && !wasCalling) calledAt = t;
    wasCalling = !!calling;
    call =
      ease(sat((t - calledAt) / 0.15)) *
      (1 - ease(sat((t - calledAt - 0.32) / 0.236))) *
      (1 - ease(sat(mount / 0.191)));
    glance = mix(glance, look, 1 - Math.exp(-dt * 8.5));
    const slopeForce = T.MathUtils.clamp(state.slope ?? 0, -0.75, 0.75);
    const drive = T.MathUtils.clamp((targetSpeed - speed) * 0.47, -1, 1);
    speed = mix(speed, targetSpeed, 1 - Math.exp(-dt * 19));
    const travel = ease(sat(speed / 1.58));
    const run = ease(sat((speed - 1.71) / 5.04));
    turn = mix(turn, T.MathUtils.clamp((state.turn ?? 0) * 0.11, -1, 1), smooth);
    slope = mix(slope, slopeForce, smooth);
    wind = mix(wind, sat(gust+(state.wild?.gust||0)), 1 - Math.exp(-dt * 6.5));
    thrust = mix(thrust, drive, 1 - Math.exp(-dt * 10));
    const cadence = 0.765 + 0.524 * sat(speed / 2.23) + 0.496 * sat((speed - 2) / 5.4);
    const length = speed / cadence;
    const contact = min(0.542, (0.715 + 0.092 * run) / max(0.001, length));
    phase = (phase + dt * cadence * sat(speed / 0.47) * (1 - lift)) % 1;
    if (state.grounded !== false || state.wild?.rider || aboard || climbing) {
      if (airborne) {
        // Land on the leading foot and let weight settle into the next step.
        phase = leapSide > 0 ? 0 : 0.5;
        landing = impact;
        landedAt = t;
      }
      airborne = false;
      impact = 0;
    } else {
      if (!airborne) leapSide = cos(tau * (phase - 0.19)) > 0 ? -1 : 1;
      airborne = true;
      impact = max(impact, sat(-(state.vy ?? 0) / 8));
    }
    const landTime = t - landedAt;
    const compress =
      landing *
      (landTime < 0.066
        ? ease(sat(landTime / 0.066))
        : Math.exp(-(landTime - 0.066) * 11) * cos((landTime - 0.066) * 12));
    lift = mix(lift, airborne ? 1 : 0, 1 - Math.exp(-dt * (airborne ? 17 : 34)));
    if (sampleGround && airborne && state.vy < 0 && Number.isFinite(state.y)) {
      // Reach for the landing before the collision controller snaps to the
      // surface. A fall from a high ledge stays in the flight pose longer.
      const gap = state.y - sampleGround(root.position.x, root.position.z);
      if (gap < 0.82) {
        phase = leapSide > 0 ? 0 : 0.5;
        lift = min(lift, 0.085 + 0.915 * ease(sat(gap / 0.82)));
      }
    }
    const jump = T.MathUtils.clamp((state.vy ?? 0) / 6, -1, 1);
    const stride = travel * (1 - lift);
    const idle = (1 - travel) * (1 - lift);
    const breathe = sin(t * 2.44);
    const sweep = cos(tau * (phase + 0.056 * run));
    const bob = -cos(2 * tau * (phase - 0.435 * contact * run));
    let grade = slope,
      cross = 0;
    if (sampleGround && !aboard && !climbing && (!airborne || lift < 0.92)) {
      const { x, z } = root.position;
      const a = 0.17 * cos(root.rotation.y),
        b = 0.17 * sin(root.rotation.y);
      const dx = sampleGround(x + a, z - b) - sampleGround(x - a, z + b);
      const dz = sampleGround(x - b, z - a) - sampleGround(x + b, z + a);
      // A jetty lip is a discontinuity, not a slope.
      grade = abs(dz) < 0.227 ? dz / 0.34 : 0;
      cross = abs(dx) < 0.227 ? dx / 0.34 : 0;
    }
    const crossStride = sat(Math.abs(grade) * 1.55);
    const footTime = contact * (1 - 0.46 * crossStride);
    const bounce = mix(0.024, 0.05, run);
    pelvis.position.y =
      mix(0.924, 0.882 - 0.013 * run + bounce * bob - 0.035 * crossStride, stride) - compress * 0.119;
    pelvis.position.z = 0;
    pelvis.position.x =
      0.025 * sin(tau * phase) * stride * (1 - 0.52 * run) + idle * (0.012 + 0.01 * sin(t * 0.79));
    const yaw = stride * sweep * (0.109 + 0.082 * run);
    pelvis.rotation.set(0, yaw + 0.101 * idle, 0.031 * stride * sin(tau * (phase - 0.08)), 'XYZ');
    // Show a field hatchet for the cut without changing the equipped weapon.
    const cutAge=state.time-state.elements?.chopTime;
    const chopping=cutAge>=0 && cutAge<.72 && !riding && !aboard && !airborne && !state.speaker && !state.combat?.active;
    const draw=chopping?1:(state.combat?.draw || 0);
    if (draw && !blade) blade = swordplay(root, pelvis, torso, head, arms);
    if(chopping){
      const stroke={draw:sat(cutAge*12)*sat((.72-cutAge)*6),arm:'axe',action:'attack',progress:cutAge/.72,combo:0};
      blade.prepare({...state,equipped:[],combat:stroke},t,travel,lift);
    }else blade?.prepare(state, t, travel, lift);
    inverseHip.copy(pelvis.quaternion).invert();
    const distance = Math.hypot(root.position.x - previous.x, root.position.z - previous.z);
    const moving = !aboard && !climbing && !riding && !airborne && distance > 1e-5 && distance < 0.7;
    previous.copy(root.position);
    for (let i = 0; i < 2; i++) {
      const leg = legs[i];
      targetStep(
        leg,
        (phase + (i ? 0 : 0.5)) % 1,
        sides[i],
        length,
        footTime,
        travel,
        run,
        grade,
        cross,
        root,
        moving,
      );
      blade?.plant(leg, sides[i], grade, cross);
      // Ground triangles can change normal within a single stride. Fit a
      // short chord between heel and toe as the sole settles, while
      // rejecting abrupt drops beside the jetty.
      if (sampleGround && !aboard && !climbing && !airborne && leg.support > 0.001) {
        const a = cos(root.rotation.y),
          b = sin(root.rotation.y);
        const px = root.position.x + a * leg.target.x + b * leg.target.z;
        const pz = root.position.z - b * leg.target.x + a * leg.target.z;
        const toe = sampleGround(px - 0.181 * b, pz - 0.181 * a) - root.position.y;
        const heel = sampleGround(px + 0.059 * b, pz + 0.059 * a) - root.position.y;
        const local = (toe - heel) / 0.24;
        const offset = heel + 0.059 * local + leg.target.z * grade - leg.target.x * cross;
        if (abs(offset) < 0.085 && abs(local) < 0.71) {
          leg.sole.x += leg.support * (Math.atan(local) - Math.atan(grade));
          leg.target.y +=
            leg.support * (offset + 0.115 * (Math.hypot(1, local, cross) - Math.hypot(1, grade, cross)));
        }
      }
      const hip = hipOffset.copy(leg.thigh.position).applyQuaternion(pelvis.quaternion);
      const f = leg.target.z - hip.z,
        x = leg.target.x - pelvis.position.x - hip.x;
      const limit =
        leg.target.y - hip.y + Math.sqrt(max(0.225, (0.819 - 0.005 * travel) ** 2 - f * f - x * x));
      pelvis.position.y -= max(0, pelvis.position.y - limit) * leg.bearing * (1 - lift);
    }
    const tilt =
      travel * (0.086 + 0.182 * run + slope * 0.21) +
      0.032 -
      0.012 * breathe +
      compress * 0.157 +
      0.154 * thrust;
    torso.rotation.set(
      -tilt + 0.017 * bob * stride,
      -1.84 * yaw - turn * 0.083 - 0.148 * idle,
      -turn * travel * 0.19 - pelvis.rotation.z * 0.53,
      'YXZ',
    );
    torso.position.y = 0.004 * breathe;
    pack.position.y = -0.014 * stride * sin(tau * 2 * phase - 0.46) + lift * 0.013 - 0.022 * compress;
    pack.position.z = 0.015 * run + 0.025 * max(0, thrust) + 0.013 * compress;
    pack.rotation.x = -0.044 * stride * (1 + bob) - 0.057 * lift - 0.073 * compress;
    pack.rotation.z = 0.048 * stride * sin(tau * phase - 0.51) + 0.047 * turn;
    rope.rotation.set(
      -0.074 - 0.132 * stride * sin(2 * tau * phase + 0.25) - lift * 0.32,
      0,
      -0.062 + 0.12 * stride * sin(tau * phase) + turn * 0.116,
    );
    head.rotation.set(
      0.79 * tilt + 0.35 * slope * travel + 0.021 * breathe + 0.13 * jump * lift,
      yaw * 0.68 - turn * 0.52 + sin(t * 0.74) * 0.154 * (1 - travel),
      turn * 0.069 - 0.024 * sin(t * 0.83),
      'YXZ',
    );

    if(state.wild?.pan>0 && state.wild.drake.visible){
      const d=state.wild.drake,weight=state.wild.pan;
      const dx=d.x-state.x,dz=state.z-d.z;
      const a=Math.atan2(dx,dz)-state.yaw;
      head.rotation.x-=weight*min(.64,Math.atan2(max(0,d.y+1-state.y),Math.hypot(dx,dz)));
      head.rotation.y-=weight*.7*sin(a);
      torso.rotation.x+=.07*state.wild.gust;
    }
    ridingSpeed = riding ? mix(ridingSpeed, state.speed ?? 0, smooth) : 0;
    const canter = ease(sat(ridingSpeed / 9));
    const gallop = ease(sat((ridingSpeed - 8) / 7));
    scarf(
      t,
      max(travel, canter),
      turn,
      max(stride, canter),
      canter ? ride.phase : phase,
      lift,
      root.rotation.y,
      dt,
      min(1, wind + 0.26 * canter),
      state.wings ?? 0,
    );
    const blink = min(abs(((t + 0.024) % 4.09) - 1.94), abs(((t + 0.1) % 10.4) - 4.18));
    const exhilaration = canter * ease(sat((ridingSpeed - 4) / 10));
    const squint = 0.157 * run + 0.109 * wind + 0.186 * compress + 0.15 * exhilaration;
    const focus = max(0.07, 1 - squint - 0.12 * draw - 0.39 * draw * (state.combat?.flash || 0));
    // The eyes lead the head around a curve. At rest, occasionally scan
    // the skyline. Pupils slide tangentially over the curved sclera.
    attention = mix(attention, state.speaker ? 1 : 0, smooth);
    const scan =
      idle * (1 - attention) * (1 - canter) * (0.46 * Math.tanh(4 * sin(0.828 * t)) + 0.21 * sin(t * 2.4));
    gaze = mix(
      gaze,
      T.MathUtils.clamp(scan + 1.52 * turn + glance + 0.77 * (state.bank ?? 0), -1, 1),
      1 - Math.exp(-dt * 24),
    );
    for (let i = 0; i < 2; i++) {
      const s = sides[i];
      pupils[i].position.set(0.0049 * gaze, 0.0006 * sin(t * 0.92) - 0.00125 * lift, 0.00188 * s * gaze);
      brows[i].position.y = 0.0028 * lift + 0.0034 * call + 0.002 * max(0, s * gaze) - 0.0029 * squint;
      brows[i].rotation.z = s * (0.062 * squint - 0.042 * call);
      brows[i].rotation.z += s * 0.115 * draw;
      brows[i].position.x = brows[i].rotation.z * 0.15;
    }
    smile = mix(smile, 0.81 * exhilaration + 0.34 * canter + 0.35 * lift, 1 - Math.exp(-dt * 7));
    lips.scale.set(1 + 0.105 * smile - 0.72 * call, 0.018 + 0.84 * smile + 0.73 * call, 1);
    mouth.scale.set(1 + 0.089 * smile - 0.76 * call, 1 + 0.46 * smile - 0.43 * call, 1);
    mouth.position.y = 0.049 * (1 - mouth.scale.y) - 0.0033 * smile;
    eyes.scale.y = 0.06 + (focus - 0.06) * ease(sat((blink - 0.009) / 0.067));
    crown.rotation.set(
      -0.064 + 0.057 * sin(t * 4.6) + stride * 0.117 * bob - 0.213 * compress + 0.126 * wind,
      0.055 * sin(t * 2.1),
      0.055 * sin(t * 3.44) - 0.107 * wind * cos(root.rotation.y),
    );
    for (let i = 0; i < 2; i++) {
      const s = sides[i],
        front = s === leapSide;
      plant(legs[i], pelvis, inverseHip, s, front, lift, jump);
      // Raincoat tails are carried with the thigh but flutter separately.
      const flutter = sin(4.8 * t - 1.3 * s) + 0.37 * sin(9.41 * t + s);
      legs[i].tail.rotation.set(
        -0.039 * stride - 0.086 * wind - 0.021 * flutter * (0.5 + wind) - 0.084 * lift,
        -0.071 * turn + 0.035 * stride * sin(phase * tau - 0.44),
        0.067 * wind * cos(root.rotation.y) +
          s * (0.038 * wind + 0.028 * stride * flutter + 0.043 * compress),
      );
      const { shoulder, elbow, hand } = arms[i];
      const swing = -s * stride * (0.498 + 0.364 * run) * cos(tau * (phase + 0.056 * run));
      shoulder.rotation.set(
        -0.144 -
          0.126 * run +
          swing +
          0.31 * compress -
          0.067 * thrust -
          0.015 * breathe -
          0.126 * s * idle -
          lift * (front ? 0.48 : -0.341),
        -s * (0.098 + 0.352 * run) - 0.255 * turn,
        s *
          (0.155 +
            0.105 * travel +
            0.115 * compress +
            0.092 * abs(turn) +
            0.031 * breathe +
            lift * (0.8 - 0.38 * jump)),
        'ZXY',
      );
      elbow.rotation.x = mix(
        0.271 + 0.266 * travel + 0.846 * run + 0.334 * swing - s * 0.178 * stride * sin(tau * phase),
        front ? 0.33 : 0.66,
        lift,
      );
      hand.rotation.set(
        0.035 + 0.16 * run + 0.115 * stride * sin(tau * phase + 0.64),
        s * 0.08,
        -s * (0.08 + 0.1 * run),
      );
    }
    const pulse = state.runePulse;
    if (pulse && state.time - pulse.time < 0.86 && !riding && !aboard && !airborne) {
      const f = sat((state.time - pulse.time) / 0.86);
      const reach = sin(PI * Math.sqrt(f)) ** 2 * (1 - travel);
      const { shoulder, elbow, hand } = arms[1];
      shoulder.rotation.x += reach * 0.91;
      shoulder.rotation.y -= reach * 0.12;
      elbow.rotation.x += reach * 0.38;
      hand.rotation.z -= reach * (pulse.turn ? 0.64 : 0.21);
      torso.rotation.y += reach * 0.12;
      head.rotation.x -= reach * 0.14;
    }
    if (state.wings > 0.001) soar(state, t, state.wings);
    plumes(state, t, -pelvis.rotation.x - torso.rotation.x);
    if (riding) ridePose(state, ride, t, turn, breathe, wind, canter, gallop);
    if (aboard) rowPose(state, rowing, t, wind, breathe);
    if (climbing) climbPose(state, t, breathe);
    const ringAge = t - state.ringTime;
    if (state.deck === 2 && ringAge > -0.34 && ringAge < 0.85) bellPose(t, ringAge);
    head.rotation.y -= 0.94 * glance + 0.081 * gaze;
    head.rotation.x += 0.047 * call + 0.021 * smile;
    // In the opening two-shot, meet the speaker's eyes even on a slope.
    // A small nod follows their first pause, after their own gesture settles.
    const speaker = state.speaker,
      line = speaker?.utterance;
    const afterPause = line ? speaker.time - line.start - line.emphasis : 0;
    const nod = sin(PI * sat(afterPause / 0.62)) ** 2;
    listeningPitch = mix(listeningPitch, -(speaker?.lookPitch || 0) - 0.081 * nod, smooth);
    head.rotation.x += listeningPitch;
    head.rotation.y = mix(head.rotation.y, 0.047 + 0.012 * breathe, attention);
    if (call > 0.001) whistle(call);
    blade?.finish(t);
    body.boundingSphere.radius = 1.35 + mount * 1.24;
  }
  return {
    root,
    update,
    get phase() {
      return phase;
    },
  };
}
