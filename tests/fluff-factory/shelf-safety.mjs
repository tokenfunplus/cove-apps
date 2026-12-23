import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { packShelf, readShelf, packDraft, readDraft, capacity, pinLimit } from '../../apps/cove/fluff-factory/versions/0.9.0/package/shelf.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';

const base = { name: 'Cloud', color: '#abdaca', stuffing: 60, fluffy: false };
const design = { ...base, strokes: [examplePath('cloud')], features: [] };
const clone = (value) => JSON.parse(JSON.stringify(value));

test('drafts keep empty names, low stuffing, editable patterns and their target, separate from the original', () => {
  for (const [step, index, stuffing] of [
    ['draw', -1, 0],
    ['stuff', 1, 12],
    ['face', 1, 100],
  ]) {
    const draft = { step, index, toy: { ...design, name: '', stuffing } };
    if (step === 'draw') draft.toy.strokes = [];
    const saved = packShelf([base, design], 1, false);
    saved.draft = packDraft(draft);
    const raw = clone(saved);
    const { toys } = readShelf(raw);
    const restored = readDraft(raw.draft, toys.length);
    assert.deepEqual(restored, draft);
    restored.toy.strokes.length = 0;
    assert.deepEqual(toys[1], { ...design, sound: false });
  }
  assert.equal(readDraft(undefined, 1), null);
});

test('damaged data cannot become a fresh shelf or point a draft at a different toy', () => {
  const packed = packDraft({ toy: design, index: 1, step: 'face' });
  for (const bad of [
    [],
    false,
    { toys: null },
    { toys: [] },
    { toys: [null] },
    { toys: [packed.toy] },
    { toys: Array(capacity + 2).fill({}) },
  ])
    assert.throws(() => readShelf(bad));
  for (const bad of [
    { index: 0 },
    { index: 2 },
    { index: 1.5 },
    { index: -2 },
    { step: 'save' },
    { toy: null },
    { toy: { ...packed.toy, stuffing: -1 } },
    { toy: { ...packed.toy, stuffing: 101 } },
  ]) {
    assert.throws(() => readDraft({ ...packed, ...bad }, 2));
  }
  for (const invalid of [
    { lines: [] },
    { lines: ['!'] },
    { lines: [''] },
    { lines: [btoa('1234')] },
    { lines: [btoa('\xff'.repeat(12))] },
    { lines: Array(17).fill(packed.toy.lines[0]) },
    { lines: [btoa('\x01'.repeat(12000)), packed.toy.lines[0]] },
    { features: null },
    { features: [{}] },
    { features: [{ kind: 'eye', scale: 1, x: null, y: 0 }] },
  ]) {
    const toy = { ...packed.toy, ...invalid };
    assert.throws(() => readShelf({ toys: [base, toy] }));
    assert.throws(() => readDraft({ ...packed, toy }, 2));
  }
});

let session = 0;
const adapter = () => import('../../apps/cove/fluff-factory/versions/0.9.0/package/host.js?session=' + ++session);
function browser(t) {
  let raw = null;
  const localStorage = {
    getItem: () => raw,
    setItem: (_, next) => {
      raw = next;
    },
  };
  globalThis.window = { localStorage };
  window.parent = window;
  t.after(() => {
    delete globalThis.window;
  });
  return localStorage;
}

test('standalone tabs detect stale saves and failed reads do not unlock fallback writes', async (t) => {
  const storage = browser(t);
  const a = await adapter(),
    b = await adapter();
  assert.equal(await a.loadSettings(), null);
  assert.equal(await b.loadSettings(), null);
  await a.saveSettings({ name: 'Delta' });
  await assert.rejects(b.saveSettings({ name: 'Mochi' }), { code: 'conflict' });
  assert.equal((await b.loadSettings()).name, 'Delta');
  for (const bad of ['{', 'null', 'false', '[]']) {
    storage.setItem('', bad);
    await assert.rejects(b.loadSettings());
    await assert.rejects(b.saveSettings({ name: 'Mochi' }));
    assert.equal(storage.getItem(), bad);
  }
});

test('a synchronous last draft survives a delayed browser lock, file storage and a stale pagehide', async (t) => {
  const storage = browser(t);
  let run;
  window.navigator = {
    locks: {
      request: (_, fn) =>
        new Promise((resolve) => {
          run = () => resolve(fn());
        }),
    },
  };
  const a = await adapter(),
    b = await adapter();
  await a.loadSettings();
  await b.loadSettings();
  const pending = a.saveSettings({ draft: 'pending' });
  const last = a.saveSettings({ draft: 'latest' }, true);
  assert.equal(JSON.parse(storage.getItem()).draft, 'latest');
  run();
  await Promise.all([pending, last]);
  await assert.rejects(b.saveSettings({ draft: 'stale' }, true), { code: 'conflict' });
  assert.equal(JSON.parse(storage.getItem()).draft, 'latest');
  window.location = { protocol: 'file:' };
  const offline = a.saveSettings({ draft: 'offline' });
  assert.equal(JSON.parse(storage.getItem()).draft, 'offline');
  await offline;
});

function desktop(t) {
  const row = { rev: 0, body: null };
  const context = {};
  const startup = JSON.parse(readFileSync(new URL('../../apps/cove/fluff-factory/versions/0.9.0/package/cove-startup.json', import.meta.url)));
  const sql = {
    async migrate(steps) {
      assert.deepEqual({ format: 'cove.startup/1', steps }, startup);
    },
    async query() {
      return [{ ...row }];
    },
    async execute(_, [body, rev]) {
      if (row.rev !== rev) return { changes: 0 };
      row.body = body;
      row.rev++;
      return { changes: 1 };
    },
  };
  globalThis.window = { cove: { ready: Promise.resolve(), sql, ui: { getContext: () => context } } };
  t.after(() => {
    delete globalThis.window;
  });
  return { context, row };
}

test('installed copies share the startup migration, serialize saves and detect edits in another view', async (t) => {
  const { context, row } = desktop(t);
  const a = await adapter(),
    b = await adapter();
  await a.loadSettings();
  await b.loadSettings();
  const data = { custom: { value: 1 }, draft: packDraft({ step: 'stuff', index: -1, toy: design }) };
  await Promise.all([a.saveSettings({}), a.saveSettings(data)]);
  assert.equal(row.rev, 2);
  await assert.rejects(b.saveSettings({}), { code: 'conflict' });
  assert.deepEqual(await b.loadSettings(), clone(data));
  context.readOnly = true;
  assert.equal(a.isReadOnly(), true);
  await assert.rejects(a.saveSettings({}), { code: 'readonly' });
  context.readOnly = false;
  context.phone = true;
  context.connected = true;
  await assert.rejects(a.saveSettings({}), { code: 'readonly' });
  context.phoneCanEdit = true;
  context.connected = false;
  await assert.rejects(a.saveSettings({}), { code: 'readonly' });
  assert.equal(row.rev, 2);
  context.connected = true;
  await a.saveSettings(data);
  assert.equal(row.rev, 3);
  row.body = '{';
  await assert.rejects(a.loadSettings());
  await assert.rejects(a.saveSettings({}));
  assert.equal(row.rev, 3);
});

test('ten 3000-point toys and an extra draft fit through the SQL adapter, which rejects unreadable rows', async (t) => {
  const { row } = desktop(t);
  const db = await adapter();
  await db.loadSettings();
  const strokes = Array.from({ length: 16 }, (_, i) => {
    const count = i < 8 ? 187 : 188;
    const r = 0.49 - i * 0.017;
    return Array.from({ length: count }, (_, j) => {
      const a = (j * Math.PI * 2) / count;
      return [Math.sin(a), Math.cos(a)].map((v) => Math.round((0.5 + v * r) * 10000) / 10000);
    });
  });
  const features = Array.from({ length: pinLimit }, (_, i) => ({
    kind: 'bandage',
    x: i / 19 - 0.5,
    y: i / 39 - 0.5,
    scale: 1.2345,
    angle: -135,
  }));
  const toy = {
    ...base,
    strokes,
    features,
    print: 'stripes',
    accent: '#f5bec0',
    name: '<>&'.repeat(6),
    secret: true,
    baths: 123,
    catches: 77,
    birth: { serial: 'FF-222321', day: '2026-01-01', persona: 7, reissued: false },
  };
  const models = [base, ...Array(capacity).fill(toy)];
  const saved = packShelf(models, capacity, true, 'ja');
  const draft = { index: capacity, step: 'face', toy };
  saved.draft = packDraft(draft);
  await db.saveSettings(saved);
  const reload = await db.loadSettings();
  assert.deepEqual(
    readShelf(reload).toys,
    models.map((model) => ({ ...model, sound: true }))
  );
  assert.deepEqual(readDraft(reload.draft, models.length), draft);
  await assert.rejects(db.saveSettings({ extra: '<'.repeat(50000) }), /too large/);
  assert.equal(row.rev, 1);
});
