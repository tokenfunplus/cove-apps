import assert from 'node:assert/strict';
import test from 'node:test';
import {actOnTile, canQuickFight, encounter, newRun, quickFight, tiles} from '../apps/cove/spire-of-tides/versions/1.0.0/package/adventure.js';
import {activeFormation} from '../apps/cove/spire-of-tides/versions/1.0.0/package/tactics.js';

function beside(floor, target) {
  const state = Object.assign(newRun(), {floor, highest:floor, atk:180, def:180});
  const board = tiles(state).join('');
  state.pos = [target-13, target+1, target+13, target-1].find(cell=>'.<>*S'.includes(board[cell]));
  assert.notEqual(state.pos, undefined);
  return state;
}

test('a first victory unlocks its species; fast and full combat persist the same rewards and promotion exactly once', () => {
  const state = beside(3, 94);
  assert.equal(encounter(state, 94).loss, 0);
  assert.equal(canQuickFight(state, 94), false);
  const fresh = structuredClone(state);
  assert.throws(()=>quickFight(state, 94));
  assert.deepEqual(state, fresh);

  actOnTile(state, 94);
  state.xp = 9;
  state.ward = true;
  const restored = JSON.parse(JSON.stringify(state));
  const expected = structuredClone(restored);
  assert.equal(canQuickFight(restored, 120), true);
  actOnTile(expected, 120);
  quickFight(restored, 120);
  assert.deepEqual(restored, expected);
  assert.equal(restored.atk, 181);
  assert.equal(restored.def, 181);
  assert.equal(restored.ward, true);
  assert.equal(restored.pos, 120);
  assert.match(restored.message, /升至 2 级/);
  assert.throws(()=>quickFight(restored, 120));
  assert.deepEqual(restored, expected);
});

test('history uses the saved map edition, species and real cleared guards', () => {
  const state = beside(3, 94);
  // The old 2F layout stationed a stone guard at 101; the new layout has a snail there.
  state.cleared[2] = [101];
  assert.equal(canQuickFight(state, 94), true);
  state.originalPatrolsThrough = 3;
  assert.equal(canQuickFight(state, 94), false);
  state.cleared[2] = [];
  state.cleared[3] = [16]; // A crystal picked up on this floor.
  assert.equal(canQuickFight(state, 94), false);

  const otherRegion = beside(11, 43); // Same tile type, different named species.
  otherRegion.cleared[2] = [101];
  assert.equal(canQuickFight(otherRegion, 43), false);
});

test('a damage forecast or consuming a lit ward requires full combat', () => {
  const state = beside(3, 94);
  state.cleared[2] = [101];
  const {enemy} = encounter(state, 94);
  state.atk = enemy.def + Math.ceil(enemy.hp / 2);
  state.def = enemy.atk - 3;
  assert.equal(encounter(state, 94).loss, 3);
  assert.equal(canQuickFight(state, 94), false);
  state.ward = true;
  assert.equal(encounter(state, 94).loss, 0);
  assert.equal(canQuickFight(state, 94), false);
  const prior = structuredClone(state);
  assert.throws(()=>quickFight(state, 94));
  assert.deepEqual(state, prior);
});

test('reachability, elite posts and bosses keep their normal encounters', () => {
  const distant = beside(1, 61);
  distant.floor = 3;
  distant.pos = tiles(distant).join('').indexOf('<');
  distant.cleared[2] = [101];
  assert.match(encounter(distant, 94).reason, /道路受阻/);
  assert.equal(canQuickFight(distant, 94), false);

  const elite = beside(13, 101);
  elite.cleared[13] = [73];
  assert.equal(encounter(elite, 101).enemy.elite, true);
  assert.equal(canQuickFight(elite, 101), false);

  const boss = beside(10, 32);
  boss.seals = [0];
  assert.equal(encounter(boss, 32).loss, 0);
  assert.equal(canQuickFight(boss, 32), false);
});

test('quickly defeating a familiar patrol guard applies its map effect once', () => {
  const patrol = beside(21, 27);
  patrol.cleared[21] = [18];
  assert.equal(activeFormation(patrol).kind, 'spore');
  assert.equal(encounter(patrol, 27).loss, 0);
  assert.equal(canQuickFight(patrol, 27), true);
  const normal = structuredClone(patrol);
  actOnTile(normal, 27);
  quickFight(patrol, 27);
  assert.deepEqual(patrol, normal);
  assert.equal(activeFormation(patrol), null);
  assert.match(patrol.message, /孢光消散/);
  assert.throws(()=>quickFight(patrol, 27));
  assert.deepEqual(patrol, normal);
});
