import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, request, start, summary } = await loadModule('island.js');
const { available } = await loadModule('journey.js');
const { loadState } = await loadModule('save.js');
const { firstFish, reserved, saleValue, spare } = await loadModule('supplies.js');

const reload = (s) => loadState(JSON.parse(JSON.stringify(s)));
const firstHarvest = () => apply(start(), 'plot', 3);
const dayTwoCatch = () => apply(apply(apply(start(), 'rest'), 'fish'), 'fish');
const lunch = { lunch: 1, now: 123, roll: 0.8 };

test('sell one, then sell the rest, keeping the last carrot available for Mira', () => {
  const picked = apply(firstHarvest(), 'plot', 5);
  assert.equal(saleValue(picked), 24);
  const one = reload(apply(picked, 'sellOne', 0));
  assert.equal(one.coins, picked.coins + 5);
  assert.equal(one.sold, 5);
  assert.equal(spare(one, 0), 0);
  for (const index of [0, -1, 2, 7, 1.5, '1', null]) assert.equal(apply(one, 'sellOne', index), one);
  const sold = reload(apply(one, 'sell'));
  assert.deepEqual(sold.bag, [1, 0, 0, 0, 0, 0, 0]);
  assert.equal(sold.sold, 24);
  assert.equal(sold.coins, picked.coins + 24);
  assert.equal(saleValue(sold), 0);
  assert.equal(apply(sold, 'sell'), sold);
  assert.equal(apply(sold, 'gift', 1), sold);
  const delivered = reload(apply(sold, 'deliver'));
  assert.equal(delivered.bag[0], 0);
  assert.equal(delivered.sold, 36);
  assert.equal(delivered.friends[0].hearts, 1);
  assert.equal(apply(delivered, 'reserve'), delivered);
  assert.deepEqual(picked.bag, [2, 1, 0, 0, 0, 0, 0]);
});

test('a release persists on reload, can be undone and expires at dawn', () => {
  const s = firstHarvest(),
    released = reload(apply(s, 'reserve'));
  assert.equal(released.releaseDay, released.day);
  assert.equal(spare(released, 0), 2);
  assert.equal(saleValue(released), 10);
  assert.equal(apply(released, 'sell').bag[0], 0);
  assert.equal(apply(apply(released, 'reserve'), 'sell').bag[0], 1);
  const delivered = apply(s, 'deliver');
  assert.equal(spare(delivered, 0), 1);
  assert.equal(apply(delivered, 'sell').bag[0], 0);
  const next = reload(apply(apply(apply(released, 'rest'), 'fish'), 'fish'));
  assert.equal(reserved(next, 3), 1);
  assert.equal(spare(next, 0), 2);
});

test('cooking and feeding Pip use only surplus produce and fish', () => {
  const s = apply(firstHarvest(), 'travel', 'village');
  s.trip.stock.mushroom = 2;
  const soup = apply(s, 'cook', 0);
  assert.equal(soup.bag[0], 1);
  assert.equal(available(soup, 'carrot'), 0);
  assert.equal(apply(soup, 'cook', 0), soup);
  assert.equal(apply(apply(soup, 'reserve'), 'cook', 0).bag[0], 0);
  const catchOfDay = dayTwoCatch();
  assert.equal(request(catchOfDay).index, 3);
  assert.equal(available(catchOfDay, 'fish'), 1);
  assert.equal(firstFish(catchOfDay), 4);
  const fed = reload(apply(catchOfDay, 'mem:treat'));
  assert.deepEqual(fed.bag.slice(3), [1, 0, 0, 0]);
  assert.equal(firstFish(fed), -1);
  const port = apply(catchOfDay, 'travel', 'village');
  port.trip.stock.mushroom = 2;
  const dish = reload(apply(port, 'cook', 2));
  assert.deepEqual(dish.bag.slice(3), [1, 0, 0, 0]);
  assert.equal(dish.trip.stock.mushroom, 1);
  assert.equal(apply(dish, 'cook', 2), dish);
  assert.equal(available(dish, 'fish'), 0);
});

test('the mail boat defaults to the cheapest spare fish and honors the chosen free catch', () => {
  const s = apply(dayTwoCatch(), 'fish');
  assert.deepEqual(s.bag.slice(3), [1, 1, 0, 1]);
  const defaultBoat = reload(apply(s, 'sail', lunch));
  assert.deepEqual(defaultBoat.bag.slice(3), [1, 0, 0, 1]);
  for (const fish of [3, 1, 5, 7, 4.5, '4', null]) assert.equal(apply(s, 'sail', { ...lunch, fish }), s);
  const chosen = reload(apply(s, 'sail', { ...lunch, fish: 6 }));
  assert.deepEqual(chosen.bag.slice(3), [1, 1, 0, 0]);
  assert.deepEqual(chosen.voyage, defaultBoat.voyage);
  assert.equal(apply(chosen, 'sail', lunch), chosen);
  const released = apply(s, 'reserve');
  assert.equal(firstFish(released), 3);
  assert.deepEqual(apply(released, 'sail', { ...lunch, fish: 3 }).bag.slice(3), [0, 1, 0, 1]);
  const onlyHeld = apply(dayTwoCatch(), 'sell');
  assert.equal(apply(onlyHeld, 'sail', lunch), onlyHeld);
  assert.equal(apply(onlyHeld, 'mem:treat'), onlyHeld);
  const berry = apply(apply(onlyHeld, 'rest'), 'plot', 5);
  assert.equal(request(berry).index, 1);
  assert.equal(apply(berry, 'sail', { ...lunch, lunch: 2 }), berry);
});

test('a fifth heart on delivery includes the one-time 40 coins in the wallet and journal', () => {
  const s = firstHarvest();
  s.friends[0].hearts = 4;
  const delivered = reload(apply(s, 'deliver'));
  assert.equal(delivered.friends[0].hearts, 5);
  assert.equal(delivered.coins, s.coins + 52);
  assert.equal(delivered.sold, 52);
  assert.match(summary(delivered), /earned 52 coins today/);
  assert.equal(apply(delivered, 'deliver'), delivered);
  const visit = apply(delivered, 'visit', 0);
  assert.equal(visit.coins, delivered.coins);
  assert.equal(visit.sold, 52);
});

test('the beacon starts paying 18 at the next dawn and counts once per day in the log', () => {
  const s = apply(apply(start(), 'rest'), 'travel', 'village');
  assert.equal(s.sold, 0);
  s.trip.stage = 2;
  s.trip.stock.gem = 4;
  s.trip.stock.pearl = 2;
  s.bag[2] = 1;
  const lit = reload(apply(s, 'repair', 2));
  assert.equal(lit.trip.stage, 3);
  assert.equal(lit.sold, 75);
  const morning = reload(apply(lit, 'rest'));
  assert.equal(morning.coins, lit.coins + 18);
  assert.equal(morning.sold, 18);
  assert.equal(morning.trip.daysLit, 1);
  assert.match(summary(morning), /earned 18 coins today/);
  const again = reload(apply(morning, 'rest'));
  assert.equal(again.sold, 18);
  assert.equal(again.trip.daysLit, 2);
  assert.equal(again.coins, lit.coins + 36);
});

test('reject malformed reservations, inventory, travel dates and incomplete upgrades on import', () => {
  for (const releaseDay of [-1, 2, 0.5, '1', null, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => reload({ ...start(), releaseDay }));
  for (const patch of [
    (s) => s.bag.pop(),
    (s) => (s.bag[0] = -1),
    (s) => (s.bag[2] = '1'),
    (s) => (s.album[0] = 0.25),
    (s) => (s.friends[0].hearts = 6),
    (s) => (s.street.upgrades = [1, 0, 0, 0, 0, 0]),
    (s) => delete s.street.specials,
    (s) => (s.mem.pages[0] = 1),
    (s) => (s.mem.pinned = 4),
    (s) => (s.decor.cells[0].turn = 4),
    (s) => (s.voyage.away = { id: 0, back: s.day, due: 100 }),
  ]) {
    const s = start();
    patch(s);
    assert.throws(() => reload(s), /Unrecognized island/);
  }
});
