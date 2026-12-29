const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const context = {}
context.window = context
const scripts = ['tales', 'journey', 'traveler-tales', 'post', 'friends', 'roadside', 'errands']
  .map((f) => fs.readFileSync(__dirname + '/../package/' + f + '.js', 'utf8'))
  .join('\n;\n')
const { J, E, F, R } = vm.runInNewContext(
  scripts + ';({J:Journey,E:Errands,F:Friends,R:Roadside})',
  context,
)
const start = Date.UTC(2026, 11, 24, 12)
const copy = (value) => JSON.parse(JSON.stringify(value))
function reload(input) {
  const s = J.upgrade(copy(input))
  F.ensure(s)
  E.ensure(s)
  return s
}
function fresh() {
  const s = J.fresh(start)
  s.seed = 0
  return reload(s)
}
function sit(s, id) {
  s.camp = true
  s.guests = [id, (id + 1) % 4]
  F.meet(s, false)
}
function leave(s) {
  s.camp = false
  s.invited = null
  F.depart(s)
}

// No implicit offer acceptance while away. A matching local place can
// complete the search immediately, but the visitor still needs to see it.
const s = fresh()
assert.equal(s.errands.active, null)
assert.equal(E.accept(s, 0, 0), false)
assert.equal(E.near(s, 0), false)
sit(s, 0)
for (const invalid of [-1, null, true, 1.5, '0', {}, NaN, Infinity, 5, '__proto__']) {
  assert.equal(E.offer(s, invalid), null)
  assert.equal(E.near(s, invalid), false)
  assert.equal(E.accept(s, invalid, 0), false)
  assert.equal(E.accept(s, 0, invalid), false)
}
assert(E.accept(s, 0, 0))
assert(E.active(s).ready)
assert.equal(E.arrive(s), false)
assert.equal(E.finish(s, 1), null)
assert.equal(E.accept(s, 1, 0), false)
assert(E.cancel(s))
assert(!E.cancel(s))
assert.equal(E.active(s), null)
assert.equal(s.coins, 6)
assert.equal(E.history(s, 0).length, 0)
assert(E.accept(s, 0, 0))
const stale = copy(s.errands.active)
const first = E.finish(s, 0)
assert.equal(E.pin(s, 1, 0), false)
assert.equal(E.pin(s, 0, 1), false)
assert(E.pin(s, 0, 0))
assert.equal(reload(s).pinWish, 0)
assert.equal(reload({ ...s, pinWish: 1 }).pinWish, -1)
assert(E.pin(s, 0, 0))
assert.equal(s.pinWish, -1)
assert.equal(first.m, 0)
assert.equal(first.reward, 2)
assert.equal(E.finish(s, 0), null)
s.errands.active = stale
assert.equal(E.finish(s, 0), null)
assert.equal(s.coins, 8)
assert.equal(E.history(s, 0).length, 1)
assert.equal(E.history(reload(s), 0)[0].item, first.item)
assert(E.fact(s, 0).includes(first.item.toLowerCase()))
assert.equal(E.fact(s, 1), '')

// Chase a wish through the actual walking, reunion and camp systems.
const road = fresh()
road.camp = true
R.invite(road)
assert(road.guests.includes(0))
road.invited = 0
road.camp = false
F.depart(road)
assert(E.near(road, 0))
assert(E.accept(road, 0, 1))
assert.equal(E.active(road).to, 8)
assert.equal(E.finish(road, 0), null)
road.next = 8
J.advance(road, J.span)
assert.equal(road.current, 8)
assert(road.errands.active.ready)
assert(!E.near(road, 0))
assert.equal(E.finish(road, 0), null)
J.advance(road, 68)
assert.equal(road.company.id, 0)
assert(E.finish(road, 0))
assert.equal(road.coins, 8)
assert.equal(road.errands.active, null)

// Automatic catch-up should record a destination passed through on the
// first leg. Only a parallel parcel pays out before meeting the friend.
const long = fresh()
sit(long, 2)
assert(E.accept(long, 2, 0))
leave(long)
long.next = 2
long.parcel = { from: 0, to: 2, pay: 5, item: 'Sea charts' }
assert.equal(J.resume(long, start + 1000 * 60 * 60 * 12), 2400)
assert.notEqual(long.current, 2)
assert(E.active(long).ready)
assert.equal(long.errands.active.found, 1)
assert.equal(long.coins, 11)
assert.equal(long.deliveries, 1)
assert.equal(long.parcel, null)
assert.equal(E.finish(long, 2), null)
const later = reload(long)
J.advance(later, 30 * J.span, true)
const after = reload(later)
assert(E.active(after).ready)
after.camp = true
R.invite(after)
assert(after.guests.includes(2))
assert(E.finish(after, 2))
assert.equal(after.coins, 13)
assert.equal(E.fact(after, 2, 2400), '')
assert(F.facts(after, 2).includes('striped buoy'))

// Normalize damaged saves without ever trusting saved prose, prices,
// duplicated pages or a ready flag with no matching arrival.
const damaged = fresh()
sit(damaged, 1)
assert(E.accept(damaged, 1, 0))
const fake = {
  ready: true,
  reply: 'PrivateReply',
  reward: 5000,
  id: 1,
  page: 0,
  index: 0,
  from: 0,
  found: 0,
}
for (const patch of [
  {},
  { found: 1 },
  { found: -1 },
  { from: -1 },
  { from: 5 },
  { page: 1 },
  { page: 99 },
  { page: '0' },
  { index: 2 },
  { id: 7 },
  { id: '1' },
  { found: null },
  { ready: 'yes' },
]) {
  damaged.errands.active = { ...fake, ...patch }
  const safe = reload(damaged)
  assert(!safe.errands.active?.ready)
  assert.equal(E.finish(safe, 1), null)
  assert.equal(safe.coins, 6)
  assert(!JSON.stringify(safe.errands).includes('PrivateReply'))
}
for (const odd of [
  null,
  true,
  17,
  'xx',
  [],
  ...[false, 2, null, {}, 'x'].map((a) => ({ done: a, active: a })),
]) {
  damaged.errands = odd
  assert.deepEqual(copy(reload(damaged).errands), copy(fresh().errands))
}
damaged.meters = 12
damaged.errands = {
  done: [
    [
      { m: 1, index: 1, text: 'PrivateReply' },
      { m: 0, index: 0 },
    ],
    [{ m: 13, index: 1 }],
    [null, { m: 4, index: 0 }],
    Array(100).fill({ m: 3, index: 0 }),
  ],
}
E.ensure(damaged)
assert.deepEqual(copy(damaged.errands.done.map((rows) => rows.length)), [1, 0, 0, 3])
assert(!JSON.stringify(damaged.errands).includes('PrivateReply'))
assert(!E.fact(damaged, 0).includes('PrivateReply'))

const tr = ['en', 'zh', 'ja']
const unique = (sets) =>
  Object.fromEntries(tr.map((lang) => [lang, Array.from({ length: sets }, () => new Set())]))
const scenes = unique(4)
const prompts = unique(1)
const locations = new Set()
const check = (line, lang, max) => {
  assert(line && line.length <= max && line === line.trim(), line)
  assert(!/\||undefined|null|[<>]/.test(line), line)
  if (lang !== 'en') assert(!/[a-zA-Z]/.test(line))
}
// Each possible first run has one uncollected fork per chapter on the
// second run. Keep the original chosen index in the second-run button.
for (let mask = 0; mask < 8; mask++) {
  let world = fresh()
  for (let id = 0; id < 4; id++) {
    for (let page = 0; page < 6; page++) {
      const chapter = page % 3
      const round = Math.floor(page / 3)
      const index = ((mask >> chapter) & 1) ^ round
      sit(world, id)
      const asks = {}
      for (const lang of tr) {
        const q = E.offer(world, id, lang)
        assert.equal(q.chapter, chapter)
        assert.equal(q.round, round)
        assert.equal(q.choices.length, round ? 1 : 2)
        assert.equal(new Set(q.choices.map((c) => c.to)).size, q.choices.length)
        check(q.title, lang, 28)
        check(q.ask, lang, 146)
        prompts[lang][0].add(q.ask)
        asks[lang] = q.ask
        const option = q.choices.find((c) => c.index === index)
        assert(option)
        assert(J.regions[option.to])
        locations.add(option.to)
        for (const [i, key] of ['item', 'arrival', 'reply', 'label'].entries()) {
          check(option[key], lang, [23, 160, 140, 32][i])
          scenes[lang][i].add(option[key])
        }
      }
      if (round) assert(!E.accept(world, id, 1 - index))
      const coins = world.coins
      assert(E.accept(world, id, index))
      const w = E.active(world)
      assert.equal(w.index, index)
      assert.equal(w.chapter, chapter)
      assert.equal(w.round, round)
      leave(world)
      if (!w.ready) {
        world.next = w.to
        J.advance(world, J.span, true)
      }
      world = reload(world)
      assert(E.active(world).ready)
      assert.equal(E.finish(world, id), null)
      sit(world, id)
      const result = E.finish(world, id, 'ja')
      assert.equal(result.ask, asks.ja)
      assert.equal(E.finish(world, id), null)
      assert.equal(world.coins, coins + 2)
      world = reload(world)
      for (const lang of tr) {
        const list = E.history(world, id, lang)
        assert.equal(list.length, page + 1)
        assert.equal(list[page].ask, asks[lang])
        assert.equal(list[page].index, index)
        assert.equal(new Set(list.map((v) => v.item)).size, page + 1)
      }
      assert.equal(E.fact(world, id).includes(w.item.toLowerCase()), true)
      leave(world)
    }
    assert.equal(E.offer(world, id, 'en'), null)
    sit(world, id)
    assert(!E.accept(world, id, 0))
    assert(!E.accept(world, id, 1))
    leave(world)
  }
  assert.equal(world.coins, 54)
  for (const lang of tr) {
    const save = reload(world)
    save.meters += 40
    const lines = new Set()
    for (let id = 0; id < 4; id++) {
      sit(save, id)
      for (let i = 0; i < 6; i++) {
        assert(E.pin(save, id, i))
        assert.equal(E.notice(save, [(id + 1) % 4], lang), null)
        const { line } = E.notice(save, [id], lang)
        assert(line && !line.includes('|') && !line.includes('undefined'))
        assert(!lines.has(line))
        lines.add(line)
        assert.equal(E.notice(reload(save), [id], lang), null)
      }
    }
    assert.equal(lines.size, 24)
  }
  assert(JSON.stringify(world.errands).length < 800)
}
assert.equal(locations.size, 10)
for (const lang of tr) {
  for (const set of scenes[lang]) assert.equal(set.size, 24)
  assert.equal(prompts[lang][0].size, 44)
}
console.log('All 32 character paths, 24 mementos, 44 requests and 10 landscapes verified in 3 languages.')
console.log(
  'Checked camp and walking handovers, catch-up, save bounds, stale pages and one reward per item.',
)
