"use strict";
const Drafts = (() => {
  // Compare the user's original view with both edits. A photo and its crop
  // travel together, as do the two ink values when a lock has changed.
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function merge(base, local, remote) {
    let conflict = false;
    function choose(before, mine, theirs) {
      if (same(mine, before)) return theirs;
      if (!same(theirs, before) && !same(theirs, mine)) conflict = true;
      return mine;
    }
    const value = Ink.record(remote);
    for (const key of [
      "name",
      "title",
      "caption",
      "language",
      "layout",
      "active",
    ])
      value[key] = choose(base[key], local[key], remote[key]);
    const photo = (p) => [p.imageSource, p.artwork];
    const [source, artwork] = choose(photo(base), photo(local), photo(remote));
    if (artwork) {
      value.artwork = artwork;
      value.imageSource = source;
    } else {
      delete value.artwork;
      delete value.imageSource;
    }
    for (let i = 0; i < 4; i++) {
      const plate = (p) => [p.locks[i], p.proofs.A[i], p.proofs.B[i]];
      if (base.locks[i] || local.locks[i] || remote.locks[i]) {
        [value.locks[i], value.proofs.A[i], value.proofs.B[i]] = choose(
          plate(base),
          plate(local),
          plate(remote),
        );
      } else {
        for (const proof of ["A", "B"])
          value.proofs[proof][i] = choose(
            base.proofs[proof][i],
            local.proofs[proof][i],
            remote.proofs[proof][i],
          );
      }
    }
    return { value: Ink.record(value), conflict };
  }
  async function read() {
    const [row] = await cove.sql.query(
      "SELECT revision,draft_id,payload,image_source FROM studio WHERE id=1",
    );
    const value = Ink.record({
      ...JSON.parse(row.payload),
      imageSource: row.image_source,
    });
    if (!value) throw Error("Invalid working palette");
    return { revision: row.revision, id: row.draft_id, value };
  }
  function updateStatement(remote, value, id) {
    const { imageSource = null, ...payload } = value;
    return {
      sql: "UPDATE studio SET payload=?,image_source=?,draft_id=?,revision=revision+1 WHERE id=1 AND revision=?",
      params: [JSON.stringify(payload), imageSource, id, remote.revision],
    };
  }
  // Archive the exact row being replaced and change it in the same transaction.
  // Its unique archive ID also acknowledges the CAS when the SDK returns no row counts.
  async function withBackup(remote, value, id, reason) {
    const archiveId = crypto.randomUUID();
    await cove.sql.transaction([
      {
        sql: "INSERT INTO editions(id,name,payload,updated,image_source,reason) SELECT ?,?,payload,?,image_source,? FROM studio WHERE id=1 AND revision=?",
        params: [
          archiveId,
          remote.value.name,
          Date.now(),
          reason,
          remote.revision,
        ],
      },
      updateStatement(remote, value, id),
    ]);
    const rows = await cove.sql.query("SELECT id FROM editions WHERE id=?", [
      archiveId,
    ]);
    return rows.length > 0;
  }
  async function save(base, local) {
    let remote = base;
    for (;;) {
      if (remote.id !== base.id) {
        // A new or restored palette is already on the desk. Preserve this old
        // view as a separate draft without applying its edits to another design.
        const { imageSource = null, ...payload } = local;
        await cove.sql.execute(
          "INSERT INTO editions(id,name,payload,updated,image_source,reason) VALUES(?,?,?,?,?,?)",
          [
            crypto.randomUUID(),
            local.name,
            JSON.stringify(payload),
            Date.now(),
            imageSource,
            "otherView",
          ],
        );
        return { ...remote, notice: "oldViewSaved" };
      }
      const { value, conflict } =
        remote === base
          ? { value: local, conflict: false }
          : merge(base.value, local, remote.value);
      if (remote !== base && same(value, remote.value)) return remote;
      const update = updateStatement(remote, value, remote.id);
      const ok = conflict
        ? await withBackup(remote, value, remote.id, "otherView")
        : (await cove.sql.execute(update.sql, update.params)).changes > 0;
      if (ok)
        return {
          value,
          id: remote.id,
          revision: remote.revision + 1,
          notice: conflict ? "conflictSaved" : null,
        };
      remote = await read();
    }
  }
  async function replace(value) {
    const id = crypto.randomUUID();
    for (;;) {
      const remote = await read();
      if (await withBackup(remote, value, id, "previousDraft"))
        return { value, id, revision: remote.revision + 1 };
    }
  }
  return { read, merge, save, replace, same };
})();
