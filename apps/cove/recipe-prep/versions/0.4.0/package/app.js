import { sourceLink, practiceSource } from "./web-recipe.js";
import {
  byId, value, setValue, textInput, required, status, bind, start, actionButton, element,
  generate, parseObject, putEntry, getEntry, savedEntries, download, share, updateControls, idleToken,
} from "./kit.js";
import { createWeek } from "./week.js";
import { initTimers, mentioned, setTimerDefaults } from "./kitchen.js";
import { importText } from "./import-text.js";
import {
  portions, ingredientLines, ingredientText, shoppingList, ingredientAmount, recipeText, scalingNote,
  ingredientKey, listText, updateList, parseSteps, suggestedRecipe,
} from "./recipe-rules.js";

const sample = {
  title: "Tomato basil spaghetti",
  servings: 2,
  ingredients: ingredientLines("Spaghetti | 180 | g\nCherry tomatoes | 300 | g\nGarlic | 2 | cloves\nOlive oil | 2 | tbsp\nFresh basil | 8 | leaves\nSea salt"),
  steps: [
    "Halve the tomatoes, slice the garlic thinly and tear the basil leaves.",
    "Boil the spaghetti in salted water until just firm. Reserve a little pasta water before draining.",
    "Warm the oil in a skillet. Add the garlic and tomatoes, then cook until the tomatoes begin to burst.",
    "Toss in the spaghetti with a splash of pasta water. Finish with basil and season to taste.",
  ],
};

const example = { id: "example", recipe: sample };
let active = example;
let servings = sample.servings;
let step = 0;
let editing = false;
let dirty = false;
let createNew = false;
let entries = [];
let list;
let revision;
let incoming;
let editorLink = "";

function setOrigin(raw) {
  editorLink = sourceLink(raw);
  byId("source-edit").hidden = !editorLink;
  byId("edit-origin").textContent = editorLink;
}
bind("forget-url", () => { setOrigin(""); dirty = true; });
byId("original-url").onclick = event => event.target.select();

export async function practiceWebCapture() {
  if (incoming) {
    status("Review or dismiss the incoming recipe before practicing.", true);
    return;
  }
  if (idleToken() === null) throw new Error("Wait for the current edit to finish.");
  if (!await beginEdit(true, practiceSource)) return;
  fill(suggestedRecipe(null, practiceSource));
  status("Practice recipe · Check the ingredient amounts, then preview. Nothing is saved until you choose Save recipe.");
  byId("import").open = false;
  byId("title").focus();
}
let lastSelection;
let voice = "en-US";

const week = createWeek({
  current: () => ({ active, servings }),
  example,
  openMeal: ({ recipe, servings: target }) => openRecipe(recipe, target),
  confirm: confirmReplace,
  shop: async recipes => {
    const ids = new Set(recipes.map(item => item.id));
    const others = list.recipes.filter(item => !ids.has(item.id));
    if (others.length < list.recipes.length && !await confirmReplace(
      "The week's serving totals will replace matching recipes in your shopping list. Other recipes stay as they are.", "Update shopping?")) return;
    await changeList([...others,...recipes], list.checked);
    show("shopping-list");
  },
});
initTimers(() => active.recipe.title + " · step " + (step+1));

function show(view) {
  document.body.dataset.view = view;
  for (const name of ["recipe", "editor", "cooking", "shopping-list"]) byId(name).hidden = name !== view;
  for (const [name, selected] of [["recipe", ["recipe", "editor"].includes(view)], ["cook", view === "cooking"], ["shop", view === "shopping-list"]]) {
    byId(name + "-nav").setAttribute("aria-pressed", String(selected));
  }
  byId("recipe-tools").hidden = view !== "recipe";
  byId("sheet").hidden = false;
  window.scrollTo(0, 0);
}

for (const choice of byId("discard").querySelectorAll("button")) {
  choice.onclick = () => byId("discard").close(choice.value);
}

async function confirmReplace(message, title = "Replace unsaved work?") {
  if (cove.supports("ui.confirm")) return (await cove.ui.confirm({ title, message })).confirmed;
  const dialog = byId("discard");
  byId("discard-message").textContent = message;
  byId("discard-title").textContent = title;
  dialog.querySelector('[value="discard"]').textContent = "Continue";
  dialog.querySelector('[value="keep"]').textContent = "Cancel";
  dialog.returnValue = "";
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener("close", () => resolve(dialog.returnValue === "discard"), { once: true }));
}

const canLeave = () => !dirty || confirmReplace("The current recipe edits and source text will be discarded.");

function renderLibrary() {
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
  const options = entries.map(row => ({ ...row, detail: date.format(new Date(row.saved_at)) }));
  options.push({ id: example.id, title: sample.title, detail: "Example" });
  byId("saved").replaceChildren(...options.map(({ id, title, detail }) => {
    const button = actionButton(title, () => openRecipe(id));
    button.append(element("small", detail));
    button.setAttribute("aria-current", String(id === active.id && !createNew));
    return button;
  }));
  byId("review-saved").hidden = entries.length === 0;
  byId("picker").setAttribute("aria-expanded", "false");
}

async function openRecipe(id, target) {
  if (!id || !await canLeave()) return;
  if (id === example.id) active = example;
  else {
    const saved = await getEntry(id);
    active = { id, recipe: saved.body, saved };
  }
  servings = target ?? active.recipe.servings;
  step = 0;
  if (active.saved) {
    const [place] = await cove.sql.query("SELECT step, servings FROM bookmarks WHERE recipe = ? AND revision = ?", [id, active.saved.revision]);
    if (place?.step >= 0 && place.step < active.recipe.steps.length) {
      servings = target ?? place.servings;
      step = place.step;
    }
  }
  selectRecipeVoice();
  editing = dirty = createNew = false;
  setValue("source");
  renderLibrary();
  renderRecipe();
}

function fill({ title, servings, ingredients, steps }) {
  setValue("title", title);
  setValue("servings", servings);
  setValue("ingredients", ingredientText(ingredients));
  setValue("steps", steps.join("\n"));
}

async function beginEdit(blank, source = "") {
  if (blank && !await canLeave()) return false;
  createNew = blank;
  editing = true;
  dirty = !!source || (!blank && !!active.preview);
  setValue("url");
  setOrigin(blank ? "" : active.recipe.sourceUrl);
  byId("source-info").textContent = "Your Mac will request the public page after approval.";
  setValue("source", source || (!blank && active.preview ? active.source : ""));
  fill(blank ? { title: "", servings: 2, ingredients: [], steps: [] } : active.recipe);
  byId("edit-heading").textContent = blank ? "New recipe" : "Edit recipe";
  byId("import").open = blank || Boolean(value("source"));
  renderLibrary();
  show("editor");
  return true;
}

function readEditor() {
  return {
    title: textInput("title", "Recipe name"),
    servings: portions(value("servings")),
    ingredients: ingredientLines(value("ingredients")),
    steps: parseSteps(value("steps")),
    ...(editorLink && {sourceUrl: editorLink}),
  };
}

function preview() {
  const recipe = readEditor();
  if (createNew || active === example || recipe.servings !== active.recipe.servings) servings = recipe.servings;
  const draft = createNew || active === example ? { id: crypto.randomUUID() } : active;
  active = { id: draft.id, saved: draft.saved, recipe, preview: true, source: value("source") };
  editing = createNew = false;
  dirty = true;
  step = 0;
  selectRecipeVoice();
  renderLibrary();
  renderRecipe();
}

async function save() {
  if (editing) preview();
  const { id, recipe, saved } = active;
  const record = await putEntry(recipe.title, recipe, recipeText(recipe), saved, id);
  active = { id, recipe, saved: record };
  dirty = false;
  setValue("source");
  renderRecipe();
  entries = await savedEntries();
  await week.refresh();
  renderLibrary();
  status(list.recipes.some(row => row.id === id) ? "Recipe saved. Update shopping to apply these changes to your list." : "Recipe saved.");
}

function ingredientRow(item, control) {
  const node = element("li");
  if (control) node.append(control);
  const amount = ingredientAmount(item);
  (control || node).append(element("span", item.name), element("strong", amount));
  return node;
}

function scale(number) {
  servings = portions(number);
  week.rescale();
  updateControls();
  setValue("target-servings", servings);
  const recipe = active.recipe;
  const scaled = shoppingList([{ recipe, servings }]);
  byId("scaled").replaceChildren(...scaled.map(item => ingredientRow(item)));
  byId("cook-ingredients").replaceChildren(...scaled.map(item => ingredientRow(item)));
  byId("yield-label").textContent = servings === 1 ? "Serving" : "Servings";
  byId("restore-yield").hidden = servings === recipe.servings;
  byId("restore-yield").disabled = byId("more").disabled;
  byId("restore-yield").textContent = "Reset to " + recipe.servings;
  byId("ingredient-count").textContent = scaled.length;
  byId("step-total").textContent = recipe.steps.length;
  byId("ingredient-summary").textContent = "Ingredients for " + servings;
  const note = scalingNote(recipe, servings);
  for (const hint of document.querySelectorAll("[data-scaling]")) {
    hint.textContent = note;
    hint.hidden = !note;
  }
}

function updateBasketCaption() {
  byId("basket-caption").textContent = list?.recipes.some(row => row.id === active.id) ? "Update shopping" : "Add to shopping";
}

function updateStartLabel() {
  byId("start-label").textContent = step ? "Resume step " + (step + 1) : "Start cooking";
}

function renderRecipe() {
  week.reset();
  updateStartLabel();
  updateBasketCaption();
  byId("name").textContent = active.recipe.title;
  const link = sourceLink(active.recipe.sourceUrl);
  byId("original").hidden = !link;
  byId("original").open = false;
  byId("original-site").textContent = link ? "From " + new URL(link).hostname : "";
  setValue("original-url", link);
  const foods = [active.recipe.title, ...active.recipe.ingredients.map(item => item.name)].join(" ");
  byId("art").src = /\btomato(?:es)?\b|\u756a\u8304|\u897f\u7ea2\u67ff|\u30c8\u30de\u30c8/i.test(foods) ? "tomatoes.svg" : "pot.svg";
  byId("kind").textContent = active === example ? "Example recipe" : active.preview ? "Unsaved preview" : "Saved recipe";
  byId("save-preview").hidden = !active.preview;
  byId("cooking-steps").replaceChildren(...active.recipe.steps.map((instruction, index) => {
    const row = element("li");
    row.append(actionButton(instruction, () => cook(index)));
    return row;
  }));
  scale(servings);
  show("recipe");
}

async function bookmark() {
  const {phone, connected, phoneCanEdit, readOnly} = cove.ui.getContext();
  if (!active.saved || active.preview || readOnly || (phone && (!connected || !phoneCanEdit))) return;
  try {
    await cove.sql.execute("INSERT INTO bookmarks (recipe,revision,step,servings) VALUES (?,?,?,?) ON CONFLICT(recipe) DO UPDATE SET revision=excluded.revision,step=excluded.step,servings=excluded.servings WHERE excluded.revision >= bookmarks.revision",
      [active.id,active.saved.revision,step,servings]);
  } catch {
    status("Your place could not be saved. You can keep cooking here.", true);
  }
}

async function stopReading() {
  if (connected() && cove.supports("speech.stop") && cove.ui.getContext().speechPlayback === "playing") await cove.speech.stop();
}

async function readStep(automatic = false) {
  await stopReading();
  await cove.speech.speak({ text: active.recipe.steps[step], language: voice, ...(automatic ? { autoplay:true } : {}) });
}

async function cook(index) {
  if (editing) preview();
  const { recipe } = active;
  await stopReading();
  step = index;
  updateStartLabel();
  const instruction = recipe.steps[step];
  const food = mentioned(shoppingList([{recipe,servings}]), instruction);
  byId("mentions").hidden = !food.length;
  byId("step-food").replaceChildren(...food.map(item => ingredientRow(item)));
  byId("cook-yield").textContent = "Serves " + servings;
  byId("pantry").open = window.matchMedia("(min-width: 841px)").matches;
  setTimerDefaults(instruction);
  byId("cook-title").textContent = recipe.title;
  byId("step-count").textContent = "Step " + (step + 1) + " of " + recipe.steps.length;
  byId("progress").max = recipe.steps.length;
  byId("progress").value = step + 1;
  byId("instruction").textContent = recipe.steps[step];
  byId("previous").hidden = step === 0;
  byId("next").textContent = step === recipe.steps.length - 1 ? "Finish" : "Next step";
  show("cooking");
  await bookmark();
  if (connected() && cove.supports("speech.speak") && cove.ui.getContext().speechAutoplay) await readStep(true);
}

function renderList() {
  const { recipes, checked } = list;
  const ingredients = shoppingList(recipes);
  const remaining = ingredients.length - checked.length;
  byId("remaining").textContent = remaining;
  byId("remaining").hidden = remaining === 0;
  byId("basket-empty").hidden = recipes.length > 0;
  byId("checklist").hidden = recipes.length === 0;
  byId("selected-recipes").replaceChildren(...recipes.map(({ id, recipe, servings }) => {
    const button = actionButton(recipe.title + " · " + servings, () =>
      changeList(recipes.filter(row => row.id !== id), checked));
    button.dataset.write = "";
    button.setAttribute("aria-label", "Remove " + recipe.title + " for " + servings);
    return button;
  }));
  updateBasketCaption();
  byId("checked").textContent = checked.length + " of " + ingredients.length + " checked";
  byId("shopping-progress").max = Math.max(1, ingredients.length);
  byId("shopping-progress").value = checked.length;
  byId("shopping").replaceChildren(...ingredients.map((item, index) => {
    const key = ingredientKey(item);
    const selected = checked.includes(key);
    const button = actionButton("", async () => {
      await changeList(recipes, selected ? checked.filter(id => id !== key) : [...checked, key]);
      return byId("shopping").querySelectorAll("button")[index];
    });
    button.setAttribute("role", "checkbox");
    button.setAttribute("aria-checked", String(selected));
    button.dataset.write = "";
    return ingredientRow(item, button);
  }));
}

async function readList() {
  const [row] = await cove.sql.query("SELECT payload, revision FROM shopping WHERE id = 1");
  list = JSON.parse(row.payload);
  revision = row.revision;
  renderList();
}

async function changeList(recipes, checked) {
  const next = updateList(recipes, checked);
  const payload = JSON.stringify(next);
  if (new TextEncoder().encode(payload).length > 80 * 1024) {
    throw new Error("This list is full. Remove a recipe to make room.");
  }
  const result = await cove.sql.execute(
    "UPDATE shopping SET payload = ?, revision = revision + 1 WHERE id = 1 AND revision = ?", [payload, revision]);
  if (result.changes !== 1) {
    await readList();
    throw new Error("The list changed in another window. Review the refreshed list and try again.");
  }
  list = next;
  revision++;
  renderList();
}

async function extract(local = true) {
  const source = textInput("source", "Recipe text");
  if ((value("title") || value("ingredients") || value("steps")) &&
      !await confirmReplace("Filling from source text will replace this recipe in the editor.")) return;
  if (!local && !await confirmReplace("This will send the source text to your selected model, which may be a cloud service. Check the destination before continuing.", "Use selected model?")) return;
  const answer = await generate(source, local);
  let recipe;
  let notice = "";
  try {
    recipe = suggestedRecipe(parseObject(answer), source);
  } catch (error) {
    recipe = suggestedRecipe(null, source);
    if (!recipe) throw error;
    notice = "The model response was unusable. Recovered a draft from the source headings. ";
  }
  fill(recipe);
  dirty = true;
  status(notice + (recipe.servings === "" ? "Check the ingredient list and enter the original yield." : "Review the ingredients and steps before saving."));
}

let version;
let disconnected = false;
let refreshing = false;
const connected = () => {
  const context = cove.ui.getContext();
  return !context.phone || context.connected;
};

// Keep the current recipe and unsaved edits intact when the other device checks off a line.
async function syncChanges(force = false) {
  const token = idleToken();
  if (token === null || refreshing || !connected() || document.hidden) return;
  const current = () => idleToken() === token && connected();
  refreshing = true;
  try {
    const latest = cove.supports("sql.dataVersion") ? await cove.sql.dataVersion() : null;
    if (!current() || (!force && latest === version)) return;
    const [row] = await cove.sql.query("SELECT payload, revision FROM shopping WHERE id = 1");
    const recent = await savedEntries();
    if (!current()) return;
    if (row.revision !== revision) {
      list = JSON.parse(row.payload);
      revision = row.revision;
      renderList();
    }
    if (JSON.stringify(recent) !== JSON.stringify(entries)) {
      entries = recent;
      renderLibrary();
    }
    updateControls();
    await week.refresh(undefined, current);
    if (current()) {
      updateControls();
      version = latest;
    }
  } catch {
    if (current()) status("Unable to refresh from Cove. Reopen the cookbook to check for changes.", true);
  } finally {
    refreshing = false;
  }
}

function contextChanged(context) {
  byId("page-import").hidden = !cove.supports("web.readPage");
  byId("use-selected").parentElement.dataset.panel = String(context.surface === "panel" && !cove.supports("chat.addToDraft"));
  byId("auto-read").setAttribute("aria-pressed", String(!!context.speechAutoplay));
  byId("speech").hidden = !cove.supports("speech.speak");
  const selection = context.browserSelection;
  if (context.phone && !context.connected) {
    disconnected = true;
    status("Disconnected from Cove. Timers and the open recipe still work here.", true);
  } else if (disconnected) {
    disconnected = false;
    status();
    void syncChanges(true);
  }
  if (context.surface === "panel" && selection?.format === "cove.browser-selection/1" &&
      selection.id !== lastSelection && cove.supports("ui.acceptBrowserSelection")) {
    incoming = { ...selection };
    lastSelection = selection.id;
    byId("origin").textContent = "Recipe text from " + selection.domain;
    byId("incoming").hidden = false;
    // Staging is independent of editing. The extension retries unacknowledged deliveries after ten seconds.
    Promise.resolve(cove.ui.acceptBrowserSelection(selection.id)).catch(() => {
      if (lastSelection === selection.id) status("The text arrived but Ask Cove could not confirm delivery.", true);
    });
  }
  updateControls();
}

byId("editor").addEventListener("input", () => { dirty = true; });
bind("picker", () => {
  const picker = byId("picker");
  picker.setAttribute("aria-expanded", String(picker.getAttribute("aria-expanded") !== "true"));
});
function selectVoice(language) {
  voice = language;
  for (const option of document.querySelectorAll("[data-voice]")) {
    option.setAttribute("aria-pressed", String(option.dataset.voice === voice));
  }
}
function selectRecipeVoice() {
  const text = active.recipe.steps.join(" ");
  selectVoice(/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text) ? "ja-JP" :
    /\p{Script=Han}/u.test(text) ? "zh-CN" : "en-US");
}
for (const button of document.querySelectorAll("[data-voice]")) {
  bind(button.id, () => selectVoice(button.dataset.voice));
}
byId("target-servings").addEventListener("input", event => {
  if (/^\d+$/.test(event.target.value) && +event.target.value >= 1 && +event.target.value <= 1000) scale(event.target.value);
});
byId("target-servings").addEventListener("change", event => {
  try { scale(event.target.value); }
  catch (error) { setValue("target-servings", servings); status(error.message, true); }
});
bind("restore-yield", () => scale(active.recipe.servings));
bind("more", () => scale(servings + 1));
bind("fewer", () => scale(servings - 1));
bind("new", () => beginEdit(true));
bind("edit", () => beginEdit(false));
bind("cancel", async () => {
  if (!await canLeave()) return;
  editing = createNew = false;
  dirty = !!active.preview;
  renderLibrary();
  renderRecipe();
});
bind("import-source", async () => {
  if (value("source") && !await confirmReplace("Importing a file replaces the current source text.")) return;
  if (await importText("source")) { setOrigin(""); dirty = true; }
});
bind("read-page", async () => {
  let url;
  try { url = new URL(value("url")); } catch {}
  if (!url || !["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Enter a public HTTP or HTTPS address without credentials.");
  }
  if (value("source") && !await confirmReplace("Reading this page replaces your source text.")) return;
  const page = await cove.web.readPage({ url:url.href });
  if (!page) return;
  const text = page.text.trim();
  if (!text) throw new Error("No readable text was found. Paste the recipe instead.");
  const limit = byId("source").maxLength;
  const oversized = text.length > limit;
  setValue("source", text.slice(0, limit).replace(/[\uD800-\uDBFF]$/, ""));
  setOrigin(page.url);
  byId("source-info").textContent = "Read from " + (editorLink || "a public page");
  dirty = true;
  status(oversized ? "Only the first 13,000 characters fit. Check that the recipe is complete before filling." :
    "Review the text and remove menus or unrelated content before filling.");
  return byId("source");
});
bind("extract", extract);
bind("use-selected", () => extract(false));
bind("ignore-clip", () => { incoming = null; byId("incoming").hidden = true; });
bind("preview", preview);
bind("save", save);
bind("save-preview", save);
bind("review", () => cove.ui.reviewContext());
bind("receive", async () => {
  const selection = incoming;
  if (!await beginEdit(true, required(selection.text, "Source", 13000))) return;
  setOrigin(selection.url);
  if (selection === incoming) {
    incoming = null;
    byId("incoming").hidden = true;
  }
  status("Check the source text, then fill the recipe or enter the details below.");
});
bind("recipe-nav", async () => { await stopReading(); show(editing ? "editor" : "recipe"); });
bind("cook-nav", () => cook(editing ? 0 : step));
bind("cook", () => cook(step));
bind("close-cook", async () => { await stopReading(); show("recipe"); });
bind("previous", () => cook(step - 1));
bind("next", async () => {
  if (step + 1 < active.recipe.steps.length) return cook(step + 1);
  await stopReading();
  step = 0;
  updateStartLabel();
  show("recipe");
  await bookmark();
});
bind("speak-step", () => readStep());
bind("auto-read", async () => {
  const enabled = !cove.ui.getContext().speechAutoplay;
  await cove.speech.setAutoplay({enabled});
  if (enabled && cove.ui.getContext().speechAutoplay) await readStep(true);
});
bind("send", () => share(recipeText(active.recipe, servings)));
bind("export", () => download("recipe.md", recipeText(active.recipe, servings)));
bind("shop-nav", async () => { await stopReading(); await readList(); show("shopping-list"); });
bind("basket", async () => {
  const { id, recipe: { title, servings: base, ingredients } } = active;
  const others = list.recipes.filter(row => row.id !== id);
  await changeList([...others, { id, recipe: { title, servings: base, ingredients }, servings }], list.checked);
  show("shopping-list");
});
bind("reset", () => changeList(list.recipes, []));
bind("send-shopping", () => share(listText(list)));
bind("export-shopping", () => download("shopping-list.md", listText(list)));

void start(async () => {
  status();
  if (cove.supports("sql.dataVersion")) version = await cove.sql.dataVersion().catch(() => undefined);
  entries = await savedEntries();
  await openRecipe(entries[0]?.id ?? example.id);
  await readList();
  await week.refresh();
  contextChanged(cove.ui.getContext());
  cove.ui.onContextChange(contextChanged);
  if (cove.supports("sql.dataVersion")) setInterval(() => syncChanges(), 4000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) void syncChanges(true); });
  const { surface, suggestedText } = cove.ui.getContext();
  if (surface === "panel" && suggestedText?.text) {
    await beginEdit(true, required(suggestedText.text, "Source", 13000));
    status("Review the recipe text from Chat. Fill the form manually or use an on-device model.");
  }
});
