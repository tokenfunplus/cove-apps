(() => {
  "use strict";

  // Keep the migration identical to cove-startup.json. A phone can only verify it.
  const steps = [
    [
      {
        sql: "CREATE TABLE salt_photos(id TEXT PRIMARY KEY, created INTEGER NOT NULL, source TEXT NOT NULL, thumb TEXT NOT NULL, profile TEXT NOT NULL, parts INTEGER NOT NULL, size INTEGER NOT NULL)",
      },
      {
        sql: "CREATE TABLE salt_parts(slot TEXT NOT NULL, n INTEGER NOT NULL, attempt TEXT NOT NULL, body TEXT NOT NULL, touched INTEGER NOT NULL, PRIMARY KEY(slot,n))",
      },
      {
        sql: "CREATE TABLE salt_prefs(id INTEGER PRIMARY KEY, value TEXT NOT NULL)",
      },
    ],
    [
      {
        sql: "CREATE TABLE salt_drafts(id TEXT PRIMARY KEY, album TEXT NOT NULL, created INTEGER NOT NULL, asset TEXT NOT NULL, meta TEXT NOT NULL, trash INTEGER NOT NULL)",
      },
      {
        sql: "CREATE TABLE salt_shelf(name TEXT PRIMARY KEY, meta TEXT NOT NULL)",
      },
    ],
  ];
  const MiB = 1024 * 1024;
  const chunkSize = 224 * 1024; // Both SQL arguments and encoded results must fit 256 KiB.
  const budget = 12 * MiB; // Leave space for SQLite pages, indexes and preferences.
  const jpegPrefix = "data:image/jpeg;base64,";
  const encoder = new TextEncoder();
  const interrupted =
    "Transfer interrupted. Check Salt on your Mac before trying again.";
  const incomplete = "This photo is incomplete. Refresh the gallery.";
  const full = "Salt storage is full. Remove photos on your Mac and try again.";
  let saving = false;

  function checkId(id) {
    if (typeof id !== "string" || !/^[A-Za-z0-9_.:-]{1,96}$/.test(id))
      throw new Error("Invalid photo ID.");
  }

  function checkJpeg(url) {
    if (typeof url !== "string" || !url.startsWith(jpegPrefix))
      throw new Error("Choose a JPEG photo.");
    const data = url.slice(jpegPrefix.length);
    const size =
      (data.length / 4) * 3 -
      (data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0);
    if (size > MiB) throw new Error("Each JPEG must be 1 MiB or smaller.");
    if (data.length % 4 || !/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(data))
      throw new Error("Invalid JPEG photo.");
  }

  function settings(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw new Error("Invalid Salt settings.");
    const json = JSON.stringify(value);
    if (encoder.encode(json).length > 8192)
      throw new Error("Salt settings are too large.");
    return json;
  }

  function requireMac() {
    const context = cove.ui.getContext();
    if (context.phone || context.readOnly)
      throw new Error("Open Salt on your Mac to make this change.");
  }

  async function init() {
    await cove.ready;
    await cove.sql.migrate(steps);
    const context = cove.ui.getContext();
    if (!context.phone && !context.readOnly) {
      await cove.sql.execute(
        "DELETE FROM salt_parts WHERE slot IN ('@phone','@mac') AND touched < unixepoch()-600",
      );
    }
  }

  // Poll the published rows only. Staging chunks and preference edits should
  // never prompt another download of the gallery.
  async function version() {
    const [row] = await cove.sql.query(
      "SELECT count(*) AS total, (SELECT id FROM salt_photos ORDER BY rowid DESC LIMIT 1) AS latest FROM salt_photos",
    );
    return row.total + "/" + (row.latest ?? "");
  }

  function metadata({ id, created, source, thumb, profile }) {
    return { id, created, source, thumb, profile: JSON.parse(profile) };
  }

  async function list() {
    const photos = [];
    // Three worst-case thumbnails and profiles fit even after JSON escaping.
    // Publication order is independent of the phone's clock.
    let before = Number.MAX_SAFE_INTEGER;
    for (;;) {
      const rows = await cove.sql.query(
        "SELECT rowid AS ordinal, id, created, source, thumb, profile FROM salt_photos WHERE rowid < ? ORDER BY rowid DESC LIMIT 3",
        [before],
      );
      photos.push(...rows.map(metadata));
      if (rows.length < 3) return photos;
      before = rows[rows.length - 1].ordinal;
    }
  }

  async function get(id) {
    checkId(id);
    const [row] = await cove.sql.query("SELECT * FROM salt_photos WHERE id=?", [
      id,
    ]);
    if (!row) return null;
    if (row.parts === 0) {
      const data = metadata(row),
        ids = data.profile.assetIds;
      if (!Array.isArray(ids) || !ids.length || ids.length > 3)
        throw Error(incomplete);
      const sources = [];
      for (const id of ids) {
        const asset = await cove.media.get({ id });
        if (!asset?.dataUrl) throw Error(incomplete);
        sources.push(asset.dataUrl);
      }
      return { ...data, dataUrl: sources[0], extraUrls: sources.slice(1) };
    }
    // At most three 1 MiB frames plus base64 and JSON framing.
    if (
      !Number.isInteger(row.parts) ||
      row.parts < 1 ||
      row.parts > Math.ceil((4 * MiB + 128) / chunkSize)
    ) {
      throw new Error(incomplete);
    }
    const pieces = [];
    for (let n = 0; n < row.parts; n++) {
      const [part] = await cove.sql.query(
        "SELECT body FROM salt_parts WHERE slot=? AND n=?",
        [id, n],
      );
      if (!part?.body) throw new Error(incomplete);
      pieces.push(part.body);
    }
    let frames;
    try {
      frames = JSON.parse(pieces.join(""));
    } catch {
      throw new Error(incomplete);
    }
    if (!Array.isArray(frames) || !frames.length || frames.length > 3)
      throw new Error(incomplete);
    frames.forEach(checkJpeg);
    const [dataUrl, ...extraUrls] = frames;
    return { ...metadata(row), dataUrl, extraUrls };
  }

  async function save({ id, source, thumb, profile, dataUrl, extraUrls = [] }) {
    if (saving) throw new Error("Wait for the current photo to finish saving.");
    const phone = !!cove.ui.getContext().phone;
    if (source !== (phone ? "phone" : "mac"))
      throw new Error("Invalid photo source.");
    let disconnected = false;
    function checkAccess() {
      const context = cove.ui.getContext();
      if (phone && (disconnected || context.connected !== true))
        throw new Error(interrupted);
      if (context.readOnly || (phone && context.phoneCanEdit !== true)) {
        throw new Error(
          "Pair again with Add photos and edit records enabled for Salt.",
        );
      }
    }
    checkAccess();
    checkId(id);
    checkJpeg(thumb);
    if (thumb.length > 32768) throw new Error("The thumbnail is too large.");
    if (!Array.isArray(extraUrls) || extraUrls.length > 2)
      throw new Error("Choose up to three photos.");
    const frames = [dataUrl, ...extraUrls];
    frames.forEach(checkJpeg);
    const payload = JSON.stringify(frames);
    const json = settings(profile);
    const size = payload.length + thumb.length + encoder.encode(json).length;
    const parts = Math.ceil(payload.length / chunkSize);
    const attempt = crypto.randomUUID();
    const slot = "@" + source;
    const unsubscribe =
      phone &&
      cove.ui.onContextChange((context) => {
        if (context.connected === false) disconnected = true;
      });
    saving = true;
    try {
      // A lost final acknowledgement may mean the previous save succeeded.
      const existing = await get(id);
      if (existing) {
        if (
          existing.source !== source ||
          existing.thumb !== thumb ||
          JSON.stringify(existing.profile) !== json ||
          JSON.stringify([existing.dataUrl, ...existing.extraUrls]) !== payload
        ) {
          throw new Error("A different photo already uses this ID.");
        }
        return {
          id,
          created: existing.created,
          source,
          thumb,
          profile: existing.profile,
        };
      }
      const [storage] = await cove.sql.query(
        "SELECT coalesce(sum(size),0) AS used FROM salt_photos",
      );
      if (storage.used + size > budget) throw new Error(full);

      // Reuse one staging area per source. Even an edit-only phone can clear
      // leftover bytes from an interrupted transfer without deleting records.
      checkAccess();
      await cove.sql.execute(
        "UPDATE salt_parts SET body='', attempt='' WHERE slot=?",
        [slot],
      );
      for (let n = 0; n < parts; n++) {
        checkAccess();
        await cove.sql.execute(
          "INSERT INTO salt_parts(slot,n,attempt,body,touched) VALUES(?,?,?,?,unixepoch()) " +
            "ON CONFLICT(slot,n) DO UPDATE SET attempt=excluded.attempt, body=excluded.body, touched=excluded.touched",
          [slot, n, attempt, payload.slice(n * chunkSize, (n + 1) * chunkSize)],
        );
      }

      // Another view may have displaced a chunk or used the remaining space.
      // The NOT NULL constraints make either case roll back the whole publish.
      checkAccess();
      const created = Date.now();
      await cove.sql.transaction([
        {
          sql:
            "INSERT INTO salt_photos(id,created,source,thumb,profile,parts,size) " +
            "SELECT ?,?,?,?,?,CASE WHEN count(*)=? AND sum(length(body))=? THEN count(*) END, " +
            "CASE WHEN (SELECT coalesce(sum(size),0) FROM salt_photos)<=? THEN ? END " +
            "FROM salt_parts WHERE slot=? AND attempt=?",
          params: [
            id,
            created,
            source,
            thumb,
            json,
            parts,
            payload.length,
            budget - size,
            size,
            slot,
            attempt,
          ],
        },
        {
          sql: "UPDATE salt_parts SET slot=? WHERE slot=? AND attempt=?",
          params: [id, slot, attempt],
        },
      ]);
      return { id, created, source, thumb, profile: JSON.parse(json) };
    } catch (error) {
      if (disconnected) throw new Error(interrupted);
      if (/database or disk is full|salt_photos\.size/i.test(error.message))
        throw new Error(full);
      if (/salt_photos\.parts/i.test(error.message))
        throw new Error(interrupted);
      throw error;
    } finally {
      saving = false;
      if (unsubscribe) unsubscribe();
    }
  }

  async function publishAssets({ id, source, profile, thumb }) {
    checkId(id);
    checkJpeg(thumb);
    if (thumb.length > 32768) throw Error(full);
    const ctx = cove.ui.getContext();
    if (
      ctx.readOnly ||
      source !== (ctx.phone ? "phone" : "mac") ||
      (ctx.phone && (!ctx.connected || !ctx.phoneCanEdit))
    )
      throw Error(interrupted);
    if (
      !Array.isArray(profile.assetIds) ||
      !profile.assetIds.length ||
      profile.assetIds.length > 3 ||
      profile.assetIds.some((id) => typeof id !== "string" || !id)
    )
      throw Error(incomplete);
    const json = settings(profile),
      size = encoder.encode(json).length + thumb.length;
    const [existing] = await cove.sql.query(
      "SELECT source,profile,thumb FROM salt_photos WHERE id=?",
      [id],
    );
    if (existing) {
      if (
        existing.profile !== json ||
        existing.source !== source ||
        existing.thumb !== thumb
      )
        throw Error(incomplete);
      return;
    }
    try {
      await cove.sql.execute(
        "INSERT INTO salt_photos(id,created,source,thumb,profile,parts,size) SELECT ?,?,?,?,?,0,CASE WHEN (SELECT coalesce(sum(size),0) FROM salt_photos)<=? THEN ? END",
        [id, Date.now(), source, thumb, json, budget - size, size],
      );
    } catch (e) {
      if (/database or disk is full|salt_photos.size/i.test(e.message))
        throw Error(full);
      throw e;
    }
  }
  async function remove(id) {
    requireMac();
    checkId(id);
    await cove.sql.transaction([
      { sql: "DELETE FROM salt_parts WHERE slot=?", params: [id] },
      { sql: "DELETE FROM salt_photos WHERE id=?", params: [id] },
    ]);
  }

  async function loadPrefs() {
    if (cove.ui.getContext().phone) return null;
    const [row] = await cove.sql.query(
      "SELECT value FROM salt_prefs WHERE id=1",
    );
    return row ? JSON.parse(row.value) : null;
  }

  async function savePrefs(value) {
    requireMac();
    await cove.sql.execute(
      "INSERT INTO salt_prefs(id,value) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value",
      [settings(value)],
    );
  }

  window.SaltStore = Object.freeze({
    init,
    version,
    list,
    get,
    save,
    remove,
    loadPrefs,
    savePrefs,
    publishAssets,
  });
})();
