import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { keepsakes, plantFlag } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { grazing, paces } from '../apps/cove/vik/versions/1.0.0/package/riding.js';
import { createHorse } from '../apps/cove/vik/versions/1.0.0/package/horse.js';
import { lake, waterline } from '../apps/cove/vik/versions/1.0.0/package/hinterland.js';
import { isle, islandHeight } from '../apps/cove/vik/versions/1.0.0/package/isle.js';
import {
  charted,
  makeField,
  siteAt,
  sites,
  skySite,
  lakeSite,
  walkingSurface,
  waymarked,
} from '../apps/cove/vik/versions/1.0.0/package/valley.js';

const terrain = walkingSurface(makeField().height);
const unlocked = { orreryAwake: true, hasDial: true, canGlide: true };
const visited = new Set(sites.keys());
function walk(objects = collisions()) {
  return createWalker(terrain, objects);
}
function advance(w, frames, input = {}) {
  const controls = { forward: 0, right: 0, ...input };
  for (let i = 0; i < frames; i++) w.tick(1 / 120, controls);
}

test('flags work before the dial, but only a deliberate pickup at the cleared orrery unlocks travel', () => {
  const w = walk(),
    { p } = w;
  const ruins = { x: 391, z: -2094 };
  assert.equal(plantFlag(p), 0);
  advance(w, 30, { forward: 1 });
  assert.equal(plantFlag(p), 0);
  assert.ok(!w.travelTo(visited, -1, 0) && !w.travelTo(visited, 8));
  w.reset({ ...ruins, hasDial: true });
  assert.ok(!p.hasDial && !w.collectDial());
  w.reset({ orreryAwake: true });
  assert.ok(!w.collectDial());
  w.reset({ ...ruins, orreryAwake: true });
  assert.ok(!p.hasDial && w.collectDial() && !w.collectDial());
  const seen = new Set([0]);
  assert.ok(charted(8, seen) && !w.travelTo(seen, 8));
  assert.ok(!charted(waymarked, seen) && !w.travelTo(seen, waymarked));
  assert.ok(w.travelTo(seen, 0));
  w.queueJump();
  advance(w, 10);
  assert.equal(plantFlag(p), -1);
  assert.ok(!w.travelTo(visited, 8));
});

test('every visited destination resolves to its own safe discovery area and retains progress', () => {
  const objects = collisions(),
    w = walk(objects),
    { p } = w;
  objects.box(0, 0, 1.5, 1.5, 0, 2, 'house');
  w.reset({
    ...unlocked,
    x: 6,
    z: 8,
    mounted: true,
    mounts: ['bay', 'hart'],
    steed: 'hart',
    memory: [7, 3],
    bellRung: true,
  });
  assert.equal(plantFlag(p), 0);
  const saved = structuredClone(keepsakes(p));
  for (const [i, [name]] of sites.entries()) {
    assert.ok(w.travelTo(visited, i), name);
    assert.ok(p.grounded && !p.mounted && !p.flight, name);
    assert.equal(siteAt(p.x, p.z, p.y), i, name);
    assert.equal(p.island, i === skySite, name);
    if (!p.island) assert.ok(objects.clear(p.x, p.z) && p.y >= waterline(p.x, p.z) - 0.1, name);
    if (i === lakeSite) {
      assert.equal(p.boat.mode, 'rowing');
      // The boat can only fast travel again after mooring.
      w.reset({ ...keepsakes(p), x: 0, z: 0 });
    }
    assert.deepEqual(keepsakes(p), saved, name);
  }
});

test('ground and island flags at identical coordinates return to different surfaces', () => {
  const w = walk(),
    { p } = w;
  w.reset({ ...unlocked, x: isle.x, z: isle.z });
  assert.equal(plantFlag(p), 0);
  assert.ok(w.travelTo(visited, skySite));
  assert.equal(plantFlag(p), 1);
  for (const i of [0, 1]) {
    assert.ok(w.travelTo(new Set(), -1, i));
    assert.equal(p.island, !!i);
    assert.equal(p.y, (i ? islandHeight : terrain)(isle.x, isle.z));
  }
  w.reset({ ...keepsakes(p), canGlide: false });
  assert.ok(!w.travelTo(visited, skySite) && !w.travelTo(visited, -1, 1));
});

test('flags deduplicate nearby placements, cap the list and reject unsafe saved coordinates', () => {
  const w = walk(),
    { p } = w;
  w.reset(unlocked);
  for (let i = 0; i < 13; i++) {
    assert.ok(w.travelTo(visited, i));
    assert.equal(plantFlag(p), i < 12 ? i : -1);
    assert.equal(plantFlag(p), i < 12 ? i : -1);
  }
  assert.equal(p.pins.length, 12);
  for (const invalid of [NaN, -2, 0.5, '0', 12]) {
    assert.equal(w.travelTo(visited, 8, invalid), false);
  }
  w.reset({ ...unlocked, pins: [...p.pins, { x: 89, z: 66 }] });
  assert.equal(p.pins.length, 12);
  w.reset({ ...unlocked, pins: [null, { x: '1', z: 0 }, { x: NaN, z: 0 }, { x: 0, z: 1e21 }, lake] });
  assert.deepEqual(p.pins, [{ x: lake.x, z: lake.z, island: false }]);
  const start = [p.x, p.y, p.z];
  assert.ok(!w.travelTo(visited, -1, 0) && !w.travelTo(visited, -1, 1));
  assert.deepEqual([p.x, p.y, p.z], start);
});

test('each mount joins the herd only after the traveler completes a nearby first ride', () => {
  const w = walk(),
    { p } = w;
  assert.ok(!w.toggleMount());
  for (const [kind, { x, z, yaw }] of Object.entries(grazing)) {
    w.reset({ ...keepsakes(p), x: x + 1.8 * Math.cos(yaw), z: z + 1.8 * Math.sin(yaw) });
    assert.equal(p.nearKind, kind);
    assert.ok(!w.chooseMount(kind) && w.toggleMount());
    assert.ok(!p.mounts.includes(kind));
    advance(w, 240);
    assert.ok(p.mounted && p.mounts.includes(kind));
    assert.equal(p.horse.kind, kind);
  }
  for (const kind of ['frost', 'hart', 'bay']) {
    assert.ok(w.chooseMount(kind));
    assert.equal(p.horse.kind, kind);
    assert.deepEqual([p.horse.x, p.horse.z], [p.x, p.z]);
  }
  assert.ok(!w.chooseMount('unknown'));
  w.reset({ metHorse: true });
  assert.deepEqual(p.mounts, ['bay']);
});

test('the silver horse gallops faster and the reindeer clears a higher jump', () => {
  const w = walk(),
    { p } = w;
  function ride(steed) {
    w.reset({ mounts: Object.keys(grazing), steed, mounted: true });
    const ground = p.y;
    w.queueJump();
    advance(w, 12);
    assert.ok(!p.grounded && !w.chooseMount('bay'));
    let peak = 0;
    for (let frame = 0; frame < 240 && !p.grounded; frame++) {
      advance(w, 1);
      peak = Math.max(peak, p.y - ground);
    }
    assert.ok(p.grounded);
    advance(w, 120, { forward: 1, run: true });
    return { peak, speed: p.speed };
  }
  const bay = ride('bay');
  assert.ok(ride('frost').speed > bay.speed * 1.15);
  assert.ok(ride('hart').peak > bay.peak * 1.5);
  assert.ok(ride('ibex').peak > ride('hart').peak);
});

test('cruising, sprinting and hands-free riding retain each mount’s ground speed', () => {
  const w = createWalker(() => 32, collisions());
  const mounts = Object.keys(grazing).filter((kind) => kind !== 'wyrm');
  const expected = {
    bay: [9, 15],
    frost: [13, 23],
    hart: [10, 17],
    fjord: [8, 14],
    ibex: [8.5, 14.5],
    unicorn: [11.5, 20],
    pegasus: [10, 16],
    kelpie: [6, 9],
    sleipnir: [16, 42],
  };
  for (const steed of mounts) {
    const [cruise, sprint] = expected[steed];
    w.reset({ mounts, steed, mounted: true, x: 50, z: 60 });
    advance(w, 300, { forward: 1 });
    assert.ok(Math.abs(w.p.speed - cruise) < 0.01, steed);
    advance(w, 300, { forward: 1, run: true });
    assert.ok(Math.abs(w.p.speed - sprint) < 0.01, steed);
    assert.ok(w.autoRide());
    advance(w, 240);
    assert.ok(Math.abs(w.p.speed - cruise) < 0.01, steed);
    assert.equal(w.p.horse.kind, steed);
  }
});

test('hoof strikes follow the running gait and stop during flight', () => {
  const beats = { bay: 3, frost: 4, hart: 2, fjord: 4, ibex: 2, unicorn: 3, pegasus: 3, sleipnir: 4 };
  for (const [kind, count] of Object.entries(beats)) {
    const mount = createHorse(() => 0, kind);
    const pose = { mounted: true, grounded: true, speed: paces[kind].cruise };
    let cycles = 0,
      last = 0,
      hits = 0;
    for (let i = 0; i < 360; i++) {
      mount.root.position.z -= pose.speed / 60;
      const { phase, hoof, seatY } = mount.update(1 / 60, pose);
      assert.ok(Number.isFinite(seatY));
      if (phase < last) cycles++;
      last = phase;
      if (cycles >= 2 && cycles < 8 && hoof) {
        assert.equal(typeof hoof.front, 'boolean');
        assert.equal(typeof hoof.left, 'boolean');
        hits++;
      }
    }
    assert.equal(hits, 6 * count, kind);
    pose.grounded = false;
    for (let i = 0; i < 60; i++) assert.ok(!mount.update(1 / 60, pose).hoof);
  }
});

test('a flying mount climbs without the feather, refuses a water landing and settles on clear land', () => {
  const w = createWalker((x, z) => (z < -20 && z > -90 ? -3 : 12), collisions());
  const { p } = w;
  w.reset({ mounts: ['bay', 'pegasus'], steed: 'pegasus', mounted: true, x: 320 });
  w.queueJump();
  advance(w, 240, { forward: 1, rise: true });
  assert.ok(p.soaring && !p.grounded && !p.flight && !p.canGlide && p.y > 30);
  assert.ok(!w.toggleMount() && !w.chooseMount('bay') && !w.autoRide(1));
  w.queueJump();
  advance(w, 90);
  assert.ok(p.soaring && !p.landing && p.y > 5);
  advance(w, 420, { forward: 1, run: true });
  w.queueJump();
  advance(w, 540);
  assert.ok(p.grounded && !p.soaring && p.mounted && p.y === 12);
  assert.ok(w.chooseMount('bay'));
});

test('a kelpie swims out from the jetty, then walks ashore without taking the skiff', () => {
  const w = walk(),
    { p } = w;
  const { x, z } = grazing.kelpie;
  const start = { mounts: ['bay', 'kelpie'], mounted: true, x, z, yaw: Math.PI / 2, bearing: Math.PI / 2 };
  w.reset({ ...start, steed: 'bay' });
  advance(w, 240, { forward: 1 });
  assert.ok(!p.swimming && p.x < 44);
  w.reset({ ...start, steed: 'kelpie' });
  advance(w, 240, { forward: 1 });
  assert.ok(p.swimming && p.x > 45 && p.speed > 12 && p.skim > 0.9);
  assert.ok(!p.onLake && !p.grounded && !w.toggleMount() && !w.chooseMount('bay'));
  assert.equal(p.boat.mode, 'tied');
  advance(w, 370, { forward: -1 });
  assert.ok(p.grounded && !p.swimming && !p.skim && w.chooseMount('bay'));
});

test('Sleipnir needs an open run and loses its burst on snow, steep slopes and tight turns', () => {
  function dash(height) {
    const w = createWalker(height, collisions());
    w.reset({ steed: 'sleipnir', mounts: ['sleipnir'], mounted: true, x: 353, z: 50 });
    advance(w, 360, { forward: 1, run: true });
    return w;
  }
  const plain = dash(() => 35);
  assert.ok(plain.p.speed > 41 && plain.p.rush === 1);
  advance(plain, 42, { right: 1, run: true });
  assert.ok(plain.p.speed < 24 && plain.p.rush < 0.2);
  assert.ok(dash(() => 220).p.speed <= 12.01);
  assert.ok(dash((x, z) => 85 - 0.63 * z).p.speed <= 12.01);
});
