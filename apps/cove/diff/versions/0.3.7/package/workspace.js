import {
  bytes,
  excerpt,
  chatLimit,
  chatBudget,
  candidateSize,
} from "./engine.js";
import { brief, insight, subject, short, recordSummary } from "./insights.js";
import { status, snapshot, draftPatch, rules } from "./review.js";
import { zh, t, esc, icon, pressed, kind, line, pair } from "./ui.js";

export function example() {
  const text = t(
    [
      "Northstar — Launch brief",
      "",
      "01  Schedule",
      "Launch on May 12 at 10:00 AM.",
      "Owner: Product team",
      "Region: North America",
      "",
      "02  Access",
      "A 14-day trial is available to all teams.",
      "No credit card required.",
      "Limit: 5 seats per workspace.",
      "",
      "03  Rollout",
      "Invite the first 250 customers.",
      "Send a follow-up after one week.",
      "Pause new signups during the migration.",
      "",
      "04  Support",
      "Publish the getting started guide.",
    ],
    [
      "北辰 — 上线方案",
      "",
      "01  时间安排",
      "5 月 12 日上午 10 点上线。",
      "负责人：产品组",
      "地区：北美",
      "",
      "02  试用权限",
      "所有团队均可免费试用 14 天。",
      "无需绑定信用卡。",
      "每个工作区最多 5 个席位。",
      "",
      "03  发布计划",
      "首批邀请 250 名客户。",
      "一周后发送回访邮件。",
      "迁移期间暂停新用户注册。",
      "",
      "04  客户支持",
      "发布入门指南。",
    ],
  );
  const right = [...text];
  right[3] = t("Launch on May 19 at 10:00 AM.", "5 月 19 日上午 10 点上线。");
  right[5] = t("Region: North America and Europe", "地区：北美和欧洲");
  right[8] = t(
    "A 30-day trial is available to all teams.",
    "所有团队均可免费试用 30 天。",
  );
  right[10] = t("Limit: 10 seats per workspace.", "每个工作区最多 10 个席位。");
  right[13] = t("Invite the first 500 customers.", "首批邀请 500 名客户。");
  right.splice(15, 1);
  right.push(t("Offer live chat on launch day.", "上线当天提供在线客服。"));
  return {
    sample: true,
    title: t("Launch brief", "上线方案"),
    names: ["launch-v1.md", "launch-v2.md"],
    texts: [text.join("\n"), right.join("\n")],
    options: {},
    selected: [],
  };
}

export function description(view, c) {
  const { json, fold, space } = view.doc.options;
  const settings = [
    json ? "JSON" : "",
    space ? t("Spacing ignored", "忽略间距") : "",
    fold ? t("Case ignored", "忽略大小写") : "",
  ].filter(Boolean);
  const ranges = [
    c.left.length ? "−" + (c.i + 1) : "",
    c.right.length ? "+" + (c.j + 1) : "",
  ]
    .filter(Boolean)
    .join(" / ");
  return {
    label:
      view.doc.title +
      " · " +
      kind(c) +
      " " +
      (c.id + 1) +
      "/" +
      view.diff.changes.length,
    detail:
      [
        (view.diff.table ? t("Record ", "记录 ") : t("Line ", "行号 ")) +
          ranges,
        ...settings,
      ].join(" · ") + (c.key !== undefined ? "\n" + recordSummary(c, zh) : ""),
  };
}
export function newlineChange(diff) {
  const table = diff.table;
  if (!table || table.a.trailing === table.b.trailing) return "";
  return table.b.trailing
    ? t("Final newline added", "新增末尾换行")
    : t("Final newline removed", "移除末尾换行");
}

function recordOrder(diff, row, translate = t) {
  const key = JSON.stringify(diff.table.key) + " = " + JSON.stringify(row.key);
  const rowNumber = translate("Row ", "行号 ");
  const rank = translate("Rank among shared records ", "共有记录中的顺位 ");
  const before = rowNumber + (row.i + 1),
    after = rowNumber + (row.j + 1);
  const mixed = diff.membershipChanged;
  const position =
    row.i === row.j
      ? before + translate(" unchanged", " 不变")
      : before + " → " + (row.j + 1);
  const summary =
    key +
    " · " +
    position +
    (mixed ? " · " + rank + row.rank + " → " + row.nextRank : "");
  return {
    summary,
    left: [key + " · " + before + (mixed ? " · " + rank + row.rank : "")],
    right: [key + " · " + after + (mixed ? " · " + rank + row.nextRank : "")],
  };
}

function orderItem(view, i, translate) {
  const { diff, doc } = view;
  const row = diff.reordered[i];
  const { summary, left, right } = recordOrder(diff, row, translate);
  return {
    left,
    right,
    description: {
      label:
        doc.title +
        " · " +
        translate("Record order", "记录顺序") +
        " " +
        (i + 1) +
        "/" +
        diff.reordered.length,
      detail:
        translate("Record order (header is row 1)", "记录顺序（表头为第 1 行）") +
        "\n" +
        short(summary, 250),
    },
  };
}
// Structural differences are shareable snapshots, not additional picks.
// Keep review IDs and the active content candidate stable.
export function structureItems(view, start = 0, end = start + chatLimit) {
  const { diff, doc } = view;
  if (!diff.table || view.filter !== "all") return [];
  if (start < diff.reordered.length && bytes(diff.table.key) > 15000)
    throw Error("large");
  const rows = [];
  for (let i = start; i < Math.min(end, diff.reordered.length); i++)
    rows.push(orderItem(view, i, t));
  if (end > diff.reordered.length && newlineChange(diff)) {
    const state = (table) =>
      table.trailing
        ? t("Final newline present", "有末尾换行")
        : t("No final newline", "无末尾换行");
    rows.push({
      left: [state(diff.table.a)],
      right: [state(diff.table.b)],
      description: {
        label: doc.title + " · " + newlineChange(diff),
        detail: t("File format", "文件格式"),
      },
    });
  }
  return rows;
}
// Measure the actual labels in both languages. A selection can be loaded
// in a different language or after renaming the document in another window.
const english = (en) => en;
const chinese = (_, zh) => zh;
function orderSize(view, i) {
  const size = (translate) => {
    const row = orderItem(view, i, translate);
    return candidateSize({ ...row.description, content: excerpt(row) });
  };
  return Math.max(size(english), size(chinese));
}

// A rename can shift every page boundary. Preserve the exact selected keys
// when they still fit, even if the new automatic batches start elsewhere.
const checkedRanges = new WeakMap();
export function rangeNeedsReview(view) {
  const { chatRange: range, diff, doc } = view;
  if (!range || range.start === diff.reordered.length) return false;
  const prior = checkedRanges.get(range);
  if (prior?.diff === diff && prior.title === doc.title) return prior.blocked;
  let budget = chatBudget;
  for (let i = range.start; i < range.end && budget >= 0; i++)
    budget -= orderSize(view, i);
  const blocked = budget < 0;
  checkedRanges.set(range, { diff, title: doc.title, blocked });
  return blocked;
}

// A table can have no reviewable content edits at all. Give its order
// metadata independent pages, bounded by both host limits. Never split a row.
export function tableRanges(view) {
  const { diff } = view;
  const ranges = [];
  if (!diff.table || view.filter !== "all") return ranges;
  const n = diff.reordered.length;
  let start = 0,
    budget = chatBudget;
  function flush(end, disabled = false) {
    if (end > start) ranges.push({ start, end, disabled });
    start = end;
    budget = chatBudget;
  }
  if (bytes(diff.table.key) > 7500) flush(n, true);
  else
    for (let i = 0; i < n; i++) {
      const size = orderSize(view, i);
      if (i - start === chatLimit || size > budget) flush(i);
      if (!Number.isFinite(size)) flush(i + 1, true);
      else budget -= size;
    }
  flush(n);
  if (newlineChange(diff)) flush(n + 1);
  return ranges;
}

export function validRange(diff, range) {
  if (!range || !diff.table) return false;
  const n = diff.reordered.length;
  const { start, end } = range;
  return (
    Number.isInteger(start) &&
    Number.isInteger(end) &&
    start >= 0 &&
    end > start &&
    end - start <= chatLimit &&
    (end <= n || (start === n && end === n + 1 && !!newlineChange(diff)))
  );
}

export function report(view) {
  const { doc, diff } = view;
  // Bound repeated headers before materializing an oversized report.
  if (
    diff.reordered?.length &&
    bytes(JSON.stringify(diff.table.key)) * diff.reordered.length > 1048576
  )
    return null;
  return [
    doc.title,
    "--- " + doc.names[0],
    "+++ " + doc.names[1],
    "",
    ...(diff.reordered?.length
      ? [
          t("Record order (header is row 1)", "记录顺序（表头为第 1 行）"),
          ...diff.reordered.map((row) => recordOrder(diff, row).summary),
          "",
        ]
      : []),
    ...(newlineChange(diff) ? [newlineChange(diff), ""] : []),
    ...diff.changes.map(
      (c) => description(view, c).detail + "\n" + excerpt(c) + "\n",
    ),
  ].join("\n");
}
export function validation(error) {
  return (
    {
      size: t("Use up to 1 MiB per side.", "每一版最多支持 1 MiB。"),
      lines: t(
        "Use up to 30,000 lines per side.",
        "每一版最多支持 30,000 行。",
      ),
      table: t(
        "Use matching headers and unique, non-empty first-column keys, or choose Text lines.",
        "请使用相同表头和不重复的非空首列，或选择按文本行对比。",
      ),
      json0: t(
        "Check the original JSON for syntax, duplicate keys or excessive depth.",
        "请检查原版 JSON 的语法、重复键和嵌套深度。",
      ),
      json1: t(
        "Check the revised JSON for syntax, duplicate keys or excessive depth.",
        "请检查新版 JSON 的语法、重复键和嵌套深度。",
      ),
      large: t(
        "This change is too large for Chat. Compare a smaller excerpt.",
        "这处改动过长，请截取较短的片段重新比较。",
      ),
    }[error.message] ??
    t(
      "Could not compare these versions. Check the input.",
      "无法比较，请检查输入。",
    )
  );
}

// Index one visual row per line pair. Bound the mounted DOM for long files.
export function layout(view, only) {
  const rows = [],
    starts = [];
  for (const block of view.diff.blocks) {
    const same = block.id === undefined;
    if (same && only && view.diff.changes.length) continue;
    if (!same) starts.push(rows.length);
    const n = Math.max(block.left.length, block.right.length);
    for (let k = 0; k < n; k++) rows.push({ block, k });
  }
  view.rows = rows;
  view.starts = starts;
  view.page = Math.floor((starts[view.active] ?? 0) / PAGE);
}
export const PAGE = 140;
export function renderLines(view, spaces) {
  const rows = view.rows.slice(PAGE * view.page, PAGE * (view.page + 1));
  let html = "",
    index = PAGE * view.page,
    last;
  for (const { block: c, k } of rows) {
    const same = c.id === undefined;
    if (c !== last) {
      if (last) html += "</section>";
      html += same
        ? "<section>"
        : '<section data-change="' +
          c.id +
          '" class="change ' +
          (c.id === view.active ? "active " : "") +
          (status(view, c.id).pick === "old"
            ? "reverted"
            : status(view, c.id).pick === "new" && !view.doc.options.json
              ? "decided"
              : status(view, c.id).pick === "both"
                ? "combined"
                : status(view, c.id).pick === "custom"
                  ? "replacement"
                  : "") +
          '">';
      last = c;
    }
    const a = c.left[k],
      b = c.right[k];
    const sides = same
      ? [
          line(a, null, -1, c.i + k + 1, spaces),
          line(b, null, -1, c.j + k + 1, spaces),
        ]
      : pair(a, b, c.i + k + 1, c.j + k + 1, spaces);
    html +=
      '<div class="row" data-row="' +
      index++ +
      '">' +
      sides.join("") +
      "</div>";
  }
  return html + (last ? "</section>" : "");
}
export function railRows(view, start, changes) {
  return changes
    .slice(start, start + 80)
    .map((c) => {
      const cls = c.left.length ? (c.right.length ? "mod" : "del") : "ins";
      const value = insight(c, zh),
        d = status(view, c.id);
      const first = brief(c, zh);
      const topic = c.path || subject(c, zh) || kind(c);
      return (
        '<button type="button" class="jump ' +
        cls +
        '" data-act="to-' +
        c.id +
        '" ' +
        pressed(c.id === view.active) +
        "><small><i></i>" +
        "<b>" +
        esc(short(topic, 72)) +
        "</b>" +
        (d.flag
          ? icon("bookmark")
          : d.pick
            ? icon(d.pick === "old" ? "undo" : "check")
            : d.note
              ? icon("edit")
              : "") +
        "<span>" +
        (view.diff.table ? t("Row ", "记录 ") : t("Ln ", "行 ")) +
        (c.right.length ? c.j + 1 : c.i + 1) +
        "</span></small><strong>" +
        esc(short(first, 160) || "↵") +
        (value ? "<em>" + esc(value.delta) + "</em>" : "") +
        "</strong>" +
        "</button>"
      );
    })
    .join("");
}

export async function initStore() {
  await cove.sql.migrate([
    [
      {
        sql: "CREATE TABLE comparisons (id TEXT PRIMARY KEY, title TEXT NOT NULL, updated INTEGER NOT NULL, body TEXT NOT NULL)",
        params: [],
      },
      {
        sql: "CREATE TABLE prefs (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
        params: [],
      },
    ],
    [
      {
        sql: "CREATE TABLE fragments (token TEXT NOT NULL, part INTEGER NOT NULL, value TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(token,part))",
        params: [],
      },
      { sql: "ALTER TABLE comparisons ADD COLUMN token TEXT", params: [] },
    ],
    [
      {
        sql: "ALTER TABLE comparisons ADD COLUMN cursor_index INTEGER",
        params: [],
      },
    ],
    [{ sql: "ALTER TABLE comparisons ADD COLUMN draft TEXT", params: [] }],
    [
      {
        sql: "ALTER TABLE comparisons ADD COLUMN review_filter TEXT",
        params: [],
      },
    ],
  ]);
  return Object.fromEntries(
    (await cove.sql.query("SELECT key, value FROM prefs")).map((r) => [
      r.key,
      r.value,
    ]),
  );
}
export const pref = (key, value) =>
  cove.sql.execute("INSERT OR REPLACE INTO prefs (key,value) VALUES (?,?)", [
    key,
    value,
  ]);
export const historyLimit = 12;
export const recent = () =>
  cove.sql.query(
    "SELECT id,title,updated,token FROM comparisons ORDER BY updated DESC, id DESC LIMIT ?",
    [historyLimit],
  );
// Use small, immutable fragments so neither SQL requests nor results approach
// the host limit. Publishing a revision is a single conditional row update.
const partSize = 155000;
async function encode(text) {
  const data = new Blob([text])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  const buf = new Uint8Array(await new Response(data).arrayBuffer());
  let raw = "";
  for (let i = 0; i < buf.length; i += 16384)
    raw += String.fromCharCode(...buf.subarray(i, i + 16384));
  return btoa(raw);
}
async function decode(raw) {
  const data = Uint8Array.from(atob(raw), (x) => x.charCodeAt(0));
  const stream = new Blob([data])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return JSON.parse(await new Response(stream).text());
}
export async function recall(id, retry = true) {
  const [r] = await cove.sql.query(
    "SELECT updated,body,token,cursor_index,draft,review_filter FROM comparisons WHERE id=?",
    [id],
  );
  if (!r) throw Error("missing");
  if (!r.token) return { ...JSON.parse(r.body), updated: r.updated };
  let encoded = r.body;
  for (let i = 1; encoded.length === i * partSize; i++) {
    const [part] = await cove.sql.query(
      "SELECT value FROM fragments WHERE token=? AND part=?",
      [r.token, i],
    );
    if (!part) {
      if (retry) return recall(id, false);
      throw Error("missing");
    }
    encoded += part.value;
  }
  const doc = await decode(encoded);
  if (doc.review && r.draft != null) doc.patch = JSON.parse(r.draft);
  if (["pending", "flagged"].includes(r.review_filter))
    doc.filter = r.review_filter;
  if (doc.review && Number.isInteger(r.cursor_index))
    doc.review.active = r.cursor_index;
  return { ...doc, updated: r.updated, token: r.token };
}
// Input versions are immutable for a given comparison ID. A concurrent
// review may have changed the rule set or membership of a filter.
export function handoffKey(doc) {
  return [
    rules(doc.options),
    !!doc.legacyFields,
    !!doc.legacyKeys,
    !!doc.legacyTable,
    !!doc.confirmedTable,
  ].join("|");
}
export async function rememberPosition(view, position = true) {
  const { id, updated } = view.doc;
  if (!id) return;
  // Do not replace another window's edits. If the revision changed, pass
  // a navigation request to the receiving frame to validate on fresh data.
  const request = JSON.stringify({
    id,
    key: handoffKey(view.doc),
    active: view.active,
    filter: view.filter,
    range: view.chatRange,
  });
  const select = {
    sql: "INSERT OR REPLACE INTO prefs (key,value) VALUES (?,CASE WHEN EXISTS(SELECT 1 FROM comparisons WHERE id=? AND updated<>?) THEN ? ELSE ? END)",
    params: ["selection", id, updated, request, view.chatRange ? request : id],
  };
  if (!position) return cove.sql.execute(select.sql, select.params);
  await cove.sql.transaction([
    select,
    {
      sql: "UPDATE comparisons SET cursor_index=?,review_filter=? WHERE id=? AND updated=?",
      params: [view.active, view.filter, id, updated],
    },
  ]);
}
export const revision = async (id) =>
  (await cove.sql.query("SELECT updated FROM comparisons WHERE id=?", [id]))[0]
    ?.updated;
export async function forget(id, updated) {
  await cove.sql.transaction([
    {
      sql: "DELETE FROM fragments WHERE token IN (SELECT token FROM comparisons WHERE id=? AND updated=?)",
      params: [id, updated],
    },
    {
      sql: "DELETE FROM comparisons WHERE id=? AND updated=?",
      params: [id, updated],
    },
  ]);
  return (await revision(id)) === undefined;
}
// A short manual edit needs only one host call, even on a large comparison.
// Bound the worst-case escaped draft plus the encoded first fragment to 256 KiB.
// Other edits fold the overlay back into the compressed revision atomically.
export async function saveDraft(v) {
  const { id, updated, schema } = v.doc;
  if (schema !== 4 || v.manual === undefined) return save(v);
  const text = v.manual,
    patch = draftPatch(v);
  if (!patch) return save(v);
  const stamp = Math.max(Date.now(), updated + 1);
  const res = await cove.sql.execute(
    "UPDATE comparisons SET draft=?, updated=?, cursor_index=?,review_filter=? WHERE id=? AND updated=?",
    [JSON.stringify(patch), stamp, v.active, v.filter, id, updated],
  );
  if (res?.changes === 0) throw Error("conflict");
  v.doc.updated = stamp;
  v.doc.lastDraft = text;
  v.doc.patch = patch;
}
// The prompt can be stale by the time the user responds. Only evict the
// exact, still-oldest revision they approved, in the same commit as its
// replacement. Automatic conflict copies have no eviction permission.
async function insertComparison(params, oldest) {
  const insert = {
    sql: "INSERT INTO comparisons (title,updated,body,token,id,review_filter) SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM comparisons) < ?",
    params: [...params, historyLimit],
  };
  if (!oldest) {
    if ((await cove.sql.execute(insert.sql, insert.params))?.changes === 0)
      throw Error("full");
    return;
  }
  await cove.sql.transaction([
    {
      sql: "DELETE FROM comparisons WHERE id=? AND updated=? AND id=(SELECT id FROM comparisons ORDER BY updated ASC,id ASC LIMIT 1) AND (SELECT count(*) FROM comparisons)=?",
      params: [oldest.id, oldest.updated, historyLimit],
    },
    insert,
  ]);
  const [saved] = await cove.sql.query(
    "SELECT id FROM comparisons WHERE id=?",
    [params[4]],
  );
  if (!saved) throw Error("full");
}
export async function save(v, oldest) {
  const { title, names, texts, options } = v.doc;
  const doc = {
    title,
    names,
    texts,
    options,
    schema: 4,
    confirmedTable: v.doc.confirmedTable,
    legacyTable: v.doc.legacyTable,
    legacyFields: !!v.doc.legacyFields,
    legacyKeys: !!v.doc.legacyKeys,
    profiles: v.profiles,
    points: v.points,
    review: snapshot(v),
    id: v.doc.id ?? crypto.randomUUID(),
  };
  const encoded = await encode(JSON.stringify(doc));
  const token = crypto.randomUUID(),
    updated = Math.max(Date.now(), (v.doc.updated ?? 0) + 1);
  const prune = (key) =>
    cove.sql.execute(
      "DELETE FROM fragments WHERE token=? AND NOT EXISTS (SELECT 1 FROM comparisons WHERE token=?)",
      [key, key],
    );
  try {
    for (let i = partSize; i <= encoded.length; i += partSize) {
      await cove.sql.execute(
        "INSERT INTO fragments (token,part,value,created) VALUES (?,?,?,?)",
        [token, i / partSize, encoded.slice(i, i + partSize), updated],
      );
    }
    const params = [title, updated, encoded.slice(0, partSize), token];
    if (v.doc.id) {
      const res = await cove.sql.execute(
        "UPDATE comparisons SET title=?, updated=?, body=?, token=?,cursor_index=NULL, draft=NULL,review_filter=? WHERE id=? AND updated=?",
        [...params, v.filter, doc.id, v.doc.updated],
      );
      if (res?.changes === 0) throw Error("conflict");
    } else await insertComparison([...params, doc.id, v.filter], oldest);
  } catch (e) {
    await prune(token).catch(() => {});
    throw e;
  }
  const previous = v.doc.token;
  v.doc = { ...doc, updated, token };
  if (previous && v.large === false) {
    v.large = encoded.length >= partSize;
    return;
  }
  v.large = encoded.length >= partSize;
  await cove.sql
    .execute(
      "DELETE FROM fragments WHERE (created<? OR token=? OR token=?) AND NOT EXISTS (SELECT 1 FROM comparisons WHERE comparisons.token=fragments.token)",
      [Date.now() - 86400000, previous ?? "", oldest?.token ?? ""],
    )
    .catch(() => {});
}
