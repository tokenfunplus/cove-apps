import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import * as previous from "../apps/cove/dosefolio/versions/1.0.1/package/store.js";
import * as store from "../apps/cove/dosefolio/versions/1.1.0/package/store.js";
import {
  localDate,
  stockFlags,
} from "../apps/cove/dosefolio/versions/1.1.0/package/model.js";
import { reviewItems } from "../apps/cove/dosefolio/versions/1.1.0/package/review.js";
import {
  icons,
  avatars,
} from "../apps/cove/dosefolio/versions/1.1.0/package/art.js";
import { readFile } from "node:fs/promises";

test("every selectable MedBox illustration has a bundled WebP", async () => {
  assert.equal(new Set(icons).size, 8);
  assert.equal(new Set(avatars).size, 20);
  for (const key of [...icons, ...avatars]) {
    const bytes = await readFile(
      new URL(
        "../apps/cove/dosefolio/versions/1.1.0/package/art/" + key + ".webp",
        import.meta.url,
      ),
    );
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
});
test("upgrade a household, isolate personal schedules and keep restocking and location changes consistent", async () => {
  const db = new DatabaseSync(":memory:");
  const history = [];
  const execute = (sql, params = []) => db.prepare(sql).run(...params);
  const transaction = (statements) => {
    db.exec("BEGIN");
    try {
      for (const st of statements) execute(st.sql, st.params);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  };
  globalThis.cove = {
    sql: {
      execute,
      transaction,
      query: (sql, params = []) => db.prepare(sql).all(...params),
      migrate(steps) {
        for (const [i, step] of steps.entries()) {
          if (history[i]) assert.deepEqual(step, history[i]);
          else {
            transaction(step);
            history.push(step);
          }
        }
      },
    },
  };
  try {
    await previous.initialize();
    const date = localDate(),
      plan = {
        dose: "Old directions",
        times: ["08:00"],
        days: [0, 1, 2, 3, 4, 5, 6],
        start: "",
        end: "",
      };
    await previous.saveMedicine("b", 0, {
      name: "Old label",
      place: "Shelf",
      stock: null,
      expiry: "",
      ...plan,
    });
    await previous.changeCheck("b", 1, date, "08:00", true);
    await store.initialize();
    await store.initialize();
    let data = await store.readCabinet();
    const med = data.medicines[0],
      rec = {
        name: med.name,
        location: med.location,
        stock: 3,
        threshold: null,
        unit: "boxes",
        icon: "bottle",
        purpose: "Searchable use",
        notes: "Private memo",
        expiry: "",
      };
    assert.ok(data.marks.has("b/08:00"));
    assert.equal(med.stock, null);
    assert.deepEqual(med.days, plan.days);
    assert.equal(med.place, "Shelf");
    assert.ok(await store.saveProfile("child", 0, "Child", "child-1"));
    assert.ok(await store.selectProfile("child"));
    data = await store.readCabinet();
    assert.deepEqual(data.medicines[0].times, []);
    assert.equal(data.marks.size, 0);
    assert.equal(await store.saveProfile("new", 0, "New", "adult-1"), false);
    assert.equal(
      await store.saveMedicine("b", 1, rec, "owner", plan, "stale-active"),
      false,
    );
    assert.ok(
      await store.saveMedicine(
        "b",
        1,
        rec,
        "child",
        { ...plan, dose: "Other directions" },
        "child-edit",
      ),
    );
    assert.equal(
      await store.saveMedicine("b", 1, rec, "child", plan, "racing-edit"),
      false,
    );
    assert.ok(await store.changeCheck("b", 2, date, "08:00", true, "child"));
    data = await store.readCabinet();
    const selected = reviewItems(data, "en").items[0];
    assert.equal(JSON.parse(selected.content).person, "Child");
    assert.equal(JSON.parse(selected.content).directions, "Other directions");
    assert.equal(JSON.parse(selected.content).taken, true);
    assert.equal(reviewItems(data, "en", "Searchable").items.length, 1);
    assert.ok(
      !JSON.stringify(reviewItems(data, "en")).includes("Private memo"),
    );
    await store.selectProfile("owner");
    data = await store.readCabinet();
    assert.deepEqual(data.medicines[0].times, plan.times);
    assert.ok(data.marks.has("b/08:00"));
    assert.equal(await store.deleteLocation(med.location, med.place), false);
    const entry = {
      name: rec.name,
      quantity: 2,
      unit: "boxes",
      note: "",
      icon: "bottle",
    };
    assert.ok(await store.addRestock("r1", data.medicines[0], entry));
    assert.equal(await store.addRestock("r2", data.medicines[0], entry), false);
    assert.ok(await store.updateRestock("r1", 0, false));
    assert.ok(await store.addRestock("r2", data.medicines[0], entry));
    assert.equal(await store.updateRestock("r1", 1, false), false);
    assert.equal((await store.readCabinet()).medicines[0].stock, 3);
    assert.ok(await store.archiveMedicine("b", 2, "discarded"));
    data = await store.readCabinet();
    assert.equal(data.medicines.length, 0);
    assert.equal(data.restocks.length, 2);
    assert.ok(await store.deleteLocation(med.location, med.place));
    assert.equal(await store.deleteLocation("home", ""), false);
    assert.ok(await store.removeProfile("child", 1));
    assert.equal(await store.selectProfile("child"), false);
    assert.equal(await store.removeProfile("owner", 1), false);
    assert.equal(JSON.parse(selected.content).person, "Child");
    assert.deepEqual(
      stockFlags({ ...rec, expiry: "2026-12-31" }, "2026-12-01"),
      ["expiring"],
    );
    assert.deepEqual(
      stockFlags({ ...rec, expiry: "2027-01-01" }, "2026-12-01"),
      [],
    );
    assert.deepEqual(
      stockFlags({ ...rec, stock: 0, expiry: "2026-11-30" }, "2026-12-01"),
      ["expired", "emptyStock"],
    );
  } finally {
    delete globalThis.cove;
    db.close();
  }
});
