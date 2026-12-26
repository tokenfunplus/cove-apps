import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, existsSync } from "node:fs";
import { connect, migrations } from "../apps/cove/sizzle/versions/0.1.12/package/store.js";
import { recipes } from "../apps/cove/sizzle/versions/0.1.12/package/core.js";
import { plannerPantry } from "../apps/cove/sizzle/versions/0.1.12/package/planner.js";
import { mealContext, parseHandoff } from "../apps/cove/sizzle/versions/0.1.12/package/sharing.js";
import { thumbnails } from "../apps/cove/sizzle/versions/0.1.12/package/assets/thumbs.js";
import { kitchen, bookPages } from "../apps/cove/sizzle/versions/0.1.12/package/kitchen.js";
import { prop, props, photo } from "../apps/cove/sizzle/versions/0.1.12/package/photo.js";

const root = new URL("../apps/cove/sizzle/versions/0.1.12/package/", import.meta.url);

function store(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const api = {
    query: (sql, params) => db.prepare(sql).all(...params),
    transaction(statements) {
      db.exec("BEGIN");
      try {
        for (const { sql, params } of statements) db.prepare(sql).run(...params);
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
  for (const step of migrations) api.transaction(step);
  return () => connect(api);
}

test("the installed startup schema matches development; multiple views cannot overwrite stale menus", async (t) => {
  const schema = JSON.parse(readFileSync(new URL("cove-startup.json", root), "utf8"));
  assert.deepEqual(schema.steps, migrations);
  const create = store(t),
    panel = create(),
    phone = create();
  await panel.save({ home: { servings: 2 } });
  await phone.read();
  await panel.save({ home: { servings: 4 } });
  await assert.rejects(phone.save({ "u-1": { id: "u-1" }, home: { servings: 3 } }));
  assert.deepEqual(await phone.read(), { home: { servings: 4 } });
  await phone.save({ home: { servings: 3 } });
  assert.deepEqual(await panel.read(), { home: { servings: 3 } });
});

test("queued updates retain snapshots, cookbooks load across batches, and deleted rows are excluded", async (t) => {
  const create = store(t),
    app = create();
  const home = { servings: 2 };
  const first = app.save({ home });
  home.servings = 7;
  const second = app.save({ home });
  home.servings = 8;
  await Promise.all([first, second]);
  for (let i = 0; i < 10; i++) await app.save({ ["u-" + i]: { thumbnail: "x".repeat(24000) } });
  await app.save({ "u-4": null });
  const restored = await create().read();
  assert.equal(restored.home.servings, 7);
  assert.equal(restored["u-4"], undefined);
  assert.equal(Object.keys(restored).length, 10);
  assert.equal(restored["u-9"].thumbnail.length, 24000);
});

test("kitchen and cookbook escape private titles and ingredient names", () => {
  const input = '<img src="x" onerror="alert()">';
  const dish = {
    ...recipes[0],
    id: "u-dish",
    name: input,
    ingredients: [{ key: input, qty: 2, unit: "g" }],
    note: input,
  };
  const home = {
    lang: "en",
    ids: [dish.id],
    servings: 2,
    pantry: dish.ingredients,
    locked: [],
    favorites: [],
    number: 1,
  };
  const html =
    kitchen({ home, dishes: [dish], catalog: [dish], t: (s) => s, write: true }) +
    bookPages({ term: "", filter: 0, page: 0 }, [dish], home, (s) => s);
  assert.ok(!html.includes(input));
  assert.ok(html.includes("&lt;img"));
});

test("built-in images exist, approved picker previews fit the image budget and never include personal photos", () => {
  for (const k of props) assert.ok(existsSync(new URL(prop(k), root)), k);
  for (const d of recipes) {
    assert.ok(existsSync(new URL(photo(d), root)));
    assert.match(thumbnails[d.id], /^data:image\/webp;base64,/);
    assert.ok(thumbnails[d.id].length < 16000);
  }
  const snapshot = mealContext({ dishes: recipes.slice(0, 4), servings: 2, lang: "zh" }, thumbnails);
  assert.ok(snapshot.items.every((i) => i.thumbnail));
  assert.deepEqual(
    parseHandoff({ snapshot }).dishes.map((d) => d.id),
    recipes.slice(0, 4).map((d) => d.id),
  );
  const dish = { ...recipes[0], id: "u-test", cover: recipes[0].id, thumbnail: "private", photo: "private" };
  const own = mealContext({ dishes: [dish], servings: 2 }, thumbnails);
  assert.ok(!JSON.stringify(own).includes("private"));
  assert.equal(own.items[0].thumbnail, undefined);
});

test("pantry review can replace, retain or update counted quantities without counting twice", () => {
  const tomato = { key: "tomato", qty: 3, unit: "pc" },
    egg = { key: "egg", qty: 1, unit: "pc" };
  const stock = [{ ...tomato, qty: 1 }, egg];
  assert.deepEqual(plannerPantry(stock, [tomato], "replace"), [tomato]);
  assert.deepEqual(plannerPantry(stock, [tomato], "keep"), stock);
  assert.deepEqual(plannerPantry(stock, [tomato], "update"), [tomato, egg]);
});
