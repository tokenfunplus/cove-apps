"use strict";
const M = (() => {
  const keys = [
    "k",
    "p",
    "c",
    "f",
    "fiber",
    "sugar",
    "sodium",
    "sat",
    "chol",
    "calcium",
    "iron",
    "potassium",
    "vitC",
  ];
  const labels = [
    "Calories",
    "Protein",
    "Carbs",
    "Fat",
    "Fiber",
    "Sugar",
    "Sodium",
    "Saturated fat",
    "Cholesterol",
    "Calcium",
    "Iron",
    "Potassium",
    "Vitamin C",
  ];
  const unit = (i) => (i === 0 ? "kcal" : i === 6 || i > 7 ? "mg" : "g");
  const fmt = (x) =>
    x == null ? "—" : Number(x.toFixed(1)).toLocaleString("en-US");
  function num(x, min = 0, max = 50000) {
    if (
      x == null ||
      String(x).trim() === "" ||
      !Number.isFinite(+x) ||
      +x < min ||
      +x > max
    )
      throw Error("Enter a number between " + min + " and " + max + ".");
    return +x;
  }
  function date(d = new Date()) {
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  }
  function shift(day, n = 0) {
    const d = new Date(day + "T12:00:00");
    d.setDate(d.getDate() + n);
    return date(d);
  }
  function days(end, n) {
    return Array.from({ length: n }, (_, i) => shift(end, i - n + 1));
  }
  const validDay = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && shift(d) === d;
  function totals(list) {
    const result = {};
    for (const [i, k] of keys.entries()) {
      result[k] =
        list.length === 0 && i < 4
          ? 0
          : list.length && list.every((x) => Number.isFinite(x[k]))
            ? list.reduce((s, x) => s + x[k], 0)
            : null;
    }
    return result;
  }
  function scale(item, factor) {
    return Object.fromEntries(
      keys.map((k) => [k, item[k] == null ? null : item[k] * factor]),
    );
  }
  const nutrition = (m) =>
    scale(
      totals(m.items.map((x) => scale(x, x.qty))),
      m.servings / (m.yield || 1),
    );
  function estimate({ age, cm, kg, sex, pal, eligible }) {
    if (!eligible || !["m", "f"].includes(sex))
      throw Error("Check eligibility and select a formula first.");
    const rest =
      10 * num(kg, 30, 300) +
      6.25 * num(cm, 120, 240) -
      5 * num(age, 19, 78) +
      (sex === "m" ? 5 : -161);
    const k = Math.round(rest * num(pal, 1.2, 2.4));
    if (k < 1200 || k > 5000)
      throw Error(
        "Estimate outside the supported range. Set goals manually with a qualified professional.",
      );
    return {
      rest: Math.round(rest),
      k,
      p: Math.round((k * 0.2) / 4),
      c: Math.round((k * 0.5) / 4),
      f: Math.round((k * 0.3) / 9),
    };
  }
  return {
    keys,
    labels,
    unit,
    num,
    fmt,
    date,
    shift,
    days,
    validDay,
    totals,
    scale,
    nutrition,
    estimate,
  };
})();
if (typeof module !== "undefined") module.exports = M;
