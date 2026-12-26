import { actionButton, bind, byId, element, getEntry, status } from "./kit.js";

const weekday = new Intl.DateTimeFormat("en", { weekday:"short" });
const dateLabel = new Intl.DateTimeFormat("en", { month:"short", day:"numeric" });
const fullDate = new Intl.DateTimeFormat("en", { weekday:"long", month:"long", day:"numeric", year:"numeric" });

export function localDay(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}

export function weekDates(start = new Date(), offset = 0) {
  const first = start.getDate() - (start.getDay()+6)%7 + offset*7;
  // Local noon avoids UTC rollover and changes in daylight saving time.
  return Array.from({length:7}, (_,i) => new Date(start.getFullYear(),start.getMonth(),first+i,12));
}

export function mealTotals(meals) {
  const totals = new Map();
  for (const {recipe, servings} of meals) totals.set(recipe, (totals.get(recipe) || 0) + servings);
  return totals;
}

export function createWeek({ current, example, openMeal, confirm, shop }) {
  let dates = weekDates();
  let meals = [];
  let selected;
  const mealOn = date => meals.find(row => row.day === localDay(date));
  const title = meal => meal.recipe === example.id ? example.recipe.title : meal.title;
  function selectDay(date) {
    selected = date;
    byId("day-info").hidden = !date;
    for (const [index, button] of Array.from(byId("week-days").children).entries()) {
      button.setAttribute("aria-pressed", String(dates[index] === date));
    }
    if (!date) return;
    const {active, servings} = current();
    const meal = mealOn(date);
    byId("day-name").textContent = fullDate.format(date);
    byId("day-meal").textContent = meal ? title(meal) + " · serves " + meal.servings : "No meal yet";
    byId("open-meal").hidden = !meal;
    byId("clear-day").hidden = !meal;
    byId("plan-day").hidden = active.preview || (meal?.recipe === active.id && meal.servings === servings);
    byId("plan-day").textContent = (meal ? "Replace with this recipe" : "Add this recipe") + " · " + servings;
  }
  function render() {
    const today = localDay(new Date());
    byId("range").textContent = dateLabel.format(dates[0]) + " – " + dateLabel.format(dates[6]);
    byId("week-days").replaceChildren(...dates.map(date => {
      const meal = mealOn(date);
      const label = fullDate.format(date) + (meal ? " · " + title(meal) + " for " + meal.servings : " · empty");
      const button = actionButton("", () => selectDay(selected === date ? null : date));
      button.title = label;
      button.setAttribute("aria-label", label);
      button.dataset.planned = String(!!meal);
      if (today === localDay(date)) button.setAttribute("aria-current","date");
      button.append(element("small", weekday.format(date)), element("span", date.getDate()));
      return button;
    }));
    const preview = current().active.preview;
    byId("pick-hint").hidden = meals.length > 0 && !preview;
    byId("pick-hint").textContent = preview ? "Save the recipe to plan a meal." : "Pick a day to plan this meal.";
    byId("shop-week").hidden = meals.length === 0;
    selectDay(selected);
  }
  async function refresh(next = dates, stillCurrent) {
    const rows = await cove.sql.query(
      "SELECT p.day, p.recipe, p.servings, p.revision, e.title FROM meal_plan p LEFT JOIN entries e ON e.id = p.recipe WHERE p.day BETWEEN ? AND ? ORDER BY p.day",
      [localDay(next[0]), localDay(next[6])]);
    if (stillCurrent && (!stillCurrent() || JSON.stringify(rows) === JSON.stringify(meals))) return;
    if (dates !== next) selected = null;
    dates = next;
    meals = rows;
    render();
  }
  async function assign(remove) {
    const day = localDay(selected);
    const before = mealOn(selected);
    const {active, servings} = current();
    if (before && !await confirm((remove ? "Remove " : "Replace ") + title(before) + " on " +
          dateLabel.format(selected) + "? Your shopping list stays unchanged.", "Change meal plan?")) return;
    const result = remove
      ? await cove.sql.execute("DELETE FROM meal_plan WHERE day = ? AND revision = ? AND recipe = ?", [day, before.revision, before.recipe])
      : before
        ? await cove.sql.execute("UPDATE meal_plan SET recipe = ?, servings = ?, revision = revision + 1 WHERE day = ? AND revision = ? AND recipe = ?",
          [active.id, servings, day, before.revision, before.recipe])
        : await cove.sql.execute("INSERT OR IGNORE INTO meal_plan (day,recipe,servings,revision) VALUES (?,?,?,1)", [day, active.id, servings]);
    selected = null;
    await refresh();
    if (result.changes !== 1) throw new Error("The week changed elsewhere. Check the refreshed plan.");
    status(remove ? "Meal removed." : "Meal planned. Use Shop week to combine the ingredients.");
  }
  bind("past-week", () => refresh(weekDates(dates[0],-1)));
  bind("future-week", () => refresh(weekDates(dates[0],1)));
  bind("plan-day", () => assign(false));
  bind("clear-day", () => assign(true));
  bind("open-meal", () => openMeal(mealOn(selected)));
  bind("shop-week", async () => {
    await refresh();
    if (!meals.length) throw new Error("No meals left in this week.");
    const recipes = [];
    for (const [id, servings] of mealTotals(meals)) {
      const recipe = id === example.id ? example.recipe : (await getEntry(id)).body;
      recipes.push({ id, recipe:{title:recipe.title,servings:recipe.servings,ingredients:recipe.ingredients}, servings });
    }
    await shop(recipes);
  });
  return { refresh, reset:() => { selected = null; render(); }, rescale:() => selectDay(selected) };
}
