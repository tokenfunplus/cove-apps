import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const base = new URL("../apps/cove/gather/versions/1.1.0/package/", import.meta.url);
const read = (name) => readFileSync(new URL(name, base), "utf8");
const core = ["plan.js", "tools.js", "print.js", "cove.js"].map(read).join("\n");
const {
  example,
  blank,
  indexPlan,
  table,
  guest,
  issues,
  layout,
  solve,
  move,
  readRoster,
  parseCSV,
  rosterCSV,
  validTable,
  summary,
  roomGrid,
  bounds,
  limits,
  overlaps,
  suggestion,
  newConflicts,
  tableInput,
} = new Function(
  core +
    "\nreturn {example,blank,indexPlan,table,guest,issues,layout,solve,move,readRoster,parseCSV,rosterCSV,validTable,summary,roomGrid,bounds,limits,overlaps,suggestion,newConflicts,tableInput}",
)();
function check(q) {
  const ids = q.tables.flatMap((t) => t.seats).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(q.guests.some((g) => g.id === id && g.rsvp !== "No"));
}
test("Sample and its three alternatives are internally consistent", () => {
  const p = example(),
    orig = structuredClone(p),
    i = indexPlan(p);
  assert.deepEqual([i.going.length, i.left.length, i.seated.size, i.capacity], [56, 4, 52, 68]);
  assert.deepEqual(issues(p), []);
  for (const mode of ["keep", "family", "mix"]) {
    const { q, count, warnings } = solve(p, mode);
    check(q);
    assert.equal(count, 56);
    assert.deepEqual(warnings, []);
    assert.deepEqual(q.tables[0].seats, p.tables[0].seats);
    if (mode === "keep") for (const [id, a] of i.seated) assert.equal(q.tables[a.i].seats[a.j], id);
  }
  assert.deepEqual(p, orig);
});
test("Hard rules propagate across pairs. Conflicts do not silently split groups.", () => {
  const p = blank();
  roomGrid(p, 2, 4);
  const [a, b, c, d, e] = (p.guests = ["A", "B", "C", "D", "E"].map((n) => guest(n)));
  move(p, a.id, p.tables[0], 1);
  a.lock = true;
  e.rsvp = "No";
  p.links = [
    { type: "together", a: a.id, b: b.id },
    { type: "together", a: b.id, b: c.id },
    { type: "apart", a: c.id, b: d.id },
  ];
  let result = solve(p, "mix");
  check(result.q);
  let i = indexPlan(result.q);
  assert.equal(result.count, 4);
  assert.equal(i.seated.get(a.id).j, 1);
  assert.equal(i.seated.get(c.id).i, 0);
  assert.equal(i.seated.get(d.id).i, 1);
  p.links.push({ type: "apart", a: a.id, b: c.id });
  result = solve(p, "family");
  assert.ok(result.reason.length > 0);
  assert.equal(result.count, 2);
  assert.throws(() => move(p, e.id, p.tables[1], 1), /RSVP/);
});
test("A fixed conflict remains visible. Unseated guests stay in the list.", () => {
  const p = blank();
  roomGrid(p, 1, 2);
  const [a, b] = (p.guests = ["A", "B", "C"].map((n) => guest(n)));
  move(p, a.id, p.tables[0], 0);
  move(p, b.id, p.tables[0], 1);
  p.links = [{ type: "apart", a: a.id, b: b.id }];
  let result = layout(p, "keep");
  assert.equal(result.count, 2);
  assert.equal(result.warnings.length, 2);
  assert.ok(result.reason.length);
});
test("Moving, swapping, unseating and protecting pinned seats", () => {
  const p = example(),
    t = p.tables[1],
    g = p.guests[4],
    from = indexPlan(p).seated.get(g.id);
  assert.throws(() => move(p, g.id, p.tables[0], 2), /pinned/);
  assert.throws(() => move(p, p.guests[0].id, t, 2), /Unpin/);
  assert.throws(() => move(p, g.id, t, 10));
  const dest = t.seats.findIndex((id) => id && id !== g.id),
    b = t.seats[dest];
  move(p, g.id, t, dest);
  assert.equal(t.seats[from.j], b);
  check(p);
  move(p, g.id);
  assert.equal(indexPlan(p).left.length, 5);
  move(p, p.guests[52].id, t, from.j);
  assert.equal(indexPlan(p).left.length, 5);
  check(p);
});
test("Grid spacing, room bounds and overlap detection", () => {
  for (const [count, cap] of [
    [0, 6],
    [2, 3],
    [7, 9],
    [40, 12],
  ]) {
    let p = blank();
    roomGrid(p, count, cap);
    assert.equal(p.tables.length, count);
    assert.equal(issues(p).length, 0);
    assert.ok(p.w <= 3000 && p.h <= 3000);
    let t = table("Side", -1, -1, 12, "long", 45);
    bounds(p, t);
    assert.ok(t.y >= limits(t)[1] - 0.5);
    assert.ok(overlaps(t, { ...t }));
  }
});
test("CSV parsing, international text, nonstandard groups and formula protection", () => {
  const rows = readRoster(
    parseCSV('\uFEFFMeal,RSVP,Name,Group\r\n"Soup, bread",no,"Jo ""J""",Team\r\n,Maybe,\u674e\u660e,'),
  );
  assert.deepEqual(
    rows.map((x) => [x.name, x.rsvp, x.meal]),
    [
      ['Jo "J"', "No", "Soup, bread"],
      ["\u674e\u660e", "Pending", ""],
    ],
  );
  assert.equal(readRoster(parseCSV("Guest\tParty\nMara\tR&D"))[0].group, "R&D");
  assert.throws(() => parseCSV('Name\n"Ann'));
  assert.throws(() => readRoster(parseCSV("Name,Meal\n,Apple")));
  assert.throws(() => readRoster(Array(241).fill(["Ada"])));
  let p = blank();
  p.guests = [guest("=2+2")];
  assert.match(rosterCSV(p), /"'=2\+2"/);
});
test("Browser deliveries require a UUID and a rectangular table", () => {
  const t = {
    format: "cove.browser-table/1",
    id: crypto.randomUUID(),
    headers: ["Name", "Meal"],
    rows: [["J", null]],
  };
  assert.ok(validTable(t));
  for (let bad of [{ rows: [["J"]] }, { id: "test" }, { headers: null }, { rows: [] }])
    assert.ok(!validTable({ ...t, ...bad }));
});
test("Assistant review excludes event, table and guest identifiers", () => {
  let p = example(),
    s = summary(p);
  assert.ok(s.includes("52 seated"));
  for (const term of [
    p.name,
    p.id,
    p.day,
    p.tables[0].name,
    ...p.guests.flatMap((g) => [g.name, g.id, g.group, g.meal]).filter(Boolean),
  ])
    assert.ok(!s.includes(term));
});
test("Resources, package identity and session setup match", () => {
  const manifest = JSON.parse(read("manifest.json"));
  for (let key of ["entry", "icon"]) read(manifest[key]);
  for (const file of [manifest.entry, manifest.views.inline]) {
    const html = read(file);
    for (const [, path] of html.matchAll(/(?:href|src)="([^"]+)"/g)) if (path != "/cove-sdk.js") read(path);
  }
  assert.equal(manifest.app, "gather");
  assert.ok(read("start.js").includes(JSON.parse(read("cove-startup.json")).steps[0][0].sql));
});

test("A full 240-person plan fits the supported event envelope", () => {
  const p = blank();
  roomGrid(p, 30, 8);
  p.guests = Array.from({ length: 240 }, (_, i) => guest("Guest " + i, "Group " + (i % 30)));
  const result = solve(p, "family");
  check(result.q);
  assert.equal(result.count, 240);
  assert.deepEqual(result.warnings, []);
  assert.ok(Buffer.byteLength(JSON.stringify(JSON.stringify(result.q))) < 207000);
});
test("Near-entry preferences break a tie in favor of the closer table", () => {
  const p = blank();
  p.tables = [table("Far", 260, 110), table("Near", 550, 490)];
  const g = guest("Guest");
  g.near = true;
  p.guests = [g];
  assert.equal(indexPlan(solve(p, "mix").q).seated.get(g.id).i, 1);
});
test("A family suggestion offers two adjacent free chairs and leaves the record untouched", () => {
  const p = example(),
    original = structuredClone(p),
    s = suggestion(p, p.guests[52].id);
  assert.deepEqual(
    s.ids,
    p.guests.slice(52, 54).map((g) => g.id),
  );
  assert.equal(Math.abs(s.positions[0] - s.positions[1]), 1);
  assert.ok(s.positions.every((j) => !s.t.seats[j]));
  assert.deepEqual(p, original);
});
test("Suggestions respect transitive links, already seated guests and exclusions", () => {
  const p = blank();
  roomGrid(p, 2, 4);
  const [a, b, c, d] = (p.guests = ["A", "B", "C", "D"].map((n) => guest(n)));
  move(p, a.id, p.tables[0], 1);
  a.lock = true;
  p.links = [
    { type: "together", a: a.id, b: b.id },
    { type: "together", a: b.id, b: c.id },
    { type: "apart", a: c.id, b: d.id },
  ];
  const s = suggestion(p, c.id);
  assert.equal(s.t, p.tables[0]);
  assert.deepEqual(new Set(s.ids), new Set([b.id, c.id]));
  move(p, d.id, p.tables[0], 2);
  assert.equal(suggestion(p, c.id), null);
  d.rsvp = "No";
  p.tables[0].seats[2] = "";
  assert.ok(suggestion(p, c.id));
  p.links.push({ a: a.id, b: c.id, type: "apart" });
  assert.equal(suggestion(p, c.id), null);
});
test("Moving a guest checks the other half of a swap as well", () => {
  const p = blank();
  roomGrid(p, 2, 4);
  const [a, b, c] = (p.guests = ["A", "B", "C"].map((n) => guest(n)));
  move(p, a.id, p.tables[0], 0);
  move(p, b.id, p.tables[1], 0);
  move(p, c.id, p.tables[0], 1);
  p.links = [{ a: b.id, b: c.id, type: "apart" }];
  const q = structuredClone(p);
  move(q, a.id, q.tables[1], 0);
  assert.deepEqual(newConflicts(p, q), p.links);
  assert.deepEqual(newConflicts(q, q), []);
});

test("A local scan preserves empty columns, escaped quotes and source row order", () => {
  const csv = tableInput([
    { row: 2, column: 2, text: "Friends" },
    { row: 2, column: 0, text: 'Ria, "Rio"' },
    { row: 0, column: 0, text: "Name" },
    { row: 0, column: 2, text: "Group" },
    { row: 1, column: 0, text: " Tom\nFrost " },
  ]);
  assert.equal(csv, '"Name","","Group"\n"Tom Frost","",""\n"Ria, ""Rio""","","Friends"');
});
test("Ambiguous and oversized scans are rejected before import", () => {
  const cell = { row: 0, column: 0, text: "Name" };
  assert.throws(() => tableInput([]), /No cells/);
  assert.throws(() => tableInput([cell, cell]), /overlap/);
  for (const invalid of [
    { row: -1 },
    { column: 32 },
    { row: 241 },
    { rowSpan: 2 },
    { columnSpan: 2 },
    { text: 0 },
  ]) {
    assert.throws(() => tableInput([{ ...cell, ...invalid }]), /simple table/);
  }
});
