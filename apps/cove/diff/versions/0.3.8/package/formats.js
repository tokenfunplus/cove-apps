import { jsonLines } from "./engine.js";

// A structural preview never rewrites either input or changes merge offsets.
export function parseTable(text, sep) {
  const rows = [],
    records = [];
  let start = 0;
  let row = [],
    cell = "",
    quoted = false,
    closed = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') {
        cell += ch;
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (ch === sep || ch === "\n") {
      row.push(cell);
      cell = "";
      closed = false;
      if (ch === "\n") {
        records.push(text.slice(start, i));
        start = i + 1;
        rows.push(row);
        row = [];
      }
    } else if (ch === '"' && !cell && !closed) quoted = true;
    else if (closed || ch === '"') throw Error("table");
    else cell += ch;
  }
  if (quoted) throw Error("table");
  if (cell || row.length || closed) {
    records.push(text.slice(start));
    rows.push([...row, cell]);
  }
  const [header, ...body] = rows;
  if (
    !header ||
    header.length < 2 ||
    header.length > 256 ||
    header.some((v) => !v.trim()) ||
    new Set(header).size !== header.length ||
    !body.length ||
    header.length * body.length > 100000
  )
    throw Error("table");
  const data = new Map();
  for (const line of body) {
    if (line.length !== header.length || !line[0].trim() || data.has(line[0]))
      throw Error("table");
    data.set(line[0], line);
  }
  return {
    header,
    data,
    heading: records[0],
    raw: new Map(body.map((row, i) => [row[0], records[i + 1]])),
    trailing: text.endsWith("\n"),
  };
}
const comparable = (value, options) => {
  if (options.space) value = value.trim().replace(/\s+/gu, " ");
  return options.fold ? value.toLowerCase() : value;
};
function tableDiff([left, right], sep, options) {
  const a = parseTable(left, sep),
    b = parseTable(right, sep);
  if (a.header[0] !== b.header[0]) throw Error("key");
  const rows = [];
  const columns = [...new Set([...a.header, ...b.header])];
  const order = columns.map((col) => [
    a.header.indexOf(col),
    b.header.indexOf(col),
  ]);
  for (const key of new Set([...a.data.keys(), ...b.data.keys()])) {
    const x = a.data.get(key),
      y = b.data.get(key);
    for (let i = 1; i < columns.length; i++) {
      const [l, r] = order[i];
      const before = x?.[l],
        after = y?.[r];
      if (
        before === undefined ||
        after === undefined ||
        comparable(before, options) !== comparable(after, options)
      )
        rows.push([key, columns[i], before, after]);
    }
  }
  return { kind: "table", key: a.header[0], rows, a, b, sep };
}
const codeFile =
  /\.(js|ts|jsx|tsx|py|java|rs|go|sh|swift|sql|css|mjs|cjs|cpp|rb|php|kt)$/i;
const codeLine =
  /^[ \t]*(?:const|let|var|def|class|function|import|export|func|public|fn)\s+\w+|^[ \t]*[\w$.]+[ \t]*\(.*\)[ \t]*;?[ \t]*$/m;
const tableFile = /\.(csv|tsv)$/i;
export const mayBeTable = ({ names = [], texts }) =>
  names.some((n) => tableFile.test(n)) ||
  texts.every((x) => /^[^\n]*[,\t].*\n/.test(x));

export function sourceTable(doc, legacy = false) {
  const { texts, names = [], options } = doc;
  const explicit =
    !legacy && (options.tableMode === "keyed" || doc.legacyTable);
  const named = names.some((n) => tableFile.test(n));
  if (!explicit && !mayBeTable(doc)) return null;
  // A comma in every line is common in code and prose. Only infer a key
  // for a clear table header. The user can explicitly opt into other keys.
  if (
    !legacy &&
    !explicit &&
    !named &&
    (names.some((n) => codeFile.test(n)) || texts.some((x) => codeLine.test(x)))
  )
    return null;
  const sep = texts[0].split("\n", 1)[0].includes("\t") ? "\t" : ",";
  try {
    const table = tableDiff(texts, sep, legacy ? {} : options);
    if (!legacy && !explicit && !named) {
      const key = table.key.trim();
      const recognized =
        /^(?:(?:[\p{L}\d]+[ _-])?(?:id|key|code|sku|uuid|isbn)|name|date|email|user|product|item|country|city|path|url|label|编号|序号|主键|编码|名称|姓名|邮箱|日期|产品|城市|用户名)$/iu.test(
          key,
        );
      if (
        !recognized &&
        !/^[a-z][a-zA-Z0-9]*(?:Id|ID|Key|Code)$/.test(key) &&
        sep !== "\t"
      )
        return null;
    }
    return table;
  } catch {
    if (
      options.tableMode === "keyed" &&
      !options.json &&
      options.purpose !== "prompt"
    )
      throw Error("table");
    return null;
  }
}
export function detect(doc, legacy = false) {
  const { texts, names } = doc;
  if (!doc.options.json && doc.options.purpose === "prompt") {
    const [a, b] = texts.map(sections);
    const rows = Array.from(new Set([...a.keys(), ...b.keys()]))
      .filter((path) => a.get(path) !== b.get(path))
      .map((path) => [path || "—", a.get(path), b.get(path)]);
    return { kind: "sections", rows };
  }
  if (doc.options.json || texts.every((x) => /^\s*[\[{]/.test(x))) {
    try {
      const [a, b] = texts.map((s) => {
        const leaves = new Map();
        jsonLines(s, leaves);
        return leaves;
      });
      const rows = Array.from(new Set([...a.keys(), ...b.keys()]))
        .sort()
        .filter((path) => a.get(path) !== b.get(path))
        .map((path) => [path, a.get(path), b.get(path)]);
      return { kind: "json", rows };
    } catch {}
  }
  if (legacy || (!doc.options.json && doc.options.tableMode !== "lines")) {
    const table = sourceTable(doc, legacy);
    if (table) return table;
  }
  if (
    names.some((n) => codeFile.test(n)) ||
    texts.some((x) => codeLine.test(x))
  )
    return { kind: "code" };
  if (
    names.some((v) => /\.(md|markdown)$/i.test(v)) ||
    texts.some((x) => /^(?:#{1,6} |[-*] |>|~~~|\x60{3})/m.test(x))
  )
    return { kind: "markdown" };
  return null;
}

// Keep repeated sections separate by occurrence number.
export function sections(text) {
  const fields = new Map(),
    counts = new Map();
  let name = "";
  for (const line of text.split("\n")) {
    const m = line.match(
      /^(?:#{1,6}\s+(.{1,80})|\[([^\]]{1,80})\]\s*|([\p{L}][\p{L} _-]{0,45})[:：]\s*(.*))$/u,
    );
    if (m) {
      const key = (m[1] || m[2] || m[3]).trim(),
        n = (counts.get(key) || 0) + 1;
      counts.set(key, n);
      name = n === 1 ? key : key + " (" + n + ")";
      while (fields.has(name)) name += "+";
      fields.set(name, m[4] || "");
    } else
      fields.set(name, [fields.get(name), line].filter(Boolean).join("\n"));
  }
  return fields;
}

// Use the chosen baseline's order. Place missing runs next to their
// nearest shared predecessor without changing the review IDs or row numbers.
function mergeOrder(rows, base, other) {
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const after = new Map();
  let anchor;
  for (const key of other.keys()) {
    if (base.has(key)) anchor = key;
    else {
      if (!after.has(anchor)) after.set(anchor, []);
      after.get(anchor).push(byKey.get(key));
    }
  }
  const result = after.get(undefined) ?? [];
  for (const key of base.keys()) {
    result.push(byKey.get(key));
    for (const row of after.get(key) ?? []) result.push(row);
  }
  return result;
}

// Treat quoted records (including embedded newlines) as indivisible edits.
// Keep the original spelling of unchanged fields and both endpoint orders.
export function keyedDiff(table, options = {}) {
  const { a, b } = table;
  const compatible =
    a.header.length === b.header.length &&
    a.header.every((v, i) => v === b.header[i]);
  if (!compatible) return null;
  const keys = [...new Set([...a.data.keys(), ...b.data.keys()])];
  const before = new Map([...a.data.keys()].map((k, i) => [k, i + 1])),
    after = new Map([...b.data.keys()].map((k, i) => [k, i + 1]));
  const blocks = [{ left: [a.heading], right: [b.heading], i: 0, j: 0 }];
  const changes = [];
  let added = 0,
    removed = 0;
  for (const key of keys) {
    const left = a.raw.has(key) ? [a.raw.get(key)] : [],
      right = b.raw.has(key) ? [b.raw.get(key)] : [];
    const row = {
      key,
      i: before.get(key) ?? a.data.size + 1,
      j: after.get(key) ?? b.data.size + 1,
      left,
      right,
      path: table.key + " · " + key,
    };
    // The primary key is exact, even when text normalization is on.
    // Hidden differences still use the verbatim record from the chosen base.
    const different =
      !left.length ||
      !right.length ||
      (options.fold || options.space
        ? a.data
            .get(key)
            .some(
              (value, i) =>
                i > 0 &&
                comparable(value, options) !==
                  comparable(b.data.get(key)[i], options),
            )
        : left[0] !== right[0]);
    if (different) {
      if (left.length && right.length) {
        const x = a.data.get(key),
          y = b.data.get(key);
        const changed = x.flatMap((val, i) =>
          i && comparable(val, options) !== comparable(y[i], options)
            ? [i]
            : [],
        );
        if (changed.length === 1) {
          const col = changed[0];
          row.cell = { name: a.header[col], before: x[col], after: y[col] };
        }
      }
      row.id = changes.length;
      changes.push(row);
      added += right.length;
      removed += left.length;
    }
    blocks.push(row);
  }
  const rows = blocks.slice(1);
  // Compare ranks among shared keys only. A new record at the start
  // does not mean every old record moved.
  const rank = new Map();
  for (const key of b.data.keys())
    if (a.data.has(key)) rank.set(key, rank.size + 1);
  let position = 0;
  const reordered = [];
  for (const row of rows) {
    if (!rank.has(row.key)) continue;
    position++;
    const next = rank.get(row.key);
    if (next !== position)
      reordered.push({ ...row, rank: position, nextRank: next });
  }
  return {
    blocks,
    reordered,
    membershipChanged: changes.some((c) => !c.left.length || !c.right.length),
    ordered: mergeOrder(rows, b.data, a.data),
    originalOrder: mergeOrder(rows, a.data, b.data),
    changes,
    added,
    removed,
    table,
    a: [a.heading, ...a.raw.values()],
    b: [b.heading, ...b.raw.values()],
  };
}
