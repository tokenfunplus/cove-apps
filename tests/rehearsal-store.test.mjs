import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import vm from "node:vm";
import "../apps/cove/rehearsal/versions/0.12.0/package/card.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/store.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/scenes.js";

const file = (name) =>
  readFileSync(new URL("../apps/cove/rehearsal/versions/0.12.0/package/" + name, import.meta.url), "utf8");
const { RehearsalStore: Store, RehearsalCard: Card } = globalThis;
const example = {
  language: "en",
  question: "How about an upgrade?",
  line: "Same price, please.",
  hotel: true,
};

function database(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  let migrated = false;
  const sql = {
    async migrate(steps) {
      if (migrated) return;
      for (const step of steps) for (const stmt of step) db.prepare(stmt.sql).run(...stmt.params);
      migrated = true;
    },
    async query(text, params) {
      const rows = db.prepare(text).all(...params);
      assert.ok(rows.length <= 500);
      assert.ok(Card.size(rows) <= 256 * 1024);
      return rows.map((row) => ({ ...row }));
    },
    async execute(text, params) {
      return db.prepare(text).run(...params);
    },
    async dataVersion() {
      return "opaque";
    },
  };
  return function view() {
    const ctx = { surface: "panel" },
      actions = {},
      disabled = new Set();
    const host = {
      supports: (name) => !disabled.has(name),
      sql,
      ui: { getContext: () => ctx, acceptBrowserSelection: async () => ({ ok: true }) },
      actions: {
        register(name, handler) {
          assert.ok(migrated && !actions[name]);
          actions[name] = handler;
        },
      },
    };
    return { host, ctx, actions, disabled, store: Store.create(host) };
  };
}

test("startup and runtime migrations match, including simultaneous initialization", async (t) => {
  const startup = JSON.parse(file("cove-startup.json"));
  assert.deepEqual(startup, { format: "cove.startup/1", steps: Store.steps });
  const { store, actions, disabled } = database(t)();
  await Promise.all([store.init(), store.init()]);
  const manifest = JSON.parse(file("manifest.json"));
  assert.equal(typeof actions[manifest.assistant.contextAction], "function");
  assert.equal(await store.dataVersion(), "opaque");
  disabled.add("sql.dataVersion");
  assert.equal(await store.dataVersion(), null);
});

test("a read-only paired copy verifies the installed schema and reads without registering or writing", async (t) => {
  const view = database(t);
  const mac = view();
  await mac.store.init();
  const saved = await mac.store.save({ id: "one", title: "Monday", line: "Pending approval." });
  const phone = view();
  Object.assign(phone.ctx, { surface: "page", phone: true, connected: true, phoneCanEdit: false });
  phone.disabled.add("actions.register");
  let requests = 0;
  phone.host.sql.migrate = async (steps) => {
    requests++;
    assert.deepEqual(steps, JSON.parse(file("cove-startup.json")).steps);
    return steps.length;
  };
  await phone.store.init();
  assert.equal(requests, 1);
  assert.deepEqual(phone.actions, {});
  assert.deepEqual(await phone.store.get(saved.id), saved);
  await assert.rejects(phone.store.remove(saved.id, saved.revision), { code: "unavailable" });
  await assert.rejects(phone.store.stage(example), { code: "unavailable" });
});

test("two views cannot overwrite or delete a newer active path", async (t) => {
  const view = database(t),
    a = view().store,
    b = view().store;
  await Promise.all([a.init(), b.init()]);
  const first = { id: "one", title: "Client's deadline", path: [0, 1], draft: "Friday" };
  const pending = a.save(first);
  first.path.push(2);
  const saved = await pending;
  assert.deepEqual(saved.value.path, [0, 1]);
  assert.deepEqual(await b.get("one"), saved);
  await assert.rejects(a.save(first), { code: "conflict" });
  const second = await b.save({ ...first, draft: "Pending review." }, saved.revision);
  await assert.rejects(a.save(first, saved.revision), { code: "conflict" });
  await assert.rejects(a.remove("one", saved.revision), { code: "conflict" });
  assert.deepEqual(await a.get("one"), second);
  const copy = await a.copy(first);
  assert.notEqual(copy.id, first.id);
  assert.equal((await b.get(copy.id)).value.id, copy.id);
  assert.equal((await b.list()).length, 2);
  assert.equal((await b.list(1, 1)).length, 1);
  await b.remove(second.id, second.revision);
  assert.equal(await a.get("one"), null);
  await assert.rejects(a.save(first, second.revision), { code: "conflict" });
  assert.ok((await a.usage()) > 0);
});

test("failed or unavailable writes leave the saved checkpoint intact", async (t) => {
  const { store, ctx, host } = database(t)();
  await store.init();
  const value = { id: "1", title: "Client" };
  const first = await store.save(value);
  for (const mode of [
    { readOnly: true },
    { readOnly: false, phone: true, connected: false, phoneCanEdit: true },
    { phone: true, connected: true, phoneCanEdit: false },
  ]) {
    Object.assign(ctx, mode);
    await assert.rejects(store.save(value, 1), { code: "unavailable" });
  }
  ctx.phoneCanEdit = true;
  await assert.rejects(store.save({ ...value, draft: "<".repeat(40000) }, 1), { code: "capacity" });
  host.sql.execute = async () => {
    throw new Error("database or disk is full");
  };
  await assert.rejects(store.save(value, 1), { code: "capacity" });
  assert.deepEqual(await store.get("1"), first);
});

test("a browser receipt persists before acknowledgment and survives loss, replay and removal", async (t) => {
  const view = database(t);
  const { store, ctx, host } = view();
  await store.init();
  ctx.browserSelection = {
    format: "cove.browser-selection/1",
    id: "selection",
    text: "Client request",
    domain: "private.example",
    url: "https://private.example/private",
  };
  const expected = { kind: "browser", id: "selection", text: "Client request" };
  let calls = 0;
  host.ui.acceptBrowserSelection = async (id) => {
    calls++;
    assert.equal(id, "selection");
    assert.deepEqual(await store.imports(), [expected]);
    return { ok: calls > 1 };
  };
  await assert.rejects(store.receive(ctx), { code: "failed" });
  const [receipt, duplicate] = await Promise.all([store.receive(ctx), store.receive(ctx)]);
  assert.deepEqual(receipt, expected);
  assert.equal(duplicate, null);
  assert.equal(await store.receive(ctx), null);
  assert.equal(calls, 2);
  const next = view();
  await next.store.init();
  Object.assign(next.ctx, ctx);
  await assert.rejects(
    next.store.receive({
      ...ctx,
      browserSelection: { ...ctx.browserSelection, text: "New content" },
    }),
    { code: "invalid" },
  );
  await next.store.removeImport("selection");
  assert.equal(await next.store.receive(next.ctx), null);
  assert.deepEqual(await store.imports(), []);
});

test("long browser excerpts stay inside query byte limits", async (t) => {
  const { store, ctx } = database(t)();
  await store.init();
  for (let n = 0; n < 7; n++) {
    ctx.browserSelection = { format: "cove.browser-selection/1", text: "&".repeat(12000), id: String(n) };
    await store.receive(ctx);
  }
  assert.equal((await store.imports()).length, 7);
  assert.equal((await store.imports(3, 6))[0].text.length, 12000);
});

test("only projected lines enter the read-only review, with no private goal or live history", async (t) => {
  const { store, actions, host } = database(t)();
  await store.init();
  const review = actions["lines.review"];
  await store.save({ id: "1", title: "Private", goal: "secret" });
  assert.deepEqual(await review(), { items: [] });
  const input = { ...example, goal: "secret", history: ["other answer"] };
  const id = await store.stage(input);
  input.line = "Different words";
  host.sql.execute = () => assert.fail("Context actions must remain read-only");
  const result = await review();
  assert.deepEqual(Card.read(result.items[0]), example);
  assert.doesNotMatch(JSON.stringify(result), /secret|other answer|Different words/);
  assert.deepEqual(await store.cards(), [{ ...example, id }]);
});

test("saved selections stay frozen and handoffs retain the chosen index exactly once", async (t) => {
  const { store, ctx, actions } = database(t)();
  await store.init();
  const id = await store.stage(example);
  await store.stage({ ...example, line: "Anything else?" });
  const snapshot = await actions["lines.review"]();
  await store.unstage(id);
  assert.equal((await store.cards()).length, 1);
  ctx.handoff = { id: 42, snapshot, text: JSON.stringify({ version: 1, index: 1 }) };
  const receipt = await store.receive(ctx);
  assert.equal(receipt.kind, "card");
  assert.equal(receipt.line, example.line);
  assert.equal(await store.receive({ ...ctx, width: 320 }), null);
  ctx.handoff = { id: 43, snapshot };
  assert.equal((await store.receive(ctx)).line, "Anything else?");
  ctx.handoff = { id: 44, snapshot, text: '{"version":1,"index":8}' };
  await assert.rejects(store.receive(ctx), { code: "invalid" });
  assert.equal(Card.read({ content: '{"version":2}' }), null);
  assert.equal(Card.read({ content: "not JSON" }), null);
});

test("suggestions need an explicit panel and do not become stored content or automatic messages", async (t) => {
  const { store, ctx, host, disabled } = database(t)();
  await store.init();
  ctx.suggestedText = { origin: "passage", text: "A passage" };
  assert.equal(await store.receive({ ...ctx, surface: "page" }), null);
  assert.deepEqual(await store.receive(ctx), { kind: "passage", text: "A passage" });
  assert.equal(await store.receive(ctx), null);
  assert.equal(await store.usage(), 0);
  const calls = [];
  host.ui.reviewContext = async () => {
    calls.push("review");
    return { ok: true };
  };
  host.chat = {
    addToDraft: async (text) => {
      calls.push(text);
      return { ok: true };
    },
  };
  await store.review();
  await store.addToDraft(example.line);
  await assert.rejects(store.addToDraft("\u623f".repeat(5500)), { code: "capacity" });
  disabled.add("ui.reviewContext");
  await assert.rejects(store.review(), { code: "unavailable" });
  assert.deepEqual(calls, ["review", example.line]);
});

test("oversized selections fail before staging and candidate sets honor both JSON limits", async (t) => {
  const { store, actions } = database(t)();
  await store.init();
  await assert.rejects(store.stage({ ...example, line: "&".repeat(3000) }), { code: "capacity" });
  assert.equal((await store.cards()).length, 0);
  for (let n = 0; n < 12; n++) await store.stage({ ...example, line: "<".repeat(1800) + n });
  const selection = await actions["lines.review"]();
  assert.ok(selection.items.length > 0 && selection.items.length < 12);
  assert.ok(Card.size(selection) <= 60 * 1024);
  for (const item of selection.items) assert.ok(Card.size({ items: [item] }) <= 16384);
});

test("shared cards retain only recognized scene IDs and never include a private brief", () => {
  const card = { ...example, hotel: false, sample: "interview", goal: "private" };
  assert.deepEqual(Card.read(Card.item(card)), { ...example, hotel: false, sample: "interview" });
  for (const sample of ["__proto__", "constructor", "private", ["interview"]])
    assert.equal(Card.project({ ...card, sample }).sample, undefined);
});

test("inline view only renders snapshot words and hands back an index without live data", async () => {
  const nodes = Object.fromEntries(
    [...file("inline.html").matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [
      id,
      {
        setAttribute(name, value) {
          this[name] = value;
        },
      },
    ]),
  );
  const spoken = "<b>Unsanitized text</b>";
  const ctx = {
    snapshot: {
      items: [
        { content: "invalid" },
        Card.item(example),
        Card.item({ ...example, hotel: false, deadline: true, line: spoken }),
        Card.item({ ...example, hotel: false, sample: "interview" }),
      ],
    },
  };
  let transfer, update;
  const scope = {
    document: { documentElement: {}, getElementById: (id) => nodes[id] },
    RehearsalCard: Card,
    RehearsalScenes: globalThis.RehearsalScenes,
    cove: {
      ready: Promise.resolve(),
      supports: (name) => ["ui.onContextChange", "ui.openPanelWithDraft"].includes(name),
      ui: {
        getContext: () => ctx,
        onContextChange: (cb) => {
          update = cb;
        },
        openPanelWithDraft: async (text) => {
          transfer = text;
          return { ok: true };
        },
      },
    },
  };
  vm.runInNewContext(file("inline.js"), scope);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(nodes.question.textContent, example.question);
  assert.equal(nodes.shot.className, "");
  assert.equal(nodes.line.textContent, "");
  nodes.reveal.onclick();
  assert.equal(nodes.line.textContent, example.line);
  nodes.next.onclick();
  assert.equal(nodes.line.textContent, "");
  assert.equal(nodes.shot.className, "deadline");
  ctx.snapshot.items = [];
  update(ctx);
  nodes.reveal.onclick();
  assert.equal(nodes.line.textContent, spoken);
  await nodes.transfer.onclick();
  assert.deepEqual(JSON.parse(transfer), { version: 1, index: 2 });
  nodes.next.onclick();
  assert.equal(nodes.shot.className, "interview");
  assert.match(nodes.title.textContent, /Changing careers/);
});
