import {
  parseRequest,
  forMeal,
  mealExclusions,
  needsIngredientCheck,
  estimate,
  groceries,
  ingredientName,
  measuredAmount,
  matchesPreferences,
} from "./core.js";
import { proposeMenu, swapRequest } from "./planner-intent.js";
import { addPurchases, purchase } from "./stock.js";

function mealClause(raw) {
  return raw
    .trim()
    .replace(/^(?:麻烦|请|帮我|please\s+)+/i, "")
    .replace(/(?:吧|哈|呀|谢谢|please)$/i, "")
    .trim()
    .replace(
      /^(?:今天|今晚|这次|这顿|这餐|现在|我们|咱们|一共|总共|家里|有|是|要)+(?=(?:改成|改为|做|换成|调整|[一二三四五六七八九十两\d]))/,
      "",
    )
    .replace(/^(?:there (?:are|will be)|we are)\s+(\w+)(?:\s+of us)?$/i, "serve $1");
}
const guest =
  /^(?:我(?:的)?)?(?:一(?:个|位))?朋友也?(?:要|会)?来(?:吃饭|吃晚饭)?$|^(?:add one (?:person|guest)|one more person)$/i;
const lighterRequest = /^(?:少油少盐|少盐少油|油盐少一点|less oil (?:and |& )?salt)$/i;
const restrictionRequest =
  /^(?:(?:我|他|她|朋友)?(?:不吃|不放|不要放|不能吃)|(?:no|avoid|without)\s+)(牛肉|鸡肉|猪肉|虾|鱼|海鲜|鸡蛋|蛋|辣椒?|葱|大蒜|蒜|黄瓜|番茄|豆腐|豆制品|小麦|大豆|beef|chicken|pork|shrimp|fish|seafood|eggs?|chili|garlic|cucumber|tomato|tofu|wheat)$/i;
const replaceConflict = /^(?:换一道|换一个|换道菜|换个菜|换一下|换掉它|replace it)$/i;

// Parse a bounded command against the visible menu, never as new pantry input.
export function editRequest(text, catalog, home) {
  const input = text
    .normalize("NFKC")
    .trim()
    .replace(/[。.!！]+$/, "");
  if (!input || input.length > 180 || /[?？\n]/.test(input)) return null;
  const edit = {};
  let askedSwap = false;
  const names = catalog.filter(d => home.ids?.includes(d.id)).map(d => d.name.en.toLowerCase());
  const clauses = input.replace(/less oil and salt/gi, "less oil salt")
    .split(/[,;。]|然后|同时/i)
    .flatMap(clause => {
      const parts = [];
      for (const piece of clause.split(/\s+and\s+/i)) {
        const last = parts.at(-1);
        const source = last && mealClause(last).match(/^(?:swap out|swap|replace|change)\s+(?:the\s+)?(.+)$/i)?.[1];
        if (source && names.some(name => name.startsWith((source + " and ").toLowerCase()) &&
            (source + " and " + piece).toLowerCase().startsWith(name)))
          parts[parts.length - 1] += " and " + piece;
        else parts.push(piece);
      }
      return parts;
    });
  for (let part of clauses) {
    part = mealClause(part);
    if (guest.test(part)) {
      if (edit.guest) return null;
      edit.guest = true;
      continue;
    }
    if (lighterRequest.test(part)) {
      if (edit.lighter !== undefined && edit.lighter !== true) return null;
      edit.lighter = true;
      continue;
    }
    if (/^(?:恢复正常油盐|恢复原配方|reset seasoning)$/i.test(part)) {
      if (edit.lighter !== undefined && edit.lighter !== false) return null;
      edit.lighter = false;
      continue;
    }
    const restricted = part.match(restrictionRequest);
    if (restricted) {
      if (edit.avoid) return null;
      edit.avoid = restricted[1] === "辣" ? "辣椒" : restricted[1].toLowerCase();
      continue;
    }
    if (replaceConflict.test(part)) {
      askedSwap = true;
      continue;
    }
    if (!part || /^(?:其他不变|其它不变|keep the rest)$/i.test(part)) continue;
    if (/^(?:可以补购|允许补购|可以买菜|allow shopping|can shop)$/i.test(part)) {
      if (edit.mode !== undefined && edit.mode !== "flex") return null;
      edit.mode = "flex";
      continue;
    }
    if (/^(?:不买菜|不补购|只用现有|no shopping)$/i.test(part)) {
      if (edit.mode !== undefined && edit.mode !== "pantry") return null;
      edit.mode = "pantry";
      continue;
    }
    if (
      /^(?:(?:把)?(?:人数|这餐|晚餐|份数|菜单)?(?:改为|改成|调整为|调整到|换成|变成|按|做)?\s*[一二三四五六七八九十两\d]+\s*(?:个?人(?:吃|份)?|位|份)(?:的量)?|(?:(?:make it|change (?:it )?to|adjust (?:it )?to|serve|scale to)\s+)?(?:for\s+)?(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?:\s+(?:people|servings?|portions?|diners?))?)$/i.test(
        part,
      )
    ) {
      const count = parseRequest(
        part
          .replace(/([^人])份(?:的量)?$/, "$1人份")
          .replace(
            /^(?:make it|change (?:it )?to|adjust (?:it )?to|scale to)\s+(?=(?:\d+|[a-z]+)$)/i,
            "for ",
          ),
        catalog,
      ).servings;
      if (!count || edit.servings) return null;
      edit.servings = count;
      continue;
    }
    if (
      edit.swap ||
      /(?:不想|不要|不要换|别换|不能|过敏|不耐受|如果|能否|可以吗|不吃|avoid|allerg|instead of|don't|do not|what if)/i.test(
        part,
      )
    )
      return null;
    const swap = part
      .replace(/^把?(.+?)换掉$/, "把$1换成别的菜")
      .replace(/^换掉(.+)$/, "把$1换成别的菜")
      .replace(/^swap out (.+)$/i, "replace $1 with something else");
    const matched = swapRequest(swap, catalog, home);
    if (!matched || matched.failed) return null;
    edit.swap = matched;
  }
  if (edit.guest && edit.servings && edit.servings !== home.servings + 1) return null;
  if (edit.guest && !edit.servings) {
    if (!home.servings || home.servings >= 12) return null;
    edit.servings = home.servings + 1;
  }
  if (askedSwap && !edit.avoid) return null;
  if (edit.avoid) {
    const conflicts = home.ids.filter((id) => {
      const dish = catalog.find((d) => d.id === id);
      return dish && !matchesPreferences(dish, edit.avoid);
    });
    if (!edit.swap && conflicts.length === 1) {
      const from = conflicts[0];
      edit.swap = {
        from,
        keep: home.ids.filter((id) => id !== from),
        targets: catalog
          .filter((d) => !home.ids.includes(d.id) && matchesPreferences(d, edit.avoid))
          .map((d) => d.id),
      };
    }
    if (askedSwap && !edit.swap) return null;
  }
  return edit.servings || edit.swap || edit.avoid || edit.lighter !== undefined ? edit : null;
}

export function editMeal(text, catalog, home, flavor) {
  const zh = home.lang === "zh";
  const fail = (en, cn) => ({ error: zh ? cn : en });
  const edit = editRequest(text, catalog, home);
  if (!edit || home.sample || !home.ids?.length)
    return fail(
      "Specify one dish or a serving count from 1 to 12. Nothing changed.",
      "请指定菜单中的一道菜，或填写 1 至 12 人。菜单未变。",
    );
  if (edit.swap && home.locked?.includes(edit.swap.from))
    return fail("Unlock that dish first.", "这道菜已锁定，请先解锁。");
  const lighter = !!(edit.lighter ?? home.lighter);
  const extraAvoid = [...new Set([...(home.extraAvoid || "").split(", "), edit.avoid].filter(Boolean))].join(
    ", ",
  );
  const avoid = mealExclusions({ ...home, extraAvoid });
  if (avoid.length > 120) return fail("Review your exclusions first.", "请先核对忌口，原菜单已保留。");
  if (edit.swap && (home.reviewRestrictions || needsIngredientCheck(avoid)))
    return fail(
      "Review the new dish and packaged ingredients in the planner before switching.",
      "这餐的忌口需要逐项核对，请在配餐页确认新菜和调料。原菜单已保留。",
    );
  if (lighter) catalog = catalog.map((d) => forMeal(d, true));
  const find = (id) => catalog.find((d) => d.id === id);
  const servings = edit.servings || home.servings;
  const mode = edit.mode || home.mode || "flex";
  const pantry = addPurchases(home.pantry || [], home.session?.bought);
  let ids = home.ids.slice();
  if (edit.swap) {
    const { from, keep, targets } = edit.swap;
    const original = find(from);
    const candidates = targets.filter((id) => {
      const d = find(id);
      return (
        (original.category === "soup") === (d.category === "soup") &&
        (!home.limit ||
          estimate(
            ids.map((i) => find(i === from ? id : i)),
            servings,
          ) <= home.limit)
      );
    });
    const same = candidates.filter((id) => find(id).category === original.category);
    const choose = (choices, policy) =>
      proposeMenu({
        catalog,
        home,
        pantry,
        pins: [],
        draft: {
          count: home.ids.length,
          servings,
          mode: policy,
          style: home.style,
          avoid,
          limit: home.limit,
          soups: home.soups,
        },
        parsed: {
          swap: { from, keep, targets: choices },
          flavors: flavor ? [flavor] : home.flavors,
          exclude: home.exclude,
        },
      }).patch.ids;
    ids = choose(same, "pantry");
    if (!ids.length) ids = choose(candidates, "pantry");
    if (!ids.length && mode !== "pantry") ids = choose(same, mode);
    if (!ids.length && mode !== "pantry") ids = choose(candidates, mode);
    if (!ids.length)
      return mode === "pantry"
        ? fail(
            "No swap fits the pantry. Keep this menu or repeat the change with “allow shopping”.",
            "只用现有食材换不了这道菜。原菜单已保留，如可补购，请在换菜要求后加「，允许补购」。",
          )
        : fail(
            "No replacement fits this menu, time and diet.",
            "没有符合菜单、时间和忌口的替换菜，原菜单已保留。",
          );
  }
  const dishes = ids.map(find);
  if (dishes.some((d) => !d || !matchesPreferences(d, avoid, home.style)))
    return fail("Review the menu and exclusions first.", "请先核对菜谱和忌口，原菜单已保留。");
  const minutes = estimate(dishes, servings);
  if (home.limit && minutes > home.limit && servings > home.servings)
    return fail(
      "That needs about " + minutes + " minutes. Increase the time limit first. Menu unchanged.",
      "预计需要 " + minutes + " 分钟，超过 " + home.limit + " 分钟的限制。请先调整时间，原菜单已保留。",
    );
  const rows = groceries(dishes, servings, pantry);
  if (rows.some((r) => !r.optional && (r.verify || (r.need === null && !r.have))))
    return fail("Check ingredient quantities first.", "请先核对食材用量，原菜单已保留。");
  const missing = rows.map(purchase).filter(Boolean);
  if (missing.length && mode === "pantry") {
    const list = missing
      .map((i) => ingredientName(i.key, home.lang) + " " + measuredAmount(i, home.lang, i.qty))
      .join(zh ? "、" : ", ");
    return fail(
      "Menu unchanged. Short of " + list + ". Repeat with “allow shopping” to continue.",
      "原菜单已保留。还缺" + list + "。如可补购，请在要求后加「，允许补购」。",
    );
  }
  return { ids, servings, mode, dishes, missing, lighter, extraAvoid };
}
