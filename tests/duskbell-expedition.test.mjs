import assert from "node:assert/strict";
import test from "node:test";
import {
  BOW,
  GATE,
  MONSTERS,
  aimAt,
  castArea,
  drawBow,
  enemyY,
  loose,
  newRun,
  purchase,
  startWave,
  tick,
} from "../apps/cove/duskbell-keep/versions/2.1.0/package/engine.js";
import {
  BLESSINGS,
  SITES,
  bless,
  build,
  built,
  ending,
  levelFor,
  profile,
  selectRoad,
  settle,
} from "../apps/cove/duskbell-keep/versions/2.1.0/package/expedition.js";
import {
  beginWatch,
  casualties,
  damageUnit,
  finishWatch,
  order,
  ring,
  speak,
} from "../apps/cove/duskbell-keep/versions/2.1.0/package/company.js";
import { startEvents, tickEvents, weakSpot } from "../apps/cove/duskbell-keep/versions/2.1.0/package/siege.js";
import { launchSpell } from "../apps/cove/duskbell-keep/versions/2.1.0/package/magic.js";
import { monsterSprites } from "../apps/cove/duskbell-keep/versions/2.1.0/package/campaign-art.js";

const frame = 1 / 60;
function advance(run, seconds) {
  for (let i = 0; i < Math.round(seconds * 60); i++) tick(run, frame);
}
function camp(options = {}) {
  return Object.assign(newRun({ seed: 15, ...options }), { phase: "camp", coins: 500 });
}
function battle(kind = "moss", x = 380) {
  const run = camp();
  startWave(run);
  run.stage.roster = [kind, "moss"];
  tick(run, frame);
  run.spawnWait = 90;
  const target = run.enemies[0];
  Object.assign(target, { x, speed: -0.7, hp: 100, maxHp: 100 });
  return [run, target];
}
function shoot(run, x, y, hold = 0.72) {
  aimAt(run, x, y);
  assert.ok(drawBow(run));
  advance(run, hold);
  loose(run);
  advance(run, 1);
}

test("all eight paths have three forks, unique blessings, castle perks and distinct epilogues", () => {
  const endings = new Set(),
    visited = new Set();
  for (let route = 0; route < 8; route++) {
    const r = newRun({ seed: 35 });
    let forks = 0;
    for (let i = 1; i <= 16; i++) {
      assert.equal(startWave(r), true);
      visited.add(r.castle);
      if (SITES[r.castle].enemy) assert.ok(r.stage.roster.includes(SITES[r.castle].enemy));
      r.spawned = r.stage.roster.length;
      tick(r, frame);
      if (r.forks.length) {
        assert.equal(startWave(r), false);
        assert.ok(!selectRoad(r, "ash"));
        assert.ok(selectRoad(r, r.forks[(route >> forks++) & 1]));
        assert.ok(!selectRoad(r, "reed"));
      }
      if (r.draft.length) {
        assert.equal(r.draft.length, 3);
        assert.equal(startWave(r), false);
        assert.ok(bless(r, r.draft[0]));
        assert.equal(bless(r, r.blessings[0]), false);
      }
    }
    assert.equal(r.phase, "won");
    assert.equal(forks, 3);
    assert.equal(new Set(r.blessings).size, 5);
    endings.add(ending(r));
  }
  assert.equal(endings.size, 8);
  assert.equal(visited.size, 8);
  assert.ok(Object.keys(BLESSINGS).length >= 15);
});

test("daily curse, waves and drafts depend on UTC date and ignore permanent upgrades", () => {
  function sample(date, seed) {
    const r = newRun({ mode: "daily", date, seed });
    r.book.buildings.push("yard");
    assert.ok(!built(r, "yard"));
    const levels = Array.from({ length: 16 }, (_, i) => levelFor(r, i + 1));
    assert.ok(levels.every((l) => l.weather === r.curse));
    Object.assign(r, { phase: "camp", wave: 3, stage: levels[2] });
    settle(r);
    return { levels, draft: r.draft };
  }
  assert.deepEqual(sample("2026-12-01", 20), sample("2026-12-01", 50));
  assert.notDeepEqual(sample("2026-12-01", 20), sample("2026-12-02", 20));
});

test("orders alter formation, mitigation and the release charge", () => {
  const r = camp();
  for (const kind of ["infantry", "cavalry", "mage", "priest"]) purchase(r, kind);
  assert.ok(!order(r, "retreat"));
  startWave(r);
  const [guard, rider, , healer] = r.defenses;
  order(r, "shields");
  order(r, "reserve");
  order(r, "shelter");
  advance(r, 1);
  assert.equal(guard.x, guard.post);
  damageUnit(r, guard, 10);
  assert.equal(guard.hp, guard.maxHp - 4);
  assert.equal(rider.x, rider.post);
  assert.equal(healer.x, healer.post);
  order(r, "reserve");
  advance(r, 0.5);
  assert.ok(rider.travel >= 30 && rider.x < rider.post);
  order(r, "retreat");
  advance(r, 1);
  assert.equal(rider.x, rider.post);
});

test("precise, piercing shots score one hit per volley and missing resets the chain", () => {
  const [r, target] = battle();
  r.blessings.push("pierce", "hunter");
  r.enemies.push({ ...target, id: 42, x: 362 }, { ...target, id: 43, x: 344 });
  const spot = weakSpot(target, enemyY(target, r.time));
  shoot(r, spot.x, spot.y);
  assert.equal(r.hits, 1);
  assert.equal(r.perfect, 1);
  assert.equal(r.streak, 1);
  assert.ok(r.enemies.every((e) => e.hp < 100));
  assert.ok(target.hp <= 87);
  shoot(r, 620, 196);
  assert.equal(r.streak, 0);
});

test("hostile projectiles can be shot out of the air", () => {
  const [r] = battle();
  launchSpell(r, { x: 565, y: 91 }, { x: 565, y: 91 }, "enemySpell", 12, 24, 3);
  shoot(r, 565, 80);
  assert.equal(r.deflections, 1);
  assert.equal(r.spells.length, 0);
  assert.equal(r.resonance, 28);
});

test("each boss exposes a counter and the wyrm can no longer walk through a healthy gate for a victory", () => {
  const [king, k] = battle("king");
  k.guard = true;
  shoot(king, k.x, weakSpot(k, enemyY(k, 0)).y);
  assert.equal(k.crowned, false);
  const [titan, t] = battle("titan");
  for (let i = 0; i < 3; i++) shoot(titan, t.x, weakSpot(t, enemyY(t, 0)).y);
  assert.ok(t.lame && t.plate === 0);
  const [herald, h] = battle("herald");
  advance(herald, 0.65);
  assert.ok(h.cloud);
  shoot(herald, h.cloud.x, h.cloud.y, 0.25);
  assert.equal(h.cloud, null);
  assert.equal(herald.deflections, 1);
  const [dragon, d] = battle("wyrm");
  d.frozen = 6;
  for (let i = 0; i < 3; i++) shoot(dragon, d.x, weakSpot(d, enemyY(d, 0)).y);
  assert.equal(d.wings, 0);
  d.frozen = 0;
  d.x = GATE;
  d.speed = 10;
  tick(dragon, frame);
  assert.ok(dragon.hp < dragon.maxHp && d.hp > 0);
});

test("all four bell voices spend a full charge, spirits expire without a second casualty", () => {
  const r = camp();
  purchase(r, "infantry");
  startWave(r);
  tick(r, frame);
  r.defenses[0].hp = 0;
  casualties(r);
  for (const kind of ["war", "ice", "dawn", "souls"]) {
    r.bell = kind;
    r.resonance = 100;
    r.hp = 30;
    assert.ok(ring(r));
    assert.ok(!ring(r));
    if (kind === "war") assert.equal(r.fury, 8);
    if (kind === "ice") assert.equal(r.enemies[0].frozen, 5);
    if (kind === "dawn") assert.equal(r.hp, 52);
    if (kind === "souls") assert.equal(r.defenses[0].spirit, 12);
  }
  advance(r, 13);
  assert.equal(r.losses, 1);
  assert.equal(r.defenses.length, 0);
});

test("tavern choices are once per camp and unlock trust, friendship and veterans without a model", () => {
  const r = camp();
  purchase(r, "priest");
  for (let i = 0; i < 3; i++) {
    assert.ok(speak(r, "cavalry", "promise"));
    assert.ok(!speak(r, "priest", "raid"));
    beginWatch(r);
    finishWatch(r);
  }
  assert.deepEqual(r.bonds, { priest: 3, cavalry: 3 });
  assert.ok(r.defenses[0].veteran);
  assert.ok(speak(r, "priest", "raid"));
  assert.deepEqual(r.bonds, { priest: 2, cavalry: 2 });
  beginWatch(r);
  finishWatch(r);
  speak(r, "priest", "rest");
  beginWatch(r);
  assert.ok(r.defenses[0].resting);
});

test("escorts can be lost or rescued, rewards are paid once", () => {
  for (const event of ["caravan", "refugees"]) {
    const r = camp();
    startWave(r);
    r.event = event;
    r.hp = 31;
    startEvents(r);
    r.escort.x = GATE - 1;
    tickEvents(r, 1);
    tickEvents(r, 1);
    assert.equal(r.rescues, 1);
    assert.equal(r.hp, event === "refugees" ? 43 : 31);
    assert.equal(r.coins, event === "caravan" ? 518 : 500);
    startEvents(r);
    for (let i = 0; i < 3; i++) {
      r.enemies = [{ x: r.escort.x + 35, hp: 1 }];
      tickEvents(r, 1.2);
    }
    assert.equal(r.escort.hp, 0);
    assert.equal(r.rescues, 1);
  }
});
test("each added monster has a sprite, the harpy takes and releases a captive, and the monk blocks the bell", () => {
  const types = ["ram", "leech", "harpy", "silencer", "cinderling", "spore", "burrower", "banner"];
  const r = camp();
  const all = new Set(Array.from({ length: 16 }, (_, i) => levelFor(r, i + 1).roster).flat());
  for (const kind of types) assert.ok(monsterSprites[kind] && MONSTERS[kind] && all.has(kind));
  purchase(r, "infantry");
  startWave(r);
  r.stage.roster = ["harpy", "moss"];
  tick(r, frame);
  const unit = r.defenses[0],
    e = r.enemies[0];
  e.x = unit.x;
  e.hp = 1;
  tick(r, frame);
  assert.ok(unit.captor);
  aimAt(r, e.x, enemyY(e, r.time));
  castArea(r, "frost");
  assert.ok(!unit.captor);
  const [m, monk] = battle("silencer");
  shoot(m, monk.x, enemyY(monk, 0));
  assert.equal(m.resonance, 0);
});

test("stronghold, records, achievements and the bestiary survive a JSON round trip", () => {
  const r = camp();
  r.book.seals = 3;
  assert.ok(build(r.book, "chapel"));
  assert.ok(!build(r.book, "chapel"));
  assert.ok(!build(r.book, "bad"));
  r.phase = "won";
  r.wave = 16;
  r.score = 12345;
  r.stage = levelFor(r, 16);
  r.book.kills.harpy = 5;
  settle(r);
  assert.equal(r.book.records.expedition, 12345);
  assert.ok(r.book.achievements.includes("dawn"));
  const next = newRun({ book: profile(JSON.parse(JSON.stringify(r.book))) });
  assert.deepEqual(next.book, r.book);
  assert.equal(next.path.length, 1);
  assert.equal(next.blessings.length, 0);
});

function campaign(options, limit, passive = false) {
  const run = newRun(options),
    roles = ["infantry", "archer", "mage", "priest", "frost", "cavalry", "catapult"];
  const seen = new Set();
  for (let wave = 1; wave <= limit; wave++) {
    if (run.forks.length) selectRoad(run, run.forks[0]);
    if (run.draft.length) bless(run, run.draft[0]);
    assert.ok(startWave(run));
    for (let i = 0; i < 9000 && run.phase === "battle"; i++) {
      tick(run, frame);
      for (const e of run.enemies) if (e.bossCast) seen.add(e.kind);
      if (passive && wave > 2) continue;
      const target = run.enemies.filter((e) => e.x > 38 && !e.dig).sort((a, b) => b.x - a.x)[0];
      if (!target) continue;
      const y = enemyY(target, run.time);
      aimAt(run, target.x + (target.speed * Math.hypot(BOW.x - target.x, BOW.y - y)) / 365, y);
      if (run.enemies.length >= 3) ring(run);
      if (target.x > 103 && (target.hp > 6 || run.enemies.length >= 3)) castArea(run, "frost");
      if (target.x > 200 && run.enemies.length >= 3) castArea(run, "storm");
      if (target.x > GATE - 130) castArea(run, "hurricane");
      drawBow(run);
      if (run.charge >= 0.61) loose(run);
    }
    if (run.phase !== "camp") break;
    if (passive) {
      for (const item of [
        "mage",
        "mage",
        "mage:rank",
        "mage:rank",
        "catapult",
        "catapult:rank",
        "catapult:rank",
      ])
        purchase(run, ...item.split(":"));
    } else {
      if (run.hp + 25 < run.maxHp) purchase(run, "keep");
      while (roles.length && purchase(run, roles[0], roles[0] === "frost" ? "enchant" : undefined))
        roles.shift();
      if (run.coins >= 14) purchase(run, "bow");
      if (run.coins >= 20) purchase(run, "rune");
      if (run.coins >= 25)
        for (const unit of ["infantry", "mage", "priest", "cavalry", "catapult"]) purchase(run, unit, "rank");
    }
  }
  return { run, seen };
}
test("active defense can reach dawn and every boss has time to telegraph an attack", () => {
  const { run, seen } = campaign({ seed: 33 }, 16);
  assert.equal(run.phase, "won");
  assert.deepEqual([...seen], ["king", "herald", "titan", "wyrm"]);
  assert.equal(campaign({ seed: 33 }, 16, true).run.phase, "lost");
});
test("endless mode continues through a second march, nightmare adds reinforcements", () => {
  const { run } = campaign({ seed: 33, mode: "endless" }, 20);
  assert.equal(run.wave, 20);
  assert.equal(run.phase, "camp");
  assert.ok(run.book.achievements.includes("beyond"));
  assert.ok(levelFor(camp({ mode: "nightmare" }), 9).roster.length > levelFor(camp(), 9).roster.length);
});
