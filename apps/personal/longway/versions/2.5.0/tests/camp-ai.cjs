// Drive camp-ai with real road memories and parsing, but no model or network.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = ['tales', 'journey', 'traveler-tales', 'post', 'friends', 'roadside', 'camp-ai']
  .map((file) => fs.readFileSync(__dirname + '/../package/' + file + '.js', 'utf8'))
  .join('\n;\n')
const lines = ['The kettle whistles.', 'A robin answers.', 'Same song?', 'One note higher.']
const reply = lines.map((line, i) => (i % 2 ? 'B: ' : 'A: ') + line).join('\n')
const flush = () => new Promise((done) => setImmediate(done))

function gate() {
  let resolve, reject
  const wait = new Promise((yes, no) => {
    resolve = yes
    reject = no
  })
  return { wait, resolve, reject }
}

function fixture() {
  const calls = [],
    saves = [],
    phases = []
  const env = {
    now: 1700000000000,
    visible: true,
    methods: new Set(['ai.generateLocal', 'ai.generate']),
    language: 'Japanese',
    cancelled: 0,
  }
  const ctx = {
    Date: class extends Date {
      static now() {
        return env.now
      }
    },
  }
  ctx.window = ctx
  const { CampAI, Journey, Friends, Roadside } = vm.runInNewContext(
    source + ';({ CampAI, Journey, Friends, Roadside })',
    ctx,
  )
  const s = Journey.fresh(env.now)
  s.seed = 0
  s.camp = true
  s.fox = 'PrivateFox'
  s.entries.push({ type: 'letter', body: 'PrivateLetter' })
  Roadside.invite(s)
  Friends.share(s, 'tea')
  const ask = (method, prompt) => {
    const result = gate()
    calls.push({ method, prompt, ...result })
    return result.wait
  }
  const ai = {
    generateLocal: (prompt) => ask('local', prompt),
    generate: (prompt) => ask('configured', prompt),
    cancel: () => {
      env.cancelled++
      return env.release?.wait
    },
  }
  const create = () =>
    CampAI.create({
      host: { ai },
      supports: (method) => env.methods.has(method),
      available: () => env.visible,
      language: () => env.language,
      save: () => {
        saves.push({ camp: s.autoCamp, count: s.autoCount, mode: s.chatMode })
        return env.commit?.wait
      },
      status: (phase) => phases.push(phase),
    })
  const model = create()
  const tick = (dt = 0) => model.tick(s, dt, 'rumor')
  const nextCamp = () => {
    Roadside.invite(s)
    model.reset(s)
  }
  return { s, env, calls, saves, phases, model, tick, nextCamp, create }
}

async function admission() {
  const { s, env, calls, saves, model, tick, phases } = fixture()
  model.reset(s)
  tick(100)
  for (const setting of [{ camp: false }, { chatter: false }]) {
    model.select(s, 1)
    Object.assign(s, setting)
    tick(100)
    Object.assign(s, { camp: true, chatter: true })
  }
  env.visible = false
  tick(100)
  assert.equal(calls.length + saves.length, 0)
  env.visible = true
  env.commit = gate()
  tick()
  tick(500)
  assert(model.busy)
  assert.equal(calls.length, 0)
  assert.deepEqual(saves, [{ camp: s.camps, count: 1, mode: 1 }])
  env.commit.resolve()
  await flush()
  tick(50)
  assert.equal(calls.length, 1)
  const [request] = calls
  assert.equal(request.method, 'local')
  assert.match(request.prompt, /Japanese/)
  assert.match(request.prompt, /shared flower tea/)
  assert.match(request.prompt, /rumor/)
  assert.doesNotMatch(request.prompt, /PrivateFox|PrivateLetter/)
  assert(Buffer.byteLength(JSON.stringify({ prompt: request.prompt })) < 12288)
  request.resolve(reply)
  await flush()
  assert(!model.busy && model.pending)
  tick(500)
  assert.equal(calls.length, 1)
  const exchange = model.take()
  assert.deepEqual([...exchange.lines], lines)
  assert.equal(exchange.mode, 1)
  assert.equal(exchange.topic, 'rumor')
  assert.equal(model.take(), null)
  assert.equal(model.phase, '')
  assert(phases.includes('Preparing a conversation') && phases.includes('Coming up by the fire'))
  assert(!JSON.stringify(s).includes(lines[0]))
}

async function gateChecks() {
  for (const reason of ['cancel', 'hidden', 'muted', 'left', 'mode', 'save', 'party', 'camp']) {
    const { env, s, model, calls, tick } = fixture()
    model.select(s, 1)
    env.commit = gate()
    tick()
    if (reason === 'cancel') model.cancel()
    if (reason === 'hidden') env.visible = false
    if (reason === 'muted') s.chatter = false
    if (reason === 'left') s.camp = false
    if (reason === 'mode') s.chatMode = 2
    if (reason === 'party') s.guests.reverse()
    if (reason === 'camp') s.camps++
    if (reason === 'save') env.commit.reject(new Error('Lost save'))
    else env.commit.resolve()
    await flush()
    assert.equal(calls.length, 0, 'Unexpected admission after ' + reason)
    assert.equal(env.cancelled, 0, 'Never cancel a model before admission')
    assert(!model.busy && !model.pending)
  }
}

async function limits() {
  for (const [mode, budget] of [
    [1, 3],
    [2, 1],
  ]) {
    const { s, calls, model, tick, nextCamp, create } = fixture()
    model.select(s, mode)
    for (let i = 0; i < budget; i++) {
      tick(i ? 85 : 0)
      await flush()
      assert.equal(calls.length, i + 1)
      assert.equal(calls[i].method, mode === 1 ? 'local' : 'configured')
      calls[i].resolve(reply)
      await flush()
      assert.equal(model.take().mode, mode)
      tick(1)
      await flush()
      assert.equal(calls.length, i + 1, 'Respect the inter-conversation delay')
    }
    tick(900)
    const reopened = create()
    reopened.reset(s)
    reopened.tick(s, 900, 'home')
    await flush()
    assert.equal(calls.length, budget, 'Reload must not replenish the same camp')
    nextCamp()
    assert.equal(s.autoCount, 0)
    tick(0.2)
    assert(!model.busy)
    tick(1.1)
    await flush()
    assert.equal(calls.length, budget + 1)
    calls.at(-1).resolve(reply)
    await flush()
    assert.equal(model.take().mode, mode)
  }
}

async function cancellation() {
  const { env, s, model, tick, calls } = fixture()
  model.select(s, 1)
  tick()
  await flush()
  env.release = gate()
  env.visible = false
  tick()
  assert(!model.busy && !model.pending && model.stopping)
  model.cancel()
  assert.equal(env.cancelled, 1)
  env.visible = true
  model.select(s, 1)
  tick(100)
  await flush()
  assert.equal(calls.length, 1, 'New calls wait for copy-scoped cancellation')
  env.release.reject(new Error('Host already stopped'))
  await flush()
  tick()
  await flush()
  assert.equal(calls.length, 2)
  calls[0].resolve(reply)
  await flush()
  assert(model.busy && !model.pending, 'Late response must not overwrite a new request')
  calls[1].resolve(reply)
  await flush()
  assert(model.pending)
  model.cancel()
  assert.equal(model.take(), null)
  assert.equal(env.cancelled, 1, 'Pending dialogue has no live request to cancel')
}

async function staleReplies() {
  for (const reason of ['party', 'camp', 'hidden', 'muted', 'left', 'mode']) {
    const { s, env, model, tick, calls } = fixture()
    model.select(s, 1)
    tick()
    await flush()
    if (reason === 'party') s.guests.reverse()
    if (reason === 'camp') s.camps++
    if (reason === 'hidden') env.visible = false
    if (reason === 'muted') s.chatter = false
    if (reason === 'left') s.camp = false
    if (reason === 'mode') s.chatMode = 2
    calls[0].resolve(reply)
    await flush()
    assert.equal(model.take(), null, 'Stale result after ' + reason)
    assert(!model.busy)
  }
}

async function failures() {
  {
    const { s, env, model, tick, calls } = fixture()
    model.select(s, 1)
    tick()
    await flush()
    tick(74)
    assert(model.busy)
    tick(1)
    assert.equal(env.cancelled, 1)
    calls[0].resolve(reply)
    await flush()
    tick(900)
    assert.equal(model.phase, 'Model resting')
    assert.equal(model.take(), null)
    assert.equal(calls.length, 1)
  }
  for (const reason of ['unsupported', 'rejected', 'malformed']) {
    const { s, env, model, tick, calls, nextCamp } = fixture()
    if (reason === 'unsupported') env.methods.delete('ai.generateLocal')
    model.select(s, 1)
    tick()
    await flush()
    if (reason === 'rejected') calls[0].reject(new Error('Model unavailable'))
    if (reason === 'malformed') calls[0].resolve('<script>\nB\nC\nD')
    await flush()
    const count = reason === 'unsupported' ? 0 : 1
    assert.equal(model.phase, 'Model resting')
    assert.equal(model.take(), null)
    tick(900)
    env.methods.add('ai.generateLocal')
    nextCamp()
    tick(900)
    await flush()
    assert.equal(calls.length, count, 'No rapid retries after ' + reason)
    env.now += 91000
    tick(2)
    await flush()
    assert.equal(calls.length, count + 1)
    assert(
      calls.every((call) => call.method === 'local'),
      'No automatic cloud fallback',
    )
    calls.at(-1).resolve(reply)
    await flush()
  }
  const { s, calls, saves, model, nextCamp, tick } = fixture()
  model.select(s, 2)
  tick()
  await flush()
  calls[0].reject(new Error('Model request declined'))
  await flush()
  assert.equal(model.phase, 'Review stopped')
  assert.equal(s.chatMode, 0)
  assert.equal(saves.at(-1).mode, 0)
  nextCamp()
  tick(900)
  await flush()
  assert.equal(calls.length, 1, 'Do not ask for approval again after a denial')
}

;(async () => {
  await admission()
  await limits()
  await cancellation()
  await staleReplies()
  await failures()
  await gateChecks()
  console.log(
    'Camp AI admission, memory privacy, budgets, cancellation, stale results and offline fallback passed.',
  )
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
