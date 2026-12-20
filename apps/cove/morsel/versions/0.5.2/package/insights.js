"use strict";
function summaryLine(d) {
  const x = daily(d);
  return (
    pretty(d) +
    " · " +
    (meals(d).length
      ? (x.k == null ? "Total energy unknown" : "Total energy logged " + fmt(x.k) + " kcal") +
        " · " +
        macroText(x) +
        " · " +
        meals(d).length +
        (meals(d).length===1 ? " meal" : " meals")
      : "No meals logged")
  );
}
function periodSummary(list) {
  const logged = list.filter((d) => meals(d).length);
  return (
    pretty(list[0]) +
    " – " +
    pretty(list.at(-1)) +
    " · " +
    logged.length +
    "/" +
    list.length +
    " days logged" +
    (logged.length
      ? " · Daily average on logged days: " +
        fmt(meanFacts(logged).k) +
        " kcal · " +
        macroText(meanFacts(logged))
      : "")
  );
}
function meanFacts(logged) {
  return scale(totals(logged.map((d) => daily(d))), 1 / logged.length);
}
function targetFit(x,g) {
  const parts=keys.slice(0,4).filter(k=>g[k]>0 && Number.isFinite(x[k]))
    .map(k=>({k,ratio:x[k]/g[k]}));
  if (!parts.length) return null;
  const score=Math.round(100*avg(parts.map(p=>Math.max(0,1-Math.abs(p.ratio-1)))));
  return {score,parts};
}
function dailyFit(x,g) {
  const fit=meals().length && targetFit(x,g);
  if (!fit) return "";
  return '<details class="dailyFit"><summary><span>Target match</span> · '+fit.score+'/100</summary>'+
    '<p>Each known target starts at 100. Subtract the percentage above or below it, down to zero. The average reflects logged meals only.</p>'+
    fit.parts.map(({k,ratio})=>'<div class="row"><span>'+labels[keys.indexOf(k)]+'</span><b>'+
      fmt(Math.round(100*ratio))+'%</b></div>').join("")+'</details>';
}
function personalReview(list) {
  const ranked=rankedMeals(list.at(-1),null,list[0]);
  const common=ranked.find(x=>x.count>=2);
  const gaps=list.flatMap(d=>meals(d)).filter(m=>keys.slice(0,4).some(k=>nutrition(m)[k]==null));
  if (!common && !gaps.length) return "";
  return heading("Your patterns")+(common ? '<div class="row"><span><small>Most repeated</small><b translate="no">'+
    esc(common.meal.name)+'</b></span><strong>× '+common.count+'</strong></div>' : "")+
    (gaps.length ? '<p><span>Meals with missing values</span> · '+gaps.length+'</p>'+
      btn("edit","Check an incomplete meal","soft",gaps[0].id) : "");
}
function coverage(list) {
  const logs = list.filter((d) => meals(d).length);
  const checks = logs.flatMap((d) => {
    const x = daily(d),
      g = goals(d);
    return keys
      .slice(0, 4)
      .filter((k) => g[k] && x[k] != null)
      .map((k) => 100 * Math.min(x[k] / g[k], 1));
  });
  return checks.length ? fmt(avg(checks)) + "%" : "—";
}
function contributors(list, key) {
  const map = new Map();
  for (const m of types("meal").filter((m) => list.includes(m.day)))
    for (const x of m.items) {
      if (x[key] != null)
        map.set(
          x.name,
          (map.get(x.name) || 0) +
            (x[key] * x.qty * m.servings) / (m.yield || 1),
        );
    }
  const top = [...map].sort((a, b) => b[1] - a[1]).slice(0, 8);
  return (
    top
      .map(
        ([name, v]) =>
          '<div class="row">' +
          span(esc(name)) +
          "<b>" +
          fmt(v) +
          " " +
          unit(keys.indexOf(key)) +
          "</b></div>" +
          bar(top[0][1] ? (100 * v) / top[0][1] : 0, 1),
      )
      .join("") || empty("No recorded values.")
  );
}
let nutrient = "k";
views.Insights = () => {
  const list = rangeDays(),
    logs = list.filter((d) => meals(d).length);
  return (
    title(
      "Insights",
      '<div class="actions">' +
        btn("oneDay", "Selected day", period === 1 ? "active" : "") +
        range() +
        "</div>",
    ) +
    '<section class="hero"><div><small>MEAL DIARY</small><h2>' +
    logs.length +
    " of " +
    period +
    " days logged</h2>" +
    pretty(list[0]) +
    " – " +
    pretty(endDay) +
    "</div><div><small>TARGET COVERAGE</small><h2>" +
    coverage(list) +
    "</h2></div></section>" +
    reminder(
      "Coverage averages the share reached for each configured energy and macro target on logged days, capped at 100% per target. Unknown amounts are excluded.",
    ) +
    '<div class="columns"><div class="card"><h2>Average per logged day</h2>' +
    reminder(
      "Missing nutrient data in any meal leaves that average blank. Days without records are excluded.",
    ) +
    (logs.length
      ? nutrients(meanFacts(logs))
      : empty("No meals in this range.")) +
    personalReview(list) +
    (phone() && !supports("ai.generateLocal") ? "" : heading("Local review") +
    reminder(
      "Only the date range and aggregate energy and macro averages go to your managed model. Check suggestions against your records.",
    ) +
    btn("insight", "Summarize locally", "soft") +
    '<p id="insight"></p>') +
    (phone() && !supports("chat.addToDraft") ? "" : heading("Chat draft") +
    reminder(
      "Review the selected summary first. Chat has separate model settings. Keep Only on this Mac enabled when sending private data.",
    ) +
    btn("draftSummary", "Preview summary")) +
    '</div><aside class="card"><h2>Food contributions</h2>' +
    select(
      "focus",
      "Total in range",
      keys.map((k, i) => [k, labels[i]]),
      nutrient,
    ) +
    '<div class="sources">' +
    contributors(list, nutrient) +
    "</div>" +
    reminder("Includes known amounts only.") +
    "</aside></div>"
  );
};
act.oneDay = () => {
  period = 1;
  endDay = day;
  render();
};
document.addEventListener("change", (e) => {
  if (e.target.id === "focus") {
    nutrient = val("focus");
    render();
  }
});
act.insight = async () => {
  if (!rangeDays().some((d) => meals(d).length))
    throw Error("Log a meal first.");
  const output = $("insight");
  output.textContent = "Summarizing on this Mac…";
  try {
    output.textContent = await localText(
      "Describe the following incomplete food log in three short factual sentences. Mention missing days. No medical advice, calorie targets, weight-loss guidance or made-up facts.\n" +
        periodSummary(rangeDays()),
    );
  } catch (e) {
    output.textContent = e.message;
  }
};
act.draftSummary = () => previewSummary(rangeDays());
const previewSummary = list =>
  modal(
    "Review before adding to Chat",
    reminder(
      "This creates a draft. Review the selected model before sending. The diary remains unchanged.",
    ) +
      '<p id="draftSummary">' +
      esc(periodSummary(list)) +
      "</p>",
    btn("sendDraft", "Add to draft", "primary"),
  );
act.sendDraft = async () => {
  await cove.chat.addToDraft($("draftSummary").textContent);
  close();
};
const actionItem = (label, content) => ({ label, content });
const nutritionItem = (d) => actionItem(pretty(d), summaryLine(d));
const mealItem = (m) => {
  const n = nutrition(m);
  return actionItem(
    m.name,
    (m.kind === "meal" ? pretty(m.day) + " · " + m.slot : "Per serving") +
      " · " +
      m.name +
      " · " +
      fmt(n.k) +
      " kcal · " +
      macroText(n),
  );
};
const latestMeals = () =>
  types("meal").sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time));
const readActions = {
  "nutrition.selected": () => [nutritionItem(day)],
  "nutrition.today": () => [nutritionItem(date())],
  "nutrition.history": () =>
    days(date(), 14)
      .reverse()
      .filter((d) => meals(d).length)
      .map(nutritionItem),
  "nutrition.weekly": () => [
    actionItem("Seven-day summary", periodSummary(days(date(), 7))),
  ],
  "meals.recent": () => latestMeals().slice(0, 12).map(mealItem),
  "meals.search": ({ query }) =>
    latestMeals()
      .filter((m) =>
        [m.name, ...m.items.map((x) => x.name)].some((n) =>
          n.toLowerCase().includes(textValue(query.trim()).toLowerCase()),
        ),
      )
      .slice(0, 20)
      .map(mealItem),
  "weight.history": () =>
    types("daily")
      .filter((r) => r.kg != null)
      .slice(0, 20)
      .map((r) =>
        actionItem(pretty(r.day), pretty(r.day) + " · " + fmt(r.kg) + " kg"),
      ),
  "activity.summary": () =>
    days(date(), 7)
      .map(activity)
      .filter((x) =>
        [x.steps, x.minutes, x.water, x.active, x.km].some(Number.isFinite),
      )
      .map((x) =>
        actionItem(
          pretty(x.day),
          pretty(x.day) +
            " · " +
            fmt(x.steps) +
            " steps · " +
            fmt(x.minutes) +
            " min · " +
            fmt(x.active) +
            " active kcal · " +
            fmt(x.km) +
            " km · " +
            fmt(x.water) +
            " ml water",
        ),
      ),
  "recipes.list": () => types("recipe").slice(0, 20).map(mealItem),
};
for (const [name, fn] of Object.entries(readActions))
  cove.actions.register(name, async (input) => {
    if (busy || $("sheet").open || !$("main").children.length)
      throw Error("Wait until the diary is ready.");
    const requestedDay = day;
    await load();
    if (name==="nutrition.selected" && day!==requestedDay) throw Error("The day changed. Refresh the records.");
    return { items: fn(input) };
  });
