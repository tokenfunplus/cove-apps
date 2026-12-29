import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { templateMaps } from "../package/desk.js";
import { outline, presentationSteps } from "../package/extras.js";
import { boardStore, spaceMigration } from "../package/space.js";
import { prepare, points, paste } from "../package/model.js";
import { findIdeas, markdownOutline } from "../package/library.js";

test("Board updates and undo reject stale writes across windows", async (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  for (const step of spaceMigration) db.exec(step.sql);
  const store = boardStore({
    execute: (s, p) => db.prepare(s).run(...p),
    query: (s, p) => db.prepare(s).all(...p),
  });
  for (let i = 1; i <= 5; i++)
    await store.put({ id: String(i), version: 0, type: "note", x: i, y: 30, text: "Entry " + i });
  const rows = await store.load();
  assert.equal(rows.length, 5);
  const first = rows[0];
  const next = await store.put({ ...first, x: 217 });
  assert.equal(next.version, 2);
  await assert.rejects(store.put({ ...first, x: 100 }), /Stale/);
  await assert.rejects(store.remove(first), /Stale/);
  assert.equal((await store.load())[0].x, 217);
  await store.remove(next);
  assert.equal((await store.load()).length, 4);
  await assert.rejects(store.put({ ...next, id: "6", version: 0, text: "a".repeat(65536) }), /large/);
});
test("An outline preserves hierarchy, sections and long lines without invented sources", () => {
  const label = "a".repeat(91);
  const map = prepare(
    outline(
      "# Launch\n## Schedule\n- Rehearsal\n    - Speakers\n    - Logistics\n- Feedback\n## Drafts\n- " +
        label,
      "fallback",
    ),
  );
  assert.equal(map.title, "Launch");
  const [a, b, c, d, e] = points(map);
  assert.equal(b.parentId, a.uid);
  assert.equal(c.parentId, a.uid);
  assert.equal(d.parentId, undefined);
  assert.equal(e.note, label);
  assert.equal(map.routes[1].name, "Drafts");
  assert.ok(points(map).every((p) => p.kind === "note" && !p.quote));
  assert.equal(outline("Quiet day.\nSunny.", "fallback"), undefined);
});
test("Every localized starter has fresh IDs and personal ideas", () => {
  const templates = [...templateMaps("en"), ...templateMaps("zh")].map(prepare);
  assert.equal(templates.length, 14);
  const all = templates.flatMap(points);
  assert.equal(new Set(all.map((p) => p.uid)).size, all.length);
  assert.ok(all.every((p) => p.kind === "note" && !p.quote));
});
test("Sequences follow moved ideas and append additions once", () => {
  const map = prepare(templateMaps("en")[0]);
  const [a, b, c] = points(map);
  map.show = [
    { uid: b.uid, chapter: "Starting point", note: "Presenter only" },
    { uid: "missing" },
    { uid: a.uid, skip: true },
    { uid: b.uid },
  ];
  const result = presentationSteps(map);
  assert.equal(result.length, points(map).length);
  assert.equal(result[0].s, b);
  assert.equal(result[0].note, "Presenter only");
  assert.equal(result[1].skip, true);
  assert.equal(result[2].s, c);
});
test("Tags are searchable and exported alongside progress and labeled links", () => {
  const map = prepare(templateMaps("en")[0]);
  const [a, b] = points(map);
  a.tags = ["Blue Sky"];
  a.progress = 0;
  map.relations = [{ from: a.uid, to: b.uid, type: "depends", label: "Only if" }];
  assert.equal(findIdeas(map, "blue sky").length, 1);
  const text = markdownOutline(map);
  for (const s of ["Blue Sky", "0%", "Only if"]) assert.ok(text.includes(s));
});
test("Duplicates get an unpinned placement without mutating originals", () => {
  const map = prepare(templateMaps("en")[0]);
  const first = points(map)[0];
  first.position = { x: 79, y: 44 };
  first.pinned = true;
  const copy = points(paste(map, { nodes: [first], edges: [] }, 0, 0).map)[1];
  assert.notEqual(copy.uid, first.uid);
  assert.equal(copy.position, undefined);
  assert.equal(copy.pinned, undefined);
  assert.equal(first.pinned, true);
});
