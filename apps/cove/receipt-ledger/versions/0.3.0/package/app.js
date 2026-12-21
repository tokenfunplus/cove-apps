import {
  byId, value, setValue, textInput, optional, status, bind, start,
  generate, parseObject, putEntry, getEntry, renderEntries, download, share,
} from "./kit.js";
import { importText } from "./import-text.js";

const fields = ["merchant", "date", "currency", "amount", "category", "notes"];
let current = null;

function record() {
  const merchant = textInput("merchant", "Merchant");
  const date = value("date");
  const iso = new Date(date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(iso.valueOf()) || iso.toISOString().slice(0, 10) !== date) {
    throw new Error("Enter a valid receipt date as YYYY-MM-DD.");
  }
  const currency = value("currency").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Enter a three-letter currency code.");
  const amount = value("amount");
  if (!/^-?(?:0|[1-9]\d{0,8})(?:\.\d{1,3})?$/.test(amount)) {
    throw new Error("Enter the exact amount using a decimal point, for example 18.40 or -18.40.");
  }
  return { merchant, date, currency, amount,
    category: optional(value("category"), "Category", 70),
    notes: optional(value("notes"), "Notes", 600),
  };
}

function reference(data) {
  return [
    data.merchant + " · " + data.date,
    "Amount: " + data.amount + " " + data.currency,
    data.category && "Category: " + data.category,
    data.notes && "Notes: " + data.notes,
  ].filter(Boolean).join("\n");
}

function csvCell(text, numeric) {
  const safe = !numeric && /^[=+@\-]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

async function exportEntries() {
  const rows = await cove.sql.query("SELECT body, COUNT(*) OVER () AS total FROM entries ORDER BY saved_at DESC, id DESC LIMIT 500");
  if (!rows.length) throw new Error("Save at least one receipt to export.");
  if (rows[0].total > rows.length) throw new Error("This ledger exceeds Cove's 500-row export limit.");
  const lines = [fields.join(","), ...rows.map(row => {
    const data = JSON.parse(row.body);
    return fields.map(key => csvCell(data[key], key === "amount")).join(",");
  })];
  const csv = lines.join("\r\n") + "\r\n";
  if (new TextEncoder().encode(csv).length > 1024 * 1024) {
    throw new Error("This CSV exceeds Cove's 1 MiB text export limit.");
  }
  await download("receipts.csv", csv);
}

async function open(id) {
  const saved = await getEntry(id);
  current = saved;
  for (const key of fields) setValue(key, saved.body[key]);
  setValue("source");
  status("Opened a saved receipt.");
}

const refresh = () => renderEntries(open, "Saved receipts will appear here.");

bind("ocr", async () => {
  const selected = await cove.images.extractText();
  if (!selected) return;
  if (selected.text.length > byId("source").maxLength) {
    throw new Error("The reviewed text is too long. In Cove, select the portion for one receipt.");
  }
  setValue("source", selected.text);
  status("Text received from Cove. Review it before filling the form.");
});
bind("import-source", () => importText("source"));
bind("extract", async () => {
  const proposed = parseObject(await generate(
    "Extract a single receipt as JSON with string fields merchant, date (YYYY-MM-DD), currency (ISO code), amount (signed decimal, no currency symbol), and category. Use the final paid total, not a subtotal. Leave uncertain fields empty. Never guess missing values.",
    { receiptText: textInput("source", "Receipt text") },
  ));
  for (const key of fields.slice(0, -1)) {
    const field = typeof proposed[key] === "string" ? proposed[key].trim() : "";
    setValue(key, field.length <= byId(key).maxLength ? field : "");
  }
  status("Review the proposed fields against the original receipt before saving.");
});
bind("save", async () => {
  const data = record();
  current = await putEntry(data.merchant + " · " + data.date, data, reference(data), current);
  await refresh();
  status("Receipt saved on this Mac.");
});
bind("new", () => {
  current = null;
  for (const key of [...fields, "source"]) setValue(key);
  byId("merchant").focus();
});
bind("send", () => share(reference(record())));
bind("export", exportEntries);

let adding = false;
async function addReviewed(input) {
  if (adding || byId("save").disabled) throw Error("Wait for the current operation.");
  const data = Object.fromEntries(fields.map(key => [key, (input[key] || "").trim()]));
  const date = new Date(data.date);
  if (!data.merchant || !/^\d{4}-\d\d-\d\d$/.test(data.date) ||
    !Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10)!==data.date ||
    !/^[A-Z]{3}$/.test(data.currency) || !/^-?(?:0|[1-9]\d{0,8})(?:\.\d{1,3})?$/.test(data.amount))
    throw Error("Review the merchant, date, amount and currency.");
  adding = true;
  try {
    const previous = await cove.sql.query("SELECT id FROM entries WHERE body=? LIMIT 1",[JSON.stringify(data)]);
    if (previous.length) return { text: "An identical receipt is already saved. No second entry was created." };
    await putEntry(data.merchant + " · " + data.date, data, reference(data), null);
    await refresh();
    return { text: "Saved receipt: " + data.currency + " " + data.amount + " · " + data.merchant + " · " + data.date };
  } finally { adding = false; }
}

void start(async () => { await refresh(); cove.actions.register("receipt.add", addReviewed); });
