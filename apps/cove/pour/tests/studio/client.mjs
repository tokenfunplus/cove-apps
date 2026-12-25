import { createInterface } from "node:readline";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const input = createInterface({ input: process.stdin });
const url = await new Promise((resolve) => input.once("line", resolve));
input.close();
process.stdin.unref();
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
let step = "connect";
try {
  assert.equal(new URL(url).hostname, "127.0.0.1");
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: process.env.POUR_LANG || "en-US",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.name));
  page.setDefaultTimeout(9000);
  await page.goto(url);
  await page.tap("#connect");
  const frame = page.frameLocator("#clips iframe").first();
  const l = (s) => frame.locator(s);
  const tap = async (selector) => {
    step = "tap " + selector;
    await l(selector + ":visible")
      .first()
      .tap();
  };
  step = "loading installed Pour";
  await l(".station").waitFor();
  step = "checking edit access";
  assert.ok(await l("body").evaluate(() => cove.ui.getContext().phoneCanEdit));
  step = "artwork";
  assert.ok(
    await l(".p-hero img").evaluate(async (el) => {
      await el.decode();
      return el.naturalWidth > 0;
    }),
  );
  await tap("[data-p=receive]");
  await tap("[data-p=clear-offer]");
  await l("[data-p=receive]").waitFor({ state: "hidden" });
  await tap("[data-act=start]");
  await tap("[data-act=pause]");
  assert.match(await l("#p-target").innerText(), /40 g/);
  await tap("[data-act=stop]");
  await tap("[data-act=confirm]");
  await tap("[data-act=quick]");
  await tap('[data-n="4"]');
  await tap("#params [data-submit]");
  step = "saving on the paired Mac";
  await l(".j-entry").waitFor();
  assert.ok(await l("body").evaluate((el) => el.scrollWidth <= el.clientWidth));
  assert.deepEqual(errors, []);
} catch {
  console.error("Pour pairing test failed at " + step);
  process.exitCode = 1;
} finally {
  await browser.close();
}
