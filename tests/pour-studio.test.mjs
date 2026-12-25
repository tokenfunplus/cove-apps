import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";
const directory = new URL("../apps/cove/pour/versions/1.0.2/package/", import.meta.url);
const read = (file) => readFileSync(new URL(file, directory), "utf8");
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
    "japanese",
    "ui",
    "guide-data",
    "fieldbook",
    "guide",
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

test("the trilingual field guide has unique links, reading exercises and all original bag matches", () => {
  const { env } = load();
  const cards = env.PourGuideData;
  const ids = new Set(cards.map((x) => x.id));
  assert.equal(ids.size, cards.length);
  assert.equal(cards.length, 85);
  assert.equal(new Set(cards.map((x) => x.group)).size, 11);
  for (const item of cards) {
    for (const key of ["title", "summary", "tip"]) {
      assert.equal(item[key].length, 3, item.id);
      assert.ok(
        item[key].every((text) => text.trim()),
        item.id,
      );
    }
    assert.ok(ids.has(item.relation) && item.relation !== item.id, item.id);
    assert.ok(["map", "lab", "ratio", "lesson", "shape"].includes(item.tool));
    assert.ok(item.aliases.trim());
    assert.ok(
      item.source[0] &&
        new URL(item.source[1]).protocol === "https:" &&
        !item.source[1].includes("undefined"),
    );
  }
  for (const entry of cards.filter((c) => c.group === "origins")) {
    for (const name of entry.title)
      assert.equal(env.PourGuide.matches({ origin: name })[0]?.id, entry.id, name);
  }
  for (const origin of ["unknown", "Kenya / Japan", "Brazil + Kenya", "Rwanda + Peru"])
    assert.equal(env.PourGuide.matches({ origin }).length, 0, origin);
});
test("Japanese inputs share the recipe and bag data model", () => {
  const { p, core, env } = load();
  env.document.documentElement.lang = "ja-JP";
  const note = p.dictation(
    "\u8c46\u5341\u516d\u30b0\u30e9\u30e0 \u304a\u6e6f240g \u6e6f\u6e2993\u5ea6 \u4e09\u6295 \u4e8c\u5206\u4e94\u79d2",
  );
  const { recipe, error } = core.parseNote(note);
  assert.ok(!error);
  assert.equal(recipe.dose, 16);
  assert.equal(recipe.water, 240);
  assert.equal(recipe.temp, 93);
  assert.equal(recipe.count, 3);
  assert.equal(recipe.duration, 125);
  const bag = p.parseBag(
    "Example\n\u54c1\u7a2e\uff1a\u30b2\u30a4\u30b7\u30e3\n\u7523\u5730\uff1a\u30d1\u30ca\u30de\n\u6d45\u714e\u308a\n\u30ca\u30c1\u30e5\u30e9\u30eb\n\u7119\u714e\u65e5 2025/12/01",
  );
  assert.equal(bag.roast, "Light");
  assert.equal(bag.process, "Natural");
  assert.equal(bag.roastDate, "2025-12-01");
  assert.equal(env.PourRecommend.originScene(bag.origin), "panama");
  assert.deepEqual(
    Array.from(env.PourGuide.matches(bag), (x) => x.id),
    ["gesha", "panama", "natural", "light-roast"],
  );
  assert.equal(env.PourUI.t("en", "zh"), "ja");
  assert.equal(env.PourUI.label("Pour 2"), "2\u6295\u76ee");
  assert.equal(env.PourUI.t(false, true), false);
  for (const row of env.PourRecommend.suggest(bag, "sweet", env.PourPalate.learn([]))) {
    assert.ok(row.reasons.every((x) => x[2] && !x[2].includes("undefined")));
  }
});
test("managed narration waits for approval, uses the scaled grams, and never silently falls back", async () => {
  for (const lang of ["zh", "en", "ja"]) {
    const { env, p, r } = load(),
      calls = [],
      notes = [];
    const context = { speechNarrationAvailable: true, speechAutoplay: false };
    env.document.documentElement.lang = lang;
    let approve = false,
      accept = true;
    env.cove = {
      ui: { getContext: () => context },
      supports: () => true,
      speech: {
        speak: async () => {
          calls.push("device");
          return { started: true };
        },
        read: async (value) => {
          calls.push(value);
          return { accepted: accept };
        },
        stop: async () => {},
        setAutoplay: async ({ enabled }) => ({ enabled: (context.speechAutoplay = enabled && approve) }),
      },
    };
    const clock = {};
    p.clock = () => clock;
    p.current = () => p.scale(r, 30, 450);
    p.elapsed = () => 30;
    p.$ = () => null;
    p.notify = (m) => notes.push(m);
    await p.actions.speak();
    assert.equal(calls.length, 0);
    approve = true;
    await p.actions.speak();
    assert.equal(calls[0].language, lang);
    assert.match(calls[0].text, /250/);
    assert.equal(calls[0].controls, "app");
    assert.equal(calls[0].autoplay, true);
    accept = false;
    await p.cue("decline");
    await p.cue("ignore");
    assert.equal(calls.length, 2);
    assert.equal(notes.length, 1);
    assert.ok(!calls.includes("device"));
  }
});
test("hosts without autoplay can read a single step with a matching voice role", async () => {
  const { env, p, r } = load(),
    calls = [];
  env.cove = {
    ui: {
      getContext: () => ({
        speechNarrationAvailable: true,
        speechRoles: [{ id: "guide", model: "test", voice: "test", languages: ["en"] }],
      }),
    },
    supports: (k) => k === "speech.read",
    speech: {
      read: async (v) => {
        calls.push(v);
        return { accepted: true };
      },
    },
  };
  const clock = {};
  p.clock = () => clock;
  p.current = () => r;
  p.elapsed = () => 0;
  p.$ = () => null;
  p.settings = { voice_en: "role:guide" };
  await p.actions.speak();
  await p.cue("ignore");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].role, "guide");
  assert.ok(!("autoplay" in calls[0]));
});

test("Pour keeps the full and inline views free of browser-provided widgets", () => {
  const forbidden = "select|option|optgroup|datalist|dialog|details|summary|progress|meter";
  const widgets = new RegExp(`<(?:${forbidden})\\b|createElement\\(\\s*["'](?:${forbidden})["']`, "i");
  for (const file of readdirSync(directory).filter((f) => /\.(html|js)$/.test(f))) {
    const src = read(file);
    // Report just the component and file. Some templates span multiple lines.
    const check = (pattern) =>
      assert.equal(src.match(pattern)?.[0], undefined, file + " contains a browser widget");
    check(widgets);
    check(/\b(?:alert|prompt|confirm|showPicker|showModal|reportValidity)\s*\(/);
    check(
      /\btype\s*=\s*["'](?:date|datetime-local|time|number|search|checkbox|radio|range|color|month|week|submit|reset)["']/i,
    );
    check(/\stitle\s*=\s*["'][^"']+["']\s*>/i);
    for (const [tag] of src.matchAll(/<input\b[^>]+>/gi)) {
      if (tag.includes('type="file"')) assert.match(tag, /\bhidden\b/);
    }
  }
  assert.match(read("index.html"), /src="controls.js"/);
  assert.match(read("index.html"), /href="controls.css"/);
});
