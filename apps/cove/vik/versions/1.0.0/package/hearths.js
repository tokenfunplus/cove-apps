import { huts } from './valley.js';
import { posts } from './wander.js';

const { cos, sin } = Math;
function porch(i, side = 0) {
  const [x, z, yaw, s] = huts[i];
  const u = (i % 3 === 2 ? -1.11 : 0.84) * s + side,
    v = 3.86 * s + 0.46;
  return { x: x + cos(yaw) * u + sin(yaw) * v, z: z - sin(yaw) * u + cos(yaw) * v, yaw };
}
function north(x, z, yaw, d) {
  return { x: x + sin(yaw) * (d + 0.81), z: z + cos(yaw) * (d + 0.81), yaw };
}
// The tent opens onto the path. The dry doorstep lies just beneath the fly.
function camp({ path: [[x, z]], a }, i) {
  // Face the meadow path and turn the two wooded camps clear of the pines.
  const yaw = (([16, 20, 5][i] ?? 0) * Math.PI) / 16 - a,
    d = i === 1 ? 5.7 : 4.8;
  return { x: x - sin(yaw) * d, z: z - cos(yaw) * d, yaw, tent: true };
}
export const hearths = [
  porch(0, 0.64),
  porch(0, -0.64),
  { x: 22, z: -64, yaw: 2.0, tent: true },
  porch(3),
  porch(5),
  porch(4),
  porch(1),
  north(607, -1757, -0.074, 4.213),
  north(634, -1756, -0.222, 4.087),
  ...posts.map(camp),
];

// The shortest way home is usually a straight line. In the village a fence,
// a wall or the lake can be in the way. Search just that short leg, then
// remove the grid corners wherever the entire walking segment is clear.
export function footpath(start, end, clear) {
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function clearLine(a, b) {
    const steps = Math.ceil(distance(a, b) / 0.143);
    for (let i = 1; i <= steps; i++)
      if (!clear(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps)) return false;
    return true;
  }
  if (clearLine(start, end)) return [end];
  const open = [],
    cost = new Map();
  function add(u, v, d, parent) {
    const key = u * 512 + v;
    if (cost.has(key) && cost.get(key) <= d) return;
    const x = start.x + u * 0.67,
      z = start.z + v * 0.67;
    if (parent && !clear(x, z)) return;
    const f = d + Math.hypot(x - end.x, z - end.z) * 1.08;
    let lo = 0,
      hi = open.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (open[mid].f > f) lo = mid + 1;
      else hi = mid;
    }
    open.splice(lo, 0, { x, z, u, v, d, parent, f, key });
    cost.set(key, d);
  }
  add(0, 0, 0, null);
  for (let budget = 1980; open.length && budget > 0; budget--) {
    const a = open.pop();
    if (a.d > cost.get(a.key)) continue;
    if (distance(a, end) < 1.7 && clearLine(a, end)) {
      const path = [end];
      for (let b = a; b.parent; b = b.parent) if (!clearLine(b.parent, path[0])) path.unshift(b);
      return path;
    }
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        if (!i && !j) continue;
        if (i && j && !clear(a.x + i * 0.335, a.z + j * 0.335)) continue;
        add(a.u + i, a.v + j, a.d + 0.67 * (i && j ? Math.SQRT2 : 1), a);
      }
  }
  return [];
}
