import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { setImmediate as nextTurn } from "node:timers/promises";
import {
  MONSTERS,
  DEFENSES,
  aimAt,
  castArea,
  drawBow,
  loose,
  newRun,
  purchase,
  startWave,
  tick,
} from "../apps/cove/duskbell-keep/versions/2.1.0/package/engine.js";
import {
  profile,
  bless,
  selectRoad,
  ending,
} from "../apps/cove/duskbell-keep/versions/2.1.0/package/expedition.js";
import { order, speak } from "../apps/cove/duskbell-keep/versions/2.1.0/package/company.js";
import { guides, watchReport } from "../apps/cove/duskbell-keep/versions/2.1.0/package/expedition-text.js";
import { languages, messages, translate } from "../apps/cove/duskbell-keep/versions/2.1.0/package/languages.js";
import {
  snapshot,
  restore,
  saveStatements,
  checkpointWriter,
} from "../apps/cove/duskbell-keep/versions/2.1.0/package/checkpoint.js";

function advance(run, frames = 1) {
  for (let i = 0; i < frames; i++) tick(run, 1 / 60);
}

function reload(run) {
  const [[, data], [, save]] = saveStatements(run).map((s) => s.params);
  const result = restore(save, profile(JSON.parse(data)));
  assert.ok(result, "Expected a playable checkpoint at wave " + run.wave);
  return result;
}

function clearWave(run) {
  assert.ok(startWave(run));
  run.spawned = run.stage.roster.length;
  advance(run);
}

function compareCopy(en, local, path) {
  if (typeof en === "string") {
    assert.equal(typeof local, "string", path);
    assert.equal(!!local.trim(), !!en, path);
    const slots = (s) => (s.match(/\{\w+\}/g) ?? []).sort();
    assert.deepEqual(slots(local), slots(en), path);
    return;
  }
  assert.equal(Array.isArray(local), Array.isArray(en), path);
  assert.deepEqual(Object.keys(local).sort(), Object.keys(en).sort(), path);
  for (const key in en) compareCopy(en[key], local[key], path + "." + key);
}

test("all six languages cover the expedition, UI labels, bestiary and variable substitutions", () => {
  const html = readFileSync(
    new URL("../apps/cove/duskbell-keep/versions/2.1.0/package/index.html", import.meta.url),
    "utf8",
  );
  assert.deepEqual(Object.keys(guides), Object.keys(languages));
  assert.equal(Object.keys(guides).length, 6);
  for (const [language, guide] of Object.entries(guides)) {
    compareCopy(guides.en, guide, language);
    assert.deepEqual(Object.keys(guide.entries).sort(), Object.keys(MONSTERS).sort());
    for (const [, key] of html.matchAll(/data-(?:text|label)="(\w+)"/g))
      assert.ok(messages[language][key], key);
    for (const [k, v] of Object.entries(guide.labels)) assert.equal(messages[language][k], v);
    for (const [k, spec] of Object.entries(MONSTERS)) {
      if (spec.boss) assert.equal(guide.entries[k][0], translate(language, k + "Name"));
    }
    if (language !== "en") {
      for (const [k, site] of Object.entries(guide.SITES))
        assert.notEqual(site.story, guides.en.SITES[k].story);
      for (const [k, entry] of Object.entries(guide.entries))
        assert.notEqual(entry[1], guides.en.entries[k][1]);
    }
  }
});

test("company reports translate at read time including casualties, promises and soldier names", () => {
  const results = new Set();
  const meeting = {
    castle: "forge",
    kills: 19,
    fallen: 2,
    last: guides.en.soldiers[0] + " 2",
    kind: "priest",
    result: "kept",
  };
  for (const [language, guide] of Object.entries(guides)) {
    const report = watchReport(meeting, guide, (key, data) => translate(language, key, data));
    for (const item of [guide.PEOPLE.priest[0], guide.SITES.forge.name, guide.soldiers[0] + " 2", "19"])
      assert.ok(report.includes(item), report);
    assert.doesNotMatch(report, /undefined|\{\w+\}/);
    results.add(report);
  }
  assert.equal(results.size, 6);
});

test("combat resumes paused with orders, shots, cooldowns and permanent units intact", () => {
  const r = Object.assign(newRun({ seed: 107 }), { phase: "camp", coins: 500, wave: 1 });
  for (const kind in DEFENSES) assert.ok(purchase(r, kind), kind);
  assert.ok(purchase(r, "lightning", "enchant"));
  assert.ok(purchase(r, "catapult", "rank"));
  assert.ok(speak(r, "mage", "promise"));
  assert.ok(startWave(r));
  order(r, "reserve");
  advance(r, 60);
  aimAt(r, 42, 142);
  assert.ok(drawBow(r));
  advance(r, 42);
  loose(r);
  r.arrows[0].struck.add(7);
  r.arcedVolleys.add(0);
  advance(r, 14);
  assert.ok(castArea(r, "storm"));
  assert.ok(drawBow(r));
  const b = reload(r);
  assert.equal(r.phase, "battle");
  assert.equal(b.phase, "paused");
  assert.equal(r.charge, 0);
  assert.equal(b.charge, null);
  assert.deepEqual(b.effects, []);
  assert.equal(b.orders.reserve, true);
  assert.equal(b.defenses.filter((u) => u.hp === Infinity).length, 2);
  assert.ok(b.watch.used.has("storm"));
  assert.ok(b.arrows[0].struck.has(7));
  assert.ok(b.arcedVolleys.has(0));
  assert.deepEqual(b.promise, r.promise);
  const oldTime = b.time;
  advance(b, 90);
  assert.equal(b.time, oldTime);
  b.phase = "battle";
  r.charge = null;
  advance(b, 150);
  advance(r, 150);
  assert.deepEqual(JSON.parse(snapshot(b)), JSON.parse(snapshot(r)));
});

test("boss telegraphs and incoming spells survive independent reloads in endless mode", () => {
  const r = newRun({ mode: "endless", seed: 23 });
  r.wave = 18;
  startWave(r);
  r.stage.roster = ["herald"];
  advance(r);
  const boss = r.enemies[0];
  boss.x = 335;
  boss.bossWait = 0;
  advance(r);
  assert.ok(boss.bossCast.zones.length);
  const b = reload(r);
  assert.equal(b.wave, 19);
  assert.deepEqual(b.enemies[0].bossCast, boss.bossCast);
  b.phase = "battle";
  advance(b, Math.ceil(boss.bossCast.left * 60) + 1);
  assert.ok(b.spells.some((s) => s.kind === "enemySpell"));
  assert.deepEqual(reload(b).spells, b.spells);
});
test("all routes survive reloads before and after each choice, with no duplicate rewards", () => {
  const epilogues = Object.fromEntries(Object.keys(languages).map((key) => [key, new Set()]));
  for (let route = 0; route < 8; route++) {
    let r = newRun({ seed: 22, mode: route % 2 ? "nightmare" : "expedition" });
    let fork = 0;
    for (let wave = 1; wave <= 16; wave++) {
      clearWave(r);
      if (wave === 16) break;
      const before = structuredClone(r.book);
      r = reload(r);
      assert.equal(r.phase, "camp");
      if (r.forks.length) {
        assert.equal(r.forks.length, 2);
        const road = r.forks[(route >> fork++) & 1];
        assert.equal(startWave(r), false);
        assert.ok(selectRoad(r, road));
        r = reload(r);
        assert.equal(r.castle, road);
        assert.equal(selectRoad(r, road), false);
      }
      if (wave % 3 === 0) {
        assert.equal(r.draft.length, 3);
        const draft = [...r.draft];
        r = reload(r);
        assert.deepEqual(r.draft, draft);
        assert.ok(bless(r, draft[0]));
        r = reload(r);
        assert.equal(bless(r, draft[1]), false);
      }
      assert.deepEqual(r.book, before);
    }
    assert.equal(r.phase, "won");
    assert.equal(snapshot(r), null);
    for (const [language, guide] of Object.entries(guides)) epilogues[language].add(ending(r, guide));
  }
  for (const endings of Object.values(epilogues)) assert.equal(endings.size, 8);
});

test("daily watches retain their original UTC date, reward, company decision and next wave", () => {
  const r = newRun({ mode: "daily", date: "2025-08-23" });
  clearWave(r);
  assert.ok(speak(r, "priest", "raid"));
  const b = reload(r);
  assert.equal(speak(b, "priest", "raid"), false);
  assert.equal(b.coins, r.coins);
  assert.equal(b.seed, 20250823);
  assert.equal(b.date, r.date);
  assert.equal(b.curse, r.curse);
  clearWave(b);
  clearWave(r);
  assert.deepEqual(b.stage, r.stage);
  assert.equal(reload(b).meeting.result, "raided");
  assert.equal(b.promise, null);
  assert.equal(b.coins, r.coins);
});

test("corrupt and unknown checkpoints cannot break the field book or enter combat", () => {
  const r = newRun();
  clearWave(r);
  for (const raw of ["{", "null", "{}", JSON.stringify({ schema: 99, state: r })])
    assert.equal(restore(raw, r.book), null);
  const before = structuredClone(r.book);
  for (const mutate of [
    (s) => (s.castle = "missing"),
    (s) => (s.path = []),
    (s) => (s.draft = ["obsolete"]),
    (s) => (s.stage.roster = ["unknown"]),
    (s) => (s.orders = null),
    (s) => (s.watch.used = [null]),
    (s) => (s.meeting.result = "unknown"),
    (s) => (s.defenses = [{}]),
    (s) => (s.eventLog = "missing"),
    (s) => (s.spells = [null]),
    (s) => (s.wave = -1),
    (s) => (s.phase = "won"),
  ]) {
    const data = JSON.parse(snapshot(r));
    mutate(data.state);
    assert.equal(restore(JSON.stringify(data), r.book), null, String(mutate));
  }
  assert.deepEqual(r.book, before);
});

test("retirement, defeat and victory clear the checkpoint but keep the field book", () => {
  const run = newRun();
  run.book.seals = 4;
  for (const phase of ["ready", "won", "lost"]) {
    run.phase = phase;
    const batch = saveStatements(run);
    assert.equal(snapshot(run), null);
    assert.equal(batch[0].params[0], "fieldBook");
    assert.equal(JSON.parse(batch[0].params[1]).seals, 4);
    assert.match(batch[1].sql, /^DELETE/);
    assert.deepEqual(batch[1].params, ["expedition"]);
    assert.equal(batch.length, phase === "ready" ? 2 : 3);
  }
});

test("a slow write cannot roll back retirement, and a failed transaction can be retried", async () => {
  const writes = [],
    events = [];
  const sql = {
    transaction: (batch) => new Promise((resolve, reject) => writes.push({ batch, resolve, reject })),
  };
  const write = checkpointWriter(sql, (event) => events.push(event));
  const r = newRun();
  startWave(r);
  write(r);
  advance(r, 60);
  r.phase = "camp";
  r.score = 500;
  write(r);
  r.phase = "ready";
  r.score = 0;
  write(r);
  assert.equal(writes.length, 1);
  assert.equal(JSON.parse(writes[0].batch[1].params[1]).state.time, 0);
  writes[0].resolve();
  await nextTurn();
  assert.equal(writes.length, 2);
  assert.match(writes[1].batch[1].sql, /^DELETE/);
  assert.deepEqual(writes[1].batch[2].params, [500, 500]);
  assert.ok(!events.includes("saved"));
  writes[1].reject(new Error("Simulated storage failure"));
  await nextTurn();
  assert.equal(events.at(-1), "saveError");
  write(r);
  writes[2].resolve();
  await nextTurn();
  assert.deepEqual(writes[1].batch, writes[2].batch);
  assert.equal(events.at(-1), "saved");
});

test("a building purchase does not replace an unreadable save until the next expedition starts", async () => {
  const writes = [],
    events = [];
  const writer = checkpointWriter(
    { transaction: async (batch) => writes.push(batch) },
    (event) => events.push(event),
    true,
  );
  const r = newRun();
  r.book.buildings.push("yard");
  writer(r);
  await nextTurn();
  assert.equal(events.at(-1), "badSave");
  assert.deepEqual(
    writes[0].map((s) => s.params[0]),
    ["fieldBook"],
  );
  startWave(r);
  writer(r);
  await nextTurn();
  assert.equal(events.at(-1), "saved");
  assert.equal(writes[1][1].params[0], "expedition");
});
