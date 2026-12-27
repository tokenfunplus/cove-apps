import { receipt, reference } from "./ledger.js";
import { possibleDuplicate } from "./insights.js";

// Keep a batch within the host's single atomic transaction and RPC budgets.
export const batchLimit = 40;
export const columns = {
  merchant: ["Merchant", "Store", "Shop", "Seller", "Vendor", "\u5546\u5bb6", "\u5e97\u94fa", "\u5e97\u94fa\u540d\u79f0"],
  date: ["Date", "Paid date", "Order date", "Purchase date", "Transaction date", "\u65e5\u671f", "\u4e0b\u5355\u65f6\u95f4"],
  amount: ["Amount", "Total", "Price", "Order total", "Refund", "Refund amount", "Amount refunded", "Refunded amount", "\u91d1\u989d", "\u603b\u8ba1", "\u9000\u6b3e\u91d1\u989d"],
  currency: ["Currency", "Currency code", "ISO", "\u5e01\u79cd"],
  category: ["Category", "Group", "\u5206\u7c7b"],
  type: ["Type", "Status", "Transaction type", "Order status", "Transaction status", "Payment status", "\u8ba2\u5355\u72b6\u6001", "\u652f\u4ed8\u72b6\u6001", "\u7c7b\u578b", "\u72b6\u6001"],
};
const paid = ["Paid", "Amount paid", "Total paid", "Charged", "Amount charged", "\u5b9e\u4ed8", "\u5b9e\u4ed8\u91d1\u989d"];
const fold = value => value.normalize("NFKC").trim().toLowerCase().replace(/[\s_-]/g,"");

export function mapColumns(table) {
  const {headers, rows} = table;
  if (!Array.isArray(headers) || !headers.length || headers.length > 12 ||
    headers.some(h => typeof h !== "string") || !Array.isArray(rows) || !rows.length ||
    rows.some(r => !Array.isArray(r) || r.length !== headers.length || r.some(cell => cell !== null && typeof cell !== "string")))
    throw Error("Choose a table with one row per purchase and up to 12 columns.");
  if (rows.length > batchLimit) throw Error("Choose up to " + batchLimit + " orders per batch in Ask Cove.");
  const matching = names => headers.flatMap((h,i) => names.some(n => fold(h) === fold(n)) ? [i] : []);
  return Object.fromEntries(Object.entries(columns).map(([key, names]) => {
    let candidates = key === "amount" ? matching(paid) : [];
    if (!candidates.length) candidates = matching(names);
    return [key,candidates.length === 1 ? candidates[0] : -1];
  }));
}

const refund = /^(?:refunded|refund(?:processed|completed|issued|successful|success|paid)?|fullyrefunded|return(?:ed)?|\u9000\u6b3e(?:\u6210\u529f|\u5b8c\u6210)?|(?:\u5df2)?(?:\u5168\u989d)?\u9000\u6b3e)$/;
const refundAmount = /^(?:refund|refund(?:ed)?amount|amountrefunded|\u9000\u6b3e(?:\u91d1\u989d)?)$/;
const uncertain = /refund|return|cancel|pending|void|declined|failed|unpaid|\u9000\u6b3e|\u53d6\u6d88|\u5173\u95ed|\u5f85\u4ed8|\u672a\u4ed8/;
export function mapOrder(headers,row,mapping) {
  const cell = key => row[mapping[key]]?.trim() || "";
  const raw = cell("amount").normalize("NFKC").replaceAll("\u2212","-");
  const match = /^([+-]?)\s*([a-z]{3}|[$\u00a3\u00a5\u20ac])?\s*([+-]?)\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,3})?\s*([a-z]{3})?$/i.exec(raw);
  const type = fold(cell("type"));
  const refundColumn = refundAmount.test(fold(headers[mapping.amount] || ""));
  const isRefund = refund.test(type) || refundColumn;
  // A payment and a separate refund can differ. Ask for an explicit choice
  // of the refund column instead of assigning the full payment a minus sign.
  const separateRefund = !refundColumn && headers.some((h,i) => refundAmount.test(fold(h)) &&
    /[1-9]/.test(fold(row[i] || "")));
  const partial = /^(?:partial(?:ly)?refund(?:ed)?|\u90e8\u5206\u9000\u6b3e)$/.test(type);
  const conflictingStatus = mapping.type === -1 && headers.some((h,i) =>
    columns.type.some(name => fold(h) === fold(name)) && uncertain.test(fold(row[i] || "")));
  const unresolved = uncertain.test(type) && !refund.test(type) && !(partial && refundColumn);
  const codes = [cell("currency"), match?.[2], match?.[6]].filter(Boolean)
    .map(v => ({RMB:"CNY","\u20ac":"EUR","\u00a3":"GBP","$":"","\u00a5":""})[v.toUpperCase()] ?? v.toUpperCase()).filter(Boolean);
  const currency = new Set(codes).size === 1 ? codes[0] : "";
  let amount = "";
  if (!separateRefund && !conflictingStatus && !unresolved && match && !(match[1] && match[3])) {
    const negative = isRefund || (match[1] || match[3]) === "-";
    amount = (negative ? "-" : "") + match[4].replaceAll(",","").replace(/^0+(?=\d)/,"") + (match[5] || "");
  }
  const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T]\d\d?:\d\d.*)?$/.exec(cell("date"));
  const date = iso ? [iso[1],iso[2].padStart(2,"0"),iso[3].padStart(2,"0")].join("-") : cell("date");
  return {merchant:cell("merchant"), date, amount, currency, category:cell("category")};
}

export function sourcePage(delivery, index) {
  const domain = delivery.domain;
  if (typeof domain !== "string" || !domain.trim() || domain.length > 255) return null;
  const ref = delivery.sourceRefs?.[index];
  if (ref?.url && typeof ref.proof === "string") return {label:ref.url, ref};
  try {
    const url = new URL(delivery.url);
    if (/^https?:$/.test(url.protocol) && !url.username && !url.password &&
      (url.hostname === domain || url.host === domain)) return {label:url.origin + url.pathname};
  } catch {}
  return {label:domain};
}

// The original delivery ID guards retries, even if the user edited a saved row.
export function importId(id, index) {
  return "web-" + id + "-" + index;
}
export async function reviewedOrders(sql, selected) {
  const accepted = [], duplicates = [];
  const seen = new Set();
  for (const item of selected) {
    const data = receipt(item.data);
    const merchant = data.merchant.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"") || data.merchant;
    const key = JSON.stringify([merchant, data.date, data.currency, Number(data.amount)]);
    if (seen.has(key) || await possibleDuplicate(sql, data)) duplicates.push(item.number);
    else {
      seen.add(key);
      accepted.push({...item, data});
    }
  }
  return {accepted, duplicates};
}

export async function saveOrders(sql, orders) {
  const now = new Date().toISOString();
  const statements = orders.map(({id, data, page}) => {
    const payload = JSON.stringify(data);
    return {
      sql: "INSERT INTO entries (id, title, body, excerpt, saved_at, revision, source_page) " +
        "SELECT ?, ?, ?, ?, ?, 1, ? WHERE NOT EXISTS (SELECT 1 FROM entries WHERE body = ?)",
      params:[id, data.merchant + " · " + data.date, payload, reference(data), now, page ? JSON.stringify(page) : null, payload],
    };
  });
  if (new TextEncoder().encode(JSON.stringify(statements)).length > 220 * 1024)
    throw Error("This batch is too large. Choose fewer orders or remove the source links.");
  await sql.transaction(statements);
  const ids = orders.map(o => o.id);
  const [result] = await sql.query("SELECT count(*) AS n FROM entries WHERE id IN (" + ids.map(() => "?").join(",") + ")", ids);
  return result.n;
}
