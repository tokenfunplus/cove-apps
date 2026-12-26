const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const folder = process.argv[2],
  screens = process.argv.includes("--screens");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking", "--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.setDefaultTimeout(4800);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
    await page.goto(pathToFileURL(join(folder, "Gather.html")).href);
    const click = (k) =>
      page
        .locator('[data-do="' + k + '"]:visible')
        .first()
        .click();
    const shot = async (file) => {
      if (!screens) return;
      await page.waitForTimeout(300);
      await page.screenshot({ path: join(folder, file + ".png") });
    };
    await page.waitForSelector("#plan");
    await shot("Studio");
    await page.locator("#list .guest").first().click();
    assert.equal(await page.locator(".seat.recommended").count(), 2);
    await click("suggest");
    assert.match(await page.locator(".dock").innerText(), /54 \/ 68/);
    await click("undo");
    await click("tab:tables");
    assert.equal(await page.locator(".index-table").count(), 9);
    await page.locator(".index-table").nth(1).hover();
    assert.equal(
      await page.locator("#plan .traced .map-btn").first().getAttribute("aria-label"),
      "Table 01",
    );
    await page.locator(".index-table").nth(1).click();
    await click("turn:1");
    assert.equal(await page.locator(".panel h2").innerText(), "Table 02");
    await click("unselect");
    await click("tab:all");
    for (let k of [2, 1, 3, 0]) {
      await click("display");
      await click("layer:" + k);
    }
    await page.locator("#list .guest").filter({ hasText: "Clara Stone" }).hover();
    assert.match(await page.locator("#tip").innerText(), /Clara Stone/);
    await page.mouse.move(10, 8);
    await click("auto");
    await page.locator(".change-row").first().click();
    await click("version:0");
    assert.match(await page.locator("#change-label").innerText(), /Unseated/);
    await click("version:1");
    if (screens) await page.waitForFunction(() => !document.querySelector("#message")?.innerText.trim());
    await shot("Compare");
    await click("close");
    await page.locator('.map-btn[aria-label="Table 01"]').click();
    await click("see3");
    await click("sun");
    assert.equal(await page.locator(".tag3").count(), 8);
    await page.waitForTimeout(610);
    await shot("Venue");
    await page.locator(".tag3").first().click();
    await page.waitForTimeout(720);
    assert.match(await page.locator(".tour span").innerText(), /Seat 1/);
    await shot("Seat-view");
    await click("next3");
    await click("sun");
    assert.match(await page.locator(".tour span").innerText(), /Seat 2/);
    await click("eye3");
    await click("home3");
    await page.waitForTimeout(720);
    await click("sun");
    await shot("Evening");
    await click("next3");
    await click("names3");
    assert.equal(await page.locator(".tag3").count(), 0);
    await click("plan");
    await page.locator("#find").fill("Noah Stone");
    assert.equal(await page.locator(".spotlight").count(), 1);
    await click("clear");
    await page.setViewportSize({ width: 390, height: 840 });
    await shot("Pocket");
    await page.locator(".quick-seat").first().click();
    await click("drawer");
    assert.equal(await page.locator("aside").evaluate((a) => a.inert), false);
    await page.locator("aside [data-do=drawer]").click();
    await page.locator(".quick .rail .pill").first().click();
    await page.locator(".quick-seat").nth(1).click();
    await page.locator(".panel .person").filter({ hasText: "Assign seat" }).first().click();
    assert.equal(await page.locator("#list .guest").count(), 56);
    assert.match(await page.locator(".quick").innerText(), /Unseated 3/);
    await page.setViewportSize({ width: 1440, height: 900 });
    await click("undo");
    await page.waitForTimeout(150);
    const drag = async (from, to) => {
      let a = await from.boundingBox(),
        x = a.x + a.width / 2,
        y = a.y + a.height / 2;
      let dest = to.boundingBox ? await to.boundingBox() : null;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(
        dest ? dest.x + dest.width / 2 : x + to[0],
        dest ? dest.y + dest.height / 2 : y + to[1],
        { steps: 14 },
      );
      await page.mouse.up();
      await page.waitForTimeout(110);
    };
    const seats = page.locator("#plan .seat");
    const empty = page.locator('#plan [aria-label$="Empty seat"]').first();
    await drag(page.locator("#list .guest").first(), empty);
    assert.match(await page.locator(".dock").innerText(), /53 \/ 68/);
    await drag(
      page.locator('#plan .seat[aria-label$="Alice Young"]'),
      page.locator('#plan .seat[aria-label$="Noah Stone"]'),
    );
    assert.match(await page.locator(".dock").innerText(), /53 \/ 68/);
    await drag(page.locator('#plan .seat[aria-label$="Alice Young"]'), seats.first());
    assert.match(await page.locator("#message").innerText(), /pinned/);
    const table = page.locator('.map-btn[aria-label="Table 01"]');
    let start = await table.boundingBox();
    await drag(table, [15, 25]);
    let end = await table.boundingBox();
    assert.ok(end.y - start.y > 20);
    await click("undo");
    await click("auto");
    await click("save");
    await page.waitForSelector(".sheet", { state: "hidden" });
    assert.match(await page.locator(".dock").innerText(), /56 \/ 68/);
    await click("print");
    async function getFile(key) {
      const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 15000 }), click(key)]);
      return dl;
    }
    for (const [i, count] of [1, 3, 3, 6, 3].entries()) {
      await click("printmode:" + i);
      const dl = await getFile("pdf"),
        buffer = readFileSync(await dl.path());
      assert.equal(
        await page.evaluate(
          async (b64) => (await PDFLib.PDFDocument.load(b64)).getPageCount(),
          buffer.toString("base64"),
        ),
        count,
      );
      assert.ok(buffer.length < 32 * 1024 * 1024);
      if (i === 3 && screens) await dl.saveAs(join(folder, "Place-cards.pdf"));
      console.log(dl.suggestedFilename(), count, "sheets", buffer.length, "bytes");
    }
    const guests = readFileSync(await (await getFile("csv")).path(), "utf8");
    assert.equal(guests.split("\r\n").length, 57);
    const image = readFileSync(await (await getFile("png")).path());
    assert.equal(image.toString("ascii", 1, 4), "PNG");
    await click("close");
    await click("nav:door");
    await page.setViewportSize({ width: 360, height: 740 });
    await page.locator("#find").fill("Noah");
    await page.locator('[data-do^="check:"]').first().click();
    assert.match(await page.locator("h1").innerText(), /1 of 56/);
    await page.locator(".receipt button").click();
    assert.match(await page.locator("#pass canvas").getAttribute("aria-label"), /Noah Stone/);
    const pass = await getFile("passpng");
    if (screens) await pass.saveAs(join(folder, "Guest-pass.png"));
    await click("close");
    await page.reload();
    await click("nav:door");
    assert.match(await page.locator("h1").innerText(), /1 of 56/);
    assert.deepEqual(errors, []);
    console.log("Gather offline flows passed.");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(
    e.message.slice(0, 330),
    e.stack
      ?.split("\n")
      .filter((s) => s.includes("gather-browser.cjs"))
      .at(-1),
  );
  process.exitCode = 1;
});
