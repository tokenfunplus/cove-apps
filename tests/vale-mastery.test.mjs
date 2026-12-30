import assert from 'node:assert/strict';
import test from 'node:test';

import {
  cast,
  createGame,
  heroes,
  spells,
  step,
  updateStats,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { camps } from '../apps/cove/vale/versions/0.1.17/package/map.js';
import {
  chooseAI,
  learn,
  masteryCooldown,
  milestones,
  paths,
} from '../apps/cove/vale/versions/0.1.17/package/mastery.js';
import { masteryButton } from '../apps/cove/vale/versions/0.1.17/package/mastery-panel.js';

const hero = (g, team = 0) => g.entities.find((e) => e.kind === 'hero' && e.team === team);
function setup(id, level) {
  const game = createGame({ hero: id });
  const h = hero(game);
  h.level = level;
  updateStats(game, h);
  return [game, h, game.sides[0]];
}

test('each hero has two legal choices at each milestone, locked by level and irreversible', () => {
  for (const [id] of heroes.entries()) {
    const [g, h, side] = setup(id, 4);
    assert.doesNotMatch(masteryButton(g), /class="ready"/);
    for (const [i, tier] of milestones.entries()) {
      const [a, b] = paths(id)[i];
      assert.notEqual(a, b);
      assert.equal(learn(side, tier - 1, tier, a), false);
      assert.equal(learn(side, tier, tier, 'invalid'), false);
      h.level = tier;
      assert.match(masteryButton(g), /class="ready"/);
      assert.equal(learn(side, tier, tier, a), true);
      assert.equal(learn(side, tier, tier, b), false);
      assert.equal(side.mastery[tier], a);
      assert.doesNotMatch(masteryButton(g), /class="ready"/);
    }
  }
});

test('stats and equipment stack once, including through saves, death and revival', () => {
  const [g, h, s] = setup(3, 9);
  const max = h.maxHp;
  s.inventory[0] = 'ring';
  learn(s, h.level, 5, 'heart');
  learn(s, h.level, 9, 'rhythm');
  h.hp -= 36;
  for (let i = 0; i < 3; i++) updateStats(g, h);
  assert.equal(h.maxHp, max + 170);
  assert.equal(h.hp, h.maxHp - 36);
  const saved = JSON.parse(JSON.stringify(g));
  Object.assign(hero(saved), { x: camps[0].x, z: camps[0].z, hp: 1, stun: 8 });
  step(saved, 3);
  assert.ok(!hero(saved));
  assert.doesNotMatch(masteryButton(saved), /class="ready"/);
  step(saved, saved.sides[0].respawn + 1);
  const revived = hero(saved);
  assert.equal(revived.hp, max + 170);
  assert.equal(masteryCooldown(revived, 2, 12), 10);
});

test('level 9 spell talents only affect future casts of the indicated slots', () => {
  for (const [choice, delta] of [
    ['focus', [1, 0, 0, 0, 0]],
    ['rhythm', [0, 2, 2, 0, 0]],
  ]) {
    const [g, h, s] = setup(3, 9);
    const book = spells[s.hero];
    assert.equal(cast(g, h, { slot: 2 }), null);
    learn(s, h.level, 9, choice);
    updateStats(g, h);
    assert.equal(h.cooldowns[2], book[2].cd);
    for (const [slot, spell] of book.entries())
      assert.equal(masteryCooldown(h, slot, spell.cd), spell.cd - delta[slot]);
    step(g, 0.4);
    assert.equal(cast(g, h, { slot: 0, x: h.x, z: h.z }), null);
    assert.equal(h.cooldowns[0], book[0].cd - delta[0]);
    step(g, 0.4);
    assert.equal(cast(g, h, { slot: 1, x: h.x, z: h.z }), null);
    assert.equal(h.cooldowns[1], book[1].cd - delta[1]);
  }
});

test('only the rival chooses automatically and follows the same paths and level gates', () => {
  const [g] = setup(0, 9),
    h = hero(g, 1),
    s = g.sides[1];
  h.level = 4;
  chooseAI(h, s);
  assert.equal(s.mastery, undefined);
  const { range, period } = h;
  h.level = 5;
  chooseAI(h, s);
  updateStats(g, h);
  assert.equal(h.range, range + 0.7);
  assert.equal(h.period, period);
  h.level = 9;
  chooseAI(h, s);
  updateStats(g, h);
  assert.equal(h.period, period / 1.05);
  assert.equal(g.sides[0].mastery, undefined);
});

test('each stat choice affects its intended hero and survives repeated stat rebuilds', () => {
  for (const [id, key, stat, expected] of [
    [9, 'force', 'damage', (v) => v + 5],
    [0, 'guard', 'armor', (v) => v + 3],
    [15, 'stride', 'speed', (v) => v * 1.09],
    [19, 'spring', 'manaRegen', (v) => v + 1.5],
    [18, 'flurry', 'period', (v) => v / 1.05],
    [11, 'reach', 'range', (v) => v + 0.7],
  ]) {
    const [g, h, side] = setup(id, 9);
    side.inventory = ['blade', 'boots', 'bow', 'armor', 'crown', 'ring'];
    updateStats(g, h);
    const before = h[stat];
    const tier = milestones[paths(id).findIndex((pair) => pair.includes(key))];
    assert.ok(learn(side, h.level, tier, key));
    updateStats(g, h);
    updateStats(g, h);
    assert.equal(h[stat], expected(before), key);
  }
});

test('all heroes keep the original ultimate threshold stats and gain permanent stats through level ten', () => {
  for (const [id, profile] of heroes.entries()) {
    const [g, h, s] = setup(id, 6);
    const bonus = profile.range > 2 ? (s.race === 1 ? 1.2 : 1) : s.race === 2 ? 1.25 : 1;
    assert.equal(h.damage, Math.round((profile.damage + 30) * bonus));
    assert.equal(h.maxHp, Math.round((profile.hp + profile.vitality * 5) * (s.race === 0 ? 1.15 : 1)));
    h.hp -= 75;
    for (const level of [7, 8, 9, 10]) {
      const prev = { ...h };
      h.level = level;
      updateStats(g, h);
      assert.ok(h.damage > prev.damage && h.maxHp > prev.maxHp, profile.name);
      assert.equal(h.hp, h.maxHp - 75);
    }
  }
});
