// Explicit, network-isolated SDK simulations using only synthetic records.
const { chromium } = require("playwright-core");
const { DatabaseSync } = require("node:sqlite");
const { readFileSync } = require("node:fs");
const { join, resolve } = require("node:path");
const assert = require("node:assert/strict");
const cwd = resolve(process.argv[2] || ".");
async function run(browser, inline) {
  const dir = join(cwd, "verify-bay");
  const source = join(__dirname, "../apps/cove/bay/versions/1.5.0/package");
  const items = JSON.parse(readFileSync(join(dir, "bay-sample.json"), "utf8"));
  const page = await browser.newPage({
    viewport: { width: inline ? 592 : 408, height: 800 },
    deviceScaleFactor: 3,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.name));
  page.setDefaultTimeout(4000);
  const db = new DatabaseSync(":memory:");
  for (const batch of JSON.parse(
    readFileSync(join(source, "cove-startup.json"), "utf8"),
  ).steps)
    for (const row of batch) db.prepare(row.sql).run(...row.params);
  await page.exposeFunction("querySQL", (sql, args = []) =>
    db.prepare(sql).all(...args),
  );
  await page.exposeFunction("writeSQL", (sql, args = []) =>
    db.prepare(sql).run(...args),
  );
  await page.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (
      u.origin !== "https://fixture.invalid" ||
      !/^\/[\w.-]+\.(?:css|js|html|png|webp)$/.test(u.pathname)
    )
      return route.abort();
    return route.fulfill(
      u.pathname === "/cove-sdk.js"
        ? { contentType: "text/javascript", body: "// Local fixture" }
        : { path: join(source, u.pathname) },
    );
  });
  await page.addInitScript(
    ({ items, inline }) => {
      const context = inline
        ? {
            surface: "inline",
            snapshot: { items },
            theme: "light",
            readOnly: true,
          }
        : {
            surface: "panel",
            theme: "light",
            phone: false,
            phoneCanEdit: true,
            connected: true,
            browserSelection: {
              domain: "test.invalid",
              id: "clip-1",
              format: "cove.browser-selection/1",
              text: "Desk 120 × 64 cm",
            },
          };
      window.fixture = { context };
      window.cove = {
        ready: Promise.resolve(),
        supports: (k) =>
          !inline ||
          ["ui.openPanelWithDraft", "ui.setInlineHeight"].includes(k),
        ui: {
          getContext: () => context,
          onContextChange: (cb) => {
            fixture.update = cb;
          },
          setInlineHeight: async (h) => {
            fixture.h = h;
          },
          openPanelWithDraft: async (t) => {
            fixture.handoff = JSON.parse(t);
          },
          acceptBrowserSelection: async () => {
            fixture.accepted = true;
            return { ok: true };
          },
        },
        actions: {
          register: (_, fn) => (fixture.review = fn),
          thumbnailLimits: { totalURLBytes: 163840 },
        },
        sql: {
          migrate: async () => {},
          query: window.querySQL,
          execute: window.writeSQL,
        },
        ai: {
          generateLocal: async (prompt) => {
            fixture.prompt = prompt;
            if (prompt.includes("Reading corner"))
              return JSON.stringify({
                plans: [
                  { moves: [{ id: 4, x: 124, y: 149, r: 0 }] },
                  { moves: [{ id: 4, x: 136, y: 158, r: 0 }] },
                  { moves: [{ id: 2, x: 113, y: 9, r: 0 }] },
                ],
              });
            return JSON.stringify(
              JSON.parse(
                prompt.split("data: ")[1].split(". Goal:")[0],
              ).items.map(({ id, x, y, r }) => ({ id, x, y, r })),
            );
          },
          cancel: async () => {},
        },
        media: {
          export: async (r) => {
            fixture.exported = r;
          },
        },
        local: {
          orient: async () => {
            if (fixture.orient === "denied") throw Error("Denied");
            if (!fixture.orient) return null;
            return { dataUrl: window.baySampleSheet().toDataURL(), angle: 0 };
          },
        },
      };
      document.addEventListener(
        "DOMContentLoaded",
        () => (document.documentElement.dataset.coveTheme = "light"),
      );
    },
    { items, inline },
  );
  const click = (s) => page.locator(s).first().click();
  try {
    await page.goto(
      "https://fixture.invalid/" + (inline ? "inline" : "index") + ".html",
    );
    if (inline) {
      await page.waitForSelector("#transfer");
      await click("#angle");
      await click("#angle");
      await page.mouse.move(0, 0);
      await page.waitForTimeout(300);
      await page
        .locator("#app")
        .screenshot({ path: join(dir, "bay-card.png") });
      assert.ok(await page.evaluate(() => fixture.h <= 595 && fixture.h > 160));
      await click("#next");
      await click("#transfer");
      assert.equal(await page.evaluate(() => fixture.handoff.index), 1);
      assert.equal(await page.evaluate(() => fixture.review), undefined);
      await page.setViewportSize({ width: 320, height: 660 });
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= 320),
      );
    } else {
      await click("#incoming button");
      assert.ok(!(await page.evaluate(() => fixture.accepted)));
      await click("[data-save]");
      await page.waitForSelector("dialog input");
      assert.ok(await page.evaluate(() => fixture.accepted));
      assert.equal(await page.inputValue("[name=w]"), "120");
      assert.equal(await page.inputValue("[name=d]"), "64");
      await click("#dismiss");
      const before = await page.evaluate(() => JSON.stringify(room));
      await click("#floorPlan");
      await click("#tracePick");
      await page.evaluate(() => (fixture.orient = "denied"));
      await click("#tracePick");
      await page.waitForSelector("#traceError:not(:empty)");
      await page.evaluate(() => (fixture.orient = "approved"));
      await click("#tracePick");
      await page.waitForSelector("#traceCanvas");
      await click("#traceClose");
      assert.equal(await page.evaluate(() => JSON.stringify(room)), before);
      await click("#suggest");
      await click("[data-save]");
      await click("#onDevice");
      await page.waitForSelector(".twins svg");
      await click("#dismiss");
      assert.equal(await page.evaluate(() => JSON.stringify(room)), before);
      await click("#suggest");
      await page.fill('[name="goal"]', "Reading corner");
      await click("#lockList summary");
      await page.check('[name="fix2"]');
      await click("[data-save]");
      await click("#onDevice");
      await page.waitForSelector(".twins svg");
      assert.equal(await page.locator("[data-variant]").count(), 2);
      assert.match(await page.evaluate(() => fixture.prompt), /"fixed":true/);
      await click('[data-variant="1"]');
      await click("#sameLens");
      await page.waitForSelector(".renderPair.ready", { timeout: 18000 });
      await page.locator("#reveal").press("ArrowLeft");
      assert.equal(await page.inputValue("#reveal"), "49");
      await click("[data-save]");
      assert.equal(await page.evaluate(() => room.items[3].x), 136);
      assert.equal(await page.evaluate(() => room.items[1].locked), true);
      await click("#undo");
      assert.equal(await page.evaluate(() => JSON.stringify(room)), before);
      await click("#more");
      await click("#image");
      await page.waitForFunction(() =>
        fixture.exported?.dataUrl?.startsWith("data:image/png;"),
      );
      await click("#dismiss");
      await page.evaluate((items) => {
        const context = {
          surface: "panel",
          handoff: {
            id: "simulation",
            text: JSON.stringify({ index: 1 }),
            snapshot: { items },
          },
        };
        Object.assign(fixture.context, context, {
          browserSelection: null,
          connected: true,
        });
        fixture.update(fixture.context);
      }, items);
      await click("#incoming button");
      await page.waitForSelector("dialog[open]");
      assert.ok((await page.innerText("dialog")).includes(items[1].label));
      await click("#dismiss");
    }
    assert.deepEqual(errors, []);
    console.log(
      "bay",
      inline
        ? "inline selection and handoff"
        : "panel, clips and optional methods",
      "simulation passed",
    );
  } finally {
    db.close();
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-background-networking"],
  });
  try {
    for (const inline of [true, false]) await run(browser, inline);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(
    e.message.slice(0, 270),
    e.stack.split("\n").find((k) => k.includes("bay-simulated")),
  );
  process.exitCode = 1;
});
