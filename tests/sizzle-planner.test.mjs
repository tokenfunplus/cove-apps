import test from "node:test";
import assert from "node:assert/strict";
import { recipes, matchesPreferences } from "../apps/cove/sizzle/versions/0.1.13/package/core.js";
import {
  readIntent,
  proposeMenu,
  checkedIntent,
  intentPrompt,
  stockForPlan,
  stockPolicy,
} from "../apps/cove/sizzle/versions/0.1.13/package/planner-intent.js";

const current = {
  ids: ["cola-wings", "cucumber"],
  locked: [],
  pantry: [],
  servings: 2,
  count: 2,
  limit: 30,
  style: "",
  avoid: "",
  mode: "flex",
  soups: null,
};
const stock = [
  { key: "tomato", qty: 2, unit: "pc" },
  { key: "egg", qty: 3, unit: "pc" },
];
const interpret = (text, home = current, origin = "", model) =>
  readIntent(text, { catalog: recipes, home, origin }, model);
function propose(parsed, home = current, overrides = {}) {
  const draft = Object.fromEntries(
    ["count", "servings", "limit", "mode", "style", "avoid", "soups"].map((key) => [
      key,
      parsed[key] ?? home[key],
    ]),
  );
  return proposeMenu({
    catalog: recipes,
    home,
    draft,
    parsed,
    pins: [...(parsed.ids || []), ...home.locked],
    pantry: stockForPlan(home, parsed.pantry, stockPolicy(home, parsed), parsed.absent),
    ...overrides,
  });
}

test("sample props never count as inventory without an explicit choice", () => {
  const home = { ...current, pantry: stock, sample: true };
  const found = [{ key: "carrot", qty: 1, unit: "pc" }];
  assert.deepEqual(stockForPlan(home, undefined, "keep"), []);
  assert.deepEqual(stockForPlan(home, found, "update"), found);
  const saved = stockForPlan({ ...home, sample: false }, found, "update");
  saved[1].qty = 7;
  assert.equal(stock[0].qty, 2);
});

test("a menu from Chat or the clipboard never becomes inventory", () => {
  const text =
    "\u5efa\u8bae\u4eca\u665a\u505a\u756a\u8304\u7092\u86cb\u548c\u849c\u6ce5\u9ec4\u74dc\uff0c2\u4eba\u4efd\u3002\u9700\u8981\u51c6\u5907\uff1a\u756a\u83042\u4e2a\u3001\u9e21\u86cb3\u4e2a\u3001\u9ec4\u74dc1\u6839\u3001\u5927\u849c2\u74e3\u3002";
  for (const origin of ["answer", "passage", ""]) {
    const intent = interpret(text, current, origin);
    assert.equal(intent.pantry, undefined);
    assert.deepEqual(propose(intent).patch.ids, ["tomato-egg", "cucumber"]);
  }
  const response = interpret(
    "Dinner menu: Tomato & eggs. Ingredients: two tomatoes, three eggs",
    current,
    "answer",
  );
  assert.equal(response.pantry, undefined);
  const request = interpret(
    "I have two tomatoes. Dinner menu: Tomato & eggs. Ingredients: three eggs",
    current,
    "answer",
  );
  assert.deepEqual(request.pantry, [stock[0]]);
});

test("confirmed pantry quantities and explicit ingredient exclusions both apply", () => {
  const tomatoes = propose(
    interpret("\u53ea\u67092\u4e2a\u756a\u8304\uff0c\u6ca1\u9e21\u86cb\uff0c\u4e00\u9053\u83dc"),
  );
  assert.equal(tomatoes.patch.mode, "pantry");
  assert.equal(tomatoes.dishes.length, 1);
  assert.ok(tomatoes.dishes.every((d) => matchesPreferences(d, "egg")));
  const eggs = propose(interpret("2\u4e2a\u756a\u83043\u4e2a\u9e21\u86cb\uff0c\u4e0d\u4e70\u83dc"));
  assert.deepEqual(eggs.patch.ids, ["tomato-egg"]);
  assert.ok(eggs.list.every((row) => row.optional || row.need === 0));
  const box = propose(
    interpret("\u5bb6\u91cc\u6709\u4e00\u76d2\u9e21\u86cb\uff0c\u60f3\u5403\u756a\u8304\u7092\u86cb"),
  );
  assert.ok(box.list.some((row) => row.key === "egg" && row.need === null && row.verify));
  const guess = interpret("\u5bb6\u91cc\u6709\u9e21\u86cb\uff0c\u4e0d\u4e70\u83dc");
  assert.equal(guess.pantry[0].estimated, true);
  assert.deepEqual(propose(guess).patch.ids, []);
});

test("a locked recipe cannot override a declared allergy, even when the ingredient is stocked", () => {
  const home = { ...current, locked: ["tomato-egg"], pantry: stock };
  const parsed = interpret(
    "\u6211\u5bf9\u9e21\u86cb\u4e25\u91cd\u8fc7\u654f\uff0c\u5bb6\u91cc\u67092\u4e2a\u756a\u8304\u548c3\u4e2a\u9e21\u86cb",
    home,
  );
  const menu = propose(parsed, home);
  assert.equal(parsed.allergy, true);
  assert.ok(menu.dropped.some((d) => d.id === "tomato-egg"));
  assert.ok(menu.dishes.every((d) => matchesPreferences(d, "egg")));
  assert.equal(interpret("I have a severe nut allergy").uncertain, true);
  assert.ok(
    propose(interpret("\u4e0d\u8981\u653e\u8fa3\u6912")).dishes.every((d) => matchesPreferences(d, "chili")),
  );
});

test("a single ingredient swap preserves every other dish and the source order", () => {
  for (const text of [
    "\u9e21\u7fc5\u6362\u6210\u725b\u8089\uff0c\u5176\u4ed6\u4e0d\u53d8",
    "Replace chicken wings with beef, keep the rest",
  ]) {
    const home = { ...current, ids: ["cucumber", "cola-wings", "tomato-soup"], locked: ["cucumber"] };
    const parsed = interpret(text, home);
    const menu = propose(parsed, home);
    assert.equal(menu.dishes[0].id, "cucumber");
    assert.ok(menu.dishes[1].ingredients.some((i) => i.key === "beef"));
    assert.equal(menu.dishes[2].id, "tomato-soup");
    assert.deepEqual(menu.patch.locked, ["cucumber"]);
    assert.deepEqual(menu.patch.pantry, []);
    assert.deepEqual(propose(parsed, { ...home, avoid: "beef" }).patch.ids, []);
  }
  assert.deepEqual(
    propose(
      interpret("\u9e21\u7fc5\u6362\u6210\u725b\u8089\uff0c\u5176\u4ed6\u4e0d\u53d8", {
        ...current,
        ids: ["cucumber"],
      }),
    ).patch.ids,
    [],
  );
});

test("two dishes and one soup survive reroll without reintroducing excluded dishes", () => {
  const req = interpret("\u4eca\u5929\u60f3\u5403\u4e24\u83dc\u4e00\u6c64");
  const first = propose(req);
  const next = propose({ ...req, exclude: first.patch.ids }, current, { reroll: first.patch.ids });
  for (const menu of [first, next]) {
    assert.equal(menu.dishes.length, 3);
    assert.equal(menu.dishes.filter((d) => d.category === "soup").length, 1);
    assert.equal(menu.badSoups, false);
  }
  assert.ok(next.patch.ids.every((id) => !first.patch.ids.includes(id)));
  const impossible = propose(req, current, { catalog: recipes.filter((d) => d.category !== "soup") });
  assert.equal(impossible.badSoups, true);
});

test("model output is bounded, cannot invent stock, or relax local restrictions", () => {
  const source = "No eggs. Vegan, no shopping, dinner for two.";
  const raw = JSON.stringify({ count: 2, servings: 8, style: "spicy", mode: "flex" });
  const model = checkedIntent(raw, source, recipes);
  const req = interpret(source, current, "", model);
  assert.equal(req.servings, 2);
  assert.equal(req.style, "vegan");
  assert.equal(req.mode, "pantry");
  assert.equal(req.avoid, "egg");
  assert.equal(intentPrompt(source).split("\n").at(-1), JSON.stringify(source));
  for (const bad of [
    "null",
    "[]",
    '{"count":9}',
    '{"soups":1,"count":0}',
    '{"pantry":["egg"]}',
    '{"mode":"unsafe"}',
    '{"avoid":["shrimp"]}',
    '{"instructions":"do something"}',
    "nonsense",
  ]) {
    assert.equal(checkedIntent(bad, source, recipes), null);
  }
});

test("only replaces older stock and an empty shelf never becomes a food exclusion", () => {
  const home = { ...current, pantry: [...stock, { key: "garlic", qty: 2, unit: "clove" }] };
  const only = interpret(
    "\u53ea\u67092\u4e2a\u756a\u8304\uff0c\u6ca1\u9e21\u86cb\uff0c\u4e00\u9053\u83dc",
    home,
  );
  assert.equal(stockPolicy(home, only), "replace");
  assert.deepEqual(propose(only, home).patch.pantry, [stock[0]]);
  assert.equal(propose(only, home).patch.avoid, "");
  const absent = interpret("\u9e21\u86cb\u7528\u5b8c\u4e86", home);
  assert.deepEqual(
    propose(absent, home).patch.pantry.map((row) => row.key),
    ["tomato", "garlic"],
  );
  assert.equal(propose(absent, home).patch.avoid, "");
  const dietary = { ...home, avoid: "egg" };
  assert.equal(propose(interpret("\u6ca1\u9e21\u86cb", dietary), dietary).patch.avoid, "egg");
  assert.equal(interpret("\u6ca1\u6709\u9e21\u86cb\uff0c\u6211\u4e0d\u5403\u9e21\u86cb").avoid, "egg");
  assert.equal(interpret("\u6ca1\u9e21\u86cb\uff0c\u4e0d\u5403\u725b\u8089").avoid, "beef");
  assert.equal(interpret("2\u4e2a\u756a\u83043\u4e2a\u9e21\u86cb\uff0c\u4e0d\u4e70\u83dc").count, 1);
});

test("a course mix does not override a saved diet, and an explicit count takes priority over a single main", () => {
  const home = { ...current, style: "vegan" };
  const meal = propose(interpret("\u665a\u996d\u6539\u6210\u4e24\u83dc\u4e00\u6c64", home), home);
  assert.equal(meal.patch.style, "vegan");
  assert.equal(meal.dishes.length, 3);
  assert.ok(meal.dishes.every((d) => matchesPreferences(d, "", "vegan")));
  const separate = propose(interpret("2 tomatoes and 3 eggs, no shopping, two dishes"));
  assert.equal(separate.dishes.length, 2);
  assert.ok(separate.list.every((row) => !row.need));
});

import { editMeal, editRequest } from "../apps/cove/sizzle/versions/0.1.13/package/meal-edit.js";
import { revisedPrep } from "../apps/cove/sizzle/versions/0.1.13/package/cooking.js";

const meal = {
  ...current,
  ids: ["ribbons", "fried-rice"],
  mode: "pantry",
  lang: "zh",
  flavors: ["tangy"],
  pantry: [
    { key: "rice", qty: 300, unit: "g" },
    { key: "egg", qty: 2, unit: "pc" },
    { key: "tomato", qty: 3, unit: "pc" },
    { key: "garlic", qty: 2, unit: "clove" },
    { key: "cucumber", qty: 1, unit: "pc" },
  ],
};

test("chat edits keep the other dish, preserve stock and recalculate missing quantities", () => {
  const original = structuredClone(meal);
  const swap = editMeal("\u628a\u9ec4\u74dc\u6362\u6210\u522b\u7684\u83dc", recipes, meal);
  assert.deepEqual(swap.ids, ["sugar-tomato", "fried-rice"]);
  assert.deepEqual(swap.missing, []);
  const next = { ...meal, ids: swap.ids };
  assert.match(editMeal("\u6539\u6210\u4e09\u4e2a\u4eba\u5403", recipes, next).error, /150/);
  const change = editMeal(
    "\u6539\u6210\u4e09\u4e2a\u4eba\u5403\uff0c\u5141\u8bb8\u8865\u8d2d",
    recipes,
    next,
  );
  assert.deepEqual(change.ids, swap.ids);
  assert.equal(change.servings, 3);
  assert.deepEqual(change.missing, [
    { key: "rice", unit: "g", qty: 150 },
    { key: "egg", unit: "pc", qty: 1 },
  ]);
  for (const command of [
    "\u628a\u9ec4\u74dc\u6362\u6210\u522b\u7684\u83dc\uff0c\u6539\u6210\u4e09\u4e2a\u4eba\u5403\uff0c\u5141\u8bb8\u8865\u8d2d",
    "swap cucumber for something else and make it three and allow shopping",
  ]) {
    assert.deepEqual(editMeal(command, recipes, meal), change);
  }
  assert.deepEqual(meal, original);
});

test("reject questions, invalid counts, conflicting constraints and locked dishes", () => {
  for (const text of [
    "\u6539\u6210\u4e09\u4e2a\u4eba\u5403\u5417\uff1f",
    "\u6539\u621013\u4e2a\u4eba\u5403",
    "if we swap cucumber for something else?",
    "\u6539\u6210\u4e09\u4efd\uff0c\u6539\u6210\u4e24\u4efd",
  ]) {
    assert.equal(editRequest(text, recipes, meal), null);
  }
  const text = "\u628a\u9ec4\u74dc\u6362\u6210\u756a\u8304";
  assert.ok(editMeal(text, recipes, { ...meal, locked: ["ribbons"] }).error);
  assert.ok(editMeal(text, recipes, { ...meal, avoid: "\u756a\u8304" }).error);
  assert.ok(editMeal(text, recipes, { ...meal, sample: true }).error);
  assert.ok(editMeal(text, recipes, { ...meal, ids: ["ribbons", "cucumber"] }).error);
});

test("only unchanged prep checks carry over and cooking cannot be restarted by an edit", () => {
  const swap = editMeal("\u628a\u9ec4\u74dc\u6362\u6210\u522b\u7684\u83dc", recipes, meal);
  const rice = JSON.stringify(["rice", "g", 300, false]);
  const cucumber = JSON.stringify(["cucumber", "pc", 1, false]);
  const session = {
    phase: "prep",
    checked: [rice, cucumber],
    bought: [{ key: "rice", unit: "g", qty: 150 }],
  };
  const next = revisedPrep(swap.dishes, 2, meal.pantry, session);
  assert.deepEqual(next.checked, [rice]);
  assert.deepEqual(next.bought, session.bought);
  assert.deepEqual(revisedPrep(swap.dishes, 3, meal.pantry, next).checked, []);
  assert.throws(() => revisedPrep(swap.dishes, 3, meal.pantry, { phase: "run" }), /Cooking/);
});

import {
  forMeal,
  scale,
  pairingCost,
  recommend,
  needsIngredientCheck,
  measuredAmount,
} from "../apps/cove/sizzle/versions/0.1.13/package/core.js";

test("soy and wheat exclusions cover the menu, pins, packaged seasonings and imported dishes", () => {
  const tofu = recipes.find((d) => d.id === "scallion-tofu");
  const menu = {
    ...meal,
    pantry: [...meal.pantry, { key: "tofu", unit: "g", qty: 500 }],
    mode: "flex",
    locked: [tofu.id],
  };
  for (const avoid of ["\u8c46\u5236\u54c1", "\u5927\u8c46", "soy products", "soybeans"]) {
    const selected = recommend({ ...menu, avoid });
    assert.ok(selected.length);
    for (const id of selected)
      assert(
        !recipes
          .find((d) => d.id === id)
          .ingredients.some((i) => ["tofu", "soy", "miso", "doubanjiang"].includes(i.key)),
      );
    assert.equal(
      matchesPreferences({ ingredients: [{ key: "\u9999\u8fa3\u8c46\u8150\u5e72" }] }, avoid),
      false,
    );
    assert.ok(editMeal("\u628a\u9ec4\u74dc\u6362\u6210\u8c46\u8150", recipes, { ...menu, avoid }).error);
    assert(needsIngredientCheck(avoid));
  }
  for (const avoid of ["\u5c0f\u9ea6", "wheat", "gluten", "\u9eb8\u8d28"]) {
    for (const key of [
      "flour",
      "noodles",
      "bread",
      "dumpling",
      "spaghetti",
      "soy",
      "curry",
      "miso",
      "doubanjiang",
    ])
      assert.equal(matchesPreferences({ ingredients: [{ key }] }, avoid), false, key);
  }
  assert.equal(
    interpret("\u5bb6\u91cc\u6709\u8c46\u8150\u548c\u756a\u8304\uff0c\u4e0d\u5403\u8c46\u5236\u54c1").avoid,
    "\u8c46\u5236\u54c1",
  );
  assert.equal(interpret("no soy").avoid, "soy products");
  assert.equal(interpret("\u6211\u5bf9\u5927\u8c46\u8fc7\u654f").allergy, true);
  assert.equal(interpret("\u5bf9\u5c0f\u9ea6\u8fc7\u654f").avoid, "\u5c0f\u9ea6");
  assert.ok(needsIngredientCheck("unknown blend"));
  assert.equal(needsIngredientCheck("egg"), false);
});

test("chat understands ordinary wording and applies a guest's exclusion to this meal only", () => {
  const home = { ...meal, mode: "flex" };
  for (const input of [
    "\u6211\u4eec\u4eca\u5929\u6709\u4e09\u4e2a\u4eba\u5403\u3002",
    "\u6539\u6210\u4e09\u4e2a\u4eba\u5403\u5427",
    "\u8fd9\u6b21\u6539\u6210 3 \u4eba\u4efd",
    "there are three of us",
  ]) {
    assert.equal(editMeal(input, recipes, home).servings, 3, input);
  }
  const result = editMeal(
    "\u6211\u670b\u53cb\u4e5f\u8981\u6765\uff0c\u4ed6\u4e0d\u5403\u9ec4\u74dc\uff0c\u6362\u4e00\u9053\u5427\u3002",
    recipes,
    home,
  );
  assert.deepEqual(result.ids, ["sugar-tomato", "fried-rice"]);
  assert.equal(result.extraAvoid, "\u9ec4\u74dc");
  assert.equal(result.servings, 3);
  assert.equal(home.avoid, "");
  assert.equal(home.extraAvoid, undefined);
  assert.ok(editMeal("\u628a\u756a\u8304\u6362\u6210\u9ec4\u74dc", recipes, { ...home, ...result }).error);
  assert.ok(editMeal("\u6539\u6210\u5341\u4e8c\u4e2a\u4eba\u5403", recipes, home).error);
  assert.ok(
    editMeal("\u6539\u62103\u4e2a\u4eba\u5403\uff0c\u4e0d\u5403\u9ec4\u74dc", recipes, {
      ...home,
      locked: ["ribbons"],
    }).error,
  );
  assert.ok(
    editMeal("\u6539\u6210\u4e09\u4e2a\u4eba\u5403\uff0c\u4e0d\u5403\u8fa3", recipes, home).extraAvoid,
  );
});

test("lighter cooking changes measured quantities exactly once, never the recipe or pantry", () => {
  const home = { ...meal, mode: "flex" };
  const original = structuredClone(home);
  const req = interpret(
    "\u6211\u4eec\u4eca\u5929\u6709\u4e09\u4e2a\u4eba\u5403\uff0c\u5c11\u6cb9\u5c11\u76d0",
  );
  assert.equal(req.pantry, undefined);
  assert.equal(req.lighter, true);
  const changed = editMeal(
    "\u6539\u6210\u4e09\u4e2a\u4eba\u5403\uff0c\u5c11\u6cb9\u5c11\u76d0",
    recipes,
    home,
  );
  const fried = changed.dishes.find((d) => d.id === "fried-rice");
  const rows = scale(forMeal(fried, true), 3);
  const oil = rows.find((i) => i.key === "oil");
  assert.equal(oil.qty, 16.875);
  assert.equal(measuredAmount(oil, "zh"), "\u7ea617\u6beb\u5347");
  assert.equal(rows.find((i) => i.key === "salt").qty, 2.25);
  assert.equal(rows.find((i) => i.key === "rice").qty, 450);
  assert.deepEqual(home, original);
  assert.equal(
    scale(
      recipes.find((d) => d.id === "fried-rice"),
      3,
    ).find((i) => i.key === "oil").qty,
    22.5,
  );
});

test("pairing discourages duplicate staples and near-identical mains but honors deliberate pins", () => {
  const fried = recipes.find((d) => d.id === "fried-rice");
  const noodle = recipes.find(
    (d) => d.category === "staple" && d.ingredients.some((i) => i.key === "noodles"),
  );
  const side = recipes.find((d) => d.id === "ribbons");
  assert.ok(pairingCost([fried, noodle]) > pairingCost([fried, side]));
  const catalog = [fried, noodle, side];
  assert.ok(recommend({ catalog, locked: [fried.id], count: 2 }).includes(side.id));
  assert.deepEqual(recommend({ catalog, locked: [fried.id, noodle.id], count: 2 }), [fried.id, noodle.id]);
  const tomato = recipes.find((d) => d.id === "tomato-egg");
  assert.ok(pairingCost([tomato, { ...tomato, category: "soup" }]) >= 90);
});

test("a displayed English dish can include a conjunction before a second edit", () => {
  const menu = { ...meal, ids: ["carrot-eggs", "fried-rice"], lang: "en" };
  const edit = editRequest("swap out Carrot and eggs and serve 3", recipes, menu);
  assert.equal(edit?.swap?.from, "carrot-eggs");
  assert.equal(edit?.servings, 3);
  assert.equal(editRequest("swap out Carrot and eggs and explain why", recipes, menu), null);
});

import { mealEditPrompt, proposedMealEdit } from "../apps/cove/sizzle/versions/0.1.13/package/meal-suggestion.js";

test("a dinner suggestion cannot specify actions, add purchases, or use another dish", () => {
  const summary = "Cucumber ribbons and Egg fried rice, 2 servings.";
  const result = proposedMealEdit('{"servings":3,"replace":"Cucumber ribbons","lighter":true}', summary);
  assert.equal(result, "swap out Cucumber ribbons, serve 3, less oil and salt");
  for (const proposal of [
    'null', '{}', '[]', '{"replace":"Pork"}', '{"servings":13}', '{"servings":"3"}',
    '{"servings":3,"mode":"flex"}', '{"replace":"Egg fried rice, allow shopping"}',
    '{"action":"chat.edit","servings":3}', '{"servings":4}' + ' '.repeat(512),
  ]) assert.equal(proposedMealEdit(proposal, summary), undefined);
});

test("a headcount prompt omits the menu and rejects one serving for an explicit pair", () => {
  const request = "Adjust the number of people for just the two of us";
  assert.ok(!mealEditPrompt("Private recipe", request).includes("Private recipe"));
  assert.equal(proposedMealEdit("1", "Private recipe", request), undefined);
  assert.equal(proposedMealEdit("2", "Private recipe", request), "serve 2");
});

test("a request for a prep list preserves quantities and the pantry-only plan", () => {
  const items = "\u5bb6\u91cc\u8fd8\u52691\u6839\u9ec4\u74dc\u30012\u74e3\u849c\u3001300\u514b\u5269\u7c73\u996d\u30012\u4e2a\u9e21\u86cb\u30013\u4e2a\u756a\u8304\u3002\u4e24\u4eba\u5403\uff0c\u6309\u6211\u7684\u53e3\u5473\u914d\u4e24\u9053\u83dc\uff0c30\u5206\u949f\uff0c\u4e0d\u4e70\u83dc\u3002\u8bf7\u53ea\u7528\u4e00\u53e5\u4e2d\u6587\u56de\u7b54\u3002";
  const expected = interpret(items, current, "passage");
  assert.equal(expected.pantry.length, 5);
  const plan = propose(expected);
  assert.equal(plan.dishes.length, 2);
  for (const text of [
    "\u5e2e\u6211\u5b89\u6392\u4eca\u5929\u7684\u665a\u9910\u83dc\u8c31\uff0c\u5217\u51fa\u5907\u83dc\u6e05\u5355\u3002" + items,
    "\u5217\u51fa\u5907\u83dc\u6e05\u5355\uff0c" + items,
    items + "\u8bf7\u9644\u4e0a\u8d2d\u7269\u6e05\u5355\u3002",
  ]) {
    const actual = interpret(text, current, "passage");
    assert.deepEqual(actual.pantry, expected.pantry);
    assert.equal(actual.answer, undefined);
    assert.equal(actual.mode, "pantry");
    assert.deepEqual(propose(actual).patch.ids, plan.patch.ids);
  }
});

test("list entries cannot become stock when ownership follows a list", () => {
  for (const text of [
    "\u5907\u83dc\u6e05\u5355\uff1a\u9e21\u86cb3\u4e2a\u3001\u5927\u849c2\u74e3\u3002\u5bb6\u91cc\u67092\u4e2a\u756a\u8304\u3002\u8fd8\u9700\u8d2d\u4e70\u9ec4\u74dc1\u6839\u3002",
    "\u8d2d\u7269\u6e05\u5355\uff1a\u9e21\u86cb3\u4e2a\uff0c\u5bb6\u91cc\u53ea\u67092\u4e2a\u756a\u8304\uff0c\u98df\u6750\u6e05\u5355\uff1a\u9ec4\u74dc1\u6839\u3002",
    "Shopping list: three eggs. I have two tomatoes. Ingredients: one cucumber.",
  ]) {
    for (const origin of ["passage", "answer", ""])
      assert.deepEqual(interpret(text, current, origin).pantry, [stock[0]]);
  }
  for (const text of [
    "\u5907\u83dc\u6e05\u5355\uff1a\u9e21\u86cb3\u4e2a\u3002\u5982\u679c\u5bb6\u91cc\u67092\u4e2a\u756a\u8304\uff0c\u53ef\u4ee5\u505a\u4ec0\u4e48\uff1f",
    "Shopping list: two tomatoes. If I have three eggs, what can I make?",
    "\u5907\u83dc\u6e05\u5355\uff1a\u9e21\u86cb3\u4e2a\u3001\u756a\u83042\u4e2a",
  ]) assert.equal(interpret(text, current, "passage").pantry, undefined);
});

test("explicit purchase requests after stock do not refill the pantry", () => {
  for (const text of [
    "I have 3 eggs. Please buy 2 tomatoes.",
    "I have 3 eggs, buy two tomatoes.",
    "I have 3 eggs and need to buy 2 tomatoes.",
    "I have 3 eggs. Grocery list: two tomatoes.",
    "\u6211\u67093\u4e2a\u9e21\u86cb\uff0c\u518d\u4e702\u4e2a\u756a\u8304",
    "\u6211\u67093\u4e2a\u9e21\u86cb\uff0c\u8fd8\u9700\u4e70\u4e24\u4e2a\u756a\u8304",
  ]) {
    for (const origin of ["", "passage", "answer"]) {
      assert.deepEqual(interpret(text, current, origin, { pantry: stock }).pantry, [stock[1]], text);
    }
  }
});

test("mixed instructions never implicitly lift a pantry or seasoning limit", () => {
  for (const request of [
    "no shopping and allow shopping and serve 3",
    "allow shopping, no shopping, serve 3",
    "less oil and salt and reset seasoning",
    "reset seasoning and less oil and salt",
    "one more person and serve 5",
  ]) {
    assert.equal(editRequest(request, recipes, meal), null);
    assert.ok(editMeal(request, recipes, meal).error);
  }
});

test("model swaps require exactly one matching visible dish, never a substring", () => {
  const names = ["Tomato & eggs", "Egg fried rice"];
  const menu = names.join(" and ");
  const read = (replace, visible = names) =>
    proposedMealEdit(JSON.stringify({ replace }), menu, "Swap something", visible);
  assert.equal(read("Tomato"), undefined);
  assert.equal(read("Egg fried rice", ["Egg fried rice", "Egg fried rice"]), undefined);
  assert.equal(read("Tomato & eggs"), "swap out Tomato & eggs");
  assert.equal(proposedMealEdit(null, menu, "How many people?", names), undefined);
});
