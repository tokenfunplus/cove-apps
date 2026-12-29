// Runs against a private copy and Cove's labelled simulation. No real model or chat.
const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { setTimeout: sleep } = require('node:timers/promises')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

const cli = '/Applications/Cove.app/Contents/MacOS/coveapp'
const source = path.resolve(__dirname, '../../package')
const state = { phase: 'prepare', failures: [], errors: 0, blocked: 0 }
const check = (ok, label) => {
  if (!ok) state.failures.push(label)
  console.log(ok ? 'PASS' : 'FAIL', label)
}
const phase = (text) => {
  state.phase = text
  console.log('CHECK', text)
}

async function smoke() {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'longway-smoke-'))
  const copy = path.join(root, 'package')
  const launch = path.join(root, 'launch.json')
  const data = path.join(root, 'data')
  let child, browser
  try {
    fs.cpSync(source, copy, { recursive: true })
    phase('Cove simulated preview')
    child = spawn(
      cli,
      ['dev', copy, '--no-open', '--simulate', '--data-dir', data, '--launch-file', launch],
      {
        stdio: 'ignore',
        env: { ...process.env, COVE_DATA_DIR: data },
      },
    )
    child.once('error', () => {
      state.spawnFailure = true
    })
    for (let i = 0; !fs.existsSync(launch) && i < 120; i++) {
      assert.ok(!state.spawnFailure && child.exitCode === null)
      await sleep(100)
    }
    assert.equal(fs.statSync(launch).mode & 0o077, 0)
    const { url } = JSON.parse(fs.readFileSync(launch, 'utf8'))
    const target = new URL(url)
    assert.equal(target.hostname, '127.0.0.1')
    assert.equal(target.protocol, 'http:')
    fs.unlinkSync(launch)
    phase('headless Chromium')
    browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
    const page = await browser.newPage({
      viewport: { width: 944, height: 800 },
      deviceScaleFactor: 0.65,
      acceptDownloads: true,
    })
    page.setDefaultTimeout(18000)
    await page.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === target.origin) return route.continue()
      state.blocked++
      return route.abort()
    })
    page.on('pageerror', (e) => {
      state.errors++
      if (state.errors < 7)
        console.log(
          'Page error',
          state.phase,
          e.name,
          e.stack?.match(/[a-zA-Z-]{1,16}\.js:\d+/)?.[0] || 'other',
          (
            e.message.match(
              /(?:serviceWorker|blocked|sandbox|storage|frame|origin|[a-z]+Storage|access|[a-z]+URL|canvas|domain|popup|webgl|cross-origin|allow-[a-z-]+)/gi,
            ) || []
          )
            .slice(0, 12)
            .join(' '),
        )
    })
    phase('sandbox and SDK')
    await page.goto(url)
    const app = page.frameLocator('#app')
    const q = (sel) => app.locator(sel)
    const action = (a) => q('[data-act="' + a + '"]').first()
    const click = async (a) => {
      state.phase = 'button ' + a
      try {
        await action(a).click()
      } catch (error) {
        console.log(
          'Control state',
          await action(a)
            .evaluate((e) => {
              const box = e.getBoundingClientRect()
              return {
                top: box.top,
                left: box.left,
                disabled: e.disabled,
                cover: document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
                  ?.tagName,
                warn: !document.getElementById('status').hidden,
                open: document.querySelector('dialog').open,
              }
            })
            .catch(() => null),
        )
        console.log(
          'Activation blocked',
          /intercepts pointer events/.test(error.message),
          'outside',
          /outside of the viewport/.test(error.message),
        )
        await page
          .locator('#app')
          .screenshot({ path: path.join(__dirname, 'failure.png'), timeout: 4000 })
          .catch(() => {})
        throw error
      }
    }
    const use = async (sel) => {
      state.phase = 'locator ' + sel
      await q(sel).first().click()
    }
    const ready = async () => {
      await action('play').waitFor({ state: 'visible', timeout: 20000 })
      assert.ok(await q('#status').isHidden())
    }
    await ready()
    check((await page.locator('#model').textContent()).includes('Simulated'), 'explicit simulation')
    if (process.argv.includes('--reload-only')) {
      await click('camp')
      await sleep(900)
      await page.reload()
      await ready()
      check((await action('camp').getAttribute('aria-label')) === 'Leave camp', 'camp persisted')
      await click('settings')
      check(await q('#fox').isVisible(), 'settings open after reload')
      return
    }
    await click('pace')
    phase('first encounter')
    await action('meet').waitFor({ state: 'visible', timeout: 35000 })
    await click('meet')
    const title = await q('#heading').innerText()
    await click('close')
    await click('play')
    await click('meet')
    check(title === (await q('#heading').innerText()), 'deferred encounter')
    await use('[data-act^="choice:"]')
    await q('#sheet .art svg').waitFor()
    await click('share')
    phase('story in simulated Chat draft')
    await page.waitForFunction(() => document.querySelector('#draft').value.includes('Longway'))
    check((await page.locator('#draft').inputValue()).includes(title), 'Chat draft handoff')
    if (await action('read').isVisible()) {
      await click('read')
      phase('cancel speech review')
      await page.locator('dialog[open]').getByRole('button', { name: 'Cancel', exact: true }).click()
      await sleep(500)
      check(!/stop/i.test(await action('read').innerText()), 'cancelled speech remains idle')
    }
    await use('#sheet [data-act^="pack:"]')
    check((await q('#sheet .find').count()) === 42, 'all keepsake illustrations')
    await click('coat:1')
    await click('settings')
    await click('light:2')
    await click('weather:1')
    await q('#fox').fill('Cricket')
    await click('name')
    await click('map')
    await click('atlas:1')
    check((await q('.atlas .entry').count()) === 4, 'new trail selector')
    await click('atlas:0')
    await click('route:2')
    await click('book')
    await click('write')
    const note = 'A private preview letter. \u65c5\u4eba \ud83d\udc3e'
    await q('#draft').fill(note)
    await click('generate')
    phase('cancel model review')
    await page.locator('#review[open] button[value="cancel"]').click()
    await sleep(400)
    check((await q('#draft').inputValue()) === note, 'cancelled draft preserves writing')
    await click('generate')
    phase('simulated prompt review')
    await page.locator('#review[open]').waitFor()
    assert.match(await page.locator('#destination').innerText(), /Simulated model/)
    check(
      !(await page.locator('#prompt').innerText()).includes('private preview'),
      'private letter excluded from prompt',
    )
    await page.locator('#review button[value="approve"]').click()
    await action('apply').waitFor()
    check(
      (await q('#reply').textContent()).includes('SIMULATED') && (await q('#draft').inputValue()) === note,
      'simulated preview waits for explicit apply',
    )
    await click('apply')
    check((await q('#draft').inputValue()).includes('SIMULATED'), 'applied simulated draft')
    await q('#draft').fill(note)
    await click('keep')
    await click('export')
    phase('reviewed Markdown export')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download file' }).click(),
    ])
    check(
      fs.readFileSync(await download.path(), 'utf8').includes(note),
      'export includes saved Unicode letter',
    )
    await click('close')
    phase('Wagon, camp and music')
    await click('shop')
    await click('trade:tea')
    await click('shop:glass')
    await click('trade:Rose')
    await click('shop:parcel')
    await click('trade:parcel')
    await click('close')
    await click('sound')
    await click('score:8')
    await q('[data-act="score:8"].on').waitFor()
    check((await q('[data-act^="score:"]').count()) === 9, 'eight themes plus auto mode')
    await click('score:3')
    await q('[data-act="score:3"].on').waitFor()
    check(await action('score:3').evaluate((e) => e.classList.contains('on')), 'music track selected')
    await click('audio:music')
    await q('[data-act="audio:music"]:not(.selected)').waitFor()
    await click('close')
    await click('camp')
    await q('#talk').waitFor()
    await click('circle')
    await use('#sheet .guest')
    await use('#sheet [data-act^="wish:"]')
    check((await q('#sheet .wishChoice').count()) === 2, 'both story routes visible for a camp guest')
    await click('close')
    await click('circle')
    const names = await q('#heading').innerText()
    await click('model')
    phase('camp conversation permission')
    await page.locator('#review[open]').waitFor()
    const conversation = await page.locator('#prompt').innerText()
    check(
      conversation.includes('campfire') &&
        !conversation.includes('private preview') &&
        !conversation.includes('Cricket'),
      'camp prompt excludes writing and fox name',
    )
    await page.locator('#review[open] button[value="cancel"]').click()
    await sleep(420)
    await click('circle')
    await click('topic:1')
    await click('tea')
    await click('brew')
    check((await q('#heading').innerText()).includes('Tea at'), 'tea tin brewed')
    await click('close')
    await click('camera')
    await click('capture')
    phase('postcard capture')
    const card = q('#sheet img.card')
    await card.waitFor()
    const jpeg = await card.getAttribute('src')
    check(jpeg.startsWith('data:image/jpeg') && jpeg.length > 25000, 'nonempty JPEG')
    await click('album')
    phase('Cove media storage')
    await q('#sheet').waitFor({ state: 'hidden' })
    await click('book')
    await click('book:photos')
    await click('photo:0')
    await card.waitFor()
    check((await card.getAttribute('src')) === jpeg, 'album returns original bytes')
    await click('close')
    phase('manual App action')
    await page.locator('#runAction').click()
    const picks = page.locator('#actionResult [role=checkbox]')
    await picks.first().waitFor()
    check((await picks.count()) === 2, 'action offers summary and one story only')
    await picks.first().click()
    await page
      .locator('#actionResult')
      .getByRole('button', { name: /Add selected/ })
      .click()
    const reference = await page.locator('#draft').inputValue()
    check(
      reference.includes('traveled') && !reference.includes('private preview'),
      'manual summary excludes private letter',
    )
    phase('database reload')
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.reload()
    await ready()
    check((await action('camp').getAttribute('aria-label')) === 'Leave camp', 'camp persisted')
    await click('circle')
    check((await q('#heading').innerText()) === names, 'same camp guests after reload')
    await use('#sheet [data-act="shop"]')
    await click('shop:glass')
    check(await action('trade:Rose').isDisabled(), 'lamp purchase persisted')
    await click('shop:parcel')
    check(await action('trade:return').isVisible(), 'delivery persisted')
    await click('close')
    await click('settings')
    check((await q('#fox').inputValue()) === 'Cricket', 'fox name persisted')
    check(await action('light:2').evaluate((e) => e.classList.contains('on')), 'light persisted')
    await click('close')
    await click('pack')
    check(await action('coat:1').evaluate((e) => e.classList.contains('on')), 'unlocked coat persisted')
    await click('close')
    await click('map')
    check(await action('route:2').evaluate((e) => e.classList.contains('selected')), 'route persisted')
    await click('close')
    await click('book')
    await click('book:letter')
    await use('#sheet [data-act^="entry:"]')
    check((await q('#sheet .fable').innerText()) === note, 'letter persisted')
    await click('close')
    await click('book')
    await click('book:photos')
    await click('photo:0')
    await card.waitFor()
    check((await card.getAttribute('src')) === jpeg, 'media reference persisted')
    await click('close')
    phase('narrow panel')
    await page.locator('#width').click()
    await page.getByRole('option', { name: '390 px' }).click()
    await click('pack')
    check(
      await q('.paper').evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && window.innerWidth <= 390),
      '390px panel without horizontal overflow',
    )
    await click('close')
    await click('settings')
    await click('lang:1')
    check((await q('#heading').innerText()).includes('\u8bbe\u7f6e'), 'Chinese controls')
    await click('close')
    await click('book')
    await click('book:letter')
    await use('#sheet [data-act^="entry:"]')
    check((await q('#sheet .fable').innerText()) === note, 'language change preserves letters')
    await click('close')
    await click('settings')
    await click('lang:2')
    await click('close')
    await sleep(600)
    await page.reload()
    await ready()
    check(
      (await q('#place strong').innerText()) === '\u30eb\u30d4\u30ca\u30b9\u306e\u8c37',
      'Japanese place name after reload',
    )
    await q('#talk').waitFor()
    check(!/[a-zA-Z]/.test(await q('#talk').innerText()), 'Japanese conversation after reload')
    phase('remembered companion and on-device chat')
    await click('settings')
    await click('lang:0')
    await click('close')
    await click('circle')
    check(await q('[data-act="stories"].on').isVisible(), 'declined external choice stays off after reload')
    const visitor = await q('#sheet .guest.together b').innerText()
    await use('#sheet .guest.together')
    check(
      (await q('#sheet .memory').allInnerTexts()).some((t) => t.includes('Brewed flower tea together')),
      'visitor remembers tea after reload',
    )
    const voice = await q('#sheet .leaf p').first().innerText()
    await use('#sheet [data-act^="about:"]')
    check((await q('#talk').innerText()).includes(voice), 'the selected traveler speaks in their own voice')
    await click('camp')
    await q('#walkingFriend').waitFor()
    check((await q('#walkingFriend').getAttribute('aria-label')) === visitor, 'invited guest on road')
    await click('play')
    await click('settings')
    await click('local')
    await click('close')
    await sleep(650)
    await page.reload()
    await ready()
    await q('#walkingFriend').waitFor()
    phase('local model on next camp')
    const request = page.waitForRequest((r) => {
      if (!r.url().endsWith('/api/rpc') || r.method() !== 'POST') return false
      try {
        return r.postDataJSON()?.method === 'ai.generateLocal'
      } catch {
        return false
      }
    })
    await click('camp')
    const local = (await request).postDataJSON().prompt
    check(
      local.includes('shared flower tea') &&
        !local.includes('private preview') &&
        !local.includes('Cricket'),
      'next camp automatically requests local dialogue with shared tea only',
    )
    await q('#notice').filter({ hasText: 'Model unavailable' }).waitFor()
    check(!(await page.locator('#review[open]').count()), 'local request needs no external review')
    check(
      (await page.locator('#taskState').textContent()).includes('SIMULATED'),
      'Cove completed the local simulation',
    )
    await click('circle')
    check((await q('#sheet [data-act="local"].on').count()) === 1, 'local auto preference survived reload')
    check(
      (await q('#sheet .dialogue').count()) > 0,
      'single-line simulated output falls back to offline turns',
    )
    await click('stories')
    await click('book')
    await click('book:friends')
    check((await q('#sheet .roster .guest').count()) === 4, 'all four travelers appear in the journal')
    await click('close')
    phase('postcard from a friend')
    await click('pace')
    await q('#post').waitFor({ state: 'visible', timeout: 155000 })
    await click('play')
    await use('#post')
    const cardText = await q('#sheet .ink').innerText()
    check(
      cardText.includes(visitor) && !cardText.includes('private preview'),
      'postcard from the same walking companion',
    )
    check(
      await q('#sheet .mailArt').evaluate((e) => getComputedStyle(e).backgroundImage.includes('.webp')),
      'postcard front uses local art',
    )
    await use('#sheet [data-act^="printCard:"]')
    await q('#sheet[data-view="print"] .card').waitFor()
    check(
      await q('#sheet .card').evaluate(async (e) => {
        await e.decode()
        return e.naturalWidth === 1800 && e.naturalHeight === 1200 && e.src.startsWith('data:image/jpeg')
      }),
      'printed postcard rendered inside the Cove sandbox',
    )
    console.log(
      'Cove preview offers image export',
      (await q('#sheet [data-act^="printSave:"]').count()) > 0,
    )
    const print = await q('#sheet .card').getAttribute('src')
    await use('#sheet [data-act^="printKeep:"]')
    await q('#sheet .ink').waitFor()
    check((await q('#sheet .ink').innerText()) === cardText, 'kept print returns to the original letter')
    await use('#sheet .penTools summary')
    await use('#sheet [data-act^="pen:"][data-act$=":1"]')
    await q('#notice').filter({ hasText: 'original postcard' }).waitFor()
    check(
      (await q('#sheet .ink').innerText()) === cardText,
      'simulated result leaves original postcard intact',
    )
    await use('#sheet [data-act^="writeback:"]')
    const personal = 'My old lantern is mended. \u2605 <ink> & twine.'
    await q('#mailReply').fill(personal)
    await use('#sheet [data-act^="sendMail:"]')
    await q('#notice').filter({ hasText: 'reply is on its way' }).waitFor()
    await use('#sheet [data-act^="reply:"]')
    await q('.deliveredNote').waitFor()
    await sleep(550)
    await page.reload()
    await ready()
    check(await q('#post').isHidden(), 'read status survives reload')
    await click('book')
    await click('book:photos')
    await click('photo:0')
    await card.waitFor()
    check(
      (await card.getAttribute('src')) === print,
      'exact printed bytes survive reload in the Cove album',
    )
    await click('close')
    await click('book')
    await click('book:friends')
    await use('#sheet .postShelf')
    await use('#sheet .envelope')
    check(
      (await q('#sheet .ink').innerText()) === cardText && (await q('.deliveredNote').count()) === 1,
      'same keepsake and reply after reload',
    )
    check((await q('#sheet .myReply p').innerText()) === personal, 'free reply survived Cove reload')
    await use('#sheet [data-act^="eraseAsk:"]')
    await use('#sheet [data-act^="erase:"]')
    await sleep(550)
    await page.reload()
    await ready()
    await click('book')
    await click('book:friends')
    await use('#sheet .postShelf')
    await use('#sheet .envelope')
    check(
      (await q('.myReply').count()) === 0 && (await q('.deliveredNote').count()) === 1,
      'forget removes reply only',
    )
    await click('close')
    check(await q('#status').isHidden(), 'no save or rendering warning')
    check(state.errors === 0 && state.blocked === 0, 'no page exceptions or off-origin requests')
  } finally {
    try {
      await browser?.close()
    } finally {
      if (child && child.exitCode === null && child.signalCode === null && !state.spawnFailure) {
        const closed = new Promise((resolve) => child.once('close', resolve))
        child.kill('SIGTERM')
        await closed
      }
      fs.rmSync(root, { recursive: true, force: true })
    }
  }
}
smoke()
  .catch((error) => {
    // Do not print browser actions, URLs, model text or launch descriptors.
    console.error('STOP', state.phase, error.name)
    process.exitCode = 1
  })
  .finally(() => {
    if (state.failures.length) process.exitCode = 1
    console.log(
      'Findings',
      state.failures.length,
      'Page errors',
      state.errors,
      'Blocked requests',
      state.blocked,
    )
  })
