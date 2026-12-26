import { tr } from './i18n.js';
import { privateFields } from './privacy.js';
import { snapshotText } from './snapshot.js';
import { cardImage } from './chat-card.js';

// The same explicit projection is used for issued tickets and Chat. Editor
// state and browser deliveries must never be included in a shared record.
const keys = ['title', 'date', 'meet', 'place', 'start', 'bring', 'notes', 'zone', 'status', 'template'];
const templates = ['express', 'live', 'social', 'standard'];
const encoder = new TextEncoder();

function fail(code, message) {
  throw Object.assign(new Error(message), { code });
}

function check(condition) {
  if (!condition) fail('invalid', 'Check the ticket details and try again.');
}

function ensureCurrent(condition) {
  if (!condition) fail('conflict', 'This ticket changed in another view. Reopen it before saving.');
}

function ensureChanged(last, record) {
  ensureCurrent((last?.version ?? 0) === record.version - 1);
  if (last && keys.every((key) => last.fields[key] === record.fields[key]))
    fail('unchanged', 'This ticket already matches the latest edition.');
}

function clearSources(value) {
  const draft = { ...value, raw: '', proposals: [], warnings: [], notices: [] };
  if (value.recovery) draft.recovery = clearSources(value.recovery);
  return draft;
}

function checkId(id) {
  check(typeof id === 'string' && id.trim() && id.length <= 128 && !id.includes('\0'));
}

function project(fields) {
  check(fields && typeof fields === 'object');
  const result = {};
  for (const key of keys) {
    const value = fields[key] ?? '';
    check(typeof value === 'string');
    result[key] = value;
  }
  result.status ||= 'scheduled';
  result.template ||= 'standard';
  check(['scheduled', 'cancelled'].includes(result.status) && templates.includes(result.template));
  return result;
}

// Account for the host's additional HTML-safe escaping in JSON byte budgets.
function bytes(value) {
  return encoder.encode(JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, '......')).length;
}

function withinBudget(value) {
  const size = bytes(value);
  if (size > 220 * 1024) fail('capacity', 'This entry is too large. Shorten the text and try again.');
  return size;
}

function immutable(record) {
  Object.freeze(record.fields);
  Object.freeze(record.notices);
  return Object.freeze(record);
}

export function ticketText(record) {
  const { title, date, meet, start, zone, place, bring, notes, status } = project(record.fields);
  return [
    (status === 'cancelled' ? tr('CANCELLED · ', '已取消 · ') : '') + (title || tr('Rendezvous')),
    date,
    status !== 'cancelled' && meet && tr('Meet at ', '集合时间：') + meet,
    status !== 'cancelled' && start && tr('Starts at ', '开始时间：') + start,
    status !== 'cancelled' && zone && tr('Time zone: ', '时区：') + zone,
    place && tr('Place: ', '集合地点：') + place,
    status !== 'cancelled' && bring && tr('Bring: ', '携带物品：') + bring,
    notes && tr('Notes: ', '备注：') + notes,
  ]
    .filter(Boolean)
    .join('\n');
}

function shorten(text, limit) {
  const chars = Array.from(text.replace(/\s+/g, ' ').trim());
  return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : chars.join('');
}

function publicItem({ id, version, fields: f }) {
  return {
    label: (f.status === 'cancelled' ? tr('Cancelled · ', '已取消 · ') : '') + (shorten(f.title, 88) || tr('Rendezvous')),
    detail: [f.date, f.status !== 'cancelled' && f.meet && tr(
      'Meet at ' + f.meet + (f.zone ? ' ' + f.zone : '') + (f.place ? ' at ' + f.place : '') + '.',
      '集合时间为' + f.meet + (f.zone ? ' ' + f.zone : '') + (f.place ? '，集合地点为' + f.place : '') + '。',
    ), (f.status === 'cancelled' || !f.meet) && f.place, 'v' + version]
      .filter(Boolean)
      .map((value) => shorten(value, 150))
      .join('\n'),
    content: snapshotText({ id, version, fields: f }),
  };
}

async function visual(ticket, limits, remaining) {
  if (!limits?.maxPreviews || !(remaining > 23) || !limits.maxPreviewSide) return;
  const maxBytes = Math.min(limits.maxPreviewBytes, 3 * Math.floor((remaining - 23) / 4));
  const image = await cardImage(ticket, maxBytes, limits.maxPreviewSide);
  if (image && image.length <= remaining) return [{ label: 'Ticket V' + ticket.version, image, selected: true }];
}

export async function ticketCard({ id, version, issuedAt, fields }, limits) {
  checkId(id);
  check(Number.isSafeInteger(version) && version > 0);
  const ticket = { id, version, issuedAt, fields: project(fields) };
  if (privateFields(ticket.fields).length) fail('private', 'Remove private details before sharing.');
  const item = publicItem(ticket);
  check(bytes({ items: [item] }) <= 16 * 1024);
  const previews = await visual(ticket, limits, limits?.totalPreviewURLBytes);
  return previews ? { ...item, previews } : item;
}

async function review(storage, limits, thumbnail) {
  const items = [];
  const previews = [];
  for (const { id, version, issuedAt, fields } of await storage.read(null, 48, true)) {
    const f = project(fields);
    // Earlier releases could inadvertently print a personal note. Retain the
    // original locally but never offer these old fields as Chat context.
    if (privateFields(f).length) continue;
    const item = publicItem({ id, version, fields: f });
    // Skip oversized records rather than silently cutting a ticket in half.
    if (bytes({ items: [item] }) > 16 * 1024) continue;
    if (bytes({ items: [...items, item] }) > 60 * 1024) break;
    items.push(item);
    if (previews.length < 4) previews.push({ id, version, issuedAt, fields: f });
  }

  // A named preview is visible in the saved Chat reply before opening the interactive view.
  if (limits?.maxPreviews && limits.totalPreviewURLBytes) {
    let remaining = limits.totalPreviewURLBytes;
    for (const [i, ticket] of previews.entries()) {
      const images = await visual(ticket, limits, remaining / (previews.length - i));
      if (images) {
        items[i].previews = images;
        remaining -= images[0].image.length;
      }
    }
    return { items };
  }

  // Text and thumbnails have separate budgets. Limit rendering to recent
  // editions so opening Chat does not have to print the entire wallet.
  if (thumbnail && limits?.maxBytes > 0 && limits.maxSide > 0 && limits.totalURLBytes > 0) {
    let remaining = limits.totalURLBytes;
    for (const [i, ticket] of previews.entries()) {
      const budget = Math.floor(remaining / (previews.length - i));
      const maxBytes = Math.min(limits.maxBytes, 3 * Math.floor((budget - 23) / 4));
      if (maxBytes <= 0) break;
      try {
        const src = await thumbnail(ticket, maxBytes, limits.maxSide);
        if (
          typeof src !== 'string' ||
          src.length > remaining ||
          !/^data:image\/(?:png|webp);base64,[\w+/]+={0,2}$/.test(src)
        )
          continue;
        const payload = src.slice(src.indexOf(',') + 1);
        const size = (payload.length * 3) / 4 - (payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0);
        if (size > maxBytes || payload.length % 4 !== 0) continue;
        items[i].thumbnail = src;
        remaining -= src.length;
      } catch {
        // A failed canvas or image decode must not block the reviewed fields.
      }
    }
  }
  return { items };
}

const migrations = [
  [
    {
      sql: `CREATE TABLE tickets (
    id TEXT NOT NULL, version INTEGER NOT NULL, issuedAt TEXT NOT NULL,
    fields TEXT NOT NULL, notices TEXT NOT NULL, favorite INTEGER NOT NULL,
    wire_bytes INTEGER NOT NULL, PRIMARY KEY(id, version)
  )`,
      params: [],
    },
    { sql: 'CREATE TABLE settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)', params: [] },
    { sql: 'CREATE TABLE deliveries (id TEXT PRIMARY KEY, receipt TEXT NOT NULL)', params: [] },
  ],
  [
    {
      sql: `CREATE TABLE parked_drafts (
        id TEXT PRIMARY KEY, ticket TEXT, updatedAt TEXT NOT NULL,
        value TEXT NOT NULL, wire_bytes INTEGER NOT NULL
      )`,
      params: [],
    },
  ],
];

async function coveStorage(sdk) {
  const { sql } = sdk;
  await sql.migrate(migrations);

  async function write(run) {
    const ctx = sdk.ui?.getContext?.();
    if (ctx?.readOnly || (ctx?.phone && !(ctx.connected && ctx.phoneCanEdit)))
      fail('unavailable', 'Open an editable copy in Cove to save changes.');
    try {
      return await run();
    } catch (error) {
      if (/SQLITE_FULL|database or disk is full|database exceeds its size limit/i.test(error.message))
        fail('capacity', 'Ticket storage is full. Remove old tickets to make room.');
      throw error;
    }
  }

  const execute = (statement, params) => write(() => sql.execute(statement, params));

  async function read(id, limit = Infinity, reviewOnly = false) {
    const records = [];
    // Batch by serialized size as well as row count. One long pasted notice
    // must not make the collection exceed Cove's 256 KiB result limit.
    let before = Number.MAX_SAFE_INTEGER;
    while (records.length < limit) {
      const rows = await sql.query(
        `
        WITH candidates AS (
          SELECT rowid AS serial, wire_bytes FROM tickets AS t
          WHERE rowid < ? AND ${
            id === null ? 'version = (SELECT MAX(v.version) FROM tickets AS v WHERE v.id = t.id)' : 'id = ?'
          }
          ORDER BY rowid DESC LIMIT ?
        ), batch AS (
          SELECT serial, SUM(wire_bytes) OVER (ORDER BY serial DESC) AS cost FROM candidates
        )
        SELECT rowid AS serial, id, version, issuedAt, fields, favorite
          ${reviewOnly ? '' : ', notices'} FROM tickets
        WHERE rowid IN (SELECT serial FROM batch WHERE cost <= 245760)
        ORDER BY rowid DESC`,
        [before, ...(id === null ? [] : [id]), Math.min(limit - records.length, 128)],
      );
      if (!rows.length) break;
      before = rows.at(-1).serial;
      for (const row of rows) {
        records.push(
          immutable({
            id: row.id,
            version: row.version,
            issuedAt: row.issuedAt,
            fields: JSON.parse(row.fields),
            notices: reviewOnly ? [] : JSON.parse(row.notices),
            favorite: !!row.favorite,
          }),
        );
      }
    }
    return records;
  }

  async function parked() {
    const drafts = [];
    let before = Number.MAX_SAFE_INTEGER;
    while (true) {
      const rows = await sql.query(
        `WITH batch AS (
          SELECT rowid AS serial, SUM(wire_bytes) OVER (ORDER BY rowid DESC) AS cost
          FROM parked_drafts WHERE rowid < ?
          ORDER BY rowid DESC LIMIT 128
        )
        SELECT rowid AS serial, id, updatedAt, value FROM parked_drafts
        WHERE rowid IN (SELECT serial FROM batch WHERE cost <= 245760) ORDER BY rowid DESC`,
        [before],
      );
      if (!rows.length) return drafts;
      before = rows.at(-1).serial;
      for (const { id, updatedAt, value } of rows) drafts.push({ id, updatedAt, value: JSON.parse(value) });
    }
  }

  // Match the active ticket at write time. Another window can replace the
  // draft between a JS read and a write. Only replace existing fields so the
  // stored wire budget remains an upper bound, including for older drafts.
  const activeTicket = "name = 'draft' AND json_extract(value, '$.id') = ?";
  const scrub = `json_replace(value,
    '$.raw', '', '$.proposals', json('[]'), '$.warnings', json('[]'), '$.notices', json('[]'),
    '$.recovery.raw', '', '$.recovery.proposals', json('[]'),
    '$.recovery.warnings', json('[]'), '$.recovery.notices', json('[]'))`;

  return {
    read,
    park: ({ id, updatedAt, value }) => {
      const text = JSON.stringify(value);
      return execute(
        'INSERT INTO parked_drafts(id, ticket, updatedAt, value, wire_bytes) VALUES (?, ?, ?, ?, ?)',
        [id, value.id ?? null, updatedAt, text, withinBudget(text) + 400],
      );
    },
    parked,
    drop: (id) => execute('DELETE FROM parked_drafts WHERE id = ?', [id]),
    async insert(record) {
      const { id, version, issuedAt, fields, notices } = record;
      if (version > 1) {
        const [last] = await sql.query(
          'SELECT version, fields FROM tickets WHERE id = ? ORDER BY version DESC LIMIT 1',
          [id],
        );
        ensureChanged(last && { version: last.version, fields: JSON.parse(last.fields) }, record);
      }
      const values = [id, version, issuedAt, JSON.stringify(fields), JSON.stringify(notices)];
      const cost = withinBudget(values) + 256;
      // Verify the expected edition and inherit the favorite in one write.
      const result = await execute(
        `INSERT INTO tickets(id, version, issuedAt, fields, notices, favorite, wire_bytes)
        SELECT ?, ?, ?, ?, ?, COALESCE(MAX(favorite), 0), ? FROM tickets WHERE id = ?
        HAVING COALESCE(MAX(version), 0) = ?`,
        [...values, cost, id, version - 1],
      );
      ensureCurrent(result.changes === 1);
      if (version === 1) return false;
      const [saved] = await sql.query('SELECT favorite FROM tickets WHERE id = ? AND version = ?', [id, version]);
      return !!saved?.favorite;
    },
    remove: (id) =>
      write(() =>
        sql.transaction([
          { sql: 'DELETE FROM tickets WHERE id = ?', params: [id] },
          { sql: 'DELETE FROM parked_drafts WHERE ticket = ?', params: [id] },
          { sql: `DELETE FROM settings WHERE ${activeTicket}`, params: [id] },
        ]),
      ),
    favorite: (id, active) => execute('UPDATE tickets SET favorite = ? WHERE id = ?', [Number(active), id]),
    forgetSources: (id) =>
      write(() =>
        sql.transaction([
          { sql: "UPDATE tickets SET notices = '[]' WHERE id = ?", params: [id] },
          { sql: `UPDATE parked_drafts SET value = ${scrub} WHERE ticket = ?`, params: [id] },
          { sql: `UPDATE settings SET value = ${scrub} WHERE ${activeTicket}`, params: [id] },
        ]),
      ),
    async get(name) {
      const [row] = await sql.query('SELECT value FROM settings WHERE name = ?', [name]);
      return row ? JSON.parse(row.value) : null;
    },
    set: (name, value) =>
      execute(
        `INSERT INTO settings(name, value) VALUES (?, ?)
      ON CONFLICT(name) DO UPDATE SET value = excluded.value`,
        [name, JSON.stringify(value)],
      ),
    async receive(id, draft) {
      const receipt = crypto.randomUUID();
      // A retry after a lost acknowledgement cannot replace a newer draft.
      // Store only the delivery ID and a random receipt outside the draft.
      await write(() =>
        sql.transaction([
          {
            sql: 'INSERT INTO deliveries(id, receipt) VALUES (?, ?) ON CONFLICT(id) DO NOTHING',
            params: [id, receipt],
          },
          {
            sql: `INSERT INTO settings(name, value)
            SELECT 'draft', ? FROM deliveries WHERE id = ? AND receipt = ?
            ON CONFLICT(name) DO UPDATE SET value = excluded.value`,
            params: [JSON.stringify(draft), id, receipt],
          },
        ]),
      );
      const [row] = await sql.query('SELECT receipt FROM deliveries WHERE id = ?', [id]);
      return row?.receipt === receipt;
    },
  };
}

// The standalone HTTP demo has no host. Never use this path for an installed
// copy, including when an SDK migration or a permission check fails.
function demoStorage() {
  const key = 'rendezvous.demo.v1';
  const draftKey = key + '.draft';
  function load() {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : { tickets: [], deliveries: [] };
  }
  function active() {
    const raw = localStorage.getItem(draftKey);
    if (raw !== null) return JSON.parse(raw);
    const { draft, deliveries = [] } = load();
    return { draft, deliveries };
  }
  function save(name, value) {
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch (error) {
      if (error.name === 'QuotaExceededError') fail('capacity', 'Browser storage is full.');
      throw error;
    }
  }
  // The last input may arrive in the same turn as pagehide. It cannot wait
  // for a Web Lock or rewrite the shared ticket list outside that lock.
  function saveActive(draft, delivery) {
    const { deliveries } = active();
    if (delivery) {
      if (deliveries.includes(delivery)) return false;
      deliveries.push(delivery);
    }
    save(draftKey, { draft, deliveries });
    return true;
  }
  function editActive(state, id, edit) {
    // A legacy demo can still have its active draft in the shared record.
    if (localStorage.getItem(draftKey) === null) {
      if (state.draft?.id === id) state.draft = edit(state.draft);
      return;
    }
    const { draft, deliveries } = active();
    if (draft?.id === id) save(draftKey, { draft: edit(draft), deliveries });
  }
  function update(edit) {
    // Serialize the read/check/write across tabs when the browser supports it.
    const locks = globalThis.navigator?.locks;
    return locks ? locks.request(key, async () => commit(edit)) : commit(edit);
  }
  function commit(edit) {
    const state = load();
    const result = edit(state);
    // Retire the legacy data only after the new key has been persisted.
    if (localStorage.getItem(draftKey) !== null) delete state.draft;
    save(key, state);
    return result;
  }
  const editAll = (id, values) =>
    update((state) => {
      for (const ticket of state.tickets) if (ticket.id === id) Object.assign(ticket, values);
    });
  return {
    park: (entry) =>
      update((state) => {
        (state.parked ??= []).unshift(entry);
      }),
    parked: () => load().parked ?? [],
    drop: (id) =>
      update((state) => {
        state.parked = (state.parked ?? []).filter((entry) => entry.id !== id);
      }),
    read(id, limit) {
      const seen = new Set();
      return load()
        .tickets.filter((ticket) => {
          if (id !== null) return ticket.id === id;
          if (seen.has(ticket.id)) return false;
          seen.add(ticket.id);
          return true;
        })
        .slice(0, limit)
        .map(immutable);
    },
    insert: (record) =>
      update((state) => {
        const last = state.tickets.find((ticket) => ticket.id === record.id);
        ensureChanged(last, record);
        const favorite = last?.favorite ?? false;
        state.tickets.unshift({ ...record, favorite });
        return favorite;
      }),
    remove: (id) =>
      update((state) => {
        state.tickets = state.tickets.filter((ticket) => ticket.id !== id);
        state.parked = (state.parked ?? []).filter((draft) => draft.value.id !== id);
        editActive(state, id, () => null);
      }),
    favorite: (id, favorite) => editAll(id, { favorite }),
    forgetSources: (id) =>
      update((state) => {
        for (const ticket of state.tickets) if (ticket.id === id) ticket.notices = [];
        for (const draft of state.parked ?? [])
          if (draft.value.id === id) draft.value = clearSources(draft.value);
        editActive(state, id, clearSources);
      }),
    get: (name) => (name === 'draft' ? active().draft : load()[name]),
    set(name, value) {
      if (name === 'draft') return saveActive(value);
      return update((state) => {
        state[name] = value;
      });
    },
    receive: (id, draft) => saveActive(draft, id),
  };
}

export async function createStore(sdk, thumbnail) {
  const storage = sdk === undefined ? demoStorage() : await coveStorage(sdk);
  let requested;
  if (sdk?.actions?.register && sdk.supports?.('actions.register') !== false) {
    sdk.actions.register('tickets.list', async () => {
      const target = requested;
      requested = undefined;
      if (!target || Date.now() > target.until) return review(storage, sdk.actions.thumbnailLimits, thumbnail);
      const [current] = await storage.read(target.id);
      if (current?.version !== target.version) fail('conflict', 'Ticket changed. Check History and try again.');
      return { items: [await ticketCard(current, sdk.actions.thumbnailLimits)] };
    });
  }

  return {
    // Scope the next manual context picker to the visible ticket. No records
    // leave the Mini App until the user presses Load records in Cove.
    focusNextReview({ id, version }) {
      checkId(id);
      requested = { id, version, until: Date.now() + 90000 };
      return () => { requested = undefined; };
    },
    async issue({ id, version = 0, fields, notices = [] }) {
      check(Number.isSafeInteger(version) && version >= 0 && version < Number.MAX_SAFE_INTEGER);
      if (!id && !version) id = crypto.randomUUID();
      checkId(id);
      check(Array.isArray(notices) && notices.every((value) => typeof value === 'string'));
      const record = {
        id,
        version: version + 1,
        issuedAt: new Date().toISOString(),
        fields: project(fields),
        notices: [...notices],
      };
      if (privateFields(record.fields).length)
        fail('private', 'Remove private details before issuing this ticket.');
      withinBudget(record);
      return immutable({ ...record, favorite: await storage.insert(record) });
    },
    async list() {
      return storage.read(null);
    },
    async versions(id) {
      checkId(id);
      return storage.read(id);
    },
    async remove(id) {
      checkId(id);
      await storage.remove(id);
    },
    async favorite(id, active) {
      checkId(id);
      await storage.favorite(id, !!active);
    },
    async forgetSources(id) {
      checkId(id);
      await storage.forgetSources(id);
    },
    async getDraft() {
      return (await storage.get('draft')) ?? null;
    },
    async saveDraft(value) {
      withinBudget(JSON.stringify(value));
      await storage.set('draft', value);
    },
    async parkDraft(value) {
      check(value && typeof value === 'object' && !Array.isArray(value));
      withinBudget(JSON.stringify(value));
      const id = crypto.randomUUID();
      await storage.park({ id, updatedAt: new Date().toISOString(), value: structuredClone(value) });
      return id;
    },
    async parkedDrafts() {
      return storage.parked();
    },
    async deleteDraft(id) {
      checkId(id);
      await storage.drop(id);
    },
    async getPrefs() {
      return (await storage.get('prefs')) ?? {};
    },
    async savePrefs(value) {
      withinBudget(JSON.stringify(value));
      await storage.set('prefs', value);
    },
    async receive({ id }, draft) {
      checkId(id);
      withinBudget(JSON.stringify(draft));
      return storage.receive(id, draft);
    },
  };
}
