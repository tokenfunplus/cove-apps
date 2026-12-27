(() => {
  "use strict";
  const { presets, validate } = DipEngine;
  const steps = [
    [
      { sql: "CREATE TABLE mixes (id TEXT PRIMARY KEY, recipe TEXT NOT NULL, rev INTEGER NOT NULL)" },
      {
        sql: "CREATE TABLE turns (seq INTEGER PRIMARY KEY, mix TEXT NOT NULL, name TEXT NOT NULL, result TEXT NOT NULL, color INTEGER NOT NULL, drawn INTEGER NOT NULL)",
      },
      { sql: "CREATE INDEX turns_mix ON turns(mix,seq)" },
      { sql: "CREATE TABLE prefs (name TEXT PRIMARY KEY, value TEXT NOT NULL)" },
    ],
    [
      { sql: "CREATE TABLE deliveries (delivery TEXT PRIMARY KEY, mix TEXT)" },
      {
        sql: "CREATE TABLE games (slot TEXT PRIMARY KEY, rev INTEGER NOT NULL, caption TEXT NOT NULL, snapshot TEXT NOT NULL)",
      },
    ],
    [
      { sql: "CREATE TABLE stamps (mix TEXT PRIMARY KEY, kept INTEGER NOT NULL)" },
      {
        sql: "INSERT INTO stamps(mix,kept) SELECT mix,COUNT(*) FROM turns WHERE mix LIKE 'play-%' GROUP BY mix",
      },
    ],
    [{ sql: "ALTER TABLE turns ADD COLUMN literal INTEGER NOT NULL DEFAULT 0" }],
  ];
  // Recipes deliberately retain independent rounds across set changes. The
  // revision check also protects a draw racing an edit from a second surface.
  const defaultSets = () => structuredClone(presets).map((item) => ({ ...item, rev: 0 }));
  const pick = (row) => ({
    id: row.mix,
    ...(row.literal ? { literal: row.literal } : {}),
    name: row.name,
    result: row.result,
    color: row.color,
    drawn: row.drawn,
    seq: row.seq,
  });
  async function load() {
    const all = new Map(defaultSets().map((s) => [s.id, s]));
    let last = 0;
    // Keep even maximum-length Unicode team lists below Cove's query budget.
    for (;;) {
      const rows = await cove.sql.query(
        "SELECT rowid AS n,recipe,rev FROM mixes WHERE rowid>? ORDER BY rowid LIMIT 6",
        [last],
      );
      for (const row of rows) {
        last = row.n;
        const set = JSON.parse(row.recipe);
        if (validate(set)) throw new Error("Invalid mix");
        all.set(set.id, { ...set, rev: row.rev });
      }
      if (rows.length < 6) break;
    }
    const prefs = Object.fromEntries(
      (await cove.sql.query("SELECT name,value FROM prefs LIMIT 8")).map((p) => [p.name, p.value]),
    );
    return { sets: Array.from(all.values()), prefs };
  }
  const pref = (name, value) => ({
    sql: "INSERT INTO prefs(name,value) VALUES(?,?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",
    params: [name, value],
  });
  async function save(set, draw, delivery) {
    const { rev, ...data } = set;
    const recipe = JSON.stringify(data);
    const statements = [
      rev === 0
        ? { sql: "INSERT INTO mixes(id,recipe,rev) VALUES(?,?,1)", params: [set.id, recipe] }
        : { sql: "UPDATE mixes SET recipe=?,rev=rev+1 WHERE id=? AND rev=?", params: [recipe, set.id, rev] },
    ];
    // Fail the entire transaction on a stale or removed recipe.
    statements.push({ sql: "INSERT INTO prefs(name,value) SELECT 'stale',NULL WHERE changes()=0" });
    statements.push(pref("active", set.id));
    if (delivery)
      statements.push({ sql: "INSERT INTO deliveries(delivery,mix) VALUES(?,?)", params: [delivery, set.id] });
    if (draw)
      statements.push({
        sql: "INSERT INTO turns(mix,name,result,color,drawn,literal) VALUES(?,?,?,?,?,?)",
        params: [set.id, set.name, draw.result, draw.color, draw.drawn, draw.literal || 0],
      });
    await cove.sql.transaction(statements);
    set.rev++;
  }
  async function remove(set, next) {
    await cove.sql.transaction([
      { sql: "DELETE FROM mixes WHERE id=? AND rev=?", params: [set.id, set.rev] },
      { sql: "INSERT INTO prefs(name,value) SELECT 'stale',NULL WHERE changes()=0" },
      pref("active", next),
    ]);
  }
  async function latest(id) {
    const [row] = await cove.sql.query("SELECT * FROM turns WHERE mix=? ORDER BY seq DESC LIMIT 1", [id]);
    return row ? pick(row) : null;
  }
  async function history(before = Number.MAX_SAFE_INTEGER, search = "") {
    const filtered = search ? " AND (instr(lower(name),lower(?))>0 OR instr(lower(result),lower(?))>0)" : "";
    return (
      await cove.sql.query(
        "SELECT * FROM turns WHERE seq<?" + filtered + " ORDER BY seq DESC LIMIT 10",
        search ? [before, search, search] : [before],
      )
    ).map(pick);
  }
  function content(draw) {
    return "Random selection: " + draw.result + "\n\nSet: " + draw.name + "\nPicked at: " + new Date(draw.drawn).toISOString();
  }
  async function review() {
    const items = [],
      encoder = new TextEncoder();
    let before;
    for (let page = 0; page < 3; page++) {
      const rows = await history(before);
      for (const frozen of rows) {
        const row = globalThis.DipLang?.ticket(frozen) ?? frozen;
        before = row.seq;
        const chars = [...row.result];
        const detail =
          (chars.length > 52 ? chars.slice(0, 51).join("") + "…" : row.result) +
          "\n" +
          (globalThis.DipLang?.t("", "抽取于 ", "抽選日時：", "뽑은 시각 · ") ?? "") +
          new Date(row.drawn).toLocaleString(globalThis.DipLang?.locale ?? "en");
        const item = { label: row.name, detail, content: content(row) };
        if (encoder.encode(JSON.stringify({ items: [...items, item] })).length > 60000) return { items };
        items.push(item);
      }
      if (rows.length < 10) break;
    }
    return { items };
  }
  async function receipt(id) {
    return (await cove.sql.query("SELECT mix FROM deliveries WHERE delivery=? LIMIT 1", [id]))[0];
  }
  const dismiss = (id) =>
    cove.sql.execute("INSERT INTO deliveries(delivery,mix) VALUES(?,NULL) ON CONFLICT(delivery) DO NOTHING", [
      id,
    ]);
  async function games() {
    return await cove.sql.query("SELECT slot,caption FROM games ORDER BY rowid LIMIT 20");
  }
  async function resume(slot) {
    const [row] = await cove.sql.query("SELECT rev,snapshot FROM games WHERE slot=? LIMIT 1", [slot]);
    return row ? { ...JSON.parse(row.snapshot), slot, rev: row.rev } : null;
  }
  async function play(game, caption, award) {
    const { slot, rev, ...data } = game;
    const snapshot = JSON.stringify(data);
    const batch = [
      rev === 0
        ? {
            sql: "INSERT INTO games(slot,rev,caption,snapshot) VALUES(?,1,?,?)",
            params: [slot, caption, snapshot],
          }
        : {
            sql: "UPDATE games SET rev=rev+1,caption=?,snapshot=? WHERE slot=? AND rev=?",
            params: [caption, snapshot, slot, rev],
          },
    ];
    batch.push({ sql: "INSERT INTO prefs(name,value) SELECT 'stale',NULL WHERE changes()=0" });
    if (award)
      batch.push({
        sql: "INSERT INTO turns(mix,name,result,color,drawn) VALUES(?,?,?,?,?)",
        params: [award.id, award.name, award.result, award.color, award.drawn],
      });
    if (award)
      batch.push({
        sql: "INSERT INTO stamps(mix,kept) VALUES(?,1) ON CONFLICT(mix) DO UPDATE SET kept=kept+1",
        params: [award.id],
      });
    await cove.sql.transaction(batch);
    game.rev++;
  }
  globalThis.DipStore = {
    async stamps() {
      const rows = await cove.sql.query("SELECT mix,kept FROM stamps ORDER BY mix LIMIT 24");
      return new Map(rows.map((row) => [row.mix.slice(5), row.kept]));
    },
    async tickets(before = Number.MAX_SAFE_INTEGER) {
      return (
        await cove.sql.query(
          "SELECT * FROM turns WHERE mix LIKE 'play-%' AND seq<? ORDER BY seq DESC LIMIT 9",
          [before],
        )
      ).map(pick);
    },
    receipt,
    dismiss,
    games,
    resume,
    play,
    forget: async (game) => {
      const response = await cove.sql.execute("DELETE FROM games WHERE slot=? AND rev=?", [
        game.slot,
        game.rev,
      ]);
      if (!response?.changes) throw new Error("Game has changed");
    },
    steps,
    defaultSets,
    load,
    latest,
    history,
    save,
    remove,
    review,
    content,
    setPref: (name, value) => {
      const q = pref(name, value);
      return cove.sql.execute(q.sql, q.params);
    },
    clear: (before) => cove.sql.execute("DELETE FROM turns WHERE seq<=?", [before]),
  };
})();
