import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { gateOpen } from '../apps/cove/vik/versions/1.0.0/package/vault.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';

function enter(z, guards = false) {
  const w = createWalker(() => 0, collisions());
  w.reset({ z, inVault: true, vault: { solved: true, guards } });
  return w;
}
function advance(w, seconds, act) {
  for (let i = 0; i < 120 * seconds; i++) {
    act?.(w.p.combat);
    w.tick(1 / 120, { forward: 0, right: 0 });
  }
}
const victories = (c) => c.events.filter((e) => e.kind === 'victory').map((e) => e.vault);

test('crossing the watch wakes the guards alone and retreat leaves the solved gate open', () => {
  const w = enter(-26);
  const { p } = w,
    c = p.combat;
  advance(w, 1);
  assert.ok(!c.active && gateOpen(p, false) && !gateOpen(p, true));
  p.z = -28;
  advance(w, 1);
  assert.ok(c.active && c.vault === 'guards');
  p.z = -23;
  advance(w, 1);
  assert.ok(!c.active && gateOpen(p, false));
  assert.ok(c.enemies.every((e) => e.state === 'sleep'));
  p.z = -28;
  advance(w, 14, () => w.attack());
  assert.deepEqual(victories(c), ['guards']);
  assert.ok(gateOpen(p, true) && !c.cleared && !p.vault.boss);
  assert.equal(c.enemies[2].state, 'sleep');
  assert.deepEqual(p.defeated, []);
  p.z = -54;
  advance(w, 1);
  assert.ok(!c.active);
  p.z = -56;
  advance(w, 1);
  assert.ok(c.active && c.vault === 'boss' && c.focus === c.enemies[2]);
});

test('falling at the watch restores the guards without undoing the crystal sequence', () => {
  const w = enter(-33);
  const { p } = w,
    c = p.combat;
  advance(w, 22);
  assert.ok(c.events.some((e) => e.kind === 'revive' && e.vault === 'guards'));
  assert.ok(!c.active && c.hp === c.maxHp && gateOpen(p, false) && !gateOpen(p, true));
  assert.ok(p.z > -27 && p.z < -24);
  assert.ok(c.enemies.every((e) => e.state === 'sleep' && e.hp === e.maxHp));
});

test('the stag locks its ice circle at half health and timed dodges avoid both attacks', () => {
  const w = enter(-55.1, true);
  const { p } = w,
    c = p.combat,
    boss = c.enemies[2];
  let origin;
  advance(w, 20, () => {
    w.attack();
    if (boss.state === 'windup' && boss.progress > 0.78) w.dodge();
    if (boss.state !== 'cast') return;
    assert.equal(boss.phase, 2);
    assert.ok(boss.hp <= boss.maxHp / 2);
    if (!origin) origin = [boss.x, boss.z];
    if (!c.events.some((e) => e.kind === 'slam' && e.burst))
      assert.deepEqual([boss.aimX, boss.aimZ], origin);
    if (boss.progress > 0.75) w.dodge();
  });
  const burst = c.events.find((e) => e.kind === 'slam' && e.burst);
  assert.ok(burst);
  assert.deepEqual([burst.x, burst.z], origin);
  assert.equal(c.hp, c.maxHp);
  assert.deepEqual(victories(c), ['boss']);
  assert.ok(p.vault.boss && !c.cleared && !p.hasDial);
  w.reset({ ...keepsakes(p), z: -60, inVault: true });
  advance(w, 4);
  assert.ok(!c.active && c.enemies.every((e) => e.state === 'dead'));
});

test('a jump clears the ice burst inside the circle without a dodge or a shield', () => {
  const w = enter(-55.1, true);
  const { p } = w,
    c = p.combat,
    boss = c.enemies[2];
  let hp;
  for (let i = 0; i < 120 * 15; i++) {
    if (boss.state !== 'cast') w.attack();
    else {
      hp ??= c.hp;
      if (boss.progress > 0.75 && p.grounded) w.queueJump();
    }
    advance(w, 1 / 120);
    if (c.events.some((e) => e.kind === 'slam' && e.burst)) break;
  }
  assert.ok(c.events.some((e) => e.kind === 'slam' && e.burst));
  assert.ok(!p.grounded && Math.hypot(p.x - boss.x, p.z - boss.z) < 3);
  assert.equal(c.hp, hp);
});

test('a fall at the stag keeps the watch clear and the rematch is winnable without equipment', () => {
  const w = enter(-55.1, true);
  const { p } = w,
    c = p.combat;
  advance(w, 18);
  assert.ok(c.events.some((e) => e.kind === 'revive'));
  assert.ok(!c.active && c.hp === c.maxHp && gateOpen(p, true));
  assert.ok(p.z > -55 && p.z < -51);
  assert.deepEqual(
    c.enemies.map((e) => e.state),
    ['dead', 'dead', 'sleep'],
  );
  p.z = -55.1;
  advance(w, 20, () => w.attack());
  assert.ok(c.events.some((e) => e.kind === 'hurt' && e.vault === 'boss'));
  assert.ok(c.hp > 0 && p.vault.boss);
  assert.deepEqual(victories(c), ['boss']);
});

test('equipping the torc absorbs only the first blow of an overworld encounter', () => {
  const w = enter(-2);
  const { p } = w,
    c = p.combat;
  const save = { x: 391, z: -2076, treasures: ['torc'] };
  w.reset({ ...save, equipped: ['torc'] });
  advance(w, 1);
  assert.ok(c.active && c.shield && !c.vault);
  for (let i = 0; i < 600 && c.shield; i++) advance(w, 1 / 120);
  assert.ok(!c.shield && c.shieldFlash > 0);
  assert.equal(c.hp, c.maxHp);
  advance(w, 4);
  assert.ok(c.hp < c.maxHp);
  assert.equal(c.events.filter((e) => e.kind === 'block').length, 1);
  w.reset({ ...save, equipped: [] });
  advance(w, 5);
  assert.ok(c.hp < c.maxHp && !c.events.some((e) => e.kind === 'block'));
});
