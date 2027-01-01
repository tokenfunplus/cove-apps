import {precincts,courtDistance} from './trail-sites.js';
import { seaSites } from './skerries.js';
// The chart uses the same local metres as the ground and scenery. The
// first axis is lateral to the view, the second points back to the entry.
const { abs, cos, sin, hypot, max, min, floor, atan2 } = Math;
export const regions = [
  // name, center, approach bearing, entry in local space, pitch, atlas pigment
  ['Stone Gates', 1250, 110, Math.PI / 2, 6, 185, -0.219, [122, 151, 115]],
  ['Mirror Tarn', 1980, 110, 0, -36, 114, -0.048, [113, 192, 163]],
  ['Organ Cliffs', 2710, 110, 0, 8, 117, -0.162, [92, 140, 158]],
  ['Pine Needles', 3440, 110, 0, 0, 120, 0.011, [104, 154, 138]],
  ['Blue Ice', 1250, 840, 0, 9, 101, -0.105, [164, 211, 240]],
  ['Half Moon Dunes', 1980, 840, 0, 0, 71, -0.142, [230, 183, 97]],
  ['Chalk Springs', 2710, 840, Math.PI, 4, -78, 0.441, [178, 223, 214]],
  ['Starfall', 3440, 840, 0, -14, 88, -0.211, [125, 119, 179]],
  ['Pearl Atoll', -1940, -560, 0, -23, 93, 0.016, [124, 207, 189]],
  ['Coral Garden', -2380, -193, 0, 0, 38, -0.065, [86, 175, 197]],
];
export function where(i, u, v) {
  const [, x, z] = regions[i];
  return i === 0 ? [x - v, z + u] : [x + u, z + v];
}
export const discoveries = regions.map(([name, , , yaw, u, v], i) => [
  name,
  ...where(i, u, i === 9 ? 96 : v),
  i > 7 ? 108 : 106,
]);
const seaLandings = new Set([discoveries[8], discoveries[9], ...seaSites]);
export const offshore = (site) => seaLandings.has(site);
export const viewpoints = Object.fromEntries(
  regions.map(([name, , , yaw, , , pitch]) => [name, [yaw, pitch]]),
);
// The map and the lake meshes share the same water plane and shoreline bounds.
export const alpinePools = [
  { district: 1, level: 97, width: 330, depth: 228 },
  { district: 2, level: 80.86, width: 190, depth: 201 },
].map((pool) => ({ ...pool, x: regions[pool.district][1], z: regions[pool.district][2] }));
export function area(x, z) {
  if (x < -1650) {
    if (abs(x + 1940) < 235 && abs(z + 560) < 235) return 8;
    if (abs(x + 2380) < 194 && abs(z + 193) < 194) return 9;
  }
  if (x < 885 || x >= 3805 || z < -255 || z >= 1205) return -1;
  return floor((x - 885) / 730) + 4 * floor((z + 255) / 730);
}
export const inLagoon = (x, z) => x < -2275 && x > -2485 && hypot(x + 2380, z + 193) < 105;
const mix = (a, b, f) => a + (b - a) * f;
function s(a, b, x) {
  const k = min(1, max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
}
export function lakeEdge(u, v) {
  return hypot(u / 151, v / 102) + 0.041 * sin(0.051 * u + 0.034 * v) + 0.039 * sin(0.046 * v - 0.039 * u);
}
export function stepEdge(u, v) {
  return (
    hypot((u + 21 * sin(0.023 * v)) * 0.82, v + 98) + 4 * sin(0.071 * u) + 2 * cos(0.038 * u + 0.049 * v)
  );
}
export function newLand(x, z, old, noise) {
  const i = area(x, z);
  if (i < 0) return old;
  const [, a, b] = regions[i],
    u = i === 0 ? z - b : x - a,
    v = i === 0 ? a - x : z - b;
  const r = hypot(u, v),
    theta = atan2(u, v);
  const weight = i < 8 ? s(364, 235, max(abs(u), abs(v))) : s(i === 8 ? 225 : 186, i === 8 ? 168 : 138, r);
  if (!weight) return old;
  const g = noise(0.009 * x, 0.009 * z),
    n = noise(0.039 * x, 0.039 * z),
    fine = noise(0.12 * x, 0.12 * z);
  const chips = 1.7 * n + 0.47 * fine;
  let y = old;
  switch (i) {
    case 0: {
      const center = 18 * sin(v * 0.017) + 11 * cos(v * 0.043);
      const k = abs(u - center);
      const wall = abs(u - center + 7 * n + 13 * g);
      const flank = s(32, 62, wall) * (0.38 + s(64, 83, wall) * 0.26 + s(91, 140, wall) * 0.36);
      const cliff = 188 + 39 * sin(v * 0.048 + u * 0.004) + 47 * g + 42 * sin(0.021 * v) + 6 * n;
      y = 74 + 3 * sin(v * 0.025) + 2.7 * g + chips * 0.31 + flank * cliff + 15 * s(14, 50, k);
      y += s(14, 62, k) * chips * 2;
      break;
    }
    case 1: {
      const d = lakeEdge(u, v);
      y = 96.56 + max(0, d - 0.94) * 19 + chips * 0.22 * s(0.88, 1.34, d);
      y += s(1.16, 2.28, d) * (36 + 37 * g + 151 * s(0.2, 0.95, cos(theta * 6 + 0.3 * g)) + 13 * chips);
      const island = hypot((u - 25) / 29, (v + 21) / 17);
      y += 6.6 * s(1.09, 0.22, island + 0.07 * n);
      break;
    }
    case 2: {
      const k = hypot(u, v * 0.87);
      const b = s(89, 112, k + 5 * n + 8 * g);
      const back = s(43, -55, v);
      y = 80 + 0.12 * n + max(0, k - 79) * 0.16 + chips * 0.24 * s(72, 89, k);
      y +=
        b * (12 + back * (97 + 31 * g + 11 * n + 17 * sin(theta * 12))) +
        s(142, 225, r) * (76 + 36 * g + chips * 4);
      break;
    }
    case 3: {
      y = 58 + 27 * g + chips * 2;
      for (const [px, pz, w, top] of peaks) {
        if (abs(u - px) > w * 1.7 || abs(v - pz) > w * 1.7) continue;
        const k = hypot(u - px, v - pz) / w + 0.05 * n + 0.13 * g;
        y = max(
          y,
          57 +
            top * (0.24 * s(1.52, 0.55, k) + 0.61 * s(1.01, 0.62, k) + 0.15 * s(0.71, 0.23, k)) +
            chips * 0.94,
        );
      }
      y = mix(y, 220 + chips * 0.071, s(30, 11, hypot(u, v - 126)));
      break;
    }
    case 4: {
      const d = abs(u - 15 * sin(v * 0.027) + 4 * n);
      const curl = sin(0.028 * v + u * 0.057 + g * 1.25);
      y =
        132 +
        0.63 * g +
        0.16 * n +
        s(51, 137, d) * (119 + 49 * curl + 61 * g + 6 * chips) +
        s(-90, -217, v) * (144 + g * 51 + 28 * cos(u * 0.088));
      break;
    }
    case 5: {
      const w = sin(0.034 * v + 0.011 * u + 1.7 * sin(u * 0.018) + g * 1.53);
      const f = 1 - abs(w + 0.23);
      y = 66 + 29 * f * f + 10 * g + 7 * cos(0.027 * u - 0.019 * v) + 0.29 * chips + 58 * s(146, 310, r);
      y = mix(y, 73 + 1.4 * g, s(73, 31, r));
      break;
    }
    case 6: {
      const d = stepEdge(u, v),
        tier = floor(d / 27);
      const level = max(0, 10 - tier);
      y = 53 + level * 6.3 + max(0, level - 1) * 0.155 + chips * 0.09;
      const t = (d / 27 - tier) * 27;
      if (level > 0) y += s(21, 25, t) * 0.83 - s(25, 27, t) * 7.24;
      y += s(121, 202, abs(u)) * (82 + 49 * g + 3 * chips);
      const k = hypot((u - 4) / 19, (v + 83) / 17);
      y = mix(y, 139 + 0.25 * chips, s(1.48, 0.52, k));
      break;
    }
    case 7: {
      const lip = r + 13 * g + 3 * n + 6 * sin(theta * 7);
      y =
        48 +
        chips * 0.51 +
        s(9, 34, lip) * 11 +
        s(73, 145, lip) * 34 +
        s(143, 199, lip) * (97 + 47 * g + 16 * n) -
        s(208, 300, lip) * 70;
      y += max(0, cos(theta * 23 + 0.24 * n)) * 18 * s(121, 204, r) * s(260, 183, r);
      y = mix(y, 67 + 0.23 * chips, s(30, 12, hypot(u + 13, v - 94)));
      break;
    }
    case 8: {
      const radial = r + 8 * g + 3 * n + 9 * sin(5 * theta) + 6 * cos(3 * theta);
      y = -8 + 14 * s(55, 88, radial) * s(141, 102, radial) + 2.4 * n + g * 5;
      y += s(1, 0.38, hypot((u - 35) / 51, (v + 94) / 44)) * (73 + 9 * g + 8 * n);
      y += s(1, 0.38, hypot((u + 90) / 34, (v + 43) / 41)) * (51 + 6 * n);
      y = max(y, 2.5 + chips * 0.24 - 6 * s(17, 41, hypot(u + 23, v - 93)));
      break;
    }
    case 9: {
      // A closed ring keeps the walkable sea floor separate from deep water.
      const k = r + 3 * g + n;
      y = -15 + 2.4 * g + chips * 0.56 + 3.5 * cos(0.087 * u) * sin(v * 0.049);
      y = mix(y, 6 + chips * 0.8 + 15 * s(0.17, 1, cos(5 * theta)) * s(18, -4, v), s(60, 98, k));
      y = mix(y, -12, s(111, 144, k));
      break;
    }
  }
  const court=courtDistance(i,u,v);
  if(court<19)y=mix(y,precincts[i][2],s(19,10.4,court));
  return mix(old, y, weight);
}
export const peaks = [
  [0, 137, 41, 162],
  [-67, 54, 37, 207],
  [81, 57, 40, 231],
  [-21, -24, 24, 166],
  [27, -72, 36, 244],
  [-88, -138, 42, 283],
  [127, -76, 40, 149],
  [-179, 13, 60, 171],
  [178, 144, 55, 139],
  [-8, -203, 52, 196],
  [107, -186, 56, 224],
  [-118, 181, 43, 180],
  [-190, -197, 58, 160],
];
export const easternWinds = [
  [0, 4, 68, 352],
  [0, 19, -62, 386],
  [2, -34, -59, 321],
  [3, -8, 94, 386],
  [3, 0, -20, 427],
  [3, 41, -124, 465],
  [6, 49, -26, 238],
  [7, 0, 0, 354],
  [8, 36, -75, 219],
].map(([i, u, v, top]) => {
  const [x, z] = where(i, u, v);
  return { x, z, r: 19, top };
});
