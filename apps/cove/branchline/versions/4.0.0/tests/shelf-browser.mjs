// Isolated gallery exercise. No user data, network or running Cove required.
import { chromium } from "playwright-core";
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import assert from "node:assert/strict";
import { migration } from "../package/recovery.js";
import { shelfMigration, shelfMigration4, shelfMigration5 } from "../package/shelf.js";
import { sample } from "../package/maps.js";
import { prepare } from "../package/model.js";

const root = new URL("../package/", import.meta.url);
const executablePath = [
  process.env.COVE_BROWSER_BIN,
  process.env.CHROME_BIN,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/chromium",
].find((x) => x && existsSync(x));
const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys=ON");
db.exec(
  "CREATE TABLE maps (id TEXT PRIMARY KEY,title TEXT NOT NULL,body TEXT NOT NULL,updated INTEGER NOT NULL,revision INTEGER NOT NULL)",
);
db.exec("CREATE TABLE prefs (key TEXT PRIMARY KEY,value TEXT NOT NULL)");
for (const step of [...migration, ...shelfMigration, ...shelfMigration4, ...shelfMigration5])
  db.exec(step.sql);
db.exec("INSERT INTO map_folders(name,folded) VALUES ('Field notes','field notes')");
for (const [index, title] of [
  "How seeds travel",
  "Observation log",
  "From seed to tree",
  "Garden categories",
  "River restoration",
  "Signage plan",
].entries()) {
  const map = prepare({ ...sample("en"), title });
  map.routes = map.routes.slice(0, 1 + (index % 3));
  db.prepare(
    "INSERT INTO maps(id,title,body,updated,revision,favorite,folder_id) VALUES (?,?,?,?,1,?,?)",
  ).run(
    String(index),
    title,
    JSON.stringify(map),
    Date.now() - 1000 * index,
    index === 1 ? 1 : 0,
    index === 2 ? 1 : null,
  );
}
const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({ viewport: { width: 1280, height: 840 }, reducedMotion: "reduce" });
const errors = [];
page.setDefaultTimeout(3500);
page.on("pageerror", (err) => errors.push(err.message));
async function snapshot(name) {
  if (process.env.BRANCHLINE_SCREENSHOTS)
    await page.screenshot({ path: join(process.env.BRANCHLINE_SCREENSHOTS, name + ".png") });
}
try {
  await page.route("**/*", (route) => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== "http://localhost") return route.abort();
    if (pathname === "/")
      return route.fulfill({
        contentType: "text/html",
        body:
          '<!doctype html><html lang="en"><head>' +
          [
            "style",
            "cove-controls",
            "studio",
            "canvas",
            "shelf",
            "theme",
            "dialogs",
            "workspace",
            "desk",
          ]
            .filter((name) => existsSync(new URL(name + ".css", root)))
            .map((name) => '<link rel="stylesheet" href="/' + name + '.css">')
            .join("") +
          '</head><body><dialog id="shelf"></dialog><script src="/cove-controls.js"></script></body></html>',
      });
    const file = new URL("." + pathname, root);
    if (!file.href.startsWith(root.href)) return route.abort();
    return route.fulfill({ path: fileURLToPath(file) });
  });
  await page.exposeFunction("query", (s, p = []) => db.prepare(s).all(...p));
  await page.exposeFunction("execute", (s, p = []) => db.prepare(s).run(...p));
  await page.exposeFunction("transaction", (steps) => {
    db.exec("BEGIN");
    try {
      for (const { sql, params = [] } of steps) db.prepare(sql).run(...params);
      db.exec("COMMIT");
      return { ok: true };
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  });
  await page.goto("http://localhost");
  await page.evaluate(async () => {
    const { createShelf } = await import("./shelf.js");
    window.cove = { ui: { confirm: async () => ({ confirmed: true }) } };
    window.library = createShelf({
      sql: { query, execute, transaction },
      getLang: () => document.documentElement.lang,
      getCurrent: () => window.current,
      openMap: async (id, route, stop, hit, uid) => {
        window.current = { id, route, stop, uid, map: await library.readMap(id), kind: "stored" };
        return true;
      },
      board: () => {},
      templates: () => {},
      createMap: () => {},
    });
    window.current = { id: "0", map: await library.readMap("0"), route: 0, stop: 0, kind: "stored" };
    await library.open();
  });
  assert.equal(await page.locator(".lib-row").count(), 6);
  await snapshot("library");
  await page.focus("#shelfSearch");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  assert.equal(
    await page.evaluate(() => document.activeElement.querySelector("strong").textContent),
    "Observation log",
  );
  await page.keyboard.press("ArrowDown");
  assert.equal(
    await page.evaluate(() => document.activeElement.querySelector("strong").textContent),
    "River restoration",
  );
  await page.click("#library-list");
  await page.click("#library-favorites");
  await page.waitForFunction(() => document.querySelectorAll(".lib-row").length === 1);
  await page.click("#library-gallery");
  await page.click("#library-all");
  await page.click("#shelfNodeLinks");
  await page.waitForSelector("#saveNodeLink:enabled");
  await page.selectOption("#linkIdea", { index: 1 }, { force: true });
  const uid = await page.inputValue("#linkIdea");
  await page.click("#saveNodeLink");
  await page.waitForSelector(".lib-visit");
  await snapshot("links");
  await page.click(".lib-visit");
  await page.waitForSelector("#shelf", { state: "hidden" });
  assert.deepEqual(await page.evaluate(() => [current.id, current.uid]), ["1", uid]);
  await page.evaluate(() => library.links());
  await page.click(".lib-visit");
  await page.waitForSelector("#shelf", { state: "hidden" });
  assert.equal(await page.evaluate(() => current.id), "0");
  await page.evaluate(() => library.graph());
  await page.click("#lens-connections");
  assert.equal(await page.locator(".lib-satellite").count(), 1);
  await page.click("#lens-sharedSource");
  assert.equal(await page.locator(".lib-satellite").count(), 5);
  await snapshot("sources");
  await page.evaluate(() => library.open());
  await page.locator(".lib-row").nth(1).locator(".lib-edit").click();
  await page.click(".lib-delete");
  await page.click("#library-trash");
  await page.waitForSelector(".lib-restore");
  assert.equal(await page.locator(".lib-row").count(), 1);
  await page.click(".lib-restore");
  await page.waitForSelector(".lib-restore", { state: "detached" });
  await page.click("#library-all");
  await page.waitForFunction(() => document.querySelectorAll(".lib-row").length === 6);
  for (const width of [760, 520, 390, 320, 280]) {
    await page.setViewportSize({ width, height: 780 });
    if (width === 390) await snapshot("narrow");
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll("#shelf,.lib-main,.lib-row,.lib-top")]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.className),
    );
    assert.deepEqual(overflow, [], "Overflow at " + width + " in " + overflow);
  }
  await page.evaluate(async () => {
    document.documentElement.dataset.coveTheme = "dark";
    document.documentElement.lang = "zh";
    await library.open();
  });
  await snapshot("night");
  await page.evaluate(() => library.links());
  await snapshot("narrow-links");
  await page.click(".lib-unlink");
  await page.waitForSelector(".lib-visit", { state: "detached" });
  await page.evaluate(() => library.graph());
  await page.click("#lens-time");
  await snapshot("narrow-graph");
  assert.equal(await page.locator(".lib-satellite").count(), 5);
  assert.deepEqual(errors, []);
  console.log("Library browser checks passed");
} catch (error) {
  await snapshot("failure");
  console.error(await page.locator(".lib-status").allTextContents(), errors);
  throw error;
} finally {
  await browser.close();
  db.close();
}
