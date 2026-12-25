import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const packageRoot = new URL(
  "../apps/cove/flick/versions/1.5.0/package/",
  import.meta.url,
);
const source = ["core.js", "theatre.js", "foley.js", "vault.js"]
  .map((name) => readFileSync(new URL(name, packageRoot), "utf8"))
  .join("\n");

// The real save and restore paths run against an isolated shelf. Only browser
// callbacks, the photo decoder and the host consent surface are substitutes.
function editor(cove) {
  const ui = { actions: {}, downloads: [] };
  const api = runInNewContext(
    source +
      `
 let session = 0, tab, onion;
 function modal(title,body,actions){ ui.body = body; ui.actions = actions; return ++session }
 function stop(){}
 function closeSheet(){ ++session; ui.actions = {} }
 function render(){}
 function saveFailure(){ui.failure=true}
 function previewDownload(name,url){ui.downloads.push(decodeURIComponent(url.slice(url.indexOf(",")+1)))}
 const btn = () => "", foot = () => "", choice = () => "", label = x => x;
 ({blank,addReel,openReel,transaction,getCuts,timeTravel,keep,settlePhotos,
   freshFelt,readSound,storeSound,foleyRestore,foleyMemory,protectedSoundIds,
   saveProject,receiveProject,readProjects,verifyReel,vault,reel,
   snapshot:()=>structuredClone(shelf), photoCount:()=>memory.size,
   pickups:()=>[...waitingPhotos]})
 `,
    {
      window: { cove },
      crypto: { randomUUID },
      TextEncoder,
      TextDecoder,
      structuredClone,
      atob,
      btoa,
      ui,
      innerWidth: 960,
      Image: class {
        async decode() {}
      },
    },
  );
  return { ...api, ui };
}

const still =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
const track = (asset) => ({
  asset,
  name: "Silent test",
  in: 0,
  out: 0.01,
  start: 0,
  gain: 90,
  muted: false,
  repeat: false,
});
const silence = (count) => Buffer.alloc(count * 2).toString("base64");

test("Flick vault · split project restores in reverse order and remaps shared media once", async () => {
  const e = editor();
  const photo = await e.keep(still);
  const pcm = silence(300000),
    asset = await e.storeSound(pcm);
  const p = e.blank("Home \u2606");
  p.frames = [
    { photo, h: 2, title: "\u98ce" },
    { photo },
    { fox: 0 },
    e.freshFelt("bunny"),
  ];
  p.tracks = [track(asset), { ...track(asset), start: 0.14 }];
  p.beats = [{ line: "Hop", seconds: 2 }];
  await e.addReel(p);
  const before = e.snapshot();
  await e.saveProject();
  await e.ui.actions.part(0);
  await e.ui.actions.part(1);
  const [a, b] = e.ui.downloads;
  assert.equal(JSON.parse(a).length, 2);
  assert.ok([a, b].every((raw) => Buffer.byteLength(raw) <= 1048576));
  assert.deepEqual(e.snapshot(), before);
  const viewer = editor();
  const untouched = viewer.snapshot();
  await viewer.receiveProject([b]);
  assert.deepEqual(viewer.snapshot(), untouched);
  assert.equal(viewer.photoCount(), 0);
  await viewer.receiveProject([a]);
  assert.deepEqual(viewer.snapshot(), untouched);
  assert.equal(viewer.foleyMemory.size, 0);
  await viewer.ui.actions.ok();
  const out = viewer.reel();
  assert.notEqual(out.id, p.id);
  assert.equal(viewer.snapshot().reels.length, 2);
  assert.equal(out.name, p.name);
  assert.equal(out.frames[0].title, p.frames[0].title);
  assert.equal(out.frames[0].h, 2);
  assert.equal(out.frames[2].fox, 0);
  assert.equal(out.frames[3].actor, "bunny");
  assert.equal(out.frames[0].photo, out.frames[1].photo);
  assert.notEqual(out.frames[0].photo, photo);
  assert.equal(viewer.photoCount(), 1);
  assert.equal(out.tracks[0].asset, out.tracks[1].asset);
  assert.notEqual(out.tracks[0].asset, asset);
  assert.equal(await viewer.readSound(out.tracks[0].asset), pcm);
  assert.equal(viewer.foleyMemory.size, 1);
  assert.equal(viewer.pickups().length, 0);
});

test("Flick vault · a failed upload leaves its successful predecessor available after reopening", async () => {
  const pickups = new Set(),
    uploaded = new Map();
  const cove = {
    ui: { getContext: () => ({}) },
    media: {
      put: async ({ dataUrl }) => {
        if (uploaded.size) throw Error("Storage full.");
        const id = randomUUID();
        uploaded.set(id, dataUrl);
        return { id };
      },
    },
    sql: {
      async execute(sql, [key]) {
        if (sql.includes("INTO pickups")) pickups.add(key);
        else if (sql.includes("DELETE FROM pickups")) pickups.delete(key);
        else assert.match(sql, /INTO cabinet/);
        return { changes: 1 };
      },
      async query(sql) {
        if (sql.includes("FROM cuts")) return [];
        if (sql.includes("FROM pickups"))
          return [...pickups].map((photo) => ({ photo }));
        assert.fail("Unexpected query " + sql);
      },
    },
  };
  const e = editor(cove),
    before = e.snapshot();
  const first = await e.keep(still);
  await assert.rejects(e.keep(still), /Storage full/);
  assert.deepEqual(e.snapshot(), before);
  assert.equal(pickups.has(first), true);
  const next = editor(cove);
  await next.vault();
  await next.ui.actions.recover();
  assert.equal(next.reel().frames[0].photo, first);
  assert.equal(next.reel().frames.length, 1);
  assert.equal(next.snapshot().reels.length, 2);
  assert.equal(uploaded.size, 1);
});

test("Flick vault · incomplete sound restore discards its staged clips without touching previous ones", async () => {
  const e = editor();
  const id = await e.storeSound(silence(480));
  const first = randomUUID(),
    second = randomUUID();
  const p = {
    ...e.blank("Sound check"),
    tracks: [track(first), track(second)],
  };
  await assert.rejects(
    e.foleyRestore(p, { [first]: silence(480), [second]: silence(2) }),
  );
  assert.equal(e.foleyMemory.size, 1);
  assert.equal(await e.readSound(id), silence(480));
  assert.deepEqual(
    p.tracks.map((t) => t.asset),
    [first, second],
  );
});

test("Flick vault · edits preserve independent undo history and ten rotating recovery cuts", async () => {
  const e = editor(),
    a = e.blank("First");
  const clip = await e.storeSound(silence(480));
  a.tracks = [track(clip)];
  await e.addReel(a);
  await e.transaction((p) => {
    p.name = "First cut";
    p.tracks = [];
  });
  assert.equal((await e.protectedSoundIds()).has(clip), true);
  const b = e.blank("Second");
  await e.addReel(b);
  await e.transaction((p) => {
    p.name = "Second cut";
  });
  e.openReel(a.id);
  await e.timeTravel(true);
  assert.equal(e.reel().name, "First");
  e.openReel(b.id);
  await e.timeTravel(true);
  assert.equal(e.reel().name, "Second");
  for (let i = 0; i < 13; i++)
    await e.transaction((p) => {
      p.name = "Cut " + i;
    });
  const cuts = await e.getCuts();
  assert.equal(cuts.length, 10);
  assert.deepEqual(
    Array.from(cuts, (c) => c.p.name).sort(),
    Array.from({ length: 10 }, (_, i) => "Cut " + (i + 2)).sort(),
  );
});

test("Flick vault · unknown formats, unbound references and invalid timing never change the shelf", async () => {
  const e = editor(),
    before = e.snapshot();
  const p = e.blank("Draft");
  for (const fields of [
    { frames: [{ actor: "unknown" }] },
    { frames: [{ photo: 2 }] },
    { frames: [{ photo: 0, fox: 0 }] },
    { frames: [{ fox: 40 }] },
    { frames: [{ fox: 2, h: 0 }] },
    { fps: 25 },
    { mode: "invalid" },
    { format: "unsupported" },
    { beats: [{ line: "a", seconds: -1 }] },
    { tracks: [{ ...track(randomUUID()), gain: 500 }] },
  ])
    assert.throws(() => e.verifyReel({ ...p, ...fields }, [still]));
  const part = {
    format: "flick/1",
    key: randomUUID(),
    part: 0,
    length: 1,
    chunk: "",
  };
  for (const fields of [
    { format: "flick/2" },
    { part: 9 },
    { length: 0 },
    { chunk: "not a project" },
  ]) {
    await assert.rejects(
      e.receiveProject([JSON.stringify({ ...part, ...fields })]),
    );
  }
  await assert.rejects(e.readProjects([{ size: 1048577 }]));
  assert.deepEqual(e.snapshot(), before);
  assert.equal(e.photoCount(), 0);
  assert.equal(e.foleyMemory.size, 0);
});

// Construct a valid envelope and split it inside a UTF-8 code point.
function splitPayload(payload) {
  const key = randomUUID(),
    body = Buffer.from(JSON.stringify(payload));
  const pivot = body.indexOf(Buffer.from("\u2606"));
  const at = pivot > 0 ? pivot + 1 : Math.floor(body.length / 2);
  return [body.subarray(0, at), body.subarray(at)].map((raw, part) =>
    JSON.stringify({
      format: "flick/1",
      key,
      part,
      length: 2,
      chunk: raw.toString("base64"),
    }),
  );
}
test("Flick vault · mixed files and conflicting duplicates do not replace a pending restore", async () => {
  const e = editor(),
    p = e.blank("Tiny \u2606");
  p.frames = [
    {
      ...e.freshFelt("cat"),
      title: "Ready",
      font: "Mono",
      outline: true,
      typewriter: true,
      tx: 12,
      ty: 84,
    },
    { puppet: 2, x: 42, y: 16, pose: 2, transition: "wipe" },
  ];
  p.format = "classic";
  const [first, last] = splitPayload({ p, pictures: [] });
  const other = splitPayload({ p, pictures: [] });
  await assert.rejects(
    e.receiveProject([first, other[1]]),
    /different projects/,
  );
  await e.receiveProject([first, first]);
  await assert.rejects(e.receiveProject([other[1]]), /different projects/);
  await assert.rejects(
    e.receiveProject([JSON.stringify({ ...JSON.parse(first), chunk: "YWJj" })]),
    /Conflicting/,
  );
  await e.receiveProject([last]);
  await e.ui.actions.ok();
  assert.equal(e.reel().name, p.name);
  assert.equal(e.reel().frames[0].tx, 12);
  assert.equal(e.reel().frames[1].transition, "wipe");
});
test("Flick vault · malformed layers and unknown data fail before importing media", async () => {
  const e = editor(),
    p = e.blank("Checks"),
    id = randomUUID();
  p.frames = [{ photo: 0 }];
  for (const overrides of [
    { p: { ...p, idea: {} } },
    { p: { ...p, unknown: true } },
    { p: { ...p, beats: [{ seconds: 2, line: "Hold", done: "no" }] } },
    { p: { ...p, frames: [{ photo: 0, font: "Other" }] } },
    { p: { ...p, frames: [{ photo: 0, transition: "unknown" }] } },
    { p: { ...p, frames: [{ photo: 0 }, { actor: "fox" }] } },
    {
      p: {
        ...p,
        frames: [{ photo: 0 }, { ...e.freshFelt("bear"), soft: -50 }],
      },
    },
    {
      p: { ...p, frames: [{ photo: 0 }, { ...e.freshFelt("bear"), face: 9 }] },
    },
    { pictures: ["not an image"] },
    { pictures: [still, still] },
    { p: { ...p, tracks: [track(id)] }, sounds: { [id]: silence(3) } },
    { sounds: { [id]: silence(300) } },
  ])
    await assert.rejects(
      e.receiveProject(splitPayload({ p, pictures: [still], ...overrides })),
    );
  assert.equal(e.snapshot().reels.length, 1);
  assert.equal(e.photoCount(), 0);
  assert.equal(e.foleyMemory.size, 0);
});
test("Flick vault · full shelf stops restore before the first upload", async () => {
  const e = editor(),
    p = e.blank("Copy");
  p.frames = [{ photo: 0 }];
  for (let i = 0; i < 15; i++) await e.addReel(e.blank("Existing"));
  await e.receiveProject(splitPayload({ p, pictures: [still] }));
  await assert.rejects(e.ui.actions.ok(), /16 reels/);
  assert.equal(e.snapshot().reels.length, 16);
  assert.equal(e.photoCount(), 0);
});
test("Flick vault · phone settlement uses update-only SQL and never removes a photo", async () => {
  const uploaded = new Set();
  let writes = 0;
  const e = editor({
    ui: {
      getContext: () => ({ phone: true, connected: true, phoneCanEdit: true }),
    },
    media: { put: async () => ({ id: randomUUID() }) },
    sql: {
      execute: async (sql, [key]) => {
        if (sql.startsWith("INSERT INTO pickups")) uploaded.add(key);
        else if (sql.startsWith("UPDATE pickups SET stamp=0"))
          uploaded.delete(key);
        else assert.match(sql, /INTO cabinet/);
        writes++;
        return { changes: 1 };
      },
    },
  });
  const photo = await e.keep(still);
  assert.equal(uploaded.size, 1);
  await e.addReel({ ...e.blank("Paired"), frames: [{ photo }] });
  assert.equal(uploaded.size, 0);
  assert.equal(writes, 3);
});
