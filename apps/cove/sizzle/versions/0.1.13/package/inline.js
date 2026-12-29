import { groceries, ingredientName, measuredAmount, scale, tr } from "./core.js";
import { estimate, forServings, batchLabel } from "./schedule.js";
import { photo, prop } from "./photo.js";
import { ingredientText, parseHandoff, servingText } from "./sharing.js";

const $ = (id) => document.getElementById(id);
const can = (method) => window.cove?.supports?.(method);
const label = (tag, text) => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};
let meal,
  servings,
  signature,
  pending = false,
  showTotals = false;
const expanded = new Set();
let lang = navigator.language.startsWith("zh") ? "zh" : "en";
const t = (en, zh) => (lang === "zh" ? zh : en);
const minutes = (n) => n + t(" min", " 分钟");

function dishRow(dish, index) {
  const row = document.createElement("li");
  const name = tr(dish.name, lang);
  const print = document.createElement("figure");
  // The host gives the snapshot no access to the live kitchen's photos.
  const source = dish.id.startsWith("u-") ? null : photo(dish);
  if (source) {
    const image = document.createElement("img");
    image.alt = "";
    image.onerror = () => image.remove();
    image.src = source;
    print.append(image);
  }
  const summary = document.createElement("div");
  const ingredients = scale(dish, servings);
  const snippet = ingredients.slice(0, 2).map((item) => ingredientText(item, lang));
  summary.append(
    label("strong", name),
    label("small", snippet.join(" · ") + (ingredients.length > 2 ? " …" : "")),
  );
  const recipe = document.createElement("details");
  const heading = document.createElement("summary");
  heading.append(print, summary, label("time", minutes(estimate([dish], servings))));
  heading.title = t("Show recipe", "查看做法");
  const method = label("div", "");
  method.className = "method";
  method.append(label("p", ingredients.map((item) => ingredientText(item, lang)).join(t(", ", "，"))));
  forServings(dish, servings).steps.forEach((step, i) => {
    const line = label("p", i + 1 + ". " + batchLabel(step, lang) + tr(step.text, lang) + " ");
    line.append(label("time", minutes(step.minutes)));
    method.append(line);
  });
  recipe.append(heading, method);
  recipe.open = expanded.has(dish.id);
  recipe.ontoggle = () => {
    if (!recipe.isConnected) return;
    if (recipe.open) expanded.add(dish.id);
    else expanded.delete(dish.id);
  };
  row.append(recipe);
  if (can("ui.openPanelWithDraft")) {
    const change = label("button", t("Swap", "换菜"));
    change.className = "swap";
    change.setAttribute("aria-label", t("Replace ", "替换") + name);
    change.onclick = () => openPanel(index);
    row.classList.add("with-swap");
    row.append(change);
  }
  return row;
}

function ingredientRow(item) {
  const row = document.createElement("li");
  const name = label("span", ingredientName(item.key, lang));
  const art = prop(item.key);
  if (art) {
    const image = document.createElement("img");
    image.src = art;
    image.className = "prop";
    image.alt = "";
    row.append(image);
  }
  if (item.optional) name.append(label("small", t("Optional", "可选")));
  const qty = item.qty == null ? t("To taste", "适量") : measuredAmount(item, lang);
  row.append(name, label("strong", qty));
  return row;
}

function render() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  $("language").hidden = false;
  $("language").textContent = t("中文", "EN");
  $("language").ariaLabel = t("Switch to Chinese", "切换到英文");
  $("ticket").hidden = !meal;
  document.querySelector(".masthead span").hidden = !meal;
  if (!meal) {
    $("title").textContent = "Sizzle";
    $("message").textContent = t(
      "No readable recipes in this selection. Share a menu from Sizzle.",
      "没有可用的菜谱。请在 Sizzle 中重新分享菜单。",
    );
    return;
  }
  const saved = servings === meal.servings;
  const all = groceries(meal.dishes, servings, []);
  $("message").textContent = "";
  $("title").textContent = saved ? t("Saved menu", "已存菜单") : t("Menu preview", "菜单试算");
  $("count").textContent = servingText(servings, lang);
  $("less").disabled = servings <= 1;
  $("less").ariaLabel = t("One less serving", "减少一人份");
  $("more").disabled = servings >= 12;
  $("more").ariaLabel = t("One more serving", "增加一人份");
  $("reset").hidden = saved;
  $("reset").textContent = t("Reset to ", "恢复 ") + meal.servings + t("", " 人份");
  $("duration").hidden = !saved;
  $("time").textContent = minutes(estimate(meal.dishes, servings));
  $("menu").textContent = t("Dishes", "菜品") + " · " + meal.dishes.length;
  $("ingredients").textContent = t("Ingredients", "食材") + " · " + all.length;
  $("menu").setAttribute("aria-pressed", String(!showTotals));
  $("ingredients").setAttribute("aria-pressed", String(showTotals));
  const list = $("list");
  list.classList.toggle("totals", showTotals);
  list.ariaLabel = showTotals ? t("Total ingredients", "食材总量") : t("Menu", "菜单");
  list.replaceChildren(...(showTotals ? all.map(ingredientRow) : meal.dishes.map(dishRow)));
  const transfer = can("ui.openPanelWithDraft");
  $("open").hidden = !transfer && !can("ui.openPanel");
  $("open").textContent =
    (transfer ? t("Review in Sizzle", "在 Sizzle 中核对") : t("Open Sizzle", "打开 Sizzle")) + "  →";
}

function update({ snapshot }) {
  if (!snapshot && signature) return;
  const value = JSON.stringify(snapshot);
  if (signature && signature === value) return;
  signature = value;
  expanded.clear();
  meal = parseHandoff({ snapshot });
  if (meal) {
    lang = meal.lang;
    servings = meal.servings;
    showTotals = false;
  }
  render();
}

$("language").onclick = () => {
  lang = lang === "zh" ? "en" : "zh";
  render();
};
for (const id of ["menu", "ingredients"]) {
  $(id).onclick = () => {
    showTotals = id === "ingredients";
    render();
    $("list").scrollTop = 0;
  };
}
$("more").onclick = () => {
  servings++;
  render();
};
$("less").onclick = () => {
  servings--;
  render();
};
$("reset").onclick = () => {
  servings = meal.servings;
  render();
  $("more").focus();
};
$("open").onclick = () => openPanel();
async function openPanel(swap) {
  if (pending) return;
  pending = true;
  $("open").disabled = true;
  $("message").textContent = "";
  try {
    if (can("ui.openPanelWithDraft")) {
      await cove.ui.openPanelWithDraft(
        JSON.stringify(swap === undefined ? { version: 1, servings } : { version: 2, servings, swap }),
      );
    } else {
      await cove.ui.openPanel();
    }
  } catch {
    $("message").textContent = t(
      "Couldn't open Sizzle. Keep this preview and try again.",
      "无法打开 Sizzle。试算还在，请重试。",
    );
  } finally {
    pending = false;
    $("open").disabled = false;
  }
}

async function init() {
  if (!window.cove) return render();
  await cove.ready;
  if (can("ui.setInlineHeight")) {
    const wrapper = document.querySelector("main");
    let last = 0;
    const observer = new ResizeObserver(() => {
      const height = Math.max(120, Math.min(600, Math.ceil(wrapper.getBoundingClientRect().height)));
      if (height !== last) {
        last = height;
        cove.ui.setInlineHeight(height).catch(() => {});
      }
    });
    observer.observe(wrapper);
  }
  update(cove.ui.getContext());
  cove.ui.onContextChange(update);
}
init().catch(() => {
  meal = null;
  render();
});
