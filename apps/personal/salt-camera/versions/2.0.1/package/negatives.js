// Metadata for local film rolls. Image bytes live in Cove's per-copy store.
// Paired pages write only explicitly published proofs through SaltStore.
window.SaltNegatives = (() => {
  const all = (text, params = []) => cove.sql.query(text, params);
  const write = (text, params = []) => cove.sql.execute(text, params);
  const mac = () =>
    !cove.ui.getContext().phone && !cove.ui.getContext().readOnly;
  const enabled = () => mac() && cove.supports("media.put");
  function ensure() {
    if (!mac()) throw Error("Mac required");
  }
  function pack(value) {
    const raw = JSON.stringify(value);
    if (new TextEncoder().encode(raw).length > 16384)
      throw Error("Draft too long");
    return raw;
  }
  let chain = Promise.resolve();
  function enqueue(task) {
    const job = chain.then(task);
    chain = job.catch(() => {});
    return job;
  }
  async function persist(p) {
    if (p.asset) return p.asset;
    if (!cove.supports("media.put")) throw Error("Photo storage unavailable");
    const result = await cove.media.put({ dataUrl: p.fullUrl || p.dataUrl });
    if (!result?.id) throw Error("Invalid photo response");
    if (p.sample < 0) {
      p.asset = result.id;
      if (mac()) p.fullUrl = null;
    }
    return result.id;
  }
  async function bytes(p) {
    if (p.fullUrl) return p.fullUrl;
    if (!p.asset) return p.dataUrl;
    const file = await cove.media.get({ id: p.asset });
    if (!file?.dataUrl) throw Error("Missing negative");
    return file.dataUrl;
  }
  function draft(p, record) {
    if (!enabled() || p.sample >= 0 || p.removed) return Promise.resolve();
    const meta = pack(record),
      album = p.album;
    return enqueue(async () => {
      if (p.removed) return;
      const asset = await persist(p);
      await write(
        "INSERT INTO salt_drafts(id,album,created,asset,meta,trash) VALUES(?,?,?,?,?,0) ON CONFLICT(id) DO UPDATE SET meta=excluded.meta,album=excluded.album",
        [p.id, album, p.time, asset, meta],
      );
      p.durable = true;
    });
  }
  async function albums() {
    if (!enabled()) return [];
    await chain;
    const rows = await all(
      "SELECT album,count(*) AS total,max(rowid) AS recent FROM salt_drafts WHERE trash=0 GROUP BY album ORDER BY recent DESC LIMIT 200",
    );
    return rows;
  }
  async function list(album, trash = false) {
    await chain;
    const result = [];
    let cursor = 0;
    do {
      const rows = await all(
        "SELECT rowid AS n,id,album,created,asset,meta FROM salt_drafts WHERE rowid>? AND trash=? AND (?=1 OR album=?) ORDER BY rowid LIMIT 4",
        [cursor, Number(trash), Number(trash), album],
      );
      for (const row of rows) {
        result.push({ ...row, data: JSON.parse(row.meta) });
        cursor = row.n;
      }
      if (rows.length < 4) break;
    } while (result.length < 200);
    return result;
  }
  async function mark(id, removed) {
    ensure();
    await enqueue(() =>
      write("UPDATE salt_drafts SET trash=? WHERE id=?", [Number(removed), id]),
    );
  }
  async function release(ids) {
    ensure();
    if (!cove.supports("media.remove")) return;
    for (const id of new Set(ids.filter(Boolean))) {
      const [row] = await all(
        "SELECT count(*) AS total FROM salt_drafts WHERE asset=?",
        [id],
      );
      if (row.total) continue;
      // The opaque ID may still be referenced by another proof or a strip.
      const refs = await all(
        "SELECT id FROM salt_photos WHERE instr(profile,?)>0 LIMIT 1",
        [JSON.stringify(id)],
      );
      if (!refs.length) await cove.media.remove({ id });
    }
  }
  function purge(row) {
    ensure();
    return enqueue(async () => {
      await write("DELETE FROM salt_drafts WHERE id=? AND trash=1", [row.id]);
      await release([row.asset]);
    });
  }
  async function entry(key, value) {
    ensure();
    if (value === undefined) {
      const [item] = await all("SELECT meta FROM salt_shelf WHERE name=?", [
        key,
      ]);
      return item ? JSON.parse(item.meta) : null;
    }
    const data = JSON.stringify(value);
    if (new TextEncoder().encode(data).length > 80000)
      throw Error("Collection full");
    await enqueue(() =>
      write(
        "INSERT INTO salt_shelf(name,meta) VALUES(?,?) ON CONFLICT(name) DO UPDATE SET meta=excluded.meta",
        [key, data],
      ),
    );
  }
  return {
    persist,
    bytes,
    enabled,
    draft,
    list,
    albums,
    mark,
    purge,
    entry,
    release,
    flush: () => chain,
  };
})();
