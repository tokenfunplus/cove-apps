const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const root = __dirname + '/../package/'
const run = ['tales', 'journey', 'traveler-tales', 'post', 'friends', 'roadside', 'store', 'fireside']
  .map((f) => fs.readFileSync(root + f + '.js', 'utf8'))
  .join('\n;\n')
const ctx = { TextEncoder }
ctx.window = ctx
const { J, R, F, db } = vm.runInNewContext(run + ';({J:Journey,R:Roadside,F:Fireside,db:TrailStore})', ctx)
const start = Date.now()
const tour = J.fresh(start)
const stalls = new Set()
for (let i = 0; i < 42; i++) {
  tour.meters = 150 * i
  tour.current = i % J.regions.length
  const { item, parcel } = R.stock(tour)
  assert.ok(parcel.item)
  stalls.add(item)
}
assert.equal(stalls.size, 42)
assert.equal(Math.max(...stalls), 41)
const s = J.fresh(start)
s.bag = { 0: 2, 4: 1 }
s.flowers[1] = 1
s.blooms = 1
s.fox = 'PrivateName'
s.seed = 28
const note = J.entry(s, { type: 'letter', title: 'Letter', body: 'PrivateWriting' })
s.photos = [{ id: 'local' }]
J.advance(s, 137)
s.next = 5
const old = JSON.parse(JSON.stringify(s))
for (const key of [
  'coins',
  'trades',
  'visits',
  'guests',
  'camps',
  'lamps',
  'lamp',
  'parcel',
  'deliveries',
  'leaves',
  'stock',
  'press',
  'pin',
  'chatter',
  'score',
  'volume',
  'budget',
])
  delete old[key]
old.flowers = old.flowers.slice(0, 8)
ctx.localStorage = {
  getItem: (key) => {
    assert.equal(key, 'longway-1')
    return JSON.stringify({ body: JSON.stringify(old), revision: 3 })
  },
}
;(async () => {
  const saved = await db.start()
  assert.deepEqual(JSON.parse(JSON.stringify(saved.s)), JSON.parse(JSON.stringify(s)))
  assert.equal(saved.fresh, false)
  assert.equal(saved.s.flowers.length, 14)
  assert.equal(s.entries[0], note)
  assert(R.trade(s, 'sell'))
  assert.equal(s.bag[0], 1)
  assert(!R.trade(s, 'sell'))
  assert.equal(s.coins, 8)
  assert(R.trade(s, 'press'))
  assert(!R.trade(s, 'press'))
  assert(!R.trade(s, 'Seafoam'))
  assert(R.trade(s, 'parcel'))
  assert(!R.trade(s, 'parcel'))
  const destination = s.parcel.to
  s.next = destination === 9 ? 8 : 9
  J.advance(s, 163)
  assert(s.parcel)
  const reward = s.parcel.pay
  s.next = destination
  J.advance(s, 300)
  assert.equal(s.deliveries, 1)
  assert.equal(s.parcel, null)
  assert.equal(s.coins, reward)
  assert.equal(s.entries[0].type, 'parcel')
  assert(R.trade(s, 'Seafoam'))
  assert(R.trade(s, 'Honey'))
  assert(R.trade(s, 'Seafoam'))
  assert.equal(s.coins, reward - 4)
  s.coins = 22
  assert(R.trade(s, 'pin'))
  assert(!R.trade(s, 'pin'))
  assert(R.trade(s, 'find'))
  assert(!R.trade(s, 'find'))
  assert(R.trade(s, 'tea'))
  assert.equal(R.leaves(s), 4)
  assert(R.trade(s, 'parcel'))
  s.next = s.parcel.to
  const prior = s.coins + s.parcel.pay + 8
  assert.equal(J.resume(s, start + 36000000), 2400)
  assert.equal(s.coins, prior)
  assert.equal(s.deliveries, 2)
  assert(R.trade(s, 'parcel') && R.trade(s, 'return'))
  const visitPairs = new Set()
  const samples = new Set()
  let longest = 0
  for (let i = 0; i < 120; i++) {
    R.invite(s)
    s.current = i % 14
    assert.notEqual(...s.guests)
    visitPairs.add(s.guests.join(''))
    for (const topic of ['road', 'home', 'rumor', 'tea']) {
      const lines = F.turns(s, s.guests, topic, i)
      assert(lines.length >= 4 && lines.every((a) => typeof a === 'string' && a.length > 0))
      longest = Math.max(longest, ...lines.map((a) => a.length))
      samples.add(lines.join('|'))
      const prompt = R.request(s, topic)
      assert(!/Private|undefined/.test(prompt))
      if (s.current === 13) assert.match(prompt, /telescope|geode/)
    }
  }
  assert.equal(visitPairs.size, 12)
  assert.equal(
    s.visits.reduce((a, b) => a + b),
    240,
  )
  assert(!R.parse('not a conversation'))
  assert(!R.parse('<script>\nB\nC\nD'))
  assert.equal(R.parse('Otto: Hi.\nMora: Hello.\nOtto: Tea?\nMora: Yes.')[1], 'Hello.')
  assert(!JSON.stringify(db.pages(s)).includes('Private'))
  console.log(
    'Passed v1 load, parcels, perks, inventory, all visitor pairs,',
    samples.size,
    'exchanges, longest line',
    longest,
  )
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
