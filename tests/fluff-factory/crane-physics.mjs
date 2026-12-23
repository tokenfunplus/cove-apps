import test from 'node:test';
import assert from 'node:assert/strict';
import { CranePhysics } from '../../apps/cove/fluff-factory/versions/0.9.0/package/crane-physics.js';
import { makePrize } from '../../apps/cove/fluff-factory/versions/0.9.0/package/crane-toys.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';
import { packShelf, readShelf } from '../../apps/cove/fluff-factory/versions/0.9.0/package/shelf.js';

function model(shape, stuffing = 70) {
  const toy = makePrize({ strokes: [examplePath(shape)], color: '#abdaca', stuffing });
  const { balls, mass } = toy;
  toy.dispose();
  return { balls, mass };
}
function tick(machine, count) {
  for (let i = 0; i < count; i++) machine.step();
}
function setup(models) {
  const game = new CranePhysics(models);
  game.shuffle(false, () => 0.42);
  tick(game, 180);
  return game;
}
function attempt(game, x, z) {
  game.aim(x, z);
  tick(game, 135);
  assert.ok(game.drop());
  assert.ok(!game.drop());
  const phases = new Set();
  let high = 0;
  for (let i = 0; i < 1000; i++) {
    game.step();
    phases.add(game.phase);
    for (const b of game.bodies) {
      assert.ok([...b.p, ...b.v, ...b.q].every(Number.isFinite));
      if (b.won) assert.ok(b.p.x < -1.7 && b.p.z > 0.5 && b.p.y < -0.46);
      high = Math.max(high, b.p.y);
    }
    if (['won', 'miss'].includes(game.phase)) return { phases: [...phases], high };
  }
  assert.fail('The winch failed to stop');
}

test('a centered catch closes, lifts and releases over the open chute before scoring', () => {
  const game = setup([model('cat')]);
  const b = game.bodies[0];
  const { phases, high } = attempt(game, b.p.x, b.p.z);
  assert.deepEqual(phases, ['down', 'close', 'up', 'return', 'release', 'settle', 'won']);
  assert.ok(high > 3.5);
  assert.equal(game.result, b);
  assert.equal(game.hold, null);
  game.next();
  assert.equal(game.phase, 'aim');
  assert.equal(b.won, false);
  assert.ok(game.overChute);
  assert.equal(game.drop(), false);
});

test('a marginal grip slips under load and an empty grab never selects a distant toy', () => {
  const game = setup([model('cat')]);
  const b = game.bodies[0];
  const { high } = attempt(game, b.p.x + 0.35, b.p.z);
  assert.ok(high > 0.6);
  assert.ok(game.slipped);
  assert.equal(game.phase, 'miss');
  assert.equal(game.result, null);
  game.next();
  assert.ok(game.overChute);
  assert.equal(game.drop(), false);
  attempt(game, -2.9, -1.7);
  assert.equal(game.phase, 'miss');
  assert.equal(game.result, null);
  assert.equal(b.won, false);
  assert.equal(game.slipped, false);
});

test('the claw parks on load and shuffle, then brakes on grab without finishing a queued move', () => {
  const game = setup([model('cat')]);
  assert.ok(game.overChute);
  assert.equal(game.drop(), false);
  const b = game.bodies[0];
  game.aim(b.p.x, b.p.z);
  tick(game, 40);
  assert.equal(game.overChute, false);
  assert.ok(game.swinging);
  const atBrake = game.trolley.clone();
  const speed = game.speed.clone();
  assert.ok(game.drop());
  assert.deepEqual(game.target, atBrake);
  assert.deepEqual(game.speed, speed);
  tick(game, 750);
  assert.equal(game.phase, 'miss');
  assert.ok(game.overChute);
  game.next();
  game.aim(b.p.x, b.p.z);
  tick(game, 150);
  assert.equal(game.swinging, false);
  assert.equal(game.overChute, false);
  game.shuffle(true, () => 0.42);
  assert.ok(game.overChute);
  assert.equal(game.drop(), false);
});

test('a challenge tap nudges the aim without jumping to a distant toy or overshooting a nearby point', () => {
  const game = setup([model('bunny')]);
  const start = game.target.clone();
  game.nudgeToward(2.8, -1.4);
  assert.ok(Math.abs(game.target.distanceTo(start) - 0.11) < 1e-8);
  assert.ok(game.target.x > start.x && game.target.z < start.z);
  tick(game, 65);
  assert.equal(game.drop(), false);
  game.nudgeToward(start.x, start.z);
  game.nudgeToward(start.x, start.z);
  assert.deepEqual(game.target, start);
  game.aim(0, 0);
  tick(game, 120);
  assert.ok(game.drop());
  game.nudgeToward(2, 2);
  assert.deepEqual(game.target, game.trolley);
});

test('the crane keeps moving after an input stops, stays in bounds and uses fixed timesteps', () => {
  const toy = model('heart');
  const a = setup([toy]),
    b = setup([toy]);
  for (const machine of [a, b]) {
    machine.aim(100, -100);
    assert.equal(machine.target.x, 3.32);
    assert.equal(machine.target.z, -2.12);
  }
  for (let i = 0; i < 6; i++) a.advance(1 / 30);
  for (let i = 0; i < 12; i++) b.advance(1 / 60);
  assert.ok(a.x < a.trolley.x && a.z > a.trolley.z);
  assert.equal(a.x, b.x);
  assert.deepEqual(a.bodies[0].q, b.bodies[0].q);
  tick(a, 140);
  for (const chain of a.fingers) for (const p of chain) assert.ok(Math.abs(p.x) < 4 && Math.abs(p.z) < 2.8);
});

test('aiming at the settled body consistently beats catching the edge across different patterns', () => {
  const shapes = ['heart', 'star', 'bunny', 'cat', 'cloud', 'bean'];
  let centered = 0,
    offCenter = 0;
  for (const shape of shapes) {
    for (const fill of [40, 85]) {
      const toy = model(shape, fill);
      for (const offset of [0, 0.35]) {
        const game = setup([toy]);
        tick(game, 150);
        const { p } = game.bodies[0];
        attempt(game, p.x + offset, p.z);
        if (game.result) {
          if (offset) offCenter++;
          else centered++;
        }
      }
    }
  }
  assert.ok(centered >= 10, `Only ${centered} of 12 centered grabs succeeded`);
  assert.ok(offCenter <= 3, `${offCenter} of 12 off-center grabs succeeded`);
});

test('a full toy box settles without losing pieces and the topmost prize can be removed', () => {
  const models = ['star', 'bean', 'cat', 'bunny', 'cloud', 'heart'].map((s, i) => model(s, 40 + i * 10));
  const game = setup([...models, ...models.slice(0, 5)]);
  tick(game, 360);
  assert.equal(game.bodies.filter((b) => b.won).length, 0);
  const top = game.bodies.reduce((a, b) => (a.top > b.top ? a : b));
  attempt(game, top.p.x, top.p.z);
  assert.equal(game.result, top);
  game.next();
  assert.equal(game.bodies.filter((b) => !b.won).length, 10);
});

test('shelf data tracks catches by toy without changing birth, pattern or bath progress', () => {
  const original = {
    name: 'Lulu',
    strokes: [
      [
        [0, 0],
        [0.5, 0.8],
        [1, 0],
      ],
    ],
    features: [],
    baths: 2,
    secret: true,
    birth: { persona: 3, serial: 'FF-123456', day: '2026-12-23', reissued: false },
    catches: 7,
  };
  const saved = packShelf([{ name: 'Mochi' }, original], 1, false, 'ja');
  const { toys, active } = readShelf(JSON.parse(JSON.stringify(saved)));
  assert.equal(active, 1);
  assert.equal(toys[0].catches, undefined);
  for (const key of ['strokes', 'birth', 'baths', 'secret', 'catches'])
    assert.deepEqual(toys[1][key], original[key]);
  for (const bad of [0, -1.5, Infinity, '1'])
    assert.equal(readShelf({ catches: bad }).toys[0].catches, undefined);
});
