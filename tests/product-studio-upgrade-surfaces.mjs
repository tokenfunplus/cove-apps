// Run with Node 22 and Playwright Core. All host tools use local fixtures.
import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";

const pkg = new URL("../apps/cove/product-image-studio/versions/0.4.0/package/", import.meta.url);
const output = ".artifacts/upgrade";
await mkdir(output, { recursive: true });
const db = new DatabaseSync(":memory:");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 850 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.exposeFunction("migrate", ([step]) => {
    if (!db.prepare("SELECT name FROM sqlite_master WHERE name = 'entries'").get()) {
      for (const { sql } of step) db.exec(sql);
      db.prepare("INSERT INTO entries VALUES(?, ?, ?, ?, ?, 1)").run(
        "prior", "Past listing", '{"title":"Past listing","listingTitle":"Old copy"}', "Old copy", "2026-01-01");
    }
  });
  await page.exposeFunction("execute", (sql, params) => db.prepare(sql).run(...params));
  await page.exposeFunction("query", (sql, params = []) => db.prepare(sql).all(...params));
  const sdk = `
    window.photos = new Map();
    window.approve = true;
    window.cove = {
      ready: Promise.resolve(), supports: method => !(window.unavailable || []).includes(method),
      sql:{query, execute, migrate},
      ui: {
        getContext: () => location.search ? { surface: "panel", suggestedText: { text: "Matte blue, 36 mm" } } : {surface: "page"},
        confirm: () => ({confirmed: window.approve})
      },
      actions:{register: (name, handler) => {window.recentAction = handler}},
      local:{cutout: ({image}) => { window.reviewed = image; return window.approve ? {dataUrl:image} : null; }},
      images:{recognize: () => ({text:"Round edges"}), removeBackground: () => null},
      camera:{capture: () => window.cameraImage ? {photos: [{dataUrl: window.cameraImage}]} : null},
      media:{
        put: ({dataUrl}) => {
          const id = [...photos].find(([, data]) => data.dataUrl === dataUrl)?.[0] || crypto.randomUUID();
          photos.set(id, {dataUrl});
          return { id };
        },
        get: ({id}) => {
          if (id === window.readError) throw new Error("Temporary read error");
          return photos.get(id) || null;
        },
        remove: ({id}) => ({ removed: photos.delete(id) }),
        export: data => {window.exported = data; return { downloaded: window.approve } }},
      ai:{generateLocal: prompt => {window.aiPrompt = prompt; return '{"listingTitle":"Desk clock","alt":"Blue clock","description":"A round clock."}'}},
      chat:{addToDraft: text => {window.draftText = text}},
      files:{save: file => {window.savedFile = file; return {downloaded:true}}}
    };
  `;
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    const name = url.pathname.slice(1);
    if (url.origin !== "https://product.invalid" || !/^[a-z-]+\.(html|js|css|png)$/.test(name)) return route.abort();
    const contentType = { html: "text/html", css: "text/css", js: "application/javascript", png: "image/png" }[name.split(".")[1]];
    await route.fulfill({ contentType, body: name === "cove-sdk.js" ? sdk : await readFile(new URL(name, pkg)) });
  });
  const click = selector => page.locator(selector).click();
  const layout = async (width, height, theme, name) => {
    await page.setViewportSize({width, height});
    await page.evaluate(value => document.documentElement.dataset.coveTheme = value, theme);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    if (name) await page.screenshot({ path: output + "/" + name + ".png", fullPage: true });
  };
  await page.goto("https://product.invalid/index.html");
  await page.waitForSelector("#upload:enabled");
  await layout(1280, 850, "light", "product");
  await layout(380, 850, "dark", "product-panel");
  await layout(320, 600, "light");
  await layout(1040, 760, "light");
  await click("#transparent");
  await click('[data-shape="portrait"]');
  await page.locator("#photo").press("ArrowRight");
  await click("#export-image");
  const pixels = await page.evaluate(async () => {
    const image = new Image();
    image.src = window.exported.dataUrl;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    return [image.width, image.height, ctx.getImageData(0, 0, 1, 1).data[3], ctx.getImageData(800, 1000, 1, 1).data[3]];
  });
  assert.deepEqual(pixels, [1600, 2000, 0, 255]);
  await click("#export-all");
  assert.deepEqual(await page.evaluate(() => window.exported.files.map(item => item.name)),
    ["product-1600x1600.png", "product-1600x2000.png", "product-1920x1080.png"]);
  await page.setInputFiles("#file", {name: "clock.png", mimeType: "image/png", buffer: await readFile(new URL("icon.png", pkg))});
  await page.waitForFunction(() => document.querySelector("#filename").textContent === "clock.png");
  await page.evaluate(() => window.approve = false);
  await click("#remove-background");
  assert.equal(await page.locator("#compare").getAttribute("aria-pressed"), "false");
  assert.equal(await page.evaluate(() => window.reviewed.startsWith("data:image/png;base64,")), true);
  await page.evaluate(() => window.approve = true);
  await click("#remove-background");
  await click("#compare");
  assert.equal(await page.locator("#comparison").isVisible(), true);
  await page.locator("#divider").press("ArrowLeft");
  assert.equal(await page.inputValue("#divider"), "49");
  await click("#compare");
  await click("#listing-tab");
  await page.fill("#title", "Blue clock");
  await page.fill("#facts", "36 mm");
  await click("#describe-image");
  await click("#draft");
  assert.equal(await page.inputValue("#alt"), "Blue clock");
  assert.doesNotMatch(await page.evaluate(() => window.aiPrompt), /data:image|clock\.png/);
  await click("#save");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("saved"));
  await click("#send");
  await click("#export");
  const share = await page.evaluate(() => [window.savedFile.text, window.draftText]);
  assert.equal(share[0], share[1]);
  assert.doesNotMatch(JSON.stringify(db.prepare("SELECT * FROM entries").all()), /data:image|clock\.png/);
  assert.equal(await page.evaluate(() => photos.size), 0);
  await click("#image-tab");
  await click('[data-scene="Sunset"]');
  await click("#undo");
  assert.equal(await page.locator("#transparent").getAttribute("aria-pressed"), "true");
  await click("#redo");
  assert.equal(await page.locator('[data-scene="Sunset"]').getAttribute("aria-pressed"), "true");
  await click("#save-project");
  await click("#cancel-project");
  assert.equal(await page.evaluate(() => photos.size), 0);
  await click("#save-project");
  await click("#confirm-project");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("Project saved"));
  const project = JSON.parse(db.prepare("SELECT body FROM entries WHERE title = ?").get("Blue clock").body).project;
  assert.equal(project.original, project.cutout);
  assert.equal(project.settings.scene, "Sunset");
  assert.equal(project.settings.shape, "portrait");
  assert.equal(await page.evaluate(() => photos.size), 2);
  await click("#new");
  await click("#recent");
  await page.waitForSelector(".entry img");
  await click(".entry:has-text('Blue clock')");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("Project opened"));
  assert.equal(await page.inputValue("#title"), "Blue clock");
  assert.equal(await page.locator('[data-scene="Sunset"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('[data-shape="portrait"]').getAttribute("aria-pressed"), "true");
  await click("#listing-tab");
  await page.fill("#description", "Revised");
  await click("#save");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("saved"));
  assert.deepEqual(JSON.parse(db.prepare("SELECT body FROM entries WHERE title = ?").get("Blue clock").body).project, project);
  assert.doesNotMatch(JSON.stringify(await page.evaluate(() => window.recentAction())), new RegExp(project.original));
  await click("#recent");
  await click(".entry:has-text('Past listing')");
  await page.waitForFunction(() => document.querySelector("#listing-title").value === "Old copy");
  assert.equal(await page.locator("#empty-image").isVisible(), true);
  assert.equal(await page.evaluate(async () => (await window.recentAction()).items.length), 2);
  await click("#recent");
  await click(".record:has-text('Blue clock') .quiet:not(.remove)");
  assert.equal(await page.locator('[data-scene="Sunset"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.inputValue("#title"), "Past listing");
  // Simulate a photo that still exists but could not be read on this attempt.
  db.prepare("UPDATE entries SET body = json_set(body, '$.project.original', ?) WHERE title = ?").run("unavailable", "Blue clock");
  await page.evaluate(id => {
    photos.set("unavailable", photos.get(id));
    window.readError = "unavailable";
  }, project.original);
  await click("#recent");
  await click(".entry:has-text('Blue clock')");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("missing"));
  assert.equal(await page.locator("#empty-image").isVisible(), false);
  await click("#listing-tab");
  await click("#save");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("saved"));
  await click("#save-project");
  assert.equal(await page.isChecked("#make-copy"), true);
  assert.equal(await page.isDisabled("#make-copy"), true);
  assert.equal(await page.isVisible("#copy-warning"), true);
  await page.fill("#project-name", "Recovered copy");
  await click("#confirm-project");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("Project saved"));
  assert.deepEqual(JSON.parse(db.prepare("SELECT body FROM entries WHERE title = ?").get("Blue clock").body).project,
    { ...project, original: "unavailable" });
  assert.equal(await page.evaluate(() => photos.has("unavailable")), true);
  await page.evaluate(() => { window.readError = null; });
  await click("#recent");
  await click(".entry:has-text('Blue clock')");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("Project opened"));
  await click("#save-project");
  assert.equal(await page.isDisabled("#make-copy"), false);
  assert.equal(await page.isChecked("#make-copy"), false);
  await click("#cancel-project");
  await click("#recent");
  await click(".record:has-text('Recovered copy') .remove");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("deleted"));
  await click("#close");
  await page.evaluate(() => photos.clear());
  await click("#recent");
  await click(".entry:has-text('Blue clock')");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("missing"));
  assert.equal(await page.inputValue("#description"), "Revised");
  assert.equal(await page.locator("#empty-image").isVisible(), true);
  await page.evaluate(() => window.cameraImage = window.reviewed);
  await click("#camera");
  await page.waitForFunction(() => document.getElementById("filename").textContent === "Camera photo");
  assert.equal(await page.evaluate(() => photos.size), 0);
  await click("#save-project");
  await page.fill("#project-name", "New photo");
  assert.equal(await page.isChecked("#make-copy"), true);
  assert.equal(await page.isDisabled("#make-copy"), true);
  await click("#confirm-project");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("Project saved"));
  assert.equal(await page.evaluate(() => photos.size), 2);
  await click("#recent");
  await click(".record:has-text('New photo') .remove");
  await page.waitForFunction(() => document.querySelector("#status").textContent.includes("deleted"));
  assert.equal(await page.evaluate(() => photos.size), 0);
  assert.equal(db.prepare("SELECT count(*) AS count FROM entries").get().count, 2);
  await page.goto("https://product.invalid/index.html?panel");
  await page.waitForSelector("#facts:enabled");
  assert.equal(await page.inputValue("#facts"), "Matte blue, 36 mm");
  assert.equal(await page.evaluate(() => window.aiPrompt), undefined);
  await layout(320, 600, "dark");
  await page.evaluate(() => { window.unavailable = ["media.export","images.removeBackground"]; });
  await click("#image-tab");
  assert.equal(await page.locator("#export-image").isVisible(), false);
  assert.equal(await page.locator("#remove-background").isVisible(), false);
  assert.deepEqual(errors, []);
  console.log("Product Image Studio surfaces and reviewed host fixtures passed.");
} finally {
  await browser.close();
  db.close();
}
