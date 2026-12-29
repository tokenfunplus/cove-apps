const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const api = { navigator: { language: 'en' }, document: { documentElement: {} } }
api.window = api
const source = [
  'tales',
  'journey',
  'tales-a',
  'tales-b',
  'languages',
  'traveler-tales',
  'post',
  'friends',
  'roadside',
  'errands',
  'store',
  'correspondence',
]
  .map((n) => fs.readFileSync(__dirname + '/../package/' + n + '.js', 'utf8'))
  .join('\n;\n')
const { J, F, E, R, L, C, S } = vm.runInNewContext(
  source + ';({J:Journey,F:Friends,E:Errands,R:Roadside,L:TrailLanguage,C:Correspondence,S:TrailStore})',
  api,
)
for (const lang of ['en', 'zh', 'ja']) {
  L.use(lang)
  const s = J.fresh(0)
  Object.assign(s, { lang, seed: 0, camp: true, fox: 'PrivateFoxName', meters: 299 })
  R.invite(s)
  E.ensure(s)
  assert(E.accept(s, 0, 0))
  const w = E.finish(s, 0, lang)
  const marker = 'PRIVATE_HIDDEN_TEST_TEXT'
  J.entry(s, { type: 'letter', title: marker, body: marker })
  s.photos.push({ id: marker, r: 2 })
  const c = {
    r: 5,
    from: 0,
    n: 1,
    day: 1,
    stage: 1,
    m: 300,
    id: 0,
    read: true,
    edition: 0,
    reply: null,
    ink: { body: marker, reply: { text: marker, sealed: true, order: 1, after: 0 } },
  }
  s.postcards = [c]
  const chat = S.pages(s)
  assert.equal(chat.items.length, 2)
  assert(chat.items[1].content.includes(w.item))
  const past = C.prompt(s, { ...c, m: 298 }, 'English', false)
  const present = C.prompt(s, c, 'English', false)
  const common = R.request(s, 'road', 'English')
  assert(present.includes(E.fact(s, 0)))
  assert(common.includes(E.fact(s, 0)))
  assert(!past.includes(E.fact(s, 0)))
  s.errands.done = Array.from({ length: 4 }, () => [0, 0, 0, 1, 1, 1].map((index, i) => ({ index, m: i })))
  const complete = S.pages(s)
  assert.equal(complete.items.length, 25)
  assert(Buffer.byteLength(JSON.stringify(complete)) < 38 * 1024)
  for (const text of [
    JSON.stringify(chat),
    JSON.stringify(complete),
    present,
    common,
    past,
    C.prompt(s, c, 'English', true),
  ]) {
    assert(!text.includes(marker))
    assert(!text.includes(s.fox))
  }
}
console.log(
  'Shared adventures are time-bounded and localized. Private writing, names, pictures and generated text stay out.',
)
