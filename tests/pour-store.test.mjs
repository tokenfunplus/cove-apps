import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = (name) =>
  readFileSync(new URL("../apps/cove/pour/versions/1.0.0/package/" + name, import.meta.url), "utf8");
const brew = {
  id: "cup",
  name: "Morning",
  bean: "Bensa",
  brewer: "V60",
  date: "2026-09-01T08:00:00Z",
  dose: 15,
  water: 240,
  temp: 92,
  grind: "16",
  rating: 4,
  duration: 155,
  tags: ["Plum"],
  stages: [
    { at: 0, water: 45, name: "Bloom" },
    { at: 35, water: 95 },
    { at: 84, water: 100 },
  ],
  count: 3,
  notes: "Bright, clean finish",
  next: "Grind finer",
};

function store(cove, extra = {}) {
  const window = { cove };
  const context = {
    window,
    TextEncoder,
    location: { protocol: "https:" },
    document: { documentElement: { dataset: {}, lang: "en" } },
    ...extra,
  };
  for (const file of ["core.js", "store.js", "ui.js"]) runInNewContext(source(file), context);
  return window.PourStore;
}

function host(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const handlers = {};
  let migrated = 0;
  const drafts = [],
    files = [];
  const cove = {
    ready: Promise.resolve(),
    supports: (method) => ["chat.addToDraft", "files.save"].includes(method),
    actions: {
      register(name, handler) {
        handlers[name] = handler;
      },
    },
    chat: {
      async addToDraft(text) {
        drafts.push(text);
        return { ok: true };
      },
    },
    files: {
      async save(file) {
        files.push(file);
        return { downloaded: true };
      },
    },
    sql: {
      async migrate(steps) {
        for (const step of steps.slice(migrated)) {
          for (const { sql } of step) db.exec(sql);
          migrated++;
        }
      },
      async execute(sql, params) {
        return db.prepare(sql).run(...params);
      },
      async query(sql, params) {
        const result = db.prepare(sql).all(...params);
        if (Buffer.byteLength(JSON.stringify(result)) > 256 * 1024)
          throw new Error("app query result is too large");
        return result;
      },
    },
  };
  return { cove, handlers, drafts, files };
}

for (const mode of ["SQLite", "standalone"]) {
  test(mode + " preserves newer edits and removals when another window saves an old draft", async (t) => {
    const data = new Map();
    const demo = {
      location: { protocol: "file:" },
      localStorage: { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) },
    };
    const cove = mode === "SQLite" ? host(t).cove : undefined;
    const first = store(cove, demo);
    const second = store(cove, demo);
    const conflict = { name: "PourConflict" };
    for (const [kind, item] of [
      ["brews", brew],
      ["beans", { id: "bag", name: "Bensa", weight: 250 }],
      ["recipes", { ...brew, id: "recipe" }],
    ]) {
      // Seed the unchanged data format used by earlier versions.
      await first.put(kind, item);
      const [old] = await second.all(kind);
      const latest = { ...item, name: "Revised" };
      await first.put(kind, latest, item);
      await assert.rejects(second.put(kind, { ...old, name: "Old edit" }, old), conflict);
      await assert.rejects(second.remove(kind, old.id, old), conflict);
      assert.equal((await second.all(kind))[0].name, latest.name);
      await first.remove(kind, latest.id, latest);
      await assert.rejects(second.put(kind, old, old), conflict);
      assert.equal((await second.all(kind)).length, 0);
      await first.put(kind, latest, null);
      await assert.rejects(second.put(kind, old, null), conflict);
      assert.equal((await second.all(kind))[0].name, latest.name);
    }

    const other = { id: "other", name: "  REVISED  " };
    await assert.rejects(second.put("beans", other, null), conflict);
    assert.equal((await first.all("beans")).length, 1);
    await first.put("settings", { id: "preferences", lang: "zh", taste: "sweet" });
    await Promise.all([
      first.put("settings", { id: "preferences", learning: false }),
      second.put("settings", { id: "preferences", theme: "dark" }),
    ]);
    const [settings] = await second.all("settings");
    assert.deepEqual(
      { ...settings },
      {
        id: "preferences",
        lang: "zh",
        taste: "sweet",
        learning: false,
        theme: "dark",
      },
    );
  });
}

test("Pour isolates collections and pages across timestamp ties and the SQL byte budget", async (t) => {
  const { cove } = host(t);
  const journal = store(cove);
  await Promise.all([journal.init(), journal.init()]);
  for (let index = 0; index < 510; index++) {
    await journal.put("brews", { ...brew, id: String(index), notes: "x".repeat(2500) });
  }
  await journal.put("recipes", { ...brew, id: "1" });
  await journal.put("beans", { id: "1", name: "Sidamo" });
  await journal.put("settings", { id: "preferences", lang: "zh" });
  await journal.put("brews", { ...brew, id: "1", date: "2026-09-03T00:30:00+08:00" });
  await journal.put("brews", { ...brew, id: "2", date: "2026-09-02T23:00:00Z" });
  const entries = await journal.all("brews");
  assert.equal(entries.length, 510);
  assert.equal(new Set(entries.map((item) => item.id)).size, 510);
  assert.deepEqual(
    Array.from(entries.slice(0, 3), (item) => item.id),
    ["2", "1", "509"],
  );
  await journal.remove("brews", "1");
  assert.equal((await journal.all("brews")).length, 509);
  assert.equal((await journal.all("recipes"))[0].name, brew.name);
  assert.equal((await journal.all("beans"))[0].name, "Sidamo");
  assert.equal((await journal.all("settings"))[0].lang, "zh");
  await assert.rejects(journal.put("unknown", brew), /collection/);
  await assert.rejects(journal.remove("beans", ""), /ID/);
});

test("Pour shares one selected brew, keeps the reviewed text immutable and reports export failures", async (t) => {
  const { cove, handlers, drafts, files } = host(t);
  const journal = store(cove);
  await journal.put("brews", brew);
  await journal.put("brews", { ...brew, id: "private", notes: "Other tasting note" });
  const { assistant } = JSON.parse(source("manifest.json"));
  const selection = await handlers[assistant.contextAction]({});
  assert.equal(selection.items.length, 2);
  assert.equal(drafts.length, 0);
  const text = selection.items[1].content;
  assert.match(text, /15 g coffee · 240 g water · 92 °C · 3 pours/);
  assert.match(text, /0:35  \+95 g → 140 g on scale/);
  assert.match(text, /Next time · Grind finer/);
  assert.ok(journal.canAttach());
  await journal.attach(brew);
  assert.deepEqual(drafts, [text]);
  assert.doesNotMatch(drafts[0], /Other tasting/);
  await journal.remove("brews", brew.id);
  assert.equal(selection.items[1].content, text);
  assert.ok(journal.canExport());
  await journal.exportText("brews.csv", "bean\nBensa");
  assert.equal(files[0].name, "brews.csv");
  assert.equal(files[0].text, "bean\nBensa");
  cove.files.save = async () => ({ downloaded: false });
  await assert.rejects(journal.exportText("brews.csv", ""), /download/);
  await assert.rejects(journal.attach({ ...brew, notes: "é".repeat(8300) }), /16 KiB/);
  cove.supports = () => false;
  assert.equal(journal.canExport(), false);
  assert.equal(journal.canAttach(), false);
  await assert.rejects(journal.attach(brew), /Cove/);
});

test("Pour bounds context results without truncating notes", async (t) => {
  const { cove, handlers } = host(t);
  const journal = store(cove);
  const notes = "x".repeat(6000) + " finish";
  for (let i = 0; i < 30; i++) await journal.put("brews", { ...brew, notes, id: String(i) });
  const selection = await handlers["brews.recent"]({});
  assert.ok(selection.items.length > 0 && selection.items.length <= 20);
  assert.ok(Buffer.byteLength(JSON.stringify(selection)) <= 60 * 1024);
  assert.ok(selection.items.every((item) => item.content.includes(notes)));
});

test("Chat records preserve the local calendar day and minute near midnight", async (t) => {
  const { cove, handlers, drafts } = host(t);
  const journal = store(cove);
  for (const hour of [0, 23]) {
    const date = new Date(2026, 8, 1, hour, 15).toISOString();
    const entry = { ...brew, date, id: String(hour) };
    await journal.put("brews", entry);
    await journal.attach(entry);
    const { items } = await handlers["brews.recent"]({});
    const stamp = hour === 0 ? "2026-09-01 00:15" : "2026-09-01 23:15";
    assert.ok(items[0].detail.includes(stamp));
    assert.ok(items[0].content.includes(stamp));
    assert.ok(drafts.at(-1).includes(stamp));
  }
});

test("Chinese snapshots localize built-in labels and keep user-entered bean names and notes", async (t) => {
  const { cove, handlers, drafts } = host(t);
  const journal = store(cove);
  const entry = {
    ...brew,
    lang: "zh",
    bean: "Floral",
    name: "Classic V60",
    tags: ["Floral"],
    notes: "Bloom",
  };
  await journal.put("brews", entry);
  const { items } = await handlers["brews.recent"]({});
  assert.equal(items[0].label, "Floral");
  await journal.attach(entry);
  assert.equal(drafts[0], items[0].content);
  assert.match(drafts[0], /\u7ecf\u5178 V60/);
  assert.match(drafts[0], /\u95f7\u84b8/);
  assert.match(drafts[0], /\u82b1\u9999/);
  assert.match(drafts[0], /\u7b14\u8bb0 \u00b7 Bloom/);
});

test("Only an explicit standalone launch can fall back to browser storage", async () => {
  const data = new Map();
  const localStorage = { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
  const demo = { localStorage, location: { protocol: "file:" } };
  const explicit = { localStorage, document: { documentElement: { dataset: { standalone: "true" } } } };
  await assert.rejects(store(undefined, { localStorage }).init(), /Cove storage/);
  const broken = {
    sql: {
      migrate: async () => {
        throw new Error("Cannot open database");
      },
    },
  };
  await assert.rejects(store(broken, demo).put("brews", brew), /Cannot open database/);
  assert.equal(data.size, 0);
  const journal = store(undefined, demo);
  await journal.put("brews", brew);
  await journal.put("brews", { ...brew, notes: "Updated" });
  const reopened = store(undefined, explicit);
  assert.equal((await reopened.all("brews"))[0].notes, "Updated");
  assert.equal(reopened.canAttach(), false);
  assert.equal(reopened.canExport(), true);
  localStorage.setItem = () => {
    throw new Error("Storage full");
  };
  await assert.rejects(reopened.remove("brews", "cup"), /Storage full/);
  assert.equal((await journal.all("brews")).length, 1);
});

test("The inline card scales cumulative targets, retains them through resize and handles count-only brews", async (t) => {
  const { cove, handlers } = host(t);
  const journal = store(cove);
  await journal.put("brews", { ...brew, id: "other", stages: [], lang: "zh" });
  await journal.put("brews", brew);
  const snapshot = await handlers["brews.recent"]({});
  const original = JSON.stringify(snapshot);
  const elements = {};
  for (const [, id] of source("inline.html").matchAll(/id="(\w+)"/g)) elements[id] = {};
  const rows = [];
  elements.stages.replaceChildren = () => {
    rows.length = 0;
  };
  elements.stages.insertRow = () => {
    const cells = [];
    rows.push(cells);
    return {
      insertCell() {
        cells.push({});
        return cells.at(-1);
      },
    };
  };
  let listener;
  const context = {
    document: { getElementById: (id) => elements[id], documentElement: {} },
    window: {
      cove: {
        supports: () => false,
        ready: Promise.resolve(),
        ui: {
          getContext: () => ({ snapshot }),
          onContextChange(fn) {
            listener = fn;
          },
        },
      },
    },
  };
  runInNewContext(source("core.js"), context);
  runInNewContext(source("inline.js"), context);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(elements.water.textContent, "240 g");
  assert.equal(rows[1][2].textContent, "140 g");
  elements.plus.onclick();
  listener({ snapshot, width: 320 });
  assert.equal(elements.water.textContent, "256 g");
  assert.equal(rows[2][2].textContent, "256 g");
  assert.equal(
    rows.reduce((sum, row) => sum + parseFloat(row[1].textContent), 0),
    256,
  );
  elements.reset.onclick();
  assert.equal(elements.coffee.textContent, "15 g");
  elements.next.onclick();
  assert.equal(elements.schedule.hidden, true);
  assert.equal(context.document.documentElement.lang, "zh-CN");
  elements.minus.onclick();
  assert.equal(elements.water.textContent, "224 g");
  assert.equal(JSON.stringify(snapshot), original);
  const text = snapshot.items[0].content;
  listener({ snapshot: { text } });
  assert.ok(elements.detail.textContent.includes("V60"));
  listener({ snapshot: { text: text.replace("140 g on scale", "180 g on scale") } });
  assert.equal(elements.scale.hidden, true);
  assert.equal(elements.record.open, true);
  assert.ok(elements.original.textContent.includes("180 g on scale"));
  listener({ snapshot: { text: "1 g coffee · 10 g water · 93 °C · 12 pours" } });
  assert.equal(elements.water.textContent, "10 g");
  assert.equal(elements.minus.disabled, true);
  assert.equal(elements.schedule.hidden, true);
});
