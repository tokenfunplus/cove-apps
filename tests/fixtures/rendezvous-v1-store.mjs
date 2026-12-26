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
    (status === 'cancelled' ? 'CANCELLED · ' : '') + (title || 'Rendezvous'),
    date,
    meet && 'Meet at ' + meet,
    start && 'Starts at ' + start,
    zone && 'Time zone: ' + zone,
    place && 'Place: ' + place,
    bring && 'Bring: ' + bring,
    notes && 'Notes: ' + notes,
  ]
    .filter(Boolean)
    .join('\n');
}

function shorten(text, limit) {
  const chars = Array.from(text.replace(/\s+/g, ' ').trim());
  return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : chars.join('');
}

async function review(storage) {
  const items = [];
  for (const { id, version, fields } of await storage.read(null, 48, true)) {
    const f = project(fields);
    const item = {
      label: (f.status === 'cancelled' ? 'Cancelled · ' : '') + (shorten(f.title, 88) || 'Rendezvous'),
      detail: [[f.date, f.meet, f.zone].filter(Boolean).join(' '), f.place, 'v' + version]
        .filter(Boolean)
        .map((value) => shorten(value, 150))
        .join('\n'),
      content: JSON.stringify({ id, version, fields: f }),
    };
    // Skip oversized records rather than silently cutting a ticket in half.
    if (bytes({ items: [item] }) > 16 * 1024) continue;
    if (bytes({ items: [...items, item] }) > 60 * 1024) break;
    items.push(item);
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

  return {
    read,
    async insert(record) {
      const { id, version, issuedAt, fields, notices } = record;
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
    remove: (id) => execute('DELETE FROM tickets WHERE id = ?', [id]),
    favorite: (id, active) => execute('UPDATE tickets SET favorite = ? WHERE id = ?', [Number(active), id]),
    forgetSources: (id) => execute("UPDATE tickets SET notices = '[]' WHERE id = ?", [id]),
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
  function load() {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : { tickets: [], deliveries: [] };
  }
  function update(edit) {
    const state = load();
    const result = edit(state);
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      if (error.name === 'QuotaExceededError') fail('capacity', 'Browser storage is full.');
      throw error;
    }
    return result;
  }
  const editAll = (id, values) =>
    update((state) => {
      for (const ticket of state.tickets) if (ticket.id === id) Object.assign(ticket, values);
    });
  return {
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
        ensureCurrent((last?.version ?? 0) === record.version - 1);
        const favorite = last?.favorite ?? false;
        state.tickets.unshift({ ...record, favorite });
        return favorite;
      }),
    remove: (id) =>
      update((state) => {
        state.tickets = state.tickets.filter((ticket) => ticket.id !== id);
      }),
    favorite: (id, favorite) => editAll(id, { favorite }),
    forgetSources: (id) => editAll(id, { notices: [] }),
    get: (name) => load()[name],
    set: (name, value) =>
      update((state) => {
        state[name] = value;
      }),
    receive: (id, draft) =>
      update((state) => {
        if (state.deliveries.includes(id)) return false;
        state.deliveries.push(id);
        state.draft = draft;
        return true;
      }),
  };
}

export async function createStore(sdk) {
  const storage = sdk === undefined ? demoStorage() : await coveStorage(sdk);
  if (sdk?.actions?.register && sdk.supports?.('actions.register') !== false)
    sdk.actions.register('tickets.list', () => review(storage));

  return {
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
