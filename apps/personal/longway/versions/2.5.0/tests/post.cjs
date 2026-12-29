// Exercise delivered, delayed and answered cards without any network or model.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const dir = __dirname + '/../package/'
const modules = [
  'journey',
  'tales',
  'tales-a',
  'tales-b',
  'languages',
  'traveler-tales',
  'post',
  'friends',
  'roadside',
  'store',
]
const source = modules.map((file) => fs.readFileSync(dir + file + '.js', 'utf8')).join('\n;\n')
const ctx = { TextEncoder, document: { documentElement: {} }, navigator: {} }
ctx.window = ctx
const { J, F, P, R, T, L, store } = vm.runInNewContext(
  source +
    ';({ J:Journey,F:Friends,P:TrailPost,R:Roadside,T:TravelerTales,L:TrailLanguage,store:TrailStore })',
  ctx,
)
const epoch = Date.UTC(2026, 0, 5, 11, 10)
function restore(s) {
  const copy = J.upgrade(JSON.parse(JSON.stringify(s)))
  F.ensure(copy)
  return copy
}
function fresh(seed) {
  const s = J.fresh(epoch)
  s.seed = seed
  s.fox = 'PRIVATE-NICK'
  J.entry(s, { type: 'letter', title: 'PRIVATE-TITLE', body: 'PRIVATE-WRITING' })
  s.photos = [{ id: 'PRIVATE-PHOTO' }]
  F.ensure(s)
  return s
}
function camp(s) {
  s.camp = true
  R.invite(s)
}
function leave(s) {
  s.camp = false
  F.depart(s)
}
const tested = new Set()
let longest = 0
for (let seed = 0; seed < 128 && tested.size < 4; seed++) {
  const s = fresh(seed)
  camp(s)
  const id = s.invited
  if (tested.has(id)) continue
  tested.add(id)
  assert.equal(P.stage(s, id), 0)
  const first = R.request(s, 'road')
  assert(first.includes(T.leaf('en', id, 0)))
  assert(!first.includes(T.leaf('en', id, 2)))
  F.share(s, 'tea')
  leave(s)
  J.advance(s, 23)
  assert.equal(P.stage(s, id), 0)
  J.advance(s, 1)
  assert.equal(P.stage(s, id), 1)
  J.advance(s, s.company.end - s.meters)
  assert(!s.company)
  assert.equal(s.postcards.length, 0)
  const due = s.nextPost
  assert(due > s.meters + 50)
  const old = restore(s)
  for (const key of ['postcards', 'postSerial', 'nextPost']) delete old[key]
  delete old.friends[id].outbox
  const upgraded = restore(old)
  assert.equal(upgraded.nextPost, due)
  assert.equal(upgraded.friends[id].meters, s.friends[id].meters)
  assert.equal(upgraded.entries[0].body, 'PRIVATE-WRITING')
  const away = restore(upgraded)
  J.resume(away, epoch + 3600000)
  assert.equal(away.postcards.length, 1)
  J.advance(upgraded, due - upgraded.meters - 1)
  assert.equal(upgraded.postcards.length, 0)
  J.advance(upgraded, 1)
  assert.equal(upgraded.postcards.length, 1)
  const mail = upgraded.postcards[0]
  assert.deepEqual(
    JSON.parse(JSON.stringify(away.postcards)),
    JSON.parse(JSON.stringify(upgraded.postcards)),
  )
  assert.equal(mail.id, id)
  assert.equal(mail.memory.kind, 'tea')
  assert.notEqual(mail.r, upgraded.current)
  assert.notEqual(mail.r, mail.from)
  assert(!mail.read && mail.reply === null)
  const msg = T.story('en', mail)
  assert(!JSON.stringify(store.pages(upgraded)).includes(msg))
  for (const choice of [0, 1]) {
    const a = restore(upgraded)
    assert(P.reply(a, a.postcards[0], choice))
    assert(!P.reply(a, a.postcards[0], 1 - choice))
    assert.equal(P.collect(a, id), null)
    const b = restore(a)
    J.advance(b, J.span + 70 - b.meters)
    assert.equal(b.company.id, id)
    assert.equal(P.stage(b, id), 2)
    assert.equal(P.collect(b, id).choice, choice)
    assert.equal(P.collect(b, id), null)
    assert.equal(b.postcards.length, 1)
    assert.equal(b.postcards[0].reply, choice)
    camp(b)
    const prompt = R.request(b, 'road')
    assert(prompt.includes(T.leaf('en', id, 2)) && !prompt.includes(T.leaf('en', id, 4)))
    assert(prompt.includes(msg))
    assert(prompt.includes(choice ? 'pawprints' : 'pressed flower'))
    assert(!prompt.includes('PRIVATE'))
    assert(!JSON.stringify(b.postcards).includes('PRIVATE'))
    longest = Math.max(longest, Buffer.byteLength(prompt))
  }
  const atFire = restore(upgraded)
  P.reply(atFire, atFire.postcards[0], 1)
  J.advance(atFire, J.span - atFire.meters)
  camp(atFire)
  assert.equal(atFire.guests[0], id)
  assert.equal(P.collect(atFire, id).choice, 1)
  const profile = atFire.friends[id]
  profile.meters = 165
  profile.reunions = 2
  assert.equal(P.stage(atFire, id), 3)
  profile.meters = 290
  profile.reunions = 3
  assert.equal(P.stage(atFire, id), 4)
}
assert.equal(tested.size, 4)
const short = fresh(634)
camp(short)
leave(short)
J.advance(short, 7)
F.part(short)
assert.equal(short.nextPost, -1)
const rushed = fresh(58)
for (let i = 0; i < 24; i++) {
  camp(rushed)
  rushed.invited = null
  leave(rushed)
}
assert(rushed.friends.every((p, i) => P.stage(rushed, i) === 0))
assert.equal(rushed.nextPost, -1)
// Coarse advances and a normally paced walk must schedule the same mail,
// especially when the same traveler is due back before their card arrives.
for (let seed = 0; seed < 16; seed++) {
  const s = fresh(seed)
  const details = (t) =>
    JSON.stringify([
      t.nextPost,
      t.postcards[0]?.m,
      t.postcards[0]?.r,
      t.postSerial,
      t.company,
      t.friends.map((p) => [p.sent, p.lastSent, p.reunions]),
    ])
  for (let i = 0; i < 128; i++) {
    camp(s)
    leave(s)
    const slow = restore(s)
    const d = 40 + Math.floor(J.rand(i * 71 + seed) * 450)
    J.advance(s, d)
    for (let k = 0; k < d; k++) J.advance(slow, 1)
    assert.equal(details(s), details(slow), 'Step size affected the trip for seed ' + seed + ' at ' + i)
  }
}
const long = fresh(608)
let last = -200,
  count = 0
const origins = new Set()
for (let i = 0; i < 1400; i++) {
  camp(long)
  const prompt = R.request(long, 'tea')
  assert(!prompt.includes('PRIVATE'))
  longest = Math.max(longest, Buffer.byteLength(prompt))
  leave(long)
  J.advance(long, 216 + (i % 495))
  if (long.postSerial !== count) {
    const news = long.postcards.filter((c) => c.n > count).reverse()
    for (const c of news) {
      assert(c.r !== c.from)
      assert(c.m - last >= 140)
      last = c.m
      if (!c.edition) {
        const key = c.id + '-' + c.r
        assert(!origins.has(key))
        origins.add(key)
      }
      c.read = true
    }
    count = long.postSerial
  }
  assert(long.postcards.length <= 76)
  assert(long.nextPost === -1 || long.nextPost > long.meters)
}
assert.equal(origins.size, 56)
assert.equal(long.postcards.filter((c) => !c.edition).length, 56)
assert(long.friends.every((p, id) => P.stage(long, id) === 4))
assert(longest < 10000)
assert.equal(JSON.stringify(restore(long).postcards), JSON.stringify(long.postcards))
assert(!JSON.stringify(long.postcards).includes('PRIVATE'))
let checked = 0
for (const lang of ['en', 'zh', 'ja']) {
  L.use(lang)
  const strings = new Set()
  function valid(v) {
    assert(v && v.length > 1 && !/undefined|null|@|~|\||[<>]/.test(v))
    if (lang !== 'en') assert(!/[A-Za-z]/.test(v))
    checked++
  }
  for (let id = 0; id < 4; id++) {
    valid(T.nature(lang, id))
    for (const choice of [0, 1]) valid(T.answer(lang, id, choice))
    for (let rank = 0; rank <= 4; rank++) {
      valid(T.level(lang, rank))
      T.fire(lang, id, rank).forEach(valid)
    }
    for (let r = 0; r < 14; r++) {
      const webp = fs.readFileSync(dir + 'view-' + id + '-' + r + '.webp')
      assert.equal(webp.toString('ascii', 8, 12), 'WEBP')
      for (const edition of [0, 1]) {
        const card = { id, r, edition, from: (r + 1) % 14, stage: 1, n: 1 }
        const note = T.story(lang, card)
        valid(note)
        strings.add(note)
        for (const kind of ['story', 'tea', 'bloom', null]) {
          card.memory = kind ? { kind, r: card.from } : null
          valid(T.afterword(lang, card, L.region, L.region(5)))
        }
      }
    }
  }
  assert.equal(strings.size, 112)
}
console.log(
  'Passed all stages, 56 illustrated routes, both reply gestures, delayed post, migration and 1,400 camps.',
  { count, checked, longest },
)
