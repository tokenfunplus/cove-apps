(() => {
  // Keep these immutable steps identical to cove-startup.json for phone startup.
  const steps = [[
    {sql: "CREATE TABLE room (id INTEGER PRIMARY KEY, rev INTEGER NOT NULL DEFAULT 0, state TEXT, strokes TEXT NOT NULL DEFAULT '[]', started INTEGER NOT NULL DEFAULT 0, best INTEGER NOT NULL DEFAULT 0)"},
    {sql: "INSERT INTO room (id) VALUES (1)"},
    {sql: "CREATE TABLE cards (slot INTEGER PRIMARY KEY, seq INTEGER NOT NULL, word TEXT NOT NULL, strokes TEXT NOT NULL)"}
  ], [
    {sql: "CREATE TABLE preferences (device TEXT PRIMARY KEY, language TEXT NOT NULL)"},
    {sql: "CREATE TABLE daily (day TEXT PRIMARY KEY, points INTEGER NOT NULL, solved INTEGER NOT NULL)"},
    {sql: "CREATE TABLE pages (slot INTEGER PRIMARY KEY, word TEXT NOT NULL, gain INTEGER NOT NULL, strokes TEXT NOT NULL)"}
  ]];
  // Both players time the turn against the Mac, even if their wall clocks differ.
  const clock = "CAST(unixepoch('subsec') * 1000 AS INTEGER)";

  function drawing(strokes) {
    const data = JSON.stringify(strokes);
    if (!Array.isArray(strokes) || data.length >= 48000 || /[^\x00-\x7f]/.test(data)) {
      throw new RangeError("Drawing exceeds the sketch pad limit.");
    }
    return data;
  }

  globalThis.DashStore = class DashStore {
    constructor(cove) {
      this.cove = cove;
      this.sql = cove.sql;
      this.nextInk = 0;
    }

    async init() {
      await this.cove.ready;
      await this.sql.migrate(steps);
    }

    get canWrite() {
      const ctx = this.cove.ui.getContext();
      return !ctx.readOnly && (!ctx.phone || (ctx.connected === true && ctx.phoneCanEdit === true));
    }

    async write(sql, params) {
      if (!this.canWrite) throw new Error("Reconnect and allow record editing on the Mac.");
      return this.sql.execute(sql, params);
    }

    async best() {
      const [{best}] = await this.sql.query("SELECT best FROM room WHERE id = 1");
      return best;
    }

    async calendar() {
      const [{day}] = await this.sql.query("SELECT date('now','localtime') AS day");
      const days = await this.sql.query(
        "SELECT day,points,solved FROM daily WHERE day <= ? ORDER BY day DESC LIMIT 7", [day]);
      return {day,days};
    }

    async recordDaily(day, points, solved) {
      await this.write(`INSERT INTO daily(day,points,solved) VALUES(?,?,?)
        ON CONFLICT(day) DO UPDATE SET points=max(points,excluded.points),solved=max(solved,excluded.solved)`,
        [day,points,solved]);
    }

    // Only six pages exist. Check the finished match revision on both reads,
    // in case the other player has already started the next game.
    async comic(rev) {
      const history = [];
      for (const start of [0,3]) {
        const rows = await this.sql.query(`SELECT word,gain,strokes FROM pages
          WHERE slot BETWEEN ? AND ? AND word<>'' AND EXISTS(SELECT 1 FROM room WHERE id=1 AND rev=?) ORDER BY slot`,
          [start,start+2,rev]);
        for (const {word,gain,strokes} of rows) history.push({puzzle:{word,strokes:JSON.parse(strokes)},gain});
      }
      return history;
    }

    async turnPage(rev, state, word) {
      // Archive the authoritative ink before advancing. Simultaneous taps on
      // the two screens can only archive the same completed turn.
      await this.write(`INSERT INTO pages(slot,word,gain,strokes)
        SELECT ?,?,?,strokes FROM room WHERE id=1 AND rev=? AND json_extract(state,'$.phase')='result'
        ON CONFLICT(slot) DO UPDATE SET word=excluded.word,gain=excluded.gain,strokes=excluded.strokes`,
        [state.i,word,state.gain,rev]);
    }

    async load() {
      const best = await this.best();
      const cards = [];
      let before = Number.MAX_SAFE_INTEGER;
      // Page the deck to keep each result under Cove's 256 KiB JSON limit.
      while (cards.length < 12) {
        const rows = await this.sql.query(
          "SELECT seq, word, strokes FROM cards WHERE seq < ? ORDER BY seq DESC LIMIT 3", [before]);
        for (const {word, strokes} of rows) cards.push({word, strokes: JSON.parse(strokes)});
        if (rows.length < 3) break;
        before = rows.at(-1).seq;
      }
      return {best, cards};
    }

    async score(points) {
      if (!Number.isSafeInteger(points) || points < 0) throw new RangeError("Invalid score.");
      await this.write("UPDATE room SET best = ? WHERE id = 1 AND best < ?", [points, points]);
    }

    async save({word, strokes}) {
      if (typeof word !== "string" || !word.trim() || [...word].length > 256) {
        throw new RangeError("Enter a word up to 256 characters.");
      }
      // Allocate a slot and advance its sequence in one statement, without DELETE.
      await this.write(`INSERT INTO cards (slot, seq, word, strokes)
        SELECT coalesce(max(seq), 0) % 12, coalesce(max(seq), 0) + 1, ?, ? FROM cards WHERE 1
        ON CONFLICT(slot) DO UPDATE SET seq = excluded.seq, word = excluded.word, strokes = excluded.strokes`,
        [word, drawing(strokes)]);
    }

    async set(rev, state, reset = false) {
      const data = JSON.stringify(state);
      if (new TextEncoder().encode(data).length > 16384) throw new RangeError("Round data is too large.");
      if (state?.phase === "result" || state?.phase === "finished") await this.flush();
      if (!state || state.phase === "waiting") {
        await this.write("UPDATE pages SET word='',gain=0,strokes='[]' WHERE EXISTS(SELECT 1 FROM room WHERE id=1 AND rev=?)", [rev]);
      }
      const clear = reset ? ", strokes = '[]', started = 0" : "";
      const result = await this.write(`UPDATE room SET rev = rev + 1, state = ?${clear}
        WHERE id = 1 AND rev = ?`, [data, rev]);
      this.refresh?.();
      return result.changes === 1;
    }

    ink(turn, strokes) {
      if (!this.canWrite) return;
      this.pending = {turn, strokes};
      this.scheduleInk();
    }

    scheduleInk() {
      if (!this.pending || this.writing || this.inkTimer) return;
      const run = () => this.flush().catch(error => this.onError?.(error));
      const delay = this.nextInk - performance.now();
      if (delay <= 0) run();
      else this.inkTimer = setTimeout(run, delay);
    }

    async flush() {
      if (this.writing) await this.writing;
      if (!this.pending) return;
      const {turn, strokes} = this.pending;
      this.dropInk();
      this.nextInk = performance.now() + 150;
      // A late frame cannot reopen a closed turn or invalidate another player's guess.
      this.writing = this.write(`UPDATE room SET strokes = ?,
        started = CASE WHEN started = 0 AND ? > 0 THEN ${clock} ELSE started END
        WHERE id = 1 AND json_extract(state, '$.turn') = ? AND json_extract(state, '$.phase') = 'play'`,
        [drawing(strokes), strokes.length, turn]);
      try {
        await this.writing;
      } finally {
        this.writing = null;
        this.scheduleInk();
      }
    }

    dropInk() {
      clearTimeout(this.inkTimer);
      this.inkTimer = this.pending = null;
    }

    watch(onUpdate, onError) {
      this.stop?.();
      this.onError = onError;
      const versioned = this.cove.supports("sql.dataVersion");
      let timer, token, last, visible, connected, reading = false, stopped = false, epoch = 0;
      const poll = async () => {
        if (!visible || !connected || reading || stopped) return;
        reading = true;
        const current = epoch;
        try {
          // Remember the pre-read token so commits racing the query get another poll.
          const version = versioned ? await this.sql.dataVersion() : undefined;
          if (current !== epoch || (versioned && version === token)) return;
          const [row] = await this.sql.query(`SELECT rev, state, strokes, started, ${clock} AS now FROM room WHERE id = 1`);
          if (current !== epoch) return;
          if (!last || last.rev !== row.rev || last.strokes !== row.strokes || last.started !== row.started) {
            await onUpdate({...row, state: JSON.parse(row.state), strokes: JSON.parse(row.strokes)});
            if (current !== epoch) return;
            last = row;
          }
          token = version;
        } catch (error) {
          if (current === epoch) onError(error);
        } finally {
          reading = false;
          if (!stopped && visible && connected) timer = setTimeout(poll, current === epoch ? 240 : 0);
        }
      };
      this.refresh = () => {
        clearTimeout(timer);
        epoch++;
        token = undefined;
        void poll();
      };
      const sync = () => {
        const ctx = this.cove.ui.getContext();
        const online = !ctx.phone || ctx.connected === true;
        if (!this.canWrite) this.dropInk();
        if (visible === !document.hidden && connected === online) return;
        visible = !document.hidden;
        connected = online;
        last = undefined;
        this.refresh();
      };
      const unsubscribe = this.cove.ui.onContextChange(sync);
      document.addEventListener("visibilitychange", sync);
      sync();
      this.stop = () => {
        if (stopped) return;
        stopped = true;
        epoch++;
        clearTimeout(timer);
        unsubscribe();
        document.removeEventListener("visibilitychange", sync);
        this.dropInk();
        this.onError = this.refresh = this.stop = null;
      };
      return this.stop;
    }
  };
})();
