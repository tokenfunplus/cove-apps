import {
  byId, value, setValue, textInput, required, status, bind, start, actionButton, element,
  generate, parseObject, putEntry, getEntry, renderEntries, download, share, clip,
} from "./kit.js";
import { importText } from "./import-text.js";
import { portions, ingredientLines, ingredientText, shoppingList, displayIngredient } from "./recipe-rules.js";

let current = null;
let stepText = "";
let voice = "en-US";
const basket = new Map();

function record() {
  const title = textInput("title", "Recipe name");
  const servings = portions(value("servings"));
  const ingredients = ingredientLines(value("ingredients"));
  const steps = value("steps").split("\n").map(step => step.trim()).filter(Boolean);
  if (!steps.length || steps.length > 30 || steps.some(step => step.length > 700)) {
    throw new Error("Add 1 to 30 steps, with at most 700 characters per step.");
  }
  return { title, servings, ingredients, steps };
}

function reference(recipe, target = recipe.servings) {
  const ingredients = shoppingList([{ recipe, servings: target }]);
  return "# " + recipe.title + "\n\nServings: " + target + "\n\n## Ingredients\n" +
    ingredients.map(item => "- " + displayIngredient(item)).join("\n") +
    "\n\n## Steps\n" + recipe.steps.map((step, index) => (index + 1) + ". " + step).join("\n");
}

function renderCooking(recipe) {
  const target = portions(value("target-servings"));
  const steps = byId("cooking-steps");
  const ingredients = shoppingList([{ recipe, servings: target }]);
  byId("scaled").replaceChildren(...ingredients.map(item => element("li", displayIngredient(item))));
  const buttons = [];
  steps.replaceChildren(...recipe.steps.map((step, index) => {
    const li = element("li");
    const button = actionButton(step, () => {
      stepText = step;
      for (const [position, item] of buttons.entries()) item.setAttribute("aria-pressed", String(position === index));
      status("Selected step " + (index + 1) + ".");
    });
    button.setAttribute("aria-pressed", String(index === 0));
    buttons.push(button);
    li.append(button);
    return li;
  }));
  stepText = recipe.steps[0];
}

function renderBasket() {
  const selected = byId("selected-recipes");
  const ingredients = shoppingList(basket.values());
  selected.replaceChildren(...[...basket].map(([key, { recipe, servings }]) => {
    const button = actionButton(recipe.title + " (" + servings + ") · Remove", () => {
      basket.delete(key);
      renderBasket();
    });
    return button;
  }));
  byId("shopping").replaceChildren(...ingredients.map(item => element("li", displayIngredient(item))));
  byId("basket-empty").hidden = basket.size > 0;
}

function fill(recipe) {
  setValue("title", recipe.title);
  setValue("servings", recipe.servings);
  setValue("target-servings", recipe.servings);
  setValue("ingredients", ingredientText(recipe.ingredients));
  setValue("steps", recipe.steps.join("\n"));
  renderCooking(recipe);
}

async function open(id) {
  const saved = await getEntry(id);
  current = saved;
  fill(saved.body);
  setValue("source");
  status("Opened a saved recipe.");
}

const refresh = () => renderEntries(open, "Saved recipes will appear here.");

bind("import-source", () => importText("source"));
bind("extract", async () => {
  const answer = parseObject(await generate(
    "Transcribe this recipe into JSON. Fields: title (string), servings (integer), ingredients (array of objects with name string, quantity positive numeric or null for unspecified, and unit string or empty), steps (array of one-line strings). Keep source language, quantities, and ordering. Use servings null if the source gives no yield. Do not invent ingredients or translate units.",
    { recipeText: textInput("source", "Recipe text") },
  ));
  if (!(typeof answer.title === "string" && Array.isArray(answer.ingredients) && Array.isArray(answer.steps)) ||
      !answer.steps.every(step => typeof step === "string")) throw new Error("The model did not return a usable recipe.");
  const cleaned = answer.ingredients.map(item => {
    if (!item || typeof item.name !== "string" || typeof item.unit !== "string" ||
        (item.quantity !== null && typeof item.quantity !== "number")) throw new Error("Check the generated ingredients.");
    return { name: item.name.replace(/[|\n\r]/g, " "), unit: item.unit.replace(/[|\n\r]/g, " "), quantity: item.quantity };
  });
  const servings = answer.servings === null ? "" : portions(answer.servings);
  const ingredients = ingredientLines(ingredientText(cleaned));
  setValue("title", required(answer.title.trim(), "Recipe name", 120));
  setValue("servings", servings);
  setValue("target-servings", servings);
  setValue("ingredients", ingredientText(ingredients));
  setValue("steps", required(answer.steps.map(step => step.replace(/[\n\r]/g, " ").trim()).join("\n"), "Steps", 8500));
  status(servings === "" ? "Check the ingredient list and enter the original yield." : "Check the proposed ingredients and steps.");
});
bind("preview", () => renderCooking(record()));
bind("save", async () => {
  const recipe = record();
  current = await putEntry(recipe.title, recipe, reference(recipe), current);
  await refresh();
  status("Recipe saved on this Mac.");
});
bind("basket", () => {
  if (!current) throw new Error("Save the recipe before adding it to the shopping list.");
  const recipe = record();
  basket.set(current.id, { recipe, servings: portions(value("target-servings")) });
  renderBasket();
  status("Shopping list updated.");
});
bind("export-shopping", () => {
  const ingredients = shoppingList(basket.values());
  if (!ingredients.length) throw new Error("Add at least one recipe to the shopping list.");
  return download("shopping-list.md", "# Shopping list\n\n" +
    ingredients.map(item => "- [ ] " + displayIngredient(item)).join("\n") + "\n");
});
bind("new", () => {
  current = null;
  stepText = "";
  for (const key of ["title", "source", "ingredients", "steps"]) setValue(key);
  setValue("servings", 2);
  setValue("target-servings", 2);
  byId("scaled").replaceChildren();
  byId("cooking-steps").replaceChildren();
  byId("title").focus();
});
for (const button of document.querySelectorAll("[data-voice]")) {
  bind(button.id, () => {
    voice = button.dataset.voice;
    for (const option of document.querySelectorAll("[data-voice]")) option.setAttribute("aria-pressed", String(option === button));
  });
}
bind("speak-step", async () => {
  if (!stepText) throw new Error("Preview prep and choose a step first.");
  await cove.speech.speak({ text: stepText, language: voice });
});
bind("send", () => share(clip(reference(record(), portions(value("target-servings"))), 3300)));
bind("export", () => download("recipe.md", reference(record(), portions(value("target-servings")))));
void start(refresh);
