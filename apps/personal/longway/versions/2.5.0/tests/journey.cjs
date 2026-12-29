const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const path = require('node:path')
const read = (file) => fs.readFileSync(path.join(__dirname, '../package', file), 'utf8')
const setup = ['tales', 'journey', 'store'].map((n) => read(n + '.js')).join('\n;\n')
const start = new Date(2026, 9, 13, 12).getTime()
const context = { TextEncoder }
context.window = context
const { J, store, tales } = vm.runInNewContext(
  setup + ';({J:Journey,store:TrailStore,tales:TALES})',
  context,
)
const s = J.fresh(start)
s.seed = 713
assert.equal(J.resume(s, start + 1000 * 3600), 270)
assert.equal(s.entries.filter((e) => e.type === 'post').length, 1)
assert.equal(J.resume(s, start + 1000 * 7200), 270)
assert.equal(s.entries.filter((e) => e.type === 'post').length, 1)
s.camp = true
assert.equal(J.resume(s, start + 86400000), 0)
s.camp = false
assert.equal(J.resume(s, start + 86400000 * 300), 2400)
assert.equal(s.pending.length, 12)
const count = s.pending.length
J.advance(s, 300)
assert.equal(s.pending.length, count)
for (const p of [...s.pending]) J.choose(s, p.id, 0)
const sample = J.fresh(start)
sample.next = 4
assert(J.pick(sample, 0))
assert(!J.pick(sample, 0))
J.advance(sample, 300)
assert.equal(sample.current, 4)
assert.equal(sample.next, null)
const plays = J.fresh(start)
plays.seed = 9123
for (let k = 0; k < 10000; k++) {
  const before = plays.current
  J.advance(plays, J.span)
  assert.notEqual(plays.current, before)
  for (const pending of [...plays.pending]) {
    const t = tales.find((a) => a.id === pending.id)
    if (t.requires) assert.equal(plays.outcomes[t.who], t.requires)
    assert(J.choose(plays, pending.id, J.rand(k * 71 + pending.m) > 0.5 ? 1 : 0))
    assert(!J.choose(plays, pending.id, 0))
  }
  if (k % 5 === 0) {
    J.dispatch(plays, 'camp')
    J.dispatch(plays, 'post', 200)
  }
}
assert.equal(Object.keys(plays.bag).length, 42)
assert.equal(Object.keys(plays.reads).length, 155)
assert.equal(plays.count, 30000)
assert.equal(plays.entries.filter((a) => a.type === 'story').length, 120)
plays.photos = Array.from({ length: 24 }, () => ({ id: 'x'.repeat(72), m: plays.meters, r: 7, at: start }))
for (const glyph of ['w', '\u56db', '<', '\\', '"', '\u0001', '\u2028']) {
  const letters = []
  for (let i = 0; i < 90; i++) {
    const e = {
      type: 'letter',
      title: 'Letter from Saltwater Reach',
      r: 1,
      at: start,
      m: 3000000,
      body: glyph.repeat(460),
    }
    if (store.fits([...letters, e])) letters.push(e)
  }
  const saved = { ...plays, entries: [...letters, ...plays.entries] }
  const row = JSON.stringify([{ body: JSON.stringify(saved), revision: 10000000 }]).replace(
    /[<>&\u2028\u2029]/g,
    '......',
  )
  assert(Buffer.byteLength(row) < 256 * 1024)
  assert(!JSON.stringify(store.pages(saved)).includes(glyph.repeat(40)))
}
assert.deepEqual(JSON.parse(read('cove-startup.json')).format, 'cove.startup/1')
console.log(
  'All 155 encounters reached across 3,000 km. Branches, bag, letters, offline time, SQL sizes and Chat privacy passed.',
)
