// A reviewed item stands alone. Host users can attach any subset of this menu.
import { ingredientName, measuredAmount, recipes, scale, tr } from "./core.js";
import { estimate } from "./schedule.js";

const encoder = new TextEncoder();
const bytes = (text) => encoder.encode(text).length;
// Host storage re-encodes JSON, also escaping these characters in strings.
const wireBytes = (value) => bytes(JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, "\\u0000"));
const within = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const text = (value, max) => typeof value === "string" && value.trim() && value.length <= max;
const format = "sizzle.recipe/1";

function project(recipe, lang) {
  // Never spread a local recipe here. Photos, notes and local record IDs stay private.
  return {
    name: tr(recipe.name, lang),
    category: recipe.category,
    baseServings: recipe.servings,
    ingredients: recipe.ingredients.map(({ key, qty, unit, optional }) => ({
      key,
      qty,
      unit,
      ...(optional ? { optional: true } : {}),
    })),
    steps: recipe.steps.map((step) => ({
      text: tr(step.text, lang),
      minutes: step.minutes,
      tool: step.tool || "none",
      ...(step.passive ? { passive: true } : {}),
    })),
  };
}

function valid(record) {
  return (
    record?.format === format &&
    ["en", "zh"].includes(record.lang) &&
    within(record.servings, 1, 12) &&
    within(record.limit, 0, 240) &&
    (record.id === undefined || (text(record.id, 64) && /^[a-z][a-z0-9-]*$/.test(record.id))) &&
    text(record.name, 60) &&
    ["main", "side", "soup", "staple"].includes(record.category) &&
    within(record.baseServings, 1, 12) &&
    Array.isArray(record.ingredients) &&
    within(record.ingredients.length, 1, 24) &&
    record.ingredients.every(
      (item) =>
        text(item?.key, 40) &&
        !Object.hasOwn(Object.prototype, item.key) &&
        (item.qty === null || (Number.isFinite(item.qty) && item.qty > 0 && item.qty <= 10000)) &&
        typeof item.unit === "string" &&
        item.unit.length <= 10 &&
        (item.optional === undefined || typeof item.optional === "boolean"),
    ) &&
    Array.isArray(record.steps) &&
    within(record.steps.length, 1, 20) &&
    record.steps.every(
      (step) =>
        text(step?.text, 320) &&
        within(step.minutes, 1, 180) &&
        ["pan", "pot", "board", "none"].includes(step.tool) &&
        (step.passive === undefined || typeof step.passive === "boolean"),
    )
  );
}

export function servingText(n, lang) {
  return lang === "zh" ? n + " 人份" : n + (n === 1 ? " serving" : " servings");
}

export function ingredientText(item, lang) {
  const zh = lang === "zh";
  const qty = item.qty == null ? (zh ? "适量" : "to taste") : measuredAmount(item, lang);
  return (
    ingredientName(item.key, lang) + " " + qty + (item.optional ? (zh ? "（可选）" : " (optional)") : "")
  );
}

export function mealContext({ dishes, servings, lang = "en", limit = 0 }, catalogThumbnails = null) {
  const zh = lang === "zh";
  const items = [];
  if (!Array.isArray(dishes) || !dishes.length)
    return { text: zh ? "先选择想分享的菜。" : "Choose a dish to share first." };
  if (dishes.length > 4) {
    return { text: zh ? "每次最多分享四道菜。" : "Share up to four dishes at a time." };
  }
  for (const dish of dishes) {
    const data = project(dish, lang);
    const builtin = recipes.find((candidate) => candidate.id === dish.id);
    const id =
      builtin && JSON.stringify(project(builtin, lang)) === JSON.stringify(data) ? builtin.id : undefined;
    const record = { format, lang, servings, limit, id, ...data };
    if (!valid(record)) {
      return {
        text: zh ? "请检查菜谱的份数、用量和步骤。" : "Check the recipe yield, quantities and steps.",
      };
    }
    const summary = scale(dish, servings)
      .slice(0, 2)
      .map((item) => ingredientText(item, lang));
    const item = {
      label: record.name,
      detail:
        servingText(servings, lang) +
        " · " +
        estimate([dish], servings) +
        (zh ? " 分钟" : " min") +
        "\n" +
        summary.join(zh ? "，" : " · ") +
        (record.ingredients.length > 2 ? " …" : ""),
      content: JSON.stringify(record),
    };
    if (wireBytes({ items: [item] }) > 16384) {
      return {
        text: zh
          ? "这道菜超过卡片容量，请缩短步骤或分享文字菜单。"
          : "A dish exceeds the card limit. Shorten its steps or share the text menu.",
      };
    }
    items.push(item);
  }
  // The picker can offer up to 64 KiB, but a confirmed subset must fit in 16 KiB.
  if (wireBytes({ items }) > 16384) {
    for (const item of items) item.detail += zh ? "\n请分次选择。" : "\nSelect dishes in batches.";
    if (wireBytes({ items }) > 65536 || items.some((item) => wireBytes({ items: [item] }) > 16384)) {
      return { text: zh ? "请减少菜品数量后再分享。" : "Choose fewer dishes before sharing." };
    }
  }
  // Attach only bundled art, outside the text budget. Custom photos never leave the kitchen.
  if (catalogThumbnails) {
    for (const [index, item] of items.entries()) {
      const { id } = JSON.parse(item.content);
      if (id && id === dishes[index].id && catalogThumbnails[id]) item.thumbnail = catalogThumbnails[id];
    }
  }
  return { items };
}

export function draftText({ dishes, servings, lang = "en", limit = 0 }) {
  const zh = lang === "zh";
  const mins = zh ? " 分钟" : " min";
  const heading = [
    zh ? "今晚菜单" : "Dinner menu",
    servingText(servings, lang),
    estimate(dishes, servings) + mins,
    limit && (zh ? "目标 " : "Target ") + limit + mins,
  ]
    .filter(Boolean)
    .join(" · ");
  const entries = dishes.map((dish) => {
    const ingredients = scale(dish, servings).map((item) => ingredientText(item, lang));
    return [tr(dish.name, lang), ingredients.join(zh ? "，" : ", ")].join("\n");
  });
  const list = [heading, ...entries].join("\n\n");
  if (bytes(list) <= 16384) return list;
  return [
    heading,
    zh ? "食材明细过长，仅列出菜名。" : "Names only. The ingredients exceed the draft limit.",
    ...dishes.map((dish) => tr(dish.name, lang)),
  ].join("\n");
}

function restore(record) {
  const localized = (value) => ({ en: value, zh: value });
  const dish = {
    name: localized(record.name),
    servings: record.baseServings,
    category: record.category,
    ingredients: record.ingredients.map(({ key, qty, unit, optional }) => ({
      key,
      qty,
      unit,
      optional: !!optional,
    })),
    steps: record.steps.map(({ text, minutes, tool, passive }) => ({
      text: localized(text),
      minutes,
      tool,
      passive: !!passive,
    })),
  };
  // Only an exact catalog match may reuse a built-in ID, translations and artwork.
  const original = recipes.find((candidate) => candidate.id === record.id);
  if (
    original &&
    JSON.stringify(project(original, record.lang)) === JSON.stringify(project(dish, record.lang))
  ) {
    return structuredClone(original);
  }
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
  return { id: "u-" + id, ...dish };
}

// Only a reviewed snapshot may reach this path. Exact matches reuse the
// current local recipe without attaching a private identifier to the card.
export function parseHandoff(handoff, catalog = []) {
  const items = handoff?.snapshot?.items;
  if (!Array.isArray(items) || !within(items.length, 1, 4)) return null;
  let records;
  try {
    const fields = items.map(({ label, detail, content }) => ({ label, detail, content }));
    if (wireBytes({ items: fields }) > 16384) return null;
    records = items.map((item) => JSON.parse(item.content));
  } catch {
    return null;
  }
  const first = records[0];
  if (
    !records.every(
      (record) =>
        valid(record) &&
        record.lang === first.lang &&
        record.servings === first.servings &&
        record.limit === first.limit,
    )
  )
    return null;
  const result = {
    dishes: records.map((record) => {
      const copy = restore(record);
      if (!copy.id.startsWith("u-")) return copy;
      const signature = JSON.stringify(project(copy, record.lang));
      const local = catalog.find(
        (candidate) =>
          candidate.id.startsWith("u-") && JSON.stringify(project(candidate, record.lang)) === signature,
      );
      return local || copy;
    }),
    lang: first.lang,
    servings: first.servings,
    limit: first.limit,
  };
  if (new Set(result.dishes.map((dish) => dish.id)).size !== records.length) return null;
  if (new Set(result.dishes.map((dish) => JSON.stringify(project(dish, first.lang)))).size !== records.length)
    return null;
  if (handoff.text !== undefined) {
    try {
      const trial = text(handoff.text, 4096) && bytes(handoff.text) <= 4096 && JSON.parse(handoff.text);
      if (trial?.version === 1 && within(trial.servings, 1, 12)) result.servings = trial.servings;
      else if (
        trial?.version === 2 &&
        within(trial.servings, 1, 12) &&
        within(trial.swap, 0, records.length - 1)
      ) {
        result.servings = trial.servings;
        result.swap = trial.swap;
      } else result.invalidTrial = true;
    } catch {
      result.invalidTrial = true;
    }
  }
  return result;
}
