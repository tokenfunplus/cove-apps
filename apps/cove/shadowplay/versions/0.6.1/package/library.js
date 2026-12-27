import { tr, chinese, words } from './language.js'
import { stageReel, release, restore } from './reels.js'
import { takeCount, scoreOnly } from './sound.js'
import { clock, length, parseText, transcript, valid } from './play.js'

const migration = [
  [
    {
      sql: 'CREATE TABLE plays (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL, updated INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 1)',
    },
  ],
  [
    {
      sql: 'CREATE TABLE playbills (story TEXT NOT NULL, trail TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (story,trail))',
    },
    { sql: 'ALTER TABLE plays ADD COLUMN delivery TEXT' },
    { sql: 'CREATE UNIQUE INDEX plays_delivery ON plays(delivery)' },
    { sql: 'CREATE TABLE receipts (delivery TEXT PRIMARY KEY)' },
  ],
  [
    { sql: 'ALTER TABLE plays ADD COLUMN reel TEXT' },
    {
      sql: 'CREATE TABLE reels (reel TEXT NOT NULL, seq INTEGER NOT NULL, cue INTEGER NOT NULL, fragment TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY (reel,seq))',
    },
  ],
  [{ sql: 'CREATE TABLE preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL)' }],
]
export const bytes = (input) => new TextEncoder().encode(input).length

export function snapshot(item) {
  if (
    typeof item?.content !== 'string' ||
    typeof item?.label !== 'string' ||
    bytes(item.content) > 16384
  )
    throw Error('Invalid selection.')
  const play = parseText(item.content, item.label.slice(0, 80))
  if (!valid(play)) throw Error('Invalid script.')
  return play
}

export function sections(play) {
  const groups = []
  // Keep each section independently selectable within the review budget.
  let lines = [],
    size = 0
  for (const line of play.lines) {
    const cost = bytes(JSON.stringify(transcript({ lines: [line] }))) + 2
    if (size + cost > 12000) {
      groups.push(lines)
      lines = []
      size = 0
    }
    lines.push(line)
    size += cost
  }
  groups.push(lines)
  return groups.map((lines, index) => ({
    label: play.title,
    detail:
      (groups.length > 1
        ? words('Part ', '第 ', '第 ', '제 ') +
          (index + 1) +
          ' / ' +
          groups.length +
          words(' · ', ' 段 · ', ' 幕 · ', ' 부 · ')
        : '') +
      lines.length +
      words(lines.length === 1 ? ' line' : ' lines', ' 句台词', ' 行の台詞', '줄의 대사') +
      ' · ' +
      clock(length({ lines })),
    content: transcript({ lines }),
  }))
}

export class Library {
  constructor(sdk) {
    this.sdk = sdk
  }
  async open() {
    if (!this.sdk.ui.getContext().phone) await this.sdk.sql.migrate(migration)
    if (this.sdk.actions?.register && !this.sdk.ui.getContext().phone) {
      this.sdk.actions.register('plays.list', () => this.review())
    }
  }
  async language() {
    const [row] = await this.sdk.sql.query("SELECT value FROM preferences WHERE key='language'")
    return row?.value || 'en'
  }
  async setLanguage(locale) {
    if (!this.canWrite()) throw Error('Read only.')
    await this.sdk.sql.execute(
      "INSERT INTO preferences (key,value) VALUES ('language',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
      [locale],
    )
  }
  async history() {
    return this.sdk.sql.query('SELECT story,trail FROM playbills ORDER BY updated DESC LIMIT 100')
  }
  async mark(story, trail) {
    if (!this.canWrite()) return false
    await this.sdk.sql.execute(
      'INSERT INTO playbills (story,trail,updated) VALUES (?,?,?) ON CONFLICT(story,trail) DO UPDATE SET updated=excluded.updated',
      [story, trail, Date.now()],
    )
    return true
  }
  async received(delivery) {
    const rows = await this.sdk.sql.query('SELECT delivery FROM receipts WHERE delivery=?', [delivery])
    return rows.length > 0
  }
  async collect(delivery, play) {
    if (!this.canWrite() || !valid(play)) throw Error('Cannot save the selection.')
    // A durable receipt survives play deletion and failed host acknowledgements.
    await this.sdk.sql.transaction([
      {
        sql: 'INSERT INTO plays (title,body,updated,delivery) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM receipts WHERE delivery=?)',
        params: [play.title, JSON.stringify(play), Date.now(), delivery, delivery],
      },
      {
        sql: 'INSERT INTO receipts (delivery) VALUES (?) ON CONFLICT(delivery) DO NOTHING',
        params: [delivery],
      },
    ])
    const [row] = await this.sdk.sql.query('SELECT id FROM plays WHERE delivery=?', [delivery])
    return row ? this.get(row.id) : null
  }
  async list(before = null) {
    const where = before ? ' WHERE updated < ? OR (updated = ? AND id < ?)' : ''
    const params = before ? [before.updated, before.updated, before.id] : []
    return this.sdk.sql.query(
      'SELECT id,title,updated,revision,reel IS NOT NULL AS dubbed FROM plays' +
        where +
        ' ORDER BY updated DESC,id DESC LIMIT 12',
      params,
    )
  }
  async get(id, withTakes = true) {
    const [row] = await this.sdk.sql.query('SELECT id,body,revision,reel FROM plays WHERE id=?', [id])
    if (!row) throw Error('Missing record.')
    const play = JSON.parse(row.body)
    if (!valid(play)) throw Error('Invalid record.')
    if (withTakes && row.reel) await restore(this.sdk.sql, row.reel, play)
    return { play, id: row.id, revision: row.revision }
  }
  async review() {
    const items = []
    let budget = 59000
    for (const row of await this.list()) {
      const { play } = await this.get(row.id, false)
      for (const item of sections(play)) {
        const size = bytes(JSON.stringify(item)) + 1
        if (size > budget) return { items }
        items.push(item)
        budget -= size
      }
    }
    return items.length ? { items } : { text: tr('No plays saved. Save a play in Shadowplay first.') }
  }
  canWrite() {
    const ctx = this.sdk.ui.getContext()
    return !ctx.readOnly && (!ctx.phone || (ctx.connected && ctx.phoneCanEdit))
  }
  async save(play, id, revision) {
    const score = scoreOnly(play)
    if (!this.canWrite() || !valid(score)) throw Error('Cannot write.')
    const sql = this.sdk.sql
    const old = id
      ? (await sql.query('SELECT reel FROM plays WHERE id=? AND revision=?', [id, revision]))[0]
      : null
    if (id && !old) return null
    const reel = takeCount(play) ? await stageReel(sql, play) : null
    const params = [score.title, JSON.stringify(score), Date.now(), reel]
    try {
      if (!id) {
        const result = await sql.execute(
          'INSERT INTO plays (title,body,updated,reel) VALUES (?,?,?,?)',
          params,
        )
        return { id: result.lastInsertId, revision: 1 }
      }
      const result = await sql.execute(
        'UPDATE plays SET title=?,body=?,updated=?,reel=?,revision=revision+1 WHERE id=? AND revision=?',
        [...params, id, revision],
      )
      if (result.changes !== 1) {
        await release(sql, reel)
        return null
      }
      await release(sql, old.reel)
      return { id, revision: revision + 1 }
    } catch (error) {
      await release(sql, reel)
      throw error
    }
  }
  async remove(id, revision) {
    if (!this.canWrite() || this.sdk.ui.getContext().phone) throw Error('Cannot delete.')
    const sql = this.sdk.sql
    const [row] = await sql.query('SELECT reel FROM plays WHERE id=? AND revision=?', [id, revision])
    const result = await sql.execute('DELETE FROM plays WHERE id=? AND revision=?', [id, revision])
    if (result.changes === 1) await release(sql, row?.reel)
    return result.changes === 1
  }
}
