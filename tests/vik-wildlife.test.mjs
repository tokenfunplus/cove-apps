import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Group, PerspectiveCamera } from '../apps/cove/vik/versions/1.0.0/package/three.js';
import { mountainDrake } from '../apps/cove/vik/versions/1.0.0/package/mountain-drake.js';
import { flightPose } from '../apps/cove/vik/versions/1.0.0/package/drake-flight.js';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { walkingSurface, makeField } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { keepsakes, atDial } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { wildPrompt, finds, range, inSketchView } from '../apps/cove/vik/versions/1.0.0/package/wildlife.js';
import { equipArm, fixtures } from '../apps/cove/vik/versions/1.0.0/package/arsenal.js';
import { safeStop } from '../apps/cove/vik/versions/1.0.0/package/camp.js';
import {
  words,
  notes,
  names,
  lore,
  techniques,
} from '../apps/cove/vik/versions/1.0.0/package/field-words.js';
const terrain = walkingSurface(makeField().height);
function game(x, z, bearing = 0, extra = {}) {
  const w = createWalker(terrain, collisions());
  w.reset({ x, z, yaw: bearing, bearing, tilt: 0, canGlide: true, ...extra });
  w.run = (seconds, input = {}) => {
    for (let i = 0; i < Math.round(seconds * 120); i++) w.tick(1 / 120, { forward: 0, right: 0, ...input });
  };
  w.run(0.1);
  return w;
}
test('the sketch lens rejects walls, ridges, submerged views and animals outside the frame', () => {
  const camera = new PerspectiveCamera(54, 0.56, 0.075, 500);
  camera.position.set(0, 2, 6);
  camera.updateMatrixWorld();
  const target = { x: 0, y: 0, eye: 2, z: -18 };
  const flat = () => 0;
  const open = () => false;
  const sees = (animal, terrain = flat, solid = open) => inSketchView(camera, animal, 36, terrain, solid);
  assert.ok(sees(target));
  // Screen between the camera and the player at the origin.
  assert.ok(!sees(target, flat, (x, z, y) => z > 2 && z < 4 && y < 3));
  assert.ok(sees(target, flat, (x, z, y) => z > 2 && z < 4 && y < 1));
  assert.ok(!sees(target, (x, z) => (z > -9 && z < -5 ? 3 : 0)));
  assert.ok(!sees({ ...target, z: -31 }));
  assert.ok(!sees({ ...target, z: 9 }));
  assert.ok(!sees({ ...target, x: 9 }));
  camera.layers.set(3);
  assert.ok(!sees(target));
});

test('a first sighting reveals a single species and only actions observed', () => {
  const w = game(254, -1658, -1.57),
    p = w.p;
  assert.deepEqual(p.wild.records, {});
  w.run(2);
  assert.deepEqual(Object.keys(p.wild.records), ['dragon']);
  assert.deepEqual(p.wild.records.dragon.notes, ['sleep']);
  assert.equal(p.combat.active, false);
  const snapshot = structuredClone(keepsakes(p));
  w.reset(snapshot);
  assert.deepEqual(p.wild.records, snapshot.journal);
  w.reset({});
  assert.deepEqual(p.wild.records, {});
});
test('a quiet approach opens the eyes before the neck lifts, without spreading the wings', () => {
  const w = game(263, -1658, -1.5);
  const d = w.p.wild.drake;
  const root = new Group();
  const pose = mountainDrake(root);
  const sample = (dt) => {
    w.run(dt);
    root.position.set(d.x, d.y, d.z);
    root.rotation.y = -d.yaw;
    pose(d, w.p.time, terrain);
    return d.mouth.y - terrain(d.mouth.x, d.mouth.z);
  };
  assert.ok(sample(0.1) < 1);
  // Measure across the body, independently of which way the den faces.
  root.rotation.y = 0;
  root.updateMatrixWorld(true);
  const head = new Box3().setFromObject(root.getObjectByName('Drake head'), true);
  const ribs = new Box3().setFromObject(root.getObjectByName('Drake chest'), true);
  const wings = new Box3();
  root.traverse((part) => {
    if (part.name === 'Drake wing') wings.expandByObject(part, true);
  });
  const width = (box) => box.max.x - box.min.x;
  assert.ok(width(ribs) > 1.2 * width(head));
  assert.ok(width(wings) > 2.5 * width(ribs));
  assert.ok(wings.max.y > ribs.max.y && ribs.max.y > head.max.y);
  root.rotation.y = -d.yaw;
  const eye = root.getObjectByName('Drake eye');
  const chest = root.getObjectByName('Drake chest').parent;
  const y = chest.position.y;
  sample(0.8);
  assert.ok(Math.abs(chest.position.y - y) > 0.01);
  assert.ok(!eye.visible);
  const heading = d.yaw;
  w.p.x = 252;
  assert.ok(sample(0.7) < 1);
  assert.ok(eye.visible);
  assert.ok(sample(2.7) > 1.6);
  assert.equal(d.spread, 0);
  assert.ok(d.tips[0].distanceTo(d.tips[1]) < 12);
  const side = d.mouth.z;
  w.p.z = -1663;
  sample(1.2);
  assert.ok(d.mouth.z < side - 1);
  assert.equal(d.yaw, heading);
  assert.equal(w.p.combat.active, false);
  w.p.x = 263;
  assert.ok(sample(5.5) < 1);
  assert.ok(!eye.visible);
});
test('the dragon stays asleep for distant observers and ignores a sheltered visitor', () => {
  const w = game(265, -1659, -1.5);
  w.run(32);
  const d = w.p.wild.drake;
  assert.equal(d.mode, 'sleep');
  assert.equal(d.wake, 0);
  assert.equal(d.spread, 0);
  w.p.x = 215;
  w.run(4);
  assert.equal(d.wake, 0);
  w.p.x = 253;
  w.run(3.2);
  assert.equal(d.wake, 1);
  w.run(8);
  assert.equal(d.mode, 'soar');
});
test('the den can be looted from the west without combat and its prize persists', () => {
  const w = game(215, -1661);
  w.run(6);
  assert.equal(wildPrompt(w.p), 'scale');
  assert.ok(w.collectWild());
  assert.equal(w.p.combat.active, false);
  assert.equal(w.collectWild(), false);
  w.reset({ ...keepsakes(w.p), x: 215, z: -1661 });
  assert.ok(w.p.wild.scale);
  assert.equal(wildPrompt(w.p), null);
});
test('the dragon warns before striking, a retreat cancels pursuit, and flight cycles reach the shore', () => {
  const w = game(241, -1660, -1.57);
  w.run(1);
  assert.equal(w.p.wild.drake.mode, 'warn');
  assert.equal(w.p.combat.active, false);
  w.run(3.7, { forward: -1, run: true });
  assert.equal(w.p.combat.active, false);
  w.run(45);
  assert.equal(w.p.wild.drake.mode, 'drink');
  assert.ok(w.p.wild.drake.x >= 330);
});
test('arrows provoke the dragon, cover breaks contact and a direct hit can kill', () => {
  function launch(scale = false) {
    const w = game(254, -1658, -1.48, { gear: ['bow'], scale });
    assert.ok(equipArm(w.p, 'bow'));
    w.attack();
    w.run(0.9);
    w.shoot();
    assert.equal(w.p.wild.bolts.length, 1);
    w.run(0.55);
    assert.ok(w.p.wild.drake.hp < 44);
    assert.ok(w.p.combat.field);
    assert.ok(!safeStop(w.p));
    return w;
  }
  const a = launch();
  a.run(5);
  assert.equal(a.p.combat.events.filter((e) => e.kind === 'revive').length, 1);
  assert.equal(a.p.combat.active, false);
  assert.ok(a.p.wild.gear.includes('bow'));
  const b = launch(true);
  b.run(3.1);
  assert.equal(b.p.combat.hp, 5);
  assert.ok(b.p.wild.shield);
  const c = launch();
  c.p.x = 215;
  c.p.z = -1660;
  c.run(6.5);
  assert.equal(c.p.combat.active, false);
  assert.ok(!c.p.combat.events.some((e) => e.kind === 'hurt'));
});
test('the whale takes a passenger to the island and the giant can be left voluntarily', () => {
  const w = game(450, -1377);
  assert.equal(wildPrompt(w.p), 'whale');
  assert.ok(w.collectWild());
  assert.equal(safeStop(w.p), false);
  w.run(60);
  assert.ok(w.p.island && w.p.grounded);
  assert.equal(w.p.wild.rider, '');
  const g = game(-220, -39);
  assert.ok(g.collectWild());
  g.run(3);
  assert.equal(g.p.wild.rider, 'giant');
  assert.ok(range(g.p, g.p.wild.giant) < 0.05);
  g.queueJump();
  g.run(0.1);
  assert.equal(g.p.wild.rider, '');
  assert.ok(g.p.flight);
});
test('weapon pickups are unique and selecting one survives travel', () => {
  const w = game(0, 0);
  assert.equal(equipArm(w.p, 'bow'), false);
  for (const f of finds.slice(0, 3)) {
    w.reset({ ...keepsakes(w.p), x: f.x, z: f.z + 1 });
    w.run(0.1);
    assert.equal(wildPrompt(w.p), f.id);
    assert.ok(w.collectWild());
    assert.equal(w.collectWild(), false);
  }
  const save = structuredClone(keepsakes(w.p));
  w.reset(save);
  assert.equal(w.p.wild.arm, 'spear');
  assert.equal(w.p.wild.gear.length, 4);
});
test('two ranged bell strikes release the compass without waking the sentries', () => {
  const w = game(391, -2066, 0, { gear: ['bow'] });
  equipArm(w.p, 'bow');
  for (const f of fixtures.slice(-2)) {
    w.view.yaw = w.view.bearing = Math.atan2(f.x - w.p.x, w.p.z - f.z);
    w.attack();
    w.run(1);
    w.shoot();
    w.run(1);
    assert.ok(!w.p.combat.active);
    assert.ok(!w.p.combat.events.some((e) => e.kind === 'wake'));
  }
  assert.ok(w.p.combat.cleared && !w.p.hasDial);
  w.reset({ ...keepsakes(w.p), x: 391, z: -2092 });
  assert.ok(atDial(w.p) && w.collectDial());
});
test('a timed block staggers a sentry', () => {
  const w = game(391, -2076);
  w.run(2.4);
  const a = w.p.combat.enemies.find((e) => e.state === 'windup');
  assert.ok(a);
  w.view.yaw = w.view.bearing = Math.atan2(a.x - w.p.x, w.p.z - a.z);
  w.run(0.94 * (1 - a.progress) + 0.155);
  w.run(0.29, { block: true });
  assert.equal(w.p.combat.hp, 5);
  assert.equal(a.state, 'stagger');
});
test('wolf packs and nesting eagles can be left behind', () => {
  for (const [x, z] of [
    [80, -872],
    [-168, 787],
  ]) {
    const w = game(x, z);
    w.run(4.1);
    assert.equal(w.p.combat.field, true);
    w.p.x += 60;
    w.run(0.1);
    assert.equal(w.p.combat.active, false);
  }
});
test('all bestiary, weapon and behavioral strings have both translations', () => {
  for (const key of [
    ...Object.values(names),
    ...Object.values(lore),
    ...Object.values(notes),
    ...Object.values(techniques),
  ])
    assert.equal(words[key]?.length, 2, key);
});

test('the launch, low pass and return preserve a continuous heading, clearance and one cue per takeoff', () => {
  const w = game(256, -1655.5, -1.388, { season: 23, tilt: -0.16 });
  const d = w.p.wild.drake;
  let maxHeight = 0,
    maxBank = 0,
    passed = false,
    previous;
  for (let i = 0; i < 98 * 120; i++) {
    w.run(1 / 120);
    if (previous) {
      const yaw = d.yaw - previous.yaw;
      assert.ok(Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw))) < 0.07, 'smooth heading');
      assert.ok(Math.hypot(d.x - previous.x, d.y - previous.y, d.z - previous.z) < 0.36, 'smooth flight');
    }
    previous = { x: d.x, y: d.y, z: d.z, yaw: d.yaw };
    assert.ok(d.y >= terrain(d.x, d.z) + 4.29);
    maxHeight = Math.max(d.y, maxHeight);
    maxBank = Math.max(Math.abs(d.bank), maxBank);
    if (d.air > 0.92 && range(w.p, d) < 10 && d.y - w.p.y > 18) passed = true;
  }
  assert.ok(maxHeight > 190 && maxBank > 0.59 && passed);
  assert.equal(d.mode, 'sleep');
  assert.equal(w.p.combat.active, false);
  assert.ok(w.p.wild.records.dragon.notes.includes('soar'));
  assert.equal(w.p.combat.events.filter((e) => e.kind === 'takeoff').length, 2);
});
test('the drake loads the chest before the wingtips drop and clears both shores', () => {
  const root = new Group();
  const animate = mountainDrake(root);
  const drake = {};
  const observer = { x: 256, y: 125, z: -1656, combat: { events: [] } };
  const pose = (time) => {
    drake.mode = flightPose(drake, time, terrain, observer);
    drake.floor = terrain(drake.x, drake.z);
    root.position.set(drake.x, drake.y, drake.z);
    root.rotation.y = -drake.yaw;
    animate(drake, time, terrain);
    assert.equal(drake.tips.length, 2);
    for (const tip of drake.tips) {
      assert.ok(tip.y > terrain(tip.x, tip.z), 'wing below terrain at ' + time);
    }
  };
  pose(24);
  const eye = root.getObjectByName('Drake eye');
  const pec = root.getObjectByName('Drake chest').morphTargetInfluences;
  assert.equal(eye.visible, false);
  pose(29.3);
  const peak = drake.tips[0].y - drake.y;
  const load = pec[0];
  assert.ok(eye.visible && load > 0.6);
  pose(29.9);
  assert.ok(pec[0] < load && drake.tips[0].y - drake.y < peak - 15);
  for (const t of [29, 46.65, 71, 90.7]) {
    for (let frame = -24; frame <= 24; frame++) pose(t + frame / 20);
  }
});
test('the skyward pan requires a sighting, yields on manual look and can be skipped entirely', () => {
  const a = game(256, -1656, -1.41, { season: 24, tilt: -0.15 });
  a.run(3.8);
  assert.ok(a.p.wild.following);
  a.look(0.25, 0.05);
  a.run(0.14);
  assert.ok(!a.p.wild.following);
  a.run(4.5);
  assert.ok(a.p.wild.pan < 0.01);
  const b = game(256, -1656, 1.4, { season: 24 });
  b.run(8);
  assert.equal(b.p.wild.pan, 0);
  assert.equal(b.view.yaw, 1.4);
  const c = game(256, -1656, -1.41, { season: 24 });
  c.run(4);
  c.run(0.4, { right: 1 });
  assert.ok(!c.p.wild.following);
});
test('a flight restored from a save keeps its direction and does not replay the takeoff', () => {
  const w = game(256, -1656, -1.41, { season: 33 });
  const snapshot = structuredClone(keepsakes(w.p)),
    d = w.p.wild.drake;
  w.reset({ ...snapshot, x: 256, z: -1656 });
  w.run(0.1);
  assert.ok(range(d, w.p.wild.drake) < 0.01);
  assert.equal(w.p.wild.drake.mode, 'soar');
  assert.ok(!w.p.combat.events.some((e) => e.kind === 'takeoff'));
});
