import assert from "node:assert/strict";
import test from "node:test";
import {
  addSuggestion,
  assistantPages,
  assistantPrompt,
  assistantResults,
  assistantTemplate,
  localPreview,
  organizeIdeas,
} from "../package/assistant.js";
import { analysisRequest } from "../package/workbench.js";
import { branchRevision } from "../package/library.js";
import { prepare, points } from "../package/model.js";

const passage = "The launch is in September.";
function demo() {
  return prepare({
    title: "Release",
    sources: [
      { id: "a", title: "Planning", text: passage, url: "" },
      { id: "b", title: "Review", text: passage, url: "" },
    ],
    routes: [
      {
        name: "Dates",
        stops: [
          { uid: "first", label: "Schedule", quote: passage, sourceId: "a" },
          { uid: "one", label: "Call the team", kind: "note", quote: "", note: "Ask for a time." },
          { uid: "child", label: "Prepare questions", kind: "task", quote: "", parentId: "one" },
        ],
      },
      {
        name: "Other",
        stops: [
          { uid: "second", label: "Schedule", quote: passage, sourceId: "b" },
          { uid: "two", label: "Call the team", kind: "note", quote: "", note: "Ask for a time." },
          {
            uid: "pending",
            label: "Check the date",
            kind: "ai",
            quote: "",
            parentId: "two",
            refs: ["one", "two"],
          },
        ],
        notes: [{ name: "Milestones", text: "Pending", refs: ["two"] }],
      },
    ],
    relations: [
      { from: "first", to: "two", type: "depends" },
      { from: "one", to: "two", type: "relates" },
    ],
  });
}

test("branch tools describe different kinds of material but do not turn notes into quotes", () => {
  const map = demo(),
    ideas = points(map),
    before = structuredClone(map);
  for (const job of ["refine", "summary"]) {
    const { prompt, rows } = analysisRequest(ideas, job);
    assert.deepEqual(rows, ideas);
    assert.ok(prompt.includes(passage));
    assert.match(prompt, /\[Personal note\] Call the team/);
    assert.match(prompt, /\[Task\] Prepare questions/);
    assert.match(prompt, /\[AI suggestion\] Check the date/);
    assert.ok(prompt.includes("Ask for a time."));
    const next = branchRevision(rows, "S1 | Follow-up | Check availability");
    assert.deepEqual(next[0], { ...ideas[1], subtopic: "Follow-up", label: "Check availability" });
    assert.deepEqual(new Set(next.map((i) => i.uid)), new Set(ideas.map((i) => i.uid)));
  }
  assert.deepEqual(map, before);
});

test("the exact input for branch Q&A excludes neighboring branches and template prompts carry no map content", () => {
  const map = demo();
  const [branch] = assistantPages(map, "ask", 1, "branch");
  assert.deepEqual(
    branch.map((r) => r.idea.uid),
    ["second", "two", "pending"],
  );
  const prompt = assistantPrompt("ask", branch, "What is the date?");
  assert.ok(prompt.includes("What is the date?"));
  assert.ok(!prompt.includes("Prepare questions"));
  assert.ok(prompt.includes("AI suggestion"));
  assert.ok(assistantPrompt("ask", assistantPages(map, "ask")[0]).includes("Prepare questions"));
  const template = assistantPrompt("template", assistantPages(map, "template")[0], "Book fair");
  assert.ok(template.includes("Book fair"));
  assert.ok(!template.includes("September"));
});

test("long ranges stay within both model budgets and quotes remain complete", () => {
  const map = demo();
  const quote = "\ud83c\udf35".repeat(1500) + " Final condition.";
  const items = Array.from({ length: 120 }, (_, i) => ({
    uid: "u" + i,
    label: "A",
    quote,
    sourceId: "a",
  }));
  map.routes[0].stops = items;
  const pages = assistantPages(map, "compare");
  assert.ok(pages.length > 5);
  for (const rows of pages) {
    assert.equal(new Set(rows.map((r) => r.document)).size, 2);
    const prompt = assistantPrompt("compare", rows, "", "zh");
    assert.ok(new TextEncoder().encode(prompt).length <= 27000);
    assert.ok(Array.from(prompt).length <= 8000);
    assert.ok(prompt.includes("Final condition."));
    assert.ok(!prompt.includes(quote));
  }
  assert.equal(new Set(pages.flat().map((r) => r.idea.uid)).size, 121);
  assert.equal(items[0].quote, quote);
});

test("comparison requires distinct documents, known IDs and clickable source identities", () => {
  const map = demo(),
    [rows] = assistantPages(map, "compare");
  assert.deepEqual(
    rows.map((r) => r.idea.uid),
    ["first", "second"],
  );
  const items = assistantResults(
    "compare",
    [
      "AGREE | Same month | S0,S1",
      "DIFFER | Estimate vs confirmation | [S1], [S0]",
      "CONFLICT | Contradictory dates | S1, S0",
      "CONFLICT | Fabricated citation | S0,S9",
      "AGREE | One document | S0,S0",
      "AGREE | Invalid citation | S0,D1",
      "ANSWER | Different tool | S0,S1",
    ].join("\n"),
    rows,
  );
  assert.deepEqual(
    items.map((i) => i.type),
    ["agree", "differ", "conflict"],
  );
  const update = addSuggestion(map, items[0], "first");
  assert.deepEqual(update.map.routes[0].stops.at(-1).refs, ["first", "second"]);
  assert.equal(update.map.routes[0].stops.at(-1).kind, "ai");
  assert.deepEqual(
    assistantResults("compare", "AGREE | Claim | S0,S1", [rows[0], { ...rows[1], document: "D1" }]),
    [],
  );
  assert.deepEqual(assistantResults("ask", "ANSWER | Unsupported | S0,S7", rows), []);
  assert.deepEqual(assistantResults("ask", "UNKNOWN", rows), []);
});

test("only accepted expansions are attached to the selected idea and never become source evidence", () => {
  const map = demo(),
    [rows] = assistantPages(map, "expand"),
    before = structuredClone(map);
  const prompt = assistantPrompt("expand", rows, "", "en", rows[1].idea);
  assert.ok(prompt.includes("Target: S1"));
  const items = assistantResults(
    "expand",
    [
      "IDEA | Check the date | Verify the calendar | S0",
      "IDEA | Draft plan | Hypothesis | -",
      "IDEA | Unsupported | Detail | S7",
      "IDEA | <script> | Detail | S1",
    ].join("\n"),
    rows,
  );
  assert.equal(items.length, 2);
  const update = addSuggestion(map, items[0], "one");
  const added = points(prepare(update.map)).find(
    (s) => s.label === "Check the date" && s.uid !== "pending",
  );
  assert.equal(added.parentId, "one");
  assert.equal(added.kind, "ai");
  assert.equal(added.quote, "");
  assert.equal(added.sourceId, undefined);
  assert.equal(added.excerptId, undefined);
  assert.deepEqual(added.refs, ["first"]);
  assert.ok(!points(update.map).some((s) => s.label === "Draft plan"));
  assert.deepEqual(map, before);
});

test("merging matching source quotes keeps each exact location and its descendants", () => {
  const map = demo();
  map.routes[1].stops[1].parentId = "second";
  const [rows] = assistantPages(map, "organize");
  const [item] = assistantResults("organize", "MERGE | S0 | S3", rows);
  const before = structuredClone(map);
  const next = prepare(organizeIdeas(map, item).map);
  assert.equal(next.routes.length, 1);
  assert.equal(next.routes[0].notes[0].text, "Pending");
  for (const s of points(map)) {
    const current = points(next).find((i) => i.uid === s.uid);
    assert.equal(current.quote, s.quote);
    assert.equal(current.excerptId, s.excerptId);
    assert.equal(current.sourceId, s.sourceId);
    assert.equal(current.parentId, s.uid === "second" ? "first" : s.parentId);
  }
  assert.deepEqual(next.relations, map.relations);
  assert.deepEqual(map, before);
});

test("merging an exact duplicate personal note redirects child, relation and note references", () => {
  const map = demo(),
    [rows] = assistantPages(map, "organize");
  const [item] = assistantResults("organize", "MERGE | S1 | S4", rows);
  const next = prepare(organizeIdeas(map, item).map);
  const pending = next.routes[0].stops.find((s) => s.uid === "pending");
  assert.equal(pending.parentId, "one");
  assert.deepEqual(pending.refs, ["one"]);
  assert.deepEqual(next.routes[1].notes[0].refs, ["one"]);
  assert.deepEqual(next.relations, [{ from: "first", to: "one", type: "depends" }]);
  assert.ok(!points(next).some((s) => s.uid === "two"));
  map.routes[1].stops[1].note = "Preserve this distinct annotation.";
  const preserved = prepare(organizeIdeas(map, item).map);
  assert.equal(
    points(preserved).find((s) => s.uid === "two").note,
    "Preserve this distinct annotation.",
  );
  assert.equal(points(preserved).length, 6);
});

test("reorganization moves full families, groups selectively and rejects cyclic merges", () => {
  const map = demo(),
    [rows] = assistantPages(map, "organize");
  const [item] = assistantResults("organize", "GROUP | Follow-up | S1,S4", rows);
  const next = prepare(organizeIdeas(map, item).map);
  assert.deepEqual(
    next.routes[0].stops.map((s) => s.uid),
    ["first", "one", "child", "two", "pending"],
  );
  assert.deepEqual(
    next.routes[1].stops.map((s) => s.uid),
    ["second"],
  );
  assert.deepEqual(
    points(next)
      .filter((s) => s.subtopic === "Follow-up")
      .map((s) => s.uid),
    ["one", "two"],
  );
  assert.equal(points(next).find((s) => s.uid === "pending").parentId, "two");
  const [invalid] = assistantResults("organize", "MERGE | S2 | S1", rows);
  assert.throws(() => organizeIdeas(map, invalid), /cycle/);
});

test("goal templates create independent maps from the chosen ideas only", () => {
  const items = assistantResults(
    "template",
    [
      "BRANCH | Plan | Pick a date | Check calendars",
      "BRANCH | Plan | Choose a venue | Check capacity",
      "BRANCH | Review | Get feedback | Ask attendees",
    ].join("\n"),
    [],
  );
  const template = prepare(assistantTemplate("Book fair", [items[0], items[2]]));
  assert.equal(template.title, "Book fair");
  assert.deepEqual(template.sources, []);
  assert.deepEqual(
    template.routes.map((r) => r.name),
    ["Plan", "Review"],
  );
  assert.deepEqual(
    points(template).map((s) => s.label),
    ["Pick a date", "Get feedback"],
  );
  assert.ok(points(template).every((s) => s.kind === "ai" && !s.quote && !s.sourceId));
  assert.throws(() => assistantTemplate("No selections", []), /empty/);
});

test("no-model previews search locally, pair sources, keep personal prompts separate and supply recall cards", () => {
  const map = demo();
  for (const mode of ["expand", "organize", "compare", "ask", "template", "learn"]) {
    const [rows] = assistantPages(map, mode);
    const items = localPreview(mode, rows, "When is the launch?");
    assert.ok(items.length > 0, mode);
    assert.ok(items.every((item) => !item.ai));
    if (mode === "expand")
      assert.equal(addSuggestion(map, items[0], "first").map.routes[0].stops.at(-1).kind, "note");
    if (mode === "ask") assert.equal(items[0].note, passage);
    if (mode === "compare") assert.equal(items[0].type, "agree");
    if (mode === "learn") {
      assert.equal(items[0].note, passage);
      const cards = assistantResults(
        mode,
        "CARD | Which month? | September | S0\nGAP | Who owns the launch? | S0,S1\nCARD | Missing | Facts | S90",
        rows,
      );
      assert.deepEqual(
        cards.map((c) => c.type),
        ["card", "gap"],
      );
      assert.equal(cards[0].refs[0].idea.uid, "first");
    }
  }
});

test("local source comparison separates agreement from possible numerical and polarity conflicts", () => {
  const [rows] = assistantPages(demo(), "compare");
  const inspect = (left, right) => {
    rows[0].idea.quote = left;
    rows[1].idea.quote = right;
    const [card] = localPreview("compare", rows, "");
    assert.equal(card.ai, undefined);
    assert.deepEqual(card.refs, rows);
    return card.type;
  };
  assert.equal(inspect("Open at 9.", "Open at 10."), "conflict");
  assert.equal(inspect("Payment is pending.", "Payment is not pending."), "conflict");
  assert.equal(inspect("Open on Friday.", "Open on Friday."), "agree");
  assert.equal(inspect("Launch plan in September.", "Launch plan needs a review."), "differ");
  assert.equal(inspect("Unknown.", "Orange."), "pair");
});

test("an overlong branch never drops the qualifying end of an idea from its model preview", () => {
  const source = {
    label: "Schedule",
    uid: "first",
    quote: "Open at eight. " + "x".repeat(3000) + " Except on Sunday.",
  };
  const { prompt, rows } = analysisRequest(Array(80).fill(source), "questions");
  assert.ok(rows.length > 0 && rows.length < 80);
  assert.ok(prompt.includes("Except on Sunday."));
  assert.ok(new TextEncoder().encode(prompt).length <= 27000);
  assert.ok(Array.from(prompt).length <= 8000);
  assert.ok(rows.every((s) => s === source && s.quote.length > 3000));
});
