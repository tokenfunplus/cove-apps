// Run with node tests/ripple-browser.mjs. The studio stays entirely offline.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import '../apps/cove/ripple/standalone.mjs';

const browser = await chromium.launch(
  process.env.COVE_BROWSER_BIN
    ? { executablePath: process.env.COVE_BROWSER_BIN }
    : { channel: 'chrome' },
);
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 320, height: 568 },
    locale: 'en',
    colorScheme: 'dark',
  });
  page.setDefaultTimeout(10000);
  page.on('pageerror', (e) => errors.push(e.message));
  const click = (s) => page.locator(s).click();
  const shot = async (name) => {
    if (process.env.RIPPLE_SCREENSHOTS)
      await page.screenshot({ path: resolve('.artifacts', name + '.png') });
  };
  await page.goto(pathToFileURL(resolve('.artifacts/Ripple.html')).href);
  await page.waitForSelector('main:not([inert])');
  await click('#today');
  await click('#option-startDaily');
  assert.equal(await page.locator('.well').count(), 3);
  await click('#more');
  await click('#option-romance');
  await page.waitForSelector('.duo-preview canvas');
  await click('#close');
  await click('#twin');
  await click('#duet');
  const blank = await page.waitForSelector('.duo-preview canvas');
  await page.fill('#nameA', 'Avery');
  await page.fill('#nameB', 'Robin');
  await blank.waitForElementState('hidden');
  const mixed = await page.waitForSelector('.duo-preview canvas');
  await page.fill('#nameB', '');
  await mixed.waitForElementState('hidden');
  assert.equal(await page.locator('dialog .swatches i').count(), 3);
  assert.equal(await page.isDisabled('#option-duetStart'), true);
  await click('#close');
  await click('#twin');
  await click('#undo');
  assert.equal(await page.locator('.well').count(), 5);
  await click('#comb');
  await click('#pool');
  await click('#swirl');
  await click('#pool');
  await click('#twin');
  await click('#dip');
  await click('#grip');
  await page.waitForSelector('#option-second');
  await page.waitForFunction(async () => (await RippleStore.getDraft())?.work.dips.length === 1);
  await page.reload();
  await click('#option-second');
  await click('#grip');
  await page.waitForSelector('#art:visible');
  await click('#sign');
  await page.fill('#input-stamp1', 'LU');
  await page.fill('#input-stamp2', 'WEI');
  await click('#apply');
  await click('#collect');
  await page.waitForSelector('#collect[aria-pressed=true]');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  assert.deepEqual(await page.evaluate(async () => (await RippleStore.getDraft()).work.stamps), [
    'LU',
    'WEI',
  ]);
  await click('#edit');
  await click('#gallery');
  await click('.piece');
  await click('#edit');
  await click('#leave');
  await page.waitForSelector('#pool:visible');
  await page.setViewportSize({ width: 1240, height: 800 });
  await page.emulateMedia({ colorScheme: 'light' });
  for (const kind of ['bookmark', 'pin', 'lantern', 'case', 'fan']) {
    await click('#more');
    await page
      .locator('#contents .row')
      .nth(['fan', 'bookmark', 'pin', 'lantern', 'case'].indexOf(kind) + 1)
      .click();
    await click('#choose');
    await click('[data-kind=' + kind + ']');
    await click('#dip');
    await click('#grip');
    await page.waitForSelector('#art:visible');
    await click('#collect');
    await page.waitForSelector('#collect[aria-pressed=true]');
    await click('#edit');
  }
  await click('#gallery');
  await page.waitForSelector('.piece:nth-child(6) img[src]');
  await page.waitForFunction(() => Array.from(document.images).every((img) => img.naturalWidth > 0));
  await page.waitForTimeout(3600);
  await shot('Ripple-Gallery');
  await page.locator('.piece').first().click();
  await click('#remove');
  await click('#option-remove');
  await page.waitForFunction(async () => (await RippleStore.list()).length === 5);
  await click('#leave');
  await click('#gallery');
  await page.locator('.piece').first().click();
  await click('#redoDip');
  await click('#option-retry');
  await page.waitForSelector('#pool:visible');
  assert.equal(await page.locator('#choose').textContent(), 'Phone case');
  await page.setViewportSize({ width: 390, height: 844 });
  const checkWidth = async () =>
    assert(
      await page.evaluate(() => {
        const dialog = document.querySelector('dialog');
        return (
          document.documentElement.scrollWidth <= innerWidth &&
          (!dialog.open || dialog.scrollWidth <= dialog.clientWidth + 1)
        );
      }),
    );
  const draft = () => page.evaluate(() => RippleStore.getDraft());
  await click('#more');
  await checkWidth();
  await click('#option-custom');
  await checkWidth();
  await click('.custom-wells button:first-child');
  await page.fill('#hex', 'incorrect');
  assert.equal(await page.isDisabled('#option-mixApply'), true);
  await page.fill('#hex', '7B3198');
  await click('#option-mixApply');
  await click('#twin');
  await click('#twin');
  assert.equal(await page.locator('#kind').textContent(), 'Phone case');
  await click('#dip');
  await page.locator('#scale').press('Home');
  await page.locator('#pool').click({ position: { x: 145, y: 30 } });
  await click('#grip');
  await page.waitForTimeout(450);
  await click('#grip');
  await page.waitForSelector('#restart:visible');
  const paused = await draft();
  assert.equal(paused.work.bath.colors[0], '#7b3198');
  assert.equal(paused.stage.scale, 38);
  assert(paused.stage.progress > 0 && paused.stage.progress < 1);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.reload();
  await page.waitForSelector('#restart:visible');
  assert.deepEqual((await draft()).stage, paused.stage);
  await click('#restart');
  assert.equal(await page.isEnabled('#scale'), true);
  await page.setViewportSize({ width: 390, height: 844 });
  await click('#grip');
  await page.waitForSelector('#art:visible');
  await click('#collect');
  await page.waitForSelector('#collect[aria-pressed=true]');
  const original = (await draft()).work;
  await click('#redoDip');
  await click('#back');
  assert.deepEqual((await draft()).work, original);
  await click('#gallery');
  await page.locator('.piece').first().click();
  await page.waitForSelector('#art:visible');
  await checkWidth();
  await click('#remount');
  await click('[data-kind=fan]');
  await click('#replay');
  await click('#toggle-play');
  await click('#speed');
  assert.equal(await page.textContent('#speed'), '2×');
  const position = () => page.locator('.progress').evaluate((e) => e.style.transform);
  const here = await position();
  await page.waitForTimeout(250);
  assert.equal(await position(), here);
  await click('#close');
  await click('#save');
  await click('#option-poster');
  await click('[data-theme=ink]');
  await checkWidth();
  const [download] = await Promise.all([page.waitForEvent('download'), click('#option-exportPoster')]);
  assert.equal(download.suggestedFilename(), 'Ripple-poster-ink.png');
  const png = await readFile(await download.path());
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1440, 1920]);
  await click('#edit');
  await click('#option-keepFirst');
  await page.waitForSelector('.piece:nth-child(7)');
  const works = await page.evaluate(async () =>
    Promise.all((await RippleStore.list()).map((w) => RippleStore.get(w.id))),
  );
  assert.equal(works[0].kind, 'fan');
  assert.deepEqual(works[0].dips, original.dips);
  assert.deepEqual(
    works.find((w) => w.id === original.id),
    original,
  );
  await click('#leave');
  await page.waitForSelector('#art:visible');
  await click('#edit');
  await click('#season');
  await click('#option-trySeason');
  const season = (await draft()).work.season;
  assert.equal(season, await page.evaluate(() => RippleCalendar.term(Recipe.day())));
  await click('#twin');
  await click('#duet');
  await page.fill('#nameA', 'Avery');
  await page.fill('#nameB', 'Robin');
  await click('#option-duetStart');
  const byName = await draft();
  assert.equal(byName.work.pair, true);
  assert.doesNotMatch(JSON.stringify(byName), /Avery|Robin/);
  await click('#undo');
  assert.equal((await draft()).work.season, season);
  await click('#redo');
  assert.deepEqual((await draft()).work.bath, byName.work.bath);
  await click('#twin');
  await click('#today');
  await click('#option-startLuck');
  await click('#pool');
  await click('#dip');
  await click('#grip');
  await page.waitForSelector('#skip:visible');
  await page.waitForSelector('#skip', { state: 'hidden' });
  const luck = (await draft()).work;
  assert(luck.fortune);
  const journal = () => page.evaluate(() => RippleStore.journal(Recipe.day()));
  const entry = await journal();
  assert.equal(entry.slip.lines[0].title, luck.title);
  assert.equal(await page.textContent('#serial'), entry.slip.lines[0].serial);
  await page.reload();
  await click('#insight');
  assert.equal(await page.textContent('.verse-card strong'), luck.title);
  await click('#option-history');
  await page.waitForSelector('.journal .verse-card');
  assert.equal(await page.textContent('.journal .verse-card p'), entry.slip.lines[0].verse);
  await click('#close');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await click('#redoDip');
  await click('#option-redoDip');
  await click('#grip');
  await page.waitForSelector('#art:visible');
  assert.equal(await page.isVisible('#skip'), false);
  assert.deepEqual(await journal(), entry);
  assert.deepEqual(errors, []);
  console.log(
    'Ripple passed five objects, paired recovery, custom colors, rotation, redipping, replay, poster export gallery copies, seasonal mounts, private name mixing, daily verses and reduced motion.',
  );
} finally {
  await browser.close();
}
