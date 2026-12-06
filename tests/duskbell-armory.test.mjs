import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFENSES, ENCHANTMENTS, defenseRank, defenseUpgradeCost, drawBow, loose, newRun, purchase, startWave,
} from "../apps/cove/duskbell-keep/versions/1.3.3/package/engine.js";

const camp = () => Object.assign(newRun(), { phase: "camp", coins: 250 });

test("each defense other than the wall archer unlocks two ranks and replacements inherit the rank", () => {
  for (const [kind, spec] of Object.entries(DEFENSES)) {
    const run = camp();
    assert.equal(purchase(run,kind,"rank"), false);
    assert.ok(purchase(run,kind));
    const unit = run.defenses[0];
    if (!spec.upgrades) {
      assert.equal(purchase(run,kind,"rank"),false);
      continue;
    }
    const oldCoins = run.coins, first = defenseUpgradeCost(run,kind);
    if (unit.maxHp) unit.hp -= 1;
    assert.ok(purchase(run,kind,"rank"));
    assert.equal(run.coins,oldCoins-first);
    assert.equal(defenseRank(run,kind),2);
    assert.equal(unit.rank,2);
    if (unit.maxHp) assert.equal(unit.hp,unit.maxHp-1);
    assert.ok(purchase(run,kind,"rank"));
    assert.equal(defenseRank(run,kind),3);
    assert.equal(purchase(run,kind,"rank"),false);
    unit.hp = 0;
    assert.ok(purchase(run,kind));
    assert.equal(run.defenses.at(-1).rank,3);
    startWave(run);
    assert.equal(purchase(run,kind,"rank"), false);
  }
});

test("enchantments unlock once, switch in camp, and apply to all arrows in a volley", () => {
  const run = camp();
  for (const kind of Object.keys(ENCHANTMENTS)) assert.ok(purchase(run,kind,"enchant"));
  assert.ok(purchase(run,"archer"));
  const balance = run.coins;
  assert.ok(purchase(run,"plain","enchant"));
  assert.ok(purchase(run,"flame","enchant"));
  assert.equal(run.coins,balance);
  startWave(run);
  assert.equal(purchase(run,"frost","enchant"),false);
  assert.ok(drawBow(run));
  loose(run);
  assert.deepEqual(run.arrows.map(arrow=>arrow.element),["flame","flame"]);
  assert.equal(run.shots,1);
});
