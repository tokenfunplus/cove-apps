import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import {
  dangerAt,
  keeperPattern,
  waveRadius,
} from '../apps/cove/vik/versions/1.0.0/package/keeper-patterns.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';

const ids = ['falls', 'lake', 'wood'];
const still = { forward: 0, right: 0 };
const step = (w) => w.tick(1 / 120, still);
function until(w, done, limit = 25, control) {
  for (let i = 0; i < limit * 120; i++) {
    if (done()) return;
    control?.();
    step(w);
  }
  assert.ok(done(), `Expected combat condition after ${limit}s`);
}
function hall(vaultId, treasures = []) {
  const w = createWalker(() => 0, collisions());
  w.reset({ z: -55.1, inVault: true, vaultId, vaults: { [vaultId]: { guards: true } }, treasures });
  step(w);
  return w;
}
function telegraph(id) {
  const w = hall(id),
    p = w.p,
    c = p.combat,
    e = c.enemies[2];
  until(w, () => e.state === 'cast', 6);
  assert.equal(e.pattern.kind, id);
  assert.ok(c.events.some((ev) => ev.kind === 'warn' && ev.pattern === e.pattern));
  return { w, p, c, e, mark: e.pattern };
}

test('the mill bear follows its first tell and a sideways dodge clears the entire rush', () => {
  const { w, c, e, mark } = telegraph('falls');
  const { x, z } = mark;
  assert.ok(dangerAt(mark, { x, z: z + mark.length * 0.5 }, 0.6, 0.4));
  assert.ok(!dangerAt(mark, { x: x + mark.width + 0.1, z: z + mark.length * 0.5 }, 0.6, 0.4));
  until(w, () => e.progress > 0.73);
  w.dodge();
  until(w, () => !e.pattern, 3);
  assert.equal(c.hp, c.maxHp);
  assert.ok(Math.hypot(e.x - x, e.z - z) > 7);
  assert.ok(Math.abs(e.x - x) < 0.01);
});

test('the bell crab wave only strikes as it passes, and leaves a safe hollow', () => {
  const { w, c, p, e, mark } = telegraph('lake');
  const at = (r) => ({ x: mark.x, z: mark.z + r });
  assert.ok(!dangerAt(mark, at(2.6), 0));
  assert.ok(!dangerAt(mark, at(5), 0));
  assert.ok(dangerAt(mark, at(waveRadius(mark, 0.46)), 0.53, 0.4));
  assert.ok(!dangerAt(mark, at(5), 1));
  Object.assign(p, at(2.6));
  until(w, () => !e.pattern, 4);
  assert.equal(c.hp, c.maxHp);
});

test('the moth pins spores to the ground and adds two flanking blooms after the turn', () => {
  const { w, c, p, e, mark } = telegraph('wood');
  assert.equal(mark.flowers.length, 3);
  assert.ok(dangerAt(mark, p, 1));
  const late = keeperPattern({ ...e, phase: 2 }, { x: 0, z: -64 });
  assert.equal(late.flowers.length, 5);
  p.x += 3.3;
  assert.ok(!dangerAt(mark, p, 1));
  until(w, () => !e.pattern, 3);
  assert.equal(c.hp, c.maxHp);
});

for (const id of ids) {
  test(`${id} can be cleared with starter gear and does not advance another dungeon`, () => {
    const w = hall(id);
    const { p } = w,
      c = p.combat,
      e = c.enemies[2];
    until(
      w,
      () => !c.active,
      28,
      () => {
        w.attack();
        if (
          (e.state === 'windup' && e.progress > 0.65) ||
          (id !== 'lake' && e.state === 'cast' && e.progress > 0.73)
        )
          w.dodge();
      },
    );
    assert.equal(e.phase, 2);
    assert.equal(e.hp, 0);
    assert.ok(c.hp > 0 && p.vault.boss && !c.cleared);
    assert.ok(c.events.filter((ev) => ev.kind === 'slam' && ev.pattern?.kind === id).length >= 2);
    assert.equal(c.events.filter((ev) => ev.kind === 'victory').length, 1);
    const save = keepsakes(p);
    w.reset({ ...save, inVault: true, vaultId: id, z: -63 });
    assert.ok(w.p.vault.boss);
    for (const next of [...ids, 'rime']) {
      if (next === id) continue;
      w.reset({ ...save, inVault: true, vaultId: next, z: -2 });
      assert.ok(!w.p.vault.boss && !w.p.vault.guards && !w.p.vault.solved);
    }
  });
  test(`${id} cancels all pending hazards when retreating`, () => {
    const { w, p, c, e } = telegraph(id);
    p.z = -50;
    step(w);
    assert.ok(!c.active && !e.pattern && e.state === 'sleep');
    assert.ok(p.vault.guards && !p.vault.boss);
    p.z = -56;
    step(w);
    assert.ok(c.active && c.hp === c.maxHp && e.phase === 1 && !e.pattern);
  });
}

test('the acorn preserves one heart once per combat and refreshes after revival', () => {
  const w = hall('falls', ['acorn', 'torc']),
    c = w.p.combat;
  c.hp = 1;
  until(w, () => c.events.some((ev) => ev.kind === 'block'));
  assert.equal(c.hp, 1);
  assert.ok(c.acorn && !c.shield);
  until(w, () => c.events.some((ev) => ev.kind === 'sprout'));
  assert.equal(c.hp, 1);
  assert.ok(!c.acorn);
  until(w, () => c.events.some((ev) => ev.kind === 'revive'));
  assert.equal(c.events.filter((ev) => ev.kind === 'sprout').length, 1);
  w.p.z = -56;
  step(w);
  assert.ok(c.acorn && c.shield);
});

test('the acorn also catches the last heart away from the vaults and can be unequipped', () => {
  const w = createWalker(() => 0, collisions());
  const save = { x: 391, z: -2076, treasures: ['acorn'] };
  for (const on of [true, false]) {
    w.reset({ ...save, equipped: on ? ['acorn'] : [] });
    step(w);
    const c = w.p.combat;
    c.hp = 1;
    until(w, () => c.action === 'down' || c.events.some((ev) => ev.kind === 'sprout'));
    assert.equal(c.hp, on ? 1 : 0);
  }
});

test('the three watches use a fast charge, a shield and a ranged ambush respectively', () => {
  for (const id of ids) {
    const w = createWalker(() => 0, collisions()),
      c = w.p.combat;
    w.reset({ inVault: true, vaultId: id, vaults: { [id]: { solved: true } }, z: -27.1 });
    step(w);
    let observed = false;
    until(
      w,
      () => !c.active,
      17,
      () => {
        w.attack();
        const first = c.enemies[0];
        if (id === 'falls' && c.enemies.some((e) => e.state === 'windup' && e.duration < 0.8))
          observed = true;
        if (id === 'lake' && first.guarding) observed = true;
        if (id === 'wood' && w.p.wild.bolts.some((b) => b.hostile)) observed = true;
      },
    );
    assert.ok(observed && w.p.vault.guards && !w.p.vault.boss, id);
    assert.ok(!w.p.wild.bolts.length);
  }
});
