// Exercise scene construction and streaming with the packaged Three.js.
// A browser check is still needed for shader compilation and actual draws.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
let scene
class Renderer {
  shadowMap = {}
  setSize() {}
  setPixelRatio() {}
  render(next) {
    scene = next
    scene.updateMatrixWorld()
    this.shadowMap.needsUpdate = false
  }
}
const ctx = vm.createContext({
  Renderer,
  AbortController,
  TextEncoder,
  TextDecoder,
  performance,
  devicePixelRatio: 1,
})
const run = (s) => vm.runInContext(s, ctx)
run('globalThis.window = globalThis')
for (const name of [
  'three',
  'journey',
  'terrain',
  'traveler',
  'duets',
  'horizon',
  'visitors',
  'caravan',
  'roadside',
  'world',
]) {
  run(fs.readFileSync(path.join(__dirname, '../package', name + '.js'), 'utf8'))
}
run('THREE = {...THREE, WebGLRenderer: Renderer}')
const world = run('makeWorld({clientWidth: 1060, clientHeight: 640})')
const s = run('Journey.fresh(0)')
function frame(r, m, options = {}) {
  Object.assign(s, {
    current: r,
    trail: [r, r],
    next: r,
    leg: Math.floor(m / 300),
    meters: m,
    seed: 634,
    weather: 'Clear',
    light: 'Day',
    camp: false,
    motion: false,
    budget: false,
    ...options,
  })
  const prior = JSON.stringify(s)
  const result = world.render(s, 0.1, 1.4, false, true)
  assert.equal(JSON.stringify(s), prior)
  assert(Number.isFinite(result.fox.x))
  return result
}
const stretches = () => scene.children.filter((g) => g.userData.signature != null)
const waters = () => stretches().flatMap((g) => g.children.filter((c) => c.material.isMeshPhongMaterial))
frame(4, 1282)
const birds = scene.getObjectByName('Herons')
const weather = scene.children.find((c) => c.material?.uniforms?.fall)
assert(birds.visible && birds.children.length === 2)
assert.equal(weather.geometry.instanceCount, 120)
const water = waters()[0].material
assert(waters().length > 3 && waters().every((w) => w.material === water))
for (const opt of [
  { light: 'Night' },
  { weather: 'Showers' },
  { motion: true },
  { camp: true },
  { budget: true },
]) {
  frame(4, 1282, opt)
  assert.equal(birds.visible, false)
}
assert.equal(stretches().length, 12)
const retired = stretches().flatMap((g) => g.children)
let releases = 0
for (const mesh of retired) mesh.geometry.addEventListener('dispose', () => releases++)
frame(3, 955)
assert.equal(releases, retired.length)
assert.equal(stretches().length, 16)
assert(weather.material.uniforms.leaves.value > 0)
frame(3, 955, { motion: true })
assert.equal(weather.material.uniforms.leaves.value, 0)
const phase = weather.material.uniforms.phase.value
frame(7, 2155, { motion: true })
assert.equal(weather.material.uniforms.phase.value, phase)
frame(6, 1870)
assert.equal(weather.geometry.instanceCount, 460)
frame(6, 1870, { budget: true })
assert.equal(weather.geometry.instanceCount, 253)
frame(2, 682, { weather: 'Showers' })
assert.equal(weather.geometry.instanceCount, 400)
for (const r of [2, 4, 8, 9]) {
  const far = 30_000_000 + 300 * r
  frame(r, far + (r === 8 ? 152 : 82))
  assert(birds.visible)
  assert.equal(stretches().length, 16)
  assert(waters().length && waters().every((w) => w.material === water))
  assert(Math.abs(birds.children[0].position.z + s.meters) < 10)
  assert(weather.material.uniforms.road.value < 20)
  frame(r, far + 196)
  assert.equal(birds.visible, false)
}
// These routes had identical cache signatures when the key used one
// decimal digit per region. A change of destination must retire old scenery.
frame(1, 582, { next: 10 })
const destinations = run('Journey.regions.length')
const boundary = stretches().filter((g) => g.userData.signature === destinations + 10)
assert(boundary.length)
frame(2, 582, { next: 0 })
assert(boundary.every((g) => !stretches().includes(g)))
const drift = weather.material.uniforms
frame(10, 3022)
assert(drift.blossom.value && drift.leaves.value)
const petalCount = weather.geometry.instanceCount
frame(10, 3022, { budget: true })
assert(weather.geometry.instanceCount < petalCount)
frame(10, 3022, { motion: true })
assert.equal(drift.leaves.value, 0)
frame(11, 3357, { light: 'Night' })
assert.equal(drift.spores.value, 1)
for (const options of [{ motion: true }, { weather: 'Showers' }]) {
  frame(11, 3357, options)
  assert.equal(drift.spores.value, 0)
}
const fleet = scene.getObjectByName('Sunwheel balloons')
assert(!fleet.visible)
frame(11, 3572, { next: 12 })
assert(fleet.visible)
const lead = fleet.children[0]
const partial = lead.scale.x
frame(12, 3608)
assert(lead.visible && lead.scale.x > partial)
assert.equal(new Set(fleet.children.map((m) => m.geometry)).size, 4)
const height = lead.position.y
const count = fleet.children.filter((m) => m.visible).length
frame(12, 3632, { motion: true })
assert(lead.position.y > height)
const position = lead.position.clone()
frame(12, 3632, { motion: true, budget: true })
assert(lead.position.equals(position))
assert(fleet.children.filter((m) => m.visible).length < count)
const sky = scene.getObjectByName('Beyond the trail')
const stars = sky.children.find((m) => m.isPoints)
const { uStarfall, uMeteor } = stars.material.uniforms
const ordinary = stars.geometry.drawRange.count
const flowers = Array(destinations).fill(1)
frame(13, 3990, { light: 'Night', flowers })
assert(!fleet.visible)
assert.equal(uStarfall.value, 1)
const full = stars.geometry.drawRange.count
assert(full > ordinary)
assert.equal(scene.getObjectByName('Trail blossoms').count, flowers.length)
const nextMeteor = 14.7 - (stars.material.uniforms.uTime.value % 14.7)
world.render(s, nextMeteor, 0, false, true)
assert(uMeteor.value.w > 0.9)
frame(13, 3990, { light: 'Night', budget: true })
assert(stars.geometry.drawRange.count < full)
assert.equal(uMeteor.value.w, 0)
frame(13, 3990, { light: 'Night', motion: true })
assert.equal(uMeteor.value.w, 0)
frame(13, 3990, { light: 'Night', weather: 'Showers' })
assert.equal(stars.geometry.drawRange.count, ordinary)
assert.equal(uStarfall.value, 0)
frame(12, 30_003_608)
assert.equal(lead, fleet.children[0])
assert(Math.abs(lead.position.z + s.meters) < 50)
const auto = run('Journey.fresh(0)')
for (const [region, leg, dark] of [
  [11, 2, true],
  [10, 4, false],
  [12, 8, false],
  [13, 10, true],
]) {
  assert.equal(run('Journey').region(auto, leg), region)
  const climate = frame(region, leg * 300 + 150, { light: 'Cycle', weather: 'Cycle' })
  assert.equal(climate.night > 0.55, dark)
}
console.log('Verified crossings, new skies, charms, motion, power, streaming and weather after 30,000 km.')
// A growing scarf only changes color data. It must not create objects or
// replace geometry in the animation loop, and removing it restores all panels.
{
  const person = run('makeTraveler()')
  const attributes = []
  person.root.traverse((o) => {
    if (o.geometry?.attributes.color) attributes.push(o.geometry.attributes.color)
  })
  const colors = () => attributes.map((a) => Buffer.from(a.array.buffer).toString('base64'))
  person.animate({ time: 1 })
  const original = colors()
  for (let id = 0; id < 4; id++) {
    const stamps = []
    for (let r = 0; r < 14; r++) {
      stamps.push({ r, order: r })
      person.animate({ time: 1, scarfId: id, stamps })
      const version = attributes.map((a) => a.version)
      person.animate({ time: 2, scarfId: id, stamps })
      assert.deepEqual(
        attributes.map((a) => a.version),
        version,
      )
    }
    assert.notDeepEqual(colors(), original)
    person.animate({ time: 1 })
    assert.deepEqual(colors(), original)
  }
}
console.log('Scarf colors update across 56 visits, reuse the same geometry and restore the original cloth.')
