const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict')
const files = [
  'tales',
  'journey',
  'traveler-tales',
  'post',
  'friends',
  'roadside',
  'correspondence',
  'errands',
  'duets',
  'store',
]
const { J, D, F, R, M, S } = vm.runInNewContext(
  'var window=globalThis;' +
    files.map((n) => fs.readFileSync(__dirname + '/../package/' + n + '.js', 'utf8')).join('\n;\n') +
    ';({J:Journey,D:Duets,F:Friends,R:Roadside,M:Correspondence,S:TrailStore})',
  { TextEncoder },
)
const now = new Date(2026, 10, 21, 9).getTime()
function fresh() {
  const s = J.fresh(now)
  F.ensure(s)
  s.friends.forEach((f) => (f.first = 0))
  s.guests = [0, 1]
  D.ensure(s)
  return s
}
for (const lang of ['en', 'zh', 'ja']) {
  const unique = new Set()
  for (let id = 0; id < 4; id++) {
    for (let j = 0; j < 6; j++) {
      const row = D.topic(id, j, lang)
      assert.equal(row.length, 5)
      for (const text of row) assert(text && !text.includes('undefined') && !text.includes('|'))
      assert(row[1] !== row[2] && row[3] !== row[4])
      unique.add(row[0])
    }
    for (let r = 0; r < 14; r++) {
      unique.add(D.scene(id, r, lang))
      assert(D.paint(id, r).length < 1000)
    }
  }
  assert.equal(unique.size, 80)
}
for (let id = 0; id < 4; id++) {
  const s = fresh()
  for (let j = 0; j < 72; j++) {
    assert(D.choose(s, id, Math.floor(j / 6) % 2))
    assert(!D.choose(s, id, 1))
    J.advance(s, 179)
    assert(!D.waiting(s, id))
    J.advance(s, 1)
    assert(D.waiting(s, id))
    assert(!D.fresh(s, id))
    s.duets[id].notes[0].read = true
    J.advance(s, 420)
    assert(D.fresh(s, id))
  }
  assert.equal(s.duets[id].notes.length, 12)
  for (let j = 0; j < 42; j++) {
    const r = (j + 1) % 14
    if (s.current === r) {
      s.next = (r + 1) % 14
      J.advance(s, 300)
    }
    assert(D.plan(s, id, r))
    assert(!D.plan(s, id, r))
    J.advance(s, 300, true)
    assert.equal(s.current, r)
    J.advance(s, 900, true)
    assert.equal(s.current, r)
    assert.equal(s.company, null)
    J.advance(s, 1)
    assert(s.company.outing)
    assert.equal(s.company.id, id)
    assert.equal(s.company.end - s.company.start, 160)
    J.advance(s, 299)
  }
  assert.equal(s.duets[id].stamps.length, 14)
  const scarf = D.weave(id, s.duets[id].stamps)
  assert.equal(new Set(scarf.yarn).size, 14)
  assert.equal(D.notice(s, id, 'zh'), '')
  s.scarfId = id
  assert(D.notice(s, id, 'zh').length)
  assert.equal(D.notice(s, id, 'zh'), '')
  assert(s.duets[id].stamps.every((v) => v.visits === 3))
}
{
  const s = fresh()
  assert(D.choose(s, 0, 0))
  s.pace = 1
  s.away = true
  s.meters = 287.5
  assert(D.plan(s, 0, 13))
  assert.equal(J.resume(s, now + 86400000), 12)
  assert.equal(s.meters, 300)
  assert.equal(s.current, 13)
  assert.equal(J.resume(s, now + 86400000 * 8), 0)
  assert(D.waiting(s, 0))
  J.advance(s, 1)
  assert(s.company.outing)
  assert(!s.outing)
  for (let j = 0; j < 30; j++) {
    D.keep(s, 0, { ask: 'Ivo-only ' + j, say: 'A candle ' + j, lang: 'en' })
    if (j < 3) s.whispers[0][0].pin = true
  }
  assert.equal(s.whispers[0].length, 10)
  const prompt = D.prompt(s, 0, 'Today', 'English')
  for (const j of [0, 1, 2, 27, 28, 29]) assert(prompt.includes('Ivo-only ' + j + '"'))
  assert(!prompt.includes('Ivo-only 26'))
  const others = [
    D.prompt(s, 1, 'Question', 'Japanese'),
    R.request(s, 'home'),
    JSON.stringify(S.pages(s)),
    D.paint(0, 5),
  ]
  for (const output of others) assert.doesNotMatch(output, /Ivo-only|A candle 29/)
  assert.equal(D.reminder(s, [0], 'zh'), undefined)
  for (const e of s.whispers[0]) e.pin = false
  assert(D.pin(s, 0, s.whispers[0][0]))
  s.days++
  assert.equal(D.reminder(s, [0], 'zh'), undefined)
  s.visits[0]++
  assert.equal(D.reminder(s, [1], 'zh'), undefined)
  const a = D.reminder(s, [0], 'zh')
  assert.equal(a.no, s.whispers[0][0].no)
  assert(!a.line.includes('Ivo-only'))
  assert.equal(D.reminder(s, [0], 'zh'), undefined)
  s.whispers[0] = []
  assert(!D.prompt(s, 0, 'Today', 'English').includes('Ivo-only'))
}
{
  const s = fresh()
  s.meters = 290
  s.invited = 0
  F.depart(s)
  D.plan(s, 0, 9)
  J.advance(s, 14)
  assert(s.company.outing)
  assert.equal(s.company.end, 460)
  assert.equal(s.friends[0].walks, 1)
  assert.equal(s.friends[0].reunions, 0)
  assert.equal(s.duets[0].stamps.length, 1)
  assert(!s.friends[0].outbox)
  J.advance(s, 287)
  s.invited = 1
  F.depart(s)
  const until = s.company.end
  D.plan(s, 2, 8)
  J.advance(s, 12)
  assert.equal(s.company.id, 1)
  J.advance(s, until - s.meters + 1)
  assert.equal(s.company.id, 2)
  assert.equal(s.company.end, until + 160)
  assert(!s.outing)
}
console.log(
  'Passed 24 questions, 48 delayed replies, 56 shared views, 288 note cycles, 168 walks and private memory bounds.',
)
