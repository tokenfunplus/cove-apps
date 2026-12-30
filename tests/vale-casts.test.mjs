import assert from 'node:assert/strict';
import test from 'node:test';
import { command, createGame, spells, step } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import {
  modeOf,
  modeText,
  tagsOf,
  lockTarget,
} from '../apps/cove/vale/versions/0.1.17/package/cast-types.js';
import { choose, tr } from '../apps/cove/vale/versions/0.1.17/package/locale.js';

function arena(hero) {
  const g = createGame({ hero });
  const [h, enemy] = [0, 1].map((team) => g.entities.find((u) => u.kind === 'hero' && u.team === team));
  const [a, b] = g.entities.filter((u) => u.team === 1 && u.kind === 'guard');
  const ally = g.entities.find((u) => u.team === 0 && u.kind === 'guard');
  g.entities = [h, ally, a, b, enemy];
  g.ai.next = 999;
  for (const [i, u] of g.entities.entries())
    Object.assign(u, { x: [20, 19, 24, 33, 35][i], z: 35, order: 'hold', period: 200, attackTime: 0 });
  Object.assign(h, { mana: 265, maxMana: 265, level: 6 });
  for (const u of [a, b, enemy]) Object.assign(u, { hp: 2000, maxHp: 2000 });
  step(g, 1 / 30);
  const cast = (slot, arg = {}) => assert.equal(command(g, [h.id], 'cast', { slot, ...arg }), null);
  return { g, h, ally, a, b, enemy, cast };
}
const reload = (g) => JSON.parse(JSON.stringify(g));
test('the finder covers six casting methods and translates every effect filter', () => {
  const methods = new Set(),
    tags = new Set();
  for (const a of spells.flat()) {
    methods.add(modeOf(a));
    tags.add(modeText(a));
    for (const k of tagsOf(a)) tags.add(k);
  }
  assert.equal(methods.size, 6);
  try {
    for (const lang of ['zh', 'ko', 'ja']) {
      choose(lang);
      for (const label of tags) assert.notEqual(tr(label), label);
    }
  } finally {
    choose('en');
  }
});
test('locked missiles follow their marked target through wind-up and a mid-flight save', () => {
  const { g, h, a, enemy, cast } = arena(13);
  enemy.x = 30;
  h.focus = null;
  assert.equal(lockTarget(g, h, spells[13][0]), enemy);
  h.focus = a.id;
  cast(0);
  assert.equal(h.casting.target, a.id);
  a.x = 28;
  step(g, 0.25);
  assert.equal(g.flights[0].target, a.id);
  const saved = reload(g),
    target = saved.entities.find((e) => e.id === a.id);
  target.x = 23;
  target.z = 42;
  step(saved, 0.5);
  assert.ok(target.venom);
  assert.equal(target.hp, 1945);
  assert.equal(saved.entities.find((e) => e.id === enemy.id).hp, 2000);
});
test('a miss or a friendly manual target spends neither mana nor cooldown', () => {
  const { g, h, a, ally } = arena(4);
  a.x = 60;
  const before = h.mana;
  for (const target of [undefined, a.id, ally.id, 12345])
    assert.ok(command(g, [h.id], 'cast', { slot: 0, target }));
  assert.equal(h.mana, before);
  assert.equal(h.cooldowns[0], 0);
});
test('manual target overrides focus, but an automatic ward seeks the most wounded ally', () => {
  const { g, h, a, b, cast } = arena(4);
  b.x = 28;
  h.focus = a.id;
  cast(0, { target: b.id });
  assert.equal(h.casting.target, b.id);
  const s = arena(3);
  s.ally.hp = 1;
  s.cast(2);
  assert.equal(s.h.casting.target, s.ally.id);
});
test('a quick summon needs no point and still accepts a manually chosen location', () => {
  for (const hero of [12, 18, 19])
    for (const fixed of [false, true]) {
      const { g, h, cast } = arena(hero);
      const used = g.sides[0].used;
      cast(2, fixed ? { x: 26, z: 35 } : {});
      step(g, 0.7);
      const pets = g.entities.filter((u) => u.owner === h.id);
      assert.equal(pets.length, 3);
      assert.ok(pets.every((u) => Math.abs(u.x - (fixed ? 26 : 20)) < 3));
      assert.equal(g.sides[0].used, used);
      step(g, 14);
      assert.ok(!g.entities.some((u) => u.owner === h.id));
    }
});
test('the meteor stuns on landing, summons one controllable giant and expires after exactly 18s', () => {
  const { g, h, a, cast } = arena(7);
  const supply = g.sides[0].used;
  cast(3, { x: 24, z: 35 });
  step(g, 0.8);
  assert.ok(!g.entities.some((e) => e.summon));
  const s = reload(g);
  step(s, 0.3);
  const giants = s.entities.filter((u) => u.summon === 'colossus');
  assert.equal(giants.length, 1);
  const [pet] = giants;
  assert.equal(pet.owner, h.id);
  assert.equal(s.sides[0].used, supply);
  assert.ok(s.entities.find((u) => u.id === a.id).stun > s.time + 1);
  assert.equal(command(s, [pet.id], 'target', a.id), null);
  step(s, 3);
  assert.ok(pet.attackTime > 2);
  step(s, pet.expiresAt - s.time - 0.04);
  assert.ok(s.entities.includes(pet));
  step(s, 0.1);
  assert.ok(!s.entities.includes(pet));
  assert.equal(s.sides[1].kills, 0);
});
test('titan form grants real cleave, then reverts after saving without permanently boosting damage', () => {
  const { g, h, a, b, cast } = arena(0);
  h.level = 3;
  cast(2);
  step(g, 0.45);
  assert.equal(h.form, 'titan');
  const damage = h.damage;
  assert.ok(h.shield > 0);
  a.x = 22;
  b.x = 23.65;
  h.attackTime = -100;
  step(g, 0.55);
  assert.equal(a.hp, 2000 - damage);
  assert.equal(b.hp, 2000 - Math.round(damage * 0.5));
  const saved = reload(g);
  step(saved, 10);
  const normal = saved.entities[0];
  assert.equal(normal.form, undefined);
  assert.equal(normal.damage, damage - 18);
});
test('a venom pool poisons late entrants without refreshing the same unit every frame', () => {
  const { g, b, cast } = arena(13);
  cast(2, { x: 24, z: 35 });
  step(g, 2);
  assert.ok(!b.venom);
  b.x = 25;
  step(g, 0.2);
  const until = b.venom.until;
  step(g, 2);
  assert.equal(b.venom.until, until);
  assert.equal(b.hp, 1980);
  step(g, 3.5);
  assert.equal(b.hp, 1950);
  assert.ok(!b.venom);
  assert.equal(g.pools.length, 0);
});
test('shadow recall removes the fighting double, not the hero', () => {
  const { g, h, a, cast } = arena(9);
  cast(1);
  step(g, 1.65);
  assert.ok(g.entities.some((u) => u.summon === 'shade'));
  assert.ok(a.hp < 2000);
  h.x = 27;
  cast(1);
  step(g, 0.1);
  assert.ok(!g.entities.some((u) => u.summon === 'shade'));
  assert.ok(h.x < 21);
});
test('star rain checks the area separately for all three waves', () => {
  const { g, a, b, cast } = arena(1);
  cast(3, { x: 24, z: 35 });
  step(g, 0.5);
  assert.equal(a.hp, 1925);
  a.x = 35;
  b.x = 24;
  step(g, 2.2);
  assert.equal(b.hp, 1860);
  assert.equal(a.hp, 1925);
});
test('silence blocks casting but lets a hero move and ends without a mana penalty', () => {
  const { g, h } = arena(2);
  h.silenced = g.time + 1;
  const mana = h.mana;
  assert.match(command(g, [h.id], 'cast', { slot: 0 }), /silenced/);
  assert.equal(h.mana, mana);
  assert.equal(command(g, [h.id], 'move', { x: 18, z: 35 }), null);
  step(g, 1.1);
  assert.ok(h.x < 20);
  assert.equal(command(g, [h.id], 'cast', { slot: 0 }), null);
});
test('spirit theft removes real mana and a beam damages units on the path', () => {
  const { g, h, enemy, cast } = arena(19);
  enemy.x = 23;
  enemy.mana = 80;
  h.mana = 80;
  cast(1);
  step(g, 0.33);
  assert.ok(enemy.mana < 52 && h.mana > 110);
  const s = arena(6);
  s.cast(0, { x: 30, z: 35 });
  step(s.g, 0.8);
  assert.equal(s.a.hp, 1930);
});
