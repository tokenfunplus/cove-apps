// Exercise the shipped layout without requesting access to any Chrome tabs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const root = new URL("../apps/cove/pull/", import.meta.url);
const { version } = JSON.parse(readFileSync(new URL("package.json", root)));
const index = new URL(`versions/${version}/package/index.html`, root);
const browser = await chromium.launch(process.env.COVE_BROWSER_BIN
  ? { executablePath: process.env.COVE_BROWSER_BIN }
  : { channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    const picking = location.hash === "#pick";
    let share = 0;
    window.cove = {
      ready: Promise.resolve(),
      supports: method => method.startsWith("browser.tabs."),
      ui: { getContext: () => ({ surface: "panel" }), onContextChange() {} },
      browser: { tabs: {
        list() {
          share++;
          const tabs = Array.from({ length: Number(location.search.slice(1)) }, (_, i) =>
            ({ id: share + "-" + i, host: "travel.test", title: "Travel " + (i + 1), reason: "Same site" }));
          return { ok: true, mode: picking ? "pick" : "undo", token: "test-" + share, tabs, total: tabs.length,
            selected: tabs.slice(0, picking ? 4 : tabs.length).map(tab => tab.id), pulledCount: tabs.length,
            conflict: picking ? "" : "One page changed. Review its current site and title." };
        },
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
  await page.setViewportSize({ width: 336, height: 640 });
  await page.goto(index.href + "?5#pick");
  const chosen = () => page.locator("#cards .tab-title").allTextContents();
  await page.locator("#connectTabs").click();
  await page.getByRole("button", { name: "Deselect Travel 2" }).click();
  await page.locator("#browse").click();
  await page.getByRole("button", { name: "Use suggestions" }).click();
  await page.locator("#choices button").filter({ hasText: "Travel 1" }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await page.keyboard.press("ArrowRight");
  assert.deepEqual(await chosen(), ["Travel 2", "Travel 3", "Travel 4", "Travel 5"]);
  await page.getByRole("button", { name: "Refresh tabs and reset selection" }).click();
  await page.locator("#notice").waitFor();
  assert.match(await page.locator("#notice").textContent(), /Selection reset/);
  assert.deepEqual(await chosen(), ["Travel 1", "Travel 2", "Travel 3", "Travel 4"]);
  assert.equal(await page.locator("#undoEdit").isVisible(), false);
  assert.deepEqual(errors, []);
  console.log("PULL passed six return layouts, selection reset, keyboard resizing and refresh.");
} finally {
  await browser.close();
}
