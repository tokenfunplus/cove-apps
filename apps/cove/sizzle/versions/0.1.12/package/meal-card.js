import { estimate } from "./core.js";
import { flavors } from "./taste.js";
import { esc, icon, dishImg } from "./ui.js";
import { prop, hydrate } from "./photo.js";

export function mealNames({ lang, names }) {
  return names
    .map((name) => name.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ").trim())
    .join(lang === "zh" ? "、" : " and ");
}

// Share the visible result only. Never serialize the pantry, profile, prompt or recipe notes.
export function mealReply(
  { lang, names, servings, minutes, flavor, review, shopping, lighter },
  selected = false,
) {
  const zh = lang === "zh";
  if (!names.length)
    return zh
      ? "当前没有匹配的菜单，请先核对食材和要求。"
      : "No menu matches yet. Check the ingredients and requirements.";
  const menu = mealNames({ lang, names });
  const taste = flavor && flavors[flavor]?.[zh ? 1 : 0];
  if (zh) {
    const lead = selected ? "已选定" : review ? "待核对的菜单是" : "今晚推荐";
    const status =
      review && !selected ? "请先核对食材和要求" : shopping ? "还需补购" + shopping + "项食材" : "无需补购";
    return (
      lead +
      menu +
      "，" +
      servings +
      " 人份，约 " +
      minutes +
      " 分钟，" +
      status +
      "。" +
      (lighter ? "食用油和盐减量 25%。" : "") +
      (taste ? "这餐的口味选择是" + taste + "。" : "")
    );
  }
  const lead = selected ? "You chose " : review ? "Menu to review · " : "Tonight I suggest ";
  const status =
    review && !selected
      ? "Check the ingredients and requirements first."
      : shopping
        ? "Buy " + shopping + (shopping === 1 ? " item." : " items.")
        : "No shopping needed.";
  return (
    lead +
    menu +
    " for " +
    servings +
    ", about " +
    minutes +
    " minutes. " +
    status +
    (lighter ? " 25% less added oil and salt." : "") +
    (taste ? " Flavor for this meal only · " + taste + "." : "")
  );
}

// This live panel uses the same draft, checks and save action as the full planner.
export function renderMealCard(
  el,
  { t, name, servings, dishes, summary, notes, warning, caution, pinned, likes, allowShuffle },
) {
  const flavorButtons = Object.entries(flavors)
    .map(
      ([id, [en, zh, art]]) =>
        `<button type="button" data-plan="flavor" data-id="${id}" aria-pressed="${likes.includes(id)}">
      <img alt="" src="${prop(art)}">${t(en, zh)}</button>`,
    )
    .join("");
  const plates = dishes
    .map(
      (d) => `<div class="meal-plate">
    ${dishImg(d)}
    <strong>${esc(name(d))}</strong>
    <small>${pinned.includes(d.id) ? icon("lock") : ""} ${estimate([d], servings)}${t(" min", " 分钟")}</small>
  </div>`,
    )
    .join("");
  el.innerHTML = `<div class="meal-scroll">
    <div class="meal-head">
      <img src="assets/clay/still-pot.webp" alt="">
      <div><h2>${t("Tonight’s menu", "今晚菜单")}</h2>
      <p>${servings || 0}${t(servings === 1 ? " person" : " people", " 人份")} · ${esc(summary)}</p></div>
      <button type="button" data-plan="details">${icon("edit")}${t("Details", "核对食材")}</button>
    </div>
    <div class="meal-answer" aria-live="polite" aria-atomic="true">
      <div class="meal-dishes" data-count="${dishes.length}">${plates}</div>
      ${warning ? `<p class="meal-alert">${esc(warning)}</p>` : ""}
      ${notes.length ? `<p class="meal-note">${esc(notes.join(" · "))}</p>` : ""}
    </div>
    <div class="meal-tastes">
      <div><b>${t("For this meal only", "仅调整这一餐")}</b>
      <button type="button" data-plan="flavor" data-id="">${t("Reset", "恢复默认")}</button></div>
      <div class="meal-grid">${flavorButtons}</div>
    </div>
  </div>
  <div class="meal-actions">
    <button type="button" data-plan="reroll" ${allowShuffle ? "" : "disabled"}>${icon("shuffle")}${t("Shuffle", "换一桌")}</button>
    <button type="button" data-plan="taste" aria-expanded="${el.classList.contains("tasting")}">${icon("gear")}${t("Flavor", "调整口味")}</button>
    <button type="button" class="meal-go" data-plan="${caution ? "check-menu" : "prep"}">${caution ? t("Review", "去核对") : t("Start prep", "开始备菜")}${icon("arrow")}</button>
  </div>`;
  hydrate(el);
}
