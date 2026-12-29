import { test } from "node:test";
import assert from "node:assert/strict";
import { capturedSource, headline, linkFor, sourceRows } from "../package/maps.js";
import {
  prepare,
  blank,
  insert,
  changeNodes,
  points,
  batch,
  paste,
  revisionPlan,
  replaceSource,
} from "../package/model.js";
import { moveNode, shareItems, unusedExcerpts } from "../package/sources.js";

function fromSource(lines) {
  const source = capturedSource("s1", "Minutes", lines);
  const stops = sourceRows(source).map((row) => ({ ...linkFor(row), label: headline(row.quote) }));
  return prepare({ title: "Schedule", routes: [{ name: "Planning", stops }], sources: [source] });
}
const empty = () => prepare(blank("Outline", "Heading", "Root"));
test("free editing maintains sibling ancestry and does not mutate the original", () => {
  const map = empty();
  const child = insert(map, 0, 0, "child", "First");
  const next = prepare(insert(child.map, 0, child.stop, "sibling", "Second").map);
  const [root, a, b] = points(next);
  assert.equal(a.parentId, root.uid);
  assert.equal(b.parentId, root.uid);
  assert.notEqual(a.uid, b.uid);
  assert.equal(points(map).length, 1);
  assert.deepEqual(shareItems(next, "en"), []);
  assert.deepEqual(prepare(next), next);
});
test("invalid ancestry and duplicate or dangling links are repaired", () => {
  const map = insert(empty(), 0, 0, "child", "Second").map;
  const [a, b] = points(map);
  a.parentId = b.uid;
  const e = { from: a.uid, to: b.uid, type: "opposes" };
  map.relations = [e, { ...e }, { ...e, to: "absent" }, { ...e, to: a.uid }, { ...e, type: "unknown" }];
  const fixed = prepare(map);
  assert.deepEqual(fixed.relations, [e]);
  assert.equal(points(fixed)[0].parentId, undefined);
  assert.equal(points(fixed)[1].parentId, a.uid);
  assert.deepEqual(prepare(batch(fixed, [a.uid], null).map).relations, []);
  assert.throws(() => batch(fixed, [a.uid, b.uid], null), /Keep at least/);
});
test("copy creates fresh node and edge identities without duplicating a source link", () => {
  const map = insert(fromSource(["First claim."]), 0, 0, "child", "My follow-up").map;
  const [source, task] = points(map);
  map.relations = [{ from: source.uid, to: task.uid, type: "cause" }];
  const copied = prepare(paste(map, { nodes: points(map), edges: map.relations }, 0, 1).map);
  const [, , a, b] = points(copied);
  assert.notEqual(a.uid, source.uid);
  assert.equal(a.kind, "note");
  assert.equal(a.note, source.quote);
  assert.equal(a.excerptId, undefined);
  assert.equal(b.parentId, a.uid);
  assert.deepEqual(copied.relations[1], { from: a.uid, to: b.uid, type: "cause" });
  assert.deepEqual(unusedExcerpts(copied), []);
  assert.equal(JSON.parse(shareItems(copied, "en")[0].content).stops.length, 1);
});
test("drag and batch moves keep descendants, branch notes and cross-links", () => {
  const child = insert(empty(), 0, 0, "child", "Nested").map;
  const map = insert(child, 0, 1, "branch", "Destination").map;
  const [a, b, c] = points(map);
  map.routes[0].notes = [{ text: "Local note", refs: [] }];
  map.relations = [{ from: b.uid, to: c.uid, type: "depends" }];
  for (const update of [
    batch(map, [a.uid], 1),
    moveNode(map, { part: "idea", route: 0, stop: 0, destination: 1 }),
  ]) {
    const result = prepare(update.map);
    assert.equal(result.routes.length, 1);
    assert.deepEqual(result.routes[0].notes, map.routes[0].notes);
    assert.equal(points(result).find((s) => s.uid === b.uid).parentId, a.uid);
    assert.deepEqual(result.relations, map.relations);
  }
});
test("annotations, private thoughts and AI suggestions are excluded from shared quotations", () => {
  let map = fromSource(["Public claim."]);
  map = changeNodes(map, [points(map)[0].uid], (s) => ({
    ...s,
    note: "Private annotation",
    status: "doing",
    due: "2027-01-01",
  }));
  for (const kind of ["ai", "note", "task"]) {
    map.routes[0].stops.push({
      kind,
      label: "Private " + kind,
      quote: "Invalid quotation",
      sourceId: "s1",
    });
  }
  const result = prepare(map);
  for (const s of points(result).slice(1)) {
    assert.equal(s.quote, "");
    assert.equal(s.sourceId, undefined);
  }
  const shared = JSON.stringify(shareItems(result, "en"));
  assert.match(shared, /Public claim/);
  assert.doesNotMatch(shared, /Private|2027-01-01|Invalid quotation/);
});
test("update recognizes an edit alongside an addition, preserves custom labels and archives detached quotes", () => {
  const original = fromSource(["Train arrives at noon.", "Welcome.", "Bring binoculars.", "Welcome."]);
  const [a, , b] = points(original);
  original.relations = [{ from: a.uid, to: b.uid, type: "depends" }];
  const map = changeNodes(original, [a.uid], (s) => ({
    ...s,
    label: "Arrival",
    note: "Check platform",
  }));
  const old = map.sources[0];
  const next = capturedSource("s1", "Updated", [
    "Train arrives at four.",
    "Book a taxi.",
    "Welcome.",
    "Welcome.",
  ]);
  const plan = revisionPlan(old, next);
  assert.deepEqual(
    [plan.pairs.length, plan.changes.length, plan.added.length, plan.removed.length],
    [2, 1, 1, 1],
  );
  const updated = prepare(replaceSource(map, old, next, plan));
  const [train, , detached] = points(updated);
  assert.equal(train.label, "Arrival");
  assert.equal(train.note, "Check platform");
  assert.equal(train.quote, "Train arrives at four.");
  assert.equal(detached.kind, "note");
  assert.match(detached.note, /Bring binoculars/);
  assert.deepEqual(updated.relations, map.relations);
  assert.deepEqual(
    unusedExcerpts(updated).map((s) => s.quote),
    ["Book a taxi."],
  );
  assert.doesNotMatch(JSON.stringify(shareItems(updated, "en")), /noon|binoculars|platform/);
  const auto = prepare(replaceSource(original, old, next, plan));
  assert.equal(points(auto)[0].label, headline(train.quote));
});
test("equally similar replacements stay unpaired for review", () => {
  const old = capturedSource("s", "Old", ["Seats in row A."]);
  const next = capturedSource("s", "New", ["Seats in row B.", "Seats in row C."]);
  const { changes, removed, added } = revisionPlan(old, next);
  assert.deepEqual([changes.length, removed.length, added.length], [0, 1, 2]);
});
