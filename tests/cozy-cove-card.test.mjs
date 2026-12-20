import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, start } = await loadModule('island.js');
const { locations, stages } = await loadModule('journey.js');
const { describe, postcard, readPostcard, registerPostcard } = await loadModule('postcard.js');

test('the reviewed postcard stays frozen when the live garden and language change', async (t) => {
  let state = start();
  const previous = globalThis.cove;
  t.after(() => {
    if (previous) globalThis.cove = previous;
    else delete globalThis.cove;
  });
  let review;
  globalThis.cove = {
    supports: (method) => method === 'actions.register',
    actions: {
      register(name, handler) {
        assert.equal(name, 'island.postcard');
        review = handler;
      },
    },
  };
  registerPostcard(
    async () => state,
    () => state.lang ?? 'en',
  );
  const initial = structuredClone(state);
  const saved = await review({});
  assert.deepEqual(state, initial);
  assert.equal(saved.items.length, 1);
  assert.equal(saved.items[0].label, 'Day 1 \u00b7 Cozy Cove');
  assert.match(saved.items[0].detail, /Repair the stairs\nNeeded \u00b7 Timber \u00d73, Iron \u00d72/);
  state = apply(apply(state, 'plot', 0), 'language');
  assert.equal(readPostcard(await review({})).picked, 1);
  assert.equal(readPostcard(await review({})).language, 'zh');
  assert.equal(readPostcard(saved).picked, 0);
  assert.equal(readPostcard(saved).language, 'en');
});

test('each lighthouse objective and route survives both language round trips', () => {
  const state = start();
  state.coins = Number.MAX_SAFE_INTEGER;
  state.picked = 3;
  state.trip.visited = [...locations];
  state.trip.stock.wood = 2;
  state.trip.stock.ore = 4;
  state.bag[2] = 1;
  for (const area of locations) {
    state.trip.area = area;
    for (let i = 0; i <= stages.length; i++) {
      state.trip.stage = i;
      state.trip.daysLit = i === stages.length ? 3 : 0;
      for (const language of ['en', 'zh']) {
        const saved = { items: [postcard(state, language)] };
        const card = readPostcard(saved);
        assert.ok(Buffer.byteLength(JSON.stringify(saved)) < 2048);
        assert.equal(card.language, language);
        assert.equal(card.area, area);
        assert.equal(card.stage, i);
        assert.equal(card.daysLit, state.trip.daysLit);
        assert.equal(card.coins, state.coins);
        assert.deepEqual(describe(card, 'en').item, postcard(state, 'en'));
        assert.deepEqual(describe(card, 'zh').item, postcard(state, 'zh'));
        if (i === 0) assert.equal(describe(card, 'en').next, 'Needed \u00b7 Timber \u00d71');
        if (i === 2)
          assert.deepEqual(describe(card, 'en').supplies.at(-1), {
            key: 'flower',
            source: 'Cozy Cove',
            material: 'Sunflower',
            held: 1,
            need: 1,
          });
      }
    }
  }
});

test('review shares only the current goal, never the full game, database or charm', () => {
  const state = start();
  const original = postcard(state);
  state.charm = 'private';
  state.bond = 4;
  state.trip.stock.gem = 15;
  state.bag[4] = 99;
  assert.deepEqual(postcard(state), original);
  state.trip.stock.wood = 7;
  state.trip.stock.ore = 2;
  assert.match(postcard(state).detail, /Ready to build at Lantern Port/);
  const invalid = { ...original, content: original.content.replace('Timber 0/3', 'Timber 0/30') };
  for (const snapshot of [
    undefined,
    {},
    { items: [] },
    { items: [invalid] },
    { items: [original, original] },
    { text: '<script>' },
  ]) {
    assert.equal(readPostcard(snapshot), null);
  }
});
