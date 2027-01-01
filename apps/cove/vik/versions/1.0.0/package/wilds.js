import { area } from './frontier.js';
import { clearWonder } from './wonders.js';
import { inPass } from './sleeper.js';
import { clearing } from './hinterland.js';
import * as T from './three.js';
import { seaExtent } from './strand.js';
import { centerZ, sites, randomStream, smooth } from './valley.js';
import { biome, routeDistance, spillways, fallAt } from './highlands.js';
import { cel } from './cel.js';
import { fir, pineBark, pineTrunk, leafMaterial, treeDepth } from './trees.js';

const { sin, cos, hypot, floor, abs, min, max, PI, imul } = Math;
const tau = PI * 2;
const vec = (...a) => new T.Vector3(...a);
export const wildSize = 48;

function hash(x, z) {
  let q = imul(x, 73856093) ^ imul(z, 19349663);
  q = imul(q ^ (q >>> 16), 0x7feb352d);
  q = imul(q ^ (q >>> 15), 0x846ca68b);
  return (q ^ (q >>> 16)) >>> 0;
}

// Long islands of shelter break into single exposed firs. Evaluate this
// field in metres so the stand continues across any number of tile edges.
function shelter(x, z) {
  const u = x * 0.062 + z * 0.028 + 1.4 * sin(z * 0.039);
  const v = z * 0.094 - x * 0.043 + 0.63 * sin(x * 0.021);
  return smooth(
    -1.12,
    1.54,
    sin(u) + cos(v) + 0.57 * sin(0.164 * x - 0.181 * z) + 0.36 * cos(0.371 * x + 0.082 * z),
  );
}

function spillway(x, z, r) {
  if (r < 408 || r > 553 || x >= 0 || z > -325) return false;
  const angle = Math.atan2(x, centerZ - z);
  for (const s of spillways) {
    const t = (s.lip - r) / s.reach;
    if (t < -0.6 || t > 1.36) continue;
    const [, a] = fallAt(s, t);
    if (abs(angle - a) * r < s.width * 0.8 + 3.7) return true;
  }
  return false;
}

// A shattered crown of basalt above the last southern pass. The long
// opening faces north, keeping the entire valley visible from the top.
const needles = [
  [-190, 793, 3.22, 11.2],
  [-194, 797, 2.85, 8.7],
  [-193, 790, 2.47, 7.3],
  [-203, 814, 2.93, 20.2],
  [-199, 812, 2.76, 13.7],
  [-207, 814, 1.93, 12.8],
  [-183, 820, 2.64, 12.7],
  [-179, 821, 2.13, 9.7],
  [-161, 812, 3.31, 24.6],
  [-157, 814, 2.79, 20.1],
  [-164, 816, 2.83, 14.3],
  [-162, 808, 2.31, 11.2],
  [-145, 799, 2.63, 15.3],
  [-154, 784, 3.09, 19.4],
  [-151, 780, 2.26, 14.3],
  [-150, 787, 2.79, 11.6],
  [-140, 760, 2.65, 13.4],
  [-145, 762, 3.01, 19.2],
  [-147, 758, 2.62, 13.4],
].map(([x, z, w, h]) => ({
  x,
  z,
  w,
  h,
  r: w,
  type: 'rock',
  spire: true,
  yaw: (hash(x, z) * tau) / 4294967296,
  tint: 0.45,
}));

// Broken seams along the outside of the final switchbacks. Put their
// roots in the same tile as loose granite so the collision and render
// meshes unload together even when approaching from the far side.
const ribs = [
  [379, -1232, 1.86, 3.82],
  [380, -1234, 1.04, 2.62],
  [379, -1228, 1.35, 2.16],
  [391, -1246, 1.44, 2.42],
  [393, -1246, 2.05, 4.29],
  [394, -1242, 1.74, 2.45],
  [410, -1265, 2.86, 4.42],
  [408, -1264, 1.38, 2.66],
  [413, -1268, 1.84, 3.39],
  [427, -1262, 3.16, 5.82],
  [428, -1265, 2.41, 3.47],
  [430, -1265, 1.04, 2.01],
  [429, -1261, 1.61, 3.86],
  [431, -1261, 1.25, 2.27],
  [429, -1258, 2.65, 3.95],
  [444, -1264, 2.42, 4.28],
  [446, -1262, 2.15, 4.65],
  [443, -1266, 1.23, 2.29],
  [448, -1262, 1.74, 3.24],
  [449, -1260, 1.12, 1.68],
].map(([x, z, w, h]) => ({
  x,
  z,
  w,
  h,
  r: w * 0.864,
  type: 'rock',
  yaw: (hash(x, z) * tau) / 4294967296,
  tint: 0.215,
}));

const perTile = 32;
const cacheByField = new WeakMap();
export function wildTile(ix, iz, height) {
  let cache = cacheByField.get(height);
  if (!cache) cacheByField.set(height, (cache = new Map()));
  const key = ix + ',' + iz;
  let items = cache.get(key);
  if (items) {
    cache.delete(key);
    cache.set(key, items);
    return items;
  }
  items = [];
  if (cache.size >= 512) cache.delete(cache.keys().next().value);
  cache.set(key, items);
  const originX = ix * wildSize,
    originZ = iz * wildSize;
  if (hypot(originX + 24, originZ + 24 - centerZ) < 300) return items;
  // Each root has an independent stream. A rejected boulder cannot move
  // nearby trees or alter the route the player already rode through here.
  const tor = abs(originX + 196) < 84 && abs(originZ - 769) < 90;
  const ridge = abs(originX - 405) < 84 && abs(originZ + 1250) < 90;
  const fixed = tor ? needles : ridge ? ribs : [];
  for (const o of fixed) {
    if (floor(o.x / wildSize) === ix && floor(o.z / wildSize) === iz)
      items.push({ ...o, y: height(o.x, o.z) });
  }
  const seed = hash(ix, iz);
  for (let k = 0; k < 64 && items.length < perTile; k++) {
    const j = (k * 27 + seed) & 63;
    const rand = randomStream(hash(ix * 8 + (j & 7), iz * 8 + (j >> 3)));
    const x = originX + 6 * (j & 7) + 0.64 + 4.72 * rand();
    const z = originZ + 6 * (j >> 3) + 0.64 + 4.72 * rand();
    const edge = hypot(x, z - centerZ);
    if (hypot(x + 699, z + 169) < 8.6 || clearWonder(x,z) || edge < 338 || spillway(x, z, edge)) continue;
    if (fixed.length && fixed.some((o) => hypot(o.x - x, o.z - z) < o.r + 3.9)) continue;
    const stand = shelter(x, z),
      toss = rand();
    if (toss > 0.43 + 0.38 * stand) continue;
    const y = height(x, z);
    if (!Number.isFinite(y) || y < 0.65 || clearing(x, z, y)) continue;
    if (x < -738 && seaExtent(x, z) > 0.9 && (y < 8 || x < -1010)) continue;
    if (z < -2470 && Math.abs(hypot(x - 460, z + 2708) - 113) < 34) continue;
    if (hypot(x - 461, z + 2377) < 27 || inPass(x, z)) continue;
    const kind = biome(x, z, y),
      ice = kind === 'ice',
      birch = kind === 'birch';
    if (kind === 'basalt' || area(x, z) >= 0) continue;
    const high = smooth(103, 169, y);
    const cold = smooth(128, 180, y);
    const upland = kind === 'rock' || kind === 'snow';
    const bank = smooth(338, 377, edge);
    const density = birch
      ? 0.154 + stand * 0.544
      : kind === 'heath'
        ? 0.022 + 0.188 * stand
        : upland
          ? 0.013 + 0.246 * stand
          : 0.047 + 0.41 * stand;
    const stone = (ice ? 0.023 : upland ? 0.189 : 0.057 + 0.084 * high) * (0.44 + 0.66 * shelter(z + 17, -x));
    const grove = z < -1580 && z > -2210 && x > 215 && x < 720 ? 0.2 + 0.23 * stand : 0;
    const tree = ice ? 0 : (density + grove) * bank * (1 - smooth(152, 194, y));
    if (toss > tree + stone * bank + 0.107) continue;
    const trail = routeDistance(x, z);
    if (trail < 3.3) continue;
    if (sites.some(([, a, b, r]) => hypot(x - a, z - b) < max(7.5, r * 0.54))) continue;
    const dx = (height(x + 1.8, z) - y) / 1.8,
      dz = (height(x, z + 1.8) - y) / 1.8;
    const slope = hypot(dx, dz);
    const outcrop = (kind === 'snow' || (z < -1580 && z > -2000 && x > 210 && x < 730)) && slope > 0.56;
    if (!Number.isFinite(slope) || slope > (outcrop ? 2.35 : 1.03)) continue;
    const cliff = smooth(0.41, 0.93, slope);
    const treeChance = tree * (1 - cliff);
    if (toss < treeChance) {
      const gold =
        rand() <
        (1 - smooth(81, 124, y)) *
          (birch ? 0.927 : x < -365 ? 0.351 : 0.081) *
          (0.21 + 0.79 * smooth(348, 534, edge));
      const h =
        (gold ? 4.4 + rand() * 5.7 : 4.8 + rand() * 8.45) * (0.86 + 0.216 * stand) * (1 - 0.46 * cold);
      const w = h * (gold ? 0.72 + rand() * 0.291 : 0.65 + rand() * 0.503);
      const yaw = rand() * tau;
      const tint = rand();
      items.push({ x, y, z, type: 'tree', gold, h, w, r: (gold ? 0.035 : 0.018) * w + 0.036, yaw, tint });
    } else if (toss < treeChance + bank * (stone + 0.078 * cliff) * (outcrop ? 0.89 : 1 - 0.93 * cliff)) {
      const crag = upland || slope > 0.58;
      const w = 0.45 + rand() ** 2 * (outcrop ? 3.15 : crag ? 2.59 : 1.45);
      // Route testing uses axis-aligned obstacle boxes including the horse.
      if (trail < 1.415 * (0.864 * w + 0.83)) continue;
      // Deep roots meet the exposed downhill face of a snow cornice.
      const h = outcrop
        ? w * (0.77 + 0.61 * slope + 0.81 * rand())
        : w * (0.48 + rand() * (crag ? 0.92 : 0.57)) * (1 - 0.35 * cliff);
      const yaw = crag ? Math.atan2(dx, dz) + rand() * 0.9 : rand() * tau;
      items.push({ x, y, z, type: 'rock', w, h, yaw, r: w * 0.864, tint: rand() * (1 - 0.69 * cliff) });
    }
  }
  return items;
}

// A birch has several separate fans of gold on a pale forked trunk. Build
// the cheap silhouettes from the very same tips as the detailed sprays.
function brush() {
  const positions = [],
    colors = [],
    normals = [],
    uv = [],
    indices = [];
  function vertex(p, n, c, u, v) {
    positions.push(p.x, p.y, p.z);
    normals.push(n.x, n.y, n.z);
    colors.push(...c);
    uv.push(u, v);
    return positions.length / 3 - 1;
  }
  function panel(center, across, up, normal, dark, light) {
    const i = vertex(center.clone().sub(across).sub(up), normal, dark, 0, 0);
    vertex(center.clone().add(across).sub(up), normal, dark, 1, 0);
    vertex(center.clone().sub(across).add(up), normal, light, 0, 1);
    vertex(center.clone().add(across).add(up), normal, light, 1, 1);
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  }
  function limb(points, width, sides, white = true) {
    let along = 0;
    const axis = vec(0, 0, 1);
    for (let j = 0; j < points.length; j++) {
      const p = points[j],
        prev = points[max(0, j - 1)];
      const tangent = points[min(j + 1, points.length - 1)].clone().sub(prev).normalize();
      if (abs(axis.dot(tangent)) > 0.96) axis.set(1, 0, 0);
      axis.addScaledVector(tangent, -axis.dot(tangent)).normalize();
      const across = tangent.clone().cross(axis);
      along += p.distanceTo(prev) * 2.73;
      for (let k = 0; k <= sides; k++) {
        const a = (tau * k) / sides;
        const n = axis.clone().multiplyScalar(cos(a)).addScaledVector(across, sin(a));
        const r = width[j] * (1 + 0.086 * cos(3 * a - j * 0.4) + 0.055 * sin(5 * a));
        const v = p.clone().addScaledVector(n, r);
        const l = 0.76 + 0.18 * cos(3 * a) + 0.14 * sin(7 * a + 0.6 * j);
        const color = white ? [l, l * 0.958, l * 0.892] : [l * 0.283, l * 0.151, l * 0.073];
        const i = vertex(v, n, color, k / sides, along);
        if (j && k) indices.push(i - sides - 2, i - sides - 1, i, i, i - 1, i - sides - 2);
      }
    }
  }
  function finish() {
    const g = new T.BufferGeometry();
    for (const [name, a, n] of [
      ['position', positions, 3],
      ['normal', normals, 3],
      ['color', colors, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(a, n));
    g.setIndex(indices);
    return g;
  }
  return { panel, limb, finish };
}

function birchForms() {
  const branches = brush(),
    crown = brush(),
    soft = brush(),
    stem = brush();
  const rnd = randomStream(2463);
  const path = [
    vec(0, -0.1, 0),
    vec(0, 0.009, 0),
    vec(-0.006, 0.084, 0.009),
    vec(0.014, 0.239, 0.015),
    vec(0.033, 0.367, -0.004),
    vec(0.027, 0.561, -0.017),
    vec(-0.017, 0.794, 0.015),
    vec(0.009, 0.935, 0.02),
  ];
  branches.limb(path, [0.058, 0.044, 0.027, 0.024, 0.021, 0.014, 0.008, 0.001], 9);
  for (let k = 0; k < 6; k++) {
    const a = (tau * k) / 6 + rnd() * 0.45;
    const r = 0.062 + rnd() * 0.047;
    branches.limb(
      [
        path[2],
        vec(0.043 * cos(a), 0.015, 0.043 * sin(a)),
        vec(r * cos(a + 0.18), -0.049, r * sin(a + 0.18)),
      ],
      [0.014, 0.019, 0.003],
      5,
    );
  }
  stem.limb([path[0], path[4], path[6]], [0.038, 0.019, 0.006], 4);
  function tuft(center, r, a, level, tips) {
    const wave = vec(cos(a), 0, sin(a));
    const back = vec(-sin(a), 0, cos(a));
    const light = 0.73 + 0.315 * level + rnd() * 0.18;
    const tint = (l) => [0.97 * l, 0.6 * l, 0.064 * l];
    // Turn a smaller set of large domes into the distant silhouette.
    if (!tips) {
      for (let j = 0; j < 2; j++) {
        const across = (j ? wave : back).clone().multiplyScalar(r * 1.456);
        soft.panel(
          center,
          across,
          vec(0, r * 1.103, 0),
          vec(wave.x, 0.73, wave.z).normalize(),
          tint(light * 0.44),
          tint(light * 1.3),
        );
      }
    }
    const count = tips ? 7 : 18;
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) / count) * 2 - 1,
        angle = j * 2.4 + a;
      const t = Math.sqrt(1 - u * u),
        normal = vec(cos(angle) * t, u, sin(angle) * t);
      const p = center.clone().addScaledVector(normal, r * (0.57 + rnd() * 0.33));
      p.y = center.y + u * r * 0.72;
      const size = r * (0.483 + 0.278 * rnd());
      const across = vec(-sin(angle), rnd() * 0.53 - 0.25, cos(angle)).normalize();
      const up = normal.clone().cross(across).negate().addScaledVector(normal, 0.45);
      normal
        .addScaledVector(wave, 0.39)
        .addScaledVector(vec(0, 1, 0), 0.64)
        .normalize();
      const warmth = 0.82 + 0.28 * rnd();
      const tone = light * max(0.37, 0.9 + 0.39 * u);
      crown.panel(
        p,
        across.multiplyScalar(size),
        up.normalize().multiplyScalar(size * 0.94),
        normal,
        [tone * 0.53, tone * 0.203 * warmth, 0.016],
        [tone * 1.31, tone * 0.896 * warmth, tone * 0.136],
      );
    }
  }
  for (let j = 0; j < 11; j++) {
    const f = j / 11,
      a = 2.4 * j + rnd() * 0.68;
    const origin = path[j < 4 ? 3 : j < 7 ? 4 : j < 10 ? 5 : 6];
    const reach = (1 - f ** 1.7) * (0.18 + rnd() * 0.12);
    const pos = (d, y, t = 0) => vec(d * cos(a + t), y, d * sin(a + t));
    const end = pos(reach, 0.427 + f * 0.546 + 0.079 * rnd());
    const mid = origin
      .clone()
      .lerp(end, 0.55)
      .add(pos(0.042, -0.054, 0.86));
    const arm = mid
      .clone()
      .lerp(end, 0.56)
      .add(pos(0.025, -0.027, 1.6));
    const w = 0.0148 - f * 0.008;
    branches.limb([origin, mid, arm, end], [w, w * 0.79, w * 0.44, 0.001], 5);
    if (j < 4) stem.limb([origin, end], [w, 0.003], 3);
    const rad = (0.135 + 0.072 * rnd()) * (1 - 0.228 * f);
    tuft(end, rad, a, f, false);
    if (j < 8) {
      const twig = arm.clone().add(pos(0.092, 0.104 + rnd() * 0.062, -1.26));
      const shoulder = mid
        .clone()
        .lerp(twig, 0.53)
        .add(pos(0.026, -0.03, -1.8));
      branches.limb([mid, shoulder, twig], [w * 0.51, w * 0.35, 0.0007], 4);
      tuft(twig, rad * 0.69, a - 1.2, f, true);
    }
  }
  return { branches: branches.finish(), crown: crown.finish(), soft: soft.finish(), stem: stem.finish() };
}

// Broad planes of exposed granite meet at chipped edges, with finer
// quartz seams, ochre lichen and snow on the ledges painted in the shader.
function granite() {
  const g = new T.IcosahedronGeometry(1, 1);
  const { position: p, normal: n } = g.attributes;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const chip = 1 + 0.126 * sin(x * 8 + z * 13 - y * 4) + 0.081 * sin(13 * y + 11 * z);
    const cap = min(0.955 + 0.125 * x - 0.137 * z, 1.047 - 0.479 * x, 0.883 + 0.387 * z);
    const ridge = max(-0.86, y * chip - 0.06);
    p.setXYZ(
      i,
      min(0.9 + 0.14 * z, x * chip + 0.147 * y),
      y < 0 ? ridge * 1.3 : min(cap, y * chip * 1.156),
      max(-0.824, z * chip * 0.887 + 0.161 * y),
    );
  }
  g.computeVertexNormals();
  const a = vec(),
    b = vec();
  for (let i = 0; i < p.count; i++) {
    a.fromBufferAttribute(n, i).lerp(b.fromBufferAttribute(p, i), 0.178).normalize();
    n.setXYZ(i, a.x, a.y, a.z);
  }
  return g;
}

// A jointed column loses pieces along its cooling fractures. Slightly
// different lengths and slopes keep adjacent tops from sharing a plane.
function columns() {
  const pos = [],
    colors = [],
    rand = randomStream(92);
  function triangle(a, b, c, tone) {
    for (const p of [a, b, c]) {
      pos.push(...p);
      const k = tone * (0.61 + 0.33 * p[1]);
      colors.push(0.189 * k, 0.224 * k, 0.298 * k);
    }
  }
  for (let j = 0; j < 10; j++) {
    const angle = (j * tau) / 9;
    const r = j ? 0.583 + 0.122 * rand() : 0;
    const x = r * cos(angle),
      z = r * sin(angle);
    const height = j ? 0.358 + 0.459 * rand() : 1;
    const wide = j ? 0.315 + 0.088 * rand() : 0.589;
    const sides = 5 + floor(3 * rand());
    const tint = 0.71 + 0.53 * rand();
    const rings = [
      [-0.36, 1.39],
      [0.123, 1.271],
      [0.395, 1.117],
      [0.445, 0.992],
      [0.489, 1.023],
      [0.711, 0.902],
      [0.824, 0.736],
      [0.888, 0.777],
      [0.956, 0.722],
      [1, 0.38],
    ];
    const yaw = rand();
    const corners = Array.from({ length: sides }, (_, k) => {
      const a = (k * tau) / sides + yaw;
      const d = wide * (0.845 + 0.196 * rand());
      return [cos(a) * d, sin(a) * d, rand() * 0.086 - 0.043];
    });
    let prev;
    for (const [rise, radius] of rings) {
      const rim = corners.map(([dx, dz, dy]) => [
        x + dx * radius + 0.115 * rise + 0.043 * sin(6 * rise + j),
        (rise + dy + 0.028 * rand() - 0.116 * dx + 0.051 * dz) * height,
        z + dz * radius - 0.047 * rise + 0.019 * cos(9 * rise + j),
      ]);
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides;
        if (prev) {
          triangle(prev[k], rim[k], prev[next], tint);
          triangle(rim[next], prev[next], rim[k], tint);
        }
        if (rise === 1) triangle(rim[next], rim[k], [x + 0.1, height * 1.061, z - 0.06], 1.26);
      }
      prev = rim;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

const basaltPaint = `
  float ledge=sin(4.16*w.y+.67*w.x-.48*w.z+1.72*mineral);
  float crack=smoothstep(.913,.988,ledge);
  float shaft=texture2D(noiseMap,w.xz*.056+w.y*.00142).r;
  float waterline=.32*crack*(.067+shaft)+.164*smoothstep(.819,.895,shaft);
  diffuseColor.rgb*=.83+.245*shaft+.156*speckle-waterline;
`;
const granitePaint = `
  vec3 w=vWildPoint;
  vec2 seam=w.xz+vec2(.235,-.67)*w.y;
  float speckle=texture2D(noiseMap,seam*.295).r;
  float mineral=.6*texture2D(noiseMap,seam*.018).g+.4*texture2D(noiseMap,seam*.059).r;
  float split=sin(w.y*12.7+.67*w.z+1.35*w.x+3.16*mineral);
  vec3 vein=diffuseColor.rgb*(1.-.19*smoothstep(.926,.97,split)*smoothstep(.45,.54,mineral));
  vein*=.78+.28*mineral+.17*speckle;
  float growth=smoothstep(.675,.725,mineral+.19*speckle+.183*wildTint.z);
  vein=mix(vein,vec3(.259,.261,.103)*(.75+.33*speckle),growth*.7*(1.-wildTint.y));
  float perch=smoothstep(.59,.73,wildTint.z+.49*(mineral-.53)+wildTint.y*.18);
  diffuseColor.rgb=mix(vein,vec3(.668,.802,.932),perch*wildTint.y);
`;
const birchPaint = `
  vec2 bark=vMapUv*vec2(5.,20.);
  float split=texture2D(noiseMap,bark/256.).g;
  float eye=texture2D(noiseMap,(bark*vec2(1.53,3.6)+split*.74)/256.).b;
  float slit=smoothstep(.657,.743,eye*.65+.35*split);
  vec3 pale=vec3(.928,.893,.816)*(.695+.21*split+.123*eye);
  vec3 shade=mix(vec3(.246,.152,.112),pale,smoothstep(.013,.154,wildTint.z-.06*(1.-split)));
  diffuseColor.rgb=mix(shade,vec3(.082,.059,.054),slit*.92)*(.53+.59*diffuseColor.r);
`;
const needlePaint = `
  float needleLight=texture2D(map,vMapUv).r;
  float fleck=texture2D(noiseMap,vWildPoint.xz*.108+vWildPoint.y*.061).r;
  float rime=.527*wildTint.y+.538*needleLight+.246*fleck+.103*wildTint.z;
  float cap=smoothstep(.922,1.022,rime);
  vec3 drifts=vec3(.706,.853,.961)*(.617+.375*needleLight);
  diffuseColor.rgb=mix(diffuseColor.rgb,drifts,cap);
`;
const clearLens = `
  if(mirroring<.5 && vViewPosition.z<16.){
    vec3 actor=-(viewMatrix*vec4(feet+vec3(0.,1.+.57*rider,0.),1.)).xyz;
    float along=clamp(vViewPosition.z/max(.13,actor.z),0.,1.);
    vec2 gap=vViewPosition.xy-along*actor.xy;
    gap.y=max(0.,abs(gap.y)-along*(.56+.4*rider));
    float radius=.71*(1.-smoothstep(.51,2.05,vViewPosition.z))+max(.081*actor.z,.431+.54*rider)*along;
    float mask=1.-smoothstep(radius,radius+.122*max(.45,vViewPosition.z),length(gap));
    if(rank<mask*(1.-smoothstep(-.08,.22+.54*rider,vViewPosition.z-actor.z)))discard;
  }
`;

// The model and the shadow pass share the prevailing bend. A complementary
// screen-space mask transfers each tree from loose sprays to a small crown
// before it is a silhouette. No stand changes scale or moves between LODs.
function weather(material, kind, far, shared, depth = false) {
  const prev = material.onBeforeCompile,
    key = material.customProgramCacheKey();
  const spire = kind === 'column',
    rock = kind === 'granite' || spire,
    leaf = kind === 'fir' || kind === 'birch';
  material.customProgramCacheKey = () => key + '|wilds:' + kind + ':' + far;
  material.onBeforeCompile = function (shader, renderer) {
    prev.call(this, shader, renderer);
    const uniforms = shader.uniforms;
    uniforms.feet = shared.feet;
    uniforms.rider = shared.rider;
    uniforms.mirroring = shared.mirroring;
    uniforms.noiseMap = shared.noiseMap;
    uniforms.wildClock = shared.clock;
    uniforms.wildWind = shared.gust;
    const header =
      'uniform vec3 feet; uniform float wildClock,wildWind; uniform sampler2D noiseMap; varying vec4 wildTint; varying vec3 vWildPoint;\n';
    const variation =
      kind === 'birch' || kind === 'paper'
        ? `
      // Looser sprays at the margins depend on the exposure of the tree.
      float habit=sin(dot(root.xz,vec2(.367,-.271)));
      transformed.y+=.32*habit*position.x*min(1.,3.*health);
      transformed.x+=.075*habit*health*health;
    `
        : '';
    const sway = rock
      ? ''
      : `
      float health=max(position.y,0.);
      ${variation}
      float reach=health*health;
      float shape=.047*(1.+sin(.053*root.x+.083*root.z))+.07*smoothstep(99.,193.,root.y);
      float wave=sin(dot(root.xz,vec2(.36,-.086))-wildClock*1.91);
      float pull=reach*(shape${leaf ? '' : '+.007+.023*wildWind+(.007+.014*wildWind)*wave'});
      vec2 east=vec2(1.,-.24);
      transformed.xz+=pull*vec2(dot(east,instanceMatrix[0].xz),dot(east,instanceMatrix[2].xz))/max(.001,breadth);
    `;
    shader.vertexShader =
      header +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec3 root=instanceMatrix[3].xyz;
      float extent=instanceMatrix[1].y;
      float breadth=length(instanceMatrix[0].xz);
      ${sway}
      #include <project_vertex>
      float distanceToEye=distance(root.xz,feet.xz);
      float threshold=min(66.,54.+extent);
      float blend=smoothstep(threshold-15.,threshold,distanceToEye);
      float visible=${spire ? '1.-smoothstep(377.,457.,distanceToEye)' : far ? `blend*(1.-smoothstep(0.,85.,distanceToEye-${rock ? 'min(93.,22.+28.*breadth)' : '327.'}))` : '1.-blend'};
      if(visible<=.0)gl_Position=vec4(0.,0.,2.,1.);
      ${
        !depth
          ? `
      float winter=smoothstep(124.,168.,root.y+extent*position.y+7.*sin(dot(root.xz,vec2(.155,.41))));
      vec2 field=root.xz+vec2(-.93,.31)*wildClock;
      float cloud=texture2D(noiseMap,field*vec2(.000073,.00009)).r;
      float sun=.783+.218*smoothstep(.29,.647,cloud);
      wildTint=vec4(visible,winter,${rock ? 'normalize(normal/vec3(breadth,extent,breadth)).y' : 'position.y'},sun);
      vWildPoint=root+mat3(instanceMatrix)*position;
      `
          : 'wildTint=vec4(visible);'
      }
    `,
      );
    shader.fragmentShader =
      header +
      'uniform float rider,mirroring;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
      #include <clipping_planes_fragment>
      float rank=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
      if(${far ? 'rank>=wildTint.x' : 'rank<1.-wildTint.x'})discard;
      ${far || depth || rock ? '' : clearLens}
    `,
      );
    if (depth) return;
    const paint = spire
      ? granitePaint + basaltPaint
      : rock
        ? granitePaint
        : kind === 'paper'
          ? birchPaint
          : kind === 'fir'
            ? needlePaint
            : '';
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      ${paint}
      diffuseColor.rgb*=wildTint.w;
    `,
    );
  };
  return material;
}

function sapling() {
  const wood = brush();
  wood.limb([vec(0, -0.095, 0), vec(0, 0.115, 0), vec(0, 0.882, 0)], [0.023, 0.014, 0.002], 4, false);
  return wood.finish();
}

// Fallen leaves spiral through the crowns, tumble edge-on and drift in
// the same gust as the living leaves. Each tree recycles its own four.
function windfall(roots, shared) {
  const g = new T.BufferGeometry(),
    pts = [],
    index = [];
  for (let i = 0; i < 4; i++) {
    pts.push(-0.68, 0, i, -0.4, -0.51, i, 0.47, -0.355, i, 0.926, 0.17, i, -0.061, 0.446, i, -0.05, 0.028, i);
    for (let j = 0; j < 5; j++) index.push(6 * i + j, 6 * i + ((j + 1) % 5), 6 * i + 5);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  g.setIndex(index);
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { clock: shared.clock, wind: shared.gust, feet: shared.feet },
    vertexShader: `
      uniform float clock,wind; uniform vec3 feet;
      varying vec3 tint;
      void main(){
        vec3 root=instanceMatrix[3].xyz;
        float h=instanceMatrix[1].y;
        float seed=dot(root.xz,vec2(.526,.137))+position.z*2.38;
        float angle=clock*(1.6+.36*sin(seed))+seed;
        float f=fract(clock*(.121+.03*sin(seed))+.39*seed);
        float flight=sin(angle*1.91)*1.531;
        float dx=2.82*sin(angle*.877)*sin(f*3.14);
        float lift=sin(angle*1.81)*.173;
        vec3 p=root+vec3(.186*h*cos(seed)+.38*dx+(.62+2.06*wind)*f,
          mix(h*(.61+.062*sin(seed)),-1.52,f)+lift,
          .172*h*sin(seed)+.341*cos(angle*1.3)-.85*f);
        float near=1.-smoothstep(19.,32.,distance(root.xz,feet.xz));
        float size=.082*near*smoothstep(.012,.084,f)*(1.-smoothstep(.835,.974,f));
        vec2 leaf=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*vec2(position.x,position.y*cos(flight));
        vec4 v=modelViewMatrix*vec4(p,1.);
        v.xy+=leaf*size;
        gl_Position=projectionMatrix*v;
        tint=mix(vec3(.847,.26,.018),vec3(1.05,.817,.127),.58+.39*cos(flight+seed));
        tint*=.815+.192*sin(angle*3.07)+.19*position.x;
      }`,
    fragmentShader: `
      varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`,
  });
  const m = new T.InstancedMesh(g, mat, 1);
  m.name = 'Falling birch leaves';
  m.instanceMatrix = roots.instanceMatrix;
  m.frustumCulled = false;
  m.visible = false;
  return m;
}

// The terrain shader samples a one-metre rolling light map. Its origin
// stays on the global grid, so a cache refresh never slides a shadow.
function contacts(shared) {
  const data = new Uint8Array(512 * 512).fill(255);
  const tex = new T.DataTexture(data, 512, 512, T.RedFormat);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  const origin = new T.Vector2();
  shared.wildCover = { value: tex };
  shared.wildOrigin = { value: origin };
  function ellipse(x, z, r, a, stretch) {
    const inv = 1 / (r * r);
    for (let j = floor(z - stretch * r); j <= z + stretch * r; j++)
      for (let i = floor(x - stretch * r); i <= x + stretch * r; i++) {
        const u = i + 0.5 - x,
          v = j + 0.5 - z;
        const d = (u * u + v * v - (1 - 1 / (stretch * stretch)) * (0.883 * u - 0.466 * v) ** 2) * inv;
        if (d < 1) data[j * 512 + i] *= 1 - a * (1 - d) * (1 - d);
      }
  }
  return {
    reset(x, z) {
      origin.set(Math.round(x) - 256, Math.round(z) - 256);
      data.fill(255);
      tex.needsUpdate = true;
    },
    shade(o) {
      const x = o.x - origin.x,
        z = o.z - origin.y;
      const edge = max(abs(x - 256), abs(z - 256));
      if (edge > 233) return;
      const t = 1 - smooth(184, 233, edge);
      if (o.type === 'rock') {
        // A small stone disappears well before a tree. Fade its contact
        // inside the same range, leaving no dark spot on a distant slope.
        const cover = o.spire ? t : 1 - smooth(35, min(142, 69 + 33 * o.w), hypot(x - 256, z - 256));
        if (!cover) return;
        ellipse(x, z, 0.61 + 1.57 * o.r, 0.411 * cover, 1);
        ellipse(x + o.h * 0.32, z - o.h * 0.163, o.r + 0.42, 0.195 * cover, min(2.4, 1 + (0.31 * o.h) / o.r));
      } else {
        ellipse(x, z, 1.17 + o.w * 0.129, 0.316 * t, 1);
        ellipse(
          x + 0.318 * o.h,
          z - 0.153 * o.h,
          0.863 + o.w * (o.gold ? 0.347 : 0.195),
          0.277 * t,
          o.gold ? 1.32 : 1.86,
        );
      }
    },
  };
}

// Independent near and far buffers let us resample a small ring at walking
// speed. Each holds at most the number of seeds in the enclosing square.
// Crowns and their wood share a single GPU transform buffer.
const horizonRadius = 434;
function forestLayer(scene, shared, forms, far, cover) {
  const radius = far ? horizonRadius : 73;
  const stride = far ? 20 : 4;
  const capacity = perTile * (1 + Math.ceil((2 * radius) / wildSize)) ** 2;
  let timberVersion;
  let lastX = Infinity,
    lastZ = Infinity;
  const batches = [];
  function group(name, geometry, kind, mode, wood, woodKind) {
    const leaves = mode ? leafMaterial(mode, shared) : cel(new T.MeshLambertMaterial());
    if (far && mode) leaves.alphaTest = kind === 'birch' ? 0.272 : 0.39;
    const pieces = [];
    function part(g, mat, role, wind) {
      const m = new T.InstancedMesh(g, weather(mat, role, far, shared), capacity);
      m.name = (far ? 'Distant ' : '') + name + (wind ? ' crown' : '');
      if (!far) {
        m.castShadow = m.receiveShadow = true;
        const depth = wind
          ? treeDepth(mat, shared, wind)
          : new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
        m.customDepthMaterial = weather(depth, role, far, shared, true);
      } else m.layers.enable(1);
      m.count = 0;
      m.frustumCulled = false;
      m.visible = false;
      pieces.push(m);
      scene.add(m);
      return m;
    }
    const surface = part(geometry, leaves, kind, mode);
    surface.instanceMatrix.setUsage(T.DynamicDrawUsage);
    surface.instanceColor = new T.InstancedBufferAttribute(new Float32Array(capacity * 3), 3).setUsage(
      T.DynamicDrawUsage,
    );
    if (wood) {
      const m = cel(new T.MeshLambertMaterial({ vertexColors: true, map: forms.bark, side: T.DoubleSide }));
      const branch = part(wood, m, woodKind, false);
      branch.instanceMatrix = surface.instanceMatrix;
    }
    if (kind === 'birch' && !far) {
      const leaves = windfall(surface, shared);
      pieces.push(leaves);
      scene.add(leaves);
    }
    batches.push({ surface, pieces });
    return surface;
  }
  const pine = group(
    'Silver fir',
    fir(!far),
    'fir',
    far ? 'spruce' : 'needles',
    far ? sapling() : forms.trunk,
    'bark',
  );
  const gold = group(
    'Mountain birch',
    far ? forms.soft : forms.crown,
    'birch',
    'leaves',
    far ? forms.stem : forms.branches,
    'paper',
  );
  const stone = group('Granite', forms.stone, 'granite');
  const m = new T.Matrix4(),
    s = new T.Vector3(),
    c = new T.Color();
  function populate(x, z, height) {
    const version = shared.woods?.timber.version;
    if (timberVersion === version && (x - lastX) ** 2 + (z - lastZ) ** 2 < stride * stride) return;
    timberVersion = version;
    lastX = x;
    lastZ = z;
    if (far) cover.reset(x, z);
    for (const { surface } of batches) surface.count = 0;
    const right = floor((x + radius) / wildSize),
      bottom = floor((z + radius) / wildSize);
    for (let i = floor((x - radius) / wildSize); i <= right; i++) {
      for (let j = floor((z - radius) / wildSize); j <= bottom; j++) {
        if ((x - (i + 0.5) * wildSize) ** 2 + (z - (j + 0.5) * wildSize) ** 2 > (radius + 34) ** 2) continue;
        for (const o of wildTile(i, j, height)) {
          if (o.type === 'tree' && shared.woods?.timber.cut(o.x, o.z)) continue;
          if (far) cover.shade(o);
          if (o.spire) continue;
          const d2 = (x - o.x) ** 2 + (z - o.z) ** 2;
          if (d2 > radius * radius || (far && d2 < 19 * 19)) continue;
          const { tint: k, w, h } = o;
          let obj;
          if (o.type === 'rock') {
            if (far && d2 > min(213, 124 + 39 * w) ** 2) continue;
            obj = stone;
            s.set(w, h, w * (0.73 + 0.39 * k));
            c.setRGB(0.159 + 0.152 * k, 0.161 + 0.137 * k, 0.18 + 0.117 * k);
          } else if (o.gold) {
            obj = gold;
            s.set(w, h, w);
            c.setRGB(0.81 + 0.38 * k, 0.502 + 0.595 * k, 0.53 + 0.48 * k);
          } else {
            obj = pine;
            s.set(w, h, w);
            c.setRGB(0.637 + 0.45 * k, 0.732 + 0.31 * k, 0.804 + 0.202 * k);
          }
          // Skip models already hidden by the shader at the next refresh.
          if (!far && d2 > (58 + h) ** 2) continue;
          m.makeRotationY(o.yaw).scale(s).setPosition(o.x, o.y, o.z);
          obj.setColorAt(obj.count, c);
          obj.setMatrixAt(obj.count++, m);
        }
      }
    }
    for (const { surface, pieces } of batches) {
      const n = surface.count;
      for (const part of pieces) {
        part.count = n;
        part.visible = n > 0;
      }
      if (n)
        for (const a of [surface.instanceMatrix, surface.instanceColor]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, n * a.itemSize);
          a.needsUpdate = true;
        }
    }
  }
  // These are persistent instanced meshes. Warm the actual instancing,
  // vertex-colour and shadow variants, one per step, even when count is zero.
  populate.prepare = function* (gpu) {
    for (const { pieces } of batches) {
      for (const mesh of pieces) {
        gpu.compile(mesh);
        yield;
        if (!mesh.customDepthMaterial) continue;
        gpu.compileDepth(mesh);
        yield;
      }
    }
  };
  return populate;
}

// Use the same bounded deterministic cache as rendering and collisions.
export function* prepareWoods(x, z, height) {
  const radius = horizonRadius;
  for (let i = floor((x - radius) / wildSize); i <= floor((x + radius) / wildSize); i++)
    for (let j = floor((z - radius) / wildSize); j <= floor((z + radius) / wildSize); j++) {
      if ((x - (i + 0.5) * wildSize) ** 2 + (z - (j + 0.5) * wildSize) ** 2 > (radius + 34) ** 2) continue;
      wildTile(i, j, height);
      yield;
    }
}

export function wilds(scene, height, shared) {
  // Rehydrate exact roots directly from the procedural tile. This also
  // works when a save references a forest well outside the draw distance.
  shared.woods?.timber.wilderness((x, z, r, visit) => {
    for (let i = floor((x - r) / wildSize); i <= floor((x + r) / wildSize); i++)
      for (let j = floor((z - r) / wildSize); j <= floor((z + r) / wildSize); j++)
        for (const o of wildTile(i, j, height)) {
          if (o.type === 'tree') visit(o);
        }
  });
  const forms = birchForms();
  forms.bark = pineBark(shared).map;
  forms.trunk = pineTrunk()
    .scale(0.015, 1 / 2.06, 0.015)
    .translate(0, 0.315 / 2.06, 0);
  forms.stone = granite();
  const faces = cel(new T.MeshLambertMaterial({ vertexColors: true }));
  const tors = new T.InstancedMesh(columns(), weather(faces, 'column', false, shared), needles.length);
  tors.name = 'South Tor';
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  tors.customDepthMaterial = weather(depth, 'column', false, shared, true);
  tors.castShadow = tors.receiveShadow = true;
  const matrix = new T.Matrix4();
  needles.forEach(({ x, z, yaw, w, h }, j) => {
    matrix
      .makeRotationY(yaw)
      .scale(vec(w, h, w))
      .setPosition(x, height(x, z), z);
    tors.setMatrixAt(j, matrix);
  });
  scene.add(tors);
  const local = forestLayer(scene, shared, forms, false);
  const horizon = forestLayer(scene, shared, forms, true, contacts(shared));
  function update(x, z) {
    tors.visible = (x + 172) ** 2 + (z - 793) ** 2 < 523 ** 2;
    local(x, z, height);
    horizon(x, z, height);
  }
  update.prepare = function* (gpu) {
    yield* local.prepare(gpu);
    yield* horizon.prepare(gpu);
  };
  return update;
}
