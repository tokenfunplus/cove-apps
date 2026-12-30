import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  heroes,
  heroPools,
  levelCap,
  updateStats,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { attributes, growth, spend } from '../apps/cove/vale/versions/0.1.17/package/growth.js';
import {
  applyRecommendations,
  playerHero,
  recommendedGrowth,
  recommendedRole,
} from '../apps/cove/vale/versions/0.1.17/package/recommendations.js';
import { choose, names, tr } from '../apps/cove/vale/versions/0.1.17/package/locale.js';

test('Every recommended build respects the unlocks and exhausts each level budget', () => {
  for (let hero = 0; hero < heroes.length; hero++) {
    for (let level = 1; level <= levelCap; level++) {
      const side = Object.freeze({ hero });
      const plan = recommendedGrowth(side, level);
      if (level === 1) {
        assert.equal(plan, null);
        continue;
      }
      const manual = { hero };
      for (const key of attributes) {
        for (let i = 0; i < plan[key]; i++) assert.ok(spend(manual, level, key));
      }
      for (const [slot, ranks] of plan.skills.entries()) {
        for (let i = 0; i < ranks; i++) assert.ok(spend(manual, level, slot));
      }
      assert.deepEqual(manual.growth, plan);
      assert.equal(growth(manual, level).attributesLeft, 0);
      assert.equal(growth(manual, level).skillsLeft, 0);
      assert.equal(plan.skills[4], level >= 9 ? 1 : 0);
      assert.equal(recommendedGrowth(manual, level), null);
    }
  }
});

test('The brawl preview offers a distinct, translated plan for each hero', () => {
  const plans = new Set();
  for (const hero of heroes.keys()) {
    plans.add(JSON.stringify(recommendedGrowth({ hero }, 6)));
    for (const code of names) {
      choose(code);
      const role = recommendedRole(hero);
      if (code !== 'en') assert.notEqual(tr(role), role);
    }
  }
  choose('en');
  assert.equal(plans.size, heroes.length);
});

test('Recommendations preserve manual spending and alter only the player in a hero brawl', () => {
  const hero = 4;
  const race = heroPools.findIndex((ids) => ids.includes(hero));
  const g = createGame({ mode: 'lanes', brawl: true, race, hero });
  const side = g.sides[0];
  const h = playerHero(g);
  for (let i = 0; i < 7; i++) assert.ok(spend(side, h.level, 'strength'));
  assert.ok(spend(side, h.level, 3));
  updateStats(g, h);
  h.mana -= 47;
  h.hp -= 121;
  h.cooldowns[0] = 4;
  const snapshot = structuredClone(side.growth);
  const others = () => g.entities.filter((e) => e.kind === 'hero' && e.id !== h.id);
  assert.equal(others().length, 5);
  const rest = structuredClone(others());
  const mana = h.mana;
  const preview = recommendedGrowth(side, h.level);
  assert.deepEqual(side.growth, snapshot);
  assert.ok(applyRecommendations(g));
  assert.deepEqual(side.growth, preview);
  assert.equal(side.growth.strength, 7);
  assert.ok(side.growth.skills[3] >= 1);
  assert.equal(h.maxHp - h.hp, 121);
  assert.equal(h.mana, mana);
  assert.equal(h.cooldowns[0], 4);
  assert.deepEqual(others(), rest);
  assert.equal(applyRecommendations(g), false);
  const beforeSave = structuredClone(side.growth);
  const restored = JSON.parse(JSON.stringify(g));
  const player = playerHero(restored);
  player.level++;
  assert.ok(applyRecommendations(restored));
  for (const key of attributes) assert.ok(restored.sides[0].growth[key] >= beforeSave[key]);
  assert.deepEqual(side.growth, beforeSave);
});

test('A fallen player can assign points without using an ally’s stats', () => {
  const g = createGame({ mode: 'lanes', brawl: true, race: 0, hero: 0 });
  const h = playerHero(g);
  h.hp = 0;
  g.sides[0].fallen = { level: 7 };
  const entities = structuredClone(g.entities);
  assert.ok(applyRecommendations(g));
  assert.deepEqual(g.entities, entities);
  assert.equal(growth(g.sides[0], 7).skillsLeft, 0);
  assert.equal(growth(g.sides[0], 7).attributesLeft, 0);
});
