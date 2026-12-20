// Run with PLAYWRIGHT_CORE set to a playwright-core installation and pass an Orrery archive.
// ORRERY_SHOTS=1 additionally captures the disposable test session under shots/.
// Based on cove-apps/tests/cozy-cove-surfaces.mjs, using the installed service.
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

const binary = process.env.COVE_LOCAL_SERVICE || '/Applications/Cove.app/Contents/Resources/cove-local-service';
const archive = process.argv[2] || join(import.meta.dirname, '../.artifacts/orrery-play/Orrery.coveapp');
const shots = join(import.meta.dirname, '../.artifacts/orrery-shots');
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_CORE ||
  'playwright-core',
);
const home = await mkdtemp(join(tmpdir(), 'orrery-cove-'));
const prompt = 'Where do the ice jets on Enceladus come from?';
const requests = [];
const modelId = 'atlas-test';
const fixture = createServer(async (req, res) => {
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ data: [{ id: modelId }] }));
  }
  let body = '';
  for await (const chunk of req) body += chunk;
  requests.push(body);
  res.writeHead(200, { 'Content-Type': 'text/event-stream' });
  const content = 'Ice and water vapor escape through cracks near the south pole of Enceladus.';
  res.end('data: ' + JSON.stringify({ choices: [{ delta: { content } }] }) + '\n\ndata: [DONE]\n\n');
});
let browser, service, page, step;
const pageErrors = [];
function checkpoint(name) {
  step = name;
  console.log(name);
}

async function shot(name) {
  if (process.env.ORRERY_SHOTS !== '1') return;
  await mkdir(shots, { recursive: true });
  if (name === 'inline' || name === 'reopened') {
    await page.locator('.browser-app-frame-inline>iframe').first().scrollIntoViewIfNeeded();
  }
  await page.waitForTimeout(450);
  await page.screenshot({ path: join(shots, 'installed-' + name + '.png') });
}

async function frame(surface, ready) {
  const owner = {
    page: '.browser-app-frame>iframe',
    panel: '.app-side-panel .browser-app-frame>iframe',
    inline: '.browser-app-frame-inline>iframe',
  }[surface];
  const iframe = page.frameLocator(owner).first().locator('iframe').first();
  const view = await (await iframe.elementHandle()).contentFrame();
  await view.waitForSelector(ready);
  await view.waitForFunction((kind) => globalThis.cove?.ui.getContext().surface === kind, surface);
  assert.ok(await view.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'App overflows its container');
  return view;
}

async function checkMoonLabel(atlas) {
  const gate = atlas.locator('#moonGate');
  const label = gate.locator('span');
  // Playwright considers transparent elements visible. Check the painted opacity.
  const waitForOpacity = opacity => atlas.waitForFunction(value => {
    const span = document.querySelector('#moonGate span');
    return span && getComputedStyle(span).opacity === value;
  }, opacity);
  assert.match(await label.innerText(), /Enceladus/);
  assert.equal(await label.evaluate(span => getComputedStyle(span).opacity), '0',
    'The moon label should be hidden before interaction');
  await gate.hover();
  await waitForOpacity('1');
  const brand = atlas.locator('#brand');
  await brand.hover();
  await waitForOpacity('0');
  await brand.press('Shift+Tab');
  await atlas.waitForSelector('#moonGate:focus-visible');
  await waitForOpacity('1');
}

async function checkNebulaFlight(atlas, id) {
  checkpoint('Checking pause, resume and reset in ' + id + '.');
  await atlas.waitForSelector('#stage[data-object="' + id + '"]');
  const progress = () => atlas.locator('#traverse').evaluate(button =>
    parseFloat(button.style.getPropertyValue('--passage')));
  const waitForAdvance = previous => atlas.waitForFunction(start => {
    const button = document.getElementById('traverse');
    return parseFloat(button.style.getPropertyValue('--passage')) > start + 3;
  }, previous);
  await atlas.waitForSelector('#traverse[aria-label="Fly through"]');
  assert.equal(await progress(), 0);
  await atlas.click('#traverse');
  await atlas.waitForSelector('#traverse[aria-label="Pause flight"]');
  await waitForAdvance(0);
  await atlas.click('#traverse');
  await atlas.waitForSelector('#traverse[aria-label="Resume flight"]');
  const paused = await progress();
  assert.ok(paused > 0 && paused < 100, 'Expected a partially completed flight in ' + id);
  await atlas.waitForTimeout(300);
  assert.equal(await progress(), paused, 'Flight continued while paused in ' + id);
  await atlas.click('#traverse');
  await atlas.waitForSelector('#traverse[aria-label="Pause flight"]');
  await waitForAdvance(paused);
  await atlas.click('#reset');
  await atlas.waitForSelector('#traverse[aria-label="Fly through"]');
  await atlas.waitForTimeout(300);
  assert.equal(await progress(), 0, 'Reset did not stop the flight at the start of ' + id);
}

async function explore(atlas) {
  await atlas.waitForSelector('#stage[data-object="saturn"]');
  assert.ok(await atlas.locator('canvas#stage').evaluate(canvas => {
    const gl = canvas.getContext('webgl2');
    return gl && !gl.isContextLost() && gl.drawingBufferWidth > 0 && gl.drawingBufferHeight > 0;
  }), 'Expected a working WebGL stage');
  await shot('saturn');
  checkpoint('Checking pause, the A ring, Enceladus, the polar flyby and both changes of scale.');
  await atlas.click('#dive');
  await atlas.waitForFunction(() => Number(document.getElementById('altitude').value) >= 300);
  await atlas.click('#dive');
  await atlas.waitForSelector('#dive[aria-label="Resume dive"]');
  const depth = await atlas.locator('#altitude').inputValue();
  await atlas.waitForTimeout(250);
  assert.equal(await atlas.locator('#altitude').inputValue(), depth);
  await atlas.click('#dive');
  await atlas.waitForSelector('#moonGate');
  await shot('rings');
  await atlas.click('#save');
  await atlas.waitForSelector('#save[aria-pressed="true"]');
  await checkMoonLabel(atlas);
  await atlas.locator('#moonGate').press('Enter');
  await atlas.waitForSelector('#dive[aria-label="Skim the plumes"]');
  await atlas.waitForSelector('#save[aria-pressed="false"]');
  await shot('enceladus');
  await atlas.click('#save');
  await atlas.waitForSelector('#save[aria-pressed="true"]');
  await atlas.click('#dive');
  await atlas.waitForSelector('#dive[aria-label="Leave Saturn"]');
  await shot('south-pole');
  await atlas.click('#dive');
  await atlas.waitForSelector('#widen[aria-label="Fly to Milky Way"]');
  await shot('system');
  await atlas.click('#widen');
  await atlas.waitForSelector('#stage[data-object="galaxy"]');
  await atlas.waitForSelector('#home:not([hidden])');
  await shot('galaxy');
  await atlas.click('#widen');
  await atlas.waitForSelector('#stage[data-object="drift"]');
  await atlas.waitForSelector('#depth:not([hidden])');
  await atlas.click('#pillars');
  await atlas.waitForSelector('#stage[data-object="pillars"]');
  await shot('pillars');
  await atlas.click('#visible');
  await atlas.waitForFunction(() => {
    const button = document.getElementById('visible');
    return button && (!button.hasAttribute('aria-pressed') || button.getAttribute('aria-pressed') === 'true');
  });
  await shot('visible');
  await checkNebulaFlight(atlas, 'pillars');
  for (const id of ['helix', 'crab']) {
    await atlas.click('#search');
    await atlas.click('[data-id="' + id + '"]');
    await checkNebulaFlight(atlas, id);
  }
  checkpoint('Checking the black hole, free flight, distances and a star hunt.');
  await atlas.click('#search');
  await atlas.click('[data-id="abyss"]');
  await atlas.click('#visible');
  await atlas.click('#infrared');
  await shot('abyss');
  await atlas.click('#drift');
  await atlas.waitForSelector('#depth:not([hidden])');
  await shot('drift');
  await atlas.click('#depth');
  await atlas.waitForSelector('canvas[data-object="shape-Ori"]');
  await atlas.click('#face');
  await atlas.waitForTimeout(960);
  await atlas.click('#profile');
  await atlas.waitForTimeout(960);
  await shot('distances');
  await atlas.click('#backSky');
  await atlas.click('#fly');
  await atlas.waitForSelector('#hunt:not([hidden])');
  await atlas.click('#surprise');
  await atlas.waitForFunction(()=>document.querySelector('#task').textContent.includes('Located'));
  await atlas.click('#abandon');
  await atlas.click('#cruise');
  await atlas.waitForTimeout(550);
  await atlas.click('#cruise');
  await atlas.click('#log');
  assert.equal(await atlas.locator('[data-sign]').count(),88);
  assert.ok(await atlas.locator('[data-sign].found').count()>=2);
  await atlas.click('#close');
}

async function run() {
  checkpoint('Starting a temporary Cove instance and loopback model fixture.');
  const bytes = await readFile(archive);
  fixture.listen(0, '127.0.0.1');
  await once(fixture, 'listening');
  service = spawn(binary, [
    '--port', '19554', '--data-dir', home, '--control-token', randomUUID(), '--insecure-file-secret-store',
  ], {
    env: { ...process.env, COVE_DATA_DIR: home, COVE_INSECURE_FILE_SECRET_STORE: '1' },
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const lines = createInterface({ input: service.stdout });
  const [line] = await once(lines, 'line', { signal: AbortSignal.timeout(15000) });
  const { url, launch_token } = JSON.parse(line);
  assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/);
  const launch = await fetch(url + '/launch?token=' + encodeURIComponent(launch_token), { redirect: 'manual' });
  assert.equal(launch.status, 303);
  const session = new URLSearchParams(launch.headers.get('location').split('#')[1]).get('cove-session');
  assert.ok(session);
  const headers = { 'X-Cove-Session-Token': session, Origin: url };
  async function api(path, method = 'GET', body) {
    const form = body instanceof FormData;
    const res = await fetch(url + '/api/' + path, {
      method, redirect: 'error',
      headers: form ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: form ? body : JSON.stringify(body),
    });
    assert.ok(res.ok, method + ' ' + path + ' returned ' + res.status);
    if (res.status !== 204) return res.json();
  }
  headers['X-Cove-CSRF-Token'] = (await api('session')).csrf_token;
  assert.equal((await api('browser-apps')).apps.length, 0);
  checkpoint('Installing the packaged Orrery copy with Chat and speech access.');
  const form = new FormData();
  form.set('archive', new Blob([bytes]), 'Orrery.coveapp');
  const preview = await api('browser-apps/import', 'POST', form);
  assert.equal(preview.manifest.publisher, 'cove');
  assert.equal(preview.manifest.app, 'orrery');
  const app = await api('browser-apps/install', 'POST', {
    preview: preview.id, target: '', name: 'Orrery', grants: ['chat.attach', 'speech.speak'],
  });
  assert.ok(app.grants.includes('chat.attach') && app.grants.includes('speech.speak'),
    'Expected both reviewed grants on the installed copy');
  const model = await api('models', 'POST', {
    kind: 'openai_compatible', name: 'Local fixture', auth_method: 'bearer',
    endpoint: 'http://127.0.0.1:' + fixture.address().port, secret: randomUUID(),
  });
  await api('settings', 'PATCH', {
    ...(await api('settings')), active_model_set: [{ provider_id: model.id, model_id: modelId }],
  });
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-networking'] });
  async function open(path) {
    page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'en-US', reducedMotion: 'no-preference' });
    page.setDefaultTimeout(30000);
    page.on('pageerror', err => pageErrors.push(err.name));
    await page.route('**/*', r => r.request().url().startsWith(url + '/') ? r.continue() : r.abort());
    await page.goto(url + path + '#cove-session=' + encodeURIComponent(session));
  }
  checkpoint('Checking the opening of the installed atlas.');
  await open('/apps/' + app.id);
  const atlas = await frame('page', 'canvas#stage');
  await explore(atlas);
  await page.close();

  checkpoint('Opening the 320 px Chat panel and switching language.');
  await open('/');
  await page.getByText('Start a new conversation', { exact: true }).click();
  const composer = page.locator('#generation-input');
  const review = page.locator('[role=dialog]');
  async function mention() {
    await composer.fill('@Orrery');
    await page.locator('[role=listbox][aria-label="Installed apps"] [role=option]').first().click();
    await review.waitFor();
  }
  await mention();
  await review.getByRole('button', { name: 'Close', exact: true }).click();
  const panel = await frame('panel', 'canvas#stage[data-object=saturn]');
  const divider = page.locator('.app-panel-resize');
  for (let i = 0; i < 10 && await divider.getAttribute('aria-valuenow') !== '320'; i++) {
    await divider.press('ArrowRight');
  }
  checkpoint('Verifying panel width and language.');
  await panel.waitForFunction(() => innerWidth <= 320);
  await panel.waitForFunction(() => document.documentElement.lang.startsWith('en'));
  await panel.click('#lang');
  await panel.waitForFunction(() => document.documentElement.lang === 'zh-CN');
  assert.ok(await panel.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'The Chinese panel overflows its container');
  await shot('panel');
  await panel.click('#dive');
  await panel.waitForFunction(() => Number(document.getElementById('altitude').value) > 125);
  await panel.click('#dive');
  await panel.locator('#altitude').press('End');
  await panel.waitForFunction(() => Number(document.getElementById('altitude').value) === 3000);
  await shot('panel-south-pole');
  await panel.click('#library');
  await panel.click('[data-id="enceladus"]');
  await panel.waitForFunction(() => Number(document.getElementById('altitude').value) === 2000);
  await panel.waitForFunction(() => !document.querySelector('.fade').getAnimations().length);
  await shot('panel-enceladus');
  checkpoint('Verifying 3D constellation in Chat panel.');
  await panel.click('#drift');
  await panel.waitForSelector('#depth:not([hidden])');
  await panel.click('#depth');
  await panel.waitForSelector('#profile[aria-pressed="true"]');
  await shot('narrow-depth');
  await panel.click('#search');
  await panel.click('[data-id="pulsar"]');
  await panel.click('#middle');
  await panel.click('#lang');
  await shot('narrow-pulsar');
  await panel.waitForFunction(() => document.documentElement.lang.startsWith('en'));
  await page.click('[aria-label="Close app panel"]');
  checkpoint('Attaching the Enceladus bookmark and requesting a reply from the local fixture.');
  await mention();
  await review.getByText('Load records for review', { exact: true }).click();
  const record = review.locator('[role=checkbox]');
  await record.first().waitFor();
  if (await record.count() === 1) {
    await record.click();
  } else {
    await review.locator('label').filter({ hasText: /Saturn · Enceladus/i }).locator('[role=checkbox]').first().click();
  }
  await review.getByText('Attach 1 selected record', { exact: true }).click();
  await composer.fill(prompt);
  await page.click('button[aria-label="Send message"]');
  const interactive = page.getByText('Open interactive view', { exact: true });
  await interactive.waitFor();
  await page.waitForSelector('button[aria-label="Stop generation"]', { state: 'detached' });
  await page.click('[aria-label="Close app panel"]');
  checkpoint('Checking the read-only inline replay and frozen record.');
  await interactive.click();
  const inline = await frame('inline', '#replay');
  await inline.locator('.postcard').first().waitFor();
  const context = await inline.evaluate(() => cove.ui.getContext());
  assert.equal(context.readOnly, true);
  const frozen = context.snapshot;
  assert.equal(frozen.items.length, 1);
  const content = frozen.items[0].content;
  const bookmark = JSON.parse(content);
  assert.equal(bookmark.id, 'saturn');
  assert.ok(Math.abs(bookmark.zoom - 16) < 0.01, 'The embedded view lost its Enceladus position');
  assert.equal(await inline.locator('#name').textContent(), 'Enceladus');
  // Match the actual frozen JSON from the App, not a word from the question.
  function contains(value, fragment) {
    if (typeof value === 'string') return value.includes(fragment);
    return value !== null && typeof value === 'object' &&
      Object.values(value).some(v => contains(v, fragment));
  }
  assert.ok(requests.some(body => {
    const request = JSON.parse(body);
    const plain=contains(request,content);
    const nested=contains(request,JSON.stringify(content).slice(1,-1));
    console.log('Fixture assertions: ',{plain,nested,prompt:contains(request,prompt),note:contains(request,bookmark.note),time:contains(request,String(bookmark.saved))});
    return contains(request, prompt) && (plain||nested);
  }), 'The fixture did not receive the reviewed bookmark and prompt');
  await inline.click('#replay');
  await shot('inline');
  await page.reload();
  await interactive.click();
  const saved = await frame('inline', '.postcard');
  assert.ok(JSON.stringify(await saved.evaluate(() => cove.ui.getContext().snapshot)) === JSON.stringify(frozen),
    'Enceladus bookmark changed after Chat reload');
  assert.equal(await saved.evaluate(() => cove.ui.getContext().readOnly), true);
  await saved.waitForSelector('#replay');
  await shot('reopened');
  assert.equal(pageErrors.length, 0, 'An unhandled exception occurred in the browser');
  checkpoint('PASS: installed atlas, Enceladus bookmark, system, galaxy, Pillars, Helix, Crab, language, 320 px panel, Chat postcard and reload.');
}

try {
  await run();
} catch (err) {
  // Never log provider payloads, launch URLs, session details or raw error traces.
  const summary = err.message.split('\n')[0].replace(/https?:\S+/g, '[address]').slice(0, 130);
  console.error('Failed during ' + step, err.name, summary);
  process.exitCode = 1;
} finally {
  await browser?.close().catch(() => {});
  fixture.close();
  if (service?.pid && service.exitCode === null && !service.signalCode) {
    const done = once(service, 'exit');
    service.kill('SIGTERM');
    await done;
  }
  await rm(home, { recursive: true, force: true });
}
