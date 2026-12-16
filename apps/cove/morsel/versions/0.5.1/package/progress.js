"use strict";
const logFor = (kind, d) => types(kind).filter((r) => r.day === d);
const sum = (xs, k) => xs.reduce((a, x) => a + (x[k] || 0), 0);
function activity(d) {
  const r = stats(d),
    exercise = logFor("workout", d),
    water = logFor("water", d);
  return {
    ...r,
    water: water.length ? sum(water, "ml") : null,
    active: r.active ?? (exercise.length ? sum(exercise, "kcal") : null),
    minutes: r.minutes ?? (exercise.length ? sum(exercise, "minutes") : null),
  };
}
act.water = async (v) => {
  await commit([{ kind: "water", id: id(), day, ml: num(v, 1, 5000) }]);
  render();
};
act.addWater = async () => {
  await act.water(val("ml"));
  act.activities();
};
act.activities = () => {
  const a = activity(day);
  modal(
    "Water & exercise",
    reminder(
      pretty(day) +
        " · Daily totals from Health or Measurements take priority over manual exercise. Energy targets stay fixed.",
    ) +
      heading("Water · " + fmt(a.water) + " ml") +
      '<div class="actions">' +
      number("ml", "Volume (ml)", 250, 1, 5000) +
      btn("addWater", "Add water", "soft") +
      "</div>" +
      logFor("water", day)
        .map((w) => btn("delete", fmt(w.ml) + " ml ×", "link", w.id))
        .join("") +
      heading("Exercise") +
      btn("workout", "Add workout", "wide") +
      logFor("workout", day)
        .map((w) =>
          btn(
            "workout",
            esc(w.name) + " · " + w.minutes + " min · " + w.kcal + " kcal",
            "wide",
            w.id,
          ),
        )
        .join(""),
  );
};
act.workout = (k) => {
  const w = get(k) || {};
  modal(
    "Workout",
    field("workName", "Activity", w.name) +
      number("duration", "Duration (minutes)", w.minutes, 1, 1440) +
      number("burn", "Estimated active kcal", w.kcal, 0, 30000),
    btn("saveWorkout", "Save workout", "primary", k) +
      (k ? btn("delete", "Delete", "danger", k) : ""),
  );
};
act.saveWorkout = async (k) => {
  await commit([
    {
      kind: "workout",
      id: k || id(),
      day,
      name: textValue(val("workName")),
      minutes: num(val("duration"), 1, 1440),
      kcal: num(val("burn"), 0, 30000),
    },
  ]);
  close();
};
const stat = (label, value, detail = "") =>
  '<div class="stat">' +
  span(label, "sub") +
  "<b>" +
  value +
  "</b>" +
  span(detail, "sub") +
  "</div>";
const goalText = (g, u) => (g ? "of " + fmt(g) + " " + u : "");
extraToday = () => {
  const r = activity(day),
    g = goals();
  return (
    '<div class="card"><div class="metrics">' +
    stat("Water", fmt(r.water) + " ml", goalText(g.water, "ml")) +
    stat("Steps", fmt(r.steps), goalText(g.steps, "steps")) +
    stat("Exercise", fmt(r.minutes) + " min", fmt(r.active) + " kcal active") +
    stat(
      "Weight",
      r.kg ? fmt(massOut(r.kg)) + " " + massUnit() : "—",
      prefs().target
        ? "Goal " + fmt(massOut(prefs().target)) + " " + massUnit()
        : "",
    ) +
    '</div><div class="row"><div class="actions">' +
    btn("water", "＋ 250 ml", "soft", 250) +
    btn("activities", "Water & exercise") +
    "</div>" +
    healthButtons() +
    "</div>" +
    (r.received
      ? reminder(
          "Last import · " + esc(new Date(r.received).toLocaleString("en-US")),
        )
      : "") +
    "</div>"
  );
};
act.recipe = () => {
  if ($("sheet").open && $("items")) {
    capture();
    if (
      draft.rev ||
      savedPhoto ||
      draft.name ||
      draft.items[0].name ||
      draft.items[0].k != null
    ) {
      draft = {
        ...draft,
        kind: "recipe",
        id: id(),
        rev: undefined,
        photo: false,
        servings: 1,
        yield: draft.yield || 1,
      };
      resetPhoto();
      showMeal();
      return;
    }
  }
  editMeal();
  draft.kind = "recipe";
  draft.yield = 1;
  showMeal();
};
act.editRecipe = (k) => editMeal(get(k));
act.saveRecipe = async () => {
  capture();
  draft.yield = num(draft.yield, 0.01, 100);
  validateMeal(draft);
  await commit([draft]);
  tab = "Library";
  close();
};
act.cook = (k) => {
  const r = get(k);
  editMeal();
  draft.name = r.name;
  draft.items = structuredClone(r.items).map((x) => ({
    ...x,
    qty: x.qty / r.yield,
  }));
  showMeal();
};
libExtra = () =>
  '<div class="row"><h2>Recipes</h2>' +
  btn("recipe", "＋ New", "soft") +
  "</div>" +
  reminder("Combine ingredients and divide a batch into servings.") +
  types("recipe")
    .map(
      (r) =>
        '<div class="entry">' +
        btn(
          "editRecipe",
          '<div class="text"><b>' +
            esc(r.name) +
            "</b>" +
            span(
              fmt(nutrition(r).k) + " kcal per serving · makes " + fmt(r.yield),
              "sub",
            ) +
            "</div>",
          "meal",
          r.id,
        ) +
        btn("cook", "Log", "soft", r.id) +
        "</div>",
    )
    .join("");
let period = 7,
  endDay = date(),
  trend = "k";
function range() {
  return (
    '<div class="actions">' +
    [7, 30, 90]
      .map((n) => btn("period", n + "D", period === n ? "active" : "", n))
      .join("") +
    btn("customRange", "Dates") +
    "</div>"
  );
}
act.period = (n) => {
  period = +n;
  endDay = date();
  render();
};
act.customRange = () =>
  modal(
    "Date range",
    input("from", "From", shift(endDay, 1 - period), "date") +
      input("to", "Through", endDay, "date") +
      reminder("Choose up to 366 days."),
    btn("applyRange", "Apply", "primary"),
  );
act.applyRange = () => {
  const from = asDay(val("from")),
    to = asDay(val("to"));
  if (from > to || from < shift(to, -365))
    throw Error("Choose 1–366 consecutive days.");
  period = Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
  endDay = to;
  close();
};
const rangeDays = () => days(endDay, period);
const trends = {
  k: "Calories (kcal)",
  p: "Protein (g)",
  c: "Carbs (g)",
  f: "Fat (g)",
  kg: "Weight",
  steps: "Steps",
  active: "Active energy (kcal)",
  water: "Water (ml)",
  minutes: "Exercise (min)",
  sleep: "Sleep (h)",
  km: "Distance (km)",
};
function series(list, key) {
  return list.map((d) => {
    const value = keys.includes(key)
      ? meals(d).length
        ? daily(d)[key]
        : null
      : activity(d)[key];
    return value == null ? null : key === "kg" ? massOut(value) : value;
  });
}
const avg = (xs) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
function chart(list, key) {
  const data = series(list, key),
    known = data.filter(Number.isFinite),
    min = key === "kg" ? Math.max(0, Math.min(...known) - 1) : 0,
    max = Math.max(min + 1, ...known);
  if (!known.length) return empty("No measurements for this range.");
  return (
    '<div class="row">' +
    stat("Average", fmt(avg(known))) +
    stat("Range", fmt(Math.min(...known)) + " – " + fmt(Math.max(...known))) +
    stat("Days recorded", known.length + " / " + list.length) +
    '</div><div class="plot">' +
    data
      .map(
        (v, i) =>
          '<button data-a="openDay" data-v="' +
          list[i] +
          '" title="' +
          pretty(list[i]) +
          " · " +
          fmt(v) +
          '" aria-label="' +
          pretty(list[i]) +
          " · " +
          fmt(v) +
          '"><i style="height:' +
          (v == null ? 0 : Math.max(2, (100 * (v - min)) / (max - min))) +
          '%"></i></button>',
      )
      .join("") +
    '</div><div class="row sub">' +
    pretty(list[0]) +
    span(pretty(list.at(-1))) +
    "</div>" +
    reminder(
      "Averages include recorded days only. Select a bar to open that day.",
    ) +
    "<details><summary>Daily values</summary>" +
    data
      .map(
        (x, i) =>
          '<div class="row">' + pretty(list[i]) + span(fmt(x)) + "</div>",
      )
      .join("") +
    "</details>"
  );
}
function streak() {
  const dates = new Set(types("meal").map((x) => x.day));
  let d = date(),
    n = 0;
  if (!dates.has(d)) d = shift(d, -1);
  while (dates.has(d)) {
    n++;
    d = shift(d, -1);
  }
  return n;
}
act.openDay = (d) => {
  tab = "Today";
  act.day(d);
};
act.progressPhoto = async (k) => {
  const r = get(k);
  modal(
    pretty(r.day),
    imageTag(await pictureData(k)),
    btn("openPhotoDay", "View day", "primary", r.day),
  );
};
act.openPhotoDay = (d) => {
  $("sheet").close();
  act.openDay(d);
};
function weekStats(end) {
  const dates=days(end,7);
  const logged=dates.filter(d=>meals(d).length);
  return {dates,logged,average:logged.length ? meanFacts(logged).k : null,
    count:logged.reduce((sum,d)=>sum+meals(d).length,0)};
}
function weeklyCard(end) {
  const {dates,logged,average,count}=weekStats(end);
  if (!logged.length) return "";
  return '<section class="card weeklyCard"><h2>Last 7 days</h2><small>'+pretty(dates[0])+' – '+pretty(end)+
    '</small><div class="weekDays">'+dates.map(d=>btn("openDay",'<span>'+pretty(d)+'</span><b>'+
      d.slice(-2)+'</b>',logged.includes(d)?"marked":"",d)).join("")+'</div>'+
    '<div class="row"><span>Days logged</span><b>'+logged.length+'/7</b></div>'+
    '<div class="row"><span>Meals</span><b>'+count+'</b></div>'+
    '<div class="row"><span>Average per logged day</span><b>'+fmt(average)+' kcal</b></div>'+
    (supports("chat.addToDraft") ? btn("weekDraft","Preview weekly summary","soft wide",end) : "")+'</section>';
}
act.weekDraft = end=>previewSummary(days(asDay(end),7));
views.Progress = () => {
  const list = rangeDays(),
    weights = series(list, "kg").filter(Number.isFinite),
    goal = prefs().target;
  return (
    title("Progress", range()) +
    '<div class="row sub">' +
    pretty(list[0]) +
    " – " +
    pretty(endDay) +
    healthButtons() +
    '</div>'+weeklyCard(endDay)+'<div class="columns"><section class="card"><h2>Trends</h2>' +
    select(
      "trend",
      "Measure",
      Object.entries({ ...trends, kg: "Weight (" + massUnit() + ")" }),
      trend,
    ) +
    chart(list, trend) +
    '</section><aside class="card"><h2>Meal logging</h2>' +
    stat("Current streak", streak() + " days", "Through today or yesterday") +
    '<div class="heat">' +
    list
      .map((d) =>
        btn(
          "openDay",
          '<span class="sr">' + pretty(d) + "</span>",
          meals(d).length ? "marked" : "",
          d,
        ),
      )
      .join("") +
    "</div>" +
    reminder(
      list.filter((d) => meals(d).length).length +
        " of " +
        period +
        " days logged",
    ) +
    heading("Body measurements") +
    stat(
      "Latest in range",
      fmt(weights.at(-1)) + " " + massUnit(),
      goal ? "Goal " + fmt(massOut(goal)) + " " + massUnit() : "No target set",
    ) +
    types("daily")
      .filter((r) => r.photo && list.includes(r.day))
      .map((r) =>
        btn("progressPhoto", "Photo · " + pretty(r.day), "wide", r.id),
      )
      .join("") +
    btn("totals", "Update " + pretty(day), "wide") +
    "</aside></div>"
  );
};
document.addEventListener("change", (e) => {
  if (e.target.id === "trend") {
    trend = val("trend");
    render();
  }
});
