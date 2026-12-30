import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, step, command } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { explored, progress } from '../apps/cove/vale/versions/0.1.17/package/scouting.js';
import * as world from '../apps/cove/vale/versions/0.1.17/package/map.js';

const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
const snapshot = () =>
  JSON.stringify({ ...world, river: Array.from({ length: world.H }, (_, z) => world.riverX(z)) });

test('returning to a frontier restores the same terrain and every generated landmark', () => {
  for (const seed of [0, 1, 89591, 0xffffffff]) {
    world.selectMap('wilds', seed);
    assert.equal(world.mapSeed, seed);
    const first = snapshot();
    world.selectMap('wilds', seed + 1);
    assert.notEqual(first, snapshot());
    world.selectMap('vale');
    assert.equal(world.mapSeed, 0);
    assert.deepEqual(world.posts, []);
    assert.deepEqual(world.prospects, []);
    world.selectMap('wilds', seed);
    assert.equal(first, snapshot());
  }
});

test('each possible enemy town can be occupied independently of the home town', () => {
  const towns = new Set();
  for (let seed = 0; seed < 72; seed++) {
    world.selectMap('wilds', seed);
    const { W, H, prospects, starts, bridges, mines, woods, shops, camps, posts, walkable, riverX } = world;
    assert.deepEqual(
      [W, H, prospects.length, bridges.length, mines.length, camps.length, shops.length, posts.length],
      [176, 132, 5, 5, 12, 28, 6, 2],
    );
    assert.equal(bridges[2], H / 2);
    assert.equal(riverX(bridges[2]), W / 2);
    const goal = prospects.findIndex((p) => !distance(p, starts[1]));
    assert.ok(goal >= 0);
    towns.add(Math.round((starts[0].z - 20) / 23) * 5 + goal);
    for (const p of [...mines, ...woods, ...shops, ...camps, ...posts]) assert.ok(walkable(p.x, p.z, 1.8));
    for (const [i, h] of starts.entries()) {
      assert.equal(distance(h, mines[i]), Math.hypot(7, 5));
      assert.ok(woods.some((p) => distance(h, p) < 11));
      assert.ok(distance(h, camps[i]) >= 17 && distance(h, camps[i]) < 25);
      assert.equal(camps[i].tier, 1);
      assert.equal(camps[2 + i].tier, 2);
      assert.equal(distance(camps[2 + i], mines[2 + i]), 6);
      assert.ok(distance(h, mines[2 + i]) > 26);
    }
    // The rival's dedicated expansion plot must stay free of static obstacles.
    const site = { x: mines[3].x - 3, z: mines[3].z - 6 };
    assert.ok(walkable(site.x, site.z, 1.8));
    for (const p of [...woods, ...mines, ...shops]) assert.ok(distance(site, p) > 4.6);
    for (const p of posts) assert.ok(distance(site, p) > 6.05);
  }
  assert.ok(towns.size >= 20);
});

function* renderedRoads() {
  for (const [, x, z, ...points] of world.roads) {
    let a = x,
      b = z;
    for (let i = 0; i < points.length; i += 6) {
      const [c, d, e, f, g, h] = points.slice(i, i + 6);
      for (let j = 0; j <= 55; j++) {
        const t = j / 55,
          u = 1 - t;
        const p = {
          x: u ** 3 * a + 3 * u * u * t * c + 3 * u * t * t * e + t ** 3 * g,
          z: u ** 3 * b + 3 * u * u * t * d + 3 * u * t * t * f + t ** 3 * h,
        };
        yield p;
        yield { x: world.W - p.x, z: world.H - p.z };
      }
      a = g;
      b = h;
    }
  }
}

test('forest clusters and resting packs leave every painted route and crossing clear', () => {
  for (const seed of [0, 2, 8, 53, 311, 4979, 90211, 310033348]) {
    world.selectMap('wilds', seed);
    for (const p of renderedRoads()) {
      assert.ok(world.walkable(p.x, p.z, 0.5));
      for (const c of world.camps) assert.ok(distance(c, p) > 8);
      for (const t of world.woods) assert.ok((t.x - p.x) ** 2 + (t.z - p.z) ** 2 > 3 ** 2);
    }
  }
});

test('resuming a frontier after another seed preserves both resource gathering and a scouting order', () => {
  const first = createGame({ map: 'wilds', seed: 11 });
  const party = first.entities
    .filter((e) => e.team === 0 && ['hero', 'guard'].includes(e.kind))
    .map((e) => e.id);
  const startGold = first.sides[0].gold;
  const target = world.camps[0];
  assert.equal(command(first, party, 'attackMove', target), null);
  step(first, 2);
  const resumed = JSON.parse(JSON.stringify(first));
  step(first, 22);
  const second = createGame({ map: 'wilds', seed: 42 });
  assert.equal(world.mapSeed, 42);
  step(resumed, 22);
  assert.equal(world.mapSeed, 11);
  assert.equal(resumed.sides[0].camps, 1);
  assert.ok(resumed.sides[0].gold > startGold);
  assert.ok(resumed.sides[1].camps >= 1);
  assert.deepEqual(resumed.sides, first.sides);
  assert.deepEqual(resumed.entities, first.entities);
  step(second, 1);
  assert.equal(world.mapSeed, 42);
  assert.notDeepEqual(world.camps[0], target);
});

test('a recalled scout leaves the economy running and a later patrol can reveal the hidden keep', () => {
  let g = createGame({ map: 'wilds', seed: 8 });
  const [home, keep] = world.starts;
  assert.equal(explored(g, home), true);
  assert.equal(explored(g, keep), false);
  const initial = progress(g);
  const gold = g.sides[0].gold;
  command(g, [], 'scout');
  const soldier = g.entities.find((e) => e.id === g.survey.guard);
  assert.equal(soldier.kind, 'guard');
  step(g, 8);
  assert.ok(g.sides[0].gold > gold);
  assert.ok(progress(g) > initial);
  command(g, [], 'scout');
  assert.equal(soldier.order, 'defend');
  assert.equal(g.survey.guard, null);
  assert.equal(g.survey.keep, false);
  const seen = g.survey.area;
  g = JSON.parse(JSON.stringify(g));
  command(g, [], 'scout');
  for (let i = 0; i < 100 && g.survey.guard; i++) step(g, 1);
  assert.ok(g.survey.area > seen);
  assert.equal(g.survey.keep, true);
  assert.equal(explored(g, keep), true);
  assert.equal(g.survey.guard, null);
  assert.ok(world.prospects.filter((_, i) => g.survey.checked & (1 << i)).length >= 2);
  step(g, 4);
  assert.equal(explored(g, keep), true);
});
