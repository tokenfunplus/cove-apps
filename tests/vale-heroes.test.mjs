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
import { choose, tr } from "../apps/cove/vale/versions/0.1.17/package/locale.js";
import { riverX, walkable } from "../apps/cove/vale/versions/0.1.17/package/map.js";
import legends from "../apps/cove/vale/versions/0.1.17/package/locale-legends.js";

const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);
const byId = (g, id) => g.entities.find((unit) => unit.id === id);

// Keep the real units and combat loop. Give both sides long attack periods
// so that a spell test only sees the weapon hits it deliberately triggers.
function skirmish(hero) {
  const g = createGame({ hero });
  assert.equal(g.sides[0].hero, hero);
  const h = g.entities.find((u) => u.team === 0 && u.kind === "hero");
  const allies = g.entities.filter((u) => u.team === 0 && u.kind === "guard");
  const foes = g.entities.filter((u) => u.team === 1 && ["guard", "worker"].includes(u.kind)).slice(0, 4);
  g.entities = [h, ...allies, ...foes];
  g.ai.next = 120;
  for (const u of g.entities) Object.assign(u, { order: "hold", attackTime: 0, period: 120, x: 20, z: 35 });
  Object.assign(h, { level: 4, maxMana: 216, mana: 216, hitTime: -1 });
  allies[0].z += 2;
  allies[1].z -= 2;
  for (const [i, u] of foes.entries()) Object.assign(u, { x: 23 + 4 * i, hp: 500, maxHp: 500 });
  return { g, h, allies, foes };
}

function cast({ g, h, foes }, slot, target = foes[0]) {
  const { effect, mana, cd, radius } = spells[g.sides[0].hero][slot];
  const before = h.mana;
  const args = { slot, x: target.x, z: target.z };
  assert.equal(command(g, [h.id], "cast", args), null, effect);
  near(h.mana, before - mana);
  assert.equal(h.cooldowns[slot], cd);
  assert.match(command(g, [h.id], "cast", args), /cooling down/);
  near(h.mana, before - mana);
  const impact = () => g.fx.find((fx) => fx.kind === "spell" && fx.effect === effect);
  step(g, 0.2);
  assert.equal(impact(), undefined, "No contact before wind-up finishes");
  for (let i = 0; i < 20 && !impact(); i++) step(g, 1 / 30);
  const area = impact();
  assert.ok(area, effect);
  assert.equal(area.color, spellColor(effect));
  assert.equal(area.duration, spellDuration(effect));
  assert.equal(area.radius, radius);
  return area;
}

function strike(g, attacker, target) {
  attacker.attackTime = g.time - attacker.period;
  if (attacker.team === 0) assert.equal(command(g, [attacker.id], "target", target.id), null);
  else Object.assign(attacker, { order: "attack", target: target.id });
  const hp = target.hp;
  step(g, 0.65);
  assert.ok(target.hp < hp);
  return hp - target.hp;
}

test("all twenty heroes, their talents, one hundred spells and their descriptions switch languages", () => {
  const keys = [
    ...heroes.flatMap((hero) => [hero.name, hero.desc, hero.talent]),
    ...spells.flat().flatMap((spell) => [spell.name, spell.desc]),
  ];
  assert.equal(new Set(heroes.map((h) => h.talent)).size, 20);
  assert.equal(new Set(spells.flat().map((s) => s.effect)).size, 100);
  try {
    for (const [i, language] of ["zh-CN", "ja-JP", "ko-KR"].entries()) {
      choose(language);
      for (const key of keys) {
        assert.ok(tr(key)?.length && tr(key) !== key, key);
        for (const n of key.match(/\d+(?:\.\d+)?/g) || []) assert.ok(tr(key).includes(n), key);
      }
      for (const [key, values] of Object.entries(legends)) assert.equal(tr(key), values[i], key);
    }
  } finally {
    choose("en");
  }
  for (const key of keys) assert.equal(tr(key), key);
});

test("Brann punishes stuns and Lyra punishes slows only while the status is active", () => {
  for (const [id, status, scale] of [
    [0, "stun", 1.5],
    [1, "slow", 1.4],
  ]) {
    const {
      g,
      h,
      foes: [enemy],
    } = skirmish(id);
    enemy.x = h.x + 1.6;
    enemy[status] = 0.63;
    assert.equal(strike(g, h, enemy), Math.round(h.damage * scale));
    assert.equal(strike(g, h, enemy), h.damage);
  }
});

test("Vesper gains mana per drained enemy and Pyra gains health per scorched enemy", () => {
  const vesper = skirmish(2);
  vesper.foes[1].x = 25;
  cast(vesper, 1);
  near(vesper.h.mana, 216 - 36 + 2.1 * vesper.g.time + 2 * 8);
  const pyra = skirmish(5);
  pyra.foes[1].x = 24.4;
  pyra.h.hp = 110;
  cast(pyra, 0);
  assert.equal(pyra.h.hp, 160);
});

test("Orsa only freezes pre-slowed targets. Rook chains to exactly two more foes", () => {
  const orsa = skirmish(3);
  orsa.foes[1].x = 25;
  orsa.foes[0].slow = 2;
  const ice = cast(orsa, 0);
  near(orsa.foes[0].stun, ice.start + 2);
  assert.ok(!orsa.foes[1].stun);
  near(orsa.foes[1].slow, ice.start + 4);
  const rook = skirmish(4);
  cast(rook, 0);
  assert.deepEqual(
    rook.foes.map((u) => u.maxHp - u.hp),
    [78, 40, 40, 0],
  );
});

test("Aurelia heals the weakest ally on spell impact and cleanses negative effects with Halo", () => {
  const f = skirmish(6);
  const [weak, strong] = f.allies;
  weak.hp = 10;
  strong.hp = 100;
  cast(f, 0);
  assert.equal(f.foes[0].hp, 430);
  assert.equal(weak.hp, 32);
  assert.equal(strong.hp, 100);
  weak.slow = strong.stun = 10;
  cast(f, 1);
  assert.equal(weak.hp, 32 + 22 + 95);
  assert.equal(strong.hp, 195);
  assert.equal(weak.slow, 0);
  assert.equal(strong.stun, 0);
});

test("Seal of Noon stuns and Seraph Wings damages enemies while shielding allies", () => {
  const f = skirmish(6);
  const seal = cast(f, 2);
  near(f.foes[0].stun, seal.start + 2);
  const wings = cast(f, 3);
  assert.equal(f.foes[0].hp, 500 - 55 - 165);
  assert.equal(f.foes[0].shield, undefined);
  for (const ally of [f.h, ...f.allies]) {
    assert.equal(ally.shield, 145);
    near(ally.ward, wings.start + 9);
    assert.equal(ally.hp, ally.maxHp);
  }
});

test("Korr's Magma does bonus damage during Fissure's stun", () => {
  const f = skirmish(7);
  const fissure = cast(f, 2);
  near(f.foes[0].stun, fissure.start + 2);
  cast(f, 0);
  assert.equal(f.foes[0].hp, 500 - 75 - 72 - 35);
  const base = skirmish(7);
  cast(base, 0);
  assert.equal(base.foes[0].hp, 500 - 72);
});

test("Blood Pact grants allied fighters haste and 30% life drain on weapon damage", () => {
  const f = skirmish(7);
  const pact = cast(f, 1);
  const ally = f.allies[0],
    foe = f.foes[0];
  near(ally.haste, pact.start + 7);
  near(ally.pact, pact.start + 7);
  assert.equal(foe.pact, undefined);
  Object.assign(ally, { x: foe.x + 1.65, z: foe.z, hp: 40 });
  const loss = strike(f.g, ally, foe);
  near(ally.hp, 40 + loss * 0.3);
});

test("Torv hooks a distant troop into cleave range and gains a shield for hitting it", () => {
  const f = skirmish(8);
  const target = f.foes[1];
  const chain = cast(f, 2, target);
  assert.equal(chain.targets.find((u) => u.id === target.id).x, 27);
  assert.ok(target.x > f.h.x && target.x < f.h.x + 2);
  near(target.slow, chain.start + 4);
  cast(f, 0);
  assert.equal(target.hp, 500 - 60 - 82);
  strike(f.g, f.h, target);
  assert.equal(f.h.shield, 35);
  near(f.h.ward, target.hitTime + 4);
});

test("Rime Armor clears slows but leaves stuns intact and grants nine seconds of protection", () => {
  const f = skirmish(8);
  const ally = f.allies[0];
  ally.slow = ally.stun = 4;
  const rime = cast(f, 1);
  assert.equal(ally.slow, 0);
  assert.equal(ally.stun, 4);
  assert.equal(ally.shield, 95);
  near(ally.ward, rime.start + 9);
});

test("Nyx blinks to the impact point and a kill resets only Blink Slash", () => {
  const f = skirmish(9);
  f.foes[0].hp = 75;
  f.h.cooldowns[1] = 8;
  const slash = cast(f, 0, { x: 25, z: 35 });
  assert.equal(slash.from.x, 20);
  assert.equal(f.h.x, 25);
  assert.equal(f.foes[1].hp, 425);
  assert.equal(f.h.cooldowns[0], 0);
  assert.ok(f.h.cooldowns[1] > 7);
  assert.equal(f.g.sides[0].kills, 1);
});

test("Night Veil protects only Nyx. Soul Siphon heals once per enemy", () => {
  const f = skirmish(9);
  const veil = cast(f, 1);
  // Isolate the life drain from independent hits by the summoned shade.
  f.g.entities.find((u) => u.summon === "shade").period = 99;
  near(f.h.veil, veil.start + 5);
  near(f.h.haste, veil.start + 5);
  assert.equal(f.allies[0].veil, undefined);
  const foe = f.foes[0];
  foe.x = f.h.x + 1.65;
  near(strike(f.g, foe, f.h), foe.damage * 0.5);
  f.foes[1].x = 24;
  f.h.hp = 70;
  cast(f, 2);
  assert.equal(f.h.hp, 160);
  assert.deepEqual(
    f.foes.slice(0, 2).map((u) => u.hp),
    [435, 435],
  );
});

for (const [hero, effect, waves] of [
  [
    7,
    "caldera",
    [
      [0, 90],
      [0.6, 90],
      [1.2, 90],
    ],
  ],
  [
    8,
    "avalanche",
    [
      [0, 55],
      [0.43, 55],
      [0.86, 55],
      [1.29, 55],
    ],
  ],
  [
    9,
    "eclipse",
    [
      [0, 55],
      [1.2, 160],
    ],
  ],
]) {
  test(`${effect} resolves timed hits exactly once across a save and checks the area again`, () => {
    const f = skirmish(hero);
    const [stay, leave, enter] = f.foes;
    const area = cast(f, 3);
    assert.equal(area.effect, effect);
    if (effect === "avalanche") near(stay.stun, area.start + 2);
    if (effect === "eclipse") assert.ok(leave.x < 27 && leave.x > area.x);
    const initial = waves[0][1];
    assert.equal(stay.hp, 500 - initial);
    assert.equal(leave.hp, 500 - initial);
    assert.equal(enter.hp, 500);
    leave.x = 36;
    enter.x = 26;
    const resumed = JSON.parse(JSON.stringify(f.g));
    let total = initial;
    for (const [delay, amount] of waves.slice(1)) {
      for (const g of [f.g, resumed]) {
        const ticks = Math.ceil((area.start + delay - g.time) * 30 - 1e-7);
        step(g, (ticks - 1) / 30);
        assert.equal(byId(g, stay.id).hp, 500 - total);
        step(g, 1 / 30);
        assert.equal(byId(g, stay.id).hp, 500 - total - amount);
      }
      total += amount;
    }
    for (const g of [f.g, resumed]) {
      // The guardian can attack during this interval. Count only the spell waves.
      if (effect === "caldera") g.entities.find((u) => u.summon === "colossus").period = 99;
      step(g, 1);
      assert.equal(byId(g, stay.id).hp, 500 - total);
      assert.equal(byId(g, leave.id).hp, 500 - initial);
      assert.equal(byId(g, enter.id).hp, 500 - total + initial);
      assert.equal(g.pulses.length, 0);
    }
  });
}

test("Glacial Hook cannot pull a troop through the river between bridges", () => {
  const f = skirmish(8);
  const target = f.foes[0];
  Object.assign(f.h, { x: 38, z: 28 });
  Object.assign(target, { x: 47, z: 28 });
  cast(f, 2);
  assert.equal(target.hp, 440);
  assert.ok(target.x < 47);
  assert.ok(target.x > riverX(target.z));
  assert.ok(walkable(target.x, target.z, target.r));
});

test("Caldera keeps dealing damage and crediting kills after its caster dies and the save is reloaded", () => {
  const f = skirmish(7);
  const [victim, attacker] = f.foes;
  victim.hp = 250;
  cast(f, 3);
  f.h.hp = 1;
  attacker.x = f.h.x + 1.5;
  strike(f.g, attacker, f.h);
  assert.equal(byId(f.g, f.h.id), undefined);
  assert.equal(victim.hp, 70);
  const resumed = JSON.parse(JSON.stringify(f.g));
  step(resumed, 1);
  assert.equal(byId(resumed, victim.id), undefined);
  assert.equal(resumed.sides[0].kills, 1);
  assert.ok(resumed.sides[0].respawn > 0);
});

test("level five does not announce an unlock, level six announces T, and old cooldowns survive", () => {
  const f = skirmish(0);
  const { g, h, foes } = f;
  h.cooldowns = [5, 3, 7, 13];
  const args = { slot: 4, x: 23, z: 35 };
  const earnLevel = (foe) => {
    h.xp = h.nextXp - 1;
    Object.assign(foe, { x: h.x + 1.6, hp: 1 });
    strike(g, h, foe);
    return g.messages.at(-1).text;
  };
  assert.equal(earnLevel(foes[0]), "Brann reached level 5.");
  near(h.cooldowns[0], 5 - g.time);
  assert.equal(h.cooldowns[4], 0);
  const before = h.mana;
  assert.match(command(g, [h.id], "cast", args), /level/);
  assert.equal(h.mana, before);
  assert.equal(earnLevel(foes[1]), "Brann reached level 6. Dawn Verdict unlocked.");
  assert.match(command(g, [h.id], "cast", { ...args, x: h.x + 13 }), /range/);
  h.mana = 119;
  assert.match(command(g, [h.id], "cast", args), /mana/);
  assert.equal(h.cooldowns[4], 0);
  h.mana = 120;
  cast(f, 4, { x: 23, z: 35 });
  near(h.cooldowns[0], 5 - g.time);
});

const finales = [
  "judgment",
  "wildhunt",
  "singularity",
  "icepalace",
  "thunderlord",
  "cataclysm",
  "apotheosis",
  "starfall",
  "maelstrom",
  "bloodmoon",
];
for (const [id, key] of finales.entries()) {
  test(key + " costs mana only after unlock and finishes once across a save", () => {
    const f = skirmish(id);
    const {
      g,
      h,
      allies: [ally],
    } = f;
    const book = spells[id];
    assert.deepEqual(
      book.map((s) => s.level),
      [1, 2, 3, 4, 6],
    );
    const spell = book[4];
    assert.equal(spell.effect, key);
    h.level = 5;
    const mana = h.mana;
    assert.match(command(g, [h.id], "cast", { slot: 4 }), /level/);
    assert.equal(h.mana, mana);
    h.level = 6;
    if (key === "apotheosis") Object.assign(ally, { hp: 1, maxHp: 500, stun: 8, slow: 8, weak: 8 });
    const area = cast(f, 4, key === "icepalace" ? ally : f.foes[0]);
    assert.equal(area.effect, key);
    if (key === "bloodmoon") {
      near(area.duration, 2.1);
      near(spellDuration("deathweb"), 3.6);
    } else assert.ok(area.duration >= 3 && area.duration <= 4);
    assert.equal(g.flights.length, 0);
    if (key === "apotheosis") {
      assert.deepEqual([ally.stun, ally.slow, ally.weak], [0, 0, 0]);
      assert.ok(ally.hp > 100 && ally.shield >= 90);
    }
    const copy = JSON.parse(JSON.stringify(g));
    for (const current of [g, copy]) {
      step(current, 9);
      assert.equal(current.legends?.length ?? 0, 0);
      near(byId(current, h.id).cooldowns[4], spell.cd - current.time);
    }
    assert.deepEqual(JSON.parse(JSON.stringify(g)), JSON.parse(JSON.stringify(copy)));
  });
}

test("Rain of Cinders rechecks occupants and damages structures after the caster falls", () => {
  const f = skirmish(7);
  const {
    g,
    h,
    foes: [leave, building, enter],
  } = f;
  Object.assign(building, { kind: "tower", speed: 0, damage: 0 });
  h.level = 6;
  cast(f, 4);
  h.hp = 0;
  step(g, 0.7);
  leave.x = 36;
  enter.x = 24;
  step(g, 3);
  near(leave.hp, 500 - 36);
  near(enter.hp, 500 - 4 * 36);
  near(building.hp, 500 - 5 * 52 * 0.7);
  assert.equal(byId(g, h.id), undefined);
});

test("a level six rival opens with its ultimate on a cluster instead of spending mana on a basic spell", () => {
  const g = createGame({ race: 0, difficulty: 1 });
  const rival = g.entities.find((e) => e.team === 1 && e.kind === "hero");
  const target = g.entities.find((e) => e.team === 0 && e.kind === "hero");
  const ally = g.entities.find((e) => e.team === 0 && e.kind === "guard");
  Object.assign(rival, { level: 6, x: 25, z: 35, order: "hold", mana: 150, focus: target.id });
  Object.assign(target, { x: 20, z: 35 });
  Object.assign(ally, { x: 21, z: 35 });
  g.ai.next = 0;
  step(g, 1 / 30);
  assert.equal(rival.casting.slot, 4);
  step(g, 1);
  assert.ok(g.fx.some((f) => f.effect === "wildhunt" && f.kind === "spell"));
  assert.ok(target.slow > g.time);
});

test("Blood Moon flashes land on the four real cuts and leave only a short fade", () => {
  const f = skirmish(finales.indexOf("bloodmoon"));
  f.h.level = 6;
  const target = f.foes[0];
  const area = cast(f, 4);
  const start = f.g.time;
  let hp = target.hp;
  const cuts = [];
  while (f.g.time - start < area.duration) {
    step(f.g, 1 / 60);
    if (target.hp < hp) cuts.push(f.g.time - start);
    hp = target.hp;
  }
  assert.equal(cuts.length, 4);
  for (const [i, time] of [0.2, 0.62, 1.04, 1.46].entries()) {
    assert.ok(Math.abs(cuts[i] - time) < 0.05, JSON.stringify(cuts));
  }
  assert.ok(area.duration - cuts.at(-1) < 0.7);
});
