import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createStore as previousStore } from "./fixtures/spring-journal-030/store.js";
import { createStore } from "../apps/cove/spring-journal/versions/0.3.1/package/store.js";
import { draftWriter, recoverDrafts } from "../apps/cove/spring-journal/versions/0.3.1/package/drafts.js";

const entry = { date: "2026-04-12", body: "Original words" };
const first = "data:image/jpeg;base64,AAAA", second = "data:image/jpeg;base64,BBBB";
const conflict = { code: "CONFLICT" };

async function windows(t) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA max_page_count = 4096");
  t.after(() => db.close());
  const migrations = [];
  let intercept;
  const sql = {
    async execute(text, params) {
      if (intercept) await intercept();
      return db.prepare(text).run(...params);
    },
    async query(text, params) {
      return db.prepare(text).all(...params);
    },
    async transaction(batch) {
      if (intercept) await intercept();
      db.exec("BEGIN IMMEDIATE");
      try {
        for (const { sql, params = [] } of batch) db.prepare(sql).run(...params);
        db.exec("COMMIT");
      } catch (error) {
        if (db.isTransaction) db.exec("ROLLBACK");
        throw error;
      }
    },
    async migrate(steps) {
      assert.deepEqual(steps.slice(0, migrations.length), migrations);
      for (const step of steps.slice(migrations.length)) {
        await this.transaction(step);
        migrations.push(step);
      }
    }
  };
  const old = previousStore(sql), a = createStore(sql), b = createStore(sql);
  await old.init();
  await a.init();
  await b.init();
  return {
    a, b, old,
    beforeCommit(fn) { intercept = async () => { intercept = null; await fn(); }; }
  };
}

function emergencyStorage(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const memory = {
    getItem(key) { return this[key] ?? null; },
    setItem(key, value) { this[key] = value; },
    removeItem(key) { delete this[key]; }
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: memory });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  return (draft, photos) => {
    const key = "spring-journal.pending.2." + crypto.randomUUID();
    memory.setItem(key, JSON.stringify({ draft, photos }));
    return key;
  };
}

test("trash and restore require the displayed version, including a same-millisecond cycle", async t => {
  const { a, b, old } = await windows(t);
  const original = await old.save(entry);
  await b.patch(original.id, { favorite: true });
  const trashed = await a.patch(original.id, { deleted: 100 }, original);
  assert.equal(trashed.favorite, true);
  const restored = await b.patch(original.id, { deleted: 0 }, trashed);
  assert.equal(restored.updated, original.updated);
  await assert.rejects(a.patch(original.id, { deleted: 101 }, original), conflict);
  const latest = await b.patch(original.id, { deleted: 100 }, restored);
  await assert.rejects(a.patch(original.id, { deleted: 0 }, trashed), conflict);
  await assert.rejects(a.purge(original.id, trashed), conflict);
  assert.deepEqual((await a.list())[0], latest);
  assert.equal(await a.purge(original.id, latest), true);
});

test("a write between validation and commit cannot trash or purge a newer version", async t => {
  const { a, b, beforeCommit } = await windows(t);
  const original = await a.save(entry, [first]);
  beforeCommit(() => b.save({ ...original, body: "Changed" }));
  await assert.rejects(a.patch(original.id, { deleted: 100 }, original), conflict);
  const current = await a.get(original.id);
  assert.equal(current.body, "Changed");
  assert.equal(current.deleted, 0);
  const trashed = await a.patch(current.id, { deleted: 200 }, current);
  beforeCommit(async () => {
    const restored = await b.patch(current.id, { deleted: 0 }, trashed);
    const latest = await b.save({ ...restored, body: "New content" }, [second]);
    await b.patch(current.id, { deleted: 300 }, latest);
  });
  await assert.rejects(a.purge(current.id, trashed), conflict);
  assert.equal((await a.get(current.id)).body, "New content");
  assert.equal(await a.getPhoto(current.id), second);
});

for (const offline of [false, true]) {
  test("a second writer can branch a published draft " + (offline ? "with emergency snapshots" : "inside Cove"), async t => {
    const { a, b } = await windows(t);
    if (offline) emergencyStorage(t);
    const draft = await a.saveDraft(entry, [first]);
    const photos = await b.getDraftPhotos(draft.draftId);
    const states = [];
    const writer = await draftWriter({ store: b, initial: draft, photos, offline, notify: state => states.push(state) });
    t.after(() => writer.close());
    const saved = await a.save({ ...draft, body: "Published" }, [second], draft);
    writer.update({ ...draft, body: "Still writing" }, photos);
    await writer.flush();
    assert.equal(states.at(-1), "branched");
    assert.notEqual(writer.saved.draftId, draft.draftId);
    writer.update({ ...draft, body: "My final line" }, photos);
    await writer.flush();
    assert.deepEqual((await b.listDrafts()).map(d => d.body), ["My final line"]);
    assert.deepEqual(await b.getDraftPhotos(writer.saved.draftId), [first]);
    assert.equal((await a.get(saved.id)).body, "Published");
    assert.deepEqual(await a.getPhotos(saved.id), [second]);
    assert.equal(await a.isDraftRemoved(draft.draftId), true);
  });
}

test("interrupted writers recover separately after publication without replaying acknowledged input", async t => {
  const { a, b } = await windows(t);
  const queue = emergencyStorage(t);
  const input = { ...entry, draftId: crypto.randomUUID(), _writer: crypto.randomUUID(), _seq: 1 };
  const draft = await a.saveDraft(input, [first]);
  await a.save(draft, undefined, draft);
  queue(input, [first]);
  queue({ ...draft, _writer: crypto.randomUUID(), _seq: 1, body: "Other window" }, [second]);
  assert.deepEqual(await recoverDrafts(b), { recovered: 1, failed: 0 });
  const drafts = await b.listDrafts();
  assert.equal(drafts.length, 1);
  assert.equal(drafts[0].body, "Other window");
  assert.deepEqual(await b.getDraftPhotos(drafts[0].draftId), [second]);
  assert.deepEqual(await recoverDrafts(b), { recovered: 0, failed: 0 });
});

test("discarded, purged and pre-upgrade tombstones cannot revive a draft", async t => {
  const { a, b, old } = await windows(t);
  const queue = emergencyStorage(t);
  for (const mode of ["discard", "purge", "legacy"]) {
    const store = mode === "legacy" ? old : a;
    const draft = await store.saveDraft(entry, [first]);
    const writer = await draftWriter({ store: b, initial: draft, photos: [first], notify() {} });
    if (mode === "purge") {
      const saved = await store.save(draft, undefined, draft);
      const trashed = await store.patch(saved.id, { deleted: 100 }, saved);
      await store.purge(saved.id, trashed);
    } else await store.removeDraft(draft);
    writer.update({ ...draft, body: mode }, [first]);
    await assert.rejects(writer.flush(), conflict);
    writer.close();
    queue({ ...draft, body: mode }, [first]);
  }
  assert.deepEqual(await recoverDrafts(b), { recovered: 0, failed: 0 });
  assert.deepEqual(await a.listDrafts(), []);
});

test("a purge or discard racing fork creation cancels the fork atomically", async t => {
  const { a, b, beforeCommit } = await windows(t);
  const source = await a.saveDraft(entry);
  const saved = await a.save(source, undefined, source);
  const trashed = await a.patch(saved.id, { deleted: 1 }, saved);
  beforeCommit(() => a.purge(saved.id, trashed));
  await assert.rejects(b.saveDraft({ ...entry, _forkFrom: source.draftId }), conflict);
  const other = await a.saveDraft(entry);
  beforeCommit(() => a.removeDraft(other));
  await assert.rejects(b.saveDraft({ ...entry, _forkFrom: other.draftId }), conflict);
  assert.deepEqual(await b.listDrafts(), []);
});

test("legacy slots reuse only confirmed photos and flag unverifiable images", async t => {
  const { old, b } = await windows(t);
  const queue = emergencyStorage(t);
  const changed = await old.saveDraft(entry, [first]);
  const stable = await old.saveDraft(entry, [first]);
  await old.saveDraft({ ...changed, body: "Other" }, [second]);
  queue({ ...changed, body: "Missing photo" });
  queue({ ...stable, body: "Same revision" });
  assert.deepEqual(await recoverDrafts(b), { recovered: 2, failed: 0, missingPhotos: 1 });
  const photos = {};
  for (const row of await b.listDrafts()) photos[row.body] = await b.getDraftPhotos(row.draftId);
  assert.deepEqual(photos, { Other: [second], "Missing photo": [], "Same revision": [first] });
});
