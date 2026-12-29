const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const setup = vm.runInNewContext(
  fs.readFileSync(__dirname + '/../package/voices.js', 'utf8') + ';trailVoices',
)
const ctx = {
  speechPlayback: 'idle',
  speechAutoplay: false,
  modelRoles: ['ivo', 'otto'],
  speechNarrationAvailable: true,
  speechRoles: [{ id: 'ivo', languages: ['en', 'zh'] }],
}
const calls = [],
  mix = [],
  warnings = []
const api = new Set(['speech.speak', 'speech.read', 'speech.setAutoplay'])
let hidden = false,
  allow = false,
  delayed
const host = {
  speech: {
    read: async (data) => {
      calls.push({ method: 'read', ...data })
      return { accepted: true }
    },
    speak: async (data) => {
      calls.push({ method: 'speak', ...data })
      return { started: true }
    },
    setAutoplay: async ({ enabled }) => ({ enabled: (ctx.speechAutoplay = enabled && allow) }),
    stop: async () => {
      calls.push({ method: 'stop' })
      ctx.speechPlayback = 'idle'
    },
  },
}
const v = setup({
  host,
  context: () => ctx,
  supports: (m) => api.has(m),
  sound: { duck: (n) => mix.push(n) },
  allowed: () => !hidden,
  toast: (m) => warnings.push(m),
})
;(async () => {
  await v.read(0, 'en', 'Quiet first', true)
  assert.equal(calls.length, 0)
  await v.choose(true)
  assert(!v.automatic())
  allow = true
  await v.choose(true)
  assert(v.automatic())
  await v.read(0, 'zh', 'First turn', true)
  assert.equal(calls[0].method, 'read')
  assert.equal(calls[0].role, 'ivo')
  assert(calls[0].autoplay)
  ctx.speechPlayback = 'preparing'
  v.update(ctx)
  await v.read(1, 'en', 'Overlap', true)
  assert.equal(calls.length, 1)
  ctx.speechPlayback = 'playing'
  v.update(ctx)
  assert(v.busy())
  ctx.speechPlayback = 'idle'
  v.update(ctx)
  assert.deepEqual(mix, [false, true, false])
  await v.read(0, 'ja', 'Use compatible device speech')
  assert.equal(calls[1].method, 'speak')
  assert.equal(calls[1].language, 'ja-JP')
  assert.equal(calls[1].autoplay, undefined)
  assert.equal(v.role(1), undefined)
  assert.equal(v.role(2), 'otto')
  hidden = true
  await v.read(2, 'en', 'Invisible', true)
  assert.equal(calls.length, 2)
  hidden = false
  host.speech.read = () =>
    new Promise((r) => {
      delayed = r
    })
  const promise = v.read(2, 'en', 'Wait', true)
  assert(v.busy())
  await v.choose(false)
  delayed({ accepted: true })
  await promise
  assert.equal(calls[2].method, 'stop')
  assert(!v.busy())
  assert(!v.automatic())
  await v.choose(true)
  let attempts = 0
  host.speech.read = async () => {
    attempts++
    throw Error('Unavailable')
  }
  await v.read(0, 'en', 'Unavailable', true)
  await v.read(0, 'en', 'Do not retry until next camp', true)
  assert.equal(attempts, 1)
  assert.equal(warnings.length, 1)
  v.reset()
  api.delete('speech.setAutoplay')
  await v.read(0, 'en', 'Do not autoplay without support', true)
  assert.equal(attempts, 1)
  assert.equal(calls.length, 3)
  console.log(
    'Speech role, language, approval, interruption, no overlap, ducking and unavailable voice checks passed.',
  )
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
