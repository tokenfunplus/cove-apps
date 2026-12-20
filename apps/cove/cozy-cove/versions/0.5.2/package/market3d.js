import * as T from './three.js';
import { group, batch, box, post, ball, rock, random } from './shore.js';

const { sin, cos, PI } = Math;
const tau = PI * 2;
const sides = [-1, 1];
const wood = 0xaf5936,
  oak = 0x753e31,
  pine = 0xecaa63,
  buff = 0xffda93,
  milk = 0xfff6d9;
const red = 0xed4430,
  jam = 0xba323d,
  rose = 0xff778e,
  gold = 0xffb727,
  orange = 0xf68525;
const teal = 0x0d7775,
  mint = 0x3fbda0,
  blue = 0x2877bf,
  sky = 0x70dcf5,
  navy = 0x294662;
const leaf = 0x579b39,
  lime = 0x9aca46,
  ink = 0x342639,
  slate = 0x43516a;
const yAxis = new T.Vector3(0, 1, 0);
const paint = new T.MeshLambertMaterial();

// Custom parts are just inputs to shore's vertex-color batch.
function part(g, color, shape, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(shape, paint);
  m.userData.tint = new T.Color(color);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function facet(g, c, ...points) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3));
  return part(g, c, geometry);
}
function rod(g, c, a, b, d) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const m = post(g, c, a[0] + v.x / 2, a[1] + v.y / 2, a[2] + v.z / 2, d, v.length());
  m.quaternion.setFromUnitVectors(yAxis, v.normalize());
  return m;
}
function taper(g, c, x, y, z, top, bottom, h, n = 10) {
  return part(g, c, new T.CylinderGeometry(top, bottom, h, n), x, y, z);
}
function hoop(g, c, x, y, z, r, d) {
  return part(g, c, new T.TorusGeometry(r, d, 6, 16), x, y, z);
}
function merge(g) {
  const mesh = batch(g);
  g.clear();
  g.add(mesh);
  return mesh;
}

function blossom(g, c, x, y, z, r) {
  const flower = group(g, x, y, z);
  flower.rotation.x = -0.71;
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6;
    rock(flower, c, cos(a) * r * 0.6, sin(a) * r * 0.6, 0, r * 0.48, r * 0.38, r * 0.29).rotation.z = a;
  }
  rock(flower, gold, 0, 0, r * 0.26, r * 0.42, r * 0.42, r * 0.24);
}
function bouquet(g, x, z, c = rose, h = 1) {
  const b = group(g, x, 0, z);
  b.scale.setScalar(h);
  taper(b, 0xd66037, 0, 0.14, 0, 0.175, 0.126, 0.28);
  post(b, pine, 0, 0.263, 0, 0.396, 0.065);
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6;
    rock(b, i % 2 ? leaf : lime, 0.126 * cos(a), 0.395, 0.126 * sin(a), 0.117, 0.18, 0.092).rotation.set(
      0.69 * sin(a),
      0,
      -0.69 * cos(a),
    );
  }
  blossom(b, c, -0.085, 0.52, 0.057, 0.122);
  blossom(b, milk, 0.094, 0.594, -0.038, 0.129);
  blossom(b, c, 0.129, 0.472, 0.118, 0.098);
}
function ring(p, x, y, z, size = 1) {
  const g = group(p, x, y, z);
  g.scale.setScalar(size);
  g.rotation.x = -0.32;
  hoop(g, red, 0, 0, 0, 0.246, 0.085);
  for (let i = 0; i < 4; i++)
    part(g, milk, new T.TorusGeometry(0.246, 0.091, 6, 4, 0.46)).rotation.z = PI / 6 + (i * PI) / 2;
}
function piling(g, x, z, high = 0.38) {
  post(g, oak, x, (high - 1) / 2, z, 0.241, 1 + high);
  post(g, pine, x, high, z, 0.25, 0.05);
  post(g, wood, x, high + 0.027, z, 0.126, 0.009);
  for (let i = 0; i < 2; i++) post(g, buff, x, high - 0.096 - i * 0.054, z, 0.268, 0.043);
}
function lantern(g, x, z) {
  post(g, navy, x, 0.12, z, 0.24, 0.24);
  post(g, oak, x, 0.702, z, 0.108, 1.143);
  post(g, navy, x, 1.192, z, 0.35, 0.078);
  taper(g, 0xffda51, x, 1.39, z, 0.187, 0.115, 0.33, 6);
  for (const k of sides)
    box(g, slate, x + k * 0.138, 1.39, z + 0.052, 0.023, 0.356, 0.032).rotation.z = -k * 0.12;
  taper(g, navy, x, 1.64, z, 0.04, 0.268, 0.19, 8);
  ball(g, gold, x, 1.744, z, 0.058, 0.066, 0.058);
}
function crate(g, x, z, size = 0.5) {
  const b = group(g, x, size * 0.5, z);
  b.scale.setScalar(size);
  box(b, wood, 0, 0, 0, 0.991, 1, 1);
  for (const k of sides) {
    box(b, pine, 0, 0.445 * k, 0.499, 1, 0.115, 0.072);
    box(b, pine, 0.442 * k, 0, 0.499, 0.117, 0.838, 0.072);
    box(b, pine, 0.44 * k, 0.5, 0, 0.115, 0.05, 1);
    box(b, pine, 0.503, 0, 0.43 * k, 0.05, 1, 0.131);
  }
  box(b, buff, 0, 0, 0.509, 0.111, 1.11, 0.06).rotation.z = -PI / 4;
  box(b, pine, 0, 0.51, 0, 0.805, 0.035, 0.144);
  return b;
}
function pennants(g, x1, x2) {
  const at = (i) => [x1 + ((x2 - x1) * i) / 8, 2.208 - 0.4 * sin((i * PI) / 8), -3.83];
  for (let i = 0; i < 8; i++) {
    const a = at(i),
      b = at(i + 1),
      mid = at(i + 0.5);
    rod(g, oak, a, b, 0.026);
    facet(
      g,
      [rose, milk, mint, gold, red, sky][i % 6],
      at(i + 0.065),
      [mid[0] + 0.028, mid[1] - 0.315, mid[2] + 0.119],
      at(i + 0.935),
    );
    rock(g, gold, ...a, 0.047, 0.047, 0.047);
  }
}
function pierDeck(g) {
  const rng = random(924);
  const colors = [0xcd8554, 0xebaa6a, 0xe29c5f, 0xeba763, 0xe0985b];
  box(g, oak, 0, -0.241, 0, 11.96, 0.302, 7.92);
  for (let j = 0; j < 26; j++) {
    const z = ((j - 12.5) * 8) / 26;
    let x = -6;
    while (x < 5.9) {
      const w = Math.min(6 - x, (x === -6 ? 0.68 : 2.05) + rng() * 2);
      const mid = x + w / 2;
      box(g, colors[Math.floor(rng() * 5)], mid, -0.074, z, w - 0.021, 0.148, 0.289);
      for (const k of sides) rock(g, wood, mid + k * (w * 0.5 - 0.076), 0.002, z, 0.024, 0.009, 0.024);
      box(g, 0xc67e46, mid, 0.002, z + (rng() - 0.5) * 0.156, w * (rng() * 0.35 + 0.09), 0.004, 0.018);
      x += w;
    }
  }
  for (const k of sides) {
    box(g, teal, 0, -0.266, k * 3.97, 12.07, 0.281, 0.094);
    box(g, buff, 0, -0.122, k * 3.97, 12.11, 0.073, 0.11);
    box(g, teal, k * 5.992, -0.265, 0, 0.082, 0.28, 8.041);
    box(g, buff, k * 5.992, -0.13, 0, 0.113, 0.06, 8);
    for (const x of [-5.88, -3.45, -0.97, 0.97, 3.45, 5.88]) piling(g, x, k * 3.958);
    for (const z of [-2, 0, 2]) piling(g, k * 5.91, z, 0.617);
    // A railing woven from two lengths of coir.
    for (const z of [-4, -2, 0, 2]) {
      const at = (i) => [k * 5.92, 0.282 + 0.088 * cos((i * PI) / 3), z + i / 3];
      for (let i = 0; i < 6; i++) rod(g, buff, at(i), at(i + 1), 0.044);
    }
    ring(g, k * 3.45, 0.021, 4.124, 1.218);
    lantern(g, k * 5.638, 3.405);
    lantern(g, k * 5.67, -3.543);
    bouquet(g, k * 5.511, 2.837, red, 1.16);
    bouquet(g, k * 5.53, -2.929, gold, 1.39);
  }
  for (const x of [-5.08, -1.694, 1.694, 5.08]) {
    post(g, wood, x, 1.142, -3.83, 0.089, 2.284);
    post(g, milk, x, 2.102, -3.83, 0.101, 0.137);
    ball(g, gold, x, 2.318, -3.83, 0.108, 0.108, 0.108);
  }
  for (let i = 0; i < 3; i++) pennants(g, -5.08 + i * 3.386, -5.08 + (i + 1) * 3.386);
  for (const k of sides) {
    box(g, oak, 0.639 * k, -0.455, 4.65, 0.137, 0.175, 1.486).rotation.x = 0.316;
    piling(g, 0.905 * k, 5.223, -0.072);
  }
  for (let i = 0; i < 5; i++) {
    const z = 4.139 + i * 0.279,
      y = -0.095 - 0.092 * i;
    box(g, i % 2 ? pine : 0xd98c48, 0, y, z, 1.782, 0.156, 0.297);
    box(g, buff, 0, y + 0.045, z + 0.135, 1.79, 0.039, 0.036);
  }
  crate(g, -4.996, 3.426, 0.589).rotation.y = 0.29;
  crate(g, -4.465, 3.502, 0.421).rotation.y = -0.08;
  // Inlaid brass stars mark the two crossing lanes.
  for (const x of [-1.75, 1.75]) {
    post(g, oak, x, 0.008, 0, 0.834, 0.018);
    post(g, teal, x, 0.016, 0, 0.775, 0.014);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      const tip = [x + 0.355 * cos(a), 0.032, 0.355 * sin(a)];
      facet(g, i % 2 ? gold : milk, [x, 0.031, 0], tip, [
        x + 0.121 * cos(a + 0.63),
        0.031,
        0.121 * sin(a),
      ]);
      facet(
        g,
        i % 2 ? pine : buff,
        [x, 0.031, 0],
        [x + 0.121 * cos(a - 0.63), 0.031, 0.121 * sin(a)],
        tip,
      );
    }
    post(g, gold, x, 0.041, 0, 0.081, 0.027);
  }
}
function boat(g) {
  // Hollow clinker hull, with a raised bow, three benches, and two oars.
  const ribs = [
    [-1.258, 0.376, 0.365],
    [-0.761, 0.509, 0.369],
    [0.345, 0.542, 0.393],
    [1.023, 0.326, 0.456],
    [1.411, 0.005, 0.574],
  ];
  const point = (row, k, t) => {
    const [x, r, h] = ribs[row];
    return [x * (0.867 + 0.133 * t), h * t, k * r * (0.666 + 0.334 * t)];
  };
  for (let i = 1; i < ribs.length; i++) {
    for (const k of sides) {
      for (const [lower, upper, paint] of [
        [0, 0.54, red],
        [0.54, 0.8, milk],
        [0.8, 1, red],
      ]) {
        const a = point(i - 1, k, lower),
          b = point(i, k, lower),
          c = point(i - 1, k, upper),
          d = point(i, k, upper);
        facet(g, paint, a, b, c, b, d, c);
      }
      rod(g, pine, point(i - 1, k, 1), point(i, k, 1), 0.098);
    }
    const a = point(i - 1, -1, 0.46),
      b = point(i, -1, 0.46),
      c = point(i - 1, 1, 0.46),
      d = point(i, 1, 0.46);
    facet(g, wood, a, c, d, a, d, b);
  }
  box(g, red, -1.157, 0.162, 0, 0.074, 0.467, 0.714).rotation.z = 0.43;
  for (const x of [-0.889, -0.118, 0.657]) box(g, pine, x, 0.324, 0, 0.206, 0.076, x > 0 ? 0.696 : 0.857);
  for (const k of sides) {
    const o = group(g, 0, 0.461, k * 0.19);
    o.rotation.y = k * 0.25;
    box(o, oak, 0, 0, 0, 1.972, 0.074, 0.065);
    box(o, buff, -0.876, 0, 0, 0.537, 0.096, 0.142);
  }
  ring(g, 0.608, 0.447, 0, 0.806);
  g.children.at(-1).rotation.x = -PI / 2;
}

function emptyPlot(g) {
  // Leave the middle clear for the build button.
  box(g, wood, 0, 0.037, 0, 2.68, 0.075, 2.253);
  for (let i = -4; i <= 4; i++)
    box(g, i % 2 ? 0xf1bd76 : 0xf5c585, 0.292 * i, 0.087, 0, 0.281, 0.035, 2.19);
  for (const k of sides) {
    for (let i = -3; i <= 3; i++) box(g, milk, i * 0.307, 0.112, 0.922 * k, 0.221, 0.014, 0.04);
    for (let i = -2; i <= 2; i++) box(g, milk, 1.172 * k, 0.111, i * 0.323, 0.044, 0.015, 0.229);
    for (const s of sides) {
      const x = 1.25 * k,
        z = s * 1.025;
      box(g, teal, x, 0.126, z, 0.186, 0.154, 0.188);
      box(g, mint, x, 0.207, z, 0.205, 0.049, 0.198);
      post(g, buff, x, 0.239, z, 0.071, 0.024);
    }
  }
  const kit = group(g, -0.91, 0.114, -0.727);
  kit.rotation.y = 0.154;
  crate(kit, 0, 0, 0.447);
  for (let i = 0; i < 3; i++)
    box(kit, i % 2 ? wood : pine, 0.498, 0.043 + i * 0.082, -0.019, 0.548, 0.082, 0.273).rotation.y =
      0.043 * i;
  bouquet(group(g, 0.991, 0.108, 0.766), 0, 0, gold, 0.765);
}

function foundation(g, accent) {
  box(g, oak, 0, 0.065, 0, 2.646, 0.128, 2.057);
  for (let j = -4; j <= 4; j++) box(g, j % 2 ? pine : 0xf5bd74, j * 0.289, 0.135, 0, 0.278, 0.047, 2.032);
  box(g, accent, 0, 0.098, 1.035, 2.63, 0.09, 0.052);
  for (const k of sides) {
    box(g, buff, 1.183 * k, 0.109, 1.065, 0.133, 0.125, 0.046);
    box(g, wood, 1.313 * k, 0.142, 0, 0.068, 0.066, 2.074);
  }
}
function windowPane(g, x, y, z, w, h, c = sky) {
  box(g, oak, x, y, z, w + 0.12, h + 0.109, 0.086);
  box(g, c, x, y, z + 0.043, w, h, 0.03);
  box(g, milk, x, y, z + 0.081, w, 0.044, 0.044);
  box(g, milk, x, y, z + 0.084, 0.053, h, 0.044);
  box(g, pine, x, y - h / 2 - 0.051, z + 0.032, w + 0.185, 0.089, 0.185);
}
function roof(g, y, z, w, d, h, c, light) {
  for (const k of sides) {
    const a = Math.atan2(h, d) * k,
      l = Math.hypot(h, d);
    const r = group(g, 0, y + h / 2, z + (k * d) / 2);
    r.rotation.x = a;
    box(r, oak, 0, 0, 0, 2 * w, 0.092, l + 0.064);
    for (let j = -4; j <= 4; j++) {
      const x = (j * w * 2) / 9;
      for (let i = -1; i <= 1; i++) {
        box(
          r,
          (j * 2 + i) % 4 === 0 ? light : c,
          x,
          0.079 + 0.013 * k * i,
          (i * l) / 3,
          (w * 2) / 9 - 0.005,
          0.069,
          l / 3 + 0.02,
        );
      }
      box(r, light, x + w / 9 - 0.026, 0.119, 0, 0.026, 0.021, l + 0.041);
    }
    facet(g, milk, [k * (w - 0.14), y, z - d], [k * (w - 0.14), y + h, z], [k * (w - 0.14), y, z + d]);
  }
  box(g, c, 0, y + h + 0.12, z, 2 * w + 0.087, 0.144, 0.18);
}
function canopy(g, x, y, z, w, c, light = milk, n = 9) {
  const fabric = group(g, x, y, z);
  for (let j = 0; j < n; j++) {
    const dx = w * ((j + 0.5) / n - 0.5),
      tint = j % 2 ? light : c;
    box(fabric, tint, dx, 0, 0, w / n + 0.002, 0.056, 0.517).rotation.x = 0.4;
    box(fabric, tint, dx, -0.149, 0.226, w / n, 0.126, 0.051);
    rock(fabric, tint, dx, -0.192, 0.223, (w / n) * 0.564, 0.099, 0.043);
  }
}
function door(g, x, y, z, c) {
  const d = group(g, x, y, z);
  box(d, oak, 0, 0.462, 0, 0.576, 0.925, 0.133);
  box(d, c, 0, 0.438, 0.066, 0.48, 0.865, 0.087);
  box(d, milk, 0, 0.59, 0.117, 0.354, 0.338, 0.045);
  box(d, sky, 0, 0.59, 0.141, 0.281, 0.269, 0.017);
  ball(d, gold, 0.155, 0.343, 0.129, 0.05, 0.05, 0.049);
  box(d, pine, 0, 0.047, 0.171, 0.816, 0.097, 0.362);
}
function cup(g, x, y, z, c, h) {
  const base = group(g, x, y, z);
  base.scale.setScalar(h);
  post(base, milk, 0, 0.034, 0, 0.818, 0.071);
  taper(base, c, 0, 0.249, 0, 0.332, 0.224, 0.412);
  post(base, milk, 0, 0.456, 0, 0.675, 0.047);
  post(base, oak, 0, 0.482, 0, 0.572, 0.011);
  hoop(base, c, 0.338, 0.285, 0, 0.129, 0.047);
  ball(base, milk, -0.04, 0.492, 0, 0.139, 0.013, 0.089);
  ball(base, oak, -0.081, 0.501, 0.006, 0.073, 0.012, 0.046);
}
function coffee(g) {
  foundation(g, mint);
  box(g, teal, -0.298, 0.753, -0.251, 1.671, 1.222, 1.159);
  for (let i = -3; i <= 3; i++)
    box(g, i % 2 ? mint : 0x209983, -0.292 + i * 0.219, 0.397, 0.346, 0.211, 0.466, 0.066);
  windowPane(g, -0.292, 0.947, 0.314, 1.397, 0.552, 0x3d6271);
  box(g, pine, -0.292, 0.649, 0.461, 1.802, 0.106, 0.32);
  const side = group(g, 0.537, 0.911, -0.26);
  side.rotation.y = PI / 2;
  windowPane(side, 0, 0, 0, 0.616, 0.582);
  for (let i = 0; i < 3; i++) cup(g, -0.801 + i * 0.31, 0.711, 0.476, [red, milk, gold][i], 0.292);
  box(g, oak, -0.297, 1.377, -0.274, 1.885, 0.161, 1.371);
  box(g, mint, -0.297, 1.472, -0.274, 1.934, 0.105, 1.418);
  box(g, teal, -0.297, 1.536, -0.274, 1.739, 0.04, 1.249);
  canopy(g, -0.297, 1.373, 0.54, 1.851, mint);
  cup(g, -0.32, 1.56, -0.177, milk, 1.286);
  for (const k of sides) {
    const x = 0.897;
    post(g, teal, x, 0.277, 0.021 + k * 0.517, 0.103, 0.27);
    post(g, red, x, 0.435, 0.021 + k * 0.517, 0.332, 0.067);
  }
  post(g, oak, 0.907, 0.386, 0.022, 0.093, 0.487);
  post(g, buff, 0.907, 0.64, 0.022, 0.729, 0.079);
  cup(g, 0.912, 0.684, 0.015, red, 0.311);
  bouquet(group(g, -1.047, 0.156, 0.783), 0, 0, red, 0.882);
}
function loaf(g, x, y, z, size) {
  const bun = group(g, x, y, z);
  bun.scale.setScalar(size);
  ball(bun, 0xcf662b, 0, 0, 0, 0.536, 0.241, 0.262);
  ball(bun, 0xffad39, 0, 0.045, 0, 0.536, 0.236, 0.253);
  for (let j = -1; j <= 1; j++) {
    ball(bun, buff, j * 0.206, 0.184 - Math.abs(j) * 0.024, 0.056, 0.076, 0.121, 0.182).rotation.z =
      -0.295;
  }
}
function bakery(g) {
  foundation(g, red);
  box(g, 0xffd994, 0, 0.746, -0.209, 2.091, 1.204, 1.282);
  for (const k of sides) box(g, wood, 1.021 * k, 0.788, -0.222, 0.081, 1.254, 1.348);
  windowPane(g, -0.386, 0.859, 0.451, 1.008, 0.614, navy);
  door(g, 0.656, 0.156, 0.471, red);
  const pane = group(g, 1.057, 0.847, -0.186);
  pane.rotation.y = PI / 2;
  windowPane(pane, 0, 0, 0, 0.721, 0.553, 0xffc63d);
  roof(g, 1.331, -0.207, 1.205, 0.798, 0.406, red, 0xf77736);
  canopy(g, -0.347, 1.377, 0.691, 1.489, red, buff, 7);
  box(g, oak, -0.376, 0.346, 0.696, 1.294, 0.364, 0.426);
  box(g, pine, -0.376, 0.54, 0.696, 1.348, 0.071, 0.476);
  for (let i = 0; i < 3; i++) loaf(g, -0.792 + i * 0.406, 0.681, 0.695, 0.358);
  box(g, wood, 0.737, 1.765, -0.591, 0.293, 0.644, 0.342);
  box(g, red, 0.737, 2.08, -0.591, 0.394, 0.101, 0.426);
  box(g, oak, 0.737, 2.135, -0.591, 0.228, 0.018, 0.249);
  loaf(g, -0.233, 1.944, 0.132, 1.169);
  bouquet(group(g, 1.067, 0.151, 0.72), 0, 0, gold, 0.677);
}
function florist(g) {
  foundation(g, rose);
  box(g, 0xfdcad5, 0, 0.771, -0.439, 1.963, 1.241, 0.878);
  windowPane(g, 0, 0.83, 0, 1.657, 0.832, 0x73b9c4);
  for (const k of sides) {
    box(g, milk, k * 0.487, 0.83, 0.084, 0.046, 0.834, 0.048);
    post(g, teal, k * 0.972, 0.705, 0.437, 0.07, 1.165);
  }
  box(g, jam, 0, 1.398, -0.423, 2.191, 0.104, 1.084);
  box(g, rose, 0, 1.477, -0.423, 2.221, 0.147, 1.12);
  canopy(g, 0, 1.42, 0.303, 2.212, rose);
  blossom(g, 0xfff8da, 0, 1.796, -0.155, 0.463);
  for (const k of sides) {
    rock(g, leaf, k * 0.405, 1.646, -0.179, 0.257, 0.118, 0.088).rotation.z = k * 0.421;
    rock(g, lime, k * 0.593, 1.646, -0.269, 0.237, 0.114, 0.075).rotation.z = k * 0.725;
  }
  box(g, pine, 0, 0.302, 0.3, 1.852, 0.337, 0.406);
  for (let j = 0; j < 5; j++)
    bouquet(group(g, (j - 2) * 0.36, 0.472, 0.278), 0, 0, [gold, rose, red, rose, gold][j], 0.726);
  for (let j = 0; j < 6; j++)
    bouquet(
      group(g, (j - 2.5) * 0.387, 0.148, 0.742),
      0,
      0,
      [rose, red, gold][j % 3],
      j % 2 ? 0.771 : 0.663,
    );
}
function inn(g) {
  foundation(g, navy);
  box(g, 0xffcc6c, 0, 1.035, -0.151, 2.087, 1.738, 1.447);
  for (const k of sides) {
    box(g, milk, k * 1.021, 1.027, -0.153, 0.104, 1.765, 1.528);
    windowPane(g, k * 0.67, 0.732, 0.579, 0.379, 0.457, sky);
    windowPane(g, k * 0.67, 1.502, 0.579, 0.379, 0.426, gold);
    const wall = group(g, 1.078, 1.017, k * 0.377 - 0.152);
    wall.rotation.y = PI / 2;
    windowPane(wall, 0, 0.482, 0, 0.335, 0.4, gold);
    windowPane(wall, 0, -0.302, 0, 0.335, 0.422, sky);
  }
  box(g, milk, 0, 1.145, -0.15, 2.212, 0.083, 1.554);
  door(g, 0, 0.159, 0.572, teal);
  canopy(g, 0, 1.271, 0.808, 0.888, navy, milk, 5);
  roof(g, 1.88, -0.158, 1.212, 0.883, 0.421, 0x395b93, 0x588cca);
  const badge = group(g, 0, 2.252, 0.496);
  badge.rotation.x = -1.034;
  post(badge, buff, 0, 0, 0, 0.822, 0.099).rotation.x = PI / 2;
  post(badge, navy, 0, 0, 0.059, 0.695, 0.063).rotation.x = PI / 2;
  ball(badge, gold, -0.032, 0.005, 0.098, 0.234, 0.246, 0.043);
  ball(badge, navy, 0.057, 0.071, 0.129, 0.198, 0.199, 0.034);
  for (const k of sides) bouquet(group(g, 0.913 * k, 0.159, 0.841), 0, 0, red, 0.748);
}
function seaBass(g, x, y, z, size, c) {
  const f = group(g, x, y, z);
  f.scale.setScalar(size);
  ball(f, c, -0.053, 0, 0, 0.381, 0.198, 0.126);
  rock(f, c, 0.323, 0.061, 0, 0.159, 0.091, 0.072).rotation.z = 0.656;
  rock(f, c, 0.323, -0.061, 0, 0.159, 0.091, 0.072).rotation.z = -0.656;
  rock(f, sky, 0.016, 0.163, 0, 0.152, 0.076, 0.052);
  rock(f, milk, -0.063, -0.092, 0.044, 0.259, 0.087, 0.097);
  ball(f, ink, -0.242, 0.053, 0.108, 0.033, 0.033, 0.021);
  rock(f, blue, 0.066, -0.013, 0.112, 0.079, 0.063, 0.046);
  return f;
}
function fishStand(g) {
  foundation(g, blue);
  for (const k of sides) {
    for (const z of [-0.733, 0.48]) post(g, oak, 1.025 * k, 0.727, z, 0.105, 1.237);
    box(g, blue, k * 1.025, 0.435, -0.103, 0.074, 0.534, 1.345);
  }
  box(g, teal, 0, 0.782, -0.773, 2.175, 1.212, 0.111);
  // Boat-striped sloping canvas with a sculpted fish above the ice bed.
  for (let j = -4; j <= 4; j++) {
    const c = j % 2 ? 0x43b6da : blue;
    box(g, c, j * 0.26, 1.486, -0.208, 0.259, 0.087, 1.512).rotation.x = 0.238;
  }
  canopy(g, 0, 1.253, 0.745, 2.356, blue);
  box(g, navy, 0, 1.696, -0.938, 2.356, 0.087, 0.089);
  seaBass(g, 0, 1.802, -0.075, 1.69, 0x43bce4).rotation.x = -0.684;
  box(g, blue, 0, 0.352, 0.516, 2.157, 0.402, 0.77);
  box(g, milk, 0, 0.586, 0.527, 2.229, 0.085, 0.835);
  for (let i = 0; i < 27; i++)
    rock(
      g,
      i % 3 ? sky : milk,
      ((i % 9) - 4) * 0.219,
      0.652,
      0.529 + (Math.floor(i / 9) - 1) * 0.216,
      0.132,
      0.081,
      0.115,
    );
  for (let i = 0; i < 4; i++) {
    const f = seaBass(g, -0.764 + 0.512 * i, 0.741, 0.586, 0.758, i % 2 ? 0x89cddb : 0xfca177);
    f.rotation.order = 'YXZ';
    f.rotation.set(-1.266, 1.209, 0);
  }
  ring(g, 1.107, 0.741, -0.157, 0.91);
  g.children.at(-1).rotation.y = PI / 2;
}
function park(g) {
  foundation(g, leaf);
  box(g, 0x8dc850, 0, 0.178, 0, 2.548, 0.067, 1.966);
  const tree = group(g, -0.596, 0.212, -0.266);
  post(tree, oak, 0, 0.582, 0, 0.213, 1.216);
  for (let j = 0; j < 13; j++) {
    const a = j * 2.4,
      r = 0.478 - 0.015 * j;
    if (j < 4) rod(tree, oak, [0, 0.43, 0], [r * cos(a), 1.129, r * sin(a)], 0.094);
    rock(
      tree,
      [leaf, 0x68b342, lime, 0xa6ce3f][Math.floor(j / 4)],
      r * cos(a),
      0.948 + 0.052 * j,
      r * sin(a),
      0.381,
      0.41,
      0.376,
    );
    rock(tree, orange, 0.734 * cos(a), 1.161 + 0.028 * j, 0.688 * sin(a), 0.098, 0.104, 0.109);
  }
  rock(tree, lime, 0, 1.662, 0.005, 0.451, 0.338, 0.491);
  for (const k of sides) {
    box(g, teal, 0.62 + k * 0.382, 0.37, -0.534, 0.082, 0.344, 0.371);
    box(g, teal, 0.62 + k * 0.382, 0.624, -0.725, 0.082, 0.525, 0.067);
  }
  for (let i = 0; i < 2; i++) {
    box(g, pine, 0.62, 0.553, -0.609 + i * 0.163, 0.992, 0.074, 0.144);
    box(g, pine, 0.62, 0.726 + i * 0.137, -0.721, 0.992, 0.112, 0.091);
  }
  post(g, 0xc58766, 0.366, 0.283, 0.418, 0.882, 0.166);
  post(g, milk, 0.366, 0.382, 0.418, 0.947, 0.117);
  post(g, 0x47cbd8, 0.366, 0.442, 0.418, 0.766, 0.043);
  taper(g, 0xffdc99, 0.366, 0.558, 0.418, 0.067, 0.121, 0.225);
  taper(g, milk, 0.366, 0.721, 0.418, 0.211, 0.057, 0.125);
  post(g, sky, 0.366, 0.786, 0.418, 0.366, 0.018);
  for (let j = 0; j < 9; j++) {
    const x = j < 6 ? -0.979 + 0.143 * j : 1.056,
      z = j < 6 ? 0.604 + 0.166 * sin(j * 0.766) : 0.414 + 0.151 * (j - 6);
    rock(g, leaf, x, 0.289, z, 0.191, 0.171, 0.157);
    blossom(g, [milk, rose, gold][j % 3], x, 0.443, z + 0.053, 0.112);
  }
}

function visitor(parent, i) {
  const actor = group(parent);
  const body = group(actor);
  const coat = [red, mint, blue, gold, rose][i];
  const hair = [0x723429, oak, ink, 0xb2552e, 0x3d2740][i];
  const skin = [0xffc59a, 0xcf8058, 0xf8a975, 0xffbf9a, 0xad6c42][i];
  const hat = [gold, teal, red, blue, milk][i];
  ball(body, coat, 0, 0.326, 0, 0.174, 0.213, 0.162);
  post(body, milk, 0, 0.45, 0, 0.344, 0.056);
  const head = group(body, 0, 0.703, 0);
  head.rotation.x = -0.223;
  ball(head, hair, 0, 0.027, -0.044, 0.276, 0.277, 0.268);
  ball(head, skin, 0, 0, 0.066, 0.253, 0.226, 0.219);
  for (const k of sides) {
    rock(head, ink, k * 0.083, 0.003, 0.267, 0.024, 0.04, 0.015);
    rock(head, 0xf68277, k * 0.141, -0.05, 0.237, 0.027, 0.02, 0.014);
    rock(head, hair, k * 0.192, 0.133, 0.151, 0.065, 0.092, 0.058).rotation.z = k * 0.387;
    rock(body, coat, k * 0.174, 0.334, 0, 0.068, 0.115, 0.066);
    rock(body, skin, k * 0.172, 0.251, 0.047, 0.049, 0.068, 0.05);
  }
  if (i % 2) {
    ball(head, hat, 0, 0.188, 0, 0.291, 0.155, 0.294);
    post(head, milk, 0, 0.148, 0, 0.584, 0.063);
    ball(head, hat, 0, 0.344, 0, 0.061, 0.062, 0.061);
  } else {
    post(head, hat, 0, 0.18, 0, 0.715, 0.036);
    taper(head, hat, 0, 0.26, 0, 0.19, 0.251, 0.145);
    post(head, coat, 0, 0.219, 0, 0.49, 0.064);
  }
  merge(body);
  const legs = sides.map((k) => {
    const foot = group(actor, 0.073 * k, 0.193, 0);
    post(foot, navy, 0, -0.061, 0, 0.103, 0.136);
    rock(foot, oak, 0, -0.14, 0.027, 0.072, 0.069, 0.089);
    merge(foot);
    return foot;
  });
  actor.scale.setScalar(0.819);
  return { actor, legs, body };
}
function accent(kind) {
  const g = group();
  if (kind === 'park') {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5;
      rock(g, i % 2 ? milk : sky, 0.095 * cos(a), i % 2 ? 0.08 : 0, 0.095 * sin(a), 0.036, 0.064, 0.032);
    }
    rock(g, sky, 0, 0.077, 0, 0.056, 0.176, 0.054);
  } else {
    for (let j = 0; j < 3; j++)
      rock(
        g,
        0xfff1d3,
        0.079 * sin(j * 4),
        0.119 * j,
        0,
        0.052 + 0.025 * j,
        0.079 + 0.014 * j,
        0.056 + 0.019 * j,
      );
  }
  return merge(g);
}

// On festival days, balloon bunches sway from the two mooring posts.
function festivalBalloons(parent, k) {
  const bundle = group(parent, k * 5.91, 0.63, 0);
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.27,
      y = i === 0 ? 1.639 : 1.321,
      z = i === 0 ? -0.157 : 0.033;
    rod(bundle, milk, [0, 0, 0], [x, y - 0.201, z], 0.018);
    const c = [red, gold, blue][i + 1];
    ball(bundle, c, x, y, z, 0.207, 0.268, 0.196);
    taper(bundle, c, x, y - 0.263, z, 0.021, 0.048, 0.058);
    rock(bundle, milk, x - 0.091, y + 0.122, z + 0.139, 0.034, 0.048, 0.019);
  }
  merge(bundle);
  return bundle;
}

// Lanterns and a striped pennant follow their shop when the player moves it.
function trim() {
  const g = group();
  for (const k of sides) {
    const x = k * 1.293;
    post(g, oak, x, 0.691, 1.031, 0.073, 1.28);
    post(g, teal, x, 0.278, 1.031, 0.14, 0.289);
    post(g, gold, x, 1.367, 1.031, 0.159, 0.078);
    ball(g, gold, x, 1.462, 1.031, 0.083, 0.088, 0.083);
    ball(g, red, x, 1.137, 1.031, 0.164, 0.207, 0.164);
    post(g, gold, x, 1.135, 1.031, 0.342, 0.126);
    post(g, navy, x, 0.944, 1.031, 0.187, 0.069);
    post(g, jam, x, 0.837, 1.031, 0.045, 0.17);
    ball(g, milk, x - 0.065, 1.195, 1.166, 0.039, 0.065, 0.028);
  }
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.195;
    box(g, gold, x, 0.137, 1.081, 0.185, 0.094, 0.076);
    ball(g, i % 2 ? milk : gold, x, 0.179, 1.132, 0.059, 0.057, 0.049);
  }
  return merge(g);
}
function pennant() {
  const g = group();
  post(g, navy, 0, 1.456, 0, 0.069, 2.72);
  post(g, gold, 0, 2.755, 0, 0.154, 0.155);
  ball(g, gold, 0, 2.931, 0, 0.121, 0.121, 0.121);
  const flag = group(g, 0, 2.65, 0);
  flag.rotation.x = -0.42;
  for (const i of [-1, 1]) {
    facet(flag, red, [0, 0, 0], [0.885, i * 0.309, -0.186], [0.604, 0, -0.086]);
    facet(flag, gold, [0, 0, 0], [0, i * 0.309, 0], [0.885, i * 0.309, -0.186]);
    facet(flag, milk, [0, i * 0.254, 0.011], [0, i * 0.309, 0.011], [0.885, i * 0.309, -0.174]);
  }
  blossom(flag, milk, 0.247, 0, 0.015, 0.184);
  return merge(g);
}
export function makePier(parent) {
  const deck = group(parent);
  pierDeck(deck);
  merge(deck);
  const skiff = group(parent, 2.686, -0.825, 4.91);
  boat(skiff);
  merge(skiff);
  // One shared geometry per building type, even for a street of identical shops.
  const models = new Map();
  for (const [key, build] of Object.entries({
    empty: emptyPlot,
    cafe: coffee,
    bakery,
    florist,
    inn,
    fish: fishStand,
    park,
  })) {
    const source = group();
    build(source);
    models.set(key, merge(source));
  }
  const steam = accent('steam'),
    spray = accent('park');
  const pads = Array.from({ length: 6 }, (_, i) => [((i % 3) - 1) * 3.5, i < 3 ? -1.8 : 1.8]);
  const lanterns = trim(),
    flag = pennant();
  const slots = pads.map(([x, z]) => {
    const shop = models.get('empty').clone(),
      effect = steam.clone();
    shop.position.set(x, 0, z);
    effect.visible = false;
    const lamps = lanterns.clone(),
      banner = flag.clone();
    lamps.position.set(x, 0, z);
    banner.position.set(x - 1.173, 0, z - 0.91);
    parent.add(shop, effect, lamps, banner);
    return { shop, effect, lamps, banner };
  });
  const walkers = Array.from({ length: 5 }, (_, i) => visitor(parent, i));
  const balloons = sides.map((k) => festivalBalloons(parent, k));
  const walk = new T.CatmullRomCurve3(
    [
      [-1.75, 0.34],
      [-1.53, 0.02],
      [0, 0],
      [2.1, 0],
      [4.77, 0],
      [5.194, 0.382],
      [5.194, 2.934],
      [4.827, 3.352],
      [2, 3.352],
      [0, 3.352],
      [-1.369, 3.352],
      [-1.75, 2.941],
    ].map(([x, z]) => new T.Vector3(x, 0, z)),
    true,
  );
  const next = new T.Vector3();
  let offset = 0;
  function sync(s) {
    const { lots, visitors, rank } = s.street;
    offset = (s.day % 7) * 0.123;
    for (const bundle of balloons) bundle.visible = s.day % 7 === 0;
    slots.forEach(({ shop, effect, lamps, banner }, i) => {
      lamps.visible = s.street.upgrades[i] >= 1;
      banner.visible = s.street.upgrades[i] >= 2;
      const type = lots[i];
      shop.geometry = (models.get(type) || models.get('empty')).geometry;
      effect.visible = type === 'park' || type === 'cafe' || type === 'bakery';
      effect.geometry = type === 'park' ? spray.geometry : steam.geometry;
    });
    const count = Math.min(5, rank + Number(visitors > 0));
    walkers.forEach(({ actor }, i) => {
      actor.visible = i < count;
    });
  }
  function animate(t) {
    for (const bundle of balloons) bundle.rotation.z = 0.169 * sin(t * 1.913 + bundle.position.x * 0.425);
    skiff.position.y = -0.824 + 0.035 * sin(1.67 * t);
    skiff.rotation.set(0.036 * sin(t * 1.665), 0.065 + 0.014 * sin(0.914 * t), 0.044 * cos(1.383 * t));
    for (let i = 0; i < slots.length; i++) {
      const { shop, effect, banner } = slots[i];
      if (banner.visible) banner.rotation.y = -0.22 + 0.14 * sin(3 * t + i);
      if (!effect.visible) continue;
      const { x, z } = shop.position;
      const a = t * 1.8 + i * 3.01;
      if (effect.geometry === spray.geometry) {
        effect.position.set(x + 0.366, 0.868 + 0.033 * sin(3 * a), z + 0.418);
        effect.rotation.y = a;
        effect.scale.setScalar(1);
      } else {
        const coffee = shop.geometry === models.get('cafe').geometry;
        const rise = (a * 0.29) % 1;
        effect.position.set(
          x + (coffee ? -0.32 : 0.737) + 0.198 * rise * rise,
          2.174 + 0.322 * rise,
          z + (coffee ? -0.177 : -0.591),
        );
        effect.scale.setScalar(0.308 + 0.675 * sin(PI * rise));
      }
    }
    for (let i = 0; i < walkers.length; i++) {
      const { actor, body, legs } = walkers[i];
      if (!actor.visible) continue;
      // Follow a shared loop at constant speed, including the corner turns.
      const phase = (0.055 * t + offset + 0.4 * i) % 1;
      walk.getPointAt(phase, actor.position);
      walk.getPointAt((phase + 0.003) % 1, next).sub(actor.position);
      actor.position.y = 0.016;
      actor.rotation.y = Math.atan2(next.x, next.z);
      const step = sin(9.67 * t + i * 1.334);
      body.position.y = 0.052 * Math.abs(step);
      body.rotation.z = step * 0.073;
      legs[0].rotation.x = 0.573 * step;
      legs[1].rotation.x = -0.573 * step;
    }
  }
  return { pads, sync, animate };
}
