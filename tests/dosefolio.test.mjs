import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  dailyPlan,
  stockFlags,
} from "../apps/cove/dosefolio/versions/1.0.1/package/model.js";
import { reviewItems } from "../apps/cove/dosefolio/versions/1.0.1/package/review.js";
import * as store from "../apps/cove/dosefolio/versions/1.0.1/package/store.js";

const med = {
  name: "Test label",
  place: "Top shelf",
  stock: null,
  expiry: "",
  dose: "My recorded directions",
  times: ["19:00", "08:00"],
  days: [6],
  start: "2026-12-05",
  end: "2026-12-12",
};
const date = "2026-12-05";
const data = {
  date,
  medicines: [{ ...med, id: "test", rev: 1 }],
  marks: new Set(["test/08:00"]),
};

test("a local Saturday schedule respects weekdays, inclusive dates and individual dose marks", () => {
  assert.deepEqual(
    dailyPlan(data.medicines, data.marks, date).map((d) => [d.time, d.taken]),
    [
      ["08:00", true],
      ["19:00", false],
    ],
  );
  for (const day of ["2026-11-28", "2026-12-06", "2026-12-19"])
    assert.equal(dailyPlan(data.medicines, data.marks, day).length, 0);
  assert.equal(dailyPlan(data.medicines, data.marks, "2026-12-12").length, 2);
  assert.deepEqual(stockFlags(med, date), []);
  assert.deepEqual(
    stockFlags({ ...med, stock: 0, expiry: "2026-12-04" }, date),
    ["expired", "emptyStock"],
  );
  assert.deepEqual(stockFlags({ ...med, stock: 5, expiry: date }, date), [
    "expiring",
    "lowStock",
  ]);
});

test("review distinguishes inventory, dated slots and empty days and freezes the shared state", () => {
  const items = reviewItems(data, "en").items;
  const parsed = items.map((i) => JSON.parse(i.content));
  assert.deepEqual(
    parsed.map((r) => r.kind),
    ["dose", "dose", "inventory"],
  );
  assert.equal(parsed[0].taken, true);
  assert.equal(parsed[2].directions, undefined);
  assert.equal(
    reviewItems({ ...data, date: "2026-12-06" }, "en").items[0].label,
    "No doses scheduled today",
  );
  assert.equal(reviewItems(data, "en", "SHELF").items.length, 1);
  assert.equal(reviewItems(data, "en", "absent").items.length, 0);
  assert.equal(JSON.parse(items[1].content).name, med.name);
  const many = Array.from({ length: 300 }, (_, i) => ({
    ...med,
    id: String(i),
    dose: "\u836f".repeat(240),
  }));
  const bounded = reviewItems({ ...data, medicines: many }, "zh-CN");
  assert.ok(bounded.items.length > 0 && bounded.items.length <= 100);
  assert.ok(Buffer.byteLength(JSON.stringify(bounded)) < 65536);
  assert.equal(JSON.parse(bounded.items[0].content).directions, many[0].dose);
});

test("SQL keeps concurrent editors, retries and paged records consistent", async () => {
  const db = new DatabaseSync(":memory:");
  const execute = async (sql, params = []) => db.prepare(sql).run(...params);
  globalThis.cove = {
    sql: {
      execute,
      query: async (sql, params = []) => db.prepare(sql).all(...params),
      migrate: async (steps) => {
        for (const step of steps) for (const { sql } of step) db.exec(sql);
      },
      transaction: async (statements) => {
        db.exec("BEGIN");
        try {
          for (const st of statements) await execute(st.sql, st.params);
          db.exec("COMMIT");
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      },
    },
  };
  try {
    await store.initialize();
    for (let i = 0; i < 105; i++)
      assert.ok(await store.saveMedicine("m" + i, 0, med));
    assert.ok(await store.saveMedicine("m0", 0, med));
    assert.ok(await store.saveMedicine("m0", 1, { ...med, name: "Updated" }));
    assert.equal(
      await store.saveMedicine("m0", 1, { ...med, name: "Concurrent edit" }),
      false,
    );
    assert.equal(await store.removeMedicine("m0", 1), false);
    const current = await store.readCabinet();
    assert.equal(current.medicines.length, 105);
    assert.equal(
      await store.changeCheck("m0", 1, current.date, "08:00", true),
      false,
    );
    assert.ok(await store.changeCheck("m0", 2, current.date, "08:00", true));
    assert.ok(await store.changeCheck("m0", 2, current.date, "08:00", true));
    assert.deepEqual([...(await store.readCabinet()).marks], ["m0/08:00"]);
    assert.ok(await store.removeMedicine("m0", 2));
    assert.equal((await store.readCabinet()).marks.size, 0);
  } finally {
    delete globalThis.cove;
    db.close();
  }
});
