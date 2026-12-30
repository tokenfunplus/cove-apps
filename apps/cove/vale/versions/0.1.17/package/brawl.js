import { starts } from './map.js';

// Each map brings a different front line and ranged pair. Draft around both captains.
const pairs = {
  reach: [0, 14, 4, 7],
  vale: [14, 8, 16, 7],
  frost: [5, 10, 1, 13],
  cinder: [12, 17, 11, 15],
};
const melee = [0, 5, 8, 9, 10, 12, 14, 17, 18];
const ranged = [1, 4, 7, 11, 13, 15, 16];

export function createBrawl({
  spawn,
  findKind,
  get,
  openSpot,
  order,
  distance,
  protect,
  fx,
  cast,
  develop,
  chooseAI,
  updateStats,
  heroPools,
  spells,
  xpSteps,
}) {
  function prepare(g, h, level) {
    const side = h.loadout ?? g.sides[h.team];
    h.level = level;
    h.nextXp = xpSteps[level] ?? 0;
    if (h.companion || h.team) {
      const skill = h.team ? g.difficulty : 1;
      if (skill) chooseAI(h, side);
      develop(side, level, skill);
    }
    updateStats(g, h);
    h.hp = h.maxHp;
    h.mana = h.maxMana;
  }

  function enlist(g, slot) {
    const { team, hero, flank } = slot;
    const home = starts[team];
    const h = spawn(
      g,
      'hero',
      team,
      openSpot(g, {
        x: home.x + (team ? -3 : 3),
        z: home.z + flank * 3,
      }),
    );
    h.champion = hero;
    h.companion = true;
    h.loadout = {
      race: heroPools.findIndex((ids) => ids.includes(hero)),
      hero,
      upgrade: 0,
      tier: 1,
      tech: {},
      inventory: [],
    };
    h.cooldowns = spells[hero].map((_, i) => Math.max(0, (slot.until?.[i] ?? 0) - g.time));
    prepare(g, h, slot.level);
    slot.id = h.id;
    slot.nextSpell = g.time + 0.75;
    if (g.time > 0) {
      protect(h, Math.ceil(h.maxHp * 0.25), g.time, 5);
      fx(g, 'heal', h, '#94ffe8', 3);
    }
  }

  function init(g) {
    g.lanes.ai.shop = 32;
    const slots = [];
    const chosen = new Set(g.sides.map((s) => s.hero));
    for (const team of [0, 1]) prepare(g, findKind(g, team, 'hero'), 6);
    const draft = pairs[g.map] ?? pairs.vale;
    for (const [i, pick] of draft.entries()) {
      const pool = i < 2 ? melee : ranged;
      const hero = chosen.has(pick) ? pool.find((id) => !chosen.has(id) && !draft.includes(id)) : pick;
      chosen.add(hero);
      const slot = { team: i % 2, hero, flank: i < 2 ? -1 : 1, level: 6 };
      slots.push(slot);
      enlist(g, slot);
    }
    g.lanes.brawl = { slots, next: 0, burst: [0, 0] };
  }

  function fallen(g, h) {
    const slot = g.lanes.brawl.slots.find((s) => s.id === h.id);
    slot.id = null;
    slot.deaths = (slot.deaths || 0) + 1;
    slot.retreat = false;
    slot.until = h.cooldowns.map((t) => g.time + t);
    slot.returnAt = g.time + 8 + h.level - (!h.team && !g.difficulty ? 2 : 0);
  }

  function rally(g, h, p) {
    const dest = openSpot(g, p);
    if (distance(h, dest) < 1.1) {
      if (h.order !== 'hold') order(h, 'hold');
    } else if (h.order !== 'move' || !h.dest || distance(h.dest, dest) > 1.2) {
      order(h, 'move', null, dest);
    }
  }

  // Use the nearest road segment so a revived or returning hero can rejoin
  // the same route without retracing a fight or inheriting a soldier's lane.
  function road(path, h, team) {
    let best = Infinity,
      closest,
      node;
    const step = team ? -1 : 1;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i];
      const dx = b.x - a.x,
        dz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((h.x - a.x) * dx + (h.z - a.z) * dz) / (dx * dx + dz * dz)));
      const d = Math.hypot(h.x - a.x - t * dx, h.z - a.z - t * dz);
      if (d >= best) continue;
      best = d;
      closest = { x: a.x + t * dx, z: a.z + t * dz };
      node = team ? i - 1 : i;
    }
    if (path[node + step] && distance(h, path[node]) < 2.4) node += step;
    return { distance: best, closest, next: path[node] };
  }

  function openingLane(g, captain) {
    if (g.playerLane) return g.playerLane.index;
    const p = captain?.dest;
    if (!p || distance(p, starts[0]) < 7) return 1;
    const distances = g.lanes.paths.map((path) => road(path, p, 0).distance);
    const d = Math.min(...distances);
    return d < 5 ? distances.indexOf(d) : 1;
  }

  function assist(g, slot, h) {
    const { team, flank, hero } = slot;
    const captain = findKind(g, team, 'hero');
    // Commit once at the opening. A recall, chase or trip to the jungle
    // must never drag the other heroes off their roads.
    if (slot.lane == null) {
      const occupied = team ? g.lanes.ai.lane : openingLane(g, captain);
      const side = flank < 0 ? 0 : 2;
      slot.lane = side === occupied ? 1 : side;
    }
    if (captain && captain.level > h.level) {
      const hp = h.hp,
        mana = h.mana,
        max = h.maxHp;
      slot.level = captain.level;
      prepare(g, h, slot.level);
      h.hp = hp + h.maxHp - max;
      h.mana = mana;
    }
    const home = starts[team];
    if (distance(h, home) < 8 && !(g.time - h.hitTime < 3)) {
      h.hp = Math.min(h.maxHp, h.hp + h.maxHp * 0.03);
      h.mana = Math.min(h.maxMana, h.mana + h.maxMana * 0.035);
    }
    if (h.casting || h.strike || h.stun > g.time || h.taunt) return;
    if (h.hp < h.maxHp * 0.2 || (slot.retreat && h.hp < h.maxHp * 0.89)) {
      slot.retreat = true;
      return rally(g, h, home);
    }
    slot.retreat = false;
    const enemy = 1 - team;
    const ownTower = g.entities.find(
      (u) => u.team === team && u.kind === 'tower' && u.lane === slot.lane && u.hp > 0,
    );
    // Defend the objective until the danger passes, including the gap
    // between arriving at the tower and reaching its attackers.
    const siege = g.entities.find((u) => u.team === enemy && u.hp > 0 && u.speed && distance(u, home) < 15);
    const defend = siege ? home : g.time - ownTower?.hitTime < 5 ? ownTower : null;

    // Only enter tower range with a wave. Wait outside instead of stepping
    // in and out every tick or pursuing a retreating hero under the tower.
    const guarded =
      !defend &&
      g.entities.find(
        (u) =>
          u.team === enemy &&
          !u.speed &&
          u.hp > 0 &&
          distance(h, u) < 16 &&
          !g.entities.some(
            (v) => v.team === team && v.speed && v.lane != null && v.hp > 0 && distance(v, u) < 13,
          ),
      );
    if (guarded && distance(h, guarded) < 12.5) {
      const angle = Math.atan2(h.z - guarded.z, h.x - guarded.x);
      return rally(g, h, { x: guarded.x + 14 * Math.cos(angle), z: guarded.z + 14 * Math.sin(angle) });
    }
    let t = null,
      best = Infinity;
    for (const u of g.entities) {
      if (u.hp <= 0 || u.team !== enemy) continue;
      const d = distance(h, u);
      const fighting = u.kind === 'hero' && g.time - u.hitTime < 3;
      if (defend) {
        if (!u.speed || distance(u, defend) > 16 || d > 16) continue;
      } else if (d > (fighting ? 15 : u.speed ? 10.8 : 14)) continue;
      if (guarded && distance(u, guarded) < 14) continue;
      if (u.kind === 'keep' && g.lanes.towers[enemy] === 3) continue;
      const rank = d + (u.kind === 'hero' ? -6 : u.speed ? 0 : 3);
      if (rank < best) {
        best = rank;
        t = u;
      }
    }
    if (t) {
      const d = distance(t, h);
      if (h.target !== t.id || h.order !== 'attack') order(h, 'attack', t.id);
      if (g.time < slot.nextSpell || !t.speed) return;
      const burst = g.lanes.brawl.burst;
      for (const key of [4, 0, 2, 3, 1]) {
        const spell = spells[hero][key];
        if (key === 4 && (t.kind !== 'hero' || g.time < burst[team])) continue;
        if (d > (spell.range || (h.range > 3 ? 8 : 3.8))) continue;
        if (cast(g, h, { slot: key, target: t.id, x: t.x, z: t.z }) !== null) continue;
        if (key === 4) burst[team] = g.time + 1.75;
        slot.nextSpell = g.time + (team && !g.difficulty ? 2.8 : 1.55);
        return;
      }
      return;
    }
    if (siege) return rally(g, h, siege);
    // Defend from the road. The nearest free cell to a tower can be
    // an isolated pocket between its footprint and the trees.
    const path = g.lanes.paths[slot.lane];
    if (defend && distance(h, defend) > 7) return rally(g, h, road(path, defend, team).closest);
    if (guarded || defend) {
      if (h.order !== 'hold') order(h, 'hold');
      return;
    }
    rally(g, h, road(path, h, team).next);
  }

  function tick(g) {
    const state = g.lanes.brawl;
    if (g.time < state.next) return;
    state.next = g.time + 0.21;
    for (const slot of state.slots) {
      if (slot.id == null && g.time >= slot.returnAt) enlist(g, slot);
      const h = get(g, slot.id);
      if (h) assist(g, slot, h);
    }
  }
  return { init, tick, fallen };
}
