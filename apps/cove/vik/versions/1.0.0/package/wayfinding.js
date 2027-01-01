import {discoveries} from './frontier.js';
import {sanctums} from './sanctums.js';
import { outside } from './vault.js';
import { paths, coast } from './peninsula.js';
import { jetty, trailDistance, clamp } from './valley.js';
import { waterline, northTracks } from './hinterland.js';
import { approaches, ascent } from './highlands.js';

const { hypot, abs, min, round } = Math;

// A spur for riding back to a discovered cave. Keep it off the printed atlas.
const travelRoutes = [
  ...approaches,
  [...approaches[0], [sanctums.falls.x, sanctums.falls.z]],
  [...approaches[1], [sanctums.wood.x, sanctums.wood.z]],
  [...ascent.slice(0, 17), [outside.x, outside.z]],
];
const northernRoutes = travelRoutes.concat(
  northTracks.map((path) => [...ascent.slice(0, -1), ...path.slice(1)]),
  paths.map((path) => [...ascent, ...path.slice(1)]),
  // A dry corridor round the outer inlet for rejoining the pass from the far north.
  [[...ascent, [755, -1500], [754, -2110], [753, -2600], [780, -2860], [855, -2970], [970, -3100], [1040, -3320], [1360, -3320], [1950, -3120]]],
);
// Extend the physical trail beyond the north gorge only for visitors
// who have already learned about one of the two far landmarks.
const lip = [
  ...northernRoutes[travelRoutes.length + northTracks.length - 1].slice(0, -3),
  [451, -2042],
  [469, -2147],
  [466, -2210],
  [454, -2290],
  [460, -2364],
  [461, -2504],
];
const farRoutes = [
  ...northernRoutes,
  lip,
  [...lip.slice(0, -1), [369, -2460], [291, -2531], [302, -2604], [307, -2646]],
];
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z);
const point = ([x, z]) => ({ x, z });

// Project onto the nearest segment so rejoining a trail halfway up the
// mountain doesn't send the rider all the way back to the valley.
function nearest(start, paths) {
  let best = { d: Infinity };
  for (const path of paths)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        dx = path[i][0] - x,
        dz = path[i][1] - z;
      const k = clamp(((start.x - x) * dx + (start.z - z) * dz) / (dx * dx + dz * dz));
      const join = { x: x + k * dx, z: z + k * dz };
      const d = distance(start, join);
      if (d < best.d) best = { d, path, i, join };
    }
  return best;
}

function trailPlan(start, destination) {
  const [, x, z] = destination,
    goal = { x, z };
  const inNorth =
    z < -1350 ||
    coast(start.x, start.z) > 0 ||
    (start.z < -1350 && start.x > 700) ||
    (start.z < -1330 && start.x > 100 && start.x < 780);
  // The eastern watershed lies beyond the ends of the old mountain
  // tracks. Rejoining those tracks on every leg sends riders back west.
  if(discoveries.includes(destination)) return [goal];
  const routes = z < -2350 || start.z < -2350 ? farRoutes : inNorth ? northernRoutes : travelRoutes;
  const outward = routes.find((path) => path.at(-1)[0] === x && path.at(-1)[1] === z);
  const inValley = hypot(start.x, start.z + 70) < 218 && abs(start.x) < 160;
  const route = [];
  let enter = 0;
  if (!inValley) {
    const near = nearest(start, routes);
    if (near.d >= distance(start, goal)) return [goal];
    let leave = 0;
    if (outward) {
      const direct = nearest(start, [outward]);
      if (direct.d <= near.d + 24 || direct.d < 80) {
        return [direct.join, ...outward.slice(direct.i).map(point)];
      }
      // The falls, hut and summit share part of the north trail.
      while (enter < near.i && enter < outward.length && near.path[enter] === outward[enter]) enter++;
      leave = Math.max(0, enter - 1);
    }
    route.push(near.join, ...near.path.slice(leave, near.i).reverse().map(point));
  }
  if (outward) route.push(...outward.slice(enter).map(point));
  else route.push(goal);
  return route;
}

// Use the known mountain tracks for long rides. In open country only plan
// the next leg in detail. The map can still show the rest of the journey.
export function findRide(start, destination, height, objects) {
  const plan = trailPlan(start, destination);
  // Ride through the bend before turning toward the gangway. Stopping
  // within the usual six metres leaves the rider beneath the fisher's tent.
  const dock = destination[0] === 'The Belfry';
  const shore = { x: jetty.start - 1, z: jetty.z };
  if (dock) plan.push(shore);
  const route = [];
  let from = start;
  // The two-metre path grid straddles the centre of the pier. Steer
  // straight off the planks before cutting a corner toward the road.
  if (start.x >= jetty.start && start.x <= jetty.end && abs(start.z - jetty.z) <= jetty.width / 2) {
    route.push(shore);
    from = shore;
  }
  for (let i = 0; i < plan.length; i++) {
    const end = plan[i],
      last = i === plan.length - 1;
    const d = distance(from, end);
    if (!last && d < 5) continue;
    const split = d > 410;
    const goal = split
      ? { x: from.x + ((end.x - from.x) * 210) / d, z: from.z + ((end.z - from.z) * 210) / d }
      : end;
    const approach = dock && i >= plan.length - 2;
    const stop = split ? 10 : approach ? 1.5 : last ? min(destination[3] * 0.7, 6) : 3.5;
    const segment = localRide(from, goal, stop, height, objects);
    if (!segment) return null;
    route.push(...segment);
    if (split) {
      route.push({ ...end, replan: true }, ...plan.slice(i + 1));
      break;
    }
    from = route.at(-1);
  }
  return route;
}

// Grid cells only exist while finding a short connection. Use the same
// terrain and obstacles as manual riding, including the jetty and fences.
function localRide(start, { x: gx, z: gz }, stop, height, objects) {
  const stride = 2;
  const weight = hypot(start.x, start.z + 70) > 275 ? 2.05 : 1.28;
  const cells = new Map(),
    open = [];
  function offer(node) {
    let i = open.length;
    while (i) {
      const parent = (i - 1) >> 1;
      if (open[parent].score <= node.score) break;
      open[i] = open[parent];
      i = parent;
    }
    open[i] = node;
  }
  function pop() {
    const first = open[0],
      tail = open.pop();
    if (open.length) {
      let i = 0;
      while (2 * i + 1 < open.length) {
        let child = 2 * i + 1;
        if (child + 1 < open.length && open[child + 1].score < open[child].score) child++;
        if (open[child].score >= tail.score) break;
        open[i] = open[child];
        i = child;
      }
      open[i] = tail;
    }
    return first;
  }
  const clear = (x, z, pad = 0.94) => height(x, z) > waterline(x, z) + 0.02 && objects.clear(x, z, pad);
  function cell(ix, iz) {
    const key = ix + ',' + iz;
    if (cells.has(key)) return cells.get(key);
    const x = ix * stride,
      z = iz * stride;
    const item = clear(x, z)
      ? {
          ix,
          iz,
          x,
          z,
          y: height(x, z),
          cost: Infinity,
          road: trailDistance(x, z),
          d: hypot(x - gx, z - gz),
        }
      : null;
    cells.set(key, item);
    return item;
  }
  function line(a, b, spacing = 0.54, pad = 0.87) {
    const steps = Math.ceil(hypot(b.x - a.x, b.z - a.z) / spacing);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (!clear(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, pad)) return false;
    }
    return true;
  }
  function visit(a, b, first = false) {
    if (!b || b.closed) return;
    const len = hypot(b.x - a.x, b.z - a.z),
      rise = abs(b.y - a.y);
    const cost = a.cost + len * (1 + 0.11 * min(4, b.road)) + rise * 0.9;
    if (cost >= b.cost || !line(a, b, first ? 0.39 : 1.3, first ? 0.64 : 0.87)) return;
    b.cost = cost;
    b.from = a;
    offer({ cell: b, score: cost + weight * b.d });
  }
  const from = { x: start.x, z: start.z, y: height(start.x, start.z), cost: 0 };
  const ix = round(start.x / stride),
    iz = round(start.z / stride);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) visit(from, cell(ix + i, iz + j), true);
  while (open.length && cells.size < 32000) {
    const a = pop().cell;
    if (a.closed) continue;
    a.closed = true;
    if (a.d < stop) {
      const path = [];
      for (let n = a; n !== from; n = n.from) path.push(n);
      path.reverse();
      // A few long, visible arcs keep the rider out of grid-shaped zigzags.
      const points = [];
      let anchor = from;
      for (let i = 0; i < path.length;) {
        let j = min(i + 6, path.length - 1);
        while (j > i && !line(anchor, path[j])) j--;
        anchor = path[j];
        points.push({ x: anchor.x, z: anchor.z });
        i = j + 1;
      }
      return points;
    }
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        if (i || j) visit(a, cell(a.ix + i, a.iz + j));
      }
  }
  return null;
}
