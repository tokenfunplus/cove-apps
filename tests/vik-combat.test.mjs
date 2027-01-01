import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { nearbyLift } from '../apps/cove/vik/versions/1.0.0/package/flight.js';
import { keepsakes, atDial } from '../apps/cove/vik/versions/1.0.0/package/journey.js';

const terrain = walkingSurface(makeField().height);
const gate = { x: 391, z: -2076, metHorse: true, canGlide: true };
function courtyard(save = gate) {
  const w = createWalker(terrain, collisions());
  w.reset(save);
  return w;
}
function advance(w, seconds, input = {}) {
  const key = { forward: 0, right: 0, ...input };
  for (let i = 0; i < Math.round(120 * seconds); i++) w.tick(1 / 120, key);
}
test('guardians sleep outside the court, on horseback and in the air', () => {
  const w = courtyard(),
    { p } = w;
  for (const save of [
    {},
    { ...gate, z: -2066 },
    { ...gate, mounted: true },
    { ...gate, z: -2083, orreryAwake: true },
  ]) {
    w.reset(save);
    w.attack();
    w.dodge();
    advance(w, 3);
    assert.ok(!p.combat.active && !p.combat.draw && !p.hasDial);
  }
  w.reset({ ...gate, z: -2072 });
  w.queueJump();
  advance(w, 0.21);
  w.queueJump();
  advance(w, 0.38, { forward: 1 });
  assert.ok(p.flight && !p.combat.active);
});

test('a telegraphed strike commits to its mark, a sidestep escapes, and retreat ends pursuit', () => {
  const w = courtyard(),
    { p } = w,
    c = p.combat;
  advance(w, 2.4);
  const e = c.enemies.find((e) => e.state === 'windup');
  assert.ok(e && c.active && !w.collectDial());
  const mark = [e.aimX, e.aimZ];
  advance(w, 0.49);
  w.dodge();
  advance(w, 0.72);
  assert.ok(c.events.some((e) => e.kind === 'slam'));
  assert.deepEqual([e.aimX, e.aimZ], mark);
  assert.equal(c.hp, c.maxHp);
  advance(w, 4, { forward: -1, run: true });
  assert.ok(!c.active && !c.draw && !c.cleared);
});
test('a fallen traveler revives once at the gate, preserving exploration progress', () => {
  const w = courtyard(),
    { p } = w;
  advance(w, 30);
  assert.equal(p.combat.events.filter((e) => e.kind === 'revive').length, 1);
  assert.ok(p.grounded && p.z === -2066 && !p.combat.active && p.canGlide && p.metHorse);
  assert.ok(p.combat.enemies.every((e) => e.state === 'sleep' && e.hp === e.maxHp));
  assert.ok(!p.combat.cleared && p.combat.hp === p.combat.maxHp);
});
test('defeating both sentries wakes the last guardian. The compass still needs an explicit pickup', () => {
  const w = courtyard(),
    { p } = w,
    c = p.combat;
  const combos = new Set();
  assert.equal(nearbyLift(391, -2086, c), undefined);
  for (let i = 0; i < 120 * 34 && !c.cleared; i++) {
    w.attack();
    if (c.enemies.some((e) => e.state === 'windup' && e.progress > 0.75) && i % 6 === 0) w.dodge();
    advance(w, 1 / 120);
    if (c.action === 'attack') combos.add(c.combo);
    if (c.enemies[2].state !== 'sleep') assert.equal(c.enemies[0].hp + c.enemies[1].hp, 0);
  }
  assert.deepEqual([...combos], [0, 1, 2]);
  assert.ok(c.cleared && !c.active && !p.hasDial);
  assert.equal(c.events.filter((e) => e.kind === 'death').length, 3);
  assert.equal(c.events.filter((e) => e.kind === 'victory').length, 1);
  assert.ok(nearbyLift(391, -2086, c).orrery);
  w.reset({ ...keepsakes(p), x: 391, z: -2092 });
  assert.ok(atDial(p) && !w.replay() && w.collectDial() && !w.collectDial());
  w.reset({ ...keepsakes(p), x: 391, z: -2092 });
  advance(w, 0.12);
  assert.ok(p.hasDial && !atDial(p) && w.replay());
  assert.ok(c.active && c.replay && !w.travelTo(new Set([0]), 0));
  advance(w, 6, { forward: -1, run: true });
  assert.ok(!c.active && p.hasDial && c.cleared);
});
