import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  atlasSites, charted, firstWonder, makeField, sites, valeSite, walkingSurface,
} from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { lakeOffset, wonderIndex } from '../apps/cove/vik/versions/1.0.0/package/wonders.js';
import { crag, elderPose, peakLocal } from '../apps/cove/vik/versions/1.0.0/package/sleeper.js';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { createCamp } from '../apps/cove/vik/versions/1.0.0/package/camp.js';

const height = walkingSurface(makeField().height);
const walk = () => createWalker(height, collisions());
function tick(w, frames) {
  for (let i = 0; i < frames; i++) w.tick(1 / 60, { forward: 0, right: 0 });
}

test('legacy sea and mountain visits reveal no wonders until each discovery', () => {
  const seen = new Set(sites.map((_, i) => i));
  const w = walk();
  assert.equal(valeSite, sites.length);
  assert.deepEqual(atlasSites.slice(0, valeSite), sites);
  w.reset({ hasDial: true, orreryAwake: true, canGlide: true });
  for (let i = valeSite; i < atlasSites.length; i++) {
    const [name] = atlasSites[i];
    assert.equal(charted(i, seen), false, name);
    assert.equal(w.travelTo(seen, i), false, name);
    seen.add(i);
    assert.ok(charted(i, seen));
    assert.ok(w.travelTo(seen, i), name);
    tick(w, 24);
    if (i >= firstWonder) assert.equal(wonderIndex(w.p), i - firstWonder, name);
  }
});

test('the bell above Old Vik opens the submerged passage without ringing the village bell', () => {
  const w = walk();
  for (const shift of [lakeOffset, 0]) {
    w.reset({ x: 79.91 + shift, z: -101.79, deck: 2 });
    assert.equal(w.p.lakeAction, 'Ring bell');
    assert.ok(w.interact());
    tick(w, 324);
    assert.equal(w.p.split, shift ? 1 : 0);
    assert.equal(w.p.bellRung, !shift);
  }
});

test('both moving shoulders carry the traveler through a camp save and restore', () => {
  for (const side of [-1, 1]) {
    const w = walk();
    const { p } = w;
    const e = elderPose(6.2);
    w.reset({ x: e.x + side * crag.reach, z: e.z, peakAge: e.age, canGlide: true });
    Object.assign(p, { flight: true, grounded: false, vy: -9, y: e.y + 0.3 });
    tick(w, 20);
    assert.equal(p.onGiant, 2 * side);
    const here = peakLocal(p.peak, p.x, p.z);
    tick(w, 610);
    const camp = createCamp(null, p, w.view, new Set([valeSite]), () => ({}), assert.fail);
    camp.remember();
    const saved = camp.snapshot();
    w.reset();
    camp.restore(w, saved);
    assert.equal(p.onGiant, 2 * side);
    assert.equal(p.y, p.peak.y);
    const restored = peakLocal(p.peak, p.x, p.z);
    assert.ok(Math.hypot(restored.x - here.x, restored.z - here.z) < 0.001);
  }
});
