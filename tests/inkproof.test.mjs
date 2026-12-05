import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
function source(version, file) {
  return readFileSync(
    new URL(
      `../apps/cove/inkproof/versions/${version}/package/${file}`,
      import.meta.url,
    ),
    "utf8",
  );
}
const { ink, locales, art } = runInNewContext(
  source("1.3.0", "locale.js") +
    "\n" +
    source("1.3.0", "artwork.js") +
    "\n" +
    source("1.3.0", "proof.js") +
    "\n({ ink: Ink, locales: InkLocale, art: Artwork });",
  { atob },
);
test("a reviewed human-readable selection reproduces its original two proofs", () => {
  const project = ink.fresh();
  Object.assign(project, {
    language: "zh",
    layout: "ticket",
    active: "B",
    caption: "",
    name: "初夏",
    title: "MARÉ · 夏",
  });
  project.locks[2] = true;
  const item = { label: project.name, content: ink.attachment(project) };
  const snapshot = ink.fromAttachment(item);
  assert.deepEqual(snapshot, project);
  project.proofs.B[1] = "#000000";
  assert.notEqual(snapshot.proofs.B[1], project.proofs.B[1]);
  assert.equal(
    ink.fromAttachment({
      ...item,
      content: item.content.replace("#FF895E", "invalid"),
    }),
    null,
  );
});
test("exported semantic colors can be edited in another tool and reimported without losing the alternate proof", () => {
  const p = ink.fresh();
  p.active = "B";
  p.locks[0] = true;
  const tokens = ink.fileFor(p);
  tokens.accent.$value = "#aabbcc";
  tokens.background.$value = "#FFCCDD";
  const restored = ink.readFile(tokens, p);
  assert.equal(restored.proofs.B[1], "#AABBCC");
  assert.equal(restored.proofs.A[1], p.proofs.A[1]);
  assert.equal(restored.proofs.A[0], "#FFCCDD");
  assert.equal(p.proofs.A[0], "#26152D");
  assert.equal(ink.readFile({ ...tokens, text: "bad" }, p), null);
  assert.equal(
    ink.readFile(
      {
        background: "#000000",
        accent: "#101010",
        text: "#ffffff",
        paper: "#eeeeee",
      },
      p,
    ).proofs.B[2],
    "#FFFFFF",
  );
});
test("contrast uses the ordered sRGB luminances regardless of ink order", () => {
  assert.equal(ink.contrast("#FFFFFF", "#000000"), 21);
  assert.equal(ink.contrast("#CCCCCC", "#CCCCCC"), 1);
  const p = ink.fresh();
  assert.equal(ink.contrast(p.proofs.A[0], p.proofs.A[2]).toFixed(2), "14.24");
});

test("all nine interface languages cover every message and round-trip proof selections and files", () => {
  const ids = Object.keys(locales.languages);
  assert.deepEqual(ids, [
    "en",
    "zh",
    "zh-TW",
    "ja",
    "ko",
    "es",
    "fr",
    "de",
    "pt-BR",
  ]);
  assert.equal(ink.fresh().language, "en");
  const en = locales.text("en", "roles");
  assert.equal(en.length, 4);
  const keys = new Set(
    [
      ...(
        source("1.3.0", "studio.js") +
        source("1.3.0", "inline.js") +
        source("1.3.0", "art-editor.js") +
        source("1.3.0", "print.js")
      ).matchAll(/(?:\bt\(|InkLocale.text\(p.language, )"([a-zA-Z]+)"/g),
    ].map((match) => match[1]),
  );
  for (const match of source("1.3.0", "index.html").matchAll(
    /data-(?:t|title)="(\w+)"/g,
  ))
    keys.add(match[1]);
  for (const key of [
    "lock",
    "unlock",
    "noMatches",
    "empty",
    "savedLabel",
    "current",
    "importReview",
    "photoReview",
    "noSelection",
    "zoomArt",
    "positionX",
    "positionY",
    ...ink.layouts,
  ])
    keys.add(key);
  for (const id of ids) {
    for (const key of keys) {
      const value = locales.text(id, key);
      if (Array.isArray(locales.text("en", key))) {
        assert.equal(value.length, locales.text("en", key).length);
        assert.ok(value.every((v) => typeof v === "string" && v.length));
      } else
        assert.ok(typeof value === "string" && value.length, id + " · " + key);
    }
    const project = ink.fresh();
    Object.assign(project, {
      language: id,
      title: "Été · 夏",
      layout: "ticket",
      active: "B",
      locks: [true, false, true, false],
    });
    const result = ink.fromAttachment({
      label: project.name,
      content: ink.attachment(project),
    });
    assert.deepEqual(
      JSON.parse(JSON.stringify(result)),
      JSON.parse(JSON.stringify(project)),
    );
    assert.equal(ink.readFile(ink.fileFor(project), project).language, id);
  }
  assert.equal(locales.resolve("zh-CN"), "zh");
  assert.equal(locales.resolve("constructor"), "en");
  assert.equal(locales.ratio("fr", 1.5), "1,50:1");
});
test("1.0 historical selections open in their original language after upgrade", () => {
  const legacy = runInNewContext(source("1.0.0", "proof.js") + "\nInk;");
  for (const language of ["en", "zh"]) {
    const p = legacy.fresh();
    Object.assign(p, {
      language,
      layout: "card",
      active: "B",
      locks: [false, true, false, true],
    });
    const parsed = ink.fromAttachment({
      label: p.name,
      content: legacy.attachment(p),
    });
    assert.deepEqual(
      JSON.parse(JSON.stringify(parsed)),
      JSON.parse(JSON.stringify(p)),
    );
  }
});

test("image editions share only their bounded color study and retain edits in portable tokens", () => {
  const prefix = "data:image/webp;base64,";
  const raw = Buffer.alloc(40);
  raw.write("RIFF", 0);
  raw.write("WEBPVP8X", 8);
  raw[24] = 47;
  raw[27] = 35;
  const source = prefix + raw.toString("base64");
  const preview = source;
  const p = ink.record({
    ...ink.fresh(),
    imageSource: source,
    artwork: { preview, crop: { x: 10, y: 96, zoom: 150 } },
  });
  assert.ok(p);
  const item = { label: p.name, content: ink.attachment(p) };
  assert.ok(!item.content.includes("data:image"));
  assert.ok(item.content.includes("Image preview/1 (WebP)"));
  const frozen = ink.fromAttachment(item);
  assert.equal(frozen.artwork.preview, preview);
  assert.equal(frozen.imageSource, undefined);
  assert.deepEqual(ink.readFile(ink.fileFor(p), ink.fresh()), p);
  p.artwork.crop.zoom = 220;
  assert.equal(frozen.artwork.preview, preview);
  assert.equal(
    ink.fromAttachment({ ...item, content: item.content + "?" }),
    null,
  );
  assert.equal(
    ink.record({ ...p, imageSource: "https://example.com/file.webp" }),
    null,
  );
  const invalid = ink.fileFor({
    ...p,
    imageSource: "data:image/webp;base64,YWJj",
  });
  assert.equal(ink.readFile(invalid, p), null);
  raw[26] = 1;
  assert.equal(art.isSource(prefix + raw.toString("base64")), false);
});

test("PNG fallback previews preserve transparency and use the same frozen record format", () => {
  const data = Buffer.alloc(40);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(data);
  data.write("IHDR", 12);
  data.writeUInt32BE(64, 16);
  data.writeUInt32BE(48, 20);
  const preview = "data:image/png;base64," + data.toString("base64");
  assert.ok(art.isPreview(preview));
  assert.equal(
    art.readPreview(art.encodePreview(preview).split("\n")),
    preview,
  );
});

test("1.4 freezes a full-size native or compact legacy crop without embedding the original", () => {
  const { ink, art } = runInNewContext(
    ["locale.js", "artwork.js", "proof.js"].map(file => source("1.4.0", file)).join("\n") +
      "\n({ ink: Ink, art: Artwork });", { atob },
  );
  const bytes = Buffer.alloc(1024);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes);
  bytes.write("IHDR", 12);
  bytes.writeUInt32BE(520, 16);
  bytes.writeUInt32BE(390, 20);
  const preview = "data:image/png;base64," + bytes.toString("base64");
  assert.equal(art.isPreview(preview), false);
  assert.equal(art.isCardPreview(preview), true);
  const p = ink.fresh();
  const item = { label: p.name, content: ink.attachment(p, null), thumbnail: preview };
  assert.equal(ink.fromAttachment(item).artwork.preview, preview);
  assert.equal(ink.fromAttachment(item).imageSource, undefined);
  assert.ok(!item.content.includes("Image preview"));
  assert.equal(ink.fromAttachment({ label: p.name, content: ink.attachment(p, preview) }).artwork.preview, preview);
  assert.equal(ink.fromAttachment({ ...item, thumbnail: "https://example.test/photo.png" }), null);
  bytes.writeUInt32BE(1024, 16);
  bytes.writeUInt32BE(768, 20);
  assert.equal(art.isCardPreview("data:image/png;base64," + bytes.toString("base64")), false);
});

test("photo palette B samples the crop, keeps locked inks and gives monochrome subjects readable type", () => {
  let sample = new Uint8ClampedArray(120 * 90 * 4);
  let cropDraw;
  const ctx = {
    getImageData: () => ({ data: sample }),
    drawImage: (...args) => { cropDraw = args; },
  };
  const { artwork, ink } = runInNewContext(
    ["locale.js", "artwork.js", "proof.js"].map(file => source("1.5.0", file)).join("\n") +
      "\n({ artwork: Artwork, ink: Ink });",
    { document: { createElement: () => ({ getContext: () => ctx }) } },
  );
  const image = { naturalWidth: 400, naturalHeight: 200 };
  const project = ink.fresh();
  project.locks[1] = true;
  const original = JSON.stringify(project);
  for (let i = 0; i < sample.length; i += 4) {
    sample.set(i % 8 === 0 ? [95, 95, 95, 255] : [255, 0, 0, 0], i);
  }
  const colors = artwork.paletteFromCrop(image, { zoom: 200, x: 100, y: 0 }, project);
  assert.equal(JSON.stringify(project), original);
  assert.equal(colors[1], project.proofs.B[1]);
  assert(ink.contrast(colors[2], colors[0]) >= 4.5);
  assert(ink.contrast(colors[3], colors[0]) >= 4.5);
  assert.deepEqual(cropDraw.slice(4), [100, 0, 0, 120, 90]);
  assert(Math.abs(cropDraw[1] - (400 - 400 / 3)) < 1e-6);
  // Hidden red pixels cannot tint the sampled gray headline or paper.
  for (const i of [0, 2, 3]) assert.match(colors[i], /^#([0-9A-F]{2})\1\1$/);
  sample.fill(0);
  assert.throws(() => artwork.paletteFromCrop(image, artwork.defaultCrop, project), /pixels|pixels in|opaque|color|visible/i);
});

function draftKit(globals = {}) {
  const scripts = ["locale.js", "artwork.js", "proof.js", "drafts.js"];
  return runInNewContext(
    scripts.map((file) => source("1.6.0", file)).join("\n") + "\n({ ink: Ink, drafts: Drafts });",
    { atob, crypto, ...globals },
  );
}

test("token export is an allowlist even for photo projects, and legacy project exports still import", () => {
  const { ink } = draftKit();
  const p = ink.fresh();
  const bytes = Buffer.alloc(40);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes);
  bytes.write("IHDR", 12);
  bytes.writeUInt32BE(64, 16);
  bytes.writeUInt32BE(48, 20);
  const image = "data:image/png;base64," + bytes.toString("base64");
  p.artwork = { preview: image, crop: { x: 36, y: 80, zoom: 220 } };
  p.imageSource = image;
  p.active = "B";
  const tokens = ink.fileFor(p);
  assert.deepEqual(Object.keys(tokens), ["background", "accent", "text", "paper"]);
  for (const [i, token] of Object.values(tokens).entries()) {
    assert.deepEqual({ ...token }, { $type: "color", $value: p.proofs.B[i] });
  }
  assert.deepEqual(ink.readFile(p, ink.fresh()), ink.record(p));
  assert.deepEqual(
    ink.readFile({ ...tokens, $extensions: { "io.hicove.inkproof": p } }, ink.fresh()),
    ink.record(p),
  );
});

test("concurrent proof edits merge by ink while a lock protects the pair", () => {
  const { drafts, ink } = draftKit();
  const base = ink.fresh(), mine = ink.record(base), other = ink.record(base);
  mine.proofs.A[1] = "#FFFFFF";
  other.proofs.B[1] = "#AAAAAA";
  other.layout = "ticket";
  const both = drafts.merge(base, mine, other);
  assert.equal(both.conflict, false);
  assert.equal(both.value.proofs.A[1], "#FFFFFF");
  assert.equal(both.value.proofs.B[1], "#AAAAAA");
  assert.equal(both.value.layout, "ticket");
  mine.locks[1] = true;
  mine.proofs.B[1] = mine.proofs.A[1];
  const locked = drafts.merge(base, mine, other);
  assert.equal(locked.conflict, true);
  assert.equal(locked.value.proofs.B[1], locked.value.proofs.A[1]);
});

test("switching and conflicting saves archive the displaced draft atomically, even with a stale editor", async () => {
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(":memory:");
  const sql = {
    query: async (text, params = []) => db.prepare(text).all(...params),
    execute: async (text, params) => db.prepare(text).run(...params),
    transaction: async (batch) => {
      db.exec("BEGIN");
      try {
        for (const { sql, params } of batch) db.prepare(sql).run(...params);
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
  try {
    db.exec("CREATE TABLE studio(id INTEGER PRIMARY KEY, payload TEXT NOT NULL, revision INTEGER, draft_id TEXT, image_source TEXT);" +
      "CREATE TABLE editions(id TEXT PRIMARY KEY, name TEXT, payload TEXT, updated INTEGER, image_source TEXT, reason TEXT)");
    const { drafts, ink } = draftKit({ cove: { sql } });
    db.prepare("INSERT INTO studio VALUES(1,?,0,'original',NULL)").run(JSON.stringify(ink.fresh()));
    const start = await drafts.read();
    await Promise.all([
      drafts.save(start, { ...start.value, title: "Panel title" }),
      drafts.save(start, { ...start.value, layout: "card" }),
    ]);
    assert.equal((await drafts.read()).value.layout, "card");
    await drafts.save(start, { ...start.value, title: "Page title" });
    await drafts.replace(ink.fresh());
    await drafts.save(start, { ...start.value, title: "Late edit" });
    assert.equal((await drafts.read()).value.title, ink.fresh().title);
    const archive = db.prepare("SELECT payload,reason FROM editions ORDER BY rowid").all();
    assert.deepEqual(archive.map((r) => [JSON.parse(r.payload).title, r.reason]), [
      ["Panel title", "otherView"], ["Page title", "previousDraft"], ["Late edit", "otherView"],
    ]);
    const before = await drafts.read();
    db.exec("CREATE TRIGGER refuse_backup BEFORE INSERT ON editions BEGIN SELECT RAISE(ABORT,'quota'); END");
    await assert.rejects(drafts.replace({ ...before.value, title: "new" }), /quota/);
    assert.deepEqual(await drafts.read(), before);
  } finally { db.close(); }
});

test("Retina saved prints reopen inline without expanding photo import limits", () => {
  const artwork = runInNewContext(source("1.7.0", "artwork.js") + "\nArtwork", { atob });
  function pngURL(width, length) {
    const bytes = Buffer.alloc(length);
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes);
    bytes.write("IHDR", 12);
    bytes.writeUInt32BE(width, 16);
    bytes.writeUInt32BE(1173, 20);
    return "data:image/png;base64," + bytes.toString("base64");
  }
  const retina = pngURL(2560, 160 * 1024);
  assert.equal(artwork.isSavedPrint(retina), true);
  assert.equal(artwork.isSource(retina), false);
  assert.equal(artwork.isSavedPrint(pngURL(2561, 64)), false);
  assert.equal(artwork.isSavedPrint(pngURL(2560, 160 * 1024 + 3)), false);
});
