// Browser interaction and offline upgrade checks use only synthetic saves.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const url = pathToFileURL(path.resolve(__dirname, '../../../Longway.html')).href
;(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage({
      viewport: { width: 1060, height: 760 },
      locale: 'zh-CN',
      reducedMotion: 'reduce',
      acceptDownloads: true,
    })
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.name)
      console.error(e.name, e.message.slice(0, 100))
    })
    p.setDefaultTimeout(18000)
    const act = (a) =>
      p
        .locator('[data-act="' + a + '"]')
        .last()
        .click()
    const ready = () => p.waitForSelector('#place strong')
    const input = async (state) => {
      await p.evaluate(
        (s) => localStorage.setItem('longway-1', JSON.stringify({ revision: 4, body: JSON.stringify(s) })),
        state,
      )
      await p.reload()
      await ready()
    }
    const read = () => p.evaluate(() => JSON.parse(JSON.parse(localStorage.getItem('longway-1')).body))
    const shot = async (name) => {
      const layout = await p.locator('.paper').evaluate((e) => ({
        width: e.scrollWidth - e.clientWidth,
        height: e.scrollHeight - e.clientHeight,
        ok: !/undefined|NaN|\[object Object\]/.test(e.textContent),
      }))
      assert(layout.width <= 1 && layout.ok, name + ' layout ' + JSON.stringify(layout))
      if (process.env.QA) {
        await p.waitForTimeout(300)
        await p.screenshot({ path: path.join(process.env.QA, 'play-' + name + '.jpg'), quality: 86 })
      }
      console.log(name, layout.height)
    }
    await p.goto(url)
    await ready()
    const base = await p.evaluate(() => {
      const s = Journey.fresh(Date.now())
      Object.assign(s, {
        seed: 0,
        lang: 'zh',
        camp: true,
        pace: 0,
        meters: 297,
        away: false,
        companions: false,
        light: 'Sunset',
      })
      Roadside.invite(s)
      Journey.entry(s, { type: 'letter', title: 'test', body: 'A note in the journal.' })
      Journey.entry(s, { type: 'arrival', title: 'A place', body: 'A road' })
      s.postSerial = 1
      s.postcards = [
        {
          id: 0,
          n: 1,
          r: 1,
          from: 0,
          m: 128,
          day: 1,
          read: false,
          stage: 1,
          edition: 0,
          reply: null,
          ink: {
            reply: {
              text: 'My own reply',
              order: 1,
              day: 1,
              sealed: true,
              after: 1,
              met: 1,
            },
          },
        },
      ]
      s.letterNo = 1
      return s
    })
    assert.equal(base.errands, undefined)
    await input(base)
    await act('book')
    await act('book:letter')
    await act('entry:1')
    await act('removeAsk:1')
    assert.equal((await read()).postcards[0].ink.reply.text, 'My own reply')
    await act('remove:1')
    await p.waitForFunction(
      () => JSON.parse(JSON.parse(localStorage.getItem('longway-1')).body).entries.length === 1,
    )
    assert.equal((await read()).postcards[0].ink.reply.text, 'My own reply')
    await act('close')
    console.log('Letter and reply with identical index remained independent')
    await act('circle')
    await shot('camp')
    await act('wishes')
    await shot('list')
    await act('wish:0')
    await shot('ask')
    await act('takeWish:0:1')
    await shot('route')
    assert.equal((await read()).next, 8)
    await act('close')
    await act('map')
    await shot('map')
    await act('close')
    await act('camp')
    await p.waitForFunction(
      () => JSON.parse(JSON.parse(localStorage.getItem('longway-1')).body).errands.active.ready,
    )
    await act('camp')
    await act('wish:0')
    await shot('found')
    await act('finishWish:0')
    await shot('gift')
    await act('pinWish:0:0')
    assert.equal((await read()).pinWish, 1)
    const s = await read()
    assert.equal(s.coins, base.coins + 2)
    assert.equal(s.errands.done[0].length, 1)
    assert.equal(s.current, 8)
    assert.equal(s.postcards[0].ink.reply.text, 'My own reply')
    await act('close')
    await p.reload()
    await ready()
    await act('pack')
    assert.equal(await p.locator('.pinnedItem').count(), 1)
    await act('kept:0:0')
    await act('pinWish:0:0')
    assert.equal((await read()).pinWish, -1)
    await act('close')
    await act('circle')
    await act('wishes')
    await act('wish:0')
    await shot('follow')
    const question = await p.locator('.wishVoice').innerText()
    assert(question.includes('\u7af9'))
    await act('takeWish:0:0')
    await act('setAside:0')
    await act('dropWish:0')
    assert.equal((await read()).errands.active, null)
    assert.equal((await read()).errands.done[0].length, 1)
    const meeting = { ...s, camp: true, pace: 0, meters: 362, guests: [1, 0], chatter: true, pinWish: 1 }
    await input(meeting)
    await p.waitForSelector('#talk:not([hidden])')
    assert((await p.locator('#talk').innerText()).includes('\u7af9\u73e0'))
    await p.waitForFunction(
      () => JSON.parse(JSON.parse(localStorage.getItem('longway-1')).body).pinsSeen === 2,
    )
    await p.reload()
    await ready()
    assert(!(await p.locator('#talk').innerText()).includes('\u7af9\u73e0'))
    const full = await p.evaluate((s) => {
      s.guests = [0, 1]
      s.camp = true
      s.away = false
      s.leg = 1
      s.meters = 310
      for (const [id, p] of s.friends.entries()) {
        p.first = 0
        s.errands.done[id] = [0, 0, 0, 1, 1, 1].map((index, i) => ({ index, m: 100 + i * 30 }))
      }
      return s
    }, s)
    await input(full)
    await act('circle')
    await act('wishes')
    assert.equal(await p.locator('.miniatures button').count(), 24)
    await shot('complete')
    await act('kept:3:5')
    await shot('mora')
    await act('close')
    await p.setViewportSize({ width: 320, height: 620 })
    await act('book')
    await act('book:friends')
    await act('wishes')
    await shot('complete320')
    await act('kept:1:2')
    await shot('gift320')
    await act('close')
    for (const [lang, width] of [
      ['en', 320],
      ['ja', 390],
    ]) {
      await p.setViewportSize({ width, height: 710 })
      await input({ ...base, lang })
      await act('circle')
      await act('wishes')
      await act('wish:1')
      await shot('ask-' + lang)
      await act('close')
    }
    await act('mail:1')
    await shot('post')
    assert(!(await p.locator('.ink').innerText()).includes('My own reply'))
    await act('printCard:1')
    await p.waitForSelector('[data-view=print]')
    await shot('print')
    await p.setViewportSize({ width: 760, height: 390 })
    await shot('print760')
    const [d] = await Promise.all([p.waitForEvent('download'), act('printSave:1')])
    assert.equal(d.suggestedFilename(), 'Longway-Ivo-1.jpg')
    await act('mail:1')
    assert.equal((await read()).postcards[0].ink.reply.text, 'My own reply')
    await act('eraseAsk:1')
    await act('erase:1')
    await p.waitForFunction(
      () => !JSON.parse(JSON.parse(localStorage.getItem('longway-1')).body).postcards[0].ink?.reply,
    )
    assert.equal((await read()).entries[1].body, 'A note in the journal.')
    assert.deepEqual(errors, [])
    console.log(
      'Completed wishes, album, route, both deletion paths, printed mail, narrow views and language changes.',
    )
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(
    e.name,
    e.message.slice(0, 320),
    e.stack
      .split('\n')
      .filter((l) => l.includes('wishes.cjs'))
      .map((l) => l.match(/:\d+:\d+/)?.[0]),
  )
  process.exitCode = 1
})
