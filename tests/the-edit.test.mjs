import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import test from "node:test";
import { runInNewContext } from "node:vm";
import webp from "webp-wasm";

const version = v => new URL("../apps/personal/the-edit/versions/" + v + "/package/", import.meta.url);
const app = version("1.2.0");
const source = (file, dir = app) => readFileSync(new URL(file, dir), "utf8");
function data(lang = 0) {
  const code = ["catalog.js", "editorials.js", "editions.js", "stylist.js"].map(name => source(name)).join("\n");
  const state = { background: 0, counter: 292, own: {}, meta: {}, pins: Array(6).fill(false) };
  return runInNewContext(code + "\n;({ catalog, looks, stories, styleNames, styleLooks, styleOf, seasonOf, selectStories, briefs, capsuleLooks, tripItems, stylePieces, kitFor })",
    { lang, S: state, T: (...variants) => variants[lang], present: id => id != null });
}

test("The Edit keeps previous item IDs, saved portrait indices and startup schema", () => {
  const legacy = version("1.1.2");
  const { catalog, looks } = data();
  const old = runInNewContext(source("catalog.js", legacy) + "\n" +
    source("main.js", legacy).match(/^const looks=.*$/m)[0] + "\n;({ catalog, looks })");
  for (const [id, item] of Object.entries(old.catalog)) {
    assert.deepEqual(structuredClone(catalog[id]), structuredClone(item));
  }
  assert.deepEqual(structuredClone(looks.slice(0, old.looks.length)), structuredClone(old.looks));
  assert.equal(source("cove-startup.json"), source("cove-startup.json", legacy));
  assert.ok(Object.keys(catalog).every(id => +id < 20), "IDs 20 and higher belong to personal photos");
});

test("Eight style collections cover all stories, challenges and three-day wardrobes", () => {
  const { catalog, looks, stories, styleLooks, styleOf, capsuleLooks, tripItems } = data();
  assert.equal(Object.keys(catalog).length, 195);
  assert.equal(new Set(looks.map(row => row.join())).size, 292);
  const indices = Array.from(looks.keys());
  assert.deepEqual([...styleLooks(0)].sort((a, b) => a - b), indices);
  const check = row => {
    assert.equal(row.length, 6);
    row.forEach((id, slot) => assert.equal(catalog[id].slot, slot));
  };
  looks.forEach(check);
  assert.equal(stories.length, 292);
  for (const story of stories) {
    assert.equal(story.length, 6);
    assert.ok(story.every(text => text.trim()));
  }
  for (const lang of [0, 1, 2]) {
    const { styleNames, briefs } = data(lang);
    assert.equal(new Set(styleNames()).size, 9);
    assert.equal(briefs().length, 46);
    for (const [i, brief] of briefs().entries()) {
      assert.ok(brief.title.trim());
      const final = [...brief.start];
      for (const [slot, id] of brief.tasks) {
        assert.equal(catalog[id].slot, slot);
        final[slot] = id;
      }
      if (i < 6) continue;
      assert.equal(styleOf(brief.cover), i < 14 ? i - 5 : 1 + Math.floor((i - 14) / 4));
      assert.deepEqual(final, [...looks[brief.cover]]);
      assert.equal(brief.tasks.filter(([slot, id]) => brief.start[slot] !== id).length, 4);
    }
  }
  for (let style = 1; style <= 8; style++) {
    const photos = styleLooks(style);
    assert.ok(photos.length >= 35 && photos.every(i => styleOf(i) === style));
    const days = capsuleLooks(style);
    assert.equal(days.length, 3);
    assert.equal(new Set(days.map(f => f.outfit[1])).size, 3);
    assert.equal(tripItems(days).length, 10);
    days.forEach(f => {
      assert.equal(styleOf(f.ref), style);
      check(f.outfit);
    });
  }
});

test("The Edit includes decodable portraits and transparent cutouts in the 10–14 MiB image budget", async () => {
  const { catalog, looks } = data();
  const photos = looks.map((_, i) => 'look' + i + '.webp');
  const pieces = Object.values(catalog).map(item => item.src);
  const files = readdirSync(app).filter(name => name.endsWith(".webp"));
  assert.deepEqual(files.sort(), [...photos, ...pieces].sort());
  const digests = new Set();
  let bytes = 0;
  for (const name of files) {
    const raw = readFileSync(new URL(name, app));
    const key = createHash("sha256").update(raw).digest("hex");
    assert.ok(!digests.has(key), "Repeated image " + name);
    digests.add(key);
    bytes += raw.length;
    const { data, width, height } = await webp.decode(Uint8Array.from(raw));
    if (name.startsWith("look")) {
      assert.ok(height > width && height >= 720, name);
    } else {
      assert.ok(Math.max(width, height) >= 230, name);
      let clear = false, opaque = false;
      for (let i = 3; i < data.length && !(clear && opaque); i += 4) {
        clear ||= data[i] === 0;
        opaque ||= data[i] >= 250;
      }
      assert.ok(clear && opaque, name);
    }
  }
  assert.ok(bytes >= 10 * 1024 * 1024 && bytes < 14 * 1024 * 1024, String(bytes));
  assert.ok(readdirSync(app).length <= 512);
});

test("A seasonal issue has eight distinct new looks for every style and season", () => {
  const { catalog, looks, stories, styleOf, seasonOf, selectStories } = data();
  for (let lang = 0; lang < 3; lang++) {
    assert.equal(new Set(stories.map(row => row[lang])).size, stories.length);
  }
  for (let style = 1; style <= 8; style++) {
    for (let season = 1; season <= 4; season++) {
      const matches = selectStories({ style, season });
      assert.equal(matches.filter(i => i >= 36).length, 8);
      const grouped = [1, 2, 3, 4, 5].flatMap(occasion => selectStories({ style, season, occasion }));
      assert.deepEqual(grouped.sort(), [...matches].sort());
      for (const i of matches) {
        assert.equal(styleOf(i), style);
        assert.equal(seasonOf(i), season);
        if (i >= 36) assert.ok(looks[i].some(id => catalog[id].j >= 20));
      }
    }
  }
  for (const [key, piece] of Object.entries(catalog)) {
    const matches = selectStories({ piece: +key });
    if (piece.slot < 3 && piece.j >= 20) assert.ok(matches.length, piece.name[0]);
    assert.deepEqual([...matches].sort(), Array.from(looks.keys()).filter(i => looks[i].includes(+key)).sort());
  }
});

test("All 40 three-day wardrobes work across seasons and every piece has an example", () => {
  const { catalog, looks, styleOf, seasonOf, capsuleLooks, tripItems, stylePieces, kitFor } = data();
  const outfits = new Set(), used = new Set(looks.flat());
  for (let style = 1; style <= 8; style++) {
    const filter = stylePieces(style);
    for (let season = 0; season <= 4; season++) {
      const days = capsuleLooks(style, season);
      assert.equal(days.length, 3);
      assert.equal(new Set(days.map(day => day.outfit[1])).size, 3);
      assert.equal(tripItems(days).length, 10);
      for (const day of days) {
        assert.equal(styleOf(day.ref), style);
        if (season) assert.equal(seasonOf(day.ref), season);
        day.outfit.forEach((id, slot) => {
          assert.equal(catalog[id].slot, slot);
          assert.ok(filter.has(id), catalog[id].name[0]);
          used.add(id);
        });
        outfits.add(day.outfit.join());
      }
    }
  }
  assert.equal(outfits.size, 120);
  assert.equal(used.size, 195);
  for (const [id, { slot, j }] of Object.entries(catalog)) {
    if (slot < 3 || j < 12) continue;
    const kit = kitFor(+id);
    assert.ok(kit);
    assert.ok(tripItems(capsuleLooks(...kit)).includes(+id));
  }
});
