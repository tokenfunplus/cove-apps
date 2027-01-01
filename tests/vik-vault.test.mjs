import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { createCamp } from '../apps/cove/vik/versions/1.0.0/package/camp.js';
import {
  makeField,
  walkingSurface,
  siteAt,
  charted,
  knownCount,
  caveSite,
} from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { plantFlag, keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { hornReady } from '../apps/cove/vik/versions/1.0.0/package/flight.js';
import {
  chimes,
  outside,
  cave,
  vaultAction,
  vaultResolve,
  reliquary,
  gateOpen,
} from '../apps/cove/vik/versions/1.0.0/package/vault.js';
import { ascent } from '../apps/cove/vik/versions/1.0.0/package/highlands.js';
import { equip } from '../apps/cove/vik/versions/1.0.0/package/treasures.js';

const terrain = walkingSurface(makeField().height);
const walk = () => createWalker(terrain, collisions());
const gear = { orreryAwake: true, hasDial: true, canGlide: true, treasures: ['horn'], metHorse: true };
function strike(w, i) {
  const o = chimes[i];
  Object.assign(w.p, { x: o.x, z: o.z + 1.45 });
  assert.equal(vaultAction(w.p).index, i);
  return w.useVault();
}

test('the mountain trail does not reveal the cave and the compass lands outside after discovery', () => {
  const w = walk(),
    seen = new Set([0]),
    normal = knownCount(seen);
  w.reset(gear);
  for (const [x, z] of ascent) assert.notEqual(siteAt(x, z, terrain(x, z)), caveSite);
  assert.ok(!charted(caveSite, seen) && !w.travelTo(seen, caveSite));
  w.reset({ ...gear, ...outside, mounted: true });
  assert.equal(w.useVault(), undefined);
  assert.equal(siteAt(w.p.x, w.p.z, w.p.y), caveSite);
  seen.add(caveSite);
  assert.equal(knownCount(seen), normal + 1);
  w.reset(gear);
  assert.ok(w.travelTo(seen, caveSite));
  assert.ok(!w.p.inVault);
  assert.equal(w.useVault(), 'enter');
  assert.equal(w.previewRide(caveSite), null);
  assert.ok(!w.autoRide(caveSite) && !w.toggleMount() && !hornReady(w.p));
  assert.equal(plantFlag(w.p), -1);
  assert.ok(!w.travelTo(seen, 0));
  w.queueJump();
  w.tick(0.03, { forward: 0, right: 0 });
  w.queueJump();
  assert.ok(!w.p.flight && !w.p.grounded);
  w.p.z = 1;
  assert.equal(w.useVault(), undefined);
  for (let i = 0; i < 100; i++) w.tick(0.01, { forward: 0, right: 0 });
  assert.equal(w.useVault(), 'leave');
  assert.ok(!w.p.inVault && w.p.hasDial && w.p.canGlide && w.p.equipped.includes('horn'));
  assert.ok(Math.hypot(w.p.x - cave.x, w.p.z - cave.z) < 8);
  assert.equal(w.useVault(), undefined);
});

test('a wrong chime resets the sequence and an opened gate cannot skip the next room', () => {
  const w = walk(),
    p = w.p;
  w.reset({ inVault: true, z: -2 });
  const side = { x: 6, z: -19 };
  vaultResolve(p, side, 0.32, 6, -18);
  assert.ok(side.z >= -18.68 && side.x === 6);
  assert.equal(strike(w, 1), 'light');
  assert.equal(strike(w, 2), 'miss');
  assert.equal(p.vault.step, 0);
  assert.equal(strike(w, 1), 'light');
  assert.equal(strike(w, 1), 'miss');
  assert.equal(p.vault.step, 1);
  for (const i of [0, 2]) assert.equal(strike(w, i), 'light');
  assert.equal(strike(w, 1), 'unlock');
  assert.ok(!gateOpen(p, false));
  p.time += 1;
  assert.ok(gateOpen(p, false) && !gateOpen(p, true));
  const probe = { x: 0, z: -77 };
  vaultResolve(p, probe, 0.3, 0, -34);
  assert.ok(probe.z > -45);
  w.reset({ inVault: true, vault: { step: 999 }, z: -77 });
  assert.equal(p.z, -2);
  assert.equal(p.vault.step, 0);
});

test('the camp restores an unfinished song, the defeated stag, and a single wearable torc', async () => {
  let record;
  const sdk = {
    sql: {
      migrate: async () => {},
      query: async () => (record ? [{ id: 1, data: record }] : []),
      execute: async (_, params) => {
        record = params[1];
      },
    },
  };
  const w = walk(),
    p = w.p;
  const open = async () => {
    const camp = createCamp(sdk, p, w.view, new Set([0, caveSite]), () => ({}), assert.fail);
    const state = await camp.open();
    if (state) camp.restore(w, state);
    return camp;
  };
  const camp = await open();
  w.reset({ ...gear, ...outside });
  assert.equal(w.useVault(), 'enter');
  strike(w, 1);
  strike(w, 0);
  assert.ok(await camp.write());
  w.reset();
  await open();
  assert.ok(p.inVault && p.vault.step === 2 && p.hasDial);
  assert.equal(strike(w, 2), 'light');
  assert.equal(strike(w, 1), 'unlock');
  w.reset({ ...keepsakes(p), inVault: true, vault: { guards: true }, z: -75 });
  assert.ok(!vaultAction(p));
  p.vault.boss = true;
  assert.ok(await camp.write());
  w.reset();
  await open();
  assert.equal(w.useVault(), 'claim');
  assert.ok(p.equipped.includes('torc'));
  assert.ok(!w.useVault());
  p.time += 1;
  assert.equal(w.useVault(), 'leave');
  assert.ok(equip(p, 'torc'));
  assert.ok(await camp.write());
  w.reset();
  await open();
  assert.ok(!p.inVault && p.vault.boss && !p.equipped.includes('torc'));
  assert.equal(w.useVault(), undefined);
  Object.assign(p, { ...outside, y: terrain(outside.x, outside.z) });
  assert.equal(w.useVault(), 'enter');
  Object.assign(p, { x: reliquary.x, z: reliquary.z + 1.5 });
  assert.equal(w.useVault(), 'leave');
  assert.deepEqual(p.treasures, ['horn', 'torc']);
});
