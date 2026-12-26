import { defaultUnit, groceries, normalizeIngredient, scale } from "./core.js";

const round = (n) => Number(n.toFixed(6));
const packed = new Set(["pc", "block", "box", "slice", "clove"]);
const staples = new Set(["salt", "sugar", "soy", "oil", "vinegar", "water"]);
const keyOf = (key) => normalizeIngredient(key).normalize("NFKC").toLowerCase().trim();

// Convert only the units already supported by the grocery calculator.
// A box, a bowl or a bunch never acquires an invented weight.
function standard(row) {
  const [one] = scale(
    { servings: 1, ingredients: [{ key: row.key, unit: row.unit || defaultUnit(row.key), qty: 1 }] },
    1,
  );
  return { key: keyOf(one.key), unit: one.unit, factor: one.qty };
}

export function purchase(row) {
  if (row.assumed || row.optional || row.verify || !(row.need > 0)) return null;
  const qty = packed.has(row.unit) ? Math.ceil(row.need) : row.need;
  return { key: row.key, unit: row.unit, qty };
}

// Purchases belong to this dinner until the cook opts in to an inventory update.
const samePurchase = (a, b) => a.unit === b.unit && keyOf(a.key) === keyOf(b.key);

export function shoppingLine(row, bought = []) {
  const order = purchase(row);
  if (!order) return null;
  const prior = bought.find((item) => samePurchase(item, order));
  const done = !!prior && prior.qty >= order.qty;
  const remaining = done ? 0 : round(order.qty - (prior?.qty || 0));
  return { order, prior, done, remaining };
}

export function markPurchase(bought, row, checked) {
  const line = shoppingLine(row, bought);
  if (!line || line.done === checked) return bought;
  const rest = bought.filter((item) => !samePurchase(item, line.order));
  return checked ? [...rest, line.order] : rest;
}

export function addPurchases(pantry, bought = []) {
  const next = pantry.map((item) => ({ ...item }));
  for (const added of bought) {
    if (!added?.key || !Number.isFinite(added.qty) || added.qty <= 0) continue;
    const unit = standard(added);
    const match = next.find(
      (row) => !row.estimated && keyOf(row.key) === unit.key && standard(row).unit === unit.unit,
    );
    if (match) match.qty = round(match.qty + (added.qty * unit.factor) / standard(match).factor);
    else next.push({ key: added.key, unit: added.unit, qty: added.qty });
  }
  return next;
}

export function consumeStock(pantry, dishes, servings) {
  const next = pantry.map((item) => ({ ...item }));
  for (const row of groceries(dishes, servings, pantry)) {
    if (row.assumed || row.optional || row.verify || !(row.qty > 0)) continue;
    let rest = row.qty;
    for (const item of next) {
      if (item.estimated || !(item.qty > 0) || keyOf(item.key) !== keyOf(row.key)) continue;
      const { unit, factor } = standard(item);
      if (unit !== row.unit) continue;
      const used = Math.min(rest, item.qty * factor);
      item.qty = round(Math.max(0, item.qty - used / factor));
      rest = round(rest - used);
      if (rest <= 0) break;
    }
  }
  // Keep an explicit zero for staples. An absent staple is normally assumed on hand.
  return next.filter((item) => item.estimated || item.qty > 0 || staples.has(keyOf(item.key)));
}

export function preferences(history, enabled = true) {
  if (!enabled) return {};
  const scores = new Map();
  for (const meal of history) {
    if (!(meal.rating >= 1 && meal.rating <= 5)) continue;
    for (const id of new Set(meal.ids)) {
      const old = scores.get(id) || [];
      if (old.length < 5) scores.set(id, [...old, meal.rating - 3]);
    }
  }
  return Object.fromEntries(
    [...scores].map(([id, ratings]) => [id, ratings.reduce((a, b) => a + b, 0) / ratings.length]),
  );
}

// A demo is a separate scene. The first real action must never merge the props into stock.
export function inventoryAfterEdit(home, index, item) {
  const stock = home.sample ? [] : home.pantry.slice();
  if (!item) {
    if (index >= 0 && !home.sample) stock.splice(index, 1);
  } else {
    const { key, qty, unit } = item;
    stock[index < 0 || home.sample ? stock.length : index] = {
      key,
      qty,
      unit,
      ...(item.first && qty > 0 ? { first: true } : {}),
    };
  }
  return stock;
}
