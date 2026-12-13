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
