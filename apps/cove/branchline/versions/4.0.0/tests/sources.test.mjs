import assert from "node:assert/strict";
import test from "node:test";
import {
  makeMap,
  sample,
  editMap,
  evidence,
  groupingPrompt,
  modelMap,
  readPanelMap,
  record,
  readRecord,
} from "../package/maps.js";
import { addIdea, branchRevision, findIdeas, markdownOutline, removeIdea } from "../package/library.js";
import {
  addExcerpts,
  excerpts,
  mergeMaps,
  mergePlan,
  moveNode,
  normalizeMap,
  readHandoff,
  shareItems,
  sharePages,
  unusedExcerpts,
} from "../package/sources.js";

const lines = (n, get) => Array.from({ length: n }, (_, i) => get(i + 1)).join("\n");
const points = (map) => map.routes.flatMap((branch) => branch.stops);
const mapped = (map) => points(map).map((stop) => stop.excerptId);
const verify = (map) => {
  const rows = new Map(excerpts(map).map((row) => [row.id, row]));
  const sources = new Map(map.sources.map((source) => [source.id, source.text]));
  assert.equal(new Set(mapped(map)).size, points(map).length);
  for (const item of points(map)) {
    const row = rows.get(item.excerptId);
    assert.ok(row, item.label);
    assert.equal(item.sourceId, row.sourceId);
    assert.equal(item.quote, row.quote);
    assert.equal(sources.get(item.sourceId).slice(row.start, row.end), item.quote);
  }
  assert.equal(rows.size, points(map).length + unusedExcerpts(map).length);
};

test("numbered Chinese notes stay intact and quantities survive in labels", () => {
  const text = "## Tasks\n" + lines(8, (i) => i + ". \u9884\u7b97" + i + "\u672a\u5b9a\u3002");
  const map = makeMap({ text });
  assert.equal(points(map).length, 8);
  assert.equal(map.routes.length, 1);
  assert.deepEqual(
    points(map).map((x) => x.quote),
    text.split("\n").slice(1),
  );
  assert.equal(points(map)[0].label, "\u9884\u7b971\u672a\u5b9a");
  const facts = makeMap({
    text: "## Notes\n2027 launch.\n20% reserve.\n1.25 hours.\nA: Review changes.\nA: Approve funding.",
  });
  assert.deepEqual(
    points(facts).map((x) => x.label),
    ["2027 launch", "20% reserve", "1.25 hours", "A: Review changes", "A: Approve funding"],
  );
  verify(map);
  verify(facts);
});

test("nested and flat maps preserve positions with CRLF, Unicode and repeated text", () => {
  const text =
    "# Book fair\r\n\r\n## Stage\r\n### Audio\r\n  \u{1F3B6} Rehearsal. \r\nListen.\r\nListen.\r\n## Doors\r\nListen.";
  for (const nested of [true, false]) {
    const map = makeMap({ text }, nested);
    assert.equal(map.evidenceCount, 4);
    assert.equal(points(map).length, 4);
    assert.equal(points(map)[0].quote, "\u{1F3B6} Rehearsal.");
    if (nested) {
      assert.equal(map.routes[0].name, "Stage");
      assert.equal(points(map)[0].subtopic, "Audio");
    }
    verify(map);
    verify(normalizeMap(JSON.parse(JSON.stringify(map))));
  }
  for (const lang of ["en", "zh"]) verify(normalizeMap(sample(lang)));
});

test("12 source rows with a repeated sentence can be recovered independently, then moved", () => {
  const map = makeMap({ text: "## Gate\n" + lines(12, () => "Check the site.") });
  assert.equal(map.evidenceCount, 12);
  assert.equal(points(map).length, 8);
  const gaps = unusedExcerpts(map);
  assert.equal(gaps.length, 4);
  const restored = addExcerpts(
    map,
    gaps.map((g) => g.id),
    "auto",
  );
  assert.deepEqual(
    mapped(restored.map),
    excerpts(map).map((row) => row.id),
  );
  assert.equal(restored.map.routes[restored.route].stops[restored.stop].excerptId, gaps[0].id);
  assert.throws(() => addExcerpts(restored.map, [gaps[0].id], 0), /invalidNewIdea/);
  const split = addIdea(map, 0, "Review request", gaps[3].quote, "New branch", "", gaps[3].id);
  assert.equal(split.map.routes[1].stops[0].excerptId, gaps[3].id);
  const moved = moveNode(split.map, {
    part: "idea",
    route: 1,
    destination: 0,
    before: 0,
    subtopic: "Review",
  });
  assert.equal(moved.map.routes.length, 1);
  assert.equal(points(moved.map)[0].subtopic, "Review");
  assert.equal(points(moved.map)[0].excerptId, gaps[3].id);
  assert.equal(unusedExcerpts(removeIdea(moved.map, 0, 0).map).length, 4);
  assert.equal(points(map).length, 8);
  verify(moved.map);
  verify(restored.map);
});

test("model sampling and qualification clipping do not change coverage or exact evidence", () => {
  const text = "## Budget\n" + lines(63, (i) => "Proposal " + i + " needs approval.");
  const rows = evidence(text);
  assert.equal(rows.length, 48);
  const reply = rows
    .map((_, i) => "S" + i + " | Part " + Math.floor(i / 8) + " | Decision " + i)
    .join("\n");
  const map = modelMap({ text }, rows, reply);
  assert.equal(map.evidenceCount, 63);
  assert.equal(unusedExcerpts(map).length, 15);
  verify(map);
  const long = "\u7ed9".repeat(700) + "\u4f46\u5c1a\u672a\u83b7\u6279\u3002";
  const finish = long.slice(-6);
  assert.ok(groupingPrompt(evidence(long)).includes(finish));
  for (const result of [
    makeMap({ text: long }),
    modelMap({ text: long }, evidence(long), "S0 | Budget | Pending"),
  ]) {
    assert.equal(points(result)[0].quote, long);
    assert.equal(findIdeas(result, finish).length, 1);
    assert.ok(markdownOutline(result).includes(long));
    assert.equal(unusedExcerpts(result).length, 0);
    verify(result);
  }
});

test("legacy maps regain unique clipped quotations while shared excerpts never expand", () => {
  const text = "x".repeat(240) + " still awaiting approval.";
  const stop = { label: "Draft", quote: text.slice(0, 240) };
  const old = { title: "A", text, url: "", routes: [{ name: "Cost", stops: [stop] }] };
  assert.equal(points(normalizeMap(old))[0].quote, text);
  const limited = normalizeMap({ ...old, sourceExcerpts: [stop.quote], sourceLimited: true });
  assert.equal(limited.text, stop.quote);
  assert.equal(points(limited)[0].quote, stop.quote);
  verify(limited);
  const panel = readPanelMap({
    scope: "shared",
    map: { version: 1, title: "A", branches: [{ label: "Cost", stops: [stop] }] },
    excerpts: [text],
  });
  assert.equal(normalizeMap(panel.map).text, stop.quote);
});

test("merge keeps hand edits, supplemental material and URL attribution, even with identical sentences", () => {
  const first = makeMap({
    title: "Agenda",
    url: "https://example.net/agenda",
    text: "## Doors\nStart early.\n## Press\nNotify staff.",
  });
  const changed = editMap(first, {
    part: "idea",
    route: 0,
    stop: 0,
    destination: 0,
    name: "Edited opening",
    subtopic: "Access",
  }).map;
  const second = makeMap({
    title: "Update",
    url: "https://example.org/update",
    text: "## Doors\nStart early.\n## Tickets\n" + lines(12, (i) => "Seat " + i + " available."),
  });
  assert.deepEqual(mergePlan(changed, second), [0, -1]);
  const result = mergeMaps(changed, second);
  assert.equal(result.route, 0);
  assert.equal(result.stop, 1);
  assert.equal(result.map.sources.length, 2);
  assert.equal(points(result.map)[0].label, "Edited opening");
  assert.equal(points(result.map)[0].subtopic, "Access");
  assert.equal(points(result.map)[1].sourceId, result.map.sources[1].id);
  assert.equal(unusedExcerpts(result.map).length, 4);
  assert.equal(findIdeas(result.map, "example.org").length, 9);
  const outline = markdownOutline(result.map);
  assert.match(outline, /Source 2/);
  assert.ok(outline.includes(first.url) && outline.includes(second.url));
  const revised = branchRevision(
    result.map.routes[0].stops,
    "S1 | - | Opening changed\nS0 | - | Planning",
  );
  assert.equal(revised[0].sourceId, result.map.sources[1].id);
  assert.equal(revised[1].subtopic, undefined);
  assert.throws(() => mergeMaps(changed, second, [5, -1]), /invalidDestination/);
  assert.equal(changed.routes.length, 2);
  verify(result.map);
  verify(normalizeMap(JSON.parse(JSON.stringify(result.map))));
});

test("dragging a branch, idea or group uses original insertion indices and retains the selected quote", () => {
  const map = makeMap(
    {
      text: "## Access\n### Staff\nIssue keys.\nObtain badges.\n### Public\nQueue here.\n## Security\nCheck access.",
    },
    true,
  );
  const reorder = moveNode(map, { part: "idea", route: 0, stop: 0, destination: 0, before: 2 });
  assert.equal(reorder.stop, 1);
  assert.equal(points(reorder.map)[1].quote, "Issue keys.");
  const group = moveNode(map, { part: "group", route: 0, stop: 1, destination: 1, before: 0 });
  assert.equal(group.stop, 1);
  assert.equal(group.map.routes[1].stops[1].quote, "Obtain badges.");
  assert.equal(group.map.routes[1].stops[1].subtopic, "Staff");
  const branch = moveNode(group.map, { part: "branch", route: 1, destination: 0 });
  assert.equal(branch.map.routes[0].name, "Security");
  const clear = moveNode(branch.map, { part: "idea", route: 0, stop: 1, destination: 0, subtopic: "" });
  assert.equal(clear.map.routes[0].stops.at(-1).subtopic, undefined);
  assert.throws(
    () => moveNode(map, { part: "idea", route: 0, destination: 0, before: -1 }),
    /invalidDestination/,
  );
  verify(clear.map);
});

test("host handoff opens the reviewed branch only, with no unselected URLs or private fields", () => {
  const first = makeMap({
    title: "Meeting",
    text: "## Doors\nOpen at eight.\n## Private\nUnshared note.",
    url: "https://example.org/public",
  });
  const extra = makeMap({
    title: "Secret",
    text: "## Secret\nDo not share.",
    url: "https://example.com/private",
  });
  const merged = mergeMaps(first, extra).map;
  merged.routes[0].stops[0].notes = "Hidden comment";
  const items = shareItems(merged, "en", [0]);
  assert.doesNotMatch(JSON.stringify(items), /Hidden comment|private|Secret|Unshared note|Do not share/);
  const frozen = readHandoff({ id: 42, snapshot: { items } });
  assert.equal(frozen.kind, "sharedSnapshot");
  assert.equal(frozen.map.text, "Open at eight.");
  assert.equal(frozen.map.sources[0].url, first.url);
  assert.equal(frozen.map.routes.length, 1);
  assert.equal(unusedExcerpts(frozen.map).length, 0);
  assert.equal(readHandoff({ snapshot: { items: [{ content: "bad" }] } }), null);
  assert.equal(readHandoff({ snapshot: { items: [] } }), null);
  const old = {
    label: "Entry",
    content: JSON.stringify({
      title: "Event",
      route: "Entry",
      stops: [{ label: "West", quote: "West door." }],
    }),
  };
  assert.equal(readHandoff({ snapshot: { items: [old] } }).map.text, "West door.");
  verify(frozen.map);
});

test("large local branches stay editable and each reviewed part fits independently", () => {
  const text = "## Costs\n" + lines(40, (i) => i + ". " + "\u7c73".repeat(180) + "\u3002");
  const map = makeMap({ text });
  const complete = addExcerpts(
    map,
    unusedExcerpts(map).map((row) => row.id),
    0,
  ).map;
  const renamed = editMap(complete, {
    part: "branch",
    route: 0,
    stop: 0,
    destination: 0,
    name: "Renamed",
  }).map;
  assert.equal(points(renamed).length, 40);
  assert.ok(Buffer.byteLength(JSON.stringify(record(renamed, 0, "en"))) > 16384);
  const items = shareItems(renamed, "en");
  assert.ok(items.length > 1);
  for (const item of items) assert.ok(Buffer.byteLength(JSON.stringify({ items: [item] })) < 16384);
  assert.deepEqual(
    items.flatMap((item) => readRecord(item).stops.map((s) => s.quote)),
    points(renamed).map((s) => s.quote),
  );
  verify(renamed);
});

test("single enormous quotes are split into marked exact fragments and paged", () => {
  const text = "<>&".repeat(3900) + "\u{1F4A1}";
  const map = makeMap({ title: "Raw text", text });
  const pages = sharePages(map, "en");
  assert.ok(pages.length > 1);
  const bytes = (items) => Buffer.byteLength(JSON.stringify({ items }).replace(/[<>&]/g, "\\u0000"));
  for (const page of pages) {
    assert.ok(bytes(page) <= 65536);
    for (const item of page) {
      assert.ok(bytes([item]) <= 16384);
      assert.match(readRecord(item).stops[0].label, /excerpt/);
    }
  }
  assert.equal(
    pages
      .flat()
      .map((item) => readRecord(item).stops[0].quote)
      .join(""),
    text,
  );
});

test("upgrading a legacy split list recovers exact rows and keeps handwritten labels", () => {
  const text = "# Title\n## Tasks\n1. Set up chairs.\n2. Review budget.\n3. Check access.";
  const before = {
    title: "Title",
    text,
    routes: [
      {
        name: "Tasks",
        stops: [
          { label: "Meeting title", quote: "Title" },
          { label: "1.", quote: "1." },
          { label: "Editorial label", quote: "2." },
          { label: "Access", quote: "Check access." },
        ],
      },
    ],
  };
  const result = normalizeMap(before);
  assert.deepEqual(
    points(result).map((s) => s.label),
    ["Meeting title", "Set up chairs", "Editorial label", "Access"],
  );
  assert.deepEqual(
    points(result).map((s) => s.quote),
    ["Title", "1. Set up chairs.", "2. Review budget.", "3. Check access."],
  );
  assert.equal(before.routes[0].stops[1].quote, "1.");
  verify(result);
  verify(normalizeMap(JSON.parse(JSON.stringify(result))));
});

test("sharing legacy unlinked items never requires fetching the source or leaking other text", () => {
  const map = makeMap({
    text: "## Notes\nOpen at nine.\n## Private\nDo not include this.",
    url: "https://example.org/notes",
  });
  map.routes[0].stops.push({ label: "Archive", quote: "Older quote." });
  const selection = shareItems(map, "en", [0]);
  const restored = readHandoff({ snapshot: { items: selection } }).map;
  assert.equal(points(restored)[1].quote, "Older quote.");
  assert.equal(restored.sources[0].url, map.url);
  assert.doesNotMatch(JSON.stringify(restored), /Do not include/);
  verify(restored);
  const shared = readPanelMap({
    scope: "shared",
    map: {
      version: 1,
      title: "Shared",
      branches: [
        {
          label: "Repeated",
          stops: [
            { label: "First", quote: "Repeat." },
            { label: "Second", quote: "Repeat." },
          ],
        },
      ],
    },
  });
  verify(normalizeMap(shared.map));
});

test("obsolete adjacent automatic number and body nodes are consolidated only before manual edits", () => {
  const original = {
    title: "Notes",
    text: "## Tasks\n1. Review.\n2. Review.",
    routes: [
      {
        name: "Tasks",
        stops: [
          { label: "1.", quote: "1." },
          { label: "Review", quote: "Review." },
          { label: "2.", quote: "2." },
          { label: "Review", quote: "Review." },
        ],
      },
    ],
  };
  const repaired = normalizeMap(original);
  assert.deepEqual(
    points(repaired).map((stop) => stop.quote),
    ["1. Review.", "2. Review."],
  );
  verify(repaired);
  assert.equal(points(normalizeMap({ ...original, customized: true })).length, 4);
});
