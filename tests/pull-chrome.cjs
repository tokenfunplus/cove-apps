// Headed release smoke test. Allow the native Chrome prompt only in this test's
// disposable profile. No changes to the extension manifest or pre-granted tabs.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const { once } = require("node:events");
const { mkdtemp, readFile, rm, mkdir, writeFile } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { createInterface } = require("node:readline");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require("playwright-core");

function setting(key) {
  if (!process.env[key]) throw Error("Set " + key + " for the release smoke test.");
  return process.env[key];
}
const { stopTestProcess } = require(join(setting("COVE_ROOT"), "scripts/test-process.mjs"));
const { openPanel, until, attachTarget } = require(join(setting("ASK_COVE_ROOT"), "tests/side-panel.cjs"));
const extension = setting("EXT_DIR");
const archive = setting("PULL_ARCHIVE");
const serviceBin = setting("COVE_BROWSER_SERVICE_BIN");
const executablePath = setting("CHROME_BIN");
const previews = process.env.COVE_PREVIEWS;

async function setup(service) {
  const lines = createInterface({ input: service.stdout });
  const [line] = await Promise.race([
    once(lines, "line", { signal: AbortSignal.timeout(15000) }),
    once(service, "exit").then(() => { throw Error("Local service stopped during startup"); })
  ]);
  const { url: origin, launch_token } = JSON.parse(line);
  assert.match(origin, /^http:\/\/127\.0\.0\.1:219\d\d$/);
  const launch = await fetch(origin + "/launch?token=" + encodeURIComponent(launch_token), { redirect: "manual" });
  assert.equal(launch.status, 303);
  const headers = {
    "X-Cove-Session-Token": new URLSearchParams(launch.headers.get("location").split("#")[1]).get("cove-session")
  };
  const session = await (await fetch(origin + "/api/session", { headers })).json();
  Object.assign(headers, { Origin: origin, "X-Cove-CSRF-Token": session.csrf_token });
  async function call(route, body, method = "POST") {
    const form = body instanceof FormData;
    const res = await fetch(origin + route, {
      method, headers: form ? headers : { ...headers, "Content-Type": "application/json" },
      body: form ? body : JSON.stringify(body), redirect: "error"
    });
    if (!res.ok) throw Error(route + " failed with " + res.status);
    return res.json();
  }
  async function install(name, form) {
    const preview = await call("/api/browser-apps/import", form);
    return call("/api/browser-apps/install", { preview: preview.id, target: "", name, grants: [] });
  }
  const form = new FormData();
  form.set("archive", new Blob([await readFile(archive)]), "PULL.coveapp");
  const app = await install("PULL", form);
  assert.equal(app.manifest.version, "0.5.3");
  // An unrelated publisher, with both selection and optional tab support.
  const other = new FormData();
  for (const [name, source] of Object.entries({
    "manifest.json": JSON.stringify({ format: "cove.browser-app/1", publisher: "example", app: "workspace",
      name: "Workspace", version: "1.0.0", entry: "index.html", accepts: [{ type: "cove.browser-selection/1" }] }),
    "index.html": '<script src="/cove-sdk.js"></script><button disabled>Share</button><script src="check.js"></script>',
    "cove-optional-inputs.json": '["cove.browser-tabs/1"]',
    "check.js": `cove.ready.then(() => {
      const button = document.querySelector("button");
      button.disabled = !cove.supports("browser.tabs.list");
      button.onclick = async () => {
        const { ok, mode, returnId, tabs } = await cove.browser.tabs.list();
        button.textContent = !ok ? "Cancelled" : mode === "pick" && !returnId && tabs.length === 3 &&
          tabs.every(t => typeof t.id === "string" && !("url" in t) && !("windowId" in t) &&
            ["visit.test", "tickets.test"].includes(t.host)) ? "Isolated" : "Unexpected data";
      };
    });`
  })) other.set("file:" + name, new Blob([source]), name);
  const workspace = await install("Workspace", other);
  const { apps } = await call("/api/browser-apps", undefined, "GET");
  for (const copy of [app, workspace]) assert.equal(apps.find(a => a.id === copy.id).chromeSetupAvailable, true);
  return { origin, app, workspace, issueCode: async () => (await call("/api/chrome-extension", {})).code };
}

const visible = (target, selector) =>
  target.wait("!!document.querySelector(" + JSON.stringify(selector) + ")?.getClientRects().length");
async function capture(panel, name) {
  if (!previews) return;
  await mkdir(previews, { recursive: true });
  const shot = await panel.send("Page.captureScreenshot", { format: "png" });
  await writeFile(join(previews, name + ".png"), Buffer.from(shot.data, "base64"));
}
async function gesture(panel, selector) {
  const [x, y] = await panel.read(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    el.scrollIntoView({ block: "nearest" });
    const r = el.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  })()`);
  for (const type of ["mousePressed", "mouseReleased"]) {
    await panel.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
  }
}
async function openApp(panel, copy) {
  const targets = async () => (await panel.source.send("Target.getTargets")).targetInfos;
  const existing = new Set((await targets()).map(t => t.targetId));
  await panel.click("#apps-tab");
  const selector = '.app-list-button[data-copy="' + copy.id + '"]';
  await visible(panel, selector);
  await panel.click(selector);
  await visible(panel, "#app-frame-slot iframe");
  const target = await until(async () => (await targets()).find(t =>
    !existing.has(t.targetId) && t.type === "iframe" && t.url.includes("/chrome-app-assets/")), "new app frame");
  return attachTarget(panel.source, target);
}
async function run(ctx, host) {
  const sites = ["map", "hotel", "notes", "directions"].map(path => "https://visit.test/" + path);
  const changed = "https://tickets.test/review";
  await ctx.route(/^https?:/, route => {
    const url = route.request().url();
    if (url.startsWith(host.origin + "/")) return route.continue();
    const index = [...sites, changed].indexOf(url);
    if (index < 0) return route.abort();
    const title = ["Kyoto Map", "Kyoto Hotel", "Notes", "Train times", "Booking confirmed"][index];
    return route.fulfill({ contentType: "text/html", body: "<title>" + title + "</title><input>" });
  });
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker", { timeout: 10000 });
  const id = new URL(sw.url()).host;
  const granted = () => sw.evaluate(() => chrome.permissions.contains({ permissions: ["tabs"] }));
  const tabs = () => sw.evaluate(async () =>
    (await chrome.tabs.query({})).map(({ id, windowId, index }) => [id, windowId, index]));
  const windowCount = async () => new Set((await tabs()).map(t => t[1])).size;
  const receipts = () => sw.evaluate(async () => Object.entries(await chrome.storage.session.get(null))
    .filter(([key]) => key.startsWith("tabMoves:")).flatMap(([, value]) => value));
  const manifest = await sw.evaluate(() => {
    const { name, version, permissions, optional_permissions } = chrome.runtime.getManifest();
    return { name, version, permissions, optional_permissions };
  });
  assert.equal(manifest.name, "Ask Cove");
  assert.ok(!manifest.permissions.includes("tabs") && manifest.optional_permissions.includes("tabs"));
  assert.equal(await granted(), false);
  console.log("Ask Cove", manifest.version, "on Chrome", ctx.browser().version());
  const blank = ctx.pages()[0];
  const pages = [];
  for (const url of sites) {
    const page = await ctx.newPage();
    await page.goto(url);
    pages.push(page);
  }
  await blank?.close();
  await pages[0].locator("input").fill("saved draft");
  await pages[0].bringToFront();
  const before = await tabs();
  assert.equal(before.length, 4);
  const panel = await openPanel(ctx, pages[0], "en");
  await visible(panel, "#pairing-code");
  await panel.read('document.querySelector("#pairing-code").value=' + JSON.stringify(await host.issueCode()));
  await panel.read('document.querySelector("#pairing-code").dispatchEvent(new Event("input"))');
  await panel.click("#connect");
  await visible(panel, "#apps-tab");
  console.log("Paired fresh local service. Tabs permission absent.");
  const frame = await openApp(panel, host.app);
  await visible(frame, "#connectTabs");
  console.log("PULL", host.app.manifest.version, "using Cove SDK", await frame.read("cove.sdkVersion"));
  await delay(550);
  await capture(panel, "01-home");
  const accept = "#confirmation-accept";
  const cancel = "#confirmation-cancel";
  await frame.click("#connectTabs");
  await visible(panel, accept);
  assert.equal(await panel.read("document.activeElement.id"), "confirmation-cancel");
  for (const type of ["keyDown", "keyUp"]) {
    await panel.send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  }
  await visible(frame, "#connectTabs:enabled");
  assert.equal(await granted(), false);
  assert.deepEqual(await tabs(), before);
  await frame.click("#connectTabs");
  await visible(panel, accept);
  await capture(panel, "02-share");
  console.log("Cancelling did not grant access or move tabs. Awaiting Chrome's native permission.");
  if (process.argv.includes("--deny-first")) {
    console.log("Deny this first Chrome prompt. Allow the retry.");
    await gesture(panel, accept);
    const deadline = Date.now() + 110000;
    while (!await frame.read('document.querySelector("#homeStatus").textContent.includes("did not grant access")')) {
      if (Date.now() > deadline || await granted()) throw Error("Expected denial of the first Chrome prompt");
      await delay(250);
    }
    assert.equal(await granted(), false);
    assert.deepEqual(await tabs(), before);
    await capture(panel, "02-denied");
    await frame.click("#connectTabs");
    await visible(panel, accept);
    console.log("Native denial handled. Retrying with explicit consent.");
  }
  const requestedAt = Date.now();
  await gesture(panel, accept);
  const deadline = Date.now() + 110000;
  while (!await granted()) {
    if (Date.now() > deadline) throw Error("Chrome did not grant optional access");
    await delay(250);
  }
  await visible(frame, "body[data-mode=pick]");
  console.log("Chrome granted optional tabs access after", Date.now() - requestedAt, "ms.");
  const remove = '[aria-label="Deselect Notes"]';
  await visible(frame, remove);
  assert.equal(await frame.read('document.querySelector("#count").textContent'), "4");
  await frame.click(remove);
  await frame.wait('document.querySelector("#count").textContent==="3"');
  await delay(500);
  await capture(panel, "03-selection");
  await frame.click("#action");
  await visible(panel, accept);
  const review = await panel.read('document.querySelector("#app-confirmation-detail").textContent');
  assert.doesNotMatch(review, /Notes/);
  for (const title of ["Kyoto Map", "Kyoto Hotel", "Train times"]) assert.ok(review.includes(title));
  await capture(panel, "04-move");
  await panel.click(accept);
  await until(async () => await windowCount() === 2, "new window");
  await visible(frame, "body[data-mode=undo]");
  const after = await tabs();
  assert.deepEqual(after.filter(t => t[1] === before[0][1]).map(t => t[0]), [before[2][0]]);
  const stored = await receipts();
  assert.equal(stored.length, 1);
  assert.equal(stored[0].tabs.length, 3);
  assert.doesNotMatch(JSON.stringify(stored), /visit.test|Kyoto|Hotel|Train/);
  await delay(700);
  await capture(panel, "05-pending");
  console.log("Three tabs moved. One remained. Return record contains no page labels or links.");
  await pages[2].bringToFront();
  await frame.click("#action");
  await visible(panel, accept);
  assert.match(await panel.read('document.querySelector("#app-confirmation-detail").textContent'), /Train times/);
  await capture(panel, "05-review-original");
  await panel.click(cancel);
  await visible(frame, "#action:enabled");
  assert.equal(await windowCount(), 2);
  await pages[1].goto(sites[1] + "#details");
  await pages[3].goto(changed);
  await until(() => sw.evaluate(async () => (await chrome.tabs.query({})).every(t => t.status === "complete")), "settled");
  const targets = async () => (await panel.source.send("Target.getTargets")).targetInfos;
  const old = (await targets()).find(t => t.url.endsWith("/panel.html"));
  await pages[0].bringToFront();
  const browser = await ctx.browser().newBrowserCDPSession();
  const { targetInfos } = await browser.send("Target.getTargets", { filter: [{ type: "tab" }] });
  const picked = targetInfos.find(t => t.url === pages[0].url());
  await browser.send("Extensions.triggerAction", { id, targetId: picked.targetId });
  const target = await until(async () => (await targets()).find(t =>
    t.url.endsWith("/panel.html") && t.targetId !== old.targetId), "destination panel");
  const dest = { source: panel.source, ...await attachTarget(panel.source, target) };
  const quick = "#tab-return-list button";
  await visible(dest, quick);
  assert.match(await dest.read("document.querySelector('#tab-return-list').textContent"), /3 tabs/);
  await capture(dest, "06-destination");
  await dest.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
  await delay(400);
  await capture(dest, "06-destination-dark");
  const other = await openApp(dest, host.workspace);
  await visible(other, "button:enabled");
  await other.click("button");
  await visible(dest, accept);
  await dest.click(cancel);
  await other.wait('document.querySelector("button").textContent==="Cancelled"');
  await other.click("button");
  await visible(dest, accept);
  await dest.click(accept);
  await other.wait('document.querySelector("button").textContent==="Isolated"');
  assert.deepEqual(await receipts(), stored);
  console.log("Second publisher required its own sharing review. No access to PULL return.");
  await dest.click("#back-to-apps");
  await visible(dest, quick);
  await dest.click(quick);
  await visible(dest, accept);
  await delay(220);
  assert.equal(await dest.read("document.activeElement.id"), "confirmation-cancel");
  assert.match(await dest.read("document.querySelector('#app-confirmation-detail').textContent"), /Changed.*tickets.test/);
  await capture(dest, "07-return");
  await dest.click(cancel);
  await visible(dest, quick + "[aria-disabled=false]");
  assert.equal(await windowCount(), 2);
  await dest.click(quick);
  await visible(dest, accept);
  await dest.click(accept);
  await until(async () => await windowCount() === 1, "restored window");
  await until(async () => !(await receipts()).length, "receipt cleanup");
  await visible(frame, "body[data-mode=home]");
  await panel.wait('document.querySelector("#tab-returns").hidden');
  assert.deepEqual(await tabs(), before);
  assert.equal(await pages[0].locator("input").inputValue(), "saved draft");
  await delay(550);
  await capture(panel, "08-restored");
  console.log("Changed site reviewed. Cancel, retry and cross-window return passed. Order, IDs and draft intact.");
  await pages[0].bringToFront();
  await visible(frame, "#connectTabs:enabled");
  await frame.click("#connectTabs");
  await visible(panel, accept);
  await panel.click(accept);
  await visible(frame, "body[data-mode=pick]");
  await delay(500);
  const count = Number(await frame.read('document.querySelector("#count").textContent'));
  assert.ok(count > 0 && count < before.length);
  await frame.click("#action");
  await visible(panel, accept);
  await panel.click(accept);
  await visible(frame, "body[data-mode=undo]");
  const remaining = (await tabs()).find(t => t[1] === before[0][1]);
  await pages[before.findIndex(t => t[0] === remaining[0])].bringToFront();
  await delay(800);
  await frame.click("#action");
  await visible(panel, accept);
  await capture(panel, "09-source-return");
  await panel.click(accept);
  await until(async () => await windowCount() === 1, "source restore");
  await until(async () => !(await receipts()).length, "source receipt cleanup");
  await visible(frame, "body[data-mode=home]");
  assert.deepEqual(await tabs(), before);
  assert.equal(await pages[0].locator("input").inputValue(), "saved draft");
  console.log("Repeat pull and in-app return from original window passed.");
}

async function main() {
  const data = await mkdtemp(join(tmpdir(), "pull-check-"));
  const service = spawn(serviceBin, ["--data-dir", data, "--insecure-file-secret-store", "--control-token", randomUUID(),
    "--port", "21940", "--port-range-start", "21941", "--port-range-end", "21999"], {
    env: { ...process.env, COVE_DATA_DIR: data, COVE_INSECURE_FILE_SECRET_STORE: "1" }, stdio: ["ignore", "pipe", "ignore"]
  });
  let ctx;
  try {
    const host = await setup(service);
    ctx = await chromium.launchPersistentContext("", {
      executablePath, headless: false, viewport: { width: 1300, height: 855 }, locale: "en-US",
      args: ["--enable-unsafe-extension-debugging", "--disable-extensions-except=" + extension,
        "--load-extension=" + extension, "--disable-background-networking", "--no-first-run"],
      ignoreDefaultArgs: ["--disable-extensions"]
    });
    await run(ctx, host);
  } finally {
    await ctx?.close().catch(() => {});
    await stopTestProcess(service);
    await rm(data, { recursive: true, force: true });
  }
}
main().catch(error => {
  console.error(error.message.replace(/https?:\S+/g, "[URL]").slice(0, 180),
    error.stack.match(/pull-chrome.cjs:\d+/)?.[0] || "");
  process.exitCode = 1;
});
