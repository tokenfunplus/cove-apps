"use strict";
function amount(value, unit = "USD") {
  const s = String(value).trim();
  if (!(unit === "JPY" ? /^\d{1,9}$/ : /^\d{1,7}(?:\.\d{1,2})?$/).test(s))
    throw Error(
      "Use a nonnegative " +
        unit +
        " amount without separators" +
        (unit === "JPY" ? " or decimals." : ", up to two decimals."),
    );
  const [whole, part = ""] = s.split(".");
  return unit === "JPY"
    ? Number(whole)
    : +whole * 100 + Number(part.padEnd(2, "0"));
}
function decimal(n, unit) {
  return unit === "JPY" ? String(n) : (n / 100).toFixed(2);
}
// Largest remainders keep even a one-cent adjustment exact. Index breaks ties.
function allocate(total, weights) {
  if (
    !Number.isSafeInteger(total) ||
    total < 0 ||
    weights.some((w) => !Number.isSafeInteger(w) || w < 0)
  )
    throw Error("Invalid amount or shares.");
  const denominator = BigInt(weights.reduce((a, b) => a + b, 0));
  if (!denominator)
    throw Error("Choose at least one participant for each item.");
  const parts = weights.map((w, i) => {
    const product = BigInt(total) * BigInt(w);
    return { i, n: Number(product / denominator), r: product % denominator };
  });
  const missing = total - parts.reduce((s, p) => s + p.n, 0);
  const ranked = [...parts].sort((a, b) =>
    a.r === b.r ? a.i - b.i : a.r > b.r ? -1 : 1,
  );
  for (let i = 0; i < missing; i++) ranked[i].n++;
  return parts.map((p) => p.n);
}
function billTotals(b, n) {
  let base = Array(n).fill(0);
  for (const row of b.items) {
    if (row.weights.length !== n || row.value <= 0)
      throw Error("Check item amounts and participants.");
    const split = allocate(row.value, row.weights);
    base = base.map((v, i) => v + split[i]);
  }
  const subtotal = base.reduce((a, b) => a + b, 0);
  if (!subtotal && (b.tax || b.tip || b.discount))
    throw Error("Add an item first.");
  if (b.discount > subtotal)
    throw Error("Discount cannot exceed the subtotal.");
  const total = subtotal + b.tax + b.tip - b.discount;
  return { subtotal, total, owed: subtotal ? allocate(total, base) : base };
}
function settlement(group) {
  const n = group.people.length,
    paid = Array(n).fill(0),
    owed = [...paid];
  let total = 0;
  for (const b of group.bills) {
    const result = billTotals(b, n);
    total += result.total;
    paid[b.payer] += result.total;
    result.owed.forEach((v, i) => (owed[i] += v));
  }
  const balance = paid.map((value, i) => value - owed[i]);
  const work = balance.slice(),
    moves = [];
  while (Math.max(...work) > 0) {
    const to = work.indexOf(Math.max(...work)),
      from = work.indexOf(Math.min(...work));
    if (work[from] >= 0) throw Error("Balance mismatch. Check the bills.");
    const value = Math.min(work[to], -work[from]);
    moves.push({ from, to, value });
    work[from] += value;
    work[to] -= value;
  }
  return { paid, owed, total, balance, moves };
}
function parseLines(text, unit, count) {
  const charges = { tax: 0, tip: 0, discount: 0 },
    items = [],
    unknown = [];
  let printed;
  for (const line of text.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = line.trim().match(/^(.+?)\s+[$€£¥]?\s*(-?\d+(?:\.\d{1,2})?)$/);
    if (!m) {
      unknown.push(line);
      continue;
    }
    const key = m[1].trim();
    let value;
    try {
      value = amount(m[2].replace(/^-/, ""), unit);
    } catch {
      unknown.push(line);
      continue;
    }
    if (/^(discount|coupon|\u6298\u6263)$/i.test(key)) {
      charges.discount += value;
      continue;
    }
    if (m[2].startsWith("-")) {
      unknown.push(line);
      continue;
    }
    if (/^(grand total|total|\u5408\u8ba1|\u603b\u8ba1)$/i.test(key)) {
      printed = value;
      continue;
    }
    if (/^(subtotal|sub total|\u5c0f\u8ba1)$/i.test(key)) continue;
    if (/^(tax|vat|sales tax|\u7a0e)$/i.test(key)) {
      charges.tax += value;
      continue;
    }
    if (/^(tip|service|gratuity|\u5c0f\u8d39)$/i.test(key)) {
      charges.tip += value;
      continue;
    }
    if (!value || key.length > 75) {
      unknown.push(line);
      continue;
    }
    items.push({ name: key, value, weights: Array(count).fill(1) });
  }
  return { charges, items, unknown, printed };
}
if (typeof module !== "undefined")
  module.exports = {
    allocate,
    amount,
    decimal,
    billTotals,
    settlement,
    parseLines,
  };
