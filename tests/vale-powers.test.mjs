import assert from "node:assert/strict";
import test from "node:test";
import { command, createGame, definition, step } from "../apps/cove/vale/versions/0.1.17/package/engine.js";

// A single attacker, two opponents and an ally share a quiet patch of ground.
// Long attack periods isolate one contact while retaining windup and flight.
function encounter(race, kind, ...research) {
  const g = createGame({ race });
  g.sides[0].tech = Object.fromEntries(research.map((id) => [id, true]));
  g.sides[1].race = 0;
  g.ai.next = 120;
  const [source, ally] = g.entities.filter((e) => !e.team && e.kind === "guard");
  const [target, other] = g.entities.filter((e) => e.team === 1 && e.kind === "guard");
  g.entities = [source, ally, target, other];
  for (const e of g.entities)
    Object.assign(e, {
      x: 22,
      z: 35,
      order: "hold",
      period: 120,
      attackTime: 0,
      hp: 500,
      maxHp: 500,
    });
  const d = definition(race, kind);
  Object.assign(source, {
    kind,
    r: d.r,
    range: d.range,
    speed: d.speed,
    damage: 40,
    x: d.range > 2 ? 17 : 20.5,
  });
  ally.z += 2;
  other.x += 2.5;
  return { g, source, target, ally, other };
}

function strike({ g, source, target }) {
  source.attackTime = g.time - source.period;
  assert.equal(command(g, [source.id], "target", target.id), null);
  const hp = target.hp;
  step(g, 0.7);
  return hp - target.hp;
}

test("lancer charge cooldown survives save, and Barding reduces guard and lancer hits", () => {
  const f = encounter(0, "lancer");
  assert.equal(strike(f), 85);
  assert.equal(f.target.stun, f.target.hitTime + 1);
  const g = JSON.parse(JSON.stringify(f.g));
  const [source, , target] = g.entities;
  const mounted = { g, source, target };
  g.sides[1].tech = { barding: true };
  assert.equal(strike(mounted), 34);
  target.kind = "lancer";
  step(g, 5.4);
  assert.equal(strike(mounted), 79);
  assert.equal(target.stun, target.hitTime + 1);
  target.kind = "archer";
  assert.equal(strike(mounted), 40);
});

test("seraphim choose the most injured reachable ally, Covenant wards the patient", () => {
  const { g, source, target, ally } = encounter(0, "seraphim");
  Object.assign(source, { hp: 300 });
  Object.assign(target, { hp: 1 });
  Object.assign(ally, { hp: 100 });
  step(g, 0.1);
  assert.deepEqual([source.hp, target.hp, ally.hp], [300, 1, 185]);
  assert.equal(ally.shield, undefined);
  g.sides[0].tech.covenant = true;
  step(g, 5.8);
  assert.equal(ally.hp, 185);
  ally.x += 10;
  step(g, 0.2);
  assert.equal(source.hp, 385);
  assert.equal(source.shield, 90);
  assert.ok(Math.abs(source.ward - g.time - 6) < 0.1);
});

test("lynx slow applies after a Snare hit and boosts only later hits", () => {
  const f = encounter(1, "lynx");
  assert.equal(strike(f), 40);
  assert.equal(f.target.slow, undefined);
  f.g.sides[0].tech.snares = true;
  assert.equal(strike(f), 40);
  assert.equal(f.target.slow, f.target.hitTime + 2);
  assert.equal(strike(f), 60);
  step(f.g, 2.1);
  assert.equal(strike(f), 40);
});

test("drake splash only affects nearby enemy troops, Canopy slows secondary targets", () => {
  const f = encounter(1, "drake");
  assert.equal(strike(f), 40);
  assert.equal(f.other.hp, 482);
  assert.equal(f.other.slow, undefined);
  f.g.sides[0].tech.canopy = true;
  assert.equal(strike(f), 40);
  assert.equal(f.other.hp, 464);
  assert.equal(f.other.slow, f.other.hitTime + 3);
  assert.equal(f.target.slow, undefined);
  assert.equal(f.ally.hp, 500);
  f.other.x += 2;
  strike(f);
  assert.equal(f.other.hp, 464);
});

test("brutes enrage below 40% and Frenzy drains only actual health lost", () => {
  const f = encounter(2, "brute");
  f.source.hp = 200;
  assert.equal(strike(f), 40);
  assert.equal(f.source.hp, 200);
  f.source.hp = 199;
  f.g.sides[0].tech.frenzy = true;
  Object.assign(f.target, { shield: 32, ward: 10 });
  assert.equal(strike(f), 48);
  assert.equal(f.source.hp, 211);
  assert.equal(strike(f), 40);
  const guard = encounter(2, "guard", "frenzy");
  guard.source.hp = 300;
  assert.equal(strike(guard), 40);
  assert.equal(guard.source.hp, 310);
});

test("juggernauts breach structures and Demolition spares the primary target, allies and troops", () => {
  const f = encounter(2, "juggernaut");
  for (const e of [f.target, f.other, f.ally]) Object.assign(e, { kind: "house", speed: 0, damage: 0 });
  assert.equal(strike(f), 160);
  assert.equal(f.other.hp, 500);
  f.g.sides[0].tech.demolition = true;
  assert.equal(strike(f), 160);
  assert.equal(f.other.hp, 440);
  assert.equal(f.ally.hp, 500);
  Object.assign(f.other, { kind: "guard", speed: 3 });
  assert.equal(strike(f), 160);
  assert.equal(f.other.hp, 440);
  const counter = encounter(0, "guard");
  counter.g.sides[1].race = 2;
  counter.target.kind = "juggernaut";
  assert.equal(strike(counter), 30);
});

test("oracle stun persists on the caster across projectiles and triggers Shatter", () => {
  const f = encounter(3, "oracle", "shatter");
  assert.equal(strike(f), 40);
  const stun = f.target.hitTime + 1.5;
  assert.equal(f.target.stun, stun);
  assert.equal(strike(f), 52);
  assert.equal(f.target.stun, stun);
  step(f.g, 5.4);
  assert.equal(strike(f), 40);
  assert.equal(f.target.stun, f.target.hitTime + 1.5);
});

test("colossus pulse respects its cooldown and Permafrost freezes the primary and splash targets", () => {
  const f = encounter(3, "colossus");
  assert.equal(strike(f), 40);
  assert.equal(f.other.hp, 440);
  assert.equal(f.other.stun, undefined);
  f.g.sides[0].tech.permafrost = true;
  assert.equal(strike(f), 40);
  assert.equal(f.other.hp, 440);
  step(f.g, 4);
  assert.equal(strike(f), 40);
  assert.equal(f.other.hp, 380);
  assert.equal(f.ally.hp, 500);
  assert.equal(f.target.stun, f.target.hitTime + 2);
  assert.equal(f.other.stun, f.target.stun);
});

test("weaver Venom exploits an existing slow without shortening stronger control", () => {
  const f = encounter(4, "weaver", "venom");
  assert.equal(strike(f), 40);
  assert.equal(f.target.slow, f.target.hitTime + 2);
  f.target.slow = 10;
  assert.equal(strike(f), 58);
  assert.equal(f.target.slow, 10);
});

test("revenants restore health on troop hits and Reap executes below 35% only", () => {
  const f = encounter(4, "revenant", "reap");
  f.source.hp = 300;
  f.target.hp = 175;
  assert.equal(strike(f), 40);
  assert.equal(f.source.hp, 300 + 0.16 * 40 + 55);
  assert.equal(strike(f), 120);
  assert.ok(Math.abs(f.source.hp - (300 + 0.16 * 160 + 110)) < 1e-7);
  Object.assign(f.target, { kind: "house", hp: 120, speed: 0, damage: 0 });
  const hp = f.source.hp;
  assert.equal(strike(f), 40);
  assert.equal(f.source.hp, hp);
});

test("an oracle shot respects the stun cooldown after the caster dies and the game is reloaded", () => {
  for (const powerAt of [0, 6]) {
    const { g, source, target } = encounter(3, "oracle");
    source.powerAt = powerAt;
    source.attackTime = -120;
    assert.equal(command(g, [source.id], "target", target.id), null);
    step(g, 0.35);
    assert.equal(g.flights.length, 1);
    source.hp = 0;
    const resumed = JSON.parse(JSON.stringify(g));
    step(resumed, 0.4);
    const enemy = resumed.entities.find((e) => e.id === target.id);
    assert.equal(enemy.hp, 460);
    assert.equal(enemy.stun, powerAt ? undefined : enemy.hitTime + 1.5);
  }
});

function productionSites(race, kind) {
  const g = createGame({ race });
  g.ai.next = 120;
  const barracks = g.entities.find((e) => !e.team && e.kind === "barracks");
  const site = { ...structuredClone(barracks), id: g.next++, kind, x: barracks.x - 9 };
  g.entities = [barracks, site];
  return { g, barracks, site };
}

test("stables and pits benefit new infantry and their own recruits only after completion", () => {
  for (const [race, kind, recruit] of [
    [0, "stable", "lancer"],
    [2, "pit", "brute"],
  ]) {
    const { g, barracks, site } = productionSites(race, kind);
    const train = (building, kind) => {
      building.queue.push({ kind, progress: 0.99999 });
      step(g, 1 / 30);
      const unit = g.entities.at(-1);
      assert.equal(unit.kind, kind);
      return unit;
    };
    site.progress = 0.5;
    const first = train(barracks, "guard");
    site.progress = 1;
    for (const unit of [train(barracks, "guard"), train(site, recruit)]) {
      const start = unit.kind === "guard" ? 2 / 30 : 3 / 30;
      if (kind === "stable") {
        assert.equal(unit.gallop, start + 12);
        assert.equal(unit.haste, undefined);
      } else {
        assert.equal(unit.shield, 60);
        assert.equal(unit.ward, start + 18);
      }
    }
    for (const unit of [first, train(barracks, "archer")]) {
      assert.equal(unit.gallop, undefined);
      assert.equal(unit.shield, undefined);
    }
  }
});

for (const [race, kind, key, income] of [
  [1, "den", "wood", 4],
  [4, "spire", "gold", 7],
]) {
  test(kind + " pays " + key + " only after a full cycle, including across a save", () => {
    const { g, site } = productionSites(race, kind);
    const initial = g.sides[0][key];
    site.progress = 0.5;
    step(g, 7);
    site.progress = 1;
    step(g, 5.9);
    assert.equal(g.sides[0][key], initial);
    const resumed = JSON.parse(JSON.stringify(g));
    step(resumed, 0.2);
    assert.equal(resumed.sides[0][key], initial + income);
    step(resumed, 6);
    assert.equal(resumed.sides[0][key], initial + 2 * income);
  });
}

test("rune circles and ossuaries affect rival troops in range once per six seconds", () => {
  for (const [race, kind, key, radius] of [
    [3, "runehall", "slow", 7],
    [4, "ossuary", "weak", 8],
  ]) {
    const { g, source, ally, target, other } = encounter(race, "guard");
    Object.assign(source, { kind, x: target.x - radius, speed: 0, damage: 0 });
    const neutral = {
      ...target,
      team: 2,
      kind: "wolf",
      id: g.next++,
      x: source.x + 2,
      home: { x: source.x + 2, z: source.z },
    };
    const wall = { ...target, kind: "house", id: g.next++, speed: 0 };
    g.entities.push(neutral, wall);
    step(g, 0.1);
    assert.equal(target[key], 3 + 1 / 30);
    for (const e of [ally, other, neutral, wall]) assert.equal(e[key], undefined);
    step(g, 3);
    g.entities.push({ ...source, id: g.next++, nextField: undefined });
    step(g, 0.1);
    assert.ok(target[key] < g.time);
    step(g, 3);
    assert.ok(Math.abs(target[key] - (9 + 1 / 30)) < 1e-7);
  }
});

test("ossuary weakness affects missiles and melee before vault damage reduction", () => {
  for (const kind of ["guard", "archer"]) {
    const f = encounter(0, kind);
    f.g.sides[1].race = 4;
    Object.assign(f.other, { kind: "ossuary", speed: 0, damage: 0 });
    step(f.g, 0.1);
    assert.equal(strike(f), 30);
    Object.assign(f.target, { kind: "vault", speed: 0, damage: 0 });
    assert.equal(strike(f), 15);
    step(f.g, 2);
    assert.equal(strike(f), 25);
  }
});
