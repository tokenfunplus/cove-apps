const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 320, height: 665 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(pathToFileURL(process.env.O + "/Pitstop.html").href);
    const ev = (code) => p.evaluate(code),
      tap = (a) =>
        p
          .locator('.dialog [data-act="' + a + '"],body:not(:has(.dialog)) [data-act="' + a + '"]')
          .first()
          .tap(),
      type = (a, v) => p.locator('[data-key="' + a + '"]').fill(v);
    const fits = async () =>
      assert(
        await ev("[document.documentElement,...all('.dialog')].every(el=>el.scrollWidth<=el.clientWidth+1)"),
      );
    const shot = async (tag) => {
      await p.waitForTimeout(400);
      await p.screenshot({ path: process.env.O + "/Pitstop-" + tag + ".png" });
    };
    await tap("fleet");
    await fits();
    await tap("balance:demo");
    await fits();
    assert.equal(await ev("all('.comparisonRow').length"), 6);
    await tap("range:demo:30");
    await fits();
    await tap("demo:1");
    for (const n of [2, 3, 4, 5, 0, 3]) {
      await tap("fleet");
      await tap("demo:" + n);
      assert.equal(await ev("bodyIndex(vehicle())"), n);
      assert.equal(await ev("vehicle().logs.length"), n === 0 ? 5 : 10);
    }
    assert.equal(await ev("state.cars.length"), 6);
    await tap("own");
    await fits();
    await type("title", "My car");
    await type("plate", "PRIVATE");
    await tap("savecar");
    assert(
      await ev(
        "!vehicle().demo&&bodyIndex(vehicle())===3&&vehicle().km===0&&total()===0&&!vehicle().tasks.length&&!vehicle().plans.length",
      ),
    );
    await tap("balance");
    assert.equal(await ev("all('.comparisonRow').length"), 1);
    assert.equal(await ev("statsFor(vehicle(),0).per"), null);
    await tap("close");
    await tap("trips");
    await fits();
    await tap("example:3");
    await fits();
    await type("note", "PRIVATE");
    await tap("saveRoute");
    const id = await ev("tripList()[0]?.id");
    assert(id, await ev("$('#notice').textContent"));
    assert.equal(await ev("tripList()[0].stops.length"), 4);
    await tap("visit:" + id + ":0");
    await tap("visit:" + id + ":2");
    await fits();
    assert.equal(await ev("all('.tripMap circle').length"), 4);
    await shot("check-ins");
    await ev("flush()");
    await p.reload();
    await p.waitForSelector("[data-act=trips]");
    assert.equal(await ev("tripList()[0].visited.length"), 2);
    await tap("trips");
    await tap("itinerary:" + id);
    await tap("visit:" + id + ":1");
    await tap("visit:" + id + ":3");
    assert(
      await ev("finished(tripList()[0])&&!summary().includes('PRIVATE')&&total()===0&&vehicle().km===0"),
    );
    await tap("routeForm:" + id);
    await type("stops", "Station");
    await tap("saveRoute");
    assert(await ev("!!$('[data-act=saveRoute]')"));
    await type("stops", "One\nTwo\nThree");
    await tap("saveRoute");
    assert.equal(await ev("tripList()[0].visited.length"), 0);
    await tap("dropTrip:" + id);
    await tap("removeTrip:" + id);
    assert.equal(await ev("tripList().length"), 0);
    await tap("close");
    await tap("undo");
    assert.equal(await ev("tripList().length"), 1);
    await tap("garage");
    await fits();
    await tap("close");
    await tap("tab:service");
    await tap("suggestTask:0");
    assert.equal(await ev("val('title')"), "Charging cable check");
    await type("km", "5000");
    await tap("savetask");
    await tap("tab:build");
    await tap("quotePart:0");
    assert.equal(await ev("val('title')"), "Cable case");
    await type("cost", "41");
    await tap("saveplan");
    assert(await ev("vehicle().tasks.length===1&&sum(vehicle().plans)===41&&total()===0"));
    assert.deepEqual(errors, []);
    console.log(
      "Six bodies, demo isolation, cost comparison, itinerary editing, check-ins, persistence and undo OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message, e.stack?.split("\n")[1]);
  process.exitCode = 1;
});
