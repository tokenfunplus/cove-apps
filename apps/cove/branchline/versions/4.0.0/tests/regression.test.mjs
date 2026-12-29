import assert from "node:assert/strict";
import test from "node:test";
import {
  evidence,
  editMap,
  recommendedMode,
  makeMap,
  modelMap,
  readRecord,
  readPanelMap,
  panelPassageReader,
  record,
  sample,
  selection,
  subgroups,
} from "../package/maps.js";

import {
  addIdea,
  branchRevision,
  findIdeas,
  markdownOutline,
  removeIdea,
  unusedQuotes,
} from "../package/library.js";
import { editorAutosave } from "../package/recovery.js";
import { shareItems } from "../package/sources.js";

// The passages used here contain each quote once. Verify local links against
// the input text independently of the segmentation and normalization code.
function linked(text, label, quote, subtopic) {
  const start = text.indexOf(quote);
  assert.notEqual(start, -1);
  assert.equal(start, text.lastIndexOf(quote));
  return {
    sourceId: "s1",
    excerptId: "s1:" + start + "-" + (start + quote.length),
    label,
    quote,
    ...(subtopic && { subtopic }),
  };
}

test("chat text opens once per panel document, including when it arrives after startup", () => {
  const read = panelPassageReader();
  const suggestedText = { origin: "passage", text: "First paragraph.\n\nSecond paragraph. " };
  assert.equal(read({ surface: "page", suggestedText }), undefined);
  assert.equal(read({ surface: "panel" }), undefined);
  assert.equal(read({ surface: "panel", suggestedText: { origin: "answer", text: "  " } }), undefined);
  assert.equal(read({ surface: "panel", suggestedText }), suggestedText.text);
  assert.equal(read({ surface: "panel", width: 400, suggestedText }), undefined);
  const reopen = panelPassageReader();
  assert.equal(
    reopen({ surface: "panel", suggestedText: { origin: "answer", text: "Chat answer" } }),
    "Chat answer",
  );
});

test("a chat passage accepts 12,000 Unicode characters including supplementary characters", () => {
  const text = "\u{1F331}".repeat(12000);
  assert.equal(selection({ text }).text, text);
  assert.throws(() => selection({ text: text + "x" }));
});

test("rapid passage edits coalesce and the generate action flushes the current draft once", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let passage = "";
  const saved = [];
  const autosave = editorAutosave(async () => {
    saved.push(passage);
  });
  for (let i = 0; i < 150; i++) {
    passage += "x";
    autosave.schedule();
  }
  assert.deepEqual(saved, []);
  t.mock.timers.tick(180);
  assert.deepEqual(saved, ["x".repeat(150)]);

  passage += " current draft";
  autosave.schedule();
  await autosave.flush();
  t.mock.timers.tick(180);
  assert.deepEqual(saved, ["x".repeat(150), passage]);
});

test("a panel starts at the selected excerpt and edits an independent copy", () => {
  const input = {
    scope: "shared",
    branch: 0,
    stop: 1,
    map: {
      version: 1,
      title: "Opening day",
      branches: [
        {
          label: "Stage",
          stops: [
            { label: "Audio", quote: "Test the sound." },
            {
              label: "Camera",
              subtopic: "Broadcast",
              quote: "Set the camera after rehearsal.",
            },
          ],
        },
      ],
    },
  };
  const frozen = structuredClone(input);
  const projected = readPanelMap(input);
  assert.equal(projected.kind, "sharedSnapshot");
  assert.equal(projected.stop, 1);
  assert.equal(projected.map.routes.length, 1);
  assert.equal(projected.map.text, "Test the sound.\nSet the camera after rehearsal.");
  projected.map.routes[0].stops[1].label = "Reposition camera";
  assert.deepEqual(input, frozen);
  assert.equal(readPanelMap({ scope: "page", map: input.map }), null);
  assert.equal(readPanelMap({ ...input, map: { ...input.map, version: 2 } }), null);
});

test("page title, heading hierarchy and verbatim evidence survive mapping", () => {
  const input = selection({
    title: "Field notes",
    url: "https://example.org/notes",
    text: "## North slope\nMoss: Rain collects on the rocks.\n\n## South slope\nLichens: The stones stay dry.",
  });
  const map = makeMap(input);
  assert.deepEqual(
    map.routes.map((r) => r.name),
    ["North slope", "South slope"],
  );
  assert.deepEqual(map.routes[1].stops, [
    linked(input.text, "Lichens: The stones stay dry", "Lichens: The stones stay dry."),
  ]);
  assert.equal(map.sources[0].title, input.title);
  assert.equal(map.sources[0].url, input.url);
  assert.equal(map.url, input.url);
  assert.throws(() => selection({ text: "x", url: "data:text/html,test" }));
  assert.throws(() => selection({ text: "x".repeat(12001) }));
});

test("AI labels refer to original evidence and ambiguous or repeated IDs are skipped", () => {
  const input = selection({
    title: "Riversides",
    text: "Rivers flood. Trees grow. Birds nest.",
  });
  const rows = evidence(input.text);
  const map = modelMap(
    input,
    rows,
    "## Water\n- Seasonal flooding (S0)\n- Duplicate (S0)\n- Fabricated (S99)\n## Wildlife\n- S1: Conflicting links (Source: S2)\n* S2: Nesting sites (Source: S2 Editor)",
  );
  assert.equal(map.title, "Riversides");
  assert.deepEqual(map.routes, [
    {
      name: "Water",
      stops: [linked(input.text, "Seasonal flooding", "Rivers flood.")],
    },
    {
      name: "Wildlife",
      stops: [linked(input.text, "Nesting sites", "Birds nest.")],
    },
  ]);
  assert.throws(() => modelMap(input, rows, "## Water\n- Orphan (S22)"));
});

test("structured articles and interleaved speaker notes suggest different methods", () => {
  assert.equal(
    recommendedMode("## Life cycle\nSeeds germinate. Roots develop. Leaves appear."),
    "structure",
  );
  assert.equal(
    recommendedMode(
      "Sprint meeting\nKim: The export is blank\nLee: We ship Friday\nKim: Dates shifted too",
    ),
    "topics",
  );
  assert.equal(recommendedMode("Kim\uff1aFriday\nLee\uff1aMonday\nKim\uff1aNovember"), "topics");
  assert.equal(recommendedMode("A single quote."), "structure");
});

test("renaming and reordering branches preserves the saved snapshot and original text", () => {
  const base = sample("en"),
    frozen = record(base, 2, "en");
  const change = editMap(base, {
    part: "branch",
    route: 2,
    stop: 1,
    destination: 0,
    name: "Animal carriers",
  });
  assert.equal(change.route, 0);
  assert.equal(change.stop, 1);
  assert.equal(change.map.routes[0].name, "Animal carriers");
  assert.equal(change.map.text, base.text);
  assert.deepEqual(change.map.routes[0].stops, base.routes[2].stops);
  assert.equal(readRecord(frozen).route, "With animals");
  assert.equal(base.routes[2].name, "With animals");
  assert.throws(
    () =>
      editMap(base, {
        part: "idea",
        route: 0,
        stop: 0,
        destination: 0,
        name: "  ",
      }),
    /invalidName/,
  );
});

test("an idea carries its quotation and stays selected when its old branch disappears", () => {
  for (const [from, to] of [
    [0, 1],
    [1, 0],
  ]) {
    const base = sample("en");
    base.routes[from].stops.splice(1);
    base.routes[to].stops.push({ label: "Third", quote: "Third point." });
    const moved = editMap(base, {
      part: "idea",
      route: from,
      stop: 0,
      destination: to,
      name: "Renamed point",
    });
    assert.equal(moved.map.routes.length, 2);
    assert.equal(moved.route, 0);
    assert.equal(moved.stop, 3);
    assert.deepEqual(moved.map.routes[moved.route].stops[moved.stop], {
      label: "Renamed point",
      quote: base.routes[from].stops[0].quote,
    });
    assert.equal(base.routes[to].stops.length, 3);
  }
});

test("a large local edit preserves every quote and splits sharing at the host record limit", () => {
  const map = sample("en");
  map.routes[0].stops = [{ label: "Large", quote: "a".repeat(16384) }];
  const { map: edited } = editMap(map, {
    part: "idea",
    route: 1,
    stop: 0,
    destination: 0,
    name: "Move",
  });
  const expected = [map.routes[0].stops[0], { ...map.routes[1].stops[0], label: "Move" }];
  assert.deepEqual(edited.routes[0].stops, expected);
  assert.equal(edited.routes[1].stops.length, 1);
  const parts = shareItems(edited, "en", [0]);
  assert.ok(parts.length > 1);
  for (const item of parts) assert.ok(Buffer.byteLength(JSON.stringify({ items: [item] })) <= 16 * 1024);
  const shared = parts.flatMap((item) => readRecord(item).stops);
  assert.equal(shared.map((stop) => stop.quote).join(""), expected.map((stop) => stop.quote).join(""));
  assert.deepEqual(shared.at(-1), expected[1]);
  assert.equal(map.routes[1].stops.length, 2);
});

test("a reviewed branch survives later edits and fits the single-selection budget", () => {
  const map = sample("en"),
    item = record(map, 0, "en");
  const frozen = readRecord(item);
  map.routes[0].stops[0].quote = "Changed after sharing.";
  assert.equal(readRecord(item).stops[0].quote, frozen.stops[0].quote);
  assert.equal(readRecord({ content: "invalid" }), null);
  const multilingual = makeMap({
    title: "\u6797".repeat(90),
    text: ("\u9633".repeat(220) + "\u3002").repeat(50),
  });
  for (let i = 0; i < multilingual.routes.length; i++) {
    assert.ok(Buffer.byteLength(JSON.stringify(record(multilingual, i, "zh"))) < 16 * 1024);
    for (const point of multilingual.routes[i].stops) assert.ok(multilingual.text.includes(point.quote));
  }
});

test("a detailed overview keeps all eight sections and thirty-two traceable ideas", () => {
  const topics = Array.from({ length: 8 }, (_, i) => "Track " + (i + 1));
  const text = topics
    .map(
      (name, i) =>
        "## " +
        name +
        "\n" +
        Array.from(
          { length: 4 },
          (_, j) => "Item " + (j + 1) + ": Check condition " + i + "-" + j + ".",
        ).join("\n"),
    )
    .join("\n\n");
  const input = selection({ text, title: "Opening day" }),
    rows = evidence(text);
  const expected = topics.map((name) => ({ name, count: 4 }));
  const reply = rows
    .map(({ group }, i) => i + 1 + ". | S" + i + " | " + group + " | Finding " + i + " |")
    .join("\n");
  for (const map of [makeMap(input), modelMap(input, rows, reply)]) {
    assert.deepEqual(
      map.routes.map((r) => ({ name: r.name, count: r.stops.length })),
      expected,
    );
    const quotes = map.routes.flatMap((r) => r.stops.map((s) => s.quote));
    assert.deepEqual(
      quotes,
      rows.map((r) => r.quote),
    );
    assert.equal(new Set(quotes).size, 32);
    for (const [i, r] of map.routes.entries()) {
      const shared = readRecord(record(map, i, "en"));
      assert.deepEqual(
        r.stops,
        r.stops.map((s) => linked(input.text, s.label, s.quote)),
      );
      assert.deepEqual(
        shared.stops,
        r.stops.map(({ label, quote, sourceId }) => ({ label, quote, sourceId })),
      );
      assert.deepEqual(shared.sources, [{ id: "s1", title: input.title, url: "", byline: "" }]);
    }
  }
});

test("source IDs stay unique when a detailed reply mixes tables and headings", () => {
  const input = selection({ text: "Rain fell. Wind rose. Snow melted." });
  const rows = evidence(input.text);
  const result = modelMap(
    input,
    rows,
    "S99 | Weather | Invalid\nS0 | Rain | Showers\n## Weather\n- Repeat (S0)\nS2 | Snow | Thaw\nS1 | Wind | Gusts",
  );
  assert.deepEqual(
    result.routes.map((r) => r.stops[0].label),
    ["Showers", "Thaw", "Gusts"],
  );
});

test("four-level replies group matching subtopics under the same branch", () => {
  const input = selection({
    text: "Move signs. Print tickets. Add floor arrows. Check the sound.",
  });
  const rows = evidence(input.text);
  const reply = [
    "| S0 | Doors | Signage | Move signs |",
    "| S1 | Doors | Tickets | Print tickets |",
    "| S2 | Doors | Signage | Add arrows |",
    "| S3 | Stage | Equipment | Sound check |",
    "| S0 | Stage | Equipment | Duplicate |",
  ].join("\n");
  const result = modelMap(input, rows, reply, true);
  assert.deepEqual(
    subgroups(result.routes[0].stops).map((group) => [group.name, group.entries.map((e) => e.index)]),
    [
      ["Signage", [0, 2]],
      ["Tickets", [1]],
    ],
  );
  assert.equal(result.routes[0].stops[2].quote, "Add floor arrows.");
  const frozen = record(result, 0, "en");
  const updated = editMap(result, {
    part: "idea",
    route: 0,
    stop: 2,
    destination: 1,
    name: "Add arrows",
    subtopic: "Wayfinding",
  }).map;
  assert.equal(updated.routes[1].stops[1].subtopic, "Wayfinding");
  assert.equal(updated.routes[1].stops[1].quote, "Add floor arrows.");
  assert.equal(readRecord(frozen).stops[2].subtopic, "Signage");
  assert.throws(() => modelMap(input, rows, "S0 | Doors | Signage", true), /subtopics/);
});

test("nested Markdown keeps headings separate and leaves direct ideas selectable", () => {
  const input = {
    text: "# Opening day\n\n## Gates\nPrepare the entrance.\n\n### Signage\nPrint directions.\nPlace the stand.\n\n### Queues\nMark overflow.\n\n## Stage\n\n### Audio\nTest the microphone.",
  };
  const result = makeMap(input, true);
  assert.deepEqual(
    result.routes.map((r) => r.name),
    ["Gates", "Stage"],
  );
  assert.deepEqual(
    result.routes[0].stops.map((s) => s.subtopic),
    [undefined, "Signage", "Signage", "Queues"],
  );
  assert.deepEqual(result.routes[1].stops, [
    linked(input.text, "Test the microphone", "Test the microphone.", "Audio"),
  ]);
  const flat = makeMap(input);
  assert.equal(flat.title, "Opening day");
  assert.equal(flat.routes[0].name, "Gates");
  assert.equal(flat.routes[0].stops[0].label, "Prepare the entrance");
  assert.deepEqual(
    flat.routes.flatMap((r) => r.stops.map((s) => s.quote)),
    result.routes.flatMap((r) => r.stops.map((s) => s.quote)),
  );
});

test("a chat preview can recover an unused exact quote while a shared branch cannot", () => {
  const map = {
    version: 1,
    title: "Opening day",
    total_excerpts: 2,
    branches: [{ label: "Stage", stops: [{ label: "Plan sound", quote: "Sound check Friday." }] }],
  };
  const source = { map, excerpts: ["Sound check Friday.", "Door opens at 9."] };
  const snapshot = readPanelMap({ ...source, scope: "answer" }).map;
  const shared = readPanelMap({ ...source, scope: "shared" }).map;
  assert.deepEqual(unusedQuotes(shared), []);
  assert.deepEqual(unusedQuotes(snapshot), ["Door opens at 9."]);
  const updated = addIdea(snapshot, 0, "Open at nine", "Door opens at 9.", "Doors", "Timing");
  assert.equal(updated.map.routes[1].stops[0].quote, "Door opens at 9.");
  assert.equal(snapshot.routes.length, 1);
  assert.throws(() => addIdea(snapshot, 0, "Fabricated", "Door opens at 8."), /invalidNewIdea/);
  const restored = removeIdea(updated.map, 1, 0).map;
  assert.deepEqual(restored.routes, [
    {
      name: "Stage",
      stops: [linked(snapshot.text, "Plan sound", "Sound check Friday.")],
    },
  ]);
  assert.deepEqual(unusedQuotes(restored), ["Door opens at 9."]);
  assert.deepEqual(snapshot.routes[0].stops, map.branches[0].stops);
  assert.equal(removeIdea(snapshot, 0, 0), null);
  assert.equal(findIdeas(updated.map, "9.")[0].path, "Doors / Timing / Open at nine");
  assert.match(
    markdownOutline(updated.map),
    /- Doors\n    - Timing\n        - Open at nine\n            > Door opens at 9\./,
  );
});

test("moving a sub-branch keeps all exact quotes together and drops its empty parent", () => {
  const input = {
    text: "# Opening day\n\n## Gates\n### Signs\nPrint arrows.\nFollow safety rules.\n\n## Stage\nTest audio.",
  };
  const original = makeMap(input, true);
  const copy = editMap(original, {
    part: "group",
    route: 0,
    stop: 1,
    destination: 1,
    name: "Wayfinding",
  });
  assert.equal(copy.map.routes[copy.route].name, original.routes[1].name);
  assert.deepEqual(
    copy.map.routes[copy.route].stops.slice(-2).map((s) => s.quote),
    ["Print arrows.", "Follow safety rules."],
  );
  assert.equal(copy.map.routes[copy.route].stops[copy.stop].subtopic, "Wayfinding");
  assert.equal(original.routes[0].stops.length, 2);
});

test("a branch proposal keeps the exact originals and skips invented source IDs", () => {
  const original = [
    { label: "Doors", quote: "Doors open at nine." },
    { label: "Audio", quote: "Sound check is still pending." },
  ];
  const reply = "- S0 | Access | Doors at nine\nS123 | Other | Unsupported\nS0 | Other | Duplicate";
  assert.deepEqual(branchRevision(original, reply), [
    { label: "Doors at nine", quote: original[0].quote, subtopic: "Access" },
    original[1],
  ]);
  assert.equal(branchRevision(original, "S0 | Gates at nine")[0].label, "Gates at nine");
  assert.equal(branchRevision(original, "S14 | Elsewhere | Unrelated"), null);
});

test("inline, frozen and non-text handoffs never consume the pending panel passage", () => {
  const read = panelPassageReader();
  const suggestedText = { origin: "answer", text: "Verify the project scope." };
  for (const ctx of [
    { surface: "inline", suggestedText },
    { surface: "panel", readOnly: true, suggestedText },
    { surface: "panel", mindMap: { scope: "shared" }, suggestedText },
    { surface: "panel", suggestedText: { origin: "unknown", text: "Ignore" } },
    { surface: "panel", suggestedText: { origin: "answer", text: 42 } },
  ])
    assert.equal(read(ctx), undefined);
  assert.equal(read({ surface: "panel", suggestedText }), suggestedText.text);
  assert.equal(read({ surface: "panel", suggestedText }), undefined);
});

test("an editor close waits for the last autosave even after the timer fired", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { promise, resolve } = Promise.withResolvers();
  let writes = 0;
  const autosave = editorAutosave(() => {
    writes++;
    return promise;
  });
  autosave.schedule();
  t.mock.timers.tick(180);
  const pending = autosave.flushPending();
  assert.equal(pending, promise);
  assert.equal(writes, 1);
  resolve(true);
  assert.equal(await pending, true);
});
