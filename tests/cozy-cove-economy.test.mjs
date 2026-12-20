import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { start, apply } = await loadModule('island.js');
const { loadState } = await loadModule('save.js');
const { previewStreet, shops, renovation, buildLock } = await loadModule('street.js');
const reload = (s) => loadState(JSON.parse(JSON.stringify(s)));
const plan = ['bakery', 'cafe', 'inn', 'florist', 'park', 'fish'];
const upgrade = (s, lot, level) => apply(s, 'street:upgrade', { lot, level });
function successfulStreet() {
  const s = start();
  s.day = 8;
  s.coins = 500;
  Object.assign(s.street, {
    lots: plan.slice(),
    visitors: 65,
    rank: 4,
    lastOpen: 7,
    lastVisitors: 12,
    lastCoins: 24,
  });
  return s;
}

test('each season has four optimal arrangements and no repeats among the 720 permutations', () => {
  const arrangements = (a) =>
    a.length
      ? a.flatMap((item, i) => arrangements(a.filter((_, j) => i !== j)).map((row) => [item, ...row]))
      : [[]];
  const all = arrangements(plan);
  assert.equal(all.length, 720);
  const s = successfulStreet(),
    winners = new Set();
  for (const day of [7, 14, 21, 28]) {
    const results = all.map((lots) => previewStreet({ ...s, day, street: { ...s.street, lots } }));
    const best = Math.max(...results.map((p) => p.visitors));
    const top = results.filter((p) => p.visitors === best);
    assert.equal(top.length, 4);
    for (const [index, p] of results.entries()) {
      assert.equal(p.visitors, p.base + 2 * p.links.length + p.seasonal.length + 3);
      if (p.visitors === best) {
        assert.equal(p.links.length, 7);
        winners.add(index);
      }
    }
  }
  assert.equal(winners.size, 16);
});

test('free tea funds beginnings, but the fish bar and inn also need a real dish and a postcard', () => {
  let s = start();
  const ranks = new Set();
  for (let day = 1; day <= 28; day++) {
    ranks.add(s.street.rank);
    for (const [lot, shop] of plan.entries()) s = apply(s, 'street:build', { lot, shop });
    const offer = previewStreet(s);
    assert.equal(offer.coins, offer.visitors);
    s = reload(apply(apply(s, 'street:open', 'plain'), 'rest'));
  }
  assert.deepEqual([...ranks], [1, 2, 3, 4]);
  assert.equal(s.street.rank, 4);
  assert.equal(s.street.lots.filter(Boolean).length, 4);
  assert.equal(buildLock(s, 'fish'), 'food');
  assert.equal(buildLock(s, 'inn'), 'letter');
  s = apply(s, 'plot', 3);
  s = apply(s, 'street:open', 'carrot');
  assert.equal(buildLock(s, 'fish'), null);
  s = apply(s, 'sail', { lunch: 0, roll: 0.2, now: 0 });
  s = apply(s, 'rest');
  assert.equal(buildLock(s, 'inn'), null);
  for (const [lot, shop] of plan.entries()) s = apply(s, 'street:build', { lot, shop });
  assert.deepEqual(reload(s).street.lots, plan);
  assert.equal(previewStreet(s).nextRank, null);
  assert.equal(previewStreet(s).links.length, 7);
  assert.ok(s.coins >= 0);
});

test('a letter protects its last ingredient while the boardwalk uses a spare catch', () => {
  const held = start();
  held.bag[0] = 1;
  assert.equal(previewStreet(held, 'carrot').held, true);
  assert.equal(apply(held, 'street:open', 'carrot'), held);
  let s = apply(apply(apply(held, 'rest'), 'fish'), 'fish');
  assert.deepEqual(s.bag.slice(3), [1, 1, 0, 0]);
  assert.equal(previewStreet(s, 'fish').stock, 1);
  s = apply(s, 'street:open', 'fish');
  assert.deepEqual(s.bag.slice(3), [1, 0, 0, 0]);
  assert.equal(previewStreet(s, 'fish').held, true);
  assert.equal(apply(s, 'deliver').delivered, true);
});

test('shop upgrades follow a swap and cannot charge twice or spend missing materials', () => {
  const s = successfulStreet();
  const lantern = upgrade(s, 1, 1);
  assert.equal(lantern.coins, s.coins - 60);
  assert.equal(previewStreet(lantern).visitors, previewStreet(s).visitors + 1);
  assert.equal(upgrade(lantern, 1, 1), lantern);
  assert.equal(upgrade(lantern, 1, 2), lantern);
  const moved = apply(lantern, 'street:move', { from: 1, to: 0 });
  assert.equal(renovation(moved, 0).material, 'wood');
  moved.trip.stock.wood = 1;
  const flag = reload(upgrade(moved, 0, 2));
  assert.equal(flag.trip.stock.wood, 0);
  assert.equal(flag.coins, moved.coins - 150);
  assert.equal(previewStreet(flag).upgradeBonus, 3);
  assert.equal(renovation(flag, 0), null);
  assert.equal(upgrade(flag, 0, 2), flag);
  assert.equal(upgrade(flag, 6, 1), flag);
  for (const name of plan) assert.ok(shops[name].material);
  const fresh = start();
  fresh.coins = 500;
  assert.equal(upgrade(fresh, 1, 1), fresh);
  assert.equal(upgrade(fresh, 3, 1), fresh);
  fresh.street.upgrades[1] = 1;
  assert.throws(() => reload(fresh));
});
