const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking", "--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 650 }, hasTouch: true });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(process.env.O + "/Wilding.html").href);
    const ev = (code) => page.evaluate(code),
      tap = async (a) =>
        page
          .locator('.dialog [data-act="' + a + '"],body:not(:has(.dialog)) [data-act="' + a + '"]')
          .first()
          .tap();
    const fit = async () =>
      assert(
        await ev("[document.documentElement,...all('.dialog')].every(el=>el.scrollWidth<=el.clientWidth+1)"),
      );
    assert.equal(await ev("visible().length"), 24);
    await tap("walks");
    await fit();
    await tap("walk:2");
    await fit();
    await tap("guess:" + (await ev("round.options.find(n=>n!==12)")));
    assert.equal(await ev("walkCount()"), 0);
    await tap("guess:12");
    await fit();
    await tap("nextMatch");
    await tap("close");
    await page.waitForTimeout(500);
    await page.reload();
    assert.equal(await ev("walkCount()"), 1);
    await tap("walks");
    await tap("walk:2");
    assert.equal(await ev("round.order[0]"), 13);
    await ev(
      `(async()=>{for(let t of [2,0,1,3]){await run("walk:"+t);for(const n of round.order.slice()){if(round.options.length!==3||!round.options.includes(n))throw Error("Invalid choices");await run("guess:"+n);await run("nextMatch");}}await flush()})()`,
    );
    assert.equal(await ev("walkCount()"), 24);
    await fit();
    await tap("fieldnote:20");
    await page.locator("[data-key=name]").fill("A local flower");
    await tap("saveitem");
    await page.locator(".zoom").waitFor();
    await tap("close");
    await tap("personal");
    assert.equal(await ev("visible().length"), 1);
    await tap("personal");
    await tap("drawer:3");
    await tap("open:s22");
    await tap("like");
    await tap("close");
    await tap("open:s21");
    await tap("delete");
    await tap("remove");
    await page.waitForTimeout(500);
    await page.reload();
    assert(await ev("!find('s21') && find('s22').fav && visible().length===24 && walkCount()===24"));
    assert.deepEqual(errors, []);
    console.log("All 24 detail matches, resume, observation, favorites and deletion OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
