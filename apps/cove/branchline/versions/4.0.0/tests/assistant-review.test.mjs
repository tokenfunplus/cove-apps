import assert from "node:assert/strict";
import test from "node:test";
import {
  assistantPages,
  assistantResults,
  assistantPrompt,
  localPreview,
} from "../package/assistant.js";
import {
  adoptFinding,
  iconChange,
  inspectMap,
  practiceQuestion,
  reviewCalendar,
  scheduleReview,
} from "../package/assistant-plus.js";
import { makeMap } from "../package/maps.js";
import { prepare, points } from "../package/model.js";
import { unusedExcerpts, shareItems } from "../package/sources.js";

const w = (en) => en;
function sample() {
  const map = prepare(
    makeMap({
      title: "Event",
      text: "## Venue\nOpen at 10.\nOpen at 11.\nConfirm only if the deposit is paid.\nBook the hall.",
    }),
  );
  map.routes[0].stops.splice(3);
  return map;
}
test("only Check receives omitted passages and they are marked as unmapped in the request", () => {
  const map = sample();
  for (const mode of ["organize", "learn", "style", "ask", "expand"]) {
    assert.ok(!assistantPrompt(mode, assistantPages(map, mode)[0]).includes("Book the hall."));
  }
  const [rows] = assistantPages(map, "audit");
  const pending = rows.findIndex((r) => r.pending);
  assert.match(assistantPrompt("audit", rows), /unmapped D1.*Book the hall/);
  const reply = [
    "OMISSION | Venue | S" + pending,
    "OMISSION | Known | S0",
    "DEPENDENCY | Need venue | S0,S" + pending,
    "GAP | Check | S" + pending,
    "CONFLICT | Missing | S0",
    "DEPENDENCY | Duplicate | S0,S0",
    "GAP | Unknown | S400",
  ].join("\n");
  const results = assistantResults("audit", reply, rows);
  assert.equal(results.length, 1);
  const next = prepare(adoptFinding(map, results[0]).map);
  assert.equal(unusedExcerpts(next).length, 0);
  const adopted = points(next).find((s) => s.label === "Venue");
  assert.equal(adopted.quote, "Book the hall.");
  assert.equal(adopted.aiLabel, true);
  assert.equal(unusedExcerpts(map).length, 1);
  assert.throws(() => adoptFinding(next, results[0]), /stale/);
  assert.throws(() => adoptFinding(map, { ...results[0], label: " " }), /empty/);
});
test("rules check contradictory numbers, conditional language, omitted excerpts and recorded dependencies", () => {
  const map = sample();
  const [a, b] = points(map);
  a.due = "2027-02-01";
  b.due = "2027-02-02";
  map.relations = [{ type: "depends", from: a.uid, to: b.uid }];
  const [rows] = assistantPages(map, "audit");
  const findings = localPreview("audit", rows, "", "en", a, map);
  for (const type of ["conflict", "omission", "gap", "timing"])
    assert.ok(
      findings.some((r) => r.type === type),
      type,
    );
  assert.ok(!findings.some((r) => r.ai));
  map.relations.push({ type: "depends", from: b.uid, to: a.uid });
  assert.ok(inspectMap(map, rows, w, () => null).some((c) => c.type === "cycle"));
});
test("a reviewed dependency is directional, one edit only, and cannot create a loop", () => {
  const map = sample(),
    [rows] = assistantPages(map, "audit");
  const findings = assistantResults(
    "audit",
    "DEPENDENCY | Confirm first | S0,S2\nCONFLICT | Opening times | S0,S2",
    rows,
  );
  assert.equal(findings.length, 2);
  const first = adoptFinding(map, findings[0]).map;
  assert.equal(map.relations.length, 0);
  assert.equal(first.relations.length, 1);
  assert.equal(first.relations[0].type, "depends");
  assert.equal(first.relations[0].from, rows[0].idea.uid);
  assert.throws(() => adoptFinding(first, findings[0]), /linked/);
  assert.throws(
    () => adoptFinding(first, { ...findings[0], refs: findings[0].refs.slice().reverse() }),
    /cycle/,
  );
  const next = adoptFinding(first, findings[1]).map;
  assert.equal(next.relations[1].type, "opposes");
  assert.throws(
    () => adoptFinding(next, { ...findings[1], refs: findings[1].refs.slice().reverse() }),
    /linked/,
  );
});
test("look previews allow only supported styles and symbols on visible nodes, keeping custom icons", () => {
  const map = sample(),
    [rows] = assistantPages(map, "style");
  rows[1].idea.style = { color: "#dedede", icon: "X" };
  assert.deepEqual(assistantResults("style", "LOOK | bad | tidal | tree | grid | why", rows), []);
  const [look] = assistantResults(
    "style",
    [
      "LOOK | blueprint | tidal | split | grid | Source map",
      "ICON | S0 | \ud83d\udccd",
      "ICON | S1 | \ud83d\udccd",
      "ICON | S2 | /html",
      "ICON | S100 | \ud83d\udccd",
    ].join("\n"),
    rows,
  );
  assert.equal(look.icons.length, 1);
  assert.equal(look.layout, "split");
  const next = iconChange(map, look.icons);
  assert.equal(points(next)[0].style.icon, "\ud83d\udccd");
  assert.equal(points(map)[0].style, undefined);
  assert.equal(points(next)[1].style.icon, "X");
  const [builtIn] = localPreview("style", rows, "");
  assert.ok(builtIn.icons.length > 0);
});
test("exercise choices are distinct, include an answer, and support a single-source fallback", () => {
  const cards = ["a", "b", "a", "c", "d", "e"].map((note) => ({ label: "Test", note }));
  cards.forEach((card, i) => {
    const { choices, target } = practiceQuestion(cards, i);
    assert.equal(choices.length, 4);
    assert.equal(new Set(choices).size, 4);
    assert.equal(choices[target], card.note);
  });
  assert.deepEqual(practiceQuestion(cards.slice(0, 1), 0).choices, ["a"]);
});
test("study dates follow local calendar across New Year and only reviewed cards contribute task references", () => {
  const map = sample(),
    [rows] = assistantPages(map, "learn");
  const cards = localPreview("learn", rows, "").slice(0, 2);
  const calendar = reviewCalendar(cards, w, new Date(2026, 11, 30, 23, 0));
  assert.deepEqual(
    calendar.map((c) => c.due),
    ["2026-12-30", "2027-01-01", "2027-01-06"],
  );
  const next = prepare(scheduleReview(map, calendar, w).map);
  const tasks = next.routes.at(-1).stops;
  assert.equal(tasks.length, 3);
  for (const t of tasks) {
    assert.equal(t.kind, "task");
    assert.equal(t.status, "todo");
    assert.deepEqual(
      t.refs,
      rows.slice(0, 2).map((r) => r.idea.uid),
    );
  }
  assert.deepEqual(shareItems(next, "en"), shareItems(map, "en"));
  assert.throws(() => scheduleReview(map, [{ label: "Unknown", refs: ["old"] }], w), /stale/);
});
