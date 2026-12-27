import { setupOrders, showPage, webProof, consumeSelection } from "./web-orders.js";
export { practiceWebCapture } from "./web-orders.js";
import { spending, drawHistory } from "./insights.js";
import { trace, clearProof, loadPhoto, attachment, saveReviewed, setupProof, proofState, inbox, finishPhoto } from "./proof.js";
import { badge, renderOverview } from "./overview.js";
import { reviewedReceipt } from "./extract.js";
import {
  byId, value, setValue, status, bind, start, run, actionButton, element,
  modelPrompt, generate, parseObject, getEntry, download, share, required, task,
} from "./kit.js";
import { importText } from "./import-text.js";
import { categories, fields, receipt, reference, totals, receipts, store, displayTotal, exportCSV } from "./ledger.js";

let current, pristine, filters = {}, offset = 0;
let defaultDate = false;
byId("date").addEventListener("input", () => { defaultDate = false; });
let unit, countMode = false;
const pageSize = 12;
const draft = () => Object.fromEntries(fields.map(key => [key, value(key)]));
const fingerprint = () => JSON.stringify([draft(), value("source"), proofState(), webProof()]);
const hasFilter = () => !!(filters.month || filters.search);
const countLabel = n => n + (n === 1 ? " receipt" : " receipts");
const localDate = () => {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function pane(name) {
  document.querySelector("main").dataset.pane = name;
  byId("show-entry").setAttribute("aria-pressed", String(name === "entry"));
  byId("show-list").setAttribute("aria-pressed", String(name === "list"));
}
byId("show-entry").onclick = () => pane("entry");
byId("show-list").onclick = () => pane("list");

async function confirm(title, message) {
  if (cove.supports("ui.confirm")) return (await cove.ui.confirm({ title, message })).confirmed;
  const dialog = byId("confirm");
  byId("confirm-heading").textContent = title;
  dialog.querySelector("p").textContent = message;
  dialog.returnValue = "";
  for (const button of dialog.querySelectorAll("button")) button.onclick = () => dialog.close(button.value);
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener("close", () => resolve(dialog.returnValue === "yes"), { once:true }));
}

async function canReplace() {
  return fingerprint() === pristine || confirm("Discard this draft?", "The current fields and unsaved receipt text will be replaced.");
}

function edit(entry) {
  current = entry;
  defaultDate = !entry;
  const data = entry?.body ?? { date: localDate() };
  for (const field of fields) setValue(field, data[field]);
  setValue("source", entry?.source_text ?? "");
  clearProof(entry);
  showPage(entry);
  byId("capture").open = false;
  byId("entry-title").textContent = entry ? "Edit receipt" : "New receipt";
  byId("new").textContent = entry ? "+ New" : "Clear";
  byId("save").textContent = entry ? "Save changes" : "Save receipt";
  for (const row of byId("saved").children) row.setAttribute("aria-current", String(row.dataset.id === current?.id));
  pristine = fingerprint();
  pane("entry");
}

async function open(id) {
  if (!await canReplace()) return;
  edit(await getEntry(id));
  await loadPhoto(current.photo_id);
  byId("entry").scrollIntoView({block:"nearest"});
}

function entryButton({ id, body, proof }) {
  const button = actionButton("", () => open(id), "entry");
  button.dataset.id = id;
  button.setAttribute("aria-current", String(current?.id === id));
  const name = element("span", body.merchant);
  const date = new Intl.DateTimeFormat("en", {month:"short",day:"numeric",year:"numeric"})
    .format(new Date(body.date + "T12:00:00"));
  name.append(element("small", date + (proof ? " · Source" : "")));
  const amount = element("b", body.amount, body.amount.startsWith("-") ? "refund" : "");
  amount.append(element("small", body.currency));
  const category = element("span", body.category || "Uncategorized", "category");
  button.append(badge(body.category), name, category, amount);
  return button;
}

async function populateMonths(selected) {
  const options = [new Option("All months", "")];
  let end = "9999-13";
  const format = new Intl.DateTimeFormat("en", { month:"long", year:"numeric" });
  for (;;) {
    const months = await cove.sql.query(
      "SELECT DISTINCT substr(json_extract(body,'$.date'),1,7) AS month FROM entries WHERE substr(json_extract(body,'$.date'),1,7) < ? ORDER BY month DESC LIMIT 500",
      [end]);
    for (const {month} of months) options.push(new Option(format.format(new Date(month + "-01T12:00:00")), month));
    if (months.length < 500) break;
    end = months.at(-1).month;
  }
  byId("month").replaceChildren(...options);
  setValue("month", selected);
}

async function refresh(nextFilters = filters, nextOffset = offset) {
  nextFilters = {...nextFilters, recent:value("sort") === "recent"};
  await populateMonths(nextFilters.month ?? "");
  const amounts = await totals(cove.sql, nextFilters);
  const count = amounts.reduce((sum, group) => sum + group.n, 0);
  const start = Math.max(0, Math.min(Math.floor((count - 1) / pageSize) * pageSize, nextOffset));
  const entries = count ? await receipts(cove.sql, nextFilters, start, pageSize) : [];
  if (!amounts.some(item => item.currency === unit)) unit = amounts[0]?.currency;
  const report = count ? await spending(cove.sql, nextFilters, unit) : null;
  const distribution = count && countMode ? await categories(cove.sql, nextFilters) : [];
  await inbox();
  filters = nextFilters;
  offset = start;
  byId("scope").hidden = !hasFilter();
  byId("scope").querySelector("span").textContent = [filters.month, filters.search].filter(Boolean).join(" · ");
  byId("export").textContent = hasFilter() ? "Export filtered CSV" : "Export CSV";
  byId("totals").replaceChildren(...amounts.map(({currency, n, units}) => {
    const block = actionButton("", async () => {
      unit = currency;
      countMode = false;
      await refresh();
    }, "balance");
    block.setAttribute("aria-pressed", String(!countMode && unit === currency));
    block.title = "Show " + currency + " spending";
    const amount = element("strong");
    amount.append(element("small", currency), displayTotal(units));
    block.append(amount, element("span", countLabel(n)));
    return block;
  }));
  document.querySelector(".modes").hidden = !count;
  byId("by-spend").setAttribute("aria-pressed", String(!countMode));
  byId("by-count").setAttribute("aria-pressed", String(countMode));
  byId("monthly").hidden = countMode;
  if (report) {
    const {summary, categories, months} = report;
    byId("metric").textContent = countMode ? "Receipts by category" : "Purchases · " + unit;
    byId("paid").textContent = "Spent " + displayTotal(summary.paid);
    byId("returned").textContent = "Refunds " + displayTotal(summary.returned);
    drawHistory(months, unit);
    if (countMode) renderOverview(count,distribution);
    else renderOverview(count,categories,summary.paid,unit);
  } else byId("overview").hidden = true;
  byId("count").textContent = count ? countLabel(count) : "Receipts";
  byId("saved").replaceChildren(...entries.map(entryButton));
  byId("empty").hidden = count > 0;
  byId("empty").querySelector("h3").textContent = hasFilter() ? "No matching receipts" : "No receipts yet";
  byId("empty").querySelector("p").textContent = hasFilter() ? "Try another month or clear the filters." :
    "Save a receipt to see totals for each currency.";
  byId("pages").hidden = count <= pageSize;
  byId("previous").hidden = !start;
  byId("next").hidden = start + pageSize >= count;
  byId("pages").querySelector("span").textContent = (start + 1) + "–" + (start + entries.length) + " of " + count;
}

async function reset() {
  setValue("month");
  setValue("search");
  await refresh({}, 0);
}
byId("sort").onchange = () => void task(() => refresh(filters, 0));
bind("filter", () => refresh({ month:value("month"), search:value("search") }, 0));
byId("filters").onkeydown = event => {
  if (event.key === "Enter" && !event.isComposing && event.target.tagName === "INPUT") {
    event.preventDefault();
    byId("filter").click();
  }
};
bind("by-spend", () => { countMode = false; return refresh(); });
bind("by-count", () => { countMode = true; return refresh(); });
bind("reset", reset);
bind("refresh", () => refresh());
bind("previous", () => refresh(filters, offset - pageSize));
bind("next", () => refresh(filters, offset + pageSize));
bind("export", async () => {
  if (value("month") !== (filters.month ?? "") || value("search") !== (filters.search ?? ""))
    throw Error("Apply or clear the filters before exporting the displayed receipts.");
  const csv = await exportCSV(cove.sql, filters, cove.supports("sql.dataVersion"));
  await download(hasFilter() ? "receipts-filtered.csv" : "receipts.csv", csv);
});
bind("review", () => cove.ui.reviewContext());

function showSource() {
  trace("amount");
  byId("keep").checked = false;
  byId("capture").open = true;
  status("Check the receipt text before filling the fields.");
}
async function replaceSource() {
  return !value("source") || confirm("Replace receipt text?", "The current source text will be replaced after import.");
}
bind("ocr", async () => {
  if (!await replaceSource()) return;
  const selected = await cove.images.extractText();
  if (!selected) return;
  setValue("source", required(selected.text.trim(), "Receipt text", byId("source").maxLength));
  showSource();
});
bind("import-source", async () => {
  if (await replaceSource() && await importText("source")) showSource();
});
bind("extract", async () => {
  const receiptText = required(value("source"), "Receipt text", byId("source").maxLength);
  const prompt = modelPrompt(
    'Return only one JSON object with these strings: {"merchant":"","date":"","currency":"","amount":"","category":""}. Copy the store name as printed. Use YYYY-MM-DD, an explicit three-letter currency, and the final amount after discounts. A refund is negative. Infer a single short expense category from the store name and items. No list. Leave missing fields empty. No explanation.',
    { receiptText }, cove.ui.getContext().surface === "panel" &&
      (cove.supports("browser.requestSession") || !cove.supports("chat.addToDraft")),
  );
  if ((current || ["merchant","amount","currency","category"].some(value)) &&
      !await confirm("Replace the fields?", "After extraction, check each proposed value. Your notes will stay in place.")) return;
  const proposed = parseObject(await generate(prompt, byId("local").checked));
  const checked = reviewedReceipt(receiptText, proposed ?? {});
  if (!proposed) {
    // Preserve manual edits. Never attach a printed currency to a different amount.
    if ((value("currency") && value("currency").toUpperCase() !== checked.currency) ||
        (value("amount") && Number(value("amount")) !== Number(checked.amount))) {
      checked.amount = checked.currency = "";
    }
    for (const key of ["date","currency","amount"]) {
      if (!value(key) || (key === "date" && defaultDate)) setValue(key, checked[key]);
    }
  } else {
    for (const [key, field] of Object.entries(checked)) setValue(key, field);
  }
  defaultDate = false;
  trace("amount");
  const missing = ["merchant", "date", "currency", "amount"].filter(key => !value(key));
  const notice = proposed ? "" : "AI returned an incomplete form. Only clear printed values were used. ";
  status(notice + (missing.length ? "Verify and enter the missing " + missing.join(", ") + " before saving." :
    "Review the proposed fields against the original receipt before saving."));
});
bind("save", async () => {
  const data = receipt(draft());
  const previous = current?.photo_id;
  const result = await saveReviewed(cove, data, current, {...attachment(), ...webProof()}, confirm);
  if (!result) return;
  const {saved, proof} = result;
  consumeSelection();
  edit({ ...saved, body:data, ...proof });
  await loadPhoto(proof.photo_id);
  status("Receipt saved on this Mac.");
  try { await finishPhoto(previous,proof.photo_id); }
  catch { status("Receipt saved. Some photo library cleanup is pending.",true); }
  await reset();
});
bind("new", async () => {
  if (await canReplace()) edit(null);
});
bind("send", () => share(reference(receipt(draft()))));

async function addReviewed(input) {
  return run(async () => {
    const data = receipt(input);
    if (!await store(cove.sql, data, null))
      return { text:"An identical receipt is already saved. No second entry was created." };
    await refresh();
    return { text:"Saved receipt: " + data.currency + " " + data.amount + " · " + data.merchant + " · " + data.date };
  });
}

void start(async () => {
  setupOrders({
    confirm, canReplace, edit, showSource,
    async afterBatch() {
      setValue("sort","recent");
      pane("list");
      await reset();
    },
  });
  setupProof(async id => {
    if (!await canReplace()) return;
    edit(null);
    setValue("date");
    await loadPhoto(id);
    status("Check the photo and enter the receipt details. Save to file it.");
  }, confirm);
  edit(null);
  byId("local-mode").hidden = !cove.supports("ai.generateLocal");
  byId("local").checked = !byId("local-mode").hidden;
  const context = cove.ui.getContext();
  if (context.surface === "panel" && context.suggestedText?.text) {
    setValue("source", context.suggestedText.text);
    showSource();
  }
  await refresh();
  cove.actions.register("receipt.add", addReviewed);
  // On return, refresh the ledger without replacing an unsaved form or search.
  if (cove.supports("sql.dataVersion")) {
    let version = await cove.sql.dataVersion();
    const sync = async () => {
      if (byId("refresh").disabled || document.hidden) return;
      try {
        const next = await cove.sql.dataVersion();
        if (next === version || byId("refresh").disabled) return;
        if (value("month") !== (filters.month ?? "") || value("search") !== (filters.search ?? "")) return;
        await run(() => refresh());
        version = next;
      } catch { status("Check the connection and refresh the ledger.",true); }
    };
    document.addEventListener("visibilitychange",sync);
  }
});
