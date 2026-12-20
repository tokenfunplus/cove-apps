// Usage: node tests/cozy-cove-surfaces.mjs SERVICE [PREVIOUS.coveapp] CURRENT.coveapp
// Set PLAYWRIGHT_CORE to a module path if needed. COZY_SHOTS enables screenshots.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const [, , binary, archive, upgrade] = process.argv;
const previous = upgrade ? archive : null;
const current = upgrade ?? archive;
assert(
  binary && current,
  'Provide the local service and a Cozy Cove archive.',
);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const shots = process.env.COZY_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const home = await mkdtemp(join(tmpdir(), 'cozy-cove-test-'));
let service, browser, active;
const prompt = 'What should I collect next to repair the lighthouse?';
let received = false;
const fixture = createServer(async (req, res) => {
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ data: [{ id: 'island-review' }] }));
  }
  let body = '';
  for await (const chunk of req) body += chunk;
  if (body.includes(prompt) && body.includes('Harvest 1') && body.includes('Coins 24')) received = true;
  res.writeHead(200, { 'Content-Type': 'text/event-stream' });
  const content = 'Gather timber in Maple Woods and iron at Crystal Ridge.';
  res.end('data: ' + JSON.stringify({ choices: [{ delta: { content } }] }) + '\n\ndata: [DONE]\n\n');
});

async function shot(name) {
  if (!shots) return;
  await active.waitForTimeout(400);
  if (name.startsWith('card')) {
    await active
      .locator('.browser-app-frame-inline>iframe')
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  }
  await active.screenshot({ path: join(shots, name + '.png') });
}

async function checkPanelRows(view) {
  const problems = await view.evaluate(() => {
    const issues = [];
    function button(id) {
      const el = document.getElementById(id);
      const rect = el.getBoundingClientRect();
      const { x, y, width, height, right, bottom } = rect;
      if (!width || !height || x < 0 || y < 0 || right > innerWidth || bottom > innerHeight) {
        issues.push(id + ' hidden or clipped');
      } else if (!el.contains(document.elementFromPoint(x + width / 2, y + height / 2))) {
        issues.push(id + ' covered');
      }
      return rect;
    }
    for (const ids of [
      ['date', 'wallet', 'worldMap', 'scraps', 'menuToggle'],
      ['routeAction', 'toolToggle'],
    ]) {
      const row = ids.map(button).sort((a, b) => a.x - b.x);
      if (Math.max(...row.map((r) => r.top)) >= Math.min(...row.map((r) => r.bottom))) {
        issues.push(ids.join(', ') + ' wrap onto multiple rows');
      }
      if (row.some((r, i) => i && row[i - 1].right > r.left + 0.5)) {
        issues.push(ids.join(', ') + ' overlap');
      }
    }
    button('visitor');
    return issues;
  });
  assert.deepEqual(problems, [], 'The compact island controls should fit on one unobstructed row per edge');
}

async function run() {
  fixture.listen(0, '127.0.0.1');
  await once(fixture, 'listening');
  service = spawn(
    binary,
    [
      '--port',
      process.env.COZY_PORT || '19547',
      '--data-dir',
      home,
      '--control-token',
      randomUUID(),
      '--insecure-file-secret-store',
    ],
    {
      env: { ...process.env, COVE_DATA_DIR: home, COVE_INSECURE_FILE_SECRET_STORE: '1' },
      stdio: ['ignore', 'pipe', 'ignore'],
    },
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
  const headers = { 'X-Cove-Session-Token': session, Origin: url };
  const api = async (path, method = 'GET', body) => {
    const form = body instanceof FormData;
    const res = await fetch(url + '/api/' + path, {
      method,
      headers: form ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: form ? body : JSON.stringify(body),
    });
    assert.ok(res.ok, method + ' ' + path + ' returned ' + res.status);
    if (res.status !== 204) return res.json();
  };
  headers['X-Cove-CSRF-Token'] = (await api('session')).csrf_token;
  assert.equal((await api('browser-apps')).apps.length, 0);
  async function install(archive, target = '', grants = ['chat.attach']) {
    const form = new FormData();
    form.set('archive', new Blob([await readFile(archive)]), 'Cozy-Cove.coveapp');
    const preview = await api('browser-apps/import', 'POST', form);
    return api('browser-apps/install', 'POST', {
      preview: preview.id,
      target,
      name: grants.length ? 'Cozy Cove' : 'Cozy Cove (offline)',
      grants,
    });
  }
  const model = await api('models', 'POST', {
    kind: 'openai_compatible',
    name: 'Local review',
    endpoint: 'http://127.0.0.1:' + fixture.address().port,
    auth_method: 'bearer',
    secret: randomUUID(),
  });
  await api('settings', 'PATCH', {
    ...(await api('settings')),
    active_model_set: [{ provider_id: model.id, model_id: 'island-review' }],
  });

  browser = await chromium.launch({ channel: 'chrome', headless: true });
  async function open(path, reducedMotion = 'reduce') {
    const p = (active = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion,
    }));
    await p.route('**/*', (r) =>
      r
        .request()
        .url()
        .startsWith(url + '/')
        ? r.continue()
        : r.abort(),
    );
    p.setDefaultTimeout(10000);
    await p.goto(url + path + '#cove-session=' + encodeURIComponent(session));
    return p;
  }
  async function frame(surface, ready) {
    const owner = {
      page: '.browser-app-frame>iframe',
      panel: '.app-side-panel .browser-app-frame>iframe',
      inline: '.browser-app-frame-inline>iframe',
    }[surface];
    const element = active.frameLocator(owner).first().locator('iframe').first();
    const view = await (await element.elementHandle()).contentFrame();
    await view.waitForSelector(ready);
    assert.equal(await view.evaluate(() => cove.ui.getContext().surface), surface);
    return view;
  }
  async function expectIsland(view, values) {
    // Read through the installed SDK to verify committed progress, independent of animations.
    await view.waitForFunction(
      async (expected) => {
        const [row] = await cove.sql.query('SELECT body FROM island WHERE id=1');
        const saved = JSON.parse(row.body);
        return Object.entries(expected).every(([name, value]) => saved[name] === value);
      },
      values,
      { polling: 200 },
    );
  }
  const old = await install(previous ?? current);
  const path = '/apps/' + old.id;
  const first = await open(path);
  const original = await frame('page', 'nav [data-do="pet"]');
  await original.click('nav [data-do="pet"]');
  await expectIsland(original, { bond: 1, pet: true });
  await shot('previous');
  await first.close();
  if (previous) {
    const updated = await install(current, old.id);
    assert.equal(updated.id, old.id);
  }
  const standalone = await open(path);
  const game = await frame('page', '#routeAction');
  await expectIsland(game, { day: 1, bond: 1, pet: true, picked: 0 });
  await game.waitForSelector('#actions [data-do="pet"]');
  await shot('standalone');
  await game.press('#worldMap', 'Enter');
  await game.waitForSelector('#regions .here:focus');
  await game.press('#regions .here', 'ArrowRight');
  await game.waitForSelector('#regions button:focus:not(.here)');
  await shot('map');
  await game.press('#regions button:focus', 'Escape');
  await game.waitForSelector('#worldMap:focus');
  await standalone.close();
  console.log('Verified saved progress and keyboard navigation on reopening.');

  const chat = await open('/');
  await chat.getByText('Start a new conversation', { exact: true }).click();
  const composer = chat.locator('#generation-input');
  async function mention() {
    await composer.fill('@Cozy');
    await chat.locator('[role=listbox][aria-label="Installed apps"] [role=option]').first().click();
    return chat.locator('[role=dialog]');
  }
  const review = await mention();
  await review.getByRole('button', { name: 'Close', exact: true }).click();
  const panel = await frame('panel', '#routeAction');
  const divider = chat.locator('.app-panel-resize');
  for (let i = 0; i < 7; i++) await divider.press('ArrowRight');
  assert.equal(await divider.getAttribute('aria-valuenow'), '320');
  await panel.waitForFunction(() => innerWidth <= 320);
  await shot('panel320');
  const fits = async (view) => {
    assert.ok(
      await view.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'No horizontal overflow',
    );
  };
  const setTheme = async (view, theme) => {
    await chat.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    await view.waitForFunction((value) => document.documentElement.dataset.coveTheme === value, theme);
  };
  await fits(panel);
  const compact = (await panel.locator('#menuToggle').count()) > 0;
  if (compact) {
    await panel.waitForSelector('#toolToggle');
    await panel.waitForSelector('#menuToggle');
    await panel.waitForSelector('#visitor');
    assert.equal(await panel.isVisible('#actions'), false);
    assert.equal(await panel.isVisible('#quickMenu'), false);
    await checkPanelRows(panel);
    await panel.press('#toolToggle', 'Enter');
    await panel.waitForSelector('#tray #actions [data-do="pet"]');
    await panel.waitForSelector('#tray #tend [data-bed="0"]');
    await shot('panel-tools');
    await panel.press('#actions [data-do="pet"]', 'Escape');
    await panel.waitForSelector('#tray', { state: 'hidden' });
    await panel.waitForSelector('#toolToggle:focus');
  }
  const route = panel.locator('#routeAction');
  await route.filter({ hasText: /pick a carrot/i }).waitFor();
  const routeTop = () => route.evaluate((el) => Math.round(el.getBoundingClientRect().top));
  const y = await routeTop();
  await route.press('Enter');
  await expectIsland(panel, { picked: 1, delivered: false });
  await route.filter({ hasText: /deliver to mira/i }).waitFor();
  assert.ok(await route.evaluate((el) => el === document.activeElement));
  assert.equal(await routeTop(), y);
  if (compact) await checkPanelRows(panel);
  await shot('panel-picked');
  await route.click();
  await expectIsland(panel, { delivered: true, coins: 24, letters: 1 });
  await setTheme(panel, 'dark');
  if (compact) {
    await panel.press('#menuToggle', 'Enter');
    for (const id of ['book', 'language', 'audio', 'courier', 'boardwalk', 'kit']) {
      await panel.waitForSelector('#quickMenu #' + id);
    }
    await shot('panel-menu');
    for (const sound of [false, true]) {
      await panel.click('#audio');
      await expectIsland(panel, { sound });
      assert.ok(await panel.isVisible('#quickMenu #audio'));
    }
  }
  await panel.click('#language');
  await panel.waitForFunction(() => document.documentElement.lang.startsWith('zh'));
  if (compact) {
    assert.ok(await panel.isVisible('#quickMenu #language'));
    await panel.press('#language', 'Escape');
    await panel.waitForSelector('#quickMenu', { state: 'hidden' });
    await panel.waitForSelector('#menuToggle:focus');
    await checkPanelRows(panel);
  }
  await fits(panel);
  await shot('panel-dark-zh');
  await panel.click('#toolToggle');
  await panel.click('#actions [data-do="fish"]');
  const remaining = panel.locator('#fishing small');
  await remaining.waitFor();
  const contrast = await remaining.evaluate((label) => {
    function luminance(color) {
      const [r, g, b] = color.match(/[0-9]+/g).slice(0, 3).map((v) => {
        const channel = Number(v) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    }
    const ink = luminance(getComputedStyle(label).color);
    const background = luminance(getComputedStyle(label.closest('#fishing')).backgroundColor);
    return (Math.max(ink, background) + 0.05) / (Math.min(ink, background) + 0.05);
  });
  assert.ok(contrast >= 4.5, 'Remaining casts must be readable on the dark fishing bar');
  console.log('Dark fishing contrast', contrast.toFixed(2));
  await shot('fishing-dark');
  await panel.click('#fishing [data-do="stop"]');
  await panel.waitForSelector('#toolToggle:focus');
  if (compact) await panel.click('#menuToggle');
  await panel.click('#language');
  await panel.waitForFunction(() => document.documentElement.lang.startsWith('en'));
  if (compact) assert.ok(await panel.isVisible('#quickMenu #book'));
  await panel.click('#book');
  const sheet = panel.locator('dialog[open]');
  await sheet.locator('[data-do="log"]').scrollIntoViewIfNeeded();
  if (compact) assert.equal(await panel.isVisible('#quickMenu'), false);
  await sheet.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  const scroll = await sheet.evaluate((el) => el.scrollTop);
  assert.ok(scroll > 0, 'Field book is scrollable in a narrow panel');
  await shot('panel-book');
  await sheet.press('Escape');
  await sheet.waitFor({ state: 'hidden' });
  await setTheme(panel, 'light');
  await chat.click('[aria-label="Close app panel"]');
  console.log('Completed the farm delivery and switched language and theme in the 320 px panel.');

  await mention();
  await review.getByText('Load records for review', { exact: true }).click();
  const record = review.locator('[role=checkbox]');
  await record.waitFor();
  assert.equal(await record.count(), 1);
  await record.click();
  await review.getByText('Attach 1 selected record', { exact: true }).click();
  await composer.fill(prompt);
  await chat.click('button[aria-label="Send message"]');
  const interactive = chat.getByText('Open interactive view', { exact: true });
  await interactive.waitFor();
  await chat.waitForSelector('button[aria-label="Stop generation"]', { state: 'detached' });
  assert.ok(received, 'The loopback fixture received the prompt and reviewed progress');
  await chat.click('[aria-label="Close app panel"]');
  await interactive.click();
  const card = await frame('inline', '#harvest');
  await card.waitForFunction(() => document.querySelector('#harvest').textContent.trim() === '1');
  const frozen = await card.evaluate(() => cove.ui.getContext().snapshot);
  assert.equal(frozen.items.length, 1);
  assert.ok(await card.evaluate(() => cove.ui.getContext().readOnly));
  assert.match(await card.innerText('#day'), /Day 1/);
  await fits(card);
  await shot('card');
  const face = await card.innerText('body');
  await card.press('#flip', 'Enter');
  assert.ok(await card.evaluate(() => document.activeElement?.id === 'flip'));
  assert.notEqual(await card.innerText('body'), face);
  await setTheme(card, 'dark');
  await card.click('#language');
  await card.waitForFunction(() => document.documentElement.lang.startsWith('zh'));
  await fits(card);
  await shot('card-dark-zh');
  await card.click('#language');
  await card.press('#open', 'Enter');
  const live = await frame('panel', '#routeAction');
  for (let i = 0; i < 7; i++) await divider.press('ArrowRight');
  await live.waitForFunction(() => innerWidth <= 320);
  await expectIsland(live, { picked: 1, delivered: true, bond: 1 });
  if (compact) await live.click('#toolToggle');
  await live.press('#tend [data-bed="1"]', 'ArrowLeft');
  await live.waitForSelector('#tend [data-bed="0"]:focus');
  await live.press('#tend [data-bed="0"]', 'Enter');
  await expectIsland(live, { picked: 2, delivered: true });
  await shot('live-edit');
  await chat.reload();
  await interactive.click();
  const reopened = await frame('inline', '#harvest');
  assert.deepEqual(await reopened.evaluate(() => cove.ui.getContext().snapshot), frozen);
  assert.equal((await reopened.innerText('#harvest')).trim(), '1');
  await shot('card-reopened');
  await chat.close();
  console.log('Reopened the saved postcard after a live harvest and verified the original snapshot.');

  const fresh = await install(current, '', []);
  assert.notEqual(fresh.id, old.id);
  const page = await open('/apps/' + fresh.id, 'no-preference');
  const start = await frame('page', '#guide');
  await expectIsland(start, { day: 1, picked: 0, bond: 0, coins: 12 });
  await shot('first-open');
  const stalePage = await open('/apps/' + fresh.id, 'no-preference');
  const stale = await frame('page', '#guide');
  active = page;
  await start.click('#guide');
  await expectIsland(start, { picked: 1 });
  await start
    .locator('#routeAction')
    .filter({ hasText: /deliver to mira/i })
    .waitFor();
  await shot('first-harvest');
  await page.close();
  console.log('Opened a separate fresh copy without permissions and harvested the first carrot.');

  // Align the camera with the west bridge and cross on foot in the stale copy.
  // Map travel alone would miss the automatic region entry on each animation frame.
  active = stalePage;
  const canvas = stale.locator('#island');
  const b = await canvas.boundingBox();
  const x = b.x + 0.34 * b.width, yCenter = b.y + b.height / 2;
  await stalePage.mouse.move(x, yCenter);
  await stalePage.mouse.down();
  await stalePage.mouse.move(x + b.width * 0.32 / 1.82, yCenter, { steps: 9 });
  await stalePage.mouse.up();
  await canvas.focus();
  await stalePage.keyboard.down('a');
  const retry = stale.locator('#load [data-do="retry"]');
  try {
    await retry.waitFor();
  } finally {
    await stalePage.keyboard.up('a');
  }
  const originalButton = await retry.elementHandle();
  await shot('stale-crossing');
  await stalePage.waitForTimeout(350);
  assert.ok(await originalButton.evaluate((b) => b.isConnected && b === document.activeElement),
    'The recovery button must retain its identity and keyboard focus');
  await Promise.all([
    stalePage.waitForEvent('framenavigated', (frame) => frame === stale),
    originalButton.click({ delay: 160 }),
  ]);
  const restored = await frame('page', '#routeAction');
  await restored.locator('#routeAction').filter({ hasText: /deliver to mira/i }).waitFor();
  await expectIsland(restored, { picked: 1, delivered: false, coins: 12 });
  await restored.click('#routeAction');
  await expectIsland(restored, { picked: 1, delivered: true, coins: 24 });
  await stalePage.close();
  console.log('Recovered from a stale bridge crossing in one click and delivered the saved carrot.');
}

try {
  await run();
} catch (error) {
  if (active && !active.isClosed()) await shot('failed').catch(() => {});
  // Keep one-time URLs and private session information out of diagnostics.
  const summary = error.message
    .replace(/https?:\S+/g, '[local address]')
    .split('\n')
    .slice(0, 6);
  console.error(summary.join('\n'));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  fixture.close();
  if (service && service.exitCode === null) {
    const exit = once(service, 'exit');
    service.kill('SIGTERM');
    await exit;
  }
  await rm(home, { recursive: true, force: true });
}
