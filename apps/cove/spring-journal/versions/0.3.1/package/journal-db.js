// The first step is the exact, immutable 0.1.0 migration.
const migrations = [[{
  sql: `CREATE TABLE spring_records (
    kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL,
    image TEXT NOT NULL DEFAULT '', PRIMARY KEY (kind, id)
  )`
}], [
  { sql: "ALTER TABLE spring_records ADD COLUMN stamp TEXT NOT NULL DEFAULT ''" },
  { sql: "ALTER TABLE spring_records ADD COLUMN weight INTEGER NOT NULL DEFAULT 0" },
  // A failed expectation must roll back the entire batch. The SDK only reports
  // batch success, so a zero-row UPDATE cannot serve as a concurrency check.
  { sql: "CREATE TABLE spring_guard (ok INTEGER CONSTRAINT spring_changed CHECK (ok = 1))" }
]];

export function conflict() {
  throw Object.assign(new Error("This item has changed. Reopen it before saving."), { code: "CONFLICT" });
}

function guard(condition, ...params) {
  return { sql: "INSERT INTO spring_guard (ok) SELECT 0 WHERE " + condition, params };
}
function put({ kind, id, data, stamp, weight }, checks = []) {
  const tests = checks.map(() => "(SELECT stamp FROM spring_records WHERE kind = ? AND id = ?) IS ?");
  return {
    sql: `INSERT INTO spring_records(kind,id,data,stamp,weight)
      SELECT ?,?,?,?,? WHERE ${tests.join(" AND ") || "1"}
      ON CONFLICT(kind,id) DO UPDATE SET data=excluded.data, stamp=excluded.stamp, weight=excluded.weight`,
    params: [kind, id, data, stamp, weight, ...checks.flatMap(c => [c.kind, c.id, c.stamp])]
  };
}
const collect = {
  sql: `DELETE FROM spring_records WHERE kind = 'photo' AND stamp = ''
    AND id NOT IN (SELECT media.value FROM spring_records AS parent,
       json_each(parent.data, '$.media') AS media WHERE parent.kind IN ('entry','draft'))`
};
const fields = "id, stamp, data, image <> '' AS embedded";
const childKind = { entry: "purged", draft: "retired" };

// BrowserAppFrame admits 64 requests per second and 32 outstanding requests
// across all SDK methods. Leave room for user interactions during an import.
const starts = [], waiting = [];
let active = 0;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
function paced(api) {
  if (!globalThis.cove) return api;
  const call = method => async (...args) => {
    if (active >= 12) await new Promise(resolve => waiting.push(resolve));
    else active++;
    try {
      for (let attempt = 0; ; attempt++) {
        while (starts.length >= 52) {
          const delay = starts[0] + 1010 - performance.now();
          if (delay > 0) await pause(delay);
          else starts.shift();
        }
        starts.push(performance.now());
        try { return await api[method](...args); }
        catch (error) {
          // Only this specific response guarantees that no statement ran.
          if (attempt || error.message !== "App request rate exceeded; wait before retrying") throw error;
          await pause(1050);
        }
      }
    } finally {
      if (waiting.length) waiting.shift()();
      else active--;
    }
  };
  return { query: call("query"), execute: call("execute"), transaction: call("transaction"), migrate: call("migrate") };
}

export function sqlBackend(api) {
  const sql = paced(api);
  return {
    async usage() {
      // Cove does not expose page or freelist pragmas. Estimate payload plus
      // record and primary-key overhead, counting shared photos once.
      const [row] = await sql.query(`SELECT coalesce(sum(
        length(CAST(data AS BLOB)) + length(image) + length(stamp) +
        2 * (length(CAST(id AS BLOB)) + length(kind)) + 64), 0) AS used
        FROM spring_records`, []);
      return { used: Number(row.used), limit: 16 * 1024 * 1024 };
    },
    async init() {
      await sql.migrate(migrations);
      // A closed frame might leave a partially staged upload behind.
      await sql.execute("DELETE FROM spring_records WHERE kind = 'photo' AND stamp <> '' AND stamp < ?",
        [String(Date.now() - 600000)]);
    },
    async read(kind, id) {
      const [row] = await sql.query("SELECT " + fields + " FROM spring_records WHERE kind = ? AND id = ?", [kind, id]);
      return row;
    },
    async legacyIds() {
      const rows = await sql.query(
        "SELECT id FROM spring_records WHERE kind='entry' AND image<>'' LIMIT 100", []
      );
      return rows.map(row => row.id);
    },
    async list(kind) {
      const rows = [];
      let after = "";
      for (;;) {
        // Weight includes the host's JSON escaping. Pre-upgrade rows use a
        // conservative bound. Always include at least the first valid row.
        const page = await sql.query(`WITH batch AS (
          SELECT ${fields}, CASE WHEN weight > 0 THEN weight ELSE length(CAST(data AS BLOB))*6+1024 END AS cost
          FROM spring_records WHERE kind = ? AND id > ? ORDER BY id LIMIT 100
        ), sized AS (
          SELECT *, sum(cost) OVER (ORDER BY id) AS total FROM batch
        ) SELECT id, stamp, data, embedded FROM sized WHERE total <= 260000 OR total = cost ORDER BY id`,
        [kind, after]);
        if (!page.length) return rows;
        rows.push(...page);
        after = rows.at(-1).id;
      }
    },
    async image(id, kind = "photo") {
      const [row] = await sql.query("SELECT image FROM spring_records WHERE kind = ? AND id = ?", [kind, id]);
      return row?.image || "";
    },
    async commit({ checks, writes, images = new Map(), refs = [], purgeId, legacy, cleanup = false }) {
      const batch = checks.map(({ kind, id, stamp }) =>
        guard("(SELECT stamp FROM spring_records WHERE kind = ? AND id = ?) IS NOT ?", kind, id, stamp));
      const token = Date.now() + ":" + crypto.randomUUID();
      let staged = false;
      try {
        // Most edits only replace one metadata row. A conditional statement
        // checks the original revision and returns a normal zero on conflicts.
        if (!legacy && !cleanup && !refs.length && !images.size && writes.length === 1 && writes[0].data !== null) {
          const statement = put(writes[0], checks);
          if (!(await sql.execute(statement.sql, statement.params)).changes) conflict();
          return;
        }
        // Stage one immutable image per bounded RPC. Existing content, including
        // a draft promoted to an entry, is reused even at the database limit.
        if (images.size && !legacy) {
          const keys = [...images.keys()];
          const known = await sql.query(`SELECT id FROM spring_records WHERE kind='photo' AND id IN
            (${keys.map(() => "?").join(",")})`, keys);
          for (const [id, image] of images) {
            if (known.some(r => r.id === id)) continue;
            staged = true;
            await sql.execute("INSERT OR IGNORE INTO spring_records(kind,id,data,image,stamp) VALUES ('photo',?,'',?,?)",
              [id, image, token]);
          }
        }
        if (legacy) {
          // Release old overflow pages before reinserting the photo near quota.
          // For unusually large escaped notes keep the image inside SQLite so
          // that the combined transaction still fits in the preview RPC.
          const image = images.get(legacy.key);
          const move = image && image.length + writes[0].weight > 250 * 1024;
          if (move) batch.push({
            sql: "UPDATE OR IGNORE spring_records SET kind='photo', id=?, data='' WHERE kind=? AND id=?",
            params: [legacy.key, legacy.kind, legacy.id]
          });
          batch.push({ sql: "DELETE FROM spring_records WHERE kind = ? AND id = ?", params: [legacy.kind, legacy.id] });
          if (image && !move) batch.push({
            sql: "INSERT OR IGNORE INTO spring_records(kind,id,data,image) VALUES('photo',?,'',?)",
            params: [legacy.key, image]
          });
        }
        if (refs.length) {
          const keys = [...new Set(refs)];
          const where = "kind = 'photo' AND id IN (" + keys.map(() => "?").join(",") + ")";
          batch.push(guard("(SELECT count(*) FROM spring_records WHERE " + where + ") <> ?", ...keys, keys.length));
          batch.push({ sql: "UPDATE spring_records SET stamp = '' WHERE stamp <> '' AND " + where, params: keys });
        }
        if (purgeId) batch.push({
          sql: `UPDATE spring_records SET kind='retired', data='', stamp='', weight=0
            WHERE kind='draft' AND json_extract(data, '$.id')=?`, params: [purgeId]
        });
        for (const row of writes) {
          if (row.data === null) batch.push({
            sql: "UPDATE spring_records SET kind=?, data=?, stamp='', weight=0 WHERE kind=? AND id=?",
            params: [childKind[row.kind], row.receipt || "", row.kind, row.id]
          });
          else batch.push(put(row));
        }
        if (cleanup) batch.push(collect);
        await sql.transaction(batch);
      } catch (error) {
        if (staged) {
          // Never remove an image published by another window.
          await sql.execute("DELETE FROM spring_records WHERE kind='photo' AND stamp=?", [token]).catch(() => {});
        }
        if (/spring_changed/i.test(error.message)) conflict();
        if (/database or disk is full|SQLITE_FULL/i.test(error.message))
          throw Object.assign(new Error("The journal is full."), { code: "STORAGE_FULL" });
        throw error;
      }
    }
  };
}

function request(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const legacyPrefix = "spring-journal.v1.";
const legacyLock = fn => globalThis.navigator?.locks
  ? navigator.locks.request(legacyPrefix, fn) : fn();
const encoder = new TextEncoder();
async function fingerprint(text) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

// V2 imported the old store without recording source fingerprints. Reconcile
// only matching snapshots; a tombstone alone cannot identify the old version.
function legacyMatch(row, source) {
  if (!row?.data || !source.data) return false;
  if (row.data === source.data && row.image === source.image) return true;
  const item = JSON.parse(row.data), old = JSON.parse(source.data);
  if (!["id", "updated", "title", "body", "date", "art"].every(k => item[k] === old[k])) return false;
  const media = item.media ?? [];
  return source.image ? media.length === 1 && media[0] === source.photoHash : !media.length;
}

async function legacySnapshot() {
  const rows = [];
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(legacyPrefix)) continue;
    const match = /^(entry\..+|draft\.|prefs\.)$/.exec(key.slice(legacyPrefix.length));
    if (!match) continue;
    const [kind] = match[1].split(".");
    const id = match[1].slice(kind.length + 1);
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    let old, item;
    try {
      old = JSON.parse(raw);
      if (kind !== "entry" || old.purged !== true) {
        item = JSON.parse(old.data);
        if (!item || typeof item !== "object" || (kind === "entry" && item.id !== id)) continue;
      }
    } catch { continue; } // Leave unrecognised values untouched.
    rows.push({
      kind: kind === "entry" && old.purged === true ? "purged" : kind, id, data: old.data ?? "", image: old.image || "",
      digest: await fingerprint(raw), photoHash: old.image ? await fingerprint(old.image) : ""
    });
  }
  return rows;
}

// Standalone file only. No query, write or migration failure inside Cove can
// switch an installed copy to browser storage.
export function browserBackend() {
  let db;
  const range = kind => IDBKeyRange.bound([kind, ""], [kind, []], false, true);
  const run = async (mode, fn) => {
    const tx = db.transaction("records", mode);
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || new Error("Storage transaction aborted."));
    });
    try {
      const value = await fn(tx.objectStore("records"));
      await done;
      return value;
    } catch (error) {
      try { tx.abort(); } catch {}
      await done.catch(() => {});
      if (error.name === "QuotaExceededError" || tx.error?.name === "QuotaExceededError")
        throw Object.assign(new Error("Browser storage is full."), { code: "STORAGE_FULL" });
      throw error;
    }
  };
  async function importLegacy() {
    if (await run("readonly", store => request(store.get(["schema", "legacy-index"])))) return;
    await legacyLock(async () => {
      const rows = await legacySnapshot();
      await run("readwrite", async store => {
        if (await request(store.get(["schema", "legacy-index"]))) return;
        const imported = !!await request(store.get(["schema", "imported"]));
        for (const row of rows) {
          const { kind, id, data, image, digest } = row;
          if (!imported) store.add({ kind, id, stamp: "", data, image, embedded: !!image });
          if (kind !== "entry" && kind !== "draft") continue;
          let target = id;
          if (imported) {
            if (kind === "entry") {
              if (!legacyMatch(await request(store.get([kind, id])), row)) continue;
            } else {
              const drafts = await request(store.getAll(range("draft")));
              const matches = drafts.filter(item => legacyMatch(item, row));
              if (matches.length !== 1) continue;
              target = matches[0].id;
            }
          }
          store.put({ kind: "legacy", id: kind + "." + id, source: kind, target, digest });
        }
        if (!imported) store.add({ kind: "schema", id: "imported" });
        store.add({ kind: "schema", id: "legacy-index" });
      });
    });
  }
  async function cleanLegacy() {
    // Check durable tombstones after commit. A crash between IndexedDB and
    // localStorage is harmless: this also runs when the journal reopens.
    const retired = await run("readonly", async store => {
      const matches = [];
      for (const row of await request(store.getAll(range("legacy")))) {
        if (row.target && await request(store.count([childKind[row.source], row.target]))) matches.push(row);
      }
      return matches;
    });
    if (!retired.length) return;
    await legacyLock(async () => {
      for (const row of retired) {
        const key = legacyPrefix + row.id;
        const raw = localStorage.getItem(key);
        if (raw && await fingerprint(raw) === row.digest && localStorage.getItem(key) === raw) {
          // Mirror V1's own purge marker so stale V1 writers cannot revive it.
          if (row.source === "entry") localStorage.setItem(key, '{"purged":true}');
          else localStorage.removeItem(key);
        }
      }
    });
    await run("readwrite", store => {
      for (const row of retired) store.delete(["legacy", row.id]);
    });
  }
  return {
    async init() {
      const open = indexedDB.open("spring-journal.v2", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("records", { keyPath: ["kind", "id"] });
      db = await request(open);
      db.onversionchange = () => db.close();
      await importLegacy();
      await cleanLegacy().catch(() => {});
    },
    async usage() {
      const used = await run("readonly", store => new Promise((resolve, reject) => {
        const cursor = store.openCursor();
        let total = 0;
        cursor.onsuccess = () => {
          const row = cursor.result;
          if (!row) return resolve(total);
          const { image, ...item } = row.value;
          total += (image?.length || 0) + encoder.encode(JSON.stringify(item)).length;
          row.continue();
        };
        cursor.onerror = () => reject(cursor.error);
      }));
      let limit = 0;
      try {
        const capacity = await navigator.storage?.estimate();
        if (capacity?.quota) limit = used + Math.max(0, capacity.quota - (capacity.usage || 0));
      } catch { /* Some file origins do not provide quota estimates. */ }
      return { used, limit };
    },
    read: (kind, id) => run("readonly", store => request(store.get([kind, id]))),
    list: kind => run("readonly", store => request(store.getAll(range(kind)))),
    legacyIds: () => run("readonly", async store =>
      (await request(store.getAll(range("entry")))).filter(row => row.embedded).map(row => row.id)),
    image: (id, kind = "photo") => run("readonly", async store =>
      (await request(store.get([kind, id])))?.image || ""),
    async commit({ checks, writes, images = new Map(), refs = [], purgeId, legacy, cleanup = false }) {
      await run("readwrite", async store => {
        for (const { kind, id, stamp } of checks) {
          const row = await request(store.get([kind, id]));
          if ((row?.stamp ?? null) !== stamp) conflict();
        }
        if (legacy) {
          store.delete([legacy.kind, legacy.id]);
          if (legacy.kind === "draft") {
            const origin = await request(store.get(["legacy", "draft."]));
            if (origin) store.put({ ...origin, target: writes[0].id });
          }
        }
        for (const [id, image] of images) {
          if (!await request(store.count(["photo", id]))) store.add({ kind: "photo", id, image });
        }
        for (const id of refs) if (!await request(store.count(["photo", id]))) conflict();
        const retire = (kind, id, receipt = "") => {
          store.delete([kind, id]);
          store.put({ kind: childKind[kind], id, stamp: "", data: receipt });
        };
        if (purgeId) {
          for (const row of await request(store.getAll(range("draft"))))
            if (JSON.parse(row.data).id === purgeId) retire("draft", row.id);
        }
        for (const row of writes) {
          if (row.data === null) retire(row.kind, row.id, row.receipt);
          else store.put(row);
        }
        if (!cleanup) return;
        const used = new Set();
        for (const kind of ["entry", "draft"]) {
          for (const row of await request(store.getAll(range(kind))))
            for (const id of JSON.parse(row.data).media || []) used.add(id);
        }
        for (const k of await request(store.getAllKeys(range("photo"))))
          if (!used.has(k[1])) store.delete(k);
      });
      if (purgeId || writes.some(row => row.data === null)) await cleanLegacy().catch(() => {});
    }
  };
}
