// Usage: node tests/fluff-factory-installed.mjs SERVICE PREVIOUS.coveapp CANDIDATE.coveapp
// Set PLAYWRIGHT_CORE to a local module path if it isn't installed alongside this test.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const [, , binary, previous, candidate] = process.argv;
assert(binary && previous && candidate, 'Provide a service, previous archive and candidate archive.');
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const home = await mkdtemp(join(tmpdir(), 'fluff-check-'));
let service, browser;
let stage = 'launch';
async function run() {
  service = spawn(
    binary,
    [
      '--port',
      '19559',
      '--data-dir',
      home,
      '--control-token',
      randomUUID(),
      '--insecure-file-secret-store',
    ],
    {
      env: { ...process.env, COVE_DATA_DIR: home, COVE_INSECURE_FILE_SECRET_STORE: '1' },
      stdio: ['ignore', 'pipe', 'ignore'],
    }
  );
  const lines = createInterface({ input: service.stdout });
  const [line] = await once(lines, 'line', { signal: AbortSignal.timeout(18000) });
  const { url, launch_token } = JSON.parse(line);
  assert.equal(new URL(url).hostname, '127.0.0.1');
  const launch = await fetch(url + '/launch?token=' + encodeURIComponent(launch_token), {
    redirect: 'manual',
  });
  assert.equal(launch.status, 303);
  const session = new URLSearchParams(launch.headers.get('location').split('#')[1]).get('cove-session');
  const headers = { 'X-Cove-Session-Token': session, Origin: url };
  async function api(path, body) {
    const form = body instanceof FormData;
    const response = await fetch(url + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: form ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: form ? body : JSON.stringify(body),
    });
    if (!response.ok) throw new Error(path + ' returned ' + response.status);
    return response.json();
  }
  headers['X-Cove-CSRF-Token'] = (await api('session')).csrf_token;
  assert.equal((await api('browser-apps')).apps.length, 0);
  async function install(archive, target = '', grants = ['files.save']) {
    const form = new FormData();
    form.set('archive', new Blob([await readFile(archive)]), 'Fluff-Factory.coveapp');
    const preview = await api('browser-apps/import', form);
    return api('browser-apps/install', {
      preview: preview.id,
      target,
      name: grants.length ? 'Fluff Factory' : 'Fresh copy',
      grants,
    });
  }
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  async function open(id, ready = '#trait') {
    const page = await browser.newPage({ viewport: { width: 1270, height: 850 }, reducedMotion: 'reduce' });
    await page.route('**/*', (r) =>
      r
        .request()
        .url()
        .startsWith(url + '/')
        ? r.continue()
        : r.abort()
    );
    page.setDefaultTimeout(18000);
    await page.goto(url + '/apps/' + id + '#cove-session=' + encodeURIComponent(session));
    const inner = page.frameLocator('.browser-app-frame>iframe').first().locator('iframe').first();
    const app = await (await inner.elementHandle()).contentFrame();
    await app.waitForSelector(ready);
    assert.equal(await app.locator('#storageNotice').isVisible(), false);
    return { page, app };
  }
  async function committed(app, step) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const done = await app.evaluate(async (step) => {
        const [row] = await window.cove.sql.query('SELECT body FROM settings WHERE id=1');
        const data = JSON.parse(row.body);
        return step === 'saved'
          ? data?.toys?.[1]?.name === 'Pebble' && !data.draft
          : data?.draft?.step === step && data.draft.toy.name === 'Marble';
      }, step);
      if (done === true) return;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    assert.fail('The new revision was not committed.');
  }
  stage = 'previous installation';
  const old = await install(previous);
  const prior = await open(old.id);
  stage = 'make a toy';
  await prior.app.click('#create');
  await prior.app.click('#samples button:nth-child(2)');
  await prior.app.click('#sew');
  await prior.app.click('#matchFill');
  await prior.app.click('#pins');
  await prior.app.click('#auto');
  await prior.app.fill('#toyName', 'Pebble');
  await prior.app.click('#finish');
  await committed(prior.app, 'saved');
  const stored = async (app) =>
    app.evaluate(
      async () => JSON.parse((await cove.sql.query('SELECT body FROM settings WHERE id=1'))[0].body).toys[1]
    );
  const before = await stored(prior.app);
  await prior.page.close();
  stage = 'update in place';
  const updated = await install(candidate, old.id);
  assert.equal(updated.id, old.id);
  const work = await open(updated.id);
  assert.equal(await work.app.textContent('#name'), 'Pebble');
  assert.deepEqual(await stored(work.app), before);
  console.log('In-place update retained the pattern, face and birth record.');
  stage = 'export birth card';
  await work.app.click('#birth');
  await work.app.waitForFunction(() => document.getElementById('certificateImage').naturalWidth === 1200);
  if (await work.app.evaluate(() => cove.supports('media.export'))) {
    await work.app.click('#saveCard');
    await work.page.getByRole('button', { name: 'Cancel', exact: true }).last().click();
    await work.app.click('#saveCard');
    const downloaded = work.page.waitForEvent('download');
    await work.page.getByRole('button', { name: 'Download file', exact: true }).click();
    const file = await downloaded;
    const bytes = await readFile(await file.path());
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG');
    assert.equal(bytes.readUInt32BE(16), 1200);
    assert.equal(bytes.readUInt32BE(20), 1600);
    console.log('Host export cancellation, retry and PNG dimensions passed.');
  } else {
    assert.ok(await work.app.locator('#saveCard').isHidden());
    console.log('Host has no media export. Manual save fallback passed.');
  }
  await work.app.click('#certificate .close');
  stage = 'draft commit';
  await work.app.click('#edit');
  await work.app.waitForSelector('#draftState[data-state=saved]');
  await work.app.fill('#toyName', 'Marble');
  await work.app.waitForSelector('#draftState[data-state=saved]');
  await committed(work.app, 'face');
  await work.page.close();
  stage = 'draft recovery';
  const recovered = await open(updated.id, '#finish');
  assert.equal(await recovered.app.inputValue('#toyName'), 'Marble');
  await recovered.app.click('#leave');
  await recovered.app.click('#yes');
  await committed(recovered.app, 'saved');
  assert.deepEqual(await stored(recovered.app), before);
  await recovered.page.close();
  console.log('Draft recovery and discard preserved the original plush.');
  stage = 'fresh installation';
  const fresh = await install(candidate, '', []);
  const standalone = await open(fresh.id);
  assert.equal(await standalone.app.inputValue('#language'), 'en');
  assert.equal(await standalone.app.textContent('#name'), 'Mochi');
  await standalone.app.click('#claw');
  await standalone.app.click('#challenge');
  await standalone.app.click('#roundMain');
  await standalone.app.waitForSelector('#arcade.inRound');
  assert.equal(await standalone.app.textContent('#tries'), '05');
  assert.ok(await standalone.app.locator('#grab').isDisabled());
  console.log('Fresh copy launches in English with no grants and a separate toy box.');
  stage = 'five-grab challenge';
  const { page, app } = standalone;
  const glass = app.locator('#machineView');
  const { x, y, width, height } = await glass.boundingBox();
  const origin = [x + width * 0.22, y + height * 0.68];
  await page.mouse.click(x + width * 0.68, y + height * 0.44);
  assert.ok(await app.locator('#grab').isDisabled());
  for (let turn = 1; turn <= 5; turn++) {
    await page.mouse.move(...origin);
    await page.mouse.down();
    await page.mouse.move(x + width * (0.4 + turn * 0.07), y + height * (turn % 2 ? 0.44 : 0.66), {
      steps: 6,
    });
    await page.mouse.up();
    await app.waitForSelector('#arcade[data-aim=steady]');
    await app.click('#grab');
    await app.waitForFunction(
      (n) => document.querySelectorAll('#punches .missed, #punches .hit').length === n,
      turn,
      { timeout: 35000 }
    );
    assert.equal(Number(await app.textContent('#tries')), 5 - turn);
    assert.ok(await app.locator('#grab').isDisabled());
  }
  const score = Number(await app.textContent('#wins'));
  assert.equal(await app.locator('#roundSlots .hit').count(), score);
  assert.equal(await app.locator('#roundSlots .missed').count(), 5 - score);
  await app.click('#roundPrint');
  await app.waitForFunction(() => document.getElementById('print').naturalHeight === 1600);
  await app.click('#photograph .close');
  await app.click('#roundMain');
  assert.equal(await app.textContent('#tries'), '05');
  await app.click('#arcadeClose');
  await app.click('#roundFree');
  assert.ok(await app.locator('#choosePrizes').isVisible());
  console.log('All five grabs resolved, the ticket matched the score and free play resumed.');
}
try {
  await run();
} catch (error) {
  // Avoid printing UI traces or URLs containing the temporary session.
  console.error('Installation check failed at ' + stage + ' (' + error.name + ').');
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (service?.pid && service.exitCode === null) {
    const exit = once(service, 'exit');
    service.kill('SIGTERM');
    await exit;
  }
  await rm(home, { recursive: true, force: true });
}
