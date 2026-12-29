// Check the standalone build using only disposable browser state.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const file = pathToFileURL(path.resolve(__dirname, '../../../Longway.html')).href
;(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 810 }, locale: 'zh-CN' })
    page.setDefaultTimeout(18000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 90)))
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push('Unexpected network request')
    })
    await page.addInitScript(() => {
      window.media = []
      window.Audio = class extends Audio {
        constructor(src) {
          super(src)
          window.media.push(this)
        }
      }
    })
    const wait = () => page.waitForSelector('#place strong')
    const act = (name) =>
      page
        .locator('[data-act="' + name + '"]')
        .first()
        .click()
    const inspect = async (name) => {
      const layout = await page.locator('.paper').evaluate((x) => ({
        width: x.scrollWidth - x.clientWidth,
        clean: !/undefined|NaN|\[object Object\]/.test(x.textContent),
      }))
      assert(layout.width <= 1 && layout.clean, name + JSON.stringify(layout))
      if (process.env.QA)
        await page.screenshot({
          animations: 'disabled',
          path: path.join(process.env.QA, 'land-' + name + '.jpg'),
          quality: 86,
        })
    }
    const read = () => page.evaluate(() => JSON.parse(JSON.parse(localStorage.getItem('longway-1')).body))
    await page.goto(file)
    await wait()
    for (const [r, lang, width] of [
      [10, 'zh', 390],
      [11, 'ja', 320],
      [12, 'en', 360],
      [13, 'zh', 900],
    ]) {
      await page.setViewportSize({ width, height: width === 320 ? 570 : 820 })
      await page.evaluate(
        ({ r, lang }) => {
          const s = Journey.fresh(Date.now())
          // Older profile, already carrying a full set from the first ten places.
          s.flowers = Array(10).fill(1)
          s.blooms = 10
          s.bag = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [i, 1]))
          Object.assign(s, {
            current: r,
            light: r % 2 ? 'Night' : 'Day',
            weather: 'Clear',
            seed: 634,
            meters: r * 300,
            leg: r,
            trail: [0, 1, r],
            lang,
            pace: 0,
            away: false,
            coat: 8,
            fox: 'Clover',
            budget: true,
          })
          Journey.advance(s, 70)
          localStorage.setItem('longway-1', JSON.stringify({ revision: 6, body: JSON.stringify(s) }))
        },
        { r, lang },
      )
      await page.reload()
      await wait()
      assert.equal(await page.evaluate(() => window.media.length), 0)
      await act('map')
      assert.equal(await page.locator('.atlas button').count(), 14)
      await act('atlas:1')
      assert.equal(await page.locator('.atlas button').count(), 4)
      await inspect('map' + r)
      await act('atlas:2')
      assert.equal(await page.locator('.atlas button').count(), 4)
      await act('route:' + (r === 13 ? 10 : r + 1))
      await act('sound')
      await inspect('sound' + r)
      await act('audio:music')
      await page.waitForFunction(
        (n) => trailSound.current === n && window.media.at(-1)?.currentTime > 0,
        r - 5,
      )
      assert.equal(await page.evaluate(() => trailSound.failed), 0)
      if (r === 10) {
        await page.evaluate(() => {
          const clip = window.media.at(-1)
          clip.currentTime = clip.duration - 3.55
        })
        await page.waitForFunction(() => trailSound.current === 1)
        await page.waitForFunction(() => window.media.filter((v) => !v.paused).length === 1)
        assert.match(await page.locator('[data-act="audio:music"] .sub').innerText(), /\u8fce\u98ce/)
      }
      assert.equal(await page.locator('.tracklist i.audible').count(), 1)
      await act('score:' + (r - 5))
      await page.waitForFunction((n) => trailSound.current === n, r - 5)
      await act('audio:music')
      await page.waitForFunction(() => window.media.every((v) => v.paused))
      await act('close')
      await act('meet')
      await inspect('story' + r)
      await page
        .locator('[data-act^="choice:"]')
        .nth(r % 2)
        .click()
      await inspect('result' + r)
      await page.locator('#sheet [data-act^="pack:"]').first().click()
      assert.equal(await page.locator('.grid .find').count(), 42)
      assert.equal(await page.locator('.swatch').count(), 13)
      await inspect('pack' + r)
      const dest = r === 13 ? 10 : r + 1
      await act('pack:' + (dest * 3 + 2))
      await inspect('missing' + r)
      assert(
        await page.locator('#sheet .close').evaluate((button) => {
          const box = button.getBoundingClientRect()
          return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
        }),
      )
      await page.locator('.findRoute [data-act="route:' + dest + '"]').click()
      await act('shop')
      await act('shop:parcel')
      assert.equal(await page.locator('.postmarks span').count(), 14)
      await inspect('parcel' + r)
      await act('trade:parcel')
      await act('close')
      const saved = await read()
      assert.equal(saved.fox, 'Clover')
      assert.equal(saved.flowers.length, 14)
      assert.equal(saved.score, r - 5)
      assert.equal(saved.parcel.from, r)
      assert(saved.parcel.item)
      assert.equal(Object.keys(saved.bag).length, 31)
      assert.equal(saved.coat, 8)
      assert.equal(saved.next, r === 13 ? 10 : r + 1)
      assert.deepEqual(errors, [])
      console.log('Passed', r, lang, width)
    }
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e.message.slice(0, 450), e.stack.split('\n').slice(-2))
  process.exitCode = 1
})
