import {
  groceries,
  pairingCost,
  mealExclusions,
  estimate,
  ingredientName,
  measuredAmount,
  matchesPreferences,
  normalizeIngredient,
  scale,
} from "./core.js";
import { preferences } from "./stock.js";
import { flavors, pantryFit, tasteProfile } from "./taste.js";

export function tasteFor(catalog, home, override) {
  return tasteProfile(catalog, {
    favorites: home.favorites,
    flavors: override || home.flavors,
    learn: home.learn,
    history: (home.history || []).slice(0, 5).flatMap((meal) => meal.ids),
    preference: home.preference || preferences(home.history || [], home.learn),
  });
}

// Score a complete table for Chat swaps, or a single dish in the cookbook.
export function rankPicks(catalog, home, choices, others = [], servings = home.servings || 2) {
  const pantry = home.sample ? [] : home.pantry || [];
  const first = new Set(
    pantry
      .filter((item) => item.first && !item.estimated && item.qty > 0)
      .map((i) => normalizeIngredient(i.key)),
  );
  const taste = tasteFor(catalog, home);
  return choices
    .filter((d) => matchesPreferences(d, mealExclusions(home), home.style))
    .map((d) => {
      const menu = [...others, d];
      const minutes = estimate(menu, servings);
      const rows = groceries(menu, servings, pantry).filter((i) => !i.optional && !i.assumed);
      const needs = rows.filter((i) => i.need !== 0).length;
      const used = rows.filter((i) => i.have > 0 && i.need != null).length;
      const fit = pantryFit(rows, first);
      const { score, explicit, learned } = taste(d);
      const value =
        score +
        fit -
        pairingCost(menu) +
        used * 12 -
        (pantry.length ? needs * 23 : needs * 2) +
        (needs ? 0 : 50) -
        (home.limit && minutes > home.limit ? 60 : 0) +
        (home.style === "spicy" && d.ingredients.some((i) => ["chili", "doubanjiang"].includes(i.key))
          ? 14
          : 0);
      return { d, needs, minutes, explicit, learned, value };
    })
    .filter((p) => home.mode !== "pantry" || !p.needs)
    .sort((a, b) => b.value - a.value || a.minutes - b.minutes);
}

export function mealNotes(rows, pantry, dishes, taste, lang) {
  const t = (en, zh) => (lang === "zh" ? zh : en);
  const notes = [];
  const priorities = pantry.filter((i) => i.first && i.qty > 0);
  const confirmed = rows.filter(
    (i) => !i.assumed && !i.optional && i.need != null && i.qty > 0 && i.have > 0,
  );
  for (const item of priorities) {
    const name = ingredientName(item.key, lang);
    const [scaled] = scale({ ingredients: [item], servings: 1 }, 1);
    const row = confirmed.find((i) => i.key === scaled.key && i.unit === scaled.unit);
    if (!row || item.estimated) {
      notes.push(name + t(" · Not counted", " · 尚未计入"));
    } else if (row.qty >= row.have) {
      notes.push(t("Use up ", "用完 ") + name + " " + measuredAmount(row, lang, row.have));
    } else {
      const left = measuredAmount(row, lang, Number((row.have - row.qty).toFixed(6)));
      notes.push(t(name + " · " + left + " left", name + " 还剩 " + left));
    }
  }
  if (!priorities.length && !pantry.some((i) => i.estimated)) {
    const used = confirmed.filter(
      (i) => i.qty === i.have && !pantry.some((p) => p.estimated && p.key === i.key),
    );
    if (used.length)
      notes.push(
        t("Use up ", "刚好用完 ") +
          used
            .slice(0, 3)
            .map((row) => ingredientName(row.key, lang))
            .join(t(", ", "、")),
      );
  }
  const matches = dishes.map(taste);
  const hits = [...new Set(matches.flatMap((m) => m.explicit))];
  if (hits.length)
    notes.push(t("Flavor · ", "口味偏好 · ") + hits.map((tag) => t(...flavors[tag])).join(t(", ", "、")));
  else if (matches.some((m) => m.learned > 0))
    notes.push(t("Similar to your favorites or highly rated dishes", "与收藏或高分菜口味相近"));
  return notes;
}
