import test from "node:test";
import assert from "node:assert/strict";
import {
  compare,
  highlights,
  merged,
  candidates,
  parseItem,
  excerpt,
  bytes,
} from "../apps/cove/diff/versions/0.3.6/package/engine.js";

test("Restore independent edits, insertions and removals without losing final line breaks", () => {
  const d = compare("a\r\nb\r\nc\r\nd\r\ne", "a\nB\nc\ne\n");
  assert.deepEqual(
    d.changes.map((c) => [c.i, c.j, c.left, c.right]),
    [
      [1, 1, ["b"], ["B"]],
      [3, 3, ["d"], []],
      [5, 4, [], [""]],
    ],
  );
  assert.equal(merged(d, new Set([0, 2])), "a\nb\nc\ne");
  assert.equal(merged(d, new Set([1])), "a\nB\nc\nd\ne\n");
  assert.equal(compare("", "").changes.length, 0);
  assert.equal(compare("", "x").removed, 0);
  assert.equal(compare("x", "").added, 0);
  assert.equal(compare("x\ny\n", "x\r\ny\r\n").changes.length, 0);
});
test("Both endpoints round-trip across duplicate lines, empty lines and long documents", () => {
  let seed = 831;
  function next(n) {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  }
  const make = () =>
    Array.from(
      { length: next(45) },
      () => ["", " ", "a", "b", "\u82f1\u6587", "1", "z"][next(7)],
    ).join("\n");
  function check(a, b) {
    const d = compare(a, b);
    assert.equal(merged(d, new Set()), b);
    assert.equal(merged(d, new Set(d.changes.map((c) => c.id))), a);
  }
  for (let i = 0; i < 500; i++) check(make(), make());
  const a = Array.from({ length: 12000 }, (_, i) => "line " + i);
  check(a.join("\n"), a.map((l, i) => (i % 5 ? l : "change")).join("\n"));
  check("abc\n".repeat(9000), "bbb\n".repeat(12100));
  assert.throws(() => compare("a\n".repeat(31000), "x"), /lines/);
  assert.throws(() => compare("a".repeat(1048577), "x"), /size/);
});
test("Formatting JSON ignores key order without rounding numbers, folding strings or reordering arrays", () => {
  const a = '{"a":[1,2],"z":1000000000000000001,"str":"a   b"}';
  const b = '{"str":"a   b", "z":1000000000000000001,"a": [1, 2]}';
  assert.equal(compare(a, b, { json: true }).changes.length, 0);
  for (const s of [
    b.replace("001,", "002,"),
    b.replace("1, 2", "2, 1"),
    b.replace("a   b", "A b"),
  ])
    assert(
      compare(a, s, { json: true, space: true, fold: true }).changes.length,
    );
  for (const invalid of ['{"a":3,"a":9}', '{"a":', "[false,]"])
    assert.throws(() => compare(a, invalid, { json: true }), /json1/);
  assert.equal(
    compare(" AbC    d", "abc d ", { fold: true, space: true }).changes.length,
    0,
  );
});
test("Marked fragments preserve CJK, emoji and punctuation", () => {
  const a = "one \u5047\u671f 3 \ud83c\udf0d...",
    b = "one \u5047\u65e5 4 \ud83c\udf0d...";
  const [left, right] = highlights(a, b);
  for (const [v, text] of [
    [left, a],
    [right, b],
  ])
    assert.equal(v.map(([s]) => s).join(""), text);
  assert.deepEqual(
    left.filter((x) => x[1]).map((x) => x[0]),
    ["\u671f", "3"],
  );
});
test("Saved items are complete, bounded and independent of later edits", () => {
  const left = ["- row", "", "+ fake"],
    right = ["<b>untrusted</b>", "next"];
  const c = { left, right, id: 1 };
  const describe = (c) => ({ label: String(c.id), detail: "L2" });
  const frozen = candidates([c, { ...c, id: 2 }], 1, describe);
  assert.equal(frozen.items[0].label, "2");
  assert.deepEqual(parseItem(frozen.items[0]), {
    left,
    right,
    label: "2",
    detail: "L2",
  });
  const old = excerpt(c);
  c.left[0] = "other";
  assert.equal(frozen.items[1].content, old);
  assert.equal(parseItem({ label: "bad", content: "+ a\n- b" }), null);
  const many = Array.from({ length: 250 }, () => ({
    ...c,
    left: ["abc".repeat(1350)],
  }));
  assert(bytes(JSON.stringify(candidates(many, 0, describe))) < 65536);
  assert.equal(candidates(Array(202).fill(c), 0, describe).items.length, 100);
  assert.throws(
    () => candidates([{ ...c, right: ["\u82f1".repeat(9000)] }], 0, describe),
    /large/,
  );
});

import {
  prepare,
  decide,
  checkpoint,
  undo,
  transfer,
  output,
  status,
  remaining,
} from "../apps/cove/diff/versions/0.3.6/package/review.js";
import {
  insight,
  brief,
  recordSummary,
  short,
  subject,
} from "../apps/cove/diff/versions/0.3.6/package/insights.js";
import { detect } from "../apps/cove/diff/versions/0.3.6/package/formats.js";
const doc = (a, b, options = {}) => ({
  texts: [a, b],
  options,
  names: ["v1", "v2"],
});
test("Repeated interiors remain unchanged without unique anchors", () => {
  const a = "x\n" + "same\n".repeat(1000) + "y",
    b = "z\n" + "same\n".repeat(1000) + "w";
  const d = compare(a, b);
  assert.equal(d.changes.length, 2);
  assert.equal(d.removed, 2);
  assert.equal(d.added, 2);
});
test("Review adjacent lines independently and restore old block selections", () => {
  const input = doc("one\ntwo\nthree", "A\nB\nthree");
  const v = prepare(input);
  assert.equal(v.diff.changes.length, 2);
  checkpoint(v);
  decide(v, 0, { pick: "old", note: "v1", flag: true });
  assert.equal(output(v), "one\nB\nthree");
  checkpoint(v);
  decide(v, 1, { pick: "both" });
  assert.equal(output(v), "one\ntwo\nB\nthree");
  assert.equal(remaining(v), 0);
  undo(v);
  assert.equal(remaining(v), 1);
  undo(v, true);
  assert.equal(remaining(v), 0);
  assert.equal(output(prepare({ ...input, selected: [0] })), input.texts[0]);
  const next = prepare(doc("header\none\ntwo\nthree", "header\nA\nC\nthree"));
  transfer(v, next);
  assert.equal(status(next, 0).note, "v1");
  assert(!status(next, 1).pick);
  checkpoint(next);
  decide(next, 1, { pick: "custom", text: "x\ny" });
  assert.equal(output(next), "header\none\nx\ny\nthree");
  checkpoint(next);
  next.manual = "custom";
  undo(next);
  assert.equal(output(next), "header\none\nx\ny\nthree");
});
test("A single decision covers both ends of a move", () => {
  const input = doc(
    "old\nmove\nhere\nstay\nstay2\nstay3",
    "old\nstay\nstay2\nstay3\nmove\nhere",
  );
  const v = prepare(input);
  assert.equal(v.diff.changes[0].link, 1);
  decide(v, 1, { pick: "old" });
  assert.equal(output(v), input.texts[0]);
  decide(v, 0, { pick: "new" });
  assert.equal(output(v), input.texts[1]);
  assert.throws(() => decide(v, 1, { pick: "both" }), /move/);
});
test("Numeric insights avoid rounding identifiers or guessing ambiguous edits", () => {
  const diff = (a, b) => ({ left: [a], right: [b] });
  for (const [x, y, delta] of [
    ["$29", "$39", "+34.5%"],
    ["May 12", "May 19", "+7 days"],
    ["14 days", "30 days", "+16 days"],
    ["52%", "50%", "-2 pp"],
    ["2024-02-28", "2024-03-01", "+2 days"],
    ["5 \u6708 12 \u65e5", "5 \u6708 19 \u65e5", "+7 days"],
  ]) {
    assert.equal(insight(diff(x, y))?.delta, delta);
  }
  assert.equal(subject(diff("A 14-day trial", "A 30-day trial")), "Trial");
  for (const pair of [
    ["$29", "\u00a539"],
    ["3 cats", "2 dogs"],
    ["id3", "id5"],
    ["1.4.3", "1.4.4"],
    ["May 12", "June 31"],
    ["2 and 3", "4 and 5"],
  ])
    assert.equal(insight(diff(...pair)), undefined);
});
test("Preview values preserve JSON precision, align CSV keys, and treat code as text", () => {
  const j = detect(
    doc(
      '{"a":{"t":[1000000000000000001]}}',
      '{"a":{"t":[1000000000000000002]}}',
    ),
  );
  assert.deepEqual(j.rows, [
    ["$.a.t[0]", "1000000000000000001", "1000000000000000002"],
  ]);
  const table = detect(
    doc(
      'id,note,price\nx,"a,b",2\ny,"a\nb",3',
      'id,price,note\ny,3,"a\nb"\nx,5,"a,b"',
    ),
  );
  assert.deepEqual(table.rows, [["x", "price", "2", "5"]]);
  assert.equal(detect(doc("id,v\nx,2\nx,3", "id,v\nx,3")), null);
  assert.equal(detect(doc("const a=1", "const a=2")).kind, "code");
  assert.deepEqual(
    detect(doc("Role: r\nRules: a", "Rules: b\nRole: r", { purpose: "prompt" }))
      .rows,
    [["Rules", "a", "b"]],
  );
});
test("Active choice never touches unchanged context in the result", () => {
  const v = prepare(doc("prefix\nbefore\nsuffix", "prefix\nafter\nsuffix"));
  decide(v, 0, { pick: "both" });
  assert.equal(output(v), "prefix\nbefore\nafter\nsuffix");
  decide(v, 0, { pick: "custom", text: "only here" });
  assert.equal(output(v), "prefix\nonly here\nsuffix");
});

import {
  switchRules,
  bulk,
  pin,
  result,
  snapshot,
  draftPatch,
} from "../apps/cove/diff/versions/0.3.6/package/review.js";
import { inspect } from "../apps/cove/diff/versions/0.3.6/package/checks.js";
test("Review state survives hidden rows, rule changes, restoration and a serialized round trip", () => {
  let v = prepare(doc("abc\ndue=1", "ABC\ndue=2"));
  decide(v, 0, {
    pick: "custom",
    text: "Hand-edited title",
    note: "local",
    flag: true,
  });
  const expected = output(v);
  v = switchRules(v, { fold: true });
  assert.equal(v.diff.changes.length, 1);
  const disk = JSON.parse(
    JSON.stringify({
      ...v.doc,
      schema: 4,
      review: snapshot(v),
      profiles: v.profiles,
      points: v.points,
    }),
  );
  v = switchRules(prepare(disk), {});
  assert.equal(output(v), expected);
  assert.equal(status(v, 0).note, "local");
  pin(v);
  checkpoint(v);
  bulk(v, [0, 1], "new", true);
  const saved = v.points[0];
  v = switchRules(v, saved.options, saved.state);
  assert.equal(output(v), expected);
  assert.equal(v.points[0].reason, "restore");
});
test("A reused value in a different section is not a reviewed edit", () => {
  const a = prepare(doc("January\nlimit: 5", "January\nlimit: 10")),
    b = prepare(doc("February\nlimit: 5", "February\nlimit: 10"));
  decide(a, 0, { pick: "old", note: "January only" });
  transfer(a, b);
  assert.equal(remaining(b), 1);
  assert.deepEqual(status(b), {});
});
test("Restoring an endpoint includes ignored whitespace and casing", () => {
  const input = doc(
    "UserID\nif active:\n    save()\nfee=10\n",
    "userid\nif active:\nsave()\nfee=12\n",
    { fold: true, space: true },
  );
  const v = prepare(input);
  assert.equal(v.diff.changes.length, 1);
  for (const [side, pick] of ["old", "new"].entries()) {
    checkpoint(v);
    bulk(v, [0], pick, true);
    assert.equal(output(v), input.texts[side]);
  }
  undo(v);
  assert.equal(output(v), input.texts[0]);
});
test("Table choices use keys and preserve multiline CSV, quoting and order", () => {
  const input = doc(
    'id,name\n1,A\n2,"B\n""B"""\n',
    "id,name\n2,Beta\n1,Alpha\n",
  );
  const v = prepare(input);
  assert.equal(v.diff.changes.length, 2);
  assert.equal(output(v), input.texts[1]);
  assert.equal(v.diff.changes[0].key, "1");
  decide(v, 0, { pick: "old" });
  assert.equal(output(v), "id,name\n2,Beta\n1,A\n");
  assert.equal(inspect(v).issue, "");
  bulk(v, [0, 1], "old", true);
  assert.equal(output(v), input.texts[0]);
  v.manual = "id,name\n1,A\n1,Alpha";
  assert.equal(inspect(v).issue, "table");
  v.manual = "id,name\n1,A";
  assert.equal(inspect(v).issue, "missing");
});
test("Invalid JSON never gets a silent structured export", () => {
  const v = prepare(doc('{\n "id": 1\n}', '{\n "id": 2,\n "price": 3\n}'));
  assert.equal(inspect(v).issue, "");
  decide(v, 0, { pick: "old" });
  assert.equal(inspect(v).issue, "json");
  v.manual = '{"x":1,"x":2}';
  assert.equal(inspect(v).issue, "json");
  v.manual = '{"x":1}';
  assert.equal(inspect(v).issue, "");
});
test("Deltas handle sign, grouping and leap days, and skip partial fractions", () => {
  for (const [x, y, want] of [
    ["Feb 28, 2024", "Mar 1, 2024", "+2 days"],
    ["2024\u5e742\u670828\u65e5", "2024\u5e743\u67081\u65e5", "+2 days"],
    ["-$20", "-$40", "\u2212$20"],
    ["$1,000", "$1,200", "+20%"],
    ["1/3", "1/4", undefined],
  ]) {
    assert.equal(insight({ left: [x], right: [y] })?.delta, want);
  }
});
test("A displaced anchor does not override the long repeated interior", () => {
  const a = "x\n" + "line\n".repeat(1000) + "old",
    b = "header\n" + "line\n".repeat(1000) + "x\nx";
  const d = compare(a, b);
  assert.equal(d.removed, 2);
  assert.equal(d.added, 3);
  const old = compare(a, b, {}, 2);
  const v = prepare({
    ...doc(a, b),
    review: { active: 0, decisions: { 0: { pick: "old" } } },
  });
  assert.equal(output(v), merged(old, new Set([0])));
});
test("Large repetitive inputs keep every byte and every common block matches", () => {
  let seed = 21819;
  for (let round = 0; round < 40; round++) {
    const next = () => (seed = (seed * 16807) % 2147483647);
    const left = Array.from({ length: 1200 }, () => String(next() % 4)),
      right = [...left];
    for (let n = 0; n < 15; n++)
      right.splice(next() % right.length, next() % 3, "edit");
    left[0] = "head";
    left[1199] = "tail";
    const d = compare(left.join("\n"), right.join("\n"));
    assert(d.removed < 44);
    for (const c of d.blocks)
      if (c.id === undefined) assert.deepEqual(c.left, c.right);
    assert.equal(d.blocks.flatMap((c) => c.left).join("\n"), left.join("\n"));
    assert.equal(d.blocks.flatMap((c) => c.right).join("\n"), right.join("\n"));
  }
});
test("Bulk changes stay in scope and a replacement has an exact target range", () => {
  const v = prepare(doc("a\nb\nc", "A\nB\nC"));
  decide(v, 0, { pick: "custom", text: "first\nline" });
  bulk(v, [2], "old", false);
  assert.equal(output(v), "first\nline\nB\nc");
  v.active = 2;
  const { text, start, end } = result(v);
  assert.equal(text.slice(start, end), "c");
});
test("Assignments stay aligned across an inserted field", () => {
  const v = prepare(doc("price=10\ntax=2", "intro=1\nprice=20\ntax=4"));
  decide(v, 1, { pick: "old" });
  assert.equal(output(v), "intro=1\nprice=10\ntax=4");
});

test("A single moved edit in two identical templates never inherits the other month's decision", () => {
  const input = [
    "## January",
    "Plan: Basic",
    "Limit: 5",
    "Team: Product",
    "",
    "## February",
    "Plan: Basic",
    "Limit: 5",
    "Team: Product",
  ].join("\n");
  const before = prepare(doc(input, input.replace("Limit: 5", "Limit: 10")));
  const revision = input.replace(/5(?=\nTeam: Product$)/, "10");
  const after = prepare(doc(input, revision));
  decide(before, 0, { pick: "old", flag: true, note: "January only" });
  transfer(before, after);
  assert.deepEqual(status(after), {});
  assert.equal(output(after), revision);
  const from = prepare(doc("## First\nField\n5", "## First\nField\n10"));
  const to = prepare(doc("## Second\nField\n5", "## Second\nField\n10"));
  decide(from, 0, { pick: "old" });
  transfer(from, to);
  assert.deepEqual(status(to), {});
});
test("Table decisions require the same column names and key", () => {
  const table = (header) => prepare(doc(header + "\n1,5", header + "\n1,10"));
  const old = table("id,price"),
    next = table("id,seats");
  decide(old, 0, { pick: "old", note: "Keep price" });
  transfer(old, next);
  assert.deepEqual(status(next), {});
  assert.equal(inspect(next).text, "id,seats\n1,10");
  const same = prepare(doc("id,price\n1,5\n2,8", "id,price\n2,8\n1,10"));
  transfer(old, same);
  assert.equal(status(same).note, "Keep price");
});
test("Commas in code do not turn moves into a zero-change CSV", () => {
  const a = "init(app, config);\ncharge(card, amount);\nship(order, address);";
  const b = "init(app, config);\nship(order, address);\ncharge(card, amount);";
  const v = prepare(doc(a, b));
  assert.equal(v.preview.kind, "code");
  assert.equal(v.diff.changes.length, 2);
  assert.equal(v.diff.changes[0].link, 1);
  assert.equal(inspect(v).ext, "txt");
  const prose = prepare(
    doc(
      "Hello, people\nNext, charge\nThen, ship",
      "Hello, people\nThen, ship\nNext, charge",
    ),
  );
  assert.equal(prose.diff.changes.length, 2);
  const file = prepare({
    ...doc("id,name\n1,old", "id,name\n1,new"),
    names: ["a.js", "b.js"],
  });
  assert.equal(file.preview.kind, "code");
});
test("Explicit table mode handles nonstandard keys and rejects incompatible data", () => {
  const input = doc("zone,count\nz,1\na,2", "zone,count\na,3\nz,1");
  const v = prepare(input);
  assert(!v.diff.table);
  const selected = switchRules(v, { tableMode: "keyed" });
  assert.equal(selected.diff.changes[0].key, "a");
  assert.equal(inspect(selected).ext, "csv");
  assert(!switchRules(selected, { tableMode: "lines" }).diff.table);
  assert.throws(
    () => prepare(doc("id,v\n1,1\n1,2", "id,v\n1,2", { tableMode: "keyed" })),
    /table/,
  );
});
test("Switching from key order to prompts or lines isolates decisions and still checks the resulting keys", () => {
  const input = doc("id,plan\n1,Basic\n2,Trial", "id,plan\n2,Pro\n1,Team");
  for (const options of [{ purpose: "prompt" }, { tableMode: "lines" }]) {
    const v = prepare(input);
    decide(v, 0, { pick: "old", note: "Only ID 1" });
    const alternate = switchRules(v, options);
    assert.equal(output(alternate), input.texts[1]);
    assert.deepEqual(status(alternate), {});
    decide(alternate, 0, { pick: "old" });
    assert.equal(inspect(alternate).issue, "table");
    const restored = switchRules(alternate, {});
    assert.equal(status(restored).note, "Only ID 1");
    assert.equal(output(restored), "id,plan\n2,Pro\n1,Basic");
  }
});
test("Keyed comparisons normalize non-key values only and restore exact endpoints", () => {
  for (const sep of [",", "\t"]) {
    const source = ["id,name", "A,ALPHA  beta", "B,Same", "c,Value"]
      .join("\n")
      .replaceAll(",", sep);
    const revised = ["id,name", "A,alpha beta", "B,Other", "C,Value"]
      .join("\n")
      .replaceAll(",", sep);
    const v = prepare(doc(source, revised, { space: true, fold: true }));
    assert.deepEqual(
      v.diff.changes.map((c) => c.key),
      ["B", "c", "C"],
    );
    assert(!v.preview.rows.some((row) => row[0] === "A"));
    assert.equal(output(v), revised);
    bulk(v, [0, 1, 2], "old", true);
    assert.equal(output(v), source);
  }
});
test("A 0.3.0 case-only row disappearing cannot move its pick onto the next record", () => {
  const input = doc("id,v\n1,A\n2,B", "id,v\n1,a\n2,C", { fold: true });
  const first = {
    active: 0,
    decisions: { 0: { pick: "old", note: "First only" } },
    baseline: "new",
  };
  const v = prepare({
    ...input,
    schema: 3,
    review: first,
    points: [{ options: input.options, state: first }],
    profiles: { "false/false/false": first },
  });
  assert.deepEqual(status(v), {});
  assert.equal(output(v), "id,v\n1,A\n2,C");
  const previous = switchRules(v, {});
  assert.equal(status(previous).note, "First only");
  const restored = switchRules(v, v.points[0].options, v.points[0].state);
  assert.deepEqual(status(restored), {});
  assert.equal(output(restored), output(v));
});

test("Single table choices anchor missing records to both baseline orders", () => {
  for (const sep of [",", "\t"]) {
    const full =
      'id,step\n1,Prepare\n2,"Review\ncarefully"\n3,Approve\n4,Publish\n5,Done\n'.replaceAll(
        ",",
        sep,
      );
    const small = "id,step\n1,Prepare\n4,Publish\n".replaceAll(",", sep);
    for (const [a, b, pick] of [
      [full, small, "old"],
      [small, full, "new"],
    ]) {
      const v = prepare(doc(a, b));
      if (pick === "new") bulk(v, [0, 1, 2], "old", true);
      assert.equal(output(v), small);
      for (const i of [1, 2, 0]) decide(v, i, { pick });
      assert.equal(output(v), full);
      const r = result(v);
      assert.equal(
        r.text.slice(r.start, r.end),
        '2,"Review\ncarefully"'.replace(",", sep),
      );
    }
    const first = prepare(doc(full, full.replace("1" + sep + "Prepare\n", "")));
    decide(first, 0, { pick: "old" });
    assert.equal(output(first), full);
  }
});

test("Confirmed custom keys survive line or prompt review without reusing keyed decisions", () => {
  const source = doc("zone,plan\n1,Basic\n2,Trial", "zone,plan\n2,Pro\n1,Team");
  const original = prepare(source);
  const keyed = switchRules(original, { tableMode: "keyed" });
  decide(keyed, 0, { pick: "old" });
  for (const rule of [{ tableMode: "lines" }, { purpose: "prompt" }, {}]) {
    const v = switchRules(keyed, rule);
    assert(!v.diff.table);
    assert.deepEqual(status(v), {});
    decide(v, 0, { pick: "old" });
    assert.equal(inspect(v).issue, "table");
    const restored = prepare({
      ...v.doc,
      review: snapshot(v),
      schema: 4,
      profiles: v.profiles,
    });
    assert.equal(inspect(restored).issue, "table");
    assert.equal(
      output(switchRules(restored, { tableMode: "keyed" })),
      "zone,plan\n2,Pro\n1,Basic",
    );
  }
  assert.equal(prepare(source).table, null);
});

test("Migrating a saved custom key keeps its original decision, flag, note and rule profiles", () => {
  const input = doc("zone,plan\n1,Basic\n2,Trial", "zone,plan\n1,Team\n2,Pro");
  const choice = { pick: "old", flag: true, note: "Keep first plan" };
  const review = { active: 0, baseline: "new", decisions: { 0: choice } };
  const v = prepare({
    ...input,
    schema: 3,
    review,
    points: [{ options: {}, state: review }],
    profiles: { "false/true/false": review },
  });
  for (const next of [
    v,
    switchRules(v, { tableMode: "keyed" }),
    switchRules(v, { fold: true }),
    switchRules(v, {}, v.points[0].state),
  ]) {
    assert.deepEqual(status(next), choice);
    assert.equal(output(next), "zone,plan\n1,Basic\n2,Pro");
    const reopened = prepare({
      ...next.doc,
      schema: 4,
      review: snapshot(next),
    });
    assert.deepEqual(status(reopened), choice);
    assert.equal(output(reopened), output(next));
  }
});

test("A fast draft update is independent of earlier keystrokes and reconstructs long manual text", () => {
  const long = "xy".repeat(16000);
  const input = doc("first\n" + long, "second\n" + long);
  for (const manual of [undefined, "manual\n" + long]) {
    const review = { active: 0, decisions: { 0: { pick: "old" } }, manual };
    const saved = { ...input, review, schema: 4 };
    const v = prepare({ ...saved });
    const base = output(v);
    for (const edit of [
      base + " today",
      base.slice(0, 12000) + "new" + base.slice(12004),
      "",
      "after clearing",
      base,
    ]) {
      v.manual = edit;
      const patch = draftPatch(v);
      assert(patch && JSON.stringify(patch).length < 80);
      assert.equal(output(prepare({ ...saved, patch })), edit);
    }
    v.manual = "a".repeat(15000);
    assert.equal(draftPatch(v), null);
  }
});

test("Numeric table changes describe cells, preserving the summary in an inline snapshot", () => {
  const v = prepare(doc("id,quantity\n8,120", "id,quantity\n8,124"));
  const c = v.diff.changes[0];
  assert.deepEqual(insight(c), { label: "quantity 120 → 124", delta: "+4" });
  const summary = recordSummary(c);
  assert.equal(summary, "id · 8 · quantity 120 → 124 (+4)");
  const record = parseItem({
    label: "Quantity",
    detail: "Record −2 / +2\n" + summary,
    content: excerpt(c),
  });
  assert.equal(brief(record), summary);
  assert.equal(insight(record), undefined);
  assert.equal(subject(record), undefined);
  const multiple = prepare(doc("id,x,y\n8,120,000", "id,x,y\n8,124,100")).diff
    .changes[0];
  assert.equal(insight(multiple), undefined);
});

test("Summary differences and truncation respect whole grapheme clusters", () => {
  for (const [a, b] of [
    ["\u{1f604}", "\u{1f601}"],
    ["\u{1f44d}\u{1f3fb}", "\u{1f44d}\u{1f3ff}"],
    ["e\u0301", "e\u0302"],
    ["\u{1f469}\u200d\u{1f4bb}", "\u{1f468}\u200d\u{1f4bb}"],
  ]) {
    assert.equal(
      brief({
        left: ["Status: " + a + " ok"],
        right: ["Status: " + b + " ok"],
      }),
      a + " → " + b,
    );
    assert.equal(short("X" + a + "more", 3), "X…");
  }
});

test("Sparse drafts survive distant edits, merged inserts and a deletion across previously edited spans", () => {
  const text = "0123456789".repeat(85000);
  const initial = doc(text + "\nold", text + "\nnew");
  const stored = { ...initial, schema: 4, review: snapshot(prepare(initial)) };
  for (const reverse of [false, true]) {
    let v = prepare({ ...stored });
    let target = output(v);
    const edit = (start, remove, insert) => {
      target = target.slice(0, start) + insert + target.slice(start + remove);
      v.manual = target;
      const patch = draftPatch(v);
      assert(patch && JSON.stringify(patch).length < 230);
      v = prepare({ ...stored, patch: JSON.parse(JSON.stringify(patch)) });
      assert.equal(output(v) === target, true);
    };
    edit(reverse ? target.length : 0, 0, reverse ? "!" : "HEAD ");
    edit(reverse ? 0 : target.length, 0, reverse ? "HEAD " : "!");
    for (const char of " more text \u{1F600}") edit(target.length, 0, char);
    edit(510000, 25, "New section");
    edit(120000, 0, "New paragraph");
    edit(120001, 390012, "joined");
    edit(2, 3, "start");
    edit(target.length - 8, 8, "end");
  }
  for (const parts of [
    [[-1, 4]],
    [
      [1, 4],
      [3, 5],
    ],
    [[2, text.length + 100]],
    [[1]],
    ["ok", null],
  ]) {
    assert.throws(() => prepare({ ...stored, patch: { parts } }), /draft/);
  }
});

test("Equal-size assignment edits preserve field identity and separate unrelated keys", () => {
  const data = doc("PORT=3000\nTIMEOUT=30", "LOG=1\nPORT=4000");
  const v = prepare(data);
  assert.deepEqual(
    v.diff.changes.map((c) => [c.left, c.right]),
    [
      [[], ["LOG=1"]],
      [["PORT=3000"], ["PORT=4000"]],
      [["TIMEOUT=30"], []],
    ],
  );
  for (let mask = 0; mask < 8; mask++) {
    for (let id = 0; id < 3; id++)
      decide(v, id, { pick: mask & (1 << id) ? "old" : "new" });
    assert.equal(output(v).match(/^PORT=/gm).length, 1);
  }
  const duplicate = compare("A=1\nA=2", "B=3\nA=4");
  assert.equal(duplicate.changes.length, 2);
  assert.equal(compare("A line\nB line", "B text\nC text").changes.length, 2);
  const reordered = prepare(doc("A=1\nB=2", "B=3\nA=4"));
  const moved = reordered.diff.changes.find((c) => c.link !== undefined);
  decide(reordered, moved.id, { pick: "old" });
  assert.equal(output(reordered).match(/^A=/gm).length, 1);
  assert.equal(output(reordered).match(/^B=/gm).length, 1);
});

test("New field matching preserves earlier review IDs, notes, drafts and restore points", () => {
  const data = doc("PORT=3000\nTIMEOUT=30", "LOG=1\nPORT=4000");
  const review = {
    active: 1,
    decisions: { 1: { pick: "old", note: "saved note" } },
  };
  const prior = {
    ...data,
    schema: 4,
    review,
    points: [{ options: {}, state: review }],
  };
  const saved = prepare({ ...prior, patch: [0, 0, "custom draft"] });
  assert.equal(status(saved, 1).note, "saved note");
  assert.equal(output(saved), "custom draft");
  const restored = switchRules(saved, {}, saved.points[0].state);
  assert.equal(output(restored), "LOG=1\nTIMEOUT=30");
  assert.equal(
    prepare({ ...prior, legacyFields: false }).diff.changes.length,
    3,
  );
  assert.equal(
    prepare({ ...data, schema: 4, review: { active: 0, decisions: {} } }).diff
      .changes.length,
    3,
  );
});

test("Keyed table order uses common ranks and reports the actual source row numbers", () => {
  const original = "id,stage\n1,Draft\n2,Review\n3,Publish";
  for (const stage of ["Publish", "Release"]) {
    const revised = "id,stage\n1,Draft\n3," + stage + "\n2,Review";
    const v = prepare(doc(original, revised));
    assert.deepEqual(
      v.diff.reordered.map((r) => [r.key, r.i + 1, r.j + 1]),
      [
        ["2", 3, 4],
        ["3", 4, 3],
      ],
    );
    assert.equal(v.diff.changes.length, stage === "Publish" ? 0 : 1);
    assert.equal(output(v), revised);
  }
  for (const other of [
    original.replace("1,Draft\n", ""),
    original.replace("1,Draft", "0,Start\n1,Draft"),
  ])
    assert.deepEqual(prepare(doc(original, other)).diff.reordered, []);
});

test("Moved assignments with new values stay linked across an unchanged host", () => {
  const input = doc(
    "PORT=3000\nHOST=localhost\nTIMEOUT=30",
    "HOST=localhost\nPORT=4000\nTIMEOUT=30",
  );
  const v = prepare(input);
  assert.deepEqual(
    v.diff.changes.map((c) => c.link),
    [1, 0],
  );
  for (const pick of ["old", "new"]) {
    decide(v, 0, { pick: pick === "new" ? "old" : "new" });
    decide(v, 1, { pick });
    assert.equal(output(v), input.texts[pick === "old" ? 0 : 1]);
    assert(!inspect(v).issue);
  }
  for (const manual of [
    "HOST=localhost\nTIMEOUT=30",
    input.texts[0] + "\nPORT=4000",
  ]) {
    v.manual = manual;
    assert.equal(inspect(v).issue, "assignment");
  }
  const old = prepare({
    ...input,
    schema: 4,
    legacyFields: false,
    review: {
      baseline: "new",
      active: 0,
      decisions: { 0: { pick: "old", note: "preserved" } },
    },
  });
  assert.equal(status(old).note, "preserved");
  assert.equal(inspect(old).issue, "assignment");
  const repeated = prepare(
    doc("PORT=1\nHOST=A\nPORT=2", "HOST=A\nPORT=3\nPORT=4"),
  );
  assert(repeated.diff.changes.every((c) => c.link === undefined));
});
test("Mixed choices keep every unique setting exactly once including comments and blank lines", () => {
  let seed = 1348;
  const random = (n) => (seed = (seed * 16807) % 2147483647) % n;
  const version = (side) => {
    const keys = ["PORT", "HOST", "LOG", "DEBUG", "REGION", "ONLY" + side];
    for (let i = keys.length - 1; i > 0; --i) {
      const k = random(i + 1);
      [keys[i], keys[k]] = [keys[k], keys[i]];
    }
    return keys
      .map(
        (key) =>
          ["", "# " + key + "\n", "\n"][random(3)] + key + "=" + random(3),
      )
      .join("\n");
  };
  for (let i = 0; i < 300; i++) {
    const v = prepare(doc(version(0), version(1)));
    assert.equal(output(v), v.doc.texts[1]);
    for (const c of v.diff.changes) decide(v, c.id, { pick: "old" });
    assert.equal(output(v), v.doc.texts[0]);
    for (const c of v.diff.changes)
      decide(v, c.id, { pick: random(2) ? "old" : "new" });
    for (const key of ["PORT", "HOST", "LOG", "DEBUG", "REGION"])
      assert.equal(
        output(v)
          .split("\n")
          .filter((s) => s.startsWith(key + "=")).length,
        1,
      );
  }
});
test("Shared ranks differ from physical rows for mixed moves and inserts in CSV and TSV", () => {
  for (const separator of [",", "\t"]) {
    const before = "id,stage\n1,Draft\n2,Review\n3,Publish".replaceAll(
      ",",
      separator,
    );
    const after =
      "id,stage\n0,Start\n2,Review\n1,Draft\n3,Publish\n".replaceAll(
        ",",
        separator,
      );
    const v = prepare(doc(before, after));
    assert(v.diff.membershipChanged);
    assert.deepEqual(
      v.diff.reordered.map((row) => [
        row.key,
        row.i,
        row.j,
        row.rank,
        row.nextRank,
      ]),
      [
        ["1", 1, 3, 1, 2],
        ["2", 2, 2, 2, 1],
      ],
    );
    assert.equal(output(v), after);
    bulk(
      v,
      v.diff.changes.map((c) => c.id),
      "old",
      true,
    );
    assert.equal(output(v), before);
  }
});

test("A moved setting needs both endpoints to inherit a decision or note", () => {
  const before = "PORT=3000\nHOST=localhost\nTIMEOUT=30";
  const after = "HOST=localhost\nPORT=4000\nTIMEOUT=30";
  for (const pick of ["old", "new"]) {
    const previous = prepare(doc(before, after));
    const state = { pick, flag: true, note: "Approved only for 4000." };
    decide(previous, 1, state);
    for (const [a, b] of [
      [before, after.replace("4000", "5000")],
      [before.replace("3000", "3100"), after],
      [before.replace("3000", "3100"), after.replace("4000", "5000")],
    ]) {
      const next = prepare(doc(a, b));
      transfer(previous, next);
      assert.equal(remaining(next), 2);
      assert.deepEqual(next.decisions, {});
      assert.equal(output(next), b);
    }
    const suffix = "\nLOG=debug";
    const stable = prepare(doc(before + suffix, after + suffix));
    transfer(previous, stable);
    assert.deepEqual(status(stable, 0), state);
    assert.deepEqual(status(stable, 1), state);
    assert.equal(output(stable), (pick === "old" ? before : after) + suffix);
  }
});
