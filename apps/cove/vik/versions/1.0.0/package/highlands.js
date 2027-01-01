import {newLand,area,regions} from './frontier.js';
import {coast,peninsulaHeight,passDistance} from './peninsula.js';
import { cirque } from './sleeper.js';
import { valeRelief } from './longwalk.js';
import { tracks, northLand } from './hinterland.js';
import { westLand, seaName } from './strand.js';
import { beachHeight } from './skerries.js';
import { landscapes } from './wonders.js';
const { sin, cos, abs, max, min, sqrt, floor } = Math;
const clamp = (t) => max(0, min(1, t));
function ramp(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function makeNoise() {
  let seed = 7292;
  const data = new Float32Array(256 * 256);
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    data[i] = seed / 2147483648;
  }
  return (x, y) => {
    const a = floor(x),
      b = floor(y);
    const l = a & 255,
      r = (a + 1) & 255;
    const s = (b & 255) << 8,
      t = ((b + 1) & 255) << 8;
    let u = x - a,
      v = y - b;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    return (
      (data[s + l] * (1 - u) + data[s + r] * u) * (1 - v) + (data[t + l] * (1 - u) + data[t + r] * u) * v
    );
  };
}

function summit(x, z) {
  // Multiple planes meet at the horn, producing a steep eastern face.
  const dx = x - 442,
    dz = z - 1180;
  const ridge = max(
    dx * 1.31 + dz * 0.35,
    -dx * 1.03 + dz * 0.54,
    dx * 0.66 - dz * 1.12,
    -dx * 0.6 - dz * 0.95,
  );
  return 405 - ridge;
}

// Each spillway shares one centreline between the gouge in the cliff,
// the accelerating water ribbon and the cloud at its base. Distances are
// metres; width is the width at the weir before the curtain fans out.
export const spillways = [
  { angle: -0.723, reach: 61, lip: 507, top: 142, pool: 43, width: 3.7, cross: 9 },
  { angle: -0.555, reach: 58, lip: 494, top: 132, pool: 36, width: 6.55, cross: 3.6 },
  { angle: -0.452, reach: 48, lip: 484, top: 101, pool: 35, width: 3.1, cross: -1.8 },
];

export function fallAt(spill, t) {
  const { angle, lip, reach, top, pool, cross } = spill;
  const r = lip - reach * t;
  const a = angle + (t * cross + 0.37 * sin(t * cross)) / r;
  const y = top - (top - pool) * clamp(t) ** 2;
  return [r, a, y];
}

// The sculpted mountain group is sampled from the same world grid as the valley.
// Angle zero looks north.
function profile(a, r, noise) {
  const x = sin(a) * r;
  const z = cos(a) * r;
  const wide = noise(x * 0.008, z * 0.008);
  const crags = noise(x * 0.021, z * 0.017);
  const grit = noise(x * 0.05, z * 0.053);
  const detail = wide * 17 + crags * 7 + grit * 2.8;
  const axis = 0.116 + 0.041 * sin(0.022 * r) + 0.011 * sin(0.047 * r);
  const width = abs(a - axis);
  const gouge = abs(noise(sin(a) * 56 + r * 0.003, r * 0.019));
  const basin = ramp(310, 429, r);
  const bank = ramp(0.015, 0.29, width + 0.023 * wide);
  let height = -12 + basin * (21 + 11 * bank + 7 * wide + 3 * crags + 1.5 * grit);
  let channel;
  let ice = 0;

  if (r < 1160) {
    // Preserve a low meandering notch between overlapping spurs.
    height += basin * max(0, r - 415) * (0.075 + 0.036 * bank);
    height += ramp(395, 660, r) * bank * (24 + 36 * noise(x * 0.005, z * 0.006) + detail * 1.05 + 8 * gouge);
    channel = width * r - (2.4 + 0.8 * wide) + 0.47 * crags;
    height += 2.5 * ramp(2, 17, channel) * basin;
    const walls = ramp(-1.45, -0.89, a) * ramp(-0.27, -0.57, a);
    const head =
      456 +
      14 * sin(a * 7) +
      6 * sin(a * 28) +
      5 * sin(a * 53) +
      7 * noise(a * 79, 76) +
      3 * noise(a * 142, 43) +
      4 * wide +
      3 * crags;
    const ledge = 0.625 + 0.12 * sin(a * 12 + 2);
    const rim = ledge * ramp(head - 16, head + 9, r) + (1 - ledge) * ramp(head + 27, head + 48, r);
    const wall = walls * ramp(820, 512, r);
    height +=
      wall *
      (rim * (89 + 14 * sin(15 * a) + 6 * sin(a * 37) + 9 * gouge) +
        13 * ramp(head - 73, head - 3, r) +
        detail * rim * 0.34);
    height += wall * (-5 + 10 * noise(a * 47, r * 0.019)) * ramp(head - 18, head + 4, r);
    // Eroded grass shelves break up the steep wall at two distinct levels.
    const cap = 141 + 20 * cos(a * 8 + 0.5) + crags * 2 + 5 * wide;
    const shelf = 77 + 18 * sin(a * 7 + 0.3) + crags * 2;
    const over = max(0, height - cap);
    height -= wall * (0.79 * over + (height - shelf) * ramp(18, 0, abs(height - shelf)) * 0.92);
    const crest = 56 + 0.063 * r + 34 * noise(x * 0.005, z * 0.004) + detail + 11 * gouge;
    const apron = ramp(345, 752, r) * ramp(1110, 799, r);
    height = max(height, -15 + crest * ramp(0.105, 0.31, width) * apron);
    height += 31 * ramp(510, 726, r) * ramp(1070, 805, r) * bank * (abs(crags) - 0.4);
  }
  if (a > -0.82 && a < -0.34 && r > 395 && r < 563) {
    for (const spill of spillways) {
      const t = (spill.lip - r) / spill.reach;
      const [, center, surface] = fallAt(spill, t);
      const side = abs(a - center) * r;
      const width = spill.width * 0.67;
      const edge = side - width;
      const mouth = ramp(-0.68, -0.12, t) * ramp(1.44, 1.03, t);
      if (mouth <= 0 || edge > 24) continue;
      const flow = mouth * ramp(17, 3.2, edge);
      const cut = ramp(0.037, 0.33, t) * ramp(1.08, 0.79, t);
      const bed =
        surface - 1.5 - 10 * cut + min(1, t + 0.38) * 0.9 * wide + ramp(-1.5, 9, edge) * (5.4 + 2 * crags);
      height += (bed - height) * flow;
    }
  }
  if (r >= 830) {
    const delta = detail + 9 * noise(x * 0.027, z * 0.037) + grit * 2;
    const far =
      246 +
      77 * noise(x * 0.003, z * 0.003) +
      47 * noise(x * 0.006, z * 0.005) +
      22 * (1 - abs(noise(x * 0.015, z * 0.012))) +
      delta;
    const distant = ramp(900, 1540, r) * far * ramp(2080, 1780, r);
    let h = distant;
    if (abs(a) < 1.25) {
      const flutes = noise((x - 0.36 * z) * 0.023, z * 0.004);
      const rock = summit(x + delta * 0.73, z + wide * 11) + delta * 0.66 + abs(flutes) * 26 - 4;
      const shoulder = 249 - sqrt((x - 724) ** 2 * 0.33 + (z - 1240) ** 2 * 0.62) + delta;
      h = max(h, max(rock, shoulder) * ramp(1.25, 0.86, abs(a)));
    }
    const glacierAxis = 0.08 + 0.041 * sin(r * 0.012 + 3.5);
    ice = ramp(0.106, 0.028, abs(a - glacierAxis) - 0.024 * wide) * ramp(843, 958, r) * ramp(1624, 1381, r);
    h = max(h, (47 + (r - 830) * 0.24 + delta * 0.17) * min(1, ice * 1.18));
    height = max(height * ramp(1150, 985, r), h * ramp(830, 930, r));
    const peak = 295 + 81 * cos(a * 9) + 49 * cos(a * 4) - abs(r - 1310) * 0.49 + delta;
    height = max(height, peak * ramp(0.79, 1.32, abs(a)) * ramp(830, 940, r));
  }
  return height;
}

const noise = makeNoise();
const hypot = Math.hypot;
const mix = (a, b, t) => a + (b - a) * t;

export const waypoints = [
  ['Three Falls', -216, -406, 36],
  ['Birch Wood', -658, -144, 28],
  ['The Moors', 613, 152, 30],
  ['Icefield Hut', 108, -948, 22],
  ['Nordhorn', 442, -1250, 21],
  ['South Tor', -172, 793, 25],
];

// The glacier approach bends over the moraine and climbs the west shoulder.
// The last two clearings support the timber shelter and the summit cairn.
export const ascent = [
  [-13, -241],
  [-14, -300],
  [0, -372],
  [18, -461],
  [46, -535],
  [29, -596],
  [53, -668],
  [75, -720],
  [46, -788],
  [64, -856],
  [108, -948],
  [162, -974],
  [210, -1023],
  [271, -1042],
  [288, -1102],
  [356, -1117],
  [331, -1182],
  [385, -1201],
  [386, -1254],
  [423, -1284],
  [442, -1250],
];
const grades = [0, 0, 14, 18, 26, 34, 53, 57, 70, 82, 109, 113, 130, 148, 185, 212, 250, 299, 346, 389, 418];
export const approaches = [
  [...ascent.slice(0, 2), [-76, -336], [-132, -367], [-177, -378], waypoints[0].slice(1, 3)],
  [
    [-151, -22],
    [-223, -55],
    [-284, -58],
    [-356, -77],
    [-442, -135],
    [-518, -102],
    [-593, -127],
    [-658, -144],
  ],
  [
    [141, -6],
    [161, -5],
    [231, 12],
    [311, 71],
    [388, 117],
    [465, 116],
    [528, 151],
    [564, 128],
    [613, 152],
  ],
  ascent.slice(0, 11),
  ascent,
  [
    [30, 76],
    [3, 150],
    [-38, 231],
    [-96, 318],
    [-159, 370],
    [-153, 447],
    [-212, 542],
    [-143, 634],
    [-173, 733],
    [-172, 793],
  ],
];
const routes = new Map();
const bin = (x, z) => floor(x / 48) * 256 + floor(z / 48);
for (const path of approaches) {
  if (path === approaches[3]) continue;
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i],
      dx = u - x,
      dz = v - z;
    const grade = path === ascent && i >= 2;
    const pad = grade ? 96 : 9;
    const span = { x, z, dx, dz, inv: 1 / (dx * dx + dz * dz), grade, i };
    for (let a = floor((min(x, u) - pad) / 48); a <= floor((max(x, u) + pad) / 48); a++)
      for (let b = floor((min(z, v) - pad) / 48); b <= floor((max(z, v) + pad) / 48); b++) {
        const k = a * 256 + b;
        if (!routes.has(k)) routes.set(k, []);
        routes.get(k).push(span);
      }
  }
}
function projection(s, x, z) {
  return clamp(((x - s.x) * s.dx + (z - s.z) * s.dz) * s.inv);
}
export function routeDistance(x, z) {
  if (x>445 && x<1220 && z< -1250&&z> -2240) {
    const distance=passDistance(x,z);
    if(distance<8)return Math.min(distance,tracks(x,z));
  }
  if (z < -1320) return tracks(x, z);
  if (abs(x) > 710 || z > 840) return 8;
  const spans = routes.get(bin(x, z));
  if (!spans) return tracks(x, z);
  let d = 64;
  for (const s of spans) {
    const u = projection(s, x, z);
    d = min(d, (x - s.x - u * s.dx) ** 2 + (z - s.z - u * s.dz) ** 2);
  }
  return z < -1275 ? min(sqrt(d), tracks(x, z)) : sqrt(d);
}
function saddle(x, z, h) {
  if (x < -112 || x > 542 || z > -300 || z < -1382) return h;
  const spans = routes.get(bin(x, z));
  if (!spans) return h;
  // A weighted average keeps adjoining trail segments continuous at bends.
  let weight = 0,
    sum = 0,
    blend = 0;
  for (const s of spans) {
    if (!s.grade) continue;
    const t = projection(s, x, z);
    const d = hypot(x - s.x - t * s.dx, z - s.z - t * s.dz);
    const shoulder = 48 + 48 * ramp(560, 912, -z) - 56 * ramp(980, 1190, -z);
    const k = 1 - ramp(2.4, shoulder, d);
    const w = (k * k) / (1 + d * d);
    weight += w;
    sum += w * mix(grades[s.i - 1], grades[s.i], t);
    blend = max(blend, k);
  }
  if (weight) {
    const relief = (1 - blend) * (noise(x * 0.016, z * 0.018) * 13 + noise(x * 0.043, z * 0.037) * 5);
    h = mix(h, sum / weight + relief, blend * ramp(300, 381, -z));
  }
  h = mix(h, 109, 1 - ramp(11, 32, hypot(x - 112, z + 948)));
  return mix(h, 418, 1 - ramp(6, 22, hypot(x - 442, z + 1250)));
}

// Domain-warped hills continue past the far side of the massif. Low broad
// valleys separate folded ridges, with a local mix of grass, heath and snow.
function backcountry(x, z) {
  const u = x + 123 * noise(x * 0.0016, z * 0.00135);
  const v = z + 167 * noise(z * 0.0018, x * 0.0014);
  const fold = 1 - abs(noise(0.0025 * u, 0.0017 * v));
  const broad = noise(0.00083 * u + 73, 0.00092 * v - 37);
  const high = ramp(-0.41, 0.63, broad + 0.17 * noise(0.003 * u, 0.002 * v));
  const stone = 1 - abs(noise(0.007 * u, 0.006 * v));
  const crest = fold ** 2 * (0.7 + 0.3 * stone);
  const ribs = noise(0.013 * x, 0.011 * z) * 11 + noise(0.032 * x, 0.029 * z) * 3;
  return (
    49 + 21 * noise(x * 0.0041, z * 0.0038) + 32 * fold + high * (67 + 247 * crest) + ribs * (0.47 + high)
  );
}
export function mountains(x, z, r) {
  if (r > 1880) return backcountry(x, z);
  const a = Math.atan2(x, -z - 70);
  let h = profile(a, r, noise);
  // The woodland and moors sweep down into lower, rolling country.
  const rolling =
    54 + noise(x * 0.004, z * 0.003) * 32 + noise(x * 0.009, z * 0.01) * 12 + noise(x * 0.025, z * 0.023) * 4;
  h = mix(h, rolling, ramp(355, 554, r) * (1 - ramp(752, 1060, r)) * ramp(0.86, 1.52, abs(a)));
  const tor = hypot(x + 172, z - 793);
  if (tor < 325)
    h = max(h, 148 - 0.48 * tor + noise(0.011 * x, 0.014 * z) * 13 + noise(0.026 * x, 0.021 * z) * 6);
  h = saddle(x, z, h);
  if (r > 1450) h = mix(h, backcountry(x, z), ramp(1450, 1880, r));
  return max(3, h);
}
export function highlands(x, z, r, overview = false) {
  const land=northLand(x, z, mountains(x, z, r), noise, overview);
  const coast = beachHeight(x, z, westLand(x, z, overview ? land : peninsulaHeight(x,z,land,noise)));
  return overview ? coast : cirque(x,z,valeRelief(x,z,newLand(x,z,coast,noise),noise),noise);
}
export function glacier(x, z) {
  if (z > -864 || z < -1710 || x < -180 || x > 430) return 0;
  const r = hypot(x, z + 70),
    a = Math.atan2(x, -z - 70);
  const axis = 0.08 + 0.041 * sin(r * 0.012 + 3.5) + 0.041 * ramp(1080, 875, r);
  return (
    ramp(0.106, 0.028, abs(a - axis) - 0.024 * noise(x * 0.008, (-z - 70) * 0.008)) *
    ramp(798, 880, r) *
    ramp(1624, 1381, r)
  );
}
export function climate(x, z) {
  const cold = noise(x * 0.0025 + 52, z * 0.0026 - 105) + 0.28 * noise(x * 0.009, z * 0.009);
  const bank = ramp(352, 571, abs(x)) * (1 - ramp(765, 1090, abs(x))) * (1 - ramp(231, 640, abs(z + 70)));
  return mix(cold, Math.sign(x), bank);
}
export function biome(x, z, y) {
  if(coast(x,z)>.51)return 'basalt';
  if (glacier(x, z) > 0.45) return 'ice';
  if (y >= 165) return 'snow';
  if (y >= 130) return 'rock';
  const k = climate(x, z);
  if (k < -0.27) return 'birch';
  if (k > 0.27) return 'heath';
  return 'meadow';
}
const names = {
  basalt: 'Lava Fields',
  snow: 'Snowfields',
  ice: 'Glacier',
  rock: 'High Fells',
  birch: 'Birch Forest',
  heath: 'Heather Hills',
  meadow: 'Alpine Meadow',
};
export function landscapeName(x, z) {
  const i = area(x, z);
  if (i >= 0 && hypot(x - regions[i][1], z - regions[i][2]) < 195) return regions[i][0];
  return seaName(x, z);
}
export function region(x, z, y) {
  const name = landscapeName(x, z);
  if (name) return name;
  for (const [label, a, b, r] of landscapes)
    if (abs(x - a) < r && hypot(x - a, z - b) < r) return label;
  return hypot(x, z + 70) <= 310 ? 'Vik Valley' : names[biome(x, z, y)];
}
