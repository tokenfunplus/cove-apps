// The optional category is an inference. Require source evidence for the rest.
const fold = text => text.normalize("NFKC").toLowerCase().replace(/\s/g, "");
const currency = [...Intl.supportedValuesOf("currency"),"RMB"].join("|");
const money = new RegExp(/([-+\u2212]?)\s{0,4}(?:(CODE)|([$\u00a3\u20ac\u00a5]))?\s{0,4}([-+\u2212]?)\s{0,4}(\d{1,3}(?:,\d{3}){1,2}|\d{1,9})(\.\d{1,3})?(?![\d.,:/-])/.source.replace("CODE",currency), "gi");
const totals = /\b(?:grand\s*total|amount\s*(?:paid|charged|refunded)|(?:final\s*)?charged(?:\s*amount)?|total(?:\s*(?:paid|due))?|refund(?:ed)?(?:\s*(?:total|amount|processed|issued|completed))?|paid)\b|\u9000\u6b3e(?:\u6210\u529f|\u5b8c\u6210)|(?:\u5b9e\u4ed8|\u5b9e\u6536|\u9000\u6b3e|\u6263\u6b3e)(?:\u91d1\u989d)?|\u5408\u8ba1|\u603b\u8ba1/gi;
const symbols = {"\u20ac":"EUR","\u00a3":"GBP"};

function printedDate(source, guess) {
  const dates = new Set();
  for (const [,y,m,d] of source.matchAll(/(?:^|\D)((?:19|20)\d\d)\s*[-./\u5e74]\s*(\d{1,2})\s*[-./\u6708]\s*(\d{1,2})/g)) {
    const iso = [y, m.padStart(2,"0"), d.padStart(2,"0")].join("-");
    const date = new Date(iso);
    if (Number.isFinite(+date) && date.toISOString().startsWith(iso + "T")) dates.add(iso);
  }
  if (dates.size === 1) return [...dates][0];
  if (dates.has(guess)) return guess;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(guess) || !Number.isFinite(Date.parse(guess)) ||
      new Date(guess).toISOString().slice(0,10) !== guess) return "";
  // Accept day/month or month/day only where the order is unambiguous.
  const [y,m,d] = guess.split("-").map(Number);
  if (d > 12 && new RegExp("(^|\\D)(?:0?" + m + "[-./]" + d + "|" + d + "[-./]0?" + m + ")[-./]" + y + "(?!\\d)").test(source)) return guess;
  return "";
}

function readMoney(match, isRefund = false) {
  const [, outer, code, symbol, inner, whole, fraction = ""] = match;
  const negative = isRefund || /[-\u2212]/.test(outer + inner);
  const amount = (negative ? "-" : "") + whole.replaceAll(",","").replace(/^0+(?=\d)/,"") + fraction;
  const unit = code?.toUpperCase() || symbols[symbol] || "";
  return {amount, currency:unit === "RMB" ? "CNY" : unit};
}

function payment(source, guess) {
  const choices = [];
  const mentionsRefund = /\brefund(?:ed|ing|s)?\b(?!\s*policy)|\u9000\u6b3e(?!\u653f\u7b56)/i.test(source);
  if (/\brefund (?:pending|requested|declined|failed|cancelled|canceled)\b|\u9000\u6b3e(?:\u4e2d|\u7533\u8bf7|\u5931\u8d25)/i.test(source)) return {};
  const hasChange = /\bchange\b|\u627e\u96f6/i.test(source);
  for (const label of source.matchAll(totals)) {
    if (/\b(?:sub|tax|savings)\s*[-:]?\s*$/i.test(source.slice(Math.max(0, label.index-15),label.index))) continue;
    // A cash tender can exceed the purchase total.
    if (hasChange && /^(?:amount\s*)?paid$/i.test(label[0])) continue;
    const start = label.index + label[0].length;
    const after = source.slice(start, start + 60).replace(/^[\s:=]+/,"");
    const match = after.matchAll(money).next().value;
    if (!match || match.index !== 0) continue;
    const rank = /paid|charged|refund|\u5b9e\u4ed8|\u5b9e\u6536|\u9000\u6b3e|\u6263\u6b3e/i.test(label[0]) ? 2 : 1;
    choices.push({rank, ...readMoney(match,/refund|\u9000\u6b3e/i.test(label[0]))});
  }
  if (choices.length) {
    const rank = Math.max(...choices.map(item => item.rank));
    // A discount next to a generic total does not establish what was charged.
    if (rank === 1 && /\b(?:discount|coupon|refund(?:ed)?)\b|\u4f18\u60e0|\u6298\u6263|\u9000\u6b3e/i.test(source)) return {};
    const best = choices.filter(c => c.rank === rank);
    // A refund notice may repeat the original payment. Never treat that
    // charge as a new purchase or infer the refund amount from it.
    if (mentionsRefund && best.some(item => !item.amount.startsWith("-"))) return {};
    return best.every(c => c.amount === best[0].amount && c.currency === best[0].currency) ? best[0] : {};
  }
  if (!/^-?\d{1,9}(?:\.\d{1,3})?$/.test(guess)) return {};
  const matched = [...source.matchAll(money)].filter(m => (m[2] || m[3] || m[6]) &&
      (!m.index || !/^\d/.test(m[0]) || !/[\d.,]/.test(source[m.index-1])))
    .map(m => readMoney(m)).filter(m => Math.abs(Number(m.amount)) === Math.abs(Number(guess)));
  // A bare amount cannot confirm the sign of a refund.
  if (matched.length !== 1 || Number(guess) !== Number(matched[0].amount)) return {};
  if (Number(guess) > 0 && mentionsRefund) return {};
  return matched[0];
}

// A small model often names a single item or a payment event. Group only
// suggested categories. Manual edits and existing ledger labels stay verbatim.
function suggestedCategory(raw,merchant,source) {
  // Require both a printed merchant type and supporting item text before
  // overriding a conflicting guess. Ambiguous receipts remain reviewable.
  const merchantKey = merchant && fold(source).includes(fold(merchant)) ? merchant : "";
  const cues = [
    ["Groceries", /\b(?:market|supermarket|grocer|grocery|groceries)\b|\u8d85\u5e02/i,
      /\b(?:milk|bread|eggs?|juice|apples?|pears?|rice|bananas?|tomatoes|carrots|produce)\b|\u82f9\u679c|\u9e21\u86cb|\u725b\u5976|\u852c\u83dc|\u6c34\u679c/i],
    ["Dining", /\b(?:coffee|caf[e\u00e9]|restaurant|diner)\b|\u5496\u5561/i,
      /\b(?:latte|cappuccino|espresso|americano|mocha|brunch|dinner|lunch)\b|\u62ff\u94c1|\u5361\u5e03\u5947\u8bfa/i],
    ["Travel", /\b(?:rail|railway|transit|airways|airlines|metro)\b|\u94c1\u8def/i,
      /\b(?:fare|journey|ticket|passenger|boarding|train)\b|\u8f66\u7968|\u7968\u4ef7/i],
  ];
  const matches = cues.filter(([,name,items]) => name.test(merchantKey) && items.test(source));
  if (matches.length === 1) return matches[0][0];
  if (/[,;\n]/.test(raw)) return "";
  const event = /^(?:discount|refund|return|purchase|payment|sale|total|cash|credit card|\u9000\u6b3e|\u4f18\u60e0|\u6298\u6263|\u652f\u4ed8)$/i;
  if (event.test(raw)) return "";
  const label = raw.normalize("NFKC").trim();
  if (/^(?:grocery|groceries|supermarket|produce|fruits?|vegetables?|\u6742\u8d27|\u751f\u9c9c|\u8d85\u5e02)$/i.test(label) ||
    (/^(?:food(?: (?:and|&) beverages?)?|\u98df\u54c1|\u98df\u7269)$/i.test(label) && /market|grocer|\u8d85\u5e02/i.test(merchant))) return "Groceries";
  if (/^(?:transport(?:ation)?|transit|travels?|rail(?:way)?(?: fares?)?|train(?: tickets?)?|\u4ea4\u901a|\u51fa\u884c)$/i.test(label)) return "Travel";
  if (/^(?:coffee|caf[e\u00e9]|coffee shop|lattes?|restaurants?|dining|\u9910\u996e|\u5496\u5561)$/i.test(label)) return "Dining";
  if (/^(?:books?|bookshop|bookstore|\u56fe\u4e66)$/i.test(label)) return "Books";
  if (/^(?:supplies|services)$/i.test(label)) return label[0].toUpperCase()+label.slice(1).toLowerCase();
  return label && fold(source).includes(fold(label)) ? label : "";
}

export function reviewedReceipt(source, suggested) {
  const text = source.normalize("NFKC").replace(/\s+/g," ");
  const field = (key, limit) => typeof suggested[key] === "string" && suggested[key].trim().length <= limit ? suggested[key].trim() : "";
  const merchant = field("merchant",120);
  const sum = payment(text, String(suggested.amount ?? "").trim());
  // Only use ISO codes next to an amount. Some codes are everyday words.
  const adjacent = new RegExp("(?<![A-Za-z])(" + currency + ")(?![A-Za-z])","g");
  const codes = new Set();
  for (const match of text.matchAll(adjacent)) {
    const before = text.slice(Math.max(0, match.index - 18), match.index);
    const after = text.slice(match.index + 3, match.index + 9);
    if (/\d\s*$/.test(before) || /^\s*[-+\u2212]?\s*\d/.test(after))
      codes.add(match[0] === "RMB" ? "CNY" : match[0]);
  }
  const category = field("category",70);
  return {
    merchant: merchant && fold(text).includes(fold(merchant)) ? merchant : "",
    date: printedDate(text,field("date",10)),
    amount: sum.amount ?? "",
    currency: sum.currency || (codes.size === 1 ? [...codes][0] : ""),
    category: suggestedCategory(category,merchant,text),
  };
}

// Return matching printed lines for review, keeping the user's source untouched.
export function evidence(source, field, value) {
  if (!value) return [];
  return source.split(/\r?\n/).filter(line => {
    const text = line.normalize("NFKC");
    if (field === "date") return printedDate(text,value) === value;
    if (field === "merchant") return fold(text).includes(fold(value));
    if (field === "currency") return text.toUpperCase().includes(value.toUpperCase()) ||
      Object.entries(symbols).some(([symbol, code]) => code === value.toUpperCase() && text.includes(symbol));
    if (!/^-?\d+(?:\.\d{1,3})?$/.test(value)) return false;
    return [...text.matchAll(money)].some(match => {
      const start = match.index + match[0].search(/\S/);
      if (start && /[\d.,:/-]/.test(text[start-1]) && /^\d/.test(text[start])) return false;
      return Math.abs(Number(readMoney(match).amount)) === Math.abs(Number(value));
    });
  });
}
