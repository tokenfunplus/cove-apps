import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, items, start } = await loadModule('island.js');
const { resources } = await loadModule('journey.js');
const { loadState } = await loadModule('save.js');
const {
  freshStreet,
  menus,
  previewStreet,
  runStreet,
  shops,
  validStreet,
} = await loadModule('street.js');

const reload = (s) => loadState(JSON.parse(JSON.stringify(s)));
const delivery = () => apply(apply(start(), 'plot', 3), 'deliver');

function reject(s, ...attempts) {
  const before = structuredClone(s);
  for (const [action, value] of attempts) {
    assert.equal(runStreet(s, action, value), false);
    assert.deepEqual(s, before);
  }
}

test('one harvest funds either starter neighbor and leaves a spring special to serve', () => {
  const s = delivery();
  assert.equal(s.coins, 24);
  assert.equal(s.bag[0], 1);
  for (const shop of ['park', 'bakery']) {
    const built = apply(s, 'street:build', { lot: 4, shop });
    assert.equal(built.coins, s.coins - shops[shop].cost);
    assert.equal(s.street.lots[4], null);
    assert.equal(previewStreet(built).links.length, 1);
  }
  const park = apply(s, 'street:build', { lot: 4, shop: 'park' });
  const before = structuredClone(park);
  const offer = previewStreet(park, 'carrot');
  assert.deepEqual(park, before);
  assert.equal(offer.visitors, 7);
  assert.equal(offer.coins, 19);
  assert.equal(offer.menuBonus, 2);
  assert.deepEqual(offer.seasonal, [4]);
  const opened = reload(apply(park, 'street:open', 'carrot'));
  assert.equal(opened.coins, 29);
  assert.equal(opened.sold, park.sold + offer.coins);
  assert.equal(opened.bag[0], 0);
  assert.equal(opened.street.visitors, 7);
  assert.equal(opened.street.specials, 1);
  assert.equal(opened.street.lastOpen, 1);
  assert.equal(apply(opened, 'street:open', 'plain'), opened);
  assert.ok(runStreet(opened, 'move', { from: 4, to: 5 }));
  assert.equal(opened.street.lastVisitors, 7);
  assert.equal(opened.street.lastCoins, 19);
  assert.equal(previewStreet(opened).ready, false);
  const tomorrow = reload(apply(opened, 'rest'));
  assert.ok(runStreet(tomorrow, 'open', 'plain'));
  assert.equal(tomorrow.street.visitors, 10);
  assert.equal(tomorrow.street.rank, 2);
  assert.equal(tomorrow.street.lastCoins, 3);
});

test('neighbors are reciprocal and count each shared edge once, with no diagonals or row wrap', () => {
  const s = delivery();
  assert.ok(runStreet(s, 'build', { lot: 3, shop: 'bakery' }));
  assert.deepEqual(previewStreet(s).links, []);
  assert.ok(runStreet(s, 'move', { from: 1, to: 2 }));
  assert.deepEqual(previewStreet(s).links, []);
  assert.ok(runStreet(s, 'move', { from: 3, to: 5 }));
  assert.deepEqual(previewStreet(s).links, [[2, 5]]);
  assert.ok(runStreet(s, 'move', { from: 2, to: 5 }));
  assert.equal(s.street.lots[5], 'cafe');
  assert.equal(s.street.lots[2], 'bakery');
  assert.deepEqual(previewStreet(s).links, [[2, 5]]);
  assert.equal(s.coins, 24 - shops.bakery.cost);
});

test('seasonal specials rotate weekly and festivals grant three extra visitors on the final day', () => {
  const s = start();
  s.bag.fill(2); // Keep a spare when a festival menu matches the daily request.
  s.trip.stock.apple = 1;
  for (const [i, menu] of ['carrot', 'berry', 'apple', 'fish', 'carrot'].entries()) {
    s.day = 7 * i + 6;
    const forecast = previewStreet(s, menu);
    assert.equal(forecast.featured, menu);
    assert.equal(forecast.menuBonus, 2);
    assert.equal(forecast.season, i % 4);
    assert.equal(forecast.festival, false);
    s.day++;
    const festival = previewStreet(s, menu);
    assert.equal(festival.festival, true);
    assert.equal(festival.visitors, forecast.visitors + 3);
    assert.equal(festival.coins, forecast.coins + 6);
  }
});

test('each menu consumes one ingredient at market value, using the cheapest catch first', () => {
  const s = start();
  s.bag.fill(1);
  s.trip.stock.apple = 1;
  for (const [menu, index] of [
    ['fish', 3],
    ['berry', 1],
    ['apple'],
    ['fish', 4],
    ['fish', 5],
    ['fish', 6],
    ['carrot', 0],
  ]) {
    const offer = previewStreet(s, menu);
    const price = menu === 'apple' ? resources.apple.price : items[index].price;
    assert.equal(offer.coins, offer.visitors * 2 + price);
    assert.ok(runStreet(s, 'open', menu));
    assert.equal(menu === 'apple' ? s.trip.stock.apple : s.bag[index], 0);
    assert.equal(previewStreet(s, menu).stock, offer.stock - 1);
    s.day++;
  }
  assert.equal(s.bag[2], 1);
  for (const menu of menus.filter((name) => name !== 'plain')) {
    assert.equal(previewStreet(s, menu).available, false);
    reject(s, ['open', menu]);
  }
});

test('Maple brings tourists from distinct destinations and the inn makes room for more', () => {
  const s = start();
  s.voyage.album = [0, 1, 1];
  assert.equal(previewStreet(s).tourists, 2);
  s.voyage.album = [0, 1, 2, 3, 4, 5];
  assert.equal(previewStreet(s).tourists, 3);
  s.coins = 500;
  while (s.street.rank < 4 && s.day < 25) {
    assert.ok(runStreet(s, 'open', 'plain'));
    s.day++;
  }
  assert.ok(runStreet(s, 'build', { lot: 0, shop: 'inn' }));
  assert.equal(previewStreet(s).tourists, 6);
});

test('invalid commands, missing goods, unaffordable builds and rank locks leave no side effects', () => {
  const s = start();
  reject(s, ['build', { lot: 2, shop: 'park' }], ['open', 'fish'], ['open', 'apple'], ['open', 'berry']);
  s.coins = 500;
  reject(
    s,
    ['build', { lot: 0, shop: 'inn' }],
    ['build', { lot: 0, shop: 'cafe' }],
    ['build', { lot: 1, shop: 'park' }],
    ['build', { lot: 6, shop: 'bakery' }],
    ['build', { lot: 3, shop: 'constructor' }],
    ['move', { from: 1, to: 1 }],
    ['move', { from: 1, to: '4' }],
    ['move', { from: 5, to: 0 }],
    ['move', { from: 1, to: -1 }],
    ['move'],
    ['open', 'toString'],
    ['open', null],
    ['unknown'],
  );
  s.coins = Number.MAX_SAFE_INTEGER;
  s.bag[0] = 2;
  reject(s, ['open', 'carrot']);
});

test('rejects malformed saves, duplicated shops, impossible ranks and future sales', () => {
  for (const value of [null, undefined, {}, 1, 'street']) assert.equal(validStreet(value), false);
  for (const patch of [
    { lots: Array(6) },
    { lots: Array(6).fill(null) },
    { lots: ['cafe'] },
    { lots: ['cafe', 'cafe', null, null, null, null] },
    { lots: ['cafe', 'inn', null, null, null, null] },
    { lots: ['cafe', '__proto__', null, null, null, null] },
    { visitors: -1 },
    { rank: 4 },
    { lastVisitors: 3 },
    { lastCoins: 0.5 },
    { lastOpen: 1 },
    { lastOpen: 1, lastVisitors: 4, lastCoins: 8, visitors: 2 },
  ])
    assert.equal(validStreet({ ...freshStreet(), ...patch }), false);
  const s = start();
  runStreet(s, 'open', 'plain');
  s.street.lastOpen = s.day + 1;
  assert.throws(() => reload(s), /Unrecognized island/);
});
