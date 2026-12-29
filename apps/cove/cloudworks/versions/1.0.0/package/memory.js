import { pair } from './reports.js';
import { daily } from './daily.js';
import { missions } from './climate.js';

const schema = [
  [
    { sql: 'CREATE TABLE bench (key TEXT PRIMARY KEY, data TEXT NOT NULL)' },
    {
      sql: 'CREATE TABLE boxes (id INTEGER PRIMARY KEY, title TEXT NOT NULL, data TEXT NOT NULL, created INTEGER NOT NULL)',
    },
  ],
  [{ sql: "ALTER TABLE boxes ADD COLUMN revision TEXT NOT NULL DEFAULT ''" }],
];
export function validate(raw) {
  if (!raw || !pair(raw.a, raw.b, 'en')) return null;
  const { a, b } = pair(raw.a, raw.b, 'en');
  const m = Number.isInteger(raw.m) && missions[raw.m]?.habitat === b.habitat ? raw.m : -1;
  const day =
    raw.m === -2 &&
    Number.isSafeInteger(raw.day) &&
    raw.day >= 0 &&
    raw.day < 100000 &&
    daily(raw.day).habitat === b.habitat
      ? raw.day
      : null;
  return { a, b, m: day === null ? m : -2, day, recorded: raw.recorded === true, pin: raw.pin === true };
}
export async function connect(prefs, progress, fail) {
  const sdk = window.cove;
  if (!sdk) return {};
  await sdk.ready;
  const context = sdk.ui.getContext(),
    sql = sdk.sql;
  if (context.readOnly || !sdk.supports('sql.migrate')) return {};
  await sql.migrate(schema);
  let state,
    days = [];
  for (let { key, data } of await sql.query('SELECT key, data FROM bench')) {
    let v;
    try {
      v = JSON.parse(data);
    } catch {
      continue;
    }
    if (key === 'state') state = validate(v);
    if (key === 'days' && Array.isArray(v)) days = v.filter(Number.isSafeInteger).slice(-30);
    if (Object.hasOwn(prefs, key) && typeof prefs[key] === typeof v) {
      if (key === 'lang' && !['en', 'ja', 'ko', 'zh'].includes(v)) continue;
      if (typeof v === 'number' && (v < 0 || v > 100)) continue;
      prefs[key] = v;
    }
    if (v === true && /^(mission|note)\d+$/.test(key)) progress.add(key);
  }
  let queue = Promise.resolve();
  function write(batch) {
    const request = queue.then(() => sql.transaction(batch));
    queue = request.catch(fail);
    return request;
  }
  function persist(data) {
    return write(
      Object.entries(data).map(([key, value]) => ({
        sql: 'INSERT INTO bench(key,data) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET data=excluded.data',
        params: [key, JSON.stringify(value)],
      })),
    );
  }
  async function list(end) {
    await queue;
    const rows = await sql.query(
      'SELECT id,title,data,created,revision FROM boxes WHERE id < ? ORDER BY id DESC LIMIT 25',
      [end],
    );
    return rows.map((r) => ({ ...r, state: validate(JSON.parse(r.data)) })).filter((r) => r.state);
  }
  // A deleted maximum SQLite rowid can be reused. Match the exact revision
  // that the user saw, including pre-migration rows with an empty stamp.
  function revision() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
      n.toString(16).padStart(2, '0'),
    ).join('');
  }
  function conditional(statement, values, row) {
    const request = queue.then(async () => {
      const result = await sql.execute(
        statement + ' WHERE id=? AND created=? AND title=? AND data=? AND revision=?',
        [...values, row.id, row.created, row.title, row.data, row.revision],
      );
      return result.changes === 1;
    });
    queue = request.catch(fail);
    return request;
  }
  function put(title, state, row) {
    if (row) return conditional('UPDATE boxes SET title=?, revision=?', [title, revision()], row);
    return write([
      {
        sql: 'INSERT INTO boxes(title,data,created,revision) VALUES (?,?,?,?)',
        params: [title, JSON.stringify(state), Date.now(), revision()],
      },
    ]).then(() => true);
  }
  function remove(row) {
    return conditional('DELETE FROM boxes', [], row);
  }
  return { state, days, persist, list, put, remove };
}
