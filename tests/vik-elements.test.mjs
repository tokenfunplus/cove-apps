import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { createElements, fireLift, powers } from '../apps/cove/vik/versions/1.0.0/package/elements.js';
import { bells, songs, bellInReach, carvingInView } from '../apps/cove/vik/versions/1.0.0/package/windbells.js';
import { exposed, heatAt } from '../apps/cove/vik/versions/1.0.0/package/magma.js';
import { at } from '../apps/cove/vik/versions/1.0.0/package/peninsula.js';

const terrain = walkingSurface(makeField().height);
function play(save = {}) {
  const w = createWalker(terrain, collisions());
  w.reset({ canGlide: true, tilt: 0.24, ...save });
  return w;
}
function tick(w, time, forward = 0) {
  for (let i = 0; i < Math.round(time * 120); i++) w.tick(1 / 120, { forward, right: 0 });
}
const kinds = (p) => p.elements.patches.map((q) => q.kind);
test('a grass fire supplies real lift, but does not grant the feather', () => {
  for (const canGlide of [false, true]) {
    const w = play({ canGlide, yaw: 0.58, bearing: 0.58 }),
      p = w.p;
    assert.ok(w.castElement('fire'));
    assert.ok(!w.castElement('fire'));
    assert.ok(fireLift(p));
    const ground = p.y;
    w.queueJump();
    tick(w, 0.14);
    w.queueJump();
    tick(w, 2.3);
    assert.equal(p.glide, canGlide);
    if (canGlide) assert.ok(p.y > ground + 9);
    else assert.ok(p.grounded);
  }
});
test('pushed flames propagate downwind and water smothers them into a shorter steam column', () => {
  const w = play(),
    p = w.p;
  w.castElement('fire');
  tick(w, 0.74);
  w.castElement('wind');
  const flames = p.elements.patches.filter((q) => q.kind === 'fire');
  assert.equal(flames.length, 2);
  assert.ok(flames[0].z > flames[1].z);
  tick(w, 0.76);
  w.castElement('water');
  assert.ok(!kinds(p).includes('fire'));
  assert.ok(kinds(p).includes('wet') && kinds(p).includes('char') && kinds(p).includes('steam'));
  tick(w, 7);
  assert.ok(!fireLift(p));
});
test('a lake crossing can be extended and restored, and thaw never drops the traveler', () => {
  const w = play({ x: 37, z: -64, bearing: 1.08, yaw: 1.08 }),
    p = w.p;
  for (let i = 0; i < 3; i++) {
    assert.ok(w.castElement('ice'));
    tick(w, 1.02, 1);
  }
  tick(w, 0.22);
  assert.ok(p.x > 46 && terrain(p.x, p.z) < -0.5 && p.y > 0 && !p.onLake && p.grounded);
  const restored = play({ ...keepsakes(p), x: p.x, z: p.z, yaw: p.yaw, bearing: 1.08 });
  assert.equal(restored.p.x, p.x);
  assert.ok(restored.p.y > 0);
  tick(restored, 48);
  assert.ok(restored.p.y > 0 && restored.p.grounded);
  assert.ok(restored.p.elements.patches.length < 3);
  assert.ok(restored.castElement('ice'));
  tick(restored, 0.88, 1);
  assert.ok(restored.p.x > p.x + 2);
});
test('a bell is audible before its markings are in view and falls quiet after discovery', () => {
  const { x, z } = bells[0];
  const w = play({ x, z: z + 10 });
  const p = w.p;
  assert.equal(bellInReach(p), 0);
  assert.equal(carvingInView(p, 0), -1);
  w.reset({ x, z: z + 2.4, tilt: 0.24 });
  assert.equal(carvingInView(p, Math.PI), -1);
  assert.equal(carvingInView(p, 0), 0);
  assert.deepEqual(p.elements.rung, []);
  assert.ok(w.castElement('water'));
  tick(w, 0.75);
  assert.deepEqual(p.elements.rung, []);
  assert.ok(w.castElement('fire'));
  assert.deepEqual(p.elements.rung, [0]);
  assert.equal(bellInReach(p), -1);
  assert.equal(carvingInView(p, 0), -1);
  assert.ok(fireLift(p));
  w.reset({ ...keepsakes(p), x, z: z + 2.4 });
  assert.equal(bellInReach(p), -1);
  assert.equal(p.combat.events.some((e) => e.bell), false);
});
test('every bell responds to local physics, rings only once and survives a camp', () => {
  const w = play(),
    p = w.p;
  for (const [i, b] of bells.entries()) {
    w.reset({ ...keepsakes(p), x: b.x, z: b.z + 3.728, tilt: 0.24 });
    assert.deepEqual(
      p.elements.rung,
      Array.from({ length: i }, (_, n) => n),
    );
    for (const kind of songs[b.tune][1]) {
      assert.ok(w.castElement(kind), kind);
      tick(w, 0.73);
    }
    assert.ok(p.elements.rung.includes(i), b.tune + ' at ' + i);
    assert.equal(p.combat.events.filter((ev) => ev.bell).length, 1);
  }
  w.reset(keepsakes(p));
  assert.equal(p.elements.rung.length, bells.length);
  assert.equal(p.elements.patches.length, 0);
});
test('connected wet patches carry lightning to distant guards and ice interrupts conduction', () => {
  const p = play().p,
    f = createElements(p, () => 8, collisions());
  p.combat.active = true;
  p.combat.field = false;
  const e = { x: 0, y: 8, z: -10, hp: 10, state: 'idle' };
  p.combat.enemies = [e];
  const hits = [];
  const combat = { element: (enemy, kind, wet) => hits.push([kind, wet]) };
  f.reset();
  const cast = (k) => {
    assert.ok(f.cast(k, 0, 0.24, combat));
    f.step(1.6, combat);
  };
  cast('water');
  p.z = -5;
  cast('water');
  p.z = 0;
  hits.length = 0;
  cast('spark');
  assert.deepEqual(hits, [['spark', true]]);
  cast('ice');
  hits.length = 0;
  cast('spark');
  assert.deepEqual(hits, []);
});
test('an ice spell can be thawed, a dry spark starts a fire, and rain cools lava', () => {
  const w = play(),
    p = w.p;
  w.castElement('water');
  tick(w, 0.8);
  w.castElement('ice');
  assert.deepEqual(kinds(p), ['ice']);
  tick(w, 0.8);
  w.castElement('fire');
  assert.ok(kinds(p).includes('steam') && !kinds(p).includes('ice'));
  w.reset();
  w.castElement('spark');
  assert.ok(kinds(p).includes('fire'));
  const lava = Array.from({ length: 100 }, (_, i) => at(1100 + i * 2, 0)).find(([x, z]) =>
    heatAt(x, z, terrain(x, z)),
  );
  assert.ok(lava);
  w.reset({ x: lava[0], z: lava[1], tilt: 1 });
  assert.ok(exposed(p));
  w.castElement('water');
  assert.ok(!exposed(p));
});
test('invalid save data, excessive spells and indoor use never create unbounded terrain overrides', () => {
  const w = play({ elements: { ice: [[NaN, Infinity, -3], {}, 'bad'], rung: [1, 1, null, '0', 99] } }),
    p = w.p;
  assert.deepEqual(p.elements.rung, [1]);
  assert.equal(p.elements.patches.length, 0);
  for (let i = 0; i < 44; i++) {
    p.x = i * 8;
    assert.ok(w.castElement('water'));
    tick(w, 0.67);
  }
  assert.ok(p.elements.patches.length <= 26 && p.elements.bursts.length <= 8);
  w.reset({ inVault: true, x: 0, z: -2 });
  assert.ok(p.inVault);
  for (const kind of powers) assert.ok(!w.castElement(kind));
});

test('a charged pool stuns a live orrery sentinel and does not wake the chief', () => {
  const w = play({ x: 388, z: -2079, tilt: 0.075 }),
    c = w.p.combat;
  tick(w, 0.13);
  assert.ok(c.active && w.castElement('water'));
  const lead = c.enemies[0],
    before = lead.hp;
  tick(w, 0.79);
  assert.ok(w.castElement('spark'));
  assert.equal(lead.state, 'stagger');
  assert.equal(lead.hp, before - 3);
  assert.equal(c.enemies[2].state, 'sleep');
});
test('a tailwind propels an idle boat and dies away without taking over the helm', () => {
  const w = play({ x: 54, z: -78, afloat: true });
  assert.ok(w.p.onLake);
  assert.ok(!w.castElement('fire'));
  assert.ok(w.castElement('wind'));
  tick(w, 1);
  assert.ok(w.p.boat.speed > 2 && w.p.z < -79);
  tick(w, 6);
  assert.equal(w.p.elements.boost, 0);
  assert.ok(w.p.boat.speed < 0.1);
});
