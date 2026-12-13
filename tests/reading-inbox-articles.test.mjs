import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  browserClippingAction,
  articleMigration,
  clippingMigration,
} from "../apps/bookshelf/reading-inbox/versions/3.3.0/package/browser-clippings.js";

test("reader migration, tags, chunk replay and deletion on an existing shelf", async () => {
  const db = new DatabaseSync(":memory:");
  db.exec(
    "CREATE TABLE items(id INTEGER PRIMARY KEY,title TEXT,passage TEXT,note TEXT,source TEXT,revisit TEXT); INSERT INTO items(title) VALUES ('Legacy')",
  );
  const sql = {
    async transaction(steps) {
      for (const step of steps) db.prepare(step.sql).run(...(step.params ?? []));
    },
    async execute(statement, params) {
      db.prepare(statement).run(...params);
    },
    async query(statement, params) {
      return db.prepare(statement).all(...params);
    },
  };
  await sql.transaction([...clippingMigration, ...articleMigration]);
  const handle = browserClippingAction(sql, async () => {});
  const call = async (operation, payload) =>
    JSON.parse((await handle({ operation, payload: JSON.stringify(payload) })).text);
  const key = crypto.randomUUID();
  const row = {
    key,
    title: "Article",
    passage: "Prose",
    url: "https://example.org/",
    locator: { kind: "web" },
    color: "blue",
    tags: "Notes, notes, Ideas",
    metadata: { parts: 2, type: "article" },
  };
  await call("save", row);
  await call("save", row);
  const { rows } = await call("list", { search: "ideas" });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].tags, "notes, ideas");
  await call("snapshot", { key, part: 0, body: "Page one" });
  await call("snapshot", { key, part: 0, body: "Duplicate" });
  assert.equal((await call("readSnapshot", { key, part: 0 })).body, "Page one");
  await assert.rejects(call("snapshot", { key, part: 2, body: "Invalid" }));
  await call("update", { key, note: "Updated", color: "green" });
  assert.equal((await call("list", {})).rows[0].tags, "notes, ideas");
  await call("remove", { key });
  assert.equal(db.prepare("SELECT count(*) AS n FROM article_parts").get().n, 0);
  assert.equal(db.prepare("SELECT title FROM items").get().title, "Legacy");
  db.close();
});

test("a 3.2 excerpt can be repaired without overwriting the reader's changes or another capture", async () => {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE items(id INTEGER PRIMARY KEY,title TEXT,passage TEXT,note TEXT,source TEXT,revisit TEXT)");
  const sql = {
    async transaction(steps) {
      for (const step of steps) db.prepare(step.sql).run(...(step.params ?? []));
    },
    async execute(statement, params) { db.prepare(statement).run(...params); },
    async query(statement, params) { return db.prepare(statement).all(...params); },
  };
  await sql.transaction(clippingMigration);
  const key = crypto.randomUUID();
  const created = new Date().toISOString();
  db.prepare("INSERT INTO items(title,passage,note,source,clip_key,clip_created) VALUES(?,?,?,?,?,?)")
    .run("Edited", "Excerpt", "Retain", "https://example.org/", key, created);
  await sql.transaction(articleMigration);
  const handle = browserClippingAction(sql, async () => {});
  const call = async (operation, data) => JSON.parse((await handle({operation, payload: JSON.stringify(data)})).text);
  const row = {
    key, created, title: "Original", url: "https://example.org/", passage: "Excerpt", color: "blue",
    locator: { kind: "web" }, metadata: { type: "article", parts: 2 }, tags: "saved",
  };
  await assert.rejects(call("import", [row]), /complete article/);
  row.snapshotTransfer = true;
  await call("import", [{...row, url: "https://different.org/"}]);
  assert.equal((await call("list", {})).rows[0].metadata.parts, undefined);
  await call("import", [row]);
  await call("snapshot", { key, part: 0, body: "Excerpt" });
  await call("import", [row]);
  await call("snapshot", { key, part: 1, body: " rest" });
  const { rows } = await call("list", {});
  assert.equal(rows.length, 1);
  assert.equal(rows[0].title, "Edited");
  assert.equal(rows[0].note, "Retain");
  assert.equal(rows[0].tags, "saved");
  assert.equal(rows[0].metadata.parts, 2);
  assert.equal((await call("readSnapshot", {key, part: 1})).body, " rest");
  db.close();
});
