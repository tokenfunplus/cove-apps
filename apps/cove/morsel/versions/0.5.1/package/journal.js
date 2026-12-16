"use strict";
const metric = () => prefs().system !== "us";
const massOut = (kg) =>
  kg == null ? "" : +(kg * (metric() ? 1 : 2.20462262)).toFixed(2);
const massUnit = () => (metric() ? "kg" : "lb");
const asDay = (x) => {
  if (!validDay(x) || x > date())
    throw Error("Choose today or an earlier date.");
  return x;
};
const textValue = (s, max = 120) => {
  if (!s || s.length > max)
    throw Error("Enter a name up to " + max + " characters.");
  return s;
};
const close = () => {
  $("sheet").close();
  render();
};
const title = (name, body = "") =>
  '<div class="row heading">' + (phone() ? "" : "<h1>" + name + "</h1>") + body + "</div>";
const reminder = (s) => '<p class="sub">' + s + "</p>";
const empty = (t, more = "") => '<div class="empty">' + t + more + "</div>";
const field = (k, l, x = "") => input(k, l, x, "text", 'maxlength="120"');
const optional = (k, min = 0, max = 50000) =>
  val(k) ? num(val(k), min, max) : null;
const heading = (t) => "<h3>" + t + "</h3>";
function setup() {
  const p = prefs(),
    g = goals(date()),
    first = !get("profile");
  modal(
    first ? "Welcome to Morsel" : "Goals & profile",
    reminder(
      "Keep a private meal diary on this Mac. Leave targets empty to track without a budget.",
    ) +
      '<div class="grid">' +
      select(
        "system",
        "Body measurements",
        [
          ["metric", "Metric · kg, cm"],
          ["us", "US · lb, in"],
        ],
        p.system,
      ) +
      select("aim", "Goal", ["Maintain", "Lose", "Gain", "Just track"], p.aim) +
      "</div>" +
      "<details " +
      (first ? "" : "open") +
      "><summary>Optional · estimate maintenance energy</summary>" +
      reminder(
        "Mifflin–St Jeor estimates resting energy. Activity factors are approximate. For healthy adults aged 19–78 only. No automatic weight-loss or gain adjustment.",
      ) +
      '<div class="grid">' +
      number("age", "Age", p.age, 19, 78) +
      select(
        "sex",
        "Formula coefficient",
        [
          ["", "Choose"],
          ["f", "Female"],
          ["m", "Male"],
        ],
        p.sex,
      ) +
      number(
        "cm",
        "Height",
        p.cm ? +(p.cm / (metric() ? 1 : 2.54)).toFixed(2) : "",
      ) +
      number("kg", "Starting weight", massOut(p.kg)) +
      number("target", "Goal weight", massOut(p.target)) +
      select(
        "pal",
        "Activity",
        [
          [1.3, "Light × 1.3"],
          [1.5, "Moderate × 1.5"],
          [1.7, "Active × 1.7"],
          [1.9, "Very active × 1.9"],
        ],
        p.pal ?? 1.5,
      ) +
      "</div>" +
      '<label class="tick"><input type="checkbox" id="eligible">I am 19–78, not pregnant or breastfeeding, and have no medical restrictions on nutrition planning.</label>' +
      btn("estimate", "Calculate estimate") +
      '<p id="rest"></p></details>' +
      heading("Daily targets") +
      '<div class="grid">' +
      keys
        .slice(0, 4)
        .map((k, i) =>
          number("goal" + k, labels[i] + " (" + unit(i) + ")", g[k] ?? ""),
        )
        .join("") +
      number("water", "Water (ml)", g.water ?? "") +
      number("stepGoal", "Steps", g.steps ?? "") +
      "</div>" +
      field("diet", "Food preferences", p.diet) +
      reminder(
        "Targets apply from today. Check changes with a qualified professional. Estimates are not medical advice.",
      ),
    btn("profile", first ? "Start diary" : "Save goals", "primary") +
      (first ? btn("skip", "Skip for now") : ""),
  );
  let us = !metric();
  $("system").onchange = () => {
    const next = val("system") === "us";
    if (next !== us) {
      for (const k of ["cm", "kg", "target"])
        if (val(k))
          $(k).value = +(
            +val(k) *
            (k === "cm"
              ? next
                ? 1 / 2.54
                : 2.54
              : next
                ? 2.20462262
                : 1 / 2.20462262)
          ).toFixed(2);
      us = next;
    }
  };
}
function profile() {
  const us = val("system") === "us";
  return {
    id: "profile",
    kind: "profile",
    day: date(),
    system: val("system"),
    diet: val("diet"),
    aim: val("aim"),
    age: optional("age", 1, 120),
    cm: val("cm") ? num(val("cm"), 1, 300) * (us ? 2.54 : 1) : null,
    kg: val("kg") ? num(val("kg"), 1, 1800) / (us ? 2.20462262 : 1) : null,
    target: val("target")
      ? num(val("target"), 1, 1800) / (us ? 2.20462262 : 1)
      : null,
    sex: val("sex"),
    pal: +val("pal"),
  };
}

act.reviewDay = () => cove.ui.reviewContext();
act.goals = setup;
act.skip = async () => {
  await commit([
    {
      kind: "profile",
      id: "profile",
      day: date(),
      system: "metric",
      aim: "Just track",
    },
  ]);
  close();
};
act.estimate = () => {
  const result = estimate({ ...profile(), eligible: $("eligible").checked });
  $("rest").textContent =
    "Resting energy ≈ " +
    result.rest +
    " kcal. Editable example split · 20% protein, 50% carbs, 30% fat.";
  for (const k of keys.slice(0, 4)) $("goal" + k).value = result[k];
};
act.profile = async () => {
  const p = profile(),
    g = {
      kind: "goal",
      day: date(),
      id: "goal-" + date(),
      water: optional("water", 1),
      steps: optional("stepGoal", 1, 250000),
    };
  for (const k of keys.slice(0, 4)) g[k] = optional("goal" + k, 1, 10000);
  await commit([p, g]);
  close();
};
const slots = ["Breakfast", "Lunch", "Dinner", "Snack"];
const span = (s, cl = "") => '<span class="' + cl + '">' + s + "</span>";
const bar = (percent, i) =>
  '<div class="track"><i class="tone' +
  i +
  '" style="width:' +
  Math.max(0, Math.min(100, percent)) +
  '%"></i></div>';
function week() {
  return (
    '<div class="week">' +
    days(day, 7)
      .map((d) => {
        const dt = new Date(d + "T12:00:00");
        return btn(
          "day",
          dt.toLocaleDateString(chinese()?"zh-CN":"en-US", { weekday: "short" }) +
            "<b>" +
            dt.getDate() +
            "</b><i></i>",
          (d === day ? "picked " : "") + (meals(d).length ? "logged" : ""),
          d,
        );
      })
      .join("") +
    "</div>"
  );
}
function dateControl() {
  return (
    '<div class="actions">' +
    btn("prev", "‹", "arrow") +
    input(
      "dayPicker",
      "",
      day,
      "date",
      'aria-label="Diary date" max="' + date() + '"',
    ) +
    (day < date()
      ? btn("next", "›", "arrow") + btn("day", "Today", "", date())
      : "") +
    "</div>"
  );
}
function macroText(x) {
  return ["p", "c", "f"]
    .filter((k) => x[k] != null)
    .map((k) => fmt(x[k]) + " g " + { p: "protein", c: "carbs", f: "fat" }[k])
    .join(" · ") || "Macros unknown";
}
// An incomplete label can contribute known calories without implying a full total.
function knownEnergy(meal) {
  const items = meal.items.filter((it) => it.k != null);
  return items.length ? nutrition({...meal, items}).k : null;
}
function summary() {
  const x = daily(),
    g = goals(),
    partial = x.k == null,
    known = partial ? meals().map(knownEnergy).filter(Number.isFinite) : [],
    target = partial ? null : g.k,
    remain = target - x.k;
  return (
    '<section class="hero"><div class="energy"><div class="ring" style="--percent:' +
    Math.min(100, target ? (100 * x.k) / target : 0) +
    '%"><div><b>' +
    (partial ? fmt(known.length ? Math.round(known.reduce((a,b) => a + b, 0)) : null)
      : fmt(Math.round(target ? Math.abs(remain) : x.k))) +
    "</b>" +
    (partial ? "known kcal" : target ? (remain >= 0 ? "kcal left" : "kcal over") : "kcal logged") +
    "</div></div><div>" +
    (phone() && !target ? "<h2>" + meals().length + (meals().length === 1 ? " meal" : " meals") + "</h2>" :
      "<small>DAILY ENERGY</small><h2>" + fmt(x.k) + " kcal</h2>") +
    (partial ? "Some calories are unknown." : target
      ? "of " + fmt(target) + " kcal"
      : btn("goals", "Set goals", "ghost")) +
    '</div></div><div class="macros">' +
    keys
      .slice(1, 4)
      .map(
        (k, i) =>
          '<div><div class="row"><b>' +
          labels[i + 1] +
          "</b>" +
          span(fmt(x[k]) + (g[k] ? " / " + fmt(g[k]) : "") + " g") +
          "</div>" +
          bar(g[k] ? (100 * x[k]) / g[k] : 0, i) +
          "</div>",
      )
      .join("") + dailyFit(x,g) +
    "</div></section>"
  );
}
let photoSupport = () => "",
  extraToday = () => "",
  libraryTools = () => "",
  mealTools = () => "",
  diaryTools = () => "",
  mealExtra = () => "",
  savedPhoto = null;
function mealList(list, group = false) {
  if (!list.length)
    return empty("No meals here yet. ", btn("log", "Log a meal", "soft"));
  if (group)
    return slots
      .map((s) => {
        const subset = list.filter((m) => m.slot === s);
        return subset.length
          ? '<div class="row">' +
              heading(s) +
              span(fmt(totals(subset.map(nutrition)).k) + " kcal", "sub") +
              "</div>" +
              mealList(subset)
          : "";
      })
      .join("");
  return list
    .map((m) => {
      const n = nutrition(m);
      return (
        '<article class="entry">' +
        btn(
          "edit",
          photoSupport(m) +
            '<div class="text"><b>' +
            esc(m.name) +
            "</b>" +
            span(
              m.slot +
                " · " +
                esc(m.time) +
                " · " +
                fmt(m.servings) +
                (m.servings === 1 ? " serving" : " servings"),
              "sub",
            ) +
            span(macroText(n), "sub") +
            "</div><strong>" +
            fmt(n.k) +
            " kcal</strong>",
          "meal",
          m.id,
        ) +
        btn("copy", "Copy", "soft", m.id) +
        "</article>"
      );
    })
    .join("");
}
function currentSlot(hour = new Date().getHours()) {
  return hour < 11 ? "Breakfast" : hour < 16 ? "Lunch" : "Dinner";
}
function rankedMeals(end, slot, start = shift(end,-27)) {
  const grouped = new Map();
  for (const meal of types("meal")) {
    if (meal.day<start || meal.day>end) continue;
    const key=meal.name.trim().toLowerCase();
    const item=grouped.get(key) || {meal,count:0,same:0};
    item.count++;
    if (meal.slot===slot) item.same++;
    if (meal.day+meal.time>item.meal.day+item.meal.time) item.meal=meal;
    grouped.set(key,item);
  }
  return [...grouped.values()].sort((a,b)=>b.same-a.same || b.count-a.count ||
    (b.meal.day+b.meal.time).localeCompare(a.meal.day+a.meal.time));
}
function usualMeals() {
  const list=rankedMeals(day,currentSlot()).filter(x=>x.count>1).slice(0,2);
  if (!list.length) return "";
  return '<div class="usual"><small>Usual meals</small>'+list.map(({meal})=>
    btn("usual",'<span translate="no">'+esc(meal.name)+'</span>',"soft",meal.id)).join("")+"</div>";
}
act.usual = k => {
  editMeal({...get(k),slot:currentSlot()},true);
};
const recent = () =>
  '<div class="chips">' +
  rankedMeals(date(),currentSlot(),"").map(x=>x.meal)
    .slice(0, 6)
    .map((m) => btn("copy", esc(m.name), "soft", m.id))
    .join("") +
  "</div>";
views.Today = () =>
  (phone() ? (day === date() ? "" : title("",btn("day","Back to today","",date()))) :
    title(day === date() ? "Today" : pretty(day), dateControl()) + week()) +
  quickEntry() + waitingMeals() + usualMeals() + phoneCard() +
  (cove.ui.getContext().surface==="panel" && supports("ui.reviewContext") ?
    btn("reviewDay","Review this day in Chat","wide soft reviewDay") : "") +
  summary() +
  (phone() || cove.ui.getContext().surface==="panel" ? "" : extraToday()) +
  '<div class="columns"><div class="card"><div class="row"><h2>Meals</h2>' +
  btn("log", "＋ Add food", "soft") +
  "</div>" +
  mealList(meals()) +
  "</div>" +
  (phone() || cove.ui.getContext().surface==="panel" ? extraToday() + "</div>" :
  '<aside class="card"><h2>Log again</h2>' +
  reminder("Pick a recent meal to adjust its portions and save a copy.") +
  recent() +
  libraryTools() +
  "</aside></div>");
views.More = () =>
  '<section class="card menuList">' +
  btn("tab","Food library","wide","Library") +
  btn("tab","Progress","wide","Progress") +
  btn("tab","Insights","wide","Insights") +
  btn("goals","Goals & profile","wide") +
  btn("settings","Settings","wide") + "</section>" +
  '<section class="card"><h2>Log again</h2>' + recent() + libraryTools() + "</section>";
function photoTimeline(end) {
  const photos = types("meal").filter(m=>m.photo && m.day<=end && m.day>=shift(end,-27))
    .sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time));
  if (!photos.length) return "";
  return '<details class="timeline"><summary><span>Meal photos · 28 days</span> ('+photos.length+
    ')</summary><div>'+photos.map(m=>btn("edit",'<span class="mealPicture" data-picture="'+esc(m.id)+
    '">Photo</span><small>'+esc(pretty(m.day))+' · '+esc(m.time)+'</small><b translate="no">'+
    esc(m.name)+'</b>',"photoTile",m.id)).join("")+'</div></details>';
}
views.Diary = () =>
  title("Diary", dateControl()) +
  diaryTools() + photoTimeline(day) +
  field("query", "Search across your diary") +
  '<div id="results">' +
  summary() +
  mealList(meals(), true) +
  "</div>";
document.addEventListener("change", (e) => {
  if (
    e.target.id === "dayPicker" &&
    validDay(e.target.value) &&
    e.target.value <= date()
  ) {
    day = e.target.value;
    render();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "query") {
    const q = val("query").toLowerCase();
    $("results").innerHTML = q
      ? types("meal")
          .filter((m) =>
            [m.name, ...m.items.map((i) => i.name)]
              .join(" ")
              .toLowerCase()
              .includes(q),
          )
          .slice(0, 80)
          .map((m) => heading(pretty(m.day)) + mealList([m]))
          .join("") || empty("No matches")
      : summary() + mealList(meals(), true);
    watchThumbnails();
  }
});
act.day = (v) => {
  day = asDay(v);
  render();
};
act.prev = () => act.day(shift(day, -1));
act.next = () => act.day(shift(day, 1));
let draft;
function blankItem() {
  return { name: "", qty: 1, base: "serving", source: "Manual" };
}
function newMealDraft() {
  const time = new Date().toTimeString().slice(0, 5);
  const hour = Number(time.slice(0, 2));
  return {
    id: id(), kind: "meal", name: "", day, time,
    slot: currentSlot(hour),
    items: [blankItem()], servings: 1,
  };
}
function editMeal(m, copy = false) {
  draft = m ? structuredClone(m) : newMealDraft();
  if (copy) {
    draft.day = day;
    draft.time = new Date().toTimeString().slice(0, 5);
    draft.id = id();
    delete draft.rev;
    delete draft.photo;
  }
  resetPhoto();
  showMeal();
}
act.log = () => editMeal();
act.edit = (k) => editMeal(get(k));
act.copy = (k) => editMeal(get(k), true);
function showMeal() {
  const recipe = draft.kind === "recipe";
  modal(
    get(draft.id)?.kind === "pendingMeal" ? "Review draft" : get(draft.id)?.kind === "inbox" ? "Review meal photo" : recipe ? "Recipe" : draft.rev ? "Edit meal" : "Log a meal",
    (recipe ? "" : mealTools()) +
      field("name", recipe ? "Recipe name" : "Meal name", draft.name) +
      (recipe
        ? number("yield", "Servings made", draft.yield, 0.01, 100)
        : '<div class="grid">' +
          select("slot", "Meal", slots, draft.slot) +
          number("servings", "Servings eaten", draft.servings, 0.01, 100) +
          input("date", "Date", draft.day, "date", 'max="' + date() + '"') +
          input("time", "Time", draft.time, "time") +
          "</div>") +
      '<div id="items"></div>' +
      '<div class="actions">' +
      btn("more", "＋ Ingredient", "soft") +
      mealExtra() +
      '</div><div class="subtotal" id="total"></div>',
    (recipe
      ? btn("saveRecipe", "Save recipe", "primary")
      : btn("recipe", "Make recipe") +
        btn("saveMeal", draft.rev && get(draft.id)?.kind === "meal" ? "Save changes" : "Save meal", "primary")) +
      (draft.rev ? btn("delete", "Delete", "danger", draft.id) : ""),
  );
  drawItems();
}
function drawItems() {
  $("items").innerHTML = draft.items
    .map(
      (item, i) =>
        '<section class="ingredient"><div class="row">' +
        span(esc(item.source) + " · per " + esc(item.base), "sub") +
        (draft.items.length > 1 ? btn("less", "Remove", "link", i) : "") +
        '</div><div class="pair">' +
        field("i" + i, "Ingredient", item.name) +
        number(
          "q" + i,
          item.base === "100 g" ? "Grams" : "Quantity",
          +(item.qty * (item.base === "100 g" ? 100 : 1)).toFixed(4),
          0.001,
        ) +
        '</div><div class="four">' +
        keys
          .slice(0, 4)
          .map((k, j) =>
            number(
              k + i,
              ["kcal", "Protein g", "Carbs g", "Fat g"][j],
              item[k] == null ? "" : +item[k].toPrecision(12),
            ),
          )
          .join("") +
        "</div></section>",
    )
    .join("");
  for (const [i,item] of draft.items.entries()) {
    if (item.source === "Manual")
      for (const k of ["p","c","f"]) $(k+i).placeholder = "Optional";
  }
  previewMeal();
}
function capture() {
  if (draft.kind === "recipe") {
    draft.name = val("name");
    draft.yield = +val("yield");
  } else {
    for (const x of ["name", "time", "slot"]) draft[x] = val(x);
    draft.day = val("date");
    draft.servings = val("servings");
  }
  draft.items.forEach((it, i) => {
    it.name = val("i" + i);
    it.qty = +val("q" + i) / (it.base === "100 g" ? 100 : 1);
    for (const k of keys.slice(0, 4))
      it[k] = val(k + i) === "" ? null : +val(k + i);
  });
}
function previewMeal() {
  capture();
  const n = nutrition(draft);
  $("total").innerHTML =
    "<b>" +
    fmt(n.k) +
    " kcal" +
    (draft.kind === "recipe" ? " per serving" : "") +
    "</b>" +
    span(macroText(n), "sub");
}
$("sheet").addEventListener("input", (e) => {
  if (!$("items")) return;
  const match = e.target.id.match(/^[ikpcf](\d+)$/);
  if (match && draft.items[+match[1]].source !== "Manual") {
    const item = draft.items[+match[1]];
    item.source = "Edited";
    delete item.matchTerm;
    for (const k of keys.slice(4)) delete item[k];
  }
  previewMeal();
});
act.more = () => {
  if (draft.items.length >= 24) throw Error("Limit of 24 ingredients.");
  draft.items.push(blankItem());
  drawItems();
};
act.less = (v) => {
  draft.items.splice(+v, 1);
  drawItems();
};
function validateMeal(m) {
  asDay(m.day);
  if (!slots.includes(m.slot) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(m.time))
    throw Error("Check the time and meal type.");
  m.name = textValue(m.name || m.items[0].name);
  m.servings = num(m.servings, 0.01, 100);
  if (!Array.isArray(m.items) || !m.items.length || m.items.length > 24)
    throw Error("Choose 1–24 ingredients.");
  for (const it of m.items) {
    it.name = textValue(it.name || (m.items.length === 1 ? m.name : ""));
    it.qty = num(it.qty, 0.00001, 5000);
    for (const k of keys.slice(0, 4)) {
      // In manual entries, unknown macros stay missing through backup and restore.
      if (k !== "k" && it[k] == null && it.source === "Manual") continue;
      if (it[k] == null && it.food && /^[a-f0-9-]{36}$/.test(it.food)) continue;
      if (it[k] == null)
        throw Error("Enter " + labels[keys.indexOf(k)].toLowerCase() + " for " + it.name + ".");
      it[k] = num(it[k], 0, k === "k" ? 20000 : 2000);
    }
  }
  if (knownEnergy(m) > 50000) throw Error("Check portions and calorie values.");
  return m;
}
let beforeSave = async () => [];
act.saveMeal = async () => {
  capture();
  await saveReviewedMeal(draft);
};
async function saveReviewedMeal(meal, saved = []) {
  delete meal.quick;
  validateMeal(meal);
  const previous = daily(meal.day).k;
  await commit([meal,...saved], await beforeSave(meal));
  day = meal.day;
  entryText="";
  if ($("quickName")) $("quickName").value = "";
  close();
  if (meal.kind==="meal") {
    note(phone() ? "Saved on Mac" : "Meal saved.", meal, savedPhoto);
    animateEnergy(previous, daily().k, goals().k);
  } else note("Recipe saved.");
}
function animateEnergy(before, after, goal) {
  const ring = $("main").querySelector(".hero .ring");
  if (!ring || before == null || after == null || before === after || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const value = ring.querySelector("b");
  const start = performance.now();
  const final = value.textContent;
  ring.classList.add("energyUpdated");
  function frame(now) {
    if (!ring.isConnected) return;
    const progress = Math.min(1, Math.max(0, (now - start) / 760));
    const kcal = after + (before - after) * (1 - progress) ** 3;
    if (goal) ring.style.setProperty("--percent", Math.min(100, 100 * kcal / goal) + "%");
    value.textContent = fmt(Math.round(goal ? Math.abs(goal - kcal) : kcal));
    if (progress < 1) requestAnimationFrame(frame);
    else value.textContent = final;
  }
  requestAnimationFrame(frame);
}
act.delete = async (key) => {
  if (
    !(await confirmAction(
      "Delete entry?",
      "This will remove the selected entry and its picture.",
    ))
  )
    return;
  await commit(
    [],
    [
      sql("DELETE FROM journal WHERE id=? AND rev=?", [key, get(key).rev]),
      sql(
        "DELETE FROM pictures WHERE id=? AND NOT EXISTS(SELECT 1 FROM journal WHERE id=?)",
        [key, key],
      ),
    ],
  );
  close();
};
