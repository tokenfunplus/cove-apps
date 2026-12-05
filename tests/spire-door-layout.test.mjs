import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {extname, join} from 'node:path';
import test from 'node:test';
import {promisify} from 'node:util';
import {newRun, tiles} from '../apps/cove/spire-of-tides/versions/1.0.7/package/adventure.js';

const game = new URL('../apps/cove/spire-of-tides/versions/1.0.7/package/', import.meta.url);
const contentType = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.jpg':'image/jpeg', '.webp':'image/webp', '.png':'image/png'};

// Run in a real layout engine by setting COVE_BROWSER_BIN to the Chrome executable.
async function inspectDoor(frame, width, height, locale) {
  frame.width = width;
  frame.height = height;
  const loaded = new Promise(resolve => { frame.onload = resolve; });
  frame.src = '/index.html?lang=' + locale;
  await loaded;
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  const get = id => doc.getElementById(id);
  const map = get('map');
  const check = (value, message) => { if (!value) throw Error(width + 'x' + height + ' ' + locale + ' ' + message); };
  const measure = () => {
    const {left, top, width, height} = map.getBoundingClientRect();
    return [left, top, width, height, win.scrollY, doc.querySelector('.game-dock').getBoundingClientRect().top];
  };
  while (!get('keys').textContent) await new Promise(resolve => setTimeout(resolve, 20));
  map.focus({preventScroll:true});
  const initial = measure();
  const stable = () => check(measure().every((n, i) => n === initial[i]), 'map or dock moved');
  const press = key => map.dispatchEvent(new win.KeyboardEvent('keydown', {key, bubbles:true, cancelable:true}));
  press('ArrowLeft');
  check(get('open-door') && !get('open-door').disabled, 'reachable door was not selected');
  stable();
  press('Enter');
  while (get('undo').hidden) await new Promise(resolve => setTimeout(resolve, 20));
  check(win.snapshot.state.keys.b === 1, 'unlock did not use exactly one key');
  stable();
  get('undo').focus();
  get('undo').click();
  while (!get('undo').hidden) await new Promise(resolve => setTimeout(resolve, 20));
  check(win.snapshot.state.keys.b === 2 && doc.activeElement === map, 'undo did not restore key and focus');
  stable();
}
test('inspecting, unlocking and undoing a 9F door keep the map and the dock stationary', {skip: !process.env.COVE_BROWSER_BIN}, async () => {
  const state = Object.assign(newRun(), {floor:9, highest:9, voyageScreen:'playing', message:'站在旧堤闸。'});
  state.pos = tiles(state).join('').indexOf('B') + 1;
  state.keys.b = 2;
  const preview = `
    window.snapshot = {state:${JSON.stringify(state)}, revision:1};
    window.towerPreviewLanguage = {read:() => new URLSearchParams(location.search).get('lang')};
    window.towerWebPreview = async () => ({
      read:() => structuredClone(snapshot),
      write:state => { window.snapshot = {state, revision:snapshot.revision+1}; }
    });`;
  const fixture = `<iframe id="surface"></iframe><output></output><script type="module">
    try {
      for (const [w,h] of [[874,766],[320,400],[320,600]]) for (const lang of ['en','zh']) {
        await (${inspectDoor})(document.querySelector('iframe'),w,h,lang);
      }
      document.querySelector('output').textContent = 'stable';
    } catch (e) { document.querySelector('output').textContent = e.message; }
  </script>`;
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (path === '/') return res.writeHead(200, {'Content-Type':'text/html'}).end(fixture);
    if (path === '/cove-sdk.js') return res.writeHead(200, {'Content-Type':'text/javascript'}).end(preview);
    if (!/^\/(?:assets\/)?[a-z-]+\.(?:html|js|css|jpg|webp|png)$/.test(path)) return res.writeHead(404).end();
    try {
      const body = await readFile(new URL(path.slice(1), game));
      res.writeHead(200, {'Content-Type':contentType[extname(path)]}).end(body);
    } catch { res.writeHead(404).end(); }
  });
  const profile = await mkdtemp(join(tmpdir(), 'spire-door-layout-'));
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const url = 'http://127.0.0.1:' + server.address().port;
    const {stdout} = await promisify(execFile)(process.env.COVE_BROWSER_BIN, [
      '--headless', '--disable-gpu', '--no-first-run', '--user-data-dir=' + profile,
      '--virtual-time-budget=10000', '--dump-dom', url
    ], {timeout:30000});
    assert.equal(stdout.match(/<output>([^<]*)<\/output>/)?.[1], 'stable');
  } finally {
    server.close();
    server.closeAllConnections();
    await rm(profile, {recursive:true, force:true, maxRetries:3});
  }
});
