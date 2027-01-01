import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTimber, shoreBirches } from '../apps/cove/vik/versions/1.0.0/package/timber.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';

const height = walkingSurface(makeField().height);
function run(walker, steps, forward = 0) {
  for (let i = 0; i < steps; i++) walker.tick(1 / 120, { forward, right: 0 });
}

test('a felled tree clears its collider, lands, and carries the walker to the jetty', () => {
  const objects = collisions();
  const [x, z, h] = shoreBirches[0];
  objects.tree(x, z, h * 0.034);
  const walker = createWalker(height, objects);
  const p = walker.p;
  walker.reset({ x, z: z + 1.7, bearing: 0 });
  assert.ok(!objects.clear(x, z));
  assert.ok(walker.castElement('axe'));
  assert.ok(objects.clear(x, z));
  assert.ok(!walker.nearTree());
  assert.equal(objects.timber.surface(p, x, z - 3), -Infinity);
  run(walker, 150);
  assert.ok(objects.timber.surface(p, x, z - 3) > 0);
  assert.equal(objects.timber.surface(p, x + 1, z - 3), -Infinity);
  run(walker, 153, 1);
  assert.ok(height(p.x, p.z) < -0.1 && p.y > 0 && !p.treading && !p.edge);
  const save = JSON.parse(JSON.stringify({ ...keepsakes(p), x: p.x, z: p.z, bearing: 0 }));
  walker.reset({ x, z: z + 1.7 });
  assert.ok(!objects.clear(x, z));
  assert.equal(p.logs.length, 0);
  walker.reset(save);
  assert.ok(p.y > 0 && Math.abs(p.z - save.z) < 0.01 && p.grounded);
  run(walker, 108, 1);
  assert.ok(p.z < -70.75 && p.z > -72.25 && p.y > 0.6 && !p.edge);
});

test('a tree falls away from the cut and follows a slope instead of making a horizontal platform', () => {
  const timber = createTimber();
  const ramp = (x) => 2 + 0.28 * x;
  timber.plant(0, 0, 9);
  const p = { x: -1, z: 0, grounded: true };
  timber.restore(p, [], ramp);
  assert.ok(timber.chop(p, ramp));
  timber.tick(p, 2);
  const a = timber.surface(p, 1, 0),
    b = timber.surface(p, 6, 0);
  assert.ok(b > a + 0.9 && b > ramp(6) && b < ramp(6) + 1);
  assert.equal(timber.surface(p, -1, 0), -Infinity);
  timber.restore(p, [], ramp);
  p.x = 1;
  assert.ok(timber.chop(p, ramp));
  timber.tick(p, 2);
  assert.ok(timber.surface(p, -6, 0) < 1.1);
  assert.equal(timber.surface(p, 1, 0), -Infinity);
});

test('a second cut from the north bank makes a diagonal crossing', () => {
  const objects = collisions();
  const walker = createWalker(height, objects);
  walker.reset({ x: 24.8, z: -76.9, bearing: Math.atan2(1.2, -0.9) });
  assert.ok(walker.castElement('axe'));
  run(walker, 150);
  run(walker, 301, 1);
  const { x, y, z, edge } = walker.p;
  assert.ok(x > 32 && x < 33.5 && z > -72 && z < -70 && !edge && y > 0.6);
});

test('saved forest roots are checked against procedural and lazy terrain, never replayed from arbitrary coordinates', () => {
  const timber = createTimber(),
    p = {};
  const flat = () => 4;
  timber.wilderness((x, z, radius, visit) => visit({ x: -610, z: 889, h: 7, gold: true }));
  timber.remote((x, z) => {
    if (x === 1210 && z === 86) timber.plant(x, z, 8);
  });
  const seed = [
    [1210, 86, 0],
    [-610, 889, Math.PI],
  ];
  timber.restore(
    p,
    [...seed, ...seed, [0, 0, 0], null, {}, ['1', 2, 0], [0, 0, NaN], [10, 5, Infinity]],
    flat,
  );
  assert.deepEqual(p.logs, seed);
  assert.ok(timber.surface(p, 1210, 83) > 4 && timber.surface(p, -610, 892) > 4);
});

test('the projected direction updates with the traveler without altering the world', () => {
  const timber = createTimber();
  const [x, z] = shoreBirches[0];
  const p = { x, z: z + 1.5, grounded: true };
  timber.restore(p, [], height);
  const north = timber.preview(p);
  assert.ok(north.dz < -0.99 && Math.abs(north.dx) < 0.01);
  p.x -= 1.5;
  const northeast = timber.preview(p);
  assert.ok(northeast.dx > 0.6 && northeast.dz < -0.6);
  assert.ok(!timber.cut(x, z));
  assert.ok(timber.chop(p, height));
  assert.deepEqual([...timber.stems], [northeast]);
  assert.ok(!timber.preview(p));
});
