import { test } from 'node:test';
import assert from 'node:assert/strict';
import { houses, layout, hasLoft } from '../apps/cove/vik/versions/1.0.0/package/cabin-layout.js';
import { makeField, walkingSurface, huts } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { fixtures } from '../apps/cove/vik/versions/1.0.0/package/arsenal.js';
import { roomActions } from '../apps/cove/vik/versions/1.0.0/package/visit.js';
import { residentsAt } from '../apps/cove/vik/versions/1.0.0/package/homelife-state.js';
import {
  casements,
  watchWindow,
  exteriorEye,
  plot,
} from '../apps/cove/vik/versions/1.0.0/package/cabin-views.js';
import { stairs } from '../apps/cove/vik/versions/1.0.0/package/cabin-stairs.js';
import { loftPlan } from '../apps/cove/vik/versions/1.0.0/package/loft-plan.js';
import { doorAt, freeSpot, roomSave, stairHint } from '../apps/cove/vik/versions/1.0.0/package/indoors.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { PerspectiveCamera, Vector3 } from '../apps/cove/vik/versions/1.0.0/package/three.js';

const terrain = walkingSurface(makeField().height);
const play = () => createWalker(terrain, collisions());
function enter(w, id, minutes) {
  const d = houses[id].doors[0];
  w.reset({ ...d, minutes, bearing: -d.yaw });
  assert.equal(w.enterHouse(), true);
  assert.equal(w.p.room.id, id);
}
function walk(w, frames, forward = 0, right = 0) {
  for (let i = 0; i < frames; i++) w.tick(1 / 60, { forward, right });
}
test('every door has an approachable threshold, a clear interior and a two-way trip', () => {
  const w = play();
  const p = w.p;
  assert.equal(houses.length, 26);
  assert.equal(houses.flatMap((h) => h.doors).length, 34);
  for (const h of houses)
    for (const d of h.doors) {
      for (const prop of fixtures) {
        assert.ok(Math.hypot(prop.x - d.x, prop.z - d.z) > prop.radius + 2.3, h.title + ' · ' + prop.id);
      }
      if (h.id < huts.length) {
        const [x, z] = huts[h.id];
        assert.ok(Math.abs(terrain(x, z) - terrain(d.x, d.z)) < 0.25, h.title);
      }
      w.reset({
        x: d.x + 3.45 * Math.sin(d.yaw),
        z: d.z + 3.45 * Math.cos(d.yaw),
        yaw: -d.yaw,
        bearing: -d.yaw,
        minutes: 593,
      });
      assert.equal(doorAt(p), null, h.title);
      walk(w, 48, 1);
      assert.equal(doorAt(p)?.id, h.id, h.title);
      const x = p.x,
        z = p.z;
      assert.ok(w.enterHouse());
      assert.equal(w.enterHouse(), false);
      assert.ok(freeSpot(h.id, p.room.x, p.room.z));
      for (const item of [...layout(h).beds, layout(h).table, layout(h).counter, layout(h).stove].filter(
        Boolean,
      )) {
        assert.ok(!freeSpot(h.id, item.x, item.z));
      }
      walk(w, 120, 1);
      assert.ok(p.room.z < 1.95 && freeSpot(h.id, p.room.x, p.room.z), h.title);
      assert.equal(w.castElement('fire'), false);
      assert.equal(w.toggleMount(), false);
      w.queueJump();
      walk(w, 180, -1);
      assert.ok(p.grounded && p.room.z <= 3.39);
      assert.equal(roomActions(p)[0].kind, 'leave');
      assert.ok(w.leaveHouse());
      assert.equal(p.room, null);
      assert.deepEqual([p.x, p.z], [x, z]);
      assert.equal(w.leaveHouse(), false);
    }
});
test('outdoor camps do not inherit a room after return, travel, or an invalid interior save', () => {
  const w = play(),
    p = w.p;
  enter(w, 0, 749);
  walk(w, 42, 1);
  const stop = { ...keepsakes(p), x: p.x, z: p.z, room: roomSave(p) };
  const z = p.room.z;
  w.reset(JSON.parse(JSON.stringify(stop)));
  assert.equal(p.room.z, z);
  assert.equal(p.room.talking, undefined);
  assert.equal(residentsAt(p, houses[0])[0].activity, 'cook');
  const table = roomActions(p).find((a) => a.kind === 'table');
  assert.ok(w.waitUntil(table.time));
  assert.ok(residentsAt(p, houses[0]).every((n) => n.activity === 'eat'));
  assert.ok(w.waitUntil(1320));
  assert.ok(residentsAt(p, houses[0]).every((n) => n.activity === 'sleep'));
  w.reset({ ...stop, room: { ...stop.room, x: 1e9 } });
  assert.ok(freeSpot(p.room.id, p.room.x, p.room.z));
  for (const save of [
    keepsakes(p),
    { ...stop, x: 0, z: 0 },
    { ...stop, room: { id: 1024 } },
    { ...stop, room: null },
  ]) {
    w.reset(save);
    assert.equal(p.room, null);
  }
});
// Flood each walkable floor from its entrance. Sample the same prompts
// shown in play so an unreachable pane or crowded counter fails the test.
function reachableActions(p, upstairs) {
  const r = p.room;
  const seen = new Set(),
    steps = [upstairs ? [18, 12] : [0, 8]],
    found = new Set();
  r.y = upstairs ? stairs.height : 0;
  while (steps.length) {
    const [x, z] = steps.pop();
    const key = x * 100 + z;
    if (seen.has(key) || !freeSpot(r.id, x * 0.25, z * 0.25, r.y)) continue;
    seen.add(key);
    r.x = x * 0.25;
    r.z = z * 0.25;
    for (const action of roomActions(p)) found.add(action.glass ?? action.kind);
    steps.push([x - 1, z], [x + 1, z], [x, z + 1], [x, z - 1]);
  }
  return found;
}
test('every window can be inspected by walking there from the door or landing', () => {
  const w = play();
  for (const h of houses) {
    enter(w, h.id, 765);
    const ground = reachableActions(w.p, false);
    const upper = hasLoft(h) ? reachableActions(w.p, true) : new Set();
    for (const pane of casements(h)) {
      const floor = pane.y > stairs.height ? upper : ground;
      assert.ok(floor.has(pane), h.title + ' · window at ' + [pane.x, pane.y, pane.z].join(', '));
    }
  }
});
test('the kitchen and the counter stay reachable, with overnight service only at the inn', () => {
  const w = play(),
    p = w.p;
  for (const h of houses) {
    enter(w, h.id, 607);
    const a = layout(h);
    const found = reachableActions(p, false);
    assert.ok(found.has('cook'), h.title);
    if (a.counter) {
      assert.ok(found.has(h.kind));
      assert.ok(w.waitUntil(1373));
      p.room.z = a.counter.z + 0.85;
      p.room.x = a.counter.x;
      assert.equal(!!roomActions(p)[0]?.closed, h.kind === 'shop');
    }
  }
});
test('a tight corner or a conversation never sends the camera outdoors', () => {
  const w = play(),
    camera = new PerspectiveCamera(60, 1.55, 0.06, 1200);
  enter(w, 0, 760);
  const p = w.p;
  for (const [x, z] of [
    [-4.5, 3.36],
    [4.4, 0.78],
    [0.35, -3.37],
    [0, 2.05],
  ]) {
    p.room.x = x;
    p.room.z = z;
    for (let i = 0; i < 32; i++) {
      w.look(0.27, 0.065 * Math.sin(i * 0.44));
      walk(w, 3);
      w.placeCamera(camera, 0.05);
      const v = camera.position;
      assert.ok(Math.abs(v.x) < 5.4 && Math.abs(v.z) < 4.2 && v.y > 0.1 && v.y < 3.6);
    }
  }
  p.room.talking = 0;
  assert.equal(w.placeCamera(camera, 0.05), 0);
  assert.ok(camera.position.z > -4.2);
});

test('looking outside follows the plot and village time without moving the return point', () => {
  const w = play(),
    p = w.p,
    camera = new PerspectiveCamera(60, 16 / 9, 0.075, 3500);
  enter(w, 0, 575);
  const r = p.room;
  Object.assign(r, { x: -1.8, y: stairs.height, z: 2.8 });
  const stop = roomSave(p);
  const window = roomActions(p).find((option) => option.kind === 'view');
  assert.ok(window);
  watchWindow(r, window.glass);
  assert.equal(roomActions(p)[0]?.kind, 'back');
  w.placeCamera(camera, 0.016);
  const original = camera.quaternion.clone();
  const before = p.locals.map((n) => [n.x, n.z]);
  w.look(0.24, 0.04);
  walk(w, 360);
  w.placeCamera(camera, 0.016);
  assert.ok(original.angleTo(camera.quaternion) > 0.1);
  assert.ok(p.locals.some((n, i) => Math.hypot(n.x - before[i][0], n.z - before[i][1]) > 1));
  assert.deepEqual(roomSave(p), stop);
  walk(w, 2, 1);
  assert.equal(r.lookout, undefined);
  for (const h of houses) {
    const site = plot(h);
    const center = exteriorEye(new Vector3(), { x: 0, y: 0, z: 0 }, site, 100);
    const front = exteriorEye(new Vector3(), { x: 0, y: 1.8, z: 4.053 }, site, 100);
    assert.ok(Math.hypot(center.x - site.x, center.z - site.z) < 0.001);
    assert.ok(Math.hypot(front.x - h.doors[0].x, front.z - h.doors[0].z) < 2, h.title);
    assert.ok(front.y > center.y);
  }
});

test('each loft is reachable on foot, with solid railings and a continuous return route', () => {
  const w = play();
  const camera = new PerspectiveCamera(60, 1.55, 0.06, 1200);
  const withStairs = houses.filter(hasLoft);
  assert.ok(withStairs.length > 0 && withStairs.length < houses.length);
  for (const h of houses) {
    enter(w, h.id, 780);
    const r = w.p.room;
    if (!hasLoft(h)) {
      assert.equal(stairHint(r), null);
      assert.equal(freeSpot(h.id, 0, 0, stairs.height), false);
      continue;
    }
    assert.equal(stairHint(r), 'up');
    for (let i = 0; i < 200; i++) {
      const before = r.y;
      walk(w, 1, 0, 1);
      assert.ok(r.y >= before && r.y - before < 0.06, h.title);
      assert.ok(freeSpot(h.id, r.x, r.z, r.y), h.title);
      w.placeCamera(camera, 1 / 60);
      const { x, y, z } = camera.position;
      assert.ok(Math.abs(x) < 5.4 && Math.abs(z) < 4.2 && y > r.y && y < stairs.height + 3.04);
    }
    assert.equal(r.y, stairs.height, h.title);
    assert.equal(stairHint(r), 'down');
    walk(w, 80, 1);
    assert.ok(r.z < 1 && r.y === stairs.height, h.title);
    for (const o of loftPlan(h).obstacles) assert.equal(freeSpot(h.id, o.x, o.z, r.y), false);
    assert.equal(freeSpot(h.id, 2.4, stairs.rail, r.y), false);
    assert.equal(freeSpot(h.id, 2.4, stairs.z, r.y), false);
    walk(w, 99, -1);
    // Reverse the camera and descend facing the door. The beam above
    // the bottom tread used to cut between the traveller and the lens.
    w.view.bearing = w.view.yaw = Math.PI;
    let previous;
    for (let i = 0; i < 188; i++) {
      walk(w, 1, 0, 1);
      const arm = w.placeCamera(camera, 1 / 60);
      if (r.y <= 0 || r.y >= stairs.height) continue;
      assert.ok(arm > 1.12, h.title);
      assert.ok(camera.position.z > stairs.rail, h.title);
      if (previous) assert.ok(camera.position.distanceTo(previous) < 0.1, h.title);
      previous = camera.position.clone();
    }
    assert.equal(r.y, 0, h.title);
    assert.ok(r.x < 0.1, h.title);
  }
});

test('returning to a save on the flight or landing keeps the traveller on the correct floor', () => {
  const w = play();
  enter(w, 0, 779);
  const p = w.p;
  function reopen() {
    const room = roomSave(p);
    w.reset(JSON.parse(JSON.stringify({ ...keepsakes(p), x: p.x, z: p.z, room })));
    assert.deepEqual(roomSave(p), room);
  }
  walk(w, 75, 0, 1);
  assert.ok(p.room.y > 0 && p.room.y < stairs.height);
  reopen();
  walk(w, 70, 1);
  assert.ok(p.room.z > stairs.rail);
  walk(w, 126, 0, 1);
  walk(w, 78, 1);
  assert.equal(p.room.y, stairs.height);
  reopen();
  const stop = { x: p.x, z: p.z, room: { ...roomSave(p), y: 14 } };
  w.reset(stop);
  assert.equal(p.room.y, 0);
  assert.ok(freeSpot(0, p.room.x, p.room.z));
  delete stop.room.y;
  stop.room.x = 0;
  stop.room.z = 2.44;
  w.reset(stop);
  assert.equal(p.room.y, 0);
  assert.equal(p.room.z, stop.room.z);
});
