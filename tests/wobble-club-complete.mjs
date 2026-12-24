// Run separately with node --test tests/wobble-club-complete.mjs and Chrome.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const folder = new URL('../apps/personal/wobble-club/versions/1.1.0/package/', import.meta.url);
const origin = 'https://wobble.test';
let browser;
before(async () => {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
});
after(async () => { await browser?.close(); });

async function desk(t, options = {}) {
  const page = await browser.newPage({ reducedMotion: 'reduce', locale: 'en-US', ...options });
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
    // Exercise the shipped standalone save path in a fresh browser context.
    if (url.pathname === '/cove-sdk.js') return route.fulfill({ contentType: 'text/javascript', body: '' });
    return route.fulfill({ path: fileURLToPath(new URL(url.pathname.slice(1), folder)) });
  });
  const draw = page.locator('[data-act="draw"]');
  const complete = page.locator('[data-action="complete"]');
  const clear = page.locator('[data-action="clear"]');
  const pad = page.locator('.wd-ink');
  const pixels = () => pad.evaluate(canvas => canvas.toDataURL());
  async function save() {
    await page.locator('.wd-ready').click();
    await draw.waitFor();
    return page.evaluate(() => JSON.parse(localStorage.getItem('wobble-club.v1.prefs')).team);
  }
  async function trace([first, ...points]) {
    const { x, y, width, height } = await pad.boundingBox();
    const point = ([u, v]) => [x + u * width, y + v * height];
    await page.mouse.move(...point(first));
    await page.mouse.down();
    for (const p of points) await page.mouse.move(...point(p), { steps: 6 });
    await page.mouse.up();
  }
  const stroke = (x1, y1, x2, y2) => trace([[x1, y1], [x2, y2]]);
  const polygon = points => trace([...points, points[0]]);
  // Compare the unscaled editor pixels in Chrome, outside of any animation.
  const capture = () => pad.evaluateHandle(canvas =>
    canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height));
  await page.goto(origin + '/index.html');
  await draw.click();
  return { page, draw, complete, clear, pad, pixels, save, stroke, polygon, capture, trace };
}

test('a sparse sketch can be completed, undone exactly and restyled without changing P2', async t => {
  const { page, draw, complete, clear, pixels, save, stroke } = await desk(t);
  assert.ok(await complete.isDisabled(), 'preset');
  await clear.click();
  assert.ok(await complete.isDisabled(), 'empty pad');
  await stroke(.38, .57, .59, .41);
  assert.ok(await complete.isEnabled());
  await page.locator('.wd-name input').fill('Zig');
  await page.locator('#wd-legs').press('End');
  const original = await pixels();
  const [sketch, teammate] = await save();
  assert.equal(sketch.ink.length, 1);
  assert.equal(sketch.finish, undefined);

  await draw.click();
  await complete.press('Enter');
  const first = await pixels();
  assert.ok(first !== original, 'completion changes the sketch');
  await page.keyboard.press('Control+z');
  assert.ok(await pixels() === original, 'undo restores every original pixel');

  await complete.click();
  const previous = await pixels();
  await complete.click();
  const variant = await pixels();
  assert.ok(variant !== previous && variant !== original, 'second tap offers another look');
  await page.locator('[data-slot="1"]').click();
  assert.ok(await complete.isDisabled());
  await page.locator('[data-slot="0"]').click();
  assert.ok(await pixels() === variant, 'switching athletes keeps the chosen look');

  const [runner, other] = await save();
  const { finish, ...rest } = runner;
  assert.equal(finish.at, sketch.ink.length);
  assert.ok(Number.isInteger(finish.style));
  assert.deepEqual(rest, sketch);
  assert.deepEqual(other, teammate);
  await page.reload();
  await draw.click();
  assert.ok(await pixels() === variant, 'the same variant renders after reloading');
  const restore = page.locator('[data-action="original"]');
  await restore.click();
  assert.ok(await pixels() === original, 'Original restores the sparse drawing after a reload');
  assert.ok(await restore.isHidden());
  await page.locator('.wd-undo').click();
  assert.ok(await pixels() === variant, 'undo restores the chosen variant');
  await restore.click();
  assert.deepEqual(await save(), [sketch, teammate]);
});

test('new strokes and erasing are layered over the finish, and clear removes all layers', async t => {
  const { page, draw, complete, clear, pixels, save, stroke } = await desk(t);
  await clear.click();
  const blank = await pixels();
  await stroke(.36, .51, .63, .48);
  await complete.click();
  const finished = await pixels();
  await page.locator('[data-tool="4"]').click();
  await stroke(.48, .33, .48, .65);
  const added = await pixels();
  assert.ok(added !== finished);
  await page.locator('[data-tool="-1"]').click();
  await stroke(.42, .45, .55, .45);
  const erased = await pixels();
  assert.ok(erased !== added, 'eraser affects the new ink');
  await page.locator('.wd-undo').click();
  assert.ok(await pixels() === added, 'undo eraser');
  await stroke(.42, .45, .55, .45);
  const edited = await pixels();
  const [saved] = await save();
  assert.equal(saved.finish.at, 1);
  assert.deepEqual(saved.ink.slice(1).map(line => line[0]), [4, -1]);

  await page.reload();
  await draw.click();
  assert.ok(await pixels() === edited, 'saved edits are composited in order');
  await page.locator('[data-action="original"]').click();
  const [restored] = await save();
  assert.equal(restored.finish, undefined);
  assert.deepEqual(restored.ink, saved.ink, 'Original keeps the added stroke and eraser');
  await draw.click();
  await complete.click();
  await clear.click();
  assert.ok(await pixels() === blank, 'clear removes the generated art and user ink');
  assert.ok(await complete.isDisabled());
  await stroke(.44, .63, .52, .6);
  const [fresh] = await save();
  assert.equal(fresh.finish, undefined);
  assert.equal(fresh.ink.length, 1);
});

test('completion works by touch at 320px in the Chinese editor', async t => {
  const { page, complete, clear, pad, pixels } = await desk(t, {
    hasTouch: true, isMobile: true, locale: 'zh-CN', viewport: { width: 320, height: 568 },
  });
  assert.ok(await clear.getByText('\u65b0\u5efa').isVisible());
  await clear.tap();
  assert.ok(await page.locator('.wd-ghost').isVisible());
  const { x, y, width, height } = await pad.boundingBox();
  const session = await page.context().newCDPSession(page);
  for (const [type, fraction] of [['touchStart', .39], ['touchMove', .5], ['touchMove', .61], ['touchEnd']]) {
    const touchPoints = type === 'touchEnd' ? [] : [{ x: x + width * fraction, y: y + height * .48 }];
    await session.send('Input.dispatchTouchEvent', { type, touchPoints });
  }
  const original = await pixels();
  assert.ok(await page.locator('.wd-ghost').isHidden());
  const box = await complete.boundingBox();
  assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= 320 && box.y + box.height <= 568);
  await complete.tap();
  assert.ok(await pixels() !== original);
  await page.locator('.wd-undo').tap();
  assert.ok(await pixels() === original);
  await page.locator('.wd-redo').tap();
  assert.ok(await pixels() !== original);
});

test('new drawings and templates are reversible independently for each player', async t => {
  const { page, clear, draw, stroke, pixels, save } = await desk(t);
  const name = page.locator('.wd-name input'), legs = page.locator('#wd-legs');
  const undo = page.locator('.wd-undo'), redo = page.locator('.wd-redo');
  await clear.click();
  await stroke(.24, .64, .61, .43);
  const initialLength = await legs.inputValue();
  await name.fill('Pip');
  await legs.press('End');
  await undo.click();
  assert.equal(await legs.inputValue(), initialLength);
  assert.equal(await name.inputValue(), 'Pip');
  await undo.click();
  assert.equal(await name.inputValue(), '');
  await redo.click();
  await redo.click();
  const pip = await pixels();
  await save();
  await draw.click();
  assert.ok(await pixels() === pip);
  await page.locator('[data-tool="5"]').click();
  await stroke(.29, .52, .41, .38);
  const edited = await pixels();
  assert.ok(edited !== pip);
  await clear.click();
  assert.equal(await name.inputValue(), '');
  const blank = await pixels();
  await undo.click();
  assert.equal(await name.inputValue(), 'Pip');
  assert.equal(await legs.inputValue(), '100');
  assert.ok(await pixels() === edited);

  await page.locator('[data-slot="1"]').click();
  const second = await pixels();
  assert.ok(await undo.isDisabled() && await redo.isDisabled());
  await page.locator('[data-preset="0"]').click();
  await undo.click();
  assert.ok(await pixels() === second);
  await page.locator('[data-slot="0"]').click();
  assert.equal(await page.locator('[data-tool="5"]').getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Control+Shift+z');
  assert.ok(await pixels() === blank);
  await page.keyboard.press('Control+z');
  await undo.click();
  assert.ok(await pixels() === pip);
  await stroke(.60, .31, .65, .54);
  assert.ok(await redo.isDisabled(), 'new marks replace the redo branch');
});

test('leaving protects changes in either slot and an untouched drawing closes directly', async t => {
  const { page, draw, clear, stroke, pixels, save } = await desk(t);
  const close = page.locator('.wd-close'), prompt = page.locator('.wd-leave');
  const initial = await save();
  await draw.click();
  await clear.click();
  await stroke(.39, .42, .62, .61);
  const draft = await pixels();
  await page.locator('[data-slot="1"]').click();
  await close.click();
  assert.ok(await prompt.isVisible());
  await page.keyboard.press('Escape');
  await prompt.waitFor({ state: 'hidden' });
  await page.locator('[data-slot="0"]').click();
  assert.ok(await pixels() === draft);
  await page.keyboard.press('Escape');
  await page.locator('[data-action="keep"]').click();
  assert.ok(await pixels() === draft);
  await close.click();
  await page.locator('[data-action="discard"]').click();
  await draw.click();
  assert.deepEqual(await save(), initial);
  await draw.click();
  await close.click();
  await draw.waitFor();
});

test('New starts on the chosen team slot and Edit keeps its previous drawing available', async t => {
  const { page, clear, stroke, pixels, save } = await desk(t);
  const team = page.locator('[data-act="team"]');
  const name = page.locator('.wd-name input');
  const p2 = page.locator('[data-slot="1"]');
  await p2.click();
  await clear.click();
  await stroke(.24, .31, .52, .68);
  await name.fill('Pebble');
  const original = await pixels();
  await save();

  await team.click();
  await page.locator('#sheet .lineup button').filter({ hasText: 'P2' }).click();
  await page.locator('[data-act="fresh"]').click();
  assert.equal(await p2.getAttribute('aria-pressed'), 'true');
  assert.ok(await page.locator('.wd-ghost').isVisible());
  assert.equal(await name.inputValue(), '');
  await page.locator('.wd-undo').click();
  assert.equal(await name.inputValue(), 'Pebble');
  assert.ok(await pixels() === original);
  await page.locator('.wd-redo').click();
  await page.locator('.wd-close').click();
  await team.click();
  await page.locator('[data-act="edit"]').click();
  assert.equal(await name.inputValue(), 'Pebble');
  assert.ok(await pixels() === original);
  await stroke(.31, .27, .48, .41);
  await name.fill('Boulder');
  await save();
  await page.reload();
  await team.click();
  const shelf = page.locator('#sheet .shelf');
  assert.ok(await shelf.getByText('Boulder').isVisible());
  await shelf.getByText('Pebble').click();
  await page.locator('[data-act="edit"]').click();
  assert.ok(await pixels() === original);
});

test('finishing and remixing keep a star’s deep notches and the face the player drew', async t => {
  const { page, clear, complete, polygon, stroke, capture } = await desk(t);
  await clear.click();
  await polygon([
    [.50, .10], [.57, .36], [.78, .38], [.61, .56], [.67, .87],
    [.50, .69], [.33, .87], [.39, .56], [.22, .38], [.43, .36],
  ]);
  const star = await capture();
  async function checkStar(drawn, hasFace) {
    for (let tap = 1; tap <= 3; tap++) {
      await complete.click();
      const stats = await page.evaluate(([base, before, after]) => {
        const { width, height } = before;
        // Test both directions so filling a notch and cutting off a tip both fail.
        function nearby(image, pixel) {
          const x = pixel % width, y = Math.floor(pixel / width);
          for (let j = Math.max(0, y - 5); j <= Math.min(height - 1, y + 5); j++) {
            for (let i = Math.max(0, x - 5); i <= Math.min(width - 1, x + 5); i++) {
              if (image.data[4 * (j * width + i) + 3] >= 128) return true;
            }
          }
          return false;
        }
        let drift = 0, features = 0, overwritten = 0, added = 0;
        for (let i = 0; i < before.data.length; i += 4) {
          const oldInk = before.data[i + 3] >= 128;
          const newInk = after.data[i + 3] >= 128;
          if (oldInk !== newInk && !nearby(oldInk ? after : before, i / 4)) drift++;
          // Identify user features by the change from the plain star to the drawn face.
          const changed = image => Math.abs(image.data[i] - before.data[i])
            + Math.abs(image.data[i + 1] - before.data[i + 1])
            + Math.abs(image.data[i + 2] - before.data[i + 2]) > 75;
          if (changed(base)) {
            features++;
            if (changed(after)) overwritten++;
          } else if (changed(after)) added++;
        }
        return { drift, features, overwritten, added };
      }, [star, drawn, await capture()]);
      assert.equal(stats.drift, 0, 'silhouette moved over five pixels on tap ' + tap);
      if (hasFace) assert.ok(stats.features > 500, 'the player drew eyes and a mouth');
      assert.ok(stats.overwritten <= .02 * stats.features, 'player features were covered on tap ' + tap);
      assert.ok(stats.added > 100, 'the finish should still add details on tap ' + tap);
    }
  }

  await checkStar(star, false);
  await page.locator('[data-action="original"]').click();
  await page.locator('[data-tool="0"]').click();
  for (const x of [.45, .55]) await stroke(x, .45, x, .50);
  await page.locator('[data-tool="2"]').click();
  await stroke(.47, .58, .53, .60);
  await checkStar(await capture(), true);
});

test('different bodies with the same bounds receive different details', async t => {
  const { page, clear, complete, polygon, capture } = await desk(t);
  const points = [
    [.23, .18], [.55, .18], [.55, .44], [.77, .44],
    [.77, .56], [.55, .56], [.55, .82], [.23, .82],
  ];
  const pairs = [];
  for (const shape of [points, points.map(([x, y]) => [1 - x, y])]) {
    await clear.click();
    await polygon(shape);
    const original = await capture();
    await complete.click();
    pairs.push([original, await capture()]);
  }
  // Subtract each original so the different bodies alone cannot make this pass.
  const stats = await page.evaluate(([left, right]) => {
    let leftCount = 0, rightCount = 0, union = 0, distinct = 0;
    const changed = ([before, after], i) =>
      Math.abs(before.data[i] - after.data[i]) + Math.abs(before.data[i + 1] - after.data[i + 1])
      + Math.abs(before.data[i + 2] - after.data[i + 2]) > 75;
    for (let i = 0; i < left[0].data.length; i += 4) {
      const a = changed(left, i), b = changed(right, i);
      if (a) leftCount++;
      if (b) rightCount++;
      if (a || b) union++;
      if (a !== b) distinct++;
    }
    return { leftCount, rightCount, union, distinct };
  }, pairs);
  assert.ok(Math.min(stats.leftCount, stats.rightCount) > 300, 'both drawings need visible additions');
  assert.ok(stats.distinct > stats.union * .3, 'placement should respond to where the body is wide');
});

test('a spiral becomes a shell, while the same outline drawn once remains a circle', async t => {
  const { page, clear, trace, complete } = await desk(t);
  const sample = (angle, r) => [.48 + Math.cos(angle) * r, .43 + Math.sin(angle) * r * 1.5];
  for (const turns of [1, 3]) {
    await clear.click();
    const count = turns * 12;
    const line = Array.from({ length: count + 1 }, (_, k) =>
      sample(k * Math.PI / 6, turns === 1 ? .17 : .17 - .14 * k / count));
    await trace(line);
    await complete.click();
    const title = () => page.locator('.wd-help').textContent();
    if (turns === 1) {
      assert.equal(await title(), 'Your own outline');
    } else {
      assert.equal(await title(), 'Spiral shell');
      await complete.click();
      assert.equal(await title(), 'A wing in your loop');
    }
  }
});

test('a previously saved finish changes renderer only on explicit completion', async t => {
  const { page, draw, complete, clear, stroke, save } = await desk(t);
  await clear.click();
  await stroke(.29, .60, .68, .37);
  const [original] = await save();
  await page.evaluate(() => {
    const prefs = JSON.parse(localStorage.getItem('wobble-club.v1.prefs'));
    prefs.team[0].finish = { at: 1, style: 2 };
    localStorage.setItem('wobble-club.v1.prefs', JSON.stringify(prefs));
  });
  await page.reload();
  await draw.click();
  const [legacy] = await save();
  assert.deepEqual(legacy.finish, { at: 1, style: 2 });
  await draw.click();
  await complete.click();
  const [updated] = await save();
  assert.deepEqual(updated.finish, { at: 1, style: 0, v: 2 });
  assert.deepEqual(updated.ink, original.ink);
});
