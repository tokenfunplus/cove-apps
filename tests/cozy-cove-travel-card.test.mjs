import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, start } = await loadModule('island.js');
const { destinations } = await loadModule('almanac.js');
const {
  describeTravel,
  postcard,
  readCards,
  readPostcard,
  registerPostcard,
} = await loadModule('postcard.js');

test('review offers the latest return separately and leaves trips, gifts and unread status unchanged', async (t) => {
  const old = globalThis.cove;
  t.after(() => {
    if (old) globalThis.cove = old;
    else delete globalThis.cove;
  });
  let state = start();
  let review;
  globalThis.cove = {
    supports: (name) => name === 'actions.register',
    actions: {
      register(name, handler) {
        assert.equal(name, 'island.postcard');
        review = handler;
      },
    },
  };
  registerPostcard(
    () => state,
    () => state.lang ?? 'en',
  );
  assert.deepEqual(await review({}), { items: [postcard(state)] });
  const lunch = { lunch: 0, now: 100, roll: 0 };
  state = apply(state, 'sail', lunch);
  assert.deepEqual(await review({}), { items: [postcard(state)] });
  state = apply(state, 'rest');
  const first = await review({});
  assert.equal(first.items.length, 2);
  assert.equal(first.items[1].label, 'Maple\u2019s trip \u00b7 Maple Falls');
  assert.equal(readCards(first).travel.day, 2);
  state = apply(apply(apply(state, 'read-trip'), 'sail', lunch), 'rest');
  state = apply(state, 'language');
  state.charm = 'not shared';
  const before = structuredClone(state);
  const recent = await review({});
  assert.deepEqual(state, before);
  assert.equal(state.voyage.unread, true);
  assert.deepEqual(recent.items, [
    postcard(state, 'zh'),
    describeTravel(state.voyage.cards[0], 'zh').item,
  ]);
  assert.equal(recent.items[1].content.includes(destinations[0][1]), false);
  assert.ok(!JSON.stringify(recent).includes(state.charm));
  assert.equal(readCards(recent).travel.id, 1);
  assert.equal(readCards(first).travel.id, 0);
  assert.equal(readCards(first).travel.language, 'en');
});

test('all six travel scenes preserve destination, story, souvenir and day with either language and selection', () => {
  for (const [id, destination] of destinations.entries()) {
    for (const language of ['en', 'zh']) {
      for (const qty of [1, 2]) {
        const card = { id, language, day: 8, qty };
        const { item, place, story, gift, key } = describeTravel(card, language);
        assert.equal(place, destination[language === 'en' ? 0 : 1]);
        assert.equal(story, destination[language === 'en' ? 3 : 4]);
        assert.equal(key, destination[2]);
        assert.ok(
          item.content.includes(place) && item.content.includes(story) && item.content.includes(gift),
        );
        const island = postcard(start(), language);
        for (const items of [[item], [item, island], [island, item]]) {
          const saved = JSON.stringify({ items });
          assert.ok(Buffer.byteLength(saved) < 4096);
          const snapshot = JSON.parse(saved);
          const cards = readCards(snapshot);
          assert.deepEqual(cards.travel, card);
          assert.equal(Boolean(cards.island), items.length === 2);
          assert.deepEqual(readPostcard(snapshot), cards.island ?? null);
          assert.deepEqual(describeTravel(cards.travel, language).item, item);
        }
      }
    }
  }
});

test('0.3 island and 0.4 travel snapshots preserve both languages after an update', () => {
  const state = apply(start(), 'plot', 3);
  const examples = {
    en: {
      island: {
        label: 'Day 1 \u00b7 Cozy Cove',
        detail: 'Lighthouse 0/3 \u00b7 Repair the stairs\nNeeded \u00b7 Timber \u00d73, Iron \u00d72',
        content: [
          'Day 1 \u00b7 Cozy Cove',
          'Lighthouse 0/3 \u00b7 Repair the stairs',
          'Harvest 1 \u00b7 Fish 0 \u00b7 Coins 12 \u00b7 Islands 1/6',
          'Supplies held / required. Bring them to Lantern Port.',
          'Timber 0/3 \u00b7 Maple Woods',
          'Iron 0/2 \u00b7 Crystal Ridge',
          'Needed \u00b7 Timber \u00d73, Iron \u00d72',
        ].join('\n'),
      },
      travel: {
        label: 'Maple\u2019s trip \u00b7 Firefly Mill',
        detail: 'From Maple \u00b7 Day 7 \u00b7 Gift of Mushroom \u00d72',
        content: [
          'Maple\u2019s trip \u00b7 Firefly Mill',
          'From Maple \u00b7 Day 7 \u00b7 Gift of Mushroom \u00d72',
          'I lost my way at dusk. A hundred little lights walked me home.',
        ].join('\n'),
      }
    },
    zh: {
      island: {
        label: '\u7b2c 1 \u5929 \u00b7 \u6d77\u8fb9\u5c0f\u5c4b',
        detail: '\u706f\u5854 0/3 \u00b7 \u4fee\u597d\u697c\u68af\n\u8fd8\u7f3a \u6728\u6750 \u00d73\u3001\u94c1\u77ff \u00d72',
        content: [
          '\u7b2c 1 \u5929 \u00b7 \u6d77\u8fb9\u5c0f\u5c4b',
          '\u706f\u5854 0/3 \u00b7 \u4fee\u597d\u697c\u68af',
          '\u4eca\u65e5\u6536\u83b7 1 \u00b7 \u9493\u9c7c 0 \u00b7 \u91d1\u5e01 12 \u00b7 \u5230\u8bbf\u5c9b\u5c7f 1/6',
          '\u6750\u6599\u6570\u91cf\u4e3a\u5df2\u6709 / \u6240\u9700\u3002\u5e26\u9f50\u540e\u53bb\u706f\u5854\u6e2f\u3002',
          '\u6728\u6750 0/3 \u00b7 \u67ab\u53f6\u6797',
          '\u94c1\u77ff 0/2 \u00b7 \u6c34\u6676\u5cad',
          '\u8fd8\u7f3a \u6728\u6750 \u00d73\u3001\u94c1\u77ff \u00d72',
        ].join('\n'),
      },
      travel: {
        label: '\u6817\u5b50\u7684\u65c5\u884c \u00b7 \u8424\u706b\u6c34\u8f66',
        detail: '\u6817\u5b50\u6765\u4fe1 \u00b7 \u7b2c 7 \u5929 \u00b7 \u4f34\u624b\u793c \u8611\u83c7 \u00d72',
        content: [
          '\u6817\u5b50\u7684\u65c5\u884c \u00b7 \u8424\u706b\u6c34\u8f66',
          '\u6817\u5b50\u6765\u4fe1 \u00b7 \u7b2c 7 \u5929 \u00b7 \u4f34\u624b\u793c \u8611\u83c7 \u00d72',
          '\u5929\u9ed1\u65f6\u6211\u8ff7\u4e86\u8def\u3002\u4e00\u767e\u76cf\u5c0f\u706f\u966a\u6211\u8d70\u5230\u4e86\u5bb6\u3002',
        ].join('\n'),
      }
    }
  };
  for (const [language, { island, travel }] of Object.entries(examples)) {
    assert.deepEqual(postcard(state, language), island);
    const old = readCards({ items: [island] });
    assert.equal(old.island.picked, 1);
    assert.equal(old.island.language, language);
    assert.equal(old.travel, undefined);
    const card = { id: 1, day: 7, qty: 2, language };
    assert.deepEqual(describeTravel(card, language).item, travel);
    assert.deepEqual(readCards({ items: [island, travel] }), { ...old, travel: card });
  }
});

test('partial, edited and unrecognized selections use plain text instead of reconstructing an incorrect scene', () => {
  const travel = describeTravel({ id: 4, day: 7, qty: 2 }).item;
  const island = postcard(start());
  const edited = (replacement) => ({ ...travel, content: replacement });
  for (const items of [
    [],
    [null],
    [travel, travel],
    [island, island],
    [island, travel, travel],
    [edited(travel.content.replace('Day 7', 'Day 0'))],
    [edited(travel.content.replace('Day 7', 'Day 999999999999999999999'))],
    [edited(travel.content.replace('\u00d72', '\u00d73'))],
    [edited(travel.content.replace('Quartz Springs', 'Aurora Express'))],
    [edited(travel.content.split('\n')[0])],
    [island, edited(travel.content + '<script>')],
    [edited('a'.repeat(2049))],
  ])
    assert.equal(readCards({ items }), null);
  assert.equal(readCards(undefined), null);
});
