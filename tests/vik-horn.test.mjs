import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import {
  blowHorn,
  hornReady,
  hornCooldown,
  hornLife,
} from '../apps/cove/vik/versions/1.0.0/package/flight.js';

const inField = { x: 210, z: 220, canGlide: true };
function ready(save = inField) {
  const w = createWalker(() => 30, collisions());
  w.reset({ ...save, treasures: ['horn'] });
  return w;
}
function advance(w, seconds, input = {}, hz = 120) {
  const controls = { forward: 0, right: 0, ...input };
  for (let i = 0; i < Math.round(seconds * hz); i++) w.tick(1 / hz, controls);
}

test('equipping the horn still requires the waterfall feather and a free traveler', () => {
  const { p } = ready();
  assert.ok(hornReady(p));
  for (const overrides of [
    { canGlide: false },
    { equipped: [] },
    { rideState: 'mounting' },
    { mounted: true },
    { onLake: true },
    { speaker: {} },
    { combat: { active: true } },
    { climbing: true },
    { ringing: true },
  ]) {
    const q = { ...p, ...overrides };
    assert.equal(hornReady(q), false);
    assert.equal(blowHorn(q), false);
    assert.equal(q.hornTime, -100);
    assert.equal(q.hornLift, null);
    assert.ok(!q.glide);
  }
});

test('the horn lifts about 95 metres in seven seconds, then recharges while gliding', () => {
  for (const hz of [30, 60, 120]) {
    const w = ready(),
      { p } = w;
    const ground = p.y;
    assert.ok(blowHorn(p));
    assert.ok(p.glide && p.flight && !p.grounded);
    assert.equal(p.hornTime, p.time);
    assert.equal(blowHorn(p), false);
    advance(w, 1, {}, hz);
    assert.ok(p.lift > 0.98 && p.hornLift && !p.windTrail);
    advance(w, hornLife - 1, {}, hz);
    assert.equal(p.hornLift, null);
    assert.ok(p.y - ground > 92 && p.y - ground < 97);
    assert.ok(!p.windTrail);
    advance(w, hornCooldown - hornLife - 0.2, {}, hz);
    assert.ok(p.glide && p.vy < 0 && !blowHorn(p));
    advance(w, 0.2, {}, hz);
    assert.ok(hornReady(p) && blowHorn(p));
    assert.equal(p.hornLift.base, p.y);
    w.reset(inField);
    assert.equal(p.hornLift, null);
    assert.equal(p.hornTime, -100);
    assert.ok(!p.flight);
  }
});

test('a falling traveler can catch the wind, then steer away from the anchored column', () => {
  const w = ready(),
    { p } = w;
  w.queueJump();
  advance(w, 0.64);
  assert.ok(!p.grounded && !p.flight && p.vy < 0);
  const y = p.y;
  assert.ok(blowHorn(p));
  advance(w, 0.4);
  assert.ok(p.glide && p.y > y + 3);
  advance(w, 1.5, { forward: 1 });
  assert.ok(p.glide && p.lift < 0.1 && p.vy < 0);
  assert.equal(p.hornLift.x, inField.x);
  assert.equal(p.hornLift.z, inField.z);
  assert.ok(Math.hypot(p.x - p.hornLift.x, p.z - p.hornLift.z) > p.hornLift.r);
});

test('the summoned lift interrupts the valley current and does not automatically steer', () => {
  const w = ready({ x: 0, z: -18, canGlide: true }),
    { p } = w;
  w.queueJump();
  w.queueJump();
  advance(w, 1);
  assert.ok(p.windTrail && p.windSource);
  const yaw = p.yaw;
  assert.ok(blowHorn(p));
  advance(w, 5);
  assert.ok(!p.windTrail && !p.windSource && p.lift > 0.9);
  assert.ok(Math.abs(p.yaw - yaw) < 0.001);
});
