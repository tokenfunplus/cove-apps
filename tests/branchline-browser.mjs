// Run with node tests/branchline-browser.mjs and an installed Chromium browser.
// All host APIs are fixtures. No Cove profile, network or model is required.
import { chromium } from "playwright-core";
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import assert from "node:assert/strict";

const root = new URL("../apps/cove/branchline/versions/1.9.0/package/", import.meta.url);
const executablePath = [
  process.env.COVE_BROWSER_BIN, process.env.CHROME_BIN,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium",
].find(path => path && existsSync(path));
const db = new DatabaseSync(":memory:");
const browser = await chromium.launch({ executablePath });
function fixture() {
  window.ctx = JSON.parse(localStorage.ctx);
  document.documentElement.dataset.coveTheme = ctx.theme || "light";
  window.cove = {
    ready: Promise.resolve(),
    supports: method => !(ctx.unavailable || []).includes(method),
    sql: {
      migrate: steps => sql("migrate", steps),
      execute: (s, p) => sql("execute", s, p),
      query: (s, p) => sql("query", s, p),
    },
    ui: {
      getContext: () => ctx,
      onContextChange: listener => { window.notify = data => listener(Object.assign(ctx, data)); },
      acceptBrowserSelection: async id => { window.accepted = id; return { ok: true }; },
      confirm: async () => ({ confirmed:true }),
    },
    actions: { register(name, handler) { this[name] = handler; } },
    ai: { generateLocal: async () => { window.modelCalled = true; throw Error("Choose a model"); } },
    chat: { addToDraft: async text => { window.draft = text; } },
    web: { readPage: async ({ url }) => ({ url, title:"Forest", text:"Trees need light." }) },
  };
}

try {
  const page = await browser.newPage({ viewport:{ width:1280, height:840 }, reducedMotion:"reduce" });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  await page.route("**/*", route => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== "http://localhost") return route.abort();
    if (pathname === "/start") return route.fulfill({ contentType:"text/html", body:"<body></body>" });
    if (pathname === "/cove-sdk.js") return route.fulfill({
      contentType:"application/javascript", body:"(" + fixture.toString() + ")()",
    });
    const file = new URL("." + pathname, root);
    if (!file.href.startsWith(root.href)) return route.abort();
    return route.fulfill({ path:fileURLToPath(file) });
  });
  let applied = 0;
  await page.exposeFunction("sql", (op, stmt, params = []) => {
    if (op === "migrate") {
      for (const step of stmt.slice(applied)) {
        for (const item of step) db.exec(item.sql);
        applied++;
      }
    } else if (op === "query") return db.prepare(stmt).all(...params);
    else if (op === "execute") return db.prepare(stmt).run(...params);
    else assert.fail(op);
  });
  await page.goto("http://localhost/start");
  const panel = { surface:"panel" };
  const $ = sel => page.locator(sel);
  const open = async (context = panel) => {
    await page.evaluate(data => { localStorage.ctx = JSON.stringify(data); }, context);
    await page.goto("http://localhost/" + (context.surface === "inline" ? "inline" : "index") + ".html");
    if (context.surface === "inline") await $("#cardStops .cardstop").first().waitFor();
    else await page.waitForFunction(() => !!cove.actions["map.branches"]);
  };
  const resize = (width, height = 650) => page.setViewportSize({ width, height });
  const inspect = async name => {
    const overflow = await page.evaluate(() => {
      const nodes = [document.documentElement, ...document.querySelectorAll("dialog[open]")];
      return nodes.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => [el.id, el.scrollWidth, el.clientWidth]);
    });
    if (process.env.BRANCHLINE_SCREENSHOTS) {
      await page.screenshot({ path:join(process.env.BRANCHLINE_SCREENSHOTS, name + ".png") });
    }
    assert.deepEqual(overflow, [], name);
    assert.deepEqual(errors, []);
  };
  const maps = () => db.prepare("SELECT * FROM maps ORDER BY id").all();
  const drafts = () => db.prepare("SELECT * FROM drafts ORDER BY id").all();
  const waitClosed = () => $("#editor").waitFor({ state:"hidden" });
  const ask = async ctx => page.evaluate(data => window.notify(data), ctx);
  const passage = "## Plan\nChoose a site.\nReserve a room.\n\n## Tour\nBring binoculars.\nWatch for swifts.";
  const suggestedText = { origin:"passage", text:passage };
  const intro = { ...panel, suggestedText };
  await open({ surface:"page" });
  await inspect("workspace");
  await $("#keep").click();
  await page.waitForFunction(() => document.querySelector("#mapKind").textContent === "Saved map");
  const saved = maps();
  assert.equal(saved.length, 1);
  await resize(320);
  await open(intro);
  await $("#editor").waitFor();
  assert.equal(await $("#inputText").inputValue(), passage);
  assert.equal(await $("#structureMode").isChecked(), true);
  await inspect("chat-320");
  await $("#inputText").fill("Temporary text.");
  await ask({ width:333 });
  assert.equal(await $("#inputText").inputValue(), "Temporary text.");
  await $("#editorLanguage").click();
  await page.waitForFunction(() => document.documentElement.lang === "zh-CN");
  assert.equal(await $("#inputText").inputValue(), "Temporary text.");
  await inspect("chat-zh-320");
  await $("#cancelPassage").click();
  await waitClosed();
  await ask({ width:320 });
  assert.equal(await $("#editor").isVisible(), false);
  assert.deepEqual(drafts(), []);
  assert.deepEqual(maps(), saved);
  await inspect("workspace-zh-320");
  await $("#language").click();
  await page.waitForFunction(() => document.documentElement.lang === "en");

  await open({ ...panel, theme:"dark" });
  await $("#new").click();
  await $("#inputText").fill("An earlier independent draft.");
  await ask({ suggestedText });
  assert.equal(await $("#inputText").inputValue(), "An earlier independent draft.");
  await page.keyboard.press("Escape");
  await $("#incoming").click();
  assert.equal(await $("#inputText").inputValue(), passage);
  await $("#inputTitle").fill("Field trip");
  await inspect("chat-dark-320");
  await $("#keepDraft").click();
  await waitClosed();
  assert.equal(drafts().length, 2);
  await $("#resume").click();
  assert.equal(await $("#inputText").inputValue(), passage);
  assert.equal(await $("#inputTitle").inputValue(), "Field trip");
  await $("#build").click();
  await waitClosed();
  assert.equal(await $("#title").textContent(), "Field trip");
  assert.match(await $("#origin").textContent(), /From Chat/);
  assert.equal(await page.evaluate(() => !!window.modelCalled), false);
  await $("#keep").click();
  await page.waitForFunction(() => document.querySelector("#mapKind").textContent === "Saved map");
  assert.equal(maps().length, 2);
  assert.deepEqual(maps().find(row => row.id === saved[0].id), saved[0]);
  await $("#library").click();
  await inspect("shelf-320");
  await page.keyboard.press("Escape");
  await $("#draft").click();
  assert.match(await page.evaluate(() => window.draft), /Choose a site/);
  const snapshot = await page.evaluate(() => cove.actions["map.branches"]({}));
  await open({ surface:"inline", snapshot, theme:"dark" });
  assert.equal(await $("#cardTitle").textContent(), "Field trip");
  await inspect("inline-dark");
  await $("#routes button").first().focus();
  await page.keyboard.press("ArrowRight");
  assert.match(await $("#cardStops").textContent(), /binoculars/);

  await open({ ...intro, mindMap:{ scope:"shared", branch:0, stop:0, map:{
    version:1, title:"Original snapshot", branches:[{ label:"Morning", stops:[{ label:"Entry", quote:"Open at eight." }] }],
  } } });
  assert.equal(await $("#editor").isVisible(), false);
  assert.equal(await $("#title").textContent(), "Original snapshot");
  assert.equal(await $("#new").isVisible(), false);
  await inspect("snapshot-320");

  await resize(280, 540);
  await open({ ...panel, theme:"dark", unavailable:["ai.generateLocal","web.readPage"] });
  await ask({ suggestedText:{ origin:"answer", text:passage } });
  await $("#editor").waitFor();
  assert.equal(await $("#topicsMode").isDisabled(), true);
  await inspect("answer-dark-280");
  await $("#inputText").fill("\u{1f331}".repeat(12000) + "x");
  assert.equal(await $("#build").isDisabled(), true);
  assert.match(await $("#editStatus").textContent(), /1 character to generate/);
  await inspect("long-dark-280");
  await $("#inputText").fill(passage);
  await $("#inputTitle").fill("Edited answer");
  await page.keyboard.press("Control+Enter");
  await waitClosed();
  assert.equal(await $("#title").textContent(), "Edited answer");
  await inspect("preview-280");
  await $("#keep").click();
  await page.waitForFunction(() => document.querySelector("#mapKind").textContent === "Saved map");
  assert.equal(maps().length, 3);
  assert.deepEqual(maps().find(row => row.id === saved[0].id), saved[0]);

  await resize(320);
  const browserSelection = {
    format:"cove.browser-selection/1", id:"12345678-1234-4657-8abc-0123456789ab", text:passage, url:"https://example.com/events", domain:"example.com",
  };
  await open({ ...panel, client:"chrome", browserSelection });
  await page.waitForFunction(() => window.accepted);
  assert.equal(await page.evaluate(() => window.accepted), browserSelection.id);
  assert.equal(await $("#inputText").inputValue(), passage);
  assert.equal(await $("#inputUrl").inputValue(), browserSelection.url);
  await inspect("chrome-320");
  // Hold SQLite writes so closing cannot race the next browser delivery.
  for (const viaEscape of [true, false]) {
    const edited = viaEscape ? "Edited in the browser sidebar." : "Edited once more.";
    await page.evaluate(() => {
      const execute = cove.sql.execute;
      cove.sql.execute = async (statement, params) => {
        if (statement.startsWith("INSERT INTO drafts")) {
          await new Promise(resolve => { window.finishWrite = resolve; });
        }
        return execute(statement, params);
      };
    });
    await $("#inputText").fill(edited);
    await ask({ width:320 });
    assert.equal(await $("#inputText").inputValue(), edited);
    if (viaEscape) {
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !!window.finishWrite);
    } else {
      // The autosave timer already fired but its transaction has not completed.
      await page.waitForFunction(() => !!window.finishWrite);
      await $("#editor .close").click();
    }
    assert.equal(await $("#editor").isVisible(), true, "Keep the editor open until the draft is durable");
    await page.evaluate(() => window.finishWrite());
    await waitClosed();
    const draft = drafts().find(row => row.id === browserSelection.id);
    assert.equal(JSON.parse(draft.body).text, edited);
    await open({ ...panel, client:"chrome", browserSelection });
    await page.waitForFunction(() => window.accepted);
    assert.equal(await $("#inputText").inputValue(), edited);
  }

  await resize(1080, 740);
  await open({ surface:"page", theme:"dark" });
  await $("#pageSource").click();
  await $("#inputUrl").fill("https://example.com/forest");
  await $("#read").click();
  await page.waitForFunction(() => document.querySelector("#inputText").value === "Trees need light.");
  await inspect("web-read");
  await $("#topicsMode").check();
  await $("#build").click();
  await page.waitForFunction(() => document.querySelector("#editStatus").textContent.includes("on-device"));
  await $("#structureMode").check();
  await $("#build").click();
  await waitClosed();
  await inspect("offline-fallback");
  await $("#download").click();
  assert.match(await $("#markdown").inputValue(), /Trees need light/);
  assert.deepEqual(errors, []);
  console.log("Branchline passed Chat, Chrome, snapshot, recovery, export and offline checks.");
} finally {
  await browser.close();
  db.close();
}
