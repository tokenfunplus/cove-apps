import assert from "node:assert/strict";
import test from "node:test";
import {
  command,
  createGame,
  step,
  trees,
  races,
  definition,
  techReason,
  canBuild,
} from "../apps/cove/vale/versions/0.1.17/package/engine.js";
import { autoSite, produce } from "../apps/cove/vale/versions/0.1.17/package/economy.js";
import { choose, tr } from "../apps/cove/vale/versions/0.1.17/package/locale.js";

const own = (g, kind) => g.entities.find((e) => e.team === 0 && e.kind === kind && e.hp > 0);
function practice(race) {
  const g = createGame({ race });
  g.ai.next = 1000;
  return g;
}
function until(g, condition, label, max = 90) {
  const end = g.time + max;
  while (!condition() && g.time < end && g.winner === null) step(g, 0.5);
  assert.ok(condition(), label + " at " + g.time);
}
test("both age paths and every order have unique IDs and localized descriptions", () => {
  const ids = new Set();
  try {
    for (const [race, tree] of trees.entries()) {
      for (const kind of Object.values(tree).flat()) {
        const d = definition(race, kind);
        assert.equal(d.race, race);
        assert.ok(!ids.has(kind));
        ids.add(kind);
        for (const language of ["zh", "ja", "ko"]) {
          choose(language);
          for (const field of ["name", "desc"])
            assert.notEqual(tr(d[field]), d[field], language + " " + kind + " " + field);
        }
      }
    }
    assert.equal(ids.size, 40);
  } finally {
    choose("en");
  }
});

for (const [race, tree] of trees.entries()) {
  test(races[race].name + " advances on harvested resources and fields both advanced units", () => {
    let g = practice(race);
    const stat = () => g.sides[0];
    const keep = () => own(g, "keep");
    const hp = keep().maxHp;
    const attack = keep().damage;
    const entry = (k) => definition(race, k);
    const done = (k) =>
      entry(k).age
        ? stat().tier >= entry(k).age
        : entry(k).research
          ? stat().tech[k]
          : own(g, k)?.progress === 1;
    const wallet = () => [stat().gold, stat().wood, stat().used];
    function buy(k) {
      if (done(k)) return;
      const d = entry(k);
      for (const key of d.requires || []) buy(key);
      until(g, () => stat().gold >= d.gold && stat().wood >= d.wood, "income for " + k, 135);
      const [gold, wood, used] = wallet();
      assert.equal(techReason(g, 0, k), "");
      const result = produce(g, k, d.building ? autoSite(g, k) : undefined);
      assert.equal(result.error, null, k + " " + result.error);
      assert.deepEqual(wallet(), [gold - d.gold, wood - d.wood, used + d.supply]);
      if (d.research) {
        const after = wallet();
        assert.equal(produce(g, k).error, "In progress");
        assert.deepEqual(wallet(), after);
        if (d.age) {
          step(g, d.time / 2);
          g = JSON.parse(JSON.stringify(g));
          assert.equal(stat().tier, d.age - 1);
          assert.ok(techReason(g, 0, tree.buildings[d.age - 2]));
          assert.ok(keep().queue[0].progress > 0);
        }
      }
      until(g, () => done(k), "completion of " + k);
      if (d.research) assert.equal(produce(g, k).error, "Completed");
    }
    const initial = wallet();
    assert.ok(canBuild(g, tree.buildings[0], 20, 48));
    assert.ok(command(g, [keep().id], "research", tree.ages[1]));
    assert.ok(command(g, [keep().id], "train", tree.ages[0]));
    for (const k of Object.values(trees[(race + 1) % 5]).flat())
      assert.equal(produce(g, k).error, "This unit belongs to a different race.");
    assert.deepEqual(wallet(), initial);
    for (const i of [0, 1]) {
      buy(tree.ages[i]);
      assert.equal(stat().tier, i + 2);
      assert.equal(keep().maxHp, hp + [450, 1100][i]);
      assert.equal(keep().damage, attack + [6, 14][i]);
      assert.ok(stat().cap >= 16 + (i + 1) * 6);
      assert.ok(produce(g, tree.units[i]).error);
      buy(tree.buildings[i]);
      const b = own(g, tree.buildings[i]);
      if (b.kind === "basilica") assert.equal(stat().cap, 36);
      if (b.kind === "skybough") assert.equal(b.sight, 24);
      if (b.kind === "foundry") assert.deepEqual([b.damage, b.range], [36, 10]);
      const dest = { x: 23, z: 53 + i * 3 };
      assert.equal(command(g, [b.id], "rally", dest), null);
      assert.ok(b.rally);
      buy(tree.units[i]);
      assert.ok(own(g, tree.units[i]));
      buy(tree.studies[i]);
      assert.equal(stat().tech[tree.studies[i]], true);
    }
    assert.equal(g.winner, null);
    assert.deepEqual(Object.keys(stat().tech), tree.studies);
  });
}
test("a guard at the edge of a tower site does not block construction", () => {
  const g = practice(3);
  assert.equal(produce(g, "tower", { x: 20, z: 48 }).error, null);
  step(g, 35);
  assert.equal(own(g, "tower").progress, 1);
});
test("losing a prerequisite closes construction, not paid research already completed", () => {
  const g = practice(0);
  const s = g.sides[0];
  s.tier = 2;
  s.tech.barding = true;
  assert.ok(techReason(g, 0, "helios"));
  assert.equal(produce(g, "stable", autoSite(g, "stable")).error, null);
  assert.ok(techReason(g, 0, "helios"));
  step(g, 25);
  assert.equal(techReason(g, 0, "helios"), "");
  own(g, "stable").hp = 0;
  assert.ok(techReason(g, 0, "helios"));
  assert.ok(techReason(g, 0, "lancer"));
  assert.equal(techReason(g, 0, "barding"), "Completed");
});
test("rival factions build out their trees in a sustained match", () => {
  for (const race of trees.keys()) {
    const g = createGame({ race });
    g.ai.raid = 1000;
    const s = g.sides[1],
      tree = trees[s.race];
    step(g, 350);
    assert.equal(s.tier, 3, s.race);
    for (const k of tree.units) assert.ok(g.ai.deployed?.[k], k);
    for (const k of tree.studies) assert.ok(s.tech[k], k);
    assert.ok(s.gold >= 0 && s.wood >= 0);
  }
});
