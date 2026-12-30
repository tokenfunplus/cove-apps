import test from 'node:test';
import assert from 'node:assert/strict';
import { growth, spend, rankedSpell, develop } from '../apps/cove/vale/versions/0.1.17/package/growth.js';
import {
  createGame,
  cast,
  updateStats,
  spells,
  levelCap,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';

test('old heroes get exactly their level budget, with one free rank per unlocked spell', () => {
  const s = {};
  assert.deepEqual(growth(s, 1).skills, [1, 0, 0, 0, 0]);
  assert.equal(spend(s, 1, 'agility'), false);
  assert.equal(spend(s, 1, 0), false);
  const state = growth(s, 2);
  assert.equal(state.attributesLeft, 3);
  assert.equal(state.skillsLeft, 1);
  assert.deepEqual(state.canRank, [true, true, false, false, false]);
  for (const key of ['__proto__', 'skills', 'constructor', -1, 5, '0', NaN, 2])
    assert.equal(spend(s, 2, key), false);
  for (const key of ['agility', 'intelligence', 'strength', 1]) assert.ok(spend(s, 2, key));
  assert.equal(spend(s, 2, 'strength'), false);
  assert.equal(spend(s, 2, 0), false);
  const saved = JSON.parse(JSON.stringify(s));
  assert.deepEqual(growth(saved, 3).skills, [1, 2, 1, 0, 0]);
  assert.equal(growth(saved, 3).attributesLeft, 3);
  assert.equal(growth(saved, 3).skillsLeft, 1);
});

test('third ranks wait until level six and ultimate upgrades wait until level nine', () => {
  const s = {};
  for (let i = 0; i < 4; i++) assert.ok(spend(s, 5, i));
  assert.equal(spend(s, 5, 0), false);
  assert.equal(spend(s, 6, 4), false);
  assert.ok(spend(s, 6, 0));
  assert.equal(spend(s, 7, 0), false);
  assert.equal(spend(s, 8, 4), false);
  assert.ok(spend(s, 9, 4));
  assert.equal(spend(s, 9, 4), false);
  for (let i = 1; i < 4; i++) assert.ok(spend(s, levelCap, i));
  assert.equal(growth(s, levelCap).skillsLeft, 0);
  assert.deepEqual(growth(s, levelCap).skills, [3, 3, 3, 3, 2]);
});

test('attribute effects survive gear changes and stat rebuilds without repeated healing or mana clipping', () => {
  const g = createGame({ race: 0, hero: 0 }),
    s = g.sides[0],
    h = g.entities.find((e) => e.team === 0 && e.kind === 'hero');
  h.level = 2;
  updateStats(g, h);
  const { maxHp, damage, maxMana } = h;
  h.hp -= 113;
  for (const key of ['agility', 'intelligence', 'strength']) assert.ok(spend(s, h.level, key));
  updateStats(g, h);
  assert.equal(h.maxHp, maxHp + 20);
  assert.equal(h.damage, damage + 1);
  assert.equal(h.maxMana, maxMana + 12);
  h.mana = h.maxMana - 1;
  s.inventory[0] = 'ring';
  updateStats(g, h);
  assert.equal(h.maxHp, maxHp + 120);
  assert.equal(h.hp, h.maxHp - 113);
  s.inventory[0] = null;
  for (let i = 0; i < 4; i++) updateStats(g, h);
  assert.equal(h.hp, maxHp + 20 - 113);
  assert.equal(h.mana, maxMana + 11);
});

test('the engine spends ranked spell costs and leaves active cooldowns and spell definitions alone', () => {
  const g = createGame({ race: 0, hero: 0 }),
    s = g.sides[0],
    h = g.entities.find((e) => e.team === 0 && e.kind === 'hero');
  h.level = 6;
  updateStats(g, h);
  const original = { ...spells[s.hero][1] };
  assert.ok(spend(s, h.level, 1));
  const rank2 = rankedSpell(s, h.level, 1, original);
  assert.ok(rank2.cd < original.cd && rank2.mana < original.mana);
  h.mana = rank2.mana;
  assert.equal(cast(g, h, { slot: 1 }), null);
  assert.equal(h.mana, 0);
  assert.equal(h.cooldowns[1], rank2.cd);
  assert.ok(spend(s, h.level, 1));
  assert.equal(h.cooldowns[1], rank2.cd);
  assert.ok(rankedSpell(s, h.level, 1, original).cd < rank2.cd);
  assert.deepEqual(spells[s.hero][1], original);
  assert.deepEqual(rankedSpell({}, 6, 1, original), original);
});

test('automatic allocations follow the same budgets and easy rivals spend more slowly', () => {
  for (const difficulty of [0, 1, 2])
    for (const hero of [0, 2]) {
      const s = { hero };
      for (let level = 1; level <= levelCap; level++) {
        develop(s, level, difficulty);
        const status = growth(s, level);
        develop(s, level, difficulty);
        assert.deepEqual(growth(s, level), status);
        assert.equal(status.attributesLeft, difficulty === 0 ? level - 1 : 0);
        assert.equal(status.skillsLeft, difficulty === 0 ? level - 1 - Math.floor((level - 1) * 0.65) : 0);
      }
    }
});
