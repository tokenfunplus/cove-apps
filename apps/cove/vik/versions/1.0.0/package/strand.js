import { cavernFloor } from './sea-cave.js';
import { fossilFloor } from './ribcage.js';
import { city } from './drowned.js';
import { basinMargin } from './shelf.js';

// The western shelf opens into deep water. Island positions are also the
// anchors for the beacons and arches, never undiscovered pins on the map.
const { sin, cos, min, max, hypot, abs } = Math;
export const islets = [
  ['Lightkeepers’ Isle', -1118, -36, 94, 69, 27],
  ['The Sea Arch', -1244, -332, 122, 81, 37],
  ['The Steps', -1546, -159, 89, 129, 48],
  ['Sunken Hall', -1364, 148, 126, 86, 31],
];
export function shoreline(z) {
  return -896 + 35 * sin((z + 144) / 72) + 18 * sin((z + 144) / 29) + 6 * sin((z + 144) / 9);
}
function ease(t) {
  const k = min(1, max(0, t));
  return k * k * (3 - 2 * k);
}
export function seaExtent(x, z) {
  return ease((basinMargin(x, z) + 245) / 540);
}
export function westLand(x, z, old) {
  if (x > -680) return old;
  const rim = basinMargin(x, z);
  if (rim <= -245) return old;
  const d = x - shoreline(z);
  if (d > 153) return old;
  const ripples = (sin(0.14 * x) * cos(0.19 * z) + sin(0.074 * z + 0.11 * x)) * 0.41;
  // Let the low beach turn into a rocky shelf, then fall into the original
  // trench. Only the inland side blends with the height of the mountains.
  const beachY = -rim * (0.265 + 0.05 * sin(z / 79 + x / 61)) + ripples;
  const amount = ease(rim / 295);
  if (d > -46) {
    const beach = 0.176 * d + (0.19 + min(1, abs(d) / 12)) * ripples;
    const lip = beach + (-12 - beach) * ease((-d - 31) / 15) - 10 * ease((-d - 31) / 30);
    const shore = lip + max(0, beachY - lip) * (1 - amount);
    return old + (shore - old) * (1 - ease((d - 24) / 129)) * (1 - ease(-rim / 245));
  }
  if (rim <= 0) return beachY + (old - beachY) * ease(-rim / 245);
  let y = -12;
  let reefDistance = Infinity;
  for (const [, a, b, w, h, top] of islets) {
    // Keep the original shoreline, but give each island a continuous
    // submarine slope well beyond the last visible piece of dry land.
    if (abs(x - a) > w + 330 || abs(z - b) > h + 330) continue;
    reefDistance = min(reefDistance, (hypot((x - a) / w, (z - b) / h) - 1) * min(w, h));
    if (abs(x - a) > w * 1.54 || abs(z - b) > h * 1.54) continue;
    const u = (x - a) / w,
      v = (z - b) / h;
    const edge =
      1 -
      hypot(u, v) +
      0.067 * sin(x * 0.117 + v) +
      0.045 * cos(z * 0.161 + u) +
      0.032 * sin(0.26 * z - 0.15 * x);
    const hill =
      top * ease((edge - 0.14) / 0.71) + 3.8 * sin(x * 0.054) * cos(z * 0.071) * ease(edge / 0.38);
    y = max(y, 12 * min(0.39, edge) + hill + ripples);
  }
  // A sandy shelf gives way to folded rock and a deeper channel offshore.
  const swale = sin(x * 0.064 + z * 0.031) * 1.7 + cos(z * 0.105 + x * 0.014) * 1.25;
  const channel = 3.5 * ease((-x - 1010) / 110) + 2.4 * sin(x * 0.017 - z * 0.031);
  y -= (7.9 + swale + channel + 1.2 * ripples) * ease((-y - 4.5) / 7.5) * ease((-d - 46) / 44);
  if (y < -3) {
    // The ship and the three gates stand on separate shelves. The canyon
    // below the gates winds between the islands before rejoining open sea.
    const west = -x;
    const shelf = 11 * ease((west - 970) / 17);
    const quay = 22 * ease((west - 1012) / 43);
    const offshore = ease((west - 1096) / 124);
    const outer = ease((west - 1320) / 475);
    const axis = -163 + 11 * sin((west - 1140) / 42) + 6 * sin(west / 19);
    const canyon = ease((102 - abs(z - axis)) / 94) * ease((west - 1110) / 128) * ease((1440 - west) / 102);
    const ridge =
      10 * sin(z * 0.031 + x * 0.023) + 6 * cos(x * 0.049 - z * 0.021) + 3 * sin(x * 0.097 + z * 0.067);
    const folds = 33 * cos(x * 0.012 + z * 0.007) + 13 * sin(z * 0.029);
    const trench = 34 * sin(x / 587 + 0.8 * cos(z / 382)) + 17 * cos(z / 283 + sin(x / 223));
    const open = 44 + ridge + outer * (54 + folds + (trench - folds * 0.8) * ease((west - 2650) / 660));
    const drop = shelf + quay + offshore * open + 132 * canyon;
    const limit = max(0, 1.73 * (reefDistance - 8) + 0.36 * max(0, reefDistance - 52));
    const blend = min(1, drop / 10, limit / 10);
    const edge = max(0, 1 - abs(drop - limit) / 10);
    const slope = min(drop, limit) - 2.5 * edge * edge * blend;
    const ledge = 10 * ease((-d - 31) / 30);
    y -= (ledge + slope * ease((-d - 46) / 48)) * ease((-y - 3) / 6);
  }
  // The central avenue lies on a terrace cut into the trench. Blend
  // out to the undisturbed rock before the shallows of either island.
  const dx = x - city.x, dz = z - city.z;
  if (abs(dx) < 96 && abs(dz) < 72) {
    const plaza = city.y + 0.22 * ripples + 0.72 * ease((abs(dz) - 8) / 23);
    const cut = ease((96 - abs(dx)) / 37) * ease((72 - abs(dz)) / 39);
    y += (plaza - y) * cut;
  }
  y = fossilFloor(x, z, y);
  // Outside The Steps, leave the reef and beach intact and taper
  // the new walls into the offshore shelf at both ends of the trough.
  if (x < -1674 && x > -2252 && z > -387 && z < 367 && y < -45) {
    const west = -x + 8 * sin(0.022 * z) + 3.8 * sin(0.083 * z);
    const wall = ease((west - 1686) / 125) * ease((2240 - west) / 103);
    const lip = ease((z + 387) / 96) * ease((367 - z) / 108) * ease((-y - 45) / 47);
    const strata = 9 * sin(0.043 * x + 0.018 * z) + 5.8 * cos(0.074 * z - 0.014 * x) + 3.7 * ripples;
    const floor = -424 + strata + 19 * cos(0.021 * x + 0.009 * z) + 11 * sin(0.033 * z);
    y += (floor - y) * wall * lip;
  }
  return cavernFloor(x, z, y + max(0, beachY - y) * (1 - amount));
}
export function seaName(x, z) {
  if (x > -697 || x - shoreline(z) > 56 || !seaExtent(x, z)) return null;
  for (const [name, a, b, w, h] of islets) if (hypot((x - a) / w, (z - b) / h) < 1.04) return name;
  return x > shoreline(z) - 11 ? 'West Strand' : 'Western Sea';
}
export const seaShore = (x, z, y) => x < -733 && y < 4.2 && x - shoreline(z) < 44 && seaExtent(x, z) > 0;
