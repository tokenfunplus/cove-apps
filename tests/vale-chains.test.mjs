import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  step,
  storyChoice,
  command,
  cast,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';

const copy = (g) => JSON.parse(JSON.stringify(g));
const leader = (g) => g.entities.find((e) => e.kind === 'hero' && !e.team);
const pins = (g) => g.entities.filter((e) => e.chainAnchor);
const dragon = (g) => g.entities.find((e) => e.kind === 'ashwing');
const point = (e) => ({ x: e.x, z: e.z });

// Isolate the last encounter. Start at the nest with an ordinary chapter
// transfer and enter combat through the same dialogue as the player.
function encounter(quench = false, hero = 0, difficulty = 1) {
  const g = createGame({
    mode: 'story',
    hero,
    difficulty,
    carry: {
      chapter: 2,
      choices: { quench },
      side: { inventory: Array(6).fill(null), mastery: {}, relics: [] },
      hero: { level: 7, xp: 0, nextXp: 510, hp: 1500, mana: 450 },
    },
  });
  const h = leader(g);
  Object.assign(h, { x: 59, z: 44 });
  Object.assign(g.story, { stage: 'nest', dialog: null, waypoint: point(h) });
  step(g, 0.1);
  assert.equal(g.story.dialog.key, 'chains');
  storyChoice(g, 0);
  assert.equal(g.story.stage, 'boss');
  return g;
}

test('quenching removes a clamp, while a direct assault gives a timed shield', () => {
  const g = encounter();
  const h = leader(g);
  assert.deepEqual(
    pins(g).map((e) => e.id),
    g.story.enemies,
  );
  assert.equal(pins(g).length, 3);
  assert.equal(h.shield, 175);
  assert.equal(h.ward, g.time + 18);
  assert.equal(h.target, pins(g)[0].id);
  assert.equal(command(g, [h.id], 'target', dragon(g).id), null);
  assert.equal(h.target, pins(g)[0].id);
  assert.equal(command(g, [h.id], 'target', pins(g)[2].id), null);
  step(g, 0.5);
  assert.equal(g.story.enemies[0], pins(g)[2].id);
  assert.equal(g.entities.find((e) => e.companion).target, pins(g)[2].id);
  const other = encounter(true);
  assert.equal(pins(other).length, 2);
  assert.equal(leader(other).shield || 0, 0);
  assert.deepEqual(pins(other).map(point), [pins(g)[0], pins(g)[2]].map(point));
});

test('dragonfire locks on to a place, burns a clamp and can be dodged after a reload', () => {
  const g = encounter(true);
  const h = leader(g),
    pin = pins(g)[0];
  g.entities = g.entities.filter((e) => !e.companion);
  Object.assign(h, { x: pin.x - 3.1, z: pin.z });
  command(g, [h.id], 'hold');
  step(g, 1.5);
  const zone = dragon(g).tremor;
  assert.deepEqual(point(zone), point(h));
  const dodge = copy(g),
    runner = leader(dodge);
  command(dodge, [runner.id], 'move', { x: runner.x - 7, z: runner.z });
  step(dodge, 2.2);
  step(g, 2.2);
  assert.equal(leader(dodge).hp, leader(dodge).maxHp);
  assert.ok(leader(g).hp < leader(g).maxHp);
  assert.equal(g.story.chains.bursts, 1);
  assert.deepEqual(point(dodge.story.chains.lastBlast), point(zone));
  assert.equal(pins(dodge)[0].hp, pin.maxHp - Math.ceil(pin.maxHp * 0.46));
  assert.equal(pins(dodge)[1].hp, pins(dodge)[1].maxHp);
});

test('a story escort felled by dragonfire never enters the brawl respawn queue', () => {
  const g = encounter(true);
  const escort = g.entities.find((e) => e.companion);
  const h = leader(g);
  Object.assign(escort, { x: h.x, z: h.z, hp: 1, shield: 0 });
  dragon(g).tremor = { ...point(h), at: g.time, radius: 4 };
  step(g, 0.1);
  assert.ok(!g.entities.some((e) => e.id === escort.id));
  assert.ok(g.fx.some((f) => f.kind === 'fall' && f.body.id === escort.id));
  assert.equal(g.sides[0].respawn, 0);
  assert.ok(leader(g));
});

test('area damage harms anchors without drawing blood from the dragon', () => {
  const g = encounter();
  const h = leader(g),
    boss = dragon(g),
    anchor = pins(g)[0];
  Object.assign(h, { x: 63, z: 43 });
  assert.equal(cast(g, h, { slot: 3, x: 63.7, z: 42.7 }), null);
  step(g, 0.6);
  assert.ok(anchor.hp < anchor.maxHp);
  assert.equal(boss.hp, boss.maxHp);
  assert.deepEqual(g.objectives.boss.damage, [0, 0]);
  assert.deepEqual(point(anchor), anchor.home);
});

for (const [quench, hero] of [
  [true, 3],
  [false, 0],
])
  test('breaking all clamps frees Ashwing without boss kill credit · ' + hero, () => {
    let g = encounter(quench, hero, 0);
    for (let i = 0; i < 400 && !g.story.chains.start; i++) {
      const h = leader(g),
        target = g.story.enemies[0];
      if (h && target && h.target !== target) command(g, [h.id], 'target', target);
      step(g, 0.1);
    }
    assert.equal(g.story.enemies.length, 0);
    assert.ok(g.story.chains.start);
    assert.equal(g.story.dialog, null);
    assert.equal(dragon(g).tremor, undefined);
    step(g, 0.5);
    assert.ok(dragon(g).rise > 0);
    g = copy(g);
    step(g, 2);
    assert.equal(g.story.dialog.key, 'decision');
    assert.equal(g.story.chains.released, true);
    assert.equal(g.objectives.boss.id, null);
    assert.equal(g.objectives.boss.kills, 0);
    assert.equal(g.objectives.stats[0].dragons, 0);
    assert.equal(
      g.entities.some((e) => e.boundDragon || e.chainAnchor),
      false,
    );
    assert.equal(
      g.fx.some((f) => f.kind === 'fall' && f.body?.kind === 'ashwing'),
      false,
    );
  });
