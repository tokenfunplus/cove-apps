const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const dir = path.join(__dirname, '../package')
const src = (name) => fs.readFileSync(path.join(dir, name + '.js'), 'utf8')
const ctx = { document: { documentElement: {} }, navigator: { language: 'en' } }
ctx.window = ctx
const L = vm.runInNewContext(
  ['tales', 'journey', 'languages', 'friend-lines'].map(src).join('\n;\n') + ';TrailLanguage',
  ctx,
)
const F = ctx.FriendLines
const errors = new Set()
const sizes = { join: 5, road: 11, bye: 5, again: 5, tea: 3 }
for (const lang of ['en', 'zh', 'ja']) {
  const { regions, finds } = L.use(lang)
  let max = 0,
    count = 0
  function check(line) {
    assert.equal(typeof line, 'string')
    assert.equal(line, line.trim())
    assert(line.length >= 3)
    assert.doesNotMatch(line, /[\n<>|~@]|undefined|null/)
    if (lang === 'en') assert.doesNotMatch(line, /\p{Script=Han}/u)
    else assert.doesNotMatch(line, /[a-zA-Z]/)
    max = Math.max(line.length, max)
    if (line.length > (lang === 'en' ? 68 : 28)) errors.add(String(line.length) + ' ' + line)
    count++
    return line
  }
  for (let id = 0; id < 4; id++) {
    for (let visit = 1; visit < 3; visit++) {
      const intro = F.opening(lang, id, visit)
      assert.equal(intro.length, 2)
      intro.forEach(check)
    }
  }
  for (const [r] of regions) {
    for (let i = 0; i < 4; i++) {
      for (const [kind, n] of Object.entries(sizes)) {
        const set = new Set()
        for (let k = 0; k < n; k++) {
          const t = check(F.say(lang, i, kind, r, k))
          if (kind === 'again' || kind === 'tea') assert(t.includes(r))
          set.add(t)
        }
        assert.equal(set.size, n)
      }
      for (const { name } of finds) {
        const set = new Set()
        for (let k = 0; k < 3; k++) {
          const t = check(F.keepsake(lang, i, name, r, k))
          assert(t.includes(r))
          assert(t.toLowerCase().includes(name.toLowerCase()))
          set.add(t)
        }
        assert.equal(set.size, 3)
      }
      const finals = new Set()
      for (let j = 0; j < 4; j++)
        if (i !== j) {
          const openers = new Set()
          for (let k = 0; k < 3; k++) {
            const turns = F.reunion(lang, i, j, r, k)
            assert.equal(turns.length, 4)
            assert(turns[0].includes(r))
            assert.equal(new Set(turns).size, 4)
            turns.forEach(check)
            openers.add(turns[0])
            finals.add(turns[3])
          }
          assert.equal(openers.size, 3)
        }
      assert.equal(finals.size, 9)
    }
  }
  console.log(lang, { count, max })
}
console.log('Long lines', errors.size)
if (errors.size) {
  console.log(
    'Lengths',
    [...errors].map((t) => parseInt(t)),
  )
  process.exitCode = 1
}
