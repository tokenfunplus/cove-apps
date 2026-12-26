import test from "node:test";
import assert from "node:assert/strict";
import {
  recipes,
  recommend,
  groceries,
  matchesPreferences,
  estimate,
  ingredientKeys,
} from "../apps/cove/sizzle/versions/0.1.12/package/core.js";
import {
  readIntent,
  plannerPantry,
  proposeMenu,
} from "../apps/cove/sizzle/versions/0.1.12/package/planner-intent.js";
import { mealNotes, rankPicks, tasteFor } from "../apps/cove/sizzle/versions/0.1.12/package/picks.js";
import {
  consumeStock,
  inventoryAfterEdit,
  preferences,
} from "../apps/cove/sizzle/versions/0.1.12/package/stock.js";
import { prop } from "../apps/cove/sizzle/versions/0.1.12/package/photo.js";
import { mealContext } from "../apps/cove/sizzle/versions/0.1.12/package/sharing.js";
const dish = (id) => recipes.find((d) => d.id === id);
const food = (key, qty, unit = "pc", first = false) => ({ key, qty, unit, ...(first ? { first } : {}) });
const request = (s, home = {}) => readIntent(s, { catalog: recipes, home });

test("the bilingual library covers the pantry and a variety of courses", () => {
  assert.ok(recipes.length >= 128);
  for (const key of ingredientKeys) assert.ok(prop(key), key);
  for (const category of ["main", "side", "staple", "soup"])
    assert.ok(recipes.filter((d) => d.category === category).length >= 15);
});
test("a saved amount survives a use-first request, edits and a partial dinner", () => {
  const current = [food("cabbage", 0.5)];
  const marked = plannerPantry(current, request("Use up the cabbage first").pantry, "update");
  assert.deepEqual(marked, [food("cabbage", 0.5, "pc", true)]);
  const edited = inventoryAfterEdit({ pantry: marked }, 0, { ...marked[0], qty: 1 });
  assert.equal(edited[0].first, true);
  const next = consumeStock(marked, [dish("cabbage-cake")], 2);
  assert.deepEqual(next, [food("cabbage", 0.25, "pc", true)]);
  assert.deepEqual(consumeStock(next, [dish("cabbage-cake")], 2), []);
  assert.equal(current[0].first, undefined);
});
test("leftover quantities select a single complete dish and never silently convert bowls", () => {
  const text =
    "\u5269\u534a\u68f5\u5305\u83dc\uff0c2\u4e2a\u9e21\u86cb\uff0c\u534a\u6839\u80e1\u841d\u535c\uff0c\u5148\u7528\u6389\u5305\u83dc\uff0c\u4e0d\u4e70\u83dc";
  const p = request(text);
  assert.deepEqual(recommend(p), ["cabbage-cake"]);
  const intent = request("300 g leftover rice and two eggs. Use up the rice first.");
  assert.deepEqual(intent.pantry, [food("rice", 300, "g", true), food("egg", 2)]);
  assert.deepEqual(recommend({ ...intent, mode: "pantry" }), ["fried-rice"]);
  const stock = [food("rice", 1, "bowl", true), food("egg", 2)];
  const rows = groceries([dish("fried-rice")], 2, stock);
  assert.equal(rows.find((row) => row.key === "rice").verify, true);
  assert(!recommend({ mode: "pantry", pantry: stock }).includes("fried-rice"));
  assert.match(mealNotes(rows, stock, [], () => ({}), "en")[0], /Not counted/);
});
test("priority wins over a favorite but never overrides stock, exclusions or time", () => {
  const pantry = [food("tofu", 200, "g", true), food("egg", 2), food("rice", 300, "g")];
  const options = { pantry, mode: "pantry", count: 1, favorites: ["fried-rice"], limit: 12 };
  assert.deepEqual(recommend(options), ["tofu-eggs"]);
  assert.deepEqual(recommend({ ...options, avoid: "tofu" }), ["fried-rice"]);
  assert.ok(estimate(recommend({ ...options, limit: 7 }).map(dish)) <= 7);
  assert(!recommend({ ...options, style: "vegan" }).includes("tofu-eggs"));
  const brief = request("I have 300 g of rice and 2 eggs, use up rice first, one dish");
  const snapshot = mealContext({
    dishes: [dish("fried-rice")],
    servings: 2,
    lang: "en",
    pantry: brief.pantry,
    flavors: ["garlic"],
  });
  assert.doesNotMatch(JSON.stringify(snapshot), /"first"|flavors|preference|history/);
});
test("same stock gives a different recommendation by flavor, with explicit avoid rules taking precedence", () => {
  const opts = { count: 1, mode: "pantry", pantry: [food("cucumber", 1), food("garlic", 2, "clove")] };
  assert.deepEqual(recommend({ ...opts, flavors: ["garlic"] }), ["cucumber"]);
  assert.deepEqual(recommend({ ...opts, flavors: ["tangy"] }), ["ribbons"]);
  assert.deepEqual(recommend({ ...opts, flavors: ["garlic"], avoid: "garlic", locked: ["cucumber"] }), [
    "ribbons",
  ]);
  const local = request("I like garlic. One dish.");
  assert.equal(local.pantry, undefined);
  assert.deepEqual(local.flavors, ["garlic"]);
  const home = { flavors: ["tangy"] };
  const proposal = proposeMenu({
    home,
    parsed: local,
    draft: { ...opts, servings: 2 },
    catalog: recipes,
    pantry: opts.pantry,
    pins: [],
  });
  assert.deepEqual(proposal.patch.ids, ["cucumber"]);
  assert.equal(proposal.patch.flavors, undefined);
});
test("negations, food on hand and preferred flavors stay distinct", () => {
  for (const text of [
    "I don't like garlic",
    "I do not like garlic",
    "I don\u2019t like garlic",
    "\u4e0d\u7231\u849c\u9999",
  ]) {
    const brief = request(text);
    assert.equal(brief.avoid, "garlic");
    assert.equal(brief.flavors, undefined);
    assert.equal(brief.pantry, undefined);
  }
  const positive = request("\u559c\u6b22\u5403\u849c");
  assert.deepEqual(positive.flavors, ["garlic"]);
  assert.equal(positive.pantry, undefined);
  for (const text of [
    "I don\u2019t like spicy food",
    "I dislike spicy food",
    "\u6211\u4e0d\u5403\u8fa3\uff0c\u53ea\u5403\u7d20",
  ]) {
    const brief = request(text);
    assert.equal(brief.avoid, "chili");
    assert.equal(brief.uncertain, undefined);
    assert.equal(brief.flavors, undefined);
  }
  assert.equal(request("\u7528\u6389\u534a\u68f5\u5305\u83dc").pantry[0].first, true);
});
test("related favorites and ratings influence unseen recipes and learning can be disabled", () => {
  const catalog = ["ribbons", "garlic-spinach", "cucumber"].map(dish);
  const history = [{ ids: ["garlic-spinach"], rating: 5 }];
  const input = { catalog, preference: preferences(history), count: 1, exclude: ["garlic-spinach"] };
  assert.deepEqual(recommend(input), ["cucumber"]);
  assert.deepEqual(recommend({ ...input, learn: false }), ["ribbons"]);
  const profile = tasteFor(catalog, { favorites: ["garlic-spinach"] });
  assert(profile(dish("cucumber")).learned > 0);
  assert.equal(
    tasteFor(catalog, { favorites: ["garlic-spinach"], learn: false })(dish("cucumber")).learned,
    0,
  );
});
test("cookbook and swap picks respect pantry mode, recent use and locked courses", () => {
  const home = {
    pantry: [food("tofu", 200, "g"), food("egg", 2), food("rice", 300, "g", true)],
    mode: "pantry",
    avoid: "chili",
    history: [],
  };
  const picks = rankPicks(recipes, home, recipes);
  assert.equal(picks[0].d.id, "fried-rice");
  assert.ok(picks.every((p) => p.needs === 0 && matchesPreferences(p.d, home.avoid)));
  assert(!rankPicks(recipes, home, recipes, [dish("tofu-eggs")]).some((p) => p.d.id === "fried-rice"));
  const opts = { flavors: ["spicy"], style: "vegan", avoid: "chili", limit: 30, count: 3, soups: 1 };
  const meal = recommend(opts).map(dish);
  assert.equal(meal.length, 3);
  assert.equal(meal.filter((d) => d.category === "soup").length, 1);
  assert(meal.every((d) => matchesPreferences(d, "chili", "vegan")));
  assert(estimate(meal) <= 30);
});

test("a Chat passage uses the local kitchen and applies a flavor override only to this meal", () => {
  const home = { flavors: ["garlic"], mode: "pantry", servings: 2 };
  const source =
    "I have 1 cucumber, 2 cloves of garlic, 300 g leftover rice and 2 eggs. Two dishes for two, no shopping.";
  const meal = (text) => {
    const parsed = readIntent(text, { catalog: recipes, home, origin: "passage" });
    assert.equal(parsed.answer, undefined);
    assert.equal(parsed.pantry.length, 4);
    assert.equal(parsed.pantry.find((i) => i.key === "rice").first, true);
    const { patch } = proposeMenu({
      catalog: recipes,
      home,
      parsed,
      pantry: parsed.pantry,
      pins: [],
      draft: { servings: 2, mode: "pantry", count: 2, limit: 30 },
    });
    assert.equal(patch.flavors, undefined);
    return patch.ids;
  };
  assert.deepEqual(meal(source), ["cucumber", "fried-rice"]);
  assert.deepEqual(meal(source + " Tangy tonight."), ["ribbons", "fried-rice"]);
  assert.deepEqual(home.flavors, ["garlic"]);
  for (const origin of ["passage", "answer"]) {
    const maybe = readIntent("If I have two eggs, what can I cook?", { catalog: recipes, home, origin });
    assert.equal(maybe.pantry, undefined);
  }
});

test("chat shuffle can keep the leftover staple without repeating the table", () => {
  const pantry = [
    food("rice", 300, "g", true),
    food("egg", 2),
    food("garlic", 2, "clove"),
    food("cucumber", 1),
  ];
  const base = {
    catalog: recipes,
    home: { flavors: ["tangy"] },
    pantry,
    parsed: {},
    pins: [],
    draft: { mode: "pantry", servings: 2, count: 2, limit: 30 },
  };
  const original = proposeMenu(base).patch.ids;
  assert.deepEqual(original, ["ribbons", "fried-rice"]);
  const next = proposeMenu({ ...base, reroll: original });
  assert.deepEqual(next.patch.ids, ["cucumber", "fried-rice"]);
  assert.ok(next.list.every((i) => i.need === 0));
  const pinned = proposeMenu({ ...base, pins: ["fried-rice"], reroll: original });
  assert.deepEqual(pinned.patch.ids, next.patch.ids);
  assert.deepEqual(pinned.patch.locked, ["fried-rice"]);
  assert.deepEqual(proposeMenu({ ...base, pins: original, reroll: original }).patch.ids, original);
});
