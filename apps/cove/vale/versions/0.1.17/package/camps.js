import { camps, mapId } from './map.js';

export const campDelay = (tier, g) => Math.round(45 * (tier + 1) * (g?.omen === 'hunt' ? 0.7 : 1));

export function campLoot(tier, clears = 0) {
  if (clears) return { gold: 20 * tier, wood: 10 * tier, relic: null };
  return { gold: 50 * tier, wood: 25 * tier, relic: ['Amber', 'Moonstone', 'Star shard'][tier - 1] };
}

const patrols = [
  [],
  [
    ['wolf', 'wolf'],
    ['boar', 'wolf'],
    ['spider', 'wolf'],
    ['stag', 'wolf'],
    ['manta', 'wolf'],
  ],
  [
    ['golem', 'wolf'],
    ['boar', 'spider', 'wolf'],
    ['golem', 'spider'],
    ['scarab', 'stag'],
    ['scarab', 'manta'],
    ['boar', 'stag', 'wolf'],
    ['golem', 'manta'],
  ],
  [
    ['golem', 'golem', 'wolf'],
    ['titan', 'spider', 'wolf'],
    ['golem', 'boar', 'spider'],
    ['titan', 'boar', 'wolf'],
    ['wyvern', 'scarab', 'wolf'],
    ['titan', 'stag', 'wolf'],
    ['wyvern', 'spider', 'manta'],
    ['golem', 'scarab', 'manta'],
  ],
];

// Both banks share each opening pack. Keep the two wolves nearest each
// spawn. In the small classic valley, let new soldiers learn the expansion
// route against stone guardians before introducing more intricate patrols.
const local = {
  vale: [0, 3, 6],
  reach: [0, 1, 4, 3, 4, 2, 3, 1, 6, 5, 4, 6],
  frost: [0, 4, 5, 4, 3, 6, 2, 1],
  cinder: [0, 3, 6, 1, 2, 4, 5, 3, 2],
};
const expeditionDecks = [[], [1, 2, 3, 4], [1, 2, 3, 4, 5, 6], [1, 4, 7]];
function roster(g, id, clears) {
  const tier = camps[id].tier,
    pair = Math.floor(id / 2),
    list = patrols[tier];
  let start = local[mapId]?.[pair] ?? 0;
  if (mapId === 'wilds' && pair) {
    // Rotate a deck per tier so each seed guarantees all nine species.
    let index = (g.seed >>> (tier * 3)) + (g.seed >>> 0);
    for (let i = 2; i < pair * 2; i += 2) if (camps[i].tier === tier) index++;
    const deck = expeditionDecks[tier];
    start = deck[index % deck.length];
  }
  if (mapId === 'vale' && g.mode === 'classic' && pair) {
    if (!clears) return list[0];
    start--;
  }
  return list[(start + clears) % list.length];
}

export function campSystem({ spawn, openSpot, fx, distance }) {
  function guardPost(g, id, j) {
    const site = camps[id];
    const sign = id % 2 ? -1 : 1;
    return openSpot(g, { x: site.x + sign * [-1, 1, 0][j], z: site.z + sign * (j === 2 ? 1.7 : 0) });
  }
  function populate(g, id) {
    g.campLayout = 2;
    const site = camps[id],
      clears = g.campCycles[id]?.clears || 0;
    const boosts = Math.min(clears, 3);
    roster(g, id, clears).forEach((kind, j) => {
      const p = guardPost(g, id, j);
      const e = spawn(g, kind, 2, p);
      e.camp = id;
      e.home = { x: e.x, z: e.z };
      if (boosts) {
        e.hp = e.maxHp = Math.round(e.maxHp * (1 + boosts * 0.1));
        e.damage = Math.round(e.damage * (1 + boosts * 0.05));
      }
    });
    if (clears) fx(g, 'ring', site, '#a4ec86', 3.8, 1);
  }
  function cleared(g, id) {
    const clears = (g.campCycles[id]?.clears || 0) + 1;
    const at = g.time + campDelay(camps[id].tier, g);
    g.campCycles[id] = { clears, at, blocked: false };
    g.nextCampCheck = Math.min(g.nextCampCheck ?? Infinity, at);
  }
  function restore(g) {
    if (!g.campLayout) {
      // Preserve encounter IDs, wounds, respawn clocks and loot across the
      // map revision. A guard engaged at the old camp can finish its attack.
      const next = {};
      for (const e of g.entities) {
        const id = e.camp;
        if (id == null || !camps[id]) continue;
        const j = next[id] ?? 0;
        next[id] = j + 1;
        e.home = guardPost(g, id, j);
        if (!e.focus && !e.strike) {
          Object.assign(e, e.home);
          e.path = null;
        }
      }
      g.campLayout = 2;
    }
    if (g.campCycles) return;
    // A legacy save has no timestamps. Give each previously cleared site a full rest.
    g.campCycles = {};
    if (!g.sides.some((s) => s.camps)) return;
    const occupied = new Set(g.entities.filter((e) => e.hp > 0).map((e) => e.camp));
    for (const id of camps.keys()) if (!occupied.has(id)) cleared(g, id);
  }
  function tick(g) {
    if (g.nextCampCheck == null || g.time + 1e-7 < g.nextCampCheck) return;
    delete g.nextCampCheck;
    for (const id of camps.keys()) {
      const cycle = g.campCycles[id];
      if (!cycle?.at) continue;
      if (cycle.at <= g.time + 1e-7) {
        // Keep the entire aggro radius clear, including expansion workers and buildings.
        const site = camps[id];
        cycle.blocked = g.entities.some((e) => e.hp > 0 && e.team < 2 && distance(site, e) < 5.75 + e.r);
        if (!cycle.blocked) {
          populate(g, id);
          cycle.at = 0;
          continue;
        }
      }
      g.nextCampCheck = Math.min(g.nextCampCheck ?? Infinity, cycle.blocked ? g.time + 1 : cycle.at);
    }
  }
  return { populate, cleared, restore, tick };
}

// Camps are optional encounters. Neither a marching hero nor a guard starts a
// fight merely because the other was visible from the road. Direct target
// orders still work at a distance. A guard already fighting may retaliate.
const inClearing = (site, unit, radius) =>
  (site.x - unit.x) ** 2 + (site.z - unit.z) ** 2 <= radius * radius;

export function campAware(g, a, b) {
  const guard = a.camp != null ? a : b;
  const visitor = guard === a ? b : a;
  if (visitor.team === 2 || guard.returning) return false;
  const site = camps[guard.camp];
  return (
    !site || inClearing(site, visitor, 4.25) || visitor.target === guard.id || guard.focus === visitor.id
  );
}

export function campLeash(g, e) {
  if (e.camp == null) return !inClearing(e.home, e, 10);
  const site = camps[e.camp];
  if (!inClearing(site, e, 5.75)) return true;
  if (!e.focus) return false;
  const enemy = g.entities.find((t) => t.id === e.focus && t.hp > 0);
  return enemy && enemy.target !== e.id && !inClearing(site, enemy, 6.25);
}
