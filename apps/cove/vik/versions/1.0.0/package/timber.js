import { waterline } from './hinterland.js';

// Both of these birches overlook a short crossing to the sides of the jetty.
export const shoreBirches = [
  [36.5, -64.7, 8.4],
  [26, -76, 9],
];
const { cos, sin, hypot, atan2, abs, floor, min, max } = Math;
const reach = 2.65;
export const timberLimit = 96;
const key = (x, z) => x + ',' + z;
const cell = (x, z) => key(floor(x / 8), floor(z / 8));

// A falling stem pivots around the cut. Find the first supporting point on
// its arc, including high ground between its ends and the surface of water.
function settle(tree, yaw, height) {
  const { x, z, h, birch = !!tree.gold } = tree;
  const dx = sin(yaw),
    dz = -cos(yaw);
  const radius = min(0.47, 0.17 + h * (birch ? 0.025 : 0.018));
  const length = 0.897 * h;
  const y = height(x, z) + radius + 0.04;
  let slope = -1.5;
  for (let i = 3; i <= 40; i++) {
    const t = i * 0.025;
    const d = length * t;
    const a = x + dx * d,
      b = z + dz * d;
    const rest = max(height(a, b) + radius * (0.91 - 0.28 * t), waterline(a, b) + radius * 0.14);
    const rise = rest - y;
    if (d * d + max(0, rise) ** 2 <= length * length + 0.001) slope = max(slope, rise / d);
  }
  slope = min(1.25, slope);
  const span = length / hypot(1, slope);
  const impact = 0.65 + Math.sqrt(h) * 0.132;
  return { x, z, h, birch, dx, dz, yaw, y, slope, span, length, radius, impact, age: 0 };
}

export function createTimber() {
  const patches = new Map();
  const logs = new Map();
  let outside,
    preload,
    ground,
    version = 0;
  function plant(x, z, h, birch = false) {
    const id = cell(x, z);
    if (!patches.has(id)) patches.set(id, []);
    patches.get(id).push({ x, z, h, birch });
  }
  for (const [x, z, h] of shoreBirches) plant(x, z, h, true);

  function find(x, z, radius, live) {
    let found;
    let best = radius * radius;
    const visit = (o) => {
      const d = (x - o.x) ** 2 + (z - o.z) ** 2;
      if (d <= best && (!live || !cut(o.x, o.z))) {
        found = o;
        best = d;
      }
    };
    for (let i = floor((x - radius) / 8); i <= floor((x + radius) / 8); i++)
      for (let j = floor((z - radius) / 8); j <= floor((z + radius) / 8); j++) {
        const patch = patches.get(key(i, j));
        if (patch) for (const o of patch) visit(o);
      }
    if (outside && hypot(x, z + 70) > 334) outside(x, z, radius, visit);
    return found;
  }
  function cut(x, z) {
    return logs.size > 0 && logs.has(key(x, z));
  }
  function near(p) {
    if (p.inVault || p.island || p.onLake || p.mounted || !p.grounded || p.wild?.rider) return;
    return find(p.x, p.z, reach, true);
  }
  function restore(p, data, height) {
    ground = height;
    if (logs.size) version++;
    logs.clear();
    p.logs = [];
    if (!Array.isArray(data)) return;
    for (const entry of data.slice(-timberLimit)) {
      if (!Array.isArray(entry) || entry.length !== 3 || !entry.every(Number.isFinite)) continue;
      const [x, z, yaw] = entry;
      if (abs(x) > 1e7 || abs(z) > 1e7 || abs(yaw) > Math.PI || cut(x, z)) continue;
      preload?.(x, z);
      const tree = find(x, z, 0, false);
      if (!tree) continue;
      const o = settle(tree, yaw, height);
      o.age = o.impact + 2;
      logs.set(key(x, z), o);
      p.logs.push(entry.slice());
    }
    if (logs.size) version++;
  }
  function preview(p, height = ground) {
    const tree = near(p);
    if (!tree || !height) return;
    return settle(tree, atan2(tree.x - p.x, p.z - tree.z), height);
  }
  function chop(p, height) {
    const log = preview(p, height);
    if (!log) return false;
    const { x, z, yaw } = log;
    if (logs.size >= timberLimit) {
      // Regrow the most distant tree so a bridge underfoot cannot vanish.
      let far = 0,
        index = 0;
      p.logs.forEach(([a, b], i) => {
        const d = (a - p.x) ** 2 + (b - p.z) ** 2;
        if (d > far) {
          far = d;
          index = i;
        }
      });
      logs.delete(key(...p.logs[index]));
      p.logs = p.logs.filter((_, i) => i !== index);
    }
    logs.set(key(x, z), log);
    p.logs = [...(p.logs || []), [x, z, yaw]];
    version++;
    return true;
  }
  function tick(p, dt) {
    for (const o of logs.values()) if (o.age < o.impact + 2) o.age += dt;
  }
  function surface(p, x, z) {
    if (!logs.size || p.inVault || p.island) return -Infinity;
    let top = -Infinity;
    for (const o of logs.values()) {
      const a = x - o.x,
        b = z - o.z;
      if (abs(a) > o.span + 1 || abs(b) > o.span + 1 || o.age < o.impact) continue;
      const d = a * o.dx + b * o.dz;
      if (d < -o.radius || d > o.span + 0.24) continue;
      const r = o.radius * (1 - (0.31 * max(0, d)) / o.span);
      // The extra half-step is the footprint, not an invisible second trunk.
      const across = abs(a * o.dz - b * o.dx);
      if (across > r + 0.36) continue;
      const rise = r * (1 - 0.41 * min(1, across / r) ** 2);
      top = max(top, o.y + o.slope * max(0, d) + rise);
    }
    return top;
  }
  return {
    plant,
    cut,
    near,
    chop,
    preview,
    restore,
    tick,
    surface,
    remote(load) {
      preload = load;
    },
    wilderness(get) {
      outside = get;
    },
    get version() {
      return version;
    },
    get stems() {
      return logs.values();
    },
  };
}
