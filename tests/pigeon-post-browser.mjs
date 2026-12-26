// Run with node --test tests/pigeon-post-browser.mjs in Chrome.
import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';

const entry = new URL('../apps/cove/pigeon-post/versions/0.1.13/package/index.html', import.meta.url);
const photo = fileURLToPath(new URL('assets/street.webp', entry));

test('Pigeon Post compresses, compares and exports a photo offline', async t => {
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'chrome'});
  t.after(() => browser.close());
  const page = await browser.newPage({
    locale: 'en-US', offline: true, acceptDownloads: true, viewport: {width: 390, height: 844}
  });
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const ui = selector => page.locator(selector);

  async function choose(id, label, value) {
    const trigger = ui('button[data-for="' + id + '"]');
    assert.ok(await ui('#' + id).isHidden());
    await trigger.click();
    const options = page.getByRole('listbox');
    await options.waitFor();
    const box = await options.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= page.viewportSize().width);
    assert.ok(box.y >= 0 && box.y + box.height <= page.viewportSize().height);
    await options.getByRole('option', {name: label, exact: true}).click();
    assert.equal(await ui('#' + id).inputValue(), value);
    assert.equal(await trigger.innerText(), label);
  }

  await page.goto(entry.href);
  await ui('#settings').click();
  await ui('button[data-for="subtitles"]').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('listbox').count(), 0);
  assert.ok(await ui('#preferences').isVisible());
  await choose('subtitles', 'Off', 'off');
  await ui('#reduce').check();
  await ui('#close').click();
  await ui('#target').click();
  await choose('units', 'KB', 'KB');
  await ui('#amount').fill('100');
  await ui('#exact').getByRole('button', {name: 'Apply'}).click();
  assert.match(await ui('#target').getAttribute('aria-label'), /100 KB/);

  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), ui('#postbox').click()]);
  assert.ok(chooser.isMultiple());
  await chooser.setFiles(photo);
  await ui('#save:enabled').waitFor();
  assert.equal(await ui('#receiptCount').textContent(), '1 photo');
  await ui('#compare').click();
  await ui('#loupe:not([data-message])').waitFor();
  assert.ok(await ui('#paper img').evaluateAll(images =>
    images.length === 2 && images.every(image => image.naturalWidth > 0)));
  await ui('#split').press('ArrowRight');
  assert.equal(await ui('#split').inputValue(), '51');
  assert.equal(await ui('#seam').evaluate(node => getComputedStyle(node).getPropertyValue('--divider')), '51%');
  await ui('#zoom').click();
  await ui('#loupe.zoomed').waitFor();
  await ui('#close').click();

  const [file] = await Promise.all([page.waitForEvent('download'), ui('#save').click()]);
  const bytes = await readFile(await file.path());
  assert.equal(bytes.readUInt16BE(0), 0xffd8);
  assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9);
  assert.ok(bytes.length <= 100_000 && bytes.length < (await stat(photo)).size);
  await ui('#postmark.sent').waitFor();
  assert.deepEqual(errors, []);
});
