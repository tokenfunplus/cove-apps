import { stairs } from './cabin-stairs.js';
import { loftPlan } from './loft-plan.js';
import { furnishLoft } from './loft-furniture.js';
import { randomStream } from './valley.js';
export { loftPlan };

const { PI, sin } = Math;
const H = stairs.height;
const tar = 0x542e31,
  pine = 0x966042,
  oak = 0xca8951,
  honey = 0xf2b563;
const ivory = 0xffe7b8,
  iron = 0x423743;
const sides = [-1, 1];

function flight({ b, red, green, decor, shell }) {
  const { start, end, z, steps, rail } = stairs;
  const run = (end - start) / steps,
    rise = H / steps;
  const near = rail + 0.067,
    far = 4.045;
  // Leave a narrow reveal under the rounded lip of each tread.
  for (let i = 0; i < steps; i++) {
    const x = start + i * run,
      y = (i + 1) * rise;
    const depth = far - rail;
    const mid = rail + depth * 0.5;
    shell.box(x + run / 2, y * 0.5 - 0.039, mid, run + 0.001, y - 0.078, depth, pine, 6);
    b.box(x + run / 2 - 0.016, y - 0.042, mid, run + 0.041, 0.076, depth, oak, 5, 0, 0);
    b.box(x - 0.036, y - 0.033, mid, depth, 0.03, 0.018, honey, 5, 0, PI / 2);
    b.box(x + run / 2 - 0.021, y - 0.002, z, run + 0.047, 0.014, 0.955, red, 9);
    b.box(x - 0.01, y - rise / 2, z, 0.021, rise - 0.006, 0.955, red, 9);
    b.box(x - 0.042, y - 0.029, z, 0.016, 0.064, 0.955, red, 9);
    if (i % 2 === 0) {
      for (const sign of [-1, 0, 1])
        b.box(
          x - 0.024,
          y - rise * 0.623,
          z + 0.181 * sign,
          0.011,
          0.081,
          0.081,
          sign ? honey : ivory,
          0,
          0,
          0,
          PI / 4,
        );
    }
    for (const side of sides) {
      const edge = z + 0.427 * side;
      b.box(x + run / 2 - 0.024, y + 0.006, edge, run + 0.043, 0.005, 0.04, ivory);
      b.box(x - 0.024, y - rise / 2, edge, 0.01, rise - 0.006, 0.04, ivory);
      b.box(x - 0.052, y - 0.029, edge, 0.008, 0.064, 0.04, ivory);
    }
  }
  // Paneled triangular spandrel and a small cupboard tucked into its tall end.
  const slope = H / (end - start);
  for (let i = 0; i < 13; i++) {
    const x = start + 0.118 + i * 0.22;
    const h = (x - start) * slope;
    b.box(x, h / 2, rail - 0.015, 0.216, h, 0.067, green, 6);
  }
  shell.box((end + 5.4) / 2, H / 2, (4.2 + rail) / 2, 5.4 - end, H - 0.09, 4.2 - rail, pine, 1);
  for (let i = 0; i < 2; i++) {
    const x = 4.08 + i * 0.667;
    b.box(x, 1.054, rail - 0.038, 0.658, 2.027, 0.09, tar, 6);
    b.box(x, 1.066, rail - 0.09, 0.591, 1.971, 0.039, oak, 6);
    for (const y of [0.586, 1.537]) {
      b.box(x, y, rail - 0.12, 0.464, 0.849, 0.033, green, 6);
      b.box(x, y, rail - 0.143, 0.215, 0.215, 0.021, red, 0, PI / 4);
      b.at(x, y, rail - 0.167, PI, () => decor.bloom(0, 0, 0, 1.296, ivory));
    }
    b.ball(4.414 + (i - 0.5) * 0.18, 1.034, rail - 0.16, 0.04, 0.04, 0.046, honey);
  }
  b.box(4.406, 2.148, rail - 0.078, 1.564, 0.146, 0.158, oak, 5);
  b.box(3.224, 0.069, rail - 0.081, 4.261, 0.138, 0.084, pine, 5);

  function post(x, y, z, size = 0.107) {
    b.box(x, y + 0.436, z, size, 0.872, size, pine, 6);
    for (const h of [0.127, 0.755]) b.box(x, y + h, z, size * 1.23, 0.069, size * 1.23, oak, 5);
    b.box(x, y + 0.877, z, size * 1.34, 0.07, size * 1.34, honey, 5);
    b.ball(x, y + 0.979, z, size * 0.66, 0.096, size * 0.66, oak);
    b.ball(x, y + 1.063, z, 0.037, 0.04, 0.037, honey);
  }
  for (const y of [-0.09, 0.827]) {
    b.beam([start, 0.126 + y, near], [end, H + 0.126 + y, near], 0.133, 0.152, oak);
    b.beam([start, 0.186 + y, near], [end, H + 0.186 + y, near], 0.11, 0.066, honey);
  }
  for (let i = 0; i < steps; i += 2) {
    const x = start + (i + 0.5) * run;
    const y = (i + 1) * rise;
    b.box(x, y + 0.394, near, 0.06, 0.79, 0.059, oak, 6);
    b.box(x, y + 0.39, near, 0.091, 0.151, 0.094, green, 6);
    for (const h of [0.294, 0.48]) b.box(x, y + h, near, 0.106, 0.039, 0.106, honey);
  }
  post(start, 0.13, near, 0.182);
  post(end, H, near, 0.163);
  // Upstairs balustrade guarding the two sides of the open stairwell.
  for (const [dx, dz, n] of [
    [end - start, 0, 11],
    [0, 4.12 - near, 8],
  ]) {
    for (const h of [0.07, 0.836]) {
      b.beam([start, H + h, near], [start + dx, H + h, near + dz], 0.119, 0.134, pine);
      b.beam([start, H + h + 0.073, near], [start + dx, H + h + 0.073, near + dz], 0.135, 0.026, honey);
    }
    for (let j = 1; j < n; j++) {
      const x = start + (dx * j) / n,
        v = near + (dz * j) / n;
      b.box(x, H + 0.443, v, 0.057, 0.71, 0.057, oak, 6);
      b.box(x, H + 0.48, v, 0.093, 0.181, 0.093, green, 6);
      b.box(x, H + 0.48, v, 0.134, 0.056, 0.134, honey);
    }
  }
  post(start, H, near, 0.148);
  post(start, H, 4.068, 0.14);
  decor.lantern(start, H + 1.235, near, false, 0.99);
  // A wall rail on the climb makes the height progression legible from below.
  b.beam([start, 0.948, far - 0.17], [end, H + 0.948, far - 0.17], 0.11, 0.099, oak);
  for (let i = 0; i <= 4; i++) {
    b.box(start + ((end - start) * i) / 4, 0.899 + (H * i) / 4, far - 0.032, 0.047, 0.091, 0.343, iron);
  }
}

function timber(house, { shell: b, red, green }) {
  const { start, end, rail } = stairs;
  const rand = randomStream(21739 + house.id * 735);
  const boards = house.north
    ? [0xcaa376, 0xdbb789, 0xe0bb8e, 0xd7ab7d]
    : [0xdda05e, 0xfabd7a, 0xe9b572, 0xde9a63];
  const choose = () => boards[Math.floor(rand() * boards.length)];
  function deck(low, high, left, right) {
    b.box((left + right) / 2, H - 0.126, (low + high) / 2, right - left, 0.105, high - low, pine, 5);
    const count = Math.ceil((high - low) / 0.278);
    const d = (high - low) / count;
    for (let k = 0; k < count; k++) {
      let x = left;
      const z = low + (k + 0.5) * d;
      while (x < right) {
        const next = Math.min(right, x + 2.18 + rand() * 1.77);
        b.box((x + next) / 2, H - 0.045, z, next - x - 0.004, 0.09, d - 0.006, choose(), 5);
        x = next;
      }
    }
  }
  deck(-4.24, rail, -5.44, 5.44);
  deck(rail, 4.24, -5.44, start);
  deck(rail, 4.24, end, 5.44);
  b.box((start + end) / 2, H - 0.11, rail, end - start, 0.231, 0.182, pine, 5);
  b.box(start, H - 0.11, 3.107, 0.196, 0.229, 2.1, pine, 6);

  const wall = [0xe2cdad, 0xffdead, 0xe1cabd, 0xdeb690, 0xefcca3][house.id % 5];
  const eave = 3.16,
    ridge = 4.91;
  const finish = {
    1: 0xfce3bf,
    2: 0xe4c0a8,
    4: 0xffd59a,
    7: 0xe4c7a4,
    10: 0xc0d1d1,
    13: 0xdba068,
    15: 0xc3c9d9,
  }[house.id];
  const lining = finish || wall;
  b.at(0, H, 0, 0, () => {
    for (const s of sides) {
      b.box(s * 5.495, eave / 2, 0, 0.2, eave, 8.55, lining, finish ? 0 : 1);
      b.box(0, eave / 2, s * 4.295, 10.91, eave, 0.2, lining, finish ? 0 : 1);
      b.box(s * 5.357, 0.318, 0, 0.096, 0.636, 8.36, green, 6);
      b.box(0, 0.318, s * 4.152, 10.82, 0.636, 0.096, green, 5);
      for (const y of [0.1, 0.58, 2.984]) {
        b.box(0, y, s * 4.097, 10.84, 0.122, 0.079, y === 0.58 ? oak : pine, 5);
        b.box(s * 5.309, y, 0, 8.39, 0.122, 0.103, y === 0.58 ? oak : pine, 5, 0, PI / 2);
      }
      if (finish) {
        for (const j of [-4.13, -2.46, 2.46, 4.13]) {
          b.box(j, 0.376, 4.075 * s, 0.086, 0.418, 0.064, oak, 6);
        }
        for (const z of [-3.62, -2.52, 2.52, 3.62]) {
          b.box(5.36 * s, 1.53, z, 0.109, 3.06, 0.059, pine, 6);
        }
        for (const y of [0.686, 2.847]) b.box(0, y, 4.152 * s, 10.81, 0.036, 0.115, red, 5);
      }
      for (let j = 0; j < 13; j++) {
        const w = 10.88 * (1 - j / 13);
        b.box(0, eave + ((ridge - eave) * (j + 0.46)) / 13, s * 4.294, w, 0.14, 0.201, choose(), 5);
      }
      // Sloping planks meet the ridge beam above the long axis of the house.
      for (let j = 0; j < 15; j++) {
        const t = (j + 0.5) / 15;
        b.box(s * 5.5 * t, ridge - (ridge - eave) * t, 0, 0.383, 0.153, 8.59, choose(), 6, -s * 0.311);
      }
      for (const z of [-4.087, -1.96, 1.872, 4.08]) {
        b.box(5.23 * s, 1.53, z, 0.195, 3.06, 0.175, pine, 6);
        b.beam([5.31 * s, 3.0, z], [0, 4.702, z], 0.205, 0.228, pine);
        b.beam([5.258 * s, 2.365, z], [4.11 * s, 3.29, z], 0.123, 0.141, oak);
      }
    }
    b.box(0, 4.65, 0, 8.403, 0.316, 0.32, pine, 5, 0, PI / 2);
    for (const z of [-1.96, 1.872]) {
      b.box(0, 3.424, z, 10.816, 0.186, 0.216, pine, 5);
      b.box(0, 3.309, z, 10.82, 0.048, 0.203, oak, 5);
      for (const s of sides) {
        b.beam([0, 3.416, z], [s * 1.998, 4.112, z], 0.119, 0.129, oak);
        b.box(s * 3.775, 3.425, z, 0.17, 0.232, 0.236, red);
      }
    }
    b.box(0, 4.008, -0.68, 0.035, 1.51, 0.035, iron);
  });
}

// The aperture sits in front of the wall and immediately behind the sash.
function casement({ b, red, green, decor }, pane) {
  const { x, y, z, yaw, w, h } = pane;
  const count = 3;
  b.at(x, y, z, yaw, () => {
    b.box(0, 0, -0.068, w + 0.22, h + 0.226, 0.104, tar);
    for (const s of sides) {
      b.box(0, s * (h * 0.5 + 0.046), 0.038, w + 0.269, 0.125, 0.124, oak, 5);
      b.box(s * (w * 0.5 + 0.057), 0, 0.028, 0.137, h + 0.033, 0.117, pine, 6);
      b.box(s * (w * 0.5 + 0.141), 0, 0.039, 0.043, h + 0.208, 0.092, honey, 6);
    }
    for (let j = 1; j < count; j++) {
      const u = w * (j / count - 0.5);
      b.box(u, 0, 0.035, 0.061, h, 0.096, pine, 6);
      b.box(u + 0.013, 0, 0.087, 0.018, h, 0.012, honey);
    }
    b.box(0, h * 0.272, 0.038, w, 0.046, 0.092, pine, 5);
    b.box(0, h * 0.272 + 0.012, 0.087, w, 0.016, 0.011, honey);
    b.box(0, -h / 2 - 0.068, 0.112, w + 0.445, 0.106, 0.348, oak, 5);
    b.box(0, h / 2 + 0.151, 0.063, w + 0.473, 0.111, 0.223, green, 5);
    for (let i = -3; i <= 3; i++)
      decor.bloom(i * w * 0.147, h / 2 + 0.15, 0.181, 0.739, i % 2 ? ivory : honey);
    for (const s of sides) {
      const edge = s * (w / 2 + 0.02);
      for (let j = 0; j < 3; j++) {
        const u = edge + s * (0.032 + j * 0.056);
        b.beam(
          [u, sin(j) * 0.05 - 0.16, 0.181],
          [u - s * 0.216, h / 2 + 0.113, 0.177],
          0.069,
          0.093,
          j === 1 ? green : red,
        );
        b.beam(
          [u, -0.161, 0.184],
          [u - s * 0.145, -h / 2 + 0.047, 0.202],
          0.067,
          0.088,
          j === 1 ? green : red,
        );
      }
      b.box(edge + s * 0.09, -0.154, 0.19, 0.212, 0.081, 0.129, honey);
    }
    decor.flowers(-w * 0.382, -h / 2 - 0.012, 0.135, 0.792);
    decor.bottle(w * 0.41, -h / 2 - 0.01, 0.119, 0.73, green);
  });
}

export function buildLoft(house, theme) {
  const plan = loftPlan(house);
  if (!plan) return;
  timber(house, theme);
  flight(theme);
  for (const pane of plan.windows) casement(theme, pane);
  furnishLoft(house, theme, plan);
  return plan;
}
