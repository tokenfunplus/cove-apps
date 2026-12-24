import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { runInNewContext } from 'node:vm';

const root = new URL('../apps/cove/ripple/versions/1.1.0/package/', import.meta.url);
const source = readFileSync(new URL('store.js', root), 'utf8');
const startup = JSON.parse(readFileSync(new URL('cove-startup.json', root), 'utf8'));
const work = {
  id: 'studio',
  title: "Rain's edge",
  created: 1724000000001,
  kind: 'round',
  pair: false,
  layers: [1, 2],
};
const jpeg = 'data:image/jpeg;base64,/9j/AAAA';
const other = 'data:image/jpeg;base64,/9j/BBBB';

async function start(cove) {
  const window = { cove };
  runInNewContext(source, { window, TextEncoder });
  await window.RippleStore.init();
  return window.RippleStore;
}

function mock(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  let migrated = false;
  const context = { surface: 'page' },
    media = new Map();
  const host = {
    ready: Promise.resolve(),
    ui: { getContext: () => context },
    supports: () => true,
    sql: {
      async migrate(steps) {
        assert.deepEqual(structuredClone(steps), startup.steps);
        if (migrated) return;
        for (const batch of steps) for (const { sql } of batch) db.exec(sql);
        migrated = true;
      },
      async query(sql, params = []) {
        return db.prepare(sql).all(...params);
      },
      async execute(sql, params = []) {
        return db.prepare(sql).run(...params);
      },
    },
    media: {
      async put({ dataUrl }) {
        const id = dataUrl.slice(-4);
        media.set(id, dataUrl);
        return { id };
      },
      async get({ id }) {
        return media.has(id) ? { dataUrl: media.get(id) } : null;
      },
      async remove({ id }) {
        return { removed: media.delete(id) };
      },
    },
  };
  return { host, context, media };
}

for (const backend of ['SQLite', 'memory']) {
  test(`Ripple ${backend} stores independent snapshots and pages only work summaries`, async (t) => {
    const store = await start(backend === 'SQLite' ? mock(t).host : undefined);
    assert.equal(store.temporary, backend === 'memory');
    assert.equal(store.readOnly, false);
    assert.equal(await store.getDraft(), null);
    const draft = { drops: [5] };
    const saving = store.setDraft(draft);
    draft.drops.push(7);
    await saving;
    assert.deepEqual(structuredClone(await store.getDraft()), { drops: [5] });
    const pair = { ...work, id: 'twin', created: work.created + 1, pair: true };
    await Promise.all([store.save(work, jpeg), store.save(pair, jpeg)]);
    assert.deepEqual(structuredClone(await store.list(0, 1)), [
      { id: pair.id, title: pair.title, created: pair.created, kind: pair.kind, pair: true },
    ]);
    assert.equal((await store.list(1, 1))[0].id, work.id);
    assert.deepEqual(structuredClone(await store.get(work.id)), work);
    await store.save({ ...work, title: 'New' }, other);
    assert.equal(await store.preview(work.id), other);
    assert.equal(await store.preview(pair.id), jpeg);
    await store.remove(work.id);
    assert.equal(await store.get(work.id), null);
    assert.equal(await store.preview(work.id), null);
    await store.setDraft(null);
    assert.equal(await store.getDraft(), null);
    await Promise.all([store.setDraft(null), store.setDraft(draft), store.setDraft({ drops: [9] })]);
    assert.deepEqual(structuredClone(await store.getDraft()), { drops: [9] });
  });
}

test('Ripple detects concurrent first drafts without blocking collection saves', async (t) => {
  const { host } = mock(t);
  const first = await start(host);
  const second = await start(host);
  assert.equal(await first.getDraft(), null);
  assert.equal(await second.getDraft(), null);
  await first.setDraft({ sound: true });
  await assert.rejects(second.setDraft({ sound: false }), { name: 'DraftConflict' });
  await assert.rejects(second.setDraft(null), { name: 'DraftConflict' });
  await second.save(work);
  assert.deepEqual(structuredClone(await first.get(work.id)), work);
  assert.equal((await first.getDraft()).sound, true);

  // A serialized null must remain a valid baseline after reopening.
  await first.setDraft(null);
  assert.equal(await second.getDraft(), null);
  await second.setDraft({ sound: false });
  await assert.rejects(first.setDraft(null), { name: 'DraftConflict' });
  const third = await start(host);
  await assert.rejects(third.setDraft({}), { name: 'DraftConflict' });
  assert.equal((await third.getDraft()).sound, false);
});

test('Ripple keeps conflicts latched until a fresh read or explicit overwrite succeeds', async (t) => {
  const { host, context } = mock(t);
  const editor = await start(host);
  await editor.setDraft({ n: 1 });
  const stale = await start(host);
  assert.equal((await stale.getDraft()).n, 1);
  await editor.setDraft({ n: 2 });
  await assert.rejects(stale.setDraft({ n: 3 }), { name: 'DraftConflict' });
  // Even if the other window undoes its edit, autosave cannot resume silently.
  await editor.setDraft({ n: 1 });
  context.readOnly = true;
  await assert.rejects(stale.overwriteDraft({ n: 4 }), /cannot save/);
  context.readOnly = false;
  await assert.rejects(stale.setDraft({ n: 5 }), { name: 'DraftConflict' });
  assert.equal((await editor.getDraft()).n, 1);
  await editor.setDraft({ n: 6 });
  await stale.overwriteDraft({ n: 7 });
  await stale.setDraft({ n: 8 });
  await assert.rejects(editor.setDraft(null), { name: 'DraftConflict' });

  const [fresh] = await Promise.all([editor.getDraft(), editor.setDraft(null)]);
  assert.equal(fresh.n, 8);
  assert.equal(await stale.getDraft(), null);
});

test('Ripple advances the draft baseline only after a confirmed commit', async (t) => {
  const { host } = mock(t);
  const store = await start(host);
  const execute = host.sql.execute;
  await store.setDraft({ n: 1 });
  host.sql.execute = async () => {
    throw new Error('Full database');
  };
  await assert.rejects(store.setDraft({ n: 2 }), /Full database/);
  host.sql.execute = execute;
  await store.setDraft({ n: 3 });
  host.sql.execute = async (...args) => {
    await execute(...args);
    throw new Error('Lost acknowledgement');
  };
  await assert.rejects(store.setDraft({ n: 4 }), /Lost acknowledgement/);
  host.sql.execute = execute;
  await assert.rejects(store.setDraft({ n: 5 }), { name: 'DraftConflict' });
  assert.equal((await store.getDraft()).n, 4);
});

test('Ripple protects shared media, tolerates absent previews and does not hide SQL failures', async (t) => {
  const { host, media } = mock(t);
  const store = await start(host);
  await store.save(work, jpeg);
  await store.save({ ...work, id: 'twin' }, jpeg);
  await store.remove('twin');
  assert.equal(await store.preview(work.id), jpeg);
  const execute = host.sql.execute;
  host.sql.execute = async () => {
    throw new Error('Full database');
  };
  await assert.rejects(store.save(work, other), /Full database/);
  assert.deepEqual([...media.values()], [jpeg]);
  host.sql.execute = async (...args) => {
    await execute(...args);
    throw new Error('Lost acknowledgement');
  };
  await assert.rejects(store.save({ ...work, id: 'second' }, other), /Lost acknowledgement/);
  assert.equal(await store.preview('second'), other);
  host.sql.execute = execute;
  await store.remove(work.id);
  assert.deepEqual([...media.values()], [other]);
  media.clear();
  assert.equal(await store.preview('second'), null);
  host.media.put = async () => {
    throw new Error('Media unavailable');
  };
  await store.save(work, jpeg);
  assert.equal(await store.preview(work.id), null);
  assert.deepEqual(structuredClone(await store.get(work.id)), work);
});

test('Ripple requires phone edit access at commit and leaves the Mac draft alone', async (t) => {
  const { host, context } = mock(t);
  const store = await start(host);
  assert.equal(store.autoSave, true);
  await store.setDraft({ drops: 3 });
  Object.assign(context, { phone: true, connected: true });
  assert.equal(store.readOnly, true);
  await assert.rejects(store.save(work, jpeg));
  context.phoneCanEdit = true;
  assert.equal(store.readOnly, false);
  assert.equal(store.autoSave, false);
  await assert.rejects(store.setDraft({ drops: 7 }));
  await assert.rejects(store.overwriteDraft({ drops: 7 }));
  assert.equal((await store.getDraft()).drops, 3);
  host.media.put = async () => {
    context.connected = false;
    return { id: 'test' };
  };
  await assert.rejects(store.save(work, jpeg));
  assert.equal(store.readOnly, true);
  context.connected = true;
  assert.equal(await store.get(work.id), null);
  await store.save(work);
  await assert.rejects(store.remove(work.id));
  assert.equal((await store.get(work.id)).id, work.id);
});

for (const backend of ['SQLite', 'memory']) {
  test('Daily entries reserve a single palette and verse in ' + backend, async (t) => {
    const h = backend === 'SQLite' ? mock(t) : null;
    const db = await start(h?.host);
    const other = h ? await start(h.host) : db;
    const day = '2026-12-23';
    assert.equal(await db.journal(day), null);
    const pair = await Promise.all([db.journal(day, 101), other.journal(day, 202)]);
    assert.equal(pair[0].seed, pair[1].seed);
    const seed = pair[0].seed;
    assert.equal((await db.journal(day, seed + 1, { title: 'not current' })).slip, null);
    const slip = { title: 'Snow' };
    assert.equal((await other.journal(day, seed, slip)).slip.title, 'Snow');
    assert.equal((await db.journal(day, seed, { title: 'Wind' })).slip.title, 'Snow');
    assert.equal((await db.journal(day)).slip.title, 'Snow');
    assert.equal((await other.journal('2026-12-24', 103)).slip, null);
    assert.equal(await db.getDraft(), null);
    assert.equal((await db.list()).length, 0);
    assert.throws(() => db.journal('2026-02-30', 7));
    assert.throws(() => db.journal(day, -1));
    if (h) {
      h.context.readOnly = true;
      await assert.rejects(other.journal(day, seed, slip));
      assert.equal((await db.journal(day)).slip.title, 'Snow');
    }
  });
}
