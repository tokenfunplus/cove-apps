import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, command, step, spells } from '../apps/cove/vale/versions/0.1.17/package/engine.js';

const game = (overrides = {}) => createGame({ mode: 'lanes', brawl: true, hero: 0, ...overrides });
const champions = (g) => g.entities.filter((e) => e.kind === 'hero' && e.hp > 0);
const getId = (g, e) => e.champion ?? g.sides[e.team].hero;
const copy = (v) => JSON.parse(JSON.stringify(v));

test('brawls are opt-in, limited to Three Fronts and draft six unique heroes on each map', () => {
  for (const mode of ['classic', 'story']) assert.ok(!game({ mode }).lanes);
  const duel = game({ brawl: false });
  assert.equal(champions(duel).length, 2);
  assert.equal(champions(duel)[0].level, 1);
  step(duel, 1);
  for (const map of ['vale', 'reach', 'frost', 'cinder']) {
    for (let hero = 0; hero < 20; hero++) {
      const g = game({ hero, map }),
        roster = champions(g);
      assert.equal(roster.length, 6);
      assert.equal(new Set(roster.map((e) => getId(g, e))).size, 6);
      for (const team of [0, 1]) {
        assert.equal(roster.filter((e) => e.team === team && e.companion).length, 2);
        assert.equal(roster.filter((e) => e.team === team && !e.companion).length, 1);
      }
      assert.ok(roster.every((h) => h.level === 6 && h.hp === h.maxHp && h.mana === h.maxMana));
    }
  }
});

test('the player controls only their own hero, both squads cast their own skills and survive a save round trip', () => {
  let g = game();
  const hero = champions(g)[0];
  const ally = champions(g).find((h) => h.companion && !h.team);
  const bridge = g.lanes.paths[1][3];
  assert.equal(command(g, [ally.id], 'move', bridge), 'Select a unit.');
  assert.equal(command(g, [ally.id], 'cast', { slot: 4 }), 'Select a unit.');
  assert.equal(command(g, [hero.id, ally.id], 'move', bridge), null);
  assert.equal(ally.order, 'idle');
  assert.ok(ally.loadout.inventory !== g.sides[0].inventory);
  const casters = new Set();
  for (let i = 0; i < 180; i++) {
    step(g, 0.1);
    for (const h of champions(g)) {
      if (!h.companion || !h.castEffect) continue;
      assert.ok(spells[h.champion].some((a) => a.effect === h.castEffect));
      casters.add(h.champion);
    }
    if (i === 81) g = copy(g);
  }
  assert.equal(casters.size, 4);
  assert.ok(g.lanes.stats.some((s) => s.heroKills > 0));
});

test('one downed ally keeps a separate revival timer and does not replace the player', () => {
  const g = game();
  const leader = champions(g)[0];
  const ally = champions(g).find((h) => h.companion && !h.team);
  const enemy = champions(g).find((h) => h.team && !h.companion);
  Object.assign(ally, { x: enemy.x + 0.5, z: enemy.z, hp: 1, stun: 10, hitTime: 0 });
  ally.cooldowns[4] = 40;
  step(g, 3);
  const slot = g.lanes.brawl.slots.find((s) => s.hero === ally.champion);
  assert.equal(slot.id, null);
  assert.ok(slot.returnAt > g.time);
  assert.equal(g.sides[0].respawn, 0);
  assert.equal(g.sides[0].fallen, undefined);
  assert.ok(champions(g).includes(leader));
  const saved = copy(g);
  step(saved, slot.returnAt - g.time + 0.5);
  const returned = champions(saved).find((h) => h.champion === ally.champion);
  assert.ok(returned && returned.id !== ally.id);
  assert.ok(returned.cooldowns[4] > 20);
  assert.equal(champions(saved).find((h) => !h.team && !h.companion).id, leader.id);
});
