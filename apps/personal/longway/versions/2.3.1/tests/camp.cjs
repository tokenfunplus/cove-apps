const vm = require('node:vm'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const root = __dirname + '/../package/'
const ctx = {}
ctx.window = ctx
const { J, R, tales, camp } = vm.runInNewContext(
  ['tales', 'journey', 'roadside', 'camp-languages']
    .map((n) => fs.readFileSync(root + n + '.js', 'utf8'))
    .join('\n;\n') + ';({J:Journey,R:Roadside,tales:TALES,camp:campLanguage})',
  ctx,
)
for (const lang of ['zh', 'ja']) {
  const seen = new Set(),
    branches = new Set()
  let count = 0,
    max = 0
  const check = (s, g, topic, n) => {
    const lines = camp(lang, s, g, topic, n)
    count++
    assert(lines.length >= 4 && lines.length <= 6)
    for (const item of lines) {
      assert(!/[\n<>a-zA-Z]/.test(item), item)
      assert(item.length > 1 && item.length < 58)
      max = Math.max(max, item.length)
    }
    seen.add(lines.join('|'))
    return lines.join('|')
  }
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++)
      if (a !== b) {
        for (let i = 0; i < 40; i++) {
          const s = J.fresh(0)
          s.current = i % 10
          s.leg = 3
          s.seed = 23
          s.trades = i % 3
          s.press = i % 2 === 0
          s.tea = s.visits[b] = i % 4
          s.fox = 'PRIVATE'
          if (i >= 20) R.trade(s, 'parcel')
          const g = [a, b]
          for (const t of ['road', 'tea', 'home', 'rumor']) {
            const unique = new Set(Array.from({ length: 13 }, (_, n) => check(s, g, t, n)))
            assert.equal(unique.size, 13)
          }
        }
        for (const t of tales.filter((t) => t.who && [a, b].includes(R.names.indexOf(t.who)))) {
          const s = J.fresh(0)
          s.seed = 55
          const n = (24 - ((s.seed + a * 11 + b * 19) % 13)) % 13
          for (const i of [0, 1]) {
            s.entries = [{ type: 'story', id: t.id, i, body: 'PRIVATE' }]
            const story = check(s, [a, b], 'road', n)
            branches.add(story.split('|').slice(-4).join('|'))
          }
        }
      }
  assert.equal(branches.size, 42)
  console.log(lang, count, seen.size, max, branches.size)
}
