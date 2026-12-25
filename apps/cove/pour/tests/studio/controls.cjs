// Exercise actual clicks, keyboard navigation and storage in the offline build.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ locale: "zh-CN", viewport: { width: 1080, height: 850 } });
    page.setDefaultTimeout(3200);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(pathToFileURL(path.resolve(process.argv[2])).href);
    const el = (q) => page.locator(q + ":visible").first(),
      click = (q) => el(q).click(),
      act = (a) => click("[data-act=" + a + "]"),
      key = (k) => page.keyboard.press(k),
      value = (q) => el(q).evaluate((el) => el.value);
    const capture = async (name) => {
      assert.ok(
        await page.evaluate(() =>
          [document.documentElement, ...document.querySelectorAll("pour-panel[open],.pc-popup")].every(
            (n) => n.scrollWidth <= n.clientWidth + 1,
          ),
        ),
        name + " overflow",
      );
      assert.equal(
        await page
          .locator(
            "select,option,datalist,details,summary,dialog,progress,meter,input[type]:not([type=text],[type=file],[type=hidden])",
          )
          .count(),
        0,
      );
      if (process.env.POUR_SHOTS)
        await page.screenshot({ path: path.join(process.env.POUR_SHOTS, "Pour-" + name + ".png") });
    };
    await act("beans");
    await act("bean-add");
    await el("[name=name]").fill("Guji 01");
    await el("[name=variety]").fill("Gesh");
    await el(".pc-menu [role=option]").waitFor();
    await key("ArrowDown");
    await key("Enter");
    assert.ok((await value("[name=variety]")) !== "Gesh");
    await el("[name=origin]").fill("Hill 7");
    await click("[name=roast]");
    await key("ArrowDown");
    await key("Enter");
    const roast = await value("[name=roast]");
    assert.ok(roast);
    await click("[name=process]");
    await capture("menu");
    await key("Escape");
    assert.equal(await page.evaluate(() => document.activeElement.name), "process");
    await click("[name=process]");
    await page.locator(".pc-menu [role=option]").nth(1).click();
    await click("[name=roastDate]");
    await click("[data-cal=prev]");
    await capture("calendar");
    await click(".pc-days button");
    const date = await value("[name=roastDate]");
    assert.match(date, /^\d{4}-\d\d-01$/);
    await click(".p-private .pc-summary");
    await click("#opened");
    await click("[data-cal=today]");
    await click("[name=currency]");
    await key("j");
    await key("Enter");
    assert.equal(await value("[name=currency]"), "JPY");
    await click("[name=buyAgain]");
    await el("#price").fill("0.001");
    await click("[data-submit]");
    await el(".warning").waitFor();
    await el("#price").fill("2200");
    await el("[name=weight]").fill("250");
    await click("[data-submit]");
    await el(".bag").waitFor();
    await act("bean-edit");
    assert.equal(await value("[name=roastDate]"), date);
    assert.equal(await value("[name=roast]"), roast);
    assert.equal(await value("[name=origin]"), "Hill 7");
    await click(".p-private .pc-summary");
    assert.equal(await value("[name=currency]"), "JPY");
    assert.equal(await el("[name=buyAgain]").getAttribute("aria-checked"), "true");
    await key("Escape");
    await act("quick");
    await page.setViewportSize({ width: 360, height: 770 });
    const original = await value("[name=date]");
    await click("[name=date]");
    await key("ArrowLeft");
    await key("Enter");
    await capture("date-mobile");
    assert.ok(
      await el(".pc-calendar").evaluate((box) => {
        const r = box.getBoundingClientRect();
        return (
          r.top >= 0 &&
          r.bottom <= innerHeight &&
          box.scrollHeight <= box.clientHeight + 1 &&
          [...box.querySelectorAll("input, [data-cal=apply]")].every((el) => {
            const rect = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
          })
        );
      }),
      "The full calendar and time controls must be visible on a phone",
    );
    await el(".pc-time input").fill("25");
    await click("[data-cal=apply]");
    await el('.pc-time [aria-invalid="true"]').waitFor();
    await el(".pc-time input").fill("09");
    await page.locator(".pc-time input").last().fill("15");
    await click("[data-cal=apply]");
    assert.ok((await value("[name=date]")).endsWith("T09:15"));
    assert.notEqual(original, await value("[name=date]"));
    await click("[name=count]");
    await key("Home");
    await key("ArrowDown");
    await key("Enter");
    assert.equal(await value("[name=count]"), "2");
    await click(".p-taste .pc-summary");
    await click('.axis [data-step="4"]');
    await key("ArrowRight");
    assert.equal(await el(".axis .pc-steps").getAttribute("data-value"), "5");
    assert.equal(await el("#use-radar").getAttribute("aria-checked"), "true");
    await capture("profile-mobile");
    await page.setViewportSize({ width: 1080, height: 850 });
    await click("#params [data-submit]");
    await el(".j-entry").waitFor();
    await click(".j-entry");
    await capture("journal-panel");
    await key("Escape");
    assert.equal(await page.locator("pour-panel[open]").count(), 0);
    await el(".j-search input").fill("no matching brew");
    await click(".j-search .pc-clear");
    await el(".j-entry").waitFor();
    await act("theme");
    await page.waitForFunction(() => document.documentElement.dataset.appearance === "dark");
    await act("beans");
    await act("bean-edit");
    await click("[name=process]");
    await capture("menu-dark");
    await key("Escape");
    await key("Escape");
    await act("learn");
    await click(".sources .pc-summary");
    assert.equal(await el(".sources .pc-summary").getAttribute("aria-expanded"), "true");
    assert.deepEqual(errors, []);
    console.log(
      "Pour panels, choices, date and time, suggestions, keyboard, storage and small-screen checks passed.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
