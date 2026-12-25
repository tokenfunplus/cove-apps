import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const read = (file) =>
  readFileSync(new URL("../apps/cove/pour/versions/1.0.0/package/" + file, import.meta.url), "utf8");
function load() {
  const env = {
    document: { documentElement: { lang: "en", dataset: {} }, addEventListener() {} },
    TextEncoder,
    location: { protocol: "https:" },
  };
  env.window = env;
  for (const module of [
    "core",
    "store",
    "methods",
    "flavors",
    "palate",
    "recommend",
    "ui",
    "guide-data",
    "beans",
    "atelier",
    "records",
    "insights",
    "atlas",
    "barista",
    "session",
  ])
    runInNewContext(read(module + ".js"), env);
  const { PourAtelier: p, PourCore: core } = env;
  return { env, p, core, r: core.presets[0] };
}
test("the same schema is used by phone startup and the desktop on an upgrade", async () => {
  const startup = JSON.parse(read("cove-startup.json"));
  for (const phone of [true, false]) {
    const env = { TextEncoder, location: { protocol: "https:" } };
    let migrations;
    env.window = {
      cove: {
        ui: { getContext: () => ({ phone }) },
        actions: { register() {} },
        sql: { migrate: async (rows) => (migrations = rows) },
      },
    };
    runInNewContext(read("store.js"), env);
    await env.window.PourStore.init();
    const normalize = (steps) => steps.map((step) => step.map((x) => ({ params: [], ...x })));
    assert.equal(JSON.stringify(normalize(migrations)), JSON.stringify(normalize(startup.steps)));
  }
});
test("a scaled V60 announces cumulative targets at the correct boundaries", () => {
  const { p, r } = load();
  const scaled = p.scale(r, 30, 450);
  assert.equal(p.frame(scaled, 0).total, 60);
  assert.equal(p.frame(scaled, 25).remaining, 5);
  assert.equal(p.frame(scaled, 30).total, 250);
  assert.equal(p.frame(scaled, 70).total, 450);
  assert.equal(p.frame(scaled, 135).target, 450);
  assert.equal(r.water, 225);
  assert.throws(() => p.scale(r, 300, 4500));
  assert.equal(p.remaining({ ms: 2400, since: 5000 }, 9000), 6);
  assert.equal(p.remaining({ ms: 2400, since: null }, 9000), 2);
});
test("voice is opt-in and uses the host device capability and scaled recipe", async () => {
  const { p, env, r } = load(),
    spoken = [];
  const clock = {};
  env.cove = {
    ui: { getContext: () => ({ speechAutoplay: true }) },
    supports: () => true,
    speech: {
      speak: async (v) => {
        spoken.push(v);
        return { started: true };
      },
      stop: async () => {},
      setAutoplay: async ({ enabled }) => ({ enabled }),
    },
  };
  p.current = () => p.scale(r, 30, 450);
  p.clock = () => clock;
  p.elapsed = () => 30;
  p.$ = () => null;
  await p.cue("quiet");
  assert.equal(spoken.length, 0);
  await p.actions.speak();
  assert.equal(spoken[0].text, "Pour to 250 grams");
  assert.ok(spoken[0].autoplay);
  env.document.documentElement.lang = "zh-CN";
  assert.match(p.instruction(), /250/);
  await p.actions.speak();
  await p.cue("quiet");
  assert.equal(spoken.length, 1);
});
test("voice input understands Chinese numerals, gram weights and spoken units", () => {
  const { p, core } = load();
  const result = core.parseNote(
    p.dictation("\u5341\u516d\u514b\u8c46\u5b50\uff0c\u4e5d\u5341\u4e09\u5ea6\uff0c\u5206\u4e09\u6bb5"),
  );
  assert.equal(result.error, "");
  assert.equal(result.recipe.dose, 16);
  assert.equal(result.recipe.temp, 93);
  assert.equal(result.recipe.count, 3);
  assert.equal(core.parseNote(p.dictation("95 degrees Celsius four pours")).recipe.count, 4);
});
test("bag label text produces reviewable values", () => {
  const { p } = load();
  const label = p.parseBag(
    "Name: Hills\nOrigin: Brazil\nVariety: Bourbon\nNatural\nMedium light\nRoasted on 2025-7-4\n250 g",
  );
  assert.equal(label.origin, "Brazil");
  assert.equal(label.name, "Hills");
  assert.equal(label.variety, "Bourbon");
  assert.equal(label.roast, "Medium light");
  assert.equal(label.roastDate, "2025-07-04");
  assert.equal(label.weight, "250");
  assert.ok(!p.photoOK("data:image/svg+xml,unsafe"));
});
test("trials lock control variables and keep valid splits", () => {
  const { p, r, env, core } = load();
  const v = p.variant(r, "temp", 94);
  assert.equal(v.water, r.water);
  assert.equal(v.grind, r.grind);
  const water = p.variant(r, "water", 245);
  assert.equal(core.validate(water), "");
  assert.equal(
    water.stages.reduce((a, s) => a + s.water, 0),
    245,
  );
  assert.throws(() => p.checkTrial({ ...v, trial: { spec: "wrong" } }));
  const plan = env.PourMethods.recipes.find((x) => x.method === "kasuya");
  const big = p.scale(plan, 40, 600);
  assert.equal(big.stages[0].water + big.stages[1].water, 240);
  assert.throws(() =>
    p.variant(
      env.PourMethods.recipes.find((x) => x.method === "kono"),
      "temp",
      90,
    ),
  );
});
test("reports separate currencies, count local dates and leave unpriced cups out of cost", () => {
  const { p, r } = load();
  const cups = [null, "USD", "CNY", "USD"].map((currency, i) => ({
    ...r,
    date: new Date(2025, 9, 1 + i, 10).toISOString(),
    originSnapshot: "Brazil",
    tags: ["Berry"],
    rating: 4,
    cost: currency ? { currency, perGram: 0.1 } : null,
  }));
  const result = p.report("2025-10", cups, []);
  assert.equal(result.count, 4);
  assert.equal(result.grams, 60);
  assert.equal(result.cost, "USD 1.50 (2) / CNY 1.50 (1)");
  assert.equal(result.tags[0][1], 4);
  assert.equal(result.fav[0], "Brazil");
  assert.equal(p.report("2025-09", cups, []).count, 0);
});
test("grind adjustments require the user's configured direction", () => {
  const { p, r } = load();
  p.settings = {};
  p.recipeCopy = (x) => ({ ...x });
  const last = { ...r, next: "one click finer", grind: "18" };
  assert.equal(p.nextChange(last), undefined);
  p.settings.gear = { direction: 1 };
  assert.equal(p.nextChange(last).grind, "17");
  p.settings.gear.direction = -1;
  assert.equal(p.nextChange(last).grind, "19");
});
test("taste adjustment preserves all other parameters", () => {
  const { p, r } = load();
  const adjusted = p.tune(r, "too bitter").recipe;
  assert.equal(adjusted.temp, r.temp - 1);
  assert.equal(JSON.stringify({ ...adjusted, temp: r.temp }), JSON.stringify(r));
  assert.equal(p.tune({ ...r, temp: 100 }, "too sour"), undefined);
});
