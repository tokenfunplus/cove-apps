// Isolated contract tests. No provider or real phone is involved.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  { resolve } = require("node:path");
const root = resolve(__dirname, "../apps/cove/flick/versions/1.5.0/package");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-background-networking"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 792 },
      deviceScaleFactor: process.env.FLICK_GALLERY ? 3 : 1,
    });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.name));
    await page.addInitScript(() => {
      document.addEventListener(
        "DOMContentLoaded",
        () => (document.documentElement.dataset.coveTheme = "light"),
      );
      const context = (window.ctx = {
        surface: "panel",
        suggestedText: { text: "Deliver a letter to the moon." },
      });
      window.calls = [];
      let row = null;
      window.cove = {
        ready: Promise.resolve(),
        supports: () => true,
        ui: {
          getContext: () => context,
          onContextChange: (fn) => (window.updateContext = fn),
          setInlineHeight: async () => {},
          openPanelWithDraft: async (s) => calls.push(s),
        },
        sql: {
          migrate: async () => 1,
          query: async (q) => (q.includes("cabinet") && row ? [row] : []),
          execute: async (q, [body]) => {
            if (!q.includes("cabinet")) return { changes: 1 };
            row = { body, revision: (row?.revision || 0) + 1 };
            return { changes: 1 };
          },
        },
        actions: { register: (_, fn) => (window.review = fn) },
        chat: { addToDraft: async (s) => calls.push(s) },
        ai: {
          generateLocal: async (s) => {
            calls.push(s);
            return "1|Wide shot.\n2|Tilt the letter.\n1|Hold the landing.";
          },
        },
        camera: {
          capture: async (obj) => {
            calls.push(obj);
            return { photos: [{ dataUrl: await foxPhoto(4) }] };
          },
        },
        media: {
          put: async () => {
            calls.push("photo");
            return { id: "example" };
          },
        },
      };
    });
    const tap = (a) =>
      page
        .locator('[data-act="' + a + '"]')
        .last()
        .click();
    await page.goto("file://" + root + "/index.html");
    await tap("incoming");
    await tap("model");
    await tap("local");
    await tap("draft");
    await tap("ok");
    await tap("ok");
    await page.waitForFunction(() => reel().beats.length === 3);
    assert.ok(
      await page.evaluate(
        () =>
          calls[0].includes("Deliver a letter") &&
          calls[1].includes("Tilt the letter") &&
          !calls.join("").includes("base64"),
      ),
    );
    const snap = await page.evaluate(() => review());
    assert.equal(snap.items.length, 1);
    await page.evaluate(() => {
      Object.assign(ctx, {
        phone: true,
        connected: true,
        phoneCanEdit: true,
        surface: "page",
      });
      updateContext(ctx);
    });
    await tap("camera");
    await page.waitForSelector("#vscale");
    assert.ok(
      await page.evaluate(
        () => calls.at(-1).count === 1 && !calls.includes("photo"),
      ),
    );
    await page.evaluate(() => {
      ctx.connected = false;
      updateContext(ctx);
    });
    await tap("ok");
    assert.ok(
      await page.evaluate(
        () => !calls.includes("photo") && reel().frames.length === 24,
      ),
    );
    await page.evaluate(() => {
      ctx.connected = true;
      updateContext(ctx);
    });
    await tap("ok");
    await page.waitForFunction(() => reel().frames.length === 25);
    assert.ok(await page.evaluate(() => calls.at(-1) === "photo"));
    await page.addInitScript((snap) => {
      document.addEventListener("DOMContentLoaded", () => {});
      window.coveSnapshot = snap;
    }, snap);
    await page.route("**/cove-sdk.js", (r) =>
      r.fulfill({
        contentType: "text/javascript",
        body: "ctx.snapshot=window.coveSnapshot;ctx.surface='inline'",
      }),
    );
    await page.goto("file://" + root + "/inline.html");
    await page.getByText("+", { exact: true }).click();
    if (process.env.FLICK_GALLERY)
      await page.screenshot({ path: "flick-inline-demo.png" });
    await page.getByText("Try in Flick").click();
    const trial = await page.evaluate(() => calls.at(-1));
    assert.equal(JSON.parse(trial).fps, 9);
    await page.goto("file://" + root + "/index.html");
    await page.waitForSelector(".cell");
    await page.evaluate(
      ([snap, text]) => {
        updateContext({
          surface: "panel",
          handoff: { id: "handoff", snapshot: snap, text },
        });
      },
      [snap, trial],
    );
    await tap("incoming");
    if (process.env.FLICK_GALLERY)
      await page.screenshot({ path: "flick-panel-demo.png" });
    await tap("ab");
    await page.waitForSelector("#compare");
    await tap("test:0");
    await tap("test:1");
    await tap("back");
    await tap("trial");
    await page.waitForFunction(() => reel().fps === 9);
    assert.deepEqual(
      await page.evaluate(() => [reel().frames.length, reel().beats.length]),
      [0, 3],
    );
    assert.deepEqual(errors, []);
    console.log(
      "Simulated panel, local model, reviewed draft, phone disconnect, inline trial and handoff passed.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(
    e.name,
    e.message.split("\n").slice(0, 4).join(" ").slice(0, 186),
    e.stack.match(/flick-bridge.cjs:\d+:\d+/)?.[0],
  );
  process.exitCode = 1;
});
