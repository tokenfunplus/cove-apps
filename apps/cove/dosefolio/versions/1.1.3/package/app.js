import {
  familyView,
  restockView,
  restockButton,
  householdTask,
} from "./household.js";
import { picture } from "./art.js";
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
  status = "",
  place = "",
  purchasedOpen = false,
  query = "",
  busy = false;
let data,
  request = 0,
  timer;
const tr = (key) => t(key, lang);
const byId = (id) => data.medicines.find((m) => m.id === id);
const flagsFor = (m) => stockFlags(m, data.expiryDay);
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
  $("#tabs").innerHTML = ["today", "cabinet", "expiryTab", "supplies", "family"]
    .map(
      (k) =>
        `<button type="button" data-tab="${k}" aria-pressed="${tab === k}">${tr(k)}</button>`,
    )
    .join("");
  $("#language").textContent = lang === "en" ? "简体中文" : "English";
  const empty = data.medicines.length === 0;
  const title =
    {
      cabinet: "shelf",
      expiryTab: "expiryTitle",
      supplies: "restockTitle",
      family: "family",
    }[tab] || (empty ? "welcome" : "heading");
  const next = dailyPlan(data.medicines, data.marks, data.date).find(
    (slot) => !slot.taken,
  );
  const summary =
    tab === "family"
      ? tr("familyText")
      : tab === "supplies"
        ? tr("restockText")
        : tab === "expiryTab"
          ? tr("expiryText")
          : tab === "cabinet"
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
    ${tab === "family" ? (data.profile.id === "owner" ? '<button class="primary" data-task="profile" data-id="">' + icon("plus") + tr("addMember") + "</button>" : "") : tab === "supplies" ? '<button class="primary" data-task="restock" data-id="">' + icon("plus") + tr("manual") + "</button>" : button("add", "add", "plus", "primary")}
</div>${tab === "family" ? `<div class="hero-family" aria-hidden="true">${[...(data.profiles.length > 1 ? data.profiles.slice(0, 3).map((p) => p.avatar) : [data.profile.avatar, "child-3", "senior-2"])].map((k) => picture(k, true)).join("")}</div>` : '<picture class="hero-art"><source media="(max-width: 960px)" srcset="art/box.webp"><img src="cabinet.webp" alt=""></picture>'}
`;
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
                `<li><button type="button" class="item-link" data-edit="${html(m.id)}"><strong>${html(m.name)}</strong>${tags(m)}</button></li>`,
            )
            .join("")}</ul>
    ${button("attention", "attentionLink", "arrow", "text-btn")}`
        : emptyState("quiet", "quietText", "leaf")
    }</section>`;
}
function drawToday() {
  const plan = dailyPlan(data.medicines, data.marks, data.date);
  const done = plan.filter((s) => s.taken).length;
  return `<div class="dashboard"><section class="log sheet"><div class="section-head"><div><button class="profile-chip" type="button" data-do="family" aria-label="${html(tr("switchHint") + " · " + (data.profile.name || tr("self")))}">${picture(data.profile.avatar, true)}${html(data.profile.name || tr("self"))}${icon("arrow")}</button><h2>${tr("routine")}</h2></div>
    <span class="meter" aria-label="${done} / ${plan.length} ${tr("recorded")}"><i style="--fill:${plan.length ? (100 * done) / plan.length : 0}%"></i>${done} / ${plan.length} ${tr("recorded")}</span></div>
    ${plan.length ? `<ol class="dose-list">${plan.map(doseRow).join("")}</ol>` : emptyState("noPlan", "noPlanText", "clock")}</section>
    <aside>${checkCard()}<section class="side-card chat-tip"><div class="side-title">${icon("chat")}<h2>${tr("share")}</h2></div><p>${html(tr("shareHint"))}</p></section></aside></div>`;
}
function shelfCards() {
  const meds = matching();
  if (tab === "expiryTab") {
    const groups = ["expired", "expiring"]
      .map((flag) => {
        const items = meds
          .filter((m) => flagsFor(m).includes(flag))
          .sort(
            (a, b) =>
              a.expiry.localeCompare(b.expiry) || a.name.localeCompare(b.name),
          );
        if (!items.length) return "";
        return `<section class="expiry-group"><h3>${tr(flag)} <span>${items.length}</span></h3>${items.map((m) => `<article class="shop-row">${picture(m.icon)}<div class="grow"><button class="name-link" data-edit="${html(m.id)}">${html(m.name)}</button><small>${html(m.expiry + " · " + (m.place || tr("defaultPlace")))}</small><div>${tags(m)}</div></div><div class="row-actions">${restockButton(data, m, lang)}</div></article>`).join("")}</section>`;
      })
      .join("");
    return groups || emptyState("noDates", "noExpiryText", "leaf");
  }
  if (!meds.length)
    return emptyState(
      data.medicines.length ? "noMatch" : "empty",
      data.medicines.length ? "" : "emptyText",
      "shelf",
    );
  return `<div class="shelf-grid">${meds
    .map(
      (
        m,
      ) => `<article class="med-card"><button type="button" class="medicine-tile" data-edit="${html(m.id)}">
    <span class="tile-top"><span class="tile-icon">${picture(m.icon)}</span><span>${html(m.times.length ? (m.days.length === allDays.length ? tr("everyDay") : m.days.map((d) => dayName(d, lang)).join(" ")) : tr("unscheduled"))}</span></span>
    <strong>${html(m.name)}</strong><span class="place">${icon("pin")}${html(m.place || tr("defaultPlace"))}</span>
    <span class="tile-bottom"><span>${m.stock === null ? tr("amountUnknown") : html(m.stock) + " " + html(m.unit || tr("units"))}</span>${tags(m)}${icon("arrow")}</span></button><div class="tile-shop">${restockButton(data, m, lang)}</div></article>`,
    )
    .join("")}</div>`;
}
function matching() {
  const found = filterMedicines(
    data.medicines.map((m) =>
      m.place ? m : { ...m, place: tr("defaultPlace") },
    ),
    query,
  );
  return found.filter(
    (m) =>
      (!place || m.location === place) &&
      (!attention || flagsFor(m).length) &&
      (!status ||
        (status === "inList"
          ? data.restocks.some((r) => !r.done && r.medicine === m.id)
          : flagsFor(m).includes(status))),
  );
}
function drawShelf() {
  const expiry = tab === "expiryTab";
  const counts = [
    ["allStock", data.medicines.length],
    [
      "expired",
      data.medicines.filter((m) => flagsFor(m).includes("expired")).length,
    ],
    [
      "expiringShort",
      data.medicines.filter((m) => flagsFor(m).includes("expiring")).length,
    ],
    [
      "lowShort",
      data.medicines.filter((m) => flagsFor(m).includes("lowStock")).length,
    ],
    ["toBuy", data.restocks.filter((r) => !r.done).length],
  ];
  return `<section class="sheet shelf">${!expiry && data.medicines.length ? `<div class="stock-counts">${counts.map(([key, n]) => `<div><b>${n}</b><small>${tr(key)}</small></div>`).join("")}</div>` : ""}
 <div class="section-head"><div><small>${expiry ? tr("cabinet") : medicineCount(data.medicines.length)}</small><h2>${tr(expiry ? "expiryTab" : "cabinet")}</h2></div>
 <label class="search">${icon("search")}<input id="query" aria-label="${tr("search")}" placeholder="${tr("search")}" value="${html(query)}"></label></div>
 <div class="shelf-tools">${expiry ? "" : `<div class="filters">${["all", "attention"].map((k, i) => `<button data-filter="${k}" aria-pressed="${attention === !!i}">${tr(i ? k : "allMeds")}</button>`).join("")}</div><select id="status-filter" aria-label="${tr("anyStatus")}"><option value="">${tr("anyStatus")}</option>${["expired", "expiring", "emptyStock", "lowStock", "inList"].map((k) => `<option value="${k}" ${status === k ? "selected" : ""}>${tr(k)}</option>`).join("")}</select>`}
 <select id="place-filter" aria-label="${tr("place")}"><option value="">${tr("anyPlace")}</option>${data.locations.map((l) => `<option value="${html(l.id)}" ${place === l.id ? "selected" : ""}>${html(l.name || tr("defaultPlace"))} · ${data.medicines.filter((m) => m.location === l.id).length}</option>`).join("")}</select></div><div id="tiles">${shelfCards()}</div></section>`;
}
function render() {
  drawHeader();
  $("#content").innerHTML =
    tab === "today"
      ? drawToday()
      : tab === "family"
        ? familyView(data, lang)
        : tab === "supplies"
          ? restockView(data, lang, purchasedOpen)
          : drawShelf();
  $("#content").setAttribute("aria-busy", "false");
}
async function reload(force = true) {
  const sequence = ++request;
  const fresh = await readCabinet();
  if (sequence !== request) return;
  if (
    !force &&
    data?.date === fresh.date &&
    JSON.stringify(data) === JSON.stringify(fresh) &&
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
    data,
    lang,
    trigger,
    archiveReason: tab === "expiryTab" ? "discarded" : "used_up",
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
    status = "";
    place = "";
    query = "";
    go(b.dataset.tab);
    return;
  }
  if (b.dataset.do === "family") return go("family");
  if (b.dataset.do === "add") return editor(null, b);
  if (b.dataset.edit) return editor(byId(b.dataset.edit), b);
  if (b.dataset.do === "attention") {
    attention = true;
    status = "";
    place = "";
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
    if (b.dataset.task) {
      await householdTask({
        action: b.dataset.task,
        id: b.dataset.id || "",
        data,
        lang,
        trigger: b,
        onSaved: async (message, focus) => {
          await reload();
          notice(message);
          ((focus && $(focus)) || $('[data-tab="' + tab + '"]'))?.focus({
            preventScroll: true,
          });
        },
      });
    } else if (b.id === "language") {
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
      const ok = await changeCheck(
        id,
        byId(id).rev,
        data.date,
        time,
        taken,
        data.profile.id,
      );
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
document.addEventListener("change", (e) => {
  if (e.target.id === "place-filter") place = e.target.value;
  else if (e.target.id === "status-filter") status = e.target.value;
  else return;
  $("#tiles").innerHTML = shelfCards();
});
document.addEventListener(
  "toggle",
  (e) => {
    if (e.target.matches?.(".completed-list") && e.target.isConnected)
      purchasedOpen = e.target.open;
  },
  true,
);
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
