import { localDate, normalizeEntry } from "./rules.js";

const keyPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const colors = ["yellow", "green", "blue", "pink"];
const maxActionResultBytes = 64 * 1024;
const columns = "clip_key AS key, title, passage, note, source AS url, clip_locator AS locator, clip_color AS color, clip_created AS created";
const insert = "INSERT INTO items (title, passage, note, source, revisit, clip_key, clip_locator, clip_color, clip_created) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(clip_key) DO NOTHING";

export const clippingMigration = [
  { sql: "ALTER TABLE items ADD COLUMN clip_key TEXT" },
  { sql: "ALTER TABLE items ADD COLUMN clip_locator TEXT NOT NULL DEFAULT '{}'" },
  { sql: "ALTER TABLE items ADD COLUMN clip_color TEXT NOT NULL DEFAULT 'yellow'" },
  { sql: "ALTER TABLE items ADD COLUMN clip_created TEXT NOT NULL DEFAULT ''" },
  { sql: "CREATE UNIQUE INDEX items_clip_key ON items(clip_key)" },
  { sql: "CREATE INDEX items_clip_source ON items(source, clip_key)" },
];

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
    if (offset !== undefined && (!Number.isSafeInteger(offset) || offset < 0)) throw new Error("Invalid text position.");
    return { kind: "web", prefix, suffix, ...(offset !== undefined && { offset }) };
  }
  if (value.kind === "youtube") {
    if (!Number.isSafeInteger(value.seconds) || value.seconds < 0 || value.seconds > 864000) throw new Error("Invalid video time.");
    return { kind: "youtube", seconds: value.seconds };
  }
  if (value.kind === "pdf") {
    if (!Number.isSafeInteger(value.page) || value.page < 1 || value.page > 50 ||
        typeof value.pdfID !== "string" || !/^[a-f0-9]{64}$/i.test(value.pdfID)) throw new Error("Invalid PDF page.");
    return { kind: "pdf", page: value.page, pdfID: value.pdfID, prefix, suffix };
  }
  throw new Error("Choose a supported clipping source.");
}

function newClipping(value) {
  if (value.snapshot !== undefined || value.metadata?.parts || value.snapshotTransfer)
    throw new Error("Update Reading Inbox to 3.3.0 before importing saved articles.");
  const fields = normalizeEntry(value);
  const place = locator(value.locator);
  const passage = short(value.passage, 2400).trim();
  if ((!passage && place.kind !== "youtube") || (place.kind !== "pdf" && !fields.url)) {
    throw new Error("Include a passage and its source.");
  }
  if (place.kind === "youtube" && !["youtube.com", "www.youtube.com", "m.youtube.com"].includes(new URL(fields.url).hostname)) {
    throw new Error("Choose a YouTube video page.");
  }
  const created = value.created === undefined ? new Date().toISOString() : short(value.created, 32);
  if (!Number.isFinite(Date.parse(created))) throw new Error("Invalid clipping date.");
  return [fields.title, passage, fields.note, fields.url, localDate(), key(value.key), JSON.stringify(place), color(value.color), created];
}

function result(value) {
  return { text: JSON.stringify(value) };
}

export function browserClippingAction(sql, refresh) {
  return async ({ operation, payload }) => {
    const args = JSON.parse(short(payload, 16000));
    if (operation === "list") {
      if (args.features === true) return result({ snapshots: false });
      const cursor = args.cursor === undefined ? "" : key(args.cursor);
      const url = short(args.url ?? "", 1000);
      const search = short(args.search ?? "", 180).toLowerCase();
      const rows = await sql.query(
        "SELECT " + columns + " FROM items WHERE clip_key > ? AND (? = '' OR source = ?) AND (? = '' OR instr(lower(title || ' ' || passage || ' ' || note || ' ' || source), ?) > 0) ORDER BY clip_key LIMIT 7",
        [cursor, url, url, search, search],
      );
      const batch = rows.slice(0, 6).map((row) => ({ ...row, locator: JSON.parse(row.locator) }));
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
      if (!Array.isArray(values) || values.length < 1 || values.length > 8) throw new Error("Select up to eight clippings for each import batch.");
      const statements = values.map((entry) => ({ sql: insert, params: newClipping(entry) }));
      await sql.transaction(statements);
      await refresh();
      return result({ keys: values.map((entry) => entry.key) });
    }
    if (operation === "update") {
      const id = key(args.key);
      const fields = normalizeEntry({ title: "Highlight", note: args.note });
      await sql.execute("UPDATE items SET note=?, clip_color=? WHERE clip_key=?", [fields.note, color(args.color), id]);
      await refresh();
      return result({ key: id });
    }
    if (operation === "reanchor") {
      const id = key(args.key);
      const next = locator(args.locator);
      const rows = await sql.query("SELECT clip_locator AS locator FROM items WHERE clip_key=?", [id]);
      if (rows.length !== 1 || JSON.parse(rows[0].locator).kind !== next.kind) throw new Error("Open the saved highlight again.");
      await sql.execute("UPDATE items SET clip_locator=? WHERE clip_key=?", [JSON.stringify(next), id]);
      await refresh();
      return result({ key: id });
    }
    if (operation === "remove") {
      const id = key(args.key);
      await sql.execute("DELETE FROM items WHERE clip_key=?", [id]);
      await refresh();
      return result({ key: id });
    }
    throw new Error("Unknown browser clipping action.");
  };
}
