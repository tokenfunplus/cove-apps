export const migration = [{
  sql: "CREATE TABLE drafts (id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, updated INTEGER NOT NULL)",
}];

export function editorAutosave(write) {
  let timer, latest;
  function flush() {
    clearTimeout(timer);
    timer = undefined;
    latest = write();
    return latest;
  }
  return {
    schedule() {
      timer ??= setTimeout(() => void flush(), 180);
    },
    flush,
    flushPending() {
      // A fired timer may still be waiting for the host to commit its write.
      return timer !== undefined ? flush() : latest;
    },
  };
}

export function recoveryStore(sql) {
  let pending = Promise.resolve();

  function queue(operation) {
    const next = pending.then(operation, operation);
    pending = next.catch(() => {});
    return next;
  }

  return {
    save(id, title, state) {
      const body = JSON.stringify(state);
      return queue(() => sql.execute(
        "INSERT INTO drafts (id,title,body,updated) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,body=excluded.body,updated=excluded.updated",
        [id, title, body, Date.now()],
      ));
    },
    remove: id => queue(() => sql.execute("DELETE FROM drafts WHERE id=?", [id])),
    async recent() {
      await pending;
      return sql.query("SELECT id,title,updated FROM drafts ORDER BY updated DESC,id LIMIT 20");
    },
    async read(id) {
      await pending;
      const [row] = await sql.query("SELECT body FROM drafts WHERE id=?", [id]);
      return row && JSON.parse(row.body);
    },
  };
}
