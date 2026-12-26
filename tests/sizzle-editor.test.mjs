import test from "node:test";
import assert from "node:assert/strict";
import { checkedDraft, parseRecipeText } from "../apps/cove/sizzle/versions/0.1.12/package/editor.js";
import { mealContext, parseHandoff } from "../apps/cove/sizzle/versions/0.1.12/package/sharing.js";

const data = {
  name: "Test recipe", category: "side", servings: 1,
  ingredients: [{ key: "tomatoes", qty: 1, unit: "pc" }, { key: "Peppercorn", qty: null, unit: "", optional: true }],
  steps: [{ text: "Chop.", tool: "board", minutes: 3 }, { text: "Rest.", minutes: 2, passive: true }],
};

test("model drafts are projected into the local schema and round-trip through a reviewed selection", () => {
  const dish = checkedDraft({
    ...data, id: "u-0000000000000000", note: "secret", photo: "secret",
    source: { url: "https://example.test" },
  });
  assert.equal(dish.ingredients[0].key, "tomato");
  assert.equal(dish.ingredients[1].qty, null);
  assert.equal(dish.ingredients[1].optional, true);
  assert.equal(dish.steps[0].tool, "board");
  assert.equal(dish.steps[1].tool, "none");
  assert.equal(dish.steps[1].passive, true);
  assert.deepEqual(dish.name, { en: data.name, zh: data.name });
  for (const key of ["id", "photo", "note", "source"]) assert.ok(!(key in dish));
  const snapshot = mealContext({ dishes: [dish], lang: "zh", servings: 2 });
  assert.deepEqual(parseHandoff({ snapshot }).dishes[0].steps, dish.steps);
});

test("manual and model drafts reject missing fields and unsafe or unbounded values", () => {
  assert.equal(checkedDraft(null), null);
  for (const fields of [
    { name: " " }, { name: "x".repeat(61) }, { category: "cake" },
    { servings: 13 }, { servings: 1.5 }, { servings: "2" }, { servings: 0 },
    { ingredients: [] }, { steps: [] }, { steps: Array(21).fill(data.steps[0]) },
    { ingredients: Array(25).fill(data.ingredients[0]) },
    ...[{ key: "__proto__" }, { key: "constructor" }, { key: "  " }, { key: "x".repeat(41) },
      { unit: "x".repeat(11) }, { qty: 0 }, { qty: Infinity }, { qty: 10001 }, { qty: "1" }, { optional: "true" }]
      .map(fields => ({ ingredients: [{ ...data.ingredients[0], ...fields }] })),
    ...[{ text: " " }, { text: "x".repeat(321) }, { tool: "other" }, { minutes: 0 }, { minutes: 181 },
      { minutes: 1.5 }, { passive: "true" }].map(fields => ({ steps: [{ ...data.steps[0], ...fields }] })),
  ]) assert.equal(checkedDraft({ ...data, ...fields }), null);
});

test("English text import handles Markdown lists, measures, unnamed amounts and inline directions", () => {
  const draft = parseRecipeText([
    "# Sunday toast", "Serves 4", "**Ingredients**",
    "- 2 eggs", "- 1 1/2 tbsp milk", "- 50 g butter", "- salt to taste (optional)",
    "## Method", "1. Whisk eggs and milk. 2. Cook for 7 minutes.", "Notes: Serve warm.",
  ].join("\r\n"));
  assert.equal(draft.name.en, "Sunday toast");
  assert.equal(draft.category, "staple");
  assert.equal(draft.servings, 4);
  assert.deepEqual(draft.ingredients.map(({ key, qty, unit }) => [key, qty, unit]),
    [["egg", 2, "pc"], ["milk", 1.5, "tbsp"], ["butter", 50, "g"], ["salt", null, "g"]]);
  assert.ok(draft.ingredients[3].optional);
  assert.deepEqual(draft.steps.map(step => step.minutes), [5, 7]);
});

test("Chinese recipe notes accept both quantity orders, optional seasonings and duration hints", () => {
  const draft = parseRecipeText([
    "\u756a\u8304\u7092\u86cb\uff083\u4eba\u4efd\uff09",
    "\u98df\u6750\uff1a\u4e24\u4e2a\u756a\u8304\uff0c\u9e21\u86cb3\u4e2a\uff0c\u76d0\u9002\u91cf\uff08\u53ef\u9009\uff09",
    "\u505a\u6cd5\uff1a1.\u6253\u86cb", "2.\u70924\u5206\u949f",
  ].join("\n"));
  assert.equal(draft.name.zh, "\u756a\u8304\u7092\u86cb");
  assert.equal(draft.servings, 3);
  assert.deepEqual(draft.ingredients.map(({ key, qty }) => [key, qty]), [["tomato", 2], ["egg", 3], ["salt", null]]);
  assert.ok(draft.ingredients[2].optional);
  assert.equal(draft.steps[1].minutes, 4);
});

test("a partial local import can be corrected, surplus rows and invalid fractions do not silently disappear", () => {
  assert.equal(parseRecipeText("Unstructured idea"), null);
  assert.equal(parseRecipeText("Title\nIngredients: 1/0 cup flour"), null);
  assert.equal(parseRecipeText("Title\nIngredients:\n" + "1 egg\n".repeat(25)), null);
  assert.equal(parseRecipeText("Title\nMethod:\n" + "Stir.\n".repeat(21)), null);
  assert.equal(parseRecipeText("x".repeat(60001)), null);
  const partial = parseRecipeText("Ingredients: banana, 2 eggs");
  assert.equal(partial.ingredients[0].key, "banana");
  assert.equal(partial.ingredients[0].qty, null);
  assert.equal(partial.steps.length, 0);
  assert.equal(partial.name.en, "");
});

test("recipe import separates common count words from English food names", () => {
  const recipe = parseRecipeText("Salad\nIngredients: 1 head of lettuce, 2 cloves garlic, 1 bunch scallions\nMethod: Toss.");
  assert.deepEqual(recipe.ingredients.map(({ key, unit, qty }) => [key, unit, qty]), [
    ["lettuce", "pc", 1], ["garlic", "clove", 2], ["scallion", "bunch", 1],
  ]);
});
