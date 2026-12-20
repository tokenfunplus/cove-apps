import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './cozy-cove-modules.mjs';

const {
  decorate,
  freshDecor,
  furniture,
  pipBasket,
  places,
  plans,
  usableSpot,
  validDecor,
} = await loadModule('decor.js');
const start = (coins = 1000) => ({ coins, room: true, decor: freshDecor() });
const reload = (s) => JSON.parse(JSON.stringify(s));
function reject(s, ...actions) {
  const before = reload(s);
  for (const [k, v] of actions) {
    assert.equal(decorate(s, k, v), false);
    assert.deepEqual(s, before);
  }
}

test('Pip has a free wicker bed, with two starter pieces ready to place', () => {
  const home = start(0);
  assert.ok(validDecor(home.decor));
  assert.ok(pipBasket(home));
  assert.equal(decorate(home, 'place', { at: 1, id: 'tea' }), true);
  assert.equal(decorate(home, 'place', { at: 1, id: 'daisy' }), true);
  assert.equal(decorate(home, 'place', { at: 2, id: 'tea' }), true);
  assert.equal(home.coins, 0);
  assert.equal(home.decor.cells.filter(Boolean).length, 3);
  reject(home, ['place', { at: 2, id: 'daisy' }], ['place', { at: 1, id: 'chair' }], ['extend', 'deck']);
});

test('turns, packing and swapping update the cat perch without paying twice', () => {
  const s = start();
  assert.ok(decorate(s, 'place', { at: 4, id: 'chair' }));
  const balance = s.coins;
  assert.equal(balance, 1000 - furniture.chair[2]);
  assert.ok(decorate(s, 'turn', { at: 0 }));
  assert.ok(decorate(s, 'move', { at: 0, to: 4 }));
  assert.equal(s.decor.cells[0].id, 'chair');
  assert.equal(s.decor.cells[4].turn, 1);
  const bed = pipBasket(s);
  assert.deepEqual([bed.x, bed.z, bed.yaw], [places[4][0], places[4][2], Math.PI / 2]);
  assert.ok(decorate(s, 'pack', { at: 4 }));
  assert.equal(pipBasket(s), null);
  assert.ok(decorate(s, 'pack', { at: 0 }));
  assert.ok(decorate(s, 'place', { at: 2, id: 'chair' }));
  assert.equal(s.coins, balance);
  assert.ok(validDecor(reload(s).decor));
});

test('both expansions and every palette survive a round trip, including deck first', () => {
  for (const order of [
    ['deck', 'sunroom'],
    ['sunroom', 'deck'],
  ]) {
    let s = start(5000);
    assert.equal(places.filter((_, i) => usableSpot(s.decor, i)).length, 6);
    for (const wing of order) {
      const slot = places.findIndex((p) => p[3] === wing);
      reject(s, ['move', { at: 0, to: slot }], ['place', { at: slot, id: 'tea' }]);
      assert.ok(decorate(s, 'extend', wing));
      assert.ok(decorate(s, 'move', { at: 0, to: slot }));
      assert.ok(decorate(s, 'move', { at: slot, to: 0 }));
      s = reload(s);
      assert.ok(validDecor(s.decor));
      reject(s, ['extend', wing]);
    }
    assert.equal(s.coins, 5000 - plans.deck[2] - plans.sunroom[2]);
    for (const [at, id] of Object.keys(furniture).entries())
      if (at) assert.ok(decorate(s, 'place', { at, id }));
    for (const theme of [1, 2, 3, 0]) assert.ok(decorate(s, 'paint', theme));
    const balance = s.coins;
    assert.ok(decorate(s, 'paint', 3));
    assert.equal(balance, s.coins);
    assert.ok(validDecor(reload(s).decor));
    s.decor.deck = false;
    assert.equal(validDecor(s.decor), false);
  }
});

test('a forged spot, a closed room or invalid decor cannot alter coins or furniture', () => {
  const s = start();
  reject(
    s,
    ['move', { at: 0, to: 0 }],
    ['turn', { at: 4 }],
    ['paint', -1],
    ['paint', '2'],
    ['extend', '__proto__'],
    ['place', { at: 0, id: 'constructor' }],
    ['place', { at: 0.1, id: 'tea' }],
    ['move', { at: 0, to: 99 }],
  );
  s.room = false;
  reject(s, ['extend', 'sunroom'], ['pack', { at: 0 }]);
  for (const patch of [
    { owned: ['null'] },
    { colors: [0, 7] },
    { theme: 2 },
    { cells: [] },
    { cells: [{ id: 'basket', turn: 6 }, ...s.decor.cells.slice(1)] },
  ]) {
    assert.equal(validDecor({ ...s.decor, ...patch }), false);
  }
});
