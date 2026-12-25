(() => {
  "use strict";

  // Keep each checkpoint in one row so the active path, replies and draft
  // advance in one conditional write even when two views edit the same copy.
  const steps = [
    [
      {
        sql: "CREATE TABLE practices(id TEXT PRIMARY KEY,title TEXT NOT NULL,updated INTEGER NOT NULL,revision INTEGER NOT NULL,body TEXT NOT NULL)",
        params: [],
      },
      { sql: "CREATE INDEX recent_practices ON practices(updated DESC,id)", params: [] },
      {
        sql: "CREATE TABLE browser_inputs(id TEXT PRIMARY KEY,body TEXT NOT NULL,saved INTEGER NOT NULL)",
        params: [],
      },
      {
        sql: "CREATE TABLE shared_lines(id TEXT PRIMARY KEY,body TEXT NOT NULL,saved INTEGER NOT NULL)",
        params: [],
      },
    ],
  ];
  const bytes = new TextEncoder();
  const messages = {
    unavailable: "This operation is unavailable in the current view.",
    conflict: "This practice changed. Reopen it or save a separate copy.",
    capacity: "The record or storage space exceeds the Cove limit.",
    invalid: "The practice or selection is invalid.",
    failed: "The request could not be confirmed. Check the saved records before retrying.",
  };

  function fail(code) {
    throw Object.assign(new Error(messages[code]), { code });
  }

  // Keep host diagnostics and user data out of the action response.
  async function call(run) {
    try {
      return await run();
    } catch (error) {
      if (/SQLITE_FULL|database or disk is full|database exceeds its size limit/i.test(error?.message))
        fail("capacity");
      fail("failed");
    }
  }

  function validText(text, max) {
    return typeof text === "string" && text.length <= max && text.trim() && !text.includes("\0");
  }

  function checkId(id) {
    if (!validText(id, 128)) fail("invalid");
  }

  function checkPage(limit, offset, max) {
    if (!Number.isInteger(limit) || limit < 1 || limit > max || !Number.isSafeInteger(offset) || offset < 0)
      fail("invalid");
  }

  function parse(raw) {
    try {
      return JSON.parse(raw);
    } catch {
      fail("invalid");
    }
  }

  function create(host) {
    const card = globalThis.RehearsalCard;
    const context = () => host.ui.getContext();
    const can = (method) => !!host?.supports?.(method);
    let initialized;

    async function init() {
      if (!can("sql.migrate") || !can("sql.query")) fail("unavailable");
      if (!initialized) {
        initialized = call(async () => {
          await host.sql.migrate(steps);
          if (can("actions.register")) host.actions.register("lines.review", candidates);
        }).catch((error) => {
          initialized = undefined;
          throw error;
        });
      }
      await initialized;
    }

    function query(sql, params = []) {
      if (!can("sql.query")) fail("unavailable");
      return call(() => host.sql.query(sql, params));
    }

    function execute(sql, params) {
      const ctx = context();
      if (!can("sql.execute") || ctx.readOnly || (ctx.phone && !(ctx.connected && ctx.phoneCanEdit)))
        fail("unavailable");
      return call(() => host.sql.execute(sql, params));
    }

    async function save(value, expectedRevision = 0) {
      const { id, title } = value || {};
      checkId(id);
      if (
        !validText(title, 512) ||
        !Number.isSafeInteger(expectedRevision) ||
        expectedRevision < 0 ||
        expectedRevision === Number.MAX_SAFE_INTEGER
      )
        fail("invalid");
      const updated = Date.now();
      let body;
      try {
        body = JSON.stringify(value);
      } catch {
        fail("invalid");
      }
      // Encoded result data must fit the 256 KiB query and paired-phone limits.
      if (card.size(body) > 222 * 1024) fail("capacity");
      const result = expectedRevision
        ? await execute(
            "UPDATE practices SET title=?,updated=?,revision=revision+1,body=? WHERE id=? AND revision=?",
            [title, updated, body, id, expectedRevision],
          )
        : await execute(
            "INSERT INTO practices(id,title,updated,revision,body) VALUES(?,?,?,1,?) ON CONFLICT(id) DO NOTHING",
            [id, title, updated, body],
          );
      if (!result?.changes) fail("conflict");
      return { id, title, revision: expectedRevision + 1, updated, value: parse(body) };
    }

    async function get(id) {
      checkId(id);
      const [record] = await query("SELECT title,revision,updated,body FROM practices WHERE id=?", [id]);
      if (!record) return null;
      const { title, updated, revision, body } = record;
      const value = parse(body);
      if (value?.id !== id || value.title !== title) fail("invalid");
      return { id, title, revision, updated, value };
    }

    async function list(limit = 48, offset = 0) {
      checkPage(limit, offset, 48);
      return query(
        "SELECT id,title,revision,updated FROM practices ORDER BY updated DESC,id LIMIT ? OFFSET ?",
        [limit, offset],
      );
    }

    async function remove(id, revision) {
      checkId(id);
      if (!Number.isSafeInteger(revision) || revision <= 0) fail("invalid");
      const result = await execute("DELETE FROM practices WHERE id=? AND revision=?", [id, revision]);
      if (!result?.changes) fail("conflict");
    }

    async function usage() {
      const [row] = await query(`SELECT
        (SELECT total(length(CAST(body AS BLOB))+length(CAST(title AS BLOB))+length(id)) FROM practices)
        + (SELECT total(length(CAST(body AS BLOB))+length(id)) FROM browser_inputs)
        + (SELECT total(length(CAST(body AS BLOB))+length(id)) FROM shared_lines) AS bytes`);
      return Number(row.bytes);
    }

    async function dataVersion() {
      return can("sql.dataVersion") ? call(() => host.sql.dataVersion()) : null;
    }

    // Saving a practice alone never makes its contents available to Chat.
    async function stage(input) {
      const record = card.project(input);
      if (!record) fail("invalid");
      if (card.size({ items: [card.item(record)] }) > 16384) fail("capacity");
      const id = crypto.randomUUID();
      await execute("INSERT INTO shared_lines(id,body,saved) VALUES(?,?,?)", [
        id,
        JSON.stringify(record),
        Date.now(),
      ]);
      return id;
    }

    async function unstage(id) {
      checkId(id);
      await execute("DELETE FROM shared_lines WHERE id=?", [id]);
    }

    async function cards(limit = 12, offset = 0) {
      checkPage(limit, offset, 12);
      const rows = await query(
        "SELECT id,body FROM shared_lines ORDER BY saved DESC,rowid DESC LIMIT ? OFFSET ?",
        [limit, offset],
      );
      return rows.map(({ id, body }) => {
        const record = card.project(parse(body));
        if (!record) fail("invalid");
        return { id, ...record };
      });
    }

    async function candidates() {
      const items = [];
      for (const record of await cards()) {
        const next = card.item(record);
        if (card.size({ items: [...items, next] }) > 60 * 1024) break;
        items.push(next);
      }
      return { items };
    }

    async function accepted(run) {
      const result = await call(run);
      if (!result?.ok) fail("failed");
      return result;
    }

    async function review() {
      if (!can("ui.reviewContext")) fail("unavailable");
      return accepted(() => host.ui.reviewContext());
    }

    async function addToDraft(text) {
      if (!can("chat.addToDraft")) fail("unavailable");
      if (!validText(text, Infinity)) fail("invalid");
      if (bytes.encode(text).length > 16384) fail("capacity");
      return accepted(() => host.chat.addToDraft(text));
    }

    async function imports(limit = 12, offset = 0) {
      checkPage(limit, offset, 12);
      const rows = [];
      // Three 12,000-unit passages fit even when each unit needs six JSON bytes.
      while (rows.length < limit) {
        const count = Math.min(3, limit - rows.length);
        const page = await query(
          "SELECT id,body FROM browser_inputs WHERE body<>'' ORDER BY saved DESC,id LIMIT ? OFFSET ?",
          [count, offset + rows.length],
        );
        rows.push(...page);
        if (page.length < count) break;
      }
      return rows.map(({ id, body }) => ({ id, text: body, kind: "browser" }));
    }

    async function removeImport(id) {
      checkId(id);
      if (context().phone) fail("unavailable");
      // Keep a receipt even after removing an excerpt. A late retry must not restore it.
      await execute("UPDATE browser_inputs SET body='',saved=0 WHERE id=?", [id]);
    }

    const inFlight = new Map();
    const delivered = new Set();
    async function capture({ id, text }) {
      checkId(id);
      if (!validText(text, 12000)) fail("invalid");
      if (delivered.has(id)) return null;
      const pending = inFlight.get(id);
      if (pending) {
        if (pending.text !== text) fail("invalid");
        pending.repeat = true;
        return null;
      }
      const job = { text, repeat: false };
      inFlight.set(id, job);
      try {
        for (;;) {
          job.repeat = false;
          try {
            await execute(
              "INSERT INTO browser_inputs(id,body,saved) VALUES(?,?,?) ON CONFLICT(id) DO NOTHING",
              [id, text, Date.now()],
            );
            const [stored] = await query("SELECT body FROM browser_inputs WHERE id=?", [id]);
            if (!stored || (stored.body && stored.body !== text)) fail("invalid");
            if (context().browserSelection?.id !== id || !can("ui.acceptBrowserSelection")) return null;
            await accepted(() => host.ui.acceptBrowserSelection(id));
            delivered.add(id);
            return stored.body ? { kind: "browser", id, text: stored.body } : null;
          } catch (error) {
            if (!job.repeat || error.code !== "failed") throw error;
          }
        }
      } finally {
        inFlight.delete(id);
      }
    }

    const activations = new Set();
    let suggestion;
    async function receive(ctx) {
      if (ctx?.surface !== "panel") return null;
      const { browserSelection, handoff, suggestedText } = ctx;
      if (browserSelection?.format === "cove.browser-selection/1" && can("ui.acceptBrowserSelection")) {
        return capture(browserSelection);
      }
      if (handoff) {
        const { id, snapshot, text } = handoff;
        if (!Number.isSafeInteger(id) || id < 0) fail("invalid");
        if (activations.has(id)) return null;
        activations.add(id);
        let index = 0;
        if (text !== undefined) {
          if (typeof text !== "string" || bytes.encode(text).length > 4096) fail("invalid");
          const draft = parse(text);
          if (draft?.version !== 1 || !Number.isInteger(draft.index)) fail("invalid");
          index = draft.index;
        }
        if (!Array.isArray(snapshot?.items) || index < 0 || index >= snapshot.items.length) fail("invalid");
        const record = card.read(snapshot.items[index]);
        if (!record) fail("invalid");
        return { kind: "card", ...record, id, text: record.question + "\n" + record.line };
      }
      if (suggestedText && ["passage", "answer"].includes(suggestedText.origin)) {
        const { origin, text } = suggestedText;
        if (!validText(text, 12000)) fail("invalid");
        if (suggestion?.origin === origin && suggestion.text === text) return null;
        suggestion = { origin, text };
        return { kind: origin, text };
      }
      suggestion = undefined;
      return null;
    }

    return Object.freeze({
      init,
      get,
      list,
      save,
      remove,
      copy: (value) => save({ ...value, id: crypto.randomUUID() }),
      usage,
      dataVersion,
      stage,
      unstage,
      cards,
      addToDraft,
      review,
      receive,
      imports,
      removeImport,
    });
  }

  globalThis.RehearsalStore = Object.freeze({ create, steps });
})();
