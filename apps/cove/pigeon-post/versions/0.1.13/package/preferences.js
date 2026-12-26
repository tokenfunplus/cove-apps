(() => {
  "use strict";

  // Use one key per preference so a second window cannot overwrite unrelated edits.
  const prefix = "cove.pigeon-post.v1.";
  const keys = ["mute", "effects", "music", "reduce", "language"];
  const edited = new Set();
  const hosted = window.PigeonHost.isHosted;
  const database = hosted ? connect().catch(() => null) : null;
  let writes = Promise.resolve();

  function valid(key, value) {
    return keys.includes(key) && (key === "language"
      ? ["zh", "en", "off"].includes(value)
      : typeof value === "boolean");
  }

  async function connect() {
    // The SDK script can finish loading after the deferred app scripts.
    if (!window.cove && document.readyState !== "complete") {
      await new Promise(resolve => window.addEventListener("load", resolve, {once:true}));
    }
    const sdk = window.cove;
    if (!sdk?.sql) return null;
    await sdk.ready;
    const context = sdk.ui?.getContext?.();
    if (!context?.phone && !context?.readOnly && sdk.supports?.("sql.migrate") !== false) {
      await sdk.sql.migrate([[{
        sql: "CREATE TABLE preferences (name TEXT PRIMARY KEY, value TEXT NOT NULL)"
      }]]);
    }
    return sdk.sql;
  }

  async function restore(apply) {
    const saved = {};
    function read(key, raw) {
      if (edited.has(key)) return;
      try {
        const value = JSON.parse(raw);
        if (valid(key, value)) saved[key] = value;
      } catch { /* Keep the default for an unreadable value. */ }
    }
    try {
      if (hosted) {
        const sql = await database;
        if (sql) {
          const rows = await sql.query("SELECT name, value FROM preferences");
          for (const row of rows) read(row.name, row.value);
        }
      } else {
        for (const key of keys) read(key, localStorage.getItem(prefix + key));
      }
    } catch { /* Preferences are optional in a restricted browser or preview. */ }
    apply(saved);
  }

  function save(key, value) {
    if (!valid(key, value)) return;
    edited.add(key);
    const raw = JSON.stringify(value);
    if (!hosted) {
      try { localStorage.setItem(prefix + key, raw); } catch { /* Session only. */ }
      return;
    }
    // Serialize rapid toggles without making the stage wait for storage.
    writes = writes.then(async () => {
      const sql = await database;
      if (sql && !window.cove.ui?.getContext?.()?.readOnly) {
        await sql.execute(
          "INSERT INTO preferences (name,value) VALUES (?,?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",
          [key, raw]
        );
      }
    }).catch(() => {});
    return writes;
  }

  window.PigeonPreferences = Object.freeze({restore, save});
})();
