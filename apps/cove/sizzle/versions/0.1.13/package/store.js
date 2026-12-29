// Bounded, separately versioned documents. A phone may be granted updates without deletes.
export const migrations = [
  [
    {
      sql: "CREATE TABLE kitchen (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, body TEXT NOT NULL)",
      params: [],
    },
  ],
];

export function connect(sql) {
  let revisions = new Map();
  let queue = Promise.resolve();
  const serialize = (work) => {
    const job = queue.then(work);
    queue = job.catch(() => {});
    return job;
  };
  async function load() {
    const next = new Map();
    const docs = {};
    // Batch reads below the RPC byte limit even when every character needs escaping.
    const pending = await sql.query(
      "SELECT id, length(body) AS size FROM kitchen WHERE body <> ? ORDER BY id LIMIT 500",
      ["null"],
    );
    while (pending.length) {
      const ids = [];
      let size = 0;
      do {
        const entry = pending.shift();
        ids.push(entry.id);
        size += entry.size;
      } while (pending.length && ids.length < 50 && size + pending[0].size <= 32000);
      const rows = await sql.query(
        "SELECT id, rev, body FROM kitchen WHERE id IN (" + ids.map(() => "?").join(",") + ")",
        ids,
      );
      for (const { id, rev, body } of rows) {
        next.set(id, rev);
        docs[id] = JSON.parse(body);
      }
    }
    revisions = next;
    return docs;
  }
  // An obsolete revision deliberately fails the NOT NULL check so the entire
  // multi-document save rolls back instead of overwriting another open view.
  function save(docs) {
    const rows = Object.entries(docs).map(([id, doc]) => [id, JSON.stringify(doc)]);
    return serialize(async () => {
      const statements = rows.map(([id, body]) => {
        if (new TextEncoder().encode(JSON.stringify(body)).length > 150000) throw Error("Too large");
        const rev = revisions.get(id);
        return rev
          ? {
              sql: "UPDATE kitchen SET body = CASE WHEN rev = ? THEN ? ELSE NULL END, rev = rev + 1 WHERE id = ?",
              params: [rev, body, id],
            }
          : {
              sql: "INSERT INTO kitchen (id, rev, body) VALUES (?, 1, ?)",
              params: [id, body],
            };
      });
      await sql.transaction(statements);
      for (const [id] of rows) revisions.set(id, (revisions.get(id) || 0) + 1);
    });
  }
  return { read: () => serialize(load), save, flushed: () => queue };
}
