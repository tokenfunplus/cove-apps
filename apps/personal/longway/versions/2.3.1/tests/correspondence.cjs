// Real SQLite in memory, synthetic journeys and model responses only.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { DatabaseSync } = require('node:sqlite')
const db = new DatabaseSync(':memory:')
const read = (name) => fs.readFileSync(__dirname + '/../package/' + name, 'utf8')
const source = [
  'journey',
  'tales',
  'friends',
  'post',
  'traveler-tales',
  'roadside',
  'store',
  'correspondence',
]
  .map((x) => read(x + '.js'))
  .join('\n;\n')
let loseResponse = false,
  maxWrite = 0,
  maxRead = 0
function measure(rows) {
  const n = Buffer.byteLength(JSON.stringify(rows).replace(/[<>&\u2028\u2029]/g, '......'))
  assert(n < 256 * 1024)
  return n
}
const sql = {
  migrate(steps) {
    assert.equal(JSON.stringify(steps), JSON.stringify(JSON.parse(read('cove-startup.json')).steps))
    if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='journey'").get()) db.exec(steps[0][0].sql)
  },
  query(q, p = []) {
    const rows = db.prepare(q).all(...p)
    maxRead = Math.max(maxRead, measure(rows))
    return rows
  },
  execute(q, p) {
    maxWrite = Math.max(maxWrite, measure({ q, p }))
    return db.prepare(q).run(...p)
  },
  transaction(batch) {
    maxWrite = Math.max(maxWrite, measure(batch))
    db.exec('BEGIN')
    try {
      for (const { sql, params } of batch) db.prepare(sql).run(...params)
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
    if (loseResponse) {
      loseResponse = false
      throw Error('Lost reply')
    }
  },
}
function env() {
  return vm.runInNewContext(
    source + ';({M:Correspondence,J:Journey,F:Friends,R:Roadside,P:TrailPost,store:TrailStore})',
    { window: { cove: { sql } }, TextEncoder },
  )
}
const card = (s, id) => {
  const c = {
    id,
    n: ++s.postSerial,
    r: 2,
    from: 1,
    m: 100,
    stage: 2,
    day: 3,
    reply: null,
    memory: { kind: 'tea', r: 1 },
  }
  s.postcards.unshift(c)
  return c
}
async function run() {
  const { M, J, F, R, P, store } = env()
  const { s } = await store.start()
  F.ensure(s)
  s.guests = [1, 2]
  s.friends.forEach((p, i) => {
    p.first = 1
    p.walks = 1
    s.visits[i] = 1
  })
  s.fox = 'PRIVATE FOX'
  J.entry(s, { type: 'letter', body: 'PRIVATE DIARY' })
  const first = card(s, 1)
  assert(!M.send(s, first, '  '))
  assert(!M.send(s, first, 'a'.repeat(M.limit + 1)))
  assert(M.send(s, first, 'The old umbrella has a new blue handle.\n\u96e8 <hello> \ud83e\udd8a'))
  assert(!M.send(s, first, 'no overwrite'))
  assert(P.reply(s, first, 0))
  const secret = card(s, 1)
  assert(M.send(s, secret, 'SEALED-SENTINEL', true))
  const stranger = card(s, 2)
  M.send(s, stranger, 'OTHER-SENTINEL')
  const next = card(s, 1)
  next.ink = { mode: 1, body: 'MODEL-SENTINEL' }
  const local = M.prompt(s, next, 'Japanese', true)
  assert(
    local.includes('umbrella') &&
      local.includes('Shared flower tea') &&
      local.includes('Nell') &&
      local.includes('Japanese'),
  )
  assert(!/OTHER-SENTINEL|SEALED-SENTINEL|PRIVATE|MODEL-SENTINEL/.test(local))
  assert(!M.prompt(s, first, 'English', true).includes('umbrella'))
  assert(!M.prompt(s, stranger, 'English', true).includes('umbrella'))
  assert(!M.prompt(s, next, 'English', false).includes('umbrella'))
  assert(!/umbrella|PRIVATE|SENTINEL/.test(R.request(s, 'road')))
  assert(!/umbrella|PRIVATE|SENTINEL/.test(JSON.stringify(store.pages(s))))
  assert.equal(M.recall(s, [1, 2], 'en'), null)
  s.camp = true
  s.camps++
  s.visits[1]++
  s.visits[2]++
  const hello = M.recall(s, [0, 1], 'en')
  assert(hello.line.includes('umbrella'))
  assert.equal(M.recall(s, [1, 2], 'en'), null)
  s.camp = false
  assert.equal(M.recall(s, [1], 'en'), null)
  stranger.ink.reply.line = 'You saved a seat for me.'
  stranger.ink.reply.lang = 'en'
  assert.equal(M.recall(s, [2], 'en').line, 'You saved a seat for me.')
  for (const value of [
    null,
    42,
    '',
    'SIMULATED RESPONSE: example',
    '<think>do not keep</think>',
    '<img src=x onerror=alert(1)>',
    'a'.repeat(361),
    'http://example.org/',
  ])
    assert.equal(M.parse(value), null)
  assert.equal(M.parse('Once\nupon a time, on the road.'), 'Once upon a time, on the road.')
  for (let i = 0; i < 6; i++) M.send(s, card(s, 1), 'recent-sentinel-' + i)
  const later = M.prompt(s, card(s, 1), 'English', true)
  assert(
    later.includes('recent-sentinel-5') &&
      later.includes('recent-sentinel-3') &&
      !later.includes('recent-sentinel-2'),
  )
  for (const lang of ['zh', 'ja', 'en']) {
    for (const id of [0, 1, 2, 3]) {
      const c = card(s, id)
      M.send(s, c, 'My \ud83e\udd8a and I waited in the orchard. $&')
      s.friends[id].walks++
      const line = M.recall(s, [id], lang)
      assert(line.card === c && line.line.includes('\ud83e\udd8a') && !line.line.includes('undefined'))
      assert.equal(M.recall(s, [id], lang), null)
    }
  }
  loseResponse = true
  await store.save(s)
  const clean = db.prepare('SELECT body FROM journey WHERE id=1').get()
  assert(!/SENTINEL|umbrella/.test(clean.body))
  const a = env().store,
    b = env().store
  const old = (await b.start()).s
  const current = (await a.start()).s
  assert.equal(JSON.stringify(current.postcards), JSON.stringify(s.postcards))
  M.forget(current.postcards.find((c) => c.n === first.n))
  await a.save(current)
  assert(!db.prepare('SELECT 1 FROM journey WHERE id=?').get(-first.n))
  old.postcards.find((c) => c.n === first.n).ink.reply.text = 'WRONG'
  await assert.rejects(b.save(old), /Another window/)
  assert(!db.prepare('SELECT 1 FROM journey WHERE id=?').get(-first.n))
  assert.equal((await env().store.start()).s.postcards.find((c) => c.n === first.n).reply, 0)
  while (current.postcards.length < 60) {
    const c = card(current, 2)
    c.ink = { body: '\u83dc'.repeat(360), mode: 1 }
    M.send(current, c, '<'.repeat(M.limit))
    await a.save(current)
  }
  current.entries = Array.from({ length: 90 }, () => ({ type: 'letter', body: '\u5c71'.repeat(460), r: 0 }))
  assert(a.fits(current.entries))
  await a.save(current)
  const reloaded = (await env().store.start()).s
  assert.equal(reloaded.entries.length, 90)
  assert.deepEqual(
    JSON.parse(JSON.stringify(reloaded.postcards)),
    JSON.parse(JSON.stringify(current.postcards)),
  )
  assert.equal(reloaded.postcards[0].ink.reply.text, '<'.repeat(M.limit))
  current.postcards.pop()
  await a.save(current)
  assert.equal(
    db.prepare('SELECT COUNT(*) AS n FROM journey WHERE id<0').get().n,
    current.postcards.filter((c) => c.ink).length,
  )
  console.log(
    'Mail isolation, greeting cadence, gestures, forget, lost responses, stale writes and 60 cards with a full journal passed.',
    { maxWrite, maxRead },
  )
}
run().finally(() => db.close())
