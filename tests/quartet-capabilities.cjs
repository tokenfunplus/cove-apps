// The installed-copy checks cover the real host. This fixture exercises the
// package UI against deterministic SDK events without touching a camera, mic,
// provider, user's chat, or user's database.
const { chromium } = require("playwright-core");
const { DatabaseSync } = require("node:sqlite");
const { readFileSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");

const receipt = "Sandwich 12.00\nLemonade 4.00\nTotal: 16.00";
const talk =
  "I built a quiet reading corner for our neighborhood library. Families now use it every Saturday morning.";
const poster =
  "data:image/png;base64," +
  readFileSync(
    join(__dirname, "../apps/cove/marquee/versions/1.1.0/package/icon.png"),
  ).toString("base64");

async function exercise(browser, app, workflow) {
  const dir = join(__dirname, "../apps/cove", app, "versions/1.1.0/package");
  const db = new DatabaseSync(":memory:");
  const page = await browser.newPage({
    viewport: { width: 380, height: 750 },
    reducedMotion: "reduce",
  });
  const failures = [];
  page.setDefaultTimeout(3000);
  page.on("pageerror", (e) => failures.push(e.message));
  let version = 0;
  let media;
  await page.exposeFunction("sqlite", (kind, sql, params = []) => {
    if (kind === "migrate") {
      while (version < sql.length) {
        sql[version].forEach(({ sql }) => db.exec(sql));
        version++;
      }
      return version;
    }
    if (kind === "query") return db.prepare(sql).all(...params);
    return db.prepare(sql).run(...params);
  });
  await page.exposeFunction("putPoster", ({ dataUrl }) => {
    assert.equal(dataUrl, poster);
    media = dataUrl;
    return { id: "local-cover" };
  });
  await page.exposeFunction("getPoster", ({ id }) =>
    id === "local-cover" && media ? { dataUrl: media } : null,
  );
  await page.route("**/*", (route) => {
    const file = new URL(route.request().url()).pathname.split("/").pop();
    if (file === "cove-sdk.js")
      return route.fulfill({
        contentType: "text/javascript",
        body: "// simulated SDK",
      });
    if (!/^[a-z0-9.-]+$/i.test(file) || !existsSync(join(dir, file)))
      return route.abort();
    return route.fulfill({ path: join(dir, file) });
  });
  await page.addInitScript(
    ({ receipt, talk, poster }) => {
      const ctx = JSON.parse(window.name);
      const listeners = [];
      window.publish = (change) => {
        Object.assign(ctx, change);
        for (const fn of listeners) fn(ctx);
      };
      window.spoken = [];
      window.sent = [];
      let microphone;
      const sql = (kind, ...args) => {
        if (ctx.readOnly) throw Error("Inline card accessed SQL");
        return window.sqlite(kind, ...args);
      };
      window.cove = {
        ready: Promise.resolve(),
        supports: (method) =>
          !ctx.readOnly ||
          ["ui.openPanelWithDraft", "ui.setInlineHeight"].includes(method),
        actions: {
          register: (_, fn) => {
            window.reviewItems = fn;
          },
        },
        ui: {
          getContext: () => ctx,
          onContextChange: (fn) => {
            listeners.push(fn);
            fn(ctx);
          },
          openPanelWithDraft: async (text) => {
            window.handoff = text;
          },
          setInlineHeight: async () => {},
        },
        chat: {
          addToDraft: async (text) => {
            window.sent.push(text);
            return { ok: true };
          },
        },
        sql: {
          migrate: (steps) => sql("migrate", steps),
          query: (s, p) => sql("query", s, p),
          execute: (s, p) => sql("execute", s, p),
        },
        ai: {
          generateLocal: async (prompt) => {
            if (!prompt.includes("lemonade"))
              throw Error("Sharing rule missing");
            return "[[1,1],[0,1]]";
          },
          cancel: async () => {},
        },
        camera: { capture: async () => ({ photos: [{ dataUrl: poster }] }) },
        images: {
          extractText: async ({ image }) =>
            image === poster ? { text: receipt } : null,
        },
        local: {
          orient: async () => ({ dataUrl: poster, angle: 0 }),
          segments: async () => ({
            segments: [
              { text: "First sentence.", start: 0, end: 3 },
              { text: "Another point.", start: 5, end: 8 },
            ],
          }),
        },
        media: { put: window.putPoster, get: window.getPoster },
        speech: {
          record: () =>
            new Promise((resolve) => {
              microphone = resolve;
              publish({ speechRecording: "recording", speechInputLevel: 2 });
            }),
          stopRecording: async () => {
            publish({ speechRecording: "transcribing" });
            microphone({ text: talk });
            publish({ speechRecording: "idle" });
            return { stopped: true };
          },
          setAutoplay: async ({ enabled }) => {
            publish({ speechAutoplay: enabled });
            return { enabled };
          },
          speak: async (options) => {
            spoken.push(options);
            publish({ speechPlayback: "playing" });
            return { started: true };
          },
          stop: async () => {
            publish({ speechPlayback: "idle" });
            return { stopped: true };
          },
        },
      };
    },
    { receipt, talk, poster },
  );
  // Set context before opening a new document, including cold starts.
  async function open(context = { surface: "page" }) {
    const next = context.readOnly ? "inline.html" : "index.html";
    await page.evaluate((value) => {
      window.name = value;
    }, JSON.stringify(context));
    await page.goto("https://quartet.test/" + next);
    await page.locator("#app > *").first().waitFor({ state: "attached" });
  }
  const click = (selector) => page.locator(selector).click();
  const fill = (name, value) =>
    page.locator('[name="' + name + '"]').fill(value);
  const save = () => click("[data-save]");
  const snapshot = () => page.evaluate(() => reviewItems());
  const count = () =>
    db.prepare("SELECT count(*) AS n FROM entries WHERE id<>'prefs'").get().n;
  async function reopen(data, trial = { index: 0 }) {
    await open({
      surface: "panel",
      handoff: { id: 1, snapshot: data, text: JSON.stringify(trial) },
    });
    await click("#incoming button:first-child");
  }
  try {
    await workflow({
      page,
      open,
      click,
      fill,
      save,
      snapshot,
      count,
      reopen,
      posterStored: () => !!media,
    });
    assert.deepEqual(failures, []);
    assert.deepEqual(await page.evaluate(() => sent), []);
    console.log(app, "passed · simulated SDK and in-memory SQLite");
  } catch (e) {
    console.error(
      app,
      e.message,
      failures,
      (
        await page.locator("#sheet [role=alert],#status").allTextContents()
      ).filter(Boolean),
    );
    throw e;
  } finally {
    await page.close();
    db.close();
  }
}

async function split({ page, open, click, fill, save }) {
  await open({
    surface: "page",
    phone: true,
    connected: true,
    phoneCanEdit: true,
    imageInput: true,
    camera: true,
  });
  await click("#create");
  await fill("title", "Market lunch");
  await fill("people", "Ada, Ben");
  await save();
  await click("#scan");
  await click("#photo");
  assert.equal(await page.inputValue("[name=raw]"), receipt);
  assert.equal(await page.innerText(".big"), "$0.00");
  await click("#toMac");
  await page.locator("#sheet").waitFor({ state: "hidden" });
  await open();
  await click("#scan");
  await page.locator("dialog .miniSlip").waitFor();
  await save();
  assert.equal(await page.inputValue("[name=raw]"), receipt);
  await save();
  assert.equal(await page.innerText(".big"), "$16.00");
  const shares = () =>
    page.locator(".ledger > :nth-child(3n+6)").allTextContents();
  await click("#rules");
  await fill("rule", "Only Ben had lemonade.");
  await save();
  await click("#onDevice");
  await page
    .locator("#sheetTitle")
    .filter({ hasText: "Review changes" })
    .waitFor();
  assert.deepEqual(await shares(), ["$8.00", "$8.00"]);
  await save();
  assert.deepEqual(await shares(), ["$6.00", "$10.00"]);
}

async function rehearse({ page, open, click, save, snapshot, reopen, count }) {
  await open();
  await click("#mic");
  await page.locator(".studio[data-state=running]").waitFor();
  await click("#stop");
  assert.equal(await page.inputValue("[name=words]"), talk);
  await page.keyboard.press("Escape");
  await page.locator("#resumeTake").waitFor();
  await open();
  await click("#resumeTake");
  assert.equal(await page.inputValue("[name=words]"), talk);
  await save();
  await page.locator("#analysis").waitFor();
  const frozen = await snapshot();
  await open({ surface: "inline", readOnly: true, snapshot: frozen });
  await page.locator("input[type=range]").fill("90");
  await click("#transfer");
  const trial = await page.evaluate(() => JSON.parse(window.handoff));
  assert.equal(trial.pace, 90);
  await reopen(frozen, trial);
  await click("[data-current='0']");
  assert.equal(await page.inputValue("[name=script]"), talk);
  assert.equal(
    await page.inputValue("[name=target]"),
    String(Math.round((talk.split(" ").length * 60) / 90)),
  );
  assert.equal(count(), 1);
  await save();
  await click("#script");
  await page.locator("[name=script]").fill("This version is shorter.");
  await save();
  await open();
  await click("#script");
  await click("#sheet details summary");
  await click("[data-restore='0']");
  assert.equal(await page.inputValue("[name=script]"), talk);
  await save();
  await click("#audio");
  await page.locator("[name=words]").waitFor();
  await save();
  await click("[data-gap]");
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent),
    "Another point.",
  );
  assert.equal(count(), 2);
}

async function read({
  page,
  open,
  click,
  fill,
  save,
  snapshot,
  reopen,
  count,
}) {
  await open();
  await click("#add");
  await fill("title", "Harbor walk");
  await fill("text", "The tide was low. We walked out.\nThe bell rang.");
  await save();
  const frozen = await snapshot();
  await click("#audioSettings");
  await click("#continueReading");
  assert.deepEqual(
    await page.evaluate(() => spoken.map((v) => [v.text, v.autoplay])),
    [["The tide was low.", true]],
  );
  for (let i = 0; i < 2; i++)
    await page.evaluate(() => publish({ speechPlayback: "idle" }));
  assert.deepEqual(await page.evaluate(() => spoken.map((v) => v.text)), [
    "The tide was low.",
    "We walked out.",
    "The bell rang.",
  ]);
  assert.equal(await page.innerText("#count"), "2 / 2");
  await click("#read");
  assert.match(await page.innerText("#read"), /Resume/);
  await click("#read");
  await click("#audioSettings");
  await click("#continueReading");
  assert.equal(
    await page.evaluate(() => cove.ui.getContext().speechAutoplay),
    false,
  );
  await reopen(frozen, { index: 0, focus: true });
  await click("[data-book='0']");
  assert.equal(await page.innerText("#count"), "1 / 2");
  assert.equal(count(), 1);
}

async function cinema({
  page,
  open,
  click,
  fill,
  save,
  snapshot,
  reopen,
  count,
  posterStored,
}) {
  await open();
  await click("#add");
  await fill("title", "Pale Horizon");
  await fill("minutes", "108");
  await click("#posterFile");
  await page.locator("#imagePreview img").waitFor();
  assert.equal(posterStored(), false);
  await save();
  await page.locator(".film .still").waitFor();
  assert.equal(posterStored(), true);
  const frozen = await snapshot();
  await click(".film");
  await click("#edit");
  await fill("title", "Pale Horizon Extended");
  await save();
  await page.locator(".film").filter({ hasText: "Extended" }).waitFor();
  await reopen(frozen);
  assert.doesNotMatch(await page.innerText("#shareTicket"), /Extended/);
  await click("[data-live='0']");
  assert.equal(await page.innerText(".detail h2"), "Pale Horizon Extended");
  assert.equal(count(), 1);
}

async function run() {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking"],
  });
  try {
    const tests = {
      split,
      "second-take": rehearse,
      lumi: read,
      marquee: cinema,
    };
    const results = await Promise.allSettled(
      Object.entries(tests).map(([name, workflow]) =>
        exercise(browser, name, workflow),
      ),
    );
    if (results.some((r) => r.status === "rejected")) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
