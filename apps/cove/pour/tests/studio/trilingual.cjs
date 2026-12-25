// Exercise all locales and inspect host requests without synthesizing speech.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ locale: "ja-JP", viewport: { width: 1210, height: 925 } });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message.slice(0, 100));
    });
    const get = (q) => page.locator(q).first(),
      click = (q) => get(q).click(),
      a = (k) => click("[data-act=" + k + "]"),
      p = (k) => click("[data-p=" + k + "]");
    const shot = async (name) => {
      if (process.env.POUR_SHOTS)
        await page.screenshot({ path: path.join(process.env.POUR_SHOTS, "Pour-" + name + ".png") });
    };
    const check = async (title) => {
      for (const width of [320, 390, 768, 1050, 1210]) {
        await page.setViewportSize({ width, height: 925 });
        await page.evaluate(() => new Promise(requestAnimationFrame));
        const overflow = await page.evaluate(() =>
          [document.documentElement, ...document.querySelectorAll("pour-panel[open]")]
            .filter((el) => el.scrollWidth > el.clientWidth + 2)
            .map((el) => el.tagName + "+" + (el.scrollWidth - el.clientWidth)),
        );
        assert.deepEqual(overflow, [], title + " at " + width + " " + overflow);
      }
    };
    await page.goto(pathToFileURL(path.resolve(process.argv[2])).href);
    await get(".station").waitFor();
    const lang = () => get("html").getAttribute("lang");
    const choose = async (code) => {
      await a("locale");
      await click('[data-lang="' + code + '"]');
      await page.waitForFunction((code) => document.documentElement.lang.startsWith(code), code);
    };
    assert.equal(await lang(), "ja-JP");
    await check("Home");
    await shot("ja-home");
    for (const key of ["recipes", "beans", "journal", "learn"]) {
      await a(key);
      await check(key);
      assert.doesNotMatch(
        await get("main").innerText(),
        /Quick log|Brew setup|Brewing|Coffee guide|My recipes|Start your journal|\u51b2\u716e|\u8c46\u4ed3/,
      );
    }
    const cards = await page.evaluate(() => PourGuideData.length);
    assert.equal(cards, 85);
    await click("[data-topic=fix]");
    await shot("ja-guide");
    const search = get(".guide-title input");
    for (const [term, id] of [
      ["\u5835\u6c34", "stall"],
      ["\u30b2\u30a4\u30b7\u30e3", "gesha"],
      ["Gesha", "gesha"],
      ["\u30b0\u30b8", "ethiopia"],
      ["\u9178\u3063\u3071\u3044", "sour"],
      ["TDS", "meter"],
    ]) {
      await search.fill(term);
      const matches = await page.evaluate(() =>
        [...document.querySelectorAll("[data-card]")].map((el) => PourGuideData[el.dataset.card].id),
      );
      assert.ok(matches.includes(id), id);
    }
    await search.fill("\u5835\u6c34");
    await click("[data-save=stall]");
    await get("[data-save=stall][aria-pressed=true]").waitFor();
    await page.reload();
    await a("learn");
    await click("[data-topic=saved]");
    assert.equal(await get("[data-save]").getAttribute("data-save"), "stall");
    await click("[data-follow=fines]");
    await p("shape");
    await a("cancel");
    await choose("zh");
    await click("[data-topic=fix]");
    await click(
      '[data-card="' + (await page.evaluate(() => PourGuideData.findIndex((x) => x.id === "stall"))) + '"]',
    );
    await shot("zh-guide");
    await click("[data-topic=species]");
    await get(".guide-more").waitFor();
    await page.setViewportSize({ width: 1210, height: 1050 });
    await shot("zh-arabica");
    await choose("en");
    await check("English guide");
    await choose("ja");
    await page.reload();
    await get(".station").waitFor();
    assert.equal(await lang(), "ja-JP");
    await a("quick");
    await get("[name=note]").fill("V60 16g 93\u5ea6 \u304a\u6e6f240g 3\u6295 2\u52065\u79d2");
    await a("parse");
    for (const [k, v] of Object.entries({
      dose: "16",
      water: "240",
      temp: "93",
      count: "3",
      duration: "2:05",
    })) {
      assert.equal(await get("#params [name=" + k + "]").evaluate((el) => el.value), v, k);
    }
    await check("Quick log");
    await a("cancel");
    await page.evaluate(() => {
      window.calls = [];
      window.context = {
        speechNarrationAvailable: true,
        speechAutoplay: false,
        speechRoles: [
          { id: "guide", model: "Model A", voice: "Voice A", languages: ["ja", "en"] },
          { id: "second", model: "Model B", voice: "Voice B", languages: ["zh"] },
        ],
      };
      window.cove = {
        supports: (k) => ["speech.read", "speech.speak", "speech.stop", "speech.setAutoplay"].includes(k),
        ui: { getContext: () => context },
        speech: {
          setAutoplay: async ({ enabled }) => {
            context.speechAutoplay = enabled;
            return { enabled };
          },
          read: async (o) => {
            calls.push(o);
            return { accepted: true };
          },
          speak: async (o) => {
            calls.push(o);
            return { started: true };
          },
          stop: async () => {
            calls.push("stop");
          },
        },
      };
    });
    await a("recipes");
    await a("brew");
    await get("#voice-armed").waitFor();
    await check("Brew with local roles");
    await page.setViewportSize({ width: 1210, height: 1000 });
    await get(".voice-help .pc-summary").click();
    await shot("ja-voice");
    await a("start");
    assert.equal(await get("#voice-source").evaluate((el) => el.value), "local");
    assert.deepEqual(
      await get("#voice-source").evaluate((el) => JSON.parse(el.dataset.rows).map(([value]) => value)),
      ["local", "role:guide", "device"],
    );
    await check("Japanese timer");
    await page.setViewportSize({ width: 390, height: 844 });
    await shot("ja-timer");
    assert.equal(await page.evaluate(() => calls.length), 0);
    await get("#voice-source").click();
    await get('.pc-menu [data-value="role:guide"]').click();
    await p("speak");
    const first = await page.evaluate(() => calls[0]);
    assert.equal(first.role, "guide");
    assert.equal(first.language, "ja");
    assert.equal(first.autoplay, true);
    assert.match(first.text, /30\u30b0\u30e9\u30e0/);
    await page.evaluate(() => {
      PourAtelier.clock().since = Date.now() - 30000;
    });
    await page.waitForFunction(() => calls.some((x) => x.text?.includes("125")));
    await a("pause");
    assert.equal(await page.evaluate(() => calls.at(-1)), "stop");
    await a("stop");
    await a("confirm");
    await a("start");
    assert.equal(await get("#voice-source").evaluate((el) => el.value), "role:guide");
    await a("stop");
    await a("confirm");
    await choose("zh");
    await a("start");
    assert.equal(await get("#voice-source").evaluate((el) => el.value), "local");
    await p("speak");
    assert.equal(await page.evaluate(() => calls.at(-1).language), "zh");
    await get("#voice-source").click();
    await get('.pc-menu [data-value="device"]').click();
    assert.equal(await page.evaluate(() => calls.at(-1)), "stop");
    await p("speak");
    assert.equal(await page.evaluate(() => calls.at(-1).language), "zh-CN");
    await p("speak");
    await a("stop");
    await a("confirm");
    await get("#voice-source").click();
    await get('.pc-menu [data-value="local"]').click();
    await get("#voice-armed").click();
    await page.evaluate(() => {
      cove.speech.setAutoplay = () =>
        new Promise(
          (resolve) =>
            (window.finishApproval = (enabled) => {
              context.speechAutoplay = enabled;
              resolve({ enabled });
            }),
        );
    });
    await a("start");
    await page.waitForFunction(() => typeof window.finishApproval === "function");
    assert.equal(await page.locator(".session").count(), 0);
    await page.evaluate(() => {
      finishApproval(false);
      window.finishApproval = null;
    });
    await page.waitForFunction(
      () => document.querySelector("#voice-armed").getAttribute("aria-checked") === "false",
    );
    await get("#voice-armed").click();
    await a("start");
    await page.waitForFunction(() => typeof window.finishApproval === "function");
    assert.equal(await page.locator(".session").count(), 0);
    await page.evaluate(() => {
      finishApproval(true);
    });
    await get(".session").waitFor();
    await page.waitForFunction(() => calls.at(-1)?.language === "zh");
    assert.match(await page.evaluate(() => calls.at(-1).text), /30\u514b/);
    await page.evaluate(() => {
      context.speechPlayback = "failed";
      PourAtelier.refreshVoice();
    });
    assert.equal(await get("[data-p=speak]").getAttribute("aria-pressed"), "false");
    assert.deepEqual(errors, []);
    console.log(
      "Language switching, Japanese quick log, field guide, bookmarks, simulated managed narration and device voice passed.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(
    e.message.slice(0, 430),
    e.stack
      ?.split("\n")
      .filter((x) => x.includes("trilingual.cjs:"))
      .slice(0, 2),
  );
  process.exitCode = 1;
});
