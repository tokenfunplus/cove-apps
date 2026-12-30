import { tickRate } from './engine.js';

// Keep the last two simulation samples outside the match and its save data.
// All renderers, picking and camera tracking read the same point between them.
export function createMovementView() {
  const samples = new WeakMap();
  let previousTime = -Infinity;
  let blend = 1;

  function capture(g) {
    previousTime = g.time;
    for (const e of g.entities) {
      if (!e.speed || e.hp <= 0) continue;
      let p = samples.get(e);
      if (!p) {
        p = { x: e.x, z: e.z };
        samples.set(e, p);
      }
      p.fromX = e.x;
      p.fromZ = e.z;
    }
  }

  function present(g) {
    const adjacent = Math.abs(g.time - previousTime - 1 / tickRate) < 1e-7;
    blend = adjacent && g.winner === null && !g.story?.dialog ? (g.remainder ?? 0) : 1;
    return g.time - (1 - blend) / tickRate;
  }

  function position(e) {
    if (!e.speed || blend === 1) return e;
    const p = samples.get(e);
    if (!p) return e;
    const dx = e.x - p.fromX;
    const dz = e.z - p.fromZ;
    // Blinks, map transitions and other discontinuities must snap immediately.
    if (dx * dx + dz * dz > 1) return e;
    p.x = p.fromX + dx * blend;
    p.z = p.fromZ + dz * blend;
    return p;
  }

  return { capture, present, position };
}
