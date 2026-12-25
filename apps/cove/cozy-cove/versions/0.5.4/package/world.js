import { group, post, ball, rock, batch, bank, box, random } from './shore.js';
import { areas, locations } from './journey.js';
import { forest, mine } from './woodlands.js';
import { beach, village } from './harbor.js';
import { pasture } from './pasture.js';

const builders = { mine, village, forest, beach, pasture };
const crossings = [
  [-10.93, 2, -4.86, 2],
  [4.84, 2, 10.88, 2],
  [-17, -7.56, -17, -2.52],
  [17, -7.56, 17, -2.52],
  [-10.85, -12, -6.12, -12],
  [6.12, -12, 10.88, -12],
  [0, -7.55, 0, -3.72],
];
const palette = {
  mine: [0x9981a3, 0x77577c, 0x604761, 0x7d7184],
  forest: [0x86b34e, 0x72a342, 0x74873c, 0x9a9071],
  pasture: [0xadd05e, 0x8ab644, 0x7c9642, 0xb9a078],
  village: [0xa4c162, 0x89ab4d, 0x8a903c, 0xaaa58f],
  beach: [0xffda8b, 0xfcc878, 0xe8a956, 0xeec784],
};
function shore(parent, key) {
  const [a, b, c, d] = palette[key],
    part = group(parent);
  const rand = random(131 * locations.indexOf(key) + 17),
    sand = key === 'beach';
  part.scale.set(6.9 / 6.4, 1, 5.2 / 4.45);
  bank(part, [
    [0, 0],
    [0.943, 0, a],
    [0.99, -0.1, b],
    [1.015, -0.29, c],
    [1.05, -0.66, d],
    [1.07, -0.84, d],
  ]);
  for (let i = 0; i < 108; i++) {
    const angle = i * 2.4,
      x = Math.cos(angle),
      z = Math.sin(angle);
    const scale = 0.23 + 0.34 * rand(),
      tint = rand() < 0.6 ? d : c;
    if (!sand || rand() > 0.69)
      rock(part, tint, 6.48 * x, -0.56, 4.56 * z, 1.22 * scale, 0.16 + scale * 0.59, scale).rotation.y =
        angle;
    if (rand() < 0.31) rock(part, d, 7.02 * x, -0.72, 4.95 * z, scale * 0.62, scale * 0.48, scale * 0.71);
  }
  for (let i = 0; i < 210; i++) {
    const angle = 2.4 * i,
      r = Math.sqrt(rand()) * 0.947,
      x = r * 6.33 * Math.cos(angle),
      z = r * 4.4 * Math.sin(angle);
    if (sand || key === 'mine')
      rock(part, rand() < 0.45 ? b : d, x, 0.005, z, 0.04 + rand() * 0.1, 0.013, 0.048);
    else {
      if (Math.abs(x) < 0.8 || Math.abs(z) < 0.68) continue;
      rock(
        part,
        rand() < 0.5 ? b : 0xb8d762,
        x,
        0.004,
        z,
        0.048 + rand() * 0.18,
        0.009,
        0.035 + rand() * 0.08,
      );
      if (r > 0.75) rock(part, 0x78a447, x, 0.075, z, 0.034, 0.13, 0.045).rotation.z = 0.6;
    }
  }
  batch(part);
}
function bridge(outside, x, z, u, v) {
  const g = group(outside, (x + u) / 2, 0, (z + v) / 2);
  g.rotation.y = Math.atan2(u - x, v - z);
  const len = Math.hypot(x - u, z - v);
  const count = Math.ceil(len / 0.32);
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count;
    box(
      g,
      [0xda9358, 0xd38a4a, 0xe7a968][i % 3],
      0,
      -0.041,
      f * len - len / 2,
      1.78,
      0.165,
      len / count - 0.014,
    );
    for (const side of [-1, 1]) post(g, 0x8e5b36, 0.673 * side, 0.046, f * len - len / 2, 0.052, 0.015);
  }
  for (const side of [-1, 1]) {
    box(g, 0x995036, 0.65 * side, -0.144, 0, 0.23, 0.22, len);
    for (let j = 0; j <= 4; j++) {
      const dz = (j / 4 - 0.5) * len;
      post(g, 0x915434, 0.887 * side, -0.18, dz, 0.183, 1.456);
      post(g, 0xefbc80, 0.887 * side, 0.55, dz, 0.209, 0.061);
      if (j < 4) {
        box(g, 0xb96a39, 0.887 * side, 0.37, dz + len / 8, 0.11, 0.13, len / 4);
        post(g, 0xf6bf77, 0.887 * side, 0.24, dz, 0.2, 0.093);
      }
      if (j === 0 || j === 4) {
        post(g, 0x593729, 0.887 * side, 0.67, dz, 0.14, 0.22);
        ball(g, 0xffdb68, 0.887 * side, 0.85, dz, 0.128, 0.165, 0.128);
        post(g, 0xa14726, 0.887 * side, 1.01, dz, 0.245, 0.052);
      }
    }
  }
  batch(g);
}

export function nearest(x, z) {
  return z < -5
    ? x < -8.5
      ? 'mine'
      : x > 8.5
        ? 'village'
        : 'pasture'
    : x < -8.5
      ? 'forest'
      : x > 8.5
        ? 'beach'
        : 'farm';
}
export function paths(blocks) {
  function usable(x, z) {
    if (x < -23.6 || x > 23.6 || z < -16.9 || z > 6.8) return false;
    if (z > 3.55 && Math.abs(x) < 0.56 && z < 6.12) return true;
    if (
      crossings.some(([a, b, c, d]) => x >= a - 0.69 && x <= c + 0.69 && z >= b - 0.69 && z <= d + 0.69)
    )
      return true;
    const key = nearest(x, z);
    if (key === 'farm') {
      if ((x / 5.84) ** 2 + (z / 4.03) ** 2 > 1) return false;
      if (x < -0.49 && x > -4.54 && z < 0.46 && z > -3.24) return false;
      if (x > 0.43 && x < 4.57 && z > -0.89 && z < 1.84) return false;
      if (x > 4.55 && z > -0.98 && z < 1.54) return false;
      if ((x > 2.63 && z < -1.47) || (x < -4.23 && z < 0.93) || (x > 0.61 && z < -2.04)) return false;
      return true;
    }
    const a = areas[key];
    x -= a.x;
    z -= a.z;
    return (
      (x / 6.34) ** 2 + (z / 4.81) ** 2 <= 1 &&
      !blocks[key].some(([u, v, r]) => (u - x) ** 2 + (v - z) ** 2 < r * r)
    );
  }
  // A static grid makes long, cross-island paths cheap even in narrow browser panels.
  const w = 250,
    h = 134,
    scale = 5;
  const index = (x, z) => Math.round((z + 18) * scale) * w + Math.round((x + 25) * scale);
  const X = (i) => (i % w) / scale - 25,
    Z = (i) => Math.floor(i / w) / scale - 18;
  const clear = Uint8Array.from({ length: w * h }, (_, i) => Number(usable(X(i), Z(i))));
  const queue = new Int32Array(w * h),
    prev = new Int32Array(w * h);
  function route(start, x, z) {
    if (!usable(x, z)) return [];
    const from = index(start.x, start.z),
      to = index(x, z);
    prev.fill(-1);
    prev[from] = from;
    queue[0] = from;
    let count = 1;
    const directions = [-1, 1, w, -w, 1 + w, 1 - w, -1 + w, -1 - w];
    for (let i = 0; i < count; i++) {
      const at = queue[i];
      if (at === to || (!clear[to] && Math.hypot(X(at) - x, Z(at) - z) < 0.25)) {
        const steps = [{ x, z }];
        for (let k = at; k !== from; k = prev[k]) steps.push({ x: X(k), z: Z(k) });
        return steps.reverse();
      }
      for (const dir of directions) {
        const next = at + dir;
        if (!clear[next] || prev[next] !== -1) continue;
        prev[next] = at;
        queue[count++] = next;
      }
    }
    return [];
  }
  return { usable, route };
}

export function world(parent) {
  const spots = new Map(),
    blocks = {},
    regions = {};
  for (const [key, build] of Object.entries(builders)) {
    const { x, z } = areas[key],
      isle = group(parent, x, 0, z);
    shore(isle, key);
    const model = build();
    regions[key] = model;
    isle.add(model.root);
    blocks[key] = [...model.blocks];
    for (const node of model.nodes) {
      const radius = node.radius ?? (node.id === 'cave' ? 0.94 : 0.51);
      blocks[key].push([node.x, node.z, radius]);
      spots.set(node.id, { ...node, radius, area: key, x: node.x + x, z: node.z + z });
    }
  }
  for (const cross of crossings) bridge(parent, ...cross);
  const { route, usable } = paths(blocks);
  for (const n of spots.values()) {
    // Prefer interacting from the front of tall props, with a free neighbour as fallback.
    outer: for (const extra of [0.32, 0.52, 0.76, 1.1]) {
      for (const i of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]) {
        const u = n.x + (n.radius + extra) * Math.sin((i * Math.PI) / 6),
          v = n.z + (n.radius + extra) * Math.cos((i * Math.PI) / 6);
        if (usable(u, v) && route({ x: 0, z: 1.7 }, u, v).length) {
          n.stand = [u, v];
          break outer;
        }
      }
    }
  }
  function sync(state) {
    for (const n of spots.values()) {
      const done = state.trip.gathered.includes(n.id);
      if (n.spent) {
        n.object.visible = !done;
        n.spent.visible = done;
      }
    }
    regions.village.beacon.visible = state.trip.stage >= 3;
  }
  function animate(t) {
    regions.pasture.spin.rotation.z = t * 0.52;
    if (regions.forest.spin) regions.forest.spin.rotation.z = -t * 0.66;
  }
  return { spots, sync, route, usable, animate };
}
