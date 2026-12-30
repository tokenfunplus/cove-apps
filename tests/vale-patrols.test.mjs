import assert from 'node:assert/strict';
import test from 'node:test';
import {
  campDelay,
  campLoot,
  command,
  createGame,
  step,
  levelCap,
  updateStats,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { camps, starts, walkable } from '../apps/cove/vale/versions/0.1.17/package/map.js';
import { items } from '../apps/cove/vale/versions/0.1.17/package/items.js';

const hero = (g) => g.entities.find((e) => e.team === 0 && e.kind === 'hero');
const pack = (g, i) => g.entities.filter((e) => e.camp === i);
const save = (g) => JSON.parse(JSON.stringify(g));

function setup(map = 'reach') {
  const g = createGame({ map });
  g.ai.next = 1e6;
  g.entities = g.entities.filter((e) => !e.speed || e === hero(g) || e.camp != null);
  return g;
}
function clear(g, i) {
  const h = hero(g),
    total = g.sides[0].camps;
  Object.assign(h, { x: camps[i].x, z: camps[i].z, damage: 5000, period: 0.35, hp: h.maxHp });
  assert.equal(command(g, [h.id], 'attackMove', camps[i]), null);
  for (let j = 0; j < 300 && g.sides[0].camps === total; j++) step(g, 1 / 30);
  assert.equal(g.sides[0].camps, total + 1);
  assert.equal(pack(g, i).length, 0);
  assert.ok(Math.abs(g.campCycles[i].at - g.time - campDelay(camps[i].tier)) < 0.001);
  assert.equal(command(g, [h.id], 'stop'), null);
}
function leave(g) {
  Object.assign(hero(g), { x: starts[0].x + 4, z: starts[0].z });
}

for (const map of ['reach', 'vale'])
  test(map + ' patrols use game time, survive saves and rotate without re-awarding gear', () => {
    let g = setup(map);
    // A full pack leaves the original loot in place across multiple patrols.
    g.sides[0].inventory.fill('mana');
    g.sides[0].reserve.fill('mana');
    clear(g, 0);
    assert.deepEqual(g.sides[0].relics, ['Amber']);
    const old = g.sides[0].gold;
    const oldWood = g.sides[0].wood;
    const xp = hero(g).xp;
    leave(g);
    step(g, 89);
    g = save(g);
    step(g, 0.95);
    assert.equal(pack(g, 0).length, 0);
    step(g, 0.1);
    assert.deepEqual(
      pack(g, 0).map((e) => e.kind),
      ['boar', 'wolf'],
    );
    assert.equal(g.campCycles[0].at, 0);
    assert.ok(pack(g, 0).every((e) => walkable(e.x, e.z)));
    step(g, 2);
    assert.equal(pack(g, 0).length, 2);
    clear(g, 0);
    assert.equal(hero(g).xp - xp, 38);
    assert.equal(g.sides[0].gold - old, 20);
    assert.equal(g.sides[0].wood - oldWood, 10);
    assert.equal(g.loot.filter((t) => !items[t.item].active).length, 1);
    assert.ok(g.loot.some((t) => t.refill === 0 && t.item === 'health'));
    assert.equal(g.sides[0].relics.length, 1);
    leave(g);
    step(g, 90);
    assert.deepEqual(
      pack(g, 0).map((e) => e.kind),
      ['spider', 'wolf'],
    );
    clear(g, 0);
    assert.deepEqual(
      g.loot.filter((t) => t.refill === 0).map((t) => t.item),
      ['mana'],
    );
  });

test('a nearby hero or an enemy building defers the full pack; clearing the area releases it', () => {
  const g = setup();
  clear(g, 0);
  step(g, 92);
  assert.equal(g.campCycles[0].blocked, true);
  assert.equal(pack(g, 0).length, 0);
  leave(g);
  const keep = g.entities.find((e) => e.team === 1 && e.kind === 'keep');
  Object.assign(keep, { x: camps[0].x + 4, z: camps[0].z });
  step(g, 3);
  assert.equal(pack(g, 0).length, 0);
  Object.assign(keep, starts[1]);
  step(g, 1.1);
  assert.equal(pack(g, 0).length, 2);
  assert.equal(g.campCycles[0].blocked, false);
});

test('every legacy cleared site gets a full delay and refreshed rewards on either map', () => {
  for (const map of ['reach', 'vale']) {
    const g = setup(map);
    const count = camps.length;
    delete g.campCycles;
    g.entities = g.entities.filter((e) => e.camp == null);
    g.sides[0].camps = count;
    g.time = 400;
    step(g, 0.5);
    assert.equal(Object.keys(g.campCycles).length, count);
    for (const [id, c] of camps.entries()) {
      assert.equal(g.campCycles[id].at, 400 + [0, 90, 135, 180][c.tier]);
      assert.equal(campLoot(c.tier, 1).relic, null);
    }
    step(g, 180);
    for (const id of camps.keys()) {
      const group = pack(g, id);
      assert.ok(group.length >= 2 && group.every((e) => e.hp > 0 && walkable(e.x, e.z)));
      assert.deepEqual(
        group.map((e) => e.kind),
        pack(g, id ^ 1).map((e) => e.kind),
      );
    }
  }
});

test('titan tremor marks the original ground, checks a dodge and can be interrupted', () => {
  const g = setup(),
    h = hero(g),
    titan = pack(g, 14).find((e) => e.kind === 'titan');
  g.entities = [h, titan];
  Object.assign(h, { x: titan.x + 1, z: titan.z, hp: 1000, maxHp: 1000, stun: 20 });
  for (let i = 0; i < 100 && !titan.tremor; i++) step(g, 1 / 30);
  assert.ok(titan.tremor);
  const hp = h.hp,
    dodge = save(g),
    interrupt = save(g);
  hero(dodge).x += 5;
  interrupt.entities.find((e) => e.kind === 'titan').stun = 20;
  for (const sim of [g, dodge, interrupt]) step(sim, 1.5);
  assert.equal(hero(g).hp, hp - 52);
  assert.ok(h.slow > g.time);
  assert.equal(hero(dodge).hp, hp);
  assert.equal(hero(interrupt).hp, hp);
});

test('a defense order leaves workers alone and disengages from distant camps', () => {
  const g = createGame({ map: 'reach' });
  g.ai.next = 1000;
  const h = hero(g);
  Object.assign(h, { x: 45, z: 72, focus: pack(g, 14)[0].id });
  const worker = g.entities.find((e) => e.kind === 'worker');
  assert.equal(command(g, [h.id, worker.id], 'defend'), null);
  assert.equal(worker.order, 'gather');
  assert.equal(h.focus, null);
  assert.equal(h.order, 'defend');
  step(g, 15);
  assert.notEqual(h.order, 'defend');
  assert.ok(Math.hypot(h.x - starts[0].x, h.z - starts[0].z) < 14);
});

test('level ten stops further XP without removing ultimate access', () => {
  const g = setup(),
    h = hero(g);
  Object.assign(h, { level: 9, xp: 819, nextXp: 820 });
  updateStats(g, h);
  clear(g, 0);
  assert.equal(h.level, 10);
  assert.equal(h.level, levelCap);
  assert.equal(h.xp, 0);
  assert.equal(h.cooldowns.length, 5);
});
