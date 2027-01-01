import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from '../apps/cove/vik/versions/1.0.0/package/three.js';
import {
  at,
  basins,
  hotWinds,
  landings,
  lavaLevel,
  vent,
} from '../apps/cove/vik/versions/1.0.0/package/peninsula.js';
import { basalt } from '../apps/cove/vik/versions/1.0.0/package/basalt.js';
import { siteDistrict } from '../apps/cove/vik/versions/1.0.0/package/districts.js';
import { nearbyLift, launchCeiling } from '../apps/cove/vik/versions/1.0.0/package/flight.js';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import {
  charted,
  knownCount,
  makeField,
  siteAt,
  sites,
  skySite,
  walkingSurface,
} from '../apps/cove/vik/versions/1.0.0/package/valley.js';

const height = makeField().height;
const summit = sites.find(([name]) => name === 'Nordhorn');

test('The summit overlooks the rim and the column of ash above a recessed vent', () => {
  const [, x, z] = summit;
  const eye = height(x, z) + 1.6;
  const rim = landings.find(([name]) => name === 'Eldfell');
  const rimHeight = height(rim[1], rim[2]);
  assert.ok(rimHeight > eye + 80);
  assert.ok(Math.abs(height(...vent) - lavaLevel) < 1);
  for (let i = 1; i < 625; i++) {
    const t = i / 625;
    const h = height(x + (vent[0] - x) * t, z + (vent[1] - z) * t);
    assert.ok(h < eye + (rimHeight + 40 - eye) * t, 'plume occluded at ' + i * 2 + ' m');
  }
});

test('Volcanic landmarks are not disclosed by legacy map progress or each other', () => {
  assert.equal(skySite, 18);
  assert.equal(sites[skySite][0], 'Askholm');
  const seen = new Set([0, 8, 12, 18]);
  for (const destination of landings) {
    const [, x, z] = destination;
    const id = siteAt(x, z, height(x, z));
    assert.deepEqual(sites[id], destination);
    assert.equal(siteDistrict(destination, false), 'coast');
    assert.equal(charted(id, seen), false);
    const before = knownCount(seen);
    seen.add(id);
    assert.equal(charted(id, seen), true);
    assert.equal(knownCount(seen), before + 1);
  }
});

test('Mineral pools meet the steam emitters and all five thermals rise above the local terrain', () => {
  for (const [u, v, , , y] of basins) {
    const floor = height(...at(u, v));
    assert.ok(floor < y && floor > y - 0.5);
  }
  assert.equal(hotWinds.length, 5);
  for (const c of hotWinds) {
    assert.equal(nearbyLift(c.x, c.z), c);
    assert.ok(launchCeiling(c, height) > height(c.x, c.z) + 100);
  }
});

test('A mount can reach every new viewpoint from Nordhorn past the basalt and shore', () => {
  const obstacles = collisions();
  basalt(new Scene(), height, obstacles, { grain: null });
  for (const [name, x, z, r] of landings) {
    const rider = createWalker(walkingSurface(height), obstacles);
    rider.reset({ x: summit[1], z: summit[2], metHorse: true, mounted: true });
    const id = siteAt(x, z, height(x, z));
    assert.equal(rider.autoRide(id), true, name);
    for (let i = 0; i < 60 * 210 && rider.p.auto; i++) {
      rider.tick(1 / 60, { forward: 0, right: 0, run: true });
    }
    assert.ok(!rider.p.auto && rider.p.mounted && Math.hypot(rider.p.x - x, rider.p.z - z) < r, name);
  }
});
