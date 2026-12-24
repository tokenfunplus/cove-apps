// Run separately with node --test tests/wobble-club-play.mjs and Chrome.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const source = new URL('../apps/personal/wobble-club/versions/1.1.0/package/', import.meta.url);
const origin = 'https://wobble.test';
let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' }); });
after(async () => { await browser?.close(); });

async function setup(t, options = {}) {
  const page = await browser.newPage({ locale: 'en-US', ...options });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !/^\/[\w.-]+$/.test(url.pathname)) return route.abort();
    if (url.pathname === '/cove-sdk.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
    return route.fulfill({ path: fileURLToPath(new URL(url.pathname.slice(1), source)) });
  });
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
  await page.goto(origin + '/index.html');
  const button = act => page.locator('[data-act="' + act + '"]:visible');
  const click = act => button(act).click();
  await button('play').waitFor();
  const skip = async ms => {
    while (ms > 0) {
      const dt = Math.min(ms, 90);
      await page.clock.fastForward(dt);
      ms -= dt;
    }
  };
  const history = () => page.evaluate(() => JSON.parse(localStorage.getItem('wobble-club.v1.issues') || '[]'));
  return { page, button, click, skip, history };
}

test('a new solo runner can earn a medal, edit and print a paper, then play the next event', async t => {
  const { page, button, click, skip, history } = await setup(t, {
    locale: 'zh-CN', hasTouch: true, viewport: { width: 390, height: 844 },
  });
  await page.evaluate(() => { Cup.roll = () => 1; });
  await click('records');
  await click('enter-sprint');
  assert.ok(await page.locator('.p1').isDisabled());
  assert.ok(await page.locator('.p1').isHidden());
  await page.locator('.p0').tap();
  await skip(390);
  for (let i = 0; i < 58 && !(await history()).length; i++) {
    await page.keyboard.press('f');
    await skip(390);
  }
  await skip(1250);
  await page.locator('#print canvas').waitFor();
  const [issue] = await history();
  assert.equal(issue.end.event, 'sprint');
  assert.ok(issue.end.players.every(p => p.finish > 0));
  assert.ok(issue.crossing.players[0].x > issue.crossing.players[1].x);
  assert.ok(issue.end.players[0].finish < 22);
  assert.ok(await page.locator('.gold').isVisible());
  await click('replay');
  await page.locator('#sheet input').fill('2');
  await click('close');
  await click('frame0');
  await click('names');
  const [edited] = await history();
  assert.notEqual(edited.picks[0], issue.picks[0]);
  assert.deepEqual(edited.frames, issue.frames);
  const download = page.waitForEvent('download');
  await click('export');
  const saved = await download;
  assert.equal(saved.suggestedFilename(), 'Wobble-Post-1.png');
  const png = await readFile(await saved.path());
  assert.equal(png.readUInt32BE(16), 1440);
  assert.equal(png.readUInt32BE(20), 1920);
  await click('home');
  await page.reload();
  await click('archive');
  await click('issue0');
  assert.equal(await button('names').getAttribute('aria-pressed'), 'false');
  assert.deepEqual((await history())[0].picks, edited.picks);
  await click('records');
  assert.ok(await page.locator('.challenges .won').isVisible());
  await click('players');
  assert.equal(await page.locator('.challenges .won').count(), 0);
  await click('close');
  await click('advance');
  assert.match(await page.locator('.ticket strong').textContent(), /\u8336/);
  await page.keyboard.down('f');
  await skip(290);
  assert.ok(await page.locator('.p0.release').isVisible());
  await page.keyboard.up('f');
});

test('a missing teammate gets a specific key hint and can switch to solo from pause', async t => {
  const { page, button, click, skip } = await setup(t);
  await click('mode');
  await click('play');
  await page.keyboard.press('f');
  await skip(1200);
  assert.match(await page.locator('#callout').innerText(), /Tap J/);
  await page.keyboard.down('f');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.keyboard.up('f');
  assert.ok(await button('resume').isVisible());
  await click('solo');
  assert.ok(await page.locator('.p1').isDisabled());
  assert.equal(await page.locator('time').innerText(), '0.0 s');
  await page.keyboard.press('f');
  await skip(450);
  assert.ok(await page.locator('#marker0').evaluate(el => parseFloat(el.style.left) > 0));
});

test('the team desk exports an individual PNG with transparent corners', async t => {
  const { page, click } = await setup(t);
  await click('team');
  await click('switch');
  const download = page.waitForEvent('download');
  await click('sticker');
  const saved = await download;
  assert.equal(saved.suggestedFilename(), 'Wobble-Club-P1.png');
  const png = await readFile(await saved.path());
  const box = await page.evaluate(async data => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + data;
    await image.decode();
    const el = document.createElement('canvas');
    el.width = image.width;
    el.height = image.height;
    const c = el.getContext('2d');
    c.drawImage(image, 0, 0);
    const pixels = c.getImageData(0, 0, el.width, el.height).data;
    return [el.width, el.height, pixels[3], pixels.at(-1), pixels.some((n, i) => i % 4 === 3 && n === 255)];
  }, png.toString('base64'));
  assert.deepEqual(box, [1024, 1024, 0, 0, true]);
});

test('a cup keeps its draw, survives a reload and prints the final standings', async t => {
  const { page, click, skip, history } = await setup(t, { reducedMotion: 'reduce' });
  await page.evaluate(() => { Cup.roll = () => 1119; });
  await click('cup');
  const route = () => page.locator('.route li').allTextContents();
  const draw = await route();
  assert.deepEqual(draw.map(text => text.slice(1)), ['High Jump', 'Sofa Shuffle', 'Wobble Dash']);
  await click('cupDraw');
  await page.locator('.wd-name input').fill('Runner');
  await page.locator('.wd-ready').click();
  assert.deepEqual(await route(), draw);
  assert.equal(await page.locator('.entrant strong').first().textContent(), 'Runner');
  for (let round = 0; round < 3; round++) {
    await click('begin');
    assert.equal(await page.locator('#track').count(), 1);
    for (let i = 0; i < 86; i++) {
      const cue = await page.locator('#callout').textContent();
      const jump = cue.startsWith('Jump');
      const duration = jump ? 400 : cue.startsWith('Door') ? 360 : 60;
      await page.keyboard.down('f');
      await skip(duration);
      await page.keyboard.up('f');
      await skip(440 - duration);
      if ((await history()).length > round) break;
    }
    await skip(600);
    const [issue] = await history();
    assert.equal(issue.cup.index, round);
    assert.equal(await page.locator('.sorted .entrant').count(), 4);
    if (round === 0) {
      assert.ok(issue.end.players[0].height > 165);
      assert.ok(issue.crossing.players[0].lift > issue.end.players[0].height * 0.95);
      await page.reload();
      await click('cup');
      assert.equal(await page.locator('.route .over').count(), 1);
      await click('roundPaper');
      assert.equal(await page.locator('#print canvas').count(), 1);
      const paper = () => page.locator('#print canvas').evaluate(el => el.toDataURL());
      const beforeEdit = await paper();
      await click('frame0');
      const afterEdit = await paper();
      assert.ok(beforeEdit !== afterEdit);
      await click('cup');
      await click('roundPaper');
      assert.ok(await paper() === afterEdit, 'Last Paper should keep the edited photo');
      await click('cup');
    }
  }
  const poster = page.locator('.souvenir canvas');
  const pixels = () => poster.evaluate(el => el.toDataURL());
  const anonymous = await pixels();
  assert.equal(await page.locator('#cupNames').isChecked(), false);
  await page.locator('#cupNames').check();
  assert.ok(anonymous !== await pixels());
  const download = page.waitForEvent('download');
  await click('poster');
  const file = await download;
  assert.equal(file.suggestedFilename(), 'Wobble-Cup-1119.png');
  const png = await readFile(await file.path());
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 1440);
  await click('home');
  await click('cup');
  assert.equal(await page.locator('#cupNames').isChecked(), false);
  await click('newCup');
  assert.equal(await page.locator('.route .over').count(), 0);
});
