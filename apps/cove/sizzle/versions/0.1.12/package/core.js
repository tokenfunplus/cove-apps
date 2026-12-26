import { tasteProfile, pantryFit } from "./taste.js";
import { ingredients, recipes } from "./recipes.js";
import { estimate, forServings } from "./schedule.js";

export { recipes, estimate };
export const ingredientKeys = Object.keys(ingredients);
const known = (key) => Object.hasOwn(ingredients, key);
const normalize = (value) =>
  String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
const aliases = new Map();
for (const key of ingredientKeys) {
  const [en, zh, , , ...others] = ingredients[key];
  for (const word of [key, en, zh, ...others]) aliases.set(normalize(word), key);
}

export const tr = (value, lang = "en") =>
  typeof value === "string" ? value : value?.[lang] || value?.en || value?.zh || "";
export const ingredientName = (key, lang = "en") =>
  known(key) ? ingredients[key][lang === "zh" ? 1 : 0] : String(key ?? "");
export const normalizeIngredient = (text) => aliases.get(normalize(text)) || String(text ?? "").trim();
export const defaultUnit = (key) => (known(key) ? ingredients[key][2] : "pc");
export const defaultQty = (key) => (known(key) ? ingredients[key][3] : 1);
export const amount = (qty) => (Number.isFinite(qty) ? String(+qty.toFixed(3)) : "—");

const units = {
  g: ["g", "克", "gram", "grams", "公克"],
  kg: ["kg", "千克", "公斤", "kilogram", "kilograms", "kilo", "kilos"],
  jin: ["jin", "斤"],
  ml: ["ml", "毫升", "milliliter", "milliliters"],
  l: ["L", "升", "liter", "liters", "litre", "litres"],
  pc: ["pc", "个", "pcs", "piece", "pieces", "head", "heads", "只", "颗", "根", "棵", "枚", "条", "头", "支"],
  clove: ["clove", "瓣", "cloves"],
  slice: ["slice", "片", "slices"],
  bowl: ["bowl", "碗", "bowls"],
  block: ["block", "块", "blocks"],
  box: ["box", "盒", "boxes", "carton", "cartons"],
  bag: ["bag", "袋", "bags", "包", "pack", "packs"],
  bunch: ["bunch", "把", "bunches", "束"],
  bottle: ["bottle", "瓶", "bottles"],
  tbsp: ["tbsp", "汤匙", "大勺", "tablespoon", "tablespoons"],
  tsp: ["tsp", "茶匙", "小勺", "teaspoon", "teaspoons"],
  cup: ["cup", "杯", "cups"],
};
const unitAliases = new Map(
  Object.entries(units).flatMap(([unit, words]) => words.map((word) => [normalize(word), unit])),
);
const normalizeUnit = (unit) => unitAliases.get(normalize(unit)) ?? String(unit || "").trim();
// Keep countable stock comparable while showing natural recipe counters.
const counters = {
  "bok-choy": "棵",
  lettuce: "棵",
  cabbage: "棵",
  cauliflower: "棵",
  napa: "棵",
  radish: "根",
  zucchini: "根",
  broccoli: "棵",
  cucumber: "根",
  carrot: "根",
  eggplant: "根",
  scallion: "根",
  banana: "根",
  chili: "根",
  "star-anise": "颗",
  wings: "只",
  shrimp: "只",
};
const pluralUnits = new Set([
  "pc",
  "clove",
  "slice",
  "bowl",
  "block",
  "box",
  "bag",
  "bunch",
  "bottle",
  "cup",
]);
export function unitName(unit, lang = "en", ingredient, qty) {
  const key = normalizeUnit(unit);
  if (lang === "zh" && key === "pc" && Object.hasOwn(counters, ingredient)) return counters[ingredient];
  if (lang === "en" && key === "pc" && ingredient === "lettuce" && Number.isFinite(qty))
    return qty === 1 ? "head" : "heads";
  if (lang === "en" && Number.isFinite(qty) && qty !== 1 && pluralUnits.has(key)) return units[key][2];
  return Object.hasOwn(units, key) ? units[key][lang === "zh" ? 1 : 0] : key;
}

export function measuredAmount(item, lang = "en", qty = item.qty) {
  const unit = unitName(item.unit, lang, item.key, qty);
  // Keep inventory arithmetic exact, round only the kitchen-facing measurement.
  const practical = item.key === "oil" && item.unit === "ml" && qty >= 5 ? Math.round(qty * 2) / 2 : qty;
  const prefix = practical === qty ? "" : lang === "zh" ? "约" : "~";
  return prefix + [amount(practical), unit].filter(Boolean).join(lang === "zh" ? "" : " ");
}

function measure(unit, qty) {
  const code = normalizeUnit(unit);
  const n = qty == null || qty === "" || !Number.isFinite(+qty) ? null : Number(qty);
  if (code === "kg" || code === "jin")
    return { unit: "g", qty: n == null ? null : n * (code === "kg" ? 1000 : 500) };
  if (code === "l") return { unit: "ml", qty: n == null ? null : n * 1000 };
  return { unit: code, qty: n };
}

const round = (n) => Number(n.toFixed(6));
// The lighter option belongs to this meal only. Preserve the source recipe.
export function forMeal(recipe, lighter) {
  if (!lighter || !recipe || recipe.lighter) return recipe;
  return {
    ...recipe,
    lighter: true,
    ingredients: recipe.ingredients.map((item) =>
      ["salt", "oil"].includes(normalizeIngredient(item.key)) && item.qty > 0
        ? { ...item, qty: round(item.qty * 0.75) }
        : item,
    ),
  };
}

export function mealExclusions({ avoid, extraAvoid }) {
  return [avoid, extraAvoid].filter(Boolean).join(", ");
}

export function scale(recipe, servings = recipe.servings) {
  const factor = servings / recipe.servings;
  return recipe.ingredients.map((item) => {
    const key = normalizeIngredient(item.key);
    const { unit, qty } = measure(item.unit || defaultUnit(key), item.qty);
    const scaled = qty == null ? null : round(qty * factor);
    const whole = (key === "egg" || key === "dumpling" || key === "wings") && unit === "pc";
    return { ...item, key, unit, qty: whole && scaled > 0 ? Math.max(1, Math.round(scaled)) : scaled };
  });
}

// Never turn bunches or bowls into a weight. Keep measurements that cannot be
// converted alongside each other. Optional garnishes cannot consume food
// needed by another dish, and "to taste" cannot silently hide a measured row.
const basics = new Set(["salt", "sugar", "water", "soy", "oil", "vinegar"]);
const stockKey = (key, unit) => JSON.stringify([normalize(key), unit]);
function inventory(pantry) {
  const amounts = new Map(),
    supplied = new Set(),
    uncertain = new Set(),
    units = new Map();
  for (const item of pantry) {
    const key = normalize(normalizeIngredient(item.key));
    const { unit, qty } = measure(item.unit || defaultUnit(key), item.qty);
    supplied.add(key);
    // Guessed amounts are useful for editing but cannot prove the recipe is covered.
    if (item.estimated || qty == null) {
      uncertain.add(key);
      continue;
    }
    if (qty <= 0) continue;
    const id = stockKey(key, unit);
    amounts.set(id, round((amounts.get(id) || 0) + qty));
    if (!units.has(key)) units.set(key, new Set());
    units.get(key).add(unit);
  }
  return { amounts, supplied, uncertain, units };
}

function tally(dishes, servings, stock) {
  const combined = new Map();
  for (const recipe of dishes) {
    for (const { key, qty, unit, optional } of scale(recipe, servings)) {
      const food = stockKey(key, unit);
      const id = food + (optional ? "?" : "!") + (qty == null ? "~" : "=");
      const row = combined.get(id);
      if (row) {
        if (qty != null) row.qty = round(row.qty + qty);
      } else {
        const assumed = basics.has(key) && !stock.supplied.has(normalize(key));
        combined.set(id, {
          key,
          qty,
          unit,
          optional: !!optional,
          assumed,
          have: stock.amounts.get(food) ?? 0,
        });
      }
    }
  }
  return Array.from(combined.values(), (row) => {
    row.need =
      row.optional || row.assumed ? 0 : row.qty == null ? null : Math.max(0, round(row.qty - row.have));
    const key = normalize(row.key);
    const availableUnits = stock.units.get(key);
    const otherUnit = availableUnits && (availableUnits.size > 1 || !availableUnits.has(row.unit));
    if ((row.need > 0 || row.need === null) && (otherUnit || stock.uncertain.has(key))) {
      row.need = null;
      row.verify = true;
    }
    return row;
  });
}

export function groceries(dishes, servings, pantry = []) {
  return tally(dishes, servings, inventory(pantry));
}

const escapePattern = (text) => text.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
const alternatives = (map) =>
  Array.from(map.keys())
    .sort((a, b) => b.length - a.length)
    .map(escapePattern)
    .join("|");
const groups = [
  "meat",
  "dairy",
  "seafood",
  "肉类",
  "荤食",
  "海鲜",
  "奶制品",
  "乳制品",
  "大豆",
  "黄豆",
  "豆制品",
  "豆类",
  "soybeans",
  "soybean",
  "soya",
  "soy products",
  "legumes",
  "小麦",
  "麦类",
  "麸质",
  "面筋",
  "wheat",
  "gluten",
  "坚果",
  "花生",
  "peanuts",
  "peanut",
];
const foods = new Map([...aliases, ...groups.map((word) => [word, word])]);
const foodMatcher = (words) =>
  new RegExp("(?:(?<![a-z])|(?=[^a-z]))(" + alternatives(words) + ")(?![a-z])", "gu");
const foodPattern = foodMatcher(foods);
const counts = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  half: 0.5,
  半: 0.5,
  一: 1,
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
  十: 10,
};
function number(value) {
  if (Object.hasOwn(counts, value)) return counts[value];
  if (value.includes("十")) {
    const [tens, ones] = value.split("十");
    return (counts[tens] || 1) * 10 + (counts[ones] || 0);
  }
  if (value.includes("/")) {
    const [a, b] = value.split("/");
    return b > 0 ? Number(a) / +b : 0;
  }
  return Number(value);
}
const numeral =
  "(?:\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[一二三四五六七八九两]?十[一二三四五六七八九]?|[一二三四五六七八九两半]|\\b(?:eleven|twelve|three|seven|eight|four|five|nine|half|one|two|six|ten|an|a)\\b)";
const unitPattern = "(?:" + alternatives(unitAliases) + ")(?![a-z])";
const quantity = "(" + numeral + ")\\s*(" + unitPattern + ")?";
const before = new RegExp(quantity + "\\s*(?:of\\s+|的)?$");
const after = new RegExp(
  "^\\s*(?:[x×*:：]\\s*)?" + quantity + "(?!\\d|\\s*(?:人|分钟|min|servings|道|个?小时))",
);
const denied =
  /(?:不(?:想|要|能|可以|可|打算|需要|吃|放|加|含|用)|别|请勿|切勿|忌口?(?:是)?|避开|禁止|去掉|过敏(?:原)?|没有?|没了|缺少|缺|排除)(?:再|额外)?(?:用|含|吃|放|加|做|有|添加|加入|任何|一点|这道菜)*(?:了|啦)?[:\s]*$|\b(?:no|without|avoid|allergic to|allergy to|allergies(?: to)?|intolerant to|exclude|omit|skip|don't (?:eat|add|use|want)|do not (?:eat|add|use))\b[:\s]*$/;
const unavailable =
  /^(?:\s*(?:已经|都|也|完全|非常|严重|特别|很|有点|有严重|有)?\s*){0,2}(?:过敏|不耐受|不能吃|不吃|没了|没剩|用完|没有|不够了|吃完|allerg(?:y|ies)|intoleran(?:t|ce)|-free|is gone|are gone)/;
const allergy = /过敏|不耐受|\ballerg(?:ic|y|ies|en|ens)\b|\bintoleran(?:t|ce)\b/;
const restrictions =
  /忌口|不能(?:吃|放|加|用)|不要(?:放|加|用|吃)|避免|避开|别放|不放|不吃|\b(?:without|avoid|exclude|omit|don't eat|do not eat)\b/;
// An ingredient list under a recipe or shopping heading describes demand.
// Switch back only when the user explicitly identifies food they have.
const onHand =
  /(?:^|[,;。])\s*有|(?:家(?:里|中)|手(?:头|上)|冰箱(?:里)?|厨房(?:里)?|我(?:们)?|现|还|已经|只)(?:还|现在|只|已经|里)?(?:有|剩|存有|存着|买了|备好|备齐)|已有|库存|现成食材|家里食材|冰箱食材|\b(?:i|we|you) (?:have|have got|already have)|\b(?:on hand|in (?:my |the )?fridge|pantry|at home)\b/;
const requirements =
  /(?:还|所)?需(?:要)?(?:买|用|准备|备|采购|食材|材料|补)|(?:配料|食材|用料|材料|备料|备菜|购物|采购|补货)(?:表|单|清单|列表)|(?:用料|食材|原料|配料|材料|购物|采购|备菜|备料|做法|步骤|还缺|要买|要准备|需要)\s*[:：]|(?:还要|去)(?:买|采购)|(?:还缺|需要|准备好|要准备|购买|补买|需(?:要)?(?=\s*[0-9一二三四五六七八九十两])|(?:我|还)?要买|换(?:成|为)|改成|换掉)|\b(?:replace|swap out)\b|\b(?:ingredients?|shopping list|directions|instructions|you(?:'ll)? need|need to buy|to buy|you will need|buy these)\b/;
const recipeHeading =
  /菜谱|食谱|(?:做法|配料|食材|用料|材料|步骤|备菜|采购)\s*[:：]|\b(?:recipe|shopping list|ingredients|directions|instructions)\b/;
const joined = /^(?:\s|,|、|和|与|及|或|还有|或者|以及|and|or|&|\/)*$/;
const nicknames = {
  "tomato-egg": [
    "西红柿炒蛋",
    "西红柿炒鸡蛋",
    "番茄炒鸡蛋",
    "鸡蛋炒番茄",
    "tomato and eggs",
    "tomato scrambled eggs",
    "scrambled eggs with tomatoes",
  ],
  cucumber: ["凉拌黄瓜", "拍黄瓜", "smashed cucumber", "cucumber salad"],
  "braised-pork": ["braised pork", "红烧五花肉"],
  "scallion-noodles": ["葱油面", "scallion oil noodles"],
  dumplings: ["锅贴", "煎饺子", "pan fried dumplings", "fried dumplings"],
  "mushrooms-greens": ["香菇小白菜", "香菇油菜"],
  "tomato-soup": ["西红柿蛋花汤", "番茄鸡蛋汤", "西红柿鸡蛋汤", "tomato egg soup", "tomato egg drop soup"],
  "curry-rice": ["咖喱饭"],
  "pepper-pork": ["青椒炒肉", "pork with peppers"],
  "mapo-tofu": ["麻婆豆腐饭", "mapo doufu"],
  "cola-wings": ["cola wings", "可乐鸡翅中"],
  "shrimp-broccoli": ["虾仁炒西兰花", "shrimp and broccoli"],
  "potato-strips": ["炒土豆丝"],
  "onion-beef": ["洋葱牛肉", "beef and onions"],
  "steamed-egg": ["蒸水蛋", "蒸鸡蛋", "鸡蛋羹", "steamed eggs"],
  "seaweed-soup": ["紫菜鸡蛋汤"],
  "tofu-soup": ["西红柿豆腐汤", "番茄豆腐汤羹"],
  "cucumber-eggs": ["黄瓜炒鸡蛋"],
  "egg-noodles": ["西红柿鸡蛋面"],
  "egg-drop": ["蛋花汤", "egg drop soup"],
  "soy-eggs": ["荷包蛋", "煎蛋", "fried eggs"],
  "tomato-broth": ["番茄汤", "西红柿汤"],
};

function findDishes(input, catalog) {
  const titles = [];
  for (const dish of catalog) {
    const names = [tr(dish.name, "en"), tr(dish.name, "zh"), ...(nicknames[dish.id] ?? [])];
    for (const title of new Set(names.map(normalize))) {
      if (title.length < 2) continue;
      const at = input.indexOf(title);
      if (at < 0) continue;
      if (
        /^[a-z]/.test(title) &&
        (/[a-z]/.test(input[at - 1] || "") || /[a-z]/.test(input[at + title.length] || ""))
      )
        continue;
      titles.push({ at, end: at + title.length, id: dish.id });
    }
  }
  titles.sort((a, b) => a.at - b.at || b.end - a.end);
  let offset = 0,
    without = "";
  const ids = new Set(),
    exclude = new Set();
  let rejecting = false;
  for (const { at, end, id } of titles) {
    if (at < offset) continue;
    const prefix = input.slice(offset, at);
    if (!joined.test(prefix))
      rejecting =
        denied.test(prefix) ||
        /(?:换掉|替换掉?|删掉|移除|\b(?:replace|swap out|instead of))\s*$/.test(prefix);
    const replace =
      /^\s*(?:先?不(?:要|想吃)|换(?:掉|成|为|个|一下)|改成|去掉|删掉|\b(?:instead of|out)\b)/.test(
        input.slice(end),
      );
    if (rejecting || replace) exclude.add(id);
    else ids.add(id);
    without += prefix + " · ";
    offset = end;
  }
  return {
    ids: [...ids].filter((id) => !exclude.has(id)),
    exclude: [...exclude],
    without: without + input.slice(offset),
  };
}

function findPantry(text, avoid, catalog, recipe) {
  const custom = new Map();
  for (const dish of catalog) {
    for (const item of dish.ingredients) {
      const label = normalize(item.key);
      if (label.length >= 2 && !foods.has(label)) custom.set(label, item);
    }
  }
  const pattern = custom.size ? foodMatcher(new Map([...foods, ...custom])) : foodPattern;
  let end = 0,
    group = [],
    excluding = false,
    inStock = !recipe;
  const pantry = new Map();
  for (const found of text.matchAll(pattern)) {
    if (found.index < end) continue;
    const prefix = text.slice(end, found.index);
    const saved = custom.get(found[0]);
    const key = saved?.key || foods.get(found[0]);
    const left = before.exec(prefix);
    const start = found.index + found[0].length;
    const right = left ? null : after.exec(text.slice(start));
    end = start + (right?.[0].length || 0);
    const connector = prefix.slice(0, left?.index ?? prefix.length);
    // A single pasted answer can contain both "need to buy" and "on hand" lists.
    if (requirements.test(prefix)) inStock = false;
    if (onHand.test(prefix)) inStock = true;
    if (
      !joined.test(connector) ||
      (left && excluding && /[,、]/.test(connector)) ||
      (!excluding && connector.includes(","))
    ) {
      group = [];
      excluding = denied.test(connector);
    }
    group.push(key);
    if (unavailable.test(text.slice(end))) {
      for (const item of group) avoid.add(item);
      excluding = true;
    }
    if (excluding) {
      avoid.add(key);
      continue;
    }
    if (!inStock || (!saved && !known(key))) continue;
    const match = left || right;
    const qty = match ? number(match[1]) : saved?.qty || defaultQty(key);
    if (!Number.isFinite(qty) || qty <= 0 || qty > 10000) continue;
    const value = measure(match?.[2] || saved?.unit || defaultUnit(key), qty);
    if (value.qty > 10000) continue;
    const id = stockKey(key, value.unit);
    // Pasted text can contain a summary followed by repeated recipe details.
    // Do not silently count the same stated supply twice.
    if (!pantry.has(id) || match) pantry.set(id, { key, ...value, ...(!match && { estimated: true }) });
  }
  return [...pantry.values()].filter((row) => !avoid.has(row.key));
}

export function parseRequest(text, catalog = recipes) {
  const out = {};
  let input = normalize(String(text ?? "").replace(/\r?\n/g, "；"))
    .replace(/[*_#]/g, "")
    .replace(/’/g, "'")
    .replace(
      /\bsoy\b(?![ -](?:sauce|products?)\b)(?=\s*(?:-free|allerg|and\b|or\b|[,.;!?]|$))/g,
      "soy products",
    )
    .replace(/(?:不喜欢|不爱|讨厌)(?:吃)?/g, "不吃")
    .replace(/(?:不要|不吃|别放)(?:蒜香|蒜味)/g, "不吃大蒜")
    .replace(/(?:不要|不吃|别放)奶香/g, "不吃奶制品")
    .replace(/\b(?:dislike|hate|don't like|do not like)\b/g, "avoid")
    .replace(/\b(?:avoid|without|no|not|don't want|do not want) (?:anything )?spicy\b/g, "no chili")
    .replace(/(?:不想吃|不吃|不要|别放|不放|不要放)(?:香|麻)?辣(?!椒)/g, "不吃辣椒")
    .replace(/\bhalf an? /g, "half ")
    .replace(/(?:没有|无|没(?:有)?什么)(?:忌口|过敏(?:史|原)?)/g, "")
    .replace(/\bno (?:allergies|restrictions)\b/g, "");
  input = input.replace(/少油少盐|少盐少油|油盐少一点|less oil (?:and |& )?salt/g, () => {
    out.lighter = true;
    return " ";
  });
  const group = "(" + numeral + ")";
  function field(key, pattern, max, factor = 1) {
    input = input.replace(new RegExp(pattern), (part, n) => {
      const value = number(n) * factor;
      if (value >= 1 && value <= max && Number.isInteger(value)) out[key] = value;
      return " ";
    });
  }
  field("servings", group + "\\s*(?:个?人(?:份|吃)?|位|people|persons?|diners?|servings?|portions?)", 12);
  if (!out.servings) field("servings", "\\b(?:serves?|for)\\s+" + group + "(?!\\d|\\s*(?:min|hours?))", 12);
  if (!out.servings) field("servings", "(?:一家|全家|家里)" + group + "口", 12);
  input = input.replace(new RegExp(group + "\\s*个?半小时"), (phrase, n) => {
    const minutes = number(n) * 60 + 30;
    return minutes <= 240 ? minutes + "分钟" : phrase;
  });
  field("limit", group + "\\s*(?:分钟|分鐘|分鍾|mins?\\b|minutes?\\b)", 240);
  if (!out.limit) field("limit", group + "\\s*(?:个?小时|hours?\\b|hrs?\\b)", 240, 60);
  const englishSoups = new RegExp("\\b" + group + "\\s+soups?\\b").exec(input);
  const extraSoup =
    englishSoups &&
    /\b(?:dishes|dish|courses?)\s*(?:and|plus|\+)\s*$/.test(input.slice(0, englishSoups.index));
  const composition = Array.from(
    input.matchAll(new RegExp(group + "\\s*(?:个|道|份|碗)?(荤|素|汤|菜)", "g")),
  );
  field("count", group + "\\s*(?:道(?:菜)?|个?菜|dish(?:es)?\\b|courses?\\b)", 6);
  const soupCount =
    composition.filter((m) => m[2] === "汤").reduce((sum, m) => sum + number(m[1]), 0) ||
    (englishSoups ? number(englishSoups[1]) : 0);
  if (/不要汤|不喝汤|不用汤|不需要汤|不做汤|\bno soup\b/.test(input)) out.soups = 0;
  else if (soupCount) out.soups = Math.min(6, soupCount);
  else if (/想喝汤|带个汤|要个汤|加个汤|\bwith (?:a |one )?soup\b/.test(input)) out.soups = 1;
  if (composition.length > 1 && !/(?:其中|包含|包括|含有)/.test(input)) {
    out.count = Math.min(
      6,
      composition.reduce((sum, m) => sum + number(m[1]), 0),
    );
    out.style = "balanced";
  } else if (englishSoups && extraSoup && out.count && out.soups) {
    out.count = Math.min(6, out.count + out.soups);
    out.style = "balanced";
  } else if (soupCount && !out.count) out.count = out.soups;
  const stockOnly = input
    .split(/[,;。!?]/)
    .some((line) => /(?:只有|只剩|only have|have only)/.test(line) && line.search(foodPattern) >= 0);
  if (
    stockOnly ||
    /不(?:再|想|用|想再|需要|要|用再|需要再)?(?:去|出门|额外|另外)?(?:买|采购|补货|补菜)|不购物|只(?:能|想|想要|可以)?用|现有食材就好|光用|仅用|不能再买|\b(?:no shopping|no groceries|without (?:buying|shopping)|don['’]t buy|do not buy|pantry[- ]only|only (?:use|using)|use only|only what)\b/.test(
      input,
    )
  )
    out.mode = "pantry";
  else if (
    /可以买|允许买|可以补|可补购|允许补|愿意买|买点也行|\b(?:flexible|can buy|can shop|shopping ok)\b/.test(
      input,
    )
  )
    out.mode = "flex";
  else if (
    /快手|越快越好|赶时间|简单|省事|懒人|快一点|最快|\b(?:quick|fast|simple|easy|fastest|in a hurry)\b/.test(
      input,
    )
  )
    out.mode = "quick";
  if (/纯素|全素|\bvegan\b/.test(input)) out.style = "vegan";
  else if (/素食|吃素|只吃素|不吃肉|不要肉|改成素菜|只要素菜|\bvegetarian\b|meatless|no meat/.test(input))
    out.style = "vegetarian";
  else if (
    /清淡|不辣|不要辣|不吃辣|别辣|太辣|不想吃辣|不吃香辣|不要香辣|\bmild\b|\blight\b|no(?:t)? spic|no chil/.test(
      input,
    )
  )
    out.style = "light";
  else if (/麻辣|辛辣|吃辣|香辣|川味|spicy/.test(input)) out.style = "spicy";
  else if (/早餐|早饭|早点|breakfast|brunch/.test(input)) out.style = "breakfast";
  else if (/均衡|荤素|balanced/.test(input)) out.style = "balanced";
  const { ids, without: rest, exclude } = findDishes(input, catalog);
  // "Use up the tofu" is a priority. "Tofu is used up" means it is gone.
  const without = rest.replace(/(把|将)([^,;。!?]{1,20}?)(?:用完|吃完|用掉|吃掉)/g, "先用掉$2");
  if (ids.length) out.ids = ids;
  if (exclude.length) out.exclude = exclude;
  const avoid = new Set();
  const recipe =
    recipeHeading.test(input) ||
    (ids.length && /(?:[;；]|[：:]|\d+\s*(?:g|ml|个|克|斤|瓣|毫升))/i.test(without) && !onHand.test(input));
  // Retain known members of a partially recognized allergen list and
  // explicitly ask about the rest rather than claiming a complete reading.
  const clauses = without.split(/[,;。！？!?]/);
  for (const clause of clauses) {
    const named =
      clause.match(/对([^,;。]{1,90}?)(?:严重|很|特别|有)?(?:过敏|不耐受)/)?.[1] ||
      clause.match(/\b(?:allergic to|allergy to|intolerant to)\s+(.+)/)?.[1];
    if (!named) continue;
    for (const word of named.split(/(?:、|和|与|或|及|\band\b|\bor\b)/)) {
      const key = foods.get(normalize(word));
      if (key) avoid.add(key);
      else out.uncertain = true;
    }
  }
  const pantry = findPantry(
    without.replace(
      /蒜香|蒜味|奶香|酸甜|酱香|(?:喜欢吃?|爱吃)(?:大蒜|蒜|辣椒)|\b(?:love|like|prefer) (?:garlic|chili|lemon)\b/g,
      " ",
    ),
    avoid,
    catalog,
    recipe,
  );
  if (!recipe) {
    for (const clause of clauses) {
      const marker =
        /(?:优先(?:消耗|使用|用掉|解决|用|吃掉|吃|处理)?|先(?:用掉|吃掉|消耗|解决|用|吃|处理)|用掉|消耗掉?|快过期的?|剩下的|\bleftover\b|\buse up\b|\bfinish off\b|\bprioritize\b)/i.exec(
          clause,
        );
      const tail =
        marker && clause.slice(marker.index + marker[0].length).trim()
          ? clause.slice(marker.index + marker[0].length).split(/\.(?!\d)/)[0]
          : /(?:快过期|优先|先用|先吃|用掉|\bfirst\b|expires? soon)\s*$/.test(clause)
            ? clause
            : "";
      if (!tail || /(?:不用|不要|别|不必|don't|do not)\s*(?:优先|先|use)/.test(clause)) continue;
      const names = new Set(
        [...tail.split(/(?:做|搭配|可以|想|配个|\bwith\b|\bfor\b)/)[0].matchAll(foodPattern)].map((m) =>
          foods.get(m[0]),
        ),
      );
      if (marker && /leftover/i.test(marker[0]) && names.size > 1) {
        const firstName = [...names][0];
        names.clear();
        names.add(firstName);
      }
      for (const item of pantry) if (names.has(item.key)) item.first = true;
    }
    if (/剩米饭|剩饭|隔夜饭/.test(without))
      for (const item of pantry) if (item.key === "rice") item.first = true;
  }
  if (pantry.length) out.pantry = pantry;
  if (avoid.size) out.avoid = [...avoid].join(", ");
  if (allergy.test(input)) {
    out.allergy = true;
    if ([...avoid].some((k) => ["花生", "peanut", "peanuts", "坚果"].includes(k))) out.uncertain = true;
  }
  // An unknown allergen must not disappear just because another restriction
  // in the same message happened to be understood.
  for (const clause of clauses) {
    const unrecognizedNo =
      /\bno\s+(?!(?:more|extra|need|shopping|groceries|soup|spice|spicy|meat|restrictions|preference|time|cooking)\b)[a-z]/.test(
        clause,
      );
    if (!allergy.test(clause) && !restrictions.test(clause) && !unrecognizedNo) continue;
    if (
      !allergy.test(clause) &&
      (/不吃肉|不吃辣|不用汤|不放辣|without buying/.test(clause) || (exclude.length && clause.includes("·")))
    )
      continue;
    if (![...clause.matchAll(foodPattern)].some((m) => avoid.has(foods.get(m[0])))) out.uncertain = true;
  }
  return out;
}

const meats = ["pork", "beef", "chicken", "wings", "fish", "shrimp", "dumpling"];
const dairy = ["milk", "cheese", "butter", "cream", "yogurt"];
const breakfast = [
  "corn-toast",
  "banana-oats",
  "pumpkin-oats",
  "egg-toast",
  "yogurt",
  "french-toast",
  "avocado-toast",
  "pancakes",
];
function forbidden(avoid, style) {
  const list = normalize(avoid);
  const keys = new Set(
    list
      .split(/[,;/、，；\n]+/)
      .filter(Boolean)
      .map((value) => normalizeIngredient(value)),
  );
  for (const match of list.matchAll(foodPattern)) keys.add(foods.get(match[0]));
  if (style === "vegetarian" || style === "vegan" || /肉类|荤食|\bmeat\b/.test(list)) {
    for (const key of meats) keys.add(key);
  }
  if (style === "vegan" || /乳制品|奶制品|dairy/.test(list)) {
    for (const key of dairy) keys.add(key);
  }
  if (style === "vegan") {
    keys.add("egg");
  }
  if (/海鲜|seafood/.test(list)) {
    keys.add("fish");
    keys.add("shrimp");
  }
  // Conservative ingredient families. Packaged foods still require label review.
  const expand = (...items) => items.forEach((item) => keys.add(item));
  if (/大豆|豆制品|豆类|黄豆|\b(?:soy(?! sauce)|soya|soybeans?|legumes)\b/.test(list))
    expand(
      "soy",
      "tofu",
      "miso",
      "doubanjiang",
      "豆干",
      "腐竹",
      "豆浆",
      "豆皮",
      "soy milk",
      "tempeh",
      "edamame",
      "毛豆",
      "黄豆",
      "大豆",
    );
  if (/豆类|legumes/.test(list)) expand("sprouts", "花生", "peanut", "peanuts", "绿豆", "红豆", "beans");
  if (/小麦|麦类|麸质|面筋|\b(?:wheat|gluten)\b/.test(list))
    expand(
      "flour",
      "bread",
      "spaghetti",
      "noodles",
      "dumpling",
      "soy",
      "doubanjiang",
      "miso",
      "curry",
      "面筋",
      "馒头",
      "面条",
      "pasta",
    );
  if (/坚果|\bnuts?\b/.test(list))
    expand("杏仁", "核桃", "腰果", "almond", "almonds", "walnut", "walnuts", "cashew", "cashews");
  if (/花生|peanuts?/.test(list))
    expand("花生", "peanut", "peanuts", "花生油", "花生酱", "peanut oil", "peanut butter");
  if (keys.has("milk")) expand(...dairy);
  if (keys.has("chicken")) keys.add("wings");
  if (keys.has("pork")) keys.add("dumpling");
  if (keys.has("egg")) keys.add("mayo");
  if (keys.has("sesame")) {
    keys.add("sesame-oil");
    keys.add("sesame-paste");
  }
  if (keys.has("chili")) keys.add("doubanjiang");
  if (style === "light" || /spicy|辣/.test(list)) {
    keys.add("chili");
    keys.add("doubanjiang");
  }
  return keys;
}

export function needsIngredientCheck(avoid) {
  // Never silently treat an unrecognized exclusion as an exact match.
  return String(avoid || "")
    .split(/[,;/、，；\n]+/)
    .some((value) => {
      const text = normalize(value);
      return text && (!foods.has(text) || groups.includes(text) || text === "soy");
    });
}

function allowed(dish, blocked, style) {
  if (style === "light" && ["braised-pork", "cola-wings", "curry-rice"].includes(dish.id)) return false;
  return !dish.ingredients.some(({ key }) => {
    const name = normalizeIngredient(key);
    if (blocked.has(name) || blocked.has(normalize(name))) return true;
    if (known(name) || !blocked.size) return false;
    // Retain the full imported label and check compound names as well.
    const label = normalize(key);
    for (const m of label.matchAll(foodPattern)) if (blocked.has(foods.get(m[0]))) return true;
    for (const item of blocked) {
      if (item.length >= 2 && /[\u3400-\u9fff]/.test(item) && label.includes(item)) return true;
    }
    return false;
  });
}

export function matchesPreferences(dish, avoid = "", style = "") {
  return allowed(dish, forbidden(avoid, style), style);
}

// Prefer complementary dishes, but retain feasible pantry-only meals and user pins.
const accents = new Set(["garlic", "scallion", "ginger", "chili", "sesame", "sesame-oil", "starch"]);
const features = new WeakMap();
function mainFoods(dish) {
  if (!features.has(dish)) {
    const keys = dish.ingredients
      .filter((i) => !i.optional)
      .map((i) => normalizeIngredient(i.key))
      .filter((key) => !basics.has(key) && !accents.has(key));
    features.set(dish, new Set(keys.slice(0, 2)));
  }
  return features.get(dish);
}
export function pairingCost(dishes) {
  let cost = 0;
  const pan = dishes.filter((d) => d.steps.some((step) => step.tool === "pan"));
  if (pan.length > 2) cost += 22 * (pan.length - 2);
  for (let i = 0; i < dishes.length; i++) {
    const a = dishes[i];
    for (const b of dishes.slice(0, i)) {
      if (a.category === "staple" && b.category === "staple") cost += 90;
      let shared = 0;
      for (const key of mainFoods(a)) if (mainFoods(b).has(key)) shared++;
      if (shared >= 2) cost += 90;
      if (shared === 1 && (mainFoods(a).size === 1 || mainFoods(b).size === 1)) cost += 35;
      if (
        [a, b].every((d) =>
          d.ingredients.some((i) => !i.optional && ["chili", "doubanjiang"].includes(i.key)),
        )
      )
        cost += 12;
    }
  }
  return cost;
}

// Score the whole table: the second dish can only use what remains after the
// first. Bound the frontier instead of enumerating every subset of a library.
export function recommend({
  catalog = recipes,
  pantry = [],
  servings = 2,
  limit = 0,
  count = 2,
  allowSingle,
  locked = [],
  exclude = [],
  favorites = [],
  avoid = "",
  history = [],
  style = "",
  preference = {},
  flavors = [],
  learn = true,
  mode = "flex",
  soups,
} = {}) {
  const blocked = forbidden(avoid, style);
  const stock = inventory(pantry);
  const personal = tasteProfile(catalog, { favorites, history, preference, flavors, learn });
  const first = new Set(
    pantry.filter((i) => i.first && i.qty > 0 && !i.estimated).map((i) => normalizeIngredient(i.key)),
  );
  const atHome = new Set(
    pantry
      .filter((row) => row.qty > 0)
      .map((row) => normalizeIngredient(row.key))
      .filter((key) => !basics.has(key)),
  );
  const targetSoups = Number.isInteger(soups) ? Math.max(0, Math.min(count, soups)) : null;
  function fits(dishes) {
    if (targetSoups !== null) {
      const broth = dishes.filter((d) => d.category === "soup").length;
      if (broth > targetSoups || dishes.length - broth > count - targetSoups) return false;
    }
    return (
      mode !== "pantry" ||
      tally(dishes, servings, stock).every((item) => item.assumed || item.optional || item.need === 0)
    );
  }
  const initial = [];
  for (const id of new Set(locked)) {
    if (initial.length >= count) break;
    const dish = catalog.find((d) => d.id === id);
    if (dish && allowed(dish, blocked, style) && fits([...initial, dish])) initial.push(dish);
  }
  if (initial.length >= count) return initial.map((d) => d.id);
  const order = ["main", "side", "soup", "staple"];
  const byCourse = (a, b) => order.indexOf(a.category) - order.indexOf(b.category);
  const timed = new Map();
  const quality = new Map();
  const featured = new Map();
  for (const dish of catalog) {
    if (limit > 0 || mode === "quick") timed.set(dish, forServings(dish, servings));
    featured.set(
      dish,
      dish.ingredients
        .filter((i) => !i.optional && !basics.has(i.key))
        .slice(0, 2)
        .map((i) => normalizeIngredient(i.key)),
    );
    if (initial.includes(dish) || exclude.includes(dish.id)) continue;
    if (!allowed(dish, blocked, style) || !fits([...initial, dish])) continue;
    const keys = dish.ingredients.map((i) => normalizeIngredient(i.key));
    let weight = personal(dish).score;
    if (breakfast.includes(dish.id)) weight += style === "breakfast" ? 30 : atHome.size ? -9 : -24;
    if (style === "spicy" && keys.some((key) => key === "chili" || key === "doubanjiang")) weight += 12;
    // A stock or preference edit should not shuffle unrelated near ties.
    quality.set(dish, weight);
  }
  function evaluate(dishes) {
    const categories = new Set(),
      featuredCount = new Map();
    let score = 0;
    for (const dish of dishes) {
      score += quality.get(dish) || 0;
      if (categories.has(dish.category)) score -= 12;
      categories.add(dish.category);
      for (const key of featured.get(dish)) {
        if (["garlic", "ginger", "scallion"].includes(key)) continue;
        if (featuredCount.has(key)) score -= 14;
        featuredCount.set(key, (featuredCount.get(key) || 0) + 1);
      }
    }
    // Present and evaluate in the same order. Resource scheduling uses dish
    // order as a tie breaker and can change the finish time by a few minutes.
    const minutes =
      limit > 0 || mode === "quick" ? estimate([...dishes].sort(byCourse).map((d) => timed.get(d))) : 0;
    score -= pairingCost(dishes);
    if (limit > 0 && minutes > limit) score -= 1000 + (minutes - limit) * 6;
    if (mode === "quick") score -= minutes * 4 + dishes.reduce((sum, d) => sum + d.steps.length, 0) * 2;
    if (categories.has("main")) score += 12;
    if (
      !categories.has("main") &&
      !categories.has("staple") &&
      dishes.length === count &&
      count > 1 &&
      targetSoups !== count
    )
      score -= 24;
    if (categories.has("side")) score += 6;
    if (categories.has("staple")) score += count === 1 ? 12 : 4;
    if (categories.has("soup") && count >= 3) score += 8;
    if (style === "balanced") {
      if (categories.has("main")) score += 25;
      if (categories.has("side") && count >= 2) score += 35;
      if (categories.has("soup") && count >= 3) score += 45;
      if (dishes.some((dish) => dish.ingredients.some((i) => meats.includes(i.key)))) score += 12;
    }
    if (atHome.size) {
      let usesPantry = false;
      const requirements = tally(dishes, servings, stock);
      score += pantryFit(requirements, first);
      for (const item of requirements) {
        if (item.assumed || item.optional) continue;
        if (atHome.has(item.key)) {
          // A matching name in a different unit is useful for suggestions.
          // It cannot reduce a measured shortage on the shopping list.
          const aromatic = [
            "garlic",
            "ginger",
            "scallion",
            "chili",
            "starch",
            "sesame-oil",
            "sesame",
          ].includes(item.key);
          score += item.have > 0 ? (aromatic ? 6 : 22) : 2;
          usesPantry = true;
        }
        if (item.need > 0) {
          score -= 25 + (item.need / item.qty) * 8;
          // Buying twice as much of a missing main ingredient is not a free
          // side dish just because it appears on a single shopping-list row.
          score -= 24 * ((featuredCount.get(item.key) || 1) - 1);
        }
        if (item.need == null && !item.have) score -= 10;
      }
      if (usesPantry) score += 85;
    }
    return { dishes, score, minutes };
  }
  // Preserve a few fast alternatives so an appealing slow main course
  // doesn't crowd out all combinations that can still meet the deadline.
  function shortlist(rows, width) {
    rows.sort((a, b) => b.score - a.score);
    if (!limit || rows.length <= width) return rows.slice(0, width);
    const fastest = rows
      .slice(width)
      .sort((a, b) => a.minutes - b.minutes)
      .slice(0, 6);
    return rows.slice(0, width).concat(fastest);
  }
  let frontier = [{ dishes: initial }];
  const candidates = [...quality.keys()].map((d) => evaluate([...initial, d]));
  // A small pantry can make one complete main or staple. Avoid manufacturing
  // extra courses by cooking each ingredient separately just to reach count.
  if (
    (allowSingle ?? mode === "pantry") &&
    (mode === "pantry" || mode === "flex") &&
    !initial.length &&
    targetSoups === null &&
    count > 1 &&
    atHome.size >= 2 &&
    atHome.size <= 4
  ) {
    const complete = candidates.filter(({ dishes, minutes }) => {
      if (!["main", "staple"].includes(dishes[0].category) || (limit && minutes > limit)) return false;
      const requirements = tally(dishes, servings, stock);
      if (requirements.some((item) => !item.optional && item.need !== 0)) return false;
      const used = new Set(
        requirements
          .filter((item) => !item.optional && item.qty > 0 && item.have >= item.qty)
          .map((item) => item.key),
      );
      return [...atHome].every((key) => used.has(key));
    });
    if (complete.length) return shortlist(complete, 1)[0].dishes.map((d) => d.id);
  }
  const pool = shortlist(candidates, 36).map((row) => row.dishes.at(-1));
  // Even a pantry full of similar mains should leave room for a side or a soup.
  if (count > 1)
    for (const category of order) {
      const alternatives = candidates.filter((row) => row.dishes.at(-1).category === category);
      for (const row of alternatives.slice(0, category === "soup" && targetSoups ? 8 : 5)) {
        const dish = row.dishes.at(-1);
        if (!pool.includes(dish)) pool.push(dish);
      }
    }
  for (let n = initial.length; n < Math.min(count, 6); n++) {
    const next = [];
    const seen = new Set();
    for (const { dishes } of frontier) {
      for (const dish of pool) {
        if (dishes.includes(dish)) continue;
        const key = JSON.stringify([...dishes, dish].map((d) => d.id).sort());
        if (seen.has(key)) continue;
        seen.add(key);
        const added = [...dishes, dish];
        if (fits(added)) next.push(evaluate(added));
      }
    }
    if (!next.length) break;
    frontier = shortlist(next, 12);
  }
  return frontier[0].dishes.sort(byCourse).map((d) => d.id);
}
