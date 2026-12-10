import assert from "node:assert/strict";
import test from "node:test";
import {
  evidence,
  makeMap,
  modelMap,
  readRecord,
  record,
  sample,
  selection,
} from "../apps/cove/branchline/versions/1.1.0/package/maps.js";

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
    { label: "Lichens", quote: "Lichens: The stones stay dry." },
  ]);
  assert.equal(map.url, input.url);
  assert.throws(() => selection({ text: "x", url: "data:text/html,test" }));
  assert.throws(() => selection({ text: "x".repeat(12001) }));
});

test("model labels can only refer to original evidence and repeated IDs are deduplicated", () => {
  const input = selection({ text: "Rivers flood. Trees grow. Birds nest." });
  const rows = evidence(input.text);
  const map = modelMap(
    input,
    rows,
    "Here is the map.\nTitle | Riversides\nWater | 0, 0, 99\nWildlife | Nesting sites\n  2",
  );
  assert.equal(map.title, "Riversides");
  assert.deepEqual(
    map.routes.map((r) => r.stops[0].quote),
    ["Rivers flood.", "Birds nest."],
  );
  assert.throws(() => modelMap(input, rows, "Fabricated | 30"));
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
    assert.ok(
      Buffer.byteLength(JSON.stringify(record(multilingual, i, "zh"))) <
        16 * 1024,
    );
    for (const point of multilingual.routes[i].stops)
      assert.ok(multilingual.text.includes(point.quote));
  }
});
