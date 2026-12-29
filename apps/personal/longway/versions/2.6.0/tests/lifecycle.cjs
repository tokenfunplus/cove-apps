// Exercise the original startup, visibility and checkpoint handlers against a tiny host.
const fs = require('fs'),
  vm = require('vm'),
  assert = require('node:assert/strict')
const src = (file) => fs.readFileSync(__dirname + '/../package/' + file + '.js', 'utf8')
const program = [
  'tales',
  'journey',
  'store',
  'badges',
  'languages',
  'traveler-tales',
  'post',
  'friends',
  'friend-lines',
  'camp-ai',
  'roadside',
  'fireside',
  'correspondence',
  'errands',
  'voices',
  'mementos',
  'promises',
  'duets',
  'notebook',
  'app',
]
  .map(src)
  .join('\n;\n')
const minute = 60000,
  hour = 60 * minute,
  day = 24 * hour
function lab(when = +new Date(2026, 11, 5, 23, 59, 0)) {
  const state = { db: null, now: when, bytesWritten: 0, context: {}, prompts: [] }
  const host = {
    ready: Promise.resolve(),
    ui: { getContext: () => state.context },
    supports: (name) => name === 'ai.generateLocal',
    ai: {
      async generateLocal(prompt) {
        state.prompts.push(prompt)
        return state.dialogue
      },
      async cancel() {
        state.cancelled = true
      },
    },
    sql: {
      migrate() {},
      query() {
        return state.db ? [{ ...state.db }] : []
      },
      async execute(sql, [body, rev]) {
        if (rev !== state.db?.revision) return { changes: 0 }
        state.db = { body, revision: (rev || 0) + 1 }
        state.bytesWritten += Buffer.byteLength(body)
        return { changes: 1 }
      },
    },
  }
  const flush = () => new Promise((resolve) => setImmediate(resolve))
  async function open() {
    const handlers = {},
      nodes = {}
    const base = state.now
    class FakeDate extends Date {
      static now() {
        return state.now
      }
    }
    let frame
    const bind = (name, fn) => (handlers[name] = fn)
    function $(id) {
      return (nodes[id] ||= {
        id,
        dataset: {},
        style: { setProperty() {} },
        textContent: '',
        hidden: false,
        open: false,
        showModal() {
          this.open = true
        },
        close() {
          this.open = false
        },
        focus() {},
        setAttribute() {},
        append() {},
        replaceChildren() {},
        addEventListener: bind,
        querySelector: $,
      })
    }
    const document = {
      getElementById: $,
      querySelector: $,
      fonts: { ready: Promise.resolve() },
      body: $('body'),
      addEventListener: bind,
    }
    const api = {
      document,
      TextEncoder,
      cove: host,
      Date: FakeDate,
      requestAnimationFrame: (f) => (frame = f),
      addEventListener: bind,
      performance: { now: () => state.now - base },
      matchMedia: () => ({ matches: false }),
      setTimeout() {},
      clearTimeout() {},
      icon: () => '',
      makeWorld: () => ({
        render(s) {
          state.live = s
          return { weather: 0, night: 0 }
        },
      }),
      trailSound: { tick() {}, hide() {} },
      findArt: () => '',
    }
    api.window = api
    await vm.runInNewContext(program, api)
    await flush()
    assert(frame, 'Boot failure: ' + $('opening').innerHTML)
    return {
      nodes,
      async act(action) {
        const button = { dataset: { act: action } }
        await handlers.click({ target: { closest: () => button } })
        await flush()
      },
      async tick(n, dt = 100) {
        for (let i = 0; i < n; i++) {
          state.now += dt
          frame(state.now - base)
        }
        await flush()
      },
      async visibility(hidden) {
        document.hidden = hidden
        handlers.visibilitychange()
        await flush()
      },
      async unload() {
        handlers.pagehide()
        await flush()
      },
    }
  }
  return { state, open, saved: () => JSON.parse(state.db.body) }
}
;(async () => {
  const stops = lab()
  const controls = await stops.open()
  await controls.act('layovers:1')
  await controls.act('close')
  for (let t = 0; t < 18 && !stops.state.live.camp; t++) await controls.tick(50, 200)
  assert(stops.state.live.resting && stops.state.live.camp)
  const here = stops.state.live.meters
  await controls.act('circle')
  await controls.tick(320, 200)
  assert.equal(stops.state.live.meters, here)
  assert.equal(stops.state.prompts.length, 0)
  stops.state.dialogue = 'A: A secret.\nB: For me?\nA: For us.\nB: Good.'
  await controls.act('local')
  assert.equal(stops.state.prompts.length, 1)
  assert.equal(stops.saved().chatMode, 1)
  assert.equal(stops.saved().autoCount, 1)
  await controls.act('circle')
  await controls.act('local')
  assert.equal(stops.state.prompts.length, 1, 'Picking the active mode does not reset its budget')
  // A response waits until the two speakers finish their current exchange.
  for (let n = 0; n < 35 && !controls.nodes.talk.innerHTML.includes('Local AI'); n++)
    await controls.tick(5, 200)
  assert.match(controls.nodes.talk.innerHTML, /Local AI/)
  await controls.tick(28, 200)
  const guest = stops.state.live.guests[0]
  assert(stops.saved().friends[guest].events.some((e) => e.kind === 'topic'))
  assert(!stops.state.db.body.includes('A secret.'))
  await controls.tick(350, 200)
  assert(!stops.state.live.resting && !stops.state.live.camp)
  assert(stops.state.live.meters > here)
  assert(stops.state.live.company)
  stops.state.dialogue = 'Bad format'
  await controls.act('camp')
  await controls.tick(15, 200)
  assert.equal(stops.state.prompts.length, 2, 'Next camp chats without another click')
  await controls.act('circle')
  assert.match(controls.nodes.sheet.innerHTML, /Model resting/)
  stops.state.dialogue = new Promise((resolve) => (stops.state.complete = resolve))
  await controls.act('local')
  await controls.act('circle')
  await controls.act('stories')
  assert(stops.state.cancelled)
  stops.state.complete('A secret.\\nFor me?\\nFor us.\\nGood.')
  await controls.tick(420, 200)
  assert.equal(stops.saved().chatMode, 0)
  assert(!controls.nodes.talk.innerHTML.includes('A secret.'))
  assert.equal(stops.state.prompts.length, 3)
  console.log(
    'Auto camp, conversation queue, auto departure, next-camp request, invalid reply and cancellation passed.',
  )
  let t = lab(),
    view = await t.open()
  await view.tick(1200)
  assert.equal(t.saved().days, 2)
  console.log('midnight', new Date(t.state.now).toISOString(), t.saved().days)
  await view.act('camp')
  await view.tick(1000, 200)
  const stage = t.saved()
  const revision = t.state.db.revision
  await view.tick(18000, 200)
  assert.equal(t.state.db.revision, revision)
  console.log(
    'writes during 1h of camp',
    t.state.db.revision - revision,
    'meters',
    t.saved().meters - stage.meters,
  )
  for (const mode of ['walk', 'book', 'camera', 'camp', 'play', 'away:0']) {
    for (const unload of ['reopen', 'tab', 'close-tab']) {
      t = lab()
      view = await t.open()
      if (mode !== 'walk') await view.act(mode)
      await view.tick(10, 100)
      await view.visibility(true)
      t.state.now += hour
      if (unload === 'tab') {
        await view.visibility(false)
        if (mode === 'camera') await view.act('cancel')
        else if (mode === 'book' || mode === 'away:0') await view.act('close')
        await view.tick(100, 100)
      } else {
        if (unload === 'close-tab') await view.unload()
        view = await t.open()
      }
      assert.equal(t.saved().days, 2)
      assert.equal(t.saved().meters >= 270, ['walk', 'camera', 'book'].includes(mode))
      console.log(mode, unload, 'm=', +t.saved().meters.toFixed(1), 'days=', t.saved().days)
    }
  }
  t = lab()
  view = await t.open()
  await view.tick(150)
  await view.act('book')
  await view.act('write')
  const draft = view.nodes.draft
  draft.value = 'Example letter'
  draft.oninput()
  t.state.context = { phone: true, connected: false, phoneCanEdit: true }
  await view.act('keep')
  console.log(
    'disconnected',
    t.state.live.entries.length,
    'saved',
    t.saved().entries.length,
    'notice',
    view.nodes.status?.textContent || 'no warning',
  )
  t.state.context.connected = true
  await view.tick(100)
  assert.equal(t.saved().entries.length, 0)
  console.log(
    'reconnected',
    t.state.live.entries.length,
    'saved',
    t.saved().entries.length,
    'notice',
    view.nodes.status?.textContent || 'no warning',
  )
})()
