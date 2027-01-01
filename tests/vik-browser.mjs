// Install in a disposable Cove service, exercise the sandbox, then reopen the same copy.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, mkdir, readFile, rm, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const root = join(import.meta.dirname, '..');
const require = createRequire(join(root, 'apps/cove/vik/package.json'));
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const cli = process.env.COVEAPP || '/Applications/Cove.app/Contents/MacOS/coveapp';
const binary = process.env.COVE_SERVICE || '/Applications/Cove.app/Contents/Resources/cove-local-service';
const shots = process.env.VIK_SHOTS;
const home = await mkdtemp(join(tmpdir(), 'vik-surface-'));
const currentVersion = JSON.parse(await readFile(join(root, 'apps/cove/vik/package.json'), 'utf8')).version;
const upgradeFrom = process.argv[2] === '--upgrade' ? process.argv[3] : null;
if (upgradeFrom !== null) assert.ok(['0.1.25', '0.1.26'].includes(upgradeFrom));
const data = join(home, 'data');
const env = { ...process.env, COVE_DATA_DIR: data, COVE_INSECURE_FILE_SECRET_STORE: '1' };
let service, browser, page;
async function install() {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = String(probe.address().port);
  await new Promise((resolve) => probe.close(resolve));
  service = spawn(
    binary,
    ['--port', port, '--data-dir', data, '--control-token', randomUUID(), '--insecure-file-secret-store'],
    { env, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const lines = createInterface({ input: service.stdout });
  const [line] = await Promise.race([
    once(lines, 'line', { signal: AbortSignal.timeout(15000) }),
    once(service, 'exit').then(() => {
      throw Error('Cove exited during startup');
    }),
  ]);
  const { url, launch_token } = JSON.parse(line);
  assert.equal(new URL(url).hostname, '127.0.0.1');
  const launch = await fetch(url + '/launch?token=' + encodeURIComponent(launch_token), {
    redirect: 'manual',
  });
  assert.equal(launch.status, 303);
  const session = new URLSearchParams(launch.headers.get('location').split('#')[1]).get('cove-session');
  assert.ok(session);
  const headers = { 'X-Cove-Session-Token': session, Origin: url };
  async function api(path, body) {
    const res = await fetch(url + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: body instanceof FormData ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
    assert.ok(res.ok, path + ' returned ' + res.status);
    return res.json();
  }
  headers['X-Cove-CSRF-Token'] = (await api('session')).csrf_token;
  assert.equal((await api('browser-apps')).apps.length, 0);
  async function apply(version, target = '') {
    let archive = version === currentVersion ? process.env.VIK_RELEASE : process.env.VIK_PREVIOUS;
    if (version !== currentVersion) {
      assert.ok(archive, 'Set VIK_PREVIOUS to a prior release archive or a directory of <version>.coveapp files.');
      if ((await stat(archive)).isDirectory()) archive = join(archive, version + '.coveapp');
    }
    if (!archive) {
      archive = join(home, version + '.coveapp');
      execFileSync(cli, ['pack', join(root, 'apps/cove/vik/versions', version, 'package'), archive], { env });
    }
    const form = new FormData();
    form.set('archive', new Blob([await readFile(archive)]), 'Vik.coveapp');
    const preview = await api('browser-apps/import', form);
    assert.equal(preview.manifest.publisher, 'cove');
    assert.equal(preview.manifest.app, 'vik');
    assert.equal(preview.manifest.version, version);
    const installed = await api('browser-apps/install', { preview: preview.id, target, name: 'Vik', grants: [] });
    if (target) assert.equal(installed.id, target);
    return installed.id;
  }
  const id = await apply(upgradeFrom || currentVersion);
  return { url, id, session, upgrade: () => apply(currentVersion, id) };
}
async function shot(name, frame) {
  if (!shots) return;
  await mkdir(shots, { recursive: true });
  const clip = await frame.locator('#view').boundingBox();
  await page.screenshot({ clip, path: join(shots, name + '.png') });
}
async function choosePlace(frame, id) {
  const trigger = frame.locator('#atlas #places');
  await trigger.click();
  await frame.locator('#destinations [data-scope="all"]').click();
  await frame.locator('#destinations [data-site="' + id + '"]').click();
  if ((await trigger.getAttribute('aria-expanded')) === 'true') await trigger.click();
}
// Use the existing user's copy for the update. Installing a second copy would
// give it a separate database and would not test saved game compatibility.
async function testUpgrade(game, upgrade, oldVersion) {
  const rows = (frame) => frame.evaluate(() => cove.sql.query('SELECT id, data FROM camp ORDER BY id'));
  const stop = async (frame, index = 0) => JSON.parse((await rows(frame))[index].data);
  const progress = (s) => {
    const keys = [
      'mounts', 'steed', 'metHorse', 'treasures', 'equipped', 'defeated', 'canGlide',
      'orreryAwake', 'hasDial', 'pins', 'seen', 'language', 'effects', 'music', 'puzzles',
      'vaults', 'saveExtension',
    ];
    return Object.fromEntries(keys.map((k) => [k, s[k]]));
  };
  const reopen = async (start = true) => {
    await page.goto('about:blank');
    return game(start);
  };

  // Seed an advanced journey, then let the old game write both slots itself.
  const fresh = await game();
  await fresh.locator('#pauseBtn').click();
  await fresh.waitForFunction(async () => (await cove.sql.query('SELECT id FROM camp WHERE id=1')).length);
  await fresh.evaluate(async () => {
    const state = {
      x: 391, z: -2091.5, orreryAwake: true, hasDial: true, canGlide: true,
      metHorse: true, mounts: ['bay', 'frost', 'hart'], steed: 'hart',
      seen: [0, 4, 8, 17, 18], pins: [{ x: 391, z: -2091.5, island: false }],
      treasures: ['boots'], equipped: ['boots'], defeated: ['clasp'],
      puzzles: { spur: [0, 2, 2] }, language: 'ja', music: 36, effects: 72,
      saveExtension: { journal: 'kept' },
    };
    await cove.sql.execute('UPDATE camp SET data=? WHERE id=1', [JSON.stringify(state)]);
  });
  const old = await reopen();
  await old.locator('#bagBtn').click();
  await old.locator('#saveGame').click();
  await old.waitForFunction(async () => (await cove.sql.query('SELECT id FROM camp WHERE id=2')).length);
  await old.locator('#bag .close').click();
  await old.locator('#pauseBtn').click();
  await old.locator('#reset').click();
  await old.waitForFunction(async () => {
    const [row] = await cove.sql.query('SELECT data FROM camp WHERE id=1');
    return JSON.parse(row.data).z > -100;
  });
  await old.locator('#pauseBtn').click();
  const before = await rows(old);
  assert.deepEqual(before.map((row) => row.id), [1, 2]);
  const [auto, checkpoint] = before.map((row) => JSON.parse(row.data));
  assert.ok(checkpoint.z < -2000 && auto.z > -100);
  assert.ok(auto.equipped.includes('boots') && auto.hasDial && auto.canGlide);
  assert.ok(auto.defeated.includes('clasp') && auto.seen.includes(17) && auto.pins.length);
  assert.equal(auto.steed, 'hart');
  assert.equal(auto.language, 'ja');
  assert.equal(auto.saveExtension.journal, 'kept');

  await page.goto('about:blank');
  await upgrade();
  const title = await game(false);
  assert.deepEqual(await rows(title), before, 'The update must preserve both saved records byte for byte');
  assert.equal(await title.locator('#coverLanguage').inputValue(), 'ja');
  await title.locator('#startTrip').click();
  await title.locator('#pauseBtn').click();
  assert.equal(await title.locator('#music').inputValue(), '36');
  assert.equal(await title.locator('#effects').inputValue(), '72');
  await title.locator('#pauseBag').click();
  await title.locator('button[data-page="rides"]').click();
  assert.equal(await title.locator('[data-mount="hart"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await title.locator('[data-mount]').count(), 3);
  const resumed = await stop(title);
  assert.deepEqual(progress(resumed), progress(auto));
  assert.ok(Math.hypot(resumed.x - auto.x, resumed.z - auto.z) < 1);
  await title.locator('#bag .close').click();
  await title.locator('#bagBtn').click();
  await title.locator('#loadGame').click();
  await title.locator('#acceptSave').click();
  await title.waitForFunction(async () => {
    const [row] = await cove.sql.query('SELECT data FROM camp WHERE id=1');
    return JSON.parse(row.data).z < -2000;
  });
  const again = await reopen(false);
  const loaded = await stop(again);
  assert.deepEqual(progress(loaded), progress(checkpoint));
  assert.ok(Math.hypot(loaded.x - checkpoint.x, loaded.z - checkpoint.z) < 1);
  assert.deepEqual((await rows(again))[1], before[1]);
  console.log('Passed ' + oldVersion + ' upgrade, autosave, manual checkpoint, settings and subsequent reopen.');
}

async function test() {
  const { url, id, session, upgrade } = await install();
  console.log('Installed Vik without grants');
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu'] });
  page = await browser.newPage({ viewport: { width: 1600, height: 960 }, locale: 'en-US' });
  page.setDefaultTimeout(12500);
  // Measure decoded audio at each media source. This also catches a
  // sandboxed media resource that loads successfully but plays silence.
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createMediaElementSource;
    window.clipLevels = {};
    window.tracks = {};
    AudioContext.prototype.createMediaElementSource = function (clip) {
      const source = create.call(this, clip),
        meter = this.createAnalyser();
      source.connect(meter);
      meter.fftSize = 512;
      const data = new Float32Array(meter.fftSize);
      const key = clip.loop ? 'music' : 'wind';
      window.clipLevels[key] = 0;
      window.tracks[key] = clip;
      const sample = () => {
        meter.getFloatTimeDomainData(data);
        for (const value of data)
          window.clipLevels[key] = Math.max(window.clipLevels[key], Math.abs(value));
        if (window.clipLevels[key] < 0.001) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
      return source;
    };
  });
  let errors = 0;
  page.on('pageerror', () => errors++);
  page.on('console', (e) => {
    if (/Shader Error|VALIDATE_STATUS|INVALID_OPERATION/.test(e.text())) errors++;
  });
  await page.route('**/*', (r) =>
    r
      .request()
      .url()
      .startsWith(url + '/')
      ? r.continue()
      : r.abort(),
  );
  async function game(start = true) {
    await page.goto(url + '/apps/' + id + '#cove-session=' + encodeURIComponent(session));
    const outer = page.frameLocator('.browser-app-frame > iframe').first().locator('iframe').first();
    const inner = await (await outer.elementHandle()).contentFrame();
    await inner.locator('#hud').waitFor({ state: 'visible' });
    if (!start) return inner;
    await inner.locator('#startTrip').click();
    await inner.locator('#view').click();
    return inner;
  }
  if (upgradeFrom) {
    await testUpgrade(game, upgrade, upgradeFrom);
    assert.equal(errors, 0, 'No browser or shader errors');
    return;
  }
  const frame = await game();
  await page.waitForTimeout(550);
  await shot('Pasture', frame);
  assert.equal(await frame.locator('html').getAttribute('lang'), 'en');
  assert.equal(await frame.locator('#language').inputValue(), 'en');
  assert.ok(await frame.locator('#talk').isHidden());
  assert.ok(await frame.locator('#feather').isHidden());
  assert.equal(await frame.locator('#leap').textContent(), 'Jump');
  assert.equal(await frame.locator('.wingKeys:not([hidden])').count(), 0);
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  await page.keyboard.press('Space');
  await page.waitForTimeout(950);
  assert.equal(await frame.locator('#location').textContent(), 'High Pasture');
  assert.equal(await frame.locator('body.flying').count(), 0);
  assert.ok(await frame.locator('#water').isHidden());
  await frame.waitForFunction(() => window.clipLevels.music > 0.001);
  await frame.locator('#soundBtn').click();
  assert.equal(await frame.locator('#soundBtn').getAttribute('aria-pressed'), 'false');
  await frame.locator('#soundBtn').click();
  assert.equal(await frame.locator('#soundBtn').getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('m');
  await frame.locator('#atlas').waitFor({ state: 'visible' });
  assert.equal(await frame.locator('#chart button').count(), 14);
  await frame.locator('#atlas #places').click();
  assert.equal(await frame.locator('#destinations [data-site]').count(), 14);
  assert.doesNotMatch(
    await frame.locator('#destinations').textContent(),
    /Orra|Orrery|Tern Bridge|Nes|Askholm|Rime Cave/,
  );
  await frame.locator('#atlas #places').click();
  await frame.getByRole('button', { name: 'The Belfry' }).click();
  assert.equal(await frame.locator('#rideThere').isVisible(), false);
  await shot('Map', frame);
  await page.keyboard.press('Escape');
  await frame.locator('#bearing').waitFor({ state: 'visible' });
  await page.keyboard.press('h');
  await page.waitForTimeout(370);
  await shot('Valley', frame);
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  const fps = await frame.evaluate(async () => {
    const start = performance.now();
    let n = 0;
    while (performance.now() - start < 1700) {
      await new Promise(requestAnimationFrame);
      n++;
    }
    return Math.round((n * 1000) / (performance.now() - start));
  });
  await page.keyboard.press('Space');
  await page.waitForTimeout(270);
  await shot('Jump', frame);
  await page.waitForTimeout(920);
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  await page.keyboard.press('h');
  await page.waitForTimeout(500);
  await shot('Descent', frame);
  await frame.waitForFunction(() => window.clipLevels.wind > 0.001);
  console.log('Music and wind produced audible samples.');
  const box = await frame.locator('#view').boundingBox();
  // Wait for pointer capture in the nested game frame before dragging.
  await frame
    .locator('#view')
    .hover({ position: { x: Math.round(box.width * 0.56), y: Math.round(box.height * 0.36) } });
  await page.mouse.down();
  await frame.waitForFunction(() => document.querySelector('#view').hasPointerCapture(1));
  await page.mouse.move(box.x + box.width * 0.435, box.y + box.height * 0.34, { steps: 16 });
  await page.mouse.up();
  await page.mouse.wheel(0, -210);
  await page.waitForTimeout(420);
  await shot('Farm', frame);
  await frame.locator('#view').press('Escape');
  await frame.locator('#guide').waitFor({ state: 'visible' });
  await frame.locator('#restartGame').click();
  await frame.locator('#restartDialog').waitFor({ state: 'visible' });
  assert.ok(await frame.locator('#cancelRestart').evaluate((button) => button === document.activeElement));
  await frame.locator('#cancelRestart').click();
  assert.ok(await frame.locator('#guide').isVisible());
  assert.ok(await frame.locator('#restartDialog').isHidden());
  await frame.waitForFunction(() => window.tracks.music.paused && window.tracks.wind.paused);
  await frame.locator('#music').fill('36');
  await frame.locator('#effects').fill('72');
  await page.waitForTimeout(420);
  const state = await frame.evaluate(async () =>
    JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data),
  );
  assert.ok(
    state.z < -9 && state.distance < 6.5 && state.bearing < -0.2,
    'Motion, rotation, zoom and save',
  );
  console.log(
    'Moving samples at ' + Math.round(box.width) + 'x' + Math.round(box.height) + ': ' + fps + ' fps',
  );
  await page.goto('about:blank');
  const weather = await game();
  await page.keyboard.press('t');
  await weather.locator('#almanac').waitFor();
  assert.equal(await weather.locator('#outlook time').count(), 6);
  const clock = await weather.locator('#watchTime').textContent();
  await page.waitForTimeout(1100);
  assert.equal(await weather.locator('#weatherBtn time').textContent(), clock);
  await shot('Almanac', weather);
  await weather.locator('[data-until=rain]').click();
  await weather.waitForFunction(() => document.querySelector('#weatherBtn').title.includes('Rain'));
  await page.waitForTimeout(840);
  await shot('Rain', weather);
  await weather.locator('#weatherBtn').click();
  await weather.locator('[data-until=moon]').click();
  await weather.waitForFunction(async () => {
    const saved = JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data);
    return saved.minutes >= 1320 && saved.minutes < 1440;
  });
  await page.goto('about:blank');
  const restored = await game();
  await restored.waitForFunction(() => document.querySelector('#weatherBtn').title.includes('Clear night'));
  await shot('Night', restored);
  await restored.locator('#weatherBtn').click();
  await restored.locator('[data-until=dawn]').click();
  await restored.waitForFunction(() => document.querySelector('#weatherBtn time').textContent.startsWith('06:'));
  console.log('Passed the paused forecast, rain, nightfall and clock restore.');
  await restored.waitForFunction(() => document.querySelector('#location').textContent === 'Vik Valley');
  await restored.waitForFunction(() => !window.tracks.music.paused);
  assert.equal(await restored.locator('#music').inputValue(), '36');
  assert.equal(await restored.locator('#effects').inputValue(), '72');
  await shot('Restored', restored);
  await page.keyboard.press('q');
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(470);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.press('Escape');
  await restored.locator('#reset').click();
  await page.waitForTimeout(270);
  assert.equal(await restored.locator('#location').textContent(), 'High Pasture');
  assert.ok(await restored.locator('#mount').isHidden());
  await page.keyboard.press('f');
  await page.keyboard.press('r');
  assert.ok(await restored.locator('#mount').isHidden());
  await page.keyboard.down('w');
  await page.keyboard.down('a');
  await page.waitForTimeout(1070);
  await page.keyboard.up('a');
  await restored.locator('#talk').waitFor({ state: 'visible', timeout: 6000 });
  await page.keyboard.up('w');
  await page.waitForTimeout(710);
  await shot('Hello', restored);
  await page.keyboard.press('f');
  await restored.locator('#conversation').waitFor({ state: 'visible' });
  assert.equal(await restored.locator('#speaker').textContent(), 'Sigrid');
  const firstLine = await restored.locator('#line').textContent();
  await page.waitForTimeout(650);
  await shot('Talk', restored);
  await page.keyboard.press('1');
  assert.notEqual(await restored.locator('#line').textContent(), firstLine);
  await restored.locator('#answers button').first().click();
  await page.keyboard.press('Escape');
  await restored.locator('#conversation').waitFor({ state: 'hidden' });
  await restored.locator('#talk').click();
  assert.notEqual(await restored.locator('#line').textContent(), firstLine);
  await restored.locator('#goodbye').click();
  await restored.locator('#pauseBtn').click();
  await page.waitForTimeout(350);
  const memories = await restored.evaluate(
    async () => JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data).memory,
  );
  assert.ok((memories[0] & 7) === 7);
  await restored.locator('#language').click();
  await restored.locator('.cv-choice [lang="zh-Hans"]').click();
  assert.equal(await restored.locator('#language').inputValue(), 'zh');
  assert.match(await restored.locator('#resume').textContent(), /[\u3400-\u9fff]/);
  await restored.locator('#resume').click();
  assert.match(await restored.locator('#talk span').textContent(), /[\u3400-\u9fff]/);
  await restored.locator('#talk').click();
  assert.match(await restored.locator('#speaker').textContent(), /[\u3400-\u9fff]/);
  assert.match(await restored.locator('#line').textContent(), /[\u3400-\u9fff]/);
  await page.keyboard.press('2');
  await page.waitForTimeout(650);
  await shot('Conversation-zh', restored);
  await restored.locator('#goodbye').click();
  await restored.locator('#mapBtn').click();
  assert.match(
    await restored.locator('#count').textContent(),
    /^\u5df2\u5230\u8bbf [1-9]\d* \u5904 \u00b7 \u56fe\u4e0a\u672a\u5230\u8bbf [1-9]\d* \u5904$/,
  );
  await page.keyboard.press('Escape');
  await restored.locator('#pauseBtn').click();
  await restored.locator('#language').selectOption('en');
  await restored.locator('#reset').click();
  await page.waitForTimeout(270);
  await page.keyboard.down('w');
  await page.waitForTimeout(890);
  await page.keyboard.down('d');
  await restored.locator('#mount').waitFor({ state: 'visible' });
  await page.keyboard.up('w');
  await page.keyboard.up('d');
  await page.waitForTimeout(530);
  await shot('Encounter', restored);
  await page.keyboard.press('f');
  await restored.waitForFunction(
    () => document.querySelector('#mount').getAttribute('aria-pressed') === 'true',
  );
  await shot('Mounted', restored);
  await page.keyboard.press('r');
  await restored.waitForFunction(
    () => document.querySelector('#cruise').getAttribute('aria-pressed') === 'true',
  );
  await page.waitForTimeout(440);
  await page.keyboard.press('s');
  await restored.waitForFunction(
    () => document.querySelector('#cruise').getAttribute('aria-pressed') === 'false',
  );
  await page.keyboard.press('m');
  await restored.getByRole('button', { name: 'The Belfry' }).click();
  await shot('Route', restored);
  await restored.locator('#rideThere').click();
  await restored.waitForFunction(
    () => document.querySelector('#cruise').getAttribute('aria-pressed') === 'true',
  );
  const rate = await restored.evaluate(async () => {
    const t = performance.now();
    let n = 0;
    while (performance.now() - t < 2200) {
      await new Promise(requestAnimationFrame);
      n++;
    }
    return Math.round((n * 1000) / (performance.now() - t));
  });
  console.log('Auto-ride sample: ' + rate + ' fps');
  await shot('Canter', restored);
  await restored.waitForFunction(
    () =>
      document.querySelector('#location').textContent === 'The Belfry' &&
      document.querySelector('#cruise').getAttribute('aria-pressed') === 'false',
  );
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  await page.goto('about:blank');
  const saddle = await game();
  await saddle.waitForFunction(
    () =>
      document.querySelector('#mount').getAttribute('aria-pressed') === 'true' &&
      document.querySelector('#location').textContent === 'The Belfry',
  );
  await shot('Lakeside', saddle);
  await saddle.locator('#mount').click();
  await saddle.waitForFunction(
    () => document.querySelector('#mount').getAttribute('aria-pressed') === 'false',
  );
  await shot('Dismounted', saddle);
  await saddle.locator('#pauseBtn').click();
  await saddle.locator('#reset').click();
  await page.setViewportSize({ width: 410, height: 740 });
  await page.waitForTimeout(280);
  await shot('Narrow', saddle);
  await saddle.locator('#mount').click();
  await saddle.waitForFunction(
    () => document.querySelector('#mount').getAttribute('aria-pressed') === 'true',
  );
  await shot('NarrowRide', saddle);
  await saddle.locator('#pauseBtn').click();
  await saddle.locator('#quality').click();
  await shot('NarrowPause', saddle);
  await saddle.locator('#resume').click();
  await saddle.locator('#shade').waitFor({ state: 'hidden' });
  // Position the test save on the shore, before the first interaction.
  await page.setViewportSize({ width: 1440, height: 900 });
  await saddle.waitForFunction(() => innerWidth > 700);
  await saddle.locator('#pauseBtn').click();
  await page.waitForTimeout(350);
  await saddle.evaluate(async () => {
    const data = JSON.stringify({ x: 29, z: -71, yaw: Math.PI / 2, bearing: Math.PI / 2, metHorse: true });
    await cove.sql.execute('UPDATE camp SET data=? WHERE id=1', [data]);
  });
  await page.goto('about:blank');
  const dock = await game();
  assert.ok(await dock.locator('#water').isHidden());
  await page.keyboard.down('w');
  await dock.locator('#water').waitFor({ state: 'visible', timeout: 5500 });
  await page.keyboard.up('w');
  await shot('Jetty', dock);
  await dock.locator('#water').click();
  await dock.locator('#row').waitFor({ state: 'visible' });
  await page.keyboard.press('r');
  await dock.waitForFunction(() => document.querySelector('#row').getAttribute('aria-pressed') === 'true');
  await page.waitForTimeout(4000);
  await shot('Rowing', dock);
  await dock.waitForFunction(() => document.querySelector('#row').getAttribute('aria-pressed') === 'false');
  await dock.locator('#water').click();
  await dock.getByRole('button', { name: /Climb up/ }).waitFor({ state: 'visible' });
  await shot('Quay', dock);
  await page.keyboard.press('f');
  await dock.waitForFunction(() => document.querySelector('#location').textContent === 'Bell Gallery');
  await shot('Gallery', dock);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(350);
  await page.goto('about:blank');
  const gallery = await game();
  assert.equal(await gallery.locator('#location').textContent(), 'Bell Gallery');
  await gallery.locator('#water').click();
  await gallery.locator('#reboard').waitFor({ state: 'visible' });
  await gallery.locator('#reboard').click();
  await gallery.locator('#row').waitFor({ state: 'visible' });
  await shot('Returning', gallery);
  await gallery.locator('#pauseBtn').click();
  await gallery.locator('#language').selectOption('ja');
  await gallery.waitForFunction(async () => {
    const [row] = await cove.sql.query('SELECT data FROM camp WHERE id=1');
    return JSON.parse(row.data).language === 'ja';
  });
  await page.goto('about:blank');
  const japanese = await game();
  assert.equal(await japanese.locator('html').getAttribute('lang'), 'ja');
  assert.equal(await japanese.locator('#language').inputValue(), 'ja');
  assert.match(await japanese.locator('#row span').textContent(), /[\u3040-\u30ff]/);
  await japanese.locator('#mapBtn').click();
  await japanese.locator('#atlas').waitFor({ state: 'visible' });
  assert.match(await japanese.locator('#chart button').first().textContent(), /[\u3040-\u30ff]/);
  await shot('Map-ja', japanese);
  await japanese.locator('#overview').click();
  await choosePlace(japanese, '12');
  assert.ok(await japanese.locator('#rideThere').isHidden());
  // Reopen a camp well beyond the old map, on the far side of the summit.
  await japanese.evaluate(async () => {
    const data = JSON.stringify({
      x: 441,
      z: -1255,
      yaw: 2.99,
      bearing: 2.99,
      mounted: true,
      metHorse: true,
      language: 'ja',
      seen: [0, 4, 11, 12],
    });
    await cove.sql.execute('UPDATE camp SET data=? WHERE id=1', [data]);
  });
  await page.goto('about:blank');
  const summit = await game();
  await summit.waitForFunction(() => document.querySelector('#altitude').textContent.includes('418'));
  assert.equal(await summit.locator('#location').textContent(), '\u30ce\u30eb\u30c8\u30db\u30eb\u30f3');
  assert.equal(await summit.locator('#mount').getAttribute('aria-pressed'), 'true');
  await shot('Nordhorn', summit);
  await summit.locator('#mapBtn').click();
  assert.equal(
    await summit.locator('#count').textContent(),
    '\u8a2a\u554f\u6e08\u307f 4\u304b\u6240 \u00b7 \u5730\u56f3\u4e0a\u306e\u672a\u8a2a\u554f 10\u304b\u6240',
  );
  await summit.locator('#overview').click();
  await summit.locator('#zoomIn').click();
  await summit.locator('#zoomOut').click();
  await summit.locator('#recenter').click();
  await choosePlace(summit, '0');
  await shot('Highlands', summit);
  await summit.locator('#rideThere').click();
  await summit.waitForFunction(
    () => document.querySelector('#cruise').getAttribute('aria-pressed') === 'true',
  );
  await summit.waitForFunction(() => !document.querySelector('#altitude').textContent.includes('418'));
  console.log('Passed summit restore, highland map, elevation and the start of the descent.');
  // A visit to the falls alone does not grant the ability.
  await summit.locator('#pauseBtn').click();
  await page.waitForTimeout(350);
  await summit.evaluate(async () => {
    await cove.sql.execute('UPDATE camp SET data=? WHERE id=1', [
      JSON.stringify({
        x: -222,
        z: -427,
        language: 'en',
        seen: [0, 4, 8, 12],
        metHorse: true,
      }),
    ]);
  });
  await page.goto('about:blank');
  const falls = await game();
  assert.ok(await falls.locator('#feather').isHidden());
  await page.keyboard.down('w');
  await falls.locator('#feather').waitFor({ state: 'visible', timeout: 5800 });
  await page.keyboard.up('w');
  assert.equal(await falls.locator('#location').textContent(), 'Three Falls');
  await shot('Feather', falls);
  assert.ok(await falls.locator('#mount').isHidden());
  await page.keyboard.press('f');
  await falls.waitForFunction(
    async () => JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data).canGlide,
  );
  await falls.locator('#feather').waitFor({ state: 'hidden' });
  assert.match(await falls.locator('#found p').innerText(), /Space again in midair/);
  await page.goto('about:blank');
  const gifted = await game();
  assert.ok(await gifted.locator('#feather').isHidden());
  assert.equal(await gifted.locator('#leap').textContent(), 'Jump · Glide');
  await page.keyboard.press('Space');
  await page.waitForTimeout(215);
  await page.keyboard.press('Space');
  await gifted.waitForFunction(() => document.querySelector('#location').textContent === 'Updraft');
  await page.waitForTimeout(1600);
  await shot('First-lift', gifted);
  await gifted.locator('#pauseBtn').click();
  await gifted.locator('#reset').click();
  await gifted.waitForFunction(() => document.querySelector('#location').textContent === 'High Pasture');
  assert.equal(await gifted.locator('#leap').textContent(), 'Jump · Glide');
  await gifted.locator('#pauseBtn').click();
  await page.waitForTimeout(350);
  console.log('Passed initial jump, approach to the falls, feather pickup, restore, launch and return.');
  // Keep the earned skill while positioning the test save on the north trail.
  await gifted.evaluate(async () => {
    const camp = JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data);
    if (!camp.canGlide) throw Error('Lost gliding on return');
    await cove.sql.execute('UPDATE camp SET data=? WHERE id=1', [
      JSON.stringify({
        canGlide: camp.canGlide,
        x: 449,
        z: -1572,
        yaw: 0,
        bearing: 0,
        language: 'en',
        seen: [0, 4, 12],
        metHorse: true,
      }),
    ]);
  });
  await page.goto('about:blank');
  const pass = await game();
  await pass.locator('#mapBtn').click();
  assert.equal(await pass.locator('#chart button').count(), 14);
  await pass.locator('#overview').click();
  assert.equal(await pass.locator('#count').textContent(), '3 visited \u00b7 11 unvisited on map');
  await shot('Uncharted', pass);
  await page.keyboard.press('Escape');
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  await pass.waitForFunction(() => document.querySelector('#location').textContent === 'Lake Orra', null, {
    timeout: 6800,
  });
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  await pass.waitForFunction(async () =>
    JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data).seen.includes(14),
  );
  await pass.locator('#mapBtn').click();
  assert.equal(await pass.locator('#chart button').count(), 15);
  assert.equal(await pass.locator('#count').textContent(), '4 visited \u00b7 11 unvisited on map');
  await pass.locator('#atlas #places').click();
  assert.equal(await pass.locator('#destinations [data-site]').count(), 15);
  assert.doesNotMatch(await pass.locator('#destinations').textContent(), /Orrery|Tern Bridge|Nes|Askholm/);
  await pass.locator('#atlas #places').click();
  await shot('Lake-discovered', pass);
  await page.goto('about:blank');
  const reopened = await game();
  await reopened.locator('#mapBtn').click();
  await reopened.locator('#atlas #places').click();
  assert.equal(await reopened.locator('#destinations [data-site="14"] .stopName').textContent(), 'Lake Orra');
  await reopened.locator('#atlas #places').click();
  assert.equal(await reopened.locator('#chart button').count(), 15);
  console.log('Passed hidden destinations, on-foot discovery, partial map reveal and persisted visit.');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Space');
  await page.waitForTimeout(235);
  await page.keyboard.press('Space');
  await reopened.waitForFunction(
    () => document.querySelector('#location').textContent === 'Updraft',
    null,
    { timeout: 9300 },
  );
  await shot('Flight', reopened);
  await page.keyboard.press('m');
  assert.equal(await reopened.locator('#chart button').count(), 15);
  await reopened.locator('#atlas #places').click();
  assert.doesNotMatch(await reopened.locator('#destinations').textContent(), /Askholm/);
  await reopened.locator('#atlas #places').click();
  await page.keyboard.press('Escape');
  await reopened.waitForFunction(
    () => document.querySelector('#location').textContent === 'Askholm',
    null,
    { timeout: 42000 },
  );
  await reopened.waitForFunction(
    async () => JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data).island,
  );
  await shot('Sky-landed', reopened);
  await page.goto('about:blank');
  const island = await game();
  assert.equal(await island.locator('#location').textContent(), 'Askholm');
  await island.locator('#mapBtn').click();
  await choosePlace(island, '18');
  assert.equal(await island.locator('#chart button').count(), 16);
  assert.ok(await island.locator('#rideThere').isHidden());
  await shot('Sky-chart', island);
  console.log(
    'Passed launch, hidden sky destination, thermal ascent, landing, discovery and island restore.',
  );
  console.log(
    'Passed English default, Chinese prompts and dialogue, Japanese save restore, rowing and map.',
  );
  // Restore a camp after the guardians fell, before picking up their compass.
  await island.evaluate(async () => {
    const camp = JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data);
    await cove.sql.execute('UPDATE camp SET data=? WHERE id=1', [
      JSON.stringify({
        ...camp,
        x: 391,
        z: -2091.5,
        island: false,
        orreryAwake: true,
        hasDial: false,
        seen: [0, 4, 8, 17, 18],
        mounts: ['bay', 'frost', 'hart'],
        steed: 'frost',
        language: 'en',
      }),
    ]);
  });
  await page.goto('about:blank');
  const ruins = await game();
  await ruins.locator('#dial').waitFor();
  await ruins.locator('#mapBtn').click();
  await choosePlace(ruins, '8');
  assert.ok(await ruins.locator('#warp').isHidden());
  await page.keyboard.press('Escape');
  await page.keyboard.press('f');
  await ruins.locator('#found').waitFor();
  assert.match(await ruins.locator('#found p').innerText(), /Travel/);
  await ruins.locator('#pauseBtn').click();
  await ruins.locator('#pauseBag').click();
  await ruins.locator('button[data-page="rides"]').click();
  assert.equal(await ruins.locator('[data-mount="frost"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await ruins.locator('[data-mount]').count(), 3);
  await ruins.locator('[data-mount="hart"]').click();
  assert.ok(await ruins.locator('[data-mount="frost"] .picked').isVisible());
  await ruins.locator('#pickMount').click();
  assert.ok(await ruins.locator('[data-mount="hart"] .picked').isVisible());
  await shot('Mounts', ruins);
  await ruins.locator('#bag .close').click();
  await ruins.locator('#mapBtn').click();
  await ruins.locator('#flagHere').click();
  await ruins.locator('[data-pin="0"]').waitFor();
  await choosePlace(ruins, '5');
  assert.ok(await ruins.locator('#warp').isHidden());
  await choosePlace(ruins, '8');
  await ruins.locator('#warp').click();
  await ruins.waitForFunction(async () => {
    const data = JSON.parse((await cove.sql.query('SELECT data FROM camp'))[0].data);
    return data.z === -406 && data.hasDial && data.steed === 'hart' && data.pins?.length === 1;
  });
  await page.goto('about:blank');
  const compass = await game();
  await compass.waitForFunction(() => document.querySelector('#location').textContent === 'Three Falls');
  await compass.locator('#mapBtn').click();
  await compass.locator('#overview').click();
  await compass.locator('[data-pin="0"]').click();
  await shot('Flags', compass);
  await compass.locator('#warp').click();
  await compass.waitForFunction(() => document.querySelector('#location').textContent === 'The Old Orrery');
  assert.ok(await compass.locator('#dial').isHidden());
  assert.ok(await compass.locator('#battle').isHidden());
  await page.keyboard.press('b');
  await compass.locator('#saveGame').click();
  await compass.waitForFunction(
    async () => (await cove.sql.query('SELECT data FROM camp WHERE id=2')).length === 1,
  );
  await compass.locator('#bag .close').click();
  await compass.locator('#pauseBtn').click();
  await compass.locator('#reset').click();
  await compass.waitForFunction(
    async () => JSON.parse((await cove.sql.query('SELECT data FROM camp WHERE id=1'))[0].data).z > -100,
  );
  await page.goto('about:blank');
  const follow = await game();
  await page.keyboard.press('p');
  await follow.locator('button[data-page="rides"]').click();
  assert.equal(await follow.locator('[data-mount="hart"]').getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('b');
  await follow.locator('#satchel [data-item="feather"]').waitFor();
  await follow.locator('#satchel [data-item="dial"]').click();
  assert.match(await follow.locator('#itemDetails').innerText(), /Travel/);
  await shot('Backpack', follow);
  await follow.locator('#loadGame').click();
  await follow.locator('#acceptSave').click();
  await follow.waitForFunction(() => document.querySelector('#location').textContent === 'The Old Orrery');
  console.log('Passed manual save, separate autosave, backpack inventory and checkpoint restore.');
  await follow.locator('#pauseBtn').click();
  await follow.evaluate(async () => {
    await cove.sql.execute('UPDATE camp SET data=? WHERE id=1', [
      JSON.stringify({ x: -16.1, z: -19.8, language: 'en' }),
    ]);
  });
  await page.goto('about:blank');
  const chest = await game();
  await chest.locator('#chest').waitFor();
  await page.keyboard.press('f');
  await chest.locator('#inspect').click();
  assert.match(await chest.locator('#itemDetails').innerText(), /35%/);
  await chest.locator('#equip').click();
  await chest.waitForFunction(async () => {
    const data = JSON.parse((await cove.sql.query('SELECT data FROM camp WHERE id=1'))[0].data);
    return data.treasures?.includes('boots') && !data.equipped.length;
  });
  await page.goto('about:blank');
  const boots = await game();
  assert.ok(await boots.locator('#chest').isHidden());
  await boots.locator('#bagBtn').click();
  const gear = boots.locator('[data-gear="boots"]');
  assert.equal(await gear.getAttribute('aria-pressed'), 'false');
  await gear.click();
  await boots.waitForFunction(async () =>
    JSON.parse((await cove.sql.query('SELECT data FROM camp WHERE id=1'))[0].data).equipped.includes(
      'boots',
    ),
  );
  await shot('Equipment', boots);
  await boots.locator('button[data-page="pack"]').click();
  assert.equal(await boots.locator('#equip').innerText(), 'Unequip');
  await boots.locator('#loadGame').click();
  await boots.locator('#acceptSave').click();
  await boots.waitForFunction(() => document.querySelector('#location').textContent === 'The Old Orrery');
  await boots.locator('#bagBtn').click();
  assert.equal(await boots.locator('[data-gear="boots"]').count(), 0);
  await boots.locator('button[data-page="pack"]').click();
  assert.equal(await boots.locator('#satchel [data-item="boots"]').count(), 0);
  await boots.locator('#satchel [data-item="feather"]').click();
  assert.match(await boots.locator('#itemDetails').innerText(), /Space again in midair/);
  console.log('Passed chest pickup, equipment toggle, persistence and inventory rollback.');
  console.log('Passed hidden compass, mount choice, saved flag, visited-only travel and return.');
  // Resume a partial mechanism in the installed game, then verify that
  // lifting a guard's seal and actually taking its loot are separate saves.
  const waitForStop = async (frame, check) => {
    const end = Date.now() + 5000;
    do {
      const state = await frame.evaluate(async () => {
        const [row] = await cove.sql.query('SELECT data FROM camp WHERE id=1');
        return JSON.parse(row.data);
      });
      if (check(state)) return;
      await page.waitForTimeout(50);
    } while (Date.now() < end);
    assert.fail('The expected change was not saved.');
  };
  const moveStop = async (frame, position) => {
    await frame.evaluate(async (point) => {
      const [row] = await cove.sql.query('SELECT data FROM camp WHERE id=1');
      await cove.sql.execute('UPDATE camp SET data=? WHERE id=1', [
        JSON.stringify({ ...JSON.parse(row.data), ...point }),
      ]);
    }, position);
    await page.goto('about:blank');
    return game();
  };
  const dialStone = await moveStop(boots, { x: 11.43, z: 83.85, bearing: 2.19, yaw: 2.19 });
  await dialStone.locator('#chest[data-action="turn"]').click();
  await waitForStop(dialStone, (state) => state.puzzles.spur.join(',') === '0,2,2');
  await page.goto('about:blank');
  const resumed = await game();
  await resumed.locator('#chest[data-action="turn"]').click();
  await waitForStop(resumed, (state) => state.puzzles.spur.join(',') === '1,3,2');
  await resumed.locator('#pauseBtn').click();
  const pair = await moveStop(resumed, { x: 151.7, z: 15.75, bearing: 2.58, yaw: 2.58 });
  await pair.locator('#battle').waitFor();
  assert.ok(await pair.locator('#chest').isHidden());
  await page.keyboard.down('j');
  await pair.locator('#battle').waitFor({ state: 'hidden', timeout: 20000 });
  await waitForStop(
    pair,
    (state) => state.defeated.includes('clasp') && !state.treasures.includes('clasp'),
  );
  await page.keyboard.up('j');
  await pair.locator('#pauseBtn').click();
  const released = await moveStop(pair, { x: 153.8, z: 19.15, bearing: 2.58, yaw: 2.58 });
  assert.ok(await released.locator('#battle').isHidden());
  await released.locator('#chest[data-action="open"]').click();
  await waitForStop(released, (state) => state.treasures.includes('clasp'));
  console.log('Passed dial persistence, guard victory, independent seal release and opening.');
  // Exercise the installed package and its SQL save on both sides of the cave.
  await released.locator('#pauseBtn').click();
  const entrance = await moveStop(released, {
    x: 326.65,
    z: -1192.03,
    yaw: -Math.PI / 8,
    bearing: -Math.PI / 8,
    mounted: false,
    language: 'en',
  });
  await entrance.locator('#vaultAction[data-act="enter"]').click();
  await waitForStop(entrance, (s) => s.inVault && s.place === 'Hall of Echoes');
  // The save can finish before the first underground frame updates the HUD.
  await entrance.locator('#mapBtn').waitFor({ state: 'hidden', timeout: 3000 });
  await shot('Echoes', entrance);
  await page.keyboard.down('w');
  await entrance.locator('#vaultAction[data-index="1"]').waitFor();
  await page.keyboard.up('w');
  await page.keyboard.press('f');
  await waitForStop(entrance, (s) => s.vault.step === 1);
  await page.goto('about:blank');
  const echoes = await game();
  await echoes.locator('#echoes .lit').waitFor();
  assert.equal(await echoes.locator('#echoes .lit').count(), 1);
  await echoes.locator('#pauseBtn').click();
  const hall = await moveStop(echoes, {
    inVault: true,
    vault: { guards: true },
    x: 0,
    z: -55.2,
    bearing: 0,
    yaw: 0,
  });
  await hall.locator('#lord').waitFor();
  await page.keyboard.down('j');
  await hall.locator('#lord.winter').waitFor({ timeout: 16000 });
  await shot('Stag', hall);
  await hall.locator('#lord').waitFor({ state: 'hidden', timeout: 18000 });
  await page.keyboard.up('j');
  await waitForStop(hall, (s) => s.vault.boss && !s.treasures.includes('torc'));
  await hall.locator('#pauseBtn').click();
  const prize = await moveStop(hall, { x: 0, z: -75, yaw: 0, bearing: 0 });
  await prize.locator('#vaultAction[data-act="claim"]').click();
  await waitForStop(prize, (s) => s.equipped.includes('torc'));
  await prize.locator('#vaultAction[data-act="leave"]').click();
  await waitForStop(prize, (s) => !s.inVault && s.vault.boss && s.equipped.includes('torc'));
  await prize.locator('#bagBtn').click();
  assert.equal(await prize.locator('[data-gear="torc"]').getAttribute('aria-pressed'), 'true');
  console.log('Passed cave discovery, chime restore, stag victory, torc pickup and exit.');

  const farm = await moveStop(prize, {
    x: -22.6, z: -29.1, yaw: -.35, bearing: -.35, tilt: .16, minutes: 750, room: null,
  });
  await farm.locator('#doorAction[data-action=enter]').click();
  await waitForStop(farm, (s) => s.room?.id === 0);
  await shot('Dairy', farm);
  await page.keyboard.down('w');
  await farm.locator('#visitor [data-action=table]').waitFor();
  await page.keyboard.up('w');
  await farm.locator('#visitor [data-action=table]').click();
  await waitForStop(farm, (s) => s.room?.id === 0 && s.minutes >= 789 && s.minutes < 825);
  await farm.locator('#visitor [data-action=talk]').click();
  await farm.locator('#byTheFire').waitFor();
  await shot('AtTable', farm);
  await farm.locator('#byTheFire').click();
  await farm.locator('#weatherBtn').click();
  await farm.locator('[data-until=moon]').click();
  await waitForStop(farm, (s) => s.room?.id === 0 && s.minutes >= 1320);
  await page.goto('about:blank');
  const lodging = await game();
  await lodging.locator('#houseName').waitFor();
  await shot('Sleeping', lodging);
  await lodging.locator('#exitDoor').click();
  await waitForStop(lodging, (s) => !s.room && Math.abs(s.x + 22.6) < .1);
  await lodging.locator('#pauseBtn').click();
  const inn = await moveStop(lodging, {
    x: -55.2, z: -127.6, yaw: -.33, bearing: -.33, minutes: 1340, room: null,
    provisions: {coins:16, rye:1, milk:1, berries:1},
  });
  await page.keyboard.press('e');
  await inn.locator('#houseName').waitFor();
  await page.keyboard.down('a');
  await inn.locator('#doorAction[data-action=inn]').waitFor();
  await page.keyboard.up('a');
  await page.keyboard.press('f');
  await inn.locator('#provisions').waitFor();
  await shot('Inn', inn);
  await inn.locator('[data-goods=stay]').click();
  await waitForStop(inn, (s) => s.room?.id === 1 && s.minutes >= 1860 && s.provisions.sprint > s.minutes);
  await inn.locator('#exitDoor').click();
  await waitForStop(inn, (s) => !s.room && s.provisions.jump > s.minutes);
  console.log('Passed indoor arrival, meal, chat, overnight restore, inn service and exit.');

  // Return by day, climb the actual flight, use a window and reopen the
  // same installed copy. Neither looking nor pausing should move the player.
  await inn.locator('#pauseBtn').click();
  const stairs = await moveStop(inn, {
    x: -22.6, z: -29.1, yaw: -.35, bearing: -.35, tilt: .16, minutes: 565, room: null,
  });
  await page.keyboard.press('e');
  await stairs.locator('#houseName').waitFor();
  await page.keyboard.down('d');
  await stairs.locator('#houseName small').filter({ hasText: 'Upstairs' }).waitFor();
  await page.waitForTimeout(480);
  await page.keyboard.up('d');
  await page.keyboard.down('w');
  await stairs.locator('#visitor [data-action=view]').waitFor();
  await page.keyboard.up('w');
  await shot('Loft', stairs);
  await stairs.locator('#visitor [data-action=view]').click();
  await stairs.locator('#visitor [data-action=back]').waitFor();
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowLeft');
  await shot('Window', stairs);
  await page.keyboard.press('Escape');
  await stairs.locator('#visitor [data-action=view]').waitFor();
  await stairs.locator('#pauseBtn').click();
  await waitForStop(stairs, (s) => s.room?.id === 0 && s.room.y > 3.7 && s.room.z < 2);
  await page.goto('about:blank');
  const upstairs = await game();
  await upstairs.locator('#houseName small').filter({ hasText: 'Upstairs' }).waitFor();
  await upstairs.locator('#visitor [data-action=view]').waitFor();
  await upstairs.locator('#exitDoor').click();
  await waitForStop(upstairs, (s) => !s.room && Math.abs(s.x + 22.6) < .1);
  console.log('Passed staircase, window view, upstairs restore and doorstep return.');

  // A touch player arriving at the chapel can continue to the belfry
  // without diving first, even while the entrance prompt is on screen.
  await upstairs.locator('#pauseBtn').click();
  const chapel = await moveStop(upstairs, {
    x: 61, z: -98, yaw: 1.21, bearing: 1.21, tilt: .24, afloat: true, fromTower: false, deck: 0,
  });
  await chapel.locator('#vaultAction[data-act="enter"]').waitFor();
  await chapel.locator('#row').click();
  await chapel.locator('#row[aria-pressed="true"]').waitFor();
  await chapel.locator('#water').click({ timeout: 20000 });
  await chapel.locator('#reboard').waitFor();
  await waitForStop(chapel, (s) => s.deck === 1 && !s.afloat);
  console.log('Passed auto-row from the chapel entrance to the belfry.');
  assert.equal(errors, 0, 'No browser or shader errors');
  console.log('Passed the jetty encounter, crossing, climb, save, descent and return launch.');
  console.log(
    'Passed input, audio, map, conversation, pause, restore, reset, riding, route, dismount and resize.',
  );
}
try {
  await test();
} finally {
  await browser?.close();
  if (service && service.exitCode == null) {
    service.kill();
    await once(service, 'exit').catch(() => {});
  }
  await rm(home, { recursive: true, force: true });
}
