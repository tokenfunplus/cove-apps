import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createGame,
  step,
  command,
  storyChoice,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';

const restore = (g) => JSON.parse(JSON.stringify(g));
const unit = (g, id) => g.entities.find((e) => e.id === id && e.hp > 0);
const hero = (g) => unit(g, g.story.heroId);
function follow(g, until) {
  let last;
  for (let i = 0; i < 450 && !until(); i++) {
    const h = hero(g);
    if (h) {
      const target = unit(g, g.story.enemies[0]);
      const key = [h.id, g.story.stage, target?.id].join('/');
      if (key !== last || (h.order === 'idle' && i % 12 === 0)) {
        last = key;
        assert.equal(
          command(g, [h.id], target ? 'target' : 'attackMove', target?.id ?? g.story.waypoint),
          null,
        );
      }
    }
    step(g, 0.1);
  }
  assert.ok(until(), g.story.stage);
}

function west(choice, difficulty = 0) {
  const g = createGame({ mode: 'story', hero: 0, difficulty });
  storyChoice(g, 0);
  follow(g, () => g.story.dialog?.key === 'west');
  storyChoice(g, choice);
  return g;
}

test('a prompt interception retrieves the ledger before reinforcements arrive', () => {
  let g = west(0);
  const x = g.story.waypoint.x;
  assert.equal(g.story.stage, 'courier');
  const id = g.story.rescue.target;
  command(g, [hero(g).id], 'target', id);
  step(g, 0.45);
  assert.ok(g.story.waypoint.x > x);
  g = restore(g);
  follow(g, () => g.story.rescue.done);
  assert.equal(unit(g, id), undefined);
  assert.equal(g.story.stage, 'bridge');
  assert.equal(g.story.rescue.reinforced, false);
  assert.equal(g.story.choices.proof, true);
  assert.equal(g.story.rescue.guards.length, 0);
});

test('losing the chase adds two sentries just once and never loses the ledger', () => {
  let g = west(0, 1);
  command(g, [hero(g).id], 'hold');
  step(g, 6);
  assert.equal(g.story.stage, 'escortGuard');
  assert.equal(g.story.rescue.reinforced, true);
  g = restore(g);
  follow(g, () => g.story.rescue.done);
  assert.equal(g.story.rescue.guards.length, 2);
  assert.equal(g.story.choices.proof, true);
  assert.equal(g.story.stage, 'bridge');
  assert.deepEqual(g.story.enemies, []);
});

test('breaking the stockade releases two local porters without filling permanent party slots', () => {
  const g = restore(west(1));
  assert.equal(g.story.stage, 'stockade');
  const event = g.story.rescue;
  assert.equal(unit(g, event.target).storyRole, 'stockade');
  follow(g, () => event.done);
  assert.equal(g.story.stage, 'bridge');
  assert.equal(g.story.choices.proof, false);
  assert.equal(event.freed.length, 2);
  assert.equal(g.story.party.length, 1);
  assert.ok(event.freed.every((id) => unit(g, id)?.companion && unit(g, id).storyRole === 'porter'));
  assert.ok(event.guards.every((id) => !unit(g, id) || unit(g, id).expiresAt > g.time));
  follow(g, () => g.story.stage === 'witnesses');
  assert.ok(event.freed.some((id) => unit(g, id)));
});
