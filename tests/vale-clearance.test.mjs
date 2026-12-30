import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, command, step } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import * as terrain from '../apps/cove/vale/versions/0.1.17/package/map.js';
import { lanePaths, storyPaths } from '../apps/cove/vale/versions/0.1.17/package/battlefield.js';
import { campAware } from '../apps/cove/vale/versions/0.1.17/package/camps.js';

const hero = (g) => g.entities.find((e) => !e.team && e.kind === 'hero');
const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function* sample(route) {
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1],
      b = route[i];
    const count = Math.ceil(3 * d(a, b));
    for (let j = 0; j <= count; j++)
      yield { x: a.x + ((b.x - a.x) * j) / count, z: a.z + ((b.z - a.z) * j) / count };
  }
}

for (const id of ['vale', 'reach', 'frost', 'cinder']) {
  test(id + ' keeps first and returning packs in clearings, outside every marching and quest route', () => {
    const g = createGame({ mode: 'lanes', map: id });
    const map = { ...terrain, id };
    const roads = [...lanePaths(map), ...storyPaths(map)];
    const den = g.objectives.boss;
    for (const spot of [den, { x: map.W - den.x, z: map.H - den.z }]) {
      assert.ok(map.walkable(spot.x, spot.z, 2));
      for (const lane of g.lanes.paths) for (const point of sample(lane)) assert.ok(d(spot, point) > 8);
      for (const camp of map.camps) assert.ok(d(camp, spot) > 7);
      for (const tree of map.woods) assert.ok(d(tree, spot) > 3);
    }
    const visitor = { id: -1, team: 0 };
    const pack = g.entities.filter((e) => e.camp != null);
    for (const path of roads)
      for (const p of sample(path)) {
        Object.assign(visitor, p);
        for (const site of map.camps) assert.ok(d(site, p) > 7.5);
        for (const tree of map.woods) assert.ok(d(tree, p) > 3);
        for (const shop of map.shops) assert.ok(d(shop, p) > 3);
        for (const wolf of pack) {
          assert.ok(d(wolf, p) > 5.5);
          assert.equal(campAware(g, wolf, visitor), false);
          assert.equal(campAware(g, visitor, wolf), false);
        }
      }
    // The new formation after a clear may have one more unit than the original.
    g.entities = g.entities.filter((e) => e.kind === 'wood' || e.kind === 'keep');
    for (const i of map.camps.keys()) g.campCycles[i] = { clears: 1, at: 0.05, blocked: false };
    g.nextCampCheck = 0.05;
    step(g, 0.1);
    const revived = g.entities.filter((e) => e.camp != null);
    assert.equal(new Set(revived.map((e) => e.camp)).size, map.camps.length);
    for (const e of revived) {
      assert.ok(d(map.camps[e.camp], e) < 1.8);
      assert.ok(map.walkable(e.x, e.z, e.r));
    }
  });
}
test('a provoked guard disengages and returns to the same camp after a hero retreats', () => {
  const g = createGame({ map: 'vale' });
  const h = hero(g),
    wolf = g.entities.find((e) => e.camp === 0);
  const site = terrain.camps[0];
  Object.assign(h, { x: site.x - 3, z: site.z });
  command(g, [h.id], 'hold');
  step(g, 0.1);
  assert.equal(wolf.focus, h.id);
  command(g, [h.id], 'move', { x: site.x - 12, z: site.z });
  step(g, 5);
  assert.ok(d(h, site) > 9);
  assert.ok(d(wolf, wolf.home) < 1);
  assert.ok(!wolf.focus);
});

test('legacy parties retain wounds and timers at the new clearing after a load', () => {
  const g = createGame({ map: 'vale' });
  const wolf = g.entities.find((e) => e.camp === 0);
  const home = { ...wolf.home };
  delete g.campLayout;
  Object.assign(wolf, { x: 26, z: 42, home: { x: 26, z: 42 }, hp: 37 });
  g.campCycles[1] = { clears: 2, at: 45 };
  step(g, 0.1);
  assert.deepEqual(wolf.home, home);
  assert.equal(wolf.hp, 37);
  assert.ok(d(home, wolf) < 0.1);
  assert.equal(g.campCycles[1].at, 45);
});

test('only explicit attacks continue to the next guard on the same site and stop cancels the order', () => {
  const g = createGame({ map: 'vale', hero: 1 });
  const h = hero(g),
    [target, second] = g.entities.filter((e) => e.camp === 0),
    site = terrain.camps[0];
  Object.assign(h, { x: site.x - 8, z: site.z });
  command(g, [h.id], 'target', target.id);
  g.entities = g.entities.filter((e) => e !== target);
  step(g, 0.1);
  assert.equal(h.target, second.id);
  command(g, [h.id], 'stop');
  step(g, 0.1);
  assert.equal(h.target, null);
  assert.equal(h.clearing, undefined);
  assert.equal(h.order, 'idle');
});
