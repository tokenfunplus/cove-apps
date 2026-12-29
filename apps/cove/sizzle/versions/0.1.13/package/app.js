import {
  recipes,
  estimate,
  forMeal,
  mealExclusions,
  needsIngredientCheck,
  tr,
  defaultUnit,
  defaultQty,
  ingredientName,
  ingredientKeys,
  normalizeIngredient,
  unitName,
  groceries,
  scale,
  recommend,
  matchesPreferences,
} from "./core.js";
import { connect, migrations } from "./store.js";
import { kitchen, bookPages } from "./kitchen.js";
import { photo, hydrate, prop } from "./photo.js";
import { icon, key, btn, esc, veggie, quantity, clamp, dishImg } from "./ui.js";
import { draftText, mealContext, parseHandoff, servingText, ingredientText } from "./sharing.js";
import { mealNames, mealReply } from "./meal-card.js";
import { mountPlanner } from "./planner.js";
import { mountEditor } from "./editor.js";
import { thumbnails } from "./assets/thumbs.js";
import { asksForPortions, mealEditPrompt, proposedMealEdit } from "./meal-suggestion.js";
import { editMeal, editRequest } from "./meal-edit.js";
import { mountCooking, revisedPrep, restoreCooking } from "./cooking.js";

import {
  purchase,
  addPurchases,
  consumeStock,
  preferences,
  inventoryAfterEdit,
  markPurchase,
  shoppingLine,
} from "./stock.js";
import { flavors } from "./taste.js";
import { forServings, batchLabel } from "./schedule.js";
import { rankPicks } from "./picks.js";
import { startClock } from "./timer.js";
const $ = (sel) => document.querySelector(sel);
const timer = document.createElement("button");
timer.type = "button";
timer.id = "kitchen-timer";
timer.hidden = true;
document.body.append(timer);
const app = $("#app"),
  sheet = $("#sheet"),
  toast = $("#toast");
const sdk = window.cove;
const supports = (method) => !!sdk?.supports?.(method);
const defaults = () => ({
  lang: /^zh/i.test(navigator.language) ? "zh" : "en",
  sample: true,
  number: 1,
  servings: 2,
  count: 2,
  limit: 30,
  avoid: "",
  mode: "flex",
  learn: true,
  flavors: [],
  style: "",
  favorites: [],
  locked: [],
  history: [],
  session: null,
  ids: ["tomato-egg", "cucumber"],
  pantry: ["tomato", "egg", "garlic", "cucumber"].map(standard),
});
function standard(key) {
  return { key, qty: defaultQty(key), unit: defaultUnit(key) };
}
let home = defaults(),
  catalog = [...recipes],
  ctx = {},
  db,
  version,
  busy = 0,
  dirty = false;
let detail, album, cleanup, sheetCleanup, toastTimer, pending, previous;
const seen = new Set();
const t = (en, zh) => (home.lang === "zh" ? zh : en);
const find = (id) => catalog.find((d) => d.id === id);
const dishes = () =>
  home.ids
    .map(find)
    .filter(Boolean)
    .map((d) => forMeal(d, home.lighter));
const title = (d) => tr(d.name, home.lang);
const stock = () => (home.sample ? [] : home.pantry);
const preferencesForKitchen = () => preferences(home.history, home.learn);
const menu = () => ({ dishes: dishes(), lang: home.lang, servings: home.servings, limit: home.limit });
const canWrite = () => !ctx.readOnly && (!ctx.phone || (ctx.connected && ctx.phoneCanEdit));
const writeLabel = () =>
  t("View only. Enable editing on the Mac first.", "当前只读，请先在 Mac 上开启编辑。");

function notify(message) {
  (sheet.open ? sheet : document.body).append(toast);
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 3300);
}
function close() {
  if (sheet.contains(timer)) document.body.append(timer);
  sheetCleanup?.();
  sheetCleanup = null;
  if (sheet.contains(toast)) document.body.append(toast);
  if (pending && !cleanup)
    queueMicrotask(() => {
      if (pending && !cleanup && !sheet.open) render();
    });
  sheet.close();
  timer.hidden = true;
  queueMicrotask(refreshClock);
  sheet.className = "";
  sheet.replaceChildren();
}
sheet.addEventListener("cancel", (e) => {
  e.preventDefault();
  close();
});
function modal(name, body, actions = "", art = "still-tomato") {
  close();
  sheet.innerHTML = `<div class="basic"><header><img class="prop" alt="" src="assets/clay/${art}.webp"><h2 id="sheet-title">${esc(name)}</h2>${key("close", "x", t("Close", "关闭"))}</header>${body}${actions ? `<footer>${actions}</footer>` : ""}</div>`;
  sheet.showModal();
  refreshClock();
  sheet.scrollTop = 0;
  hydrate(sheet);
}
const action = (cmd, text, cls = "", id = "") => btn(cmd, esc(text), text, cls, id);
function confirmChange(name, message, next) {
  // Keep the underlying planner mounted. Reusing #sheet would discard its
  // draft, keyboard position and live Chat edit handler before the choice.
  if (sheet.open && sheet.classList.contains("planner")) {
    const dialog = document.createElement("dialog");
    dialog.className = "meal-suggestion meal-confirm";
    dialog.setAttribute("aria-labelledby", "meal-confirm-title");
    dialog.innerHTML = `<header><img src="assets/clay/still-pot.webp" alt="">
      <h2 id="meal-confirm-title">${esc(name)}</h2></header>
      <div><p>${esc(message)}</p></div>
      <footer><button type="button" autofocus>${t("Cancel", "取消")}</button>
        <button type="button" class="primary">${t("Confirm", "确认")}</button></footer>`;
    const [cancel, confirm] = dialog.querySelectorAll("button");
    cancel.onclick = () => dialog.close();
    confirm.onclick = () => dialog.close("confirmed");
    document.body.append(dialog);
    return new Promise((resolve) => {
      dialog.onclose = () => {
        dialog.remove();
        resolve(dialog.returnValue === "confirmed");
      };
      dialog.showModal();
    }).then((confirmed) => {
      if (confirmed && sheet.open && sheet.classList.contains("planner")) return next();
    });
  }
  modal(
    name,
    `<p>${esc(message)}</p>`,
    action("close", t("Cancel", "取消")) + action("confirm", t("Confirm", "确认"), "primary"),
  );
  sheet.querySelector('[data-action="confirm"]').onclick = () => {
    close();
    next();
  };
}

function render() {
  cleanup?.();
  cleanup = null;
  document.documentElement.lang = home.lang === "zh" ? "zh-CN" : "en";
  app.className = "scene";
  app.innerHTML = kitchen({
    home,
    dishes: dishes(),
    catalog,
    t,
    album,
    detail: detail && home.ids.includes(detail.id) ? forMeal(detail, home.lighter) : detail,
    phone: ctx.phone,
    write: canWrite(),
    pending,
    expand: ctx.surface === "panel" && supports("ui.requestExpand"),
  });
  hydrate(app);
  for (const b of app.querySelectorAll(".drawer button")) b.draggable = true;
  pager();
  refreshClock();
}
function pager() {
  const arrows = app.querySelectorAll('[data-action="page"]');
  if (arrows.length) {
    arrows[0].disabled = !album.page;
    arrows[1].disabled = album.page >= album.pages - 1;
  }
}
function goHome() {
  close();
  album = detail = null;
  render();
  app.scrollTop = 0;
}
function failSave() {
  dirty = true;
  if ($("#warning")) return;
  const banner = document.createElement("button");
  banner.id = "warning";
  banner.textContent = t("Unsaved changes · Check for a conflict", "更改尚未保存 · 检查是否有冲突");
  banner.onclick = () =>
    modal(
      t("Save interrupted", "保存中断"),
      `<p>${t("Another window may have saved changes. Retry this save or reload the last saved kitchen and discard unsaved edits.", "可能有其他窗口修改了厨房。可重试保存，或重新载入已保存的厨房并放弃本窗口未保存的更改。")}</p>`,
      action("reload", t("Discard & reload", "放弃并重新载入")) +
        action("retry", t("Retry", "重试"), "primary"),
    );
  document.body.append(banner);
}
const token = async () => (supports("sql.dataVersion") ? sdk.sql.dataVersion().catch(() => null) : null);
async function persist(docs) {
  if (!canWrite()) throw Error("Read only");
  if (!db) return;
  busy++;
  try {
    await db.save(docs);
    version = await token();
    if (docs.home) {
      dirty = false;
      $("#warning")?.remove();
    }
  } finally {
    busy--;
  }
}
function update(patch) {
  if (!canWrite()) {
    notify(writeLabel());
    return false;
  }
  Object.assign(home, patch);
  persist({ home }).catch(failSave);
  return true;
}
async function loadKitchen() {
  if (!db) return;
  const docs = await db.read();
  home = { ...defaults(), ...docs.home };
  catalog = [
    ...Object.entries(docs)
      .filter(([id, d]) => id.startsWith("u-") && d)
      .map(([, d]) => d)
      .sort((a, b) => (b.saved || 0) - (a.saved || 0)),
    ...recipes,
  ];
  previous = null;
  version = await token();
}
async function sync() {
  if (!db || busy || dirty || cleanup || sheet.open || !version || document.hidden) return;
  const next = await token();
  if (!next || next === version || busy || dirty || cleanup || sheet.open) return;
  try {
    await loadKitchen();
    detail = detail && find(detail.id);
    render();
  } catch {
    notify(t("Could not refresh.", "刷新失败。"));
  }
}
function conflicts(ds, settings) {
  return ds.filter((d) => !matchesPreferences(d, mealExclusions(settings), settings.style));
}
function changeMenu(patch, extra = {}, startPrep = false, onSaved) {
  if (!canWrite()) return notify(writeLabel());
  const candidates = (patch.ids || home.ids).map((id) => extra[id] || find(id));
  if (!candidates.length || candidates.some((d) => !d))
    return notify(t("Please select a recipe.", "请先选择菜谱。"));
  const blocked = conflicts(candidates, { ...home, ...patch });
  if (blocked.length)
    return notify(
      t("Review exclusions before adding ", "这道菜与忌口或偏好冲突，请先核对：") +
        blocked.map(title).join(" · "),
    );
  const sameDishes = !patch.ids || JSON.stringify(home.ids) === JSON.stringify(patch.ids);
  const changesCooking =
    !sameDishes ||
    (patch.lighter != null && !!patch.lighter !== !!home.lighter) ||
    (patch.servings != null && patch.servings !== home.servings);
  const apply = async () => {
    const updated = {
      ...home,
      ...patch,
      session: changesCooking ? null : home.session,
      served: false,
      number: home.number + 1,
    };
    if ((patch.ids || changesCooking) && home.sample && !patch.pantry) {
      updated.pantry = [];
      updated.sample = false;
    }
    if (
      !Object.hasOwn(patch, "soups") &&
      !sameDishes &&
      candidates.filter((d) => d.category === "soup").length !== home.soups
    )
      delete updated.soups;
    if (!Object.hasOwn(patch, "exclude") && !sameDishes) delete updated.exclude;
    if (catalog.length - recipes.length + Object.keys(extra).length > 480)
      return notify(t("Cookbook full.", "菜谱本已满。"));
    updated.count = updated.ids.length;
    updated.locked = updated.locked.filter((id) => updated.ids.includes(id));
    if (startPrep || Object.keys(extra).length) {
      try {
        await persist({ ...extra, home: updated });
      } catch {
        return notify(t("Not saved. Check storage or reload.", "未保存，请检查存储空间或重新载入。"));
      }
      catalog = [...Object.values(extra), ...catalog];
    } else if (!update(updated)) return;
    home = updated;
    onSaved?.();
    goHome();
    if (startPrep) return prep();
    $(".room")?.classList.add("entered");
  };
  const applyChecked = () => {
    const settings = { ...home, ...patch };
    if (
      !sameDishes &&
      !Object.hasOwn(patch, "reviewRestrictions") &&
      (settings.reviewRestrictions || needsIngredientCheck(mealExclusions(settings)))
    ) {
      const list = candidates
        .map(
          (d) => title(d) + " · " + d.ingredients.map((i) => ingredientName(i.key, settings.lang)).join(", "),
        )
        .join(" / ");
      return confirmChange(
        t("Review ingredients", "核对新菜单"),
        t(
          "Check all ingredients, sauces and packaging before confirming. ",
          "确认前请核对食材、调味料和包装成分。",
        ) + list,
        apply,
      );
    }
    return apply();
  };
  if (home.session && changesCooking)
    return confirmChange(
      t("Replace active meal?", "替换正在做的这餐？"),
      t(
        "This clears the current timers, shopping and prep checkmarks, and unsaved notes.",
        "当前的计时、采购与备菜勾选、未保存的餐后手记都会清除。",
      ),
      applyChecked,
    );
  else return applyChecked();
}
let liveDraft,
  activeMeal,
  editingMeal = false;
function confirmSavedMeal() {
  if (!activeMeal || activeMeal.number !== home.number || dirty || !canWrite()) return;
  const { reply, publish } = activeMeal;
  const current = dishes();
  if (!reply || reply.servings !== home.servings || current.length !== reply.names.length ||
      current.some((dish, i) => title(dish) !== reply.names[i])) return;
  // Checking off groceries changes what remains to buy, even after a rejected edit.
  const rows = groceries(current, home.servings, stock());
  const shopping = rows.filter((row) => shoppingLine(row, home.session?.bought)?.done === false).length;
  publish({ ...reply, shopping }, true, true);
}
function proposedChange(text, current, draft) {
  return editMeal(
    text,
    catalog,
    { ...current, flavors: draft?.likes || current.flavors, preference: preferencesForKitchen() },
    draft ? draft.flavor : activeMeal.flavor,
  );
}

let suggestion;
function suggestEdit(request, current, draft) {
  const summary = draft ? draft.summary : activeMeal.reply;
  if (!summary || !supports("ai.generate") || suggestion) return;
  const context = ctx.suggestedText;
  const dialog = document.createElement("dialog");
  suggestion = dialog;
  dialog.className = "meal-suggestion";
  dialog.setAttribute("aria-labelledby", "meal-review-title");
  dialog.innerHTML = '<header><img src="assets/clay/still-pot.webp" alt=""><h2 id="meal-review-title"></h2></header>' +
    '<div><p></p><output aria-live="polite"></output></div><footer>' +
    '<button type="button"></button><button type="button" class="primary"></button></footer>';
  dialog.querySelector("h2").textContent = t("Review dinner", "核对菜单调整");
  dialog.querySelector("p").textContent = request;
  const status = dialog.querySelector("output");
  status.textContent = asksForPortions(request)
    ? t("AI will read only your request. Review the servings before applying.", "AI 只会读取这条请求。确认后才会调整人数。")
    : t("AI will read your request and the dish names. Review the result before applying.", "AI 会读取这条请求和菜名。确认后才会调整菜单。");
  const [cancel, next] = dialog.querySelectorAll("button");
  cancel.textContent = t("Cancel", "取消");
  next.textContent = t("Suggest with AI", "让 AI 理解");
  const valid = () => dialog.open && suggestion === dialog && supports("chat.updateReply") &&
    ctx.suggestedText?.placement === "chat" && ctx.suggestedText.id === context.id &&
    ctx.suggestedText.text === context.text && canWrite() && !dirty && !editingMeal && !document.hidden &&
    (draft ? liveDraft?.read()?.summary === summary :
      activeMeal?.reply === summary && activeMeal.number === home.number && current === home &&
      (!home.session || home.session.phase === "prep"));
  const closeDialog = () => {
    if (suggestion === dialog) suggestion = undefined;
    dialog.close();
    dialog.remove();
  };
  dialog.oncancel = closeDialog;
  cancel.onclick = closeDialog;
  let command;
  next.onclick = async () => {
    if (!valid()) {
      closeDialog();
      notify(t("Reopen the current menu to edit it.", "请重新打开当前菜单再调整。"));
      return;
    }
    if (command) {
      closeDialog();
      const result = await editFromChat({ text: command });
      notify(result.text);
      return;
    }
    next.disabled = true;
    status.textContent = t("Reading your request…", "正在理解你的要求…");
    try {
      const menu = mealNames(summary);
      const raw = await sdk.ai.generate(mealEditPrompt(menu, request));
      if (!valid()) return closeDialog();
      const candidate = proposedMealEdit(raw, menu, request, summary.names);
      const proposal = candidate && proposedChange(candidate, current, draft);
      if (!proposal || proposal.error) {
        status.textContent = proposal?.error || t("No clear change. Try a dish name or a number.", "请写明菜名或人数后重试。");
        return;
      }
      const { dishes: revised, servings, missing, lighter } = proposal;
      const details = [
        mealNames({ lang: summary.lang, names: revised.map(title) }),
        servingText(servings, summary.lang) + " · " + estimate(revised, servings) + t(" min", " 分钟"),
        missing.length
          ? t("Buy ", "补购 ") + missing.map(item => ingredientText(item, summary.lang)).join(t(", ", "、"))
          : t("No shopping needed.", "无需补购。"),
      ];
      if (lighter) details.push(t("25% less added oil and salt.", "食用油和盐减量 25%。"));
      else if (current.lighter) details.push(t("Original seasoning.", "恢复原配方。"));
      status.textContent = details.join("\n");
      status.className = "proposed";
      status.scrollIntoView({ block: "nearest" });
      command = candidate;
      next.textContent = t("Apply change", "确认修改");
      cancel.focus({ preventScroll: true });
    } catch {
      status.textContent = t("No suggestion received. Your menu is unchanged.", "没有收到建议，菜单未变。");
    } finally {
      next.disabled = false;
    }
  };
  document.body.append(dialog);
  dialog.showModal();
}

async function editFromChat({ text }) {
  if (suggestion) suggestion.querySelector("button").click();
  const draft = liveDraft?.read();
  const preparing =
    !sheet.open &&
    activeMeal &&
    app.querySelector(".cook-prep") &&
    activeMeal.number === home.number &&
    (!home.session || home.session.phase === "prep");
  if (
    editingMeal ||
    !supports("chat.updateReply") ||
    ctx.suggestedText?.placement !== "chat" ||
    !canWrite() ||
    dirty ||
    (!draft && !preparing)
  ) {
    if (!editingMeal && !sheet.open && home.session?.phase === "run") confirmSavedMeal();
    return {
      text: t(
        "Open the meal card or prep sheet first. Cooking progress hasn’t changed.",
        "请先返回菜单卡片或备菜清单。已开始的烹饪不会被修改。",
      ),
    };
  }
  const current = draft?.current || home;
  const flavor = draft ? draft.flavor : activeMeal.flavor;
  const change = proposedChange(text, current, draft);
  if (change.error) {
    if (!editRequest(text, catalog, current)) suggestEdit(text, current, draft);
    if (draft) draft.confirm();
    else confirmSavedMeal();
    return { text: change.error };
  }
  const { ids, servings, mode, lighter, extraAvoid, dishes: nextDishes, missing } = change;
  if (draft) {
    liveDraft.replace(change);
    return { text: t("Menu updated. Start prep to save it.", "菜单已更新，开始备菜时保存。") };
  }
  const session = revisedPrep(nextDishes, servings, home.pantry, home.session);
  const next = { ...home, ids, servings, mode, lighter, extraAvoid, session, number: home.number + 1 };
  editingMeal = true;
  app.inert = true;
  try {
    await persist({ home: next });
    home = next;
    activeMeal.number = next.number;
    goHome();
    prep();
    activeMeal.reply = {
      lang: home.lang,
      names: nextDishes.map(title),
      servings,
      minutes: estimate(nextDishes, servings),
      lighter,
      flavor,
      shopping: missing.length,
    };
    confirmSavedMeal();
    return { text: t("Menu and prep list updated.", "已同步菜单和备菜清单。") };
  } catch {
    return { text: t("Check the saved menu before retrying.", "更新未确认，请核对已保存的菜单后重试。") };
  } finally {
    app.inert = false;
    editingMeal = false;
  }
}

function plan(initial = "", origin = "", inChat = false) {
  const fromChat = !!initial || ctx.surface === "panel";
  let previous,
    revision = 0;
  const publish = (reply, selected = false, confirmEdit = false) => {
    if (!inChat || !reply || !supports("chat.updateReply")) return;
    const text = mealReply(reply, selected);
    // A dispatched edit consumes the previous Chat selection, even on a refusal.
    if (text === previous && !confirmEdit) return;
    const request = ++revision;
    previous = text;
    sdk.chat.updateReply(text, mealNames(reply)).catch(() => {
      if (request !== revision) return;
      previous = undefined;
      notify(t("Couldn’t update Chat. Check the attached menu.", "聊天菜单未同步，请核对附件。"));
    });
  };
  close();
  sheet.showModal();
  sheetCleanup = mountPlanner(sheet, {
    lang: home.lang,
    catalog,
    home: { ...home, preference: preferencesForKitchen() },
    initial,
    origin,
    notify,
    canWrite,
    fromChat,
    inChat,
    onReply: publish,
    bindEdit: (api) => {
      liveDraft = api;
    },
    save: (patch, reply) =>
      changeMenu(patch, {}, fromChat, () => {
        if (inChat) {
          // The draft hint should not follow a successfully saved meal into prep.
          toast.hidden = true;
          activeMeal = { number: home.number, flavor: reply?.flavor, publish, reply };
        }
        publish(reply, true);
      }),
    back: close,
    importRecipe: (text) => edit(null, { text }),
  });
  hydrate(sheet);
}
function roll(id) {
  const locked = id ? home.ids.filter((i) => i !== id) : home.locked;
  if (locked.length === home.ids.length) return notify(t("Unlock a dish first.", "先解锁一道菜。"));
  const ids = recommend({
    ...home,
    avoid: mealExclusions(home),
    catalog,
    locked,
    allowSingle: false,
    preference: preferencesForKitchen(),
    pantry: stock(),
    exclude: [...home.ids, ...(home.exclude || [])],
    history: home.history.slice(0, 6).flatMap((h) => h.ids),
  });
  if (locked.some((i) => !ids.includes(i)))
    return notify(
      t(
        "A dish you kept conflicts with your preferences. Review the meal first.",
        "要保留的菜与口味或忌口冲突，请先调整菜单。",
      ),
    );
  if (ids.length !== home.ids.length)
    return notify(t("No alternative found. Try different preferences.", "没找到合适的替换，请调整偏好。"));
  const fresh = ids.filter((i) => !locked.includes(i));
  changeMenu({ ids: home.ids.map((i) => (locked.includes(i) ? i : fresh.shift())) });
}
function choose(id) {
  if (home.ids.includes(id)) {
    if (home.ids.length === 1) return notify(t("Keep one recipe or replace it.", "请至少保留一道菜。"));
    return changeMenu({ ids: home.ids.filter((i) => i !== id) });
  }
  if (home.ids.length === 4)
    return modal(
      t("Replace a dish", "选择要替换的菜"),
      dishes()
        .map((d) => action("replace", title(d), "", d.id))
        .join(" "),
      action("only", t("Just this dish", "只做这一道"), "primary", id),
    );
  changeMenu({ ids: [...home.ids, id] });
}
async function releasePhoto(id) {
  if (!id || ctx.phone || !supports("media.remove") || !db) return;
  try {
    const refs = await sdk.sql.query("SELECT id FROM kitchen WHERE instr(body, ?) > 0 LIMIT 1", [
      '"photo":' + JSON.stringify(id),
    ]);
    if (!refs.length) await sdk.media.remove({ id });
  } catch {
    /* Retain a shared photo whenever references cannot be checked. */
  }
}
function edit(recipe = null, source = null, delivery = null) {
  if (!canWrite()) return notify(writeLabel());
  close();
  app.replaceChildren();
  app.className = "";
  cleanup = mountEditor(app, {
    recipe,
    source,
    lang: home.lang,
    canWrite,
    notify,
    photo,
    back: render,
    save: async (draft) => {
      const cover = recipe?.id.startsWith("u-") ? recipe.cover : recipe?.id;
      const item = { ...draft, cover, saved: Date.now(), delivery: delivery?.id || recipe?.delivery };
      if (!find(item.id) && catalog.length - recipes.length >= 480) throw Error("Cookbook full");
      const next = { ...home, session: home.ids.includes(item.id) ? null : home.session };
      await persist({ [item.id]: item, home: next });
      home = next;
      catalog = [item, ...catalog.filter((d) => d.id !== item.id)];
      detail = item;
      album = null;
      render();
      if (recipe?.photo && recipe.photo !== item.photo) await releasePhoto(recipe.photo);
      if (delivery) await acknowledge(delivery);
      notify(t("Saved in your cookbook.", "已收进菜谱本。"));
    },
  });
}
function removeRecipe(d) {
  if (!canWrite() || ctx.phone || !d?.id.startsWith("u-")) return notify(writeLabel());
  if (home.ids.includes(d.id))
    return notify(t("Remove it from the menu first.", "请先从今晚菜单移除这道菜。"));
  confirmChange(t("Delete recipe?", "删除菜谱？"), title(d), async () => {
    const next = { ...home, favorites: home.favorites.filter((id) => id !== d.id) };
    try {
      await persist({ [d.id]: null, home: next });
    } catch {
      return notify(t("Could not delete.", "删除失败。"));
    }
    home = next;
    catalog = catalog.filter((r) => r.id !== d.id);
    detail = null;
    previous = null;
    render();
    await releasePhoto(d.photo);
  });
}
function prep() {
  close();
  if ((!home.session || home.session.phase === "prep") && conflicts(dishes(), home).length) {
    return modal(
      t("Check exclusions", "请核对忌口"),
      "<p>" +
        t(
          "This menu conflicts with your saved exclusions. Review it before cooking.",
          "这桌菜与已存忌口有冲突，请先重新配餐。",
        ) +
        "</p>",
      action("plan", t("Review meal", "核对配餐"), "positive"),
    );
  }
  if (home.sample && !home.session && canWrite()) {
    return modal(
      t("Make the sample dinner?", "试试这份示例菜单？"),
      `<p>${t("The ingredients on the board are a sample. Confirm what you have, or plan with your own ingredients.", "砧板上的食材是示例。家里刚好有这些，就确认后开始。也可以按自家的食材重新搭配。")}</p>
      <div class="row">${home.pantry.map((item) => btn("quantity", esc(ingredientText(item, home.lang)), ingredientText(item, home.lang), "", home.pantry.indexOf(item))).join("")}</div>`,
      action("plan", t("Plan my meal", "按我的食材配餐")) +
        action("use-sample", t("Use these & prep", "我有这些，开始备菜"), "positive", "prep"),
    );
  }
  timer.hidden = true;
  app.className = "cook-screen";
  app.replaceChildren();
  cleanup = mountCooking(app, {
    ...menu(),
    extraAvoid: home.extraAvoid,
    session: home.session,
    pantry: stock(),
    photo,
    notify,
    canWrite,
    share,
    back: goHome,
    save: (session) => update({ session }),
    finish: async ({ deduct, bought, ...review }) => {
      const record = {
        ...review,
        date: Date.now(),
        ids: home.ids,
        servings: home.servings,
        names: dishes().map(title),
      };
      const pantry = deduct ? consumeStock(addPurchases(stock(), bought), dishes(), home.servings) : stock();
      const next = {
        ...home,
        pantry,
        sample: false,
        stockChanged: !!deduct,
        served: true,
        locked: [],
        exclude: [],
        soups: null,
        session: null,
        history: [record, ...home.history].slice(0, 60),
      };
      await persist({ home: next });
      home = next;
      goHome();
      historyView(true);
    },
  });
}
function historyView(saved = false) {
  const rows = home.history.map((h, i) => {
    const available = h.ids.map(find).filter(Boolean);
    const photos =
      !i && available.length ? `<div class="diary-photos">${available.map(dishImg).join("")}</div>` : "";
    const date = new Date(h.date).toLocaleDateString(home.lang, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const stars = h.rating
      ? `<span class="stars" aria-label="${h.rating} / 5">${"★".repeat(h.rating)}</span>`
      : "";
    return `<article class="diary-entry">
      <div class="diary-date"><time>${esc(date)}</time>${stars}</div>${photos}
      <h3>${esc(h.ids.map((id, j) => (find(id) ? title(find(id)) : h.names[j])).join(t(" · ", "、")))}</h3>
      ${h.note ? `<blockquote>${esc(h.note)}</blockquote>` : ""}
      <div class="diary-info"><small>${servingText(h.servings, home.lang)} · ${h.minutes}${t(" min", " 分钟")}</small>
        ${available.length === h.ids.length ? action("repeat", t("Cook again", "再做一次"), "", i) : ""}</div>
    </article>`;
  });
  const message = saved
    ? `<p class="diary-saved">${icon("check")}${home.stockChanged ? t("Pantry updated", "已更新食材库存") : t("Pantry unchanged", "食材库存未变动")}</p>`
    : "";
  modal(
    saved ? t("Dinner saved", "这餐已记下") : t("Cooking diary", "做饭手记"),
    message +
      (rows.join("") ||
        `<p>${t("Finish your first meal to keep the menu, timing and a note here.", "完成第一餐后，这里会留下菜单、用时和你的心得。")}</p>`),
    action("close", t("Kitchen", "回厨房")) +
      (home.served && !home.session
        ? action("plan", t("Next meal", "安排下餐"), "positive")
        : action("prep", home.session ? t("Resume", "继续做饭") : t("Start prep", "开始备菜"), "positive")),
    "book",
  );
}
function method(d) {
  const custom = d.id.startsWith("u-"),
    chosen = home.ids.includes(d.id);
  if (chosen) d = forMeal(d, home.lighter);
  const rows = scale(d, home.servings)
    .map(
      (i) =>
        `<div class="spread"><span>${prop(i.key) ? `<img class="food-icon" src="${prop(i.key)}" alt="">` : ""}${esc(ingredientText(i, home.lang))}</span></div>`,
    )
    .join("");
  modal(
    title(d),
    dishImg(d).replace("<img ", '<img class="hero" ') +
      `<div class="spread"><span>${servingText(home.servings, home.lang)} · ${estimate([d], home.servings)}${t(" min", " 分钟")}</span>
    ${key("like-method", "heart", t("Favorite", "收藏"), home.favorites.includes(d.id) ? "liked" : "", d.id)}
    ${action("edit", custom ? t("Edit", "编辑") : t("Save a copy", "另存为我的菜谱"), "", d.id)}</div>
    ${d.note ? `<p>${esc(d.note)}</p>` : ""}${rows}<hr>
    <ol>${forServings(d, home.servings)
      .steps.map(
        (s) =>
          `<li>${esc(batchLabel(s, home.lang) + tr(s.text, home.lang))} <small>${s.minutes}${t(" min", " 分钟")}</small></li>`,
      )
      .join("")}</ol>
    ${d.source?.url ? `<p>${esc(d.source.title)}<br>${esc(d.source.url)}</p>` : ""}
    ${custom && !ctx.phone ? action("delete", t("Delete recipe", "删除菜谱"), "danger", d.id) : ""}`,
    (chosen && home.ids.length === 1
      ? ""
      : action(
          "choose",
          chosen ? t("Remove from menu", "从菜单移除") : t("Add to menu", "加入菜单"),
          "",
          d.id,
        )) + action("only", t("Cook just this", "只做这一道"), "positive", d.id),
    "pan",
  );
  detail = d;
}

function inventory(query = "") {
  const count = stock().length;
  const names = stock()
    .map((item, i) =>
      action(
        "quantity",
        (item.first ? t("First · ", "先用 · ") : "") +
          ingredientName(item.key, home.lang) +
          " " +
          (item.estimated ? "≈" : "") +
          quantity(item, home.lang),
        item.estimated ? "danger" : "",
        i,
      ),
    )
    .join("");
  modal(
    t("In the kitchen", "家里有什么"),
    (home.sample
      ? `<div class="sample-note"><span>${t("The board is a demo. Start with your food or add all four.", "示例不会自动加入库存。请选择家里的食材。")}</span>${action("use-sample", t("Use sample", "采用示例"))}</div>`
      : "") +
      `<div class="row">${names}${count ? action("clear", t("Clear", "清空"), "danger") : ""}</div>
   <div class="row"><input id="food" type="search" maxlength="40" value="${esc(query)}" placeholder="${t("Search or enter an ingredient", "搜索或输入食材")}">${key("custom", "plus", t("Add", "添加"))}</div><div class="foods"></div>`,
    action("close", t("Done", "完成")) + action("plan", t("Plan with these", "用这些搭配"), "positive"),
    "basket",
  );
  sheet.classList.add("inventory");
  foods();
}
function foods() {
  const q = $("#food").value.toLowerCase().trim();
  $(".foods").innerHTML = ingredientKeys
    .filter(
      (k) =>
        !q ||
        [k, ingredientName(k, "en"), ingredientName(k, "zh")].some((s) => s.toLowerCase().includes(q)) ||
        k === normalizeIngredient(q),
    )
    .map((k) =>
      btn(
        "pick",
        veggie(k, home.lang) + esc(ingredientName(k, home.lang)),
        ingredientName(k, home.lang),
        stock().some((i) => i.key === k) ? "marked" : "",
        k,
      ),
    )
    .join("");
}
let editing;
function quantityView(i, name = "") {
  if (!name && i < 0) return;
  const item = home.pantry[i] || standard(name);
  const units = [
    ...new Set([
      item.unit,
      "pc",
      "g",
      "kg",
      "jin",
      "ml",
      "l",
      "clove",
      "slice",
      "block",
      "box",
      "bowl",
      "cup",
      "tbsp",
      "tsp",
    ]),
  ];
  editing = { i, item, fromList: !!$("#food") };
  modal(
    ingredientName(item.key, home.lang),
    (item.estimated
      ? `<p>${t("Check the suggested amount before saving.", "这是估算用量，核对后再保存。")}</p>`
      : "") +
      (prop(item.key) ? `<img class="quantity-hero" src="${prop(item.key)}" alt="">` : "") +
      `<div class="row">${key("decrement", "minus", t("Decrease", "减少"))}
   <input id="qty" type="number" step="any" min="0" max="10000" value="${item.qty}" aria-label="${t("Quantity", "数量")}">
   ${key("increment", "plus", t("Increase", "增加"))}
   <select aria-label="${t("Unit", "单位")}" id="unit">${units.map((u) => `<option value="${esc(u)}">${esc(unitName(u, home.lang, item.key))}</option>`).join("")}</select></div>
   <label class="use-first"><input type="checkbox" id="first" ${item.first ? "checked" : ""}>${t("Use this up first", "配菜时优先用掉")}</label>`,
    (i < 0 || home.sample ? "" : action("remove", t("Remove", "移除"), "danger")) +
      action("set-qty", home.sample ? t("Add just this", "只加入这项") : t("Save", "保存"), "positive"),
    "scale",
  );
}
function setStock(pantry, backToList = false, animateIndex = -1) {
  if (pantry.length > 80) return notify(t("Up to 80 ingredients.", "最多 80 种食材。"));
  if (!update({ pantry, sample: false, stockChanged: true })) return;
  close();
  detail = null;
  render();
  if (backToList) inventory();
  else if (animateIndex >= 0) {
    const pieces = app.querySelectorAll(".piece");
    pieces[Math.min(pieces.length - 1, animateIndex)]?.classList.add("land");
  }
}
function add(k) {
  const i = stock().findIndex((it) => it.key === k);
  if (i >= 0) return quantityView(i);
  setStock([...stock(), { ...standard(k), estimated: true }], false, stock().length);
  notify(t("Suggested amount · tap to confirm", "已放上砧板，点食材核对估算用量"));
}
function shopping() {
  const data = groceries(dishes(), home.servings, stock());
  const items = data.filter(purchase);
  const state = restoreCooking(dishes(), home.servings, data, home.session);
  const editable = canWrite() && !home.sample;
  const qty = (item, n = item.qty) => esc(quantity({ ...item, qty: n }, home.lang));
  const name = (item) =>
    (prop(item.key) ? `<img class="food-icon" src="${prop(item.key)}" alt="">` : "") +
    esc(ingredientName(item.key, home.lang));
  const row = (item, i) => {
    const { done, prior, order, remaining } = shoppingLine(item, state.bought);
    const detail = done
      ? t("Use ", "用量 ") + qty(item)
      : prior
        ? t("Bought ", "已买 ") + qty(prior)
        : t("Short ", "还差 ") + qty(item, item.need);
    return `<label class="shop-row${done ? " bought" : ""}">
      ${editable ? `<input data-shop="${i}" type="checkbox" ${done ? "checked" : ""}>` : ""}
      ${prop(item.key) ? `<img src="${prop(item.key)}" alt="">` : ""}
      <span>${esc(ingredientName(item.key, home.lang))}<small>${detail}</small></span>
      <b>${done ? t("Bought ", "已买 ") + qty(prior) : t("Buy ", "买 ") + qty(order, remaining)}</b>
    </label>`;
  };
  const checks = items.map(row);
  const check = data.filter((i) => i.need == null && !i.optional);
  const unknown = check.map((row) => {
    const at = stock().findIndex((i) => normalizeIngredient(i.key) === row.key);
    const record = at < 0 ? "" : qty(stock()[at]);
    const label = name(row) + " · " + (record ? record + " → " : "") + qty(row);
    return `<div class="spread"><span>${label}</span>${action(at < 0 ? "pantry" : "quantity", t("Check", "核对"), "", at)}</div>`;
  });
  modal(
    t("Shopping list", "采购清单"),
    `<div class="shop-lead">
      <div class="meal-strip">${dishes().map(dishImg).join("")}</div>
      <div><strong role="status" data-shop-status></strong>
        <small>${servingText(home.servings, home.lang)} · ${dishes().length} ${t(dishes().length === 1 ? "dish" : "dishes", "道菜")}</small>
      </div></div>` +
      (home.sample
        ? `<p>${t("These are sample ingredients. Confirm what you have before shopping.", "砧板上是示例食材。先确认家里有什么，再按差额采购。")}</p>`
        : checks.length && editable
          ? `<p class="shop-help">${t("Check off purchases here or in prep. Update your pantry after cooking.", "买到就打勾，备菜清单也会同步。做完这餐再决定是否更新库存。")}</p>`
          : "") +
      `<div class="shop-lines">${checks.join("")}</div>` +
      (unknown.length
        ? `<h3>${t("Check quantities", "用量待核对")}</h3><p>${t("Estimates or different units need your review.", "估算值或不同单位请核对后再买。")}</p>${unknown.join("")}`
        : "") +
      `<details class="shop-totals" ${!checks.length ? "open" : ""}><summary>${t("Total for dinner", "整餐用量")} · ${data.length}</summary>${data
        .map(
          (i) => `<div class="spread"><span>${name(i)}</span>
      <small>${i.optional ? t("Optional", "可选") : i.assumed ? t("Check staple", "默认有，请核对") : i.need === null ? t("Check amount", "请核对") : t("Have ", "已有 ") + qty(i, i.have)}</small><b>${qty(i)}</b></div>`,
        )
        .join("")}</details>`,
    action("pantry", t("Edit pantry", "改库存")) +
      action(
        "prep",
        home.session && home.session.phase !== "prep" ? t("Resume", "继续做饭") : t("Start prep", "开始备菜"),
        "positive",
      ),
    "basket",
  );
  const lines = sheet.querySelector(".shop-lines");
  function status() {
    const left = items.filter((item) => !shoppingLine(item, state.bought).done).length;
    const node = sheet.querySelector("[data-shop-status]");
    node.textContent = home.sample
      ? t("Sample dinner", "示例菜单")
      : left
        ? t(left + " left to buy", "还要买 " + left + " 样")
        : unknown.length
          ? t("Check amounts", "用量待核对")
          : t("All set", "食材齐了");
    node.classList.toggle("ready", !home.sample && !left && !unknown.length);
  }
  status();
  lines.onchange = (e) => {
    const i = Number(e.target.dataset.shop);
    if (!editable || !items[i]) return;
    const bought = markPurchase(state.bought, items[i], e.target.checked);
    const session = { ...state, bought };
    if (
      !update({
        session: session.phase === "prep" && !bought.length && !session.checked.length ? null : session,
      })
    ) {
      e.target.checked = !e.target.checked;
      return;
    }
    state.bought = bought;
    e.target.closest("label").outerHTML = row(items[i], i);
    lines.querySelector(`[data-shop="${i}"]`).focus({ preventScroll: true });
    status();
    render();
  };
}
function settings() {
  modal(
    t("Kitchen settings", "厨房设置"),
    `<div class="spread">Language / 语言 ${action("language", t("简体中文", "English"))}</div><hr>
    <div class="row settings-tools">${action("history", t("Cooking diary", "做饭手记"))}${action("new", t("Add a recipe", "录入菜谱"))}${action("import", t("Import", "导入菜谱"))}${action("plan", t("Plan a meal", "配菜单"))}</div>
    <h3>${t("Favorite flavors", "我喜欢的口味")}</h3>
    <div class="flavor-grid">${Object.entries(flavors)
      .map(
        ([id, [en, zh, art]]) =>
          `<button type="button" data-action="flavor" data-id="${id}" aria-pressed="${home.flavors.includes(id)}"><img class="prop" alt="" src="${prop(art)}">${t(en, zh)}</button>`,
      )
      .join("")}</div>
    <p class="taste-note">${t("Choose any you like. Exclusions still apply. Tap an ingredient on the board to use it first.", "可多选，配菜时会先排除忌口。点砧板上的食材可标记优先用掉。")}</p>
   <div class="spread">${t("Learn from ratings and favorites", "从评分和收藏学习口味")}${action("learn", home.learn ? t("On", "已开启") : t("Off", "已关闭"), home.learn ? "positive" : "")}</div>
    <small>${t(recipes.length + " recipes with AI-generated images. Preferences, photos and ratings stay local.", "内置 " + recipes.length + " 份菜谱，配图由 AI 生成。偏好、照片和评分仅保存在本地。")}</small>`,
    action("close", t("Done", "完成"), "positive"),
    "mitt",
  );
}
function share() {
  const preview = draftText(menu());
  const review = supports("ui.reviewContext"),
    draft = supports("chat.addToDraft");
  modal(
    t("Take to Chat", "带入对话"),
    `<div class="preview">${esc(preview)}</div>
    <p>${t("A recipe card contains the selected recipes and steps. Photos, private notes and pantry stock stay here. You choose when to send.", "卡片只包含选中的菜谱和步骤，照片、私人备注和库存留在这里。由你决定何时发送。")}</p>
    ${!review ? `<small>${t("Select @Sizzle in Cove Chat to review recipes, or copy the menu above.", "在 Cove 对话里选 @Sizzle 核对菜谱，或复制上方的菜单。")}</small>` : ""}`,
    (draft ? action("draft", t("Add text to draft", "添加到草稿")) : "") +
      (review ? action("review", t("Review recipe cards", "选择菜谱卡片"), "primary") : "") +
      action("plan", t("Plan from text", "粘贴配餐需求")),
    "book",
  );
}
async function send(review) {
  try {
    const result = await (review ? sdk.ui.reviewContext() : sdk.chat.addToDraft(draftText(menu())));
    if (result?.ok) {
      close();
      if (!review) notify(t("Added to the draft.", "已加入草稿。"));
    } else notify(t("Nothing sent.", "未发送。"));
  } catch {
    notify(t("Enable Chat in Cove, or copy the text above.", "请在 Cove 开启对话权限，或复制上方文字。"));
  }
}
async function acknowledge(selection) {
  if (supports("ui.acceptBrowserSelection")) {
    try {
      await sdk.ui.acceptBrowserSelection(selection.id);
    } catch {
      notify(t("Saved. Delivery confirmation failed.", "已保存，未能确认接收。"));
    }
  }
}
function receive() {
  if (!pending || cleanup || sheet.open) return;
  const { type, value } = pending;
  pending = null;
  render();
  if (type === "text") return plan(value.text, value.origin, value.placement === "chat");
  if (type === "web") {
    const existing = catalog.find((d) => d.delivery === value.id);
    if (existing) {
      acknowledge(value);
      return method(existing);
    }
    modal(
      t("From the browser", "来自浏览器"),
      `<p>${esc(value.domain)}</p><div class="preview">${esc(value.text)}</div>`,
      action("close", t("Dismiss", "先不录入")) +
        action("web-recipe", t("Review recipe", "检查菜谱"), "positive"),
    );
    sheet.querySelector('[data-action="web-recipe"]').onclick = () =>
      edit(null, { text: value.text, url: value.url }, value);
    return;
  }
  const card = parseHandoff(value, catalog);
  if (!card) return notify(t("Could not read this saved card.", "无法读取这张卡片。"));
  reviewCard(card, card.swap);
}

function reviewCard(card, swap) {
  const extra = Object.fromEntries(card.dishes.filter((d) => !find(d.id)).map((d) => [d.id, d]));
  const blocked = conflicts(card.dishes, home);
  const changes = Number.isInteger(swap);
  const rows = groceries(card.dishes, card.servings, stock());
  const missing = rows.map(purchase).filter(Boolean);
  const verify = rows.filter((i) => !i.optional && i.need === null);
  const summary = missing.map((i) => ingredientText(i, home.lang)).join(t(", ", "、"));
  const prompt = t("Check the menu", "核对菜单");
  const slots = card.dishes.map(
    (d, i) => `<div class="spread">
    ${dishImg(d).replace("<img ", '<img class="mini" ')}<span>${esc(title(d))}</span>
    ${action("change-slot", swap === i ? t("Keep", "保留") : t("Swap", "换菜"), swap === i ? "positive" : "", i)}
    </div><small>${esc(
      scale(d, card.servings)
        .map((item) => ingredientText(item, home.lang))
        .join(t(", ", "、")),
    )}</small>`,
  );
  let alternatives = "";
  if (changes) {
    const others = card.dishes.filter((_, i) => i !== swap);
    const choices = rankPicks(
      catalog,
      home,
      catalog.filter((d) => !card.dishes.some((r) => r.id === d.id)),
      others,
      card.servings,
    );
    const keep = others.map(title).join(t(", ", "、"));
    alternatives = `<div class="alternatives"><h3>${t("Replace ", "替换 ")}${esc(title(card.dishes[swap]))}</h3>
       ${keep ? `<small>${t("Keeping ", "保留 ")}${esc(keep)}</small>` : ""}
       ${
         choices.length
           ? `<input type="search" placeholder="${t("Find a dish or ingredient", "搜菜名或食材")}" aria-label="${t("Search", "搜索")}">
         <div class="alt-list">${choices.map(({ d, needs, minutes }) => btn("alt", dishImg(d) + `<span>${esc(title(d))}<small>${t("Meal ", "整餐 ")}${minutes}${t(" min · ", " 分钟 · ")}${needs ? t(needs + " to check", needs + " 样待补或核对") : t("In stock", "食材够")}</small></span>`, title(d), "", d.id)).join("")}
         <p class="empty-options" hidden>${t("No match. Try an ingredient or another name.", "没找到匹配的菜，试试换个菜名或食材。")}</p></div>`
           : t("No match with your current preferences.", "当前偏好下没有合适的替换菜。")
       }
      </div>`;
  }
  const conflict = blocked.length
    ? `<p class="danger">${t("Conflicts with your exclusions or style. Swap ", "与忌口或口味冲突，请替换 ")}${esc(blocked.map(title).join(" · "))}</p>`
    : "";
  modal(
    t("Menu from Chat", "来自对话的菜单"),
    `<p>${servingText(card.servings, home.lang)} · ${estimate(card.dishes, card.servings)}${t(" min", " 分钟")}</p>
   ${card.invalidTrial ? `<p>${t("Using the original servings.", "已恢复原始份数。")}</p>` : ""}
   ${
     changes
       ? alternatives
       : `${slots.join("")}${conflict}
   <hr><b>${summary ? t("Buy · ", "要买 · ") + esc(summary) : verify.length ? prompt : t("Nothing to buy", "无需补购")}</b>
   ${verify.length ? `<p>${t("Check quantities · ", "请核对用量 · ")}${esc(verify.map((i) => ingredientName(i.key, home.lang)).join(" · "))}</p>` : ""}
   ${Object.keys(extra).length ? `<p>${t("New recipes will be added to your cookbook.", "新菜谱也会存进菜谱本。")}</p>` : ""}`
   }`,
    changes
      ? action("change-slot", t("Keep this dish", "保留原菜，返回核对"), "positive", swap)
      : action("close", t("Cancel", "取消")) +
          (!blocked.length ? action("use-card", t("Use & prep", "采用并备菜"), "primary") : ""),
    "book",
  );
  for (const button of sheet.querySelectorAll('[data-action="change-slot"]'))
    button.onclick = () => reviewCard(card, +button.dataset.id === swap ? undefined : +button.dataset.id);
  if (changes) {
    const options = [...sheet.querySelectorAll('[data-action="alt"]')];
    const field = sheet.querySelector(".alternatives input");
    if (field)
      field.oninput = () => {
        const q = field.value.trim().toLowerCase();
        for (const btn of options) {
          const d = find(btn.dataset.id);
          btn.hidden = !(
            title(d).toLowerCase().includes(q) ||
            d.ingredients.some(
              (i) =>
                normalizeIngredient(q) === i.key ||
                ingredientName(i.key, home.lang).toLowerCase().includes(q),
            )
          );
        }
        sheet.querySelector(".empty-options").hidden = options.some((b) => !b.hidden);
        sheet.querySelector(".alt-list").scrollTop = 0;
      };
    for (const button of options)
      button.onclick = () => {
        card.dishes[swap] = find(button.dataset.id);
        reviewCard(card);
      };
  }
  const use = sheet.querySelector('[data-action="use-card"]');
  if (use)
    use.onclick = () => {
      use.disabled = true;
      Promise.resolve(
        changeMenu(
          {
            ids: card.dishes.map((d) => d.id),
            servings: card.servings,
            limit: card.limit,
            locked: home.locked,
          },
          extra,
          true,
        ),
      ).finally(() => (use.disabled = false));
    };
}
function context(next) {
  const was = canWrite(),
    reconnected = ctx.phone && !ctx.connected && next.connected;
  ctx = next;
  const [type, value] = ctx.browserSelection
    ? ["web", ctx.browserSelection]
    : ctx.handoff
      ? ["card", ctx.handoff]
      : ["text", ctx.suggestedText];
  if (value && !seen.has(type + (value.id ?? value.text))) {
    seen.add(type + (value.id ?? value.text));
    pending = { type, value };
    if (!cleanup && !sheet.open) receive();
    else notify(t("A new request is waiting in the kitchen.", "厨房里有一份新请求待确认。"));
  }
  if (was !== canWrite()) {
    toast.hidden = true;
    if (!cleanup) render();
  }
  if (reconnected) sync();
}

function bookSearch() {
  album.term = $("#find").value;
  album.page = 0;
  $(".prints").innerHTML = bookPages(album, catalog, home, t);
  hydrate(app);
  pager();
}
function handle(cmd, id) {
  switch (cmd) {
    case "close":
      return close();
    case "home":
      return goHome();
    case "book":
      album = { page: 0, term: "", filter: 0 };
      detail = null;
      app.scrollTop = 0;
      return render();
    case "filter":
      album.filter = +id;
      album.page = 0;
      return render();
    case "page":
      album.page += +id;
      app.scrollTop = 0;
      return render();
    case "dish":
      if (album) {
        previous = album;
        album = null;
      } else previous = null;
      detail = detail?.id === id ? null : find(id);
      return render();
    case "close-detail":
      detail = null;
      album = previous;
      previous = null;
      return render();
    case "method":
      return method(find(id));
    case "like":
    case "like-method": {
      const favorites = home.favorites.includes(id)
        ? home.favorites.filter((i) => i !== id)
        : [id, ...home.favorites];
      if (update({ favorites })) {
        render();
        if (cmd === "like-method") method(find(id));
      }
      return;
    }
    case "choose":
      return choose(id);
    case "only":
      return changeMenu({ ids: [id], locked: [] });
    case "replace":
      return changeMenu({ ids: home.ids.map((k) => (k === id ? detail.id : k)) });
    case "lock": {
      const locked = home.locked.includes(id) ? home.locked.filter((i) => i !== id) : [...home.locked, id];
      if (update({ locked })) render();
      return;
    }
    case "plan":
      return plan();
    case "swap":
      return roll(id);
    case "shuffle":
      return roll();
    case "portions":
      return modal(
        t("How many servings?", "几个人吃？"),
        `<div class="row">${key("less", "minus", t("Fewer", "减少"))}<input id="servings" type="number" min="1" max="12" aria-label="${t("Servings", "人数")}" value="${home.servings}">${key("more", "plus", t("More", "增加"))}</div><p>${t("Quantities update for all dishes. Cooking time is an estimate.", "所有菜品的用量都会一起调整，用时为预估。")}</p>`,
        action("plan", t("Time & tastes", "时间和口味")) +
          action("set-portions", t("Apply", "确定"), "positive"),
      );
    case "less":
    case "more":
      $("#servings").value = clamp(+$("#servings").value + (cmd === "less" ? -1 : 1), 1, 12);
      return;
    case "set-portions": {
      const servings = clamp($("#servings").value, 1, 12);
      return servings === home.servings ? close() : changeMenu({ servings });
    }
    case "use-sample": {
      if (!home.sample) return;
      if (!update({ sample: false, stockChanged: true })) return;
      close();
      render();
      return id === "prep" ? prep() : inventory();
    }
    case "pantry":
      return inventory();
    case "quantity":
      return quantityView(+id);
    case "add":
      return add(id);
    case "custom":
    case "pick": {
      const k = cmd === "custom" ? normalizeIngredient($("#food").value) : id;
      if (!k || Object.hasOwn(Object.prototype, k)) return notify(t("Enter a name.", "请输入食材名。"));
      return quantityView(
        stock().findIndex((i) => i.key === k),
        k,
      );
    }
    case "increment":
    case "decrement": {
      const step = ["g", "ml"].includes($("#unit").value) ? 50 : 1;
      $("#qty").value = Math.min(10000, Math.max(0, +$("#qty").value + (cmd === "increment" ? step : -step)));
      return;
    }
    case "set-qty":
    case "remove": {
      const { i, item, fromList } = editing;
      const qty = +$("#qty").value,
        unit = $("#unit").value;
      if (cmd !== "remove" && (!Number.isFinite(qty) || qty < 0 || qty > 10000 || !$("#qty").value))
        return notify(t("Use 0 to 10,000.", "请输入 0 至 10000 的数量。"));
      const pantry = inventoryAfterEdit(
        home,
        i,
        cmd === "remove" ? null : { ...item, qty, unit, first: $("#first").checked },
      );
      return setStock(pantry, fromList, cmd === "remove" ? -1 : i < 0 ? pantry.length - 1 : i);
    }
    case "clear":
      return confirmChange(
        t("Clear ingredients?", "清空食材？"),
        t("Your recipes will stay in the cookbook.", "菜谱本会保留。"),
        () => setStock([], true),
      );
    case "list":
      return shopping();
    case "prep":
      return prep();
    case "flavor": {
      const likes = home.flavors.includes(id) ? home.flavors.filter((k) => k !== id) : [...home.flavors, id];
      if (update({ flavors: likes })) {
        sheet
          .querySelector(`[data-action=flavor][data-id="${id}"]`)
          .setAttribute("aria-pressed", String(likes.includes(id)));
        if (album?.filter === 3) render();
      }
      return;
    }
    case "learn":
      if (update({ learn: !home.learn })) {
        if (album?.filter === 3) render();
        settings();
      }
      return;
    case "settings":
      return settings();
    case "language":
      if (update({ lang: t("zh", "en") })) {
        render();
        settings();
      }
      return;
    case "history":
      return historyView();
    case "repeat": {
      const h = home.history[+id];
      return changeMenu({ ids: h.ids, servings: h.servings, locked: [] });
    }
    case "new":
      return edit();
    case "edit":
      return home.ids.includes(id) && home.session && id.startsWith("u-")
        ? confirmChange(
            t("Edit active recipe?", "编辑正在做的菜谱？"),
            t("Saving it resets prep and timers.", "保存后会清除备菜进度和计时。"),
            () => edit(find(id)),
          )
        : edit(find(id));
    case "import":
      return edit(null, { text: "" });
    case "delete":
      return removeRecipe(find(id));
    case "share":
      return share();
    case "draft":
    case "review":
      return send(cmd === "review");
    case "incoming":
      return receive();
    case "expand":
      return sdk.ui
        .requestExpand()
        .catch(() => notify(t("Open Sizzle from Apps.", "请在应用中打开 Sizzle。")));
    case "retry":
      close();
      return update({});
    case "reload":
      return location.reload();
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action]");
  if (b && !b.disabled) handle(b.dataset.action, b.dataset.id);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !sheet.open && !cleanup) {
    if (detail) handle("close-detail");
    else if (album) goHome();
  }
  if (e.key === "Enter") {
    const cmd = { food: "custom", qty: "set-qty", servings: "set-portions" }[e.target.id];
    if (cmd) handle(cmd);
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "find") bookSearch();
  if (e.target.id === "food") foods();
});
app.addEventListener("dragstart", (e) => {
  const b = e.target.closest(".drawer button");
  if (!b) return;
  e.dataTransfer.setData("text/plain", b.dataset.id);
  $(".board").classList.add("target");
});
app.addEventListener("dragover", (e) => {
  if (e.target.closest(".board.target")) e.preventDefault();
});
app.addEventListener("dragend", () => $(".board")?.classList.remove("target"));
app.addEventListener("drop", (e) => {
  if (!e.target.closest(".board.target")) return;
  e.preventDefault();
  const name = e.dataTransfer.getData("text/plain");
  if (prop(name)) add(name);
});
function theme() {
  const root = document.documentElement;
  root.dataset.dark = String(
    root.dataset.coveTheme === "dark" ||
      (!root.dataset.coveTheme && matchMedia("(prefers-color-scheme: dark)").matches),
  );
}
async function start() {
  theme();
  new MutationObserver(theme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-cove-theme"],
  });
  if (sdk) {
    await sdk.ready;
    ctx = sdk.ui.getContext();
    if (!ctx.phone && !ctx.readOnly) await sdk.sql.migrate(migrations);
    db = connect(sdk.sql);
    await loadKitchen();
    if (
      supports("actions.register") &&
      ctx.suggestedText?.placement === "chat" &&
      supports("chat.updateReply")
    )
      sdk.actions.register("chat.edit", editFromChat);
    if (supports("actions.register"))
      sdk.actions.register("meals.review", async () => {
        const limits = sdk.actions.thumbnailLimits;
        const art = limits?.maxSide >= 108 && limits.maxBytes >= 12000 && limits.totalURLBytes >= 64000;
        return mealContext(menu(), art ? thumbnails : null);
      });
  }
  render();
  if (sdk) {
    context(ctx);
    sdk.ui.onContextChange(context);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
  } else notify(t("Preview only. Open in Cove to save.", "当前是预览，在 Cove 里打开可保存。"));
}
const refreshClock = startClock(timer, { app, sheet, state: () => home, dishes, title, t, go: prep });
start().catch(() => {
  app.innerHTML = `<div class="loading">${t("Could not load the kitchen. ", "厨房载入失败。")}${action("reload", t("Retry", "重试"))}</div>`;
});
