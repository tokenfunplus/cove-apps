import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import vm from "node:vm";

const load = (file) => readFileSync(new URL(
  "../apps/cove/dings-diner/versions/0.1.1/package/" + file, import.meta.url
), "utf8");
const sources = load("core.js") + "\n" + load("store.js");
const manifest = JSON.parse(load("manifest.json"));
const tick = () => new Promise((resolve) => setImmediate(resolve));
const target = new Date(2020, 2, 12, 19, 0).getTime();
const minute = 60000;

function dinner() {
  const meal = {
    id: "personal-id", target, phase: "live",
    dishes: [
      { id: "r", kind: "rice", name: "Rice", minutes: 30, station: "Cooker", hands: false, start: target - 32 * minute, due: target + minute },
      { id: "e", kind: "eggs", name: "Eggs", minutes: 9, station: "Pan", hands: true, wait: 5 },
      { id: "g", kind: "greens", name: "Greens", minutes: 5, station: "Pan", hands: true }
    ]
  };
  return { meal, favorites: [{ private: "favorite" }], settings: { lang: "en", key: "private" } };
}

function database(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  let installed;
  return {
    writes: 0, reads: 0, versions: 0,
    async migrate(steps) {
      if (installed) return assert.equal(JSON.stringify(steps), installed);
      for (const step of steps) for (const { sql } of step) db.exec(sql);
      installed = JSON.stringify(steps);
    },
    async dataVersion() {
      this.versions++;
      return "revision-" + this.writes;
    },
    async query(sql, params = []) {
      assert.ok(installed);
      this.reads++;
      return db.prepare(sql).all(...params);
    },
    async execute(sql, params) {
      const result = db.prepare(sql).run(...params);
      this.writes += result.changes;
      return result;
    }
  };
}

function view(sql, initial = {}, storage, enabled = ["sql.dataVersion", "ui.reviewContext", "ui.requestExpand"]) {
  const context = { surface: "panel", ...initial };
  const events = new EventTarget();
  const actions = {};
  let current = context, listener, poll;
  const tasks = [];
  const cove = sql && {
    sql, ready: Promise.resolve(),
    supports: (method) => enabled.includes(method),
    ui: {
      getContext: () => current,
      onContextChange(callback) { listener = callback; callback(current); return () => { listener = null; }; },
      async reviewContext() { return { ok: true }; },
      async requestExpand() { return { ok: true }; }
    },
    actions: { register: (name, fn) => { actions[name] = fn; } }
  };
  const env = vm.createContext({
    cove, TextEncoder, crypto: globalThis.crypto, innerWidth: 480, innerHeight: 720,
    document: events, addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
    localStorage: storage ?? { getItem: assert.fail, setItem: assert.fail },
    setTimeout: (fn) => tasks.push(fn),
    setInterval: (fn) => { poll = fn; },
    clearInterval: () => { poll = null; }
  });
  vm.runInContext(sources, env);
  return {
    env, events, actions, cove, ...env.DinerStore,
    update(changes) { current = { ...current, ...changes }; listener?.(current); },
    async poll() { poll?.(); await tick(); },
    flush() { for (const task of tasks.splice(0)) task(); }
  };
}

test("one conditional dinner write wins across views, including initial creation", async (t) => {
  const sql = database(t);
  const [page, panel] = await Promise.all([view(sql, { surface: "page" }).open(), view(sql).open()]);
  assert.equal(page.state, null);
  assert.equal(panel.state, null);
  const first = dinner();
  await page.save(first);
  await assert.rejects(panel.save(dinner()), { name: "DinerConflict" });
  assert.equal(panel.canEdit, false);
  assert.equal((await panel.reload()).meal.id, "personal-id");
  const end = target - 5 * minute;
  const changed = dinner();
  changed.meal.dishes[1].start = target - 14 * minute;
  changed.meal.dishes[1].due = end;
  await page.save(changed);
  const update = structuredClone(changed);
  update.meal.dishes[1].end = update.meal.dishes[2].start = end;
  update.meal.dishes[2].due = target;
  await page.save(update);
  await assert.rejects(panel.save(first), { name: "DinerConflict" });
  await assert.rejects(panel.save(first), { name: "DinerConflict" });
  const active = (await panel.reload()).meal.dishes;
  assert.equal(active[1].end, end);
  assert.equal(active[2].start, end);
  assert.equal(sql.writes, 3);
});

test("read back uncertain writes, refuse oversized values and preserve queued snapshots", async (t) => {
  const sql = database(t);
  const store = await view(sql).open();
  const execute = sql.execute.bind(sql);
  sql.execute = async (...args) => { await execute(...args); throw new Error("Lost reply"); };
  await store.save(dinner());
  assert.equal(sql.writes, 1);
  sql.execute = async () => { throw new Error("Disk full"); };
  await assert.rejects(store.save({}), /Disk full/);
  await assert.rejects(store.save({ text: ">".repeat(50000) }), /too large/);
  assert.equal(sql.writes, 1);
  sql.execute = execute;
  const first = dinner();
  const a = store.save(first);
  first.meal.target += minute;
  const b = store.save(first);
  first.meal.target += minute;
  await Promise.all([a, b]);
  assert.equal((await store.reload()).meal.target, target + minute);
  assert.equal(sql.writes, 3);
});

test("visible polling emits external changes only, skips unchanged versions and cannot clobber an overlapping save", async (t) => {
  const sql = database(t);
  const a = view(sql);
  const changes = [];
  const mine = await a.open({ onChange: (s) => changes.push(s.meal.target) });
  await mine.save(dinner());
  await a.poll();
  await a.poll();
  assert.deepEqual(changes, []);
  assert.equal(sql.reads, 2);
  a.events.hidden = true;
  const other = await view(sql).open();
  const data = dinner();
  data.meal.target += minute;
  await other.save(data);
  await a.poll();
  assert.deepEqual(changes, []);
  a.events.hidden = false;
  a.events.dispatchEvent(new Event("visibilitychange"));
  await assert.rejects(mine.save(dinner()), { name: "DinerConflict" });
  assert.deepEqual(changes, [target + minute]);
  assert.equal(sql.writes, 2);
  mine.destroy();
  a.events.dispatchEvent(new Event("focus"));
  await a.poll();
  assert.equal(sql.writes, 2);
});

test("the phone refreshes before allowing edits and cannot queue offline saves", async (t) => {
  const sql = database(t);
  const mac = await view(sql).open();
  const a = view(sql, { phone: true, surface: "page", connected: true });
  const phone = await a.open();
  assert.equal(phone.canEdit, false);
  assert.equal(phone.canReview, false);
  assert.deepEqual(a.actions, {});
  await assert.rejects(phone.save(dinner()), { name: "DinerReadOnly" });
  a.update({ phoneCanEdit: true });
  assert.equal(phone.canEdit, true);
  const pending = phone.save(dinner());
  a.update({ connected: false });
  await assert.rejects(pending, { name: "DinerReadOnly" });
  await mac.save(dinner());
  await a.poll();
  assert.equal(phone.state, null);
  a.update({ connected: true });
  await assert.rejects(phone.save({}), { name: "DinerReadOnly" });
  await tick();
  assert.equal(phone.state.meal.target, target);
  assert.equal(phone.canEdit, true);
  await phone.save(dinner());
  a.update({ phoneCanEdit: false });
  await assert.rejects(phone.save({}), { name: "DinerReadOnly" });
  assert.equal(sql.writes, 2);
});

test("review reads only saved plan estimates, preserving ticket order and historical start times", async (t) => {
  assert.deepEqual(manifest.capabilities, ["chat.attach"]);
  assert.deepEqual(manifest.views.accepts, ["text/plain"]);
  const sql = database(t);
  const a = view(sql);
  const store = await a.open();
  const review = a.actions[manifest.assistant.contextAction];
  assert.equal((await review()).items.length, 0);
  await store.save(dinner());
  await store.review();
  await store.expand();
  const snapshot = await review();
  assert.equal(sql.writes, 1);
  assert.doesNotMatch(JSON.stringify(snapshot), /favorite|private|personal-id|servedAt/);
  assert.match(snapshot.items[0].detail, /18:30 Start Rice.*18:46 Start Eggs.*18:55 Start Greens/);
  const { meal, starts } = a.readPlan(snapshot, 10);
  assert.equal(meal.phase, "draft");
  assert.equal(meal.target, target + 10 * minute);
  assert.equal(meal.dishes[0].start, undefined);
  assert.equal(meal.dishes[0].due, undefined);
  assert.deepEqual(Array.from(starts), [-20, -4, 5].map((d) => target + d * minute));
  assert.equal(a.readPlan(snapshot).meal.target, target);
  for (const shift of [181, -190, 1, 0.2, "10", null]) assert.throws(() => a.readPlan(snapshot, shift));
  const malformed = JSON.parse(snapshot.items[0].content);
  const badDate = { ...malformed, target: "2020-02-31T12:00:00+00:00" };
  assert.throws(() => a.readPlan({ items: [{ content: JSON.stringify(badDate) }] }));
  malformed.dishes[1].minutes = 0;
  assert.throws(() => a.readPlan({ items: [{ content: JSON.stringify(malformed) }] }));
  assert.throws(() => a.readPlan({ items: snapshot.items.concat(snapshot.items) }));
});

test("panel deliveries are deferred until mounted and deduplicated on resize", async (t) => {
  const sql = database(t);
  const page = view(sql);
  await (await page.open()).save(dinner());
  const snapshot = await page.actions["meal.review"]();
  const a = view(sql, { suggestedText: { text: "Rice — 30 min", origin: "answer" } });
  const drafts = [], errors = [];
  await a.open({ onHandoff: (draft) => drafts.push(draft), onError: (e) => errors.push(e) });
  assert.equal(drafts.length, 0);
  a.flush();
  a.update({ width: 300 });
  const handoff = { snapshot, id: 1, text: JSON.stringify({ version: 1, shift: -10 }) };
  a.update({ handoff });
  a.update({ width: 500 });
  a.update({ handoff: { snapshot, id: 2 } });
  a.update({ handoff: { ...handoff, id: 3, text: "x".repeat(4097) } });
  a.flush();
  assert.equal(drafts.length, 3);
  assert.equal(drafts[0].text, "Rice — 30 min");
  assert.equal(drafts[1].meal.target, target - 10 * minute);
  assert.equal(drafts[2].meal.target, target);
  assert.equal(errors.length, 1);
  assert.equal(sql.writes, 1);
});

test("legacy hosts support editing without review or dataVersion, broken SDK never falls back to preview", async (t) => {
  const sql = database(t);
  const app = view(sql, {}, undefined, ["ui.requestExpand"]);
  const store = await app.open();
  assert.equal(store.canReview, false);
  assert.equal(store.canExpand, true);
  await store.save(dinner());
  assert.equal(sql.versions, 0);
  await assert.rejects(store.review());
  sql.dataVersion = async () => { throw new Error("Token unavailable"); };
  const fallback = await view(sql).open();
  assert.equal(fallback.state.meal.target, target);
  sql.migrate = async () => { throw new Error("Storage refused"); };
  await assert.rejects(view(sql).open(), /Storage refused/);
});

test("standalone preview persists locally, reloads storage changes and detects concurrent edits", async () => {
  const values = new Map();
  const storage = { getItem: (k) => values.get(k), setItem: (k, v) => values.set(k, v) };
  const a = view(null, {}, storage);
  const local = await a.open();
  const other = await view(null, {}, storage).open();
  assert.equal(local.canReview, false);
  await local.save(dinner());
  await assert.rejects(other.save({}), { name: "DinerConflict" });
  assert.equal((await other.reload()).meal.target, target);
  const earlier = dinner();
  earlier.meal.target -= 10 * minute;
  await other.save(earlier);
  a.events.dispatchEvent(new Event("storage"));
  await tick();
  assert.equal(local.state.meal.target, target - 10 * minute);
});

test("inline trial keeps the saved card immutable, displays a day change and transfers only the shift", async (t) => {
  const sql = database(t);
  const host = view(sql);
  const meal = dinner();
  meal.meal.target = new Date(2020, 2, 12, 23, 55).getTime();
  meal.meal.dishes[0].name = "<b>rice</b>";
  await (await host.open()).save(meal);
  const snapshot = await host.actions["meal.review"]();
  const original = JSON.stringify(snapshot);

  async function mount(methods) {
    const a = view(sql, { surface: "inline", snapshot }, undefined, methods);
    await assert.rejects(a.open(), /no live storage/);
    const elements = new Map();
    const element = () => ({
      children: [], focus() {}, append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; },
      getBoundingClientRect() { return { height: 701 }; }
    });
    const get = (selector) => {
      if (!elements.has(selector)) elements.set(selector, element());
      return elements.get(selector);
    };
    a.env.document = { querySelector: get, createElement: element, documentElement: {} };
    let text, opened, height;
    Object.assign(a.cove.ui, {
      async openPanelWithDraft(payload) { text = payload; },
      async openPanel() { opened = true; },
      async setInlineHeight(value) { height = value; }
    });
    await vm.runInContext(load("inline.js"), a.env);
    assert.equal(get("ol").children[0].children[1].textContent, "Start <b>rice</b>");
    get("#later").onclick();
    assert.match(get("h1").textContent, /00:05/);
    assert.match(get("#trial span").textContent, /13/);
    assert.match(get("#original").textContent, /23:55/);
    await get("#panel").onclick();
    get("#reset").onclick();
    assert.match(get("h1").textContent, /23:55/);
    return { text, opened, height };
  }

  const modern = await mount(["ui.openPanelWithDraft", "ui.setInlineHeight"]);
  assert.deepEqual(JSON.parse(modern.text), { version: 1, shift: 10 });
  assert.equal(modern.height, 600);
  const old = await mount(["ui.openPanel"]);
  assert.equal(old.text, undefined);
  assert.equal(old.opened, true);
  assert.equal(sql.reads, 2);
  assert.equal(sql.writes, 1);
  assert.equal(JSON.stringify(snapshot), original);
});
