import { bind, byId, element, setValue, status, task } from "./kit.js";
import { receipt, displayTotal } from "./ledger.js";
import { columns, importId, mapColumns, mapOrder, reviewedOrders, saveOrders, sourcePage } from "./orders.js";

let pending, selection, page, batch, callbacks, lastId;
const example = {
  domain:"orders.example", headers:["Merchant","Date","Amount","Currency","Category","Type"],
  rows:[
    ["Orchard Market","2026-12-12","36.40","USD","Groceries","Purchase"],
    ["Harbor Books","2026-12-11","12.80","USD","Books","Refund"],
    ["East Rail","2026-12-10","24.00","USD","Travel","Purchase"],
  ],
};

function offer(context) {
  const delivery = context.surface === "panel" && (context.browserTable || context.browserSelection);
  const isTable = delivery?.format === "cove.browser-table/1" && cove.supports("ui.acceptBrowserTable");
  const isText = delivery?.format === "cove.browser-selection/1" && cove.supports("ui.acceptBrowserSelection");
  // Ask Cove expects prompt acknowledgement. Stage the reviewed payload only
  // in this panel, independently of any unsaved editor or practice session.
  const fresh = (isTable || isText) && delivery.id && delivery.id !== lastId;
  if (fresh) {
    pending = delivery;
    lastId = delivery.id;
    byId("web-preview").textContent = isTable ?
      [delivery.headers,...delivery.rows.slice(0,3)].map(row => row.join(" · ")).join("\n") +
        (delivery.rows.length > 3 ? "\n…" : "") : delivery.text;
    byId("web-incoming").querySelector("details").open = false;
  }
  byId("web-pick").hidden = !!pending || !cove.supports("browser.requestSession");
  byId("web-incoming").hidden = !pending || selection?.id === pending.id;
  if (!pending) return;
  const table = pending.format === "cove.browser-table/1";
  byId("web-label").textContent = (table ? pending.rows.length + (pending.rows.length === 1 ? " order from " : " orders from ") : "Receipt from ") + pending.domain;
  byId("web-review").textContent = table ? "Review orders" : "Review receipt";
  if (fresh) void acknowledge(delivery);
}

export function showPage(entry, delivery) {
  selection = delivery;
  page = delivery ? sourcePage(delivery) : entry?.source_page ? JSON.parse(entry.source_page) : null;
  byId("order-source").hidden = !page;
  byId("keep-page").checked = !!page;
  byId("page-name").textContent = page?.label || "";
  byId("open-source").hidden = !page?.ref || !cove.supports("browser.openSource");
  offer(cove.ui.getContext());
}

export function webProof() {
  return {
    source_page: page && byId("keep-page").checked ? JSON.stringify(page) : null,
    webId: selection ? importId(selection.id,0) : undefined,
  };
}

async function acknowledge(delivery) {
  if (!delivery?.id) return;
  try {
    if (delivery.format === "cove.browser-table/1") await cove.ui.acceptBrowserTable(delivery.id);
    else await cove.ui.acceptBrowserSelection(delivery.id);
  } catch {
    status("Ask Cove could not confirm delivery. Review the selection before retrying.",true);
  }
}

const labels = {merchant:"Merchant", date:"Date", currency:"Currency", amount:"Total", category:"Category"};

function mappingControls(headers, mapping) {
  const controls = Object.entries(columns).map(([key,names]) => {
    const label = element("label",names[0]);
    const choice = element("select");
    choice.dataset.editor = "";
    choice.id = "column-" + key;
    choice.setAttribute("aria-label",names[0] + " column");
    choice.append(new Option("None","-1"), ...headers.map((name,i) => new Option((i+1) + " · " + name,String(i))));
    choice.value = String(mapping[key]);
    choice.onchange = () => { batch.pendingMap = true; };
    label.append(choice);
    return label;
  });
  byId("order-map").replaceChildren(...controls);
}

function showCount() {
  const selected = batch.entries.filter(entry => entry.checked.checked);
  const count = selected.length;
  const totals = new Map();
  for (const entry of selected) {
    if (!entry.issue.hidden) continue;
    const {currency,amount} = receipt(entry.data());
    const [integer, fraction = ""] = amount.split(".");
    const units = BigInt(integer + fraction.padEnd(3,"0"));
    totals.set(currency,(totals.get(currency) ?? 0n) + units);
  }
  const valid = selected.every(entry => entry.issue.hidden);
  const lines = [...totals].map(([currency,n]) => element("strong",currency + " " + displayTotal(n)));
  byId("order-total").replaceChildren(element("small",valid ? "Selected net" : "Check fields"),
    ...(valid && count ? lines : [element("strong","—")]));
  byId("order-count").textContent = count + " of " + batch.entries.length + " selected";
}

function orderRow(row, index, mapping) {
  const {table} = batch;
  const values = mapOrder(table.headers,row,mapping);
  const line = element("div","","order-row");
  const label = element("label",String(index + 1).padStart(2,"0"),"check");
  const checked = element("input");
  checked.type = "checkbox";
  checked.className = "order-check";
  checked.dataset.editor = "";
  checked.setAttribute("aria-label","Include order " + (index + 1));
  label.prepend(checked);
  line.append(label);
  const inputs = {};
  for (const [key,text] of Object.entries(labels)) {
    const field = element("label",text);
    const input = inputs[key] = element("input");
    input.dataset.editor = "";
    input.name = key;
    input.value = values[key];
    input.placeholder = key === "date" ? "YYYY-MM-DD" : key === "currency" ? "USD" : key === "category" ? "Optional" : "Check";
    if (key === "amount") input.classList.add("money");
    field.append(input);
    line.append(field);
  }
  const original = element("details");
  original.append(element("summary","Original order" + (values.amount.startsWith("-") ? " · Refund" : "")),
    element("div",table.headers.map((name,i) => name + " · " + (row[i] || "—")).join("\n")));
  line.append(original);
  const data = () => Object.fromEntries(Object.entries(inputs).map(([key,el]) => [key,el.value]));
  function check() {
    const d = data();
    inputs.amount.classList.toggle("credit",d.amount.trim().startsWith("-"));
    try { receipt(d); return ""; } catch (error) { return error.message; }
  }
  const issue = element("span","","order-issue");
  const validate = () => {
    issue.textContent = check();
    issue.hidden = !issue.textContent;
  };
  validate();
  line.append(issue);
  checked.checked = issue.hidden;
  line.oninput = () => { batch.edited = true; validate(); showCount(); };
  return {line, checked, data, number:index + 1, issue};
}

function showRows(mapping) {
  batch.entries = batch.table.rows.map((row,i) => orderRow(row,i,mapping));
  byId("order-rows").replaceChildren(...batch.entries.map(r => r.line));
  batch.edited = batch.pendingMap = false;
  showCount();
}

function review(table, demo = false, delivery = null) {
  const mapping = mapColumns(table);
  batch = {table, demo, delivery};
  mappingControls(table.headers,mapping);
  showRows(mapping);
  byId("order-origin").textContent = (demo ? "PRACTICE" : "ASK COVE") + "  /  " + table.domain;
  byId("order-columns").open = batch.entries.some(r => !r.issue.hidden);
  byId("order-save").textContent = demo ? "Finish practice" : "Save selected";
  byId("order-help").textContent = demo ? "Try editing an order. Practice leaves your ledger unchanged." :
    "Check the dates and totals. Refunds are negative. Matching purchases are skipped.";
  byId("keep-pages").checked = !demo;
  byId("keep-pages").closest("label").hidden = demo;
  byId("order-review").hidden = false;
  byId("orders-heading").focus();
  window.scrollTo(0,0);
}

function close() {
  batch = null;
  byId("order-review").hidden = true;
  byId("order-map").replaceChildren();
  byId("order-rows").replaceChildren();
  byId("order-total").replaceChildren();
  byId("web-guide").focus();
}

export async function practiceWebCapture() {
  return task(() => { if (!batch) review(example,true); });
}

bind("order-close",async () => {
  if (batch.demo || !batch.edited || await callbacks.confirm("Close the order review?", "Your changes to the selected orders will be lost.")) close();
});
bind("apply-map",async () => {
  const map = Object.fromEntries(Object.keys(columns).map(key => [key,Number(byId("column-" + key).value)]));
  const picked = Object.values(map).filter(v => v >= 0);
  if (new Set(picked).size !== picked.length) throw Error("Choose each column only once.");
  if (batch.edited && !await callbacks.confirm("Apply these columns?", "Your manual edits and row selections will be replaced.")) return;
  showRows(map);
  byId("order-columns").open = false;
});
bind("order-save",async () => {
  if (batch.pendingMap) throw Error("Apply the column changes before continuing.");
  const {table, demo, delivery} = batch;
  const selected = batch.entries.filter(row => row.checked.checked).map(({number,data,issue}) => {
    if (!issue.hidden) throw Error("Order " + number + " · " + issue.textContent);
    return {number, data:receipt(data()), id:importId(table.id,number-1),
      page:byId("keep-pages").checked ? sourcePage(table,number-1) : null};
  });
  if (!selected.length) throw Error("Check at least one order to continue.");
  if (demo) {
    close();
    status("Practice complete. Your ledger is unchanged.");
    return;
  }
  const {accepted, duplicates} = await reviewedOrders(cove.sql, selected);
  const info = duplicates.length ? "Skipping possible duplicates in rows " + duplicates.join(", ") + ". " : "";
  if (!accepted.length) throw Error(info + "No new orders selected.");
  const count = accepted.length;
  if (!await callbacks.confirm("Save " + count + (count === 1 ? " receipt?" : " receipts?"),
    info + "Only selected new purchases and refunds will be added to your ledger.")) return;
  const saved = await saveOrders(cove.sql, accepted);
  close();
  status(saved + " saved · " + (selected.length - saved) + " skipped as possible duplicates.");
  if (delivery) clearPending(delivery.id);
  await callbacks.afterBatch();
});

bind("open-source",async () => {
  if (page?.ref) await cove.browser.openSource(page.ref);
});
bind("web-pick",async () => {
  const session = await cove.browser.requestSession({purpose:"Choose up to 40 orders to review in your ledger."});
  if (!session) return;
  try {
    const table = await session.pick();
    if (table) review(table);
  } finally { await session.close().catch(() => {}); }
});
bind("web-review",async () => {
  const delivery = pending;
  if (!delivery) throw Error("Select the order in Ask Cove again.");
  if (delivery.format === "cove.browser-table/1") return review(delivery,false,delivery);
  const [saved] = await cove.sql.query("SELECT id FROM entries WHERE id = ?",[importId(delivery.id,0)]);
  if (saved) {
    status("This selection was already saved. No duplicate was added.");
    return clearPending(delivery.id);
  }
  if (!delivery.text?.trim() || delivery.text.length > byId("source").maxLength)
    throw Error("Select one receipt of up to 12,000 characters.");
  if (!await callbacks.canReplace()) return;
  callbacks.edit(null);
  showPage(null,delivery);
  setValue("date");
  setValue("source",delivery.text);
  callbacks.showSource();
  byId("source").scrollIntoView({block:"nearest"});
});

export function setupOrders(actions) {
  callbacks = actions;
  cove.ui.onContextChange(offer);
  offer(cove.ui.getContext());
}

function clearPending(id) {
  if (pending?.id !== id) return;
  pending = undefined;
  byId("web-preview").replaceChildren();
  offer(cove.ui.getContext());
}

export function consumeSelection() {
  if (selection) clearPending(selection.id);
}
