// Only derive a delta for complete, unambiguous values in matching context.
const dates =
  /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?) \d{1,2}\b(?:(?:,?\s+)\d{4}\b)?|\b\d{4}-\d\d-\d\d\b|(?:\d{4}\s*年\s*)?\d{1,2}\s*月\s*\d{1,2}\s*日/gi;
const figures =
  /(?<![\w.+\-:,/$€£¥−])(?:[−-]?[$€£¥]|[$€£¥]?[−-]?)\d+(?:,\d{3})*(?:\.\d+)?(?:%|[- ]days?\b|\s*天)?(?![\w]|\.\d|[,:/-]\d)/gi;
function stamp(value) {
  const numbers = value.match(/\d+/g).map(Number);
  let year = 2001,
    month,
    day;
  if (value.includes("-") || value.includes("月")) {
    if (numbers.length === 3) year = numbers.shift();
    [month, day] = numbers;
  } else {
    month =
      "jan feb mar apr may jun jul aug sep oct nov dec"
        .split(" ")
        .indexOf(value.slice(0, 3).toLowerCase()) + 1;
    day = numbers[0];
    year = numbers[1] ?? 2001;
  }
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
    ? d.getTime() / 86400000
    : NaN;
}
function part(a, b, pattern) {
  const aa = [...a.matchAll(pattern)],
    bb = [...b.matchAll(pattern)];
  if (aa.length !== bb.length) return;
  const i = aa.findIndex((x, i) => x[0] !== bb[i][0]);
  if (i < 0) return;
  const x = aa[i],
    y = bb[i];
  if (
    a.slice(0, x.index) !== b.slice(0, y.index) ||
    a.slice(x.index + x[0].length) !== b.slice(y.index + y[0].length)
  )
    return;
  return [x[0], y[0]];
}
const signed = (n) => (n > 0 ? "+" : "") + Number(n.toFixed(3));
export function insight(c, zh = false) {
  // Commas in a CSV record are delimiters, not thousands separators.
  if (c.record) return;
  if (c.key !== undefined) {
    if (!c.cell) return;
    const { name, before, after } = c.cell;
    const data = insight({ left: [before], right: [after] }, zh);
    if (data) return { ...data, label: short(name, 48) + " " + data.label };
    return;
  }
  if (c.left.length !== 1 || c.right.length !== 1) return;
  const [a, b] = [c.left[0], c.right[0]];
  if (a.length + b.length > 6000 || a === b) return;
  const days = (n) =>
    signed(n) + (zh ? " 天" : Math.abs(n) === 1 ? " day" : " days");
  const date = part(a, b, dates);
  if (date) {
    const [x, y] = date;
    const full = /\d{4}/.test(x);
    if (full !== /\d{4}/.test(y)) return;
    if (!full && /(?:Feb|2\s*月)/i.test(x + y) && /(?:Mar|3\s*月)/i.test(x + y))
      return;
    const n = stamp(y) - stamp(x);
    if (
      !Number.isFinite(n) ||
      !n ||
      x.includes("-") !== y.includes("-") ||
      (!full && Math.abs(n) > 30)
    )
      return;
    return { label: x + " → " + y, delta: days(n) };
  }
  const pair = part(a, b, figures);
  if (!pair) return;
  const [x, y] = pair;
  const parse = (value) =>
    Number(
      value
        .replace(/[$€£¥,]/g, "")
        .replace("−", "-")
        .match(/-?\d+(?:\.\d+)?/)[0],
    );
  const unit = (value) => value.match(/[$€£¥%]|days?|天/i)?.[0] || "";
  const fmt = unit(x);
  if (fmt !== unit(y)) return;
  const i = parse(x),
    j = parse(y),
    n = j - i;
  if (!n || Math.max(Math.abs(i), Math.abs(j)) > 1e12 || Math.abs(n) < 0.001)
    return;
  const day = /day|天/i.test(fmt);
  const delta = day
    ? days(n)
    : fmt === "%"
      ? signed(n) + (zh ? " 个百分点" : " pp")
      : fmt && i > 0 && j >= 0 && Math.abs(n / i) >= 0.0005
        ? signed(Math.round((n / i) * 1000) / 10) + "%"
        : fmt
          ? (n > 0 ? "+" : "−") + fmt + Number(Math.abs(n).toFixed(3))
          : signed(n);
  return { label: x + " → " + y, delta };
}
const segmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;
function boundary(s, at, end = false) {
  if (at <= 0 || at >= s.length) return at;
  if (!segmenter) {
    if (/^[\uDC00-\uDFFF]$/.test(s[at])) return at + (end ? 1 : -1);
    return at;
  }
  const span = segmenter.segment(s).containing(at);
  return end && span.index < at ? span.index + span.segment.length : span.index;
}
export function short(s, limit) {
  if (s.length <= limit) return s;
  return s.slice(0, boundary(s, limit - 1)) + "…";
}
export function recordSummary(c, zh = false) {
  const data = insight(c, zh);
  const change = c.cell ? brief(c, zh) : short(brief(c, zh), 96);
  return [short(c.path, 72), change + (data ? " (" + data.delta + ")" : "")]
    .filter(Boolean)
    .join(" · ")
    .replace(/[\n\r]+/g, " ");
}
export function brief(c, zh = false) {
  if (c.record) return c.record;
  if (c.key !== undefined) {
    if (!c.cell) return short(c.right[0] ?? c.left[0] ?? "↵", 120);
    const { name, before, after } = c.cell;
    return (
      short(name, 48) +
      " " +
      short(before || "∅", 50) +
      " → " +
      short(after || "∅", 50)
    );
  }
  const a = c.left[0] || "",
    b = c.right[0] || "";
  const data = insight(c, zh);
  if (data) return data.label;
  if (!a || !b) return short((a || b || "↵").trim(), 160);
  let i = 0,
    j = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (i + j < Math.min(a.length, b.length) && a.at(-1 - j) === b.at(-1 - j))
    j++;
  i = Math.min(boundary(a, i), boundary(b, i));
  j = Math.min(
    a.length - boundary(a, a.length - j, true),
    b.length - boundary(b, b.length - j, true),
  );
  const old = a.slice(i, a.length - j).trim(),
    next = b.slice(i, b.length - j).trim();
  if (!old || !next)
    return short(next ? "+ " + next : old ? "− " + old : b || "↵", 160);
  return short(old, 70) + " → " + short(next, 70);
}
export function subject(c, zh = false) {
  if (c.record || c.key !== undefined) return;
  const a = c.left[0]?.trim() || "";
  if (!a || !c.right.length) return;
  const named = a.match(/^([^:：]{1,28})[:：](?!\d)/);
  if (named) return named[1].replace(/^"|"$/g, "");
  const data = insight(c, zh);
  if (!data) return;
  const at = a.indexOf(data.label.split(" → ")[0]);
  const before = a.slice(0, at).trim(),
    after = a.slice(at + data.label.split(" → ")[0].length).trim();
  if (!before && /月.*日/.test(data.label)) return zh ? "日期" : "Date";
  const noun = after.match(/^[\p{L}]+(?:\s+(?:per|of)\s+\p{L}+)?/u)?.[0];
  if (
    noun &&
    !/^(at|on|in|of|from|to|for|by)$/i.test(noun) &&
    /^(?:a|an|the|.*\sfirst)?$/i.test(before)
  )
    return noun[0].toUpperCase() + noun.slice(1);
  return before.replace(/\b(on|by|at|in|for|from|to)$/i, "").trim() || null;
}
