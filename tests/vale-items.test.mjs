import assert from "node:assert/strict";
import test from "node:test";
import {
  createGame,
  step,
  command,
  prepareInventory,
  canBuild,
} from "../apps/cove/vale/versions/0.1.17/package/engine.js";
import { items, nearShop, sellPrice, stock } from "../apps/cove/vale/versions/0.1.17/package/items.js";
import { camps, shops, walkable } from "../apps/cove/vale/versions/0.1.17/package/map.js";
import text from "../apps/cove/vale/versions/0.1.17/package/locale-items.js";
const hero = (g, team = 0) => g.entities.find((e) => e.kind === "hero" && e.team === team);
const use = (g, action, arg) => command(g, [hero(g).id], action, arg);
const issue = (g, action, arg) => assert.equal(use(g, action, arg), null);
function ground(g, item, p, team = 0) {
  const id = g.nextLoot++;
  g.loot.push({ item, id, x: p.x, z: p.z, team, created: g.time, manual: false });
  return id;
}
test("catalog has priced items, localized names and effects, and four buyable consumables", () => {
  assert.equal(Object.keys(items).length, 15);
  for (const [key, d] of Object.entries(items)) {
    assert.ok(d.price > 0 && sellPrice(key) === Math.floor(d.price / 2));
    for (const phrase of [d.name, d.desc])
      assert.ok(text[phrase]?.length === 3 && text[phrase].every(Boolean));
    if (d.active) assert.ok(stock.includes(key));
  }
  assert.equal(stock.filter((k) => items[k].active).length, 4);
});
test("shops require proximity on both maps and reject invalid or unaffordable trades atomically", () => {
  for (const map of ["vale", "reach"]) {
    const g = createGame({ map }),
      h = hero(g),
      s = g.sides[0];
    assert.ok(use(g, "buyItem", "health"));
    Object.assign(h, shops[0]);
    assert.ok(canBuild(g, "house", h.x, h.z));
    assert.equal(nearShop({ ...h, x: h.x + 5 }), true);
    assert.equal(nearShop({ ...h, x: h.x + 5.01 }), false);
    const base = h.damage,
      gold = s.gold;
    for (const key of ["axe", "constructor", null, "unknown"]) assert.ok(use(g, "buyItem", key));
    issue(g, "buyItem", "blade");
    assert.equal(h.damage, base + 8);
    assert.ok(use(g, "buyItem", "blade"));
    assert.ok(use(g, "useItem", 0));
    assert.equal(s.gold, gold - items.blade.price);
    issue(g, "swapItems", { from: 0, to: 5 });
    for (const to of [-1, 12, 0.1, "3"]) assert.ok(use(g, "swapItems", { from: 5, to }));
    h.x += 6;
    assert.ok(use(g, "sellItem", 5));
    Object.assign(h, shops[0]);
    issue(g, "sellItem", 5);
    assert.equal(h.damage, base);
    assert.equal(s.gold, gold - sellPrice("blade"));
    assert.ok(use(g, "sellItem", 5));
    s.gold = 0;
    assert.ok(use(g, "buyItem", "mana"));
    assert.deepEqual(s.inventory, Array(6).fill(null));
  }
});
test("a real camp pays out, drops gear at the last kill and allows a grace period before auto pickup", () => {
  const g = createGame(),
    h = hero(g),
    s = g.sides[0];
  const ids = g.entities.filter((e) => !e.team && e.speed && e.kind !== "worker").map((e) => e.id);
  assert.equal(command(g, ids, "attackMove", camps[0]), null);
  for (let i = 0; i < 900 && !s.camps; i++) step(g, 1 / 30);
  assert.equal(s.relics.length, 1);
  const [gear, potion] = g.loot;
  assert.equal(items[gear.item].tier, 1);
  assert.ok(!items[gear.item].active && items[potion.item].active);
  assert.ok(!g.entities.some((e) => e.id === gear.id));
  assert.equal(h.mana, h.maxMana);
  Object.assign(h, { x: gear.x, z: gear.z });
  issue(g, "hold");
  step(g, 1.2);
  assert.equal(g.loot.length, 2);
  step(g, 0.2);
  assert.equal(g.loot.length, 0);
  assert.deepEqual(s.inventory.slice(0, 2), [gear.item, potion.item]);
});
test("consumables never waste a full heal or mana refill and shield and haste expire", () => {
  const g = createGame({ difficulty: 0 }),
    h = hero(g),
    s = g.sides[0];
  Object.assign(h, shops[0]);
  for (const key of ["health", "mana", "haste", "barrier", "haste", "barrier"]) issue(g, "buyItem", key);
  assert.deepEqual(s.inventory, ["health", "mana", "haste", "barrier", null, null]);
  assert.equal(s.charges.haste, 2);
  assert.equal(s.charges.barrier, 2);
  for (const slot of [0, 1]) assert.ok(use(g, "useItem", slot));
  for (const slot of [2, 3]) issue(g, "useItem", slot);
  assert.equal(h.shield, 180);
  for (const slot of [2, 3]) assert.ok(use(g, "useItem", slot));
  h.hp -= 220;
  h.mana = 0;
  for (const slot of [0, 1]) issue(g, "useItem", slot);
  assert.equal(h.hp, h.maxHp - 20);
  assert.equal(h.mana, 100);
  issue(g, "hold");
  step(g, 10.1);
  assert.ok(h.ward < g.time && h.haste < g.time);
  for (const slot of [2, 3]) issue(g, "useItem", slot);
  assert.ok(s.inventory.every((v) => v === null));
  assert.deepEqual(s.charges, {});
});
test("manual drops split one charge and a distant pickup survives save and resume", () => {
  const g = createGame(),
    h = hero(g),
    s = g.sides[0];
  Object.assign(h, shops[0]);
  for (let i = 0; i < 6; i++) issue(g, "buyItem", "health");
  assert.equal(s.charges.health, 6);
  for (let i = 0; i < 6; i++) issue(g, "dropItem", 0);
  assert.deepEqual(s.charges, {});
  assert.equal(s.inventory[0], null);
  step(g, 2);
  assert.equal(g.loot.length, 6);
  const first = g.loot[0];
  assert.equal(new Set(g.loot.map((t) => t.x + "," + t.z)).size, 6);
  assert.ok(g.loot.every((t) => walkable(t.x, t.z) && t.manual));
  h.z += 9;
  issue(g, "pickup", first.id);
  assert.equal(h.order, "pickup");
  const resumed = JSON.parse(JSON.stringify(g));
  prepareInventory(resumed);
  step(resumed, 5);
  assert.equal(resumed.loot.filter((t) => t.manual).length, 5);
  assert.ok(resumed.sides[0].inventory.includes("health"));
  assert.ok(use(resumed, "pickup", first.id));
});
test("legacy saves gain empty packs and equipment persists across death and resurrection without stacking", () => {
  const g = createGame(),
    h = hero(g),
    s = g.sides[0];
  for (const side of g.sides) delete side.inventory;
  delete g.loot;
  delete g.nextLoot;
  prepareInventory(g);
  assert.ok(g.sides.every((s) => s.inventory.length === 6));
  const base = { ...h };
  for (const key of ["boots", "bow", "armor", "amulet", "crown", "ring"])
    issue(g, "pickup", ground(g, key, h));
  assert.ok(h.speed > base.speed && h.period < base.period && h.armor === 6);
  assert.equal(h.maxHp, base.maxHp + 100);
  assert.equal(h.maxMana, base.maxMana + 100);
  h.hp -= 100;
  h.hitTime = g.time;
  step(g, 1);
  assert.ok(h.hp > h.maxHp - 96 && h.mana > base.mana + 4);
  Object.assign(h, { x: camps[0].x, z: camps[0].z, hp: 1, stun: 8 });
  step(g, 3);
  assert.ok(!hero(g) && s.respawn > 0);
  step(g, s.respawn + 1);
  const revived = hero(g);
  for (const key of ["speed", "period", "maxHp", "maxMana", "armor"]) assert.equal(revived[key], h[key]);
  assert.equal(revived.hp, revived.maxHp);
});
test("only normal and hard rivals auto-collect their own drops", () => {
  for (const difficulty of [0, 1, 2]) {
    const g = createGame({ difficulty }),
      rival = hero(g, 1);
    ground(g, "blade", rival, 0);
    ground(g, "axe", rival, 1);
    const damage = rival.damage;
    step(g, 1.5);
    assert.equal(rival.damage, damage + (difficulty ? 24 : 0));
    assert.ok(g.loot.some((p) => p.item === "blade"));
  }
});

test("each Reach camp leaves one matching tier of gear, including when the hero has no space", () => {
  const g = createGame({ map: "reach" }),
    h = hero(g),
    s = g.sides[0];
  g.ai.next = Infinity;
  s.inventory.fill("health");
  s.reserve.fill("mana");
  const seen = new Set();
  // Keep combat real but abbreviate the 24 fights so the test runs before the first raid.
  for (const [id, camp] of camps.entries()) {
    const defenders = g.entities.filter((e) => e.camp === id);
    for (const e of defenders) e.hp = 1;
    Object.assign(h, { x: defenders[0].x, z: defenders[0].z });
    const before = g.loot.length;
    issue(g, "attackMove", camp);
    for (let ticks = 0; ticks < 200 && s.camps === id; ticks++) step(g, 1 / 30);
    assert.equal(s.camps, id + 1);
    const gear = g.loot.slice(before).filter((t) => !items[t.item].active);
    assert.equal(gear.length, 1);
    assert.equal(items[gear[0].item].tier, camp.tier);
    seen.add(gear[0].item);
  }
  assert.equal(seen.size, 8);
  assert.equal(new Set(g.loot.map((t) => t.id)).size, g.loot.length);
});

test("full belts store equipment without passive benefits until swapped in", () => {
  const g = createGame(),
    h = hero(g),
    side = g.sides[0];
  Object.assign(h, shops[0]);
  side.gold = 9000;
  for (const key of ["ring", "health", "mana", "haste", "barrier", "blade"]) issue(g, "buyItem", key);
  const max = h.maxHp,
    speed = h.speed,
    damage = h.damage;
  h.hp = h.maxHp * 0.45;
  issue(g, "buyItem", "boots");
  assert.equal(side.reserve[0], "boots");
  assert.equal(h.speed, speed);
  assert.equal(use(g, "buyItem", "boots"), "Already in reserve.");
  issue(g, "swapItems", { from: 6, to: 0 });
  assert.equal(side.reserve[0], "ring");
  assert.equal(h.maxHp, max - 100);
  assert.equal(h.speed, speed * 1.15);
  assert.ok(Math.abs(h.hp / h.maxHp - 0.45) < 1e-8);
  issue(g, "swapItems", { from: 0, to: 6 });
  assert.equal(h.maxHp, max);
  assert.equal(h.speed, speed);
  assert.ok(Math.abs(h.hp / h.maxHp - 0.45) < 1e-8);
  issue(g, "hold");
  ground(g, "axe", h);
  step(g, 1.5);
  assert.equal(side.reserve[1], "axe");
  assert.equal(h.damage, damage);
  issue(g, "swapItems", { from: 7, to: 5 });
  assert.equal(h.damage, damage + 24 - 8);
  assert.equal(side.reserve[1], "blade");
  assert.ok(use(g, "buyItem", "blade"));
});
test("a full reserve accepts extra charges, never overwrites or sells gear, and moves a whole stack", () => {
  const g = createGame(),
    h = hero(g),
    s = g.sides[0];
  Object.assign(h, shops[0]);
  s.gold = 4000;
  for (const key of [
    "ring",
    "blade",
    "boots",
    "crown",
    "armor",
    "amulet",
    "bow",
    "axe",
    "health",
    "mana",
    "haste",
    "barrier",
  ])
    issue(g, "pickup", ground(g, key, h));
  assert.equal(s.reserve[2], "health");
  issue(g, "buyItem", "health");
  issue(g, "hold");
  ground(g, "health", h);
  step(g, 1.6);
  assert.equal(s.charges.health, 3);
  const before = structuredClone(s);
  const duplicate = ground(g, "crown", h);
  assert.ok(use(g, "pickup", duplicate));
  assert.deepEqual(s, before);
  assert.ok(g.loot.some((t) => t.id === duplicate));
  h.hp = h.maxHp;
  assert.ok(use(g, "useItem", 8));
  assert.equal(s.charges.health, 3);
  h.hp -= 100;
  issue(g, "useItem", 8);
  assert.equal(s.charges.health, 2);
  issue(g, "swapItems", { from: 8, to: 0 });
  assert.equal(s.inventory[0], "health");
  assert.equal(s.reserve[2], "ring");
  const gold = s.gold;
  issue(g, "sellItem", 0);
  assert.equal(s.gold, gold + sellPrice("health"));
  assert.equal(s.inventory[0], "health");
  issue(g, "sellItem", 0);
  assert.equal(s.inventory[0], null);
  assert.equal(s.gold, gold + 2 * sellPrice("health"));
});
test("legacy duplicate potions collapse to their first shortcut exactly once", () => {
  const g = createGame(),
    side = g.sides[0];
  delete side.reserve;
  delete side.charges;
  side.inventory = ["health", "blade", "health", "mana", "health", "mana"];
  prepareInventory(g);
  prepareInventory(g);
  assert.deepEqual(side.inventory, ["health", "blade", null, "mana", null, null]);
  assert.deepEqual(side.reserve, Array(6).fill(null));
  assert.equal(side.charges.health, 3);
  assert.equal(side.charges.mana, 2);
  const restored = JSON.parse(JSON.stringify(g));
  prepareInventory(restored);
  assert.deepEqual(restored.sides[0].charges, side.charges);
});
test("reserve gear and stacks survive a death without applying reserve stats", () => {
  const g = createGame(),
    h = hero(g),
    side = g.sides[0];
  const max = h.maxHp;
  side.reserve[0] = "ring";
  side.reserve[1] = "health";
  side.charges.health = 4;
  Object.assign(h, { x: camps[0].x, z: camps[0].z, hp: 1, stun: 8 });
  step(g, 3);
  assert.ok(!hero(g));
  const saved = JSON.parse(JSON.stringify(g));
  prepareInventory(saved);
  step(saved, saved.sides[0].respawn + 1);
  assert.equal(hero(saved).maxHp, max);
  assert.deepEqual(saved.sides[0].reserve, side.reserve);
  assert.equal(saved.sides[0].charges.health, 4);
  issue(saved, "swapItems", { from: 6, to: 0 });
  assert.equal(hero(saved).maxHp, max + 100);
});
