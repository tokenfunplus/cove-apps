'use strict';
(() => {
  const { t, supports } = SB;
  const migrations = [
    [
      {
        sql: 'CREATE TABLE entries (kind TEXT NOT NULL, id TEXT NOT NULL, rev INTEGER NOT NULL, seq INTEGER UNIQUE NOT NULL, doc TEXT, PRIMARY KEY (kind,id))',
        params: [],
      },
    ],
  ];
  const key = (type, id) => type + '/' + id;
  let data = new Map(),
    token,
    position = 0,
    loading = false,
    queue = Promise.resolve(),
    writes = 0,
    stale = false,
    generation = 0;
  const version = () => (supports('sql.dataVersion') ? cove.sql.dataVersion() : undefined);
  function unpack(row) {
    return { type: row.kind, id: row.id, rev: row.rev, value: row.doc ? JSON.parse(row.doc) : null };
  }
  async function load(full = false) {
    const before = await version(),
      result = full ? new Map() : new Map(data);
    let cursor = full ? 0 : position,
      limit = 100;
    for (;;) {
      let rows;
      try {
        rows = await cove.sql.query(
          'SELECT seq AS pos,kind,id,rev,doc FROM entries WHERE seq>? ORDER BY seq LIMIT ?',
          [cursor, limit],
        );
      } catch (error) {
        if (limit === 1) throw error;
        limit = Math.max(1, Math.floor(limit / 2));
        continue;
      }
      for (const row of rows) result.set(key(row.kind, row.id), unpack(row));
      if (rows.length) cursor = rows.at(-1).pos;
      if (rows.length < limit) break;
    }
    if (before !== (await version()))
      throw Error(t('Data changed while loading. Refresh.', '读取时记录有更新，请刷新。'));
    return { result, before, cursor };
  }
  function apply({ result, before, cursor }) {
    data = result;
    token = before;
    position = cursor;
    stale = false;
  }
  // A stale revision violates NOT NULL and rolls back the entire transaction.
  // A null document retains the revision after removal; no REPLACE permission.
  function write({ type, id, value }) {
    if (!id || !type || (value && value.id !== id)) throw Error('Missing record identity');
    const rev = data.get(key(type, id))?.rev || 0;
    const doc = value ? JSON.stringify(value) : null;
    if (doc && new TextEncoder().encode(doc).length > 65536)
      throw Error(t('Record too large. Split it into smaller entries.', '单条记录过大，请拆分。'));
    return {
      sql: 'INSERT INTO entries(kind,id,rev,doc,seq) VALUES(?,?,1,?,(SELECT COALESCE(MAX(seq),0)+1 FROM entries)) ON CONFLICT(kind,id) DO UPDATE SET rev=CASE WHEN rev=? THEN rev+1 ELSE NULL END, doc=excluded.doc, seq=excluded.seq',
      params: [type, id, doc, rev],
    };
  }
  async function commit(stmts) {
    if (!SB.canEdit())
      throw Error(t('Check connection and allow editing on your Mac.', '请检查连接，并在 Mac 上允许编辑。'));
    if (stale)
      throw Error(t('Records changed. Close the editor and refresh.', '记录有更新。请关闭编辑器并刷新。'));
    if (!stmts.length) return;
    try {
      await cove.sql.transaction(stmts);
    } catch (error) {
      // A lost reply need not mean a failed write. Verify all affected rows.
      try {
        for (const s of stmts) {
          const [type, id, doc, rev] = s.params;
          const [row] = await cove.sql.query('SELECT rev,doc FROM entries WHERE kind=? AND id=?', [type, id]);
          if (row?.rev !== rev + 1 || row.doc !== doc) throw error;
        }
      } catch {
        stale = true;
        SB.status?.();
        throw Error(
          t(
            'Save unconfirmed. Refresh to check saved records before retrying.',
            '保存结果未确认。请先刷新核对，再重试。',
          ),
        );
      }
    }
    for (const {
      params: [type, id, doc, rev],
    } of stmts)
      data.set(key(type, id), unpack({ kind: type, id, doc, rev: rev + 1 }));
    // Keep the read cursor. The next incremental read includes concurrent writes.
  }
  async function batch(changes) {
    const stmts = changes.map(write);
    generation++;
    writes++;
    const job = queue.then(() => commit(stmts)).finally(() => writes--);
    queue = job.catch(() => {});
    return job;
  }
  async function sync(force = false) {
    const editing = () =>
      document.hidden || document.querySelector('dialog[open], :is(input,textarea,select):focus');
    if (loading || writes || (!force && editing())) return;
    const initial = generation;
    loading = true;
    try {
      if (!force && !stale && token !== undefined && token === (await version())) return;
      if (writes || generation !== initial) return;
      const snapshot = await load(force || stale);
      // Never change the revision underneath an open editor or a queued save.
      if (writes || generation !== initial || (!force && editing())) return;
      const old = data;
      apply(snapshot);
      if (force || old.size !== data.size || [...data].some(([k, r]) => r.rev !== old.get(k)?.rev))
        SB.render();
      SB.status?.();
    } finally {
      loading = false;
    }
  }
  Object.assign(SB, {
    async initStore() {
      await cove.sql.migrate(migrations);
      apply(await load(true));
    },
    records: (type) => [...data.values()].filter((r) => r.type === type && r.value).map((r) => r.value),
    get: (type, id) => data.get(key(type, id))?.value ?? undefined,
    save: (type, value) => batch([{ type, id: value.id, value }]),
    remove: (type, id) => batch([{ type, id, value: null }]),
    isStale: () => stale,
    batch,
    sync,
  });
})();
