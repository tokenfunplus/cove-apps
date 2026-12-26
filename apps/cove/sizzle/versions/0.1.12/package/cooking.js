import { tr, ingredientName, measuredAmount, groceries, scale } from "./core.js";
import { forServings, batchLabel, kitchen, estimate, pauseOrResume, plan } from "./schedule.js";
import { addPurchases, consumeStock, markPurchase, purchase, shoppingLine } from "./stock.js";
import { esc } from "./ui.js";
import { prop, hydrate } from "./photo.js";

const icons = {
  back: "M20 12H4m7-7-7 7 7 7",
  share: "M20 14v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5m8 1V3m-5 5 5-5 5 5",
  restart: "M3 5v6h6M4 10a8 8 0 1 1 1 7",
  speaker: "m11 4-6 5H2v6h3l6 5zm4 4a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14",
  clock: "M12 2a10 10 0 1 0 .01 0M12 6v6l4 2",
  save: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  check: "m4 12 5 5 11-11",
  pause: "M8 5v14m8-14v14",
  play: "m6 4 13 8-13 8z",
  undo: "M3 11h12a5 5 0 0 1 0 10m-6-16-6 6 6 6",
};

function icon(key) {
  return (
    '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[key] +
    '"/></svg>'
  );
}

function clock(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

const supports = (method) => !!globalThis.cove?.supports?.(method);
const minute = 60000;
const checkKey = ({ key, unit, qty, optional }) => JSON.stringify([key, unit, qty, !!optional]);
const kind = ({ key, unit }) => JSON.stringify([key, unit]);

// v0.1.0 included inventory counts in the signature and used array indexes
// for checkboxes. Inventory edits can change row order and even remove rows.
export function restoreCooking(dishes, servings, shopping, session) {
  const signature = JSON.stringify([
    servings,
    dishes.map((r) => [r.id, r.steps.map((s) => [s.minutes, s.tool, s.passive])]),
  ]);
  const fresh = {
    signature,
    phase: "prep",
    completed: [],
    running: [],
    checked: [],
    bought: [],
    startedAt: 0,
    pausedAt: 0,
    minutes: 0,
    rating: 0,
    note: "",
  };
  if (!session) return fresh;
  let stored;
  try {
    stored = JSON.parse(session.signature);
  } catch {
    return fresh;
  }
  if (!Array.isArray(stored) || JSON.stringify(stored.slice(0, 2)) !== signature) return fresh;
  const restored = { ...fresh, ...structuredClone(session), signature };
  const previous = stored[2];
  if (Array.isArray(previous)) {
    const rows = previous.map(([key, unit, qty, optional, have, need]) => ({
      key,
      unit,
      qty,
      optional,
      have,
      need,
    }));
    const needed = rows.filter((item) => !item.optional && item.need > 0);
    restored.checked = restored.checked
      .map((index) => rows[index])
      .filter(Boolean)
      .map(checkKey);
    restored.bought = restored.bought
      .map((index) => needed[index])
      .filter(Boolean)
      .map(purchase)
      .filter(Boolean);
  }
  const shown = new Set(shopping.map(checkKey));
  restored.checked = restored.checked.filter((key) => shown.has(key));
  return restored;
}

// Keep purchases and only checkmarks whose ingredient, unit and amount still match.
export function revisedPrep(dishes, servings, pantry, session) {
  if (session && session.phase !== "prep") throw Error("Cooking has started");
  const rows = groceries(dishes, servings, pantry);
  const next = restoreCooking(dishes, servings, rows);
  const shown = new Set(rows.map(checkKey));
  next.checked = (session?.checked || []).filter((key) => shown.has(key));
  next.bought = structuredClone(session?.bought || []);
  return next;
}

// Split the measured meal total (including rounded whole items) only once.
export function batchIngredients(recipe, servings, step) {
  const rows = scale(recipe, servings);
  const { batch, batches } = step;
  if (!batch || !batches) return rows;
  return rows
    .map((row) => {
      if (row.qty == null) return row;
      const whole = row.unit === "pc" && ["egg", "wings", "dumpling"].includes(row.key);
      const qty = whole
        ? Math.floor(row.qty / batches) + (batch <= row.qty % batches ? 1 : 0)
        : row.qty / batches;
      return { ...row, qty };
    })
    .filter((row) => row.qty !== 0);
}

export function mountCooking(el, options) {
  const {
    dishes: original,
    servings,
    pantry,
    lang,
    session,
    save,
    finish,
    back,
    photo,
    share,
    notify,
    canWrite,
  } = options;
  // Preserve the exact step indexes and deadlines of a pre-upgrade run.
  const legacy = session && session.phase !== "prep" && !session.batchTiming;
  const dishes = legacy ? original : original.map((recipe) => forServings(recipe, servings));
  const zh = lang === "zh";
  const t = (en, cn) => (zh ? cn : en);
  const title = (dish) => tr(dish.name, lang);
  const step = (slot) => dishes[slot.dish].steps[slot.step];
  const words = (slot) => batchLabel(step(slot), lang) + tr(step(slot).text, lang);
  const minutes = (n) => Math.ceil(n) + t(" min", " 分钟");
  const portions = servings + t(servings === 1 ? " serving" : " servings", " 人份");
  const count = dishes.reduce((total, dish) => total + dish.steps.length, 0);
  const group = (item) => (item.optional ? 2 : item.assumed ? 1 : 0);
  const shopping = groceries(dishes, servings, pantry).sort((a, b) => group(a) - group(b));
  const required = shopping.filter((item) => purchase(item));
  const verify = shopping.filter((item) => !item.optional && item.verify);
  const pace = estimate(dishes);
  let state = restoreCooking(original, servings, shopping, session);
  state.batchTiming = !legacy;
  let deduct = false;
  const alreadyCounted = new Set(state.alreadyCounted || []);
  const purchasesToAdd = () => state.bought.filter((item) => !alreadyCounted.has(kind(item)));
  let lastUpcoming = "";
  const bought = (item) => state.bought.find((row) => kind(row) === kind(item));
  let confirmReset = false;
  let finishing = false;
  let speaking = false;
  let noteTimer = 0;
  let closed = false;
  let preview = !canWrite();
  const sounded = new Set();
  const speech = supports("speech.speak") || supports("speech.read");

  function persist() {
    clearTimeout(noteTimer);
    noteTimer = 0;
    if (!canWrite()) preview = true;
    if (!preview) save(structuredClone(state));
  }

  function quantity(item, qty = item.qty) {
    if (qty == null || !Number.isFinite(qty)) return t("As needed", "适量");
    return measuredAmount(item, lang, qty);
  }

  const clayIcon = (name) => `<img class="prop" alt="" src="assets/clay/${name}.webp">`;

  function photoFrame(recipe) {
    const src = photo(recipe);
    const media = recipe.photo ? ' data-media="' + esc(recipe.photo) + '"' : "";
    return src ? '<img src="' + esc(src) + '" alt=""' + media + ">" : "";
  }

  function key(action, label, glyph, color = "", id = "", disabled = false) {
    return (
      '<button type="button" class="cook-key ' +
      color +
      '" data-cook="' +
      action +
      '" data-id="' +
      esc(id) +
      '"' +
      (disabled ? " disabled" : "") +
      ">" +
      (glyph ? icon(glyph) : "") +
      "<span>" +
      esc(label) +
      "</span></button>"
    );
  }

  function toolKey(action, label, glyph) {
    return (
      '<button type="button" class="cook-key cook-icon" data-cook="' +
      action +
      '" title="' +
      label +
      '" aria-label="' +
      label +
      '">' +
      icon(glyph) +
      "</button>"
    );
  }

  function top() {
    return `<header class="cook-top">
      ${key("back", t("Kitchen", "厨房"), "back", "cook-small")}
      <div class="cook-brand">Sizzle</div>
      ${share ? toolKey("share", t("Share menu", "分享菜单"), "share") : ""}
      ${toolKey("reset", t("Start over", "重新开始"), "restart")}
    </header>
    ${preview ? '<p class="cook-alert">' + t("Preview only. Changes will not be saved.", "当前只能预览，进度不会保存。") + "</p>" : ""}
    ${
      confirmReset
        ? `<div class="cook-alert" role="alert">
      <b>${t("Clear this meal’s checks and timers?", "清空这顿饭的勾选和计时？")}</b>
      ${key("cancel", t("Keep cooking", "保留进度"), "", "cook-small")}
      ${key("restart", t("Clear", "清空"), "", "cook-red cook-small")}
    </div>`
        : ""
    }`;
  }

  function menu() {
    return `<div class="cook-menu">${dishes
      .map(
        (recipe) => `<div class="cook-recipe">
      ${photoFrame(recipe)}
      <div><strong>${esc(title(recipe))}</strong><small>${minutes(estimate([recipe]))}</small></div>
    </div>`,
      )
      .join("")}</div>`;
  }

  function checklist(rows, field) {
    const missing = field === "bought";
    return `<div class="cook-list">${rows
      .map((item, i) => {
        const line = missing && shoppingLine(item, state.bought);
        const order = line && (line.done ? line.prior : { ...line.order, qty: line.remaining });
        const checked = missing ? line.done : state.checked.includes(checkKey(item));
        const label = ingredientName(item.key, lang);
        const clay = prop(item.key);
        const details = missing
          ? line.prior && !line.done
            ? t("Already bought ", "已买 ") + quantity(line.prior)
            : t("Use ", "用量 ") + quantity(item)
          : item.verify
            ? t("Check the quantity and unit", "请核对数量和单位")
            : item.need > 0 && (item.have > 0 || bought(item))
              ? t("On hand ", "现有 ") + quantity(item, item.have + (bought(item)?.qty || 0))
              : "";
        const heading =
          !missing && group(item) && (!i || group(rows[i - 1]) !== group(item))
            ? item.optional
              ? t("Optional", "可选食材")
              : t("Check pantry staples", "检查常备食材")
            : "";
        return `${heading ? '<p class="cook-label">' + heading + "</p>" : ""}<label>
          <input type="checkbox" data-check="${field}" value="${i}" ${checked ? "checked" : ""}>
          ${clay ? '<img src="' + clay + '" alt="">' : ""}
          <span>${esc(label)}${details ? "<small>" + esc(details) + "</small>" : ""}</span>
          <b>${esc(quantity(order || item))}</b>
        </label>`;
      })
      .join("")}</div>`;
  }

  function timeAt(offset) {
    const stamp = new Date((state.pausedAt || Date.now()) + Math.round(offset * minute));
    return [stamp.getHours(), stamp.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
  }
  function timeline(queue, prep = false) {
    return `<ol class="cook-timeline">${queue
      .map(
        (slot) => `<li>
      <time data-id="${slot.id}">${prep ? "+" + minutes(slot.start) : timeAt(slot.start)}</time>
      <div><div class="cook-row"><strong>${esc(title(dishes[slot.dish]))}</strong>
        <small>${minutes(step(slot).minutes)}</small>
      </div><p>${esc(words(slot))}</p></div>
    </li>`,
      )
      .join("")}</ol>`;
  }
  function stockCheck() {
    return verify.length
      ? `<p class="cook-meta">${t("Check units and amounts before buying", "购买前请核对单位与用量")} ·
      ${esc(verify.map((i) => ingredientName(i.key, lang) + " " + quantity(i)).join(t(", ", "、")))}</p>`
      : "";
  }

  function updateProgress() {
    const progress = el.querySelector("[data-gathered]");
    if (progress) progress.value = state.checked.length;
    const status = el.querySelector("[data-shop-status]");
    if (!status) return;
    const left = required.filter((item) => !shoppingLine(item, state.bought).done).length;
    status.textContent = left
      ? t(left + " left to buy", "还要买 " + left + " 样")
      : t("Shopping done", "采购完成");
    status.classList.toggle("ready", !left);
  }

  function prep() {
    return `<div class="cook-layout cook-prep">
      <section class="cook-ticket">
        <div class="cook-intro">${clayIcon("still-pot")}<div>
        <p class="cook-label">${t("Before cooking", "开始之前")}</p>
        <h1>${t("Prep sheet", "备菜清单")}</h1>
        <p class="cook-meta">${portions} · ${t("About ", "约 ")}${minutes(pace)}</p></div></div>
        ${menu()}
        ${options.extraAvoid ? '<p class="cook-meta">' + t("This meal excludes ", "本餐不放 ") + esc(options.extraAvoid) + "</p>" : ""}
        ${dishes.some((d) => d.lighter) ? `<p class="cook-meta">${t("Added oil and salt reduced by 25% for this meal.", "本餐食用油和盐已减量 25%。")}</p>` : ""}
        ${
          dishes.some((d) => d.batches > 1)
            ? '<p class="cook-meta">' +
              t("Divide each dish into equal batches before heating. ", "下锅前按批次均分食材和调料。") +
              esc(
                dishes
                  .filter((d) => d.batches > 1)
                  .map((d) => title(d) + " × " + d.batches + t(" batches", " 批"))
                  .join(" · "),
              ) +
              "</p>"
            : ""
        }
        ${
          dishes.length > 1
            ? `<details><summary>${t("Cooking order", "下锅顺序")} · ${minutes(pace)}</summary>
          <p class="cook-meta">${t("Times are from the start of cooking.", "从开始做饭算起，按预计时间安排。")}</p>
          ${timeline(plan(dishes), true)}</details>`
            : ""
        }
        ${
          required.length || verify.length
            ? `<section class="cook-buy">
          <div class="cook-row">
            <h2>${clayIcon("basket")}${t("Shopping", "采购清单")}</h2>
            ${required.length ? '<span data-shop-status role="status"></span>' : ""}
            ${supports("files.save") ? toolKey("download", t("Save shopping list", "导出购物清单"), "save") : ""}
          </div>
          ${required.length ? `<p class="cook-meta">${t("Check off items you bought. Review stock after cooking.", "买好后打勾，做好这餐再核对库存。")}</p>` : ""}
          ${checklist(required, "bought")}
          ${stockCheck()}
        </section>`
            : ""
        }
        ${key("start", t("Start cooking", "开始做饭"), "play", "cook-red cook-main", "", !count)}
      </section>
      <section class="cook-sheet">
        <div class="cook-row">
          <h2>${clayIcon("list")}${t("Gather ingredients", "备齐食材")}</h2>
          <span class="cook-tag" data-total>${state.checked.length} / ${shopping.length}</span>
        </div>
        <progress data-gathered aria-label="${t("Ingredients ready", "已备食材")}" value="${state.checked.length}" max="${shopping.length}"></progress>
        ${checklist(shopping, "checked")}
        ${key("start", t("Start cooking", "开始做饭"), "play", "cook-green cook-main", "", !count)}
      </section>
    </div>`;
  }

  function toolText(slot) {
    return { board: t("Prep", "切配"), pan: t("Pan", "炒锅"), pot: t("Pot", "煮锅") }[step(slot).tool] || "";
  }

  function timer(slot) {
    const left = slot.until - (state.pausedAt || Date.now());
    return `<div class="cook-clock${left <= 0 ? " cook-due" : ""}" data-deadline="${esc(slot.until)}">
      <span>${clock(left)}</span>
      <b>${t("Check now", "到时间了")}</b>
    </div>`;
  }

  function actions(slot) {
    const disabled = !!state.pausedAt;
    const timing = slot.until != null;
    return `<div class="cook-actions">
      ${
        timing
          ? key("extend", t("+1 min", "+1 分"), "", "cook-small", slot.id, disabled) +
            key("extend5", t("+5 min", "+5 分"), "", "cook-small", slot.id, disabled)
          : key("time", t("Start timer", "开始计时"), "clock", "cook-green", slot.id, disabled)
      }
      ${key("done", t("Done", "完成"), "check", timing ? "cook-red" : "", slot.id, disabled)}
    </div>`;
  }

  function current(slot) {
    const dish = dishes[slot.dish];
    const part = step(slot);
    const amountList = batchIngredients(dish, servings, part);
    return `<section class="cook-ticket">
      <div class="cook-recipe">
        ${photoFrame(dish)}
        <div>
          <p class="cook-label">${[toolText(slot), part.passive ? t("Waiting", "等待") : "", slot.step + 1 + " / " + dish.steps.length].filter(Boolean).join(" · ")}</p>
          <h1>${esc(title(dish))}</h1>
        </div>
      </div>
      <p class="cook-step">${esc(words(slot))}</p>
      <div class="cook-row cook-extras">
        ${speech ? key("speak", t("Read step", "朗读步骤"), "speaker", "cook-small", slot.id, speaking) : ""}
        ${state.previous ? key("undo", t("Undo", "撤销"), "undo", "cook-small", "", !!state.pausedAt) : ""}
      </div>
      <details>
        <summary>${part.batch ? batchLabel(part, lang) + t("Ingredients for this batch", "本批用量") : t("Ingredients", "食材用量") + " · " + portions}</summary>
        <dl>${amountList.map((item) => `<div><dt>${esc(ingredientName(item.key, lang))}</dt><dd>${esc(quantity(item))}</dd></div>`).join("")}</dl>
      </details>
    </section>`;
  }

  function waiting(slot) {
    return `<section class="cook-simmer" data-wait="${slot.id}">
      <div class="cook-row"><strong>${esc(title(dishes[slot.dish]))}</strong>${timer(slot)}</div>
      <p>${esc(words(slot))}</p>
      ${actions(slot)}
    </section>`;
  }

  function sideStart(slot) {
    return `<section class="cook-row cook-wait">
      <div>
        <strong>${t("Start ", "接着做")}${esc(title(dishes[slot.dish]))}</strong>
        <small>${timeAt(slot.start)} · ${t("in ", "还剩 ")}<b data-until-start>${clock(slot.start * minute)}</b></small>
      </div>
      ${key("early", t("Start early", "提前开始"), "play", "cook-green", slot.id, !!state.pausedAt)}
    </section>`;
  }

  function activeTimers(parallel) {
    if (!parallel.length) return "";
    return `<div class="cook-jumps">${parallel
      .map(
        (slot) => `<button type="button" data-cook="jump" data-id="${slot.id}">
      <span>${esc(title(dishes[slot.dish]))}</span>${timer(slot)}
    </button>`,
      )
      .join("")}</div>`;
  }

  function run() {
    const { first, parallel, queue, remaining, upcoming } = kitchen(dishes, state, Date.now());
    lastUpcoming = upcoming?.id || "";
    const paused = !!state.pausedAt;
    return `<section class="cook-bar">
      <div>
        <b>${state.completed.length} / ${count} ${t("steps", "步")}</b>
        <span class="cook-meta" data-remaining>${paused ? t("Paused", "已暂停") : t("About ", "约剩 ") + minutes(remaining) + t(" left", "")}</span>
      </div>
      ${key("pause", paused ? t("Resume", "继续") : t("Pause", "暂停"), paused ? "play" : "pause", "cook-small")}
      <progress value="${state.completed.length}" max="${count}" aria-label="${t("Steps finished", "已完成步骤")}"></progress>
    </section>
    <div class="cook-layout cook-live">
      ${current(first)}
      <div class="cook-dock">
        ${upcoming ? sideStart(upcoming) : ""}
        ${activeTimers(parallel)}
        <div class="cook-row cook-countdown">
          ${clayIcon("timer")}<strong>${esc(title(dishes[first.dish]))}</strong>
          ${first.until ? timer(first) : "<b>" + minutes(step(first).minutes) + "</b>"}
        </div>
        ${actions(first)}
      </div>
      <section class="cook-sheet">
        ${parallel.map(waiting).join("")}
        <h2 class="cook-next">${clayIcon("still-pan")}${t("Up next", "接下来")}</h2>
        ${queue.length ? timeline(queue) : '<p class="cook-meta">' + t("No more steps queued.", "这是最后的步骤了。") + "</p>"}
        <p class="cook-meta">${t("Keep this view open for timer alerts. Check each dish yourself.", "请保持页面打开以接收计时提示，出锅前请自行确认。")}</p>
      </section>
    </div>`;
  }

  function reviewStock() {
    if (preview) return "";
    const before = addPurchases(pantry, purchasesToAdd());
    const after = consumeStock(before, dishes, servings);
    const rows = [];
    const sum = (items, item) =>
      items.filter((i) => !i.estimated && kind(i) === kind(item)).reduce((total, i) => total + i.qty, 0);
    const seen = new Set();
    for (const item of before) {
      const id = kind(item);
      if (seen.has(id) || item.estimated) continue;
      seen.add(id);
      const total = sum(before, item),
        left = sum(after, item);
      if (total === left && (!bought(item) || alreadyCounted.has(id))) continue;
      rows.push(`<div><dt>${esc(ingredientName(item.key, lang))}</dt>
        <dd>${esc(quantity(item, total))} → ${esc(quantity(item, left))}</dd></div>`);
    }
    if (!rows.length && !state.bought.length) return stockCheck();
    return `<div class="cook-stock">
      <label><input type="checkbox" data-deduct ${deduct ? "checked" : ""} ${finishing ? "disabled" : ""}>
        ${t("Update my pantry when saving", "保存时一起更新库存")}</label>
      <p class="cook-meta">${t(
        "Count checked purchases and subtract measured ingredients. Optional and uncertain amounts stay unchanged.",
        "先计入勾选的采购，再扣除这餐用量。可选和待核对的食材不扣减。",
      )}</p>
      ${state.bought.length ? `<p class="cook-meta">${t("Bought", "已购")} · ${esc(state.bought.map((item) => ingredientName(item.key, lang) + " " + quantity(item)).join(t(", ", "、")))}</p>` : ""}
      <details ${deduct ? "open" : ""}><summary>${t("After shopping → Left", "购入后 → 剩余")}</summary>
        ${
          state.bought.length
            ? `<p class="cook-meta">${t("Uncheck purchases already added to your pantry.", "如已手动补入库存，请取消对应勾选。")}</p>
          ${state.bought
            .map(
              (item, i) => `<label>
            <input type="checkbox" data-purchase="${i}" ${alreadyCounted.has(kind(item)) ? "" : "checked"} ${finishing ? "disabled" : ""}>
            ${esc(ingredientName(item.key, lang))} +${esc(quantity(item))}
          </label>`,
            )
            .join("")}`
            : ""
        }
        <dl>${rows.join("")}</dl>${stockCheck()}
      </details>
    </div>`;
  }

  function review() {
    return `<div class="cook-layout cook-review">
      <section class="cook-ticket">
        <div class="cook-intro">${clayIcon("still-pan")}<div>
        <p class="cook-label">${t("Served", "已上桌")}</p>
        <h1>${t("Today’s menu", "今日菜单")}</h1>
        <p class="cook-meta">${portions} · ${minutes(state.minutes)}</p></div></div>
        ${menu()}
        ${state.previous ? key("undo", t("Undo last step", "撤销最后一步"), "undo", "cook-small", "", finishing) : ""}
      </section>
      <section class="cook-sheet">
        <h2 class="cook-journal">${clayIcon("book")}${t("Tasting notes", "餐后手记")}</h2>
        <div class="cook-stars">${[1, 2, 3, 4, 5]
          .map(
            (n) => `<button type="button" data-cook="rate"
          aria-label="${n + t(" out of 5", " 星")}" aria-pressed="${n === state.rating}" class="${n <= state.rating ? "cook-lit" : ""}"
          data-id="${n}" ${finishing ? "disabled" : ""}><svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24"><path d="M12 2.2l3 6.2 6.8 1-4.9 4.8 1.1 6.8-6-3.2L6 21l1.1-6.8-4.9-4.8 6.8-1z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></button>`,
          )
          .join("")}</div>
        <label class="cook-note">${t("For next time", "下次记得")}
          <textarea rows="2" maxlength="500" ${finishing ? "disabled" : ""} placeholder="${t("What would you change?", "比如：少放糖，多留点汤汁。")}">${esc(state.note)}</textarea>
        </label>
        ${reviewStock()}
        ${
          preview
            ? key("back", t("Back to kitchen", "返回厨房"), "back", "cook-green cook-main")
            : key(
                "finish",
                t("Save to history", "保存到做饭记录"),
                "check",
                "cook-red cook-main",
                "",
                finishing,
              )
        }
      </section>
    </div>`;
  }

  function render(scroll = false) {
    if (closed) return;
    const focus = el.querySelector("button:focus");
    const open = !scroll && el.querySelector("details")?.open;
    if (!canWrite()) preview = true;
    const view = state.phase === "prep" ? prep() : state.phase === "review" ? review() : run();
    el.innerHTML = '<div class="cook-wrap">' + top() + view + "</div>";
    hydrate(el);
    if (state.phase === "prep") updateProgress();
    if (scroll) el.scrollTop = 0;
    if (open && el.querySelector("details")) el.querySelector("details").open = true;
    if (focus && !scroll) {
      const next = [...el.querySelectorAll("button")].find(
        (btn) => btn.dataset.cook === focus.dataset.cook && btn.dataset.id === focus.dataset.id,
      );
      next?.focus({ preventScroll: true });
    }
  }

  function tick() {
    if (closed || state.phase !== "run" || state.pausedAt) return;
    const now = Date.now();
    for (const node of el.querySelectorAll("[data-deadline]")) {
      const left = Number(node.dataset.deadline) - now;
      const time = clock(left);
      if (node.firstElementChild.textContent !== time) node.firstElementChild.textContent = time;
      node.classList.toggle("cook-due", left <= 0);
    }
    for (const slot of state.running) {
      if (slot.until <= now && !sounded.has(slot.id + slot.until)) {
        sounded.add(slot.id + slot.until);
        notify(t("Check ", "请查看") + title(dishes[slot.dish]));
      }
    }
    const remaining = el.querySelector("[data-remaining]");
    if (remaining) {
      const live = kitchen(dishes, state, now);
      if (lastUpcoming === live.first.id)
        notify(t("Time to start ", "现在开始做") + title(dishes[live.first.dish]));
      if (el.querySelector('.cook-dock [data-cook="done"]')?.dataset.id !== live.first.id)
        return render(true);
      if ((live.upcoming?.id || "") !== lastUpcoming) return render();
      if (live.upcoming)
        el.querySelector("[data-until-start]").textContent = clock(live.upcoming.start * minute);
      const labels = el.querySelectorAll(".cook-timeline time");
      if (live.queue.some((slot, i) => labels[i]?.dataset.id !== slot.id)) return render();
      live.queue.forEach((slot, i) => {
        const label = timeAt(slot.start);
        if (labels[i] && labels[i].textContent !== label) labels[i].textContent = label;
      });
      const text = t("About ", "约剩 ") + minutes(live.remaining) + t(" left", "");
      if (remaining.textContent !== text) remaining.textContent = text;
    }
  }

  async function speak(slot, target) {
    if (!slot || speaking) return;
    speaking = true;
    target.disabled = true;
    try {
      const text = words(slot);
      if (supports("speech.speak")) {
        await globalThis.cove.speech.speak({ text, language: t("en-US", "zh-CN") });
      } else {
        await globalThis.cove.speech.read({ text, language: lang });
      }
    } catch {
      if (!closed) notify(t("Check voice access in Cove.", "请检查 Cove 的朗读权限。"));
    } finally {
      speaking = false;
      if (!closed) el.querySelector('[data-cook="speak"]')?.removeAttribute("disabled");
    }
  }

  async function download() {
    const text = required
      .map((item) => {
        const line = shoppingLine(item, state.bought);
        return (
          "- [" +
          (line.done ? "x" : " ") +
          "] " +
          ingredientName(item.key, lang) +
          t(" · buy ", " · 采购 ") +
          quantity(line.done ? line.prior : { ...line.order, qty: line.remaining }) +
          t(" · use ", " · 用量 ") +
          quantity(item)
        );
      })
      .concat(
        verify.map(
          (item) =>
            t("Verify quantity and unit", "请核对数量和单位") +
            " · " +
            ingredientName(item.key, lang) +
            t(" · use ", " · 用量 ") +
            quantity(item),
        ),
      )
      .join("\n");
    try {
      const result = await globalThis.cove.files.save({ name: "sizzle-shopping.txt", text });
      if (result?.downloaded && !closed) notify(t("Download started.", "已开始下载。"));
    } catch {
      if (!closed) notify(t("Check file access in Cove.", "请检查 Cove 的文件权限。"));
    }
  }

  function remember() {
    const { completed, running } = state;
    state.previous = structuredClone({ completed, running });
  }

  function begin(slot, now) {
    state.running.push({
      id: slot.id,
      dish: slot.dish,
      step: slot.step,
      until: now + step(slot).minutes * minute,
    });
  }

  async function click(event) {
    const target = event.target.closest("button[data-cook]");
    if (!target || target.disabled || finishing) return;
    const { cook, id } = target.dataset;
    const now = Date.now();
    const current = state.running.find((slot) => slot.id === id);
    const first = () => kitchen(dishes, state, now).first;
    let scroll = false;

    switch (cook) {
      case "back":
        if (noteTimer) persist();
        return back();
      case "share":
        if (noteTimer) persist();
        return share();
      case "jump":
        el.querySelector(`[data-wait="${id}"]`)?.scrollIntoView({ block: "center" });
        return;
      case "reset":
        confirmReset = !confirmReset;
        return render();
      case "cancel":
        confirmReset = false;
        return render();
      case "restart":
        confirmReset = false;
        sounded.clear();
        state = restoreCooking(original, servings, shopping);
        state.batchTiming = !legacy;
        deduct = false;
        alreadyCounted.clear();
        scroll = true;
        break;
      case "download":
        return download();
      case "start":
        state.phase = "run";
        state.startedAt = now;
        begin(first(), now);
        scroll = true;
        break;
      case "pause":
        if (state.pausedAt && state.previous) {
          for (const timer of state.previous.running) timer.until += Math.max(0, now - state.pausedAt);
        }
        pauseOrResume(state, now);
        break;
      case "early":
      case "time": {
        const live = kitchen(dishes, state, now);
        const slot = cook === "early" && live.upcoming ? live.upcoming : live.first;
        if (state.pausedAt || !slot || slot.id !== id || current) return render();
        remember();
        begin(slot, now);
        scroll = true;
        break;
      }
      case "extend":
      case "extend5":
        if (!current || state.pausedAt) return;
        remember();
        current.until = Math.max(now, current.until) + (cook === "extend" ? 1 : 5) * minute;
        break;
      case "speak":
        if (first()?.id !== id) return render();
        return speak(first(), target);
      case "done":
        if (state.pausedAt || (!current && first()?.id !== id)) return render();
        remember();
        state.running = state.running.filter((slot) => slot.id !== id);
        state.completed.push(id);
        if (state.completed.length === count) {
          state.minutes = Math.max(1, Math.ceil((now - state.startedAt) / minute));
          state.phase = "review";
        }
        scroll = true;
        break;
      case "undo":
        if (!state.previous || state.pausedAt) return;
        Object.assign(state, state.previous);
        delete state.previous;
        state.phase = "run";
        scroll = true;
        break;
      case "rate":
        state.rating = state.rating === +id ? 0 : +id;
        break;
      case "finish":
        if (!canWrite() || preview) return render();
        if (noteTimer) persist();
        finishing = true;
        render();
        try {
          await finish({
            rating: state.rating,
            note: state.note.trim(),
            minutes: state.minutes,
            deduct,
            bought: structuredClone(purchasesToAdd()),
          });
        } catch {
          notify(t("Could not save dinner. Try again.", "未能保存，请重试。"));
        } finally {
          finishing = false;
          if (!closed) render();
        }
        return;
      default:
        return;
    }
    persist();
    render(scroll);
  }

  function change(event) {
    const { dataset, value, checked } = event.target;
    if (dataset.purchase !== undefined) {
      const id = kind(state.bought[+dataset.purchase]);
      if (checked) alreadyCounted.delete(id);
      else alreadyCounted.add(id);
      state.alreadyCounted = [...alreadyCounted];
      persist();
      el.querySelector(".cook-stock").outerHTML = reviewStock();
      el.querySelector(".cook-stock details").open = true;
      el.querySelector(`[data-purchase="${dataset.purchase}"]`)?.focus({ preventScroll: true });
    } else if (dataset.deduct !== undefined) {
      deduct = checked;
      el.querySelector(".cook-stock details").open = checked;
    } else if (dataset.check === "checked" || dataset.check === "bought") {
      if (dataset.check === "bought") {
        const item = required[+value];
        state.bought = markPurchase(state.bought, item, checked);
        const list = el.querySelector(".cook-buy .cook-list");
        list.outerHTML = checklist(required, "bought");
        el.querySelector(".cook-sheet .cook-list").outerHTML = checklist(shopping, "checked");
        el.querySelector('[data-check="bought"][value="' + value + '"]')?.focus({ preventScroll: true });
      } else {
        const id = checkKey(shopping[+value]);
        state.checked = state.checked.filter((i) => i !== id);
        if (checked) state.checked.push(id);
      }
      updateProgress();
      el.querySelector("[data-total]").textContent = state.checked.length + " / " + shopping.length;
      persist();
    }
  }

  function note(event) {
    if (event.target.tagName !== "TEXTAREA") return;
    state.note = event.target.value;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(persist, 350);
  }

  render(true);
  tick();
  el.addEventListener("click", click);
  el.addEventListener("input", note);
  el.addEventListener("change", change);
  const interval = setInterval(tick, 1000);
  return () => {
    closed = true;
    clearInterval(interval);
    if (noteTimer) persist();
    el.removeEventListener("click", click);
    el.removeEventListener("input", note);
    el.removeEventListener("change", change);
  };
}
