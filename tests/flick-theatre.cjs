const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  { resolve } = require("node:path"),
  { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-background-networking"],
  });
  let p, step;
  const errors = [];
  try {
    p = await b.newPage({
      viewport: { width: 1280, height: 792 },
      deviceScaleFactor: 1,
      acceptDownloads: true,
    });
    p.on("pageerror", (e) => {
      console.log("Runtime issue", e.message.slice(0, 140));
      errors.push(e.name);
    });
    p.on("request", (r) => {
      if (r.url().startsWith("http")) errors.push("remote request");
    });
    p.setDefaultTimeout(5500);
    const ready = () => p.waitForFunction(() => !busy && !locking);
    const act = async (a) => {
      step = a;
      await ready();
      await p
        .locator('[data-act="' + a + '"]:visible')
        .last()
        .click();
      await ready();
    };
    const wait = (ms) => p.waitForTimeout(ms);
    const shot = async (name) => {
      await wait(215);
      const [w, s, d] = await p.evaluate(() => [
        innerWidth,
        document.body.scrollWidth,
        $("#sheet").scrollWidth - $("#sheet").clientWidth,
      ]);
      assert.ok(w >= s - 1 && d <= 1, name + " overflow");
      console.log(name, w);
      await p.screenshot({ path: "studio-" + name + ".png" });
    };
    const drag = async (selector, from, to) => {
      const box = await p.locator(selector).first().boundingBox();
      await p.mouse.move(
        box.x + from[0] * box.width,
        box.y + from[1] * box.height,
      );
      await p.mouse.down();
      await p.mouse.move(
        box.x + to[0] * box.width,
        box.y + to[1] * box.height,
        { steps: 21 },
      );
      await p.mouse.up();
      await ready();
    };
    await p.goto(pathToFileURL(resolve(process.argv[2])).href);
    await p.waitForFunction(() => assets.has("fox0"));
    await shot("home");
    await act("puppets");
    await p.waitForFunction(() => wardrobe.size === 5);
    await shot("cast");
    await act("felt:0");
    await shot("rig");
    await drag("#marionette", [0.75, 0.36], [0.7, 0.21]);
    await act("eyes");
    await act("way:2");
    await act("time:3");
    await act("weather:3");
    await shot("night");
    await act("way:1");
    await act("target");
    await drag("#marionette", [0.66, 0.37], [0.84, 0.18]);
    await act("tempo:2");
    await act("preview");
    await shot("path");
    await act("preview");
    await act("ok");
    await p.waitForFunction(() => reel().frames.length === 36);
    assert.equal(await p.evaluate(() => current().actor), "fox");
    await act("edit");
    await act("adjust");
    await act("eyes");
    await act("ok");
    await act("framing");
    await act("ratio:1");
    await act("effect:2");
    await shot("ratio");
    await act("ok");
    assert.equal(await p.evaluate(() => $("#scene").height), 1280);
    await act("caption");
    await p.locator("#text").fill("Moonrise");
    await act("line");
    await act("face:1");
    await act("ok");
    await act("sound");
    await act("cue:0");
    await act("cue:2");
    await shot("audio");
    await act("ok");
    await p.waitForFunction(() => reel().tracks.length === 2);
    await act("room");
    await act("projects");
    await shot("vault");
    await act("close");
    await act("room");
    await act("guide");
    await shot("guide");
    await act("close");
    await act("room");
    await act("inspect");
    await p.waitForFunction(() => !$("#scan"));
    await act("ok");
    await act("room");
    await act("learn");
    await act("ok");
    await act("ok");
    await act("ok");
    await p.waitForFunction(() => playing);
    await act("play");
    await p.waitForFunction(() => !playing);
    assert.equal(await p.evaluate(() => reel().frames.length), 12);
    await wait(330);
    await drag(".trim", [0.5, 0.5], [4.6, 0.5]);
    await p.waitForFunction(() => reel().frames[0].h > 1);
    await act("room");
    await act("projects");
    await act("backup");
    const d = p.waitForEvent("download");
    await act("part:0");
    const result = await d;
    assert.match(result.suggestedFilename(), /\.json$/);
    const text = require("node:fs").readFileSync(await result.path(), "utf8");
    await act("close");
    await p.evaluate((input) => receiveProject([input]), text);
    await act("ok");
    assert.equal(await p.evaluate(() => reel().frames.length), 12);
    for (const width of [1280, 834, 480, 390, 320]) {
      await p.setViewportSize({ width, height: width === 320 ? 650 : 780 });
      await act("puppets");
      await act("felt:1");
      await act("way:2");
      await shot("mobile" + width);
      await act("close");
      await shot("desk" + width);
      await act("room");
      await shot("menu" + width);
      await act("close");
    }
    assert.deepEqual(errors, []);
    console.log("Theatre, framing, sound, lesson, vault and screens passed");
  } catch (e) {
    console.log("Failed at", step, e.message.split("\n")[0].slice(0, 165));
    console.log(
      (e.stack || "")
        .split("\n")
        .filter((l) => l.includes("flick-theatre"))
        .slice(-2),
    );
    if (p) await p.screenshot({ path: "studio-error.png" }).catch(() => {});
    process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
