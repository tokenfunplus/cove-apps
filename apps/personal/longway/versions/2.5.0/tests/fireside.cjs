const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const script = (file) => fs.readFileSync(__dirname + '/../package/' + file + '.js', 'utf8')
const sandbox = vm.createContext({})
sandbox.window = sandbox
for (const name of ['tales', 'journey', 'roadside', 'fireside']) vm.runInContext(script(name), sandbox)
const { Fireside, TALES } = sandbox
const Journey = vm.runInContext('Journey', sandbox)
const Roadside = vm.runInContext('Roadside', sandbox)
const topics = ['road', 'home', 'rumor', 'tea']
const all = new Set(),
  branches = new Set()
let max = 0,
  shortest = 9,
  longest = 0,
  count = 0
function check(s, g, t, n) {
  const a = Fireside.turns(s, g, t, n)
  assert.ok(Array.isArray(a) && a.length >= 4 && a.length <= 8, a.join('|'))
  assert.equal(new Set(a).size, a.length)
  for (const str of a) {
    assert.equal(typeof str, 'string')
    assert.doesNotMatch(str, /[<>\n|]|undefined|\bnull\b|INJECTED/)
    assert.equal(str.trim(), str)
    assert.ok(str.length >= 2 && str.length <= 90, str)
    max = Math.max(max, str.length)
  }
  shortest = Math.min(a.length, shortest)
  longest = Math.max(a.length, longest)
  assert.deepEqual(a, Fireside.turns(s, g, t, n))
  all.add(a.join('|'))
  count++
  return a
}
for (let r = 0; r < 14; r++) {
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++)
      if (a !== b) {
        const g = [a, b]
        for (let mode = 0; mode < 4; mode++) {
          const s = Journey.fresh(Date.now())
          Object.assign(s, {
            seed: 774,
            current: r,
            leg: 2,
            trail: [0, (r + 13) % 14, r],
            tea: mode * 2,
            trades: mode,
            press: mode > 0,
            visits: [mode, mode, mode, mode],
            entries: [{ type: 'letter', id: 'ivo', body: 'INJECTED' }],
            fox: 'INJECTED',
          })
          if (mode === 2) s.next = (r + 2) % 14
          if (mode === 3) Roadside.trade(s, 'parcel')
          const before = JSON.stringify(s)
          for (const topic of topics) {
            const scenes = Array.from({ length: 13 }, (_, i) => check(s, g, topic, i).join('|'))
            assert.equal(new Set(scenes).size, scenes.length, [g, topic])
            if (topic === 'rumor') {
              assert.ok(
                scenes.some((scene) => scene.includes(Journey.regions[Journey.region(s, s.leg + 1)][0])),
              )
              if (s.parcel)
                assert.ok(scenes.some((scene) => scene.includes(Journey.regions[s.parcel.to][0])))
            }
          }
          assert.equal(before, JSON.stringify(s))
        }
      }
}
for (const t of TALES.filter((t) => t.who)) {
  const s = Journey.fresh(Date.now())
  s.seed = 77343
  const who = Roadside.names.indexOf(t.who)
  for (let buddy = 0; buddy < 4; buddy++)
    if (buddy !== who)
      for (const g of [
        [who, buddy],
        [buddy, who],
      ]) {
        const turn = (11 - ((s.seed + 11 * g[0] + 19 * g[1]) % 13) + 13) % 13
        s.entries = []
        const base = check(s, g, 'road', turn)
        for (let i = 0; i < 2; i++) {
          s.entries = [{ type: 'story', id: t.id, i, body: 'INJECTED' }]
          const other = check(s, g, 'road', turn)
          assert.notDeepEqual(base, other)
          branches.add(other[g.indexOf(who)])
        }
      }
}
assert.equal(branches.size, 42)
console.log({ count, shortest, longest, max, different: all.size, branches: branches.size })
if (process.argv[2] === 'sample') {
  for (const g of [
    [1, 3],
    [0, 2],
    [3, 0],
    [2, 1],
  ]) {
    const s = Journey.fresh(Date.now())
    s.visits = [1, 3, 1, 3]
    s.current = 9
    s.seed = 5
    console.log(g.map((i) => Roadside.names[i]).join(' and '))
    for (const t of topics)
      for (let slot of [3, 8, 11]) {
        const turn = (slot - ((s.seed + 11 * g[0] + 19 * g[1]) % 13) + 13) % 13
        console.log(t + ': ' + check(s, g, t, turn).join(' / '))
      }
  }
}
