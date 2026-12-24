import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pour/versions/0.4.2/package/core.js";
import "../apps/cove/pour/versions/0.4.2/package/methods.js";
import "../apps/cove/pour/versions/0.4.2/package/flavors.js";
import "../apps/cove/pour/versions/0.4.2/package/palate.js";
import "../apps/cove/pour/versions/0.4.2/package/recommend.js";

const { learn } = globalThis.PourPalate;
const { suggest } = globalThis.PourRecommend;
const { presets, validate } = globalThis.PourCore;
const { recipes, kasuya } = globalThis.PourMethods;
const bag = { id: "a", name: "Hill", roast: "Medium", process: "Washed" };
const other = { id: "b", name: "Ridge", roast: "Medium", process: "Washed" };
const get = (id) => [...presets, ...recipes].find((p) => p.id === id);
const cup = (rating, extra = {}, id = "classic-v60") => ({
  ...get(id),
  id: "cup",
  date: "2026-10-01T09:00:00Z",
  rating,
  bean: bag.name,
  beanId: bag.id,
  ...extra,
});
const rows = (brews, taste = "balanced", beans = [bag, other], dose) =>
  suggest(bag, taste, learn(brews, beans), dose);
const pick = (result, id) => result.find((r) => r.recipe.id === id);
const words = (row) => row.reasons.map((p) => p[0]).join(" ");

test("Only valid opted-in ratings count and duplicate notes do not create extra tastes", () => {
  const x = { tags: ["Sweet", "Sweet", "Honey"], notes: "Sweet, very sweet!" };
  const journal = [cup(0, x), cup(5, { ...x, personal: false }), cup(4, { ...x, water: 0 }), null, cup(5, x)];
  assert.equal(learn(journal).count, 1);
  assert.equal(learn(journal).favorite, null);
  const full = learn([...journal, cup(4, { notes: "\u56de\u7518" }), cup(3, { tags: ["Bright"] })]);
  assert.equal(full.count, 3);
  assert.equal(full.high, 2);
  assert.equal(full.favorite, "sweet");
  assert.equal(full.tastes[0].high, 2);
  assert.equal(full.aromas[0].name, "Honey");
  assert.equal(full.dripper.name, "V60");
  assert.equal(learn(journal.slice(0, -1)).count, 0);
});

test("High-rated ties, mixed ratings and negative tags do not imply a favorite", () => {
  const signal = { tags: ["Rich", "Floral", "Sour"] };
  const entries = [cup(5, signal), cup(5, signal)];
  assert.equal(learn(entries).favorite, null);
  assert.equal(learn([...entries, cup(2, { tags: ["Floral", "Bitter"] })]).favorite, "rich");
  const low = learn([cup(1, signal), cup(2, signal)]);
  assert.deepEqual(low.tastes, []);
  assert.equal(low.issues[0].name, "sour");
  assert.equal(low.issues[0].count, 2);
  assert.equal(learn([cup(4, signal), cup(4, signal), cup(1, signal)]).favorite, null);
});

test("A shared roast plus a shared attribute transfers a method preference but not water temperature", () => {
  const target = { ...bag, roast: "Light" };
  const nearbyRows = (brews, roast = "Light") =>
    suggest(target, "balanced", learn(brews, [target, { ...other, roast }]));
  const brewed = [1, 2, 3].map((n) =>
    cup(4, { id: String(n), temp: 91, bean: other.name, beanId: other.id }, "gentle-wave"),
  );
  const baseline = nearbyRows([]);
  assert.equal(baseline[0].recipe.id, "classic-v60");
  const nearby = nearbyRows(brewed);
  assert.equal(nearby[0].recipe.id, "gentle-wave");
  assert.match(words(nearby[0]), /similar beans/);
  assert.equal(nearby[0].recipe.temp, get("gentle-wave").temp);
  const different = nearbyRows(brewed, "Dark");
  assert.equal(different[0].recipe.id, "classic-v60");
  assert.doesNotMatch(words(pick(different, "gentle-wave")), /similar beans/);
  const exact = nearbyRows([...brewed, cup(2, {}, "gentle-wave")]);
  assert.doesNotMatch(exact.map(words).join(" "), /similar beans/);
  assert.equal(exact[0].recipe.id, "classic-v60");
});

test("Manual taste and split choices remain distinct, while repeated successful 4:6 strength can be learned", () => {
  const sweet = { ...kasuya(300, "sweet", 3), temp: 89, tags: ["Sweet"] };
  const first = cup(5, sweet, "kasuya"),
    second = cup(4, sweet, "kasuya");
  assert.equal(rows([first], "sweet")[0].recipe.tail, 2);
  const scaled = rows([first, second], "sweet", [bag], { id: "kasuya", dose: 15 })[0];
  assert.equal(scaled.recipe.temp, 89);
  assert.deepEqual(scaled.recipe.stages, kasuya(225, "sweet", 3).stages);
  assert.match(words(scaled), /5-pour split/);
  assert.equal(validate(scaled.recipe), "");
  const acid = pick(rows([first, second], "bright"), "kasuya");
  assert.equal(acid.recipe.balance, "bright");
  assert.equal(acid.recipe.tail, 2);
  assert.doesNotMatch(words(acid), /4\.5\/5/);
  assert.equal(learn([first, second]).favorite, "sweet");
  assert.equal(rows([], "sweet")[0].recipe.tail, 2);
});

test("Temperature changes are bounded, specific to a bag and avoid conflicting feedback", () => {
  const plan = (brews) => pick(rows(brews), "classic-v60").recipe;
  const high = cup(5, { temp: 91 });
  assert.equal(plan([high]).temp, 92);
  assert.equal(plan([high, cup(4, { temp: 91 })]).temp, 91);
  assert.equal(plan([high, cup(4, { temp: 92 })]).temp, 92);
  assert.equal(plan([cup(4, { temp: 75 }), cup(5, { temp: 75 })]).temp, 92);
  assert.equal(plan([cup(2, { tags: ["Dry"] })]).temp, 91);
  assert.equal(plan([cup(2, { notes: "Too acidic" })]).temp, 93);
  assert.equal(plan([cup(2, { tags: ["Sour", "Bitter"] })]).temp, 92);
  assert.equal(plan([cup(1, { tags: ["Dry"], personal: false })]).temp, 92);
  assert.equal(plan([cup(2, { tags: ["Dry"], stages: [] })]).temp, 92);
  const later = cup(5, { date: "2026-11-02T00:00:00Z" });
  const early = cup(2, { notes: "Bitter" });
  assert.equal(plan([early, later]).temp, 92);
  assert.deepEqual(rows([later, early]), rows([early, later]));
  assert.equal(get("classic-v60").temp, 92);
});

test("Manual and count-only logs contribute without inventing pour schedules", () => {
  const manual = cup(5, { water: 96, duration: 245, temp: 89, yieldMl: 59, bypassMl: 60 }, "matsuya");
  const result = pick(rows([manual, { ...manual, id: "two" }], "rich"), "matsuya");
  assert.equal(result.recipe.temp, get("matsuya").temp);
  assert.equal(result.recipe.water, null);
  assert.deepEqual(result.recipe.stages, []);
  assert.equal(result.recipe.bypassMl, undefined);
  const quick = cup(4, { tags: ["Sweet"], stages: [], name: "Morning" });
  const evidence = learn([quick, quick]);
  assert.equal(evidence.favorite, "sweet");
  assert.equal(evidence.entries[0].plan, null);
  assert.match(words(pick(rows([quick, quick]), "classic-v60")), /2 V60 brews/);
});

test("Exclusion, rating edits and removal are reversible and never change the source data", () => {
  const journal = [cup(5, { tags: ["Clean"] }), cup(4, { tags: ["Clean"] })];
  const copy = structuredClone({ journal, bag, presets, recipes });
  const before = rows(journal);
  assert.deepEqual(rows(journal.map((r) => ({ ...r, personal: false }))), rows([]));
  assert.equal(learn(journal.slice(1)).favorite, null);
  assert.equal(learn(journal.map((r) => ({ ...r, rating: 0 }))).count, 0);
  assert.deepEqual(rows(journal), before);
  assert.deepEqual({ journal, bag, presets, recipes }, copy);
});

test("Weak sweetness and negated defects do not change the target flavor or temperature", () => {
  assert.equal(
    learn([
      cup(5, { notes: "\u751c\u611f\u8fd8\u4e0d\u591f" }),
      cup(5, { notes: "\u751c\u5ea6\u6709\u70b9\u4e0d\u8db3" }),
    ]).favorite,
    null,
  );
  for (const notes of ["\u4e0d\u662f\u5f88\u9178", "\u5e76\u4e0d\u662f\u5f88\u82e6"]) {
    const result = pick(rows([cup(2, { notes })]), "classic-v60");
    assert.equal(result.recipe.temp, 92);
  }
});

test("Only the original timing and scaled water distribution identify a timed plan", () => {
  const classic = get("classic-v60");
  const custom = [
    classic.stages.map((s) => ({ ...s, water: 75 })),
    classic.stages.map((s, i) => ({ ...s, at: i === 2 ? 82 : s.at })),
  ];
  for (const stages of custom) {
    const brew = cup(2, { stages, tags: ["Sour"] });
    assert.equal(validate(brew), "");
    assert.equal(learn([brew]).entries[0].plan, null);
    const result = pick(rows([brew]), classic.id);
    assert.equal(result.recipe.temp, 92);
    assert.doesNotMatch(words(result), /this method/);
  }
  const scaled = cup(2, {
    dose: 12.5,
    water: 188,
    stages: PourCore.scaleStages(classic.stages, 188),
    tags: ["Sour"],
  });
  assert.equal(pick(rows([scaled]), classic.id).recipe.temp, 93);
  const variant = cup(5, kasuya(225, "sweet", 2), "kasuya");
  assert.equal(learn([variant]).entries[0].plan, "kasuya");
  for (const tail of [1, 3, 4]) {
    assert.equal(learn([{ ...variant, tail }]).entries[0].plan, null);
  }
});

test("A renamed bag keeps its claimed cups and a replacement cannot borrow them", () => {
  const old = cup(2, { beanId: "", tags: ["Sour"] });
  const renamed = { ...bag, name: "Winter", claims: [{ id: old.id, bean: old.bean }] };
  const replacement = { ...bag, id: "new", claims: [] };
  const info = learn([old], [renamed, replacement]);
  assert.equal(info.entries[0].bag, renamed);
  const temp = (bag, profile) => pick(suggest(bag, "balanced", profile), "classic-v60").recipe.temp;
  assert.equal(temp(renamed, info), 93);
  assert.equal(temp(replacement, info), 92);
  assert.equal(temp(replacement, learn([old], [replacement])), 92);
  assert.equal(temp(replacement, learn([old])), 92);
  assert.equal(temp(bag, learn([old])), 93);
});
