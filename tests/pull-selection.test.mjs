import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const path = new URL("../apps/cove/pull/versions/0.5.3/package/selection.js", import.meta.url);
const TabSelection = runInNewContext(readFileSync(path, "utf8") + "\nTabSelection");
const ids = (...indices) => indices.map(index => `tab-${index}`);
const tabs = Array.from({ length: 24 }, (_, i) => ({ id: `tab-${i + 1}` }));

test("an entire drag is a single undoable edit, including its page", () => {
  const deck = new TabSelection(tabs, ids(2, 4, 6, 8));
  const before = deck.current;
  for (const size of [1, 0, 2, 3, 6, 9, 12, 24, 14]) deck.resize(size);
  deck.commit(before);
  assert.deepEqual([...deck.ids.slice(0, 4)], ids(2, 4, 6, 8));
  assert.deepEqual([deck.start, deck.end], [12, 14]);
  deck.travel();
  assert.deepEqual([...deck.ids], ids(2, 4, 6, 8));
  assert.equal(deck.back.length, 0);
  assert.equal(deck.start, 0);
  deck.travel(true);
  assert.deepEqual([deck.start, deck.end], [12, 14]);
});

test("a replacement stays in its original slot and the dropped tab remains out", () => {
  const deck = new TabSelection(tabs, ids(1, 2, 3, 4));
  deck.select(ids(1, 13, 3, 4));
  deck.resize(100);
  assert.equal(deck.ids.includes("tab-2"), false);
  assert.equal(deck.limit, 23);
  deck.resize(4);
  assert.deepEqual([...deck.ids], ids(1, 13, 3, 4));
  deck.select([...deck.ids, "tab-2"]);
  assert.equal(deck.limit, 24);
  assert.equal(deck.start, 4);
});

test("Use suggestions clears earlier exclusions and keeps new removals through resizing", () => {
  const suggestions = ids(1, 2, 3, 4);
  const deck = new TabSelection(tabs.slice(0, 5), suggestions);
  deck.select(ids(1, 3, 4));
  deck.select(ids(2, 3, 4), suggestions);
  assert.equal(deck.limit, 4);
  deck.resize(5);
  assert.deepEqual([...deck.ids], ids(2, 3, 4, 5));
  deck.travel();
  assert.deepEqual([...deck.ids], ids(1, 3, 4));
  deck.select(suggestions, suggestions);
  deck.resize(5);
  assert.deepEqual([...deck.ids], ids(1, 2, 3, 4, 5));
  assert.equal(deck.forward.length, 0);
});

test("a no-op drag on an earlier page keeps the page and redo stack intact", () => {
  const deck = new TabSelection(tabs, ids(1, 2, 3, 4, 5, 6));
  deck.select(ids(2, 3, 4, 5, 6));
  deck.travel();
  const before = deck.current;
  deck.resize(1);
  deck.resize(6);
  deck.commit(before);
  assert.equal(deck.start, 0);
  assert.equal(deck.forward.length, 1);
});

test("undo history is bounded and cannot resurrect unavailable tabs", () => {
  const deck = new TabSelection(tabs, ids(1, 99, 2));
  assert.deepEqual([...deck.ids], ids(1, 2));
  for (let i = 0; i < 80; i++) {
    const before = deck.current;
    deck.resize(i % 5);
    deck.commit(before);
  }
  assert.equal(deck.back.length, 24);
  for (let i = 0; i < 40; i++) {
    deck.travel();
    assert.equal(deck.ids.includes("tab-99"), false);
  }
});
