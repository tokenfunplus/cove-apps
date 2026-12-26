globalThis.DinerStore = (() => {
  "use strict";

  const key = "cove.dings-diner.1";
  const schema = [[{
    sql: "CREATE TABLE dinner (slot INTEGER PRIMARY KEY CHECK(slot = 1), revision TEXT NOT NULL, body TEXT NOT NULL)"
  }]];
  const uniqueId = () => globalThis.crypto?.randomUUID?.() ?? Date.now() + "-" + Math.random();
  const byteLength = (text) => new TextEncoder().encode(text).length;
  const encodedBytes = (value) =>
    byteLength(JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, "\\u0000"));

  function failure(name, message) {
    return Object.assign(new Error(message), { name });
  }

  // Use only estimates on cards. Drop actual starts, personal IDs and other session data.
  function draft(source) {
    const invalid = () => failure("DinerInvalidPlan", "Choose a saved dinner plan.");
    if (!Array.isArray(source?.dishes) || source.dishes.length < 1 || source.dishes.length > 4)
      throw invalid();
    const meal = {
      id: uniqueId(), phase: "draft", target: source.target,
      staggered: source.staggered === true,
      dishes: source.dishes.map((d, i) => {
        if (!["rice", "eggs", "greens", "custom"].includes(d?.kind) ||
            typeof d.name !== "string" || d.name.length > 100 ||
            typeof d.station !== "string" || d.station.length > 64) throw invalid();
        const { name, kind, minutes, station, hands, wait = 0, cleanup = 0 } = d;
        return { id: "dish-" + i, name, kind, minutes, station, hands, wait, cleanup };
      })
    };
    // Use a fixed planning horizon well before even four maximum-length dishes and cleanups.
    const { rows } = DinerCore.plan(meal, meal.target - 7 * 86400000);
    return { meal, starts: rows.map((row) => row.start) };
  }

  function localStamp(time) {
    const offset = -new Date(time).getTimezoneOffset();
    const pad = (n) => String(n).padStart(2, "0");
    const local = new Date(time + offset * 60000).toISOString().split("Z")[0].replace(/\.000$/, "");
    return local + (offset < 0 ? "-" : "+") +
      pad(Math.floor(Math.abs(offset) / 60)) + ":" + pad(Math.abs(offset) % 60);
  }

  function selection(state) {
    if (!state?.meal?.dishes?.length) return { items: [] };
    const { meal, starts } = draft(state.meal);
    const lang = state.settings?.lang === "zh" ? "zh" : "en";
    const target = localStamp(meal.target);
    const plan = {
      format: "dings-diner/plan/1", lang, target,
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      staggered: meal.staggered,
      dishes: meal.dishes.map(({ id, ...dish }, i) => ({ ...dish, plannedStart: localStamp(starts[i]) }))
    };
    const label = (lang === "zh" ? "开饭时间 " : "Dinner at ") +
      target.slice(11, 16) + " · " + target.slice(0, 10);
    const count = plan.dishes.length;
    const summary = lang === "zh" ? count + " 道菜" : count + (count === 1 ? " dish" : " dishes");
    const sequence = plan.dishes.slice().sort((a, b) => Date.parse(a.plannedStart) - Date.parse(b.plannedStart));
    const times = sequence.map(({ plannedStart, name }) => {
      const day = plannedStart.slice(0, 10) === target.slice(0, 10) ? "" : plannedStart.slice(5, 10) + " ";
      return day + plannedStart.slice(11, 16) + (lang === "zh" ? " 开始做" : " Start ") + name.replace(/\s+/g, " ");
    }).join(" · ");
    const detail = byteLength(times) <= 2048 ? times : summary;
    const result = { items: [{ label, detail, content: JSON.stringify(plan, null, 2) }] };
    if (encodedBytes(result) > 15 * 1024)
      throw new Error("This plan is too large to share. Shorten the dish and station names.");
    return result;
  }

  function readPlan(snapshot, shift = 0) {
    const content = snapshot?.items?.[0]?.content;
    if (snapshot?.items?.length !== 1 || typeof content !== "string" || byteLength(content) > 16384 ||
        !Number.isInteger(shift) || shift % 10 !== 0 || Math.abs(shift) > 180)
      throw new Error("Invalid dinner card.");
    const record = JSON.parse(content);
    if (record?.format !== "dings-diner/plan/1" || typeof record.target !== "string" ||
        !["en", "zh"].includes(record.lang) ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?[+-]\d{2}:\d{2}$/.test(record.target) ||
        typeof record.zone !== "string" || record.zone.length > 80)
      throw new Error("Unknown dinner card format.");
    const target = Date.parse(record.target) + shift * 60000;
    const day = record.target.slice(0, 10);
    if (!Number.isFinite(target) || new Date(day).toISOString().slice(0, 10) !== day)
      throw new Error("Invalid serving date.");
    const result = draft({ ...record, target });
    return { ...result, lang: record.lang === "zh" ? "zh" : "en", zone: record.zone };
  }

  function trial(text) {
    if (text === undefined) return 0;
    if (typeof text === "string" && byteLength(text) <= 4096) {
      const data = JSON.parse(text);
      if (data?.version === 1 && Number.isInteger(data.shift)) return data.shift;
    }
    throw new Error("Invalid trial time.");
  }

  // The primary key and revision condition arbitrate competing page, panel and phone writes.
  function database(cove) {
    const sql = cove?.sql;
    const getLocal = () => JSON.parse(localStorage.getItem(key) ?? "null");
    const read = async () => cove
      ? (await sql.query("SELECT revision, body FROM dinner WHERE slot = 1"))[0]
      : getLocal();

    async function commit(expected, next) {
      const { revision, body } = next;
      if (!cove) {
        const write = () => {
          if ((getLocal()?.revision ?? null) !== expected) return false;
          localStorage.setItem(key, JSON.stringify(next));
          return true;
        };
        return globalThis.navigator?.locks ? navigator.locks.request(key, write) : write();
      }
      try {
        const reply = expected === null
          ? await sql.execute("INSERT OR IGNORE INTO dinner (slot, revision, body) VALUES (1, ?, ?)", [revision, body])
          : await sql.execute("UPDATE dinner SET revision = ?, body = ? WHERE slot = 1 AND revision = ?",
            [revision, body, expected]);
        if (reply?.changes === 0 || reply?.changes === 1) return reply.changes === 1;
        throw new Error("Cove did not confirm the save.");
      } catch (error) {
        // A connection may have failed after the write. Check our exact revision before a retry.
        const latest = (await read())?.revision ?? null;
        if (latest === expected) throw error;
        return latest === revision;
      }
    }
    return { read, commit };
  }

  async function open({ onChange, onContext, onHandoff, onError } = {}) {
    const cove = globalThis.cove;
    if (cove) await cove.ready;
    const ui = cove?.ui;
    if (cove && (!ui?.getContext || !cove.sql?.migrate))
      throw new Error("Cove storage is unavailable. Reopen Ding’s Diner in Cove.");
    const supports = (method) => cove?.supports?.(method) === true;
    let context = cove ? ui.getContext() : { surface: "page", width: innerWidth, height: innerHeight };
    if (context.surface === "inline") throw new Error("Saved dinner cards have no live storage.");
    if (cove) await cove.sql.migrate(schema);
    const { read, commit } = database(cove);
    const connected = () => !context.phone || context.connected === true;
    let disposed = false, syncing = false, conflict = false, refreshing = false;
    let state = null, revision = null, version, epoch = 0;
    let pending = Promise.resolve();

    function serialize(work) {
      const task = pending.then(work);
      pending = task.catch(() => {});
      return task;
    }

    async function refresh(force) {
      if (disposed || !connected() || (!force && conflict)) return state;
      // Sample before reading. A change during the read will be seen by the next poll.
      let token;
      if (supports("sql.dataVersion")) {
        try {
          token = await cove.sql.dataVersion();
        } catch {
          // A token only avoids a query. Reading the revision still works on older hosts.
          if (!connected()) return state;
        }
      }
      if (!force && token !== undefined && token === version) return state;
      const row = await read();
      if (disposed || !connected()) return state;
      const current = row?.revision ?? null;
      if (force || current !== revision) {
        state = row ? JSON.parse(row.body) : null;
        revision = current;
        epoch++;
        if (!force) onChange?.(state);
      }
      version = token;
      return state;
    }

    await refresh(true);
    if (cove && !context.phone) {
      cove.actions.register("meal.review", async () => {
        const row = await read();
        return selection(row ? JSON.parse(row.body) : null);
      });
    }

    function checkWrite() {
      if (conflict) throw failure("DinerConflict", "This dinner changed elsewhere. Reload to continue.");
      if (!api.canEdit) throw failure("DinerReadOnly", "Check the connection and editing access on your Mac.");
    }

    async function save(value) {
      checkWrite();
      const body = JSON.stringify(value);
      if (encodedBytes({ body }) > 250 * 1024)
        throw new Error("Your saved dinners are too large. Remove an unused favorite and try again.");
      const view = epoch;
      return serialize(async () => {
        checkWrite();
        const next = { revision: uniqueId(), body };
        if (view !== epoch || !await commit(revision, next)) {
          conflict = true;
          checkWrite();
        }
        revision = next.revision;
        state = JSON.parse(body);
      });
    }

    function reload() {
      return serialize(async () => {
        if (!connected()) throw failure("DinerReadOnly", "Reconnect to the Mac to reload the dinner.");
        const result = await refresh(true);
        if (!connected()) throw failure("DinerReadOnly", "Reconnect to the Mac to reload the dinner.");
        conflict = false;
        syncing = false;
        return result;
      });
    }

    let failed = false;
    function poll() {
      if (disposed || refreshing || document.hidden || !connected() || conflict) return;
      refreshing = true;
      serialize(async () => {
        await refresh(false);
        failed = false;
        if (syncing && connected() && !disposed) {
          syncing = false;
          onContext?.(context);
        }
      }).catch((error) => {
        if (!failed && !disposed) onError?.(error);
        failed = true;
      }).finally(() => { refreshing = false; });
    }

    let suggested = false;
    const seen = new Set();
    function receive(ctx) {
      if (disposed || ctx.surface !== "panel") return;
      const { handoff, suggestedText } = ctx;
      try {
        if (handoff) {
          if (!Number.isSafeInteger(handoff.id) || seen.has(handoff.id)) return;
          seen.add(handoff.id);
          const { meal } = readPlan(handoff.snapshot, trial(handoff.text));
          onHandoff?.({ type: "plan", meal });
        } else if (suggestedText && !suggested) {
          suggested = true;
          const { text, origin } = suggestedText;
          if (!["passage", "answer"].includes(origin) ||
              typeof text !== "string" || !text.trim() || [...text].length > 12000)
            throw new Error("Choose a shorter passage with dish names and times.");
          onHandoff?.({ type: "text", text });
        }
      } catch (error) {
        onError?.(error);
      }
    }

    async function navigate(method) {
      if (!supports("ui." + method) || (await ui[method]())?.ok === false)
        throw new Error("Cove could not open this view.");
    }

    const api = {
      get state() { return state; },
      get context() { return context; },
      get canExpand() { return context.surface === "panel" && supports("ui.requestExpand"); },
      get canReview() { return !context.phone && supports("ui.reviewContext"); },
      get canEdit() {
        return !disposed && !conflict && !syncing && !context.readOnly && connected() &&
          (!context.phone || context.phoneCanEdit === true);
      },
      save, reload,
      review: () => navigate("reviewContext"),
      expand: () => navigate("requestExpand"),
      destroy() {
        disposed = true;
        unsubscribe?.();
        clearInterval(timer);
        document.removeEventListener("visibilitychange", poll);
        globalThis.removeEventListener("focus", poll);
        globalThis.removeEventListener("storage", poll);
      }
    };

    const timer = cove && (supports("sql.dataVersion") || context.phone) ? setInterval(poll, 3000) : null;
    document.addEventListener("visibilitychange", poll);
    globalThis.addEventListener("focus", poll);
    if (!cove) globalThis.addEventListener("storage", poll);
    const unsubscribe = ui?.onContextChange((next) => {
      if (context === next) return;
      const reconnect = next.phone && next.connected && !connected();
      context = next;
      if (reconnect) { syncing = true; version = undefined; poll(); }
      onContext?.(context);
      setTimeout(() => receive(next), 0);
    });
    // Let the caller mount its first render before presenting a draft for review.
    const initial = context;
    setTimeout(() => receive(initial), 0);
    return api;
  }

  return Object.freeze({ open, readPlan });
})();
