import { at } from './peninsula.js';

// Both jetties share a plan. Only the bell in the eastern basin opens Old Vik.
export const lakeOffset = 4080;
export const basinShift = (x) => (Math.abs(x - lakeOffset - 103) < 450 ? lakeOffset : 0);
export const westTowerX = 77 + lakeOffset;
// The HUD and discovery checks use the same outlines for these named landscapes.
export const landscapes = [
  ['Skard', 232, -1660, 56],
  ['Painted Hills', ...at(588, 4), 82],
  ['Old Furnace', ...at(1248, 37), 25],
];
// These are appended to the original atlas. Save identifiers are positional.
export const wonders = [
  ['Old Vik', westTowerX, -130, 15, 'street'],
  ['The Icebound Ship', 65, -1140, 49, 'ship'],
  ['The Rising River', 530, -1922, 25, 'pool'],
  ['The Reindeer Crossing', 1430, -3210, 54, 'road'],
  ['Whalebone Row', 172, -1754, 56],
  ['Hanging Wood', 280, -1924, 55, 'wood'],
  ['The Drifting Isle', lakeOffset + 143, -118, 13, 'shell'],
  ['Summer Snow', lakeOffset + 370, -192, 27],
  ['The Watcher', 1008, -2640, 55],
  ['The Miners’ Lake', -61, -1174, 35],
  ['The Weightless Vale', 895, -2010, 65],
  ['The High Table', 840, -2283, 54, 'table'],
  ['Wind Chapel', -890, 1280, 31],
  ['The Long Wyrm', -215, -1558, 77],
  ['The Two Pilots', 475, -2267, 61],
  ['The Stone Crab', 973, -2300, 43],
  ...landscapes,
];
const { hypot, abs, sin, cos, PI, max, min } = Math;
const clamp = (x) => max(0, min(1, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const flats = [
  [475, -2251, 241, 26, 58],
  [412, -2274, 244, 25, 56],
  [538, -2274, 244, 25, 56],
  [475, -2160, 234, 18, 61],
  [475, -2200, 237, 20, 50],
  [65, -1140, 106, 48, 100],
  [172, -1754, 135, 65, 95],
  [-61, -1174, 74, 46, 72],
  [1008, -2640, 246, 51, 97],
  [895, -2010, 128, 62, 100],
  [840, -2283, 242, 54, 85],
  [-890, 1280, 165, 24, 72],
  [973, -2300, 238, 52, 83],
  [lakeOffset + 370, -192, 212, 24, 50],
  [-215, -1558, 276, 53, 91],
];
export function clearWonder(x, z) {
  if (abs(z + 71) < 6 && abs(x - lakeOffset - 29) < 16) return true;
  return flats.some(([a, b, , r]) => abs(x - a) < r && hypot(x - a, z - b) < r);
}
export function localTerrain(x, z, h) {
  for (const [a, b, y, r, R] of flats) {
    if (abs(x - a) > R || abs(z - b) > R) continue;
    const d = hypot(x - a, z - b);
    if (d < R) h += (y - h) * smooth((R - d) / (R - r));
  }
  // Keep the ferry approach smooth. Wind-cut coves break up the other shores.
  const u = x - lakeOffset - 103,
    v = z + 119;
  if (abs(u) < 255 && abs(v) < 275) {
    const bank = smooth((abs(v - 48) + max(0, u + 62) - 6) / 32);
    const r =
      hypot(u / 86, v / 93) +
      bank *
        (0.046 * sin(u * 0.092 + v * 0.023) +
          0.038 * sin(v * 0.117 - u * 0.043) +
          0.021 * cos(0.19 * u + 0.17 * v));
    const bed = max(-25, (r - 1) * 40);
    if (r < 2.7) h += (bed - h) * smooth((2.7 - r) / 1.59);
  }
  return h;
}
export const lowGravity = (x, z) => abs(x - 895) < 72 && hypot(x - 895, z + 2010) < 72;
export const stones = Array.from({ length: 10 }, (_, i) => [
  895 + 32 * sin(i * 0.62),
  -2010 + 32 * cos(i * 0.62),
  134 + i * 4.5,
]);
export const frostZ = (x) => -3210 + 22 * sin((x - 1430) * 0.014);
export const frostY = (x) => 413 + 15 * sin((x - 1430) * 0.009);
export const turtle = (t) => ({ x: lakeOffset + 143 + 8 * cos(t * 0.033), z: -118 + 35 * sin(t * 0.033) });
// The beak extends beyond the shell. Use the same heading for the model,
// its passable deck and the water displaced around its bow.
export const turtleYaw = (t) => Math.atan2(8 * sin(t * 0.033), -35 * cos(t * 0.033));
export function turtleClearance(t, angle) {
  return 14.65 + 7.2 * smooth((cos(angle - turtleYaw(t) - PI) - 0.89) / 0.103);
}
export function skiffPoint(t) {
  const q = turtle(t),
    a = turtleYaw(t),
    side = cos(a) < 0 ? -1 : 1;
  return { x: q.x - 16 * side * cos(a), z: q.z + 16 * side * sin(a) };
}
export const floors = ['street', 'ship', 'pool', 'road', 'wood', 'shell', 'table', 'stone'];
export const skyDeck = (s) => s === 'road' || s === 'pool' || s === 'wood';
export function surfaceY(s, x, z, t) {
  const missing = -Infinity;
  switch (s) {
    case 'street':
      if (z > -122 && z <= -106 && abs(x - westTowerX) < 2.96) return -12 + (z + 122) * 0.8;
      return abs(x - westTowerX) < 12.6 && abs(z + 134) < 12.2 ? -12 : missing;
    case 'ship':
      return abs(x - 65) < 46 && abs(z + 1140) < 8.45 * (1 - ((x - 65) / 51) ** 2) ? 146 : missing;
    case 'pool':
      return hypot(x - 530, z + 1922) < 43 ? 398 : missing;
    case 'road':
      return hypot(x - 1430, z + 3210) < 48
        ? 413
        : x >= 1087 && x < 1430 && abs(z - frostZ(x)) < 7.8
          ? frostY(min(x, 1382)) + (413 - frostY(1382)) * smooth((x - 1343) / 44)
          : missing;
    case 'wood':
      return hypot(x - 280, z + 1924) < 48 ? 302 : missing;
    case 'shell': {
      const q = turtle(t);
      return hypot(x - q.x, z - q.z) < 11.7 ? 3.15 : missing;
    }
    case 'table':
      return hypot(x - 840, z + 2283) < 42 ? 288 : missing;
    case 'stone':
      return stones.find(([a, b]) => hypot(x - a, z - b) < 5.5)?.[2] ?? missing;
    default:
      return missing;
  }
}
export const herdLead = (p) => 1088 + ((p.snowTime * 7.9 + 97) % 489);
export function frostLimits(p) {
  const lead = herdLead(p),
    follow = p.shelf === 'road' || p.followHerd || (p.flight && p.y > 360 && p.z < -3000);
  return [follow ? min(p.x - 46, lead - 182) : lead - 182, follow ? max(p.x + 94, lead + 13) : lead + 13];
}
export const roadY = (x) => surfaceY('road', x, frostZ(x), 0);
export const skySites = new Set(['The Rising River', 'The Reindeer Crossing', 'Hanging Wood']);
export function safeShelf(save) {
  return floors.includes(save?.shelf) && isFinite(surfaceY(save.shelf, save.x, save.z, save.tide || 0));
}
export function specialStop(index) {
  const w = wonders[index];
  if (!w) return;
  const [, x, z, , shelf] = w;
  if (shelf === 'shell') return { x: lakeOffset + 151, z: -118, shelf };
  if (shelf === 'ship') return { x: x - 13, z: z + 4, shelf, bearing: 1.46, yaw: 1.46 };
  if (shelf === 'street') return { x, z: -125, shelf, tilt: -0.06, westBell: true };
  if (shelf === 'pool') return { x, z: z + 31, shelf, tilt: 0.18 };
  if (shelf === 'road') return { x: 1140, z: -3196.3, shelf, yaw: 1.37, bearing: 1.37 };
  if (shelf) return { x, z, shelf };
  if (index === 9) return { x, z: z + 22 };
  if (index === 13) return { x: x + 2, z: z + 45, tilt: -0.313, bearing: -0.083 };
  if (index === 12) return { x, z: z + 18, tilt: -0.33 };
  if (index === 8) return { x, z: z + 34, tilt: -0.45 };
  if (index === 14) return { x, z: -2164, tilt: -0.432 };
  if (index === 15) return { x: x + 4, z: z + 40, tilt: -0.26, bearing: -0.07 };
  // Face the landmark from its approach, outside the den and the furnace guard patrol.
  if (landscapes.includes(w)) {
    const [a, b] = w[0] === 'Skard' ? [x + 36, z] : w[0] === 'Painted Hills' ? at(588, 70) : at(1231, 37);
    const yaw = Math.atan2(x - a, b - z);
    return { x: a, z: b, yaw, bearing: yaw };
  }
}
export function wonderIndex(p) {
  // The pass is first seen in full from the lip of the southern shelf.
  if (Math.abs(p.x - 475) < 17 && Math.abs(p.z + 2164) < 14) return 14;
  if (p.shelf && p.shelf !== 'stone') return wonders.findIndex((w) => w[4] === p.shelf);
  for (let i = 0; i < wonders.length; i++) {
    const [, x, z, r, s] = wonders[i];
    if (s || abs(x - p.x) > r || hypot(x - p.x, z - p.z) > r) continue;
    if (i === 9 && p.z > z + 30) continue;
    return i;
  }
  return -1;
}
export function initWonders(p, save) {
  p.tide = Number.isFinite(save?.tide) ? save.tide : 0;
  p.openWater = !!(save?.westBell || save?.shelf === 'street');
  p.split = p.openWater ? 1 : 0;
  p.helm = -100;
  p.toldStairs = false;
  p.toRiver = false;
  p.actionHint = '';
  p.whaleSeen = save?.whaleSeen === true;
  p.shelf = safeShelf(save) ? save.shelf : '';
  p.frost = 0;
  p.snowTime = 0;
  p.followHerd = false;
  if (p.shelf) p.y = surfaceY(p.shelf, p.x, p.z, p.tide);
}
export function updateWonders(p, dt) {
  const t = turtle(p.tide);
  p.tide += dt;
  if (p.shelf === 'shell') {
    const q = turtle(p.tide);
    const da = turtleYaw(p.tide) - turtleYaw(p.tide - dt);
    const a = p.x - t.x,
      b = p.z - t.z;
    p.x = q.x + cos(da) * a + sin(da) * b;
    p.z = q.z - sin(da) * a + cos(da) * b;
    p.yaw -= Math.atan2(sin(da), cos(da));
  }
  if (basinShift(p.x) && p.ringing && p.ringTime >= 0 && p.time > p.ringTime) p.openWater = true;
  if (p.openWater) p.split = min(1, p.split + dt * 0.235);
  if (p.shelf === 'road' || Math.abs(p.onGiant) === 2 || (p.x > 1045 && p.y > 364 && p.z < -3030))
    p.frost = min(1, p.frost + dt * 0.24);
  else if (!p.flight) p.frost = max(0, p.frost - dt * 0.05);
  if (p.shelf === 'road' || p.followHerd || abs(p.onGiant) === 2 || (p.y > 352 && p.z < -2900))
    p.snowTime += dt;
}

export function insideWater(x, z, amount) {
  return abs(x - westTowerX) < 13.5 * amount && abs(z + 134) < 13.5 * amount;
}
export function canStand(s, x, z) {
  if (s === 'street') {
    if (abs(x - westTowerX) > 3.85 && abs(x - westTowerX) < 11.5) {
      for (const k of [-126, -134, -142]) {
        const a = abs(z - k);
        if (a < 3.35 && (a > 2.42 || abs(x - westTowerX) > 10.55 || (abs(x - westTowerX) < 4.5 && a > 1.06)))
          return false;
      }
    }
  }
  if (s === 'ship' && hypot(x - 65, z + 1140) < 1.18) return false;
  if (s === 'ship' && x < 32.8 && abs(z + 1140) < 4.6) return false;
  if (
    s === 'ship' &&
    x < 44 &&
    x > 32 &&
    abs(z + 1140) < 4.6 &&
    (x < 33 || abs(z + 1140) > 3.65 || (x > 43 && abs(z + 1140) > 1.35))
  )
    return false;
  if (s === 'table' && (hypot(x - 830, z + 2276) < 8.6 || hypot(x - 857, z + 2299) < 6.65)) return false;
  return true;
}
export function advanceShelf(p, ox, oz) {
  const s = p.shelf;
  if (!s) return false;
  if (!canStand(s, p.x, p.z)) {
    if (canStand(s, ox, p.z)) p.x = ox;
    else if (canStand(s, p.x, oz)) p.z = oz;
    else {
      p.x = ox;
      p.z = oz;
    }
  }
  if (isFinite(surfaceY(s, p.x, p.z, p.tide))) return false;
  // A step off a floating stone is a normal ballistic fall, even before
  // the traveler has learned to glide. Retain the valley's weaker gravity.
  if (s === 'stone') {
    p.shelf = '';
    p.grounded = false;
    return false;
  }
  if (s === 'street' || p.mounted || !p.canGlide || p.rideState !== 'foot') {
    if (isFinite(surfaceY(s, ox, p.z, p.tide))) p.x = ox;
    else if (isFinite(surfaceY(s, p.x, oz, p.tide))) p.z = oz;
    else {
      p.x = ox;
      p.z = oz;
    }
    return false;
  }
  p.shelf = '';
  p.flight = true;
  p.grounded = false;
  return true;
}
export function catchShelf(p, oy) {
  if (p.vy > 0) return false;
  for (const s of floors) {
    if (s === 'street' || (s === 'road' && !p.frost)) continue;
    const h = surfaceY(s, p.x, p.z, p.tide);
    if (p.y <= h && oy >= h - 0.26 && canStand(s, p.x, p.z)) {
      Object.assign(p, {
        y: h,
        vy: 0,
        glide: false,
        grounded: true,
        flight: false,
        lift: 0,
        shelf: s,
        island: false,
      });
      return true;
    }
  }
  return false;
}
export function hint(p) {
  if (!p.grounded || p.speaker || p.mounted || p.rideState !== 'foot' || p.ringing || p.climbing) return '';
  const near = (x, z, r) => hypot(p.x - x, p.z - z) < r;
  if (!p.shelf && p.canGlide && near(438, -1930, 11)) return 'Glide to the spray';
  if (
    abs(p.onGiant) === 2 &&
    p.peak &&
    p.x > p.peak.x + 77 &&
    hypot(p.x - 1127, p.z + 3190) < 495 &&
    p.canGlide
  )
    return 'Glide with the herd';
  if (basinShift(p.x) && p.deck === 1 && p.split >= 1 && p.z < -104.4) return 'Take the old stairs';
  if (p.shelf === 'street') {
    if (p.z > -112.25) return 'Return to the tower';
    if (p.z < -142 && abs(p.x - westTowerX) < 3.1) return 'Enter the mine';
    if (near(westTowerX + 8, -134, 2.25)) return 'Read the inn ledger';
  }
  if (!p.shelf && near(-61, -1150, 4)) return 'Follow the tunnel';
  if (p.shelf === 'ship') {
    if (near(94, -1140, 4.8)) return 'Turn the helm';
    if (near(36, -1140, 4.7)) return 'Read the logbook';
    if (near(52, -1134, 3.1)) return 'Climb down the rope';
  }
  if (!p.shelf && near(52, -1132, 3.8)) return 'Climb the rope';
  if (p.shelf === 'shell') return 'Return to the skiff';
  const q = turtle(p.tide);
  if (
    p.boat.mode === 'rowing' &&
    near(q.x, q.z, turtleClearance(p.tide, Math.atan2(p.x - q.x, p.z - q.z)) + 3.25)
  )
    return 'Climb onto the island';
  return '';
}
