const assert = require('node:assert/strict')
const speakers = []
global.window = {}
global.Audio = class {
  constructor(file) {
    this.file = file
    this.paused = true
    speakers.push(this)
  }
  play() {
    this.paused = false
    return Promise.resolve()
  }
  pause() {
    this.paused = true
  }
}
require('../package/sound.js')
const music = window.trailSound
const state = { current: 0, score: 0, camp: false, volume: 72 }
const climate = { night: 0 }
const tick = (n = 1) => {
  for (let i = 0; i < n; i++) music.tick(state, climate, 0, 0.1)
}
const active = () => speakers.filter((s) => !s.paused)
const step = () => new Promise((resolve) => setImmediate(resolve))
;(async () => {
  tick()
  assert.equal(speakers.length, 0)
  await Promise.all([music.toggle('music'), music.toggle('music')])
  tick(13)
  assert.equal(music.current, 1)
  assert.equal(active().length, 1)
  assert.equal(active()[0].volume, 0.72)
  music.duck(true)
  tick(10)
  assert(active()[0].volume < 0.16)
  music.duck(false)
  tick(40)
  assert(Math.abs(active()[0].volume - 0.72) < 0.002)
  for (const [region, camp, dark, target] of [
    [2, false, 0, 2],
    [9, false, 1, 4],
    [8, false, 0, 3],
    [8, true, 0, 4],
    [1, false, 0, 1],
    [10, false, 0, 5],
    [11, false, 1, 6],
    [12, false, 0, 7],
    [13, false, 1, 8],
    [13, true, 1, 4],
  ]) {
    state.current = region
    state.camp = camp
    climate.night = dark
    tick()
    await step()
    tick(16)
    assert.equal(music.current, target)
    assert.equal(active().length, 2)
    assert(Math.abs(Math.hypot(...active().map((v) => v.volume)) - 0.72) < 0.001)
    tick(22)
    assert.equal(active().length, 1)
  }
  for (const next of [6, 8, 3, 4]) {
    Object.assign(active()[0], { duration: 84, currentTime: 80.6 })
    tick()
    await step()
    assert.equal(music.current, next)
    tick(36)
    assert.equal(active().length, 1)
  }
  state.score = 7
  tick()
  await step()
  tick(3)
  state.score = 3
  tick()
  await step()
  assert(active().some((v) => v.volume > 0.65))
  tick(3)
  music.hide(true)
  assert(!active().length)
  music.hide(false)
  tick(45)
  assert.equal(active().length, 1)
  assert.equal(music.current, 3)
  state.camp = true
  tick(5)
  assert.equal(music.current, 3)
  Object.assign(active()[0], { duration: 96, currentTime: 95.6 })
  tick(40)
  assert.equal(active().length, 1)
  assert.equal(music.current, 3)
  state.volume = 15
  music.volume()
  assert.equal(active()[0].volume, 0.15)
  await music.toggle('music')
  assert(!active().length)
  console.log(
    'Silence until enabled, day, water, mountain, camp, crossfading, manual track, volume, hide and resume passed.',
  )
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
