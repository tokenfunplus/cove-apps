import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, command, step, canBuild } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { walkable, W, H } from '../apps/cove/vale/versions/0.1.17/package/map.js';
import { disable } from '../apps/cove/vale/versions/0.1.17/package/control.js';
const copy = (g) => JSON.parse(JSON.stringify(g));
const hero = (g, team = 0) => g.entities.find((e) => e.team === team && e.kind === 'hero');
const boss = (g) => g.entities.find((e) => e.kind === 'ashwing');
function field(map = 'reach') {
  const g = createGame({ map, hero: 10 });
  g.ai.next = 10000;
  g.entities = g.entities.filter((e) => e.kind === 'hero' || e.kind === 'keep');
  for (const u of g.entities) Object.assign(u, { stun: 2000 });
  return g;
}
function place(e, p, x = 0, z = 0) {
  e.x = p.x + x;
  e.z = p.z + z;
}
for (const map of ['vale', 'reach'])
  test(map + ' posts, central bridge and direct capture command remain operational across a save', () => {
    const g = field(map),
      h = hero(g),
      { sites, boss } = g.objectives;
    assert.equal(sites[0].x + sites[1].x, W);
    assert.equal(sites[0].z + sites[1].z, H);
    assert.ok(walkable(boss.x, boss.z, 1.65));
    assert.ok(sites.every((p) => walkable(p.x, p.z, 4.5)));
    h.stun = 0;
    assert.equal(command(g, [h.id], 'objective', 0), null);
    step(g, 28);
    assert.equal(sites[0].owner, 0);
    assert.equal(g.objectives.stats[0].captures, 1);
    assert.ok(canBuild(g, 'house', sites[0].x, sites[0].z));
    const b = copy(g);
    step(g, 19);
    step(b, 19);
    assert.deepEqual(g.objectives, b.objectives);
    assert.ok(g.objectives.stats[0].payouts > 0);
  });

test('workers and temporary creatures cannot capture. Two armies contest and pause payouts. Capture of enemy colors takes two stages', () => {
  const g = field(),
    h = hero(g),
    enemy = hero(g, 1),
    s = g.objectives.sites[0];
  place(h, s);
  h.kind = 'worker';
  step(g, 10);
  h.kind = 'hero';
  h.summon = 'spirit';
  step(g, 10);
  delete h.summon;
  assert.equal(s.progress, 0);
  step(g, 7.9);
  assert.equal(s.owner, null);
  step(g, 0.1);
  assert.equal(s.owner, 0);
  const gold = g.sides[0].gold,
    wood = g.sides[0].wood;
  step(g, 15);
  assert.deepEqual([g.sides[0].gold, g.sides[0].wood], [gold + 12, wood + 6]);
  place(enemy, s, 1);
  step(g, 16);
  assert.equal(s.contested, true);
  assert.equal(g.sides[0].gold, gold + 12);
  place(h, s, 8);
  step(g, 7.9);
  assert.equal(s.owner, 0);
  step(g, 0.1);
  assert.equal(s.owner, null);
  step(g, 7.9);
  assert.equal(s.owner, null);
  step(g, 0.1);
  assert.equal(s.owner, 1);
  assert.equal(g.sides[0].gold, gold + 12);
});

test('the dragon awakens once, waits for a challenge, can be interrupted and resets when abandoned', () => {
  const g = field(),
    h = hero(g);
  step(g, 179.9);
  assert.ok(!boss(g));
  step(g, 0.1);
  const b = boss(g);
  place(h, b, 2.9);
  step(g, 4);
  assert.equal(h.hp, h.maxHp);
  assert.equal(b.hp, b.maxHp);
  h.stun = 0;
  assert.equal(command(g, [h.id], 'objective', 'boss'), null);
  for (let i = 0; i < 55 && !b.tremor; i++) step(g, 0.1);
  assert.ok(b.tremor);
  const before = h.hp;
  disable(g, b, 2);
  step(g, 0.2);
  assert.ok(!b.tremor);
  assert.ok(b.exposed > g.time + 2);
  assert.equal(h.hp, before);
  command(g, [h.id], 'stop');
  place(h, b, 25);
  step(g, 8);
  assert.equal(b.hp, b.maxHp);
  assert.deepEqual(g.objectives.boss.damage, [0, 0]);
  assert.equal(b.engaged, false);
});
test('credit follows damage, survives reloading, and never gives both sides the reward. The blessing expires before the next spawn', () => {
  let g = field();
  step(g, 180);
  const h = hero(g),
    e = hero(g, 1),
    b = boss(g);
  b.stun = 500;
  place(h, b, 2.5);
  place(e, b, -2.5);
  Object.assign(h, { stun: 0, damage: 2000 });
  command(g, [h.id], 'target', b.id);
  step(g, 0.5);
  assert.equal(g.objectives.boss.damage[0], 2000);
  h.stun = 500;
  Object.assign(e, { stun: 0, order: 'attack', target: b.id, damage: 2000 });
  const our = g.sides[0].gold,
    their = g.sides[1].gold;
  g = copy(g);
  step(g, 0.6);
  assert.ok(!boss(g));
  assert.equal(g.sides[0].gold, our + 100);
  assert.equal(g.sides[1].gold, their);
  assert.equal(g.objectives.stats[0].dragons, 1);
  assert.equal(g.objectives.boon[1], 0);
  assert.ok(g.objectives.boon[0] > g.time);
  assert.deepEqual(g.objectives.boss.damage, [2000, 800]);
  hero(g, 1).stun = 600;
  step(g, 60);
  assert.ok(g.objectives.boon[0] < g.time);
  step(g, 179);
  assert.ok(!boss(g));
  step(g, 1);
  assert.ok(boss(g));
  assert.ok(boss(g).maxHp > b.maxHp);
  assert.equal(g.entities.filter((e) => e.kind === 'ashwing').length, 1);
});
test('blessing adds weapon damage only against units, stops on expiry and never multiplies building damage', () => {
  function damage(kind, expiry) {
    const g = field(),
      h = hero(g),
      e = kind === 'keep' ? g.entities.find((v) => v.team === 1 && v.kind === kind) : hero(g, 1);
    h.stun = 0;
    place(h, e, 2);
    h.damage = 100;
    g.objectives.boon[0] = expiry;
    assert.equal(command(g, [h.id], 'target', e.id), null);
    step(g, 0.65);
    return Math.round(e.maxHp - e.hp);
  }
  assert.equal(damage('hero', 60), 110);
  assert.equal(damage('hero', 0.1), 100);
  assert.equal(damage('keep', 60), damage('keep', 0));
});
test('legacy saves get a warning period instead of a surprise boss on the bridge', () => {
  const g = field('vale');
  delete g.objectives;
  g.time = 400;
  step(g, 0.1);
  assert.equal(g.objectives.boss.at, 430);
  step(g, 30);
  assert.ok(boss(g));
});
test('an unassisted normal rival can reclaim a player post and field a successful boss expedition', () => {
  const g = createGame({ difficulty: 1, map: 'reach' });
  g.objectives.sites[1].owner = 0;
  let dispatched = false;
  for (let i = 0; i < 320 && g.winner === null; i++) {
    step(g, 1);
    if (g.ai.mission?.key === 'boss') dispatched = true;
    if (g.objectives.stats[1].dragons && g.objectives.sites[1].owner === 1) break;
  }
  assert.equal(g.objectives.sites[1].owner, 1);
  assert.ok(g.objectives.stats[1].captures > 0);
  assert.ok(dispatched);
  assert.equal(g.objectives.stats[1].dragons, 1);
});
