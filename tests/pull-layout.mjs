// Exercise the shipped layout without requesting access to any Chrome tabs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const root = new URL("../apps/cove/pull/", import.meta.url);
const { version } = JSON.parse(readFileSync(new URL("package.json", root)));
const index = new URL(`versions/${version}/package/index.html`, root);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    const tabs = Array.from({ length: Number(location.search.slice(1)) }, (_, i) =>
      ({ id: String(i), host: "travel.test", title: "Travel " + i, reason: "Same site" }));
    window.cove = {
      ready: Promise.resolve(),
      supports: method => method.startsWith("browser.tabs."),
      ui: { getContext: () => ({ surface: "panel" }), onContextChange() {} },
      browser: { tabs: {
        list: () => ({ ok: true, mode: "undo", token: "test", tabs, total: tabs.length,
          selected: tabs.map(tab => tab.id), pulledCount: tabs.length,
          conflict: "One page changed. Review its current site and title." }),
        prepare() { throw new Error("Unexpected move request"); },
        commit() { throw new Error("Unexpected move"); },
      } },
    };
  });
  for (const count of [3, 6]) {
    await page.goto(index.href + "?" + count);
    await page.getByRole("button", { name: "Connect tabs" }).click({ timeout: 5000 });
    await page.locator("#notice").waitFor({ timeout: 5000 });
    for (const [width, height] of [[323, 507], [336, 721], [389, 695], [460, 679], [590, 505], [590, 777]]) {
      await page.setViewportSize({ width, height });
      const layout = await page.evaluate(() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const notice = rect("#notice"), footer = rect("footer"), action = rect("#action");
        const pager = rect("#pager");
        return {
          gap: (pager.height ? pager.top : footer.top) - notice.bottom,
          pagerGap: footer.top - pager.bottom,
          horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
          actionVisible: action.bottom <= rect("#stage").bottom && action.top >= footer.top,
        };
      });
      const context = JSON.stringify({ count, width, height, layout });
      assert.ok(layout.gap >= 5 && layout.pagerGap >= 0, context);
      assert.ok(layout.actionVisible && layout.horizontalOverflow <= 0, context);
    }
  }
  assert.deepEqual(errors, []);
  console.log("PULL layout passed for short and multi-page returns at six panel sizes.");
} finally {
  await browser.close();
}
