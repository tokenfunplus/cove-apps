import { hasLoft } from './cabin-layout.js';
import { stairs } from './cabin-stairs.js';

// A house has only a few dozen corners. Join visible pairs once per
// journey, allowing for the resident's shoulders, and reuse the shortest
// walk every day. The final step can land on a chair or on the bed.
function path(plan, start, end) {
  const boxes = plan
    .filter((item) => item !== start && item !== end)
    .map((item) => ({
      left: item.x - item.w / 2 - 0.211,
      right: item.x + item.w / 2 + 0.211,
      back: item.z - item.d / 2 - 0.211,
      front: item.z + item.d / 2 + 0.211,
    }));
  const points = [start, end];
  for (const box of boxes) {
    for (const x of [box.left - 0.01, box.right + 0.01]) {
      for (const z of [box.back - 0.01, box.front + 0.01]) {
        if (Math.abs(x) > 4.76 || Math.abs(z) > 3.62) continue;
        if (!boxes.some((b) => x > b.left && x < b.right && z > b.back && z < b.front)) points.push({ x, z });
      }
    }
  }
  const distance = points.map(() => Infinity);
  distance[0] = 0;
  const previous = [],
    done = new Set();
  for (;;) {
    let best;
    for (let i = 0; i < points.length; i++) {
      if (!done.has(i) && distance[i] < (distance[best] ?? Infinity)) best = i;
    }
    if (best === 1 || best == null) break;
    done.add(best);
    const from = points[best];
    for (let i = 1; i < points.length; i++) {
      if (done.has(i)) continue;
      const dx = points[i].x - from.x,
        dz = points[i].z - from.z;
      const cost = distance[best] + Math.hypot(dx, dz);
      if (cost >= distance[i]) continue;
      const blocked = boxes.some((b) => {
        const x1 = (b.left - from.x) / (dx || 1e-9),
          x2 = (b.right - from.x) / (dx || 1e-9);
        const z1 = (b.back - from.z) / (dz || 1e-9),
          z2 = (b.front - from.z) / (dz || 1e-9);
        return (
          Math.max(0, Math.min(x1, x2), Math.min(z1, z2)) < Math.min(1, Math.max(x1, x2), Math.max(z1, z2))
        );
      });
      if (!blocked) {
        previous[i] = best;
        distance[i] = cost;
      }
    }
  }
  const result = [];
  for (let i = 1; i != null; i = previous[i]) result.push(points[i]);
  return result.reverse();
}

const routes = new Map();
export function householdPaths(house, furniture) {
  if (routes.has(house.id)) return routes.get(house.id);
  const { sign, stove, counter, table, seats, beds, obstacles } = furniture;
  const solids = [table, ...seats, stove, ...beds, ...obstacles];
  if (counter) solids.push(counter);
  if (hasLoft(house)) {
    const { start, rail } = stairs;
    solids.push({ x: start + 2.2, z: rail + 1.1, w: 4.4, d: 2.2 });
  }
  const fireside = { x: stove.x, z: stove.z + 0.98, yaw: 0 };
  const desk = counter && { x: counter.x, z: counter.z - 0.88, yaw: Math.PI };
  const result = house.people.map((person, slot) => {
    const door = { x: (slot ? 0.36 : -0.36) * sign, z: 3.55 };
    const seat = seats[slot],
      bed = beds[slot];
    const fromStove = path(solids, fireside, seat);
    return {
      door,
      fireside,
      desk,
      toBed: path(solids, person.local ? door : desk || seat, bed),
      toStove: path(solids, door, fireside),
      toSeat: path(solids, door, seat),
      fromStove,
      fromSeat: [...fromStove].reverse(),
    };
  });
  routes.set(house.id, result);
  return result;
}
