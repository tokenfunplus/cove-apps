const assert = require('node:assert/strict')
global.window = {}
require('../package/tales.js')
const { TALES: tales, FINDS: finds } = window
assert.equal(tales.length, 155)
assert.equal(finds.length, 42)
require('../package/keepsakes.js')
const art = finds.map((_, i) => window.findArt(i))
assert.equal(new Set(art).size, finds.length)
for (const svg of art) {
  assert.match(svg, /<svg .*viewBox="0 0 96 96".*<(path|ellipse) /)
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/)
}
const byId = new Map(tales.map((t) => [t.id, t]))
assert.equal(byId.size, tales.length)
const appearance = finds.map(() => 0)
const families = {}
const lengths = {}
const check = (id, kind, text, limit) => {
  if (!text || text.trim() !== text || text.length > limit) {
    console.error(id, kind, text.length, text)
    process.exitCode = 1
  }
  lengths[kind] = Math.max(lengths[kind] || 0, text.length)
}
for (const f of finds) {
  check(f.name, 'name', f.name, 20)
  check(f.name, 'note', f.note, 120)
}
for (const t of tales) {
  check(t.id, 'title', t.title, 28)
  check(t.id, 'text', t.text, 184)
  assert.match(t.id, /^[a-z]+(-[a-z]+)*$/)
  assert.ok(Number.isInteger(t.region) && t.region >= 0 && t.region < 14)
  assert.equal(t.choices.length, 2)
  assert.notEqual(t.choices[0].item, t.choices[1].item)
  assert.notEqual(t.choices[0].label, t.choices[1].label)
  for (const c of t.choices) {
    check(t.id, 'label', c.label, 26)
    check(t.id, 'result', c.result, 174)
    assert.ok(Number.isInteger(c.item))
    assert.equal(Math.floor(c.item / 3), t.region)
    if (!t.requires) appearance[c.item]++
  }
  if (t.who) (families[t.who] ||= []).push(t)
  if (t.requires) {
    assert.match(t.requires, /^[a-z-]+:[01]$/)
    const [id] = t.requires.split(':')
    const parent = byId.get(id)
    assert.equal(parent.who, t.who)
    assert.ok(t.who && t.region > parent.region)
  }
}
for (let region = 10; region < 14; region++) {
  const stories = tales.slice(123 + (region - 10) * 8, 123 + (region - 9) * 8)
  assert.equal(stories.length, 8)
  assert.ok(stories.every((t) => t.region === region && !t.who && !t.requires))
}
require('../package/tales-b.js')
for (const lang of ['zh', 'ja']) {
  const rows = window.TrailWordsB[lang]
  assert.equal(rows.length, tales.length - 62)
  const additions = rows.slice(123 - 62)
  for (const [i, fields] of additions.entries()) {
    assert.equal(fields.length, 6)
    assert.notEqual(fields[2], fields[4])
    assert.notEqual(fields[3], fields[5])
    fields.forEach((s, j) => {
      assert.doesNotMatch(s, /[<>a-zA-Z]/)
      check(tales[123 + i].id, lang + j, s, [28, 184, 26, 174, 26, 174][j])
    })
  }
  assert.equal(new Set(additions.map((fields) => fields[0])).size, additions.length)
}
assert.ok(appearance.every((n) => n >= 5))
assert.equal(Object.keys(families).length, 3)
for (const family of Object.values(families)) {
  assert.equal(family.length, 7)
  const roots = family.filter((t) => !t.requires)
  assert.equal(roots.length, 1)
  const walk = (story, depth) => {
    for (const i of [0, 1]) {
      const matches = family.filter((t) => t.requires === story.id + ':' + i)
      assert.equal(matches.length, depth === 3 ? 0 : 1)
      if (matches.length) walk(matches[0], depth + 1)
    }
  }
  walk(roots[0], 1)
}
for (const field of ['title', 'text']) assert.equal(new Set(tales.map((t) => t[field])).size, tales.length)
assert.equal(new Set(tales.flatMap((t) => t.choices.map((c) => c.result))).size, tales.length * 2)
console.log(
  'Unconditional encounters by region',
  Array.from({ length: 14 }, (_, r) => tales.filter((t) => !t.requires && t.region === r).length),
)
console.log('Routes to each item before resolving any dependencies', appearance)
console.log('Maximum lengths', lengths)
console.log('Named characters', Object.keys(families))
