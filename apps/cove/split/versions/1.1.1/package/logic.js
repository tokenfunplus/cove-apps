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
// Largest remainders keep even a one-cent adjustment exact. Rotate tied fractions across participants with identical shares.
function allocate(total, weights, offset = 0) {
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
    a.r === b.r
      ? ((a.i + weights.length - offset) % weights.length) -
        ((b.i + weights.length - offset) % weights.length)
      : a.r > b.r
        ? -1
        : 1,
  );
  for (let i = 0; i < missing; i++) ranked[i].n++;
  return parts.map((p) => p.n);
}
function billTotals(b, n) {
  let base = Array(n).fill(0);
  const turns = new Map(),
    lines = [];
  for (const row of b.items) {
    if (row.weights.length !== n || row.value <= 0)
      throw Error("Check item amounts and participants.");
    const key = row.weights.join("/");
    const start = turns.get(key) || 0;
    const split = allocate(row.value, row.weights, start);
    const extra = split.map(
      (v, i) =>
        v -
        Math.floor(
          (row.value * row.weights[i]) / row.weights.reduce((a, b) => a + b, 0),
        ),
    );
    for (let j = 0; j < n; j++)
      if (extra[(j + start) % n]) turns.set(key, (start + j + 1) % n);
    lines.push(split);
    base = base.map((v, i) => v + split[i]);
  }
  const subtotal = base.reduce((a, b) => a + b, 0);
  if (!subtotal && (b.tax || b.tip || b.discount))
    throw Error("Add an item first.");
  if (b.discount > subtotal)
    throw Error("Discount cannot exceed the subtotal.");
  const total = subtotal + b.tax + b.tip - b.discount;
  const owed = subtotal ? allocate(total, base) : base;
  const share = (v) => (v ? allocate(v, base) : Array(n).fill(0));
  const tax = share(b.tax),
    tip = share(b.tip),
    discount = share(b.discount);
  const rounding = owed.map(
    (v, i) => v - base[i] - tax[i] - tip[i] + discount[i],
  );
  return { subtotal, total, owed, lines, tax, tip, discount, rounding };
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
function toggleShare(row, j) {
  if (!row.restore) row.restore = row.weights.map((w) => w || 1);
  if (row.weights[j]) {
    if (row.weights.filter(Boolean).length < 2)
      throw Error("Keep at least one person on this item.");
    row.restore[j] = row.weights[j];
    row.weights[j] = 0;
  } else row.weights[j] = row.restore[j] || 1;
}
function parseLines(text, unit, count) {
  const charges = { tax: 0, tip: 0, discount: 0 },
    items = [],
    unknown = [];
  const symbols = {
    $: ["USD", "AUD", "CAD"],
    CA$: ["CAD"],
    A$: ["AUD"],
    US$: ["USD"],
    "€": ["EUR"],
    "£": ["GBP"],
    "¥": ["CNY", "JPY"],
  };
  let printed, subtotal;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.normalize("NFKC").trim();
    if (!line) continue;
    const m = line.match(
      /^(.+?)(?:\s*:\s*|\s+)(-?)\s*(US\$|CA\$|A\$|[$€£¥]|USD|GBP|CNY|EUR|JPY|AUD|CAD)?\s*(-?\d+(?:\.\d{1,2})?)(?:\s+(USD|GBP|CNY|EUR|JPY|AUD|CAD))?$/i,
    );
    if (!m) {
      unknown.push(raw);
      continue;
    }
    const key = m[1].trim().replace(/\s+/g, " ");
    if (
      [m[3], m[5]].some(
        (code) =>
          code &&
          !(symbols[code.toUpperCase()] || [code.toUpperCase()]).includes(unit),
      ) ||
      /[$€£¥]|\b(USD|GBP|CNY|EUR|JPY|AUD|CAD)\b/i.test(key)
    ) {
      unknown.push(raw);
      continue;
    }
    let value;
    try {
      value = amount(m[4].replace(/^-/, ""), unit);
    } catch {
      unknown.push(raw);
      continue;
    }
    if (/^(discount|coupon|\u6298\u6263|\u4f18\u60e0)$/i.test(key)) {
      charges.discount += value;
      continue;
    }
    if (m[2] || m[4].startsWith("-")) {
      unknown.push(raw);
      continue;
    }
    if (
      /^(grand total|total(?: due)?|amount due|balance due|\u5408\u8ba1|\u603b\u8ba1|\u5b9e\u4ed8|\u603b\u989d)$/i.test(
        key,
      )
    ) {
      if (printed !== undefined && printed !== value) unknown.push(raw);
      printed = value;
      continue;
    }
    if (/^(sub[ -]?total|\u5c0f\u8ba1)$/i.test(key)) {
      if (subtotal !== undefined && subtotal !== value) unknown.push(raw);
      subtotal = value;
      continue;
    }
    if (/^(tax|vat|sales tax|\u7a0e|\u7a0e\u8d39)$/i.test(key)) {
      charges.tax += value;
      continue;
    }
    if (
      /^(tip|service(?: charge)?|gratuity|\u5c0f\u8d39|\u670d\u52a1\u8d39)$/i.test(
        key,
      )
    ) {
      charges.tip += value;
      continue;
    }
    if (
      !value ||
      key.length > 75 ||
      /total|\b(paid|balance|cash|due|change|card|tender|visa|debit|vat|tax|tip|discount|refund|credit)\b|\u5408\u8ba1|\u603b\u8ba1|\u5e94\u4ed8/i.test(
        key,
      )
    ) {
      unknown.push(raw);
      continue;
    }
    items.push({ name: key, value, weights: Array(count).fill(1) });
  }
  return { charges, items, unknown, printed, subtotal };
}
if (typeof module !== "undefined")
  module.exports = {
    allocate,
    amount,
    decimal,
    billTotals,
    settlement,
    parseLines,
    toggleShare,
  };
