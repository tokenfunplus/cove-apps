import { lakeOffset, westTowerX } from './wonders.js';
import { T, group, buildLandmark } from './wonder-art.js';
import { release } from './regions.js';
import { smooth } from './valley.js';
import { glacierShip } from './icebound.js';
import { drowned, turtleIsle } from './old-vik.js';
import { rising, hanging, weightless, crossingIce } from './cloud-river.js';
import { snowGarden, ribs, miners, feast, chapel, watcher } from './high-curiosities.js';
import { pilots, crab, dragon } from './stone-beasts.js';

export function wonderScenes(scene, map, height, shared, colliders, gpu) {
  // Varying the point-light count invalidates every lit shader, including the
  // trees and the player. Keep a stable light slot even when the mine unloads.
  const mineLight = new T.PointLight(0x50dcff, 0, 32);
  scene.add(mineLight);
  const places = [
    [westTowerX, -12, -134, 185, drowned],
    [lakeOffset + 143, 0, -118, 228, turtleIsle],
    [65, 146, -1140, 506, glacierShip],
    [530, 398, -1922, 695, rising],
    [280, 302, -1924, 563, hanging],
    [895, 128, -2010, 472, weightless],
    [0, 0, 0, 750, crossingIce, 1260, -3210],
    [172, 135, -1754, 456, ribs],
    [lakeOffset + 370, 212, -192, 260, snowGarden],
    [-61, 74, -1174, 411, (g) => miners(g, map, mineLight)],
    [840, 288, -2283, 490, feast],
    [-890, 165, 1280, 536, chapel],
    [1008, 246, -2640, 655, watcher],
    [973, 238, -2300, 485, crab],
    [0, 0, 0, 650, pilots, 475, -2267],
    [0, 0, 0, 946, dragon, -215, -1558],
  ].map(([x, y, z, r, build, a = x, b = z]) => ({ g: group(scene, x, y, z), r, build, a, b }));
  for (const s of [-1, 1]) {
    for (let i = -1; i < 2; i++) colliders.box(172 + 15 * s, -1754 + 21 * i, 5.7, 4.9, 0, 11, 'house');
    colliders.box(475 + s * 63, -2274, 19, 18, 0, 105, 'rock');
    colliders.box(-890 + 5.3 * s, 1280, 1, 6.2, 0, 10, 'house');
    colliders.box(-890 + 4.1 * s, 1286.8, 2.2, 0.4, 0, 10, 'house');
    for (const j of [-1, 1]) colliders.box(840 + 23 * s, -2283 + 22 * j, 6, 6, 0, 36, 'rock');
  }
  for (const s of [-1, 1]) colliders.box(65 + s * 58, -1140, 9, 68, 0, 74, 'rock');
  colliders.box(65, -1201, 51, 9, 0, 78, 'rock');
  colliders.box(-890, 1273, 6.1, 0.28, 0, 10, 'house');
  colliders.box(1008, -2678, 43, 20, 0, 67, 'rock');
  // Match the tapered jaw and the raised knuckles on the west side.
  for (const [u, v, w, d, h] of [
    [-215, -1598, 31, 27, 41],
    [-198, -1571, 15, 10, 21],
    [-190, -1559, 11, 8, 19],
    [-186, -1552, 7, 5, 13],
  ]) {
    colliders.box(u, v, w, d, 0.59, h, 'rock');
  }
  colliders.box(-256, -1578, 18, 16, 0.59, 21, 'rock');
  colliders.box(-248, -1557, 13, 8, 0.4, 9, 'rock');
  for (let k = 0; k < 4; k++) {
    const a = (k - 1.5) * 6.05;
    colliders.box(-243 + a, -1549.6 - Math.abs(a) * 0.37, 2.43, 5, 0.46, 7, 'rock');
  }
  function distance(o, x, z) {
    const dx = o.build === dragon ? Math.max(0, x + 215, -2211 - x) : x - o.a;
    return Math.hypot(dx, z - o.b);
  }
  function advance(o) {
    if (o.frame) return false;
    o.task ??= buildLandmark(
      () => o.build === hanging ? hanging(o.g, shared) : o.build(o.g, map, height),
      gpu,
    );
    const result = o.task.next();
    if (!result.done) return true;
    o.task = null;
    o.frame = result.value;
    gpu?.compile(o.g);
    return false;
  }
  function discard(o) {
    o.task?.return();
    o.task = o.frame = null;
    for (const child of [...o.g.children]) release(child);
  }
  const previews = new Set();
  function draw(p, gust) {
    previews.clear();
    mineLight.intensity = 0;
    const dusk = Math.max(
      smooth(202, 62, Math.hypot(p.x - 1008, p.z + 2640)),
      smooth(-2840, -3160, p.z) *
        smooth(0.15, 0.85, Math.sin(p.time * 0.072 + 0.33)) *
        smooth(852, 307, Math.abs(p.x - 675)),
    );
    shared.night.value = dusk;
    shared.halo.value =
      smooth(-760, -960, p.z) * smooth(-1650, -1380, p.z) * smooth(-0.5, 0.68, Math.cos(p.time * 0.096));
    shared.split.value = p.split;
    const until = performance.now() + 1.2;
    for (const o of places) {
      const d = distance(o, p.x, p.z);
      o.g.visible = d < o.r && (o.build !== drowned || p.split > 0);
      if (!o.g.visible) {
        if (o.task && d > o.r + 220) discard(o);
        if (!o.frame && d <= o.r + 125 && performance.now() < until) advance(o);
        continue;
      }
      // A restored save or immediate jump must never display a partial mesh.
      while (advance(o)) {}
      o.frame(p, gust, dusk);
    }
    return dusk;
  }
  draw.prepare = function* (x, z) {
    for (const o of places) {
      if (o.frame || distance(o, x, z) > o.r + 12) continue;
      if (!o.task) previews.add(o);
      while (advance(o)) yield;
      yield;
    }
  };
  draw.cancel = () => {
    for (const o of previews) discard(o);
    previews.clear();
  };
  return draw;
}
