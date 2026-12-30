import { expedition } from './expedition.js';
import { lanePaths, storyPaths } from './battlefield.js';

// Handcrafted battlefields mirror each other by a half turn.
export let W = 90,
  H = 74;
function pairs(...entries) {
  return entries.flatMap(([x, z, tier]) => [
    { x, z, tier },
    { x: W - x, z: H - z, tier },
  ]);
}
export let starts = pairs([15, 53]);
export let shops = pairs([12, 43]).map(({ x, z }) => ({ x, z }));
export let mines = pairs([8, 48], [17, 14]);
export let camps = pairs([33, 48, 1], [12, 18, 2], [34, 6, 3]);
export let woods = pairs(
  [10, 59],
  [7.5, 57.3],
  [5, 59],
  [7.5, 60.6],
  [10, 62.2],
  [13, 62.4],
  [6, 42],
  [9, 41.5],
  [11.5, 39.8],
  [8, 38.5],
  [12, 36.6],
  [18, 65],
  [21, 65.8],
  [24, 65],
  [27, 65.6],
  [25.5, 68],
  [14, 25],
  [11, 25.7],
  [9, 23.5],
  [7.5, 20.8],
  [13, 22],
  [26, 10],
  [29, 9],
  [31, 6.8],
  [28, 6.2],
  [30, 29],
  [32.7, 30.5],
  [35.3, 29.1],
  [31.8, 27.6],
  [35, 51],
  [36.5, 53.6],
  [38.2, 50.6],
  [37, 48],
  [4, 9],
  [7, 8],
  [5, 6],
  [8.3, 5],
  [11, 6],
);
export let bridges = [14, 37, 60];
export let riverX = (z) => 45 + 4 * Math.sin((z - 37) * 0.105);
export function walkable(x, z, radius = 0) {
  return (
    x >= radius &&
    z >= radius &&
    x <= W - radius &&
    z <= H - radius &&
    (Math.abs(x - riverX(z)) >= 2.35 + radius || bridges.some((b) => Math.abs(b - z) <= 2.7 - radius))
  );
}

export let regions = [
  [42, 8, 28, 19.5, '#c3e4ec'],
  [49, 66, 24, 17, '#3d8379'],
  [42, 37, 22, 10, '#bf873b'],
  [27, 54, 6, 6.5, '#ca9441'],
  [7, 58, 4.2, 4.3, '#bc7633'],
  [62, 20, 5.8, 6.8, '#ce993d'],
];
export let roads = [];
const titles = {
  wilds: [
    'Wild Frontier',
    'Explore a new frontier each match. Scout the river crossings to find the enemy keep.',
  ],
  vale: ['Aster Vale', 'A short march to the enemy keep. Choose one of three bridges.'],
  reach: ['The Shattered Reach', 'Five crossings and distant gold fields reward scouting.'],
  frost: ['Rimefall Pass', 'Three ice crossings divide the snowfields. Flank through the pine woods.'],
  cinder: ['Cinder Rift', 'Three basalt bridges span a river of fire. Secure the outer gold fields.'],
};
export const mapName = (id) => titles[id]?.[0] ?? titles.vale[0];
export const mapDesc = (id) => titles[id]?.[1] ?? titles.vale[1];
export let mapId = 'vale',
  mapSeed = 0,
  posts = [],
  prospects = [];
const vale = { W, H, starts, shops, mines, camps, woods, bridges, riverX, regions, roads };
// Both maps and their mirrored camps must stay clear of the playable route,
// even where an old forest stood between two marked bends.
function clearRoutes(map, id) {
  const geometry = { ...map, id };
  const routes = [...lanePaths(geometry), ...storyPaths(geometry)];
  const open = (p) => {
    if (map.camps.some((c) => Math.hypot(p.x - c.x, p.z - c.z) < 4.65)) return false;
    if (map.shops.some((c) => Math.hypot(p.x - c.x, p.z - c.z) < 3)) return false;
    for (const path of routes) {
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1],
          b = path[i],
          dx = b.x - a.x,
          dz = b.z - a.z;
        const t = Math.max(
          0,
          Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)),
        );
        if ((p.x - a.x - dx * t) ** 2 + (p.z - a.z - dz * t) ** 2 < 3.15 ** 2) return false;
      }
    }
    return true;
  };
  const filtered = [];
  for (let i = 0; i < map.woods.length; i += 2) {
    const a = map.woods[i],
      b = map.woods[i + 1];
    if (open(a) && open(b)) filtered.push(a, b);
  }
  return { ...map, woods: filtered };
}
const maps = { vale: clearRoutes(vale, 'vale') };
woods = maps.vale.woods;

// Share these curves with terrain and radar, including the forest clearances.
// Each row is [relative width, x, z, then groups of two controls and one endpoint].
function reachRoads() {
  return [
    // Imperial road through the central pass.
    [1, 10, 87, 18, 92, 20, 91, 27, 80, 33, 71, 37, 76, 43, 69, 52, 58, 54, 56, 72, 56],
    // River trade route, from the western gold field to the salt marsh.
    [0.92, 20, 89, 32, 89, 29, 100, 39, 98, 54, 95, 50, 100, 72, 100],
    [0.83, 39, 98, 48, 95, 44, 84, 53, 84, 59, 84, 61, 78, 69, 78, 73, 78, 75, 78, 78, 78],
    [0.66, 43, 69, 46, 75, 44, 81, 53, 84],
    // Mountain road and northern crossing.
    [0.84, 15, 89, 16, 78, 10, 74, 10, 65, 10, 58, 15, 56, 15, 49, 15, 39, 14, 30, 20, 23],
    [0.89, 20, 23, 28, 15, 33, 20, 45, 12, 54, 6, 58, 12, 72, 12],
    [0.64, 20, 23, 28, 26, 32, 35, 39, 34, 46, 33, 46, 17, 45, 12],
    [0.83, 39, 34, 48, 34, 51, 27, 57, 26, 63, 25, 56, 34, 66, 34],
    // Cut across the ravines to reach the two middle crossings.
    [0.78, 27, 80, 33, 72, 26, 64, 31, 56, 35, 50, 42, 43, 39, 34],
    [0.73, 31, 56, 37, 56, 38, 66, 43, 69],
    [0.63, 10, 65, 13, 68, 22, 72, 27, 80],
    [0.7, 15, 49, 21, 51, 22, 55, 31, 56],
    [0.75, 39, 34, 41, 41, 53, 40, 55, 48, 56, 51, 57, 55, 62, 56],
    [0.58, 55, 48, 57, 43, 57, 34, 64, 34],
  ];
}

function groves(roads, camps, mines, riverX, config) {
  const trail = [];
  for (const [, x, z, ...points] of roads) {
    let a = x,
      b = z;
    for (let i = 0; i < points.length; i += 6) {
      const [cx, cz, dx, dz, ex, ez] = points.slice(i, i + 6);
      for (let j = 0; j <= 24; j++) {
        const t = j / 24,
          u = 1 - t;
        const at = (start, c, d, end) => start * u * u * u + 3 * t * u * (c * u + d * t) + end * t * t * t;
        trail.push([at(a, cx, dx, ex), at(b, cz, dz, ez)]);
      }
      a = ex;
      b = ez;
    }
  }
  // Preserve the working distances between the starting cutters and their timber.
  const trees = config?.trees ?? [
    [10, 97],
    [7.5, 95.3],
    [5, 97],
    [7.5, 98.6],
    [10, 100.2],
    [13, 100.4],
    [6, 80],
    [9, 79.5],
    [11.5, 77.8],
    [8, 76.5],
    [12, 74.6],
  ];
  const sites = [...camps, ...mines, ...(config?.clear ?? [{ x: 20, z: 26 }])];
  const thickets = config?.thickets ?? [
    [24, 103],
    [32, 106],
    [39, 86],
    [24, 68],
    [15, 59],
    [6, 36],
    [20, 41],
    [24, 36],
    [7, 13],
    [17, 8],
    [32, 8],
    [37, 23],
    [52, 20],
    [62, 5],
    [53, 35],
    [29, 46],
    [45, 50],
    [57, 66],
    [61, 68],
    [62, 88],
    [54, 105],
    [5, 105],
    [36, 65],
  ];
  for (const [cx, cz] of thickets) {
    for (const [dx, dz] of [
      [0, 0],
      [-2.48, -1.34],
      [2.66, 0.8],
      [0.55, 2.93],
      [1.72, -2.15],
      [-2.34, 1.52],
    ]) {
      const sign = Math.sin(cx + cz) > 0 ? -1 : 1;
      const x = cx + sign * dx,
        z = cz + dz;
      if (x > riverX(z) - 5 || sites.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < 25)) continue;
      if (
        trail.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 10) ||
        trees.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 5)
      )
        continue;
      trees.push([x, z]);
    }
  }
  return pairs(...trees);
}
function shatteredReach() {
  W = 144;
  H = 112;
  const riverX = (z) => 72 + 6 * Math.sin(((z - 56) * Math.PI) / 44);
  const bridges = [12, 34, 56, 78, 100];
  const starts = pairs([15, 91]);
  const shops = pairs([20, 80], [62, 61], [25, 13]).map(({ x, z }) => ({ x, z }));
  const mines = pairs([8, 86], [16, 18], [49, 79], [10, 45], [40, 8]);
  // First three pairs are the scouting camp, expansion guard and elite camp.
  const camps = pairs(
    [34, 88, 1],
    [10, 21, 2],
    [48, 49, 3],
    [5, 62, 1],
    [39, 107, 1],
    [25, 47, 2],
    [54, 90, 2],
    [51, 71, 3],
    [63, 21, 3],
    [37, 27, 2],
    [24, 60, 2],
    [46, 5, 2],
  );
  const regions = [
    [69, 12, 43, 24, '#c3e4ec'],
    [78, 102, 39, 24, '#3d8379'],
    [70, 56, 35, 18, '#bf873b'],
    [31, 84, 15, 14, '#ca9441'],
    [9, 97, 6, 6.3, '#bc7633'],
    [113, 28, 15, 14, '#ce993d'],
  ];
  const roads = reachRoads();
  const woods = groves(roads, camps, mines, riverX);
  return { W, H, starts, shops, mines, camps, woods, bridges, riverX, regions, roads };
}

// Join a chain of waypoints with rounded bends. The broad roads guide lane
// waves to the three bridges; narrower trails connect markets, posts and mines.
function road(width, ...points) {
  const line = [width, ...points[0]];
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [a, b] = points[i];
    const [u, v] = points[i - 2] || points[i - 1],
      [s, t] = points[i + 1] || points[i];
    line.push(x + (a - u) / 8, z + (b - v) / 8, a - (s - x) / 8, b - (t - z) / 8, a, b);
  }
  return line;
}

function frontier(id) {
  const frost = id === 'frost';
  W = frost ? 116 : 132;
  H = frost ? 96 : 88;
  const home = H - 21;
  const riverX = frost
    ? (z) => 58 + 5 * Math.sin(((z - 48) * Math.PI) / 64)
    : (z) => 66 - 6 * Math.sin(((z - 44) * Math.PI) / 56) + 1.35 * Math.sin(((z - 44) * Math.PI) / 14);
  const bridges = [16, H / 2, H - 16];
  const starts = pairs([15, home]);
  const shops = pairs(frost ? [19, 60] : [20, 56], [W / 2 - 11, H / 2 - 7]).map(({ x, z }) => ({ x, z }));
  const mines = frost
    ? pairs([8, 70], [24, 21], [7, 26], [40, 90])
    : pairs([8, 62], [30, 22], [6, 17], [56, 83]);
  const camps = frost
    ? pairs(
        [22, 53, 1],
        [34, 33, 2],
        [48, 26, 3],
        [5, 48, 1],
        [46, 89, 1],
        [6, 36, 2],
        [54, 64, 2],
        [7, 18, 2],
      )
    : pairs(
        [42, 65, 1],
        [37, 32, 2],
        [61, 28, 3],
        [5, 40, 1],
        [49, 35, 1],
        [12, 28, 2],
        [12, 12, 2],
        [52, 7, 3],
        [34, 5, 2],
      );
  const roads = frost
    ? [
        road(0.9, [15, 75], [14, 49], [16, 16], [36, 16], [53, 16]),
        road(1.14, [15, 75], [34, 68], [42, 49], [58, 48]),
        road(0.96, [15, 75], [29, 84], [45, 80], [63, 80]),
        road(0.64, [7, 54], [14, 58], [19, 64], [27, 64], [34, 68], [45, 65], [52, 72], [48, 80]),
        road(0.61, [7, 26], [8, 31], [15, 30], [28, 25], [40, 16]),
        road(0.67, [14, 49], [28, 44], [42, 49], [47, 41], [44, 31], [28, 25]),
        road(0.54, [28, 25], [28, 44], [27, 64]),
        road(0.6, [29, 84], [35, 90], [45, 80]),
        road(0.61, [34, 68], [29, 84]),
      ]
    : [
        road(0.9, [15, 67], [16, 40], [24, 20], [44, 16], [72, 16]),
        road(1.14, [15, 67], [33, 62], [44, 44], [66, 44]),
        road(0.96, [15, 67], [30, 77], [46, 72], [60, 72]),
        road(0.61, [7, 46], [16, 49], [19, 56], [27, 56], [33, 62], [49, 58], [46, 72]),
        road(0.66, [6, 17], [8, 22], [24, 20], [34, 26], [39, 9]),
        road(0.64, [16, 40], [29, 38], [44, 44], [55, 37], [54, 26], [66, 16]),
        road(0.56, [27, 56], [29, 38], [34, 26], [54, 26]),
        road(0.6, [30, 77], [36, 83], [52, 83], [46, 72]),
        road(0.66, [33, 62], [30, 77]),
      ];
  const regions = frost
    ? [
        [58, 48, 104, 92, '#afcfe2'],
        [23, 29, 28, 28, '#bdd6e9'],
        [25, 71, 16, 13, '#7394b5'],
        [91, 25, 16, 13, '#7394b5'],
        [39, 37, 11, 13, '#69accb'],
        [77, 59, 11, 13, '#69accb'],
      ]
    : [
        [66, 44, 1.5, 3, '#e36624'],
        [66, 44, 2, 7, '#b64e22'],
        [66, 44, 116, 84, '#9c4e31'],
        [66, 44, 16, 62, '#e36624'],
        [40, 35, 13, 14, '#63373b'],
        [92, 53, 13, 14, '#63373b'],
      ];
  const woods = groves(roads, camps, mines, riverX, {
    trees: [
      [10, home + 6],
      [7.5, home + 4.3],
      [5, home + 6],
      [7.5, home + 7.6],
      [10, home + 9.2],
      [13, home + 9.4],
      [5, home - 11],
      [8, home - 11.5],
      [10, home - 14],
      [6, home - 15],
    ],
    clear: [...shops, ...starts, frost ? { x: 45, z: 65 } : { x: 49, z: 58 }],
    thickets: frost
      ? [
          [6, 8],
          [9, 15],
          [20, 7],
          [34, 8],
          [49, 6],
          [38, 23],
          [22, 35],
          [6, 41],
          [35, 34],
          [21, 50],
          [34, 55],
          [49, 56],
          [41, 74],
          [55, 87],
          [23, 91],
          [28, 78],
          [6, 90],
        ]
      : [
          [6, 8],
          [17, 12],
          [32, 6],
          [54, 8],
          [63, 24],
          [45, 24],
          [15, 29],
          [6, 33],
          [37, 35],
          [24, 45],
          [36, 47],
          [55, 50],
          [42, 65],
          [28, 70],
          [21, 83],
          [6, 81],
          [44, 79],
        ],
  });
  return { W, H, starts, shops, mines, camps, woods, bridges, riverX, regions, roads };
}

// Maps are immutable for the duration of a match. All importers see the same
// coordinates, including on return to the original map after a larger battle.
export function selectMap(id = 'vale', seed = 1) {
  mapId = Object.hasOwn(titles, id) ? id : 'vale';
  mapSeed = mapId === 'wilds' ? seed >>> 0 : 0;
  if (mapId === 'wilds' && maps.wilds?.seed !== mapSeed)
    maps.wilds = { ...expedition(mapSeed, road), seed: mapSeed };
  maps[mapId] ??= clearRoutes(mapId === 'reach' ? shatteredReach() : frontier(mapId), mapId);
  ({
    W,
    H,
    starts,
    shops,
    mines,
    camps,
    woods,
    bridges,
    riverX,
    regions,
    roads,
    posts = [],
    prospects = [],
  } = maps[mapId]);
}
