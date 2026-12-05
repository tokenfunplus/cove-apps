import {
  allDays,
  dailyPlan,
  filterMedicines,
  localDate,
  stockFlags,
} from "./model.js";
import {
  initialize,
  readCabinet,
  changeCheck,
  readLanguage,
  saveLanguage,
} from "./store.js";
import { t, dateLabel, dayName } from "./i18n.js";
import { html, icon } from "./ui.js";
import { reviewItems } from "./review.js";
import { openEditor } from "./editor.js";

const $ = (selector) => document.querySelector(selector);
let lang = "en",
  tab = "today",
  attention = false,
  query = "",
  busy = false;
let data,
  request = 0,
  timer;
const tr = (key) => t(key, lang);
const byId = (id) => data.medicines.find((m) => m.id === id);
const flagsFor = (m) => stockFlags(m, data.date);
const tags = (m) =>
  flagsFor(m)
    .map((f) => `<span class="flag ${f}">${tr(f)}</span>`)
    .join(" ");
const button = (action, label, glyph, klass = "secondary") =>
  `<button type="button" class="${klass}" data-do="${action}">${glyph ? icon(glyph) : ""}${tr(label)}</button>`;
function notice(key) {
  clearTimeout(timer);
  $("#notice").textContent = tr(key);
  $("#notice").classList.add("show");
  timer = setTimeout(() => $("#notice").classList.remove("show"), 4200);
}
function medicineCount(n) {
  return `${n} ${tr(n === 1 ? "single" : "items")}`;
}
function drawHeader() {
  document.documentElement.lang = lang;
  $("#tabs").setAttribute("aria-label", lang === "en" ? "Workspace" : "工作区");
  $("#tabs").innerHTML = ["today", "cabinet"]
    .map(
      (k) =>
        `<button type="button" data-tab="${k}" aria-pressed="${tab === k}">${icon(k === "today" ? "sun" : "shelf")}${tr(k)}</button>`,
    )
    .join("");
  $("#language").textContent = lang === "en" ? "简体中文" : "English";
  const empty = data.medicines.length === 0;
  const title = tab === "cabinet" ? "shelf" : empty ? "welcome" : "heading";
  const next = dailyPlan(data.medicines, data.marks, data.date).find(
    (slot) => !slot.taken,
  );
  const summary =
    tab === "cabinet"
      ? tr("shelfText")
      : empty
        ? tr("welcomeText")
        : next
          ? tr("next") + " · " + next.time + " · " + next.med.name
          : tr(
              dailyPlan(data.medicines, data.marks, data.date).length
                ? "complete"
                : "noPlan",
            );
  $("#hero").innerHTML =
    `<div class="hero-copy"><div class="dateline">${icon("sun")}${html(dateLabel(data.date, lang))}</div>
    <h1>${tr(title)}</h1><p>${html(summary)}</p>
    ${button("add", "add", "plus", "primary")}</div><div class="hero-photo"><img src="cabinet.webp" alt=""></div>`;
}
function emptyState(title, body, glyph) {
  return `<div class="empty-state"><span class="empty-icon">${icon(glyph)}</span><div><h3>${tr(title)}</h3>${body ? `<p>${tr(body)}</p>` : ""}</div></div>`;
}
function doseRow({ med, time, taken }) {
  const key = med.id + "/" + time;
  return `<li class="dose-row ${taken ? "is-taken" : ""}"><time>${html(time)}</time><div class="dose-copy"><h3>${html(med.name)}</h3><p>${html(med.dose)}</p>${tags(med)}</div>
    <button type="button" class="mark" aria-pressed="${taken}" aria-label="${html(tr(taken ? "taken" : "mark") + " · " + med.name + " · " + time)}" data-mark="${html(key)}">${icon(taken ? "check" : "plus")}<span>${tr(taken ? "taken" : "mark")}</span></button></li>`;
}
function checkCard() {
  const flagged = data.medicines.filter((m) => flagsFor(m).length);
  return `<section class="side-card"><div class="side-title">${icon("box")}<h2>${tr("status")}</h2><span class="total">${flagged.length}</span></div>
    ${
      flagged.length
        ? `<ul class="attention-list">${flagged
            .slice(0, 3)
            .map(
              (m) =>
                `<li><button type="button" class="item-link" data-edit="${m.id}"><strong>${html(m.name)}</strong>${tags(m)}</button></li>`,
            )
            .join("")}</ul>
    ${button("attention", "attentionLink", "arrow", "text-btn")}`
        : emptyState("quiet", "quietText", "leaf")
    }</section>`;
}
function drawToday() {
  const plan = dailyPlan(data.medicines, data.marks, data.date);
  const done = plan.filter((s) => s.taken).length;
  return `<div class="dashboard"><section class="log sheet"><div class="section-head"><div><small>${tr("today")}</small><h2>${tr("routine")}</h2></div>
    <span class="meter" aria-label="${done} / ${plan.length} ${tr("recorded")}"><i style="--fill:${plan.length ? (100 * done) / plan.length : 0}%"></i>${done} / ${plan.length} ${tr("recorded")}</span></div>
    ${plan.length ? `<ol class="dose-list">${plan.map(doseRow).join("")}</ol>` : emptyState("noPlan", "noPlanText", "clock")}</section>
    <aside>${checkCard()}<section class="side-card chat-tip"><div class="side-title">${icon("chat")}<h2>${tr("share")}</h2></div><p>${html(tr("shareHint"))}</p></section></aside></div>`;
}
function shelfCards() {
  const meds = filterMedicines(data.medicines, query).filter(
    (m) => !attention || flagsFor(m).length,
  );
  if (!meds.length)
    return emptyState(
      data.medicines.length ? "noMatch" : "empty",
      data.medicines.length ? "" : "emptyText",
      "shelf",
    );
  return `<div class="shelf-grid">${meds
    .map(
      (m) => `<button type="button" class="medicine-tile" data-edit="${m.id}">
    <span class="tile-top"><span class="tile-icon">${icon("bottle")}</span><span>${html(m.times.length ? (m.days.length === allDays.length ? tr("everyDay") : m.days.map((d) => dayName(d, lang)).join(" ")) : tr("unscheduled"))}</span></span>
    <strong>${html(m.name)}</strong><span class="place">${icon("pin")}${html(m.place || tr("locationUnknown"))}</span>
    <span class="tile-bottom"><span>${m.stock === null ? tr("amountUnknown") : html(m.stock) + " " + tr("units")}</span>${tags(m)}${icon("arrow")}</span></button>`,
    )
    .join("")}</div>`;
}
function drawShelf() {
  return `<section class="sheet shelf"><div class="section-head"><div><small>${medicineCount(data.medicines.length)}</small><h2>${tr("cabinet")}</h2></div>
    <label class="search">${icon("search")}<input id="query" aria-label="${tr("search")}" placeholder="${tr("search")}" value="${html(query)}"></label></div>
    <div class="filters">${["all", "attention"].map((key, i) => `<button type="button" data-filter="${key}" aria-pressed="${attention === !!i}">${tr(key)}</button>`).join("")}</div><div id="tiles">${shelfCards()}</div></section>`;
}
function render() {
  drawHeader();
  $("#content").innerHTML = tab === "today" ? drawToday() : drawShelf();
  $("#content").setAttribute("aria-busy", "false");
}
async function reload(force = true) {
  const sequence = ++request;
  const fresh = await readCabinet();
  if (sequence !== request) return;
  if (
    !force &&
    data?.date === fresh.date &&
    JSON.stringify(data.medicines) === JSON.stringify(fresh.medicines) &&
    data.marks.size === fresh.marks.size &&
    [...fresh.marks].every((key) => data.marks.has(key))
  )
    return;
  const focus = document.activeElement;
  const key = focus?.id,
    pos = focus?.selectionStart;
  data = fresh;
  render();
  if (key === "query") {
    $("#query")?.focus({ preventScroll: true });
    $("#query")?.setSelectionRange(pos, pos);
  }
}
function go(next) {
  tab = next;
  render();
  $(`[data-tab="${next}"]`).focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function editor(med, trigger) {
  openEditor({
    med,
    lang,
    trigger,
    onSaved: async (status, id) => {
      await reload();
      notice(status);
      const target = $(`[data-edit="${id}"]`) ?? $('[data-do="add"]');
      target?.focus({ preventScroll: true });
    },
  });
}
document.addEventListener("click", async (event) => {
  const b = event.target.closest("button");
  if (!b || !data || busy || b.closest("dialog")) return;
  if (b.dataset.tab) {
    attention = false;
    query = "";
    go(b.dataset.tab);
    return;
  }
  if (b.dataset.do === "add") return editor(null, b);
  if (b.dataset.edit) return editor(byId(b.dataset.edit), b);
  if (b.dataset.do === "attention") {
    attention = true;
    query = "";
    go("cabinet");
    return;
  }
  if (b.dataset.filter) {
    attention = b.dataset.filter === "attention";
    render();
    $(`[data-filter="${b.dataset.filter}"]`).focus({ preventScroll: true });
    return;
  }
  busy = true;
  try {
    if (b.id === "language") {
      const next = lang === "en" ? "zh-CN" : "en";
      await saveLanguage(next);
      lang = next;
      render();
      $("#language").focus({ preventScroll: true });
    } else if (b.dataset.mark) {
      const key = b.dataset.mark,
        [id, time] = key.split("/"),
        taken = !data.marks.has(key);
      b.setAttribute("aria-busy", "true");
      const ok = await changeCheck(id, byId(id).rev, data.date, time, taken);
      await reload();
      notice(ok ? (taken ? "marked" : "undone") : "conflict");
      $(`[data-mark="${key}"]`)?.focus({ preventScroll: true });
    }
  } catch {
    notice("error");
  } finally {
    busy = false;
    b.removeAttribute("aria-busy");
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "query") {
    query = e.target.value;
    $("#tiles").innerHTML = shelfCards();
  }
});
async function boot() {
  await cove.ready;
  await initialize();
  lang = await readLanguage();
  await reload();
  cove.actions.register("cabinet.review", async () =>
    reviewItems(await readCabinet(), await readLanguage()),
  );
  cove.actions.register("cabinet.find", async ({ query }) =>
    reviewItems(await readCabinet(), await readLanguage(), query),
  );
  const liveRefresh = () => {
    if (!document.hidden && !busy && !$("#editor").open)
      reload(false).catch(() => notice("error"));
  };
  window.addEventListener("focus", liveRefresh);
  document.addEventListener("visibilitychange", liveRefresh);
  setInterval(liveRefresh, 30000);
}
boot().catch(() => {
  $("#content").textContent = tr("loadError");
  $("#content").setAttribute("aria-busy", "false");
});
