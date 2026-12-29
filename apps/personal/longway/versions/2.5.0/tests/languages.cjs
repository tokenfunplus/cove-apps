const vm = require('node:vm'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const ctx = { document: { documentElement: {} }, navigator: { language: 'ja-JP' } }
ctx.window = ctx
const root = __dirname + '/../package/'
const { J, L, T, F, A, B } = vm.runInNewContext(
  ['journey', 'tales', 'tales-a', 'tales-b', 'languages']
    .map((n) => fs.readFileSync(root + n + '.js', 'utf8'))
    .join('\n;\n') + ';({J:Journey,L:TrailLanguage,T:TALES,F:FINDS,A:TrailWordsA,B:TrailWordsB})',
  ctx,
)
const s = J.fresh(Date.now())
const letter = { type: 'letter', r: 2, title: 'x', body: 'My \u65c5\u4eba <letter>' }
assert.equal(L.use().lang, 'ja')
for (const lang of ['zh', 'ja', 'en']) {
  const view = L.use(lang)
  assert.equal(view.lang, lang)
  assert.equal(view.finds.length, 42)
  assert.equal(view.regions.length, 14)
  assert.equal(view.coats.length, 13)
  assert.equal(L.page(letter).body, letter.body)
  if (lang !== 'en') {
    const rows = [...A[lang], ...B[lang]]
    assert.equal(rows.length, T.length)
    assert(rows.every((a) => a.length === 6 && a.every((k) => k && !/[a-zA-Z<>]/.test(k))))
    assert.notEqual(L.t('Settings'), 'Settings')
    assert.notEqual(L.t('Day {0}', 3), 'Day 3')
    assert(!view.finds.some((v, i) => v.name === F[i].name))
  }
  for (const a of T) {
    const t = L.story(a.id)
    for (const i of [0, 1]) {
      const e = L.page({ type: 'story', id: a.id, r: a.region, i })
      assert.equal(e.body, t.choices[i].result)
      assert.equal(t.choices[i].item, a.choices[i].item)
      assert.equal(e.title, t.title)
      if (lang !== 'en') assert.notEqual(e.title, a.title)
    }
  }
  for (let i = 0; i < 70; i++) {
    s.tea = i
    const view = L.page(J.dispatch(s, i % 2 ? 'camp' : 'post', 412))
    assert(!/undefined|null/.test(view.body))
    if (lang !== 'en') assert(!/The kettle|I walked|I found/.test(view.body))
  }
}
console.log(
  'All 155 stories, both choices, 42 keepsakes, letters and 210 notes passed across three languages.',
)
