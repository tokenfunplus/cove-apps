import { offshore } from '../apps/cove/vik/versions/1.0.0/package/frontier.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../apps/cove/vik/versions/1.0.0/package/three.js';
import {
  makeField,
  grid,
  siteAt,
  waymarked,
  skySite,
  lakeSite,
  charted,
  knownCount,
  walkingSurface,
  jetty,
  centerZ,
  huts,
  sites,
  randomStream,
  trailDistance,
} from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { rounds } from '../apps/cove/vik/versions/1.0.0/package/hamlet.js';
import { conversation, greeting, identity } from '../apps/cove/vik/versions/1.0.0/package/stories.js';
import { language, setLanguage, t } from '../apps/cove/vik/versions/1.0.0/package/locale.js';
import { createVillager } from '../apps/cove/vik/versions/1.0.0/package/villager.js';
import { performanceFor } from '../apps/cove/vik/versions/1.0.0/package/acting.js';
import { grassland } from '../apps/cove/vik/versions/1.0.0/package/meadow.js';
import { breezeAt } from '../apps/cove/vik/versions/1.0.0/package/weather.js';
import { hares } from '../apps/cove/vik/versions/1.0.0/package/hares.js';
import { butterflies } from '../apps/cove/vik/versions/1.0.0/package/butterflies.js';
import { createTraveler } from '../apps/cove/vik/versions/1.0.0/package/traveler.js';

import { biome, approaches } from '../apps/cove/vik/versions/1.0.0/package/highlands.js';
import { terrainTiles } from '../apps/cove/vik/versions/1.0.0/package/terrain.js';
import { wildTile } from '../apps/cove/vik/versions/1.0.0/package/wilds.js';

import {
  bridge,
  lake,
  deckHeight,
  waterline,
  northTracks,
} from '../apps/cove/vik/versions/1.0.0/package/hinterland.js';
import { islandHeight, isle, islandBottom } from '../apps/cove/vik/versions/1.0.0/package/isle.js';
import { thermals, featherStone, canTakeFeather } from '../apps/cove/vik/versions/1.0.0/package/flight.js';
const field = makeField();
const terrain = walkingSurface(field.height);
function walk() {
  return createWalker(terrain, collisions());
}
function advance(w, seconds, input = {}, hz = 120) {
  const controls = { forward: 0, right: 0, ...input };
  for (let i = 0; i < Math.round(seconds * hz); i++) w.tick(1 / hz, controls);
}
test('land viewpoints are dry, the dive site is submerged and the fork stays walkable', () => {
  for (const [name, x, z] of sites) {
    if (name === sites[lakeSite][0]) assert.ok(terrain(x, z) < -1, name);
    else assert.ok(terrain(x, z) > 0, name);
  }
  assert.ok(trailDistance(0, 0) < 1e-8);
  const w = walk();
  advance(w, 3, { forward: 1, run: true });
  assert.ok(w.p.z < -21);
  assert.equal(w.p.y, terrain(w.p.x, w.p.z));
  advance(w, 0.5);
  assert.ok(w.p.speed < 0.01);
});
test('walk and ride through every side of the old perimeter and resume in the backcountry', () => {
  const w = walk();
  for (const mounted of [false, true]) {
    for (let i = 0; i < 8; i++) {
      const bearing = (i * Math.PI) / 4;
      w.reset({
        x: Math.sin(bearing) * 305,
        z: centerZ - Math.cos(bearing) * 305,
        bearing,
        yaw: bearing,
        mounted,
      });
      advance(w, 6, { forward: 1, run: true }, 60);
      assert.ok(Math.hypot(w.p.x, w.p.z - centerZ) > 321);
      assert.equal(w.p.edge, null);
    }
  }
  for (const [x, z] of [
    [-12840.2, 7885.4],
    [441, -1255],
    [12345, -67890.4],
  ]) {
    const y = field.height(x, z);
    w.reset({ x, z, mounted: true });
    assert.ok(w.p.mounted);
    assert.deepEqual([w.p.x, w.p.y, w.p.z], [x, y, z]);
    advance(w, 2, { forward: 1, run: true });
    assert.ok(w.p.z < z - 3);
    assert.equal(w.p.y, terrain(w.p.x, w.p.z));
  }
});

test('shared lattice, stable forest roots and distinct regions survive tile eviction', () => {
  for (const [x, z, name] of [
    [-658, -144, 'birch'],
    [613, 152, 'heath'],
    [108, -948, 'ice'],
    [442, -1250, 'snow'],
    [-172, 793, 'rock'],
  ]) {
    assert.equal(biome(x, z, terrain(x, z)), name);
    assert.ok(trailDistance(x, z) < 0.1);
  }
  const roots = wildTile(-14, -3, field.height);
  assert.ok(roots.length > 0);
  const first = field.height(-656.187, -139.111);
  for (let i = 0; i < 545; i++) wildTile(i, 39, field.height);
  assert.equal(field.height(-656.187, -139.111), first);
  assert.deepEqual(wildTile(-14, -3, field.height), roots);
  assert.equal(terrain(442, -1250), 418);
  for (const path of approaches) for (const [x, z] of path) assert.ok(trailDistance(x, z) < 0.1);
});

test('terrain patches meet at the simulation diagonal, recycle, and follow the player across quadrants', () => {
  const scene = new T.Scene();
  const stream = terrainTiles(scene, field, new T.MeshBasicMaterial());
  for (const [x, z] of [
    [0, 0],
    [440, -1250],
    [-12038, 6643],
  ]) {
    stream(x, z);
    const area = scene.children.filter((tile) => tile.visible);
    assert.ok(area.length > 0 && scene.children.length < 540);
    const close = area.find(
      (tile) =>
        x >= tile.position.x &&
        x < tile.position.x + grid * 32 &&
        z >= tile.position.z &&
        z < tile.position.z + grid * 32,
    );
    assert.ok(close);
    const { position, lod } = close.geometry.attributes;
    assert.equal(position.getX(1), grid);
    for (let i = 0; i < position.count; i++) {
      const a = close.position.x + position.getX(i),
        b = close.position.z + position.getZ(i);
      assert.equal(position.getY(i), field.height(a, b));
      const stride = Number.isInteger(a / grid / 2) ? 0 : grid;
      const cross = Number.isInteger((b - centerZ) / grid / 2) ? 0 : grid;
      const middle = 0.5 * (field.height(a - stride, b + cross) + field.height(a + stride, b - cross));
      assert.ok(Math.abs(lod.getX(i) - middle) < 0.0001);
    }
  }
});
test('camera-relative travel normalizes diagonals and decouples orbit from facing', () => {
  const a = walk(),
    b = walk();
  advance(a, 1, { forward: 1 }, 60);
  advance(b, 1, { forward: 1, right: 1 });
  assert.ok(Math.abs(Math.hypot(b.p.x, b.p.z) + a.p.z) < 0.025);
  b.look(Math.PI / 2, 0);
  advance(b, 0.6);
  assert.ok(Math.abs(b.view.yaw - Math.PI / 2) < 0.001);
  assert.ok(Math.abs(b.p.yaw - Math.PI / 4) < 0.001);
  const start = b.p.x;
  advance(b, 1, { forward: 1 });
  assert.ok(b.p.x - start > 3.5);
  a.look(2, 10);
  advance(a, 0.75);
  a.recenter();
  advance(a, 0.75);
  assert.ok(Math.abs(a.view.yaw - a.p.yaw) < 0.001);
  assert.ok(Math.abs(a.view.pitch - 0.126) < 0.001);
});
test('visiting a landmark, passing through an updraft and pressing jump twice never teach gliding', () => {
  const w = walk(),
    { p } = w;
  for (const save of [
    {},
    { x: 0, z: -18 },
    { x: 438, z: -1258, seen: [8, 12] },
    { x: -22, z: -231, metHorse: true },
    { x: featherStone.x, z: featherStone.z + 4, canGlide: 'true' },
  ]) {
    w.reset(save);
    assert.ok(!canTakeFeather(p) && !w.collectFeather());
    w.queueJump();
    w.queueJump();
    advance(w, 0.2);
    assert.ok(!p.grounded && !p.canGlide && !p.glide && !p.flight);
    w.queueJump();
    advance(w, 0.6);
    assert.ok(p.grounded && !p.flight && p.wings === 0);
  }
});
test('the waterfall feather is an explicit one-time pickup on foot with a working first launch', () => {
  const w = walk(),
    { p } = w;
  const { x, z } = featherStone;
  assert.equal(siteAt(x, z, terrain(x, z)), 8);
  assert.ok(Math.hypot(x - thermals[4].x, z - thermals[4].z) < 10);
  w.reset({ x, z: z + 2.5, mounted: true });
  assert.ok(p.mounted && !w.collectFeather());
  w.reset({ x, z: z + 2.5 });
  assert.ok(canTakeFeather(p) && !p.canGlide);
  w.queueJump();
  advance(w, 0.22);
  assert.ok(!w.collectFeather());
  advance(w, 0.88);
  assert.ok(canTakeFeather(p));
  advance(w, 1);
  assert.ok(!p.canGlide);
  assert.ok(w.collectFeather());
  assert.equal(p.featherTime, p.time);
  assert.ok(p.canGlide && !p.flight && !w.collectFeather());
  const h = p.y;
  w.queueJump();
  advance(w, 0.22);
  w.queueJump();
  advance(w, 2);
  assert.ok(p.glide && p.lift > 0.8 && p.y > h + 20);
  w.reset({ x, z: z + 2.5, canGlide: true });
  assert.ok(p.canGlide && !w.collectFeather() && !p.glide && p.featherTime < 0);
});
test('a second press glides, folding conserves momentum and redeploying never boosts altitude', () => {
  const w = createWalker(() => 30, collisions()),
    { p } = w;
  w.reset({ x: 200, z: 120, canGlide: true });
  w.queueJump();
  advance(w, 0.31);
  assert.ok(!p.grounded && !p.glide && p.y > 31.2);
  w.queueJump();
  assert.ok(p.flight && p.glide);
  advance(w, 0.32);
  assert.ok(p.wings > 0.99 && p.y < 31.4);
  const peak = p.y;
  w.queueJump();
  advance(w, 0.11);
  assert.ok(!p.glide && p.vy < 0);
  w.queueJump();
  assert.ok(p.glide && p.y < peak && p.vy < 0);
  advance(w, 2);
  assert.ok(p.grounded && !p.flight && !p.glide);
  assert.equal(p.y, 30);
  assert.equal(p.wings, 0);
});
test('a single jump still lands, and a mounted jump buffers at touchdown without wings', () => {
  const w = walk(),
    { p } = w;
  w.queueJump();
  advance(w, 1);
  assert.ok(p.grounded && !p.flight);
  w.reset({ mounted: true });
  w.queueJump();
  advance(w, 0.78);
  w.queueJump();
  advance(w, 0.15);
  assert.ok(p.mounted && !p.flight && p.vy > 4);
});
test('launch in the pasture, catch the rising air, bank and dive without mounting or snapping the camera', () => {
  const w = walk(),
    { p } = w;
  const camera = new T.PerspectiveCamera(54, 16 / 9, 0.075, 3500);
  w.reset({ metHorse: true, canGlide: true });
  w.queueJump();
  w.queueJump();
  advance(w, 3);
  assert.ok(p.glide && p.y > 48 && p.lift > 0.9);
  assert.equal(w.toggleMount(), false);
  assert.equal(w.autoRide(0), false);
  assert.ok(w.placeCamera(camera, 1 / 60) > 7);
  assert.ok(camera.position.y > p.y);
  camera.aspect = 0.5;
  camera.fov = 64;
  const gap = w.placeCamera(camera, 1 / 60);
  assert.ok((gap - 1) * camera.aspect * Math.tan((Math.PI * camera.fov) / 360) > 3.5);
  advance(w, 3.8);
  assert.ok(p.z < -40 && p.lift < 0.1 && p.vy < 0);
  advance(w, 0.6, { right: 1 });
  assert.ok(p.bank > 0.8 && p.yaw > 0.55);
  advance(w, 0.65, { dive: true });
  assert.ok(p.dive > 0.9 && p.vy < -15 && p.speed > 23);
  advance(w, 0.88, { forward: -1 });
  assert.ok(p.vy > -2.3 && p.speed < 14);
});
test('the northern updraft can be ridden from shore or the summit at multiple frame rates', () => {
  const w = walk(),
    { p } = w;
  for (const [x, z, hz] of [
    [449, -1599, 60],
    [438, -1258, 120],
    [440, -1599, 30],
  ]) {
    w.reset({ x, z, metHorse: true, canGlide: true });
    w.queueJump();
    advance(w, 0.24, {}, hz);
    w.queueJump();
    let caught = false;
    for (let i = 0; i < 41 * hz && !p.grounded; i++) {
      w.tick(1 / hz, { forward: 0, right: 0 });
      if (p.lift > 0.76) caught = true;
    }
    assert.ok(caught && p.grounded && p.island && !p.glide, JSON.stringify([x, z, p.x, p.y, p.z]));
    assert.equal(p.y, islandHeight(p.x, p.z));
    assert.equal(siteAt(p.x, p.z, p.y), skySite);
    assert.equal(w.toggleMount(), false);
    assert.equal(w.autoRide(0), false);
    const arrival = { x: p.x, z: p.z, island: true };
    w.reset(arrival);
    assert.equal(p.y, islandHeight(p.x, p.z));
    assert.ok(p.island && p.canGlide);
    for (let i = 0; i < 12 * hz && p.island; i++) w.tick(1 / hz, { forward: -1, right: 0, run: true });
    assert.ok(!p.island && !p.grounded && p.flight && !p.glide);
    w.queueJump();
    assert.equal(p.glide, true);
    w.reset({ x: arrival.x, z: arrival.z });
    assert.ok(!p.island && !p.glide && p.y < islandBottom(p.x, p.z));
    assert.notEqual(siteAt(p.x, p.z, p.y), skySite);
  }
  assert.ok(!charted(skySite, new Set([0, 14, 15, 16, 17])));
  assert.equal(knownCount(new Set([skySite])), waymarked + 1);
  assert.equal(w.previewRide(skySite), null);
  assert.equal(w.autoRide(skySite), false);
  assert.ok(thermals.every((c) => c.top > terrain(c.x, c.z)));
});
test('the wing can skim water, fly over low solids and continue below the island', () => {
  const obstacles = collisions();
  obstacles.box(isle.x, isle.z, 3, 4, 0, 5, 'house');
  const w = createWalker(() => 106, obstacles),
    { p } = w;
  w.reset({ x: isle.x, z: isle.z + 25, canGlide: true });
  w.queueJump();
  advance(w, 0.3);
  w.queueJump();
  p.y = 185;
  advance(w, 3);
  assert.ok(p.glide && p.z < isle.z - 10 && p.y < 200);
  const lake = createWalker((x, z) => (z > 0 ? 3 : -5), collisions());
  lake.reset({ x: 120, z: 3, canGlide: true });
  lake.queueJump();
  advance(lake, 0.22);
  lake.queueJump();
  advance(lake, 3);
  assert.ok(lake.p.skim > 0.8 && lake.p.y > 0);
  lake.queueJump();
  advance(lake, 0.24);
  assert.ok(lake.p.glide && lake.p.y > 0 && !lake.p.onLake);
});
test('holding sprint during takeoff does not initiate a dive until a new press', () => {
  const w = walk();
  w.reset({ canGlide: true });
  const sprint = { forward: 1, run: true };
  w.queueJump();
  advance(w, 0.25, sprint);
  w.queueJump();
  advance(w, 1.2, sprint);
  assert.ok(w.p.glide && w.p.dive < 0.2);
  advance(w, 0.12);
  advance(w, 0.34, sprint);
  assert.ok(w.p.dive > 0.8);
});
test('the jetty supports the player, lake edges slide, and invalid saves recover', () => {
  const w = walk();
  w.reset({ x: 26, z: jetty.z });
  advance(w, 4, { right: 1, run: true });
  assert.ok(w.p.x <= jetty.end && w.p.x > jetty.end - 0.1);
  assert.equal(w.p.y, jetty.top);
  assert.equal(w.p.edge, 'water');
  advance(w, 2, { right: -1, run: true });
  assert.ok(w.p.x < jetty.start);
  for (const bad of [{ x: 99, z: -96 }, { x: NaN }, { x: Infinity }, { z: -1e20 }, { x: '5' }]) {
    w.reset(bad);
    assert.equal(w.p.x, 0);
    assert.equal(w.p.z, 0);
  }
});
test('chalet walls block motion and shorten the camera boom before clipping', () => {
  const [x, z, r, s] = huts[0];
  const w = walk();
  const dx = Math.sin(r),
    dz = Math.cos(r);
  w.reset({ x: x + dx * 9, z: z + dz * 9, bearing: -r });
  advance(w, 3, { forward: 1 });
  const d = Math.hypot(w.p.x - x, w.p.z - z);
  assert.ok(d > 3.8 * s && d < 4.5 * s);
  const camera = new T.PerspectiveCamera(54, 16 / 9, 0.075, 3500);
  w.look(Math.PI, 0);
  advance(w, 0.5);
  assert.ok(w.placeCamera(camera, 0.1) < 3);
  w.recenter();
  advance(w, 0.5);
  assert.ok(w.placeCamera(camera, 0.5) > w.view.zoom * 0.96);
});
test('swept camera stays above terrain throughout a randomized hike', () => {
  const rng = randomStream(17),
    w = walk(),
    camera = new T.PerspectiveCamera(54, 16 / 9, 0.075, 3500);
  for (let i = 0; i < 1050; i++) {
    if (i % 52 === 0) {
      w.look(rng() * 4 - 2, rng() - 0.57);
      w.queueJump();
    }
    advance(w, 0.06, { forward: 1, right: 0.1, run: true });
    w.placeCamera(camera, 0.06);
    const { x, y, z } = camera.position;
    assert.ok(y > terrain(x, z) + 0.47);
    assert.ok(w.p.y >= terrain(w.p.x, w.p.z) - 1e-5);
  }
});
test('the traveler uses a finite animated skeleton during a run, jump and landing', () => {
  const w = walk(),
    avatar = createTraveler();
  for (let i = 0; i < 120; i++) {
    if (i === 30) w.queueJump();
    advance(w, 1 / 60, { forward: 1, run: true });
    avatar.update(1 / 60, w.p);
    avatar.root.updateMatrixWorld();
    avatar.root.traverse((node) => assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
  }
  assert.ok(w.p.grounded);
});

test('the shoulder camera frames both boots and head at full-body distances', () => {
  const w = walk();
  for (const aspect of [16 / 9, 410 / 740]) {
    const camera = new T.PerspectiveCamera(aspect < 1 ? 63 : 54, aspect, 0.075, 3500);
    for (const distance of [3.2, 4, 6.5, 8.25, 11.5]) {
      w.reset({ distance });
      w.placeCamera(camera, 1);
      camera.updateMatrixWorld();
      for (const h of [0, 1.83]) {
        const pt = new T.Vector3(0, w.p.y + h, 0).project(camera);
        assert.ok(
          Math.abs(pt.y) < 0.99 && Math.abs(pt.x) < 0.6,
          JSON.stringify({ aspect, distance, h, pt }),
        );
      }
    }
  }
});

test('slope-aware resting pose remains stable at the dairy and jetty', () => {
  const w = walk();
  const avatar = createTraveler(terrain);
  for (const [x, z] of [
    [0, 0],
    [-14, -23],
    [jetty.start, jetty.z],
    [32, jetty.z],
    [jetty.end, jetty.z],
  ]) {
    w.reset({ x, z });
    avatar.root.position.set(w.p.x, w.p.y, w.p.z);
    for (let i = 0; i < 60; i++) {
      advance(w, 1 / 60);
      avatar.update(1 / 60, w.p);
      avatar.root.updateMatrixWorld();
    }
    avatar.root.traverse((node) => assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
    const body = avatar.root.children.find((child) => child.isSkinnedMesh);
    body.computeBoundingBox();
    assert.ok(Math.abs(body.boundingBox.min.y) < 0.12);
    assert.ok(body.boundingBox.max.y > 1.6 && body.boundingBox.max.y < 2.1);
  }
});

test('portrait zoom frames the eyes and shoulders from either side, without turning the traveler', () => {
  const w = walk();
  for (const aspect of [16 / 9, 410 / 740]) {
    const camera = new T.PerspectiveCamera(aspect < 1 ? 63 : 54, aspect, 0.075, 3500);
    for (const bearing of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      w.reset({ bearing, distance: 1.45 });
      assert.equal(w.view.distance, 1.45);
      assert.ok(w.placeCamera(camera, 0.04) > 1.23);
      camera.updateMatrixWorld();
      const eyes = new T.Vector3(0, w.p.y + 1.61, 0).project(camera);
      assert.ok(Math.abs(eyes.y) < 0.39 && Math.abs(eyes.x) < 0.55);
      assert.equal(w.p.yaw, 0);
    }
  }
});

test('a single eight-second wind envelope has a quiet interval and a repeatable clock', () => {
  let previous = 0,
    peak = 0,
    bursts = 0;
  for (let i = 0; i < 3600; i++) {
    const t = i / 30,
      state = breezeAt(t);
    assert.equal(state.gust, breezeAt(t).gust);
    assert.ok(state.gust >= 0 && state.gust <= 1);
    if (state.age <= 0 || state.age >= 8) assert.equal(state.gust, 0);
    if (state.gust > 0 && previous === 0) bursts++;
    assert.ok(Math.abs(state.gust - previous) < 0.03);
    peak = Math.max(peak, state.gust);
    previous = state.gust;
  }
  assert.ok(peak > 0.65 && bursts >= 4);
});

test('passing the flower bed startles the butterflies and recycled cells leave no strays', () => {
  const scene = new T.Scene(),
    flock = butterflies(scene, () => 0);
  const site = { base: new T.Vector3(1, 0, 0), point: new T.Vector3(1, 0.58, 0), scale: 1, path: 1.5 };
  const camera = new T.Vector3(0, 2, 4);
  const cell = { i: 0, j: 0, batch: [null, { userData: { flowers: [site] } }] };
  const area = new Map([[0, cell]]);
  const p = { x: 0, z: 0, speed: 6 };
  flock(area, p, camera, 0.01, 1, 0);
  assert.equal(cell.butterflies.length, 1);
  assert.equal(cell.butterflies[0].escape, 1);
  flock(area, p, camera, 0.01, 1.7, 0.7);
  const obj = scene.children.find((o) => o.count > 0);
  const matrix = new T.Matrix4();
  obj.getMatrixAt(0, matrix);
  assert.ok(matrix.elements.every(Number.isFinite) && matrix.elements[13] > 0.9);
  flock(new Map(), p, camera, 0.01, 3, 0);
  assert.ok(scene.children.every((o) => o.count === 0));
});

test('the nearest hare bounds away from the player and lands on the hillside', () => {
  const scene = new T.Scene();
  const update = hares(scene, field.height);
  const start = scene.children[0].position;
  const p = { x: start.x + 0.2, z: start.z + 0.2 };
  let highest = 0;
  for (let i = 0; i < 240; i++) {
    update(p, 1 / 60, i / 60);
    const above = start.y - field.height(start.x, start.z);
    assert.ok(above >= -1e-6);
    highest = Math.max(highest, above);
  }
  assert.ok(highest > 0.25);
  assert.ok(Math.hypot(start.x - p.x, start.z - p.z) > 3.36);
  assert.ok(Math.abs(start.y - field.height(start.x, start.z)) < 0.01);
});

test('the horse grazes out of reach until an encounter and waits in place for the first mount', () => {
  const w = walk(),
    p = w.p,
    h = p.horse;
  const start = { x: h.x, z: h.z };
  assert.ok(!p.metHorse && !p.nearHorse && h.graze === 1);
  assert.ok(!w.toggleMount() && !w.autoRide() && !w.autoRide(2));
  assert.ok(Math.hypot(h.x, h.z) > 14 && Math.hypot(h.x, h.z) < 20);
  advance(w, 0.92, { forward: 1 });
  advance(w, 2.98, { forward: 1, right: 1 });
  advance(w, 0.18);
  assert.ok(p.nearHorse && h.graze === 0 && !p.metHorse);
  advance(w, 1.5, { forward: -1, right: -1 });
  assert.ok(!p.nearHorse && !w.toggleMount());
  w.reset();
  advance(w, 0.92, { forward: 1 });
  advance(w, 3.04, { forward: 1, right: 1 });
  advance(w, 0.2);
  assert.ok(w.toggleMount());
  assert.equal(p.rideState, 'approaching');
  assert.ok(!p.metHorse);
  advance(w, 2);
  assert.ok(p.metHorse && p.mounted);
  assert.equal(h.x, start.x);
  assert.equal(h.z, start.z);
  w.reset({ metHorse: p.metHorse });
  assert.ok(!p.nearHorse && w.toggleMount());
  assert.equal(p.rideState, 'calling');
});
test('calling, getting in the saddle and dismounting all preserve ground contact', () => {
  const w = walk(),
    p = w.p,
    horse = p.horse;
  w.reset({ metHorse: true });
  assert.equal(w.toggleMount(), true);
  assert.equal(p.rideState, 'calling');
  assert.equal(w.toggleMount(), false);
  advance(w, 1.55);
  assert.ok(p.mount > 0 && p.mount < 1);
  advance(w, 0.75);
  assert.equal(p.mounted, true);
  assert.equal(p.mount, 1);
  assert.equal(p.x, horse.x);
  assert.equal(p.z, horse.z);
  advance(w, 1.3, { forward: 1, run: true });
  assert.ok(p.speed > 14);
  w.queueJump();
  advance(w, 0.19, { forward: 1 });
  assert.equal(p.grounded, false);
  assert.equal(w.toggleMount(), false);
  assert.equal(horse.y, p.y);
  advance(w, 1.5, { forward: 1 });
  assert.equal(w.toggleMount(), true);
  assert.equal(horse.speed, 0);
  const { x, z } = horse;
  advance(w, 1);
  assert.ok(Math.abs(Math.hypot(p.x - x, p.z - z) - 0.9) < 1e-5);
  assert.equal(p.mounted, false);
  assert.equal(p.mount, 0);
  assert.equal(p.y, terrain(p.x, p.z));
  advance(w, 0.7, { right: -1 });
  assert.equal(horse.x, x);
  assert.equal(horse.z, z);
  assert.equal(w.toggleMount(), true);
  advance(w, 2.4);
  assert.ok(p.mounted);
});
test('automatic riding follows the camera, stops on request and never resumes on loading', () => {
  const w = walk(),
    p = w.p;
  w.reset({ metHorse: true });
  assert.ok(w.autoRide());
  advance(w, 3);
  assert.ok(p.speed > 8.75);
  w.look(0.66, 0);
  const x = p.x;
  advance(w, 1.1);
  assert.ok(p.x > x + 3);
  w.stopRide();
  advance(w, 0.75);
  assert.ok(p.speed < 0.12);
  w.autoRide();
  w.reset({ ...p });
  assert.ok(p.mounted && !p.auto && p.speed === 0);
  assert.ok(p.horse.x === p.x && p.horse.z === p.z);
  w.reset();
  assert.equal(p.mounted, false);
});
test('map riding reaches each landmark and stops on land; obstacles force clear detours', () => {
  const barriers = collisions();
  barriers.rock(1, -9, 2.5, 2.8);
  const w = createWalker(terrain, barriers),
    p = w.p;
  for (let i = 1; i < sites.length; i++) {
    w.reset({ metHorse: true });
    if (i === skySite || i === lakeSite || offshore(sites[i])) {
      assert.equal(w.autoRide(i), false);
      continue;
    }
    assert.ok(w.autoRide(i));
    const [, x, z, r] = sites[i];
    for (let n = 0; p.auto && n < (i >= 14 ? 37500 : 30000); n++) {
      w.tick(1 / 120, { forward: 0, right: 0 });
      assert.ok(p.y >= -0.12);
      if (p.mounted) assert.ok(barriers.clear(p.x, p.z, 0.65));
    }
    assert.ok(!p.auto && Math.hypot(x - p.x, z - p.z) < r, sites[i][0]);
    assert.equal(p.speed, 0);
  }
});
test('long rides rejoin the trail from the summit and plan open country in short legs', () => {
  const w = walk();
  for (const [x, z] of [
    [438, -1255],
    [2081, -3131],
  ]) {
    w.reset({ x, z, mounted: true });
    const route = w.previewRide(0);
    assert.ok(route.length < 180);
    assert.ok(w.autoRide(0));
    for (let i = 0; w.p.auto && i < 27000; i++) w.tick(1 / 60, { run: true, forward: 0, right: 0 });
    assert.ok(!w.p.auto && Math.hypot(w.p.x, w.p.z) < sites[0][3]);
  }
});
test('a mounted camera clears the head, saddle and hooves during a full orbit', () => {
  const w = walk();
  for (const bearing of [0, 1.57, 2.37, Math.PI, 4.8]) {
    for (const distance of [3.2, 6.5, 11.5]) {
      w.reset({ mounted: true, bearing, distance });
      const camera = new T.PerspectiveCamera(54, 16 / 9, 0.075, 3500);
      w.placeCamera(camera, 1);
      camera.updateMatrixWorld();
      for (const [dy, dz] of [
        [2.52, 0],
        [0.1, -0.58],
        [0.1, 0.61],
      ]) {
        const pt = new T.Vector3(0, w.p.y + dy, dz).project(camera);
        assert.ok(Math.abs(pt.y) < 1, JSON.stringify({ bearing, distance, dy, dz, y: pt.y }));
      }
    }
  }
});

test('a ridden horse clears pasture stones with a jump, but cannot run through them or leap a cliff', () => {
  for (const hz of [30, 60, 120]) {
    for (const [height, jump, pass] of [
      [0.7, false, false],
      [0.7, true, true],
      [1.27, true, true],
      [3, true, false],
    ]) {
      const objects = collisions();
      objects.rock(0, -9, 1.25, height);
      const w = createWalker(() => 0, objects);
      w.reset({ mounted: true });
      advance(w, 0.74, { forward: 1 }, hz);
      if (jump) w.queueJump();
      advance(w, 1.25, { forward: 1 }, hz);
      assert.ok(w.p.grounded);
      assert.ok(pass ? w.p.z < -11 : w.p.z > -8, 'Rock height ' + height + ' at ' + hz + ' Hz');
    }
  }
});

test('the skiff is discovered on foot, can land at the belfry and can make the return crossing', () => {
  const w = walk(),
    p = w.p;
  assert.ok(!p.lakeAction && !w.interact());
  w.reset({ x: 29, z: jetty.z, metHorse: true, bearing: Math.PI / 2 });
  assert.ok(!p.lakeAction);
  advance(w, 2, { forward: 1 });
  assert.equal(p.lakeAction, 'Board');
  assert.ok(w.interact() && !w.interact());
  advance(w, 3);
  assert.ok(!w.toggleMount() && !w.autoRide(2));
  w.queueJump();
  advance(w, 4, { forward: 1 });
  assert.ok(p.onLake && p.grounded && p.y === 0 && p.boat.power > 0.9 && p.x > 55);
  const { x, z, yaw } = p;
  w.reset({ x, z, yaw, afloat: true, bearing: yaw, metHorse: true });
  assert.equal(p.boat.mode, 'rowing');
  assert.ok(!p.boat.auto && p.boat.speed === 0);
  advance(w, 7, { forward: 1 });
  assert.equal(p.lakeAction, 'Moor');
  assert.ok(w.interact());
  advance(w, 3.6);
  assert.equal(p.deck, 1);
  assert.ok(p.canBoard && p.lakeAction === 'Climb up' && !w.toggleMount());
  w.interact();
  advance(w, 1.8);
  assert.ok(p.climbing && p.y > 1 && p.y < 4.9);
  advance(w, 2.5);
  assert.equal(p.deck, 2);
  w.reset({ x: p.x, z: p.z, deck: 2, metHorse: true });
  assert.equal(p.y, 4.92);
  advance(w, 0.94, { right: 1 });
  advance(w, 0.78, { forward: 1 });
  assert.equal(p.lakeAction, 'Ring bell');
  assert.ok(w.interact() && !w.interact());
  assert.ok(p.ringing && p.ringTime > p.time);
  advance(w, 1.7);
  assert.ok(!p.ringing && p.time > p.ringTime);
  advance(w, 0.63, { forward: -1 });
  advance(w, 0.94, { right: -1 });
  assert.equal(p.lakeAction, 'Climb down');
  w.interact();
  advance(w, 4.4);
  assert.ok(w.interact(true));
  advance(w, 2.8);
  assert.ok(w.autoRow());
  advance(w, 12);
  assert.ok(!p.boat.auto && p.lakeAction === 'Moor');
  w.interact();
  advance(w, 3.6);
  assert.ok(!p.onLake && p.z === jetty.z && p.x < jetty.end && p.metHorse);
});

test('auto-row reaches the gangways after warping to the chapel or steering around the belfry', () => {
  const w = walk(),
    p = w.p;
  function cross(deck) {
    assert.ok(w.autoRow());
    for (let i = 0; p.boat.auto && i < 30 * 60; i++) w.tick(1 / 60, { forward: 0, right: 0 });
    assert.equal(p.boat.auto, false);
    advance(w, 0.75);
    assert.equal(p.lakeAction, 'Moor');
    assert.ok(w.interact());
    advance(w, 3.7);
    assert.equal(p.deck, deck);
  }

  w.reset({ hasDial: true, orreryAwake: true });
  assert.ok(w.travelTo(new Set([lakeSite]), lakeSite));
  cross(1);
  assert.ok(w.interact(true));
  advance(w, 2.8);
  cross(0);
  assert.ok(w.interact());
  advance(w, 2.8);
  cross(1);

  for (const fromTower of [false, true]) {
    w.reset({ x: 83, z: -122, afloat: true, fromTower, yaw: 0 });
    cross(fromTower ? 0 : 1);
  }
  w.reset({ x: 35, z: -80, afloat: true, fromTower: true, yaw: 0 });
  cross(0);
  w.reset({ x: 39.8, z: jetty.z + 3.311, afloat: true, yaw: 0 });
  cross(1);
});

test('the skiff can turn in place, reverse and stop at the shore without beaching', () => {
  const w = walk(),
    p = w.p;
  w.reset({ x: 55, z: -80, afloat: true, yaw: Math.PI / 2 });
  const x = p.x;
  advance(w, 1, { right: 1 });
  assert.ok(p.yaw > 2.6 && p.x === x);
  w.autoRow();
  advance(w, 0.7, { forward: -1 });
  assert.ok(!p.boat.auto && p.boat.speed < 0 && p.z < -80);
  advance(w, 30, { forward: 1, run: true });
  assert.ok(p.boat.speed === 0 && terrain(p.x, p.z) < -0.2);
  w.reset({ x: 77, z: -103, afloat: true });
  assert.ok(!p.onLake && p.x === 0);
  w.reset({ x: 60, z: -80, deck: 2 });
  assert.ok(!p.onLake && p.x === 0);
});

test('the north country reveals each landmark independently, without a count or a marker in advance', () => {
  const seen = new Set([0, 1, 4, 12]);
  assert.equal(waymarked, 14);
  assert.equal(knownCount(seen), 14);
  assert.equal(siteAt(442, -1250, 418), 12);
  assert.equal(siteAt(583, -1728, terrain(583, -1728)), 15);
  assert.equal(siteAt(572, -1728, terrain(572, -1728)), -1);
  assert.equal(siteAt(449, -1572, terrain(449, -1572)), -1);
  assert.equal(siteAt(bridge.x, bridge.z, field.height(bridge.x, bridge.z)), -1);
  assert.equal(siteAt(bridge.x + 12, bridge.z, bridge.y), -1);
  for (const [x, z, i] of [
    [391, -2086, 17],
    [438, -1892, 16],
    [612, -1742, 15],
    [540, -1742, 14],
    [449, -1599, 14],
  ]) {
    const old = seen.size;
    const current = siteAt(x, z, terrain(x, z));
    assert.equal(current, i);
    assert.equal(charted(i, seen), seen.has(i));
    seen.add(i);
    assert.equal(knownCount(seen), 14 + seen.size - 4);
    assert.ok(charted(i, seen) && seen.size >= old);
    for (let n = waymarked; n < i; n++) assert.equal(charted(n, seen), false);
  }
});

test('walk and gallop across the suspended deck in both directions with no step at the sill', () => {
  assert.ok(terrain(438, -1930) - field.height(438, -1930) > 60);
  for (const mounted of [true, false])
    for (const direction of [-1, 1]) {
      const w = walk(),
        yaw = direction > 0 ? 0 : Math.PI;
      w.reset({ x: bridge.x, z: bridge.z + direction * 40, yaw, bearing: yaw, mounted });
      let lowest = Infinity;
      for (let i = 0; i < 1700 && direction * (w.p.z - bridge.z) > -40; i++) {
        const old = w.p.y;
        w.tick(1 / 120, { forward: 1, right: 0, run: true });
        if (Math.abs(w.p.z - bridge.z) < 36) assert.equal(w.p.y, deckHeight(w.p.z));
        assert.ok(Math.abs(w.p.y - old) < 0.08);
        lowest = Math.min(lowest, w.p.y);
      }
      assert.ok(Math.abs(lowest - 117.5) < 0.01);
      assert.ok(direction * (w.p.z - bridge.z) <= -40);
    }
});
test('the upper lake has a real shoreline and flooded legacy camps move to land nearby', () => {
  const w = walk();
  w.reset({ x: 449, z: -1599 });
  advance(w, 6, { forward: 1, run: true });
  assert.equal(w.p.edge, 'water');
  assert.ok(w.p.y > lake.y - 0.13);
  assert.ok(w.p.z > lake.z && !w.p.onLake);
  w.reset({ x: lake.x, z: lake.z, mounted: true, memory: [17] });
  assert.ok(w.p.y >= lake.y && w.p.mounted);
  assert.ok(Math.hypot(w.p.x - lake.x, w.p.z - lake.z) < 135);
  assert.equal(w.p.memory[0], 17);
  for (const path of northTracks)
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [c, d] = path[i];
      for (let n = 0; n <= 30; n++) {
        const x = a + ((c - a) * n) / 30,
          z = b + ((d - b) * n) / 30;
        assert.ok(terrain(x, z) > waterline(x, z) + 0.2);
      }
    }
});
test('the same flowers stay in place and keep their color as they come into view', () => {
  const scene = new T.Scene();
  const scroll = grassland(scene, field.height, {}, () => false);
  const flowers = new Map();
  const key = (mesh, i) => {
    const m = mesh.instanceMatrix.array.subarray(16 * i, 16 * (i + 1));
    const c = mesh.instanceColor.array.subarray(3 * i, 3 * (i + 1));
    return [m.join(','), c.join(',')].join('/');
  };
  const distant = scroll(0, 0);
  const nearMeshes = new Set([...distant.values()].flatMap((cell) => cell.batch));
  for (const mesh of scene.children) {
    if (nearMeshes.has(mesh) || !mesh.visible) continue;
    for (let i = 0; i < mesh.count; i++) flowers.set(key(mesh, i), true);
  }
  const closer = scroll(0, -20);
  let checked = 0;
  for (const { batch } of closer.values())
    for (const mesh of batch.slice(1)) {
      for (let i = 0; i < mesh.count; i++) {
        const { array } = mesh.instanceMatrix;
        const x = array[16 * i + 12],
          z = array[16 * i + 14];
        if (Math.hypot(x, z + 20) > 18 || Math.hypot(x, z) < 25) continue;
        assert.ok(flowers.has(key(mesh, i)), 'Missing blossom at ' + x + ', ' + z);
        checked++;
      }
    }
  assert.ok(checked > 100);
});

test('villagers walk their rounds and work at every stop without a player present', () => {
  const w = walk(),
    { p } = w;
  w.reset({ x: 30, z: 76 });
  const visits = rounds.map(() => new Set()),
    actions = rounds.map(() => new Set());
  for (let j = 0; j < 30 * 180; j++) {
    w.tick(1 / 30, { forward: 0, right: 0 });
    for (const n of p.locals) {
      assert.ok(Number.isFinite(n.x + n.y + n.z + n.yaw + n.look + n.work + n.speed));
      assert.equal(n.y, terrain(n.x, n.z));
      visits[n.id].add(n.target);
      if (n.work > 0.8) actions[n.id].add('working');
      if (n.speed > 0.7) actions[n.id].add('walking');
    }
  }
  rounds.forEach((route, i) => {
    assert.equal(visits[i].size, route.length, 'Incomplete route for villager ' + i);
    assert.equal(actions[i].size, 2);
  });
});

test('only a nearby villager offers a conversation, pauses their routine and remembers it afterwards', () => {
  const w = walk(),
    { p } = w;
  const [x, z] = rounds[0][0];
  assert.equal(p.neighbor, null);
  assert.ok(!w.startTalk());
  w.reset({ x, z: z + 2.2, metHorse: true });
  advance(w, 0.58);
  const n = p.locals[0],
    other = p.locals[5];
  const start = { x: other.x, z: other.z };
  assert.equal(p.neighbor, n);
  assert.ok(n.wave > 0.75);
  const intro = greeting(p, 0);
  assert.ok(w.startTalk() && !w.startTalk());
  const dialogue = conversation(p, n);
  assert.equal(dialogue.opening.text, intro);
  assert.ok(!w.toggleMount() && !w.autoRide());
  w.queueJump();
  advance(w, 1, { forward: 1, right: 1 });
  assert.ok(n.talk > 0.99 && n.speaking && p.grounded);
  assert.equal(p.x, x);
  assert.equal(p.z, z + 2.2);
  assert.equal(n.x, x);
  assert.equal(n.z, z);
  assert.ok(Math.hypot(other.x - start.x, other.z - start.z) > 0.5);
  const old = greeting(p, 5);
  const next = dialogue.ask(1);
  assert.notEqual(greeting(p, 5), old);
  assert.notEqual(next.choices[1].label, dialogue.opening.choices[1].label);
  assert.equal(dialogue.ask(1).choices.length, 1);
  assert.equal(dialogue.ask(1), undefined);
  w.endTalk();
  advance(w, 2, { forward: -1 });
  assert.equal(p.neighbor, null);
  assert.ok(!w.startTalk());
  advance(w, 4);
  assert.ok(Math.hypot(n.x - x, n.z - z) > 1);
  w.reset({ memory: p.memory });
  assert.notEqual(greeting(p, 0), intro);
  assert.notEqual(greeting(p, 5), old);
  assert.equal(p.speaker, null);
});

test('talk stays unavailable through obstacles, on horseback, while rowing and in the air', () => {
  const [x, z] = rounds[0][0];
  const c = collisions();
  c.tree(x, z + 1, 0.3);
  const blocked = createWalker(terrain, c);
  blocked.reset({ x, z: z + 2 });
  assert.ok(!blocked.startTalk());
  const w = walk(),
    { p } = w;
  w.reset({ x, z: z + 2, mounted: true });
  assert.ok(p.mounted && !w.startTalk());
  w.reset({ x, z: z + 2 });
  w.queueJump();
  advance(w, 0.15);
  assert.ok(!w.startTalk());
  w.reset({ x: 55, z: -80, afloat: true });
  assert.ok(!w.startTalk());
  const before = greeting(p, 2);
  w.reset({ bellRung: true });
  assert.notEqual(greeting(p, 2), before);
});

test('the default is English and all three editions share topic progress and conditional greetings', () => {
  assert.equal(language(), 'en');
  const known = { memory: Array(rounds.length).fill(31), bellRung: true };
  const names = new Set();
  try {
    for (const lang of ['en', 'zh', 'ja']) {
      setLanguage(lang);
      const script = lang === 'en' ? /[a-z]/i : /[\u3040-\u30ff\u3400-\u9fff]/;
      for (const [site] of sites) assert.match(t(site), script);
      for (let id = 0; id < rounds.length; id++) {
        const n = { id, time: 7 },
          p = { memory: Array(rounds.length).fill(0) };
        const chat = conversation(p, n);
        names.add(chat.name);
        assert.equal(chat.name, identity(id).name);
        assert.ok(t('Talk to {name}', { name: chat.name }).includes(chat.name));
        for (const text of [chat.name, chat.job, chat.opening.text, greeting(p, id), greeting(known, id)]) {
          assert.match(text, script);
        }
        assert.notEqual(chat.opening.text, greeting(p, id));
        assert.equal(n.utterance.cue, -1);
        let current = chat.opening;
        for (const topic of [1, 0, 1, 0]) {
          assert.match(current.choices.find((c) => c.topic === topic).label, script);
          current = chat.ask(topic);
          assert.match(current.text, script);
          assert.ok(n.voice > 1 && n.voice <= 6.5 && n.utterance.beats.length > 1);
        }
        assert.equal(current.choices.length, 0);
        assert.equal(p.memory[id], 31);
        if (id !== 3) assert.notEqual(greeting(known, id), identity(id).again);
      }
    }
    assert.equal(names.size, 3 * rounds.length);
    const p = { memory: Array(rounds.length).fill(0) };
    conversation(p, { id: 0, time: 1 }).ask(1);
    setLanguage('zh');
    assert.notEqual(greeting(p, 5), identity(5).first);
    setLanguage('unknown');
    assert.equal(language(), 'en');
    assert.equal(t('High Pasture'), 'High Pasture');
  } finally {
    setLanguage('en');
  }
});

test('eye contact, mouth beats and gestures settle after a line and reset when interrupted', () => {
  for (const hz of [30, 60]) {
    const w = walk(),
      { p } = w;
    const [x, z] = rounds[0][0];
    w.reset({ x, z: z + 2.1 });
    assert.ok(w.startTalk());
    const n = p.speaker,
      chat = conversation(p, n),
      sample = performanceFor(n.id);
    const maxima = { open: 0, blink: 0, turn: 0, hand: 0 };
    let expression;
    const run = (seconds) => {
      for (let i = 0; i < seconds * hz; i++) {
        advance(w, 1 / hz);
        expression = sample(1 / hz, n);
        assert.ok(Object.values(expression).every(Number.isFinite));
        for (const key in maxima) maxima[key] = Math.max(maxima[key], Math.abs(expression[key]));
      }
    };
    run(n.voice + 1);
    assert.ok(maxima.blink > 0.9 && maxima.turn > 0.1 && maxima.open > 0.4 && maxima.hand > 0.5);
    assert.ok(!n.speaking && expression.open < 0.001 && Math.abs(expression.turn) < 0.001);
    const oldLine = n.utterance;
    chat.ask(1);
    run(0.5);
    assert.notEqual(n.utterance, oldLine);
    assert.ok(n.speaking && n.utterance.cue === 2);
    w.endTalk();
    run(1);
    assert.ok(!n.utterance && !n.speaking && expression.open < 0.001 && expression.hand < 0.01);
  }
});
test('all villager rigs respond to wind and stay finite during conversation', () => {
  const { p } = walk();
  for (const n of p.locals) {
    const model = createVillager(n.id);
    const mesh = model.root.children.find((part) => part.isSkinnedMesh);
    const pose = (dt) => {
      model.update(dt, n);
      model.root.updateMatrixWorld(true);
      mesh.skeleton.update();
      assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite));
      return mesh.skeleton.boneMatrices;
    };
    assert.equal(n.eyeHeight, model.eyeHeight);
    // Same instant and stance, only the gust changes. Use a full step to
    // settle the secondary motion as if the camera had just approached.
    n.wind = 0;
    const still = pose(0.35).slice();
    n.wind = 1;
    assert.notDeepEqual(pose(0.35), still);
    const chat = conversation(p, n);
    n.speaking = true;
    n.work = 0;
    n.talk = 1;
    for (const topic of [0, 0, 1, 1]) {
      chat.ask(topic);
      const duration = n.voice;
      for (let i = 1; i <= 60; i++) {
        n.time = n.utterance.start + (duration * i) / 60;
        n.voice = duration * (1 - i / 60);
        n.speaking = n.voice > 0;
        pose(duration / 60);
      }
    }
  }
});
