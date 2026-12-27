const unitAliases = new Map([
  ["gram", ["g", 1]], ["grams", ["g", 1]], ["g", ["g", 1]],
  ["kilogram", ["g", 1000]], ["kilograms", ["g", 1000]], ["kg", ["g", 1000]],
  ["milliliter", ["ml", 1]], ["milliliters", ["ml", 1]], ["ml", ["ml", 1]],
  ["liter", ["ml", 1000]], ["liters", ["ml", 1000]], ["l", ["ml", 1000]],
  ["teaspoon", ["tsp", 1]], ["teaspoons", ["tsp", 1]], ["tsp", ["tsp", 1]],
  ["tablespoon", ["tbsp", 1]], ["tablespoons", ["tbsp", 1]], ["tbsp", ["tbsp", 1]],
  ["clove", ["clove", 1]], ["cloves", ["clove", 1]],
  ["leaf", ["leaf", 1]], ["leaves", ["leaf", 1]],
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
const plurals = new Map([["leaf","leaves"], ["clove","cloves"], ["cup","cups"]]);
export function ingredientAmount({ quantity, unit }) {
  if (quantity === null) return unit || "as needed";
  if (quantity > 1) unit = plurals.get(unit) ?? unit;
  const amount = number.format(quantity);
  return [amount === "0" && quantity > 0 ? quantity.toPrecision(2) : amount, unit].filter(Boolean).join(" ");
}

export function displayIngredient(item) {
  return item.name + " · " + ingredientAmount(item);
}

export function scalingNote(recipe, target) {
  if (target === recipe.servings || !recipe.steps.some(step => /\d/.test(step))) return "";
  return "Use the scaled ingredient list. The method keeps the original measurements.";
}

export function recipeText(recipe, target = recipe.servings) {
  const ingredients = shoppingList([{ recipe, servings: target }]);
  const note = scalingNote(recipe, target);
  return "# " + recipe.title + "\n\nServings: " + target + "\n\n## Ingredients\n" +
    ingredients.map(item => "- " + displayIngredient(item)).join("\n") +
    "\n\n## Steps\n" + (note ? note + "\n\n" : "") + recipe.steps.map((step, index) => (index + 1) + ". " + step).join("\n");
}

export function ingredientKey({ name, quantity, unit }) {
  return JSON.stringify([clean(name).toLowerCase(), unit, quantity]);
}

export function updateList(recipes, checked) {
  // A check only covers the original amount. A new total needs another look.
  const available = new Set(shoppingList(recipes).map(ingredientKey));
  return { recipes, checked: checked.filter(key => available.has(key)) };
}

export function listText({ recipes, checked }) {
  const lines = shoppingList(recipes).map(item =>
    (checked.includes(ingredientKey(item)) ? "- [x] " : "- [ ] ") + displayIngredient(item));
  return "# Shopping list\n\n" + lines.join("\n") + "\n";
}

export function parseSteps(text) {
  const steps = text.split("\n").map(step => step.trim()).filter(Boolean);
  if (!steps.length || steps.length > 30 || steps.some(step => step.length > 700)) {
    throw new Error("Add 1 to 30 steps, with at most 700 characters per step.");
  }
  return steps;
}

const numericPrefix = /^((?:\d+ )?\d+\/\d+|\d+(?:\.\d+)?)\s*(.*)$/u;
const unmeasured = /(?:\b(?:as needed|to taste|as required)|\u9002\u91cf|\u5c11\u8bb8)$/iu;
const kitchenUnits = /^(?:slices?|pieces?|sticks?|sprigs?|pinch(?:es)?|oz|pounds?|lbs?|ounces?|cans?|packs?|bunch(?:es)?|\u514b|\u6beb\u5347|\u4e2a|\u52fa|\u676f|\u7247)$/iu;

// Small models sometimes copy "1/2 cup oats" into the name or "1/2 cup" into quantity.
function splitMeasurement(text) {
  const match = text.match(numericPrefix);
  if (!match || /^[^ \p{L}]/u.test(match[2])) return null;
  return { quantity: match[1], rest: match[2] };
}

function fromIngredientLine(line) {
  const unscaled = line.match(unmeasured);
  if (unscaled && !/\d/.test(line)) {
    const name = line.slice(0, unscaled.index).trim().replace(/,$/, "");
    return name ? { name, quantity: null, unit: "" } : null;
  }
  const prefix = splitMeasurement(line);
  if (prefix?.rest) {
    if (/\d/.test(prefix.rest)) return null;
    const [first, ...rest] = prefix.rest.split(/\s+/);
    const hasUnit = rest.length && (unitAliases.has(first.toLowerCase()) || kitchenUnits.test(first));
    return { name: hasUnit ? rest.join(" ") : prefix.rest, quantity: prefix.quantity, unit: hasUnit ? first : "" };
  }
  const suffix = line.match(/^([^\d]+?)\s*((?:\d+ )?\d+\/\d+|\d+(?:\.\d+)?)\s*(\p{L}*)$/u);
  return suffix ? { name: suffix[1].trim(), quantity: suffix[2], unit: suffix[3] } : null;
}

// When a labelled list is unambiguous, retain each original measurement even
// if a small model omits an ingredient, invents a quantity or drops a unit.
function sourceSections(lines, end) {
  const start = lines.findIndex(line => /^(?:ingredients|\u98df\u6750|\u7528\u6599|\u6750\u6599)[:\uff1a]?$/i.test(line));
  if (start === -1 || end <= start + 1) return null;
  const rows = lines.slice(start + 1, end).map(line => fromIngredientLine(line.replace(/^[-*]\s+/, "")));
  return rows.every(Boolean) && end < lines.length - 1
    ? { ingredients: rows, steps: lines.slice(end + 1) } : null;
}

// For a short mixing recipe, use the source only if the entire method is
// accounted for. A garnish, extra step or ambiguous measure needs review.
function measuredMethod(lines) {
  const match = lines.slice(1).join(" ").match(/^(?:serves|servings?:?)\s+\d{1,4}\.\s+((?:mix|combine|blend|whisk)\s+.+)$/i);
  if (!match) return null;
  const steps = match[1].split(/(?<=\.)\s+/);
  const finish = /^(?:(?:mix|stir|blend|shake|whisk)(?: gently| well)?|chill|serve(?: cold| hot| warm| chilled| immediately)?)$/i;
  for (const step of steps.slice(1)) {
    if (!step.replace(/\.$/, "").split(/\s+and\s+/i).every(part => finish.test(part))) return null;
  }
  const parts = steps[0].replace(/^\w+\s+/, "").replace(/\.$/, "").split(/,\s+(?:and\s+)?|\s+(?:and|with)\s+/i);
  if (parts.length < 2) return null;
  const ingredients = [];
  for (const part of parts) {
    const item = fromIngredientLine(part);
    if (!item?.unit || !splitMeasurement(part)) return null;
    item.name = item.name.replace(/^of\s+/i, "");
    if (!/^\p{L}[\p{L} '-]*$/u.test(item.name) ||
        /\b(?:or|for|with|until|then|into|over|to|in|as|plus|except|without)\b/i.test(item.name)) return null;
    ingredients.push(item);
  }
  return { ingredients, steps };
}

// For prose, only correct an amount when a single occurrence of the ingredient
// follows a measured unit, so "water" cannot match "watermelon" or a second use.
function matchSourceAmount(item, source) {
  const [before, after, repeated] = source.toLowerCase().split(item.name.toLowerCase(), 3);
  if (after === undefined || repeated !== undefined || /^[\p{L}\d]/u.test(after)) return item;
  const match = before.match(/(?:^|\s)((?:\d+ )?\d+\/\d+|\d+(?:\.\d+)?)\s*(\p{L}+)\s+(?:of\s+)?$/u);
  if (!match || (!unitAliases.has(match[2]) && !kitchenUnits.test(match[2]))) return item;
  return { name: item.name, quantity: match[1], unit: match[2] };
}

function modelIngredient(item) {
  if (!item || typeof item.name !== "string" || typeof (item.unit ?? "") !== "string") {
    throw new Error("Check the generated ingredients.");
  }
  const name = item.name.replace(/[|\n\r]/g, " ").trim();
  if (!name) throw new Error("An ingredient is missing a name.");
  let unit = (item.unit ?? "").replace(/[|\n\r]/g, " ").trim();
  let quantity = item.quantity ?? null;
  if (typeof quantity === "string") {
    const text = quantity.trim();
    if (!text || unmeasured.test(text)) quantity = null;
    else {
      const measured = splitMeasurement(text);
      if (!measured || (unit && measured.rest && unit.toLowerCase() !== measured.rest.toLowerCase())) {
        throw new Error("Separate the amount and unit for " + name + ".");
      }
      quantity = measured.quantity;
      unit ||= measured.rest;
    }
  } else if (quantity !== null && typeof quantity !== "number") {
    throw new Error("Check the generated ingredients.");
  }
  const embedded = fromIngredientLine(name);
  return embedded ? { ...embedded, unit: embedded.unit || unit } : { name, unit, quantity };
}

function sourceYield(text) {
  const match = text.match(/\b(?:serves|servings?|yield|portions?)\s*[:=]?\s*(\d{1,4})\b(?!\s*[-\u2013.]\s*\d)|(\d{1,4})\s*(?:servings?|portions?|people|\u4eba\u4efd|\u4eba\u524d)/i);
  return match?.[1] ?? match?.[2];
}

const stepPrefix = /^(?:step\s+)?(\d{1,2})[.):\u3001\uff0e\uff1a](?!\d)\s*/i;

export function suggestedRecipe(answer, source = "") {
  const lines = source.split(/\r?\n/).map(line => line.trim().replace(/^#+\s*/, "")).filter(Boolean);
  const end = lines.findIndex(line => /^(?:method|steps|directions|instructions|\u505a\u6cd5|\u6b65\u9aa4)[:\uff1a]?$/i.test(line));
  const compact = end < 0 ? measuredMethod(lines) : null;
  const sections = compact ?? sourceSections(lines, end);
  // A complete numbered method is stronger evidence than a model paraphrase.
  // Do not silently copy trailing site navigation or a partial list.
  const method = end >= 0 ? lines.slice(end + 1) : [];
  const numbered = method.length && method.every((line, i) => {
    const match = line.match(stepPrefix);
    return match && Number(match[1]) === i + 1 && match[0].length < line.length;
  });
  if (answer === null) {
    if (!sections) return null;
    answer = sections;
  }
  const instructions = numbered ? method : compact?.steps ?? answer.steps;
  if (!Array.isArray(answer.ingredients) || !Array.isArray(instructions) ||
      !instructions.every(step => typeof step === "string" && step.trim())) {
    throw new Error("The model did not return a usable recipe.");
  }
  const [originalTitle, second = ""] = lines;
  const modelTitle = typeof answer.title === "string" ? answer.title.replace(/[\r\n]/g, " ").trim() : "";
  const title = originalTitle && (sourceYield(second) || /^ingredients\b/i.test(second))
    ? originalTitle : modelTitle || originalTitle;
  const stated = source ? sourceYield(source) : answer.servings;
  const servings = stated == null ? "" : portions(stated);
  const cleaned = sections?.ingredients ?? answer.ingredients.map(item => matchSourceAmount(modelIngredient(item), source));
  const ingredients = ingredientLines(ingredientText(cleaned));
  const steps = parseSteps(instructions.join("\n").split(/\r?\n/)
    .map(step => step.trim().replace(stepPrefix, ""))
    .join("\n"));
  if (!title || title.length > 120 || ingredientText(ingredients).length > 8500 || steps.join("\n").length > 8500) {
    throw new Error("The generated recipe does not fit the editor. Try a shorter source.");
  }
  return { title, servings, ingredients, steps };
}
