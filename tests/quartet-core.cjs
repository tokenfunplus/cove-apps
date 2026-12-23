// Cove methods are simulated. Storage runs the package's SQL against SQLite.
const { chromium } = require("playwright-core");
const { DatabaseSync } = require("node:sqlite");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");
function source(app, file) {
  return readFileSync(
    join(__dirname, "../apps/cove", app, "versions/1.1.0/package", file),
    "utf8",
  );
}

async function run() {
  for (const app of ["lumi", "marquee", "second-take"]) {
    for (const file of ["base.js", "base.css", "cove-startup.json"]) {
      assert.equal(
        source(app, file),
        source("split", file),
        app + " shares the same " + file,
      );
    }
  }
  const db = new DatabaseSync(":memory:");
  const startup = JSON.parse(source("split", "cove-startup.json"));
  db.exec(startup.steps[0][0].sql);
  db.exec(
    `INSERT INTO entries VALUES('original','Old record','{"text":"Latest"}',0,1)`,
  );
  let version = 1;
  let failWrite = true;
  let failDelivery = true;
  let accepted = 0;
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 540 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(2600);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.exposeFunction("sqlite", (kind, sql, params = []) => {
      if (kind === "migrate") {
        assert.deepEqual(sql, startup.steps);
        while (version < sql.length) {
          sql[version].forEach((step) => db.exec(step.sql));
          version++;
        }
        return version;
      }
      if (kind === "query") return db.prepare(sql).all(...params);
      if (failWrite && sql.startsWith("INSERT INTO browser_clips")) {
        failWrite = false;
        throw Error("Permission denied");
      }
      return db.prepare(sql).run(...params);
    });
    await page.exposeFunction("confirmDelivery", (id) => {
      const clip = db
        .prepare("SELECT body FROM browser_clips WHERE id=?")
        .get(id);
      assert.equal(clip.body, "A useful paragraph");
      if (failDelivery) {
        failDelivery = false;
        throw Error("Connection interrupted.");
      }
      accepted++;
      return { ok: true };
    });
    async function launch() {
      await page.goto("about:blank");
      await page.setContent(
        source("split", "index.html").replace(
          /<script.*?<\/script>|<link.*?>/g,
          "",
        ),
      );
      await page.evaluate(() => {
        window.mock = { surface: "page" };
        window.notify = (changes) => {
          Object.assign(mock, changes);
          updateContext(mock);
        };
        window.cove = {
          ready: Promise.resolve(),
          supports: () => true,
          actions: { register: () => {} },
          ui: {
            getContext: () => mock,
            onContextChange: (fn) => {
              window.updateContext = fn;
              fn(mock);
            },
            acceptBrowserSelection: confirmDelivery,
          },
          ai: {
            generateLocal: async () => '{"field":1}',
            cancel: async () => {},
          },
          sql: {
            migrate: (s) => sqlite("migrate", s),
            query: (s, p) => sqlite("query", s, p),
            execute: (s, p) => sqlite("execute", s, p),
          },
        };
      });
      await page.addStyleTag({
        content:
          source("split", "base.css") + "\n" + source("split", "style.css"),
      });
      await page.addScriptTag({ content: source("split", "base.js") });
      await page.evaluate(async () => {
        window.received = [];
        await boot({
          start() {
            root.innerHTML = '<button id="edit">Edit</button>';
          },
          items: () => [],
          receive(text) {
            received.push(text);
            dialog(
              "Continue",
              "<label>Review<textarea>" + esc(text) + "</textarea></label>",
            );
          },
        });
      });
    }
    await launch();
    const click = (selector) => page.locator(selector).click();
    const count = () =>
      db.prepare("SELECT COUNT(*) AS n FROM browser_clips").get().n;
    assert.equal(version, 2);
    assert.equal(
      await page.evaluate(async () => (await get("original")).text),
      "Latest",
    );
    await page.evaluate(async () => {
      const a = { count: 1 };
      const saved = saveDraft("cue", a);
      a.count = 2;
      await saved;
      if ((await readDraft("cue")).count !== 1)
        throw Error("Save did not snapshot draft");
      await Promise.all([saveDraft("cue", a), saveDraft("cue", { count: 3 })]);
    });
    await launch();
    assert.equal(
      await page.evaluate(async () => (await readDraft("cue")).count),
      3,
    );
    assert.equal(await page.evaluate(async () => (await list()).length), 1);
    assert.equal(
      await page.evaluate(async () => {
        await clearDraft("cue");
        return readDraft("cue");
      }),
      undefined,
    );
    assert.equal(
      await page.evaluate(async () => {
        const matches = await matchesForSnapshot(
          "Earlier",
          (data) => [{ detail: "Book · #ab1234cd", content: data.text }],
          { snapshot: { items: [{ detail: "Excerpt · #ab1234cd" }] } },
        );
        return matches[0].data.text;
      }),
      "Latest",
    );
    await page.evaluate(() =>
      notify({ phone: true, connected: false, phoneCanEdit: true }),
    );
    await assert.rejects(
      page.evaluate(() => saveDraft("cue", {})),
      /Reconnect/,
    );
    await page.evaluate(() =>
      notify({
        phone: false,
        browserSelection: {
          format: "cove.browser-selection/1",
          id: "A",
          text: "A useful paragraph",
          domain: "example.test",
        },
      }),
    );
    assert.equal(await page.isVisible("#incoming"), false);
    await page.evaluate(() => notify({ surface: "panel" }));
    await click("#incoming button:first-child");
    await page.keyboard.press("Escape");
    assert.equal(count(), 0);
    await click("#incoming button:first-child");
    await click("[data-save]");
    await page
      .locator("[role=alert]")
      .filter({ hasText: "App settings" })
      .waitFor();
    assert.equal(accepted, 0);
    assert.equal(count(), 0);
    await click("[data-save]");
    await page
      .locator("[role=alert]")
      .filter({ hasText: "Clip saved" })
      .waitFor();
    assert.equal(accepted, 0);
    assert.equal(count(), 1);
    await click("[data-save]");
    await page.locator("textarea").waitFor();
    assert.equal(accepted, 1);
    assert.equal(count(), 1);
    assert.deepEqual(await page.evaluate(() => received), [
      "A useful paragraph",
    ]);
    await page.keyboard.press("Escape");
    await launch();
    await click("#clipInbox");
    await click("[data-clip]");
    await click("[data-save]");
    assert.equal(
      await page.locator("textarea").inputValue(),
      "A useful paragraph",
    );
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      dialog(
        "Edit options",
        '<label>Units<select name="unit"><option>A</option><option>B</option><option>C</option></select></label>',
        "Save",
        (data) => {
          window.unit = data.get("unit");
        },
      );
    });
    const combo = page.getByRole("combobox", { name: "Units" });
    await combo.click();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    assert.equal(await combo.innerText(), "A");
    assert.equal(
      await combo.evaluate((el) => document.activeElement === el),
      true,
    );
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    assert.equal(await combo.innerText(), "B");
    await page.locator("select").selectOption("C");
    assert.equal(await combo.innerText(), "C");
    await combo.click();
    await page.getByRole("option", { name: "A", exact: true }).click();
    await page.setViewportSize({ width: 480, height: 520 });
    assert.equal(await combo.innerText(), "A");
    await click("[data-save]");
    assert.equal(await page.evaluate(() => window.unit), "A");
    await page.evaluate(() =>
      ai(
        "Try a rule",
        "Harmless test",
        "Review",
        (v) => {
          window.parsed = JSON.parse(v);
        },
        undefined,
        true,
      ),
    );
    await click("#onDevice");
    await page.waitForFunction(() => window.parsed?.field === 1);
    assert.equal(await page.isVisible("#sheet"), false);
    await page.evaluate(() =>
      dialog(
        "Rules",
        '<label>Rule<input name="rule"></label>',
        "Generate",
        (form) => ai("Try a rule", form.get("rule"), "Review", () => {}),
      ),
    );
    await page.fill("[name=rule]", "A keeps the pasta.");
    await click("[data-save]");
    await page.keyboard.press("Escape");
    assert.equal(await page.inputValue("[name=rule]"), "A keeps the pasta.");
    await click("[data-save]");
    await click("#onDevice");
    await page.locator("[name=result]").waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await page.inputValue("[name=rule]"), "A keeps the pasta.");
    assert.match(
      await page.evaluate(() =>
        guidance(new Error("Allow files.save in App settings first.")),
      ),
      /file export/,
    );
    assert.deepEqual(errors, []);
    console.log(
      "Shared runtime passed. SQLite upgrade, drafts, handoff, denied save, failed acknowledgment, clip recovery, keyboard choices and structured model output. Cove host simulated.",
    );
  } finally {
    db.close();
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
