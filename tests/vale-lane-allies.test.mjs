import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, command, step } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { laneRoute } from '../apps/cove/vale/versions/0.1.17/package/adventure.js';

const brawl = (map) => createGame({ mode: 'lanes', brawl: true, map, hero: 3, difficulty: 0 });
const captain = (g) => g.entities.find((e) => e.kind === 'hero' && !e.team && !e.companion);
const allies = (g) => g.entities.filter((e) => e.kind === 'hero' && !e.team && e.companion && e.hp > 0);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Measure actual positions against the map roads, independent of AI orders or route state.
function roadDistance(h, path) {
  let best = Infinity;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const t = ((h.x - a.x) * dx + (h.z - a.z) * dz) / (dx * dx + dz * dz);
    const u = Math.max(0, Math.min(1, t));
    best = Math.min(best, Math.hypot(h.x - a.x - u * dx, h.z - a.z - u * dz));
  }
  return best;
}

function currentLane(g, h) {
  assert.ok(distance(h, g.lanes.paths[1][0]) > 12, 'the ally should leave the fountain');
  const distances = g.lanes.paths.map((path) => roadDistance(h, path));
  const nearest = Math.min(...distances);
  assert.ok(nearest < 6, 'the ally should advance along a lane');
  return distances.indexOf(nearest);
}

for (const map of ['vale', 'reach', 'frost', 'cinder']) {
  for (const push of [false, true]) {
    test(`${map}: allies split the outer lanes while the player ${push ? 'pushes mid' : 'stays home'}`, () => {
      const g = brawl(map);
      const player = captain(g);
      if (push) assert.equal(command(g, [player.id], 'attackMove', g.lanes.paths[1][2]), null);
      step(g, 6);
      assert.equal(distance(player, g.lanes.paths[1][0]) > 12, push);
      const lanes = allies(g).map((h) => currentLane(g, h));
      assert.deepEqual(lanes.sort(), [0, 2]);
    });
  }
}

for (const side of [0, 2]) {
  test(`allies cover the other roads after a ${side ? 'bottom' : 'top'} opening and player recall`, () => {
    const g = brawl('reach');
    const player = captain(g);
    const path = g.lanes.paths[side];
    g.playerLane = laneRoute(g, side, player);
    assert.equal(command(g, [player.id], 'attackMove', path[g.playerLane.node]), null);
    step(g, 4.5);
    const squad = allies(g);
    const roads = squad.map((h) => currentLane(g, h));
    assert.deepEqual([...roads].sort(), side ? [0, 1] : [1, 2]);

    delete g.playerLane;
    assert.equal(command(g, [player.id], 'defend'), null);
    step(g, 5);
    assert.ok(distance(player, path[0]) < 10);
    assert.deepEqual(squad.map((h) => currentLane(g, h)), roads);
    assert.ok(squad.every((h) => distance(h, path[0]) > 30));
  });
}

test('an ally turns back to engage a raider attacking its tower', () => {
  const g = brawl('reach');
  step(g, 3);
  const tower = g.entities.find((e) => e.kind === 'tower' && !e.team && e.lane === 0);
  const defender = allies(g).find((h) => h.z < g.lanes.paths[0][0].z);
  const raider = g.entities.find((e) => e.wave && e.team === 1 && e.lane === 0);
  // Isolate the defender's response before the first friendly wave reaches the tower.
  tower.damage = 0;
  Object.assign(defender, g.lanes.paths[0][2]);
  Object.assign(raider, { x: tower.x - 2, z: tower.z });
  step(g, 6);
  assert.ok(tower.hp < tower.maxHp, 'the raider must actually reach the tower');
  assert.ok(distance(defender, tower) < 10, 'the ally must close the gap');
  assert.ok(raider.hp < raider.maxHp, 'the ally must attack the raider');
});

test('marching allies leave neutral camps alone on their way to the front', () => {
  const g = brawl('reach');
  const guards = g.entities.filter((e) => e.camp != null);
  assert.ok(guards.length > 0);
  for (let i = 0; i < 60; i++) {
    step(g, 0.25);
    for (const h of allies(g)) {
      const engaged = guards.some((e) => h.target === e.id || h.focus === e.id || e.focus === h.id);
      assert.equal(engaged, false, `ally ${h.id} engaged a camp at ${g.time.toFixed(1)}s`);
    }
  }
});

test('an ally saved while dead respawns and heads back out without the player', () => {
  const g = brawl('vale');
  const [ally] = allies(g);
  const enemy = g.entities.find((e) => e.team === 1 && e.kind === 'hero' && !e.companion);
  Object.assign(ally, { x: enemy.x + 0.5, z: enemy.z, hp: 1, stun: 10, hitTime: 0 });
  step(g, 3);
  const slot = g.lanes.brawl.slots.find((s) => s.hero === ally.champion);
  assert.equal(slot.id, null);
  assert.ok(slot.returnAt > g.time);

  const saved = JSON.parse(JSON.stringify(g));
  step(saved, slot.returnAt - g.time + 6);
  const returned = allies(saved).find((e) => e.champion === ally.champion);
  assert.ok(returned && returned.id !== ally.id);
  assert.ok([0, 2].includes(currentLane(saved, returned)));
});
