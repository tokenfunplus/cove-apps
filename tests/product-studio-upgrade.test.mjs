import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { defaults, frames, placement, position, render } from "../apps/cove/product-image-studio/versions/0.4.0/package/composition.js";
import { getEntry, putEntry } from "../apps/cove/product-image-studio/versions/0.4.0/package/kit.js";

test("the three presets preserve the product's aspect ratio, centered at the chosen scale", () => {
  for (const [width, height] of Object.values(frames)) {
    for (const photo of [{ width: 500, height: 1200 }, { width: 2500, height: 300 }]) {
      const [x, y, w, h] = placement(width, height, photo, defaults);
      assert.ok(Math.abs(w / h - photo.width / photo.height) < 1e-10);
      assert.equal(2 * x + w, width);
      assert.equal(2 * y + h, height);
      assert.equal(Math.max(w / width, h / height).toFixed(2), "0.82");
      const moved = { ...defaults };
      position(moved, 1, -1);
      const [left, top] = placement(width, height, photo, moved);
      assert.ok(left < width && top + h > 0);
    }
  }
});

test("transparent PNGs omit the preview checkerboard and clear the previous backdrop", () => {
  const calls = [];
  const canvas = { getContext: () => ({
    clearRect: () => calls.push("clear"),
    fillRect: () => calls.push("fill"),
    drawImage: () => calls.push("photo"),
    save() {}, restore() {},
  }) };
  const input = { width: 640, height: 480 };
  render(canvas, input, { ...defaults, light: false });
  render(canvas, input, { ...defaults, color: null });
  assert.deepEqual(calls, ["clear", "fill", "photo", "clear", "photo"]);
});

test("the previous migration stays byte-identical and stale listing edits cannot overwrite a revision", async () => {
  const kit = async version => readFile(new URL("../apps/cove/product-image-studio/versions/" + version + "/package/kit.js", import.meta.url), "utf8");
  const migration = source => source.match(/await cove\.sql\.migrate\(\[\[[\s\S]*?\]\]\);/)[0];
  assert.equal(migration(await kit("0.4.0")), migration(await kit("0.2.1")));
  const db = new DatabaseSync(":memory:");
  try {
    globalThis.cove = { sql: {
      query: (sql, params) => db.prepare(sql).all(...params),
      execute: (sql, params) => db.prepare(sql).run(...params),
    }};
    const sql = migration(await kit("0.2.1"));
    for (const [, statement] of sql.matchAll(/sql: "([^"]+)"/g)) db.exec(statement);
    db.prepare("INSERT INTO entries VALUES (?, ?, ?, ?, ?, ?)").run("old", "Bottle",
      '{"title":"Bottle","listingTitle":"Cedar oil"}', "Cedar", "2026-01-01", 1);
    const previous = await getEntry("old");
    assert.equal(previous.body.listingTitle, "Cedar oil");
    const updated = await putEntry("Bottle", { ...previous.body, alt: "Amber" }, "Bottle", previous);
    assert.equal(updated.revision, 2);
    await assert.rejects(() => putEntry("Bottle", {}, "Bottle", previous), /another window/);
    assert.equal((await getEntry("old")).body.alt, "Amber");
  } finally {
    delete globalThis.cove;
    db.close();
  }
});

test("extra claims and misread percentages cannot replace verified listing details", async () => {
  const { reviewCopy } = await import("../apps/cove/product-image-studio/versions/0.4.0/package/listing.js");
  const source = { title: "CALA Cedar Bath Oil", facts: "100 ml. Amber bottle with a black cap." };
  const result = reviewCopy(source, {
    listingTitle: "Organic Bath Oil",
    alt: "Amber bottle with a black cap",
    description: "Natural and undiluted 100 ml bath oil.",
  });
  assert.equal(result.listingTitle, source.title);
  assert.equal(result.alt, "Amber bottle with a black cap");
  assert.equal(result.description, source.title + "\n" + source.facts);
  assert.deepEqual(result.replaced, ["description"]);
  assert.deepEqual(reviewCopy(source, { ...result, alt: "100% bath oil" }).replaced, ["alt text"]);
  assert.throws(() => reviewCopy(source, { ...result, description: "   " }), /all three/);
});

test("only reviewed image notes contribute extra words to a listing", async () => {
  const { reviewCopy } = await import("../apps/cove/product-image-studio/versions/0.4.0/package/listing.js");
  const source = { title: "Mug", facts: "250 ml", observation: "Blue handle" };
  const draft = { listingTitle: "Mug", alt: "Mug with a blue handle", description: "Mug, 250 ml." };
  assert.equal(reviewCopy(source, draft).alt, "Mug");
  const reviewed = reviewCopy({ ...source, reviewedImageNotes: source.observation }, draft);
  assert.equal(reviewed.alt, draft.alt);
  assert.deepEqual(reviewed.replaced, []);
});

test("repeated, missing and swapped measurements fall back to the verified product details", async () => {
  const {reviewCopy} = await import("../apps/cove/product-image-studio/versions/0.4.0/package/listing.js");
  const source = {title:"Bath oil",facts:"100 ml. 20 g cap."};
  for (const description of ["Bath oil, 100 ml, 100 ml, 20 g cap", "Bath oil, 20 g cap", "Bath oil 100 g, 20 ml cap"]) {
    const draft = {listingTitle:source.title,alt:"Bath oil cap",description};
    assert.deepEqual(reviewCopy(source,draft).replaced, ["description"]);
    assert.deepEqual(reviewCopy(source,{...draft, description:"Bath oil 100ml, 20 g cap."}).replaced, []);
  }
});

test("shared projects clean up only the last media reference, including interrupted and stale writes", async () => {
  const { saveProject, deleteEntry } = await import("../apps/cove/product-image-studio/versions/0.4.0/package/projects.js");
  const db = new DatabaseSync(":memory:");
  const files = new Set();
  const layer = dataUrl => ({ toDataURL: () => dataUrl });
  const images = { original: layer("source"), cutout: layer("foreground"), thumbnail: layer("preview"), settings: defaults };
  try {
    db.exec("CREATE TABLE entries(id TEXT PRIMARY KEY, title TEXT, body TEXT, excerpt TEXT, saved_at TEXT, revision INTEGER)");
    globalThis.cove = {
      supports: () => true,
      sql: {
        query: (sql, params) => db.prepare(sql).all(...params),
        execute: (sql, params) => db.prepare(sql).run(...params),
      },
      media: {
        put({ dataUrl }) {
          if (dataUrl === "full") throw new Error("No space");
          files.add(dataUrl);
          return { id: dataUrl };
        },
        remove: ({ id }) => files.delete(id),
      },
    };
    const save = (current, photo) => saveProject("Lamp", { title:"Lamp" }, "Lamp", current, photo);
    const first = (await save(null, images)).saved;
    const second = (await save(null, images)).saved;
    assert.equal(files.size, 3);
    const replaced = { ...images, cutout: layer("revised") };
    const update = (await save(first, replaced)).saved;
    assert.equal(files.size, 4);
    await assert.rejects(() => save(first, { ...images, original: layer("stale") }), /another window/);
    assert.equal(files.size, 4);
    await assert.rejects(() => deleteEntry({ ...first, body: { project: first.project } }), /another window/);
    await assert.rejects(() => save(update, { ...images, original: layer("partial"), cutout: layer("full") }), /No space/);
    assert.equal(files.size, 4);
    assert.equal(await deleteEntry(await getEntry(second.id)), true);
    assert.deepEqual([...files].sort(), ["preview", "revised", "source"]);
    assert.equal(await deleteEntry(await getEntry(update.id)), true);
    assert.equal(files.size, 0);
  } finally {
    db.close();
    delete globalThis.cove;
  }
});

test("restored compositions reject unsupported settings and keep the remaining layer usable", async () => {
  const { readSettings } = await import("../apps/cove/product-image-studio/versions/0.4.0/package/composition.js");
  const { loadPhotos } = await import("../apps/cove/product-image-studio/versions/0.4.0/package/projects.js");
  const source = { color: "url(https://invalid)", light: "yes", scene: "constructor", shape: "__proto__", x: 3, y: -3, shadow: 999, scale: 5 };
  assert.deepEqual(readSettings(source), { ...defaults, x: .48, y: -.48, scale: 20, shadow: 100, scene: "" });
  assert.deepEqual(readSettings({ ...defaults, color: null }).color, null);
  try {
    globalThis.cove = { supports: () => true, media: { get: () => null } };
    const result = await loadPhotos({ settings: defaults, original: "missing" });
    assert.equal(result.missing, true);
    assert.deepEqual(result.settings, defaults);
  } finally {
    delete globalThis.cove;
  }
});
