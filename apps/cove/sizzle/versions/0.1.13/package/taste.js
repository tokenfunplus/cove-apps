// Explicit choices and cooking history are local ranking signals only.
export const flavors = {
  fresh: ["Delicate", "清鲜", "bok-choy"],
  garlic: ["Garlicky", "蒜香", "garlic"],
  tangy: ["Tangy", "酸甜", "lemon"],
  spicy: ["Spicy", "香辣", "chili"],
  savory: ["Savory", "酱香", "soy"],
  creamy: ["Creamy", "奶香", "milk"],
};

export function traits(dish) {
  const keys = new Set(dish.ingredients.filter((i) => !i.optional).map((i) => i.key));
  const has = (...names) => names.some((name) => keys.has(name));
  const list = [];
  if (has("chili", "doubanjiang")) list.push("spicy");
  if (has("garlic")) list.push("garlic");
  if (
    has("lemon", "ketchup") ||
    (has("vinegar") && has("sugar") && !has("soy")) ||
    (has("tomato") && has("sugar"))
  )
    list.push("tangy");
  if (has("miso", "doubanjiang") || (has("soy") && !has("vinegar"))) list.push("savory");
  if (has("milk", "cream", "butter", "cheese", "yogurt")) list.push("creamy");
  if (
    !has("chili", "doubanjiang", "curry", "butter", "milk", "cream", "cheese", "ketchup", "cola", "sugar") &&
    (dish.category === "soup" ||
      has(
        "spinach",
        "bok-choy",
        "tofu",
        "cucumber",
        "zucchini",
        "shrimp",
        "fish",
        "broccoli",
        "celery",
        "lettuce",
      ))
  )
    list.push("fresh");
  return list;
}

export function tasteProfile(
  catalog,
  { flavors: likes = [], favorites = [], preference = {}, history = [], learn = true } = {},
) {
  const affinity = new Map();
  const recent = new Set(history);
  const saved = new Set(favorites);
  const signals = new Map();
  const tags = new Map();
  for (const dish of catalog) {
    const id = dish.id;
    const rating = preference instanceof Map ? preference.get(id) : preference?.[id];
    const direct = learn && Number.isFinite(rating) ? Math.max(-2, Math.min(2, rating)) : 0;
    const stars = saved.has(id) ? 1 : 0;
    const features = traits(dish);
    tags.set(dish, features);
    signals.set(id, direct * 4 + stars * 8 - (recent.has(id) ? 9 : 0));
    if (!learn || (!stars && !direct)) continue;
    for (const tag of features) {
      affinity.set(tag, (affinity.get(tag) || 0) + (direct + stars) / features.length);
    }
  }
  return (dish) => {
    const features = tags.get(dish) || traits(dish);
    const explicit = features.filter((tag) => likes.includes(tag));
    const learned = features.reduce((sum, tag) => sum + (affinity.get(tag) || 0), 0);
    const score =
      (signals.get(dish.id) || 0) + (explicit.length ? 20 : 0) + Math.max(-6, Math.min(6, learned * 1.8));
    return { score, explicit, learned };
  };
}

export function pantryFit(rows, first) {
  let score = 0;
  for (const row of rows) {
    if (row.optional || row.assumed || row.need == null || !row.have || !row.qty) continue;
    const fraction = Math.min(1, row.qty / row.have);
    // Reward using the last of a measured item. Do not reward a larger shortage.
    if (first.has(row.key)) score += 40 + fraction * 35;
    else if (
      !["oil", "salt", "water", "soy", "sugar", "vinegar", "garlic", "ginger", "scallion", "starch"].includes(
        row.key,
      )
    )
      score += 6 * fraction;
  }
  return score;
}
