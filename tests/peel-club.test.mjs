import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { runInNewContext } from "node:vm";

const root = new URL("../apps/cove/peel-club/versions/1.0.0/package/", import.meta.url);
const read = name => readFileSync(new URL(name, root), "utf8");

test("Peel Club trims transparent margins around the outermost visible pixels", () => {
  const pixels = new Uint8ClampedArray(8 * 6 * 4);
  const source = {
    width: 8, height: 6,
    getContext: () => ({ getImageData: () => ({ data: pixels }) }),
  };
  const draws = [];
  const document = {
    createElement: () => ({ getContext: () => ({ drawImage: (...args) => draws.push(args) }) }),
  };
  const { trim } = runInNewContext(read("press.js") + "\nPress", { document });
  pixels[3] = 5;
  assert.throws(() => trim(source), /empty/);
  pixels[4 * (1 * 8 + 2) + 3] = 255;
  pixels[4 * (4 * 8 + 6) + 3] = 200;
  const result = trim(source);
  assert.deepEqual([result.width, result.height], [5, 4]);
  assert.deepEqual(draws, [[source, -2, -1]]);
});

test("Peel Club keeps delivery receipts without retaining the original browser selection", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const { steps } = JSON.parse(read("cove-startup.json"));
  const migrate = step => step.forEach(({ sql }) => db.exec(sql));
  migrate(steps[0]);
  db.prepare("INSERT INTO deliveries VALUES (?, ?)").run("delivered", "Original selection");
  db.prepare("INSERT INTO stickers VALUES (?, ?, ?, ?, ?, ?)").run("a", "Pals", "", "{}", "", 1);
  steps.slice(1).forEach(migrate);
  assert.deepEqual(db.prepare("PRAGMA table_info(deliveries)").all().map(row => row.name), ["id"]);
  assert.equal(db.prepare("SELECT id FROM deliveries").get().id, "delivered");
  assert.equal(db.prepare("SELECT name FROM stickers").get().name, "Pals");
  assert.throws(() => db.prepare("INSERT INTO deliveries VALUES (?)").run("delivered"), /UNIQUE/);
});

test("Peel Club exports one PNG at a time and retries after cancellation", async () => {
  const window = {};
  runInNewContext(read("sheet.js"), { window, cove: window });
  const dataUrl = "data:image/png;base64,aQ==";
  const save = () => window.savePNG(dataUrl, "en");
  assert.equal((await save()).status, "mac");
  const calls = [];
  window.cove = window;
  window.supports = key => key === "media.export";
  window.ui = { getContext: () => ({ nativeFileDialogs: true }) };
  window.media = {
    async export({ name, dataUrl }) {
      calls.push({ name, dataUrl });
      return { downloaded: calls.length > 1 };
    },
  };
  const first = save();
  assert.equal((await save()).status, "processing");
  assert.equal((await first).status, "cancelled");
  assert.equal((await save()).status, "ready");
  assert.deepEqual(calls, Array(2).fill({ name: "Peel-Club.png", dataUrl }));
});
