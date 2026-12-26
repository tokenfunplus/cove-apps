// Run with node --test tests/pigeon-post-radio.mjs in Chrome.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

const entry = new URL('../apps/cove/pigeon-post/versions/0.1.13/package/index.html', import.meta.url);
const photo = fileURLToPath(new URL('assets/street.webp', entry));

test('Pigeon Post radio', async t => {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
  t.after(() => browser.close());
  async function open(t, options = {}) {
    const page = await browser.newPage({locale:'en-US', offline:true, ...options});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
    page.setDefaultTimeout(10_000);
    await page.addInitScript(() => {
      const Audio = window.Audio;
      window.tracks = {};
      window.Audio = function(url) {
        const player = new Audio(url);
        const name = url.split('/').pop().split('.')[0];
        window.tracks[name] = player;
        return player;
      };
    });
    await page.goto(entry.href);
    return page;
  }

  await t.test('the shift changes only on confirmation, even during a performance', async t => {
    const page = await open(t);
    assert.equal(await page.evaluate(() => !!tracks['on-duty'] || !!tracks['clock-out']), false);
    await page.click('#radio');
    await page.waitForFunction(() => tracks['on-duty']?.currentTime > .05);
    assert.equal(await page.evaluate(() => tracks['on-duty'].loop), true);
    await page.setInputFiles('#files', photo);
    await page.waitForSelector('#save:enabled');
    await page.click('#settings');
    await page.click('#offDuty');
    await page.waitForSelector('#finish');
    assert.ok(await page.evaluate(() => !tracks['on-duty'].paused && !tracks['clock-out']));
    await page.click('#discard');
    await page.waitForFunction(() => tracks['clock-out']?.currentTime > .05);
    assert.ok(await page.evaluate(() => tracks['on-duty'].paused && !tracks['clock-out'].loop && !tracks.bell));
    await page.waitForSelector('#closed');
    await page.setInputFiles('#files', photo);
    await page.waitForFunction(() => tracks['clock-out'].paused && !tracks['on-duty'].paused);
    await page.waitForSelector('#save:enabled');
  });

  await t.test('music and effects stay independent, the speaker remembers both', async t => {
    const page = await open(t, {viewport:{width:390,height:844}, hasTouch:true});
    await page.tap('#settings');
    await page.uncheck('#effects');
    await page.check('#music');
    await page.check('#reduce');
    await page.tap('#close');
    await page.waitForSelector('#radio.playing.still');
    await page.tap('#sound');
    assert.ok(await page.evaluate(() => tracks['on-duty'].paused));
    await page.reload();
    await page.tap('#sound');
    await page.waitForSelector('#radio.playing');
    await page.tap('#settings');
    assert.ok(await page.isChecked('#music'));
    assert.ok(!await page.isChecked('#effects'));
    await page.tap('#offDuty');
    await page.waitForSelector('#closed');
    await page.waitForFunction(() => tracks['clock-out']?.duration > 1);
    await page.evaluate(() => { tracks['clock-out'].currentTime = tracks['clock-out'].duration - .12; });
    await page.waitForFunction(() => tracks['clock-out'].ended);
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    assert.ok(await page.evaluate(() => tracks['clock-out'].ended));
    await page.tap('#closed');
    await page.waitForSelector('#radio.playing');
    await page.tap('#radio');
    assert.equal(await page.getAttribute('#radio','aria-pressed'), 'false');
  });

  await t.test('switching away pauses the radio and returning resumes the same cue', async t => {
    const page = await open(t);
    await page.click('#radio');
    await page.waitForFunction(() => tracks['on-duty'].currentTime > .2);
    const pausedAt = await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      return tracks['on-duty'].currentTime;
    });
    assert.ok(await page.evaluate(() => tracks['on-duty'].paused));
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(at => tracks['on-duty'].currentTime > at, pausedAt);
  });

  await t.test('a saved station blocked by the browser resumes on the first dial click', async t => {
    const page = await open(t);
    await page.click('#radio');
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      let blocked = true;
      HTMLMediaElement.prototype.play = function() {
        if (blocked && this.src.endsWith('on-duty.mp3')) {
          blocked = false;
          return Promise.reject(new DOMException('Waiting for a gesture', 'NotAllowedError'));
        }
        return play.call(this);
      };
    });
    await page.reload();
    await page.click('#radio[title="Resume the radio"]');
    await page.waitForSelector('#radio.playing');
    assert.equal(await page.getAttribute('#radio','aria-pressed'), 'true');
  });

  await t.test('a failed audio device cannot block the postbox or clocking out', async t => {
    const page = await open(t);
    await page.evaluate(() => { window.Audio = function() { throw new Error('Audio unavailable'); }; });
    await page.click('#radio');
    await page.click('#settings');
    await page.click('#offDuty');
    await page.waitForSelector('#closed');
    const chooser = page.waitForEvent('filechooser');
    await page.click('#postbox');
    await (await chooser).setFiles(photo);
    await page.waitForSelector('#save:enabled');
  });
});
