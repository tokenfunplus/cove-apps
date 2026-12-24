import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pour/versions/0.4.2/package/core.js";
import "../apps/cove/pour/versions/0.4.2/package/methods.js";
import "../apps/cove/pour/versions/0.4.2/package/guide-data.js";

const { brewers, parseNote, presets, validate } = globalThis.PourCore;
const { recipes, profile, observed, at, kasuya, translations } = globalThis.PourMethods;
const guide = globalThis.PourGuideData;
const methods = Object.fromEntries(recipes.map((r) => [r.method, r]));
const amounts = (plan) => plan.stages.map((stage) => stage.water);
const starts = (plan) => plan.stages.map((stage) => stage.at);

function bilingual(pair, label) {
  assert.ok(Array.isArray(pair) && pair.length === 2, label);
  assert.match(pair[0], /[a-z]/i, label);
  assert.doesNotMatch(pair[0], /\p{Script=Han}/u, label);
  // The cultivar code is the same in both languages.
  if (pair[0] === "SL28") assert.equal(pair[1], "SL28");
  else assert.match(pair[1], /\p{Script=Han}/u, label);
}

function sourceLink(source) {
  assert.ok(Array.isArray(source) && source.length === 2);
  assert.ok(source[0].trim());
  const url = new URL(source[1]);
  assert.equal(url.protocol, "https:");
  assert.ok(url.hostname.includes(".") && !url.username && !url.password);
}

test("Every method has an identifiable recipe, bilingual instructions and attributed sources", () => {
  const ids = [...presets, ...recipes].map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const recipe of recipes) {
    const p = profile(recipe);
    assert.ok(p, recipe.id);
    assert.equal(recipe.name, p.name[0]);
    assert.equal(recipe.description, p.summary[0]);
    assert.ok(brewers.includes(recipe.brewer));
    assert.ok(recipe.grind && recipe.dose > 0 && recipe.temp >= 40 && recipe.temp <= 100);
    for (const field of ["brewer", "dose", "temp", "grind"]) assert.equal(recipe[field], p[field]);
    for (const pair of [p.name, p.summary, p.note]) bilingual(pair, recipe.id);
    for (const [en, zh] of [p.name, p.summary]) assert.equal(translations[en], zh);
    assert.ok(p.sources.length > 0);
    p.sources.forEach(sourceLink);
    for (const [index, step] of (p.steps || []).entries()) {
      assert.equal(at(recipe, index), step);
      bilingual(step.slice(0, 2), recipe.id);
      bilingual(step.slice(2), recipe.id);
      assert.equal(translations[step[0]], step[1]);
    }
    assert.equal(at(recipe, p.steps?.length ?? 0), undefined);
    if (!observed(recipe)) {
      assert.equal(validate(recipe), "", recipe.name);
      assert.equal(recipe.count, recipe.stages.length);
      assert.ok(recipe.stages.at(-1).at < recipe.duration);
      assert.equal(recipe.target, undefined);
    }
  }
  for (const item of [...presets, { method: "constructor" }, { method: "__proto__" }]) {
    assert.equal(profile(item), null);
    assert.equal(observed(item), false);
  }
  assert.equal(translations["First pour"], "\u7b2c\u4e00\u6bb5");
  assert.equal(translations.Coarse, "\u7c97\u7814\u78e8");
  assert.equal(translations.Matsuya, "\u677e\u5c4b\u5f0f\u6ee4\u676f");
});

test("Server volume, pour count and manual cues remain distinct from timed water additions", () => {
  const examples = [
    ["kono", "KONO", 12, 90, 120, 1, null, 4],
    ["horiguchi", "V60", 20, 94, 150, null, 150, 3],
    ["matsuya", "Matsuya", 15, 90, 60, 2, null, 4],
  ];
  for (const [id, brewer, dose, temp, target, count, duration, cues] of examples) {
    const r = methods[id];
    assert.ok(observed(r));
    assert.deepEqual(
      [r.brewer, r.dose, r.temp, r.target, r.count, r.duration],
      [brewer, dose, temp, target, count, duration],
    );
    assert.equal(profile(r).steps.length, cues);
    assert.equal(r.water, null);
    assert.deepEqual(r.stages, []);
    assert.equal(validate({ ...r, water: 205, count: count ?? 8, duration: duration ?? 270 }), "");
  }
  assert.match(at(methods.matsuya, 1)[0], /3 min/);
  assert.match(at(methods.matsuya, 3)[0], /dilute/i);
});

test("Du's timed adaptation has four named pours and 30 seconds for the last drawdown", () => {
  const r = methods.du;
  assert.equal(observed(r), false);
  assert.deepEqual([r.brewer, r.dose, r.water, r.temp, r.duration], ["Origami", 16, 240, 94, 100]);
  assert.deepEqual(amounts(r), [60, 80, 50, 50]);
  assert.deepEqual(starts(r), [0, 20, 50, 70]);
  r.stages.forEach((stage, i) => assert.equal(stage.name, at(r, i)[0]));
});

test("Kasuya changes the first two pours for balance and the remaining pours for strength", () => {
  const r = methods.kasuya;
  assert.equal(observed(r), false);
  assert.deepEqual([r.brewer, r.dose, r.water, r.temp, r.grind], ["V60", 20, 300, 88, "Coarse"]);
  assert.deepEqual(r.stages, kasuya(300).stages);
  assert.deepEqual(amounts(r), [60, 60, 60, 60, 60]);
  assert.deepEqual(starts(r), [0, 45, 90, 130, 160]);
  assert.equal(r.duration, 210);
  assert.deepEqual(amounts(kasuya(300, "sweet", 1)), [50, 70, 180]);
  assert.deepEqual(starts(kasuya(300, "sweet", 1)), [0, 45, 90]);
  assert.deepEqual(amounts(kasuya(300, "bright", 2)), [70, 50, 90, 90]);
  assert.deepEqual(starts(kasuya(300, "bright", 2)), [0, 45, 90, 150]);
  assert.deepEqual(amounts(kasuya(227, "sweet", 3)), [38, 53, 45, 46, 45]);
  assert.deepEqual(amounts(kasuya(301, "bright", 2)), [70, 50, 91, 90]);
});

test("4:6 rounds to the nearest gram and conserves every supported water total", () => {
  for (let water = 10; water <= 3000; water++) {
    for (const balance of ["sweet", "even", "bright"]) {
      for (const tail of [1, 2, 3]) {
        const plan = kasuya(water, balance, tail);
        const [first, second, ...rest] = amounts(plan);
        assert.equal(plan.count, 2 + tail);
        assert.equal(rest.length, tail);
        assert.equal(first + second, Math.round((water * 2) / 5));
        assert.ok(Math.max(...rest) - Math.min(...rest) <= 1);
        assert.equal(first + second + rest.reduce((sum, n) => sum + n, 0), water);
        assert.equal(validate({ ...methods.kasuya, ...plan }), "");
      }
    }
  }
});

test("4:6 rejects impossible weights, invalid options and implicit numeric conversions", () => {
  for (const water of [undefined, null, -1, 0, 9, 10.5, 3001, "300", NaN, Infinity]) {
    assert.throws(() => kasuya(water), RangeError);
  }
  for (const balance of [null, "", "dark", "constructor", "__proto__", 1]) {
    assert.throws(() => kasuya(300, balance), RangeError);
  }
  for (const tail of [null, 0, 1.5, 4, "2", NaN]) {
    assert.throws(() => kasuya(300, "even", tail), RangeError);
  }
});

test("Quick notes accept KONO and Matsuya aliases and do not invent pour details", () => {
  for (const [alias, brewer] of [
    ["kono", "KONO"],
    ["\u6cb3\u91ce\u6ee4\u676f", "KONO"],
    ["\u540d\u95e8\u6ee4\u676f", "KONO"],
    ["Matsuya", "Matsuya"],
    ["\u677e\u5c4b", "Matsuya"],
    ["\u677e\u5c4b\u5f0f\u6ee4\u676f", "Matsuya"],
  ]) {
    const { recipe, error, matched } = parseNote(alias + " 15g 90C 210g \u4e24\u6bb5 3\u5206\u534a");
    assert.equal(error, "");
    assert.ok(matched.includes("brewer"));
    assert.deepEqual(
      [recipe.brewer, recipe.dose, recipe.water, recipe.temp, recipe.count, recipe.duration],
      [brewer, 15, 210, 90, 2, 210],
    );
    assert.deepEqual(recipe.stages, []);
  }
  assert.match(parseNote("KONO Matsuya").error, /brewer/);
});

test("The coffee guide has bilingual searchable entries and HTTPS sources in every group", () => {
  const groups = {
    species: ["Arabica", "Robusta", "Typica", "Bourbon", "Caturra", "Gesha", "SL28", "Catimor"],
    origins: ["Ethiopia", "Kenya", "Colombia", "Brazil", "Panama", "Indonesia", "Yunnan"],
    process: ["Washed", "Natural", "Honey", "Anaerobic", "Wet-hulled"],
    roast: ["Light roast", "Medium roast", "Dark roast"],
  };
  const names = new Set();
  for (const entry of guide) {
    assert.ok(Object.hasOwn(groups, entry.group));
    for (const pair of [entry.title, entry.summary, entry.tip]) bilingual(pair, entry.group);
    for (const [locale, title] of entry.title.entries()) {
      const key = [entry.group, locale, title].join("/");
      assert.ok(!names.has(key), key);
      names.add(key);
    }
    assert.ok(entry.aliases.trim());
    sourceLink(entry.source);
  }
  for (const [group, titles] of Object.entries(groups)) {
    for (const title of titles) assert.ok(names.has([group, 0, title].join("/")), title);
  }
  const aliases = (name) => guide.find((entry) => entry.title[0] === name).aliases;
  assert.match(aliases("Gesha"), /Geisha/);
  assert.match(aliases("Ethiopia"), /\u8036\u52a0\u96ea\u83f2/);
  assert.match(aliases("Wet-hulled"), /Giling Basah/);
});
