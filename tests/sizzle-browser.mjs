// Run with node tests/sizzle-browser.mjs. The SDK and model are offline fixtures.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";

const executablePath = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
const browser = await chromium.launch({ executablePath });
const root = new URL("../apps/cove/sizzle/versions/", import.meta.url);
const origin = "https://sizzle.test";

// Use real SQL statements and the app's own migrations. Each language gets a fresh database.
async function check(zh) {
  const db = new DatabaseSync(":memory:");
  const errors = [];
  const context = await browser.newContext({
    locale: zh ? "zh-CN" : "en-US",
    colorScheme: zh ? "dark" : "light",
    viewport: { width: 320, height: 670 },
  });
  context.setDefaultTimeout(5000);
  const home = () => JSON.parse(db.prepare("SELECT body FROM kitchen WHERE id='home'").get()?.body ?? "null");
  await context.exposeFunction("sqlCall", (method, input, params) => {
    if (method === "migrate") {
      if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='kitchen'").get()) db.exec(input[0][0].sql);
      return;
    }
    if (method === "query") return db.prepare(input).all(...params);
    db.exec("BEGIN");
    try {
      for (const item of input) db.prepare(item.sql).run(...item.params);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  });

  async function open({ text, snapshot, version = "0.1.13", live = true } = {}) {
    const page = await context.newPage();
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === "/cove-sdk.js") return route.fulfill({ body: "", contentType: "text/javascript" });
      const path = fileURLToPath(new URL(version + "/package" + url.pathname, root));
      return existsSync(path) ? route.fulfill({ path }) : route.abort();
    });
    await page.addInitScript(({ text, snapshot, live }) => {
      const ctx = text
        ? { surface: "panel", suggestedText: { id: "request", placement: live ? "chat" : undefined, origin: "passage", text } }
        : { surface: snapshot ? "inline" : "page", snapshot };
      window.replies = [];
      window.prompts = [];
      window.actions = {};
      window.cove = {
        ready: Promise.resolve(),
        supports: (key) => ["actions.register", "ui.openPanelWithDraft", ...(live ? ["chat.updateReply", "ai.generate"] : [])].includes(key),
        sql: {
          migrate: (q) => window.sqlCall("migrate", q),
          query: (q, p) => window.sqlCall("query", q, p),
          transaction: (q) => window.sqlCall("transaction", q),
        },
        ui: {
          getContext: () => ctx,
          onContextChange: (fn) => { window.changeContext = fn; },
          openPanelWithDraft: async (draft) => { window.draft = JSON.parse(draft); },
        },
        chat: { updateReply: async (reply) => { window.replies.push(reply); } },
        actions: { register: (key, fn) => { window.actions[key] = fn; } },
        ai: {
          generate: async (prompt) => {
            window.prompts.push(prompt);
            return "3";
          },
        },
      };
    }, { text, snapshot, live });
    await page.goto(origin + (snapshot ? "/inline.html" : "/index.html"));
    await page.locator(snapshot ? "#count" : text ? (live ? ".meal-card" : ".pl-page") : ".room").waitFor();
    return page;
  }

  try {
    const old = await open({
      version: "0.1.12",
      live: false,
      text: "I have 3 eggs and 2 tomatoes. Make dinner for two.",
    });
    await old.click('[data-plan="apply"]');
    await old.locator('[data-check="checked"]').first().check();
    await old.waitForFunction(async () =>
      JSON.parse((await window.cove.sql.query("SELECT body FROM kitchen WHERE id='home'", []))[0].body)
        .session?.checked.length === 1,
    );
    const previous = home();
    assert.equal(previous.servings, 2);
    await old.close();
    // Older hosts send text to a regular side panel without reviewed chat edits.
    const legacy = await open({ live: false, text: "I have 3 eggs and 2 tomatoes. Make dinner for two." });
    assert.equal(await legacy.evaluate(() => "chat.edit" in window.actions), false);
    assert.equal(await legacy.locator('[data-plan="ai"]').count(), 0);
    assert.ok(await legacy.locator('[data-plan="apply"]').isEnabled());
    await legacy.click('[data-plan="back"]');
    await legacy.locator("#sheet").waitFor({ state: "hidden" });
    assert.deepEqual(await legacy.evaluate(() => window.replies), []);
    assert.deepEqual(home(), previous);
    await legacy.close();
    const page = await open({
      text: zh
        ? "\u6211\u67093\u4e2a\u9e21\u86cb\uff0c2\u4e2a\u756a\u8304\u3002\u4e24\u4eba\u5403\uff0c\u518d\u4e702\u6839\u9ec4\u74dc\u3002"
        : "I have 3 eggs and 2 tomatoes. Make dinner for two. Please buy 2 cucumbers.",
    });
    const edit = (text) => page.evaluate((text) => window.actions["chat.edit"]({ text }), text);
    const reply = () => page.evaluate(() => window.replies.at(-1));
    const request = zh
      ? "\u4eca\u665a\u8c03\u6574\u4eba\u6570\uff0c\u6211\u4eec\u4e09\u4e2a\u4eba\u4e00\u8d77\u5403"
      : "Change the number of people to just the three of us";
    const first = await reply();
    const prompt = page.locator(".meal-suggestion");
    const primary = prompt.locator(".primary");
    await edit(request);
    await prompt.waitFor();
    assert.equal(await page.evaluate(() => window.prompts.length), 0);
    await page.keyboard.press("Escape");
    await prompt.waitFor({ state: "detached" });
    await edit(request);
    await primary.click();
    const proposed = prompt.locator("output.proposed");
    await proposed.waitFor();
    assert.match(await proposed.innerText(), /3 (servings|\u4eba\u4efd)/);
    assert.match(await proposed.innerText(), /Buy Tomato 1 pc|\u8865\u8d2d \u756a\u8304 1/);
    assert.ok(await prompt.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await prompt.locator("button:not(.primary)").click();
    assert.equal(await reply(), first);
    assert.deepEqual(home(), previous);
    await edit(request);
    await primary.click();
    await proposed.waitFor();
    await primary.click();
    assert.notEqual(await reply(), first);
    assert.deepEqual(home(), previous);
    await page.click('[data-plan="details"]');
    const picker = page.locator(".pl-numbers button.cv-choice").first();
    await picker.click();
    await page.locator(".cv-popup").waitFor();
    await page.keyboard.press("Escape");
    await page.locator(".cv-popup").waitFor({ state: "hidden" });
    await page.click('[data-plan="back"]');
    // Canceling replacement must keep both the old SQL record and the editable live proposal.
    const proposedReply = await reply();
    const start = page.locator('[data-plan="prep"]');
    await start.click();
    await page.getByRole("button", { name: zh ? "\u53d6\u6d88" : "Cancel", exact: true }).click();
    await page.locator('[data-plan="prep"]:enabled:focus').waitFor();
    assert.equal(await reply(), proposedReply);
    assert.deepEqual(home(), previous);
    await edit("serve 4");
    assert.match(await reply(), /for 4|4 \u4eba\u4efd/);
    await start.click();
    await page.keyboard.press("Escape");
    await page.locator('[data-plan="prep"]:enabled:focus').waitFor();
    assert.deepEqual(home(), previous);
    await edit("serve 3");
    assert.equal(await reply(), proposedReply);
    await start.click();
    await page.getByRole("button", { name: zh ? "\u786e\u8ba4" : "Confirm", exact: true }).click();
    await page.locator(".cook-prep").waitFor();
    assert.ok(await page.locator("#toast").isHidden());
    assert.equal(home().servings, 3);
    assert.deepEqual(home().pantry.map((i) => i.key).sort(), ["egg", "tomato"]);
    await page.locator('[data-check="bought"]').first().check();
    await page.waitForFunction(async () =>
      JSON.parse((await window.cove.sql.query("SELECT body FROM kitchen WHERE id='home'", []))[0].body)
        .session?.bought.length === 1,
    );
    const bought = home();
    await edit("serve 12");
    assert.deepEqual(home(), bought);
    assert.match(await reply(), /Buy 1 item|\u8865\u8d2d1\u9879/);
    await edit("serve 4");
    assert.equal(home().servings, 4);
    assert.deepEqual(home().session.bought, bought.session.bought);
    const snapshot = await page.evaluate(() => window.actions["meals.review"]({}));
    const card = await open({ snapshot });
    await card.click("#more");
    await card.click("#ingredients");
    await card.click("#open");
    assert.deepEqual(await card.evaluate(() => window.draft), { version: 1, servings: 5 });
    await card.reload();
    await card.locator("#count").waitFor();
    assert.match(await card.locator("#count").innerText(), /^4 /);
    await card.close();
    await page.locator('[data-cook="start"]:visible').first().click();
    await page.waitForFunction(async () =>
      JSON.parse((await window.cove.sql.query("SELECT body FROM kitchen WHERE id='home'", []))[0].body)
        .session?.phase === "run",
    );
    const cooking = home();
    await edit("serve 3");
    assert.deepEqual(home(), cooking);
    await page.close();
    const resumed = await open();
    await resumed.setViewportSize({ width: 1140, height: 780 });
    await resumed.click('[data-action="prep"]');
    await resumed.locator('[data-cook="pause"]:visible').first().waitFor();
    assert.deepEqual(home().session.running, cooking.session.running);
    assert.deepEqual(errors, []);
    console.log("Sizzle upgrade, preview, Chat edit, shopping and resume passed", zh ? "zh" : "en");
  } finally {
    await context.close();
    db.close();
  }
}
try {
  await check(false);
  await check(true);
} finally {
  await browser.close();
}
