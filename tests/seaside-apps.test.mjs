import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

const apps = [
  ["nami-rail", "1.4.0", ["railway"], []],
  ["poco-steps", "1.0.0", ["items"], ["ai.generate", "chat.attach"]],
  ["charm-club", "1.0.0", ["items"], ["images.generate", "images.removeBackground"]],
  ["kissa-25", "1.0.0", ["prefs", "seat", "visits"], ["ai.generate", "chat.attach"]],
];

function source(app, version) {
  return new URL("../apps/personal/" + app + "/versions/" + version + "/package/", import.meta.url);
}

for (const [app, version, tables, capabilities] of apps) {
  test(app + " opens a fresh local database with its published permissions", () => {
    const root = source(app, version);
    const json = (file) => JSON.parse(readFileSync(new URL(file, root), "utf8"));
    const manifest = json("manifest.json");
    assert.deepEqual(manifest.capabilities.toSorted(), capabilities);
    assert.equal(manifest.min_host_version, "0.1.0-beta.26");
    const db = new DatabaseSync(":memory:");
    try {
      for (const step of json("cove-startup.json").steps) {
        db.exec("BEGIN");
        for (const { sql, args = [] } of step) db.prepare(sql).run(...args);
        db.exec("COMMIT");
      }
      const rows = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name").all();
      assert.deepEqual(rows.map(row => row.name), tables);
      if (app === "kissa-25") {
        const seat = db.prepare("SELECT state FROM seat WHERE id = 1").get();
        assert.deepEqual(JSON.parse(seat.state), {});
      }
    } finally {
      db.close();
    }
  });
}

test("Kissa 25 credits every track included in its offline radio", () => {
  const root = source("kissa-25", "1.0.0");
  const credits = readFileSync(new URL("credits.txt", root), "utf8");
  assert.match(credits, /PeriTune/);
  assert.ok(credits.includes("https://creativecommons.org/licenses/by/4.0/"));
  const tracks = readdirSync(new URL("sound/", root)).filter(file => file.endsWith(".mp3"));
  assert.equal(tracks.length, 8);
  for (const file of tracks) assert.ok(credits.includes("sound/" + file), file);
});
