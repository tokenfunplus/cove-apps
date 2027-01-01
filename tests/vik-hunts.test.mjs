import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { discoveries } from '../apps/cove/vik/versions/1.0.0/package/frontier.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { dens, huntPattern, inDanger } from '../apps/cove/vik/versions/1.0.0/package/hunts.js';
import { makeBeast } from '../apps/cove/vik/versions/1.0.0/package/range-beasts.js';
import { t, setLanguage } from '../apps/cove/vik/versions/1.0.0/package/locale.js';

const terrain = walkingSurface(makeField().height);
const idle = { forward: 0, right: 0 };
const step = (w) => w.tick(1 / 120, idle);
function approach(d, metres) {
  return { x: d.x - Math.sin(d.yaw) * metres, z: d.z + Math.cos(d.yaw) * metres, yaw: d.yaw, bearing: d.yaw };
}
function battle(d) {
  const gear = ['cinder', 'heart', 'torc', 'ember'];
  const w = createWalker(terrain, collisions());
  w.reset({ ...approach(d, 8), treasures: gear, equipped: gear, metHorse: true, canGlide: true });
  step(w);
  return w;
}
function clear(w) {
  const c = w.p.combat;
  const seen = new Set();
  for (let i = 0; i < 5000 && c.active; i++) {
    if (i % 10 === 0) w.attack();
    if (c.focus?.alpha) w.technique();
    step(w);
    if (c.enemies[2].pattern) seen.add(c.enemies[2].pattern.wild);
  }
  return seen;
}

test('all four dens leave the arrival points safe on foot and do not ambush a rider', () => {
  const w = createWalker(terrain, collisions());
  for (const den of dens) {
    const [, x, z] = discoveries.find((o) => o[0] === den.place);
    w.reset({ x, z });
    for (let i = 0; i < 60; i++) step(w);
    assert.ok(!w.p.combat.active);
    w.reset({ ...approach(den, 10), metHorse: true, mounted: true });
    for (let i = 0; i < 60; i++) step(w);
    assert.ok(w.p.mounted && !w.p.combat.active && w.p.combat.ridingNear);
    w.reset({ ...approach(den, 18), defeated: ['missing', 'missing'] });
    step(w);
    assert.deepEqual(w.p.defeated, []);
    assert.ok(!w.p.combat.active);
  }
});

for (const d of dens)
  test(d.place + ' has a complete fight, a durable victory and an optional rematch', () => {
    const w = battle(d),
      { p } = w,
      c = p.combat;
    assert.deepEqual(
      c.enemies.map((e) => e.beast),
      [d.young, d.young, d.boss],
    );
    assert.ok(c.active && c.enemies[2].state === 'sleep');
    const casts = clear(w);
    assert.ok(casts.has(d.boss));
    assert.ok(!c.active && c.enemies.every((e) => e.hp === 0));
    assert.equal(c.events.filter((e) => e.kind === 'surge').length, 1);
    assert.equal(c.events.filter((e) => e.kind === 'victory' && e.cache === d.id).length, 1);
    assert.deepEqual(
      c.events.filter((e) => e.kind === 'death').map((e) => e.alpha),
      [false, false, true],
    );
    assert.ok(!c.cleared && !p.hasDial);
    const save = keepsakes(p);
    assert.ok(save.defeated.includes(d.id));
    w.reset({ ...save, ...approach(d, 0) });
    step(w);
    assert.ok(!c.active && c.atAltar && c.enemies.every((e) => e.state === 'dead'));
    assert.ok(w.replay() && c.active);
    clear(w);
    assert.equal(p.defeated.filter((id) => id === d.id).length, 1);
    assert.ok(!c.active && p.metHorse && p.canGlide);
  });

test('retreat, death and leaving a rematch reset live attacks without losing victories', () => {
  for (const den of dens) {
    const w = battle(den),
      { p } = w,
      c = p.combat;
    Object.assign(p, approach(den, 27));
    step(w);
    assert.ok(!c.active && !p.defeated.includes(den.id));
    w.reset({ ...approach(den, 7), canGlide: true });
    for (let i = 0; i < 6600 && !c.events.some((e) => e.kind === 'revive'); i++) step(w);
    assert.ok(
      c.events.some((e) => e.kind === 'revive'),
      den.id,
    );
    assert.ok(!c.active && c.hp === c.maxHp && !p.defeated.includes(den.id));
    assert.ok(Math.hypot(p.x - den.x, p.z - den.z) > 15 && p.canGlide);
    w.reset({ ...approach(den, 1), defeated: [den.id, den.id] });
    step(w);
    assert.ok(w.replay());
    Object.assign(p, approach(den, 28));
    step(w);
    assert.ok(!c.active && p.defeated.includes(den.id));
    assert.ok(c.enemies.every((e) => !e.pattern && e.state === 'dead'));
  }
});

test('telegraphs stay fixed, permit dodges and change at half health', () => {
  const e = { x: 0, z: 0, phase: 1, alpha: true };
  const mark = (beast, phase = 1) => huntPattern({ ...e, beast, phase }, { x: 0, z: -8 });
  const charge = mark('ox');
  assert.ok(inDanger(charge, { x: 0, z: -8 }, 0, 1));
  assert.ok(!inDanger(charge, { x: 3, z: -8 }, 0, 1));
  assert.ok(mark('ox', 2).lanes[0].width > charge.lanes[0].width);
  const blocked = huntPattern({ ...e, beast: 'ox' }, { x: 0, z: -9 }, (x, z) => z > -4);
  assert.ok(!inDanger(blocked, { x: 0, z: -8 }, 0, 1));
  const fan = mark('owl');
  assert.equal(fan.lanes.length, 3);
  assert.equal(mark('owl', 2).lanes.length, 5);
  assert.ok(!inDanger(fan, { x: 2.2, z: -8 }, 0, 1));
  assert.ok(inDanger(fan, { x: 0, z: -8 }, 0, 1));
  const pools = mark('scorpion');
  assert.equal(pools.pools.length, 3);
  assert.equal(mark('scorpion', 2).pools.length, 5);
  assert.ok(inDanger(pools, { x: 0, z: -8 }, 0.7, 0.8));
  assert.ok(!inDanger(pools, { x: 0, z: -4 }, 0.7, 0.8));
  const first = mark('star'),
    double = mark('star', 2);
  assert.equal(first.pulses.length, 1);
  assert.equal(double.pulses.length, 2);
  const point = { x: 0, z: -7 };
  assert.ok(inDanger(double, point, 0.2, 0.31) && inDanger(double, point, 0.7, 0.8));
  assert.ok(!inDanger(double, point, 0.47, 0.51));
});

test('all eight rigs animate finite joints and the field notes cover every supported language', () => {
  const kinds = dens.flatMap((d) => [d.young, d.boss]);
  assert.equal(new Set(kinds).size, 8);
  for (const id of kinds) {
    const model = makeBeast(id);
    for (const state of ['sleep', 'wake', 'stalk', 'cast', 'pounce', 'fall']) {
      model.update({ state, progress: 0.56, phase: 2, flash: 0, speed: 2 }, 0.016, 1.25);
      model.root.updateMatrixWorld(true);
      model.root.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite), id));
    }
  }
  try {
    for (const code of ['zh', 'ja']) {
      setLanguage(code);
      for (const d of dens)
        for (const k of ['name', 'animal', 'warning', 'lore', 'place']) assert.notEqual(t(d[k]), d[k]);
    }
  } finally {
    setLanguage('en');
  }
});

test('quiet observation sketches the local species without waking the den or revealing a boss', () => {
  const w = createWalker(terrain, collisions());
  for (const den of dens) {
    w.reset(approach(den, 21));
    for (let j = 0; j < 300; j++) step(w);
    assert.deepEqual(Object.keys(w.p.wild.records), [den.young]);
    assert.equal(w.p.wild.records[den.young].place, den.place);
    assert.ok(!w.p.combat.active && !w.p.defeated.length);
    const save = keepsakes(w.p);
    w.reset({ ...save, ...approach(den, 21) });
    assert.deepEqual(w.p.wild.records, save.journal);
  }
});
