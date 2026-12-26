// One timer per installed copy. Compare revisions so two open views cannot
// count the same break twice. Audio ownership never changes that revision.
globalThis.PaperStore = function createStore(sql) {
  const timer = PaperTimer;
  let revision = 0,
    state;
  async function read() {
    const [row] = await sql.query("SELECT revision, value FROM timer WHERE id = 1");
    if (row && row.revision !== revision) {
      state = timer.restore(JSON.parse(row.value));
      revision = row.revision;
    }
    return state;
  }
  async function open() {
    await sql.migrate([
      [
        {
          sql: "CREATE TABLE timer (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, value TEXT NOT NULL)",
        },
      ],
      [
        { sql: "CREATE TABLE audio_lease (id INTEGER PRIMARY KEY, owner TEXT NOT NULL, expires REAL NOT NULL)" },
        { sql: "INSERT INTO audio_lease VALUES (1, '', 0)" },
      ],
    ]);
    state = timer.initial(Date.now());
    return read();
  }
  async function apply(action, value, now) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const before = state;
      const next =
        action === "activity"
          ? PaperActivity.project(before, value, now)
          : timer.update(before, action, now, value);
      if (next === before) return state;
      const result =
        revision === 0
          ? await sql.execute("INSERT OR IGNORE INTO timer (id, revision, value) VALUES (1, 1, ?)", [
              JSON.stringify(next),
            ])
          : await sql.execute(
              "UPDATE timer SET revision = revision + 1, value = ? WHERE id = 1 AND revision = ?",
              [JSON.stringify(next), revision],
            );
      if (result.changes === 1) {
        revision++;
        state = next;
        return state;
      }
      await read();
      // A concurrent change wins. The next refresh will reconcile the host.
      if (action === "activity") return state;
      // A concurrent pause, skip or reset already resolved that gesture.
      if (action !== "settings" && (before.phase !== state.phase || before.paused !== state.paused))
        return state;
    }
    throw new Error("Another view is changing this timer.");
  }
  // Sandboxed views cannot share a browser lock. Use one atomic update and
  // Cove's clock, so even windows in different browsers agree on the owner.
  // A stale view cannot start playback after a pause, mute or phase change.
  const leaseSeconds = 2;
  async function claimAudio(owner, displayed) {
    if (displayed !== state) return false;
    const result = await sql.execute(
      `UPDATE audio_lease SET owner = ?, expires = unixepoch('subsec') + ?
       WHERE id = 1 AND (owner = ? OR expires <= unixepoch('subsec'))
       AND EXISTS (SELECT 1 FROM timer WHERE id = 1 AND revision = ?)`,
      [owner, leaseSeconds, owner, revision],
    );
    return result.changes === 1;
  }
  async function releaseAudio(owner) {
    await sql.execute("UPDATE audio_lease SET owner = '', expires = 0 WHERE id = 1 AND owner = ?", [owner]);
  }
  return { open, read, apply, claimAudio, releaseAudio, leaseSeconds };
};
