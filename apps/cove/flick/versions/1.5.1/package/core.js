"use strict";
const $ = (q) => document.querySelector(q),
  all = (q) => Array.from(document.querySelectorAll(q));
const host = window.cove,
  context = () => host?.ui.getContext() || {},
  can = (k) => !!host?.supports?.(k);
const clone = (x) => structuredClone(x),
  clamp = (n, a, b) => Math.min(b, Math.max(a, n)),
  pad = (n) => String(n).padStart(2, "0");
const uid = () => crypto.randomUUID(),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const MAX = 144,
  MAX_REELS = 16;
const migration = [
  [
    {
      sql: "CREATE TABLE cabinet(id INTEGER PRIMARY KEY, body TEXT NOT NULL, revision INTEGER NOT NULL)",
      params: [],
    },
  ],
  [
    {
      sql: "CREATE TABLE foley (id TEXT NOT NULL, part INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(id,part))",
      params: [],
    },
    {
      sql: "CREATE TABLE cuts (slot INTEGER PRIMARY KEY, stamp INTEGER NOT NULL, data TEXT NOT NULL)",
      params: [],
    },
    {
      sql: "CREATE TABLE pickups (photo TEXT PRIMARY KEY, stamp INTEGER NOT NULL)",
      params: [],
    },
    {
      sql: "CREATE TABLE controls (id INTEGER PRIMARY KEY, lang TEXT NOT NULL)",
      params: [],
    },
  ],
];
const blank = (name) => ({
  id: uid(),
  name,
  fps: 8,
  mode: "loop",
  frames: [],
  beats: [],
  idea: "",
});
function example(kind = 0) {
  const p = blank(
    ["Fox & Flutter", "Lunar Mail", "Clockwork Hop", "A Fallen Star"][kind],
  );
  if (kind === 3) {
    p.frames = Array.from({ length: 16 }, (_, i) => ({ fox: i + 24 }));
    p.beats = [
      { line: "Follow a little star as it rises.", seconds: 1 },
      { line: "Lean in and wave goodnight.", seconds: 1 },
    ];
    return p;
  }
  p.frames = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    if (!kind) return { fox: i };
    return kind === 1
      ? {
          puppet: 1,
          x: Math.round(640 - 290 * Math.cos(a)),
          y: Math.round(358 - 136 * Math.sin(a)),
          r: Math.round(34 * Math.sin(a)),
          pose: i % 3,
        }
      : {
          puppet: 2,
          x: Math.round(640 + 160 * Math.sin(a)),
          y: Math.round(417 - 155 * Math.abs(Math.sin(a))),
          r: Math.round(17 * Math.cos(a)),
          pose: (i >> 1) % 3,
        };
  });
  p.beats = (
    kind === 0
      ? [
          "Establish the meadow and a visitor.",
          "Tilt the ears. Let the butterfly swoop.",
          "Lift a paw and settle back.",
        ]
      : kind === 1
        ? ["Launch from the left.", "Float past the planet.", "Swing home."]
        : ["Wind the key.", "Leap to the right.", "Hop back and land."]
  ).map((line) => ({ line, seconds: 1 }));
  return p;
}
let shelf = { reels: [example()], bin: [] },
  id = shelf.reels[0].id,
  revision = 0,
  undo = [],
  redo = [],
  at = 0,
  mark = null;
const reel = () => shelf.reels.find((p) => p.id === id),
  current = () => reel().frames[at];
const range = () => [Math.min(at, mark ?? at), Math.max(at, mark ?? at)];
const size = () => range()[1] - range()[0] + 1;
function ticks(p) {
  let arr = p.frames.flatMap((f, i) => Array(f.h || 1).fill(i));
  if (p.mode === "bounce" && p.frames.length > 2)
    arr = arr.concat(
      arr.filter((i) => i > 0 && i < p.frames.length - 1).reverse(),
    );
  return arr;
}
const seconds = (p) => (ticks(p).length / p.fps).toFixed(2);
function report(p) {
  const directions = p.beats
    .map((b, i) => `${i + 1}. ${b.seconds}s — ${b.line}`)
    .join("\n");
  const titles = p.frames
    .map((f, i) => (f.title ? `#${i + 1} ${f.title}` : ""))
    .filter(Boolean);
  return [
    p.name,
    `${p.frames.length} frames • ${p.fps} fps • ${p.mode} • ${seconds(p)}s`,
    directions ? "Shot list\n" + directions : "",
    p.frames.length
      ? "Holds in ticks\n" + p.frames.map((f) => f.h || 1).join(" ")
      : "",
    titles.length ? "Titles\n" + titles.join("\n") : "",
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 2400);
}
function writable() {
  const c = context();
  return !c.readOnly && (!c.phone || (c.phoneCanEdit && c.connected));
}
function requireWrite() {
  if (!writable())
    throw Error(
      "Read only. Reconnect and allow editing for Flick on your Mac.",
    );
}
let locking = false;
async function readShelf() {
  const [row] = await host.sql.query(
    "SELECT body,revision FROM cabinet WHERE id=1",
    [],
  );
  return row && { rev: row.revision, data: JSON.parse(row.body) };
}
function photoSet(s) {
  return new Set(
    s.reels.flatMap((p) => p.frames.map((f) => f.photo).filter(Boolean)),
  );
}
function check(data) {
  if (data.reels.length > MAX_REELS)
    throw Error("Your shelf holds 16 reels. Remove an old reel to make space.");
  for (const p of data.reels)
    if (p.frames.length > MAX)
      throw Error(
        "A reel holds 144 frames. Shorten the selection or start a new reel.",
      );
  const body = JSON.stringify(data);
  if (new TextEncoder().encode(JSON.stringify(body)).length > 213000)
    throw Error(
      "This shelf is full. Shorten the reel or remove old reels first.",
    );
  return body;
}
async function write(data, rev) {
  requireWrite();
  const body = check(data);
  if (!host) return;
  const result = rev
    ? await host.sql.execute(
        "UPDATE cabinet SET body=?,revision=revision+1 WHERE id=1 AND revision=?",
        [body, rev],
      )
    : await host.sql.execute(
        "INSERT INTO cabinet(id,body,revision) VALUES(1,?,1) ON CONFLICT(id) DO NOTHING",
        [body],
      );
  if (!result.changes)
    throw Error(
      "Another view saved first. Reload the shelf or keep a separate copy.",
    );
}
function resetSelection(index = 0) {
  at = clamp(index, 0, Math.max(0, reel().frames.length - 1));
  mark = null;
}
let pending = null;
async function transaction(
  change,
  { history = "edit", index, open, after } = {},
) {
  if (locking || pending) return false;
  requireWrite();
  stop();
  const before = clone(reel()),
    prior = at,
    data = clone(shelf);
  const p = data.reels.find((x) => x.id === id);
  change(p, data);
  const use = open || id;
  const active = data.reels.find((x) => x.id === use);
  active.cursor = typeof index === "function" ? index(active) : (index ?? at);
  data.last = use;
  const refs = photoSet(data);
  data.bin = Array.from(new Set([...shelf.bin, ...photoSet(shelf)])).filter(
    (v) => !refs.has(v),
  );
  check(data);
  locking = true;
  try {
    if (revision && history === "edit") await checkpoint(before);
    await write(data, revision);
    revision++;
    shelf = data;
    settlePhotos().catch(() => {});
    id = use;
    if (history === "edit") {
      undo.push([before, prior]);
      if (undo.length > 32) undo.shift();
      redo = [];
    } else if (history === "undo") {
      redo.push([before, prior]);
      undo.pop();
    } else if (history === "redo") {
      undo.push([before, prior]);
      redo.pop();
    } else if (history === "reset") {
      if (use !== before.id)
        histories.set(before.id, { undo, redo, rev: JSON.stringify(before) });
      undo = [];
      redo = [];
    }
    resetSelection(active.cursor);
    after?.();
    render();
    return true;
  } catch (e) {
    pending = { data, use };
    saveFailure();
    return false;
  } finally {
    locking = false;
  }
}
function timeTravel(back) {
  const entry = (back ? undo : redo).at(-1);
  if (!entry) return;
  return transaction(
    (p, s) => (s.reels[s.reels.indexOf(p)] = clone(entry[0])),
    { history: back ? "undo" : "redo", index: entry[1] },
  );
}
function insert(frames, replace = 0, after) {
  const pos = current() ? at + 1 - replace : 0;
  return transaction((p) => p.frames.splice(pos, replace, ...frames), {
    index: pos + frames.length - 1,
    after,
  });
}
function addReel(p) {
  return transaction((r, s) => s.reels.unshift(p), {
    history: "reset",
    open: p.id,
    index: 0,
    after() {
      tab = "shoot";
      onion = false;
      closeSheet();
    },
  });
}
const histories = new Map();
function openReel(key) {
  if (locking || pending) return;
  stop();
  histories.set(id, { undo, redo, rev: JSON.stringify(reel()) });
  id = key;
  const prior = histories.get(key);
  const found = prior?.rev === JSON.stringify(reel());
  undo = found ? prior.undo : [];
  redo = found ? prior.redo : [];
  resetSelection(reel().cursor || 0);
  onion = false;
  tab = "shoot";
  closeSheet();
  render();
}
async function adopt(row) {
  if (!row) return;
  const prior = id;
  histories.clear();
  shelf = row.data;
  revision = row.rev;
  id = shelf.reels.some((p) => p.id === prior)
    ? prior
    : shelf.last || shelf.reels[0].id;
  undo = [];
  redo = [];
  resetSelection(reel().cursor || 0);
}
async function reviewItems() {
  const list = (await readShelf())?.data?.reels || [];
  const items = [];
  for (const p of list) {
    const item = {
      label: p.name,
      detail: `${p.frames.length} frames · ${seconds(p)}s`,
      content: report(p),
    };
    if (
      new TextEncoder().encode(JSON.stringify([...items, item])).length > 52000
    )
      break;
    items.push(item);
  }
  return items.length
    ? { items }
    : { text: "Create a reel or save a shot list in Flick first." };
}
async function pollChanges() {
  if (
    !host ||
    busy ||
    locking ||
    pending ||
    playing ||
    document.hidden ||
    sheetOpen() ||
    pointer ||
    !writable()
  )
    return;
  const before = revision;
  const [latest] = await host.sql.query(
    "SELECT revision FROM cabinet WHERE id=1",
    [],
  );
  if (!latest || latest.revision === before) return;
  const row = await readShelf();
  if (
    revision !== before ||
    busy ||
    locking ||
    pending ||
    playing ||
    pointer ||
    sheetOpen()
  )
    return;
  await adopt(row);
  render();
  say("Shelf updated from another view.");
}
const assets = new Map(),
  memory = new Map(),
  missing = new Set(),
  requests = new Map();
function putAsset(key, img) {
  assets.set(key, img);
  if (assets.size > (innerWidth < 700 ? 14 : 30))
    assets.delete(assets.keys().next().value);
}
const fileData = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error("Could not read this file."));
    reader.readAsDataURL(file);
  });
async function decode(url) {
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    throw Error("Could not decode the image. Try a JPEG or PNG.");
  }
  return img;
}
async function source(f) {
  if (f.fox !== undefined) return foxPhoto(f.fox);
  if (!host) return memory.get(f.photo);
  return (await host.media.get({ id: f.photo }))?.dataUrl;
}
function keyOf(f) {
  return f.actor ? "cast-" + f.actor : f.photo || "fox" + f.fox;
}
async function loadFrame(f) {
  if (!f || f.puppet) return;
  if (f.actor) {
    const value = await prepareFelt(f.actor);
    putAsset(keyOf(f), value);
    return value;
  }
  const key = keyOf(f);
  if (assets.has(key)) return assets.get(key);
  if (requests.has(key)) return requests.get(key);
  const task = (async () => {
    try {
      const url = await source(f);
      if (!url) throw Error();
      const img = await decode(url);
      missing.delete(key);
      putAsset(key, img);
      return img;
    } catch {
      missing.add(key);
      throw Error("Frame unavailable. Reconnect or replace the missing photo.");
    } finally {
      requests.delete(key);
    }
  })();
  requests.set(key, task);
  return task;
}
async function keep(url) {
  const img = await decode(url);
  const k = host ? (await host.media.put({ dataUrl: url })).id : uid();
  if (!host) memory.set(k, url);
  putAsset(k, img);
  await trackPhoto(k);
  return k;
}
