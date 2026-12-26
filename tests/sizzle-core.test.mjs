import test from "node:test";
import assert from "node:assert/strict";
import {
  recipes,
  tr,
  amount,
  ingredientName,
  unitName,
  defaultUnit,
  defaultQty,
  normalizeIngredient,
  scale,
  groceries,
  parseRequest,
  recommend,
  matchesPreferences,
  estimate,
} from "../apps/cove/sizzle/versions/0.1.12/package/core.js";

const lookup = (id) => recipes.find((dish) => dish.id === id);
const dishes = (ids) => ids.map(lookup);
const food = (key, qty, unit = defaultUnit(key)) => ({ key, qty, unit });
const pantry = [food("tomato", 2), food("egg", 3), food("cucumber", 1), food("garlic", 2)];
const menu = ["tomato-egg", "cucumber"];
const custom = {
  id: "private",
  name: "My warm salad",
  servings: 2,
  category: "side",
  ingredients: [food("Quinoa", 0.12, "kg"), food("salt", null)],
  steps: [{ minutes: 15, text: "Cook the quinoa." }],
};

test("all original dishes have localized food, timings and searchable names", () => {
  assert.ok(recipes.length >= 48);
  assert.equal(new Set(recipes.map((d) => d.id)).size, recipes.length);
  for (const dish of recipes) {
    assert.match(dish.id, /^[a-z-]+$/);
    assert.ok(["main", "side", "soup", "staple"].includes(dish.category));
    assert.ok(dish.servings > 0 && dish.steps.length >= 2 && dish.ingredients.length >= 2);
    for (const lang of ["zh", "en"]) {
      const title = tr(dish.name, lang);
      assert.ok(title);
      assert.deepEqual(parseRequest(title).ids, [dish.id], title);
      assert.equal(parseRequest(title).pantry, undefined, title);
    }
    for (const { key, qty, unit } of dish.ingredients) {
      assert.ok(Number.isFinite(qty) && qty > 0);
      assert.equal(unit, defaultUnit(key));
      assert.ok(defaultQty(key) > 0);
      for (const lang of ["zh", "en"]) {
        assert.equal(normalizeIngredient(ingredientName(key, lang)), key);
        assert.ok(unitName(unit, lang));
      }
      assert.notEqual(ingredientName(key, "en"), ingredientName(key, "zh"));
    }
    for (const { text, tool, minutes } of dish.steps) {
      assert.ok(text.en && text.zh && text.en !== text.zh);
      assert.ok(["pan", "pot", "board", "none"].includes(tool));
      assert.ok(Number.isInteger(minutes) && minutes > 0);
    }
    assert.equal(
      estimate([dish]),
      dish.steps.reduce((total, step) => total + step.minutes, 0),
    );
  }
});

test("scale rounds whole eggs and preserves fractions, nulls and private labels", () => {
  assert.equal(scale(lookup("tomato-egg"), 1).find((row) => row.key === "egg").qty, 2);
  assert.equal(scale(lookup("cucumber"), 1)[0].qty, 0.5);
  assert.equal(scale(lookup("tomato-egg"), 4)[1].qty, 6);
  assert.deepEqual(scale(custom, 3), [food("Quinoa", 180, "g"), food("salt", null)]);
  assert.equal(custom.ingredients[0].qty, 0.12);
  assert.equal(ingredientName("Quinoa", "zh"), "Quinoa");
  assert.equal(tr(custom.name, "zh"), custom.name);
  assert.equal(amount(1.25001), "1.25");
  assert.equal(amount(null), "\u2014");
});

test("a shared pantry is consumed once for an entire meal", () => {
  const list = groceries(dishes(["tomato-egg", "tomato-soup"]), 2, pantry);
  const egg = list.find((i) => i.key === "egg");
  assert.deepEqual(egg, { ...food("egg", 5), have: 3, need: 2, optional: false, assumed: false });
  assert.equal(list.find((i) => i.key === "tomato").need, 2);
  assert.equal(list.find((i) => i.key === "salt").assumed, true);
  assert.ok(list.filter((i) => i.assumed || i.optional).every((i) => i.need === 0));
  const explicit = groceries(dishes(menu), 2, [food("oil", 0)]);
  assert.equal(explicit.find((i) => i.key === "oil").need, 15);
  assert.equal(
    groceries(dishes(menu), 2, pantry).some((i) => i.need > 0),
    false,
  );
});

test("merge only convertible units and protect required quantities from optional and unmeasured rows", () => {
  const dish = {
    servings: 2,
    ingredients: [
      food("pork", 300),
      food("PORK", 0.25, "kg"),
      food("pork", 1, "slice"),
      food("milk", 0.5, "l"),
      food("garlic", 3),
      food("garlic", null),
      { ...food("garlic", 2), optional: true },
    ],
  };
  const supplied = [food("pork", 0.5, "jin"), food("pork", 100), food("milk", 400), food("garlic", 2)];
  const rows = groceries([dish], 2, supplied);
  assert.deepEqual(
    rows.map((i) => [i.key, i.unit, i.need]),
    [
      ["pork", "g", 200],
      ["pork", "slice", null],
      ["milk", "ml", 100],
      ["garlic", "clove", 1],
      ["garlic", "clove", null],
      ["garlic", "clove", 0],
    ],
  );
});

test("an English or Chinese pantry message yields the same meal within budget", () => {
  const sentences = [
    "Two tomatoes, 3 eggs, one cucumber and two cloves of garlic. Dinner for 2, two dishes in 20 minutes.",
    "\u6709\u4e24\u4e2a\u897f\u7ea2\u67ff\u3001\u4e09\u4e2a\u9e21\u86cb\u3001\u4e00\u6839\u9ec4\u74dc\u548c\u4e24\u74e3\u849c\uff0c\u4e24\u4eba\u4efd\uff0c\u4e8c\u5341\u5206\u949f\u505a\u4e24\u9053\u83dc",
  ];
  for (const sentence of sentences) {
    const result = parseRequest(sentence);
    assert.deepEqual(result, { pantry, servings: 2, count: 2, limit: 20 });
    assert.deepEqual(recommend(result), menu);
    assert.equal(estimate(dishes(menu)), 20);
  }
});

test("recognize fractional stock before or after the name, menu composition, and user recipes", () => {
  const text =
    "\u534a\u65a4\u732a\u8089\uff0c\u80e1\u841d\u535c2\u6839\uff0c\u4e09\u4e2a\u4eba\u505a\u4e24\u83dc\u4e00\u6c64\uff0c\u534a\u5c0f\u65f6";
  assert.deepEqual(parseRequest(text), {
    pantry: [food("pork", 250), food("carrot", 2)],
    servings: 3,
    count: 3,
    soups: 1,
    style: "balanced",
    limit: 30,
  });
  assert.deepEqual(parseRequest("Half a kilo of chicken, 1/2 cucumber").pantry, [
    food("chicken", 500),
    food("cucumber", 0.5),
  ]);
  assert.deepEqual(
    parseRequest("I have 120g of quinoa. My warm salad and braised pork.", [...recipes, custom]),
    { ids: ["private", "braised-pork"], pantry: [food("Quinoa", 120, "g")] },
  );
  const named = "\u897f\u7ea2\u67ff\u7092\u9e21\u86cb\u3001\u62cd\u9ec4\u74dc";
  assert.deepEqual(parseRequest(named), { ids: menu });
  assert.equal(parseRequest("\u751f\u6210\u4e00\u4efd\u4eca\u5929\u7684\u83dc\u8c31").servings, undefined);
  assert.deepEqual(parseRequest("tomatoes and eggs"), {
    pantry: pantry.slice(0, 2).map((i) => ({ ...i, estimated: true })),
  });
});

test("keep negative lists out of the pantry and match grouped dietary preferences", () => {
  assert.deepEqual(parseRequest("No eggs or dairy, 500g beef"), {
    avoid: "egg, dairy",
    pantry: [food("beef", 500)],
  });
  assert.deepEqual(parseRequest("\u9e21\u86cb\u3001\u867e\u8fc7\u654f\uff0c\u60f3\u505a\u65e9\u9910"), {
    style: "breakfast",
    avoid: "egg, shrimp",
    allergy: true,
  });
  assert.equal(parseRequest("\u4e0d\u8981\u8471\u59dc\u849c").avoid, "scallion, ginger, garlic");
  assert.equal(matchesPreferences(lookup("shrimp-eggs"), "seafood"), false);
  assert.equal(matchesPreferences(lookup("eggplant"), "eggs"), true);
  assert.equal(matchesPreferences(lookup("potato-salad"), "eggs"), false);
  assert.equal(matchesPreferences(lookup("mapo-tofu"), "", "light"), false);
  assert.equal(matchesPreferences(lookup("tomato-egg"), "", "vegetarian"), true);
  assert.equal(matchesPreferences(lookup("tomato-egg"), "", "vegan"), false);
  assert.equal(matchesPreferences(custom, "quinoa"), false);
  assert.deepEqual(recommend({ catalog: [custom], avoid: "quinoa", locked: [custom.id] }), []);
});

test("the planner keeps compatible pins and drops excluded dishes when shuffling", () => {
  const locked = ["tomato-egg"];
  const result = recommend({
    locked,
    servings: 4,
    limit: 25,
    count: 2,
    pantry: [food("tomato", 1), food("garlic", 2)],
  });
  assert.equal(result.length, 2);
  assert.ok(result.includes(locked[0]));
  assert.ok(!result.includes("tomato-soup"));
  assert.ok(estimate(dishes(result)) <= 25);
  const fresh = recommend({ count: 2, locked, exclude: result.filter((id) => !locked.includes(id)) });
  assert.equal(fresh.length, 2);
  assert.ok(fresh.includes(locked[0]) && !fresh.includes(result[1]));
});

test("a dish cannot double spend existing stock at the expense of a complete dinner", () => {
  const alternate = { ...lookup("cucumber"), id: "other", ingredients: [food("egg", 3)] };
  const catalog = [...dishes(menu), alternate];
  assert.deepEqual(recommend({ pantry, locked: [menu[0]], favorites: ["other"], catalog }), menu);
  assert.equal(
    recommend({ count: 1, pantry: [food("beef", 500)] }).some((id) =>
      lookup(id).ingredients.some((row) => row.key === "beef"),
    ),
    true,
  );
});

test("a short balanced menu leaves time for the side and soup", () => {
  const plan = dishes(recommend({ style: "balanced", limit: 25, count: 3, favorites: ["braised-pork"] }));
  assert.deepEqual(
    plan.map((d) => d.category),
    ["main", "side", "soup"],
  );
  assert.ok(estimate(plan) <= 25);
});

test("favorites and recent history break ties between equally suitable dishes", () => {
  const other = { ...custom, id: "other" };
  const options = { count: 1, catalog: [custom, other] };
  assert.deepEqual(recommend({ ...options, favorites: [custom.id] }), [custom.id]);
  assert.deepEqual(recommend({ ...options, history: [custom.id] }), [other.id]);
});

test("negated or unavailable foods cannot re-enter the pantry from the same request", () => {
  for (const text of [
    "\u53ea\u67092\u4e2a\u756a\u8304\uff0c\u6ca1\u9e21\u86cb\uff0c\u4e00\u9053\u83dc",
    "\u6211\u67092\u4e2a\u756a\u8304\uff0c\u9e21\u86cb\u6ca1\u6709\u4e86\uff0c\u505a\u4e00\u9053\u83dc",
    "I have 2 tomatoes but no eggs",
  ]) {
    const parsed = parseRequest(text);
    assert.deepEqual(parsed.pantry, [food("tomato", 2)]);
    assert.equal(parsed.avoid, "egg");
    const result = recommend(parsed);
    assert.ok(result.length > 0);
    assert.ok(dishes(result).every((d) => !d.ingredients.some((i) => i.key === "egg")));
  }
  for (const phrase of [
    "\u4e0d\u8981\u653e\u8fa3\u6912",
    "\u4e0d\u653e\u8fa3\u6912",
    "\u8bf7\u4e0d\u8981\u52a0\u8fa3\u6912",
    "Don't add chili",
  ]) {
    const parsed = parseRequest(phrase);
    assert.equal(parsed.avoid, "chili");
    assert.equal(parsed.pantry, undefined);
    assert.equal(matchesPreferences(lookup("potato-strips"), parsed.avoid), false);
  }
  const allergy = parseRequest(
    "\u6211\u5bf9\u9e21\u86cb\u4e25\u91cd\u8fc7\u654f\uff0c\u5bb6\u91cc\u67092\u4e2a\u756a\u8304\u548c3\u4e2a\u9e21\u86cb",
  );
  assert.equal(allergy.allergy, true);
  assert.equal(allergy.avoid, "egg");
  assert.deepEqual(allergy.pantry, [food("tomato", 2)]);
  assert.ok(dishes(recommend(allergy)).every((d) => matchesPreferences(d, "egg")));
  assert.equal(parseRequest("\u82b1\u751f\u8fc7\u654f\uff0c\u4e0d\u8981\u653e\u8fa3\u6912").uncertain, true);
  assert.equal(parseRequest("Severely allergic to peanuts").uncertain, true);
  assert.equal(parseRequest("\u6ca1\u6709\u5fcc\u53e3").uncertain, undefined);
});

test("a recipe, shopping list or selected dinner is not a stock count", () => {
  for (const text of [
    "\u4eca\u665a\u83dc\u5355\uff1a\u756a\u8304\u7092\u86cb\n\u756a\u83042\u4e2a\u3001\u9e21\u86cb3\u4e2a\u3001\u6cb915\u6beb\u5347",
    "\u756a\u8304\u7092\u86cb\n\u98df\u6750\uff1a2\u4e2a\u756a\u8304\u30013\u4e2a\u9e21\u86cb\u3002\n\u505a\u6cd5\uff1a\u9e21\u86cb\u6253\u6563\uff0c\u756a\u8304\u5207\u5757\u3002",
    "\u5907\u83dc\u6e05\u5355\uff1a\u756a\u83042\u4e2a\u3001\u9e21\u86cb3\u4e2a\u3002",
    "\u9700\u8981\u51c6\u59072\u4e2a\u756a\u8304\u30013\u4e2a\u9e21\u86cb",
    "Ingredients: 3 eggs, 2 tomatoes. Directions: chop the tomatoes.",
    "Shopping list: 2 eggs and 300g pork",
  ])
    assert.equal(parseRequest(text).pantry, undefined, text);
  const order = parseRequest(
    "\u5bb6\u91cc\u67091\u4e2a\u756a\u8304\u3002\u5907\u83dc\u6e05\u5355\uff1a\u756a\u83042\u4e2a\u3001\u9e21\u86cb3\u4e2a",
  );
  assert.deepEqual(order.pantry, [food("tomato", 1)]);
  assert.deepEqual(
    parseRequest(
      "\u6211\u67092\u4e2a\u756a\u8304\u548c3\u4e2a\u9e21\u86cb\uff0c\u5e2e\u6211\u751f\u6210\u4e00\u4efd\u4eca\u5929\u7684\u83dc\u8c31",
    ).pantry,
    pantry.slice(0, 2),
  );
  assert.deepEqual(parseRequest("\u6211\u6709200g\u725b\u8089").pantry, [food("beef", 200)]);
});

test("unconfirmed amounts and incompatible package measurements require verification", () => {
  for (const text of ["\u9e21\u86cb", "\u4e00\u76d2\u9e21\u86cb", "A carton of eggs"]) {
    const { pantry } = parseRequest(text);
    const row = groceries([lookup("steamed-egg")], 2, pantry).find((i) => i.key === "egg");
    assert.equal(row.need, null);
    assert.equal(row.have, 0);
    assert.equal(row.verify, true);
    assert.deepEqual(recommend({ mode: "pantry", pantry }), []);
  }
  const assumed = parseRequest("\u9e21\u86cb").pantry;
  assert.equal(assumed[0].estimated, true);
  delete assumed[0].estimated;
  assert.equal(groceries([lookup("steamed-egg")], 2, assumed).find((i) => i.key === "egg").need, 0);
  const mixed = [...assumed, food("egg", 1, "box")];
  assert.equal(groceries([lookup("steamed-egg")], 2, mixed).find((i) => i.key === "egg").need, 0);
  assert.equal(groceries([lookup("steamed-egg")], 4, mixed).find((i) => i.key === "egg").verify, true);
});

test("strict pantry mode cannot add a missing dish or split a complete main just to hit the requested count", () => {
  for (const text of [
    "\u53ea\u67092\u4e2a\u756a\u83043\u4e2a\u9e21\u86cb",
    "2\u4e2a\u756a\u83043\u4e2a\u9e21\u86cb\uff0c\u4e0d\u4e70\u83dc",
    "2 tomatoes and 3 eggs, no shopping",
  ]) {
    const parsed = parseRequest(text);
    assert.equal(parsed.mode, "pantry");
    assert.deepEqual(recommend(parsed), ["tomato-egg"]);
  }
  assert.equal(parseRequest("\u53ea\u670915\u5206\u949f").mode, undefined);
  const stock = [food("egg", 3)];
  const result = recommend({ pantry: stock, mode: "pantry", locked: ["dumplings"], count: 3 });
  assert.equal(result.length, 1);
  assert.ok(groceries(dishes(result), 2, stock).every((i) => i.need === 0));
  assert.deepEqual(recommend({ mode: "pantry", pantry: [], count: 4 }), []);
  assert.deepEqual(recommend({ mode: "pantry", pantry, locked: menu }), menu);
  const copied = { ...lookup("tomato-egg"), id: "other" };
  assert.equal(
    recommend({
      mode: "pantry",
      catalog: [lookup("tomato-egg"), copied],
      pantry,
      locked: ["tomato-egg", "other"],
    }).length,
    1,
  );
});

test("food composition, swaps, speed and rating preferences flow into recommendations", () => {
  const parsed = parseRequest(
    "\u4e00\u5bb6\u4e09\u53e3\uff0c30\u5206\u949f\uff0c\u505a\u4e24\u83dc\u4e00\u6c64",
  );
  assert.equal(parsed.servings, 3);
  assert.equal(parsed.soups, 1);
  const meal = dishes(recommend(parsed));
  assert.equal(meal.length, 3);
  assert.equal(meal.filter((d) => d.category === "soup").length, 1);
  assert.ok(estimate(meal) <= 30);
  assert.equal(parseRequest("\u4e0d\u559d\u6c64").soups, 0);
  assert.ok(dishes(recommend({ soups: 0, style: "balanced", count: 3 })).every((d) => d.category !== "soup"));
  assert.deepEqual(parseRequest("\u756a\u8304\u7092\u86cb\u6362\u6210\u849c\u6ce5\u9ec4\u74dc"), {
    exclude: ["tomato-egg"],
    ids: ["cucumber"],
  });
  assert.deepEqual(parseRequest("\u4e0d\u60f3\u5403\u756a\u8304\u7092\u86cb"), { exclude: ["tomato-egg"] });
  assert.equal(parseRequest("\u505a\u4e2a\u5feb\u624b\u83dc").mode, "quick");
  assert.equal(parseRequest("\u53ef\u4ee5\u4e70\u70b9\u83dc").mode, "flex");
  assert.deepEqual(recommend({ catalog: dishes(["braised-pork", "soy-eggs"]), mode: "quick", count: 1 }), [
    "soy-eggs",
  ]);
  const other = { ...custom, id: "other" };
  const opts = { catalog: [custom, other], count: 1 };
  assert.deepEqual(recommend({ ...opts, preference: { private: 2 } }), ["private"]);
  assert.deepEqual(recommend({ ...opts, preference: new Map([["private", -2]]) }), ["other"]);
});
