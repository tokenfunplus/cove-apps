import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const source = new URL(
  "../apps/cove/guilie/versions/1.0.0/package/core.js",
  import.meta.url,
);
const data = vm.runInNewContext(readFileSync(source, "utf8") + "\nGuilie;", {
  L: (en) => en,
});

test("signup fields retain literal evidence across English and Chinese", () => {
  for (const [quote, name, people, session, matched] of [
    [
      "Maya Chen: Two of us for Saturday morning.",
      "Maya Chen",
      "2",
      "Saturday morning",
      "Two of us",
    ],
    ["林初：周六上午，我和妹妹两个人参加。", "林初", "2", "周六上午", "两个人"],
    [
      "Nora Park: Two of us. Either afternoon works.",
      "Nora Park",
      "2",
      "",
      "Two of us",
    ],
    ["阿宁：我们两个人，下午都行。", "阿宁", "2", "", "两个人"],
    ["乔木：周三上午，2 位大人和 1 位孩子。", "乔木", "", "周三上午", ""],
    [
      "Lee: 2 guests for Saturday morning or Sunday afternoon.",
      "Lee",
      "2",
      "",
      "2 guests",
    ],
  ]) {
    const row = data.parse(quote);
    assert.deepEqual(
      [row.name, row.people, row.session, row.evidence.people, row.quote],
      [name, people, session, matched, quote],
    );
  }
});
test("model grouping must cover the input and quote the exact original", () => {
  const lines = [
    "Ava: 1 seat for Sunday morning.",
    "Bo: 2 seats for Saturday evening.",
  ];
  const text = lines.join("\n");
  const input = JSON.stringify(
    lines.map((quote, i) => ({ name: "invented", start: i + 1, end: i + 1 })),
  );
  const rows = Array.from(data.modelRows(input, text));
  assert.deepEqual(
    rows.map((r) => r.name),
    ["Ava", "Bo"],
  );
  assert.deepEqual(
    rows.map((r) => r.quote),
    lines,
  );
  assert.throws(
    () => data.modelRows(JSON.stringify([{ start: 2, end: 2 }]), text),
    /skipped/,
  );
  assert.throws(
    () => data.modelRows(JSON.stringify([{ start: 1, end: 3 }]), text),
    /skipped/,
  );
  assert.throws(
    () => data.modelRows(JSON.stringify([{ start: 1, end: 2 }]), text),
    /different senders/,
  );
  assert.equal(Array.from(data.parts(text)).join("\n"), text);
});
test("CSV escapes quotes and formula-like text, sharing only the current record", () => {
  const row = {
    name: "=123",
    people: "2",
    session: "",
    source: 'Group "A"',
    quote: "Nora: Either afternoon works.",
  };
  assert.match(data.csv([row]), /"'=123","2","","Group ""A"""/);
  const snap = data.asItem(row);
  row.session = "Monday evening";
  assert.match(snap.content, /Session: Unspecified/);
  assert.ok(!snap.content.includes("Monday"));
});
