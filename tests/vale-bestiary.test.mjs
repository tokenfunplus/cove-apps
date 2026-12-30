import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, command, step, defs } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { makeModel, modelHeight } from '../apps/cove/vale/versions/0.1.17/package/models.js';
import { Vector3, Box3 } from '../apps/cove/vale/versions/0.1.17/package/three.js';
import { choose, tr } from '../apps/cove/vale/versions/0.1.17/package/locale.js';
import { camps } from '../apps/cove/vale/versions/0.1.17/package/map.js';

const save = (g) => JSON.parse(JSON.stringify(g));
const hero = (g) => g.entities.find((e) => e.team === 0 && e.kind === 'hero');
const pack = (g, id) => g.entities.filter((e) => e.camp === id).map((e) => e.kind);
const roster = (g) => camps.map((c, i) => pack(g, i));

test('expedition seeds rotate paired packs and always offer all nine species', () => {
  let first;
  for (const seed of [0, 1, 29182, 0xffffffff]) {
    const g = createGame({ map: 'wilds', seed });
    const a = roster(g);
    assert.equal(new Set(a.flat()).size, 9);
    assert.deepEqual(a[0], ['wolf', 'wolf']);
    for (let i = 0; i < a.length; i += 2) assert.deepEqual(a[i], a[i + 1]);
    if (!first) first = a;
    else if (seed === 1) assert.notDeepEqual(first, a);
    assert.deepEqual(roster(createGame({ map: 'wilds', seed })), a);
  }
});
test('each new defender has a localized tactic and a moving rig with a working attack marker', () => {
  for (const kind of ['stag', 'scarab', 'manta', 'wyvern']) {
    const d = defs[kind];
    try {
      for (const lang of ['zh', 'ja', 'ko']) {
        choose(lang);
        assert.notEqual(tr(d.name), d.name);
        assert.notEqual(tr(d.desc), d.desc);
      }
    } finally {
      choose('en');
    }
    const m = makeModel(kind, 2);
    m.userData.animate(1, true, 0.05, {});
    const before = m.userData.tip(new Vector3());
    m.userData.animate(1.2, true, 0.25, {});
    const after = m.userData.tip(new Vector3());
    assert.ok(after.distanceTo(before) > 0.12);
    assert.ok(modelHeight(kind) > 1);
    const a = new Box3().setFromObject(m, true);
    assert.ok(a.max.y > 1 && a.max.y < 3.5);
  }
});

function duel(kind) {
  const g = createGame({ map: 'reach' }),
    e = g.entities.find((u) => u.kind === kind),
    h = hero(g);
  const guard = g.entities.find((u) => u.team === 0 && u.kind === 'guard'),
    ally = g.entities.find((u) => u.camp === e.camp && u !== e);
  g.entities = [h, e];
  g.ai.next = 1e6;
  Object.assign(h, { x: e.x + 0.9, z: e.z, hp: 1800, maxHp: 1800, stun: 50 });
  return { g, e, h, guard, ally };
}
test('Balmhorn heals a wounded campmate, respects its cooldown across saves and never heals itself', () => {
  const { g, e, ally } = duel('stag');
  e.hp = 24;
  ally.hp = 1;
  ally.stun = 50;
  g.entities.push(ally);
  step(g, 0.37);
  assert.equal(e.hp, 24);
  assert.equal(ally.hp, 45);
  assert.ok(g.fx.some((f) => f.kind === 'lifeline'));
  const resumed = save(g),
    patient = resumed.entities.find((u) => u.id === ally.id);
  step(resumed, 4.7);
  assert.equal(patient.hp, 45);
  step(resumed, 0.6);
  assert.equal(patient.hp, 89);
});
test('Sun scarab only armors weapon hits during the brief closed-shell window', () => {
  const { g, e, h } = duel('scarab');
  h.stun = 0;
  h.damage = 50;
  h.period = 1;
  e.hp = 180;
  assert.equal(command(g, [h.id], 'hold'), null);
  step(g, 0.4);
  assert.equal(e.hp, 130);
  assert.ok(e.shellUntil > g.time);
  const magic = save(g);
  const caster = hero(magic);
  caster.attackTime = 20;
  const target = magic.entities.find((t) => t.id === e.id);
  assert.equal(
    command(magic, [caster.id], 'cast', { slot: 0, x: target.x, z: target.z, target: target.id }),
    null,
  );
  step(magic, 0.85);
  assert.ok(130 - target.hp > 50);
  step(g, 1);
  assert.equal(e.hp, 110);
  step(g, 1);
  assert.equal(e.hp, 90);
  step(g, 1.1);
  assert.equal(e.hp, 40);
});
test('Storm ray bounces only to a nearby engaged ally, never onto a distant lane', () => {
  const { g, e, guard, h } = duel('manta');
  Object.assign(guard, { x: e.x + 1.7, z: e.z, hp: 1400, maxHp: 1400, stun: 50 });
  g.entities.push(guard);
  const split = save(g),
    far = split.entities.find((u) => u.id === guard.id);
  far.x = e.x + 6;
  step(g, 0.6);
  step(split, 0.6);
  assert.equal(h.hp, 1785);
  assert.equal(guard.hp, 1389);
  assert.equal(far.hp, 1400);
  assert.ok(g.fx.some((f) => f.kind === 'fork'));
});
test('wyvern breath has three distinct pulses and checks interrupts and position between hits', () => {
  const { g, e, h } = duel('wyvern');
  step(g, 0.6);
  assert.equal(e.tremor.left, 3);
  const base = h.hp;
  step(g, 1.3);
  assert.equal(h.hp, base - 25);
  const dodge = save(g),
    stop = save(g);
  hero(dodge).x += 4;
  stop.entities.find((t) => t.kind === 'wyvern').stun = 10;
  for (const sim of [g, dodge, stop]) {
    step(sim, 1.2);
    assert.equal(sim.entities.find((t) => t.kind === 'wyvern').tremor, undefined);
  }
  assert.equal(h.hp, base - 75);
  assert.equal(hero(dodge).hp, base - 25);
  assert.equal(hero(stop).hp, base - 25);
});
