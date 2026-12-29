// Rebuild entire dry routes with real Three geometry, without a GPU.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ctx = vm.createContext({ AbortController, TextEncoder, TextDecoder, performance })
for (const name of ['three', 'journey', 'terrain']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../package', name + '.js'), 'utf8'), ctx)
}
const { Journey, Terrain } = vm.runInContext('({ Journey, Terrain })', ctx)
assert.equal(Terrain.colors.length, Journey.regions.length)
function walk(current, budget) {
  const leg = 100000 + current
  const s = { leg, seed: 634, current, next: current, trail: [current, current] }
  let triangles = 0
  for (let k = Math.floor((leg * Journey.span) / 16); k < ((leg + 1) * Journey.span) / 16; k++) {
    const tile = Terrain.stretch(s, k, false, budget)
    assert(tile.children.length >= 2 && tile.children.length <= 3)
    for (const mesh of tile.children) {
      const p = mesh.geometry.attributes.position.array
      assert.equal(p.length % 9, 0)
      triangles += p.length / 9
      assert(!mesh.material.isMeshPhongMaterial)
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i],
          y = p[i + 1],
          m = -mesh.position.z - p[i + 2]
        assert(Number.isFinite(x + y + m))
        if (!mesh.castShadow && mesh.material !== Terrain.lampMat) continue
        const h = y - Terrain.y(m)
        if (h > 0.08 && h < 2.1) {
          assert(Math.abs(x - Terrain.x(m)) > 1.6, 'Scenery intrudes into the walking lane')
        }
      }
      mesh.geometry.dispose()
    }
  }
  return triangles
}
for (const id of [10, 11, 12, 13]) {
  assert(!Terrain.waterRegion(id))
  const standard = walk(id, false)
  assert(walk(id, true) < standard)
  // An unchanged tile must reconstruct the same objects after leaving view.
  const state = { leg: id, seed: 379, current: id, next: 9, trail: [9, id] }
  const k = Math.floor((id * Journey.span + 65) / 16)
  const tile = () =>
    Terrain.stretch(state, k, false).children.map((c) => c.geometry.attributes.position.array)
  const initial = tile()
  for (const edge of [id, id + 1]) {
    for (const detail of [false, true]) {
      const crossing = Terrain.stretch(state, Math.floor((edge * Journey.span) / 16), detail)
      for (const mesh of crossing.children)
        assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
    }
  }
  assert.deepEqual(tile(), initial)
}
console.log(
  'Verified dry routes, clear walking lanes, budget meshes, island crossings and tile regeneration.',
)
