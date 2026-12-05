import { picture } from "./art.js";
import { html, icon } from "./ui.js";
import { t, dateLabel } from "./i18n.js";

const pageSize = 3;
let records = [],
  page = 0,
  language = "en",
  last = "";
const tr = (key) => t(key, language);

function row(r) {
  const detail =
    r.kind === "dose"
      ? r.directions
      : r.kind === "empty"
        ? tr("shareEmpty")
        : [
            r.location || tr("locationUnknown"),
            r.stock === null
              ? tr("amountUnknown")
              : r.stock + " " + (r.unit || tr("units")),
            r.expiry ? tr("expiry") + " " + r.expiry : "",
          ]
            .filter(Boolean)
            .join(" · ");
  const flags =
    r.kind === "dose"
      ? [r.taken ? "taken" : "pending", ...r.flags]
      : (r.flags ?? []);
  return `<li class="frozen"><span class="card-time">${r.time ? html(r.time) : picture(r.icon)}</span><div>
    <strong>${html(r.name ?? tr("noPlan"))}</strong>${r.person ? `<small class="card-person">${picture(r.avatar, true)}${html(r.person)}</small>` : ""}<p>${html(detail)}</p></div><div class="card-flags">
    ${flags.map((key) => `<span class="flag ${html(key)}">${html(tr(key))}</span>`).join(" ")}</div></li>`;
}
function draw(focus) {
  if (!records.length) return;
  const root = document.querySelector("#card"),
    pages = Math.ceil(records.length / pageSize);
  const title = records.every((r) => r.kind !== "inventory")
    ? "savedPlan"
    : "savedShelf";
  document.documentElement.lang = language;
  root.innerHTML = `<header class="card-band"><span><img src="icon.png" alt="">Dosefolio</span><button type="button" data-lang>${language === "en" ? "简体中文" : "English"}</button></header>
    <div class="card-main"><div class="card-heading"><h1>${tr(title)}</h1><small>${html(dateLabel(records[0].date, language))}</small></div>
    <ul class="frozen-list">${records
      .slice(page * pageSize, (page + 1) * pageSize)
      .map(row)
      .join("")}</ul></div>
    <footer class="card-foot">${pages > 1 ? `<div class="pages"><button type="button" data-prev aria-label="${tr("prev")}" aria-disabled="${page === 0}">‹</button><span>${page + 1} / ${pages}</span><button type="button" data-next aria-label="${tr("following")}" aria-disabled="${page === pages - 1}">›</button></div>` : `<span class="card-source">${icon("check")}${tr("recordedAt")}</span>`}
    ${cove.supports("ui.openPanel") ? `<button type="button" data-open class="text-btn">${tr("open")}${icon("arrow")}</button>` : ""}</footer>`;
  if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
}
function accept(context) {
  const items = context.snapshot?.items ?? [];
  const fingerprint = JSON.stringify(items);
  if (fingerprint === last) return;
  last = fingerprint;
  records = items.flatMap((item) => {
    try {
      const r = JSON.parse(item.content);
      return r &&
        ["dose", "inventory", "empty"].includes(r.kind) &&
        /^\d{4}-\d\d-\d\d$/.test(r.date) &&
        (r.kind === "empty" || Array.isArray(r.flags))
        ? [r]
        : [];
    } catch {
      return [];
    }
  });
  if (!records.length) {
    document.querySelector("#card").textContent =
      context.snapshot?.text ?? "Dosefolio";
    return;
  }
  page = 0;
  language = records[0].lang === "zh-CN" ? "zh-CN" : "en";
  draw();
}
document.querySelector("#card").addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b || b.getAttribute("aria-disabled") === "true") return;
  if (b.hasAttribute("data-open")) {
    try {
      await cove.ui.openPanel();
    } catch {
      b.textContent = tr("error");
    }
    return;
  }
  if (b.hasAttribute("data-lang")) {
    language = language === "en" ? "zh-CN" : "en";
    draw("[data-lang]");
    return;
  }
  const next = b.hasAttribute("data-next");
  page += next ? 1 : -1;
  draw(next ? "[data-next]" : "[data-prev]");
});
await cove.ready;
accept(cove.ui.getContext());
cove.ui.onContextChange(accept);
