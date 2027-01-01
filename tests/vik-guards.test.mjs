import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { chests, openChest } from '../apps/cove/vik/versions/1.0.0/package/treasures.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { dodgeDelay } from '../apps/cove/vik/versions/1.0.0/package/combat.js';

const terrain = walkingSurface(makeField().height);
const guards = chests.filter((chest) => chest.guard);
const dt = 1 / 120;
const still = { forward: 0, right: 0 };
const approach = ({ x, z, yaw }, r) => ({
  x: x + r * Math.sin(yaw),
  z: z + r * Math.cos(yaw),
  yaw: -yaw,
  bearing: -yaw,
});
function advance(w, seconds, input = still) {
  for (let i = 0; i < Math.round(seconds / dt); i++) w.tick(dt, input);
}
function fight(w) {
  for (let i = 0; i < 20 / dt; i++) {
    w.attack();
    w.tick(dt, still);
    if (!w.p.combat.active) break;
  }
}

test('guards wake only on foot, allow retreat and reset without unlocking the chest', () => {
  const w = createWalker(terrain, collisions());
  const c = w.p.combat;
  assert.deepEqual(guards.map((box) => box.guard).sort(), [1, 2]);
  for (const box of guards) {
    w.reset({ ...approach(box, 5), mounted: true });
    advance(w, 0.6);
    assert.ok(c.ridingNear && !c.active);
    w.reset({ ...approach(box, 8.6), canGlide: true });
    w.queueJump();
    advance(w, 0.2);
    w.queueJump();
    advance(w, 0.3, { forward: 1, right: 0 });
    assert.ok(w.p.flight && !c.active);
    w.reset({ ...approach(box, 6), orreryAwake: true, hasDial: true });
    advance(w, 0.2);
    assert.equal(c.cache.id, box.id);
    assert.ok(c.active && !c.atAltar && !w.replay());
    advance(w, 3, { forward: -1, right: 0, run: true });
    advance(w, 4.5);
    assert.ok(!c.active && c.cleared && w.p.hasDial);
    assert.equal(c.enemies.filter((e) => e.state === 'sleep' && e.hp === e.maxHp).length, box.guard);
    assert.deepEqual(w.p.defeated, []);
  }
});

test('each victory breaks only its own seal; save after battle and collect later', () => {
  const w = createWalker(terrain, collisions());
  const { p } = w,
    c = p.combat;
  for (const box of guards) {
    for (const awake of [false, true]) {
      const start = { ...approach(box, 2), orreryAwake: awake, hasDial: awake };
      w.reset(start);
      assert.equal(openChest(p), undefined);
      advance(w, 0.1);
      assert.ok(c.active && !openChest(p));
      fight(w);
      assert.deepEqual(p.defeated, [box.id]);
      assert.ok(!c.active && !w.replay() && !p.treasures.length);
      assert.equal(c.cleared, awake);
      assert.equal(p.hasDial, awake);
      assert.equal(c.events.filter((e) => e.kind === 'death').length, box.guard);
      assert.deepEqual(
        c.events.filter((e) => e.kind === 'victory').map((e) => e.cache),
        [box.id],
      );
      w.reset({ ...keepsakes(p), ...approach(box, 2) });
      advance(w, 0.3);
      assert.ok(!c.active && c.enemies.every((e) => e.state === 'dead'));
      assert.equal(openChest(p), box.id);
      assert.equal(openChest(p), undefined);
      w.reset(start);
      advance(w, 0.3);
      assert.ok(c.active);
    }
  }
});

test('losing to a guard returns the traveler to a safe nearby spot with progress intact', () => {
  const objects = collisions();
  const w = createWalker(terrain, objects);
  for (const box of guards) {
    w.reset({ ...approach(box, 6), canGlide: true, treasures: ['boots'] });
    advance(w, 32);
    const { p } = w,
      c = p.combat;
    const d = Math.hypot(box.x - p.x, box.z - p.z);
    assert.ok(d > 7.5 && d < 16 && objects.clear(p.x, p.z));
    assert.ok(!c.active && !c.cleared && c.hp === c.maxHp && p.grounded);
    assert.equal(c.events.filter((e) => e.kind === 'revive' && e.cache === box.id).length, 1);
    assert.ok(p.canGlide && p.equipped.includes('boots') && !p.defeated.length);
  }
});

test('old treasures stay safe, the equipped clasp cuts dodge recovery by 35 percent', () => {
  const w = createWalker(terrain, collisions());
  for (const box of guards) {
    w.reset({ ...approach(box, 2), treasures: [box.id] });
    advance(w, 0.5);
    assert.ok(!w.p.combat.active && w.p.combat.enemies.every((e) => !e.hp));
    assert.ok(!openChest(w.p));
  }
  for (const equipped of [[], ['clasp']]) {
    w.reset({ x: 391, z: -2076, treasures: ['clasp'], equipped });
    advance(w, 0.1);
    w.dodge();
    w.tick(dt, still);
    assert.equal(w.p.combat.dodgeWait, dodgeDelay * (equipped.length ? 0.65 : 1));
    advance(w, 0.62);
    assert.equal(w.p.combat.dodgeWait === 0, !!equipped.length);
  }
});
