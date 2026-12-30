import assert from "node:assert/strict";
import test from "node:test";
import {
  command,
  createGame,
  heroes,
  spells,
  step,
} from "../apps/cove/vale/versions/0.1.17/package/engine.js";
import { spellColor, spellDuration } from "../apps/cove/vale/versions/0.1.17/package/spells-fx.js";
import { wildFX } from "../apps/cove/vale/versions/0.1.17/package/wild-fx.js";

function battle(hero) {
  const g = createGame({ hero });
  const h = g.entities.find((e) => !e.team && e.kind === "hero");
  const ally = g.entities.find((e) => !e.team && e.kind === "guard");
  const foe = g.entities.find((e) => e.team === 1 && e.kind === "guard");
  g.entities = [h, ally, foe];
  g.ai.next = 500;
  for (const e of g.entities) Object.assign(e, { x: 20, z: 35, order: "hold", attackTime: 0, period: 120 });
  Object.assign(h, { level: 6, hitTime: 0 });
  Object.assign(foe, { x: 23, hp: 1600, maxHp: 1600 });
  Object.assign(ally, { z: 37, hp: 20, maxHp: 1000 });
  return { g, h, foe, ally };
}
function cast({ g, h, foe }, slot, target = foe) {
  const spell = spells[g.sides[0].hero][slot];
  const args = { slot, x: target.x, z: target.z };
  const mana = h.mana;
  assert.equal(command(g, [h.id], "cast", args), null, spell.name);
  assert.equal(h.mana, mana - spell.mana);
  assert.equal(h.cooldowns[slot], spell.cd);
  assert.ok(command(g, [h.id], "cast", args));
  const area = () => g.fx.find((f) => f.kind === "spell" && f.effect === spell.effect);
  step(g, 0.2);
  assert.ok(!area());
  for (let i = 0; !area() && i < 20; i++) step(g, 1 / 30);
  assert.ok(area(), spell.name);
  assert.equal(area().duration, spellDuration(spell.effect));
  assert.equal(area().color, spellColor(spell.effect));
  assert.equal(area().color, wildFX[spell.effect][1]);
  return area();
}
const save = (g) => JSON.parse(JSON.stringify(g));
const observed = [
  [85, "shield", "haste", 120, "skyspikes"],
  [80, "dodge", 95, 165, "stormwings"],
  [55, "shield", "sapling", "bloom", "forestwake"],
  [55, "veil", "venom", 150, "hydra"],
  [80, "pact", 60, 185, "whirlwind"],
  [75, "form", "totem", "haste", "wolfpack"],
  [66, "shield", 85, 175, "polarstorm"],
  [80, "shield", "taunt", 160, "mountain"],
  [70, 42, "spider", 150, "deathweb"],
  [78, 50, "skeleton", 140, "deathcrown"],
];
for (const [i, expected] of observed.entries()) {
  const id = 10 + i;
  test(heroes[id].name + " resolves five spells including a save during its level-six finale", () => {
    assert.deepEqual(
      spells[id].map((s) => s.level),
      [1, 2, 3, 4, 6],
    );
    for (const [slot, result] of expected.entries()) {
      const f = battle(id),
        { g, h, foe, ally } = f;
      if (slot === 4) {
        h.level = 5;
        assert.match(command(g, [h.id], "cast", { slot, x: foe.x, z: foe.z }), /level/);
        h.level = 6;
      }
      cast(f, slot);
      if (slot === 4) {
        assert.equal(spells[id][slot].effect, result);
        const resumed = save(g);
        step(resumed, 3);
        step(g, 3);
        assert.deepEqual(save(g), save(resumed));
        assert.ok(foe.hp < foe.maxHp || g.entities.some((e) => e.summon && e.owner === h.id));
        continue;
      }
      if (typeof result === "number") assert.equal(foe.maxHp - foe.hp, result);
      else if (["sapling", "spider", "skeleton"].includes(result))
        assert.equal(g.entities.filter((e) => e.summon === result).length, 3);
      else if (result === "totem") {
        step(g, 1);
        assert.equal(ally.hp, 48);
      } else if (result === "bloom") assert.equal(ally.hp, 190);
      else if (result === "taunt" || result === "venom") assert.ok(foe[result].until > g.time);
      else assert.ok(h[result], result);
    }
  });
}

test("Fen's wolf form changes weapon reach, damage and movement then expires after reloading", () => {
  const f = battle(15),
    { g, h, foe } = f;
  // Keep base stats consistent with the true level transition.
  h.level = 2;
  const { damage, speed, range } = h;
  cast(f, 1);
  assert.equal(h.form, "wolf");
  assert.equal(h.damage, damage + 6 + 20);
  assert.ok(h.range < 2 && h.speed > speed);
  cast(f, 0);
  assert.ok(foe.stun > g.time);
  const saved = save(g);
  step(saved, 9.1);
  const wolf = saved.entities[0];
  assert.equal(wolf.form, undefined);
  assert.equal(wolf.range, range);
  assert.equal(wolf.damage, damage + 6);
  assert.equal(wolf.speed, speed);
});
test("detonating venom removes future ticks and periodic damage survives a save", () => {
  const f = battle(13),
    { g, foe } = f;
  cast(f, 0);
  const poisoned = save(g);
  step(poisoned, 5.1);
  const victim = poisoned.entities.find((e) => e.id === foe.id);
  assert.equal(victim.hp, 1600 - 55 - 5 * 12);
  assert.equal(victim.venom, undefined);
  cast(f, 3);
  assert.equal(foe.venom, undefined);
  step(g, 6);
  assert.equal(foe.hp, 1600 - 55 - 150 - 110);
});
test("Drog, Velka, Skadi and Moros reward setting up their combos", () => {
  for (const [id, first, next, total] of [
    [14, 2, 0, 220],
    [18, 1, 3, 287],
    [16, 2, 3, 330],
    [19, 3, 0, 268],
  ]) {
    const f = battle(id);
    cast(f, first);
    cast(f, next);
    assert.equal(1600 - f.foe.hp, total, heroes[id].name);
  }
});
test("summons fight, cost no supply and expire without a casualty or experience reward", () => {
  for (const [id, key, slot] of [
    [12, "sapling", 2],
    [15, "wolf", 4],
    [18, "spider", 2],
    [19, "skeleton", 2],
  ]) {
    const f = battle(id),
      { g, foe } = f;
    step(g, 1 / 30);
    const supply = g.sides[0].used;
    cast(f, slot);
    step(g, 3);
    assert.equal(g.sides[0].used, supply);
    const pets = g.entities.filter((e) => e.summon === key);
    assert.equal(pets.length, 3);
    assert.ok(pets.some((e) => e.attackTime > 0));
    assert.ok(foe.hp < foe.maxHp);
    step(g, 14);
    assert.ok(!g.entities.some((e) => e.summon));
    assert.equal(g.sides[1].kills, 0);
  }
});
test("roots stop travel and wear off while taunted enemies chase Borin instead of their previous target", () => {
  const f = battle(12);
  cast(f, 0);
  const target = f.foe;
  Object.assign(target, { order: "move", dest: { x: 28, z: 35 } });
  step(f.g, 2);
  assert.equal(target.x, 23);
  step(f.g, 2);
  assert.ok(target.x > 23);
  const b = battle(17);
  b.foe.x = 25;
  cast(b, 2);
  step(b.g, 1);
  assert.ok(b.foe.x < 24);
  step(b.g, 4);
  assert.equal(b.foe.taunt, undefined);
});

function strike({ g, h, foe }, attack = h, defend = foe) {
  defend.x = attack.x + 1.55;
  attack.attackTime = -200;
  attack.order = "attack";
  attack.target = defend.id;
  const before = defend.hp;
  step(g, 0.54);
  return before - defend.hp;
}

test("Cedric's shield and the two low-health talents affect real weapon damage", () => {
  const c = battle(10);
  const base = strike(c);
  cast(c, 1);
  assert.equal(strike(c), base + 18);
  const d = battle(14);
  const chop = strike(d);
  d.h.hp = 150;
  assert.equal(strike(d), chop + 16);
  const b = battle(17);
  const damage = strike(b, b.foe, b.h);
  b.h.hp = 180;
  assert.equal(strike(b, b.foe, b.h), damage - 6);
});

test("Zephyr, Syth and Skadi apply their passive debuffs at projectile contact", () => {
  const z = battle(11);
  for (let i = 0; i < 2; i++) strike(z);
  assert.equal(z.foe.stun, undefined);
  strike(z);
  assert.ok(z.foe.stun > z.g.time);
  const v = battle(13);
  strike(v);
  assert.equal(v.foe.venom.amount, 6);
  const r = battle(16);
  strike(r);
  assert.ok(r.foe.slow > r.g.time);
  cast(r, 0);
  assert.ok(r.foe.stun > r.g.time);
});

test("Rowan tends allied saplings and Fen and Velka heal on conditional hits", () => {
  const tree = battle(12);
  cast(tree, 2);
  const shoots = tree.g.entities.filter((e) => e.summon === "sapling");
  for (const shoot of shoots) shoot.hp = 30;
  strike(tree);
  assert.ok(shoots.every((e) => e.hp === 55));
  const fen = battle(15);
  cast(fen, 1);
  fen.h.hp = 150;
  strike(fen);
  assert.equal(fen.h.hp, 170);
  const v = battle(18);
  cast(v, 1);
  v.h.hp = 150;
  const lost = strike(v);
  assert.equal(v.h.hp, 180 + lost * 0.16);
});

test("Moros gathers mana only for nearby deaths", () => {
  for (const close of [true, false]) {
    const f = battle(19);
    f.h.mana = 0;
    f.foe.hp = 1;
    if (!close) f.h.x -= 15;
    strike(f, f.ally, f.foe);
    assert.ok(f.foe.hp <= 0);
    assert.ok(Math.abs(f.h.mana - (close ? 18 : 0) - f.g.time * 2.1) < 1e-6);
  }
});

test("all ten new rival heroes use their matching level-six ultimate against an enemy hero", () => {
  const seen = new Set();
  for (let hero = 10; hero < 20; hero++) {
    const g = createGame({ hero, difficulty: 1 });
    const target = g.entities.find((e) => e.kind === "hero" && !e.team);
    const rival = g.entities.find((e) => e.kind === "hero" && e.team === 1);
    Object.assign(rival, { level: 6, x: 25, z: 35, order: "hold", mana: 150, focus: target.id });
    Object.assign(target, { x: 20, z: 35 });
    g.ai.next = 0;
    step(g, 1 / 30);
    assert.equal(rival.casting.slot, 4);
    const key = spells[g.sides[1].hero][4].effect;
    seen.add(key);
    step(g, 0.3);
    assert.ok(g.fx.some((f) => f.kind === "spell" && f.effect === key));
  }
  assert.equal(seen.size, 10);
});
