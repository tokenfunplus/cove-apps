import { exerciseDesk } from "./desk-browser.mjs";
import { exerciseCompanion } from "./assistant-browser.mjs";
import { exerciseStudio } from "./studio.mjs";
// Run with node tests/browser.mjs and an installed Chromium browser.
// All host APIs are fixtures. No Cove profile, network or model is required.
import { chromium } from "playwright-core";
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import assert from "node:assert/strict";

const root = new URL("../package/", import.meta.url);
const executablePath = [
  process.env.COVE_BROWSER_BIN,
  process.env.CHROME_BIN,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys=ON");
const browser = await chromium.launch({ executablePath });
function fixture() {
  window.ctx = JSON.parse(localStorage.ctx);
  document.documentElement.dataset.coveTheme = ctx.theme || "light";
  window.cove = {
    ready: Promise.resolve(),
    supports: (method) => !(ctx.unavailable || []).includes(method),
    sql: {
      transaction: (steps) => sql("transaction", steps),
      migrate: (steps) => sql("migrate", steps),
      execute: (s, p) => sql("execute", s, p),
      query: (s, p) => sql("query", s, p),
    },
    ui: {
      getContext: () => ctx,
      onContextChange: (listener) => {
        window.notify = (data) => listener(Object.assign(ctx, data));
      },
      acceptBrowserSelection: async (id) => {
        window.accepted = id;
        return { ok: true };
      },
      openPanelWithDraft: async (text) => {
        window.panelTarget = text;
      },
      confirm: async () => ({ confirmed: true }),
    },
    actions: {
      register(name, handler) {
        this[name] = handler;
      },
    },
    ai: {
      generateLocal: async () => {
        window.modelCalled = true;
        throw Error("Choose a model");
      },
    },
    chat: {
      addToDraft: async (text) => {
        window.draft = text;
      },
    },
    web: { readPage: async ({ url }) => ({ url, title: "Forest", text: "Trees need light." }) },
  };
}

try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 840 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.error(err.stack);
  });
  await page.route("**/*", (route) => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== "http://localhost") return route.abort();
    if (pathname === "/start") return route.fulfill({ contentType: "text/html", body: "<body></body>" });
    if (pathname === "/cove-sdk.js")
      return route.fulfill({
        contentType: "application/javascript",
        body: "(" + fixture.toString() + ")()",
      });
    const file = new URL("." + pathname, root);
    if (!file.href.startsWith(root.href)) return route.abort();
    return route.fulfill({ path: fileURLToPath(file) });
  });
  let applied = 0;
  await page.exposeFunction("sql", (op, stmt, params = []) => {
    if (op === "transaction") {
      db.exec("BEGIN");
      try {
        for (const x of stmt) db.prepare(x.sql).run(...(x.params || []));
        db.exec("COMMIT");
        return { ok: true };
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    }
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
  const panel = { surface: "panel" };
  const $ = (sel) => page.locator(sel);
  const open = async (context = panel) => {
    await page.evaluate((data) => {
      localStorage.ctx = JSON.stringify(data);
    }, context);
    await page.goto("http://localhost/" + (context.surface === "inline" ? "inline" : "index") + ".html");
    if (context.surface === "inline") await $("#cardStops .cardstop").first().waitFor();
    else await page.waitForFunction(() => !!cove.actions["map.branches"]);
  };
  const resize = (width, height = 650) => page.setViewportSize({ width, height });
  const inspect = async (name) => {
    const overflow = await page.evaluate(() => {
      const nodes = [document.documentElement, ...document.querySelectorAll("dialog[open]")];
      return nodes
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => [el.id, el.scrollWidth, el.clientWidth]);
    });
    if (process.env.BRANCHLINE_SCREENSHOTS) {
      await page.screenshot({ path: join(process.env.BRANCHLINE_SCREENSHOTS, name + ".png") });
    }
    assert.deepEqual(overflow, [], name);
    assert.deepEqual(errors, []);
  };
  const invoke = async (id) => {
    const target = $("#" + id);
    if (await target.isVisible()) return target.click();
    const name = await target.evaluate((el) => el.textContent || el.title);
    assert.ok(name);
    await $("#commands").click();
    await $("#commandQuery").fill(name);
    await $(".palette-list button").first().click();
  };
  const maps = () => db.prepare("SELECT * FROM maps ORDER BY id").all();
  const drafts = () => db.prepare("SELECT * FROM drafts ORDER BY id").all();
  const waitClosed = () => $("#editor").waitFor({ state: "hidden" });
  const ask = async (ctx) => page.evaluate((data) => window.notify(data), ctx);
  const passage =
    "## Plan\nChoose a site.\nReserve a room.\n\n## Tour\nBring binoculars.\nWatch for swifts.";
  const suggestedText = { origin: "passage", text: passage };
  const intro = { ...panel, suggestedText };
  await open({ surface: "page" });
  await inspect("workspace");
  await $("#appearance").click();
  await $("#paletteMenu [value=garden]").click();
  await $("#paletteMenu [value=grid]").click();
  await inspect("appearance");
  await page.keyboard.press("Escape");
  await page.reload();
  await $(".shell[data-pattern=grid]").waitFor();
  await $("#appearance").click();
  assert.equal(await $("#paletteMenu [value=garden]").getAttribute("aria-pressed"), "true");
  await $("#paletteMenu [value=studio]").click();
  await $("#paletteMenu [value=dots]").click();
  await page.keyboard.press("Escape");
  await invoke("language");
  await page.waitForFunction(() => document.documentElement.lang === "zh-CN");
  await inspect("workspace-zh");
  for (const style of ["sketch", "neon", "editorial", "minimal", "cards"]) {
    await $("#appearance").click();
    await $('#paletteMenu [value="' + style + '"]').click();
    await page.keyboard.press("Escape");
    await page.mouse.click(10, 5);
    await inspect(style + "-zh");
  }
  await invoke("language");
  await page.waitForFunction(() => document.documentElement.lang === "en");
  assert.match(await $("#coverage").innerText(), /8 \/ 12/);
  await $(".gap-head button").click();
  await $("#reviewPane .primary").click();
  assert.match(await $("#coverage").innerText(), /12 \/ 12/);
  await $("#inContext").click();
  assert.equal(await $(".excerpt[aria-current]").count(), 1);
  assert.equal(await $(".excerpt[aria-current]").textContent(), await $("#quote").textContent());
  await $(".excerpt").last().click();
  await $(".source-action .primary").click();
  assert.match(await $("#quote").innerText(), /Wednesday/);
  await $("#undo").click();
  assert.match(await $("#coverage").innerText(), /8 \/ 12/);
  await $("#branchTab").click();
  await inspect("branch");
  await $("#append").click();
  assert.equal(await $("#build").textContent(), "Review merge");
  await $("#inputTitle").fill("Extra source");
  await $("#inputText").fill("## Venue\nConfirm seating.\n## Invites\nContact the authors.");
  await $("#build").click();
  await $(".merge-row .cv-choice").first().click();
  await page.getByRole("option", { name: "New branch", exact: true }).click();
  await $("#mergeApply").click();
  assert.match(await $("#count").innerText(), /5 branches/);
  await $("#undo").click();
  assert.match(await $("#count").innerText(), /3 branches/);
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
  await ask({ width: 333 });
  assert.equal(await $("#inputText").inputValue(), "Temporary text.");
  await $("#editorLanguage").click();
  await page.waitForFunction(() => document.documentElement.lang === "zh-CN");
  assert.equal(await $("#inputText").inputValue(), "Temporary text.");
  await inspect("chat-zh-320");
  await $("#cancelPassage").click();
  await waitClosed();
  await ask({ width: 320 });
  assert.equal(await $("#editor").isVisible(), false);
  assert.deepEqual(drafts(), []);
  assert.deepEqual(maps(), saved);
  await inspect("workspace-zh-320");
  await invoke("language");
  await page.waitForFunction(() => document.documentElement.lang === "en");

  await open({ ...panel, theme: "dark" });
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
  await invoke("resume");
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
  assert.deepEqual(
    maps().find((row) => row.id === saved[0].id),
    saved[0],
  );
  await $("#brand").click();
  await inspect("shelf-320");
  await page.keyboard.press("Escape");
  await invoke("related");
  await $(".lib-context button").click();
  await $(".lib-actions button:not(.lib-star)").first().click();
  await $(".lib-actions button:not(.lib-star)").filter({ hasText: "Unlink" }).waitFor();
  await $(".lib-context button").click();
  await $(".lib-open").filter({ hasText: "Weekend book fair" }).waitFor();
  await page.keyboard.press("Escape");
  await $("#sheetPeek").click();
  await $("#branchTab").click();
  await $("#draft").click();
  assert.match(await page.evaluate(() => window.draft), /Choose a site/);
  const snapshot = await page.evaluate(() => cove.actions["map.branches"]({}));
  await open({ surface: "inline", snapshot, theme: "dark" });
  assert.equal(await $("#cardTitle").textContent(), "Field trip");
  await inspect("inline-dark");
  await $("#routes button").first().focus();
  await page.keyboard.press("ArrowRight");
  assert.match(await $("#cardStops").textContent(), /binoculars/);
  await $(".open-point").last().click();
  const text = await page.evaluate(() => window.panelTarget);
  assert.deepEqual(JSON.parse(text), { version: 1, route: 1, stop: 1 });
  await open({ ...panel, handoff: { id: 19, snapshot, text } });
  assert.match(await $("#quote").innerText(), /swifts/);
  await ask({ width: 325 });
  assert.match(await $("#quote").innerText(), /swifts/);

  await open({
    ...intro,
    mindMap: {
      scope: "shared",
      branch: 0,
      stop: 0,
      map: {
        version: 1,
        title: "Original snapshot",
        branches: [{ label: "Morning", stops: [{ label: "Entry", quote: "Open at eight." }] }],
      },
    },
  });
  assert.equal(await $("#editor").isVisible(), false);
  assert.equal(await $("#title").textContent(), "Original snapshot");
  assert.equal(await $("#new").isVisible(), false);
  await inspect("snapshot-320");

  await resize(280, 540);
  await open({ ...panel, theme: "dark", unavailable: ["ai.generateLocal", "web.readPage"] });
  await ask({ suggestedText: { origin: "answer", text: passage } });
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
  assert.deepEqual(
    maps().find((row) => row.id === saved[0].id),
    saved[0],
  );

  await resize(320);
  const browserSelection = {
    format: "cove.browser-selection/1",
    id: "12345678-1234-4657-8abc-0123456789ab",
    text: passage,
    url: "https://example.com/events",
    domain: "example.com",
  };
  await open({ ...panel, client: "chrome", browserSelection });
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
          await new Promise((resolve) => {
            window.finishWrite = resolve;
          });
        }
        return execute(statement, params);
      };
    });
    await $("#inputText").fill(edited);
    await ask({ width: 320 });
    assert.equal(await $("#inputText").inputValue(), edited);
    if (viaEscape) {
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !!window.finishWrite);
    } else {
      // The autosave timer already fired but its transaction has not completed.
      await page.waitForFunction(() => !!window.finishWrite);
      await $("#editor .close").click();
    }
    assert.equal(
      await $("#editor").isVisible(),
      true,
      "Keep the editor open until the draft is durable",
    );
    await page.evaluate(() => window.finishWrite());
    await waitClosed();
    const draft = drafts().find((row) => row.id === browserSelection.id);
    assert.equal(JSON.parse(draft.body).text, edited);
    await open({ ...panel, client: "chrome", browserSelection });
    await page.waitForFunction(() => window.accepted);
    assert.equal(await $("#inputText").inputValue(), edited);
  }

  await resize(1080, 740);
  await open({ surface: "page", theme: "dark" });
  await invoke("pageSource");
  await $("#inputUrl").fill("https://example.com/forest");
  await $("#read").click();
  await page.waitForFunction(() => document.querySelector("#inputText").value === "Trees need light.");
  await inspect("web-read");
  await $("#topicsMode").check();
  await $("#build").click();
  await page.waitForFunction(() =>
    document.querySelector("#editStatus").textContent.includes("on-device"),
  );
  await $("#structureMode").check();
  await $("#build").click();
  await waitClosed();
  await inspect("offline-fallback");
  await $("#download").click();
  assert.match(await $("#markdown").inputValue(), /Trees need light/);
  await page.keyboard.press("Escape");

  // An unrelated map was saved most recently. Review only the clicked records.
  const handoff = (i) => ({ id: i + 3, snapshot: { items: [snapshot.items[i]] } });
  await open({ ...panel, handoff: handoff(1) });
  await $("#mapKind").filter({ hasText: "Shared branch snapshot" }).waitFor();
  assert.equal(await $("#title").textContent(), "Field trip");
  assert.match(await $("#quote").innerText(), /binoculars/);
  assert.match(await $("#count").innerText(), /1 branch /);
  assert.equal(await $("#editIdea").isVisible(), false);
  const selected = await page.evaluate(() => cove.actions["map.branches"]({}));
  assert.equal(selected.items.length, 1);
  assert.doesNotMatch(JSON.stringify(selected), /Choose a site/);
  await ask({ handoff: handoff(0) });
  assert.match(await $("#quote").innerText(), /Choose a site/);
  await $("#keep").click();
  await $("#editIdea").waitFor();
  await ask({ width: 800 });
  assert.equal(await $("#editIdea").isVisible(), true);
  assert.equal(maps().length, 4);
  await open({ ...panel, handoff: { id: 6, snapshot: { items: [] } } });
  await $("#status").filter({ hasText: "No saved branch" }).waitFor();
  assert.deepEqual(await page.evaluate(() => cove.actions["map.branches"]({})), { items: [] });

  await open(panel);
  const mockAssistant = () =>
    page.evaluate(() => {
      cove.ai.generateLocal = async (prompt) => {
        window.lastPrompt = prompt;
        return prompt.includes("Refine these ideas") ? "S0 | Planning | Pick a site" : "Summary [S0]";
      };
      cove.ui.reviewContext = async () => {
        window.reviewed = await cove.actions["map.branches"]({});
      };
    });
  await mockAssistant();
  const runJob = async (key) => {
    await $("#aiTab").click();
    await $('.study-modes button[value="' + key + '"]').click();
    await $("#study .dialogactions .primary").click();
    await $(".study-result :is(textarea,details)").first().waitFor();
  };
  const originalQuote = await $("#quote").textContent();
  await runJob("summary");
  assert.doesNotMatch(await page.evaluate(() => window.lastPrompt), /binoculars/);
  await $(".study-result textarea").fill("Edited note [S0]");
  await $(".study-actions .primary").click();
  assert.equal(await $("#quote").textContent(), originalQuote);
  await $("#keep").click();
  await $("#mapKind").filter({ hasText: "Saved map" }).waitFor();
  await page.reload();
  await $("#aiTab:enabled").click();
  await $(".saved-notes summary").click();
  assert.match(await $(".saved-notes").innerText(), /Edited note/);
  await page.keyboard.press("Escape");
  await mockAssistant();
  for (const job of ["tasks", "questions", "conflicts"]) {
    await runJob(job);
    await page.keyboard.press("Escape");
    assert.equal(await $("#quote").textContent(), originalQuote);
  }
  await runJob("refine");
  assert.doesNotMatch(await $("#stoplist").textContent(), /Pick a site/);
  await $(".study-actions .primary").click();
  assert.match(await $("#stoplist").textContent(), /Pick a site/);
  assert.equal(await $("#quote").textContent(), originalQuote);
  await $("#undo").click();
  assert.doesNotMatch(await $("#stoplist").textContent(), /Pick a site/);
  await invoke("share");
  assert.equal(await $(".share-option input:checked").count(), 1);
  await $("#chatBody .primary").click();
  assert.equal(await page.evaluate(() => window.reviewed.items.length), 1);
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(window.reviewed)), /Edited note/);
  await open({ surface: "page" });
  await $("#library").click();
  await $(".lib-open").filter({ hasText: "Edited answer" }).first().click();
  await invoke("share");
  await $(".share-option input").last().check();
  await page.evaluate(() => {
    cove.ui.reviewContext = async () => {
      window.reviewed = await cove.actions["map.branches"]({});
    };
  });
  await $("#chatBody .primary").click();
  assert.equal(await page.evaluate(() => window.reviewed.items.length), 2);
  try {
    await exerciseStudio({ page, open, inspect, resize, db });
    await exerciseCompanion({ page, open, inspect, resize, db });
    await exerciseDesk({ page, open, inspect, resize, db });
  } catch (error) {
    await inspect("studio-failure").catch(() => {});
    throw error;
  }
  assert.deepEqual(errors, []);
  console.log(
    "Branchline passed coverage, handoff, Chat, Chrome, snapshots, recovery, export, offline and simulated model checks.",
  );
} finally {
  await browser.close();
  db.close();
}
