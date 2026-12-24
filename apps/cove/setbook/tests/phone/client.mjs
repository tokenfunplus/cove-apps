import { createInterface } from 'node:readline';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const input = createInterface({ input: process.stdin });
const url = await new Promise((resolve) => input.once('line', resolve));
input.close();
process.stdin.unref();
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
let step = 'connect';
try {
  assert.equal(new URL(url).hostname, '127.0.0.1');
  const narrow = process.env.SETBOOK_WIDTH === '320';
  const viewport = narrow ? { width: 320, height: 670 } : { width: 390, height: 844 };
  const rotate = !!process.env.SETBOOK_ROTATE;
  const resize = !!process.env.SETBOOK_RESIZE;
  const page = await browser.newPage({
    viewport: rotate ? { width: 844, height: 844 } : viewport,
    isMobile: true,
    hasTouch: true,
    locale: process.env.SETBOOK_LANG || 'en-US',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.name));
  page.setDefaultTimeout(9000);
  await page.goto(url);
  await page.tap('#connect');
  step = 'load workout';
  const frame = page.frameLocator('#clips iframe').first();
  const l = (s) => frame.locator(s);
  const tap = async (action, attr = '') => {
    step = 'tap ' + action;
    return l('[data-action="' + action + '"]' + attr + ':visible')
      .first()
      .tap();
  };
  // Headless Chromium can dispatch taps to the sandbox container after a device resize.
  // Keep the device screen fixed and resize the host area so the app gets real
  // viewport changes, with native touch events on both layouts.
  const host = page.locator('main.interactive');
  const resizeHost = async ({ width, height }) => {
    await host.evaluate(
      (el, [w, h]) => {
        el.style.width = w + 'px';
        el.style.height = h + 'px';
        return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      },
      [width, height],
    );
    assert.equal(await l('html').evaluate(() => innerWidth), width);
  };
  const shot = async (name) => {
    if (!process.env.SETBOOK_SHOTS) return;
    await l('html').evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    await (rotate || resize ? host : page).screenshot({ path: process.env.SETBOOK_SHOTS + '/' + name + '.png' });
  };
  await l('.hero').waitFor();
  if (rotate) await resizeHost(viewport);
  assert.ok(await l('body').evaluate(() => cove.ui.getContext().phone && cove.ui.getContext().phoneCanEdit));
  step = 'packaged artwork';
  for (const selector of ['.hero-art', '.brand img']) {
    assert.ok(
      await l(selector).evaluate(async (el) => {
        await el.decode();
        return el.naturalWidth > 0;
      }),
    );
  }
  const phase = process.argv[2];
  if (phase !== 'before-upgrade') {
    step = 'English poster';
    assert.equal(await l('.hero').getAttribute('lang'), 'en');
    assert.doesNotMatch(await l('.hero').innerText(), /\p{Script=Han}/u);
    // The first saved session advances the starter cycle to its rest day.
    const expectedDay = phase === 'after-upgrade' ? 'REST DAY' : 'FULL BODY A';
    assert.equal(await l('.hero h2').innerText(), expectedDay);
    assert.ok(await l('.hero').evaluate((hero) =>
      [...hero.querySelectorAll('button')].every((btn) =>
        btn.offsetHeight >= 44 && btn.getBoundingClientRect().right <= hero.getBoundingClientRect().right
      )
    ));
  }
  if (phase === 'after-upgrade') {
    step = 'restore preferences and workout';
    await l('html[data-theme="dark"]').waitFor();
    await l('.home-completed .home-line').waitFor();
    await tap('view');
  } else {
    await shot('phone-home');
    step = 'start';
    await tap('begin');
    await l('.wk-current').waitFor();
    step = 'keypad';
    await tap('wk-toggle');
    await tap('wk-num', '[data-i="2"]');
    await tap('wk-num', '[data-i="0"]');
    if (phase !== 'before-upgrade') {
      step = 'switch fields';
      await tap('wk-field', '[data-i="reps"]');
      assert.equal(await l('#wk-value').innerText(), '8');
      await tap('wk-inc', '[data-i="1"]');
      assert.equal(await l('#wk-value').innerText(), '9');
      await tap('wk-inc', '[data-i="-1"]');
      await tap('wk-field', '[data-i="kg"]');
      assert.equal(await l('#wk-value').innerText(), '20');
      const checkPad = async () => {
        assert.ok(
          await l('.wk-pad').evaluate((el) => {
            const container = document.getElementById('modalBody');
            return (
              container.scrollWidth <= container.clientWidth &&
              container.scrollHeight <= container.clientHeight &&
              [...el.querySelectorAll('button:not([hidden])')].every((btn) => {
                const rect = btn.getBoundingClientRect();
                return rect.height >= 44 && rect.width >= 44 && rect.top >= 0 && rect.bottom <= innerHeight;
              })
            );
          }),
        );
      };
      await checkPad();
      if (rotate) {
        step = 'rotate while editing';
        await resizeHost({ width: viewport.height, height: viewport.width });
        await checkPad();
        await tap('wk-field', '[data-i="reps"]');
        assert.equal(await l('#wk-value').innerText(), '8');
        await tap('wk-field', '[data-i="kg"]');
        await shot('phone-landscape');
        await resizeHost(viewport);
        await checkPad();
        assert.equal(await l('#wk-value').innerText(), '20');
      }
    }
    await shot('phone-keypad');
    await tap('wk-saveval', '[data-i="done"]');
    step = 'countdown';
    await l('#wk-remaining').waitFor();
    assert.match(await l('.wk-done').innerText(), /20/);
    await shot('phone-workout');
    if (phase !== 'before-upgrade') {
      step = 'adjust next set during rest';
      await tap('wk-value', '[data-key="kg"][data-i="1"]');
      await l('#wk-pad-rest').waitFor();
      await tap('wk-inc', '[data-i="2.5"]');
      assert.equal(await l('#wk-value').innerText(), '22.5');
      await shot('phone-during-rest');
      await tap('close');
      await l('#modal').waitFor({ state: 'hidden' });
      assert.equal(await l('.wk-current [data-key="kg"]').innerText(), '20');
    }
    await tap('wk-adjust', '[data-s="15"]');
    await l('#wk-remaining').filter({ hasText: /01:4/ }).waitFor();
    step = 'undo';
    await tap('wk-undo');
    await l('.wk-done').waitFor({ state: 'detached' });
    if (resize) await resizeHost({ width: 320, height: 670 });
    await tap('wk-toggle');
    await l('#wk-remaining').waitFor();
    if (narrow || resize) await shot('phone-narrow');
    assert.ok(await l('body').evaluate((el) => el.scrollWidth <= el.clientWidth));
    step = 'save';
    await tap('wk-finish');
    await tap('wk-commit');
    await l('[data-action="wk-history"]').waitFor();
    if (phase === 'before-upgrade') {
      await tap('wk-close');
      await l('.home-completed .home-line').waitFor();
    } else {
      await tap('wk-history');
      await l('#pr-history .pr-line').first().waitFor();
    }
  }
  if (phase !== 'before-upgrade') {
    step = 'repeat';
    await l('.pr-set').first().waitFor();
    assert.match(await l('.pr-set').first().innerText(), /20/);
    await tap('pr-repeat');
    await l('.wk-current').waitFor();
    assert.match(await l('.wk-past').first().innerText(), /20 × 8/);
    await tap('wk-minimize');
    await l('.home-completed').waitFor();
    await tap('nav', '[data-to="workout"]');
    await tap('wk-value', '[data-key="reps"]');
    await tap('wk-num', '[data-i="9"]');
    assert.equal(await l('#wk-value').innerText(), '9');
    await tap('wk-saveval', '[data-i="done"]');
    step = 'check completed set';
    await l('.wk-done, #toast:not([hidden])').first().waitFor({ timeout: 2500 });
    assert.ok(await l('#toast').isHidden());
    await tap('wk-finish');
    step = 'resume draft note';
    const memo = 'Controlled tempo';
    await l('#wk-journal').fill(memo);
    await tap('wk-close');
    await l('#modal').waitFor({ state: 'hidden' });
    await tap('wk-finish');
    assert.equal(await l('#wk-journal').inputValue(), memo);
    await l('#wk-journal').fill(memo + ' / 3s');
    await tap('close');
    await l('#modal').waitFor({ state: 'hidden' });
    await tap('wk-finish');
    assert.equal(await l('#wk-journal').inputValue(), memo + ' / 3s');
    step = 'rep record';
    await l('.wk-achievement').waitFor();
    assert.match(await l('.wk-achievement').innerText(), /20 kg × 9/);
    await tap('wk-commit');
    await l('[data-action="wk-history"]').waitFor();
    await shot('phone-best');
    await tap('wk-close');
    await l('.home-completed .home-line').nth(1).waitFor();
    // History inside the picker must not replace the open plan.
    await tap('nav', '[data-to="plans"]');
    await tap('pl-new');
    await l('#pl-name').fill('Future routine');
    await tap('pl-add-item');
    await l('#pl-search').fill('goblet');
    await tap('pl-choose', '[data-key="goblet"]');
    await l('[data-pl-value="reps"]').first().fill('7');
    await tap('pl-add-item');
    await l('#pl-search').fill('goblet');
    await tap('pl-detail', '[data-key="goblet"]');
    await l('#pl-note').fill('Cue');
    await tap('pl-trend');
    await tap('pr-select-metric', '[data-metric="reps"]');
    await tap('pr-detail');
    await l('#modalBody .pr-set').first().waitFor();
    assert.equal(await l('#modalBody [data-action="pr-plan"]').count(), 0);
    await tap('close');
    assert.equal(await l('#pl-note').inputValue(), 'Cue');
    await tap('close');
    assert.equal(await l('#pl-search').inputValue(), 'goblet');
    await tap('close');
    step = 'restore plan fields after closing history and exercise picker';
    assert.equal(await l('#pl-name').inputValue(), 'Future routine');
    assert.equal(await l('[data-pl-item]').count(), 1);
    assert.equal(await l('[data-pl-value="reps"]').first().inputValue(), '7');
    await tap('close');
    await tap('nav', '[data-to="today"]');
    await l('.hero').waitFor();
  }
  if (phase !== 'after-upgrade') {
    step = 'dark mode';
    await tap('settings');
    await tap('pref', '[data-key="theme"][data-value="dark"]');
    await l('html[data-theme="dark"]').waitFor();
    await tap('close');
    await l('#modal').waitFor({ state: 'hidden' });
    await shot('phone-dark');
  }
  assert.ok(await l('body').evaluate((el) => el.scrollWidth <= el.clientWidth));
  assert.deepEqual(errors, []);
} catch {
  // The invitation and transport handles must never appear in diagnostics.
  console.error('Setbook pairing test failed at ' + step);
  process.exitCode = 1;
} finally {
  await browser.close();
}
