import { normalizeLanguage } from './locale.js'
import { defaults, monday, shift, weekItem } from './core.js'

export const steps = [
  [
    { sql: 'CREATE TABLE threads(id TEXT PRIMARY KEY, name TEXT NOT NULL, shade INTEGER NOT NULL)' },
    {
      sql: 'CREATE TABLE stitches(id TEXT PRIMARY KEY, date TEXT NOT NULL, activity TEXT NOT NULL REFERENCES threads(id), seconds INTEGER NOT NULL CHECK(seconds>0), note TEXT NOT NULL, motif TEXT NOT NULL)',
    },
    { sql: 'CREATE INDEX stitches_by_day ON stitches(date)' },
    {
      sql: 'CREATE TABLE watch(id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, activity TEXT REFERENCES threads(id), date TEXT, start INTEGER, ms INTEGER NOT NULL)',
    },
    { sql: 'INSERT INTO watch(id,revision,ms) VALUES(1,0,0)' },
    { sql: 'CREATE TABLE settings(id TEXT PRIMARY KEY, value TEXT NOT NULL)' },
    ...defaults.map((a) => ({
      sql: 'INSERT INTO threads(id,name,shade) VALUES(?,?,?)',
      params: [a.id, a.name, a.shade],
    })),
  ],
  [
    { sql: 'ALTER TABLE stitches ADD COLUMN startMinute INTEGER' },
    { sql: 'ALTER TABLE watch ADD COLUMN focus INTEGER NOT NULL DEFAULT 0' },
    { sql: 'ALTER TABLE watch ADD COLUMN rest INTEGER NOT NULL DEFAULT 0' },
    { sql: 'ALTER TABLE watch ADD COLUMN rounds INTEGER NOT NULL DEFAULT 1' },
    {
      sql: 'CREATE TABLE budgets(week TEXT NOT NULL, activity TEXT NOT NULL REFERENCES threads(id), minutes TEXT NOT NULL, PRIMARY KEY(week,activity))',
    },
    { sql: 'CREATE TABLE deliveries(id TEXT PRIMARY KEY, outcome TEXT NOT NULL)' },
  ],
  [
    { sql: 'ALTER TABLE watch ADD COLUMN design TEXT' },
    { sql: 'ALTER TABLE stitches ADD COLUMN design TEXT' },
    { sql: 'CREATE INDEX stitches_by_design ON stitches(design,seconds)' },
  ],
]
export const uid = () => crypto.randomUUID()
export const setting = (key, value) => ({
  sql: 'INSERT INTO settings(id,value) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value',
  params: [key, value],
})
// Update preferences only while the timer revision still matches. Run before tick in one transaction.
export const timerSetting = (expected, key, value) => ({
  sql: 'INSERT INTO settings(id,value) SELECT ?,? FROM watch WHERE id=1 AND revision=? ON CONFLICT(id) DO UPDATE SET value=excluded.value',
  params: [key, value, expected.revision],
})
const rowParams = (r) => [r.date, r.activity, r.seconds, r.note, r.motif || '', r.id]
export const add = (r) => ({
  sql: 'INSERT INTO stitches(date,activity,seconds,note,motif,id,startMinute) VALUES(?,?,?,?,?,?,?)',
  params: [...rowParams(r), r.startMinute ?? null],
})
export const remove = (row) => ({
  sql: 'DELETE FROM stitches WHERE id=? AND date=? AND activity=? AND seconds=? AND note=? AND motif=? AND startMinute IS ? AND design IS ?',
  params: [row.id, ...rowParams(row).slice(0, -1), row.startMinute ?? null, row.design ?? null],
})
export const restore = (row) => ({
  sql: 'INSERT INTO stitches(rowid,date,activity,seconds,note,motif,id,startMinute,design) SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM stitches WHERE rowid=? OR id=?)',
  params: [row.seq, ...rowParams(row), row.startMinute ?? null, row.design ?? null, row.seq, row.id],
})
export const update = (r, old) => ({
  sql: 'UPDATE stitches SET date=?,activity=?,seconds=?,note=?,motif=?,startMinute=? WHERE id=? AND date=? AND activity=? AND seconds=? AND note=? AND motif=? AND startMinute IS ?',
  params: [
    ...rowParams(r).slice(0, -1),
    r.startMinute ?? null,
    r.id,
    ...rowParams(old).slice(0, -1),
    old.startMinute ?? null,
  ],
})
export async function readState(sql, week) {
  const [watch] = await sql.query('SELECT * FROM watch')
  const threads = await sql.query('SELECT * FROM threads ORDER BY rowid LIMIT 24')
  const prefs = Object.fromEntries(
    (await sql.query("SELECT * FROM settings WHERE id NOT LIKE 'patch:%' OR id=?", ['patch:' + week])).map(
      (i) => [i.id, i.value],
    ),
  )
  let page,
    after = 0
  const entries = []
  do {
    page = await sql.query(
      'SELECT rowid AS seq,* FROM stitches WHERE date>=? AND date<=? AND rowid>? ORDER BY rowid LIMIT 100',
      [week, shift(week, 6), after],
    )
    entries.push(...page)
    after = page.at(-1)?.seq
  } while (page.length === 100)
  const collection = Object.fromEntries(
    (
      await sql.query(
        'SELECT design, SUM(seconds) AS seconds FROM stitches WHERE design IS NOT NULL GROUP BY design',
      )
    ).map(({ design, seconds }) => [design, seconds]),
  )
  const [previous] = await sql.query(
    'SELECT COALESCE(SUM(seconds),0) AS seconds FROM stitches WHERE date>=? AND date<?',
    [shift(week, -7), week],
  )
  return {
    lastStitch: (
      await sql.query(
        'SELECT activity,seconds,motif FROM stitches WHERE seconds<=86400 ORDER BY rowid DESC LIMIT 1',
      )
    )[0],
    watch,
    threads,
    prefs,
    entries,
    collection,
    previous: previous.seconds,
    budgets: await budgetsFor(sql, week),
  }
}
export const tick = (expected, next) => ({
  sql: 'UPDATE watch SET date=?,activity=?,start=?,ms=?,focus=?,rest=?,rounds=?,design=?,revision=revision+1 WHERE id=1 AND revision=?',
  params: [
    next?.date || null,
    next?.activity || null,
    next?.start || null,
    next?.ms || 0,
    next?.focus || 0,
    next?.rest || 0,
    next?.rounds || 1,
    next?.design || null,
    expected.revision,
  ],
})
// A stale panel must not save or clear a timer that another surface has changed.
export function finish(expected, entry, next = null) {
  return [
    {
      sql: 'INSERT INTO stitches(date,activity,seconds,note,motif,id,design) SELECT ?,?,?,?,?,?,design FROM watch WHERE id=1 AND revision=? AND activity IS NOT NULL',
      params: [...rowParams(entry), expected.revision],
    },
    timerSetting(expected, 'sample', 'off'),
    tick(expected, next),
  ]
}
export async function recentWeeks(sql) {
  // Chat can ask for records before the surface initializes. Read the preference
  // and daily totals in one snapshot, independently of the UI's current language.
  const rows = await sql.query(
    "SELECT date,SUM(seconds) AS seconds,(SELECT value FROM settings WHERE id='language') AS language FROM stitches GROUP BY date ORDER BY date DESC LIMIT 56",
  )
  const locale = normalizeLanguage(rows[0]?.language)
  const weeks = [...new Set(rows.map((row) => monday(row.date)))].slice(0, 8)
  return { items: weeks.map((week) => weekItem(week, rows, locale)) }
}

export async function budgetsFor(sql, week) {
  const rows = await sql.query('SELECT activity,minutes FROM budgets WHERE week=?', [week])
  return rows
    .map(({ activity, minutes }) => ({ activity, minutes: JSON.parse(minutes) }))
    .filter((t) => t.minutes.some(Boolean))
}
export const writeBudget = (week, activity, minutes) => ({
  sql: 'INSERT INTO budgets(week,activity,minutes) VALUES(?,?,?) ON CONFLICT(week,activity) DO UPDATE SET minutes=excluded.minutes',
  params: [week, activity, JSON.stringify(minutes)],
})
export const receipt = (id, outcome) => ({
  sql: 'INSERT INTO deliveries(id,outcome) VALUES(?,?)',
  params: [id, outcome],
})
export async function priorReceipt(sql, id) {
  return (await sql.query('SELECT outcome FROM deliveries WHERE id=?', [id]))[0]?.outcome
}
export async function matchLog(sql, rows) {
  // Bound each read so large imports stay below Cove's query limits.
  const dates = [...new Set(rows.map((r) => r.date))]
  const matches = []
  for (const date of dates) {
    let after = 0,
      page
    do {
      page = await sql.query(
        'SELECT rowid AS seq,date,activity,seconds,startMinute FROM stitches WHERE date=? AND rowid>? ORDER BY rowid LIMIT 400',
        [date, after],
      )
      matches.push(...page)
      after = page.at(-1)?.seq
    } while (page.length === 400)
  }
  return matches
}
