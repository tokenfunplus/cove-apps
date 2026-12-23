import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const directory = (app) =>
  new URL("../apps/cove/" + app + "/versions/1.1.0/package/", import.meta.url);
const file = (app, name) => readFileSync(new URL(name, directory(app)), "utf8");
function logic(app) {
  const exported = {};
  runInNewContext(file(app, "logic.js"), { module: exported });
  return exported.exports;
}
const { allocate, amount, decimal, settlement, billTotals, parseLines } =
  logic("split");
const { clock, analyze, gaps } = logic("second-take");
for (const app of ["lumi", "second-take", "marquee", "split"]) {
  test(app + " declares its live, inline and reviewed Chat surfaces", () => {
    const manifest = JSON.parse(file(app, "manifest.json"));
    assert.equal(manifest.app, app);
    assert.ok(manifest.capabilities.includes("chat.attach"));
    assert.ok(manifest.views.accepts.includes("text/plain"));
    assert.ok(
      manifest.accepts.some(
        (entry) => entry.type === "cove.browser-selection/1",
      ),
    );
    assert.ok(
      manifest.actions.some(
        (action) => action.name === manifest.assistant.contextAction,
      ),
    );
    for (const page of ["page", "panel", "inline"]) {
      const html = file(app, manifest.views[page]);
      assert.match(html, /cove-sdk\.js/);
      assert.doesNotMatch(html, /https?:\/\//);
    }
    const sandbox = { document: { querySelector: () => null }, window: {} };
    runInNewContext(file(app, "base.js") + "\nthis.steps=migration;", sandbox);
    assert.equal(
      JSON.stringify(sandbox.steps),
      JSON.stringify(JSON.parse(file(app, "cove-startup.json")).steps),
    );
  });
}
test("amounts use minor units and reject guessed precision", () => {
  assert.equal(amount("17.1"), 1710);
  assert.equal(amount("777", "JPY"), 777);
  assert.equal(decimal(9, "USD"), "0.09");
  for (const s of ["-1", "-0.50", "2.003", "1,200", "1e4", ""])
    assert.throws(() => amount(s));
  assert.throws(() => amount("10.2", "JPY"));
  assert.throws(() => allocate(99, [0, 0]));
  assert.deepEqual([...allocate(100, [1, 1, 1])], [34, 33, 33]);
  assert.deepEqual([...allocate(11, [0, 2, 1])], [0, 7, 4]);
});
test("per-item allocation reconciles across 2000 different amounts and weights", () => {
  for (let i = 0; i < 2000; i++) {
    const weights = [i % 5, 0, (i % 7) + 1, 5, 3, i % 11];
    const total = i * 8321;
    const result = allocate(total, weights);
    assert.equal(
      result.reduce((a, b) => a + b),
      total,
    );
    assert.equal(result[1], 0);
    const sum = weights.reduce((a, b) => a + b);
    result.forEach((n, j) =>
      assert.ok(Math.abs(n - (total * weights[j]) / sum) < 1),
    );
  }
});
test("multiple payers, different shares, discounts and a free bill balance", () => {
  const b = {
    items: [
      { value: 111, weights: [1, 2, 0] },
      { value: 59, weights: [0, 0, 1] },
    ],
    tax: 7,
    tip: 5,
    discount: 9,
    payer: 1,
  };
  const g = {
    people: ["A", "B", "C"],
    bills: [
      b,
      { ...b, payer: 0, tax: 0, tip: 0, discount: 0 },
      { ...b, payer: 2, tax: 0, tip: 0, discount: 170 },
    ],
  };
  const s = settlement(g);
  assert.equal(s.total, 343);
  assert.deepEqual([...s.paid], [170, 173, 0]);
  assert.throws(() => billTotals({ ...b, discount: 171 }, 3));
  const net = [...s.balance];
  for (const { from, to, value } of s.moves) {
    net[from] += value;
    net[to] -= value;
  }
  assert.deepEqual(net, [0, 0, 0]);
});
test("receipt text exposes unrecognized lines and separates printed totals", () => {
  const r = parseLines(
    "Soup 9.99\nTip 1.00\nDiscount -2.00\nUnknown\nTotal 8.99",
    "USD",
    2,
  );
  assert.equal(r.items[0].value, 999);
  assert.equal(r.printed, 899);
  assert.equal(r.charges.discount, 200);
  assert.deepEqual([...r.unknown], ["Unknown"]);
});
test("timing counts transcript units, flags fillers and uses only measured pauses", () => {
  assert.equal(clock(125), "02:05");
  assert.equal(analyze("Um, hello", 30).pace, 4);
  assert.equal(analyze("um, uh, today", 10).fillers, 2);
  assert.equal(analyze("\u3042\u3044 Hello", 30).count, 3);
  assert.equal(analyze("Hello", 0).pace, null);
  const r = gaps([
    { start: 0, end: 3 },
    { start: 4, end: 5 },
    { start: 7, end: 9 },
  ]);
  assert.equal(r.length, 1);
  assert.equal(r[0].length, 2);
});
test("Split reconciles printed totals, currency conflicts, weights and rotated cents", () => {
  const { toggleShare } = logic("split");
  const receipt = parseLines(
    "Pasta 10.00\nSubtotal: 10.00\nTotal: 10.00",
    "USD",
    2,
  );
  assert.equal(receipt.items.length, 1);
  assert.equal(receipt.printed, 1000);
  assert.equal(receipt.subtotal, 1000);
  for (const line of [
    "Tea €12.50",
    "Tax GBP 5",
    "Total paid 50",
    "Pasta 6 CAD",
    "Due 8.00",
  ])
    assert.equal(parseLines(line, "USD", 2).unknown.length, 1, line);
  const row = { weights: [70, 30] };
  toggleShare(row, 0);
  toggleShare(row, 0);
  assert.deepEqual([...allocate(10000, row.weights)], [7000, 3000]);
  const b = {
    items: Array.from({ length: 3 }, () => ({ value: 1, weights: [1, 1, 1] })),
    tax: 0,
    tip: 0,
    discount: 0,
  };
  assert.deepEqual([...billTotals(b, 3).owed], [1, 1, 1]);
});
