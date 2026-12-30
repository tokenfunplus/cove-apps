// Run with "node tests/vale-surface.mjs" on a Mac with Cove and Chrome installed.
// VALE_SHOTS enables screenshots. PLAYWRIGHT_CORE can point to a local install.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const require = createRequire(import.meta.url);
const root = join(import.meta.dirname, '..');
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE ||
    require.resolve('playwright-core', {
      paths: [join(root, 'apps/cove/vale'), root, join(root, 'node_modules/.pnpm')],
    }),
);
const source = (v) => join(root, 'apps/cove/vale/versions', v, 'package');
const upgrade = process.argv.includes('--upgrade');
const cli = process.env.COVEAPP || '/Applications/Cove.app/Contents/MacOS/coveapp';
const binary = process.env.COVE_SERVICE || '/Applications/Cove.app/Contents/Resources/cove-local-service';
const shots = process.env.VALE_SHOTS;
const home = await mkdtemp(join(tmpdir(), 'vale-surface-'));
const archive = join(home, 'Vale.coveapp');
const data = join(home, 'data');
const env = { ...process.env, COVE_DATA_DIR: data, COVE_INSECURE_FILE_SECRET_STORE: '1' };
let service, browser, page;
let stage = 'packaging the game';

async function install() {
  execFileSync(cli, ['pack', source('0.1.17'), archive], { env, stdio: 'pipe' });
  stage = 'launching an isolated Cove service';
  service = spawn(
    binary,
    [
      '--port',
      '19566',
      '--data-dir',
      data,
      '--control-token',
      randomUUID(),
      '--insecure-file-secret-store',
    ],
    { env, stdio: ['ignore', 'pipe', 'ignore'] },
  );
  const lines = createInterface({ input: service.stdout });
  const [line] = await once(lines, 'line', { signal: AbortSignal.timeout(15000) });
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
  stage = 'importing and installing the packaged game';
  headers['X-Cove-CSRF-Token'] = (await api('session')).csrf_token;
  assert.equal((await api('browser-apps')).apps.length, 0);
  async function importCopy(path, target = '') {
    const form = new FormData();
    form.set('archive', new Blob([await readFile(path)]), 'Vale.coveapp');
    const preview = await api('browser-apps/import', form);
    const result = await api('browser-apps/install', {
      preview: preview.id,
      target,
      name: 'Vale',
      grants: [],
    });
    return result.id;
  }
  const previous = join(home, 'previous.coveapp');
  if (upgrade) execFileSync(cli, ['pack', process.env.VALE_PREVIOUS_SOURCE || source('0.1.16'), previous], { env, stdio: 'pipe' });
  const id = await importCopy(upgrade ? previous : archive);
  return { url, id, session, update: () => importCopy(archive, id) };
}

async function shot(name) {
  if (!shots || !page || page.isClosed()) return;
  await mkdir(shots, { recursive: true });
  // Let the host compositor present the latest iframe update before capture.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await page.screenshot({ path: join(shots, name + '.png'), timeout: 5000 });
}

async function gameFrame(restore = false) {
  const inner = page.frameLocator('.browser-app-frame > iframe').first().locator('iframe').first();
  const game = await (await inner.elementHandle()).contentFrame();
  await game.locator('#start:enabled').waitFor({ state: 'attached' });
  if (await game.locator('#enterVale').count()) {
    const enter = game.locator('#enterVale');
    await enter.waitFor();
    assert.equal(await game.locator('#setup').isVisible(), false);
    if (!upgrade || restore) {
      assert.match(await game.locator('.edition').textContent(), /0\.1\.17/);
      await game.locator('#careerKey').click();
      await game.locator('#honors').waitFor();
      await game.locator('#back').click();
    }
    if (restore) {
      const resume = game.locator('#returnMatch');
      await resume.waitFor();
      await shot('title-restore');
      await resume.click();
    } else {
      await shot('title');
      await game.locator('#story').click();
      await game.locator('#chronicles nav button').nth(1).click();
      assert.equal(await game.locator('[data-house]').count(), 5);
      assert.equal(await game.locator('[data-person]').count(), 4);
      await game.locator('#back').click();
      await enter.click();
      if (await game.locator('#crossroads').count()) {
        assert.equal(await game.locator('#paths [data-path]').count(), 3);
        await game.locator('[data-path="classic"]').click();
      }
      await game.locator('#start:enabled').waitFor();
      await game.locator('#selectRule').click();
      assert.equal(await game.locator('[data-omen]').count(), 5);
      await game.locator('[data-omen="classic"]').click();
    }
    await game.waitForFunction(
      () => !document.getElementById('oath').paused && document.getElementById('oath').currentTime > 0,
    );
  }
  assert.equal(await game.evaluate(() => cove.ui.getContext().surface), 'page');
  return game;
}

async function trackOpening(frame) {
  await frame.evaluate(() => {
    for (const id of ['arrival', 'rally']) {
      const cue = document.getElementById(id);
      cue.dataset.plays = '0';
      cue.addEventListener('playing', () => {
        cue.dataset.plays = String(Number(cue.dataset.plays) + 1);
      });
    }
  });
}

async function expectWorld(game) {
  await game.locator('#world').waitFor();
  // Read a frame before WebGL clears its drawing buffer. A blank or lost
  // context cannot pass just because the canvas element is visible.
  await game.waitForFunction(() => {
    const world = document.querySelector('#world');
    if (world.width < 320 || world.height < 200) return false;
    const sample = document.createElement('canvas');
    sample.width = sample.height = 24;
    const ctx = sample.getContext('2d');
    ctx.drawImage(world, 0, 0, 24, 24);
    const rgba = ctx.getImageData(0, 0, 24, 24).data;
    return new Set(new Uint32Array(rgba.buffer)).size > 32;
  });
}

async function expectShowcase(game, motion = false) {
  // Sample the visible layers together. A spell can reuse the hero canvas,
  // and a hidden or cleared WebGL buffer should not count as a second frame.
  await game.waitForFunction(async (motion) => {
    const sample = document.createElement('canvas');
    sample.width = sample.height = 48;
    const ctx = sample.getContext('2d', { willReadFrequently: true });
    const pixels = () => {
      ctx.clearRect(0, 0, 48, 48);
      for (const canvas of document.querySelectorAll('#showcase canvas')) {
        if (!canvas.width || !canvas.height || !canvas.checkVisibility({ opacityProperty: true })) continue;
        ctx.drawImage(canvas, 0, 0, 48, 48);
      }
      const colors = new Uint32Array(ctx.getImageData(0, 0, 48, 48).data.buffer);
      return new Set(colors).size > 32 ? colors : null;
    };
    const first = pixels();
    if (!first) return false;
    if (!motion) return true;
    for (let i = 0; i < 12; i++) {
      await new Promise(requestAnimationFrame);
      const next = pixels();
      if (next && next.some((color, index) => color !== first[index])) return true;
    }
    return false;
  }, motion);
}

async function previewSkills(game) {
  const showcase = game.locator('#showcase');
  const active = showcase.locator('[data-spell][aria-pressed=true]');
  assert.equal(await showcase.locator('[data-spell]').count(), 5);
  await expectShowcase(game);
  await shot('hero-nyx');
  for (const [slot, key] of [...'qwert'].entries()) {
    stage = 'previewing a spell in the lobby with ' + key.toUpperCase();
    await page.keyboard.press(key);
    assert.equal(await active.getAttribute('data-spell'), String(slot));
  }
  await expectShowcase(game, true);
  await shot('ultimate-nyx');
  stage = 'switching from the ultimate to the first spell by clicking its icon';
  await showcase.locator('[data-spell="0"]').click();
  assert.equal(await active.getAttribute('data-spell'), '0');
  await expectShowcase(game, true);
  stage = 'returning to the selected hero model without leaving setup';
  await game.locator('#inspectHero').click();
  assert.equal(await active.count(), 0);
  assert.equal(await showcase.getAttribute('data-hero'), '9');
  await expectShowcase(game);
  assert.ok(await game.locator('#start').isVisible());
}

async function saveMatch(game, previousTime = -1) {
  await game.locator('#pause').click();
  await game.locator('#modal[open] #save').click();
  await game.locator('#save').filter({ hasText: 'Saved' }).waitFor();
  // Verify the committed copy independently of the interface and save feedback.
  const { race, hero, difficulty, time, trained } = await game.evaluate(async () => {
    const parts = await cove.sql.query('SELECT data FROM campaign ORDER BY part');
    const g = JSON.parse(parts.map((row) => row.data).join(''));
    const units = g.entities.filter((e) => e.team === 0);
    const barracks = units.find((e) => e.kind === 'barracks');
    const trained =
      barracks.queue.some((q) => q.kind === 'archer') || units.some((e) => e.kind === 'archer');
    const { race, hero } = g.sides[0];
    return { race, hero, difficulty: g.difficulty, time: g.time, trained };
  });
  assert.ok(time > previousTime);
  assert.ok(trained);
  assert.deepEqual([race, hero, difficulty], [1, 4, 0]);
  return time;
}

async function test() {
  const { url, id, session, update } = await install();
  stage = 'opening the installed game';
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  page = await browser.newPage({ locale: 'en-US', viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(18000);
  let exceptions = 0;
  page.on('pageerror', () => exceptions++);
  await page.route('**/*', (route) =>
    route
      .request()
      .url()
      .startsWith(url + '/')
      ? route.continue()
      : route.abort(),
  );
  await page.goto(url + '/apps/' + id + '#cove-session=' + encodeURIComponent(session));
  const game = await gameFrame();
  stage = 'selecting a race and hero';
  assert.equal(await game.locator('#continue').isVisible(), false);
  for (const [kind, index] of [
    ['race', 1],
    ['hero', 1],
    ['difficulty', 0],
  ]) {
    const choices = game.locator('#' + kind + ' button');
    assert.equal(await choices.count(), { race: 5, hero: 4, difficulty: 3 }[kind]);
    await choices.nth(index).click();
    assert.equal(await choices.nth(index).getAttribute('aria-pressed'), 'true');
  }
  if (!upgrade) {
    for (const [i, pair] of [
      [0, 6, 10, 11],
      [1, 4, 12, 13],
      [5, 7, 14, 15],
      [3, 8, 16, 17],
      [2, 9, 18, 19],
    ].entries()) {
      await game.locator('#race button').nth(i).click();
      assert.deepEqual(
        await game.locator('#hero button').evaluateAll((els) => els.map((el) => Number(el.dataset.hero))),
        pair,
      );
      for (const [slot, hero] of pair.entries()) {
        stage = 'inspecting hero ' + hero + ' in the lobby';
        await game.locator('#hero button').nth(slot).click();
        await game
          .locator('#showcase[data-hero="' + hero + '"] canvas:visible')
          .first()
          .waitFor();
      }
      if (pair[1] === 9) {
        await game.locator('#hero button').nth(1).click();
        await game.locator('#playCombo').click();
        await game.locator('#showcase[data-mode="combo"] canvas:visible').first().waitFor();
        assert.equal(await game.locator('[data-combo-step]').count(), 4);
        await game.locator('[data-combo-step="2"][aria-current=step]').waitFor({ timeout: 15000 });
        await page.waitForTimeout(460);
        await shot('combo');
        await previewSkills(game);
        await game.locator('#inspectHero').click();
        await game.locator('#showcase[data-mode=model]').waitFor();
        await expectShowcase(game, true);
      }
      stage = 'opening the detailed skill, technology and roster panels';
      await game.locator('#showSkills').click();
      assert.equal(await game.locator('.skills article').count(), 5);
      assert.ok(await game.locator('.gift').isVisible());
      assert.ok(await game.locator('.rehearsal canvas').isVisible());
      await page.keyboard.press('q');
      assert.equal(await game.locator('.skills article').first().getAttribute('aria-pressed'), 'true');
      await game.locator('.skills article').last().click();
      assert.equal(await game.locator('.skills article').last().getAttribute('aria-pressed'), 'true');
      await game.locator('#back').click();
      await game.locator('#showTree').click();
      assert.equal(await game.locator('.tree-book .promotion').count(), 2);
      assert.equal(await game.locator('.tree-book .tech-fork .tech-node').count(), 4);
      await game.locator('#back').click();
      await game.locator('#showForces').click();
      assert.equal(await game.locator('.muster article').count(), 15);
      await game.locator('#back').click();
    }
    stage = 'filtering spells and switching between factions through the interactive finder';
    await game.locator('#spellFinder').click();
    const finder = game.locator('.finder');
    assert.equal(await finder.locator('[data-slot]').count(), 100);
    await finder.locator('[data-mode=lock]').click();
    await finder.locator('[data-tag=Poison]').click();
    assert.equal(await finder.locator('[data-slot]').count(), 2);
    assert.equal(await finder.locator('[data-hero="13"][data-slot="4"]').count(), 1);
    await finder.locator('[data-hero="13"][data-slot="0"]').click();
    await game.locator('#showcase[data-hero="13"][data-mode=spell]').waitFor();
    await expectShowcase(game, true);
    await game.locator('#spellFinder').click();
    await finder.locator('[data-mode=form]').click();
    await finder.locator('[data-hero="0"][data-slot="2"]').click();
    await game.locator('#showcase[data-hero="0"][data-mode=spell]').waitFor();
    await expectShowcase(game, true);
    await game.locator('#race button').nth(1).click();
    await game.locator('#hero button').nth(1).click();
    assert.equal(await game.locator('#mapChoice [aria-pressed="true"]').getAttribute('data-map'), 'reach');
  }
  await game.locator('#mapChoice [data-map="vale"]').click();
  await shot('lobby');
  stage = 'rendering the battlefield';
  if (!upgrade) await trackOpening(game);
  await game.locator('#start').click();
  await expectWorld(game);
  if (!upgrade) await game.locator('#rally[data-plays="1"]').waitFor({ state: 'attached' });
  await shot('battle');
  stage = 'training an archer at the barracks';
  await game.locator('#quick [data-quick="barracks"]').click();
  const before = await game.locator('#supply').innerText();
  await game.locator('[data-do="train:archer"]').click();
  await game.waitForFunction((value) => document.querySelector('#supply').innerText !== value, before);
  const after = await game.locator('#supply').innerText();
  assert.equal(parseInt(after, 10), parseInt(before, 10) + 2);
  await shot('barracks');
  stage = 'pausing and saving the match';
  const saved = await saveMatch(game);
  await game.locator('#resume').click();
  await game.locator('#modal').waitFor({ state: 'hidden' });
  const time = await game.locator('#time').innerText();
  await game.waitForFunction((value) => document.querySelector('#time').innerText !== value, time);

  stage = 'reopening the same installed copy';
  if (upgrade) {
    stage = 'updating the installed 0.1.16 copy without resetting the save';
    await page.goto('about:blank');
    assert.equal(await update(), id);
    await page.goto(url + '/apps/' + id + '#cove-session=' + encodeURIComponent(session));
  } else {
    await page.reload();
  }
  const reopened = await gameFrame(true);
  stage = 'restoring the saved battlefield and supply';
  await expectWorld(reopened);
  assert.equal(await reopened.locator('#rally').evaluate((cue) => cue.currentTime), 0);
  assert.equal(await reopened.locator('#supply').innerText(), after);
  await shot('restored');
  assert.equal(await reopened.locator('#packBar .pocket').count(), 6);
  stage = 'checking the original battlefield after restoring a save';
  await page.keyboard.press('g');
  assert.equal(await reopened.locator('#atlas [data-site]').count(), 6);
  await reopened.locator('[data-objective="boss"]').click();
  assert.match(await reopened.locator('#campStats').innerText(), /Ashwing/);
  assert.ok(await reopened.locator('#march').isDisabled());
  await reopened.locator('[data-objective="0"]').click();
  assert.match(await reopened.locator('#campStats').innerText(), /Westwatch/);
  await page.keyboard.press('Escape');
  await reopened.locator('#modal').waitFor({ state: 'hidden' });
  stage = 'checking that the continued campaign advances';
  await saveMatch(reopened, saved);
  stage = 'issuing unit orders and clearing the near camp';
  await reopened.locator('#resume').click();
  await reopened.locator('[data-quick="army"]').click();
  assert.ok((await reopened.locator('.roster [data-unit]').count()) >= 3);
  await reopened.locator('[data-do="attackMove"]').click();
  const mini = await reopened.locator('#mini').boundingBox();
  assert.ok(mini);
  const camp = { x: mini.x + (mini.width * 33) / 90, y: mini.y + (mini.height * 48) / 74 };
  await page.mouse.click(camp.x, camp.y);
  await page.mouse.click(camp.x, camp.y);
  await reopened.waitForFunction(
    () => document.querySelector('#details').innerText.includes('Level 2'),
    null,
    { timeout: 45000 },
  );
  await shot('camp');
  stage = 'checking a worker command and a fresh battle';
  await reopened.locator('[data-quick="worker"]').click();
  await page.keyboard.press('s');
  await reopened.locator('[data-do="build:house"]').click();
  await reopened.locator('#intent').waitFor();
  await page.keyboard.press('Escape');
  await reopened.locator('#intent').waitFor({ state: 'hidden' });
  await reopened.locator('#pause').click();
  await reopened.locator('#quit').click();
  await reopened.locator('#exit').click();
  await reopened.locator('#mapChoice [data-map="reach"]').click();
  await reopened.locator('#race button').nth(2).click();
  await reopened.locator('#hero button').nth(1).click();
  await reopened.locator('#start').click();
  await expectWorld(reopened);
  await shot('ashborn');
  stage = 'using the manual aim modifier on a locked spell';
  await reopened.locator('#overlay').press('Shift+q');
  await reopened.locator('#intent').waitFor();
  stage = 'canceling a manual override';
  await page.keyboard.press('Escape');
  await reopened.locator('#intent').waitFor({ state: 'hidden' });
  stage = 'inspecting a new camp and its reward on the expanded map';
  await reopened.locator('#openAtlas').click();
  assert.equal(await reopened.locator('#atlas [data-site]').count(), 24);
  await reopened.locator('[data-objective="1"]').click();
  assert.match(await reopened.locator('#campStats').innerText(), /Eastwatch/);
  await reopened.locator('[data-site="14"]').click();
  assert.match(await reopened.locator('#campStats').innerText(), /Crown titan/);
  assert.match(await reopened.locator('#campStats').innerText(), /Star shard/);
  await shot('atlas');
  await reopened.locator('#atlasBack').click();
  stage = 'selecting the Ashborn crew and inspecting the enlarged models';
  await reopened.waitForFunction(() => {
    const sheet = document.getElementById('finishes');
    return sheet.complete && sheet.naturalWidth > 0;
  });
  const field = await reopened.locator('#overlay').boundingBox();
  const at = (x, y) => [field.x + field.width * x, field.y + field.height * y];
  // Start the marquee on clear ground beside the hero and growth buttons.
  await page.mouse.move(...at(0.155, 0.06));
  await page.mouse.down();
  await page.mouse.move(...at(0.43, 0.91), { steps: 4 });
  await page.mouse.up();
  await reopened.locator('.roster [data-unit]').nth(4).waitFor();
  assert.equal(await reopened.locator('.roster [data-unit]').count(), 5);
  const avatar = reopened.locator('.avatar .art.warbands');
  assert.equal(await avatar.count(), 1);
  if (shots) await reopened.waitForFunction(() => document.querySelector('#time').innerText !== '00:00');
  await page.mouse.click(...at(0.23, 0.508), { button: 'right' });
  if (shots) {
    const start = await reopened.locator('#time').innerText();
    await reopened.waitForFunction((time) => document.querySelector('#time').innerText !== time, start);
    const map = await reopened.locator('#mini').boundingBox();
    await page.mouse.click(map.x + (map.width * 10.4) / 144, map.y + (map.height * 89.5) / 112);
    await page.mouse.move(...at(0.5, 0.5));
    await page.mouse.wheel(0, -260);
    await page.mouse.wheel(0, -120);
    await page.mouse.move(...at(0.1, 0.18));
    await page.waitForTimeout(3000);
    await shot('workers');
  }
  await reopened.locator('[data-quick="barracks"]').click();
  await reopened.locator('[data-do="train:reaver"]').click();
  await reopened.locator('#tips').filter({ hasText: /forge/i }).waitFor();
  stage = 'checking smart clicks, slight pointer movement and classic mode';
  const toggle = reopened.locator('#clickMode');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  await reopened.locator('[data-quick="army"]').click();
  const squad = reopened.locator('.roster [data-unit]');
  assert.equal(await squad.count(), 3);
  const [x, y] = at(0.82, 0.47);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 6, y);
  await page.mouse.up();
  assert.equal(await squad.count(), 3);
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  await page.mouse.click(...at(0.78, 0.41));
  await squad.first().waitFor({ state: 'hidden' });
  await toggle.click();
  stage = 'checking that a right drag pans and a right click cancels targeting';
  await reopened.locator('[data-quick="worker"]').click();
  await reopened.locator('[data-do="build:house"]').click();
  const intent = reopened.locator('#intent');
  await intent.waitFor();
  await page.mouse.move(x, y);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(x - 80, y + 30, { steps: 4 });
  await page.mouse.up({ button: 'right' });
  assert.ok(await intent.isVisible());
  await page.mouse.click(x, y, { button: 'right' });
  await intent.waitFor({ state: 'hidden' });
  stage = 'checking construction and training without selecting a producer';
  await page.keyboard.press('F2');
  await reopened.locator('[data-tab="build"]').click();
  await reopened.locator('[data-auto="house"]').click();
  await reopened.locator('#jobs').waitFor();
  await reopened.locator('[data-tab="train"]').click();
  await reopened.locator('[data-item="archer"]').click();
  assert.equal(await reopened.locator('#supply').innerText(), '14 / 16');
  assert.equal(await squad.count(), 3);
  stage = 'placing a paid order for tier II via the interactive tech tree';
  await page.keyboard.press('y');
  await reopened.locator('.tech-tree.live [data-item="ironclad"]').click();
  await reopened.locator('.promotion.busy[data-kind="ironclad"]').waitFor();
  assert.ok(await reopened.locator('[data-kind="pit"]').isDisabled());
  await shot('tech');
  await page.keyboard.press('y');
  stage = 'changing language in a paused match, then reopening the installed copy';
  await reopened.locator('#pause').click();
  const atPause = await reopened.locator('#time').innerText();
  await reopened.locator('#save').click();
  await reopened.locator('#save').filter({ hasText: 'Saved' }).waitFor();
  await reopened.locator('#tree').click();
  await reopened.locator('.tree-book [data-kind="volcano"]').waitFor();
  await reopened.locator('#back').click();
  await reopened.locator('#skills').click();
  await page.keyboard.press('w');
  await reopened.locator('.skills article[aria-pressed=true] kbd').filter({ hasText: 'W' }).waitFor();
  await reopened.locator('#back').click();
  assert.equal(await reopened.locator('#time').innerText(), atPause);
  for (const language of ['ko', 'ja', 'en', 'zh']) {
    await reopened.locator('#pauseLanguage').selectOption(language);
    assert.equal(await reopened.locator('#pauseLanguage').inputValue(), language);
    assert.equal(await reopened.locator('#time').innerText(), atPause);
    assert.equal(await reopened.locator('#supply').innerText(), '14 / 16');
  }
  await reopened.waitForFunction(
    async () =>
      (await cove.sql.query('SELECT value FROM preferences WHERE key=?', ['language']))[0]?.value === 'zh',
  );
  await reopened.locator('#resume').click();
  await shot('localized');
  stage = 'using shortcuts with a non-Latin input method';
  await reopened.locator('#overlay').dispatchEvent('keydown', { key: 'Process', code: 'KeyV' });
  await reopened.locator('[data-auto="house"]').waitFor();
  await reopened.locator('#overlay').dispatchEvent('keydown', { key: '\u315c', code: 'KeyN' });
  await reopened.locator('[data-item="archer"]').waitFor();
  await page.reload();
  const localized = await gameFrame();
  await localized.waitForFunction(() => document.documentElement.lang === 'zh-CN');
  assert.equal(await localized.locator('#language').inputValue(), 'zh');
  assert.ok(await localized.locator('#continue').isVisible());
  stage = 'restoring a pending tier upgrade from the saved campaign';
  await localized.locator('#continue').click();
  await expectWorld(localized);
  await localized.locator('[data-tab=tech]').click();
  await localized.locator('.tech-tree.live .promotion.busy[data-kind=ironclad]').waitFor();
  assert.equal(await localized.locator('#tierBadge').innerText(), 'I');
  stage = 'ordering a camp assault on the restored large battlefield';
  await page.keyboard.press('g');
  assert.equal(await localized.locator('#atlas [data-site]').count(), 24);
  await localized.locator('[data-site="0"]').click();
  await localized.locator('#march').click();
  await localized.locator('#modal').waitFor({ state: 'hidden' });
  const advance = async (seconds) => {
    const clock = await localized.locator('#time').innerText();
    await localized.waitForFunction(
      ([t, delay]) => {
        const toSeconds = (a) =>
          a
            .split(':')
            .map(Number)
            .reduce((m, s) => m * 60 + s, 0);
        return toSeconds(document.querySelector('#time').innerText) >= toSeconds(t) + delay;
      },
      [clock, seconds],
      { timeout: 60000 },
    );
  };
  stage = 'locking the nearby neutral with one click after walking into range';
  await advance(3);
  await localized.locator('[data-do="cast:0"]').click();
  assert.equal(await localized.locator('#intent').isVisible(), false);
  await localized.locator('[data-do="cast:0"] .shade').waitFor();
  stage = 'clearing the first camp on the expanded map';
  await localized.locator('#speed').click();
  await localized.locator('#speed').click();
  await advance(14);
  await page.keyboard.press('g');
  assert.equal(await localized.locator('#atlas [data-site="0"]').count(), 0);
  await page.keyboard.press('Escape');
  stage = 'visiting a merchant, trading and using a carried item';
  await localized.locator('#shopKey').click();
  if (await localized.locator('#travelShop').isVisible()) await localized.locator('#travelShop').click();
  await localized.locator('[data-buy=barrier]:enabled').click({ timeout: 25000 });
  await localized.locator('[data-task=useItem]').waitFor();
  const n = await localized.locator('#packBar .goods').count();
  assert.equal(await localized.locator('#outfitter .pocket').count(), 12);
  await localized.locator('[data-transfer]').click();
  assert.equal(await localized.locator('#packBar .goods').count(), n - 1);
  assert.equal(await localized.locator('.reserve .pocket[aria-pressed=true] .goods').count(), 1);
  await localized.locator('[data-transfer]').click();
  assert.equal(await localized.locator('#packBar .goods').count(), n);
  await shot('shop');
  await localized.locator('[data-task=useItem]').click();
  assert.equal(await localized.locator('#packBar .goods').count(), n - 1);
  await localized.locator('[data-buy=boots]').click();
  await localized.locator('[data-task=dropItem]').click();
  await localized.locator('[data-grab]').last().click();
  await localized.locator('[data-task=sellItem]').click();
  assert.equal(await localized.locator('#packBar .goods').count(), n - 1);
  stage = 'stacking consumables without filling more active slots';
  await localized.locator('[data-buy=mana]').click();
  await localized.locator('[data-buy=mana]').click();
  await localized.locator('#packBar .item-count').filter({ hasText: '×2' }).waitFor();
  await localized.locator('[data-transfer]').click();
  await localized.locator('.reserve .item-count').filter({ hasText: '×2' }).waitFor();
  await shot('reserve');
  await localized.locator('[data-transfer]').click();
  await localized.locator('[data-task=sellItem]').click();
  assert.equal(await localized.locator('#outfitter [aria-pressed=true].pocket .item-count').count(), 0);
  assert.equal(await localized.locator('#packBar .goods').count(), n);
  stage = 'switching between an army, automatic lanes and story checkpoints';
  const leave = async () => {
    await localized.locator('#quit').click();
    await localized.locator('#exit').click();
    await localized.locator('#switchMode').click();
  };
  await page.keyboard.press('Escape');
  await localized.locator('#pause').click();
  await leave();
  await localized.locator('[data-path="lanes"]').click();
  await localized.locator('#aboutMap').click();
  assert.equal(await localized.locator('#lands button[data-land]').count(), 4);
  await localized.locator('#lands [data-land="frost"]').click();
  await localized.locator('[data-brawl="true"]').click();
  await trackOpening(localized);
  await localized.locator('#start').click();
  await expectWorld(localized);
  assert.equal(await localized.locator('#muster, [data-prep="mid"]').count(), 0);
  await localized.locator('#masterySlot [data-prep="spend"]').click();
  await localized.locator('[data-prep="undo"]').click();
  await localized.locator('[data-prep="spend"]').click();
  await localized.locator('#arrival[data-plays="1"]').waitFor({ state: 'attached' });
  assert.equal(await localized.locator('#rally').getAttribute('data-plays'), '0');
  await localized.locator('[data-travel="0"]').click();
  await localized.locator('#rally[data-plays="1"]').waitFor({ state: 'attached' });
  await localized.locator('[data-prep]').waitFor({ state: 'detached' });
  await localized.locator('[data-travel="0"][aria-pressed=true]').waitFor();
  assert.equal(await localized.locator('#quick [data-quick="worker"]').count(), 0);
  await shot('fronts');
  await localized.locator('#pause').click();
  await localized.locator('#save').click();
  await localized.locator('[data-resume="lanes"]').waitFor({ state: 'attached' });
  await leave();
  await localized.locator('[data-path="story"]').click();
  await localized.locator('#start').click();
  await localized.locator('#checkpoint:not(:empty)').waitFor();
  await shot('prologue');
  assert.equal(await localized.locator('#rally').getAttribute('data-plays'), '1');
  await localized.locator('[data-answer="0"]').click();
  await localized.locator('[data-travel="goal"]').waitFor();
  await localized.locator('#rally[data-plays="2"]').waitFor({ state: 'attached' });
  await page.keyboard.press('g');
  await localized.locator('#atlas [data-objective="quest"]').click();
  await localized.locator('#march').click();
  await localized.waitForFunction(async () => {
    const rows = await cove.sql.query('SELECT data FROM adventures WHERE slot=? ORDER BY part', ['story']);
    return rows.length && !JSON.parse(rows.map((r) => r.data).join('')).story.dialog;
  });
  await page.reload();
  const restored = await gameFrame();
  assert.equal(await restored.locator('[data-resume]').count(), 3);
  await restored.locator('#switchMode').click();
  await restored.locator('[data-resume="story"]').click();
  await restored.locator('[data-travel="goal"]').waitFor();
  await expectWorld(restored);
  assert.equal(exceptions, 0, 'Uncaught browser exception');
  console.log('Vale installed, rendered, trained an archer and restored pending research after reload.');
}

try {
  await test();
} catch (error) {
  await shot('failure').catch(() => {});
  // Service and browser errors can contain private URLs or launch descriptors.
  console.error('Vale failed while ' + stage + ' (' + error.name + ').');
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (service?.pid && service.exitCode === null && service.signalCode === null) {
    const stopped = once(service, 'exit');
    service.kill('SIGTERM');
    await stopped;
  }
  await rm(home, { recursive: true, force: true });
}
