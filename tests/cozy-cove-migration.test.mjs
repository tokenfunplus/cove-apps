import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, request, start } = await loadModule('island.js');
const { reserved } = await loadModule('supplies.js');
const { previewStreet, runStreet } = await loadModule('street.js');
const { loadState, openIsland, save, readCharm, writeCharm } = await loadModule('save.js');

// Synthetic sessions captured from the earlier builds. Keep their shapes independent
// of start() so a changed default cannot also silently change the migration input.
const cottage = {
  day: 1, coins: 23, actions: 5, seed: 0, room: true, lamp: false, sound: true,
  bond: 1, pet: true, owned: 1, caught: 1, picked: 2, sold: 36, watered: 1,
  delivered: false, letters: 0,
  bag: [1, 0, 0, 1, 0, 0, 0],
  album: [1, 0, 1, 1, 0, 0, 0],
  plots: [
    null, { kind: 1, age: 1, wet: true }, { kind: 2, age: 2, wet: false },
    null, null, { kind: 1, age: 2, wet: false },
  ],
};

const farm = {
  day: 1, coins: 12, actions: 2, seed: 0, room: false, lamp: true, sound: true,
  bond: 1, pet: true, owned: 0, caught: 0, picked: 1, sold: 0, watered: 0,
  delivered: false, letters: 0,
  bag: [0, 0, 1, 0, 0, 0, 0],
  album: [0, 0, 1, 0, 0, 0, 0],
  plots: [
    null, { kind: 1, age: 1, wet: false }, { kind: 2, age: 2, wet: false },
    { kind: 0, age: 1, wet: false }, null, { kind: 1, age: 2, wet: false },
  ],
  trip: {
    area: 'farm', visited: ['farm'], gathered: [], tools: [], dishes: [0, 0, 0],
    stock: { wood: 0, apple: 0, mushroom: 0, ore: 0, gem: 0, shell: 0, pearl: 0, wool: 0 },
    stage: 0, echo: 0, dug: [[], [], []], fed: [], woven: 0, daysLit: 0,
  },
};

const traveling = {
  day: 2, coins: 4, actions: 2, seed: 0, room: false, lamp: true, sound: true,
  bond: 1, pet: false, owned: 1, caught: 2, picked: 0, sold: 0, watered: 0,
  delivered: false, letters: 1, lang: 'zh',
  bag: [0, 0, 0, 1, 1, 0, 0],
  album: [2, 1, 0, 1, 1, 0, 0],
  plots: [
    { kind: 2, age: 3, wet: false }, { kind: 1, age: 2, wet: false },
    { kind: 2, age: 3, wet: false }, null, null, null,
  ],
  trip: {
    ...farm.trip, area: 'forest', visited: ['farm', 'forest'], gathered: ['wood1'],
    stock: { ...farm.trip.stock, wood: 2 },
  },
  street: {
    lots: [null, 'cafe', null, null, 'park', null],
    visitors: 7, rank: 1, lastOpen: 1, lastVisitors: 7, lastCoins: 19,
  },
  voyage: { album: [], cards: [], away: { id: 5, back: 3, due: 1800123 }, unread: false, total: 0 },
  friends: [
    { hearts: 2, gift: 0, visit: 1 }, { hearts: 0, gift: 0, visit: 0 },
    { hearts: 0, gift: 0, visit: 0 },
  ],
};

function upgrade(old) {
  const saved = JSON.parse(JSON.stringify(old));
  const upgraded = loadState(saved);
  assert.deepEqual(saved, old);
  const expected = { ...start(), ...old };
  if (old.street) expected.street = { ...start().street, ...old.street };
  assert.deepEqual(upgraded, expected);
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(upgraded))), upgraded);
  return upgraded;
}

test('0.1 retains the occupied cottage, purchases and crops on the first excursion', () => {
  const s = upgrade(cottage);
  const forest = apply(apply(s, 'travel', 'forest'), 'gather', 'wood1');
  assert.equal(forest.room, false);
  assert.deepEqual(forest.bag, cottage.bag);
  assert.deepEqual(forest.plots, cottage.plots);
  assert.equal(forest.trip.stock.wood, 2);
  assert.equal(loadState(cottage).trip.stock.wood, 0);
});

test('0.2 restores the harvest and pet visit before a language change', () => {
  const s = upgrade(farm);
  assert.equal(apply(s, 'pet'), s);
  const chinese = apply(s, 'language');
  const reloaded = loadState(JSON.parse(JSON.stringify(chinese)));
  assert.equal(reloaded.lang, 'zh');
  assert.deepEqual(apply(reloaded, 'language'), { ...s, lang: 'en' });
});

test('0.3 keeps the bond and inventory and gives each island independent boardwalk lots', () => {
  const old = {
    ...farm, day: 25, coins: 731, lang: 'zh', owned: 2, bond: 8, pet: false,
    bag: [0, 0, 5, 0, 0, 0, 0],
    trip: { ...farm.trip, stock: { ...farm.trip.stock, wood: 11, apple: 2 } },
  };
  const a = upgrade(old);
  const b = upgrade(old);
  assert.equal(previewStreet(a).ready, true);
  assert.ok(runStreet(a, 'move', { from: 1, to: 5 }));
  assert.deepEqual(b.street.lots, [null, 'cafe', null, null, null, null]);
  assert.deepEqual(b.street, start().street);
  assert.equal(b.friends.length, 3);
  const away = apply(a, 'sail', { lunch: 0, now: 100, roll: 0 });
  assert.equal(away.voyage.away.back, 26);
  assert.equal(away.bond, 8);
  assert.equal(apply(away, 'pet').bond, 9);
  assert.equal(loadState(old).voyage.away, null);
});

test('0.4 keeps the reservation and completes an in-flight two-night voyage exactly once', () => {
  const s = upgrade(traveling);
  assert.equal(s.releaseDay, 0);
  assert.equal(reserved(s, request(s).index), 1);
  const morning = loadState(apply(s, 'rest'));
  assert.equal(morning.voyage.unread, true);
  assert.equal(morning.voyage.total, 1);
  assert.equal(morning.voyage.cards[0].day, 3);
  assert.equal(morning.trip.stock.gem, 1);
  assert.equal(apply(morning, 'homecoming', traveling.voyage.away.due), morning);
});

test('0.4 preserves a full boardwalk built before the special and postcard requirements', () => {
  const street = {
    lots: ['bakery', 'cafe', 'inn', 'florist', 'park', 'fish'],
    visitors: 217, rank: 4, lastOpen: 16, lastVisitors: 21, lastCoins: 42,
  };
  const s = upgrade({
    ...traveling, day: 17, coins: 244, street,
    voyage: { album: [], cards: [], away: null, unread: false, total: 0 },
  });
  assert.deepEqual(s.street, { ...street, upgrades: Array(6).fill(0), specials: 0 });
  assert.equal(s.coins, 244);
});

test('0.5.1 loads every field unchanged, including tea placement and milestone days', () => {
  const saved = {
    ...traveling, releaseDay: 0,
    street: { ...traveling.street, upgrades: Array(6).fill(0), specials: 1 },
    mem: {
      pages: [0, 0, 0, 0, 0, 0], festival: [0, 0, 0, 0], play: 0, treat: 0, welcomed: 0,
      stars: 0, best: 0, first: { harvest: 1, market: 1 }, pinned: null,
    },
    decor: {
      cells: [{ id: 'basket', turn: 0 }, null, { id: 'tea', turn: 0 }, ...Array(11).fill(null)],
      owned: ['basket', 'daisy', 'tea'], deck: false, sunroom: false, colors: [0, 1], theme: 0,
    },
  };
  assert.deepEqual(upgrade(saved), saved);
});

test('a stale panel cannot overwrite newer progress or a charm, and can resume after reopening', async (t) => {
  const db = new DatabaseSync(':memory:');
  const previous = globalThis.cove;
  t.after(() => {
    if (previous) globalThis.cove = previous;
    else delete globalThis.cove;
    db.close();
  });
  // Seed the actual 0.1 schema and nonzero revisions before either view opens.
  const schema = 'CREATE TABLE island (id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, body TEXT NOT NULL)';
  db.exec(schema);
  const charm =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const insert = db.prepare('INSERT INTO island VALUES(?, ?, ?)');
  insert.run(1, 9, JSON.stringify(cottage));
  insert.run(2, 5, charm);
  globalThis.cove = {
    ready: Promise.resolve(),
    sql: {
      migrate: (steps) => assert.deepEqual(steps, [[{ sql: schema, params: [] }]]),
      execute: (sql, params = []) => db.prepare(sql).run(...params),
      query: (sql, params = []) => db.prepare(sql).all(...params),
    },
  };
  // Separate module instances give each view its own revision counters.
  const panel = await loadModule('save.js?panel');
  const first = await openIsland();
  const second = await panel.openIsland();
  assert.deepEqual(first, upgrade(cottage));
  assert.deepEqual(second, first);
  assert.equal(await readCharm(), charm);
  assert.equal(await panel.readCharm(), charm);
  const harvested = apply(apply(first, 'room'), 'plot', 5);
  assert.equal(harvested.bag[1], 1);
  await save(harvested);
  await assert.rejects(panel.save(apply(second, 'travel', 'forest')), /Island changed/);
  assert.deepEqual(await panel.openIsland(), harvested);
  assert.equal(await panel.readCharm(), charm);
  await writeCharm('');
  await assert.rejects(panel.writeCharm(charm), /Photo changed/);
  assert.equal(await panel.readCharm(), '');
  await panel.writeCharm(charm);
  const resumed = apply(harvested, 'deliver');
  assert.equal(resumed.delivered, true);
  await panel.save(resumed);
  assert.deepEqual(await openIsland(), resumed);
  assert.equal(await readCharm(), charm);
});
