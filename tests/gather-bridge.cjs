// Simulate the browser and phone inputs without a provider, an extension or personal data.
const { DatabaseSync } = require("node:sqlite");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const db = new DatabaseSync(":memory:");
const messages = [];
(async () => {
  const browser = await chromium.launch({ channel: "chrome", args: ["--disable-background-networking"] });
  try {
    const open = async (phone = false) => {
      let page = await browser.newPage({
        viewport: phone ? { width: 390, height: 830 } : { width: 1140, height: 790 },
      });
      page.setDefaultTimeout(4500);
      await page.exposeFunction("sql", (op, sql, values) =>
        op === "all" ? db.prepare(sql).all(...values) : db.prepare(sql).run(...values),
      );
      await page.addInitScript((phone) => {
        let context = { surface: phone ? "page" : "panel", phone, connected: true, phoneCanEdit: false };
        let listener;
        window.receipts = [];
        window.change = async (data) => {
          Object.assign(context, data);
          await listener(context);
        };
        window.cove = {
          ready: Promise.resolve(),
          supports: (k) =>
            [
              "ui.acceptBrowserTable",
              "ai.generateLocal",
              "chat.addToDraft",
              "media.export",
              "images.extractText",
              "local.table",
              "browser.requestSession",
              "ui.reviewContext",
            ].includes(k),
          local: {
            table: async ({ readText }) =>
              readText
                ? {
                    cells: [
                      { row: 1, column: 0, text: "Ivy Test" },
                      { row: 0, column: 0, text: "Name" },
                      { row: 1, column: 1, text: "Friends" },
                      { row: 0, column: 1, text: "Group" },
                    ],
                  }
                : null,
          },
          images: { extractText: async () => null },
          browser: {
            requestSession: async () => ({
              pick: async () => ({
                id: crypto.randomUUID(),
                format: "cove.browser-table/1",
                headers: ["Name"],
                rows: [["From browser"]],
              }),
              close: async () => (window.closedSession = true),
            }),
          },
          sql: {
            query: (q, args) => window.sql("all", q, args),
            execute: (q, args) => window.sql("run", q, args),
            async migrate(m) {
              for (let step of m) for (let s of step) await window.sql("run", s.sql, s.params);
            },
          },
          ui: {
            getContext: () => context,
            onContextChange: (fn) => (listener = fn),
            acceptBrowserTable: async (id) => window.receipts.push(id),
          },
          actions: {
            thumbnailLimits: { maxSide: 768, maxBytes: 49152, totalURLBytes: 163840 },
            register: (name, fn) => (window.review = fn),
          },
          ai: {
            async generateLocal(query) {
              window.sent = query;
              if (query.startsWith("Write a concise")) return "Check the final seat count.";
              return '{"together":[[1,2]],"apart":[[3,4]],"near":[1]}';
            },
            cancel: async () => {},
          },
          chat: {
            async addToDraft(text) {
              window.draft = text;
              return { ok: true };
            },
          },
          media: {
            async export() {
              return { downloaded: false };
            },
          },
        };
      }, phone);
      page.on("pageerror", (err) => messages.push(err.name));
      await page.goto(pathToFileURL(join(process.argv[2], "Gather.html")).href);
      await page.waitForSelector(phone ? "#records" : "#plan");
      const click = (k) =>
        page
          .locator('[data-do="' + k + '"]:visible')
          .first()
          .click();
      return { click, page };
    };
    const { click, page } = await open();
    await click("events");
    await click("new");
    await page.locator("#eventname").fill("Test event");
    await click("save");
    await page.waitForSelector(".sheet", { state: "hidden" });
    const table = {
      id: crypto.randomUUID(),
      format: "cove.browser-table/1",
      headers: ["Name", "Group", "Meal"],
      rows: ["Kara North", "Leo Finch", "Alice Tree", "Theo Pine"].map((n) => [n, "Friends", "Vegan"]),
    };
    await page.evaluate((browserTable) => window.change({ browserTable }), table);
    await page.locator("#paste").waitFor();
    assert.equal(await page.evaluate(() => receipts.length), 0);
    await click("save");
    await click("append");
    await page.waitForFunction(() => receipts.length === 1);
    assert.equal(await page.locator("#list .guest").count(), 4);
    await click("import");
    await click("web");
    await page.waitForFunction(() => receipts.length === 2);
    await click("close");
    assert.equal(await page.locator("#list .guest").count(), 4);
    await click("desk");
    await click("scan");
    await page.waitForFunction(() => document.querySelector("#paste")?.innerText.includes("Ivy Test"));
    assert.equal(await page.locator("#paste").innerText(), '"Name","Group"\n"Ivy Test","Friends"');
    await click("ocr");
    await page.locator("#input-note").filter({ hasText: "Cancelled" }).waitFor();
    assert.match(await page.locator("#paste").innerText(), /Ivy Test/);
    await click("webpick");
    await page.waitForFunction(() => window.closedSession === true);
    assert.match(await page.locator("#paste").innerText(), /From browser/);
    await click("close");
    assert.equal(await page.locator("#list .guest").count(), 4);
    await click("rules");
    await click("ai");
    await page.locator("#prompt").fill("G1 and G2 together. G3 apart from G4. G1 near the entrance.");
    await click("send");
    await page.getByText("Proposed rules").waitFor();
    assert.doesNotMatch(await page.evaluate(() => window.sent), /Kara|Pine|Friends|Vegan|Finch|North/);
    assert.equal(JSON.parse(db.prepare("SELECT body FROM receptions").get().body).links.length, 0);
    await click("save");
    await click("auto");
    await click("save");
    await page.waitForSelector(".sheet", { state: "hidden" });
    let saved = JSON.parse(db.prepare("SELECT body FROM receptions").get().body);
    await click("desk");
    await click("briefing");
    await click("run");
    await page.locator("#host-notes").waitFor();
    assert.doesNotMatch(await page.evaluate(() => window.sent), /Kara|Pine|Friends|Vegan|Test event/);
    assert.equal(await page.evaluate(() => window.draft), undefined);
    await click("draft");
    assert.equal(await page.evaluate(() => window.draft), "Check the final seat count.");
    const card = await page.evaluate(async () => (await window.review()).items[0]);
    assert.ok(card.thumbnail.startsWith("data:image/"));
    assert.ok(card.thumbnail.length < 66500);
    assert.ok(saved.guests[0].near);
    assert.equal(saved.links.length, 2);
    await click("more");
    await click("brief");
    await click("save");
    let text = await page.evaluate(async () => {
      const { label, detail, content } = (await window.review()).items[0];
      return JSON.stringify([window.draft, label, detail, content]);
    });
    assert.match(text, /4 seated/);
    assert.doesNotMatch(text, /Kara|Friends|Vegan|North|Pine|Finch/);
    await click("print");
    await click("png");
    await page.locator("#message").filter({ hasText: "Cancelled" }).waitFor();
    await click("close");
    const remote = await open(true);
    let checks = remote.page.locator('[data-do^="check:"]');
    assert.equal(await checks.count(), 4);
    assert.ok(await checks.first().isDisabled());
    await remote.page.evaluate(() => window.change({ phoneCanEdit: true }));
    assert.ok(await checks.first().isEnabled());
    await click("nav:book");
    await page.locator("#records .who").first().click();
    await checks.first().click();
    await remote.page.locator("h1").filter({ hasText: "1 of 4" }).waitFor();
    await page.locator("#meal").fill("Testing stale record");
    await click("save");
    await page.locator("#message").filter({ hasText: "changed elsewhere" }).waitFor();
    await click("close");
    await remote.page.evaluate(() => window.change({ connected: false }));
    assert.ok(await checks.first().isDisabled());
    await click("nav:door");
    await click("refresh");
    await page.locator("h1").filter({ hasText: "1 of 4" }).waitFor();
    await page.locator('[data-do^="check:"]').nth(1).click();
    await page.locator("h1").filter({ hasText: "2 of 4" }).waitFor();
    await remote.page.evaluate(() => window.change({ connected: true }));
    await remote.page.locator("h1").filter({ hasText: "2 of 4" }).waitFor();
    assert.equal(JSON.parse(db.prepare("SELECT body FROM receptions").get().body).guests[0].meal, "Vegan");
    assert.deepEqual(messages, []);
    console.log(
      "Simulated host checks passed for tables, local generation, review, cancellation, permissions, conflicts and reconnection.",
    );
  } finally {
    await browser.close();
    db.close();
  }
})().catch((e) => {
  console.error(
    e.message.slice(0, 290),
    e.stack
      ?.split("\n")
      .filter((s) => s.includes("gather-bridge.cjs"))
      .at(-1),
  );
  process.exitCode = 1;
});
