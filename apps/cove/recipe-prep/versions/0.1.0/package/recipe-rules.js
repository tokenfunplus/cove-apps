const unitAliases = new Map([
  ["gram", ["g", 1]], ["grams", ["g", 1]], ["g", ["g", 1]],
  ["kilogram", ["g", 1000]], ["kilograms", ["g", 1000]], ["kg", ["g", 1000]],
  ["milliliter", ["ml", 1]], ["milliliters", ["ml", 1]], ["ml", ["ml", 1]],
  ["liter", ["ml", 1000]], ["liters", ["ml", 1000]], ["l", ["ml", 1000]],
  ["teaspoon", ["tsp", 1]], ["teaspoons", ["tsp", 1]], ["tsp", ["tsp", 1]],
  ["tablespoon", ["tbsp", 1]], ["tablespoons", ["tbsp", 1]], ["tbsp", ["tbsp", 1]],
  ["cup", ["cup", 1]], ["cups", ["cup", 1]],
]);

const clean = (text) => text.normalize("NFKC").trim().replace(/\s+/g, " ");

export function portions(value) {
  if (!/^\d+$/.test(String(value)) || +value < 1 || +value > 1000) {
    throw new Error("Servings must be a whole number between 1 and 1,000.");
  }
  return Number(value);
}

export function ingredientLines(text) {
  const ingredients = text.split("\n").map(line => line.trim()).filter(Boolean).map((line, index) => {
    const [rawName, rawAmount = "", rawUnit = "", ...extra] = line.split("|");
    const name = clean(rawName);
    const unit = clean(rawUnit).toLowerCase();
    const amountText = clean(rawAmount);
    const fraction = amountText.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
    const quantity = !amountText ? null : fraction
      ? Number(fraction[1] ?? 0) + Number(fraction[2]) / Number(fraction[3])
      : /^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(amountText) ? Number(amountText) : NaN;
    if (!name || name.length > 120 || unit.length > 32 || extra.length ||
        (quantity !== null && (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100000))) {
      throw new Error("Check ingredient line " + (index + 1) + ". Use name | amount | unit, such as oats | 1/2 | cup.");
    }
    return { name, quantity, unit };
  });
  if (!ingredients.length || ingredients.length > 80) throw new Error("Enter 1 to 80 ingredients.");
  return ingredients;
}

export function ingredientText(ingredients) {
  return ingredients.map(({ name, quantity, unit }) => quantity === null && !unit
    ? name
    : [name, quantity ?? "", unit].join(" | ")).join("\n");
}

export function shoppingList(recipes) {
  const totals = new Map();
  for (const { recipe, servings } of recipes) {
    const scale = servings / recipe.servings;
    for (const { name, quantity, unit } of recipe.ingredients) {
      const [base, conversion] = unitAliases.get(unit) ?? [unit, 1];
      const key = JSON.stringify([clean(name).toLowerCase(), base, quantity === null]);
      const sum = totals.get(key);
      if (sum && quantity !== null) sum.quantity += quantity * conversion * scale;
      else if (!sum) totals.set(key, { name, quantity: quantity === null ? null : quantity * conversion * scale, unit: base });
    }
  }
  return [...totals.values()].sort((a, b) => a.name.localeCompare(b.name));
}

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 4, useGrouping: false });
export function displayIngredient({ name, quantity, unit }) {
  if (quantity === null) return name + (unit ? " · " + unit : " · as needed");
  const amount = number.format(quantity);
  return [name + " ·", amount === "0" && quantity > 0 ? quantity.toPrecision(2) : amount, unit].filter(Boolean).join(" ");
}
