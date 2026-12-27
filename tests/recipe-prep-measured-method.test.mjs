import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ingredientLines, listText, recipeText, suggestedRecipe,
} from "../apps/cove/recipe-prep/versions/0.4.1/package/recipe-rules.js";

const source = "Lime cooler\nServes 4. Mix 400 ml sparkling water with 40 ml lime juice. Stir gently and serve cold.";
const partial = {
  title: "Lime cooler", servings: 4,
  ingredients: [{ name: "Lime juice", quantity: "40", unit: "ml" }],
  steps: ["Mix sparkling water with lime juice. Stir gently. Serve cold."],
};

test("a compact measured method survives invalid output and a missing ingredient", () => {
  const expected = {
    title: "Lime cooler", servings: 4,
    ingredients: ingredientLines("sparkling water | 400 | ml\nlime juice | 40 | ml"),
    steps: ["Mix 400 ml sparkling water with 40 ml lime juice.", "Stir gently and serve cold."],
  };
  for (const answer of [null, partial]) {
    const recipe = suggestedRecipe(answer, source);
    assert.deepEqual(recipe, expected);
    const shopping = listText({ recipes: [{ recipe, servings: 8 }], checked: [] });
    assert.match(shopping, /sparkling water .*800 ml/);
    assert.match(shopping, /lime juice .*80 ml/);
    assert.match(recipeText(recipe, 8), /method keeps the original measurements/);
  }
});

test("fractions, decimals and a complete measured series retain their units", () => {
  const recipe = suggestedRecipe(null, "Dressing\nServes 2.\nWhisk 1/2 cup of oil, 1.5 tbsp vinegar, and 1 tsp mustard. Serve.");
  assert.deepEqual(recipe.ingredients, ingredientLines("oil | 1/2 | cup\nvinegar | 1.5 | tbsp\nmustard | 1 | tsp"));
  assert.equal(recipe.steps.length, 2);
});

test("ambiguous amounts and additional instructions disable compact recovery completely", () => {
  for (const method of [
    "Mix 1-2 cups milk with 2 tsp cocoa.",
    "Mix 1 cup milk with cocoa.",
    "Mix 1 cup milk with 2 tsp cocoa or cinnamon.",
    "Mix 1 cup milk with 2 tsp cocoa and sugar.",
    "Mix 1 cup milk with 2 tsp cocoa. Add 3 g sugar.",
    "Mix 1 cup milk with 2 tsp cocoa. Serve with cookies.",
    "Mix 1 cup milk with 2 tsp cocoa. Serve.\nMore recipes",
    "Stir 1 cup milk for 2 minutes.",
  ]) {
    assert.equal(suggestedRecipe(null, "Drink\nServes 2. " + method), null, method);
  }
});

test("labelled recipes still preserve fractions, unknown yield, unmeasured items and numbered methods", () => {
  const heading = "Honey toast\nIngredients:\n2 slices bread\n1 1/2 tsp honey\nSalt to taste\nMethod:\n";
  const recipe = suggestedRecipe(null, heading + "1. Toast the bread.\n2. Drizzle with honey.");
  assert.equal(recipe.servings, "");
  assert.deepEqual(recipe.ingredients, ingredientLines("bread | 2 | slices\nhoney | 1.5 | tsp\nSalt"));
  assert.deepEqual(recipe.steps, ["Toast the bread.", "Drizzle with honey."]);
});
