const cache = new Map();
const pending = new Map();
export const props = new Set(
  (
    "tomato egg garlic cucumber mushroom bok-choy carrot tofu pork pepper lettuce rice potato onion chicken shrimp " +
    "eggplant broccoli noodles beef scallion fish cabbage soy bread milk cheese butter banana avocado pumpkin corn spinach napa radish celery zucchini sprouts cauliflower enoki chives " +
    "oil salt vinegar sugar water ginger sesame-oil sesame sesame-paste starch black-pepper chili doubanjiang star-anise wings cola curry dumpling nori laver miso spaghetti cream yogurt flour oats lemon ketchup mayo"
  ).split(" "),
);

export function prop(key) {
  return props.has(key) ? "assets/pantry/" + key + ".webp" : "";
}

export function photo(recipe) {
  if (recipe.photo && cache.has(recipe.photo)) return cache.get(recipe.photo);
  if (recipe.thumbnail?.startsWith("data:image/jpeg;base64,")) return recipe.thumbnail;
  const cover = recipe.cover || recipe.id;
  if (/^[a-z][a-z0-9-]+$/.test(cover) && !cover.startsWith("u-")) {
    return "assets/dishes/" + cover + ".webp";
  }
  return prop(recipe.ingredients.find((i) => props.has(i.key))?.key) || "icon.png";
}

// Fetch only currently displayed photos. Missing originals are common after a database restore.
export function hydrate(root) {
  if (!window.cove?.supports?.("media.get")) return;
  for (const img of root.querySelectorAll("img[data-media]")) {
    const id = img.dataset.media;
    if (cache.has(id)) continue;
    if (!pending.has(id))
      pending.set(
        id,
        cove.media
          .get({ id })
          .then((result) => {
            if (result?.dataUrl) {
              if (cache.size >= 12) cache.delete(cache.keys().next().value);
              cache.set(id, result.dataUrl);
              return result.dataUrl;
            }
          })
          .catch(() => null)
          .finally(() => pending.delete(id)),
      );
    pending.get(id).then((src) => {
      if (img.isConnected && src) img.src = src;
    });
  }
}
