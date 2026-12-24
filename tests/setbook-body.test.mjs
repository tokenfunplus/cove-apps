import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { createContext, runInContext } from 'node:vm';

const pkg = new URL('../apps/cove/setbook/versions/0.2.2/package/', import.meta.url);
const source = (name) => readFileSync(new URL(name, pkg), 'utf8');
const entry = { id: 'measurement', day: '2026-04-07', kg: 65, created: 1 };
const photo = 'photo-id';

async function fixture(t, { initial = entry, canRemove = true } = {}) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(JSON.parse(source('cove-startup.json')).steps[0][0].sql);
  const photos = new Set(initial.photoId ? [initial.photoId] : []);
  const state = { puts: 0, removes: 0, offline: false, lostReply: false, now: Date.now() };
  const sql = {
    async migrate() {},
    async query(query, params) {
      if (state.offline || (state.lostReply && query.startsWith('SELECT rev,doc'))) throw Error('Offline');
      return db.prepare(query).all(...params);
    },
    async transaction(statements) {
      if (state.beforeSubmit && statements.some(({ params }) => params[0] === 'body')) {
        const inspect = state.beforeSubmit;
        state.beforeSubmit = null;
        await inspect();
      }
      db.exec('BEGIN');
      try {
        for (const { sql, params } of statements) db.prepare(sql).run(...params);
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
      if (state.lostReply) throw Error('No acknowledgement');
    },
  };
  const cove = {
    sql,
    ui: { getContext: () => ({}) },
    media: {
      async put() {
        state.puts++;
        photos.add(photo);
        return { id: photo };
      },
      async remove({ id }) {
        state.removes++;
        photos.delete(id);
      },
    },
  };
  async function client(remove = true) {
    const handlers = new Map();
    const controls = {
      'bd-editor': {
        dataset: { id: entry.id },
        isConnected: true,
        querySelector: (name) =>
          name === '#bd-day' ? { value: entry.day, checkValidity: () => true } : { value: '' },
        querySelectorAll: () => [],
      },
      'bd-photo': {
        dataset: { new: '1' },
        querySelector: () => ({ src: 'data:image/png;base64,AAAA' }),
      },
    };
    const document = {
      addEventListener() {},
      getElementById: (id) => controls[id],
      querySelector: () => null,
    };
    const api = {
      ...cove,
      supports: (method) => method === 'media.put' || (method === 'media.remove' && remove),
    };
    const ctx = createContext({
      document,
      TextEncoder,
      crypto,
      cove: api,
      window: { cove: api },
      navigator: { language: 'en' },
      Date: class extends Date {
        static now() {
          return state.now;
        }
      },
    });
    const load = (name) => runInContext(source(name), ctx, { filename: name });
    load('core.js');
    const SB = runInContext('SB', ctx);
    Object.assign(SB, {
      on: (name, fn) => handlers.set(name, fn),
      close() {},
      toast() {},
      render() {},
      progressPlot: () => '',
      confirm: async () => true,
    });
    load('storage.js');
    load('body.js');
    await SB.initStore();
    const click = (name) => handlers.get('bd-' + name)({ dataset: {} });
    return { SB, click };
  }
  const other = await client();
  await other.SB.save('body', initial);
  const editor = await client(canRemove);
  const write = (row) => other.SB.save('body', row);
  return { ...editor, state, photos, write, client };
}

test('a body edit conflict releases an unreferenced upload and blocks further stale uploads', async (t) => {
  const { click, state, photos, write, client } = await fixture(t);
  await write({ ...entry, kg: 66 });
  await assert.rejects(click('save'), /Save unconfirmed/);
  assert.equal(photos.size, 0);
  assert.equal(state.removes, 1);
  assert.equal((await client()).SB.get('body', entry.id).kg, 66);
  await assert.rejects(click('save'), /refresh/);
  assert.equal(state.puts, 1);
});

test('concurrent reuse of a photo protects it during both rollback and entry deletion', async (t) => {
  for (const action of ['save', 'delete']) {
    const initial = action === 'delete' ? { ...entry, photoId: photo } : entry;
    const { click, state, photos, write, client } = await fixture(t, { initial });
    await write({ ...entry, id: 'other', photoId: photo });
    if (action === 'save') {
      await write({ ...entry, kg: 66 });
      await assert.rejects(click(action), /Save unconfirmed/);
    } else {
      await click(action);
      assert.equal((await client()).SB.get('body', entry.id), undefined);
    }
    assert.equal(state.removes, 0);
    assert.ok(photos.has(photo));
  }
});

test('a committed upload survives a lost transaction reply and a failed revision check', async (t) => {
  const { click, state, photos, client } = await fixture(t);
  state.lostReply = true;
  await assert.rejects(click('save'), /Save unconfirmed/);
  state.lostReply = false;
  assert.equal((await client()).SB.get('body', entry.id).photoId, photo);
  assert.equal(state.removes, 0);
  assert.ok(photos.has(photo));
});

test('offline photo checks leave the file alone until a fresh query confirms whether it is used', async (t) => {
  for (const reused of [false, true]) {
    const { SB, click, state, photos, write } = await fixture(t);
    await write({ ...entry, kg: 66 });
    state.offline = true;
    await assert.rejects(click('save'), /Reconnect/);
    assert.equal(state.removes, 0);
    assert.ok(photos.has(photo));
    assert.match(SB.body(), /data-action="bd-check-photos"/);
    state.offline = false;
    if (reused) await write({ ...entry, id: 'other', photoId: photo });
    await click('check-photos');
    assert.equal(photos.has(photo), reused);
    assert.doesNotMatch(SB.body(), /data-action="bd-check-photos"/);
  }
});

test('a phone conflict leaves a persistent check that a new Mac view can safely resolve', async (t) => {
  const { click, state, photos, write, client } = await fixture(t, { canRemove: false });
  await write({ ...entry, kg: 66 });
  await assert.rejects(click('save'), /check the saved entry on your Mac/);
  assert.ok(photos.has(photo));
  assert.equal(state.removes, 0);
  const mac = await client();
  assert.match(mac.SB.body(), /data-action="bd-check-photos"/);
  await mac.click('check-photos');
  assert.equal(state.removes, 0);
  state.now += 121000;
  await mac.click('check-photos');
  assert.equal(state.removes, 1);
  assert.equal((await client()).SB.records('photoCheck').length, 0);
});

test('a phone commits a new photo and resolves its marker in one transaction', async (t) => {
  const { click, state, client, photos } = await fixture(t, { canRemove: false });
  state.beforeSubmit = async () => {
    const mac = await client();
    assert.equal(mac.SB.records('photoCheck').length, 1);
    // An older check for the same deduplicated file cannot erase an active upload.
    await mac.SB.save('photoCheck', { id: 'older', photoId: photo });
    await mac.click('check-photos');
    assert.equal(mac.SB.get('photoCheck', 'older'), undefined);
    assert.equal(state.removes, 0);
  };
  await click('save');
  const mac = await client();
  assert.equal(mac.SB.records('photoCheck').length, 0);
  assert.equal(mac.SB.get('body', entry.id).photoId, photo);
  assert.ok(photos.has(photo));
});

test('a delayed phone commit cannot link a photo already reclaimed by a Mac', async (t) => {
  const { click, state, client, photos } = await fixture(t, { canRemove: false });
  state.beforeSubmit = async () => {
    state.now += 121000;
    const mac = await client();
    await mac.click('check-photos');
  };
  await assert.rejects(click('save'), /Save unconfirmed/);
  const mac = await client();
  assert.equal(mac.SB.get('body', entry.id).kg, 65);
  assert.equal(mac.SB.get('body', entry.id).photoId, undefined);
  assert.equal(mac.SB.records('photoCheck').length, 0);
  assert.equal(photos.size, 0);
});

test('deletions and replacements leave a durable cleanup marker if the post-commit check fails', async (t) => {
  for (const action of ['save', 'delete']) {
    const { click, state, client, photos } = await fixture(t, { initial: { ...entry, photoId: 'previous' } });
    state.offline = true;
    await click(action);
    assert.ok(photos.has('previous'));
    state.offline = false;
    const mac = await client();
    assert.equal(mac.SB.records('photoCheck')[0].photoId, 'previous');
    await mac.click('check-photos');
    assert.ok(!photos.has('previous'));
    assert.equal(photos.has(photo), action === 'save');
    assert.equal((await client()).SB.records('photoCheck').length, 0);
  }
});
