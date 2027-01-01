import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../apps/cove/vik/versions/1.0.0/package/three.js';
import { at } from '../apps/cove/vik/versions/1.0.0/package/peninsula.js';
import {
  makeField,
  walkingSurface,
  siteAt,
  sites,
  charted,
  waymarked,
  skySite,
  caveSite,
} from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { discoveries, offshore, regions } from '../apps/cove/vik/versions/1.0.0/package/frontier.js';
import { reliefPixels } from '../apps/cove/vik/versions/1.0.0/package/atlas.js';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { heatAt, exposed } from '../apps/cove/vik/versions/1.0.0/package/magma.js';
import { furnace } from '../apps/cove/vik/versions/1.0.0/package/furnace.js';
import { equip, openChest } from '../apps/cove/vik/versions/1.0.0/package/treasures.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { safeStop } from '../apps/cove/vik/versions/1.0.0/package/camp.js';

const height = makeField().height;
function setup() {
  const rocks = collisions();
  furnace(new T.Scene(), height, rocks, {});
  const w = createWalker(walkingSurface(height), rocks);
  const p = w.p;
  function start(u, v, progress = {}) {
    const [x, z] = at(u, v);
    w.reset({ ...progress, x, z, yaw: 0.644, bearing: 0.644 });
  }
  function tick(frames, forward = 0) {
    for (let n = 0; n < frames; n++) w.tick(1 / 120, { forward, right: 0 });
  }
  return { w, p, start, tick };
}

test('Molten channels and the lake burn on contact. Air, the descending stairs and the court are safe', () => {
  const { w, p, start, tick } = setup();
  for (let s = 0; s <= 53; s += 0.5) {
    const t = Math.min(1, s / 48);
    const xy = at(1162 + s, 28 + 7 * t * t * (3 - 2 * t));
    assert.ok(!heatAt(...xy, height(...xy)));
  }
  const hot = at(919, -33);
  assert.ok(heatAt(...hot, height(...hot)));
  start(1222, 37, { treasures: ['boots'] });
  assert.ok(exposed(p) && !safeStop(p));
  w.queueJump();
  tick(28);
  assert.ok(!exposed(p));
  assert.equal(p.combat.hp, 5);
  tick(115);
  assert.ok(p.combat.hp < 5);
  tick(470);
  assert.equal(p.combat.hp, 5);
  assert.equal(siteAt(p.x, p.z, p.y), 21);
  assert.ok(!exposed(p) && p.treasures.includes('boots'));
});
test('The hidden soles work after a reload, and removing them restores the heat hazard', () => {
  const { start, tick, p } = setup();
  start(588, 54);
  assert.equal(openChest(p), 'soles');
  assert.equal(openChest(p), undefined);
  start(1222, 37, keepsakes(p));
  tick(620);
  assert.ok(p.heat.guarded && safeStop(p));
  assert.equal(p.combat.hp, 5);
  assert.ok(equip(p, 'soles'));
  tick(42);
  assert.equal(p.combat.hp, 4);
  assert.ok(!safeStop(p));
  assert.ok(equip(p, 'soles'));
  tick(510);
  assert.equal(p.combat.hp, 5);
});
test('The furnace wakes only on the island. Its three guardians and reward survive a round trip', () => {
  const { start, tick, p, w } = setup();
  start(1223, 37, { treasures: ['soles'] });
  tick(50);
  assert.ok(!p.combat.active);
  start(1239, 37, keepsakes(p));
  tick(50);
  assert.ok(p.combat.active && p.combat.enemies.every((e) => e.cinder));
  for (let i = 0; i < 4800 && p.combat.active; i++) {
    w.attack();
    tick(1);
  }
  assert.ok(p.defeated.includes('kiln') && !p.combat.cleared);
  assert.equal(p.combat.events.filter((e) => e.kind === 'death').length, 3);
  start(1247, 37, keepsakes(p));
  tick(240);
  assert.ok(p.equipped.includes('ember') && !p.combat.active);
  assert.ok(p.combat.enemies.every((e) => e.state === 'dead'));
});
test('Old map progress does not disclose the ten new viewpoints. Both offshore stops are dry', () => {
  assert.equal(skySite, 18);
  assert.equal(caveSite, 22);
  assert.equal(discoveries.length, 10);
  const before = sites.indexOf(discoveries[0]);
  assert.equal(before, 26);
  const seen = new Set(Array.from({ length: before }, (_, i) => i));
  const { p, w } = setup();
  w.reset({ orreryAwake: true, hasDial: true, metHorse: true });
  for (const site of discoveries) {
    const [name, x, z] = site,
      id = sites.indexOf(site);
    assert.equal(siteAt(x, z, height(x, z)), id, name);
    assert.ok(!charted(id, seen) && !w.travelTo(seen, id));
    if (offshore(site)) assert.ok(!w.autoRide(id) && !w.previewRide(id));
    seen.add(id);
    assert.ok(w.travelTo(seen, id) && p.y > 0, name);
    assert.equal(siteAt(p.x, p.z, p.y), id);
  }
});
test('discovered regions keep their relief colors and only revealed lakes show water', () => {
  const mask = (i) => 1 << (sites.indexOf(discoveries[i]) - waymarked);
  for (const [i, [name, x, z]] of regions.entries()) {
    const { data } = reliefPixels(x - 160, z - 160, 320, height, null, mask(i));
    let black = 0;
    for (let j = 0; j < data.length; j += 4) {
      if (!(data[j] || data[j + 1] || data[j + 2])) black++;
    }
    assert.equal(black, 0, name);
  }
  const [, x, z] = regions[1];
  const lake = (seen) => {
    const { data, pixels } = reliefPixels(x - 80, z - 80, 160, height, null, seen);
    const j = 4 * (pixels * 0.5) * (pixels + 1);
    return data[j + 2] > data[j] + 45;
  };
  assert.equal(lake(mask(0)), false);
  assert.equal(lake(mask(0) | mask(1)), true);
});
test('The coral basin can be entered and left on foot, including after saving below the surface', () => {
  const { w, p, tick } = setup();
  w.reset({ x: -2380, z: -97, yaw: 0, bearing: 0 });
  tick(1600, 1);
  assert.ok(p.y < -9 && safeStop(p));
  const { x, z } = p;
  w.reset({ ...keepsakes(p), x, z, yaw: 0, bearing: 0 });
  assert.equal(p.y, height(x, z));
  tick(1600, -1);
  assert.ok(p.y > 1 && p.grounded);
});
