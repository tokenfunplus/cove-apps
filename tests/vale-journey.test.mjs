import { spend } from '../apps/cove/vale/versions/0.1.17/package/growth.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  step,
  command,
  storyChoice,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import lines, { chapters } from '../apps/cove/vale/versions/0.1.17/package/journey.js';
import { choose, tr } from '../apps/cove/vale/versions/0.1.17/package/locale.js';
import { learn, paths } from '../apps/cove/vale/versions/0.1.17/package/mastery.js';

const save = (value) => JSON.parse(JSON.stringify(value));
const start = (hero = 0, carry) => createGame({ mode: 'story', difficulty: 0, hero, carry });
const hero = (g) => g.entities.find((e) => e.team === 0 && e.kind === 'hero' && e.hp > 0);
const unit = (g, id) => g.entities.find((e) => e.id === id);

test('a saved conversation pauses the world and supports language changes', () => {
  const g = save(start()),
    h = hero(g);
  assert.equal(g.map, 'vale');
  assert.equal(g.entities.filter((u) => u.team !== 2).length, 1);
  assert.deepEqual(g.objectives.sites, []);
  const { dialog } = g.story;
  for (const bad of [-1, 1, 0.25, '0', null]) assert.equal(storyChoice(g, bad), null);
  assert.equal(g.story.dialog, dialog);
  step(g, 10);
  assert.equal(g.time, 0);
  assert.ok(command(g, [h.id], 'move', g.story.waypoint));
  try {
    for (const [i, code] of ['zh', 'ja', 'ko'].entries()) {
      choose(code);
      assert.notEqual(tr(dialog.text), dialog.text);
      for (const [en, translations] of Object.entries(lines)) {
        assert.ok(translations[i]);
        assert.equal(tr(en), translations[i], en);
      }
    }
  } finally {
    choose('en');
  }
  assert.equal(storyChoice(g, 0), null);
  assert.ok(command(g, [h.id], 'train', 'worker'));
  step(g, 0.25);
  assert.ok(g.time > 0);
});

// Follow the marked enemies or the road using only hero commands. Round-trip
// the game at each conversation to catch stale references between chapters.
function travel(id, answers = {}, until = null) {
  let g = start(id),
    lastOrder;
  const seen = new Set();
  for (let i = 0; i < 1000; i++) {
    const s = g.story,
      h = hero(g),
      d = s.dialog;
    seen.add(s.stage);
    assert.ok(s.goal && s.hint && Number.isFinite(s.waypoint.x + s.waypoint.z));
    assert.equal(g.map, chapters[s.chapter].map);
    if (d) {
      assert.ok(h);
      g = save(g);
      if (d.key === until) return g;
      const before = g.sides[0],
        beforeGold = before.gold;
      if (d.key === 'delivered') {
        assert.ok(learn(before, h.level, 5, paths(id)[0][0]));
        assert.ok(spend(before, h.level, 0));
        const slot = before.inventory.indexOf('mana');
        if (slot >= 0) before.inventory[slot] = null;
        before.reserve[3] = 'mana';
        before.charges.mana = 3;
      }
      const next = storyChoice(g, answers[d.key] ?? 0);
      if (d.key === 'west') {
        const ally = g.entities.find((e) => e.companion);
        assert.equal(ally.kind, answers.west ? 'guard' : 'archer');
        assert.ok(command(g, [ally.id], 'hold'));
      }
      if (d.key === 'choice' && answers.choice) {
        assert.equal(g.sides[0].gold, beforeGold + 180);
      }
      if (d.key === 'chains') {
        const boss = unit(g, g.story.enemies[0]);
        assert.ok(boss.chainAnchor);
        assert.ok(unit(g, g.story.chains.dragon).boundDragon);
        assert.equal(g.story.enemies.length, answers.forge ? 3 : 2);
        assert.equal(g.sides[1].respawn, 0);
      }
      if (next) {
        const elapsed = g.time + s.elapsed;
        g = start(id, save(next.carry));
        assert.equal(g.map, next.map);
        assert.equal(g.time, 0);
        assert.equal(g.story.elapsed, elapsed);
        assert.deepEqual(g.story.choices, s.choices);
        assert.deepEqual(g.story.party, s.party);
        assert.equal(g.entities.filter((e) => e.companion).length, s.party.length);
        for (const field of ['level', 'xp', 'nextXp', 'hp', 'mana'])
          assert.equal(hero(g)[field], h[field], field);
        for (const field of [
          'inventory',
          'reserve',
          'charges',
          'mastery',
          'gold',
          'wood',
          'kills',
          'relics',
        ])
          assert.deepEqual(g.sides[0][field], before[field] ?? {}, field);
        if (before.growth) assert.deepEqual(g.sides[0].growth, before.growth);
        assert.equal(g.story.enemies.length, 0);
        assert.equal(g.objectives.boss.id, null);
      }
      if (g.winner !== null) {
        assert.equal(d.key, 'ending');
        assert.equal(g.winner, 0);
        assert.equal(g.story.ending, d.title);
        assert.equal(seen.has('quarry'), !answers.choice);
        assert.equal(seen.has('flame'), !answers.forge);
        for (const stage of ['witnesses', 'ambush', 'rear', 'keeper', 'boss'])
          assert.ok(seen.has(stage), stage);
        return g;
      }
      lastOrder = null;
      continue;
    }
    if (h) {
      const target = unit(g, s.enemies[0]),
        order = [h.id, s.stage, target?.id].join('/');
      if (order !== lastOrder || (h.order === 'idle' && i % 6 === 0)) {
        lastOrder = order;
        command(g, [h.id], target ? 'target' : 'attackMove', target?.id ?? s.waypoint);
      }
    }
    step(g, 0.33);
  }
  assert.fail('Did not reach the next scene at ' + g.story.stage);
}

for (const [id, answers, fate] of [
  [0, {}, 'trial'],
  [8, { west: 1, choice: 1, forge: 1 }, 'star'],
  [11, { west: 1, decision: 1 }, 'flags'],
  [19, { choice: 1, forge: 1, decision: 1 }, 'harvest'],
])
  test('a hero can finish all three chapters by following objectives · ' + fate, () => {
    const g = travel(id, answers);
    assert.equal(g.story.fate, fate);
    assert.equal(g.sides[0].hero, id);
    assert.ok(hero(g).level >= 6);
    assert.equal(g.ai.waves, 0);
  });

test('a broken axle can be repaired at the wreck and resumes the interrupted battle', () => {
  let g = travel(0, {}, 'ford');
  const cart = unit(g, g.story.cart);
  cart.hp = 1;
  storyChoice(g, 1);
  command(g, [hero(g).id], 'hold');
  for (let i = 0; i < 100 && !g.story.repair; i++) step(g, 0.1);
  assert.equal(g.story.stage, 'repair');
  assert.deepEqual(g.story.enemies, []);
  assert.ok(g.story.repair.enemies.length);
  assert.equal(g.story.cart, null);
  assert.equal(g.story.breakdowns, 1);
  g = save(g);
  const h = hero(g);
  Object.assign(h, g.story.repair.at);
  command(g, [h.id], 'hold');
  for (let i = 0; i < 48 && g.story.repair && g.story.repair.time < 3.75; i++) step(g, 0.1);
  assert.equal(g.story.stage, 'repair');
  step(g, 0.35);
  assert.equal(g.story.stage, 'ambush');
  assert.ok(unit(g, g.story.cart).caravan);
  assert.notEqual(g.story.cart, cart.id);
  assert.equal(g.entities.filter((e) => e.caravan).length, 1);
});

test('a fallen hero returns at the last checkpoint, with a companion and no enemy commander', () => {
  const g = travel(0, {}, 'west');
  storyChoice(g, 0);
  const h = hero(g),
    p = g.story.checkpoint;
  const wolf = g.entities.find((e) => e.team === 2 && e.kind === 'wolf');
  Object.assign(h, { x: wolf.x + 0.8, z: wolf.z, hp: 1, shield: 0, stun: 300 });
  for (let i = 0; i < 100 && hero(g); i++) step(g, 0.1);
  assert.equal(hero(g), undefined);
  assert.ok(g.sides[0].respawn <= 6);
  for (let i = 0; i < 64 && !hero(g); i++) step(g, 0.1);
  const revived = hero(g);
  assert.ok(revived && h.id !== revived.id);
  assert.ok(Math.hypot(revived.x - p.x, revived.z - p.z) < 2);
  assert.equal(g.story.heroId, revived.id);
  assert.ok(g.entities.some((e) => e.companion));
  assert.equal(g.sides[1].respawn, 0);
});
