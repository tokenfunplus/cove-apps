import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, start, ripe } = await loadModule('island.js');
const { loadState } = await loadModule('save.js');
const { visitorOf, season } = await loadModule('almanac.js');
const { nextStep } = await loadModule('errands.js');

const reload = (s) => loadState(JSON.parse(JSON.stringify(s)));
const sail = (s, lunch = 0, roll = 0) => apply(s, 'sail', { lunch, now: 100, roll });
const sleep = (s) => reload(apply(s, 'rest'));

test('while Maple travels, Pip and the visiting friend are both available after reload', () => {
  const harvest = apply(start(), 'plot', 3);
  assert.equal(harvest.bag[0], 2);
  const s = reload(sail(apply(harvest, 'deliver')));
  assert.equal(nextStep(s).key, 'life:visit');
  assert.equal(s.friends[0].hearts, 1);
  const pet = apply(s, 'pet');
  assert.equal(pet.bond, 1);
  assert.equal(apply(pet, 'pet'), pet);
  const wet = reload(apply(pet, 'visit', 0));
  assert.equal(wet.watered, 2);
  assert.equal(wet.friends[0].hearts, 2);
  assert.equal(apply(wet, 'visit', 0), wet);
  assert.equal(apply(wet, 'visit', 1), wet);
  assert.ok(wet.plots.every((p) => !p || ripe(p) || p.wet));
  assert.deepEqual(wet.voyage, s.voyage);
  let mine = apply(wet, 'travel', 'mine');
  mine = apply(mine, 'gather', 'ore1');
  assert.equal(mine.trip.stock.ore, 2);
  assert.equal(apply(mine, 'gather', 'ore2').trip.stock.ore, 3);
  const morning = sleep(wet);
  assert.ok(morning.voyage.unread);
  assert.equal(morning.voyage.cards[0].day, 2);
  assert.ok(ripe(morning.plots[1]));
  assert.equal(apply(morning, 'pet').bond, 2);
});

test('a two-night trip spans two visits, a gift, and an enhanced return', () => {
  let s = apply(start(), 'plot', 5);
  assert.equal(s.bag[1], 1);
  s = sail(s, 2, 0.99);
  assert.equal(s.bag[1], 0);
  assert.equal(sail(s), s);
  assert.equal(s.voyage.away.due, 100 + 30 * 60000);
  assert.equal(s.voyage.away.back, 3);
  s = sleep(s);
  assert.equal(visitorOf(s), 1);
  assert.ok(s.voyage.away);
  const inside = apply(s, 'room');
  assert.equal(apply(inside, 'visit', 1), inside);
  const picnic = apply(s, 'visit', 1);
  assert.equal(picnic.trip.stock.apple, 1);
  assert.equal(apply(picnic, 'visit', 1), picnic);
  s = sleep(picnic);
  assert.equal(s.voyage.cards[0].id, 5);
  assert.equal(s.trip.stock.gem, 1);
  assert.equal(visitorOf(s), 2);
  s = apply(s, 'visit', 2);
  assert.equal(s.trip.stock.shell, 1);
  s.bag[1] = 2;
  s = apply(s, 'gift', 2);
  assert.equal(s.friends[2].hearts, 2);
  assert.equal(s.bag[1], 1);
  assert.equal(apply(s, 'gift', 2), s);
  assert.equal(sail(s), s);
  s = apply(s, 'read-trip');
  assert.equal(sail(s, 2, 0.99), s, 'The last strawberry is held for the day 3 letter');
  s = sail(apply(s, 'reserve'), 2, 0.99);
  assert.equal(s.bag[1], 0);
  assert.equal(s.voyage.away.id, 4);
  s = reload(apply(s, 'homecoming', s.voyage.away.due));
  assert.deepEqual(s.voyage.album, [4, 5]);
  assert.equal(s.trip.stock.ore, 2);
  assert.equal(s.voyage.cards[0].qty, 2);
});

test('real time completes one return, without granting a second souvenir on sleep', () => {
  let s = start();
  assert.equal(sail(s, 1), s);
  assert.equal(sail(s, 2), s);
  assert.equal(sail(s, 0, 1), s);
  s = sail(apply(s, 'fish'), 1);
  assert.equal(s.bag[3], 0);
  const due = s.voyage.away.due;
  assert.equal(apply(s, 'homecoming', due - 1), s);
  s = reload(apply(s, 'homecoming', due));
  assert.equal(s.day, 1);
  assert.equal(s.voyage.unread, true);
  assert.equal(s.voyage.total, 1);
  assert.equal(s.trip.stock.shell, 1);
  assert.equal(apply(s, 'homecoming', due + 1), s);
  assert.equal(sleep(s).trip.stock.shell, 1);
  assert.equal(sleep(s).voyage.total, 1);
});

test('friendship rewards are paid only once and the cook remembers the friendship', () => {
  let s = start();
  s.day = 2;
  s.bag[0] = 3;
  s.bag[1] = 1;
  s = apply(apply(s, 'visit', 1), 'gift', 1);
  const kitchen = apply(s, 'travel', 'village');
  assert.equal(apply(kitchen, 'cook', 1).coins, s.coins + 52);
  s.friends[1].hearts = 4;
  s = sleep(s);
  s = apply(s, 'gift', 1);
  assert.equal(s.coins, 52);
  assert.equal(s.friends[1].hearts, 5);
  s = sleep(s);
  assert.equal(apply(s, 'gift', 1), s);
  s = sleep(s);
  assert.equal(apply(s, 'visit', 1).coins, 52);
});

test('the four harvest bonuses rotate and saved visits cannot be in the future', () => {
  assert.deepEqual([1, 7, 8, 15, 22, 29].map(season), [0, 0, 1, 2, 3, 0]);
  for (const [day, plot, kind] of [
    [1, 3, 0],
    [8, 5, 1],
    [15, 0, 2],
    [22, null, 3],
  ]) {
    const s = start();
    s.day = day;
    const picked = plot === null ? apply(s, 'fish') : apply(s, 'plot', plot);
    assert.equal(
      picked.bag.reduce((a, b) => a + b),
      2,
    );
    assert.ok(picked.bag[kind] === 2 || kind === 3);
  }
  const s = sail(start());
  s.friends[0].visit = 2;
  assert.throws(() => reload(s));
  s.friends[0].visit = 0;
  s.voyage.away.back = 9;
  assert.throws(() => reload(s));
  s.voyage.away.back = 2;
  s.voyage.away.id = 6;
  assert.throws(() => reload(s));
});
