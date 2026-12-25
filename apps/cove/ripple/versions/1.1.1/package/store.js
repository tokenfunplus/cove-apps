(() => {
  'use strict';

  const host = window.cove;
  const context = () => host?.ui.getContext() || {};
  const encoder = new TextEncoder();
  // These statements must match cove-startup.json. Phones can verify but not apply them.
  const steps = [
    [
      {
        sql: 'CREATE TABLE ripple_works(id TEXT PRIMARY KEY, title TEXT NOT NULL, created INTEGER NOT NULL, kind TEXT NOT NULL, pair INTEGER NOT NULL, body TEXT NOT NULL, preview TEXT)',
      },
      { sql: 'CREATE TABLE ripple_draft(id INTEGER PRIMARY KEY, body TEXT NOT NULL)' },
    ],
    [{ sql: 'CREATE TABLE ripple_days(day TEXT PRIMARY KEY, seed INTEGER NOT NULL, slip TEXT)' }],
  ];
  let opening,
    db,
    memory,
    ready = false;
  let writes = Promise.resolve();
  // A missing row is undefined, distinct from the serialized draft "null".
  let draftBody;
  let draftConflict = false;

  function readOnly() {
    if (!ready) return true;
    const view = context();
    return (
      !!view.readOnly ||
      view.surface === 'inline' ||
      (!!view.phone && (view.connected !== true || view.phoneCanEdit !== true))
    );
  }

  function requireWrite() {
    if (readOnly()) throw new Error('This session cannot save to Ripple.');
  }

  async function open() {
    if (host) {
      await host.ready;
      if (context().surface === 'inline') throw new Error('Open Ripple to access the collection.');
      await host.sql.migrate(steps);
    } else {
      // Standalone browser only. Never substitute browser data for a failed Cove database.
      try {
        db = await new Promise((resolve, reject) => {
          const request = window.indexedDB.open('cove.ripple', 1);
          request.onupgradeneeded = () => {
            request.result.createObjectStore('works').createIndex('created', 'created');
          };
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        db.onversionchange = () => db.close();
      } catch {
        memory = new Map();
      }
    }
    ready = true;
  }

  function init() {
    return (opening ??= open().catch((error) => {
      opening = null;
      throw error;
    }));
  }

  // Wait for commit, not just the request's success event (quota failures can come later).
  function browserRequest(mode, run) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction('works', mode);
      const request = run(tx.objectStore('works'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error || new Error('Storage transaction was interrupted.'));
    });
  }

  // The numeric key 0 holds a draft; only string-keyed works have a creation date.
  function browserRead(key) {
    return memory ? memory.get(key) : browserRequest('readonly', (store) => store.get(key));
  }

  function browserPut(key, value) {
    if (memory) memory.set(key, value);
    else return browserRequest('readwrite', (store) => store.put(value, key));
  }

  function metadata({ id, title, created, kind, pair }) {
    return { id, title, created, kind, pair: !!pair };
  }

  async function list(offset = 0, limit = 12) {
    if (
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      !Number.isInteger(limit) ||
      limit < 0 ||
      limit > 100
    )
      throw new Error('Request a page of up to 100 works.');
    if (!limit) return [];
    await init();
    await writes;
    if (host) {
      const rows = await host.sql.query(
        'SELECT id,title,created,kind,pair FROM ripple_works ORDER BY created DESC,id DESC LIMIT ? OFFSET ?',
        [limit, offset],
      );
      return rows.map(metadata);
    }
    if (memory)
      return [...memory.values()]
        .filter((row) => row.id)
        .sort((a, b) => b.created - a.created || (b.id > a.id ? 1 : -1))
        .slice(offset, offset + limit)
        .map(metadata);
    const rows = [];
    await browserRequest('readonly', (store) => {
      const request = store.index('created').openCursor(null, 'prev');
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return;
        if (offset) {
          const skip = Math.min(offset, 0xffffffff);
          offset -= skip;
          return cursor.advance(skip);
        }
        rows.push(metadata(cursor.value));
        if (rows.length < limit) cursor.continue();
      };
      return request;
    });
    return rows;
  }

  async function read(key) {
    await init();
    await writes;
    const row = host
      ? (await host.sql.query('SELECT body FROM ripple_works WHERE id=?', [key]))[0]
      : await browserRead(key);
    return row ? JSON.parse(row.body) : null;
  }

  async function previewId(id) {
    const [row] = await host.sql.query('SELECT preview FROM ripple_works WHERE id=?', [id]);
    return row?.preview ?? null;
  }

  async function preview(id) {
    await init();
    await writes;
    if (!host) return (await browserRead(id))?.preview ?? null;
    if (!host.supports('media.get')) return null;
    const ref = await previewId(id);
    if (!ref) return null;
    try {
      return (await host.media.get({ id: ref }))?.dataUrl ?? null;
    } catch {
      return null; // Database backups do not contain the optional preview files.
    }
  }

  async function release(ref) {
    if (!ref || context().phone || !host.supports('media.remove')) return;
    try {
      const [used] = await host.sql.query('SELECT id FROM ripple_works WHERE preview=? LIMIT 1', [ref]);
      if (!used) await host.media.remove({ id: ref });
    } catch {
      // A cleanup error must not misreport the outcome of the work's SQL commit.
    }
  }

  // Queue draft reads with writes so an older read cannot reset a newer baseline.
  function enqueue(run) {
    const result = writes.then(async () => {
      await init();
      return run();
    });
    writes = result.catch(() => {});
    return result;
  }

  function write(run) {
    return enqueue(() => {
      requireWrite();
      return run();
    });
  }

  function serialize(value) {
    const body = JSON.stringify(value);
    if (body === undefined || encoder.encode(body).length > 110 * 1024)
      throw new Error('Reduce the design to 110 KiB or less.');
    return body;
  }

  function getDraft() {
    return enqueue(async () => {
      const row = host
        ? (await host.sql.query('SELECT body FROM ripple_draft WHERE id=1'))[0]
        : await browserRead(0);
      const data = row ? JSON.parse(row.body) : null;
      draftBody = row?.body;
      draftConflict = false;
      return data;
    });
  }

  async function updateDraft(body, overwrite) {
    if (host) {
      const result =
        overwrite || draftBody === undefined
          ? await host.sql.execute(
              'INSERT INTO ripple_draft(id,body) VALUES(1,?) ON CONFLICT(id) ' +
                (overwrite ? 'DO UPDATE SET body=excluded.body' : 'DO NOTHING'),
              [body],
            )
          : await host.sql.execute('UPDATE ripple_draft SET body=? WHERE id=1 AND body=?', [
              body,
              draftBody,
            ]);
      return result.changes === 1;
    }
    if (memory || overwrite) {
      await browserPut(0, { body });
      return true;
    }
    // An IndexedDB readwrite transaction excludes other tabs for both operations.
    const previous = await browserRequest('readwrite', (store) => {
      const request = store.get(0);
      request.onsuccess = () => {
        if (request.result?.body === draftBody) store.put({ body }, 0);
      };
      return request;
    });
    return previous?.body === draftBody;
  }

  async function persistDraft(data, overwrite) {
    const body = serialize(data);
    return write(async () => {
      if (context().phone) throw new Error('Save the finished fan on this phone instead.');
      if ((!overwrite && draftConflict) || !(await updateDraft(body, overwrite))) {
        draftConflict = true;
        const error = new Error('Another window changed the Ripple draft.');
        error.name = 'DraftConflict';
        throw error;
      }
      draftBody = body;
      draftConflict = false;
    });
  }

  async function save(work, jpeg) {
    const body = serialize(work);
    const info = metadata(work);
    const { id, title, created, kind, pair } = info;
    if (
      !id ||
      !kind ||
      !Number.isSafeInteger(created) ||
      [id, title, kind].some(
        (field, i) => typeof field !== 'string' || encoder.encode(field).length > (i === 1 ? 256 : 96),
      )
    )
      throw new Error('Check the title and details of this work.');
    const dataUrl = jpeg?.startsWith('data:image/jpeg;base64,') ? jpeg : null;
    return write(async () => {
      if (!host) return browserPut(id, { ...info, body, preview: dataUrl });
      const old = await previewId(id);
      let ref = null;
      if (dataUrl && host.supports('media.put')) {
        requireWrite();
        try {
          ref = (await host.media.put({ dataUrl })).id;
        } catch {
          // The recipe alone is sufficient to reconstruct a design.
        }
      }
      try {
        requireWrite();
        await host.sql.execute(
          'INSERT INTO ripple_works(id,title,created,kind,pair,body,preview) VALUES(?,?,?,?,?,?,?) ' +
            'ON CONFLICT(id) DO UPDATE SET title=excluded.title,created=excluded.created,kind=excluded.kind,' +
            'pair=excluded.pair,body=excluded.body,preview=excluded.preview',
          [id, title, created, kind, +pair, body, ref],
        );
      } catch (error) {
        if (ref !== old) await release(ref);
        throw error;
      }
      if (old !== ref) await release(old);
    });
  }

  async function remove(id) {
    if (typeof id !== 'string' || !id) throw new Error('Select a saved work.');
    return write(async () => {
      if (context().phone) throw new Error('Remove saved works on your Mac.');
      if (memory) return memory.delete(id);
      if (!host) return browserRequest('readwrite', (store) => store.delete(id));
      const old = await previewId(id);
      await host.sql.execute('DELETE FROM ripple_works WHERE id=?', [id]);
      await release(old);
    });
  }

  // The first writer reserves one seed per date. A second window can finish
  // the same palette but cannot silently replace its first completed verse.
  function journal(day, seed, slip) {
    if (
      typeof day !== 'string' ||
      !/^20\d\d-\d\d-\d\d$/.test(day) ||
      !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0, 10) !== day
    )
      throw Error('Invalid day');
    const key = 'day:' + day;
    const updating = seed !== undefined;
    if (updating && (!Number.isInteger(seed) || seed < 1 || seed > 2147483646))
      throw Error('Invalid daily seed');
    const body = slip ? serialize(slip) : null;
    return (updating ? write : enqueue)(async () => {
      let row;
      if (host) {
        if (updating) {
          if (body)
            await host.sql.execute(
              'UPDATE ripple_days SET slip=? WHERE day=? AND seed=? AND slip IS NULL',
              [body, day, seed],
            );
          else
            await host.sql.execute(
              'INSERT INTO ripple_days(day,seed) VALUES(?,?) ON CONFLICT(day) DO NOTHING',
              [day, seed],
            );
        }
        [row] = await host.sql.query('SELECT seed,slip FROM ripple_days WHERE day=?', [day]);
      } else {
        const update = (previous) => {
          row = previous;
          if (!updating) return;
          if (!body && !row) row = { seed, slip: null };
          if (body && row?.seed === seed && !row.slip) row = { seed, slip: body };
          return row !== previous;
        };
        if (memory) {
          if (update(memory.get(key))) memory.set(key, row);
        } else
          await browserRequest(updating ? 'readwrite' : 'readonly', (store) => {
            const request = store.get(key);
            request.onsuccess = () => {
              if (update(request.result)) store.put(row, key);
            };
            return request;
          });
      }
      return row ? { day, seed: row.seed, slip: row.slip ? JSON.parse(row.slip) : null } : null;
    });
  }

  window.RippleStore = {
    journal,
    init,
    getDraft,
    setDraft: (data) => persistDraft(data, false),
    overwriteDraft: (data) => persistDraft(data, true),
    list,
    get: read,
    save,
    remove,
    preview,
    get readOnly() {
      return readOnly();
    },
    get autoSave() {
      return !readOnly() && !context().phone && !memory;
    },
    get temporary() {
      return !!memory;
    },
  };
})();
