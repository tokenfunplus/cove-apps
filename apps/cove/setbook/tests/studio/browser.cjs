// Isolated SDK and synthetic records. No model, camera or microphone is opened.
const { chromium } = require('playwright-core');
const { DatabaseSync } = require('node:sqlite');
const assert = require('node:assert/strict');
const { join, resolve } = require('node:path');
const { mkdirSync } = require('node:fs');
const pkg = resolve(__dirname, '../../versions/0.5.0/package');
const folder = resolve(process.argv[2] || 'shots');
mkdirSync(folder, { recursive: true });
async function run(browser, width, lang) {
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height: phone ? 844 : 990 },
    locale: lang,
    deviceScaleFactor: process.env.SETBOOK_STORE ? 2 : 1,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(4000);
  const db = new DatabaseSync(':memory:');
  await page.exposeFunction('sqlQuery', (stmt, p) => db.prepare(stmt).all(...p));
  await page.exposeFunction('sqlBatch', (batch) => {
    db.exec('BEGIN');
    try {
      for (const { sql, params } of batch) db.prepare(sql).run(...params);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  });
  await page.route('**/*', (route) => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== 'https://setbook.invalid' || !/^\/[\w.-]+\.(css|js|html|png|svg|webp)$/.test(pathname))
      return route.abort();
    return route.fulfill(
      pathname === '/cove-sdk.js'
        ? { contentType: 'text/javascript', body: '// isolated' }
        : { path: join(pkg, pathname) },
    );
  });
  await page.addInitScript((phone) => {
    const context = { phone, connected: true, phoneCanEdit: true };
    window.calls = [];
    window.output = [];
    let done;
    window.cove = {
      ready: Promise.resolve(),
      supports: (k) =>
        [
          'ai.generateLocal',
          'ai.cancel',
          'media.get',
          'media.export',
          ...(phone ? ['speech.transcribe'] : ['speech.record', 'speech.stopRecording']),
        ].includes(k),
      ui: { getContext: () => context, onContextChange() {} },
      sql: { query: sqlQuery, transaction: sqlBatch, migrate: async (steps) => sqlBatch(steps[0]) },
      speech: {
        record: () =>
          new Promise((r) => {
            done = r;
          }),
        stopRecording: async () => done({ text: 'Bench press sixty kg eight reps rest ninety seconds' }),
        transcribe: async () => ({
          text: '\u5367\u63a8\u516d\u5341\u516c\u65a4\u516b\u6b21\uff0c\u4f11\u606f\u4e5d\u5341\u79d2',
        }),
      },
      media: {
        export: async ({ dataUrl }) => {
          window.output.push(dataUrl.slice(0, 22));
        },
        get: async ({ id }) => {
          const c = document.createElement('canvas');
          c.width = 100;
          c.height = 100;
          const ctx = c.getContext('2d');
          ctx.fillStyle = id === 'a' ? 'blue' : 'orange';
          ctx.fillRect(0, 0, 100, 100);
          return { dataUrl: c.toDataURL() };
        },
      },
      ai: {
        generateLocal: async (p) => {
          window.calls.push(p);
          return p.includes('Extract only') ? '{"minutes":12,"gear":"dumbbell"}' : 'Local analysis.';
        },
        cancel: async () => {},
      },
    };
  }, phone);
  const loc = (s) => page.locator(s).first();
  const tap = (key, sel = '') => loc(`[data-action="${key}"]${sel}:visible`).click();
  const close = () => page.click('#dismiss');
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(folder, width + '-' + name + '.png') });
    const dims = await page.evaluate(() =>
      [document.body, document.querySelector('dialog[open] #modalBody')]
        .filter(Boolean)
        .map((e) => e.scrollWidth - e.clientWidth),
    );
    if (dims.some((d) => d > 2)) {
      console.log(
        name,
        'overflow',
        dims,
        await page.evaluate(() =>
          [...document.querySelectorAll('dialog[open] #modalBody *,main *')]
            .filter(
              (e) =>
                e.getBoundingClientRect().right >
                (e.closest('#modalBody')?.getBoundingClientRect().right || innerWidth) + 2,
            )
            .slice(0, 8)
            .map((e) => [e.tagName, e.className?.baseVal || e.className, e.getBoundingClientRect().right]),
        ),
      );
      errors.push(name + ' overflow ' + dims);
    }
  };
  await page.goto('https://setbook.invalid/index.html');
  await page.waitForSelector('.hero');
  await page.evaluate(async () => {
    for (let i = 0; i < 12; i++) {
      const day = SB.shift(SB.today(), -33 + i * 3);
      const items = ['bench', 'goblet', 'db-row', 'db-rdl', 'plank'].map((id, k) => ({
        exerciseId: id,
        rest: 90,
        sets: Array.from({ length: 3 }, (_, j) => ({
          kind: 'work',
          done: true,
          kg: k === 4 ? null : [40, 18, 15, 20][k] + 2 * Math.floor(i / 3),
          reps: k === 4 ? 0 : 8 + ((i + j) % 3),
          seconds: k === 4 ? 30 : 0,
        })),
      }));
      await SB.save('session', {
        id: 's' + i,
        name: 'Full Body A',
        day,
        started: 1000 + i,
        ended: 2240000 + i,
        note: 'PRIVATE_LOG',
        items,
        prescribed: items.map((x) => ({ exerciseId: x.exerciseId, sets: 4 })),
      });
    }
    for (const [id, delta] of [
      ['a', -6],
      ['b', 0],
    ])
      await SB.save('body', { id, photoId: id, day: SB.shift(SB.today(), delta), kg: 70 });
    SB.render();
  });
  await tap('home-more');
  await tap('covers');
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-portrait]')].every((i) => i.naturalWidth > 0),
  );
  await shot('portraits');
  await tap('poster-pick', phone ? '[data-key="sprint"]' : '[data-key="power"]');
  await page.waitForSelector('#modal', { state: 'hidden' });
  await page.waitForFunction(() => document.querySelector('.hero-art').naturalWidth > 0);
  await shot('today');
  await tap('library');
  await tap('pl-scope', '[data-key="demo"]');
  await shot('library');
  assert.equal(await page.locator('.pl-result').count(), await page.evaluate(() => SB.motion.size));
  await tap('pl-detail', '[data-key="goblet"]');
  await page.click('#demo-end');
  await shot('motion');
  await page.click('#demo-side');
  await shot('front');
  await page.click('#demo-play');
  await page.waitForFunction(() => document.querySelector('#demo-range').value !== '100');
  await tap('pl-to-library');
  await close();
  await tap('nav', '[data-to="progress"]');
  await shot('progress');
  await tap('report-plan');
  await page.waitForSelector('.report-entry');
  await close();
  await tap('report-timeline');
  await loc('#report-list [data-action="pr-detail"]').click();
  await page.waitForSelector('.pr-set');
  await close();
  await tap('report-open', '[data-span="month"]');
  await shot('report');
  await tap('report-save');
  await tap('report-prev');
  await tap('report-next');
  await close();
  assert.deepEqual(await page.evaluate(() => output), ['data:image/png;base64,']);
  await tap('nav', '[data-to="body"]');
  await tap('bd-photos');
  await tap('bd-wipe');
  await page.waitForSelector('.wipe-stage img');
  await page.locator('.wipe-stage input').press('ArrowLeft');
  await tap('bd-pairs');
  await close();
  await tap('nav', '[data-to="today"]');
  await tap('coach-ask');
  await tap('coach-example');
  await tap('coach-stats');
  await tap('coach-explain');
  await page.waitForSelector('#coach-answer:not(:empty)');
  assert.ok(!JSON.stringify(await page.evaluate(() => calls)).includes('PRIVATE_LOG'));
  await loc('#modal [data-action="coach-tune"]').click();
  await page.fill('#coach-text', '12 minutes with dumbbells');
  await tap('coach-interpret');
  await tap('coach-adjust');
  await page.waitForSelector('[data-action="coach-apply"]');
  assert.equal(await page.inputValue('#coach-min'), '12');
  await shot('adapt');
  await close();
  assert.equal(await page.evaluate(() => !!SB.live()), false);
  await tap('coach-ask');
  await tap('coach-example');
  await tap('coach-stats');
  await page.evaluate(() => {
    cove.ai.generateLocal = () =>
      new Promise((resolve) => {
        window.late = resolve;
      });
  });
  await tap('coach-explain');
  await tap('coach-cancel');
  await page.evaluate(() => late('DELAYED'));
  await close();
  assert.equal(await page.evaluate(() => !!SB.live()), false);
  await tap('begin');
  await page.waitForSelector('.wk-current');
  await shot('workout');
  await tap('coach-swap');
  await tap('coach-choose');
  await tap('coach-apply');
  assert.equal(await page.evaluate(() => SB.live().items[0].maxReps), 10);
  await tap('coach-log');
  await tap('coach-mic');
  if (!phone) await tap('coach-mic');
  await page.waitForFunction(() => document.querySelector('#coach-text').value.length > 0);
  if (phone && process.env.SETBOOK_STORE) await tap('coach-example');
  await tap('coach-parse');
  await shot('voice');
  assert.equal(await page.evaluate(() => SB.summary(SB.live()).done), 0);
  await tap('coach-apply');
  await page.waitForFunction(() => SB.summary(SB.live()).done === 1);
  assert.equal(await page.evaluate(() => SB.summary(SB.live()).done), 1);
  await tap('wk-finish');
  await tap('wk-commit');
  await page.waitForSelector('[data-action="wk-history"]');
  await close();
  await page.evaluate(async () => {
    await SB.save('pref', { ...SB.config(), id: 'settings', theme: 'dark' });
    await SB.save('target', { id: SB.today(), v: [2200, 130, 280, 60] });
    SB.go('nutrition');
  });
  await shot('nutrition-dark');
  await page.evaluate(() => SB.go('progress'));
  await shot('progress-dark');
  await tap('report-open', '[data-span="year"]');
  await shot('year');
  await close();
  await page.evaluate(() => {
    cove.supports = () => false;
    SB.go('today');
  });
  await tap('coach-log');
  assert.equal(await page.locator('#coach-mic').count(), 0);
  await page.fill('#coach-text', 'Bench press 62.5 kg 8 reps');
  await tap('coach-parse');
  await page.waitForSelector('[data-action="coach-apply"]');
  await page.fill('#coach-text', 'Bad');
  assert.equal(await page.locator('[data-action="coach-apply"]').count(), 0);
  await close();
  if (!phone) {
    const count = await page.evaluate(() => {
      let n = 0;
      for (const [id] of SB.motion) {
        SB.showExercise(id);
        const c = document.querySelector('#demo-canvas');
        document.querySelector('#demo-start').click();
        const a = c.toDataURL();
        document.querySelector('#demo-end').click();
        if (!id.includes('plank') && a === c.toDataURL()) throw Error('Static motion ' + id);
        document.querySelector('#demo-side').click();
        n++;
      }
      return n;
    });
    assert.equal(count, 56);
  }
  assert.deepEqual(errors, []);
  console.log('Passed', width, lang, await page.evaluate(() => SB.motion.size), 'motion entries');
  await page.close();
  db.close();
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    if (process.argv[3]) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 940 } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(require('node:url').pathToFileURL(resolve(process.argv[3])).href);
      await page.waitForSelector('.hero', { timeout: 4000 });
      assert.equal(await page.evaluate(() => SB.records('session').length), 40);
      assert.equal(await page.evaluate(() => document.querySelector('.hero-art').naturalWidth > 0), true);
      await page.locator('[data-action="ex"]').first().click();
      await page.waitForSelector('#demo-canvas');
      await page.click('#dismiss');
      await page.click('[data-action="begin"]');
      await page.waitForSelector('.wk-current');
      await page.locator('.wk-current [data-action="wk-toggle"]').click();
      await page.waitForSelector('.wk-done');
      await page.reload();
      await page.waitForSelector('.hero');
      assert.deepEqual(errors, []);
      console.log('Standalone preview passed');
      await page.close();
    }
    for (const width of [1400, 390, 320]) await run(browser, width, width === 390 && !process.env.SETBOOK_STORE ? 'zh-CN' : 'en-US');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(String(e).slice(0, 400), e.stack?.split('    at ').slice(-3));
  process.exitCode = 1;
});
