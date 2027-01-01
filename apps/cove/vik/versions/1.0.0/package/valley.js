import {branches,sanctums} from './sanctums.js';
import { seaSites, pierHeight } from './skerries.js';
import {discoveries} from './frontier.js';
import { outside } from './vault.js';
import { landings } from './peninsula.js';
import { wonders, localTerrain, basinShift } from './wonders.js';
import { isle, islandHeight } from './isle.js';
import { secrets, onBridge, deckHeight, lakeRadius, bridge, waterline } from './hinterland.js';
import { highlands, routeDistance, waypoints, landscapeName } from './highlands.js';

// Metres, Y up, north along -Z. One sampled surface for rendering and locomotion.
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export function smooth(a, b, t) {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
}
export function randomStream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const { sin, cos, hypot, exp } = Math;
export const centerZ = -70;
export const huts = [
  [-25, -34, 0.35, 0.84],
  [-58, -133, 0.33, 1.05],
  [-45, -139, 0.42, 0.87],
  [-51, -92, -0.62, 0.82],
  [-70, -128, 0.29, 0.83],
  [-75, -119, 0.53, 0.93],
  [144, -13, -1.2, 1],
  [35, 76, 2.57, 0.91],
];
export const cows = [
  [-9.45, -8.5, 1.1, 1.06],
  [-11.2, -16.7, 0.56, 1.04],
  [-5.74, -25.9, 1.06, 1],
  [-23, -42, 1.8, 1],
  [-31, -43, -0.56, 0.9],
  [46, 60, 0.52, 0.94],
];
export const tower = [77, -103];
export const sites = [
  ['High Pasture', 0, 0, 12],
  ['Dairy Farm', -22.5, -29, 11],
  ['The Belfry', 22, -70, 15],
  ['Mill Lane', -72, -104, 24],
  ['North Pass', -13, -241, 22],
  ['Fir Hollow', -151, -22, 18],
  ['South Ridge', 30, 76, 16],
  ['East Bank', 144, -13, 16],
  ...waypoints,
  ...secrets,
  ['Askholm', isle.x, isle.z, 52],
  ...landings,
  ['Rime Cave', outside.x, outside.z, 5.25],
  ...branches.map((id) => {
    const { site, x, z, r } = sanctums[id];
    return [site, x, z, r];
  }),
  ...discoveries,
  ...seaSites,
];
// Append discoveries after the original sky island without renumbering any saved visits.
export const firstSeaSite = sites.length - seaSites.length;
export const caveSite = firstSeaSite - 1 - branches.length - discoveries.length;
export const lakeSite=caveSite+1+branches.indexOf('lake');
export const skySite = caveSite - 1 - landings.length;

// Landmark records follow the established atlas IDs. Only ordinary terrain
// sites participate in ground route planning.
export const valeSite=sites.length;
export const firstWonder=valeSite+2;
export const atlasSites=[...sites,["Giant's Hollow",461,-2504,79],['The Sleeping Hart',307,-2646,62],...wonders];
export const waymarked = skySite - secrets.length;
export function charted(i, seen) {
  return i >= 0 && i < atlasSites.length && (i < waymarked || seen.has(i));
}
export function knownCount(seen) {
  let count = waymarked;
  for (let i = waymarked; i < atlasSites.length; i++) if (seen.has(i)) count++;
  return count;
}
// A named island or valley can extend far beyond its safe arrival point.
// Match only chartable places, keeping their original IDs and landing coordinates.
const landscapeSites = new Map([...discoveries, ...seaSites].map(site => [site[0], sites.indexOf(site)]));
// The map anchor can be on a different bank. Discover the lake anywhere
// on its shore, and the crossing only at deck level, never on the river.
export function siteAt(x, z, y) {
  if (Math.abs(y - islandHeight(x, z)) < 0.25) return skySite;
  // At the village entrance the named settlement takes precedence over
  // the broad lake proximity check. The bridge uses deck height below.
  const fixed = sites.findIndex(
    ([, a, b, r], i) =>
      i !== skySite &&
      i !== waymarked + 2 &&
      (i !== lakeSite || Math.abs(y) < 0.35) &&
      (i !== caveSite || Math.abs(y - 252) < 7) &&
      hypot(x - a, z - b) < r,
  );
  if (fixed !== -1) return fixed;
  if (Math.hypot(x-307,z+2646)<62) return valeSite+1;
  if (z < -2360 && (hypot(x - 460, z + 2708) < 263 || hypot(x - 461, z + 2504) < 79)) return valeSite;
  if (z < -1470) {
    if (Math.abs(x - bridge.x) < 7 && Math.abs(z - bridge.z) < 42 && Math.abs(y - bridge.y) < 8)
      return waymarked + 2;
    if (Math.abs(x - 435) < 152 && Math.abs(z + 1705) < 122 && lakeRadius(x, z) < 1.16 && y < 110.5)
      return waymarked;
  }
  const landmark = landscapeSites.get(landscapeName(x, z));
  return landmark !== undefined && y >= waterline(x, z) - 0.12 ? landmark : -1;
}
export const fence = [
  [-24, -14],
  [-22, -20],
  [-20, -22],
  [-18, -23],
  [-15, -24],
  [-12, -25],
];
export const trails = [
  [
    [-6, 65],
    [6, 39],
    [1, 13],
    [0, 0],
    [0.36, -3],
    [5, -8],
    [13, -13],
    [17, -20],
    [15, -33],
    [7, -42],
    [10, -52],
    [19, -62],
    [22, -70],
    [17, -81],
    [6, -91],
    [1, -119],
    [-8, -139],
    [-30, -156],
    [-25, -190],
    [-9, -220],
    [-13, -241],
  ],
  [
    [0.66, -3.7],
    [-4, -10],
    [-7, -18],
    [-9, -23],
    [-16, -28],
    [-19, -35],
    [-19, -49],
    [-35, -64],
    [-39, -77],
    [-60, -94],
    [-72, -96],
    [-91, -105],
    [-116, -106],
    [-151, -65],
    [-151, -22],
  ],
  [
    [6, 39],
    [16, 58],
    [30, 76],
    [54, 70],
    [79, 35],
    [117, 13],
    [144, -13],
  ],
  [
    [6, -91],
    [-15, -95],
    [-32, -89],
    [-39, -77],
  ],
];
// Sample smooth bends once. Query only the segments overlapping each spatial bin.
const bins = new Map();
const bin = (x, z) => Math.floor(x / 8) * 256 + Math.floor(z / 8);
for (const path of trails) {
  let [x, z] = path[0];
  for (let i = 0; i < path.length - 1; ++i) {
    const steps = Math.ceil(hypot(path[i + 1][0] - x, path[i + 1][1] - z) / 2.7);
    for (let j = 1; j <= steps; j++) {
      const k = j / steps;
      const [nx, nz] = [0, 1].map((idx) => {
        const a = path[Math.max(0, i - 1)][idx],
          b = path[i][idx],
          c = path[i + 1][idx],
          d = path[Math.min(i + 2, path.length - 1)][idx];
        return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
      });
      const dx = nx - x,
        dz = nz - z,
        len = dx * dx + dz * dz;
      for (let bx = Math.floor((Math.min(x, nx) - 5) / 8); bx <= Math.floor((Math.max(x, nx) + 5) / 8); bx++)
        for (
          let bz = Math.floor((Math.min(z, nz) - 5) / 8);
          bz <= Math.floor((Math.max(z, nz) + 5) / 8);
          bz++
        ) {
          const id = bx * 256 + bz;
          if (!bins.has(id)) bins.set(id, []);
          bins.get(id).push([x, z, dx, dz, len]);
        }
      x = nx;
      z = nz;
    }
  }
}
export function trailDistance(x, z) {
  if (Math.abs(x) > 170 || z < -254 || z > 91) return Math.min(5, routeDistance(x, z));
  let min = 25;
  const parts = bins.get(bin(x, z));
  if (parts)
    for (const [px, pz, dx, dz, len] of parts) {
      const a = x - px,
        b = z - pz,
        t = clamp((a * dx + b * dz) / len);
      min = Math.min(min, (a - t * dx) ** 2 + (b - t * dz) ** 2);
    }
  return Math.min(Math.sqrt(min), routeDistance(x, z));
}
function raw(x, z) {
  const r = hypot(x, z - centerZ);
  const dist = hypot((x - 103 + 4 * cos(z * 0.071)) / 86, (z + 119 + 5 * sin(x * 0.057)) / 93);
  const slope = 29.7 + z * 0.285 - x * 0.17;
  const low = 8 + 3 * sin(x * 0.051 + z * 0.033) + 2 * cos(x * 0.046 - z * 0.055);
  const hill = (cx, cz, sx, sz, amp) => amp * exp(-((x - cx) ** 2 / sx ** 2 + (z - cz) ** 2 / sz ** 2));
  const ridge =
    (1 - 0.91 * smooth(0.2, 0.7, (-z - 70) / Math.max(1, r))) *
    smooth(155, 385, r) *
    (54 + 24 * sin(0.034 * x + 0.019 * z) + 11 * cos(z * 0.066 - 0.024 * x));
  const height =
    Math.max(low, Math.min(slope, 49)) +
    ridge +
    hill(-107, -141, 65, 53, 17) +
    hill(155, 27, 63, 47, 17) +
    hill(-118, 55, 90, 56, 20) +
    hill(-168, -13, 42, 78, 9) +
    hill(88, -259, 78, 51, 8) +
    1.65 * sin(x * 0.088 + z * 0.039) * cos(0.064 * z) +
    0.7 * sin(0.082 * x - 0.13 * z) +
    0.32 * sin(x * 0.18 + z * 0.04) * sin(z * 0.23) +
    0.115 * cos(x * 0.41 - z * 0.27) * sin(z * 0.33 + 0.21 * x);
  const pasture =
    (31.1 + z * 0.135 - x * 0.069 + 0.44 * sin(x * 0.29 + z * 0.087) + 0.3 * sin(0.31 * z) - height) *
    (1 - smooth(15, 58, hypot(x, z + 2)));
  // A shoulder of pasture lifts the dairy above the grazing herd, while
  // the lower saddle allows a sightline down the switchbacks to the lake.
  const terrace = hill(-25, -34, 17, 15, 4.15) - hill(11, -10, 7.2, 11, 2.04) - hill(4, -13, 12, 12, 1.28);
  const beach = (dist - 1) * 26 + 0.46 * sin(z * 0.27 + x * 0.14) + 0.24 * sin(x * 0.36);
  return beach + (height + pasture + terrace - beach) * smooth(1.04, 1.61, dist);
}
const hutPads = huts.map(([x, z, , scale]) => [x, z, raw(x, z), scale]);
// The bakery and carpenter share one level forecourt. Overlapping
// slopes would otherwise bury the bakery doorstep by more than a metre.
hutPads[4][2] = hutPads[5][2] = (hutPads[4][2] + hutPads[5][2]) * .5;
export function land(x, z) {
  const r = hypot(x, z - centerZ);
  if (r >= 421) return localTerrain(x, z, highlands(x, z, r));
  let h = raw(x, z);
  if (r > 297) return h + (highlands(x, z, r) - h) * smooth(297, 421, r);
  for (const [hx, hz, y, s] of hutPads) {
    if (Math.abs(x - hx) > 13 || Math.abs(z - hz) > 13) continue;
    h += (y - h) * (1 - smooth(5.9 * s, 12 * s, hypot(x - hx, z - hz)));
  }
  return h;
}

// A regular grid with fixed diagonals matches the terrain index buffer exactly.
export const grid = 1.5;
export function makeField() {
  // Only allocate the samples actually visited. The mesh can also ask for
  // sparse coarse vertices without populating the intervening valley.
  const span = 32;
  const tiles = new Map();
  let tile, lastX, lastZ;
  function vertex(i, j) {
    return land(i * grid, j * grid + centerZ);
  }
  function sample(i, j, k) {
    const h = tile[k];
    if (!Number.isNaN(h)) return h;
    tile[k] = vertex(i, j);
    return tile[k];
  }
  function height(x, z) {
    const a = x / grid,
      b = (z - centerZ) / grid;
    const i = Math.floor(a),
      j = Math.floor(b);
    const ix = Math.floor(i / span),
      iz = Math.floor(j / span);
    if (ix !== lastX || iz !== lastZ) {
      const key = ix + ',' + iz;
      tile = tiles.get(key);
      if (!tile) {
        if (tiles.size >= 192) tiles.delete(tiles.keys().next().value);
        tile = new Float32Array((span + 1) ** 2).fill(NaN);
        tiles.set(key, tile);
      }
      lastX = ix;
      lastZ = iz;
    }
    const k = (j - iz * span) * (span + 1) + (i - ix * span);
    const u = a - i,
      v = b - j;
    const east = sample(i + 1, j, k + 1),
      south = sample(i, j + 1, k + span + 1);
    return u + v < 1
      ? sample(i, j, k) * (1 - u - v) + east * u + south * v
      : east * (1 - v) + south * (1 - u) + sample(i + 1, j + 1, k + span + 2) * (u + v - 1);
  }
  return { vertex, height };
}

// The old jetty is level even where the bed beneath it drops away.
export const jetty = { start: 26.9, end: 38, z: -71, width: 2.65, top: 0.74 };
export function walkingSurface(height) {
  return (x, z) =>
    onBridge(x, z)
      ? deckHeight(z)
      : x - basinShift(x) >= jetty.start &&
          x - basinShift(x) <= jetty.end &&
          Math.abs(z - jetty.z) <= jetty.width * 0.5
        ? Math.max(jetty.top, height(x, z))
        : pierHeight(x, z, height(x, z));
}
