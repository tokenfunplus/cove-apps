const { chromium } = require("playwright-core");
const { readFileSync } = require("node:fs");
const assert = require("node:assert/strict");
const idList = ["lumi", "second-take", "marquee", "split"];
async function run() {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-background-networking"],
  });
  try {
    for (const app of idList) {
      let failures = 0;
      const page = await b.newPage({ viewport: { width: 340, height: 640 } });
      page.on("pageerror", (e) => {
        console.error(e.message);
        failures++;
      });
      page.setDefaultTimeout(2200);
      await page.route("**/*", (route) => {
        const file = route.request().url().split("/").pop();
        if (file === "cove-sdk.js")
          return route.fulfill({
            contentType: "text/javascript",
            body: "// Test fixture",
          });
        if (!/^[a-zA-Z.-]+$/.test(file)) return route.abort();
        return route.fulfill({
          path: require("node:path").join(
            __dirname,
            "../apps/cove",
            app,
            "versions/1.1.0/package",
            file,
          ),
        });
      });
      await page.addInitScript(
        ({ app }) => {
          const snapshots = {
            lumi: "Example · ¶ 1/2\nA short text for the reader.",
            "second-take": "Meeting · 00:30\n3 units\nThis sounds clear.",
            marquee:
              "Sunset\nFilm · 88 min · Quiet · Watching\nList — Together",
            split:
              "Dinner · USD $10.00\nAlex paid $10.00, share $5.00\nSuggested transfers\nMae → Alex $5.00",
          };
          const inline = location.pathname.endsWith("inline.html");
          const snapshot = {
            items: [
              { label: "Example", detail: "Demo", content: snapshots[app] },
            ],
          };
          const context = inline
            ? { surface: "inline", snapshot }
            : {
                surface: "panel",
                handoff: {
                  id: "h1",
                  snapshot,
                  text: JSON.stringify({ index: 0, focus: true }),
                },
              };
          window.sent = 0;
          window.cove = {
            ready: Promise.resolve(),
            supports: () => true,
            sql: {
              migrate: async () => 1,
              query: async () => [],
              execute: async () => {
                throw Error("No automatic writes");
              },
            },
            actions: {
              register(k, v) {
                window.records = v;
              },
            },
            chat: {
              addToDraft() {
                window.sent++;
                return Promise.resolve();
              },
            },
            ai: {
              generateLocal: async () => "Reviewed suggestion",
              cancel: async () => {},
            },
            ui: {
              getContext: () => context,
              onContextChange: (fn) => fn(context),
              setInlineHeight: async () => {},
              openPanelWithDraft: async (t) => {
                window.transferred = JSON.parse(t);
              },
            },
          };
        },
        { app },
      );
      await page.goto("https://test.invalid/inline.html");
      const trial = page.locator("#trial");
      await trial.waitFor();
      const expander = trial.locator("button");
      if (await expander.count()) await expander.click();
      await page.click("#transfer");
      assert.equal(await page.evaluate(() => window.transferred.index), 0);
      await page.goto("https://test.invalid/index.html");
      await page.click("#incoming button:first-child");
      await page.locator("dialog").waitFor();
      assert.equal(await page.evaluate(() => sent), 0);
      await page.click("#dismiss");
      if (app === "lumi") {
        await page.click("#explain");
        await page.click("#onDevice");
        assert.equal(
          await page.locator("[name=result]").inputValue(),
          "Reviewed suggestion",
        );
        await page.click("[data-save]");
        await page.click("#keepGloss");
        await page.locator("[name=note]").waitFor();
      }
      assert.equal(failures, 0);
      console.log("Simulated inline and panel handoff", app, "passed");
      await page.close();
    }
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
