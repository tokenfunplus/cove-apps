import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { runInNewContext } from "node:vm";

const root = new URL("../apps/cove/loop-soup/versions/1.1.0/package/", import.meta.url);
const read = name => readFileSync(new URL(name, root), "utf8");
const languages = "globalThis.window = globalThis;\n" + read("en.js") + "\n" + read("languages.js");
const { cardFields, savedReference } = runInNewContext(
  languages + "\n" + read("inline.js") + "\n({ cardFields, savedReference })",
  { cove: { ui: { getContext: () => ({}) } }, document: { getElementById: () => ({}) } },
);

test("Loop Soup reviews the selected cut first and preserves its caption and ID in every language", async t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const sql = { query: (query, params) => db.prepare(query).all(...params) };
  const app = runInNewContext(
    [languages, read("film.js"), read("store.js"), `
      const t = key => words[prefs.lang][key];
      activeVersion = 1;
      ({ migration, prefs, reviewItems, cat, base })
    `].join("\n"),
    { Image: class {}, matchMedia: () => ({ matches: false }), cove: { sql } },
  );
  for (const { sql } of app.migration.flat()) db.exec(sql);
  const insert = db.prepare("INSERT INTO cuts(name,source,edit,created) VALUES(?,?,?,?)");
  const caption = 'Ready: "\u51fa\u767a" $&\nSaved version: #97 [ja]';
  const source = JSON.stringify(app.cat);
  const defaults = app.base(app.cat);
  const edit = { ...defaults, text: caption, limit: 512, mode: "reverse", plays: 2 };
  insert.run("Title #42", source, JSON.stringify(edit), 1);
  for (let i = 2; i <= 13; i++) insert.run("Newer", source, JSON.stringify(defaults), i);

  for (const lang of ["en", "zh", "ja", "ko"]) {
    app.prefs.lang = lang;
    const { items } = await app.reviewItems();
    const { caption: text, mode, limit, plays, duration } = cardFields(items[0]);
    assert.deepEqual({ ...savedReference(items[0].content) }, { id: "1", lang });
    assert.deepEqual([text, mode, limit, plays, duration], [caption, "reverse", 512, 2, 3]);
    assert.equal(cardFields(items[1]).caption, "");
  }
});

test("Loop Soup opens a 1.0 card with the original settings and one play", () => {
  const content = [
    "Loop Soup #8 [en]", 'Title: "Earlier take"', "Playback direction: Reverse",
    'Caption: "A 12 KiB sign"', "Target file size (KiB): 512 KiB", "Duration: 3.00 s", "FPS: 16",
  ].join("\n");
  assert.equal(savedReference(content).id, "8");
  assert.deepEqual({ ...cardFields({ content }) }, {
    caption: "A 12 KiB sign", mode: "reverse", limit: 512, duration: 3, fps: 16, plays: 1,
  });
});

test("Loop Soup keeps every selected photo on each fast bounce in the exported MP4", async () => {
  // Stand in for WebCodecs with one byte per photo. The app builds the actual MP4 sample tables and payload.
  class VideoFrame {
    constructor(canvas, { timestamp }) { this.id = canvas.id; this.timestamp = timestamp; }
    close() {}
  }
  class VideoEncoder {
    static isConfigSupported() { return { supported: true }; }
    constructor({ output }) { this.output = output; }
    configure() {}
    encode({ id, timestamp }, { keyFrame }) {
      this.output({ timestamp, type: keyFrame ? "key" : "delta", byteLength: 1, copyTo: bytes => bytes.set([id]) },
        { decoderConfig: { description: [1] } });
    }
    flush() {}
    close() {}
  }
  const canvas = { getContext: () => ({ canvas, save() {}, restore() {}, drawImage(id) { canvas.id = id; } }) };
  const { base, makeVideo } = runInNewContext(
    "globalThis.window = globalThis;\n" + read("codec.js") + "\n" + read("film.js") + "\n({ base, makeVideo })",
    {
      Image: class {}, Blob, TextEncoder, VideoEncoder, VideoFrame, performance, setTimeout,
      document: { createElement: () => canvas },
      FileReader: class { readAsDataURL(blob) { this.result = blob; this.onload(); } },
    },
  );
  const file = { kind: "photo", w: 160, h: 90, n: 5, frames: [1, 2, 3, 4, 5] };
  const edit = { ...base(file), a: 1, b: 3, order: [0, 2, 1, 3, 4], speed: 2, hold: 0.1, fps: 4, plays: 3 };
  const result = await makeVideo(file, edit, new AbortController().signal, () => {});
  assert.equal(result.seq.fps, 20);
  const bytes = Buffer.from(await result.dataUrl.arrayBuffer());
  const sampleCount = bytes.readUInt32BE(bytes.indexOf("stsz") + 12);
  const offset = bytes.readUInt32BE(bytes.indexOf("stco") + 12);
  assert.equal(sampleCount, 12);
  assert.deepEqual([...bytes.subarray(offset, offset + sampleCount)], [3, 2, 4, 2, 3, 2, 4, 2, 3, 2, 4, 2]);
});

test("Loop Soup allows an export at the KiB limit and blocks it one byte over", async () => {
  const limit = 64;
  const bytes = limit * 1024;
  const { base, cat, makeVideo } = runInNewContext(read("film.js") + "\n({ base, cat, makeVideo })", {
    Image: class {},
    SoupCodec: { encode: ({ plays }) => ({ size: plays === 1 ? bytes : bytes + 1 }) },
    FileReader: class { readAsDataURL() { this.result = "data:video/mp4;base64,AA=="; this.onload(); } },
  });
  const edit = { ...base(cat), edge: 160, quality: 25, limit };
  const render = plays => makeVideo(cat, { ...edit, plays }, new AbortController().signal, () => {});
  assert.ok((await render(1)).dataUrl);
  const over = await render(2);
  assert.equal(over.size, bytes + 1);
  assert.equal(over.dataUrl, null);
});
