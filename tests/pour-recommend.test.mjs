import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pour/versions/1.0.0/package/core.js";
import "../apps/cove/pour/versions/1.0.0/package/methods.js";
import "../apps/cove/pour/versions/1.0.0/package/flavors.js";
import "../apps/cove/pour/versions/1.0.0/package/palate.js";
import "../apps/cove/pour/versions/1.0.0/package/recommend.js";

const { presets, validate, scaleStages } = globalThis.PourCore;
const { recipes, observed, kasuya } = globalThis.PourMethods;
const { rank } = globalThis.PourRecommend;
const library = [...presets, ...recipes];
const tastes = ["balanced", "sweet", "bright", "floral", "rich", "clean"];
const bag = { id: "bag-1", name: "Spring lot", weight: 200 };
const ids = (rows) => rows.map(({ recipe }) => recipe.id);
const english = (row) => row.reasons.map(([en]) => en).join(" ");
const rated = (id, rating, overrides = {}) => ({
  ...library.find((r) => r.id === id),
  id: "saved-brew",
  bean: bag.name,
  beanId: bag.id,
  rating,
  ...overrides,
});

test("All taste, roast and process combinations return three distinct, ready-to-brew choices", () => {
  const seen = new Set();
  for (const roast of ["", "Light", "Medium light", "Medium", "Medium dark", "Dark"]) {
    for (const process of ["", "Washed", "Natural", "Honey", "Anaerobic", "Wet hulled"]) {
      for (const taste of tastes) {
        const sample = { ...bag, roast, process, origin: "Ethiopia", variety: "Gesha" };
        const result = rank(sample, taste);
        assert.equal(result.length, 3);
        assert.equal(new Set(ids(result)).size, 3);
        assert.deepEqual(result, rank(sample, taste));
        for (const { recipe, reasons } of result) {
          const source = library.find((r) => r.id === recipe.id);
          assert.ok(source);
          seen.add(source.id);
          assert.equal(recipe.bean, sample.name);
          assert.equal(recipe.beanId, sample.id);
          assert.equal(recipe.method, source.method);
          assert.notEqual(recipe.stages, source.stages);
          assert.notEqual(recipe.tags, source.tags);
          if (recipe.method !== "kasuya") {
            assert.deepEqual(recipe, { ...source, bean: sample.name, beanId: sample.id });
          }
          if (observed(recipe)) {
            assert.equal(recipe.water, null);
            assert.equal(recipe.target, source.target);
            assert.deepEqual(recipe.stages, []);
          } else {
            assert.equal(validate(recipe), "");
            assert.equal(recipe.stages.length, recipe.count);
          }
          assert.ok(reasons.length >= 2 && reasons.length <= 4);
          for (const [en, zh] of reasons) {
            assert.match(en, /[a-z]/i);
            assert.doesNotMatch(en, /\p{Script=Han}/u);
            assert.match(zh, /\p{Script=Han}/u);
            assert.ok(zh.length < 45);
            assert.doesNotMatch(en + zh, /null|undefined|NaN/);
          }
          assert.ok(reasons.map((r) => r[1]).join("").length < 95);
        }
      }
    }
  }
  assert.deepEqual(seen, new Set(library.map((r) => r.id)));
});

test("Recorded fields influence close choices without determining the taste goal", () => {
  const fallback = ids(rank(bag));
  for (const fields of [{ origin: "Guji" }, { variety: "SL28" }, { process: "Natural" }, { roast: "Dark" }]) {
    assert.notDeepEqual(ids(rank({ ...bag, ...fields })), fallback);
  }
  const gesha = { ...bag, origin: "Panama", roast: "Light", process: "Washed", variety: "Geisha" };
  const floral = rank(gesha, "floral")[0];
  assert.equal(floral.recipe.method, "du");
  for (const token of ["Panama", "Gesha", "washed", "light", "floral", "94"]) {
    assert.match(english(floral), new RegExp(token, "i"));
  }
  assert.equal(rank(gesha, "sweet")[0].recipe.balance, "sweet");
  assert.equal(rank(gesha, "balanced")[0].recipe.id, "classic-v60");
  assert.equal(rank({ ...bag, roast: "Dark" }, "rich")[0].recipe.method, "horiguchi");
  for (const taste of tastes) {
    assert.ok(!ids(rank(gesha, taste)).includes("horiguchi"));
    assert.doesNotMatch(english(rank({ origin: "Panama" }, taste)[0]), /Gesha|washed/i);
  }
});

test("English, Chinese and regional aliases agree, including mixed case and diacritics", () => {
  for (const [field, pairs] of Object.entries({
    origin: [
      ["Yirgacheffe", "\u53e4\u5409"],
      ["Kenya AA", "\u80af\u5c3c\u4e9a"],
      ["Nari\u00f1o", "\u54e5\u4f26\u6bd4\u4e9a"],
      ["Minas Gerais", "\u5df4\u897f"],
      ["Boquete", "\u5df4\u62ff\u9a6c"],
      ["Sumatra", "\u66fc\u7279\u5b81"],
      ["Pu\u2019er", "\u4e91\u5357"],
    ],
    variety: [
      ["Arabica", "\u963f\u62c9\u6bd4\u5361"],
      ["Canephora", "\u7f57\u5e03\u65af\u5854"],
      ["Typica", "\u94c1\u76ae\u5361"],
      ["Bourbon", "\u6ce2\u65c1"],
      ["Caturra", "\u5361\u675c\u62c9"],
      ["GEISHA", "\u7470\u590f"],
      ["SL-28", "SL 28"],
      ["T8667", "\u5361\u8482\u59c6"],
    ],
    roast: [
      ["Light roast", "\u6d45\u70d8"],
      ["Medium light", "\u4e2d\u6d45\u70d8"],
      ["Medium", "\u4e2d\u70d8"],
      ["Medium-dark", "\u4e2d\u6df1\u70d8"],
      ["French roast", "\u6df1\u70d8"],
    ],
    process: [
      ["Washed", "\u6c34\u6d17"],
      ["Natural", "\u65e5\u6652"],
      ["Honey", "\u871c\u5904\u7406"],
      ["Anaerobic", "\u538c\u6c27"],
      ["Giling Basah", "\u6e7f\u5228"],
    ],
  })) {
    for (const [a, b] of pairs) {
      const first = rank({ [field]: a });
      assert.deepEqual(first, rank({ [field]: b }), a);
      assert.notDeepEqual(first, rank({}), a);
    }
  }
});

test("Kasuya uses the existing split generator and roast temperatures without changing other plans", () => {
  for (const [roast, temperature] of [
    ["Light", 93],
    ["Medium", 88],
    ["Dark", 83],
  ]) {
    for (const taste of ["sweet", "bright"]) {
      const rows = rank({ ...bag, roast }, taste);
      const row = rows.find((r) => r.recipe.method === "kasuya");
      const expected = kasuya(300, taste, 2);
      assert.equal(row.recipe.temp, temperature);
      for (const key of Object.keys(expected)) assert.deepEqual(row.recipe[key], expected[key]);
      assert.ok(english(row).includes(expected.stages[0].water + " g"));
      assert.ok(english(row).includes(temperature + " \u00b0C"));
    }
  }
  assert.equal(rank(bag, "rich").find((r) => r.recipe.method === "kasuya").recipe.tail, 3);
  assert.equal(rank({ ...bag, roast: "Dark" }, "clean")[0].recipe.tail, 1);
});

test("Only valid rated brews for the selected bag count, with unlinked name fallback", () => {
  const baseline = rank(bag);
  const ignored = [
    null,
    { rating: 5, beanId: bag.id, name: "Gentle Wave" },
    rated("gentle-wave", 5, { beanId: "other" }),
    rated("gentle-wave", 5, { beanId: "", bean: "" }),
    rated("gentle-wave", 5, { water: null }),
    rated("gentle-wave", 5, { brewer: "V60" }),
    ...[0, null, -1, 6, 4.5, "5"].map((score) => rated("gentle-wave", score)),
  ];
  const elsewhere = rank(bag, "balanced", ignored);
  assert.deepEqual(ids(elsewhere), ids(baseline));
  assert.ok(elsewhere.every((row) => !english(row).includes("this bag")));
  assert.match(english(elsewhere.find((row) => row.recipe.id === "gentle-wave")), /2 cups.*5\/5/);
  const favorite = rated("gentle-wave", 5, { bean: "Previous name" });
  const older = rated("gentle-wave", 4, { beanId: "", bean: "  SPRING LOT  " });
  const history = [favorite, older, ...ignored];
  const result = rank(bag, "balanced", history);
  assert.equal(result[0].recipe.id, "gentle-wave");
  assert.match(english(result[0]), /4\.5\/5/);
  const replacement = rank({ ...bag, includeUnlinked: false }, "balanced", history);
  assert.match(english(replacement[0]), /5\/5/);
  assert.deepEqual(replacement, rank(bag, "balanced", [favorite]));
  assert.equal(result[0].recipe.rating, 0);
  assert.deepEqual(rank(bag, "balanced", history.toReversed()), result);
  assert.notEqual(rank(bag, "balanced", [rated("classic-v60", 1)])[0].recipe.id, "classic-v60");
  const named = rated("kasuya", 5, { name: "Custom split", ...kasuya(300, "sweet", 2) });
  const row = rank(bag, "sweet", [named])[0];
  assert.equal(row.recipe.method, "kasuya");
  assert.match(english(row), /5\/5/);
});

test("Incomplete input uses neutral defaults and cannot create a bag match", () => {
  const fallback = rank({});
  assert.equal(fallback[0].recipe.id, "classic-v60");
  assert.match(english(fallback[0]), /roast unknown/i);
  for (const taste of [undefined, null, "", "constructor", "__proto__", ["bright"]]) {
    assert.deepEqual(rank(null, taste, null), fallback);
  }
  const anonymous = rated("gentle-wave", 5, { bean: "", beanId: "" });
  assert.deepEqual(rank({ roast: null, origin: {}, process: [], variety: 123 }, "", [anonymous]), fallback);
  assert.deepEqual(rank({ origin: "Gesha", variety: "Panama", process: "Sumatra" }), fallback);
});

test("Editing a suggestion never mutates a bag, its history, presets or another result", () => {
  const sample = { ...bag, roast: "Medium", variety: "Bourbon", process: "Honey" };
  const history = [rated("kasuya", 5)];
  const initial = structuredClone({ library, sample, history });
  const first = rank(sample, "sweet", history);
  const second = rank(sample, "sweet", history);
  for (const { recipe, reasons } of first) {
    recipe.tags.push("Sweet");
    recipe.stages[0].water = 1;
    recipe.bean = "Edited";
    reasons[0][0] = "Edited";
  }
  assert.deepEqual(second, rank(sample, "sweet", history));
  assert.deepEqual({ library, sample, history }, initial);
});

test("Dose changes affect only the selected timed recipe and preserve its schedule and ranking", () => {
  const sample = { ...bag, origin: "Kenya", variety: "Caturra", process: "Honey" };
  const initial = structuredClone(library);
  const seen = new Set();
  for (const beans of [bag, sample]) {
    for (const taste of tastes) {
      const baseline = rank(beans, taste);
      for (const [index, { recipe: source }] of baseline.entries()) {
        if (observed(source) || source.method === "kasuya") continue;
        seen.add(source.id);
        const adjustment = Object.freeze({ id: source.id, dose: 12.5 });
        const result = rank(beans, taste, [], adjustment);
        assert.deepEqual(ids(result), ids(baseline));
        for (const [i, row] of result.entries()) {
          if (i !== index) assert.deepEqual(row, baseline[i]);
        }
        const { recipe } = result[index];
        const target = Math.round((source.water * 12.5) / source.dose);
        assert.equal(recipe.dose, 12.5);
        assert.equal(recipe.water, target);
        assert.deepEqual(recipe.stages, scaleStages(source.stages, target));
        assert.equal(recipe.duration, source.duration);
        assert.equal(validate(recipe), "");
      }
      assert.deepEqual(rank(beans, taste), baseline);
    }
  }
  assert.deepEqual(seen, new Set([...presets.map((r) => r.id), "du"]));
  assert.deepEqual(library, initial);
});

test("Dose scaling rounds half grams up and ignores invalid requests and out-of-range water", () => {
  const baseline = rank(bag);
  const adjust = (dose, id = "classic-v60") => rank(bag, "balanced", [], { id, dose });
  for (const dose of [undefined, null, NaN, Infinity, 0.9, 200.1, 15.01, "12", true, [12]]) {
    assert.deepEqual(adjust(dose), baseline);
  }
  for (const id of [null, "unknown", ["classic-v60"], "Classic V60", "du"]) {
    assert.deepEqual(adjust(12, id), baseline);
  }
  assert.deepEqual(rank(bag, "balanced", [], null), baseline);
  for (const [dose, water] of [
    [1, 15],
    [4.1, 62],
    [200, 3000],
  ]) {
    const { recipe } = adjust(dose)[0];
    assert.equal(recipe.dose, dose);
    assert.equal(recipe.water, water);
    assert.equal(validate(recipe), "");
  }
  assert.equal(adjust(187.5, "gentle-wave")[1].recipe.water, 3000);
  assert.deepEqual(adjust(187.6, "gentle-wave"), baseline);
  const beans = { ...bag, roast: "Dark" };
  const manual = rank(beans, "rich");
  assert.deepEqual(ids(manual), ["horiguchi", "kono", "matsuya"]);
  for (const id of ids(manual)) assert.deepEqual(rank(beans, "rich", [], { id, dose: 12 }), manual);
});

test("Scaled 4:6 splits follow taste, strength and roast, including odd early totals", () => {
  for (const [taste, balance, tail] of [
    ["sweet", "sweet", 2],
    ["bright", "bright", 2],
    ["rich", "even", 3],
    ["clean", "even", 1],
  ]) {
    const beans = taste === "clean" ? { ...bag, roast: "Dark" } : bag;
    const row = rank(beans, taste, [], { id: "kasuya", dose: 12.5 }).find((r) => r.recipe.id === "kasuya");
    const split = kasuya(188, balance, tail);
    assert.equal(row.recipe.dose, 12.5);
    assert.equal(row.recipe.temp, taste === "clean" ? 83 : 88);
    for (const key of Object.keys(split)) assert.deepEqual(row.recipe[key], split[key]);
    for (const text of row.reasons[0]) {
      for (const stage of split.stages.slice(0, 2)) assert.ok(text.includes(stage.water + " g"));
      assert.doesNotMatch(text, /60 g/);
      if (balance !== "even") assert.match(text, /38 g/);
    }
    assert.equal(validate(row.recipe), "");
  }
  const tiny = rank(bag, "sweet", [], { id: "kasuya", dose: 1 })[0];
  assert.doesNotMatch(tiny.reasons[0].join(" "), /reduce|\u51cf/);
});

test("Both languages and the recipe description respect rounded pours and serving size", () => {
  const beans = { ...bag, origin: "Kenya", variety: "Caturra", process: "Honey" };
  const choice = (taste, id, dose) => rank(beans, taste, [], { id, dose }).find((r) => r.recipe.id === id);
  const text = (row) => [...row.reasons[0], row.recipe.description].join(" ");
  const five = choice("rich", "five-pour", 12);
  for (const reason of five.reasons[0]) assert.match(reason, /36 g/);
  const rounded = choice("rich", "five-pour", 12.5);
  for (const reason of rounded.reasons[0]) assert.match(reason, /38.*37/);
  assert.doesNotMatch(text(rounded), /60 g|equal|\u5404\u6ce8/);
  assert.doesNotMatch(text(choice("balanced", "gentle-wave", 13.5)), /equal|\u7b49\u91cf/);
  assert.doesNotMatch(text(choice("clean", "slow-sunday", 12)), /two|\u53cc\u4eba/);
});

test("A multi-origin blend has no single-country rank, label or similarity bonus", () => {
  const neutral = { ...bag, roast: "Medium" };
  const kenya = { ...neutral, origin: "Kenya" };
  assert.deepEqual(rank({ ...neutral, origin: "Nyeri, Kenya" }), rank(kenya));
  for (const origin of ["Brazil + Kenya", "\u4e91\u5357\u62fc\u5df4\u897f", "Guji and Okinawa"]) {
    const blend = { ...neutral, origin };
    for (const taste of tastes) assert.deepEqual(rank(blend, taste), rank(neutral, taste));
    for (const [source, target] of [
      [blend, kenya],
      [kenya, blend],
    ]) {
      const other = { ...source, id: "other", name: "Other lot" };
      const brew = rated("classic-v60", 5, { bean: other.name, beanId: other.id });
      const info = PourPalate.learn([brew], [other, target]);
      assert.deepEqual(PourRecommend.suggest(target, "balanced", info), rank(target));
    }
  }
});

test("Ranking uses the current bag's explicit claims for earlier logs", () => {
  const old = rated("classic-v60", 2, { beanId: "", tags: ["Sour"] });
  const renamed = { ...bag, name: "Winter", claims: [{ id: old.id, bean: old.bean }] };
  const temp = (b) => rank(b, "balanced", [old]).find((r) => r.recipe.id === "classic-v60").recipe.temp;
  assert.equal(temp(renamed), 93);
  assert.equal(temp({ ...bag, claims: [] }), 92);
});
