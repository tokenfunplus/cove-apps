import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { runInNewContext } from "node:vm";
const folder = new URL(
  "../apps/cove/flick/versions/1.5.1/package/",
  import.meta.url,
);
const read = (name) => readFileSync(new URL(name, folder), "utf8");
const load = (cove, browser = {}) =>
  runInNewContext(
    read("core.js") +
      "\n" +
      read("cinema.js") +
      "\n({ticks, runs, seconds, example, blank, report, check, photoSet, migration, writable, write, canExport, filmEncoder})",
    {
      window: { cove, ...browser },
      outputSize: () => [1280, 720],
      crypto: { randomUUID },
      TextEncoder,
      structuredClone,
    },
  );
test("Flick · only unknown legacy formats use the compatibility defaults", () => {
  const ctx = {};
  const cove = {
    ui: { getContext: () => ctx },
    supports: (key) => key === "media.export",
    media: { export() {} },
  };
  const { canExport } = load(cove);
  const formats = [
    "image/png",
    "image/jpeg",
    "application/zip",
    "video/mp4",
    "video/webm",
  ];
  const allowed = () => formats.filter(canExport);
  assert.deepEqual(allowed(), formats);
  Object.assign(ctx, { phone: true, connected: true, phoneCanEdit: false });
  assert.deepEqual(allowed(), formats.slice(0, 3));
  ctx.mediaExportFormats = ["image/jpeg", "video/webm"];
  assert.deepEqual(allowed(), ctx.mediaExportFormats);
  ctx.mediaExportFormats = [];
  assert.deepEqual(allowed(), []);
  ctx.mediaExportFormats = formats;
  cove.media.supportsExport = (type) => type === "video/mp4";
  cove.supports = () => true;
  assert.deepEqual(allowed(), ["video/mp4"]);
  ctx.connected = false;
  assert.deepEqual(allowed(), []);
  ctx.connected = true;
  cove.supports = (key) => key !== "media.export";
  assert.deepEqual(allowed(), []);
  assert.deepEqual(
    formats.filter(load().canExport),
    formats.filter((type) => type !== "application/zip"),
  );
  for (const file of ["cinema.js", "language.js"])
    assert.doesNotMatch(read(file), /HTTPS/i);
});
test("Flick · intersect bare host formats with audio and silent browser encoders", async () => {
  const probes = [];
  let available = ["video/webm"];
  const cove = {
    ui: { getContext: () => ({ phone: true, connected: true }) },
    supports: () => true,
    media: {
      export() {},
      supportsExport(type) {
        assert.doesNotMatch(type, /;/);
        return available.includes(type);
      },
    },
  };
  const browser = {
    VideoFrame: class {},
    VideoEncoder: {
      async isConfigSupported({ codec }) {
        probes.push(codec);
        return { supported: true };
      },
    },
    AudioData: class {},
    AudioEncoder: { isConfigSupported: async () => ({ supported: false }) },
    HTMLCanvasElement: class {
      captureStream() {}
    },
    MediaRecorder: {
      isTypeSupported(mime) {
        probes.push(mime);
        return mime.startsWith("video/webm;");
      },
    },
  };
  const { filmEncoder } = load(cove, browser);
  const p = { fps: 8 };
  assert.equal((await filmEncoder(p, true)).mime, "video/webm;codecs=vp8,opus");
  assert.equal((await filmEncoder(p, false)).mime, "video/webm;codecs=vp8");
  assert.deepEqual(probes, [
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp8",
  ]);
  available = ["video/mp4"];
  assert.equal((await filmEncoder(p, false)).config.codec, "avc1.42001f");
  assert.equal(await filmEncoder(p, true), undefined);
  available.push("video/webm");
  assert.equal((await filmEncoder(p, true)).mime, "video/webm;codecs=vp8,opus");
  available = [];
  probes.length = 0;
  assert.equal(await filmEncoder(p, false), undefined);
  assert.deepEqual(probes, []);
});
test("Flick · full pose banks, editable examples and startup migration", () => {
  const { example, seconds, migration } = load();
  const poses = { window: {} };
  runInNewContext(read("proofs.js"), poses);
  for (let i = 0; i < 40; i += 4)
    runInNewContext(read("strip-" + i + ".js"), poses);
  const data = poses.window.embeddedFox;
  const meadow = example(),
    moonrise = example(3);
  assert.equal(seconds(meadow), "3.00");
  assert.equal(seconds(moonrise), "2.00");
  assert.equal(data.length, 40);
  assert.deepEqual(
    [...meadow.frames, ...moonrise.frames].map((f) => f.fox),
    Array.from({ length: 40 }, (_, i) => i),
  );
  assert.equal(new Set(data).size, 40);
  for (const url of data)
    assert.ok(url.startsWith("data:image/jpeg;base64,/9j/"));
  const copy = example();
  copy.frames[0].h = 2;
  assert.equal(meadow.frames[0].h, undefined);
  assert.equal(
    JSON.stringify(migration),
    JSON.stringify(JSON.parse(read("cove-startup.json")).steps),
  );
});
test("Flick · timeline and AVC use identical exposure ticks with held endpoints", () => {
  const { blank, ticks, runs, seconds } = load();
  const p = blank("Turn");
  p.mode = "bounce";
  p.fps = 7;
  assert.equal(seconds(p), "0.00");
  p.frames = [{ h: 2 }, {}];
  assert.deepEqual([...ticks(p)], [0, 0, 1]);
  p.frames.push({ h: 3 }, { h: 2 });
  const t = [0, 0, 1, 2, 2, 2, 3, 3, 2, 2, 2, 1];
  assert.deepEqual([...ticks(p)], t);
  assert.equal(seconds(p), "1.71");
  assert.deepEqual(
    Array.from(runs(p), ({ i, hold }) => Array(hold).fill(i)).flat(),
    t,
  );
  p.mode = "once";
  assert.deepEqual([...ticks(p)], t.slice(0, 8));
  p.mode = "loop";
  assert.deepEqual([...ticks(p)], t.slice(0, 8));
});
test("Flick · private media and draft ideas stay out of Chat context", () => {
  const { blank, report, check, photoSet } = load();
  const p = blank("Runner");
  p.idea = "private draft";
  p.beats = [{ seconds: 2, line: "Jump" }];
  p.frames = [
    { photo: "private-reference", title: "Run" },
    { photo: "private-reference", h: 3 },
  ];
  const s = { reels: [p], bin: [] };
  assert.deepEqual([...photoSet(s)], ["private-reference"]);
  assert.doesNotMatch(report(p), /private/);
  assert.match(report(p), /Jump/);
  assert.match(report(p), /#1 Run/);
  assert.match(report(p), /1 3/);
  p.frames = Array(144).fill({ fox: 1 });
  assert.doesNotThrow(() => check(s));
  p.frames.push({});
  assert.throws(() => check(s), /144/);
  assert.throws(() => check({ reels: Array(17).fill(blank("r")) }), /16 reels/);
});
test("Flick · disconnected phone and stale revision cannot overwrite a reel", async () => {
  const ctx = { phone: true, phoneCanEdit: true, connected: false };
  let calls = 0;
  const { write } = load({
    ui: { getContext: () => ctx },
    sql: {
      execute: async (sql, params) => {
        calls++;
        assert.match(sql, /AND revision=\?/);
        assert.equal(params[1], 12);
        return { changes: 0 };
      },
    },
  });
  const s = { reels: [], bin: [] };
  await assert.rejects(write(s, 12), /Read only/);
  assert.equal(calls, 0);
  ctx.connected = true;
  await assert.rejects(write(s, 12), /Another view/);
  assert.equal(calls, 1);
});
test("Flick · custom controls on all surfaces", () => {
  for (const name of readdirSync(folder).filter(
    (name) =>
      /\.(html|js)$/.test(name) && !/^(cast-|strip-|proofs\.)/.test(name),
  )) {
    const ui = read(name);
    assert.doesNotMatch(
      ui,
      /<(?:button|input|select|textarea|dialog|progress|meter|details)\b|(?:alert|confirm|prompt)\s*\(/i,
      name,
    );
  }
});
