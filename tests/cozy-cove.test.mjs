import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const {
  apply,
  availableFish,
  catchLimit,
  crops,
  dryCount,
  fish,
  furnishings,
  hearts,
  items,
  period,
  plotAction,
  raining,
  readyCount,
  request,
  start,
  summary,
  total,
} = await loadModule('island.js');

function play(state, ...steps) {
  return steps.reduce((s, step) => (Array.isArray(step) ? apply(s, ...step) : apply(s, step)), state);
}

test('a watered carrot grows once overnight and the bed can be replanted', () => {
  const first = start();
  const empty = first.plots.indexOf(null);
  const planted = apply(first, 'plot', empty);
  assert.equal(plotAction(planted, empty), 'water');
  const wet = apply(planted, 'plot', empty);
  assert.equal(plotAction(wet, empty), 'wait');
  assert.equal(apply(wet, 'plot', empty), wet);
  const next = apply(wet, 'rest');
  assert.equal(plotAction(next, empty), 'harvest');
  assert.equal(next.watered, 0);
  const harvested = apply(next, 'plot', empty);
  assert.equal(harvested.bag[0], 2);
  assert.equal(harvested.picked, 1);
  assert.equal(plotAction(harvested, empty), 'plant');
  assert.deepEqual(apply(harvested, 'plot', empty).plots[empty], planted.plots[empty]);
});

test('dry crops wait, rain waters both existing and new beds, ripe crops keep', () => {
  const first = start();
  const tomorrow = apply(first, 'rest');
  assert.deepEqual(tomorrow.plots, first.plots);
  const rainy = apply(tomorrow, 'rest');
  assert.ok(raining(rainy.day));
  assert.equal(dryCount(rainy), 0);
  assert.equal(readyCount(rainy), readyCount(first));
  const empty = rainy.plots.indexOf(null);
  const planted = play(rainy, ['seed', 1], ['plot', empty]);
  assert.equal(plotAction(planted, empty), 'wait');
  const dry = apply(planted, 'rest');
  assert.equal(dry.plots[empty].age, 1);
  assert.equal(plotAction(dry, empty), 'water');
  assert.equal(readyCount(dry), readyCount(first) + dryCount(first));
  const ripe = play(dry, ['plot', empty], 'rest');
  assert.equal(readyCount(ripe), first.plots.length);
  assert.deepEqual(play(ripe, 'rest', 'rest', 'rest', 'rest').plots, ripe.plots);
});

test("a day's fishing is capped, tracked in the field book, and renewed after sleep", () => {
  let s = start();
  let value = 0;
  for (let i = 0; i < catchLimit; i++) {
    const kind = availableFish(s);
    const slot = crops.length + kind;
    const previous = s.bag[slot];
    value += fish[kind].price;
    s = apply(s, 'fish');
    assert.equal(s.bag[slot], previous + 1);
    assert.equal(s.album[slot], s.bag[slot]);
  }
  assert.equal(apply(s, 'fish'), s);
  assert.equal(total(s), value);
  const next = apply(s, 'rest');
  assert.equal(next.caught, 0);
  assert.deepEqual(next.bag, s.bag);
  assert.equal(apply(next, 'fish').caught, 1);
});

test('selling clears the bag once, keeps discoveries and resets daily earnings after rest', () => {
  const first = start();
  const full = play(first, ['plot', 0], 'fish');
  const sold = apply(full, 'sell');
  const income = crops[first.plots[0].kind].price + fish[availableFish(first)].price;
  assert.equal(sold.coins, first.coins + income);
  assert.equal(sold.sold, income);
  assert.equal(total(sold), 0);
  assert.equal(apply(sold, 'sell'), sold);
  assert.deepEqual(sold.album, full.album);
  assert.match(summary(sold), /Sunflower/);
  assert.equal(apply(sold, 'rest').sold, 0);
});

test('one delivery a day earns a bonus without consuming time or other items', () => {
  const first = start();
  assert.equal(request(first).index, 0);
  assert.equal(request(first).reward, 12);
  assert.equal(apply(first, 'deliver'), first);
  const packed = play(first, ['plot', 3], ['plot', 0]);
  assert.equal(packed.bag[0], 2);
  const done = apply(packed, 'deliver');
  assert.equal(done.bag[0], 1);
  assert.deepEqual(done.bag.slice(1), packed.bag.slice(1));
  assert.deepEqual(done.album, packed.album);
  assert.equal(done.actions, packed.actions);
  assert.equal(done.coins, packed.coins + 12);
  assert.equal(done.sold, 12);
  assert.equal(done.letters, 1);
  assert.ok(done.delivered);
  assert.match(summary(done), /delivered a carrot to Mira/);
  assert.equal(apply(done, 'deliver'), done);
  const next = apply(JSON.parse(JSON.stringify(done)), 'rest');
  assert.equal(next.delivered, false);
  assert.doesNotMatch(summary(next), /delivered/);
  assert.equal(items[request(next).index].name, 'Silver sprat');
  const second = play(next, 'fish', 'fish', 'deliver');
  assert.equal(second.letters, 2);
  assert.equal(items[request(apply(second, 'rest')).index].name, 'Strawberry');
});

test('weekly letters only ask for fish available on that tide', () => {
  let s = start();
  for (let day = 1; day <= 28; day++) {
    const note = request(s);
    assert.ok(note.text.includes(items[note.index].name.toLowerCase()));
    assert.ok(note.reward > items[note.index].price);
    if (note.index >= crops.length) {
      const before = s.bag[note.index];
      s = play(s, 'fish', 'fish', 'fish');
      assert.deepEqual(request(s), note);
      assert.ok(s.bag[note.index] > before, 'No matching catch on day ' + day);
      s = apply(s, 'sell');
    }
    s = apply(s, 'rest');
  }
});

test('paid seeds charge on planting, with a free option when coins run out', () => {
  const s = { ...start(), coins: crops[2].cost };
  const planted = play(s, ['seed', 2], ['plot', 4]);
  assert.equal(planted.coins, 0);
  const empty = apply(planted, 'plot', 0);
  assert.equal(apply(empty, 'plot', 0), empty);
  assert.equal(play(empty, ['seed', 0], ['plot', 0]).plots[0].kind, 0);
});

test('keepsakes unlock in order and cannot be bought twice or on credit', () => {
  const first = start();
  assert.equal(apply(first, 'buy', 0), first);
  let s = { ...first, coins: furnishings.reduce((n, f) => n + f.price, 0) };
  assert.equal(apply(s, 'buy', 1), s);
  for (const [i, item] of furnishings.entries()) {
    const before = s.coins;
    s = apply(s, 'buy', i);
    assert.equal(s.owned, i + 1);
    assert.equal(s.coins, before - item.price);
    assert.equal(apply(s, 'buy', i), s);
  }
  assert.equal(s.coins, 0);
  assert.equal(apply(s, 'buy', s.owned), s);
});

test('actions preserve the original save and a JSON round trip resumes the same day', () => {
  const first = start();
  const original = structuredClone(first);
  const s = play(first, 'pet', 'fish', ['plot', 0], ['plot', 1], 'room', 'lamp', 'sound');
  assert.deepEqual(first, original);
  assert.equal(period(s), 1);
  const loaded = JSON.parse(JSON.stringify(s));
  assert.deepEqual(loaded, s);
  assert.equal(apply(loaded, 'pet'), loaded);
  const next = apply(loaded, 'rest');
  assert.equal(next.room, false);
  assert.equal(period(next), 0);
  assert.equal(hearts(apply(next, 'pet')), 2);
  assert.deepEqual(next, apply(s, 'rest'));
});
