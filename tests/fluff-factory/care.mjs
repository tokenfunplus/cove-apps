import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrick, tricks } from '../../apps/cove/fluff-factory/versions/0.9.0/package/friend.js';
import { Scrub } from '../../apps/cove/fluff-factory/versions/0.9.0/package/bath.js';
import { packShelf, readShelf } from '../../apps/cove/fluff-factory/versions/0.9.0/package/shelf.js';
import { personalities } from '../../apps/cove/fluff-factory/versions/0.9.0/package/registry.js';
import { careStrings } from '../../apps/cove/fluff-factory/versions/0.9.0/package/care-strings.js';

test('all personality hints and quips exist in every locale', () => {
  assert.equal(tricks.length, personalities.length);
  for (const [, ...lines] of tricks) {
    for (const key of lines) assert.equal(careStrings[key]?.length, 3, key);
  }
});

test('a nap, a timed hug and a drop are different events', () => {
  const p = createTrick();
  assert.equal(p.start(0, 'poke', 0, false), false);
  assert.equal(p.start(0, 'brush', 1200, true), false);
  assert.equal(p.start(0, 'poke', 2000, true), true);
  assert.equal(p.start(2, 'poke', 3000, true), false);
  assert.equal(p.holdTime(2, 'poke'), 1000);
  assert.equal(p.holdTime(2, 'lift'), 0);
  assert.equal(p.holdTime(6, 'poke'), 0);
  assert.equal(p.start(6, 'lift', 4500), false);
  assert.equal(p.start(6, 'drop', 4800), true);
});

test('wiggles require two deliberate changes in direction in one lift at any scale', () => {
  for (const unit of [55, 190]) {
    const p = createTrick();
    const wiggle = (d) => p.move(1, 'lift', d * unit, 0, unit, 0);
    p.start(1, 'lift', 0);
    assert.equal(wiggle(0.35), false);
    assert.equal(wiggle(-0.33), false);
    p.start(1, 'lift', 1000);
    for (const d of [0.1, -0.1, 0.27, 0.3, -0.4]) assert.equal(wiggle(d), false);
    assert.equal(wiggle(0.35), true);
  }
});

test('the spin accumulates signed rotation over multiple swipes', () => {
  const p = createTrick();
  const turn = (d) => {
    p.start(3, 'rotate', 0);
    return p.move(3, 'rotate', d, 0, 100, 0);
  };
  for (const d of [200, -200, -210, -210]) assert.equal(turn(d), false);
  assert.equal(turn(-110), true);
});

test('brush length, rapid taps and a poke after brushing have distinct time windows', () => {
  const p = createTrick();
  const brush = (d, time) => p.move(4, 'brush', d, 0, 100, time);
  assert.equal(brush(280, 0), false);
  assert.equal(brush(-90, 3500), false);
  assert.equal(brush(240, 3800), true);
  const q = createTrick();
  for (const t of [0, 140, 1500, 1600]) assert.equal(q.start(5, 'poke', t), false);
  assert.equal(q.start(5, 'poke', 1700), true);
  const r = createTrick();
  assert.equal(r.start(7, 'poke', 0), false);
  r.move(7, 'brush', 20, 0, 100, 100);
  assert.equal(r.start(7, 'poke', 5400), false);
  r.move(7, 'brush', 20, 0, 100, 5500);
  assert.equal(r.start(7, 'poke', 5900), true);
});

test('scrubbing rewards new patches but a narrow spot can still finish the bath', () => {
  const meter = new Scrub();
  const first = meter.touch(0.1, 0.1, 0.25);
  const again = meter.touch(0.12, 0.11, 0.25) - first;
  assert.ok(first > again);
  const previous = meter.amount;
  assert.ok(Math.abs(meter.touch(-0.1, 0.1, 0.25) - previous - first) < 1e-8);
  assert.ok(meter.touch(-0.1, 0.1, 200) < 0.5);
  for (let i = 0; i < 100; i++) meter.touch(-0.1, 0.1, 0.1);
  assert.equal(meter.amount, 1);
  assert.equal(new Scrub().amount, 0);
});

test('progress belongs to each saved toy and older shelves still load', () => {
  const old = readShelf({ name: 'Finch' }).toys[0];
  assert.equal(old.baths, undefined);
  assert.equal(old.secret, undefined);
  const other = {
    ...old,
    name: 'Bee',
    strokes: [
      [
        [0.1, 0.3],
        [0.4, 0.4],
        [0.6, 0.3],
      ],
    ],
    features: [],
    baths: 3,
    secret: true,
  };
  const data = packShelf([old, other], 1, true, 'ja');
  const { toys, active } = readShelf(JSON.parse(JSON.stringify(data)));
  assert.equal(active, 1);
  assert.equal(toys[0].baths, undefined);
  assert.equal(toys[1].baths, 3);
  assert.equal(toys[1].secret, true);
  for (const count of [0, -1, 1.5, '9', Infinity]) {
    const [toy] = readShelf({ secret: 'true', baths: count }).toys;
    assert.equal(toy.secret, undefined);
    assert.equal(toy.baths, undefined);
  }
});
