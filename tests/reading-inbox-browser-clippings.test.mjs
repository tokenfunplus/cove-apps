import assert from "node:assert/strict";
import { test } from "node:test";
import { browserClippingAction } from "../apps/bookshelf/reading-inbox/versions/3.2.2/package/browser-clippings.js";

test("browser clipping pages fit the action result envelope without skipping rows", async () => {
  const rows = [];
  const action = browserClippingAction({
    async transaction(statements) {
      for (const { params } of statements) {
        const [title, passage, note, url, , key, locator, color, created] = params;
        rows.push({ title, passage, note, url, key, locator, color, created });
      }
    },
    async query(_sql, [cursor]) {
      return rows.filter(row => row.key > cursor).slice(0, 7);
    },
  }, async () => {});

  const escaped = "\\";
  for (let index = 1; index <= 3; index++) {
    await action({
      operation: "save",
      payload: JSON.stringify({
        key: "00000000-0000-4000-8000-" + String(index).padStart(12, "0"),
        title: "Escaped paths",
        passage: escaped.repeat(2400),
        note: escaped.repeat(3000),
        url: "https://example.org/",
        locator: { kind: "web", prefix: escaped.repeat(160), suffix: escaped.repeat(160) },
        color: "yellow",
      }),
    });
  }

  const list = async (cursor = "") => {
    const page = await action({ operation: "list", payload: JSON.stringify(cursor ? { cursor } : {}) });
    assert.ok(Buffer.byteLength(JSON.stringify(page), "utf8") <= 64 * 1024);
    return JSON.parse(page.text);
  };
  const first = await list();
  assert.equal(first.rows.length, 2);
  assert.equal(first.next, rows[1].key);
  const last = await list(first.next);
  assert.equal(last.next, "");
  assert.deepEqual([...first.rows, ...last.rows].map(row => row.key), rows.map(row => row.key));
});

test("3.2.2 refuses snapshot transfers before creating any clipping", async () => {
  let writes = 0;
  const action = browserClippingAction({ async transaction() { writes++; } }, async () => {});
  const features = await action({ operation: "list", payload: '{"features":true}' });
  assert.equal(JSON.parse(features.text).snapshots, false);
  for (const operation of ["save", "import"]) {
    const row = { metadata: { parts: 1 } };
    await assert.rejects(action({ operation, payload: JSON.stringify(operation === "save" ? row : [row]) }), /3.3.0/);
  }
  assert.equal(writes, 0);
});
