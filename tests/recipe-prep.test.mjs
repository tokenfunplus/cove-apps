import assert from "node:assert/strict";
import { test } from "node:test";
import {
  displayIngredient, ingredientLines, ingredientText, portions, shoppingList,
} from "../apps/cove/recipe-prep/versions/0.1.0/package/recipe-rules.js";

test("serving scales combine compatible quantities and keep unmeasured ingredients visible", () => {
  const first = { servings: 2, ingredients: ingredientLines("Flour | 1/2 | kg\nMilk | 1 1/2 | cups\nSalt") };
  const second = { servings: 3, ingredients: ingredientLines("flour | 300 | grams\nMilk | 200 | ml\nSalt") };
  const items = shoppingList([{ recipe: first, servings: 4 }, { recipe: second, servings: 3 }]);
  assert.deepEqual(items.map(displayIngredient), ["Flour · 1300 g", "Milk · 3 cup", "Milk · 200 ml", "Salt · as needed"]);
  assert.deepEqual(ingredientLines(ingredientText(first.ingredients)), first.ingredients);
});

test("invalid or zero quantities and yields are rejected before scaling", () => {
  for (const invalid of ["0", "2.5", "", "1/2", "Infinity"]) {
    assert.throws(() => portions(invalid), /whole number/);
  }
  for (const line of ["Milk | 1/0 | L", "Milk | -5 | ml", "Milk | lots | ml", "Milk | 1 | l | extra"]) {
    assert.throws(() => ingredientLines(line), /ingredient line/);
  }
});
