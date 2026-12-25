// Test the generated file, then simulate capabilities that require an interactive device.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const fs = require("node:fs");
const source = pathToFileURL(path.resolve(process.argv[2])).href;
const dir = process.env.POUR_SHOTS;
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      locale: "zh-CN",
      viewport: { width: 1260, height: 870 },
      acceptDownloads: true,
    });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 130)));
    await page.goto(source);
    const get = (q) => page.locator(q + ":visible").first(),
      click = (q) => get(q).click(),
      p = (k) => click("[data-p=" + k + "]"),
      a = (k) => click("[data-act=" + k + "]");
    const shot = async (k) => {
      if (!dir) return;
      await page.waitForTimeout(180);
      await page.screenshot({ path: path.join(dir, k + ".png") });
    };
    await p("scenes");
    await click('[data-p=scene][data-index="0"]');
    await get(".station .moment-0").waitFor();
    await shot("Pour-home");
    await page.setViewportSize({ width: 390, height: 844 });
    await shot("Pour-mobile");
    await a("start");
    await page.evaluate(() => {
      const timer = PourAtelier.clock();
      timer.since = Date.now() - 36000;
    });
    await page.waitForTimeout(240);
    assert.match(await get("#p-target").innerText(), /125 g/);
    await shot("Pour-timer");
    await p("lock");
    await a("finish");
    assert.equal(await get("pour-panel").count(), 0);
    await get("[data-act=finish]").hover();
    await page.mouse.down();
    await page.waitForTimeout(1340);
    await page.mouse.up();
    await get("#params").waitFor();
    await a("cancel");
    await a("stop");
    await a("confirm");
    await page.reload();
    await get(".station").waitFor();
    assert.equal(await get("[data-p=continue]").count(), 0);
    await a("recommend");
    await click('[data-roast="Light"]');
    await get(".match").waitFor();
    await a("brew");
    await a("learn");
    await p("lesson");
    await p("next-lesson");
    await shot("Pour-lesson");
    await a("cancel");
    await a("brew");
    await page.setViewportSize({ width: 1120, height: 880 });
    await page.evaluate(() => {
      window.spoken = [];
      window.prompts = [];
      let end = null;
      window.cove = {
        supports: (key) =>
          [
            "ai.generateLocal",
            "ai.cancel",
            "speech.speak",
            "speech.stop",
            "speech.setAutoplay",
            "speech.record",
            "speech.stopRecording",
            "images.extractText",
          ].includes(key),
        ui: { getContext: () => ({ speechAutoplay: true }) },
        ai: {
          generateLocal: async (prompt) => {
            window.prompts.push(prompt);
            return JSON.stringify({ index: 0, reason: "<b>test</b>" });
          },
          cancel: async () => {},
        },
        speech: {
          record: () => new Promise((resolve) => (end = resolve)),
          stopRecording: async () =>
            end({
              text: "\u5341\u516d\u514b\u8c46\u5b50\uff0c\u4e5d\u5341\u4e09\u5ea6\uff0c\u5206\u4e09\u6bb5",
            }),
          speak: async (msg) => {
            window.spoken.push(msg.text);
            return { started: true };
          },
          stop: async () => {},
          setAutoplay: async () => ({ enabled: true }),
        },
        images: { extractText: async () => ({ text: "Name: Test lot\nWashed\n250 g" }) },
      };
    });
    await a("beans");
    await a("bean-add");
    await p("scan");
    await p("fill");
    assert.equal(await get("input[name=name]").evaluate((el) => el.value), "Test lot");
    await a("cancel");
    await a("brew");
    await a("start");
    await p("speak");
    await page.evaluate(() => (PourAtelier.clock().since = Date.now() - 25000));
    await page.waitForFunction(() => window.spoken.length === 2);
    assert.ok(await page.evaluate(() => window.spoken[1].includes("125")));
    await page.evaluate(() => (PourAtelier.clock().since = Date.now() - 30000));
    await page.waitForFunction(() => window.spoken.length === 3);
    await page.waitForTimeout(430);
    assert.equal(await page.evaluate(() => window.spoken.length), 3);
    await p("speak");
    await a("stop");
    await a("confirm");
    await a("quick");
    await click('[data-field="note"]');
    await click('[data-field="note"]');
    assert.equal(await get("#params [name=temp]").evaluate((el) => el.value), "93");
    assert.equal(await get("#params [name=dose]").evaluate((el) => el.value), "16");
    assert.equal(await get("#params [name=count]").evaluate((el) => el.value), "3");
    await get("#params [name=notes]").fill("private tasting note");
    await get("#params [name=bean]").fill("Hidden lot");
    await get("#params [name=personal]").click();
    await click('[data-n="5"]');
    await click("#params [data-submit]");
    await get(".j-entry").waitFor();
    await p("barista");
    await p("ask");
    await get("[data-p=check-ai]").waitFor();
    assert.ok(
      await page.evaluate(
        () =>
          !window.prompts[0].includes("private tasting note") && !window.prompts[0].includes("Hidden lot"),
      ),
    );
    assert.ok((await get("#reply").innerText()).includes("<b>test</b>"));
    await a("cancel");
    await page.evaluate(() => {
      delete window.cove;
    });
    await p("stats");
    await p("poster");
    const pending = page.waitForEvent("download");
    await p("save-png");
    const download = await pending;
    const bytes = fs.readFileSync(await download.path());
    assert.equal(bytes.readUInt32BE(16), 1080);
    assert.equal(bytes.readUInt32BE(20), 1350);
    if (dir) fs.writeFileSync(path.join(dir, "Pour-poster.png"), bytes);
    assert.deepEqual(errors, []);
    console.log("Offline file, PNG, touch lock and simulated local tools passed.");
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(
    err.message.slice(0, 230),
    err.stack
      .split("\n")
      .filter((s) => s.includes("offline.cjs"))
      .slice(-2),
  );
  process.exitCode = 1;
});
