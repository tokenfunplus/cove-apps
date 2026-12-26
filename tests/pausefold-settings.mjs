// Usage: node tests/pausefold-settings.mjs COVE_LOCAL_SERVICE PAUSEFOLD_ARCHIVE
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const [binary, archive] = process.argv.slice(2);
assert.ok(binary && archive, "Provide the local service and a Pausefold archive.");
const store = new URL("../node_modules/.pnpm/", import.meta.url);
const bundled = (await readdir(store)).find(name => name.startsWith("playwright-core@"));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ||
  (bundled ? fileURLToPath(new URL(bundled + "/node_modules/playwright-core", store)) : "playwright-core"));

async function install(url, token) {
  const launch = await fetch(url + "/launch?token=" + encodeURIComponent(token), { redirect:"manual" });
  assert.equal(launch.status, 303);
  const session = new URLSearchParams(launch.headers.get("location").split("#")[1]).get("cove-session");
  const headers = { "X-Cove-Session-Token":session, Origin:url };
  const info = await (await fetch(url + "/api/session", {headers})).json();
  headers["X-Cove-CSRF-Token"] = info.csrf_token;
  async function call(path, data) {
    const form = data instanceof FormData;
    const response = await fetch(url + "/api/browser-apps" + path, {
      method:"POST", headers:form ? headers : {...headers, "Content-Type":"application/json"},
      body:form ? data : JSON.stringify(data),
    });
    assert.equal(response.status, 200, path);
    return response.json();
  }
  const form = new FormData();
  form.set("archive", new Blob([await readFile(archive)]), "Pausefold.coveapp");
  const preview = await call("/import", form);
  const app = await call("/install", {preview:preview.id, target:"", name:"Pausefold", grants:["files.save"]});
  assert.deepEqual(app.grants, ["files.save"]);
  return async () => (await call("/instances/" + app.id + "/open", {})).url;
}

const defaults = {language:"auto", transition:"immersive", pacing:"natural", response:"on", motion:"auto"};
const choices = {language:"zh", transition:"soft", pacing:"original", response:"off", motion:"off"};
async function exercise(browser, url, open) {
  const errors = [];
  let wav = false;
  async function session(expected) {
    // Different browser contexts cannot share localStorage or the previous page's memory.
    const page = await browser.newPage({locale:"en-US", reducedMotion:"no-preference", acceptDownloads:true});
    page.setDefaultTimeout(15000);
    page.on("pageerror", error => errors.push(error.name));
    await page.route("**/*", route => route.request().url().startsWith(url + "/") ? route.continue() : route.abort());
    const handoff = await open();
    await page.goto(url + handoff).catch(() => { throw Error("Could not open the installed copy."); });
    const frame = page.frameLocator("iframe").first().frameLocator("iframe").first();
    const click = id => frame.locator("#" + id).click();
    async function check(values) {
      assert.ok(await frame.locator("#temporary").isHidden(), "Settings fell back to memory");
      assert.equal(await frame.locator("#settingsTitle").innerText(), values.language === "zh" ? "\u8bbe\u7f6e" : "Settings");
      assert.equal(await frame.locator("#playAll").isDisabled(), values.motion === "off");
      assert.equal(await frame.locator("#responseGroup input:checked").isDisabled(), values.motion === "off");
      const actual = await frame.locator("#settings input:checked").evaluateAll(nodes =>
        Object.fromEntries(nodes.map(node => [node.name, node.value])));
      assert.deepEqual(actual, values);
    }
    async function save() {
      await click("actions");
      wav = await frame.locator("#editor").evaluate(() => globalThis.cove.supports("audio.save"));
      assert.equal(await frame.locator("#save").isVisible(), wav);
      if (!wav) {
        await click("actions");
        return Buffer.from(JSON.stringify(await frame.locator("#editor").evaluate(() => ({
          edited:document.querySelector("#after").textContent,
          cap:document.querySelector("#thumb").getAttribute("aria-valuenow"),
          pace:document.querySelector('.modes [aria-pressed="true"]').id,
        }))));
      }
      await click("save");
      const [file] = await Promise.all([page.waitForEvent("download"),
        page.getByRole("button", {name:"Download file", exact:true}).click()]);
      await frame.locator("#busy").waitFor({state:"hidden"});
      return readFile(await file.path());
    }
    await frame.locator("#art[data-renderer]").waitFor();
    await click("openSettings");
    await check(expected);
    return {page, frame, click, check, save};
  }
  const first = await session(defaults);
  await first.click("doneSettings");
  await first.click("tight");
  const before = await first.save();
  if (wav) assert.equal(before.toString("ascii", 0, 4), "RIFF");
  else assert.deepEqual(JSON.parse(before.toString()), {edited:"00:59.04", cap:"320", pace:"tight"});
  await first.click("openSettings");
  for (const [key, value] of Object.entries(choices))
    await first.frame.locator('#settings input[name="' + key + '"][value="' + value + '"]').check();
  await first.check(choices);
  await first.click("doneSettings");
  assert.ok(before.equals(await first.save()), "Changing settings modified the edit.");
  await first.page.close();
  const second = await session(choices);
  await second.click("doneSettings");
  await second.click("tight");
  await second.click("openSettings");
  await second.click("defaults");
  await second.check(defaults);
  await second.click("doneSettings");
  assert.ok(before.equals(await second.save()), "Resetting settings modified the edit.");
  await second.page.close();
  const third = await session(defaults);
  await third.page.close();
  assert.deepEqual(errors, []);
  console.log("Installed settings passed. Preferences and reset survived fresh sessions.", wav ? "WAV unchanged." : "Edit unchanged.");
}

const home = await mkdtemp(join(tmpdir(), "pausefold-settings-"));
let service, browser;
try {
  service = spawn(binary, ["--port", "19556", "--data-dir", home, "--control-token", randomUUID()],
    {env:{...process.env, COVE_DATA_DIR:home}, stdio:["ignore","pipe","ignore"]});
  const lines = createInterface({input:service.stdout});
  const [line] = await once(lines, "line", {signal:AbortSignal.timeout(15000)});
  const {url, launch_token} = JSON.parse(line);
  assert.equal(new URL(url).hostname, "127.0.0.1");
  const open = await install(url, launch_token);
  browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome", args:["--mute-audio", "--disable-webgl"]});
  await exercise(browser, url, open);
} finally {
  await browser?.close();
  if (service?.pid && service.exitCode === null && !service.signalCode) {
    const exit = once(service, "exit");
    service.kill("SIGTERM");
    await exit;
  }
  await rm(home, {recursive:true, force:true});
}
