import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from '../apps/cove/vik/versions/1.0.0/package/three.js';
import { stairs } from '../apps/cove/vik/versions/1.0.0/package/cabin-stairs.js';
import { householdPaths } from '../apps/cove/vik/versions/1.0.0/package/cabin-paths.js';
import { houses, layout, hasLoft } from '../apps/cove/vik/versions/1.0.0/package/cabin-layout.js';
import { domesticLife } from '../apps/cove/vik/versions/1.0.0/package/homelife.js';
import { meals, mealPeriod, residentsAt } from '../apps/cove/vik/versions/1.0.0/package/homelife-state.js';
import { postHint } from '../apps/cove/vik/versions/1.0.0/package/wander.js';
import { neighborhood } from '../apps/cove/vik/versions/1.0.0/package/neighbors.js';
import { hearths } from '../apps/cove/vik/versions/1.0.0/package/hearths.js';
import { collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';

const surface = walkingSurface(makeField().height);
function village(hour = 9) {
  const p = {
    x: 0,
    z: 0,
    y: surface(0, 0),
    grounded: true,
    rideState: 'foot',
    horse: { x: 9, z: -13 },
    climate: { hour, rain: 0, snow: 0 },
  };
  const n = neighborhood(p, surface, collisions());
  n.reset();
  const people = [...p.locals, ...p.wanderers];
  function advance(seconds) {
    for (let i = 0; i < seconds * 30; i++) n.tick(1 / 30);
  }
  function visit(x, z) {
    p.x = x;
    p.z = z;
    p.y = surface(x, z);
    advance(0.12);
  }
  return { p, n, people, advance, visit };
}

test('rain sends the entire valley to actual shelter, and a snowy dawn keeps them there', () => {
  const { p, people, advance } = village();
  assert.equal(people.length, 25);
  advance(26);
  const [first] = people,
    { x, z } = first;
  p.climate.rain = 1;
  advance(0.5);
  assert.ok(Math.hypot(x - first.x, z - first.z) < 1.5);
  assert.ok(first.speed > 0);
  advance(30);
  for (const n of people) {
    const h = hearths[n.route];
    assert.ok(n.sheltered && !n.sleeping && Math.hypot(n.x - h.x, n.z - h.z) < 0.01, 'route ' + n.route);
  }
  p.climate.hour = 21;
  advance(0.4);
  assert.ok(first.inside > 0 && first.inside < 1);
  advance(3);
  assert.ok(people.every((n) => n.sleeping));
  p.climate.rain = 0;
  p.climate.snow = 0.85;
  p.climate.hour = 6;
  advance(4);
  assert.ok(people.every((n) => n.sheltered && !n.sleeping && !n.inside));
  p.climate.snow = 0;
  advance(40);
  assert.ok(people.every((n) => !n.sheltered && !n.trip && !n.homeward && n.retry < 0));
  p.climate.hour = 21;
  advance(35);
  assert.ok(people.every((n) => n.sleeping));
});

test('someone in conversation finishes before heading home, even at curfew', () => {
  const { p, n, people, advance, visit } = village(20.98);
  const [first] = people,
    { x, z } = first;
  visit(x, z + 1.5);
  assert.ok(n.begin());
  p.climate.hour = 21;
  advance(34);
  assert.equal(p.speaker, first);
  assert.equal(first.x, x);
  assert.equal(first.z, z);
  assert.ok(people.slice(1).every((n) => n.sleeping));
  n.end();
  advance(27);
  assert.ok(first.sleeping);
  visit(first.x, first.z + 1);
  assert.equal(n.begin(), false);
});

test('time skips respect closed doors, and all couriers can receive visitors during showers', () => {
  const { p, n, people, visit } = village(2);
  assert.ok(people.every((n) => n.sleeping));
  p.post.to = 1;
  assert.match(postHint(p), /06:00/);
  p.climate.hour = 12;
  p.climate.rain = 0.6;
  n.reschedule();
  assert.match(postHint(p), /tent/);
  for (const post of p.wanderers) {
    const { x, z, yaw } = hearths[post.route];
    visit(x + Math.sin(yaw) * 1.37, z + Math.cos(yaw) * 1.37);
    assert.ok(n.begin(), 'route ' + post.route);
    assert.equal(p.speaker.post, post.post);
    n.end();
  }
  p.climate.rain = 0;
  n.reschedule();
  assert.ok(people.every((n) => !n.sheltered && !n.sleeping));
});

test('dairy workers walk in for supper, take separate seats, return outside and go to bed', () => {
  const { p, n } = village(18 + 14 / 60);
  const home = houses[0];
  p.room = { id: 0, x: 0, z: 2 };
  let seconds = 18 * 60 + 14;
  const activities = () => residentsAt(p, home).map((a) => a.activity);
  function until(h, m) {
    const end = h * 60 + m;
    while (seconds < end) {
      seconds = Math.min(end, seconds + 0.05);
      p.climate.hour = seconds / 60;
      p.climate.minutes = seconds;
      n.tick(0.05);
    }
  }
  assert.deepEqual(activities(), []);
  until(18, 16);
  assert.ok(p.locals[0].homeward && p.locals[0].speed > 0);
  until(18, 53);
  assert.deepEqual(activities(), ['cook', 'work']);
  assert.ok(p.locals[0].inside === 1 && !p.locals[0].sleeping);
  assert.ok(p.wanderers.every((a) => !a.inside));
  assert.equal(p.neighbor, null);
  until(19, 1);
  assert.deepEqual(activities(), ['walk', 'eat']);
  until(19, 10);
  const pair = residentsAt(p, home);
  assert.deepEqual(activities(), ['eat', 'eat']);
  assert.deepEqual(
    pair.map((a) => a.x),
    layout(home).seats.map((a) => a.x),
  );
  until(20, 20);
  assert.deepEqual(activities(), []);
  assert.ok(p.locals[0].inside === 0 && p.locals[0].speed > 0);
  until(21, 45);
  assert.deepEqual(activities(), ['sleep', 'sleep']);
  assert.deepEqual(
    residentsAt(p, home).map((a) => a.x),
    layout(home).beds.map((a) => a.x),
  );
});

test('all kitchens, shop counters and beds follow the same clock after a time skip', () => {
  const { p, n } = village();
  function skip(hour) {
    p.climate.hour = hour;
    p.climate.minutes = hour * 60;
    n.reschedule();
  }
  for (const [prep, dinner, end] of meals) {
    skip(prep + 0.25);
    assert.equal(mealPeriod(p.climate), 'cook');
    for (const house of houses) {
      const people = residentsAt(p, house);
      assert.equal(people.length, house.people.length);
      assert.equal(
        people.filter((a) => a.activity === 'cook').length,
        house.kind === 'home' || house.people.length > 1 ? 1 : 0,
      );
    }
    skip(dinner + 0.15);
    assert.equal(mealPeriod(p.climate), 'eat');
    for (const house of houses) {
      const people = residentsAt(p, house);
      assert.ok(people.every((a) => a.activity === (house.kind !== 'home' && !a.local ? 'serve' : 'eat')));
    }
    skip(end + 0.1);
    assert.ok(houses.every((h) => residentsAt(p, h).every((a) => !a.local)));
  }
  skip(22);
  for (const house of houses) assert.ok(residentsAt(p, house).every((a) => a.activity === 'sleep'));
});

test('indoor villagers reuse the detailed rigs, change poses and release them when leaving', () => {
  const { p, n } = village(),
    scene = new Scene();
  const house = houses[0],
    family = domesticLife(scene, house);
  p.room = { id: 0, x: 0, z: 2 };
  for (const hour of [6.65, 7.4, 10, 18.75, 19.4, 22, 23]) {
    Object.assign(p.climate, { hour, minutes: hour * 60 });
    n.reschedule();
    p.room.talking = hour === 7.4 ? 0 : undefined;
    p.room.talkLine = 'The bread is warm.';
    family.update(p, 1 / 60, hour * 60);
    scene.updateMatrixWorld();
    assert.equal(scene.children.filter((a) => a.visible).length, hour === 10 ? 0 : 2);
    scene.traverseVisible((obj) => assert.ok(obj.matrixWorld.elements.every(Number.isFinite)));
  }
  family.dispose();
  assert.equal(scene.children.length, 0);
});

test('each floor plan leaves room for walking between the door, table, stove and beds', () => {
  const designs = new Set();
  for (const house of houses) {
    const plan = layout(house);
    const { table, seats, counter, beds, stove, obstacles } = plan;
    const solids = [table, ...seats, ...beds, stove, ...obstacles];
    if (counter) solids.push(counter);
    if (hasLoft(house)) {
      solids.push({ x: stairs.start + 2.2, z: stairs.rail + 1.1, w: 4.4, d: 2.2, type: 'stairs' });
    }
    const design = JSON.stringify(solids.map(({ x, z, w, d }) => [x, z, w, d]));
    assert.ok(!designs.has(design), house.title);
    designs.add(design);
    for (const [index, a] of solids.entries()) {
      for (const b of solids.slice(index + 1)) {
        assert.ok(
          Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2,
          house.title + ' · ' + (a.type || 'seat') + ' and ' + (b.type || 'seat'),
        );
      }
    }
    for (const paths of householdPaths(house, plan)) {
      for (const route of [paths.toBed, paths.toStove, paths.toSeat, paths.fromStove]) {
        assert.ok(route.length > 1, house.title);
        for (let i = 1; i < route.length; i++) {
          const a = route[i - 1],
            b = route[i];
          const steps = Math.ceil(20 * Math.hypot(b.x - a.x, b.z - a.z));
          for (const item of solids) {
            if (item === a || item === b) continue;
            for (let j = 0; j <= steps; j++) {
              const x = a.x + ((b.x - a.x) * j) / steps;
              const z = a.z + ((b.z - a.z) * j) / steps;
              const dx = Math.max(0, Math.abs(x - item.x) - item.w / 2);
              const dz = Math.max(0, Math.abs(z - item.z) - item.d / 2);
              assert.ok(Math.hypot(dx, dz) >= 0.2, house.title + ' · ' + (item.type || 'seat'));
            }
          }
        }
      }
    }
  }
});
