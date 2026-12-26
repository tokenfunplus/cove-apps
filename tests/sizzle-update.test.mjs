import test from "node:test";
import { readIntent, proposeMenu } from "../apps/cove/sizzle/versions/0.1.12/package/planner-intent.js";
import assert from "node:assert/strict";
import { kitchen } from "../apps/cove/sizzle/versions/0.1.12/package/kitchen.js";
import { restoreCooking } from "../apps/cove/sizzle/versions/0.1.12/package/cooking.js";
import { recipes, groceries, measuredAmount } from "../apps/cove/sizzle/versions/0.1.12/package/core.js";
import {
  addPurchases,
  shoppingLine,
  markPurchase,
  consumeStock,
  purchase,
  preferences,
  inventoryAfterEdit,
} from "../apps/cove/sizzle/versions/0.1.12/package/stock.js";
import { clockStatus } from "../apps/cove/sizzle/versions/0.1.12/package/timer.js";
import { mealContext, parseHandoff } from "../apps/cove/sizzle/versions/0.1.12/package/sharing.js";

const food = (key, qty, unit = "pc") => ({ key, qty, unit });
const recipe = (...ingredients) => ({ servings: 2, ingredients });
const dish = (id) => recipes.find((d) => d.id === id);

test("editing a sample or a suggested quantity confirms only the selected ingredient", () => {
  const home = { sample: true, pantry: [food("egg", 3), food("tomato", 2)] };
  const garlic = food("garlic", 2, "clove");
  assert.deepEqual(inventoryAfterEdit(home, 1, garlic), [garlic]);
  assert.deepEqual(inventoryAfterEdit(home, -1, garlic), [garlic]);
  assert.deepEqual(inventoryAfterEdit(home, 1, null), []);
  home.sample = false;
  home.pantry[0].estimated = true;
  assert.deepEqual(inventoryAfterEdit(home, 0, { ...home.pantry[0], qty: 1 }), [
    food("egg", 1),
    food("tomato", 2),
  ]);
  assert.equal(home.pantry[0].estimated, true);
});

test("purchase and deduction keep the correct remainder in the original units", () => {
  const pantry = [food("beef", 0.2, "kg"), food("milk", 0.5, "l"), food("egg", 3)];
  const dinner = [
    recipe(food("beef", 250, "g"), food("milk", 150, "ml"), food("cucumber", 0.5), {
      ...food("egg", 1),
      optional: true,
    }),
  ];
  const bought = groceries(dinner, 2, pantry).map(purchase).filter(Boolean);
  assert.deepEqual(bought, [food("beef", 50, "g"), food("cucumber", 1)]);
  const after = consumeStock(addPurchases(pantry, bought), dinner, 2);
  assert.deepEqual(after, [food("milk", 0.35, "l"), food("egg", 3), food("cucumber", 0.5)]);
  assert.equal(pantry[0].qty, 0.2);
});

test("guesses, incompatible units, unquantified items and optional items do not create purchases or deductions", () => {
  const pantry = [
    food("egg", 1, "box"),
    { ...food("tomato", 4), estimated: true },
    food("garlic", 3, "clove"),
    food("onion", 1),
  ];
  const dinner = [
    recipe(food("egg", 3), food("tomato", 2), food("garlic", null, "clove"), {
      ...food("onion", 1),
      optional: true,
    }),
  ];
  assert.ok(groceries(dinner, 2, pantry).every((row) => purchase(row) === null));
  assert.deepEqual(consumeStock(pantry, dinner, 2), pantry);
  assert.deepEqual(addPurchases(pantry, [food("egg", 2)]), [...pantry, food("egg", 2)]);
});

test("depleted staples stay explicitly empty instead of becoming assumed stock", () => {
  const dinner = [recipe(food("salt", 2, "g"), food("sugar", 1, "g"))];
  const depleted = consumeStock([food("salt", 2, "g")], dinner, 2);
  assert.deepEqual(depleted, [food("salt", 0, "g")]);
  assert.deepEqual(groceries(dinner, 2, depleted).map(purchase), [food("salt", 2, "g"), null]);
});

test("a rating counts once per meal and only the five most recent scores matter", () => {
  const history = [5, 5, 0, 5, 5, 5, 1].map((rating) => ({ rating, ids: ["a", "a"] }));
  history.push({ rating: 1, ids: ["b"] }, { rating: 5, ids: ["b"] });
  assert.deepEqual(preferences(history), { a: 2, b: 0 });
  assert.deepEqual(preferences(history, false), {});
});

test("the kitchen clock announces the next pan before the braise, and respects pause and expiry", () => {
  const dishes = ["braised-pork", "garlic-lettuce"].map(dish);
  const minute = 60000;
  const session = {
    phase: "run",
    running: [{ dish: 0, step: 3, id: "0:3", until: 56 * minute }],
    completed: ["0:0", "0:1", "0:2", "1:0"],
    pausedAt: 0,
    startedAt: 0,
  };
  assert.deepEqual(clockStatus(dishes, session, 51 * minute), { dish: 1, ms: minute, next: true });
  assert.deepEqual(clockStatus(dishes, session, 52 * minute), { dish: 1, ms: 0, next: true });
  assert.deepEqual(clockStatus(dishes, session, 57 * minute), { dish: 0, ms: -minute, paused: false });
  assert.deepEqual(clockStatus(dishes, { ...session, pausedAt: 50 * minute }, 57 * minute), {
    dish: 0,
    ms: 6 * minute,
    paused: true,
  });
  assert.equal(clockStatus(dishes, { ...session, phase: "review" }), null);
  assert.equal(clockStatus(dishes, { ...session, running: [] }), null);
});

test("Chat reuses only matching local content and never serializes a private identifier or note", () => {
  const local = {
    ...structuredClone(dish("cucumber")),
    id: "u-private",
    photo: "private-media",
    note: "private-note",
  };
  const snapshot = mealContext({ dishes: [local], servings: 2 });
  assert.doesNotMatch(JSON.stringify(snapshot), /private/);
  const first = parseHandoff({ snapshot });
  assert.notEqual(first.dishes[0].id, local.id);
  assert.equal(parseHandoff({ snapshot }, [local]).dishes[0], local);
  assert.equal(parseHandoff({ snapshot }, first.dishes).dishes[0].id, first.dishes[0].id);
  assert.equal(parseHandoff({ snapshot: { items: [...snapshot.items, ...snapshot.items] } }), null);
  local.steps[0].minutes++;
  assert.notEqual(parseHandoff({ snapshot }, [local]).dishes[0].id, local.id);
});

test("a Chat swap can choose a slot and servings but cannot inject a replacement", () => {
  const snapshot = mealContext({ dishes: ["tomato-egg", "cucumber"].map(dish), servings: 2 });
  const trial = (swap, servings = 3) =>
    parseHandoff({ snapshot, text: JSON.stringify({ version: 2, swap, servings, ids: ["other"] }) });
  assert.equal(trial(1).swap, 1);
  assert.equal(trial(1).servings, 3);
  assert.deepEqual(
    trial(1).dishes.map((d) => d.id),
    ["tomato-egg", "cucumber"],
  );
  for (const record of [trial(0, 0), trial(0, 13), trial(2), trial(-1), trial("1"), trial(0.5)]) {
    assert.equal(record.invalidTrial, true);
    assert.equal(record.swap, undefined);
    assert.equal(record.servings, 2);
  }
});

test("changing the entire dinner preserves requested counts rather than trying a single replacement", () => {
  const source = { catalog: recipes, home: { ids: ["tomato-egg"], servings: 2 } };
  for (const text of [
    "\u665a\u996d\u6539\u6210\u4e24\u83dc\u4e00\u6c64",
    "Change dinner to two dishes and a soup",
    "Two dishes plus one soup for three",
  ]) {
    const plan = readIntent(text, source);
    assert.equal(plan.swap, undefined);
    assert.equal(plan.count, 3);
    assert.equal(plan.soups, 1);
  }
  assert.equal(readIntent("Two dishes including one soup", source).count, 2);
  assert.equal(readIntent("Two dishes and a soup in 30 minutes. No nuts.", source).uncertain, true);
  assert.equal(readIntent("No shopping", source).uncertain, undefined);
});

test("ingredient-specific Chinese counters survive scaling and Chat while keeping the same unit", () => {
  const menu = { dishes: [dish("cucumber")], servings: 2, lang: "zh" };
  const snapshot = mealContext(menu);
  assert.match(snapshot.items[0].detail, /1\u6839/);
  const restored = parseHandoff({ snapshot });
  assert.equal(restored.dishes[0].ingredients.find((item) => item.key === "cucumber").unit, "pc");
});

test("shopping and prep share rounded purchases across reloads without changing stock early", () => {
  const dinner = ["soy-eggs", "ribbons", "tomato-broth"].map(dish);
  const pantry = [food("egg", 3), food("tomato", 2), food("cucumber", 1), food("garlic", 2, "clove")];
  const list = groceries(dinner, 3, pantry);
  const cucumber = list.find((i) => i.key === "cucumber");
  const tomato = list.find((i) => i.key === "tomato");
  const state = restoreCooking(dinner, 3, list);
  assert.equal(cucumber.need, 0.5);
  assert.equal(shoppingLine(cucumber).remaining, 1);
  state.bought = markPurchase([], cucumber, true);
  const resumed = restoreCooking(dinner, 3, list, JSON.parse(JSON.stringify(state)));
  assert.equal(shoppingLine(cucumber, resumed.bought).done, true);
  assert.equal(shoppingLine(tomato, resumed.bought).done, false);
  assert.deepEqual(markPurchase(resumed.bought, cucumber, false), []);
  assert.deepEqual(markPurchase(resumed.bought, cucumber, true), [food("cucumber", 1)]);
  const bought = markPurchase(resumed.bought, tomato, true);
  assert.deepEqual(consumeStock(addPurchases(pantry, bought), dinner, 3), [
    food("cucumber", 0.5),
    food("garlic", 2, "clove"),
  ]);
  assert.equal(pantry[2].qty, 1);
  assert.deepEqual(restoreCooking(dinner, 2, list, resumed).bought, []);
});

test("a revised shortage only orders the difference in the matching unit", () => {
  const bought = [food("tomato", 1), food("tomato", 150, "g")];
  const row = { ...food("tomato", 3), need: 1.5 };
  assert.equal(shoppingLine(row, bought).remaining, 1);
  assert.deepEqual(markPurchase(bought, row, true), [food("tomato", 150, "g"), food("tomato", 2)]);
  for (const key of ["assumed", "verify", "optional"]) {
    const skip = { ...row, [key]: true };
    assert.equal(shoppingLine(skip, bought), null);
    assert.deepEqual(markPurchase(bought, skip, true), bought);
  }
});

test("a complete pantry main respects explicit dish counts and excludes missing ingredients", () => {
  const propose = (source, manualCount = false) => {
    const parsed = readIntent(source, { catalog: recipes, home: {} });
    return proposeMenu({
      catalog: recipes,
      home: {},
      draft: { count: 2, servings: 2, mode: "flex", limit: 30 },
      parsed,
      pins: [],
      manualCount,
      pantry: parsed.pantry,
    }).patch.ids;
  };
  const request = "I have 3 eggs and 2 tomatoes.";
  assert.deepEqual(propose(request), ["tomato-egg"]);
  assert.deepEqual(propose("I have 4 eggs and 3 tomatoes."), ["tomato-egg"]);
  assert.equal(propose(request + " Make two dishes.").length, 2);
  assert.equal(propose(request, true).length, 2);
  assert.equal(propose("I have 1 egg and 1 tomato.").length, 2);
});

test("the kitchen ticket reflects a purchase, an in-progress meal and a saved dinner", () => {
  const home = {
    lang: "en",
    favorites: [],
    locked: [],
    servings: 2,
    ids: ["tomato-egg"],
    pantry: [food("tomato", 2)],
    number: 1,
  };
  const render = (patch = {}) =>
    kitchen({
      home: { ...home, ...patch },
      catalog: recipes,
      dishes: home.ids.map(dish),
      write: true,
      t: (en) => en,
    });
  assert.match(render(), /1 to buy/);
  const session = { bought: [food("egg", 3)], checked: [], phase: "run" };
  assert.match(render({ session }), /All set/);
  assert.match(render({ session }), /Resume/);
  assert.match(render({ session: { ...session, phase: "review" } }), /Add notes/);
  const saved = render({ served: true });
  assert.match(saved, /Next meal/);
  assert.doesNotMatch(saved, /data-action="(?:prep|lock|swap)"/);
});

test("English recipe headers separate model suggestions from explicit inventory", () => {
  const data = { catalog: recipes, home: {} };
  const suggested = { pantry: [food("egg", 3)] };
  assert.equal(readIntent("Ingredients: 3 eggs", data, suggested).pantry, undefined);
  assert.deepEqual(readIntent("I have 1 cucumber.\nIngredients needed: 3 eggs", data, suggested).pantry, [
    food("cucumber", 1),
  ]);
});

test("English counters use their plural labels without changing metric symbols", () => {
  for (const [unit, label] of Object.entries({
    pc: "pcs",
    clove: "cloves",
    bunch: "bunches",
    box: "boxes",
    cup: "cups",
    g: "g",
    ml: "ml",
  })) {
    assert.equal(measuredAmount(food("garlic", 2, unit)), "2 " + label);
  }
  assert.equal(measuredAmount(food("garlic", 1, "clove")), "1 clove");
  assert.equal(measuredAmount(food("cucumber", 1.5), "zh"), "1.5\u6839");
});
