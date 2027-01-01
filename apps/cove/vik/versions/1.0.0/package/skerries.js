// Positions are on dry beaches. Local +v faces the water, -v heads inland.
// Append new landings to keep the map indices of earlier journeys stable.
const { sin, cos, abs, max, min, floor } = Math;
const records = [
  // Key, place, shore, facing, landmark, cache (u,v), optional relic and seal.
  ['light', 'Lightkeepers’ Isle', -1072, 12, 0.5236, 'port', -20, -13],
  ['arch', 'The Sea Arch', -1150, -312, 1.309, 'grotto', 1.8, -19, 'sounder'],
  ['steps', 'The Steps', -1486, -228, 1.5708, 'bells', 0, -9, null, 'order'],
  ['hall', 'Sunken Hall', -1288, 204, 0.7854, 'abbey', 0, -9, 'tideglass', 'turn'],
  ['herring', 'Sildvik', -5284, 576, 0.7854, 'port', 21, -12, 'purse'],
  ['blue', 'Blue Sound', -3442, -1140, 1.309, 'ice', -1.8, -19],
  ['court', 'King’s Quay', -3634, 1098, 0.2618, 'crown', 0, -9, null, 'order'],
  ['ribs', 'Whaleback', -4840, -858, -0.7854, 'ribs', 2.8, -15],
  ['amber', 'Amber Head', -2476, 2292, -0.2618, 'amber', 1.7, -18],
  ['keel', 'Broken Keel', -6400, -528, -0.7854, 'wreck', -2.1, -11],
  ['needle', 'Needle Rock', -5176, -2238, 2.3562, 'needles', -3.4, -14],
  ['dial', 'Noon Rock', -3568, 408, -2.8798, 'dial', 0, -9, null, 'turn'],
  ['pyre', 'Watchfire', -4672, -474, 2.3562, 'pyre', 6.7, -12],
  ['burial', 'Ship Grave', -3310, 1224, 0.2618, 'grave', 0, -10],
  ['smugglers', 'Smugglers’ Cut', -7024, -990, -2.618, 'smugglers', -1.5, -18],
  ['mast', 'Lost Flag', -6262, -528, 2.3562, 'mast', 4, -13],
  ['net', 'The Net Shed', -5284, 714, 2.3562, 'nets', -5, -10],
  ['nest', 'Gull Rock', -4090, -2766, 2.3562, 'nest', 3, -12],
  ['ring', 'Nine Stones', -5074, -1566, -1.0472, 'ring', 0, -9, null, 'turn'],
  ['salt', 'Salt Wharf', -6118, 420, 0, 'salt', -6, -11],
  ['drift', 'Driftwood Bank', -4096, -2520, 2.0944, 'drift', 3.4, -11],
];
export function atShore(s, u, v) {
  return [s.x + u * s.c + v * s.s, s.z + v * s.c - u * s.s];
}
export const skerries = records.map(([key, name, x, z, yaw, kind, u, v, relic, puzzle], i) => {
  const port = kind === 'port';
  const cave = ['grotto', 'ice', 'amber', 'smugglers'].includes(kind);
  const s = { key, name, x, z, yaw, kind, port, cave, c: cos(yaw), s: sin(yaw) };
  const [a, b] = atShore(s, u, v);
  s.box = {
    id: relic || 'silver-' + key,
    x: a,
    z: b,
    yaw,
    puzzle,
    coins: relic ? 0 : puzzle ? 30 : cave ? 26 : 11 + ((7 * i) % 11),
  };
  s.site = [name, ...atShore(s, 0, port ? 20 : cave ? 8 : 7), port ? 52 : 29];
  return s;
});
export const seaSites = skerries.map((s) => s.site);
export const islandChests = skerries.map((s) => s.box);

// Keep the small adjustments to terrain local, including during high frequency
// terrain samples far from the coast. No change to the ship or dive terraces.
const grid = new Map();
const bin = (x, z) => floor(x / 96) * 1024 + floor(z / 96);
for (const s of skerries) {
  for (let x = s.x - 48; x <= s.x + 48; x += 96)
    for (let z = s.z - 48; z <= s.z + 48; z += 96) {
      const k = bin(x, z);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(s);
    }
}
function ease(t) {
  t = min(1, max(0, t));
  return t * t * (3 - 2 * t);
}
export function islandAt(x, z) {
  if (x > -995 || x < -7100 || abs(z) > 2900) return;
  const near = grid.get(bin(x, z));
  if (near)
    for (const s of near) {
      if (abs(x - s.x) < 47 && abs(z - s.z) < 47) return s;
    }
}
export function bareShore(x, z) {
  const s = islandAt(x, z);
  if (!s) return false;
  const u = abs((x - s.x) * s.c - (z - s.z) * s.s),
    v = (x - s.x) * s.s + (z - s.z) * s.c;
  if (s.cave) return u < 10 && v > -26 && v < 13;
  if (s.port) return u < 25 && v > -18 && (v < 1 || u < 2 || v > 6);
  if (!s.box.puzzle) return (x - s.box.x) ** 2 + (z - s.box.z) ** 2 < 5;
  return (u < 11 && v > -19 && v < 1) || (u < 1.5 && v < 10 && v > -1);
}
export function caveCeiling(x, z) {
  const s = islandAt(x, z);
  if (!s?.cave) return Infinity;
  const u = abs((x - s.x) * s.c - (z - s.z) * s.s),
    v = (x - s.x) * s.s + (z - s.z) * s.c;
  return u < 5.2 && v > -28.36 && v < 3.86 ? 6.35 - 0.095 * u * u : Infinity;
}
export function beachHeight(x, z, y) {
  if (x > -995 || x < -7100 || abs(z) > 2900) return y;
  const near = grid.get(bin(x, z));
  if (!near) return y;
  for (const s of near) {
    const lateral = (x - s.x) * s.c - (z - s.z) * s.s;
    const u = abs(lateral);
    const v = (x - s.x) * s.s + (z - s.z) * s.c;
    if (u > 38 || v < -38 || v > 36) continue;
    // The sea eroded a flat floor below the mineral vault. The rocky flanks
    // and the inland end rise back up around it.
    const width = s.cave ? 5.1 : s.port ? 23 : 11;
    const inland = s.cave ? 22 : 18;
    const edge = ease((width + 10 - u) / 10) * ease((inland + 11 + v) / 11);
    const level = s.cave ? 1.47 + 0.17 * sin(v * 0.41) : s.port ? 2.76 : 2.95;
    let target = level - max(0, v + 2) * (s.cave ? 0.135 : 0.19);
    // Broken tideline, with the extra height fading out at the door sills.
    const sand =
      0.47 * sin(lateral * 0.54 + v * 0.18) +
      0.22 * cos(lateral * 1.19 - v * 0.4) +
      0.63 * sin(lateral * 0.22);
    target += sand * ease((v - 4) / 8) * ease((u - 1.85) / 4);
    if (v > 12) target += (min(target, y) - target) * ease((v - 12) / 6);
    const mix = edge * ease((24 - v) / 14);
    y += (target - y) * mix;
    if (s.port) {
      // A short gravel slip between the two wooden jetties.
      const wet = ease((34 - v) / 9) * ease((26 - u) / 12) * ease((v - 10) / 10);
      y += (min(y, 0.44 - 0.26 * (v - 10)) - y) * wet;
    }
  }
  return y;
}
export function pierHeight(x, z, y) {
  if (x > -1000 || x < -5350) return y;
  for (const s of ports) {
    const u = (x - s.x) * s.c - (z - s.z) * s.s;
    const v = (x - s.x) * s.s + (z - s.z) * s.c;
    if (v >= 6 && v <= 25 && (abs(u) < 1.85 || (abs(u) < 7.8 && v > 21.5))) return max(y, 1.24);
  }
  return y;
}
export const ports = skerries.filter((s) => s.port);
export const shoreHomes = [];
for (const s of ports) {
  const outer = s.key === 'herring';
  const plots = outer
    ? [
        [-15, -10, 0.34, 'The Red Loft', 'home', 'weaving', 5, 'Idun'],
        [-4, -13, 0.12, 'Sildvik Inn', 'inn', 'inn', 4, 'Magnus'],
        [7, -12, -0.2, 'The Salt Store', 'shop', 'trade', 3, 'Tove'],
        [17, -7, -0.49, 'Caulker’s House', 'home', 'carpenter', 1, 'Einar'],
      ]
    : [
        [-14, -10, 0.42, 'The Keeper’s House', 'home', 'fishing', 8, 'Leif'],
        [-2, -13, 0.04, 'The Cod Inn', 'inn', 'inn', 0, 'Kari'],
        [11, -9, -0.43, 'Chandlery', 'shop', 'trade', 2, 'Sigurd'],
      ];
  for (const [u, v, a, title, kind, theme, id, name] of plots) {
    const inn = kind === 'inn';
    shoreHomes.push({
      s,
      title,
      kind,
      theme,
      id,
      name,
      plot: [...atShore(s, u, v), s.yaw + a, inn ? 4.26 : 3.34, inn ? 4.46 : 3.64],
    });
  }
}
