import * as T from './three.js';
import { group, ball, box, post, batch, rock } from './shore.js';
import { places } from './decor.js';

const { sin, cos, PI } = Math;
const tau = 2 * PI;
const maple = 0xd67b44,
  oak = 0xab5733,
  bark = 0x6d392a,
  chestnut = 0x8e452d,
  golden = 0xf3b75d;
const coral = 0xeb5542,
  peach = 0xff9072,
  lemon = 0xffc132,
  sky = 0x81dbe7,
  milk = 0xfff8d6,
  mint = 0x73c8a7,
  cream = 0xfbe1a6;
const spruce = 0x206265,
  ocean = 0x349392,
  ink = 0x293746,
  ruby = 0xb43839,
  green = 0x689d3e;
const signs = [-1, 1];
const up = new T.Vector3(0, 1, 0);
function stick(g, c, p, q, d) {
  const v = new T.Vector3(...q).sub(new T.Vector3(...p));
  const rod = post(g, c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, d, v.length());
  rod.quaternion.setFromUnitVectors(up, v.normalize());
  return rod;
}
function ring(g, c, x, y, z, r, w) {
  const m = new T.Mesh(new T.TorusGeometry(r, w, 6, 22));
  m.userData.tint = new T.Color(c);
  m.position.set(x, y, z);
  m.rotation.x = PI / 2;
  g.add(m);
  return m;
}
function circle(n, fn) {
  for (let i = 0; i < n; i++) fn((tau * i) / n, i);
}
function petals(g, x, y, z, r, c) {
  circle(6, (a) => rock(g, c, x + cos(a) * r, y, z + sin(a) * r, r * 0.79, r * 0.68, r * 0.79));
  ball(g, lemon, x, y + r * 0.43, z, r * 0.77);
}
function pot(g, x, y, z, size, c = coral) {
  const f = group(g, x, y, z);
  f.scale.setScalar(size);
  post(f, c, 0, 0.12, 0, 0.29, 0.24);
  post(f, c, 0, 0.25, 0, 0.34, 0.09);
  post(f, bark, 0, 0.29, 0, 0.29, 0.025);
  circle(7, (a, i) => {
    const leaf = rock(f, i % 2 ? green : mint, cos(a) * 0.11, 0.4, sin(a) * 0.11, 0.077, 0.18, 0.085);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.set(0.7, PI / 2 - a, 0);
  });
  petals(f, 0, 0.55, 0, 0.066, milk);
}
function legs(g, h, w, d) {
  for (const x of signs)
    for (const z of signs) stick(g, oak, [x * w, 0, z * d], [x * (w - 0.04), h, z * (d - 0.04)], 0.08);
}
function feet(g) {
  legs(g, 0.2, 0.41, 0.27);
  box(g, chestnut, 0, 0.16, 0, 1, 0.13, 0.7);
}
function basket(g) {
  post(g, oak, 0, 0.047, 0, 1, 0.094);
  ball(g, peach, 0, 0.12, 0, 0.52, 0.095, 0.52);
  for (let i = 0; i < 3; i++) ring(g, i === 1 ? maple : golden, 0, 0.084 + i * 0.052, 0, 0.511, 0.047);
  for (let i = -4; i <= 4; i++) {
    const a = (i * PI) / 8;
    ball(g, cream, sin(a) * 0.495, 0.218, -cos(a) * 0.495, 0.085, 0.112 + 0.1 * cos(a), 0.085);
  }
  for (const s of signs)
    rock(g, golden, s * 0.27, 0.368, -0.39, 0.086, 0.124, 0.064).rotation.z = -s * 0.27;
  for (const s of signs)
    ball(g, coral, s * 0.076, 0.154, 0.571, 0.089, 0.065, 0.043).rotation.z = s * 0.3;
  ball(g, ruby, 0, 0.154, 0.575, 0.054);
}
function cup(g, x, y, z, c) {
  post(g, milk, x, y + 0.015, z, 0.225, 0.03);
  post(g, c, x, y + 0.096, z, 0.172, 0.132);
  post(g, bark, x, y + 0.164, z, 0.14, 0.01);
  ring(g, c, x + 0.099, y + 0.11, z, 0.048, 0.014).rotation.x = 0;
}
function tea(g) {
  legs(g, 0.43, 0.345, 0.318);
  post(g, oak, 0, 0.425, 0, 1.14, 0.136);
  post(g, cream, 0, 0.51, 0, 1.13, 0.05);
  post(g, mint, 0, 0.543, 0, 0.84, 0.02);
  for (const x of signs) cup(g, x * 0.279, 0.56, 0.166, x > 0 ? coral : spruce);
  ball(g, milk, 0, 0.69, -0.14, 0.198, 0.174, 0.169);
  post(g, ocean, 0, 0.823, -0.14, 0.24, 0.064);
  ball(g, lemon, 0, 0.882, -0.14, 0.046);
  ring(g, milk, -0.204, 0.699, -0.14, 0.082, 0.025).rotation.x = 0;
  stick(g, milk, [0.113, 0.663, -0.14], [0.305, 0.798, -0.14], 0.086);
}
function daisy(g) {
  legs(g, 0.38, 0.288, 0.288);
  post(g, oak, 0, 0.366, 0, 0.883, 0.146);
  circle(
    8,
    (a, i) =>
      (ball(
        g,
        i % 2 ? milk : cream,
        0.332 * sin(a),
        0.449,
        0.332 * cos(a),
        0.218,
        0.127,
        0.151,
      ).rotation.y = a + PI / 2),
  );
  ball(g, lemon, 0, 0.486, 0, 0.273, 0.145, 0.273);
}
function shelf(g) {
  feet(g);
  box(g, bark, 0, 0.651, -0.268, 1, 0.91, 0.105);
  for (const x of signs) box(g, maple, x * 0.46, 0.644, 0, 0.092, 0.96, 0.61);
  for (let j = 0; j < 2; j++) {
    const y = 0.234 + j * 0.421;
    box(g, golden, 0, y - 0.033, 0, 1, 0.066, 0.6);
    for (let i = 0; i < 6; i++) {
      const h = 0.27 + 0.031 * ((i + 2 * j) % 4),
        x = -0.334 + i * 0.131;
      box(g, [mint, cream, coral, sky, spruce, lemon, oak][i + j], x, y + h / 2, 0.04, 0.113, h, 0.37);
      box(g, milk, x, y + 0.084, 0.229, 0.089, 0.031, 0.01);
    }
  }
  box(g, maple, 0, 1.075, 0, 1.119, 0.1, 0.69);
  pot(g, 0.283, 1.12, 0, 0.68);
}
function chair(g) {
  feet(g);
  box(g, ocean, 0, 0.399, 0, 0.96, 0.39, 0.86);
  ball(g, mint, 0, 0.728, -0.301, 0.543, 0.409, 0.225);
  for (const s of signs) ball(g, ocean, s * 0.44, 0.545, 0.075, 0.155, 0.222, 0.433);
  ball(g, mint, 0, 0.55, 0.129, 0.406, 0.122, 0.442);
  const pillow = group(g, 0.046, 0.79, -0.035);
  pillow.rotation.set(-0.291, 0.083, 0.148);
  ball(pillow, cream, 0, 0, 0, 0.257, 0.216, 0.094);
  petals(pillow, 0, 0.017, 0.094, 0.052, peach);
}
function citrus(g) {
  post(g, spruce, 0, 0.187, 0, 0.62, 0.374);
  post(g, milk, 0, 0.284, 0, 0.638, 0.094);
  post(g, ocean, 0, 0.413, 0, 0.674, 0.098);
  post(g, bark, 0, 0.473, 0, 0.594, 0.05);
  post(g, oak, 0, 0.696, 0, 0.13, 0.501);
  circle(7, (a, i) => {
    const y = 1 + (i % 3) * 0.093;
    rock(g, i % 2 ? green : 0x428146, 0.248 * sin(a), y, 0.248 * cos(a), 0.287, 0.321, 0.287);
    ball(g, i % 2 ? 0xff8b21 : lemon, 0.498 * sin(a), y - 0.044, 0.498 * cos(a), 0.1);
  });
  rock(g, 0x8dbf47, 0.02, 1.281, 0, 0.367, 0.283, 0.389);
  ball(g, lemon, 0.121, 1.44, 0.222, 0.117);
}
function beacon(g) {
  post(g, spruce, 0, 0.09, 0, 0.81, 0.18);
  for (let i = 0; i < 4; i++)
    post(g, i % 2 ? milk : coral, 0, 0.275 + i * 0.203, 0, 0.63 - 0.067 * i, 0.207);
  box(g, chestnut, 0, 0.336, 0.314, 0.159, 0.31, 0.051);
  post(g, spruce, 0, 1, 0, 0.61, 0.102);
  post(g, lemon, 0, 1.166, 0, 0.441, 0.248);
  circle(6, (a) => post(g, bark, 0.218 * sin(a), 1.169, 0.218 * cos(a), 0.03, 0.267));
  post(g, ruby, 0, 1.336, 0, 0.616, 0.09);
  ball(g, coral, 0, 1.37, 0, 0.264, 0.18, 0.264);
  ball(g, lemon, 0, 1.588, 0, 0.064);
}
function cake(g) {
  legs(g, 0.59, 0.32, 0.32);
  post(g, oak, 0, 0.59, 0, 1.057, 0.116);
  ring(g, golden, 0, 0.638, 0, 0.502, 0.022);
  post(g, milk, 0, 0.69, 0, 0.857, 0.082);
  post(g, maple, 0, 0.849, 0, 0.725, 0.26);
  post(g, milk, 0, 0.847, 0, 0.73, 0.054);
  post(g, milk, 0, 0.981, 0, 0.766, 0.109);
  circle(8, (a, i) =>
    ball(g, i % 2 ? coral : cream, 0.267 * cos(a), 1.087, 0.267 * sin(a), 0.086, 0.099, 0.087),
  );
  ball(g, ruby, 0, 1.103, 0, 0.1);
}
function piano(g) {
  feet(g);
  box(g, bark, 0, 0.694, -0.102, 1.099, 1.09, 0.392);
  box(g, chestnut, 0, 1.257, -0.106, 1.176, 0.076, 0.531);
  box(g, maple, 0, 0.897, 0.103, 0.977, 0.4, 0.046);
  box(g, chestnut, 0, 0.559, 0.171, 1.11, 0.153, 0.41);
  box(g, golden, 0, 0.763, 0.139, 0.891, 0.038, 0.06);
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.092;
    box(g, milk, x, 0.643, 0.235, 0.087, 0.063, 0.286);
    if (i < 10 && ![2, 6, 9].includes(i)) box(g, ink, x + 0.047, 0.706, 0.162, 0.058, 0.06, 0.151);
  }
  for (const s of signs) {
    box(g, milk, s * 0.111, 0.942, 0.154, 0.224, 0.318, 0.043).rotation.z = -s * 0.032;
    for (let i = 0; i < 3; i++) box(g, oak, s * 0.116, 0.991 - i * 0.056, 0.18, 0.153, 0.012, 0.01);
    post(g, bark, s * 0.457, 0.248, 0.28, 0.09, 0.533);
  }
  box(g, oak, 0, 0.158, 0.48, 0.637, 0.24, 0.218);
  box(g, coral, 0, 0.308, 0.48, 0.672, 0.102, 0.238);
}
function ship(g) {
  legs(g, 0.51, 0.42, 0.285);
  box(g, maple, 0, 0.534, 0, 1.134, 0.125, 0.693);
  ball(g, spruce, 0, 0.711, 0, 0.535, 0.138, 0.163);
  box(g, coral, 0, 0.76, 0, 0.918, 0.057, 0.298);
  post(g, bark, 0, 1.103, 0, 0.039, 0.71);
  box(g, coral, 0.103, 1.408, 0, 0.219, 0.127, 0.038);
  for (let i = 0; i < 7; i++) {
    const w = 0.395 - i * 0.053;
    box(g, milk, -0.032 - w / 2, 0.879 + i * 0.071, 0, w, 0.073, 0.05);
    if (i < 5) box(g, sky, 0.03 + w / 2, 0.878 + i * 0.071, 0, w - 0.054, 0.073, 0.053);
  }
}
function easel(g) {
  for (const s of signs) stick(g, oak, [s * 0.382, 0, 0.269], [s * 0.072, 1.523, -0.121], 0.091);
  stick(g, golden, [0, 0, -0.385], [0, 1.28, -0.06], 0.095);
  box(g, maple, 0, 0.474, 0.187, 1.141, 0.071, 0.27);
  const art = group(g, 0, 0.869, 0.081);
  art.rotation.x = -0.25;
  box(art, cream, 0, 0, 0, 1.02, 0.74, 0.09);
  box(art, sky, 0, 0, 0.05, 0.94, 0.653, 0.029);
  box(art, ocean, 0, -0.19, 0.067, 0.94, 0.268, 0.024);
  ball(art, lemon, 0.206, 0.133, 0.07, 0.129, 0.129, 0.022);
  rock(art, green, -0.087, -0.072, 0.091, 0.243, 0.132, 0.02);
  box(art, milk, -0.101, 0.007, 0.119, 0.181, 0.155, 0.041);
  box(art, coral, -0.101, 0.087, 0.139, 0.218, 0.086, 0.029);
}
function fern(g) {
  for (const x of signs)
    for (const z of signs) {
      const m = post(g, spruce, x * 0.46, 0.174, z * 0.255, 0.332, 0.075);
      m.rotation.z = PI / 2;
      ball(g, golden, x * 0.501, 0.174, z * 0.255, 0.062);
    }
  box(g, maple, 0, 0.45, 0, 1, 0.374, 0.659);
  for (const x of signs) box(g, cream, 0, 0.491, x * 0.334, 0.93, 0.096, 0.022);
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 0.128,
      y = 0.844 + 0.067 * ((j * 5) % 4),
      z = j % 2 ? 0.172 : -0.122;
    post(g, green, x, y / 2 + 0.305, z, 0.027, y - 0.61);
    petals(g, x, y, z, 0.109, [coral, milk, lemon, peach][j % 4]);
    rock(g, green, x, y - 0.123, z, 0.152, 0.075, 0.146);
  }
}
function stars(g) {
  circle(3, (a) => stick(g, golden, [0.446 * sin(a), 0, 0.446 * cos(a)], [0, 0.849, 0], 0.077));
  ball(g, spruce, 0, 0.852, 0, 0.128);
  const p = group(g, 0, 1.087, 0);
  p.rotation.z = -1.164;
  post(p, ocean, 0, 0.064, 0, 0.318, 0.74);
  post(p, golden, 0, 0.43, 0, 0.381, 0.086);
  post(p, ink, 0, 0.48, 0, 0.302, 0.034);
  post(p, sky, 0, 0.505, 0, 0.207, 0.024);
  post(p, bark, 0, -0.361, 0, 0.164, 0.155);
  post(p, lemon, 0, -0.445, 0, 0.209, 0.063);
}
function stove(g) {
  feet(g);
  box(g, coral, 0, 0.574, 0, 1.01, 0.871, 0.607);
  box(g, ink, 0, 0.49, 0.292, 0.699, 0.553, 0.058);
  box(g, bark, 0, 0.999, 0, 1.111, 0.165, 0.739);
  post(g, spruce, 0, 1.232, -0.046, 0.34, 0.441);
  post(g, ink, 0, 1.45, -0.046, 0.412, 0.098);
  for (const s of signs) {
    for (let i = 0; i < 3; i++) box(g, peach, 0.425 * s, 0.289 + 0.185 * i, 0.312, 0.15, 0.156, 0.048);
    rock(g, 0xff8824, s * 0.141, 0.313, 0.364, 0.128, 0.181, 0.052);
  }
  rock(g, lemon, 0, 0.406, 0.365, 0.144, 0.263, 0.065);
  rock(g, cream, 0.029, 0.333, 0.397, 0.075, 0.161, 0.065);
}
const makers = {
  basket,
  tea,
  daisy,
  shelf,
  chair,
  citrus,
  beacon,
  cake,
  piano,
  ship,
  easel,
  fern,
  stars,
  stove,
};

function flooring(g, x, z, w, d, n) {
  box(g, bark, x, -0.245, z, w, 0.332, d);
  box(g, maple, x, -0.151, z, w + 0.026, 0.105, d + 0.043);
  for (let i = 0; i < n; i++)
    box(
      g,
      [0xefbb78, 0xe7a96b, 0xf2c180][i % 3],
      x,
      -0.066,
      z + ((i - (n - 1) / 2) * d) / n,
      w,
      0.132,
      d / n - 0.012,
    );
}
function veranda(g) {
  flooring(g, 0, 4.045, 8.01, 2.315, 7);
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.28;
    post(g, oak, x, 0.093, 5.032, 0.179, 1.199);
    post(g, golden, x, 0.693, 5.032, 0.215, 0.085);
    for (let j = 0; j < 3; j++) post(g, milk, x, 0.463 + j * 0.05, 5.032, 0.191, 0.042);
    if (i < 3)
      for (let j = 0; j < 7; j++) {
        const pt = (k) => [x + (k * 1.28) / 7, 0.507 - sin((k * PI) / 7) * 0.243, 5.023];
        stick(g, cream, pt(j), pt(j + 1), 0.045);
      }
  }
  for (const s of signs) {
    box(g, oak, 3.612 * s, 0.342, 3.911, 0.517, 0.578, 1.611);
    box(g, cream, 3.612 * s, 0.615, 3.911, 0.591, 0.14, 1.693);
    box(g, bark, 3.612 * s, 0.69, 3.911, 0.453, 0.047, 1.552);
    for (let i = 0; i < 8; i++) {
      const z = 3.213 + i * 0.197;
      rock(g, i % 2 ? green : 0x338061, 3.615 * s, 0.818, z, 0.306, 0.207, 0.233);
      petals(
        g,
        (3.531 + 0.215 * (i % 2)) * s,
        0.97 + 0.031 * (i % 3),
        z,
        0.088,
        [milk, peach, lemon, coral][i % 4],
      );
    }
    post(g, spruce, 3.831 * s, 0.804, 5.031, 0.239, 0.126);
    ball(g, lemon, 3.831 * s, 0.988, 5.031, 0.126, 0.204, 0.127);
    post(g, spruce, 3.831 * s, 1.194, 5.031, 0.239, 0.079);
  }
}
function cafe(g) {
  flooring(g, 5.887, 0, 3.576, 5.76, 14);
  // Windows are open to the same ocean as the bedroom.
  for (const y of [0.32, 1.216, 2.327, 3.243]) box(g, spruce, 5.856, y, -2.741, 3.672, 0.092, 0.144);
  for (let i = 0; i < 5; i++) box(g, spruce, 4.123 + i * 0.857, 1.626, -2.741, 0.095, 3.254, 0.142);
  for (const x of [4.155, 7.533]) box(g, oak, x, 1.672, -2.678, 0.217, 3.4, 0.211);
  for (let i = 0; i < 8; i++) {
    const x = 4.29 + i * 0.433,
      c = i % 2 ? milk : lemon;
    box(g, c, x, 3.128, -2.437, 0.433, 0.096, 0.917).rotation.x = 0.286;
    box(g, c, x, 2.91, -2.007, 0.433, 0.218, 0.085);
    ball(g, c, x, 2.835, -2.01, 0.216, 0.149, 0.062);
  }
  box(g, mint, 5.846, 0.454, -1.966, 3.347, 0.91, 1.091);
  for (let j = 0; j < 4; j++) {
    const x = 4.612 + j * 0.815;
    box(g, spruce, x, 0.456, -1.402, 0.758, 0.729, 0.061);
    box(g, ocean, x, 0.456, -1.357, 0.62, 0.609, 0.054);
    ball(g, golden, x, 0.662, -1.274, 0.067);
  }
  box(g, bark, 5.846, 0.963, -1.973, 3.474, 0.182, 1.281);
  box(g, cream, 5.846, 1.051, -1.973, 3.533, 0.118, 1.291);
  const latte = group(g, 4.851, 1.104, -1.976);
  box(latte, coral, 0, 0.341, 0, 0.847, 0.69, 0.492);
  box(latte, ruby, 0, 0.266, 0.212, 0.723, 0.344, 0.198);
  box(latte, peach, 0, 0.545, 0.24, 0.853, 0.221, 0.266);
  box(latte, ink, 0, 0.049, 0.342, 0.799, 0.117, 0.336);
  post(latte, lemon, 0, 0.398, 0.364, 0.076, 0.112);
  cup(latte, 0, 0.112, 0.383, milk);
  for (const x of signs) ball(latte, milk, x * 0.252, 0.565, 0.387, 0.065);
  pot(g, 6.937, 1.105, -2.06, 1.408, ocean);
  const tray = group(g, 5.96, 1.107, -1.822);
  tray.scale.setScalar(0.68);
  post(tray, milk, 0, 0.036, 0, 1.086, 0.081);
  for (let i = 0; i < 5; i++)
    ball(
      tray,
      i % 2 ? golden : maple,
      0.286 * cos((i * tau) / 5),
      0.192,
      0.286 * sin((i * tau) / 5),
      0.191,
      0.163,
      0.193,
    );
  for (const x of [5.181, 6.54]) {
    post(g, bark, x, 2.462, -2.128, 0.024, 1.014);
    post(g, spruce, x, 2.035, -2.128, 0.366, 0.178);
    ball(g, lemon, x, 1.921, -2.128, 0.161, 0.173, 0.161);
  }
  const mat = group(g, 5.851, 0.004, 0.49);
  for (const k of [0, 1, 2]) {
    box(mat, [spruce, milk, 0x83cec3][k], 0, 0.006 * k, 0, 3.303 - 0.128 * k, 0.011, 3.566 - 0.128 * k);
  }
  for (const x of signs)
    for (const y of signs)
      box(mat, milk, x * 1.279, 0.029, y * 1.41, 0.18, 0.016, 0.18).rotation.y = PI / 4;
}
const paints = [
  [0xe8513c, 0xff8055, 0x45a8ac, 0x87d1c0, 0x2c8786, 0x72b9af, 0x94ccaf, 0x81bcb0],
  [0xd94b74, 0xff929d, 0xfd9c86, 0xffc0aa, 0xcc5364, 0xf3ad9d, 0xffdea3, 0xffb697],
  [0xf19832, 0xffc740, 0x669953, 0xb1ce74, 0x3d866a, 0xaad574, 0xebe888, 0x9ac58b],
  [0x6155bf, 0x9882d7, 0x437999, 0x96c6e5, 0x285a88, 0x779fcf, 0xaba8e5, 0x88a5d1],
].map((row) => row.map((c) => new T.Color(c)));
function upholstery(root) {
  const cloth = root.children.find((o) => o.isMesh && o.geometry.attributes.color);
  if (!cloth) return () => {};
  const { color, position } = cloth.geometry.attributes;
  const ids = paints[0].map(() => []);
  const c = new T.Color();
  for (let i = 0; i < color.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    c.fromBufferAttribute(color, i);
    const id = paints[0].findIndex(
      (t) => Math.abs(c.r - t.r) + Math.abs(c.g - t.g) + Math.abs(c.b - t.b) < 0.00001,
    );
    if (
      id >= 0 &&
      (id === 7 ||
        (id === 0 || id === 1
          ? x < -1.25 && y < 1 && z > -1.95
          : id === 2 || id === 3
            ? z < -2
            : y < 0.13))
    )
      ids[id].push(i);
  }
  return (k) => {
    ids.forEach((group, n) => {
      const c = paints[k][n];
      for (const index of group) color.setXYZ(index, c.r, c.g, c.b);
    });
    color.needsUpdate = true;
  };
}
export function roomDecor(home) {
  const root = group(home.root),
    made = new Map(),
    wings = {};
  const paint = upholstery(home.root);
  let theme = 0;
  const animatePieces = new Map();
  function sync(s) {
    const d = s.decor;
    if (!s.room) return;
    if (theme !== d.theme) {
      theme = d.theme;
      paint(theme);
    }
    for (const name of ['deck', 'sunroom']) {
      if (d[name] && !wings[name]) {
        const g = group(root);
        (name === 'deck' ? veranda : cafe)(g);
        batch(g);
        wings[name] = g;
      }
      if (wings[name]) wings[name].visible = d[name];
    }
    for (const obj of made.values()) obj.visible = false;
    for (const [i, item] of d.cells.entries()) {
      if (!item) continue;
      let obj = made.get(item.id);
      if (!obj) {
        obj = group(root);
        makers[item.id](obj);
        batch(obj);
        made.set(item.id, obj);
        if (item.id === 'beacon' || item.id === 'stove') {
          const fire = new T.Mesh(
            new T.SphereGeometry(1, 9, 7),
            new T.MeshBasicMaterial({ color: 0xffec96 }),
          );
          const stove = item.id === 'stove';
          fire.position.set(stove ? 0.023 : 0, stove ? 0.387 : 1.152, stove ? 0.406 : 0);
          obj.add(fire);
          animatePieces.set(item.id, fire);
        }
      }
      const [x, y, z] = places[i];
      obj.visible = true;
      obj.position.set(x, y, z);
      obj.rotation.y = (item.turn * PI) / 2;
    }
  }
  function animate(t) {
    for (const [id, light] of animatePieces) {
      if (id === 'stove') light.scale.set(0.058, 0.147 + 0.035 * sin(t * 8) + 0.022 * sin(t * 11), 0.053);
      else light.scale.set(0.243, 0.1 + 0.048 * sin(t * 1.98), 0.243);
    }
  }
  function anchor(i) {
    const [x, y, z] = places[i];
    return new T.Vector3(x, y + 0.074, z);
  }
  return { sync, animate, anchor };
}
