import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { chests, guidingLight, equip } from '../apps/cove/vik/versions/1.0.0/package/treasures.js';
import { moves } from '../apps/cove/vik/versions/1.0.0/package/arts.js';

const still = { forward: 0, right: 0 };
function advance(w, ticks, input = still) {
  for (let i = 0; i < ticks; i++) w.tick(1 / 120, input);
}
function practice(id, location = {}) {
  const w = createWalker(() => 18, collisions());
  w.reset({
    x: 10,
    z: 4,
    yaw: 0,
    bearing: 0,
    ...location,
    treasures: Object.keys(moves),
    equipped: id ? [id] : [],
  });
  return w;
}
function courtyard(id, range) {
  const w = practice(id, { x: 391, z: -2076 });
  advance(w, 100);
  const { p } = w;
  assert.equal(p.combat.active, true);
  const [target, behind] = p.combat.enemies;
  for (const [enemy, distance] of [
    [target, range],
    [behind, -3],
  ]) {
    Object.assign(enemy, { hp: 10, state: 'stagger', progress: 0, duration: 20, x: p.x, z: p.z - distance });
  }
  assert.ok(w.technique());
  return { w, target, behind };
}

test('regular attacks vary in tempo and special attacks cannot be stacked or used in midair', () => {
  const w = practice();
  assert.equal(w.technique(), false);
  const speeds = [];
  for (const id of ['briar', 'rime', 'cinder']) {
    const rig = practice(id);
    const { p } = rig;
    p.wild.ready = true;
    rig.attack();
    advance(rig, 2);
    assert.equal(p.combat.action, 'attack');
    assert.equal(rig.technique(), false);
    speeds.push(p.combat.duration);
    advance(rig, 120);
    p.grounded = false;
    assert.equal(rig.technique(), false);
    p.grounded = true;
    assert.ok(rig.technique());
    advance(rig, 180);
    assert.equal(p.combat.action, 'idle');
    assert.equal(rig.technique(), false);
    advance(rig, (moves[id].cooldown - 1) * 120);
    assert.ok(rig.technique());
  }
  assert.ok(speeds[0] < speeds[1] && speeds[1] < speeds[2]);
});

test('changing weapons outside combat cancels a practice swing without clearing cooldowns', () => {
  const w = practice('cinder');
  assert.ok(w.technique());
  advance(w, 24);
  assert.ok(equip(w.p, 'briar'));
  assert.equal(w.p.combat.art, null);
  assert.ok(w.technique());
  advance(w, 24);
  assert.ok(equip(w.p, 'cinder'));
  assert.equal(w.technique(), false);
  assert.ok(w.p.combat.recast.cinder > 11);
});

test('the sabre lunges and hits the same guard three times', () => {
  const { w, target, behind } = courtyard('briar', 2.9);
  const beats = new Set();
  for (let i = 0; i < 165; i++) {
    advance(w, 1);
    if (w.p.combat.ripple) beats.add(w.p.combat.ripple.beat);
  }
  assert.deepEqual([...beats], [0, 1, 2]);
  assert.ok(w.p.z < -2077);
  assert.equal(target.hp, 6);
  assert.equal(behind.hp, 10);
});
test('ice hits in a forward cone, freezes guards, then releases them', () => {
  const { w, target, behind } = courtyard('rime', 6);
  advance(w, 81);
  assert.equal(target.hp, 7);
  assert.ok(target.frozen > 1.8);
  const progress = target.progress;
  advance(w, 120);
  assert.equal(target.progress, progress);
  advance(w, 140);
  assert.equal(target.frozen, 0);
  assert.ok(target.progress > progress);
  assert.equal(behind.hp, 10);
  const far = courtyard('rime', 9);
  advance(far.w, 100);
  assert.equal(far.target.hp, 10);
});
test('the axe strikes in every direction but does not reach guards beyond its ring', () => {
  const { w, target, behind } = courtyard('cinder', 4);
  advance(w, 130);
  assert.equal(target.hp, 5);
  assert.equal(behind.hp, 5);
  const far = courtyard('cinder', 6);
  advance(far.w, 130);
  assert.equal(far.target.hp, 10);
});
test('the coat and the lamp can each find unopened chests and extend one another', () => {
  const [goal, ...others] = chests;
  const p = { x: goal.x + 40, z: goal.z, combat: {}, treasures: others.map((o) => o.id), equipped: [] };
  assert.equal(guidingLight(p), undefined);
  p.equipped.push('ranger');
  assert.equal(guidingLight(p), goal);
  p.x += 80;
  assert.equal(guidingLight(p), undefined);
  p.equipped = ['lantern'];
  assert.equal(guidingLight(p), undefined);
  p.equipped.push('ranger');
  assert.equal(guidingLight(p), goal);
  p.treasures.push(goal.id);
  assert.equal(guidingLight(p), undefined);
});
test('the parka helps on steep slopes and the mantle accelerates active flight only', () => {
  function trip(id, airborne, forward = 1, grade = 2) {
    const w = createWalker((x, z) => 1000 - grade * (z + 500), collisions());
    w.reset({
      x: 600,
      z: -500,
      yaw: 0,
      bearing: 0,
      canGlide: true,
      treasures: ['polar', 'raven'],
      equipped: id ? [id] : [],
    });
    if (airborne) {
      w.p.grounded = false;
      w.p.y += 300;
      w.queueJump();
    }
    advance(w, airborne ? 200 : 90, { forward, right: 0, run: !airborne });
    assert.equal(!!w.p.flight, airborne);
    return -w.p.z;
  }
  assert.ok(trip('polar', false) > trip(null, false) + 1);
  assert.equal(trip('polar', false, 1, 0), trip(null, false, 1, 0));
  assert.ok(trip('raven', true) > trip(null, true) + 5);
  assert.equal(trip('raven', true, 0), trip(null, true, 0));
});
