import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { start } = await loadModule('island.js');
const { holidays } = await loadModule('memories.js');
const {
  describeFestival,
  describeTravel,
  postcard,
  readCards,
  registerPostcard,
} = await loadModule('postcard.js');

test('review keeps a festival preview private and offers only the latest completed stamp', async (t) => {
  const previous = globalThis.cove;
  t.after(() => {
    if (previous) globalThis.cove = previous;
    else delete globalThis.cove;
  });
  const state = start();
  let review;
  globalThis.cove = {
    supports: (key) => key === 'actions.register',
    actions: {
      register: (name, fn) => {
        assert.equal(name, 'island.postcard');
        review = fn;
      },
    },
  };
  registerPostcard(
    () => state,
    () => state.lang ?? 'en',
  );
  state.mem.welcomed = 1;
  assert.deepEqual((await review({})).items, [postcard(state)]);
  state.day = 29;
  state.mem.festival = [7, 14, 21, 28];
  state.voyage.cards = [{ id: 3, day: 27, qty: 2 }];
  const snapshot = await review({});
  assert.deepEqual(snapshot.items, [
    postcard(state),
    describeTravel(state.voyage.cards[0]).item,
    describeFestival({ day: 28 }).item,
  ]);
  state.mem.festival[0] = 35;
  state.day = 35;
  state.lang = 'zh';
  const newer = await review({});
  assert.deepEqual(readCards({ items: [newer.items[2]] }), {
    festival: { id: 0, day: 35, language: 'zh' },
  });
  assert.deepEqual(readCards(snapshot).festival, { id: 3, day: 28, language: 'en' });
  assert.equal(JSON.stringify(snapshot).includes('welcomed'), false);
});

test('every subset of the three reviewed cards stays readable with the original day and story', () => {
  for (const language of ['en', 'zh'])
    for (const [id, event] of holidays.entries()) {
      const day = (id + 1) * 7;
      const stamp = describeFestival({ day }, language);
      assert.equal(stamp.story, event[language === 'zh' ? 6 : 5]);
      const options = [
        postcard(start(), language),
        describeTravel({ id: 1, day: 7, qty: 2 }, language).item,
        stamp.item,
      ];
      for (let mask = 1; mask <= 7; mask++) {
        const items = options.filter((_, i) => mask & (1 << i)).reverse();
        const payload = JSON.stringify({ items });
        assert.ok(Buffer.byteLength(payload) < 4096);
        const cards = readCards(JSON.parse(payload));
        assert.equal(!!cards.island, !!(mask & 1));
        assert.equal(!!cards.travel, !!(mask & 2));
        if (mask & 4) assert.deepEqual(cards.festival, { day, language, id });
        else assert.equal(cards.festival, undefined);
      }
    }
});

test('edited stories, impossible dates, unknown types and duplicate cards stay in plain text', () => {
  const stamp = describeFestival({ day: 14 }).item;
  for (const content of [
    '',
    'Unsupported',
    stamp.content + '!',
    stamp.content.replace('14', '7'),
    stamp.content.replace('14', '15'),
    stamp.content.replace('14', '0'),
    stamp.content.replace('14', '9'.repeat(20)),
  ]) {
    assert.equal(readCards({ items: [{ ...stamp, content }] }), null);
  }
  assert.equal(readCards({ items: [stamp, stamp] }), null);
});
