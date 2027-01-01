import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { sealed, nextStone } from '../apps/cove/vik/versions/1.0.0/package/seals.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import {
  chests,
  chestAction,
  useMechanism,
  openChest,
} from '../apps/cove/vik/versions/1.0.0/package/treasures.js';
const field = walkingSurface(makeField().height);
const turn = chests.find((b) => b.puzzle === 'turn'),
  order = chests.find((b) => b.puzzle === 'order');
const walk = () => createWalker(field, collisions());
function approach(w, target, save = keepsakes(w.p)) {
  w.reset({ ...save, x: target.x + 2 * Math.sin(target.yaw), z: target.z + 2 * Math.cos(target.yaw) });
  w.tick(1 / 60, { forward: 0, right: 0 });
}

test('only nearby stones respond, on foot, without revealing or opening either treasure', () => {
  const w = walk(),
    p = w.p;
  for (const box of [turn, order]) {
    assert.equal(useMechanism(p), undefined);
    approach(w, box);
    assert.equal(openChest(p), undefined);
    assert.equal(useMechanism(p), 'read');
    assert.deepEqual(p.treasures, []);
    for (const s of box.stones) {
      approach(w, s);
      assert.equal(chestAction(p).i, s.i);
      assert.equal(openChest(p), undefined);
      for (const state of [
        { combat: { active: true } },
        { rideState: 'riding' },
        { grounded: false },
        { onLake: true },
        { speaker: {} },
      ])
        assert.equal(useMechanism({ ...p, ...state }), undefined);
    }
    w.reset();
  }
});

test('the star stones reset on mistakes, persist between visits, and stay open after collection', () => {
  const w = walk(),
    p = w.p;
  const tap = (i) => {
    approach(w, order.stones[i]);
    return useMechanism(p);
  };
  assert.equal(tap(0), 'light');
  assert.equal(useMechanism(p), 'read');
  assert.equal(tap(2), 'miss');
  assert.deepEqual(p.puzzles[order.id], [0, 0, 0]);
  tap(0);
  tap(1);
  const partial = keepsakes(p);
  assert.equal(tap(2), 'unlock');
  assert.ok(sealed(p, turn));
  approach(w, order);
  assert.equal(openChest(p), order.id);
  assert.equal(openChest(p), undefined);
  approach(w, order);
  assert.equal(chestAction(p), undefined);
  approach(w, order, partial);
  assert.ok(sealed(p, order));
  assert.deepEqual(p.puzzles[order.id], [1, 1, 0]);
  assert.equal(openChest(p), undefined);
  assert.equal(tap(2), 'unlock');
});

test('the three linked dials have a solution from every reachable configuration', () => {
  const w = walk(),
    p = w.p;
  approach(w, turn.stones[0]);
  assert.equal(useMechanism(p), 'light');
  assert.deepEqual(p.puzzles[turn.id], [0, 2, 2]);
  let n = 0;
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++)
      for (let c = 0; c < 4; c++) {
        if ((a + b + c) % 2) continue;
        n++;
        const values = [a, b, c];
        approach(w, turn, { puzzles: { [turn.id]: values } });
        assert.deepEqual(p.puzzles[turn.id], values);
        for (let moves = 0; sealed(p, turn); moves++) {
          assert.ok(moves < 10);
          const i = nextStone(p.puzzles[turn.id]);
          assert.ok(i >= 0 && i < 3);
          approach(w, turn.stones[i]);
          assert.ok(useMechanism(p));
        }
        assert.equal(nextStone(p.puzzles[turn.id]), -1);
        approach(w, turn);
        assert.equal(openChest(p), turn.id);
      }
  assert.equal(n, 32);
});

test('old finds remain collected and malformed lock data cannot create impossible puzzles', () => {
  const w = walk(),
    p = w.p;
  w.reset({ treasures: ['lantern', 'brooch'], equipped: [] });
  assert.deepEqual(p.equipped, []);
  assert.deepEqual(p.defeated, ['lantern']);
  assert.ok(!sealed(p, order));
  assert.ok(sealed(p, turn));
  w.reset({ puzzles: { spur: [3, 0, 0], brooch: [1, 0, 1] }, defeated: ['unknown', 'brooch'] });
  assert.deepEqual(p.puzzles, { spur: [3, 1, 2], brooch: [0, 0, 0] });
  assert.deepEqual(p.defeated, []);
});

test('spurs affect mounted sprint only while equipped', () => {
  const w = createWalker(() => 25, collisions());
  for (const active of [true, false]) {
    w.reset({ mounted: true, x: 56, z: 61, treasures: ['spur'], equipped: active ? ['spur'] : [] });
    for (const run of [false, true]) {
      for (let i = 0; i < 300; i++) w.tick(1 / 120, { forward: 1, right: 0, run });
      assert.ok(Math.abs(w.p.speed - (run ? (active ? 18 : 15) : 9)) < 0.05, w.p.speed);
    }
  }
});
