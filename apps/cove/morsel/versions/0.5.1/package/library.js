"use strict";
const catalog = USDA[1].map(([id, name, cat, n, parts, alias]) => {
  const cup = parts.find(([p]) => /^1 cup\b/.test(p));
  return {
    id: String(id),
    name,
    cat,
    parts,
    alias,
    search: (alias + " " + name).toLowerCase(),
    density:
      cup &&
      [169098, 171413, 171411, 174277, 172446, 171265, 171890].includes(id)
        ? cup[1] / 236.588
        : null,
    ...Object.fromEntries(keys.map((k, i) => [k, n[i]])),
  };
});
const byId = new Map(catalog.map((x) => [x.id, x]));
const food = (id) => byId.get(id) || get(id) || packagedFood(id);
const shortName = (x) => x.alias?.split("|")[0] || x.name;
const star = (x) => get("star-" + x.id);
function findFood(q = "", cat = "") {
  if ((!cat || cat==="mine") && /^\d{6,18}$/.test(q.trim())) {
    const product=productMatch(q.trim());
    if (product && (!cat || product.kind)) return [product];
  }
  const stars = new Set(types("star").map((x) => x.ref));
  const exact = phraseIndex.get(foodKey(q));
  const words = q.trim().toLowerCase().split(/\s+/);
  const products=cat==="stars" ? [...stars].map(packagedFood).filter(Boolean) : [];
  return [...types("food"), ...products, ...catalog]
    .filter(
      (x) =>
        (!cat ||
          (cat === "stars" && stars.has(x.id)) ||
          (cat === "mine" && x.kind === "food") ||
          x.cat === cat) &&
        (x === exact || words.every(
          (w) => (x.search || x.name.toLowerCase()).includes(w) || x.code === w,
        )),
    )
    .sort((a, b) => rank(b) - rank(a));
  function rank(x) {
    return (
      (x === exact ? 20 : 0) +
      (shortName(x).toLowerCase() === words.join(" ") ? 8 : 0) +
      (x.alias ? 2 : 0) +
      (x.kind ? 1 : 0) +
      (stars.has(x.id) ? 4 : 0)
    );
  }
}
const nutrients = (x) =>
  '<div class="facts">' +
  keys
    .map(
      (k, i) =>
        '<div class="row">' +
        span(labels[i], "sub") +
        "<b>" +
        fmt(x[k]) +
        " " +
        unit(i) +
        "</b></div>",
    )
    .join("") +
  "</div>";
const foodItem = (x, g, measure = null) => ({
  name: reviewName(x),
  base: measure ? "1 " + measure.unit : "100 g",
  qty: g / (measure?.each ?? 100),
  source: x.fdc ? "USDA FDC #"+x.fdc : x.recipe ? "Recipe estimate" : x.kind ? (x.estimate || "Personal") : "USDA " + x.id,
  food: x.id,
  ...Object.fromEntries(keys.map(key=>[key,x[key]==null ? null :
    +(x[key]*(measure?.each ?? 100)/100).toPrecision(12)])),
});
let choosing = false,
  foodQuery = "",
  category = "",
  foodLimit = 30,
  libExtra = () => "",
  foodExtras = () => "";
function searchBox() {
  return (
    '<div class="pair">' +
    field("foodSearch", "Search food or barcode", foodQuery) +
    select(
      "category",
      "Filter",
      [
        ["", "All foods"],
        ["stars", "Favorites"],
        ["mine", "My foods"],
        ["dishes","Recipe estimates"],
        ...Object.entries(USDA[0]).map(([id,name])=>[id,chinese()?foodCategories[+id-1] || name:name]),
      ],
      category,
    ) +
    '</div><div id="foodRows">' +
    foodRows() +
    "</div>"
  );
}
function foodRows() {
  const all = findFood(foodQuery, category);
  return (
    all
      .slice(0, foodLimit)
      .map(
        (x) =>
          '<div class="entry">' +
          btn(
            "portion",
            '<div class="text"><b>' +
              esc(shortName(x)) +
              "</b>" +
              span(
                (x.alias ? esc(x.name) + " · " : "") +
                  (x.k == null ? "Calories unknown" : x.measure ?
                    fmt(x.k*x.serving/100) + " kcal / " + portionLabel(x.measure.unit, x.serving/x.measure.each) :
                    fmt(x.k) + " kcal / 100 g"),
                "sub",
              ) +
              "</div>",
            "meal",
            x.id,
          ) +
          btn("star", star(x) ? "★" : "☆", "star", x.id) +
          "</div>",
      )
      .join("") +
      (all.length > foodLimit ? btn("expand", "More results", "wide") : "") ||
    empty("No matches. Try a simpler term or add a food.")
  );
}
function updateFoods() {
  foodLimit = 30;
  foodQuery = val("foodSearch");
  category = val("category");
  $("foodRows").innerHTML = foodRows();
}
document.addEventListener("input", (e) => {
  if (["foodSearch", "category"].includes(e.target.id)) updateFoods();
});
act.expand = () => {
  foodLimit += 40;
  $("foodRows").innerHTML = foodRows();
};
const foodButtons = () =>
  '<div class="actions">' +
  btn("custom", "＋ New food", "soft") +
  btn("importFood", "Import") +
  foodExtras() +
  "</div>";
views.Library = () => {
  choosing = false;
  return (
    title("Library", foodButtons()) +
    '<div class="columns"><div class="card"><h2>Food finder</h2>' +
    reminder(
      "7,740 USDA foods (SR Legacy 2018, CC0) and " + mealTemplates.length + " recipe estimates. Search in English or Chinese.",
    ) +
    searchBox() +
    '</div><aside class="card">' +
    libExtra() +
    heading("Favorites") +
    favorites() +
    "</aside></div>"
  );
};
function favorites() {
  if (!types("star").length)
    return reminder("Use ☆ in the library to pin a food.");
  return (
    '<div class="chips">' +
      types("star")
        .map((s) => food(s.ref))
        .filter(Boolean)
        .map((x) => btn("quick", esc(shortName(x)), "soft", x.id))
        .join("") +
      "</div>" || ""
  );
}
libraryTools = () =>
  heading("Favorites") +
  favorites() +
  btn("tab", "Browse library →", "wide", "Library");
act.quick = (k) => {
  choosing = false;
  act.portion(k);
};
let pendingStar;
act.star = async (k, button) => {
  const ref = star(food(k));
  pendingStar = {};
  button.setAttribute("aria-busy", "true");
  try {
    if (ref) await commit([], [sql("DELETE FROM journal WHERE id=?", [ref.id])]);
    else await commit([{ id: "star-" + k, day: date(), kind: "star", ref: k }]);
    const next = pendingStar.open;
    const portion = next?.isConnected && !next.closest("dialog:not([open])") && next.dataset.v;
    if ($("sheet").open) updateFoods();
    else render();
    if (portion && food(portion)) act.portion(portion);
  } finally {
    pendingStar = null;
    button.removeAttribute("aria-busy");
  }
};
mealExtra = () => btn("choose", "Search foods", "soft");
act.choose = () => {
  if ($("items")) capture();
  choosing = true;
  if (tab === "Library") $("main").innerHTML = "";
  modal(
    "Add ingredient",
    foodButtons() + searchBox(),
    btn("backMeal", "Back to meal"),
  );
  $("foodSearch").focus();
};
act.backMeal = () => showMeal();
function portionOptions(x) {
  return [
    [1, "Grams"],
    [28.349523125, "Ounces"],
    ...(x.density ? [[x.density, "Milliliters"]] : []),
    ...(x.parts || []).map(([p, g]) => [g, p + " · " + fmt(g) + " g"]),
  ];
}
act.portion = (k) => {
  const x = food(k);
  modal(
    '<span translate="no">'+esc(shortName(x))+'</span>',
    reminder(
      esc(x.name) + " · " + (x.recipe ? "Recipe estimate" : x.kind ? (x.estimate || "Personal food") : "USDA FDC #" + (x.fdc || k)),
    ) +
      '<div class="grid">' +
      number("portion", "Amount", x.measure ? +(x.serving/x.measure.each).toFixed(4) : x.bowl?.[1] || x.serving || 100, 0.001) +
      select("basis", "Unit", portionOptions(x), x.measure?.each ?? 1) +
      '</div><div id="facts"></div>' +
      (x.fdc ? reminder("USDA Branded · April 2025. Compare this serving with your package.") : "") +
      (x.recipe ? recipeDetails(x) : "") + reminder("A dash indicates missing data."),
    btn("addPortion", choosing ? "Add ingredient" : "Log food", "primary", k) +
      (x.kind ? btn("custom", "Edit", "", k) : "") +
      (choosing ? btn("choose", "Back") : ""),
  );
  const update = () => {
    $("facts").innerHTML =
      heading(fmt(+val("portion") * +val("basis")) + " g") +
      nutrients(scale(x, (+val("portion") * +val("basis")) / 100));
  };
  $("basis").onchange = () => {
    $("portion").value =
      val("basis") === "1" ||
      x.density && +val("basis") === x.density
        ? 100
        : 1;
    update();
  };
  $("portion").oninput = update;
  update();
};
function attach(items) {
  const replace =
    draft.items.length === 1 &&
    !draft.items[0].name &&
    draft.items[0].k == null;
  if (items.length + (replace ? 0 : draft.items.length) > 24)
    throw Error("Limit of 24 ingredients.");
  if (replace) draft.items = [];
  draft.items.push(...items);
  showMeal();
}
act.addPortion = (k) => {
  const x = food(k),
    g = num(+val("portion") * +val("basis"), 0.001, 50000);
  const measure = x.measure?.each === +val("basis") ? x.measure : null;
  if (!choosing) editMeal();
  attach([foodItem(x, g, measure)]);
};
let productSuggestion = {};
const foodLimitFor = (i) => i === 0 ? 20000 : i < 4 ? 2000 : 1000000;
function servingValue(food, key) {
  if (food[key] == null) return "";
  return +((food[key] * (food.serving ?? 100)) / 100).toPrecision(12);
}
act.custom = k => showFoodForm(k);
function showFoodForm(k, quick = false, request) {
  const x = quick ? {name:request ?? val("quickName")} : get(k) || productSuggestion;
  productSuggestion = {};
  const facts = keys.map((key, i) =>
    number("n" + i, labels[i] + " (" + unit(i) + ")", servingValue(x, key), 0, 1000000),
  );
  modal(
    quick ? "Review meal" : k ? "Edit food" : "New food",
    '<section class="foodForm">' +
      input("foodName", "Food name", x.name, "text", 'required maxlength="120" placeholder="e.g. An apple or a bowl of noodles"') +
      '<div class="estimateBox"><div id="foodPortion" hidden>' +
      '<button type="button" id="portionLess" aria-label="Decrease portion by half">−</button>' +
      '<strong id="portionCount" aria-live="polite"></strong>' +
      '<button type="button" id="portionMore" aria-label="Increase portion by half">+</button></div>' +
      '<p id="foodEstimate" role="status" class="sub"></p>' +
      '<button type="button" id="foodEstimateAction" hidden></button></div>' +
      '<div class="grid">' + facts[0] +
      number("sourceGrams", "Serving (g)", x.serving ?? "", 0.01) +
      "</div>" +
      '<details id="foodNutrition"><summary>Protein, carbs &amp; fat</summary>' +
      '<div class="grid">' + facts.slice(1, 4).join("") + "</div>" +
      '<details><summary>More nutrients</summary><div class="grid">' +
      facts.slice(4).join("") + "</div></details></details>" +
      (quick || x.preferred ? '<label class="rememberServing"><input type="checkbox" id="rememberServing"' +
        (x.preferred ? " checked" : "") + '>Remember this serving in My foods</label>' : "") +
      '<details id="foodUnits"' + (x.code && !k ? " open" : "") +
      '><summary>Barcode &amp; portions</summary>' +
      input("code", "Barcode", x.code, "text", 'inputmode="numeric" maxlength="18"') +
      '<div class="grid">' +
      number("piece", "Grams per piece", x.piece ?? "", 0.01) +
      number("density", "Density (g/ml)", x.density ?? "", 0.01, 25) +
      "</div></details></section>",
    (quick ? btn("keepMeal","Keep draft","soft") : "") +
    btn("saveFood", quick ? "Save meal" : "Save food", "primary", k) +
      (k ? btn("removeFood", "Delete", "danger", k) : "") +
      (choosing ? btn("choose", "Back") : ""),
  );
  $("n0").placeholder = quick ? "Auto" : "Optional";
  $("sourceGrams").placeholder = "Auto";
  if (quick) {
    $("foodUnits").hidden = true;
    $("foodName").parentElement.insertAdjacentHTML("afterend",mealStrip());
    $("foodName").closest(".foodForm").dataset.quick = "true";
    $("foodUnits").insertAdjacentHTML("beforebegin",select("quickSlot","Meal",slots,draft.slot));
  }
  setupFoodEstimate(k ? x : null,quick);
  if (quick && x.name) $("foodName").dispatchEvent(new Event("input"));
  else $("foodName").focus({preventScroll:true});
}
function personal(x, k = id()) {
  if (
    typeof x.name !== "string" ||
    (x.code != null && typeof x.code !== "string")
  )
    throw Error("Use text for names and barcode digits.");
  const o = {
    id: k,
    kind: "food",
    day: date(),
    name: textValue(x.name.trim()),
    serving: num(x.serving ?? 100, 0.01),
    code: x.code || "",
    piece: x.piece == null ? null : num(x.piece, 0.01, 50000),
    density: x.density == null ? null : num(x.density, 0.01, 25),
  };
  if (o.code && !/^\d{6,18}$/.test(o.code))
    throw Error("Use 6–18 barcode digits.");
  if (x.preferred === true) o.preferred = true;
  if (["Saved serving","USDA estimate","Recipe estimate","Local AI recipe"].includes(x.estimate))
    o.estimate = x.estimate;
  o.parts = o.piece ? [["1 piece", o.piece]] : [];
  if (householdUnits.includes(x.measure?.unit) && Number.isFinite(x.measure.each) &&
      x.measure.each >= 0.01 && x.measure.each <= 50000 && o.estimate) {
    o.measure = {unit:x.measure.unit, each:x.measure.each};
    o.parts.unshift(["1 " + o.measure.unit, o.measure.each]);
  }
  keys.forEach(
    (key, i) =>
      (o[key] =
        x[key] == null
          ? null
          : num(x[key], 0, foodLimitFor(i))),
  );
  return o;
}
async function saveFoods(list) {
  const codes = new Set(
    types("food")
      .filter((x) => !list.some((y) => y.id === x.id))
      .map((x) => barcodeKey(x.code))
      .filter(Boolean),
  );
  for (const x of list)
    if (x.code) {
      if (codes.has(barcodeKey(x.code))) throw Error("Barcode already saved.");
      codes.add(barcodeKey(x.code));
    }
  await commit(list);
  category = "mine";
  foodQuery = "";
  if (choosing) act.choose();
  else close();
}
function foodError(input, message) {
  for (let d = input.closest("details"); d; d = d.parentElement.closest("details"))
    d.open = true;
  input.focus();
  throw Error(message);
}
act.saveFood = (k,button) => prepareFood(k,false);
function prepareFood(k, pending) {
  const name = val("foodName");
  if (!name) foodError($("foodName"), "Enter a food name.");
  for (const field of $("sheet").querySelectorAll(".foodForm input[type=number]")) {
    if (!field.validity.valid)
      foodError(field, "Check " + field.parentElement.textContent + ". Enter a value from " + field.min + " to " + field.max + ".");
  }
  const code = val("code");
  if (code && !/^\d{6,18}$/.test(code)) foodError($("code"), "Use 6–18 barcode digits.");
  const serving = optional("sourceGrams", 0.01) ?? 100;
  const prior = get(k);
  const x = {name, code, serving, density: optional("density"), piece: optional("piece")};
  keys.forEach((key, i) => {
    const field = $("n" + i);
    if (!field.value) x[key] = null;
    else if (prior && serving === (prior.serving ?? 100) && +field.value === servingValue(prior,key))
      x[key] = prior[key];
    else {
      x[key] = (+field.value * 100) / serving;
      if (x[key] > foodLimitFor(i))
        foodError(field, "Check " + labels[i].toLowerCase() + " and the serving weight.");
    }
  });
  const data = $("foodName").closest(".foodForm").dataset;
  x.estimate = data.estimate || prior?.estimate;
  // A changed count must not leave a conflicting quantity in the saved name.
  if (data.estimate && data.foodName && !k) x.name = data.foodName;
  if (data.estimate && data.measure) x.measure = JSON.parse(data.measure);
  else if (prior && name === prior.name && serving === prior.serving) x.measure = prior.measure;
  if (data.quick) {
    if (!$("n0").value) foodError($("n0"),"Enter calories or try a more specific name.");
    const saved = [];
    if (!pending && $("rememberServing").checked) {
      const query = portionQuery(name);
      if (!data.estimate && query.name) x.name = query.name;
      const previous = preferredFood(x.name);
      const measure = x.measure || {
        unit: householdUnits.includes(query.unit) ? query.unit : "serving",
        each: householdUnits.includes(query.unit) ? serving/query.count : serving,
      };
      const record = personal({...x,measure,preferred:true,estimate:"Saved serving"},previous?.id);
      saved.push(record);
    }
    const item = foodItem(personal(x),serving,x.measure);
    delete item.food;
    if (keys.slice(1,4).some(key=>item[key]==null)) item.source="Manual";
    draft.slot = val("quickSlot");
    draft.items = [item];
    return pending ? keepMeal(draft) : saveReviewedMeal(draft,saved);
  }
  if (prior?.preferred && $("rememberServing")?.checked) x.preferred = true;
  return saveFoods([personal(x, k || id())]);
}
act.removeFood = async (k) => {
  if (
    !(await confirmAction(
      "Delete food?",
      "Existing meal and recipe values stay unchanged.",
    ))
  )
    return;
  await commit(
    [],
    [sql("DELETE FROM journal WHERE id IN (?,?)", [k, "star-" + k])],
  );
  close();
};
const confirmAction = async (title, message) => {
  const r = await cove.ui.confirm({ title, message });
  return r === true || r?.confirmed;
};
act.importFood = () =>
  modal(
    "Import foods",
    reminder(
      "Paste a JSON array of up to 50 foods. Values per 100 g. Optional fields include code, piece (g), density (g/ml) and fiber (g).",
    ) +
      '<textarea id="batch" aria-label="Foods" placeholder=\'[{"name":"Example","k":100,"p":4,"c":12,"f":4}]\'></textarea>',
    btn("batch", "Import foods", "primary"),
  );
act.batch = async () => {
  const list = JSON.parse(val("batch"));
  if (!Array.isArray(list) || !list.length || list.length > 50)
    throw Error("Choose 1–50 foods.");
  await saveFoods(list.map((x) => personal(x)));
};
