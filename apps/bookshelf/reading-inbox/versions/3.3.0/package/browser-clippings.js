import { localDate, normalizeEntry } from "./rules.js";

const keyPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const colors = ["yellow", "green", "blue", "pink"];
const maxActionResultBytes = 64 * 1024;
const columns =
  "clip_key AS key, title, passage, note, source AS url, clip_locator AS locator, clip_color AS color, clip_created AS created, clip_tags AS tags, clip_meta AS metadata";
// A 3.2 import could save the excerpt before rejecting the first part.
// Repair only the same capture after migration. Preserve edits and complete copies.
const insertBase =
  "INSERT INTO items (title, passage, note, source, revisit, clip_key, clip_locator, clip_color, clip_created, clip_tags, clip_meta) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(clip_key) ";
const insert = insertBase + "DO NOTHING";
const restoreSnapshot = insertBase +
  "DO UPDATE SET clip_meta=excluded.clip_meta, clip_tags=excluded.clip_tags " +
  "WHERE items.clip_meta='{}' AND items.source=excluded.source AND items.passage=excluded.passage " +
  "AND items.clip_created=excluded.clip_created";

export const clippingMigration = [
  { sql: "ALTER TABLE items ADD COLUMN clip_key TEXT" },
  { sql: "ALTER TABLE items ADD COLUMN clip_locator TEXT NOT NULL DEFAULT '{}'" },
  { sql: "ALTER TABLE items ADD COLUMN clip_color TEXT NOT NULL DEFAULT 'yellow'" },
  { sql: "ALTER TABLE items ADD COLUMN clip_created TEXT NOT NULL DEFAULT ''" },
  { sql: "CREATE UNIQUE INDEX items_clip_key ON items(clip_key)" },
  { sql: "CREATE INDEX items_clip_source ON items(source, clip_key)" },
];

export const articleMigration = [
  { sql: "ALTER TABLE items ADD COLUMN clip_tags TEXT NOT NULL DEFAULT ''" },
  { sql: "ALTER TABLE items ADD COLUMN clip_meta TEXT NOT NULL DEFAULT '{}'" },
  {
    sql: "CREATE TABLE article_parts (item_key TEXT NOT NULL, part INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY(item_key,part))",
  },
];

function tags(value) {
  const names = short(value ?? "", 260)
    .split(/[,#]/)
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);
  if (names.length > 10 || names.some((name) => name.length > 40))
    throw new Error("Use up to ten tags of 40 characters each.");
  return [...new Set(names)].join(", ");
}

function metadata(value = {}) {
  const author = short(value.author ?? "", 160);
  const cover = short(value.cover ?? "", 1000);
  const thumbnail = short(value.thumbnail ?? "", 4000);
  if (thumbnail && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(thumbnail))
    throw new Error("Invalid thumbnail.");
  const minutes = Number.isInteger(value.minutes) && value.minutes > 0 && value.minutes <= 200 ? value.minutes : 0;
  const parts = value.parts ?? 0;
  if (!Number.isInteger(parts) || parts < 0 || parts > 20 || (cover && !/^https?:\/\//i.test(cover)))
    throw new Error("Invalid article information.");
  return {
    author,
    cover,
    thumbnail,
    minutes,
    parts,
    type: ["article", "answer", "note"].includes(value.type) ? value.type : "highlight",
  };
}

function short(value, max) {
  if (typeof value !== "string" || value.length > max) throw new Error("The clipping text is invalid or too long.");
  return value;
}

function key(value) {
  if (typeof value !== "string" || !keyPattern.test(value)) throw new Error("Invalid clipping identifier.");
  return value;
}

function color(value) {
  if (!colors.includes(value)) throw new Error("Choose a supported highlight color.");
  return value;
}

function locator(value) {
  if (!value || typeof value !== "object") throw new Error("Invalid source location.");
  const prefix = short(value.prefix ?? "", 160);
  const suffix = short(value.suffix ?? "", 160);
  if (value.kind === "web") {
    const offset = value.offset;
    if (offset !== undefined && (!Number.isSafeInteger(offset) || offset < 0))
      throw new Error("Invalid text position.");
    return { kind: "web", prefix, suffix, ...(offset !== undefined && { offset }) };
  }
  if (value.kind === "youtube") {
    if (!Number.isSafeInteger(value.seconds) || value.seconds < 0 || value.seconds > 864000)
      throw new Error("Invalid video time.");
    return { kind: "youtube", seconds: value.seconds };
  }
  if (value.kind === "pdf") {
    if (
      !Number.isSafeInteger(value.page) ||
      value.page < 1 ||
      value.page > 50 ||
      typeof value.pdfID !== "string" ||
      !/^[a-f0-9]{64}$/i.test(value.pdfID)
    )
      throw new Error("Invalid PDF page.");
    return {
      kind: "pdf",
      page: value.page,
      pdfID: value.pdfID,
      prefix,
      suffix,
      ...(Number.isSafeInteger(value.offset) && value.offset >= 0 && { offset: value.offset }),
    };
  }
  throw new Error("Choose a supported clipping source.");
}

function newClipping(value) {
  const fields = normalizeEntry(value);
  const place = locator(value.locator);
  const passage = short(value.passage, 2400).trim();
  if ((!passage && place.kind !== "youtube") || (place.kind !== "pdf" && !fields.url)) {
    throw new Error("Include a passage and its source.");
  }
  if (
    place.kind === "youtube" &&
    !["youtube.com", "www.youtube.com", "m.youtube.com"].includes(new URL(fields.url).hostname)
  ) {
    throw new Error("Choose a YouTube video page.");
  }
  const created = value.created === undefined ? new Date().toISOString() : short(value.created, 32);
  if (!Number.isFinite(Date.parse(created))) throw new Error("Invalid clipping date.");
  return [
    fields.title,
    passage,
    fields.note,
    fields.url,
    localDate(),
    key(value.key),
    JSON.stringify(place),
    color(value.color),
    created,
    tags(value.tags),
    JSON.stringify(metadata(value.metadata)),
  ];
}

function result(value) {
  return { text: JSON.stringify(value) };
}

export function browserClippingAction(sql, refresh) {
  return async ({ operation, payload }) => {
    const args = JSON.parse(short(payload, 16000));
    if (operation === "list") {
      if (args.features === true) return result({ snapshots: true });
      const cursor = args.cursor === undefined ? "" : key(args.cursor);
      const url = short(args.url ?? "", 1000);
      const search = short(args.search ?? "", 180).toLowerCase();
      const rows = await sql.query(
        "SELECT " +
          columns +
          " FROM items WHERE clip_key > ? AND (? = '' OR source = ?) AND (? = '' OR instr(lower(title || ' ' || passage || ' ' || note || ' ' || source || ' ' || clip_tags), ?) > 0) ORDER BY clip_key LIMIT 7",
        [cursor, url, url, search, search],
      );
      const batch = rows
        .slice(0, 6)
        .map((row) => ({ ...row, locator: JSON.parse(row.locator), metadata: JSON.parse(row.metadata) }));
      const encoder = new TextEncoder();
      while (true) {
        const page = result({ rows: batch, next: rows.length > batch.length ? batch.at(-1).key : "" });
        // Cove measures the encoded action result, including the text envelope.
        if (encoder.encode(JSON.stringify(page)).byteLength <= maxActionResultBytes) return page;
        if (batch.length === 1) throw new Error("A highlight is too large to list. Shorten its note in Cove.");
        batch.pop();
      }
    }
    if (operation === "save" || operation === "import") {
      const values = operation === "save" ? [args] : args;
      if (!Array.isArray(values) || values.length < 1 || values.length > 8)
        throw new Error("Select up to eight clippings for each import batch.");
      const statements = values.map((entry) => {
        const article = Boolean(entry.metadata?.parts);
        if (article && operation === "import" && entry.snapshotTransfer !== true)
          throw new Error("Use an updated Ask Cove backup containing the complete article.");
        return { sql: article ? restoreSnapshot : insert, params: newClipping(entry) };
      });
      await sql.transaction(statements);
      await refresh();
      return result({ keys: values.map((entry) => entry.key) });
    }
    if (operation === "snapshot" || operation === "readSnapshot") {
      const id = key(args.key);
      const part = args.part;
      const [row] = await sql.query("SELECT clip_meta FROM items WHERE clip_key=?", [id]);
      if (!row || !Number.isInteger(part) || part < 0 || part >= (JSON.parse(row.clip_meta).parts ?? 0))
        throw new Error("Unknown article part.");
      if (operation === "snapshot") {
        const body = short(args.body, 6000);
        await sql.execute(
          "INSERT INTO article_parts(item_key,part,body) VALUES (?,?,?) ON CONFLICT(item_key,part) DO NOTHING",
          [id, part, body],
        );
        return result({ key: id, part });
      }
      const [saved] = await sql.query("SELECT body FROM article_parts WHERE item_key=? AND part=?", [id, part]);
      if (!saved) throw new Error("The article has not finished syncing.");
      return result(saved);
    }
    if (operation === "update") {
      const id = key(args.key);
      const fields = normalizeEntry({ title: "Highlight", note: args.note });
      await sql.execute("UPDATE items SET note=?, clip_color=?, clip_tags=coalesce(?,clip_tags) WHERE clip_key=?", [
        fields.note,
        color(args.color),
        args.tags === undefined ? null : tags(args.tags),
        id,
      ]);
      await refresh();
      return result({ key: id });
    }
    if (operation === "reanchor") {
      const id = key(args.key);
      const next = locator(args.locator);
      const rows = await sql.query("SELECT clip_locator AS locator FROM items WHERE clip_key=?", [id]);
      if (rows.length !== 1 || JSON.parse(rows[0].locator).kind !== next.kind)
        throw new Error("Open the saved highlight again.");
      await sql.execute("UPDATE items SET clip_locator=? WHERE clip_key=?", [JSON.stringify(next), id]);
      await refresh();
      return result({ key: id });
    }
    if (operation === "remove") {
      const id = key(args.key);
      await sql.transaction([
        { sql: "DELETE FROM article_parts WHERE item_key=?", params: [id] },
        { sql: "DELETE FROM items WHERE clip_key=?", params: [id] },
      ]);
      await refresh();
      return result({ key: id });
    }
    throw new Error("Unknown browser clipping action.");
  };
}
