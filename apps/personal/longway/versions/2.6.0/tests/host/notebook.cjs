// Private local model double and a synthetic 2.5 save. No real provider, microphone or photos.
const { chromium } = require('playwright')
const path = require('node:path'),
  assert = require('node:assert/strict')
const url = require('node:url').pathToFileURL(path.resolve(__dirname, '../../../Longway.html')).href
;(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await browser.newPage({
      viewport: { width: 1060, height: 760 },
      locale: 'zh-CN',
      reducedMotion: 'reduce',
    })
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.name)
      console.log('Page error', e.name, e.message.slice(0, 85))
    })
    p.setDefaultTimeout(14000)
    const act = (a) =>
      p
        .locator('[data-act="' + a + '"]')
        .last()
        .click()
    const tap = (v = '', k = '', i = 0) => act('duet:' + i + ':' + v + ':' + k)
    const ready = () => p.waitForSelector('#place strong')
    const read = () => p.evaluate(() => JSON.parse(JSON.parse(localStorage.getItem('synthetic')).body))
    const restart = async (s) => {
      await p.evaluate(
        (s) => localStorage.setItem('synthetic', JSON.stringify({ body: JSON.stringify(s), revision: 7 })),
        s,
      )
      await p.reload()
      await ready()
    }
    const shot = async (name) => {
      await p.waitForTimeout(280)
      const issues = await p
        .locator('.paper')
        .evaluate((e) => [
          e.scrollWidth - e.clientWidth,
          /\bundefined\b|NaN|\[object Object\]/.test(e.textContent),
        ])
      assert(issues[0] <= 1 && !issues[1], name + JSON.stringify(issues))
      if (process.env.QA)
        await p.screenshot({ path: path.join(process.env.QA, 'pair-' + name + '.jpg'), quality: 89 })
      console.log('Passed', name)
    }
    await p.goto(url)
    await ready()
    const original = await p.evaluate(() => {
      const s = Journey.fresh(Date.now())
      Object.assign(s, {
        seed: 12,
        lang: 'zh',
        motion: true,
        pace: 0,
        camp: true,
        meters: 299.7,
        light: 'Sunset',
      })
      Roadside.invite(s)
      s.invited = null
      return s
    })
    await p.addInitScript(() => {
      const get = (k) => JSON.parse(localStorage.getItem(k || 'synthetic') || 'null')
      const put = (k, v) => localStorage.setItem(k, JSON.stringify(v))
      window.mock = { prompts: [], remote: 0, stops: 0, voiced: [], pictures: [] }
      const log = window.mock
      window.cove = {
        ready: Promise.resolve(),
        supports: (v) =>
          [
            'ai.generate',
            'ai.generateLocal',
            'images.generate',
            'speech.transcribe',
            'media.export',
            'speech.read',
            'media.put',
            'media.get',
          ].includes(v),
        ui: { getContext: () => ({ modelRoles: ['ivo'], speechNarrationAvailable: true }) },
        speech: {
          async read(a) {
            log.voiced.push(a)
            return { accepted: true }
          },
          async transcribe() {
            return { text: 'Blackberries in October.' }
          },
        },
        ai: {
          async generate() {
            log.remote++
            throw Error('Unexpected remote request')
          },
          generateLocal(q) {
            log.prompts.push(q)
            return new Promise((r) => (log.finish = r))
          },
          async cancel() {
            log.stops++
          },
        },
        images: {
          async generate({ prompt }) {
            log.pictures.push(prompt)
            const a = document.createElement('canvas')
            a.height = a.width = 64
            a.getContext('2d').fillRect(0, 0, 64, 64)
            return { dataUrl: a.toDataURL('image/png') }
          },
        },
        media: {
          async export(o) {
            log.export = o.dataUrl.startsWith('data:image/jpeg')
          },
          async put() {
            return { id: 'synthetic-art' }
          },
        },
        sql: {
          migrate() {},
          query(q, p) {
            return p ? p.slice(0, -1).map((id) => get('row' + id)) : [get()]
          },
          execute(q, [body, rev]) {
            if (get().revision !== rev) throw Error('stale')
            put('synthetic', { body, revision: rev + 1 })
            return { changes: 1 }
          },
          transaction([main, ...changes]) {
            const [body, revision, rev] = main.params
            if (get().revision !== rev) throw Error('stale')
            put('synthetic', { body, revision })
            for (const step of changes) {
              const [id, body] = step.params
              if (body) put('row' + id, { id, body })
              else localStorage.removeItem('row' + id)
            }
          },
        },
      }
    })
    await restart(original)
    await act('circle')
    await shot('fire')
    await tap()
    await shot('leaf')
    await tap('choose', 0)
    await shot('folded')
    await tap('talk')
    await tap('dictate')
    const input = p.locator('#duetInput')
    await input.waitFor()
    assert.equal(await input.inputValue(), 'Blackberries in October.')
    assert.equal(await p.evaluate(() => mock.prompts.length), 0)
    await tap('send')
    await p.waitForFunction(() => mock.prompts.length === 1)
    await p.evaluate(() => mock.finish('My map has a purple mark where we picked those berries.'))
    await p.waitForSelector('[data-act="duet:0:keep:"]')
    await shot('reply')
    await tap('keep')
    await tap('pin', 1)
    await shot('saved')
    assert.equal((await read()).whisperMask, 1)
    assert(!JSON.stringify(await read()).includes('Blackberries'))
    await tap('say', 1)
    assert.equal(await p.evaluate(() => mock.voiced.at(-1).role), 'ivo')
    await input.fill('Which berries?')
    await tap('send')
    await p.waitForFunction(() => mock.prompts.length === 2)
    assert((await p.evaluate(() => mock.prompts.at(-1))).includes('Blackberries'))
    await act('close')
    await p.evaluate(() => mock.finish('This late result must never be stored.'))
    assert.equal(await p.evaluate(() => mock.stops), 1)
    await act('circle')
    await tap('', '', 1)
    await tap('talk', '', 1)
    assert.equal(await input.inputValue(), '')
    await input.fill('Hello')
    await tap('send', '', 1)
    await p.waitForFunction(() => mock.prompts.length === 3)
    assert(!(await p.evaluate(() => mock.prompts.at(-1))).includes('Blackberries'))
    await p.evaluate(() => mock.finish('<script>bad</script>'))
    await p.waitForSelector('.duetError')
    assert.equal(await input.inputValue(), 'Hello')
    assert.equal(await p.evaluate(() => mock.remote), 0)
    await act('close')
    await act('circle')
    await tap()
    await tap('walks')
    await shot('atlas')
    await tap('place', 13)
    await tap('plan', 13)
    assert((await read()).outing.to === 13)
    await act('camp')
    await p.waitForFunction(
      () => JSON.parse(JSON.parse(localStorage.getItem('synthetic')).body).company?.outing,
    )
    await act('play')
    const met = await read()
    assert.equal(met.company.id, 0)
    assert.equal(met.duets[0].stamps[0].r, 13)
    assert(!met.outing)
    await p.setViewportSize({ width: 390, height: 844 })
    met.days++
    const reunion = structuredClone(met)
    reunion.camp = true
    reunion.visits[0]++
    await restart(reunion)
    await p.waitForSelector('#talk:not([hidden])')
    assert(!(await p.locator('#talk').innerText()).includes('Blackberries'))
    assert.equal(await p.locator('#talk').getAttribute('data-act'), 'duet:0:talk:1')
    await p.locator('#talk').click()
    await shot('reunion')
    assert((await p.locator('.duet > blockquote').innerText()).includes('Blackberries'))
    await act('close')
    await restart(met)
    await act('book')
    await tap()
    await tap('unfold')
    await shot('note')
    assert((await p.locator('.duetLeaf [data-act="duet:0::"]').count()) === 1)
    await tap()
    await shot('next')
    await tap('walks')
    await tap('wear')
    assert.equal((await read()).scarfId, 0)
    await shot('scarf')
    await tap('place', 13)
    await shot('walk')
    await tap('draw', 13)
    await p.waitForSelector('img.card')
    await shot('print')
    assert(!(await p.evaluate(() => mock.pictures[0])).includes('Blackberries'))
    await tap('export', 13)
    assert(await p.evaluate(() => mock.export))
    await tap('album', 13)
    assert.equal((await read()).photos[0].id, 'synthetic-art')
    await tap('talk')
    assert((await p.locator('.paper').textContent()).includes('Blackberries'))
    await tap('forget', 1)
    await tap('erase', 1)
    assert(!(await p.evaluate(() => localStorage.getItem('row2'))))
    assert.equal((await read()).whisperMask, 0)
    assert.equal((await read()).scarfId, 0)
    for (const lang of ['en', 'ja', 'zh']) {
      await p.setViewportSize({ width: 320, height: 582 })
      await restart({ ...original, lang })
      await act('circle')
      await tap()
      await shot(lang + '-narrow')
      await tap('walks')
      await shot(lang + '-atlas')
      await tap('talk')
      await input.fill('a'.repeat(280))
      await shot(lang + '-talk')
    }
    assert.deepEqual(errors, [])
    console.log(
      'Notebook, private prompts, cancellation, listening, dictation, meetup, print, album and erasure passed',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e.stack?.slice(0, 560))
  process.exitCode = 1
})
