// Keep one reusable order. Only a cook's explicit time additions can inform
// the next estimate: due times also include delays and corrections.
globalThis.DinerMemories = (() => {
  "use strict";

  const text = (s, limit) => typeof s === "string" && s.trim() && s.length <= limit;
  const within = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;

  function copyDishes(source, includeAdditions) {
    const dishes = source?.dishes;
    if (!Array.isArray(dishes) || !within(dishes.length, 1, 4)) return [];
    const result = [];
    for (const dish of dishes) {
      const { name, kind, minutes, station, hands, wait = 0, cleanup = 0, art, addedMinutes } = dish ?? {};
      if (
        !text(name, 100) ||
        !["rice", "eggs", "greens", "custom"].includes(kind) ||
        !within(minutes, 1, 240) ||
        !text(station, 64) ||
        typeof hands !== "boolean" ||
        !within(wait, 0, 1440) ||
        !within(cleanup, 0, 1440)
      )
        return [];
      const copy = { name, kind, minutes, station, hands, wait, cleanup };
      if (typeof art === "string" && DinerCatalog.keys.includes(art)) copy.art = art;
      if (includeAdditions && within(addedMinutes, 1, 240 - minutes)) copy.addedMinutes = addedMinutes;
      result.push(copy);
    }
    return result;
  }

  function capture(meal) {
    if (meal?.phase !== "served") return null;
    const dishes = copyDishes(meal, true);
    if (!dishes.length || meal.dishes.some((d) => !Number.isSafeInteger(d.end))) return null;
    return { dishes };
  }

  const recall = (memory) => copyDishes(memory, false);
  const identity = (name) =>
    DinerCatalog.byName(name) ?? "custom:" + name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

  function suggest(memory, dish) {
    if (!text(dish?.name, 100) || dish.start != null) return 0;
    const key = identity(dish.name);
    const matches = copyDishes(memory, true).filter(
      (old) => old.minutes === dish.minutes && old.station === dish.station && identity(old.name) === key,
    );
    // Two portions can have different timings. Do not guess which one this is.
    if (matches.length !== 1) return 0;
    return matches[0].addedMinutes ?? 0;
  }

  return Object.freeze({ capture, recall, suggest });
})();
