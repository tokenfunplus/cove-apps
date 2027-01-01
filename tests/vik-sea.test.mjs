import { test } from 'node:test';
import { Scene } from '../apps/cove/vik/versions/1.0.0/package/three.js';
import { Regions } from '../apps/cove/vik/versions/1.0.0/package/regions.js';
import { coastalIslands } from '../apps/cove/vik/versions/1.0.0/package/shore-art.js';
import { skerries, atShore, bareShore } from '../apps/cove/vik/versions/1.0.0/package/skerries.js';
import { sites, siteAt, charted, firstSeaSite } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { houses } from '../apps/cove/vik/versions/1.0.0/package/cabin-layout.js';
import { openChest, claimed, carried, useMechanism } from '../apps/cove/vik/versions/1.0.0/package/treasures.js';
import { sealed, nextStone } from '../apps/cove/vik/versions/1.0.0/package/seals.js';
import { translated } from '../apps/cove/vik/versions/1.0.0/package/locale.js';

import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { drift, returnTime, ancientSwimmer } from '../apps/cove/vik/versions/1.0.0/package/old-swimmer.js';
import { bed, fossilContact, horn } from '../apps/cove/vik/versions/1.0.0/package/ribcage.js';
import { remains } from '../apps/cove/vik/versions/1.0.0/package/fossil.js';
import { pod, resident } from '../apps/cove/vik/versions/1.0.0/package/nursery.js';
import { caveRock, origin, mouth, vault } from '../apps/cove/vik/versions/1.0.0/package/sea-cave.js';
import { belowName, obstruction } from '../apps/cove/vik/versions/1.0.0/package/diving.js';
import { abyss } from '../apps/cove/vik/versions/1.0.0/package/abyss.js';
import { effigy } from '../apps/cove/vik/versions/1.0.0/package/deep-stone.js';
import { circuit, passage } from '../apps/cove/vik/versions/1.0.0/package/leviathan.js';
import { city, halls, inCity, masonry, piers } from '../apps/cove/vik/versions/1.0.0/package/drowned.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { grazing } from '../apps/cove/vik/versions/1.0.0/package/riding.js';
import { islets, shoreline, seaShore } from '../apps/cove/vik/versions/1.0.0/package/strand.js';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { crossingCourse, whalePassage } from '../apps/cove/vik/versions/1.0.0/package/whale.js';

const terrain = walkingSurface(makeField().height);
const walk = () => createWalker(terrain, collisions());

test('each hidden western island has a dry approach to its chest, doors and puzzle stones', () => {
  const objects = collisions(),
    shells = [];
  coastalIslands(new Scene(), makeField().height, objects, {}, null, new Regions(), shells);
  const w = createWalker(terrain, objects);
  const { p } = w;
  assert.equal(firstSeaSite, 36);
  assert.equal(skerries.length, 21);
  assert.equal(new Set(skerries.map((s) => s.box.id)).size, skerries.length);
  assert.equal(shells.length, houses.length);
  const seen = new Set();
  w.reset({ hasDial: true, orreryAwake: true });
  for (const s of skerries) {
    const i = sites.indexOf(s.site),
      box = s.box;
    for (const lang of ['zh', 'ja']) assert.notEqual(translated(s.name, lang), s.name);
    assert.ok(!charted(i, seen) && !w.travelTo(seen, i), s.name);
    seen.add(i);
    assert.ok(w.travelTo(seen, i), s.name);
    assert.equal(siteAt(p.x, p.z, p.y), i, s.name);
    assert.ok(p.y > 0 && objects.clear(p.x, p.z, 0.31), s.name);
    if (s.cave) assert.ok(bareShore(box.x, box.z));
    // Flood just the walking surface, including the physical building and cave walls.
    const q = [[0, s.port ? 20 : s.cave ? 8 : 7]],
      checked = new Set(),
      reachable = [];
    for (let j = 0; j < q.length; j++) {
      const [u, v] = q[j],
        [x, z] = atShore(s, u, v),
        h = terrain(x, z);
      reachable.push({ x, z });
      for (const [a, b] of [
        [u + 1, v],
        [u - 1, v],
        [u, v - 1],
        [u, v + 1],
      ]) {
        const key = a * 100 + b;
        if (checked.has(key) || Math.abs(a) > 26 || b > 22 || b < -23) continue;
        const [tx, tz] = atShore(s, a, b),
          y = terrain(tx, tz);
        if (y < 0.1 || Math.abs(y - h) > 1.1 || !objects.clear(tx, tz, 0.34)) continue;
        checked.add(key);
        q.push([a, b]);
      }
    }
    function approach(o, reach = 2.24) {
      const at = reachable.find((t) => Math.hypot(o.x - t.x, o.z - t.z) < reach);
      assert.ok(at, s.name + ' ' + JSON.stringify([o.x, o.z]));
      w.reset({ ...keepsakes(p), ...at, yaw: -s.yaw });
    }
    for (const home of houses.filter((h) => h.plot && Math.hypot(h.plot[0] - s.x, h.plot[1] - s.z) < 32)) {
      approach(home.doors[0], 0.94);
      assert.ok(w.enterHouse(), home.title);
      assert.equal(p.room.id, home.id);
      w.leaveHouse();
    }
    if (box.puzzle) {
      approach(box);
      assert.ok(!openChest(p));
      for (let attempt = 0; attempt < 14 && sealed(p, box); attempt++) {
        const values = p.puzzles[box.id];
        const n = box.puzzle === 'turn' ? nextStone(values) : values.indexOf(0);
        approach(box.stones[n]);
        assert.ok(useMechanism(p), s.name);
      }
      assert.ok(!sealed(p, box), s.name);
    }
    approach(box);
    const coins = p.provisions.coins;
    assert.equal(openChest(p), box.id, s.name);
    assert.equal(p.provisions.coins, coins + box.coins);
    assert.equal(carried(p).includes(box.id), !box.coins);
    w.reset({ ...keepsakes(p), x: p.x, z: p.z });
    assert.ok(claimed(p, box) && !openChest(p), s.name);
  }
  assert.equal(p.salvage.length, 18);
});

function advance(w, frames, input = {}) {
  const controls = { forward: 0, right: 0, ...input };
  for (let n = 0; n < frames; n++) w.tick(1 / 120, controls);
}

test('the sea dragon crosses the western shelf, beaches on an island and waits for the return ride', () => {
  const w = walk(),
    { p } = w;
  const { x, z } = grazing.wyrm;
  const saved = {
    mounted: true,
    steed: 'wyrm',
    mounts: ['bay', 'wyrm'],
    yaw: -Math.PI / 2,
    bearing: -Math.PI / 2,
    x,
    z,
  };
  w.reset(saved);
  assert.ok(p.mounted);
  advance(w, 400, { forward: 1, run: true });
  assert.ok(p.swimming && !p.grounded && p.speed > 31);
  assert.ok(!w.toggleMount() && !w.chooseMount('bay'));
  advance(w, 2300, { forward: 1, run: true });
  assert.ok(p.x < -1400 && p.x > -1560 && p.grounded && !p.swimming && p.y < 8);
  advance(w, 120);
  const arrival = { ...keepsakes(p), mounted: true, x: p.x, z: p.z, yaw: p.yaw, bearing: p.yaw };
  w.reset(arrival);
  assert.ok(p.mounted && p.horse.kind === 'wyrm');
  assert.ok(w.toggleMount());
  advance(w, 160);
  assert.ok(!p.mounted && p.nearKind === 'wyrm');
  assert.ok(w.toggleMount());
  advance(w, 264);
  assert.ok(p.mounted);
  advance(w, 620, { forward: -1, run: true });
  assert.ok(p.swimming && p.x > -1400);
  w.reset({ ...saved, x: 0, z: 0, steed: 'bay' });
  assert.ok(!w.chooseMount('wyrm'));
  assert.equal(p.horse.kind, 'bay');
});

test('western fjords alternate with dry headlands and the sea dragon can reach the outer beaches', () => {
  for (const [x, z] of [[-6200, -3000], [-3360, -3000], [-2500, -3000], [-6200, 2500], [-2980, 2500]]) {
    const y = terrain(x, z);
    assert.ok(y < -40 && seaShore(x, z, y));
  }
  for (const [x, z] of [[-3860, -3000], [-2980, -3000], [-1700, -3000], [-4700, 2500]]) {
    assert.ok(terrain(x, z) > 10);
  }
  let beach = false;
  for (let x = -6200; x <= -5500; x++) {
    const y = terrain(x, 2500);
    if (y > 0.3 && y < 3.5 && seaShore(x, 2500, y)) beach = true;
  }
  assert.ok(beach);
  // The two shelves meet near the strand without a discontinuous cliff.
  assert.ok(Math.abs(terrain(-824.1, -900) - terrain(-824.1, -899.9)) < 1);
});

test('each island has a dry summit and an accessible shore', () => {
  for (const [name, x, z, radius] of islets) {
    assert.ok(terrain(x, z) > 12, name);
    assert.ok(terrain(x + radius * 1.6, z) < 0, name);
    let beach = false;
    for (let u = x + radius * 1.5; u > x; u -= 0.5) {
      const y = terrain(u, z);
      if (y > 0.55 && y < 3.8) beach = true;
    }
    assert.ok(beach, name);
  }
  assert.ok(terrain(shoreline(-144) - 20, -144) < 0);
});

test('a whale crosses deep water independently, blows once, dives and leaves the sea quiet', () => {
  const p = { x: -956, z: -144, yaw: -Math.PI / 2, speed: 15, time: 0, y: -0.75, swimming: true, rain: 0 };
  assert.equal(crossingCourse({ ...p, x: 30, z: -76 }, () => -12), null);
  assert.equal(crossingCourse(p, () => -1), null);
  assert.equal(crossingCourse(p, x => (x < -978 ? -1 : -12)), null);
  const seen = [];
  const frame = whalePassage({ add: root => seen.push(root) }, terrain);
  function step(time) {
    p.time = time;
    frame(p, time);
  }
  step(0);
  assert.equal(seen.length, 1);
  const [root] = seen;
  const first = root.position.clone();
  p.yaw += Math.PI;
  p.speed = 0;
  step(2.5);
  assert.ok(root.visible && root.children[1].geometry.drawRange.count > 0);
  assert.equal(p.whaleBreath, 2.5);
  assert.ok(root.position.z < first.z);
  step(7.45);
  assert.equal(p.whaleDive, 7.45);
  assert.equal(p.whaleBreath, 2.5);
  step(10);
  step(11);
  assert.ok(!root.visible);
  assert.equal(seen.length, 1);
});

function seaRide(bearing = -1.541) {
  const w = walk();
  w.reset({
    mounted: true,
    steed: 'wyrm',
    mounts: ['wyrm'],
    metHorse: true,
    x: grazing.wyrm.x,
    z: grazing.wyrm.z,
    yaw: bearing,
    bearing,
  });
  return w;
}

test('the sea dragon dives only in deep water, holds depth and surfaces without dismounting', () => {
  const w = seaRide();
  const { p } = w;
  advance(w, 334, { forward: 1, descend: true });
  assert.ok(p.swimming && !p.canDive && p.depth === 0);
  advance(w, 294, { forward: 1 });
  assert.ok(p.canDive && p.depth === 0);
  advance(w, 215, { descend: true });
  advance(w, 130);
  const depth = p.depth;
  assert.ok(depth > 8 && p.y > terrain(p.x, p.z) + 1);
  advance(w, 100);
  assert.ok(Math.abs(depth - p.depth) < 0.02);
  assert.ok(!w.toggleMount());
  advance(w, 34, { rise: true });
  advance(w, 90);
  assert.ok(p.depth < depth - 1 && p.depth > 5);
  advance(w, 360, { rise: true });
  assert.ok(p.depth === 0 && p.swimming && p.mounted && p.y > -1);
  advance(w, 80, { descend: true });
  w.reset();
  assert.ok(!p.depth && !p.canDive && !p.swimming);
});

test('diving along the coast reaches the wreck, clears all three arches and follows a rising shelf', () => {
  const w = seaRide();
  const { p } = w;
  let sawShip = false,
    sawQuay = false;
  for (let i = 0; i < 366; i++) {
    advance(w, 10, { forward: 1, descend: i > 50 && i < 103 });
    if (i > 50) assert.ok(p.depth > 0 && p.y > terrain(p.x, p.z) + 1);
    if (Math.hypot(p.x + 994, p.z + 137) < 21 && p.depth > 9) sawShip = true;
    if (Math.hypot(p.x + 1073, p.z + 151) < 13 && p.depth > 9) sawQuay = true;
  }
  assert.ok(sawShip && sawQuay && p.x < -1090);
  advance(w, 1980, { forward: -1, run: true });
  assert.ok(p.x > -960 && p.depth === 0);
});

test('the reef and wreck lead down to the old quay and an open, diveable trench', () => {
  const depthAt = (x, z) => -terrain(x, z);
  const reefDepth = depthAt(-963, -146);
  const hullDepth = depthAt(-994, -137);
  const quayDepth = depthAt(-1073, -151);
  const deep = depthAt(-1320, -140);
  assert.ok(reefDepth > 17 && reefDepth < 32);
  assert.ok(hullDepth > 34 && hullDepth > reefDepth + 8);
  assert.ok(quayDepth > 55 && quayDepth > hullDepth + 16);
  assert.ok(deep > 200 && depthAt(-1210, -155) > 110);
  assert.ok(depthAt(-1810, -209) > 80);
  const w = seaRide();
  const { p } = w;
  advance(w, 500, { forward: 1 });
  let lowest = 0;
  for (let i = 0; i < 326; i++) {
    advance(w, 12, { forward: 1, descend: true, run: i >= 80 });
    assert.ok(p.swimming && p.mounted && p.y > terrain(p.x, p.z) + 1);
    lowest = Math.max(lowest, p.depth);
  }
  assert.ok(lowest > 200);
  advance(w, 136);
  const held = p.depth;
  advance(w, 200);
  assert.ok(p.depth > 170 && Math.abs(held - p.depth) < 0.02);
  advance(w, 1500, { rise: true, run: true });
  assert.ok(p.depth === 0 && p.swimming && p.y > -1);
});

test('the deep avenue can be reached from shore, explored and left without dismounting', () => {
  const w = seaRide();
  const { p } = w;
  advance(w, 1746, { forward: 1, run: true });
  advance(w, 80);
  assert.ok(!inCity(p) && p.depth === 0);
  advance(w, 1720, { descend: true, run: true });
  assert.ok(inCity(p) && p.depth > 215 && !w.toggleMount());
  const start = p.x;
  advance(w, 470, { forward: 1, run: true });
  assert.ok(p.x < start - 22 && p.x > city.king + 12);
  assert.ok(!masonry(p.x, p.y, p.z, 0.85));
  advance(w, 1680, { rise: true, run: true });
  assert.ok(!inCity(p) && p.depth === 0 && p.mounted && p.swimming);
});

test('the guardian, towers and stone columns block the rider but leave the central approach open', () => {
  const y = city.y + 5;
  for (let x = city.x + 50; x > city.king + 20; x -= 1) assert.equal(masonry(x, y, city.z, 0.85), false);
  assert.ok(masonry(city.king + 7, y, city.z));
  for (const o of [...piers, ...halls]) {
    assert.ok(masonry(o.x, y, o.z, 0.23));
    assert.ok(!masonry(o.x, city.y + 60, o.z));
  }
});

test('the effigy is unpainted stone with a solid silhouette from its base to its hood', () => {
  const g = effigy();
  const vertices = g.attributes.position,
    colors = g.attributes.color;
  g.computeBoundingBox();
  assert.ok(g.boundingBox.max.y > 135);
  for (let i = 0; i < vertices.count; i++) {
    const x = city.king + vertices.getX(i),
      y = city.y + vertices.getY(i),
      z = city.z + vertices.getZ(i);
    assert.ok(masonry(x, y, z, 0.23), `stone outside the camera boundary at ${x},${y},${z}`);
    assert.ok(colors.getX(i) === colors.getY(i) && colors.getY(i) === colors.getZ(i));
  }
  assert.ok(!masonry(city.king + 24, city.y + 120, city.z));
  assert.ok(!masonry(city.king, city.y + 150, city.z));
  g.dispose();
});

test('the great fish follows an uninterrupted route through open water on its own clock', () => {
  let last = passage(0);
  for (let i = 1; i <= 360; i++) {
    const t = (i * circuit) / 360,
      p = passage(t);
    assert.ok(p.y - terrain(p.x, p.z) > 30);
    assert.ok(p.y < -42 && p.y > -81);
    assert.ok(last.distanceTo(p) > 0.8 && last.distanceTo(p) < 1.35);
    assert.ok(p.distanceTo(passage(t + circuit)) < 0.001);
    assert.ok(p.distanceTo(passage(t + 5, -5 * 6.35)) < 0.001);
    last = p;
  }
});
test('entering, turning and leaving cannot move the statue or redirect the passing fish', () => {
  const children = [];
  const frame = abyss({ add: (obj) => children.push(obj) }, {}, '');
  const idol = children.find((o) => o.material.defines.STONE);
  const fish = children.find((o) => o.material.defines.MIGRATING);
  const anchor = idol.position.clone();
  const first = Object.freeze({ time: 31, x: city.x, y: -61, z: city.z, depth: 61, yaw: 0 });
  frame(first);
  const spine = fish.material.uniforms.spine.value;
  const path = spine.map((point) => point.clone());
  frame(Object.freeze({ ...first, x: city.king + 23, depth: 127, y: -127, yaw: Math.PI }));
  assert.deepEqual(spine, path);
  frame(Object.freeze({ ...first, time: 34 }));
  assert.ok(spine[0].distanceTo(path[0]) > 15);
  assert.ok(idol.position.equals(anchor));
  for (const obj of children) {
    obj.geometry.dispose();
    obj.material.dispose();
  }
});

function throughTheRibs() {
  const w = walk();
  w.reset({
    mounted: true,
    steed: 'wyrm',
    mounts: ['wyrm'],
    metHorse: true,
    x: -1498,
    z: bed.z,
    yaw: Math.PI / 2,
    bearing: Math.PI / 2,
  });
  advance(w, 492, { forward: 1, run: true });
  advance(w, 1288, { descend: true, run: true });
  advance(w, 85);
  return w;
}

test('the rider can cross both rows from the island and look back from the far shelf', () => {
  const w = throughTheRibs(),
    { p } = w;
  assert.ok(p.x < bed.x - 40 && p.depth > 166);
  for (let i = 0; i < 21; i++) {
    advance(w, 60, { forward: 1, run: true });
    assert.ok(p.mounted && p.swimming);
    assert.ok(!fossilContact(p.x, p.y, p.z, 0.85));
    assert.ok(p.y > terrain(p.x, p.z) + 1);
  }
  advance(w, 140);
  assert.ok(p.x > bed.x + 90 && p.x < bed.x + 106 && p.depth > 109 && p.depth < 133);
  const before = [p.x, p.z, p.depth];
  w.look(Math.PI, 0.27);
  advance(w, 125);
  assert.ok(Math.hypot(p.x - before[0], p.z - before[1], p.depth - before[2]) < 0.1);
  assert.equal(belowName(p), 'The Trench');
  advance(w, 1180, { rise: true, run: true });
  assert.ok(p.swimming && p.depth === 0);
});

test('a spine overhead blocks an ascent, while the open water to either side stays accessible', () => {
  const w = throughTheRibs(),
    { p } = w;
  advance(w, 430, { forward: 1, run: true });
  advance(w, 140);
  assert.ok(Math.abs(p.x - bed.x) < 2);
  advance(w, 410, { rise: true, run: true });
  assert.ok(p.depth > 136 && p.depth < 150);
  const y = p.y;
  advance(w, 115, { rise: true });
  assert.ok(Math.abs(p.y - y) < 0.06);
  advance(w, 127, { descend: true });
  advance(w, 491, { forward: 1, run: true });
  advance(w, 1300, { rise: true, run: true });
  assert.equal(p.depth, 0);
});

test('the carved channel preserves islands and the ancient city, and the skull has an open orbit', () => {
  for (const [name, x, z] of islets) assert.ok(terrain(x, z) > 12, name);
  assert.ok(terrain(city.x, city.z) < -220);
  assert.ok(terrain(bed.x, bed.z) < -180);
  assert.ok(fossilContact(bed.x, bed.y + 42.8, bed.z));
  assert.ok(!fossilContact(bed.x, bed.y + 11, bed.z, 0.85));
  assert.ok(!fossilContact(bed.x + 14, bed.y + 27.8, bed.z + 38, 0.85));
  const g = remains();
  g.computeBoundingBox();
  assert.ok(g.boundingBox.max.z - g.boundingBox.min.z > 135);
  assert.ok(g.boundingBox.max.y > 52);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  g.dispose();
});

test('the seaward side of The Steps drops past 400 metres and the dragon can surface again', () => {
  const w = walk(),
    { p } = w;
  w.reset({
    mounted: true,
    steed: 'wyrm',
    mounts: ['wyrm'],
    metHorse: true,
    x: -1630,
    z: -157,
    yaw: -Math.PI / 2,
    bearing: -Math.PI / 2,
  });
  advance(w, 632, { forward: 1, run: true });
  advance(w, 2098, { descend: true, run: true });
  advance(w, 160);
  assert.ok(p.mounted && p.depth > 310 && p.depth < 335);
  advance(w, 550, { forward: 1, run: true, descend: true });
  assert.ok(p.depth > 400 && p.y > terrain(p.x, p.z));
  advance(w, 2400, { rise: true, run: true });
  assert.ok(p.mounted && p.swimming && p.depth === 0);
});

test('the intact pair of horns matches the fossil and the entire migration clears the trench walls', () => {
  assert.deepEqual(horn(-1, true), horn(1));
  assert.deepEqual(horn(-1, true).slice(0, -1), horn(-1).slice(0, -1));
  assert.ok(horn(-1, true).at(-1)[1] > horn(-1).at(-1)[1]);
  const g = ancientSwimmer();
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  assert.ok(max.z - min.z > 160 && max.y - min.y > 56);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  g.dispose();
  let near = 0;
  for (let i = 0; i < 720; i++) {
    const t = (returnTime * i) / 720;
    const p = drift(t);
    assert.ok(p.y < -250 && p.y - terrain(p.x, p.z) > 80);
    assert.ok(p.distanceTo(drift(t + returnTime)) < 0.001);
    assert.ok(p.distanceTo(drift(t + 2, -17.1)) < 0.001);
    if (Math.hypot(p.x + 1780, p.z + 157) < 200) near++;
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8;
      assert.ok(p.y - terrain(p.x + 46 * Math.cos(a), p.z + 46 * Math.sin(a)) > 38);
    }
  }
  // The bulk of the route is invisible from the drop beside the island.
  assert.ok(near > 0 && near < 240);
});

test('approaching, looking away and revisiting cannot trigger or redirect the ancient swimmer', () => {
  const children = [];
  const frame = abyss({ add: (obj) => children.push(obj) }, {}, '');
  const ancient = () => children.filter((obj) => obj.material.defines.ANCIENT);
  const observer = Object.freeze({ time: 43.5, x: -1781, y: -323, z: -157, depth: 323, yaw: 0 });
  const above = Object.freeze({ ...observer, depth: 0, y: 0 });
  frame(above);
  assert.equal(ancient().length, 0);
  frame(observer);
  const [animal] = ancient();
  assert.ok(animal.visible);
  const track = animal.material.uniforms.track.value;
  const first = track.map((point) => point.clone());
  frame(Object.freeze({ ...observer, yaw: Math.PI, x: -1840, z: -205 }));
  assert.deepEqual(track, first);
  frame(above);
  assert.ok(!animal.visible);
  frame(Object.freeze({ ...observer, time: 53.5 }));
  assert.equal(ancient().length, 1);
  assert.ok(track[17].distanceTo(drift(53.5)) < 0.001);
  assert.ok(track[17].distanceTo(first[17]) > 80);
  for (const obj of children) {
    obj.geometry.dispose();
    obj.material.dispose();
  }
});

test('the dragon can ride under the basalt arch, surface against the roof and return to open water', () => {
  const w = walk(),
    { p } = w;
  w.reset({
    mounted: true,
    steed: 'wyrm',
    mounts: ['wyrm'],
    metHorse: true,
    x: -1630,
    z: -157,
    yaw: -2.18,
    bearing: -2.18,
  });
  advance(w, 1900, { forward: 1, run: true });
  advance(w, 90);
  w.look(2.18 - Math.PI / 2, 0);
  advance(w, 2390, { run: true, descend: true });
  advance(w, 220);
  assert.ok(p.mounted && p.depth > 365 && p.depth < 390 && p.x > -2100);
  // Hold a single heading through the bend, with no cutscene or automatic descent.
  for (let step = 0; step < 38; step++) {
    advance(w, 120, { forward: 1, run: true });
    assert.ok(!caveRock(p.x, p.y, p.z, 0.85) && p.y > terrain(p.x, p.z));
  }
  advance(w, 180);
  assert.ok(p.x < -2540 && Math.abs(p.z - 122) < 4);
  assert.ok(terrain(p.x, p.z) < -520);
  advance(w, 2100, { rise: true, run: true });
  const upper = vault(p.z - origin.z, origin.x - p.x);
  assert.ok(p.y < upper && p.y > upper - 2);
  assert.ok(obstruction(p.x, upper + 2, p.z, terrain, 0.23));
  advance(w, 2000, { descend: true, run: true });
  assert.ok(p.depth > 495);
  w.look(Math.PI, 0);
  advance(w, 200);
  advance(w, 4600, { forward: 1, run: true });
  assert.ok(p.x > -2100 && p.mounted);
  advance(w, 2500, { rise: true, run: true });
  assert.ok(p.depth === 0 && p.swimming);
});

test('the migrant enters and leaves the same arch and every resident stays inside the vault', () => {
  let crossings = 0,
    inside = false;
  assert.ok(pod.length >= 5 && pod.filter((m) => m[2] < 0.5).length >= 2);
  for (const m of [null, ...pod]) {
    const scale = m?.[2] ?? 1;
    const at = (time, d = 0) => (m ? resident(m, time, d) : drift(time, d));
    for (let i = 0; i < 720; i++) {
      const t = (returnTime * i) / 720;
      const point = at(t);
      const x = point.z - origin.z,
        z = origin.x - point.x;
      if (m) assert.ok(z > mouth(x) + 170);
      else if (z > mouth(x) !== inside) {
        inside = !inside;
        crossings++;
      }
      const bearing = at(t, 3).sub(at(t, -3)).normalize();
      assert.ok(point.y - terrain(point.x, point.z) > 45 * scale);
      for (const sign of [-1, 1]) {
        for (const [lateral, high] of [
          [14, 43],
          [24, 29],
          [44, 1],
        ]) {
          assert.ok(
            !caveRock(
              point.x + sign * bearing.z * lateral * scale,
              point.y + high * scale,
              point.z - sign * bearing.x * lateral * scale,
              2,
            ),
          );
        }
      }
    }
  }
  assert.equal(crossings, 2);
});

test('the pod shares its geometry and keeps moving while the rider is outside', () => {
  const children = [];
  const frame = abyss({ add: (obj) => children.push(obj) }, {}, '');
  const view = { x: -2510, z: 165, depth: 378, y: -379, time: 152 };
  const family = () => children.filter((o) => o.material.uniforms.resident?.value === 1);
  frame({ ...view, x: -2050 });
  assert.equal(family().length, 0);
  frame(view);
  const locals = family();
  assert.equal(locals.length, pod.length);
  assert.equal(new Set(locals.map((o) => o.geometry)).size, 1);
  assert.ok(locals.every((o) => o.visible));
  const trail = locals[0].material.uniforms.track.value;
  const first = trail[17].clone();
  frame({ ...view, x: -2050, time: 162 });
  assert.ok(locals.every((o) => !o.visible));
  frame({ ...view, time: 177 });
  assert.ok(trail[17].distanceTo(first) > 100);
  assert.ok(trail[17].distanceTo(resident(pod[0], 177, 0)) < 0.001);
  assert.equal(family().length, pod.length);
  for (const g of new Set(children.map((o) => o.geometry))) g.dispose();
  for (const o of children) o.material.dispose();
});
