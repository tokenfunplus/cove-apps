// Return reviewable suggestions only. Never infer the total from item prices.
window.readReceipt = (text) => {
  const lines = String(text ?? "")
    .slice(0, 60000)
    .normalize("NFKC")
    .split(/\r\n?|\n/)
    .map((s) => s.replace(/\s+/g, " ").trim().slice(0, 400))
    .filter(Boolean);
  const result = { name: "", dish: "", amount: "", day: "", currency: "" };
  const only = (values) => (values.size === 1 ? [...values][0] : "");
  const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
  const days = new Set();
  function date(year, month, day) {
    if (
      year < 1900 ||
      year > 2199 ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > new Date(Date.UTC(year, month, 0)).getUTCDate()
    )
      return;
    days.add([year, month, day].map((n) => String(n).padStart(2, "0")).join("-"));
  }
  for (const s of lines) {
    for (const m of s.matchAll(/\b(\d{4})[-./\u5e74](\d{1,2})[-./\u6708](\d{1,2})\b/g))
      date(+m[1], +m[2], +m[3]);
    for (const m of s.matchAll(/\b(\d{1,2})[-./](\d{1,2})[-./](\d{4})\b/g)) {
      const a = +m[1],
        b = +m[2];
      if (a > 12 || b > 12 || a === b) date(+m[3], Math.min(a, b), Math.max(a, b));
    }
    const named = s.toLowerCase().replace(/[,.-]/g, " ").replace(/\s+/g, " ");
    for (const m of named.matchAll(/\b(?:(\d{1,2}) ([a-z]+)|([a-z]+) (\d{1,2})) (\d{4})\b/g)) {
      const month = months.indexOf((m[2] || m[3]).slice(0, 3));
      if (month >= 0) date(+m[5], month + 1, +(m[1] || m[4]));
    }
  }
  result.day = only(days);

  // A bare dollar or yen sign cannot identify one currency.
  const symbols = {
    US$: "USD",
    C$: "CAD",
    CA$: "CAD",
    A$: "AUD",
    AU$: "AUD",
    "\u20ac": "EUR",
    "\u00a3": "GBP",
    "\u20a9": "KRW",
    "\u5186": "JPY",
    "\u5143": "CNY",
    RMB: "CNY",
  };
  const money =
    /(?<![a-z])(?:USD|EUR|GBP|CAD|JPY|CNY|KRW|AUD|RMB)(?![a-z])|(?<![a-z])(?:US|CA?|AU?)\$|[\u20ac\u00a3\u20a9\u5186\u5143]/gi;
  const currencies = (s) => (s.toUpperCase().match(money) || []).map((c) => symbols[c] || c);
  result.currency = only(new Set(lines.flatMap(currencies)));
  function price(s) {
    const clean = s
      .replace(money, " ")
      .replace(/[$\u00a5]/g, " ")
      .trim()
      // Item rows can include a unit price before the extended price.
      .replace(/\b\d+[.,]\d{2}\s+(?=\d+[.,]\d{2}$)/, "");
    const m = clean.match(/(?:^|\s|[:=]|\.\.{1,})(\d[\d.,' ]*)(?:\s+[A-Z])?$/);
    if (!m) return;
    let amount = m[1].trim();
    if (!/^(?:\d+|\d{1,3}([.,' ])\d{3}(?:\1\d{3})*)(?:[.,]\d{1,2})?$/.test(amount)) return;
    if (/([.,])\d{3}\1\d{1,2}$/.test(amount)) return;
    const decimal = amount.match(/[.,](\d{1,2})$/);
    if (decimal) amount = amount.slice(0, -decimal[0].length);
    amount = amount.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
    if (amount.length > 10) return;
    return {
      label: clean.slice(0, m.index).trim(),
      amount: amount + (decimal ? "." + decimal[1] : ""),
      priced: !!decimal || /[$\u00a5]/.test(s) || !!currencies(s).length,
    };
  }

  const ignore =
    /\b(?:sub[\s-]*total|tax(?:es)?|vat|gst|hst|pst|tips?|gratuity|change|tendered|discount|savings?|service|fee|balance forward|refund|cash|credit|debit|visa|mastercard|amex|rounding|surcharge|suggested|items?|points|quantity|qty)\b|\u5c0f\u8a08|\u5c0f\u8ba1|\u7a0e/i;
  const meta =
    /\b(?:receipt|invoice|order|transaction|terminal|check|date|time|customer|server|cashier|register|copy|tel|phone|fax|address|thank|welcome|dine.in|take.out|payment|auth|card|ticket|merchant|store no|www|https?)\b|\b(?:table|guests?|suite)\s*[:#\d]|@|\d{1,2}:\d{2}|\d{1,4}[-./]\d{1,2}[-./]\d{1,4}/i;
  function rank(s) {
    if (
      /\b(?:final total|grand total|total paid|amount charged|total charged|total incl\w*|total with tip)\b/i.test(
        s,
      )
    )
      return 3;
    if (ignore.test(s)) return 0;
    if (
      /\b(?:total|amount due|balance due|amount paid|total due)\b|\u5408\u8a08|\u5408\u8ba1|\u603b\u8ba1|\ud569\uacc4/i.test(
        s,
      )
    )
      return 2;
    return /^(?:paid|balance|amount)\b/i.test(s) ? 1 : 0;
  }
  let best = 0,
    ended = false,
    suggestions = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i],
      p = price(line);
    const priority = rank(line);
    if (/\b(?:suggested|recommended)\s+(?:tip|gratuity)/i.test(line)) suggestions = true;
    if (suggestions && priority < 3) continue;
    if (priority) {
      ended = true;
      const below = !p && lines[i + 1] && price(lines[i + 1]);
      const value = p || (below && !below.label && below);
      if (value && priority >= best && !/[-\u2212(]\s*[$\u00a5]?\s*\d/.test(line)) {
        result.amount = value.amount;
        best = priority;
        const code = only(new Set(currencies(p ? line : line + " " + lines[i + 1])));
        if (code) result.currency = code;
      }
      continue;
    }
    if (/\bsub[\s-]*total\b/i.test(line)) ended = true;
    if (ended || meta.test(line) || ignore.test(line) || !/\p{L}/u.test(line.replace(money, ""))) continue;
    const item = p?.label.replace(/^\d+\s*(?:[x\u00d7]\s*)?/i, "").replace(/[.\s]+$/, "");
    if (p && (p.priced || result.name || /^(?:JPY|KRW)$/.test(result.currency))) {
      if (!result.dish && /\p{L}/u.test(item) && !/\b(?:st|ave|road|street|blvd|zip)\b/i.test(item))
        result.dish = item;
    } else if (!result.name && !result.dish && i < 6 && !/^\d|[#=]|\d{4}/.test(line))
      result.name = line.replace(/^[*~\s-]+|[*~\s-]+$/g, "");
  }
  return result;
};
