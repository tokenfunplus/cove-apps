import {inLagoon} from './frontier.js';
import {coast,sea} from './peninsula.js';
// Survey coordinates shared by the scenery, the walking surface and the atlas.
const { abs, hypot, sin, cos, min, max, sqrt } = Math;
const mix = (a, b, k) => a + (b - a) * k;
function step(lo, hi, x) {
  const v = max(0, min(1, (x - lo) / (hi - lo)));
  return v * v * (3 - 2 * v);
}
export const lake = { x: 435, z: -1705, y: 103, rx: 119, rz: 92 };
export const bridge = { x: 438, z: -1930, half: 35, width: 4.8, y: 122 };
export const riverY = 52;
// The six level threshold boards at each end continue onto the stone lip.
export const deckHeight = (z) => bridge.y - 4.5 * max(0, 1 - ((z - bridge.z) / bridge.half) ** 2);
export function onBridge(x, z) {
  return abs(z - bridge.z) <= bridge.half + 1.86 && abs(x - bridge.x) <= bridge.width * 0.5;
}
export function streamBed(x) {
  const u = x - bridge.x;
  return bridge.z + step(12, 104, abs(u)) * (17 * sin(u * 0.028) + 6 * sin(0.067 * u));
}
// The same trajectories cut the lips, feed the falls and place their mist.
export const cascades = [
  { x: 394, z: -1794, reach: 23, top: 149, pool: lake.y, width: 4.55 },
  { x: 404, z: -1791, reach: 23, top: 145, pool: lake.y, width: 1.92 },
  ...[
    [503, 1, 5.1],
    [517, 1, 2.8],
    [365, -1, 4.4],
  ].map(([x, dir, width]) => ({
    x,
    z: streamBed(x) - dir * 38,
    reach: dir * 35,
    top: 122,
    pool: riverY,
    width,
  })),
];
export function cascadeAt(spill, t) {
  const k = min(1, max(0, t));
  return [spill.x + 1.2 * sin(2.1 * k), mix(spill.top, spill.pool, k * k), spill.z + spill.reach * t];
}
export function lakeRadius(x, z) {
  const u = x - lake.x,
    v = z - lake.z;
  const jut =
    step(32, 0, hypot(u - 70, v - 47)) * 0.23 +
    step(37, 0, hypot(u + 91, v - 20)) * 0.24 +
    step(45, 0, hypot(u - 48, v + 73)) * 0.24;
  return (
    jut +
    hypot(
      (u + 5.5 * sin(v * 0.071) + 2 * sin(v * 0.114 + u * 0.081)) / lake.rx,
      (v + 4.8 * cos(u * 0.09) + 3.6 * sin(u * 0.049 + v * 0.053)) / lake.rz,
    )
  );
}
export function waterline(x, z) {
  if(inLagoon(x,z))return -26;
  if(coast(x,z)>.14)return sea;
  if (z > -1595 || z < -1990 || x < 143 || x > 739) return 0;
  if (z > -1815 && abs(x - lake.x) < 138 && lakeRadius(x, z) < 1.16) return lake.y;
  if (abs(z - streamBed(x)) < 28) return riverY;
  return 0;
}

// The summit trail ends where the player can choose which shore to follow.
// These tracks are physical paths; none are drawn on the trail map.
export const descent = [
  [423, -1284],
  [449, -1320],
  [430, -1361],
  [461, -1403],
  [434, -1457],
  [475, -1510],
  [456, -1555],
  [449, -1599],
];
const east = [
  [513, -1614],
  [551, -1653],
  [566, -1700],
  [579, -1719],
  [595, -1742],
];
const west = [
  [402, -1595],
  [374, -1608],
  [329, -1644],
  [301, -1699],
  [310, -1752],
  [332, -1802],
  [352, -1826],
  [389, -1831],
  [421, -1829],
  [438, -1871],
  [438, -1895],
  [438, -1930],
];
export const secrets = [
  ['Lake Orra', 449, -1599, 16],
  ['Nes', 612, -1742, 37],
  ['Tern Bridge', 438, -1930, 41],
  ['The Old Orrery', 391, -2094, 31],
];
export const northTracks = [
  descent,
  [...descent, ...east, [612, -1742]],
  [...descent, ...west],
  [...descent, ...west, [438, -1965], [438, -1984], [416, -2019], [394, -2057], [391, -2094]],
];
const southLane = [
  [595, -1742],
  [569, -1776],
  [526, -1804],
  [479, -1821],
  [421, -1829],
];
const segments = new Map();
const known = new Set();
for (const path of [
  ...northTracks,
  southLane,
  [
    [548, -1742],
    [651, -1742],
  ],
]) {
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i];
    if (known.has(path[i])) continue;
    known.add(path[i]);
    const dx = u - x,
      dz = v - z;
    const segment = {
      x,
      z,
      dx,
      dz,
      inv: 1 / (dx * dx + dz * dz),
      a: min(x, u) - 9,
      b: max(x, u) + 9,
      c: min(z, v) - 9,
      d: max(z, v) + 9,
    };
    for (let i = Math.floor(segment.a / 32); i <= Math.floor(segment.b / 32); i++)
      for (let j = Math.floor(segment.c / 32); j <= Math.floor(segment.d / 32); j++) {
        const key = i * 256 + j;
        if (!segments.has(key)) segments.set(key, []);
        segments.get(key).push(segment);
      }
  }
}
export function tracks(x, z) {
  if (z > -1275 || z < -2103 || x < 292 || x > 660) return 8;
  const local = segments.get(Math.floor(x / 32) * 256 + Math.floor(z / 32));
  if (!local) return 8;
  let near = 64;
  for (const s of local) {
    if (x < s.a || x > s.b || z < s.c || z > s.d) continue;
    const u = x - s.x,
      v = z - s.z;
    const f = max(0, min(1, (u * s.dx + v * s.dz) * s.inv));
    near = min(near, (u - s.dx * f) ** 2 + (v - s.dz * f) ** 2);
  }
  return sqrt(near);
}

export function clearing(x, z, y) {
  if (z > -1440 || z < -2250) return false;
  return (
    hypot(x - 233, z + 1660) < 46 ||
    hypot(x - 545, z + 1742) < 10 ||
    y < waterline(x, z) + 0.72 ||
    hypot(x - 612, z + 1742) < 46 ||
    hypot(x - 391, z + 2094) < 42 ||
    (abs(x - 438) < 9 && abs(z + 1930) < 54)
  );
}

// A hanging valley, enclosed on three sides. The snow lip hides the lake
// until the descent. The eastern headland shields the village from view.
const stacks = [
  [376, -1793, 172, 2.9],
  [367, -1785, 144, 2.6],
  [385, -1803, 165, 2.55],
  [415, -1797, 159, 2.72],
  [420, -1788, 137, 2.45],
  [353, -1792, 132, 2.1],
  [375, -1781, 147, 2.1],
  [397, -1806, 151, 2.65],
  [361, -1722, 122, 1.82],
];
export function northLand(x, z, h, noise, overview = false) {
  if (z > -1300 || z < -2310 || x < 30 || x > 848) return h;
  const u = x - 435,
    v = z + 1705;
  const slope = abs(u);
  const shape = step(404, 192, slope) * step(1300, 1590, -z) * step(2310, 2140, -z);
  const wide = noise(x * 0.012, z * 0.012);
  const micro = noise(x * 0.045, z * 0.044);
  const rolled = 116 + wide * 13 + micro * 2.7 + sin(0.037 * x + 0.015 * z) * 4;
  let y = mix(h, rolled, shape);
  if (v > 74) {
    const ridge = step(58, 164, slope);
    const approach = 111 + 245 * step(105, 421, v) + wide * 9 + micro * 2;
    y = mix(y, approach, (1 - ridge) * step(402, 325, v) * step(75, 110, v));
  }
  // Keep the valley continuous where charted terrain meets unsurveyed land.
  if (overview) return y;
  const r = lakeRadius(x, z);
  if (r < 1.69) {
    const edge = lake.y + min(6, (r - 1) * 31) + step(1, 1.52, r) * (wide * 6 + micro * 3);
    y = mix(edge, y, step(1.19, 1.69, r));
  }
  // A dark, split headland and a shallow chain of skerries in the lee.
  if (r < 1.9) {
    const scar = u + 43 + wide * 6;
    const face = step(76, 19, abs(scar - 2)) * step(44, 86, -v + micro * 4) * step(123, 95, -v);
    y = max(y, 99 + face * (34 + wide * 14 + micro * 4));
    for (const [cx, cz, top, scale] of stacks) {
      const dx = x - cx,
        dz = z - cz;
      const span = max(abs(dx + 0.52 * dz) * 0.91, abs(0.73 * dx - 0.7 * dz), abs(dz));
      y = max(y, top - span * scale + wide * 7 + micro * 3.7);
    }
    const ledge = step(56, 14, abs(scar)) * step(55, 88, -v + micro * 3) * step(102, 92, -v);
    y = max(y, 99 + ledge * (58 + wide * 8 + micro * 4));
    y = max(
      y,
      115 - 1.04 * hypot(x - 369, (z + 1723) * 0.62) + wide * 4 + micro * 2,
      109 - 0.85 * hypot(x - 377, z + 1702) + micro * 2,
    );
    const rocks = step(1.11, 0.9, r) * step(0.69, 0.95, r) * step(0.19, 0.74, wide);
    y += rocks * (6.6 + micro * 3.4);
  }
  const screen = hypot((x - 598) / 57, (z + 1673) / 36);
  y += (29 + wide * 6) * step(1, 0, screen);
  const village = hypot(x - 612, z + 1742);
  y = mix(111, y, step(49, 82, village));
  const shrine = hypot(x - 391, z + 2094);
  y = mix(132, y, step(40, 100, shrine));
  const cross = abs(x - bridge.x),
    cut = abs(z - streamBed(x));
  if (cut < 74 && cross < 304) {
    const fissure =
      step(8, 51, cross) * (micro * 4.4 + wide * 8 + sin(x * 0.34) * 1.8 + sin(1.32 * x) * 0.56);
    const wall =
      0.28 * step(6, 20, cut + fissure) +
      0.46 * step(16, 31, cut + fissure * 0.89) +
      0.26 * step(24, 36, cut + fissure);
    const shelf = 122 + step(9, 42, cross) * (wide * 9 + micro * 4);
    const bank = mix(47 + micro * 1.6, shelf, wall);
    y = mix(y, bank, step(74, 44, cut) * step(296, 235, cross));
  }
  if (v < -55 && v > -283) {
    for (const spill of cascades) {
      const t = (z - spill.z) / spill.reach;
      if (t < -0.32 || t > 1.1 || abs(x - spill.x) > 13) continue;
      const [cx, cy] = cascadeAt(spill, t);
      const d = abs(x - cx);
      const weight =
        step(-0.32, -0.095, t) * step(1.1, 0.92, t) * step(spill.width * 1.32 + 2, spill.width * 0.45, d);
      y = mix(y, min(y, cy - 1.5 - 8 * step(0.05, 0.35, t)), weight);
      if (t < 0.01) y = mix(y, cy - 0.54, weight * step(-0.32, -0.12, t) * step(0.01, -0.1, t));
    }
  }
  // A glacial cirque. The east notch faces the lake; the western lip
  // leaves a second way down behind the nest.
  const rift = hypot((x - 233) * 0.85, z + 1660);
  if (rift < 70) {
    const ridge = step(22, 45, rift) * step(67, 48, rift);
    const gate = step(0, 15, x - 233) * step(32, 17, abs(z + 1660));
    y = mix(y, 119 + wide * 2 + micro * 0.64 + (36 + wide * 15) * ridge * (1 - gate), step(70, 43, rift));
  }
  return y;
}
