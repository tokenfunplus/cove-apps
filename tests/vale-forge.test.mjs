import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createGame,
  command,
  step,
  updateStats,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { recipes, items, sellPrice, stock } from '../apps/cove/vale/versions/0.1.17/package/items.js';
import { shops, camps } from '../apps/cove/vale/versions/0.1.17/package/map.js';
import { choose, tr } from '../apps/cove/vale/versions/0.1.17/package/locale.js';
import { packBar } from '../apps/cove/vale/versions/0.1.17/package/inventory.js';

const hero = (g, team = 0) => g.entities.find((e) => e.kind === 'hero' && e.team === team);
const issue = (g, action, arg) => command(g, [hero(g).id], action, arg);
const forge = (g, key) => issue(g, 'forgeItem', key);
const clone = (g) => JSON.parse(JSON.stringify(g));

test('forging in the field replaces the first component in a full bag and preserves unrelated slots', () => {
  for (const recipe of recipes) {
    const {
      key,
      needs: [base, second],
      cost,
    } = recipe;
    const g = createGame(),
      side = g.sides[0],
      h = hero(g);
    const pack = (side.inventory = ['mana', 'health', second, 'mana', 'health', base]);
    updateStats(g, h);
    h.hp = h.maxHp * 0.6;
    side.gold = cost;
    assert.equal(forge(g, key), null);
    assert.equal(side.gold, 0);
    assert.ok(Math.abs(h.hp / h.maxHp - 0.6) < 1e-8);
    assert.equal(pack.length, 6);
    assert.equal(pack[5], key);
    assert.equal(pack.filter((k) => k === null).length, 1);
    assert.ok(pack.includes('health') && pack.includes('mana'));
    assert.ok(!pack.includes(base));
    assert.equal(pack.filter((k) => k === second).length, ['health', 'mana'].includes(second) ? 2 : 0);
    assert.ok(sellPrice(key) <= sellPrice(base) + sellPrice(second) + cost);
    assert.ok(!stock.includes(key));
    const expected = [h.maxHp, h.hp, h.armor, h.damage, h.healthRegen, h.maxMana, h.period, h.speed];
    const resumed = clone(g),
      saved = hero(resumed);
    for (let i = 0; i < 3; i++) updateStats(resumed, saved);
    assert.deepEqual(
      [
        saved.maxHp,
        saved.hp,
        saved.armor,
        saved.damage,
        saved.healthRegen,
        saved.maxMana,
        saved.period,
        saved.speed,
      ],
      expected,
    );
    assert.equal(resumed.sides[0].inventory[5], key);
  }
});
test('forging rejects unknown, unavailable, unaffordable or duplicate recipes without spending anything', () => {
  const g = createGame(),
    side = g.sides[0],
    h = hero(g);
  const blocked = (arg) => {
    const before = clone(g);
    assert.ok(forge(g, arg));
    assert.deepEqual(clone(g), before);
  };
  for (const arg of ['constructor', '__proto__', 'blade', null, {}, 'bastion']) blocked(arg);
  side.inventory[0] = 'ring';
  blocked('bastion');
  side.inventory[5] = 'health';
  side.gold = 79;
  blocked('bastion');
  side.gold = 800;
  side.inventory[1] = 'bastion';
  blocked('bastion');
  side.inventory[1] = null;
  assert.ok(
    command(g, [g.entities.find((e) => e.kind === 'worker' && e.team === 0).id], 'forgeItem', 'bastion'),
  );
  assert.ok(packBar(side, h).includes('forge-ready'));
  assert.equal(forge(g, 'bastion'), null);
  assert.ok(!packBar(side, h).includes('forge-ready'));
});
test('three basic recipes use shop goods, can be equipped together and never stack with their own bases', () => {
  const g = createGame(),
    side = g.sides[0],
    h = hero(g),
    orig = { ...h };
  Object.assign(h, shops[0]);
  side.gold = 2000;
  for (const { key, needs } of recipes.filter((r) => items[r.key].tier === 2)) {
    for (const k of needs) assert.equal(issue(g, 'buyItem', k), null);
    assert.equal(forge(g, key), null);
    assert.ok(issue(g, 'buyItem', needs[0]));
  }
  assert.equal(h.maxHp, orig.maxHp + 100);
  assert.equal(h.armor, 3);
  assert.equal(h.speed, orig.speed * 1.15);
  assert.equal(h.healthRegen, 2);
  assert.equal(h.damage, orig.damage + 10);
  assert.equal(h.period, orig.period / 1.05);
  const slot = side.inventory.indexOf('bastion');
  assert.equal(issue(g, 'dropItem', slot), null);
  assert.equal(h.armor, 0);
  assert.equal(h.maxHp, orig.maxHp);
  assert.equal(issue(g, 'buyItem', 'ring'), null);
  assert.ok(issue(g, 'pickup', g.loot[0].id));
  assert.equal(g.loot.length, 1);
  assert.equal(issue(g, 'sellItem', slot), null);
  assert.equal(issue(g, 'pickup', g.loot[0].id), null);
  assert.equal(h.armor, 3);
});
test('both maps offer a first-camp forge and forged gear survives death and revival', () => {
  for (const map of ['vale', 'reach']) {
    const g = createGame({ map }),
      side = g.sides[0],
      h = hero(g);
    const ids = g.entities.filter((e) => e.team === 0 && e.speed && e.kind !== 'worker').map((e) => e.id);
    assert.equal(command(g, ids, 'attackMove', camps[0]), null);
    for (let i = 0; i < 900 && !side.inventory.includes('health'); i++) step(g, 1 / 30);
    assert.ok(side.inventory.includes('ring'));
    assert.ok(side.inventory.includes('health'));
    assert.equal(forge(g, 'bastion'), null);
    const max = h.maxHp;
    Object.assign(h, { x: camps[2].x, z: camps[2].z, hp: 1, stun: g.time + 8 });
    step(g, 3);
    assert.ok(!hero(g));
    step(g, side.respawn + 1);
    assert.equal(hero(g).armor, 3);
    assert.equal(hero(g).maxHp, max);
  }
});
test('rival waits for real loot and spare funds. Easy never auto-forges', () => {
  for (const difficulty of [0, 1, 2]) {
    const g = createGame({ difficulty }),
      r = g.sides[1],
      h = hero(g, 1);
    g.time = 63;
    r.inventory[0] = 'boots';
    r.gold = 1500;
    step(g, 0.1);
    assert.deepEqual(r.inventory, ['boots', null, null, null, null, null]);
    r.inventory[1] = 'health';
    r.gold = 20;
    g.ai.next = 0;
    step(g, 0.1);
    assert.ok(r.inventory.includes('boots') && r.inventory.includes('health'));
    r.gold = 1500;
    g.ai.next = 0;
    step(g, 0.1);
    assert.equal(r.inventory.includes('windstep'), difficulty > 0);
    assert.equal(h.healthRegen, difficulty ? 2 : 0);
  }
});
test('forge dialog phrases and item names render in all supported languages', () => {
  for (const lang of ['zh', 'ko', 'ja']) {
    choose(lang);
    for (const key of [
      'Equipment forge',
      'Combine',
      'Forged',
      'Missing materials.',
      'Unknown recipe.',
      'Reserve',
      'Active slots',
      'No gear bonuses',
      'Already in reserve.',
      'Equip',
      'Stow',
      'Drop one',
      'Sell one',
      'To belt',
      'In reserve',
      'Choose a reserve item to swap.',
      'Choose an active item to swap.',
      'Potions stack. Only gear in active slots grants bonuses.',
      'Choose an item to use it or switch rows.',
      'Craft anywhere using either row and one dose of the listed potion.',
      ...recipes.flatMap((r) => [items[r.key].name, items[r.key].desc]),
    ])
      assert.notEqual(tr(key), key);
  }
  choose('en');
});

test('forge draws components from either bag, consumes one charge and respects active slots', () => {
  const g = createGame(),
    h = hero(g),
    side = g.sides[0];
  side.inventory[0] = 'health';
  side.reserve[1] = 'ring';
  side.charges.health = 3;
  const max = h.maxHp,
    gold = side.gold;
  assert.ok(packBar(side, h).includes('forge-ready'));
  assert.ok(packBar(side, h).includes('×3'));
  assert.equal(forge(g, 'bastion'), null);
  assert.equal(side.charges.health, 2);
  assert.equal(side.gold, gold - 80);
  assert.equal(side.inventory[0], 'health');
  assert.equal(side.reserve[1], 'bastion');
  assert.equal(h.maxHp, max);
  assert.equal(h.armor, 0);
  assert.equal(issue(g, 'swapItems', { from: 7, to: 1 }), null);
  assert.equal(h.maxHp, max + 100);
  assert.equal(h.armor, 3);
  side.inventory[2] = 'boots';
  updateStats(g, h);
  assert.equal(issue(g, 'swapItems', { from: 0, to: 6 }), null);
  assert.equal(forge(g, 'windstep'), null);
  assert.equal(side.reserve[0], 'health');
  assert.equal(side.inventory[2], 'windstep');
  assert.equal(h.healthRegen, 2);
  side.inventory[3] = 'blade';
  side.reserve[2] = 'haste';
  side.gold = 500;
  assert.equal(forge(g, 'emberfang'), null);
  assert.equal(side.reserve[2], null);
  assert.equal(side.inventory[3], 'emberfang');
});
