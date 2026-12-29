// Local mock package served entirely by Playwright, including opaque-frame CORS.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
;(async () => {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const issues = []
    page.on('pageerror', (error) => issues.push(error.name))
    const root = path.resolve(__dirname, '../../package')
    const base = 'https://postcard.invalid/'
    await page.route('**/*', (route) => {
      const url = route.request().url()
      if (url === base)
        return route.fulfill({
          contentType: 'text/html',
          body: '<iframe src="/art" sandbox="allow-scripts"></iframe>',
        })
      if (url === base + 'art')
        return route.fulfill({
          contentType: 'text/html',
          body:
            '<meta charset="utf-8"><link rel="stylesheet" href="style.css"><body>' +
            ['journey', 'tales', 'languages', 'traveler-tales', 'print-card']
              .map((f) => '<script src="' + f + '.js"></script>')
              .join(''),
        })
      const file = url.slice(base.length)
      if (!url.startsWith(base) || !/^[\w-]+\.(css|js|woff2|webp)$/.test(file)) {
        issues.push('Unpackaged request')
        return route.abort()
      }
      return route.fulfill({
        path: path.join(root, file),
        headers: { 'Access-Control-Allow-Origin': '*' },
      })
    })
    await page.goto(base)
    const frame = page.frames()[1]
    await frame.evaluate(() => {
      const ctx = CanvasRenderingContext2D.prototype
      const draw = ctx.fillText
      ctx.fillText = function (line, x, y, ...rest) {
        if (x === 1020) window.lines.push({ line, y, width: this.measureText(line).width, font: this.font })
        if (String(line).includes('PRIVATE')) throw Error('Unexpected player writing.')
        return draw.call(this, line, x, y, ...rest)
      }
    })
    const cards = [
      ['en', 0, 1],
      ['zh', 1, 5],
      ['ja', 2, 7],
      ['zh', 3, 9],
      ['ja', 0, 10],
      ['zh', 1, 11],
      ['en', 2, 12],
      ['zh', 3, 13],
      [
        'ja',
        3,
        4,
        '\u6728\u6f0f\u308c\u65e5\u306e\u307e\u3061\u3092\u6b69\u3044\u305f\u3002'.repeat(30).slice(0, 360),
      ],
      ['en', 2, 8, 'W'.repeat(360)],
      ['zh', 1, 2, 'The fox danced through the rain. '.repeat(11).slice(0, 360)],
    ]
    for (const [lang, id, r, stress] of cards) {
      const result = await frame.evaluate(
        async ({ lang, id, r, stress }) => {
          const place = (i) => TrailLanguage.region(i)
          TrailLanguage.use(lang)
          const name = TrailLanguage.t(['Ivo', 'Nell', 'Otto', 'Mora'][id])
          const card = { id, r, from: (r + 4) % 14, stage: 1, n: 1 }
          const body =
            stress ?? TravelerTales.story(lang, card) + '\n\n' + TravelerTales.afterword(lang, card, place)
          window.lines = []
          const dataUrl = await printCard({
            id,
            region: r,
            name,
            place: place(r),
            lang,
            noteLang: stress && lang === 'zh' ? 'en' : lang,
            body,
            day: 12,
            meters: 1789,
            reply: 'PRIVATE',
          })
          const img = new Image()
          img.src = dataUrl
          await img.decode()
          return { dataUrl, body, width: img.width, height: img.height, lines: window.lines }
        },
        { lang, id, r, stress },
      )
      assert.match(result.dataUrl, /^data:image\/jpeg;base64,/)
      assert(!/[\u00c3\u00e3\ufffd]/.test(result.body))
      assert.equal(result.width, 1800)
      assert.equal(result.height, 1200)
      assert(result.lines.every((row) => row.y > 300 && row.y < 968 && row.width <= 712))
      assert.equal(
        result.lines
          .map((row) => row.line)
          .join('')
          .replace(/\s+/g, ''),
        result.body.replace(/\s+/g, ''),
      )
      if (process.env.PRINT_SAMPLES) {
        const file = path.join(process.env.PRINT_SAMPLES, 'print-' + lang + id + r + '.jpg')
        fs.writeFileSync(file, Buffer.from(result.dataUrl.split(',')[1], 'base64'))
      }
    }
    assert.deepEqual(issues, [])
    console.log('Printed four sender portraits and three long notes in an opaque frame.')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
