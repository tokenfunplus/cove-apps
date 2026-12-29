// A scripted Cove model double, isolated browser profile and synthetic mail.
const { chromium } = require('playwright')
const path = require('node:path'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  const url = 'file://' + path.resolve(__dirname, '../../../Longway.html')
  const errors = []
  try {
    const page = await b.newPage({ locale: 'zh-CN', viewport: { width: 1220, height: 768 } })
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.name)
    })
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 110))
    })
    page.setDefaultTimeout(22000)
    const act = async (code) =>
      page
        .locator('[data-act="' + code + '"]')
        .last()
        .click()
    const shot = async (name) => {
      await page.waitForTimeout(330)
      if (
        (await page.locator('dialog[open]').count()) &&
        (await page.locator('.paper').evaluate((d) => d.scrollWidth - d.clientWidth > 1))
      )
        errors.push('Overflow ' + name)
    }
    await page.goto(url)
    await page.waitForSelector('#place strong')
    await act('play')
    const launch = await page.evaluate(() => {
      const s = Journey.fresh(Date.now())
      Object.assign(s, {
        seed: 634,
        light: 'Sunset',
        pace: 0,
        camp: true,
        meters: 3,
        leaves: 3,
        lang: 'zh',
      })
      Roadside.invite(s)
      Friends.share(s, 'tea')
      s.camp = false
      Friends.depart(s)
      Journey.advance(s, s.company.end - s.meters)
      Journey.advance(s, s.nextPost - s.meters - 1)
      return { ...s, pace: 1 }
    })

    await page.evaluate((s) => {
      s.pace = 0
      s.autoMail = true
      s.lang = 'zh'
      Journey.advance(s, 2)
      localStorage.setItem('mock', JSON.stringify({ revision: 1, body: JSON.stringify(s) }))
    }, launch)
    await page.addInitScript(() => {
      const get = (key = 'mock') => JSON.parse(localStorage.getItem(key) || 'null')
      const put = (key, v) => localStorage.setItem(key, JSON.stringify(v))
      window.log = { local: [], cloud: [], cancelled: 0, resolves: [] }
      window.cove = {
        ready: Promise.resolve(),
        supports: (s) => s.startsWith('ai.') || s.startsWith('speech.') || s === 'media.export',
        ui: {
          getContext: () => ({
            modelRoles: ['mora'],
            speechAutoplay: true,
            speechNarrationAvailable: true,
          }),
        },
        speech: {
          async read(v) {
            ;(log.readings ||= []).push(v)
            return { accepted: true }
          },
          async stop() {
            return { stopped: true }
          },
        },
        media: {
          async export({ name, dataUrl }) {
            log.print = [name, dataUrl.startsWith('data:image/jpeg'), dataUrl.length]
          },
        },
        ai: {
          generateLocal(q) {
            log.local.push(q)
            return new Promise((r) => log.resolves.push(r))
          },
          generate(q, options) {
            log.role = options?.role
            log.cloud.push(q)
            return new Promise((r) => log.resolves.push(r))
          },
          async cancel() {
            log.cancelled++
          },
        },
        sql: {
          migrate() {},
          async query(sql, p) {
            return p ? p.slice(0, -1).map((id) => get('msg' + id)) : [get()]
          },
          async execute(sql, [body, rev]) {
            if (get().revision !== rev) throw Error('stale')
            put('mock', { body, revision: rev + 1 })
            return { changes: 1 }
          },
          async transaction([main, ...changes]) {
            const [body, revision, rev] = main.params
            if (get().revision !== rev) throw Error('stale')
            put('mock', { body, revision })
            for (const stmt of changes) {
              const [id, body] = stmt.params
              if (body) put('msg' + id, { id, body })
              else localStorage.removeItem('msg' + id)
            }
          },
        },
      }
    })
    await page.reload()
    await page.waitForSelector('#post')
    await page.locator('#post').click()
    await page.waitForFunction(() => log.local.length === 1)
    assert(
      await page.evaluate(
        () =>
          log.local[0].includes('Simplified Chinese') &&
          log.local[0].includes('Shared flower tea') &&
          log.local[0].includes('Mora') &&
          log.cloud.length === 0,
      ),
    )
    await shot('ai-writing')
    await act('stopMail')
    await page.evaluate(() => log.resolves.shift()('A very late letter should never be saved.'))
    assert(!(await page.locator('.proof').count()))
    await page.locator('.penTools summary').click()
    await act('pen:1:1')
    await page.waitForFunction(() => log.local.length === 2)
    const prose =
      '\u5728\u5807\u8272\u4e18\u9675\uff0c\u6709\u4e2a\u5c0f\u59d1\u5a18\u6765\u4e70\u6211\u7684\u5f71\u5b50\u3002\u6211\u628a\u5546\u8f66\u505c\u5728\u5979\u7684\u91ce\u9910\u5e03\u65c1\uff0c\u6536\u4e86\u4e24\u5757\u85b0\u8863\u8349\u997c\u5e72\u3002\u7559\u4e86\u4e00\u5757\u7ed9\u4f60\uff0c\u4e0b\u56de\u80fd\u4e0d\u80fd\u518d\u716e\u58f6\u9c81\u51b0\u82b1\u8c37\u7684\u82b1\u8336\uff1f'
    await page.evaluate((v) => log.resolves.shift()(v), prose)
    await page.waitForSelector('.proof')
    await shot('ai-proof')
    await act('keepMail:1')
    await page.reload()
    await page.waitForSelector('#place strong')
    await act('book')
    await act('book:friends')
    await page.locator('#sheet .postShelf').click()
    await page.locator('.envelope').first().click()
    assert((await page.locator('.ink').innerText()).includes(prose))
    await act('readCard:1')
    assert(
      await page.evaluate(
        (text) =>
          log.readings.length === 1 &&
          log.readings[0].text === text &&
          log.readings[0].role === 'mora' &&
          log.readings[0].language === 'zh' &&
          !log.readings[0].autoplay,
        prose,
      ),
    )
    await act('printCard:1')
    await act('printSave:1')
    assert(
      await page.evaluate(
        () => log.print?.[0] === 'Longway-Mora-1.jpg' && log.print[1] && log.print[2] > 30000,
      ),
    )
    await act('mail:1')
    await shot('ai-kept')
    await act('writeback:1')
    await page.fill(
      '#mailReply',
      '\u8336\u58f6\u5df2\u7ecf\u627e\u597d\u4e86\uff0c\u90a3\u4e24\u5757\u997c\u5e72\u53ef\u522b\u90fd\u5356\u4e86\u3002\n\u6211\u4f1a\u5e26\u4e0a\u4e00\u53ea\u84dd\u642a\u74f7\u676f\uff0c\u4f60\u8fd8\u8bb0\u5f97\u5b83\u5417\uff1f',
    )
    await shot('ai-compose')
    await act('sendMail:1')
    await page.waitForFunction(() => log.local.length === 1)
    assert(await page.evaluate(() => log.local[0].includes('\u642a\u74f7\u676f') && log.cloud.length === 0))
    await act('close')
    await page.evaluate(() =>
      log.resolves.shift()(
        '\u84dd\u642a\u74f7\u676f\u6211\u8bb0\u5f97\uff0c\u78b0\u4e00\u4e0b\u5c31\u54cd\uff01\u62ff\u6765\u76db\u8336\u5427\uff0c\u997c\u5e72\u6211\u53ef\u4e00\u5757\u90fd\u6ca1\u5356\u3002',
      ),
    )
    await page.waitForFunction(() => localStorage.getItem('msg-1').includes('\u78b0\u4e00\u4e0b'))
    await page.evaluate(() => {
      const item = JSON.parse(localStorage.getItem('mock'))
      const s = JSON.parse(item.body)
      s.postcards.unshift({ ...s.postcards[0], hasInk: false, n: ++s.postSerial, r: 6, read: false })
      item.body = JSON.stringify(s)
      localStorage.setItem('mock', JSON.stringify(item))
    })
    await page.reload()
    await page.waitForSelector('#post')
    await page.locator('#post').click()
    await page.waitForFunction(() => log.local.length === 1)
    assert(await page.evaluate(() => log.local[0].includes('\u642a\u74f7\u676f') && log.cloud.length === 0))
    await act('stopMail')
    await page.locator('.penTools summary').click()
    await act('pen:2:2')
    await page.waitForFunction(() => log.cloud.length === 1)
    assert(
      await page.evaluate(
        () =>
          log.role === 'mora' &&
          !log.cloud[0].includes('\u642a\u74f7\u676f') &&
          !log.cloud[0].includes('\u4ee5\u524d') &&
          !log.cloud[0].includes('\u997c\u5e72'),
      ),
    )
    await act('close')
    await page.evaluate(() => {
      for (const fn of log.resolves) fn('Too late to use this proof in a different sheet.')
    })
    await page.evaluate(() => {
      const item = JSON.parse(localStorage.getItem('mock'))
      const s = JSON.parse(item.body)
      s.camp = true
      s.guests = [2, 3]
      s.visits[3]++
      s.light = 'Night'
      s.chatter = true
      item.body = JSON.stringify(s)
      localStorage.setItem('mock', JSON.stringify(item))
    })
    await page.reload()
    await page.waitForSelector('#talk:not([hidden])')
    assert((await page.locator('#talk').innerText()).includes('\u78b0\u4e00\u4e0b'))
    assert(await page.evaluate(() => !log.readings?.length))
    await shot('ai-reunion')
    await act('circle')
    assert(!(await page.locator('#sheet').innerText()).includes('\u642a\u74f7'))
    await act('close')
    await page.reload()
    await page.waitForSelector('#talk:not([hidden])')
    assert(!(await page.locator('#talk').innerText()).includes('\u78b0\u4e00\u4e0b'))
    await page.waitForFunction(() => log.readings?.length)
    assert(
      await page.evaluate(
        () => log.readings[0].autoplay && !log.readings[0].text.includes('\u78b0\u4e00\u4e0b'),
      ),
    )
    console.log(
      'Verified role selection, printed mail handoff, automatic public speech and unspoken private greetings.',
    )
    console.log(
      'Passed simulated on-device generation, cancellation, reload, per-sender recall, cloud omission and private camp reunion.',
    )
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error('Mail interaction check failed', e.name)
  process.exitCode = 1
})
