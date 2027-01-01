import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import {
  featherStone,
  nearbyLift,
  thermals,
  valleyWind,
} from '../apps/cove/vik/versions/1.0.0/package/flight.js';

const ground = walkingSurface(makeField().height);
const neutral = { forward: 0, right: 0 };

function takeoff(yaw = 0) {
  const w = createWalker(ground, collisions());
  w.reset({ x: featherStone.x, z: featherStone.z + 2.5, yaw, bearing: yaw });
  assert.ok(w.collectFeather());
  w.queueJump();
  w.queueJump();
  return w;
}

test('successive lifts carry the glider around the valley twice without adding height between columns', () => {
  const falls = nearbyLift(featherStone.x, featherStone.z);
  for (const hz of [30, 60, 120]) {
    const w = takeoff(Math.PI * (hz / 30 - 0.7)),
      { p } = w;
    const visited = new Set();
    let source = null,
      laps = 0;
    for (let i = 0; i < 190 * hz && laps < 2; i++) {
      const y = p.y;
      w.tick(1 / hz, neutral);
      if (i < 2 * hz) continue;
      assert.ok(p.glide && p.windTrail && !p.grounded);
      assert.ok(p.y - ground(p.x, p.z) > 24);
      if (p.lift < 0.001) assert.ok(p.y <= y);
      if (p.windSource === source || p.lift < 0.73) continue;
      assert.equal(p.windSource, source ? valleyWind.get(source) : falls);
      if (source && p.windSource === falls) laps++;
      source = p.windSource;
      visited.add(source);
    }
    assert.equal(laps, 2);
    assert.ok(visited.size >= 8 && visited.has(thermals[1]) && visited.has(thermals[2]));
  }
});

test('looking around stays linked, while steering, diving or folding immediately leaves the circuit', () => {
  for (const input of [{ right: 1 }, { forward: 1 }, { forward: -1 }, { dive: true }, null]) {
    const w = takeoff();
    for (let i = 0; i < 120; i++) w.tick(1 / 60, { ...neutral, pan: 0.4, pitch: 0.05 });
    assert.ok(w.p.windTrail);
    if (input) w.tick(1 / 60, { ...neutral, ...input });
    else w.queueJump();
    assert.ok(!w.p.windTrail && !w.p.windSource);
    for (let i = 0; i < 48; i++) w.tick(1 / 60, neutral);
    assert.ok(!w.p.windTrail);
  }
});

test('the pasture feeds the circuit, while the northern and orrery currents remain independent', () => {
  const w = createWalker(ground, collisions());
  w.reset({ canGlide: true });
  w.queueJump();
  w.queueJump();
  for (let i = 0; i < 540; i++) w.tick(1 / 60, neutral);
  assert.ok(w.p.windTrail);
  assert.equal(w.p.windSource, thermals[1]);
  w.reset();
  assert.ok(!w.p.windTrail && !w.p.windSource);
  for (const c of thermals.filter((c) => c.z < -600)) assert.ok(!valleyWind.has(c));
  const tower = thermals.find((c) => c.orrery);
  assert.ok(!nearbyLift(tower.x, tower.z));
  assert.ok(!nearbyLift(tower.x, tower.z, { cleared: true, replay: true }));
  assert.equal(nearbyLift(tower.x, tower.z, { cleared: true }), tower);
});
