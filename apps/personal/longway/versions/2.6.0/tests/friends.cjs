const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const root = __dirname + '/../package/'
const script = ['tales', 'journey', 'traveler-tales', 'post', 'friends', 'roadside', 'store']
  .map((name) => fs.readFileSync(root + name + '.js', 'utf8'))
  .join('\n;\n')
const context = { TextEncoder }
context.window = context
const { J, F, R, tales, store } = vm.runInNewContext(
  script + ';({J:Journey,F:Friends,R:Roadside,tales:TALES,store:TrailStore})',
  context,
)
const start = Date.UTC(2026, 10, 14, 12)
const clone = (value) => JSON.parse(JSON.stringify(value))
function restore(save) {
  const s = J.upgrade(clone(save))
  F.ensure(s)
  return s
}
function fresh(seed) {
  const s = J.fresh(start)
  s.seed = seed
  F.ensure(s)
  return s
}
function camp(s) {
  s.camp = true
  R.invite(s)
  assert.equal(new Set(s.guests).size, 2)
  assert(s.guests.every((id) => R.names[id]))
  if (s.invited !== null) assert(s.guests.includes(s.invited))
}
function leave(s) {
  s.camp = false
  F.depart(s)
  assert.equal(s.welcome, null)
  assert.equal(s.invited, null)
}
const event = (person, kind) => person.events.find((e) => e.kind === kind)

// Recover only named participants from older logs. The saved prose is not
// evidence of another visitor, and it must never enter a model request.
const legacy = J.fresh(start)
for (const key of ['nextWalk', 'companions', 'company', 'invited', 'welcome', 'crossing']) delete legacy[key]
legacy.seed = 3
legacy.fox = 'PrivateFox'
legacy.photos = [{ id: 'PrivatePhoto' }]
J.entry(legacy, { type: 'letter', title: 'PrivateTitle', body: 'PrivateLetter' })
const named = tales.find((t) => t.who === R.names[0] && !t.requires)
const anonymous = tales.find((t) => !t.who)
for (const t of [named, anonymous])
  J.entry(legacy, { type: 'story', id: t.id, r: t.region, i: 1, title: 'PrivateTitle', body: 'PrivateProse' })
const old = restore(legacy)
assert.equal(event(old.friends[0], 'story').story, named.id)
assert(old.friends.slice(1).every((p) => p.events.length === 0))
assert.deepEqual(clone(restore(old).friends), clone(old.friends))
assert(!JSON.stringify(store.pages(old)).includes('Private'))
camp(old)
old.invited = 0
assert(old.guests.includes(0))
assert(R.request(old, 'road').includes(named.choices[1].result))
assert(!R.request(old, 'road').includes('Private'))
assert(!JSON.stringify(old.friends).includes('Private'))

// A walk can pause at a fire, survive a reload and finish exactly once.
// Choosing an encounter later should use who was there at the story marker.
// Repeated conversation topics do not erase the last unique memories.
const remembered = restore(old)
F.share(remembered, 'tea')
for (let k = 0; k < 30; k++) F.share(remembered, 'topic', { topic: k % 3 })
assert.equal(remembered.friends[0].events.length, 12)
assert(F.facts(remembered, 0).includes(named.choices[1].result))
assert(F.facts(remembered, 0).includes('shared flower tea'))

const tested = new Set()
for (let seed = 0; seed < 24 && tested.size < 4; seed++) {
  const s = fresh(seed)
  camp(s)
  const id = s.invited
  assert.notEqual(id, null)
  if (tested.has(id)) continue
  tested.add(id)
  F.share(s, 'tea')
  F.share(s, 'topic', { topic: 0 })
  F.share(s, 'topic', { topic: 1 })
  F.share(s, 'topic', { topic: 1 })
  for (const [i, p] of s.friends.entries()) {
    assert.equal(!!event(p, 'tea'), s.guests.includes(i))
    const topics = p.events.filter((e) => e.kind === 'topic').map((e) => e.topic)
    assert.deepEqual([...topics], s.guests.includes(i) ? [1, 0] : [])
  }
  leave(s)
  const trip = clone(s.company)
  assert.equal(trip.id, id)
  assert.equal(trip.start, 0)
  assert.equal(trip.reunion, null)
  J.advance(s, 9)
  assert(J.pick(s, J.bloom(s).index))
  assert(s.friends.every((p, i) => !!event(p, 'bloom') === (i === id)))
  J.advance(s, 16)
  const encounter = s.pending[0]
  const tale = tales.find((t) => t.id === encounter.id)
  camp(s)
  assert(s.guests.includes(id))
  assert.equal(s.invited, null)
  const saved = restore(s)
  assert.equal(J.resume(saved, start + 7200000), 0)
  leave(saved)
  assert.deepEqual(clone(saved.company), trip)
  J.advance(saved, trip.end - saved.meters)
  const p = saved.friends[id]
  assert.equal(saved.company, null)
  assert.equal(p.walks, 1)
  assert.equal(p.meters, trip.end)
  assert.equal(p.wait.r, 0)
  assert.equal(event(p, 'part').m, trip.end)
  assert(J.choose(saved, encounter.id, 1))
  for (const [i, actor] of saved.friends.entries())
    assert.equal(!!event(actor, 'story'), i === id || tale.who === R.names[i])
  assert(F.facts(saved, id).includes(tale.choices[1].result))
  camp(saved)
  assert(!saved.guests.includes(id))
  assert.equal(saved.welcome, null)
  saved.invited = null
  leave(saved)
  J.advance(saved, J.span - saved.meters)
  assert.notEqual(saved.current, p.wait.r)
  assert.equal(p.reunions, 0)

  // Take the same save down both paths. A reunion consumes the pending
  // meeting once, and the shorter second walk does not schedule a third.
  const atFire = restore(saved)
  camp(atFire)
  assert.deepEqual(clone(atFire.welcome), { id, place: 0 })
  assert.equal(atFire.guests[0], id)
  assert.equal(atFire.friends[id].wait, null)
  assert.equal(atFire.friends[id].reunions, 1)
  assert(R.request(atFire, 'home').includes(J.regions[0][0]))
  atFire.invited = null
  leave(atFire)
  J.advance(atFire, 80)
  assert.equal(atFire.company, null)

  J.advance(saved, 70)
  assert.equal(saved.company.id, id)
  assert.equal(saved.company.reunion, 0)
  assert.equal(p.reunions, 1)
  assert.equal(event(p, 'again').r, saved.current)
  assert.equal(p.wait, null)
  const second = saved.company
  J.advance(saved, J.span)
  assert.equal(saved.company, null)
  assert.equal(p.wait, null)
  assert.equal(p.walks, 2)
  assert.equal(p.meters, trip.end + second.end - second.start)
}
assert.equal(tested.size, 4)

// Swapping the invitation manually must not bring back the first visitor
// at an intervening stop in the same place.
const handoff = fresh(0)
camp(handoff)
const prior = handoff.invited
leave(handoff)
J.advance(handoff, 115)
camp(handoff)
assert.equal(handoff.invited, null)
handoff.invited = handoff.guests[0]
leave(handoff)
const current = handoff.company.id
J.advance(handoff, 5)
camp(handoff)
assert(handoff.guests.includes(current))
assert(!handoff.guests.includes(prior))

// A single advance over a boundary and a farewell must not backdate an
// earlier friend's return into the middle of the new companion's walk.
const crossing = fresh(0)
camp(crossing)
const waiting = crossing.invited
leave(crossing)
J.advance(crossing, 295)
camp(crossing)
crossing.invited = crossing.guests[0]
leave(crossing)
const until = crossing.company.end
const stepped = restore(crossing)
for (let i = 0; i < 144; i++) J.advance(stepped, 1)
J.advance(crossing, 144)
const returning = crossing.friends[waiting]
assert.equal(returning.reunions, 1)
assert(returning.trips[0].from >= until, 'One companion must leave before the next one returns')
assert.deepEqual(clone(returning), clone(stepped.friends[waiting]))

// An overnight advance may finish a walk but cannot spend the next meeting.
const away = fresh(7)
camp(away)
leave(away)
const first = away.company
assert.equal(J.resume(away, start + 5040000), 378)
assert.equal(away.company, null)
const traveler = away.friends[first.id]
assert.equal(traveler.meters, first.end)
assert.equal(traveler.reunions, 0)
assert.equal(traveler.wait.r, first.from)
const solo = restore(away)
solo.companions = false
camp(solo)
assert.equal(solo.welcome.id, first.id)
leave(solo)
assert.equal(solo.company, null)

const back = restore(away)
J.advance(back, 1)
assert.equal(back.company.id, first.id)
assert.equal(back.friends[first.id].reunions, 1)
back.companions = false
F.part(back)
assert.equal(back.company, null)
camp(back)
assert.equal(back.invited, null)
leave(back)
J.advance(back, J.span)
assert.equal(back.company, null)

// Walk across a stage boundary with a parcel. Only the companion saw it.
const parcel = fresh(9)
J.advance(parcel, J.span - 20)
assert(R.trade(parcel, 'parcel'))
parcel.next = parcel.parcel.to
camp(parcel)
leave(parcel)
const courier = parcel.company.id
J.advance(parcel, 20)
assert.equal(parcel.deliveries, 1)
assert.equal(event(parcel.friends[courier], 'delivery').r, parcel.current)
assert(parcel.friends.every((p, i) => !!event(p, 'delivery') === (i === courier)))

// Run enough camps to roll both per-person histories many times.
const long = fresh(117)
for (let lap = 0; lap < 750; lap++) {
  camp(long)
  F.share(long, 'topic', { topic: lap % 4 })
  if (lap % 2 === 0) F.share(long, 'tea')
  leave(long)
  J.advance(long, J.span)
  for (const item of [...long.pending]) J.choose(long, item.id, lap % 2)
  for (const p of long.friends) {
    assert(p.events.length <= 12)
    assert(p.trips.length <= 6)
    assert(p.trips.every((trip) => trip.to >= trip.from))
  }
}
assert(long.friends.every((p) => p.walks > 6 && p.reunions > 0 && p.meters > 0))
assert.equal(
  long.visits.reduce((sum, n) => sum + n),
  long.camps * 2,
)
assert.deepEqual(clone(restore(long).friends), clone(long.friends))
console.log('Passed four companions, stops, road and camp reunions, offline time, privacy and 750 camps.')
