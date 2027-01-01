import { equip } from '../apps/cove/vik/versions/1.0.0/package/treasures.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { createCamp } from '../apps/cove/vik/versions/1.0.0/package/camp.js';
import { gateOpen, vaultAction, vaultClear, vaultResolve } from '../apps/cove/vik/versions/1.0.0/package/vault.js';
import {
  branches,
  connected,
  portalStop,
  sanctums,
} from '../apps/cove/vik/versions/1.0.0/package/sanctums.js';
import {
  caveSite,
  charted,
  knownCount,
  makeField,
  siteAt,
  walkingSurface,
} from '../apps/cove/vik/versions/1.0.0/package/valley.js';

const ground = walkingSurface(makeField().height);
const actor = () => createWalker(ground, collisions());
const idle = { forward: 0, right: 0 };
const tick = (w, n = 1) => {
  for (let i = 0; i < n; i++) w.tick(1 / 120, idle);
};
function enter(w, id) {
  const { p } = w;
  w.reset({ ...keepsakes(p), ...portalStop(id) });
  assert.equal(vaultAction(p)?.vaultId, id);
  assert.equal(w.useVault(), 'enter');
  assert.equal(p.vaultId, id);
  assert.ok(p.inVault && !p.onLake);
  assert.equal(p.vault, p.vaults[id]);
}
function leave(w, id) {
  const { p } = w;
  assert.equal(w.useVault(), 'leave');
  const stop = portalStop(id, true);
  assert.ok(!p.inVault && !vaultAction(p));
  assert.ok(Math.hypot(p.x - stop.x, p.z - stop.z) < 0.02);
  assert.equal(p.boat.mode, id === 'lake' ? 'rowing' : 'tied');
  assert.equal(p.onLake, id === 'lake');
}
function turn(w, i) {
  const { p } = w,
    [x, z] = sanctums[p.vaultId].stations[i];
  Object.assign(p, { x, z: z + 1.42 });
  assert.equal(vaultAction(p)?.index, i);
  return w.useVault();
}
function leaf(w, i) {
  const [x, z] = sanctums.wood.stations[i];
  Object.assign(w.p, { x, z });
  tick(w);
}
test('the forest arch keeps the traveler out of the roots without blocking the final leaf', () => {
  const w = actor();
  enter(w, 'wood');
  const p = w.p;
  const [x, z] = sanctums.wood.stations[8];
  const probe = { x, z: -19 };
  vaultResolve(p, probe, 0.31, x, z);
  assert.ok(probe.z > -17.5 && probe.z < z - 1.34);
  assert.ok(vaultClear(p, x, probe.z));
  assert.ok(!vaultClear(p, x, probe.z - 0.1));
  assert.ok(vaultClear(p, 0, -18));
});

function verifyGate(w) {
  const p = w.p;
  assert.ok(p.vault.solved && !gateOpen(p, false));
  tick(w, 100);
  assert.ok(gateOpen(p, false) && !gateOpen(p, true));
  assert.ok(!p.vault.boss && !p.vault.guards);
}

test('each visited portal adds only itself and the compass returns to the entrance', () => {
  const w = actor(),
    p = w.p;
  w.reset({ orreryAwake: true, hasDial: true });
  const seen = new Set([0, caveSite]),
    base = knownCount(seen);
  for (const [i, id] of branches.entries()) {
    const index = caveSite + 1 + i;
    assert.ok(!charted(index, seen) && !w.travelTo(seen, index));
    seen.add(index);
    assert.equal(knownCount(seen), base + i + 1);
    assert.ok(w.travelTo(seen, index));
    assert.equal(siteAt(p.x, p.z, p.y), index);
    if (id === 'lake') {
      assert.ok(!w.autoRide(index));
      p.boat.auto = true;
      assert.ok(!vaultAction(p));
      p.boat.auto = false;
    }
    assert.equal(w.useVault(), 'enter');
    assert.equal(p.vaultId, id);
    assert.ok(!w.travelTo(seen, 0));
    p.z = 1;
    leave(w, id);
    w.reset(keepsakes(p));
  }
});

test('water advances only over connected channels and a correct final turn opens the wheelhouse', () => {
  const w = actor();
  enter(w, 'falls');
  const { state } = w.p.vault;
  assert.equal(connected(state), 0);
  turn(w, 3);
  turn(w, 3);
  assert.equal(connected(state), 0);
  turn(w, 0);
  turn(w, 1);
  assert.equal(connected(state), 2);
  turn(w, 2);
  assert.equal(turn(w, 2), 'unlock');
  assert.equal(connected(state), 4);
  verifyGate(w);
});

test('the chapel rings drive their next neighbours and a single aligned dial is not enough', () => {
  const w = actor();
  enter(w, 'lake');
  const { state } = w.p.vault;
  turn(w, 0);
  assert.deepEqual(state, [0, 2, 1]);
  turn(w, 1);
  turn(w, 1);
  assert.deepEqual(state, [0, 0, 3]);
  assert.ok(!w.p.vault.solved);
  assert.equal(turn(w, 2), 'unlock');
  verifyGate(w);
});

test('root walk requires a connected trail, ignores jumps, undoes a step, and supports restart', () => {
  const w = actor();
  enter(w, 'wood');
  const path = w.p.vault.state;
  w.queueJump();
  tick(w);
  leaf(w, 0);
  assert.equal(path.length, 0);
  tick(w, 120);
  assert.deepEqual(path, [0]);
  leaf(w, 4);
  leaf(w, 7);
  assert.deepEqual(path, [0]);
  leaf(w, 1);
  leaf(w, 2);
  leaf(w, 1);
  assert.deepEqual(path, [0, 1]);
  assert.equal(w.useVault(), 'turn');
  assert.deepEqual(path, []);
  for (const i of [0, 1, 2, 5, 8]) leaf(w, i);
  assert.deepEqual(path, [0, 1, 2, 5]);
  for (const i of [4, 3, 6, 7, 8]) leaf(w, i);
  verifyGate(w);
});

test('SQL autosave and checkpoints preserve partial puzzles alongside a legacy Rime Cave save', async () => {
  const rows = new Map();
  const sdk = {
    sql: {
      migrate: async () => {},
      query: async () => Array.from(rows, ([id, data]) => ({ id, data })),
      execute: async (_, params) => rows.set(...params),
    },
  };
  const w = actor(),
    p = w.p;
  const camp = () => createCamp(sdk, p, w.view, new Set([0, caveSite]), () => ({}), assert.fail);
  const first = camp();
  await first.open();
  w.reset({ inVault: true, z: -2, vault: { step: 2 }, canGlide: true, treasures: ['boots'] });
  assert.equal(p.vaultId, 'rime');
  p.z = 1;
  assert.equal(w.useVault(), 'leave');
  enter(w, 'falls');
  turn(w, 0);
  p.x = 0;
  p.z = 1;
  leave(w, 'falls');
  enter(w, 'lake');
  turn(w, 0);
  turn(w, 1);
  p.x = 0;
  p.z = 1;
  leave(w, 'lake');
  enter(w, 'wood');
  leaf(w, 0);
  leaf(w, 3);
  leaf(w, 4);
  assert.ok(await first.write(1));
  leaf(w, 1);
  assert.ok(await first.write());
  w.reset();
  const restored = camp();
  restored.restore(w, await restored.open());
  assert.equal(p.vaultId, 'wood');
  assert.deepEqual(p.vault.state, [0, 3, 4, 1]);
  assert.deepEqual(p.vaults.falls.state, [1, 2, 3, 1]);
  assert.deepEqual(p.vaults.lake.state, [0, 3, 2]);
  assert.equal(p.vaults.rime.step, 2);
  assert.ok(p.canGlide && p.equipped.includes('boots'));
  restored.restore(w, restored.slots[1]);
  tick(w, 15);
  assert.deepEqual(p.vault.state, [0, 3, 4]);
});

test('each reward survives the shortcut, reentry and claim suppression without replacing a second prize', () => {
  const w = actor(),
    p = w.p;
  const earned = [];
  for (const id of branches) {
    const save = keepsakes(p);
    save.vaults[id] = { boss: true };
    w.reset({ ...save, inVault: true, vaultId: id, z: -75 });
    assert.equal(w.useVault(), 'claim');
    earned.push(sanctums[id].item);
    assert.deepEqual(p.treasures, earned);
    assert.ok(!w.useVault());
    tick(w, 120);
    leave(w, id);
    enter(w, id);
    assert.ok(p.vault.boss && p.vault.guards && p.vault.solved);
    p.z = -75;
    leave(w, id);
    assert.deepEqual(p.treasures, earned);
    assert.ok(earned.every((key) => p.equipped.includes(key)));
  }
  assert.equal(new Set(earned).size, 3);
  assert.ok(!p.vaults.rime.boss);
});

test('broken puzzle data cannot advance the forest path or set invalid dial positions', () => {
  const w = actor();
  w.reset({
    vaults: {
      wood: { state: [0, 1, 2, 5, 8] },
      falls: { state: [1, 3, 1, 5] },
      lake: { state: [0, 0, '0'] },
    },
  });
  for (const id of branches) {
    assert.deepEqual(w.p.vaults[id].state, sanctums[id].start);
    assert.ok(!w.p.vaults[id].solved);
  }
});

test('the pearl carries the walker across Lake Vik and restores a water stop without a boat', () => {
  const w = actor(),
    p = w.p;
  const shore = { x: 14, z: -83, bearing: Math.PI / 2, yaw: Math.PI / 2, treasures: ['pearl'] };
  const run = () => {
    for (let i = 0; i < 600; i++) w.tick(1 / 120, { ...idle, forward: 1, run: true });
  };
  w.reset({ ...shore, equipped: [] });
  run();
  assert.ok(!p.treading && ground(p.x, p.z) >= -0.12);
  w.reset(shore);
  run();
  assert.ok(ground(p.x, p.z) < -4 && p.treading && p.y > 0.01 && p.y < 0.2);
  assert.ok(!w.toggleMount() && !w.autoRide(0));
  const stop = { ...keepsakes(p), x: p.x, z: p.z };
  w.reset(stop);
  assert.ok(p.treading && p.y > 0 && p.boat.mode === 'tied');
  assert.equal(p.x, stop.x);
  assert.ok(!equip(p, 'pearl'));
  w.reset(shore);
  assert.ok(equip(p, 'pearl'));
});

test('the mist sash slows ordinary gliding, with no free flight on the ground', () => {
  const fall = (equipped) => {
    const w = createWalker(() => 32, collisions());
    w.reset({ x: 205, z: 238, canGlide: true, treasures: ['sash'], equipped });
    assert.ok(!w.p.glide && !w.p.flight);
    Object.assign(w.p, { y: 130, grounded: false });
    w.queueJump();
    tick(w, 360);
    assert.ok(w.p.glide && w.p.vy < 0);
    return w.p.vy;
  };
  const plain = fall([]);
  assert.ok(Math.abs(fall(['sash']) / plain - 0.6) < 0.01);
});
