// Run with node --test tests/wobble-club-reel.mjs and an installed Chrome.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const pkg = new URL('../apps/personal/wobble-club/versions/1.1.0/package/', import.meta.url);
const origin = 'https://wobble.test';
let browser;
before(async () => {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
});
after(async () => { await browser?.close(); });

async function preview(t, host = false) {
  const page = await browser.newPage({
    viewport: host ? { width: 320, height: 568 } : { width: 1160, height: 700 },
    reducedMotion: 'reduce', locale: host ? 'zh-CN' : 'en-US',
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !/^\/[\w.-]+$/.test(url.pathname)) return route.abort();
    if (url.pathname === '/cove-sdk.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
    return route.fulfill({ path: fileURLToPath(new URL(url.pathname.slice(1), pkg)) });
  });
  await page.goto(origin + '/index.html');
  await page.locator('[data-act="draw"]').waitFor();
  await page.evaluate(async host => {
    const bg = new Image();
    bg.src = 'gym.webp';
    await bg.decode();
    await document.fonts.ready;
    const team = Artists.defaults();
    team[0] = {
      type: 'custom', name: 'Private Pip', leg: .62, finish: { at: 1, style: 0, v: 2 },
      ink: [[4, 9, 226, 35, 266, 100, 388, 126, 305, 174, 346, 269,
        232, 210, 111, 262, 148, 173, 54, 100, 184, 94, 226, 35]],
    };
    if (host) {
      Records.host = { media: { export: async file => {
        window.exported = file;
        return { downloaded: true };
      } } };
      Records.supports = method => host === true && method === 'media.export';
    }
    window.openHighlight = (event = 'cake', old = false) => {
      const sim = Meet.create({ event, team, difficulty: 0, solo: false });
      const poses = [];
      for (let tick = 0; tick < 6000; tick++) {
        if (tick % 25 === 0) for (const i of [0, 1]) {
          sim.press(i);
          sim.release(i);
        }
        sim.tick(1 / 60);
        if (tick % 5 === 0) {
          const frame = sim.snapshot();
          poses.push(frame);
          if (frame.done) break;
        }
      }
      const end = sim.snapshot();
      if (!end.done) throw new Error(event + ' did not finish');
      const race = Array.from({ length: 21 }, (_, i) => poses[Math.floor(i * (poses.length - 1) / 20)]);
      const issue = { id: 14, team, end, picks: [0, 1], frames: [race[4], race[11], race[17]] };
      if (!old) Object.assign(issue, { crossing: end, race, clip: poses.slice(-28) });
      window.lastReport = issue;
      const sheet = document.querySelector('#sheet');
      Reel.open({ issue, bg, sheet, zh: !!host, showNames: false, close: () => sheet.close() });
    };
    openHighlight();
  }, host);
  return page;
}

test('the downloaded portrait video plays from the opening sketch to the results', async t => {
  const page = await preview(t);
  const save = page.locator('[data-reel="save"]');
  await save.click();
  await page.locator('[data-reel="play"]:disabled').waitFor();
  await save.click();
  await page.locator('[data-reel="play"]:enabled').waitFor();
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 24000 }), save.click()]);
  const type = download.suggestedFilename().split('.').at(-1);
  assert.ok(['mp4', 'webm'].includes(type), 'a video file was expected');
  const bytes = await readFile(await download.path());
  const info = await page.evaluate(async url => {
    const v = document.createElement('video');
    v.muted = true;
    v.src = url;
    v.playbackRate = 3;
    const c = Object.assign(document.createElement('canvas'), { width: 9, height: 16 })
      .getContext('2d', { willReadFrequently: true });
    let count = 0, dark = 0;
    const poses = new Set();
    function sample() {
      c.drawImage(v, 0, 0, 9, 16);
      const pixels = c.getImageData(0, 0, 9, 16).data;
      if (!pixels.some((v, i) => i % 4 !== 3 && v > 90)) dark++;
      poses.add(pixels.join(','));
      count++;
      if (!v.ended) v.requestVideoFrameCallback(sample);
    }
    const ended = new Promise((resolve, reject) => {
      v.onended = resolve;
      v.onerror = () => reject(v.error.message);
      setTimeout(() => reject(new Error('Video failed to finish')), 15000);
    });
    v.requestVideoFrameCallback(sample);
    await v.play();
    await ended;
    return { size: [v.videoWidth, v.videoHeight], length: v.currentTime, frames: count, unique: poses.size, dark };
  }, 'data:video/' + type + ';base64,' + bytes.toString('base64'));
  t.diagnostic(JSON.stringify({ type, bytes: bytes.length, ...info }));
  assert.deepEqual(info.size, [720, 1280]);
  assert.ok(info.length >= 9.5 && info.length < 11);
  assert.ok(info.unique > 50);
  assert.equal(info.dark, 0);
});

test('the paper opens a packed replay with the current photo and name choices', async t => {
  const page = await preview(t);
  const close = page.locator('[data-reel="close"]');
  const reel = page.locator('[data-act="reel"]');
  await close.click();
  await page.evaluate(() => Records.add(window.lastReport));
  await page.reload();
  await page.locator('[data-act="archive"]').click();
  await page.locator('[data-act="issue0"]').click();
  const still = second => page.locator('.wr-seek input').evaluate((slider, value) => {
    slider.value = value;
    slider.dispatchEvent(new Event('input'));
    return document.querySelector('.wr-stage canvas').toDataURL();
  }, String(second));
  await reel.click();
  const anonymous = await still(1.7);
  const photo = await still(6.5);
  await close.click();
  await page.locator('[data-act="frame0"]').click();
  await reel.click();
  assert.ok(await still(6.5) !== photo, 'the replay should reflect the updated photo');
  assert.ok(await still(1.7) === anonymous, 'the intro remains anonymous by default');
  await close.click();
  await page.locator('[data-act="names"]').click();
  await reel.click();
  assert.ok(await still(1.7) !== anonymous, 'the runner name should appear after opting in');
});

test('the host receives a genuine animated PNG and only after the user requests one', async t => {
  const page = await preview(t, true);
  const save = page.locator('[data-reel="save"]');
  assert.equal(await page.evaluate(() => window.exported), undefined);
  const box = await save.boundingBox();
  assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 320 && box.y + box.height <= 568);
  await save.click();
  await page.waitForFunction(() => !!window.exported, null, { timeout: 30000 });
  const info = await page.evaluate(async () => {
    const { name, dataUrl } = window.exported;
    const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]), c => c.charCodeAt(0));
    const decoder = new ImageDecoder({ type: 'image/png', data: bytes });
    await decoder.tracks.ready;
    const { frameCount } = decoder.tracks.selectedTrack;
    const first = (await decoder.decode({ frameIndex: 0 })).image;
    const last = (await decoder.decode({ frameIndex: frameCount - 1 })).image;
    const c = Object.assign(document.createElement('canvas'), { width: 9, height: 16 }).getContext('2d');
    function sample(image) {
      c.drawImage(image, 0, 0, 9, 16);
      return c.canvas.toDataURL();
    }
    const changed = sample(first) !== sample(last);
    const result = { name, bytes: bytes.length, size: [first.displayWidth, first.displayHeight],
      frameCount, changed, length: (last.timestamp + last.duration) / 1e6 };
    first.close();
    last.close();
    decoder.close();
    return result;
  });
  t.diagnostic(JSON.stringify(info));
  assert.match(info.name, /\.png$/);
  assert.ok(info.bytes < 32 * 1024 * 1024);
  assert.deepEqual(info.size, [540, 960]);
  assert.ok(info.frameCount >= 100 && info.changed);
  assert.ok(info.length > 9.5 && info.length < 10.5);
});

test('old reports and hosts without export remain playable and close with Escape', async t => {
  const page = await preview(t, 'preview');
  const save = page.locator('[data-reel="save"]');
  assert.ok(await save.isHidden());
  const sheet = page.locator('#sheet');
  for (const event of ['cake', 'sprint', 'tea', 'metro', 'jump', 'hotpot', 'sofa', 'runway']) {
    await page.keyboard.press('Escape');
    await sheet.waitFor({ state: 'hidden' });
    await page.evaluate(event => openHighlight(event, event === 'sprint'), event);
    await page.locator('.wr-seek input').evaluate(input => {
      for (const second of [0, 1, 2.8, 4.9, 6, 9.9]) {
        input.value = String(second);
        input.dispatchEvent(new Event('input'));
      }
    });
  }
  await page.locator('[data-reel="close"]').click();
  await sheet.waitFor({ state: 'hidden' });
});
