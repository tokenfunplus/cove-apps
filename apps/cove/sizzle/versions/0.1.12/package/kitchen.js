import { tr, ingredientName, normalizeIngredient, groceries, scale, estimate } from "./core.js";
import { servingText } from "./sharing.js";
import { esc, btn, key, icon, dishImg, veggie, quantity } from "./ui.js";
import { props } from "./photo.js";
import { flavors } from "./taste.js";
import { rankPicks } from "./picks.js";
import { shoppingLine } from "./stock.js";

export function kitchen({ home, dishes, detail, album, catalog, t, phone, write, pending, expand }) {
  const { lang, favorites, ids, pantry, locked, servings } = home;
  const title = (d) => esc(tr(d.name, lang));
  const mins = (ds) => estimate(ds, servings) + t(" min", " 分钟");
  const label = (item) => ingredientName(item.key, lang) + " " + quantity(item, lang);
  const list = groceries(dishes, servings, home.sample ? [] : pantry);
  const served = home.served && !home.session;
  const missing = list.filter((row) => shoppingLine(row, home.session?.bought)?.done === false);
  const progress = home.session?.phase;
  const next = served
    ? t("Next meal", "安排下餐")
    : progress === "review"
      ? t("Add notes", "写手记")
      : progress === "run"
        ? t("Resume", "继续做饭")
        : progress === "prep" && home.session.checked?.length
          ? t("Resume prep", "继续备菜")
          : home.sample
            ? t("Try it", "试做这餐")
            : t("Start prep", "开始备菜");
  const uncertain = list.some((r) => r.need == null && !r.optional);
  const supply = served
    ? t("In diary", "已记入手记")
    : home.sample
      ? t("Check pantry", "核对食材")
      : missing.length
        ? t(missing.length + " to buy", "还缺 " + missing.length + " 样")
        : uncertain
          ? t("Check amounts", "核对用量")
          : t("All set", "食材齐了");
  const tools = `<nav class="tools">
    ${key(album ? "home" : "book", album ? "back" : "book", album ? t("Kitchen", "回厨房") : t("Cookbook", "我的菜谱"), "clay")}
    ${key("share", "chat", t("Chat", "带入对话"), "clay")}
    ${key("settings", "gear", t("Settings & history", "设置和记录"), "clay")}
    </nav>`;
  const receipt = `<section class="ticket size-${ids.length}">
    <div class="serial">${icon("chef")}<small>${home.sample ? t("DEMO", "示例") : "NO. " + String(home.number).padStart(3, "0")}</small></div>
    ${btn(served ? "history" : "plan", served ? t("Last meal", "上一餐") : home.sample ? '<span class="sample-title">' + t("Demo menu", "示例菜单") + '</span><span class="full-title">' + t("Dinner menu", "今晚菜单") + "</span>" : t("Dinner menu", "今晚菜单"), served ? t("Cooking diary", "做饭手记") : t("Plan a meal", "安排菜单"), "menu-title")}
    ${served ? `<span class="portion">${servingText(servings, lang)} · ${mins(dishes)}</span>` : btn("portions", t("For " + servings, servingText(servings, lang)) + " · " + mins(dishes) + icon("edit"), t("Change servings", "调整份数"), "portion")}
    <div class="entries">${dishes
      .map((d) => {
        const pin = locked.includes(d.id);
        return `<div class="entry ${d.id === detail?.id ? "picked" : ""}">
       ${btn("dish", dishImg(d) + `<span class="dish-copy"><span>${title(d)}</span><small>${mins([d])}</small></span>`, tr(d.name, lang), "dish", d.id)}
       ${served ? "" : key("lock", pin ? "lock" : "unlock", pin ? t("Unlock", "解锁") : t("Keep when shuffling", "换菜时保留"), pin ? "pinned" : "", d.id)}
       ${served || pin ? "" : key("swap", "swap", t("Swap dish", "换这道菜"), "", d.id)}
      </div>`;
      })
      .join("")}</div>
    ${btn(served ? "history" : "list", icon(served ? "book" : missing.length || uncertain ? "list" : "check") + supply, served ? t("Cooking diary", "做饭手记") : t("Shopping & ingredients", "采购和备菜清单"), "supply" + (!served && missing.length ? " low" : ""))}
  </section>
  <div class="levers">
    ${btn(served ? "plan" : "prep", next + icon("arrow"), next, "clay tomato")}
    ${served ? key("repeat", "history", t("Cook again", "再做一次"), "clay", 0) : key("shuffle", "shuffle", t("New menu, keeping locked dishes", "换一桌，保留锁定菜品"), "clay")}
  </div>`;
  function ingredient(item, i) {
    const copies =
      item.unit === "pc"
        ? Math.min(item.key === "egg" ? 3 : item.key === "tomato" ? 2 : 1, Math.floor(item.qty))
        : 1;
    return btn(
      "quantity",
      `<span class="group copies-${copies}">${veggie(item.key, lang).repeat(Math.max(copies, 1))}</span>
      <small class="${item.first ? "priority-label" : ""}">${item.first ? t("First · ", "先用 · ") : ""}${item.estimated ? t("~", "约") : ""}${esc(quantity(item, lang))}${item.estimated ? " ?" : ""}</small>`,
      label(item),
      "piece " + (props.has(item.key) ? item.key : ""),
      i,
    );
  }
  const inUse = new Set(pantry.map((i) => i.key));
  const drawer = ["mushroom", "bok-choy", "carrot", "pepper", "tofu", ...props]
    .filter((k, i, a) => !inUse.has(k) && a.indexOf(k) === i)
    .slice(0, 5);
  const board = `<section class="board">
    ${btn("plan", t("Plan dinner", "帮我配菜") + icon("arrow"), t("Plan a meal", "安排菜单"), "scrap clay leaf")}
    ${btn("pantry", (home.sample ? t("My food", "录入食材") : t("Pantry", "我的食材")) + icon("edit"), t("Edit ingredients", "编辑食材"), "pantry-link")}
    <div class="stock n-${Math.min(7, pantry.length)} ${home.sample ? "still-life" : ""}">
      ${
        pantry.length
          ? pantry
              .slice(0, pantry.length > 6 ? 5 : 6)
              .map(ingredient)
              .join("")
          : btn(
              "pantry",
              icon("plus") + t("Add ingredients", "添加家里的食材"),
              t("Add", "添加"),
              "empty-board",
            )
      }
      ${pantry.length > 6 ? btn("pantry", "+" + (pantry.length - 5), t("View pantry", "全部食材"), "piece extra") : ""}
    </div></section>
    <section class="drawer">${drawer.map((k) => btn("add", veggie(k, lang), t("Add ", "加上") + ingredientName(k, lang), "", k)).join("")}</section>
    ${key("pantry", "plus", t("More ingredients", "更多食材"), "clay more")}`;
  function paper(d) {
    const mine = d.id.startsWith("u-");
    const liked = favorites.includes(d.id);
    const chosen = ids.includes(d.id);
    return `<article class="recipe-card paper">
      ${key("close-detail", "x", t("Close", "关闭"), "clay card-close")}
      <div class="print taped">
        ${btn("method", dishImg(d), t("View steps", "查看做法"), "enlarge", d.id)}
        ${btn("like", t(mine ? "My recipe" : "Sizzle", mine ? "我做的" : "私房菜") + icon("heart"), liked ? t("Unfavorite", "取消收藏") : t("Favorite", "收藏"), liked ? "liked" : "", "" + d.id)}
      </div>
      <div class="card-info">
        <h2>${title(d)}</h2>
        <div>${servingText(servings, lang)} &nbsp; · &nbsp; ${mins([d])}</div>
        <div class="ruled">${scale(d, servings)
          .map(
            (i) =>
              `<div><span>${esc(ingredientName(i.key, lang))}</span> <b>${esc(quantity(i, lang))}</b></div>`,
          )
          .join("")}
         ${d.note ? `<p>${esc(d.note)}</p>` : ""}</div>
        ${btn("method", t("Directions", "查看做法") + icon("arrow"), t("View recipe", "完整菜谱"), "clay leaf", d.id)}
        ${chosen ? "" : btn("choose", icon("plus") + t("Menu", "加入菜单"), t("Add to menu", "加入菜单"), "clay tomato", d.id)}
      </div></article>`;
  }
  const shortcut = (command, art, text) =>
    btn(command, `<img class="prop" alt="" src="assets/clay/${art}.webp">` + text, text);
  const shortcuts = `<nav class="shortcuts">
    ${served ? shortcut("pantry", "basket", t("Pantry", "我的食材")) : shortcut("list", "basket", t("Shopping", "采购清单"))}
    ${shortcut("new", "book", t("Add recipe", "录菜谱"))}
    ${shortcut("history", "list", t("Diary", "手记"))}
    ${expand ? key("expand", "arrow", t("Open full view", "展开厨房")) : ""}
    </nav>`;
  const banner = pending
    ? btn(
        "incoming",
        icon("chat") + t("Review incoming request", "查看待确认的内容"),
        t("Review", "查看"),
        "incoming",
      )
    : !write
      ? `<div class="incoming">${phone ? t("View only · Allow editing on Mac", "只读 · 可在 Mac 上开启编辑") : t("Read only", "只读")}</div>`
      : "";
  return `<div class="room ${album ? "open-book" : ""}"><div class="window-glow" aria-hidden="true"></div>${tools}${album ? book(album, catalog, home, t) : board + receipt + shortcuts + (detail ? paper(detail) : "")}${banner}</div>`;
}

function book(state, catalog, home, t) {
  const { filter, term } = state;
  const search = t("Search dish or ingredient", "搜菜名或食材");
  return `<section class="album paper">
    <div class="rings">${"<i></i>".repeat(7)}</div>
    <header>
      <h1><img class="prop" src="assets/clay/still-book.webp" alt="">${t("Cookbook", "我的菜谱")}</h1>
      <label>${icon("search")}<input type="search" id="find" value="${esc(term)}" maxlength="64" aria-label="${search}" placeholder="${search}"></label>
      <div class="filters">${[t("All", "全部"), t("Mine", "我做的"), t("Saved", "收藏"), t("For you", "推荐")].map((s, i) => btn("filter", s, s, "clay " + (filter === i ? "leaf" : ""), i)).join("")}</div>
      ${btn("new", icon("plus") + t("Recipe", "录入菜谱"), t("Add or import a recipe", "录入或导入菜谱"), "clay tomato")}
    </header>
    <div class="prints">${bookPages(state, catalog, home, t)}</div>
  </section>`;
}

export function bookPages(state, catalog, home, t) {
  const { lang, favorites } = home;
  const term = state.term.trim().toLowerCase();
  const filtered = catalog.filter(
    (d) =>
      (state.filter === 0 ||
        state.filter === 3 ||
        (state.filter === 1 ? d.id.startsWith("u-") : favorites.includes(d.id))) &&
      (!term ||
        [
          tr(d.name, "zh"),
          tr(d.name, "en"),
          ...d.ingredients.flatMap((i) => [i.key, ingredientName(i.key, "en"), ingredientName(i.key, "zh")]),
        ].some((s) => s.toLowerCase().includes(term)) ||
        d.ingredients.some((i) => i.key === normalizeIngredient(term))),
  );
  const picks = state.filter === 3 ? rankPicks(catalog, home, filtered) : [];
  const matches = state.filter === 3 ? picks.map((p) => p.d) : filtered;
  const pages = Math.max(1, Math.ceil(matches.length / 6));
  state.pages = pages;
  state.page = Math.min(pages - 1, Math.max(0, state.page));
  const prints = matches.slice(state.page * 6, state.page * 6 + 6).map((d) => {
    const name = tr(d.name, lang);
    const pick = picks.find((p) => p.d === d);
    const hint = !pick
      ? ""
      : home.sample
        ? pick.explicit.length
          ? " · " + t(...flavors[pick.explicit[0]])
          : ""
        : pick.needs
          ? t(" · Check " + pick.needs, " · 核对 " + pick.needs + " 样")
          : t(" · Ready", " · 食材齐");
    return btn(
      "dish",
      dishImg(d) +
        `<strong>${esc(name)}</strong><small>${estimate([d], home.servings)}${t(" min", " 分钟")}${hint}</small>` +
        (favorites.includes(d.id) ? icon("heart") : ""),
      name,
      "print taped",
      d.id,
    );
  });
  const label =
    state.filter === 3
      ? t("No match. Check stock, filters or search.", "暂无匹配，请核对库存、口味或搜索词。")
      : state.filter === 2
        ? t("Tap a heart on a recipe to save it here.", "给菜谱点颗爱心，就能在这里找到它。")
        : state.term
          ? t("No matching recipes", "没搜到这道菜")
          : t("Start with your own recipe or a photo.", "从你的第一份菜谱或照片开始。");
  return (
    (prints.join("") ||
      `<div class="empty-book">${label}${btn("new", icon("plus") + t("Add recipe", "录入菜谱"), t("Add", "添加"), "clay tomato")}</div>`) +
    `<footer>${key("page", "back", t("Previous page", "上一页"), "clay", -1)}
      <span>${state.page + 1} / ${pages}  ·  ${matches.length} ${t("recipes", "道菜")}</span>${key("page", "arrow", t("Next page", "下一页"), "clay tomato", 1)}
    </footer>`
  );
}
