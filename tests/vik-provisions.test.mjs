import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { houses } from '../apps/cove/vik/versions/1.0.0/package/cabin-layout.js';
import { roomSave } from '../apps/cove/vik/versions/1.0.0/package/indoors.js';
import {
  jumpFactor,
  sprintFactor,
  offerings,
  serve,
  tickProvisions,
  letterWage,
  provisionsLimit,
} from '../apps/cove/vik/versions/1.0.0/package/provisions.js';

const terrain = walkingSurface(makeField().height);
const inn = houses.find((h) => h.kind === 'inn');
const bakery = houses.find((h) => h.theme === 'bakery');
function visit(house, save = {}) {
  const w = createWalker(terrain, collisions());
  const { x, z } = house.doors[0];
  w.reset({ x, z, ...save });
  assert.ok(w.enterHouse());
  return w;
}
test('each village offers a bed with breakfast and at least one source for all cooking ingredients', () => {
  for (const north of [true, false]) {
    const local = houses.filter((h) => h.north === north);
    assert.ok(local.some((h) => offerings(h, 'inn').includes('stay')));
    assert.ok(local.some((h) => ['rye', 'milk', 'berries'].every((id) => offerings(h, 'shop').includes(id))));
  }
  for (const house of houses) assert.equal(offerings(house, 'cook').length, 3);
  assert.ok(offerings(bakery, 'shop').includes('roll'));
  assert.ok(
    offerings(
      houses.find((h) => h.theme === 'herbs' && h.kind === 'shop'),
      'shop',
    ).includes('tea'),
  );
});

test('kitchen stock and meal effects travel with the player, and meals never shorten longer effects', () => {
  const w = visit(bakery),
    p = w.p;
  const initial = p.provisions.coins;
  assert.equal(serve(w, bakery, 'shop', 'milk'), '');
  assert.equal(serve(w, bakery, 'cook', 'porridge'), '');
  assert.equal(p.provisions.coins, initial - 2);
  assert.equal(p.provisions.rye, 0);
  assert.equal(p.provisions.milk, 1);
  const sprintUntil = p.provisions.sprint;
  assert.equal(serve(w, bakery, 'shop', 'roll'), 'enough');
  assert.equal(serve(w, bakery, 'cook', 'porridge'), 'missing');
  assert.equal(serve(w, bakery, 'cook', 'skyr'), '');
  assert.equal(p.provisions.sprint, sprintUntil);
  const save = JSON.parse(JSON.stringify({ ...keepsakes(p), room: roomSave(p), x: p.x, z: p.z }));
  w.reset(save);
  assert.equal(p.room.id, bakery.id);
  assert.deepEqual(p.provisions, save.provisions);
  assert.ok(w.leaveHouse());
  assert.ok(jumpFactor(p) > 1 && sprintFactor(p) > 1);
  assert.ok(w.waitUntil(sprintUntil));
  assert.equal(jumpFactor(p), 1);
  assert.equal(sprintFactor(p), 1);
  assert.equal(p.provisions.coins, initial - 2);
});

test('an inn charges once for a safe overnight stay, including breakfast from 07:00', () => {
  for (const [minutes, expected] of [
    [1350, 1860],
    [139, 420],
    [520, 1860],
  ]) {
    const w = visit(inn, { minutes }),
      p = w.p;
    const balance = p.provisions.coins;
    p.combat.active = true;
    assert.equal(serve(w, inn, 'inn', 'stay'), 'busy');
    assert.equal(p.provisions.coins, balance);
    assert.equal(p.climate.minutes, minutes);
    p.combat.active = false;
    assert.equal(serve(w, inn, 'inn', 'stay'), '');
    assert.equal(p.climate.minutes, expected);
    assert.equal(p.room.id, inn.id);
    assert.equal(p.provisions.coins, balance - 6);
    assert.equal(p.provisions.sprint, expected + 480);
    assert.equal(p.provisions.jump, expected + 480);
  }
});

test('insufficient coins, full shelves and remote trade never remove items or overdraw', () => {
  const w = visit(bakery, { provisions: { coins: 1, rye: 500, berries: 0 } }),
    p = w.p;
  const before = { ...p.provisions };
  assert.equal(before.rye, provisionsLimit);
  assert.equal(serve(w, bakery, 'shop', 'rye'), 'full');
  assert.equal(serve(w, bakery, 'shop', 'berries'), 'poor');
  assert.equal(serve(w, bakery, 'cook', 'bun'), 'missing');
  assert.equal(serve(w, bakery, 'shop', 'stay'), 'away');
  assert.equal(serve(w, inn, 'inn', 'stay'), 'away');
  w.leaveHouse();
  assert.equal(serve(w, bakery, 'shop', 'milk'), 'away');
  assert.deepEqual(p.provisions, before);
});

test('travel and delivered letters earn coins once, while indoor motion and clock changes do not', () => {
  const w = visit(inn, { post: { total: 9 } }),
    p = w.p;
  const start = p.provisions.coins;
  p.speed = 10;
  for (let i = 0; i < 100; i++) tickProvisions(p, 0.5);
  assert.equal(p.provisions.coins, start);
  w.leaveHouse();
  p.speed = 10;
  for (let i = 0; i < 36; i++) tickProvisions(p, 0.5);
  assert.equal(p.provisions.coins, start + 1);
  p.post.total++;
  tickProvisions(p, 0.01);
  assert.equal(p.provisions.coins, start + 1 + letterWage);
  w.reset(keepsakes(p));
  tickProvisions(p, 0.01);
  assert.equal(p.provisions.coins, start + 1 + letterWage);
});
