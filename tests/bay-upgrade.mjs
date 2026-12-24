import assert from "node:assert/strict";

// Run via bay-installed.mjs in its disposable, empty service profile.
async function seedBay(w) {
  await w.click("#save");
  await w.fill("[name=title]", "Garden room");
  await w.click("[data-save]");
  await w.f.waitForSelector("dialog", { state: "hidden" });
  await w.click("#edit");
  await w.fill("[name=x]", "81");
  await w.click("[data-save]");
  await w.f.waitForSelector("dialog", { state: "hidden" });
  await w.f.waitForFunction(
    () => document.querySelector("#savedState")?.textContent === "Draft saved",
  );
}

async function inspect(w) {
  const state = await w.f.evaluate(async () => {
    // Check durable records and the active workspace separately. Ignore view
    // preferences that a later release may store alongside these records.
    const rows = await host.sql.query(
      "SELECT id, title, body FROM entries WHERE id <> ? ORDER BY id",
      ["prefs"],
    );
    const entries = rows.map((row) => ({
      id: row.id,
      data: JSON.parse(row.body),
    }));
    const labels = (await reviewItems()).items.map((item) => item.label).sort();
    const [row] = await host.sql.query("SELECT body FROM drafts WHERE id = ?", [
      "board",
    ]);
    const board = JSON.parse(row.body);
    return {
      labels,
      entries,
      board,
      loaded: JSON.stringify(room) === JSON.stringify(board),
    };
  });

  assert.ok(state.loaded, "The workspace did not load the saved state");
  assert.deepEqual(state.labels, ["Garden room"]);
  const sofaX = (r) => r.items.find((o) => o.type === "sofa").x;
  assert.equal(sofaX(state.entries[0].data), 97);
  assert.equal(sofaX(state.board), 81);
  return state;
}

export async function upgrade({ app, previous, archive, install, workspace }) {
  const id = await install(previous, "1.4.0");
  const old = await workspace(id);
  await seedBay(old);
  const before = await inspect(old);
  await old.page.close();
  await install(archive, "1.5.0", id);
  const current = await workspace(id);
  assert.deepEqual(await inspect(current), before);
  await current.rerun();
  assert.deepEqual(await inspect(current), before);
  await current.page.close();
  console.log(app, "in-place upgrade and reopen preserved the saved fixtures");
}
