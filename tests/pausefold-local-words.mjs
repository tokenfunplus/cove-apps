// Usage: node tests/pausefold-local-words.mjs COVE_LOCAL_SERVICE PAUSEFOLD_ARCHIVE MANDARIN_FIXTURE.wav
// Use a synthetic Mandarin clip with at least two hesitations or repeated starts.
// The host's cove-word-timing helper defaults to the same directory as the service.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { readdirSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const [binary, archive, fixture] = process.argv.slice(2);
assert.ok(binary && archive && fixture, "Provide the local service, Pausefold archive and a synthetic WAV fixture.");
const helper = process.env.COVE_WORD_TIMING_RUNTIME || join(dirname(resolve(binary)), "cove-word-timing");
const store = new URL("../node_modules/.pnpm/", import.meta.url);
const bundled = readdirSync(store).find(name => name.startsWith("playwright-core@"));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ||
  (bundled ? fileURLToPath(new URL(bundled + "/node_modules/playwright-core", store)) : "playwright-core"));

async function install(url, launchToken) {
  const response = await fetch(url + "/launch?token=" + encodeURIComponent(launchToken), { redirect:"manual" });
  assert.equal(response.status, 303);
  const session = new URLSearchParams(response.headers.get("location").split("#")[1]).get("cove-session");
  const headers = { "X-Cove-Session-Token":session, Origin:url };
  const info = await (await fetch(url + "/api/session", { headers })).json();
  headers["X-Cove-CSRF-Token"] = info.csrf_token;
  async function call(path, data) {
    const form = data instanceof FormData;
    const result = await fetch(url + "/api/browser-apps" + path, {
      method:"POST", headers:form ? headers : { ...headers, "Content-Type":"application/json" },
      body:form ? data : JSON.stringify(data),
    });
    assert.equal(result.status, 200, "Local app operation failed.");
    return result.json();
  }
  const form = new FormData();
  form.set("archive", new Blob([await readFile(archive)]), "Pausefold.coveapp");
  const preview = await call("/import", form);
  const grants = ["files.save", "local.segments"];
  const app = await call("/install", { preview:preview.id, target:"", name:"Pausefold", grants });
  assert.deepEqual(app.grants.sort(), grants);
  const opened = await call("/instances/" + app.id + "/open", {});
  assert.ok(opened.url.startsWith("/launch?"));
  return opened.url;
}

async function exercise(browser, url, handoff) {
  const page = await browser.newPage({ viewport:{width:1440,height:900}, acceptDownloads:true,
    locale:"zh-CN", reducedMotion:"reduce" });
  page.setDefaultTimeout(15000);
  const violations = [], transcribers = [];
  page.on("pageerror", error => violations.push(error.name));
  await page.route("**/*", route => {
    const request = route.request();
    if (!request.url().startsWith(url + "/")) {
      violations.push("Nonlocal request blocked");
      return route.abort();
    }
    const path = new URL(request.url()).pathname;
    const body = request.postDataBuffer();
    if (path.endsWith("/local-tools/local.segments") && body) {
      transcribers.push(JSON.parse(body).transcriber);
    } else if (body?.length > 16384 || body?.includes("local.denoise") || body?.includes("ai.generate")) {
      violations.push("Unexpected audio or model request");
      return route.abort();
    }
    return route.continue();
  });
  await page.goto(url + handoff).catch(() => { throw new Error("Could not open the installed copy."); });
  const frame = page.frameLocator("iframe").first().frameLocator("iframe").first();
  const click = id => frame.locator("#" + id).click();
  const idle = () => frame.locator("#busy").waitFor({ state:"hidden" });
  const button = name => page.getByRole("button", { name, exact:true });
  const duration = async () => {
    const [minutes, seconds] = (await frame.locator("#after").textContent()).split(":").map(Number);
    return minutes * 60 + seconds;
  };
  async function save() {
    await click("actions");
    await click("save");
    const [download] = await Promise.all([page.waitForEvent("download"), button("Download file").click()]);
    await idle();
    const wav = await readFile(await download.path());
    assert.equal(wav.toString("ascii",0,4), "RIFF");
    assert.equal(wav.toString("ascii",8,12), "WAVE");
    assert.equal(wav.readUInt16LE(20), 1);
    assert.equal(wav.readUInt16LE(34), 16);
    assert.equal(wav.readUInt32LE(40), wav.length - 44);
    const seconds = (wav.length - 44) / wav.readUInt32LE(28);
    assert.ok(Math.abs(await duration() - seconds) <= .001, "Exported WAV disagrees with the displayed duration.");
    return wav;
  }

  await click("file");
  const [picker] = await Promise.all([page.waitForEvent("filechooser"), click("open")]);
  await picker.setFiles({ name:"Test clip.wav", mimeType:"audio/wav", buffer:await readFile(fixture) });
  await frame.locator("#filename").filter({ hasText:"Test clip.wav" }).waitFor();
  await idle();
  const before = await duration();
  const baseline = await save();
  await click("words");
  await click("scanSpeech");
  const run = button("Run locally");
  await run.waitFor();
  assert.equal(transcribers.length, 0, "Analysis ran before approval.");
  await run.click();
  await button("Share result with Pausefold").click({ timeout:90000 });
  assert.deepEqual(transcribers, ["word-timing-zh_CN"]);
  const items = frame.locator(".candidate");
  await items.nth(1).waitFor();
  const count = await items.count();
  assert.ok(count >= 2);
  assert.equal(await duration(), before, "Inspecting the transcript must leave the recording untouched.");
  const boxes = items.locator('input[type="checkbox"]');
  assert.equal(await boxes.count(), count);
  for (let i=0; i<count; i++) await boxes.nth(i).setChecked(i === 1);
  assert.equal(await items.locator('input[type="checkbox"]:checked').count(), 1);
  await click("applySpeech");
  const after = await duration();
  assert.ok(after > 0 && after < before, "The selected cut should shorten the edit.");
  const edited = await save();
  assert.ok(edited.length < baseline.length);
  assert.equal(edited.readUInt32LE(24), baseline.readUInt32LE(24));
  assert.equal(edited.readUInt16LE(22), baseline.readUInt16LE(22));
  await click("undo");
  assert.equal(await duration(), before);
  assert.ok((await save()).equals(baseline), "Undo should restore every sample of the prior export.");
  assert.deepEqual(violations, []);
  console.log("Installed Pausefold local word review passed.", count, "candidates,", before, "s to", after,
    "s with one cut. Undo restored the WAV exactly.");
}

const home = await mkdtemp(join(tmpdir(), "pausefold-local-words-"));
let service, browser;
try {
  service = spawn(binary, ["--port","19547","--data-dir",home,"--control-token",randomUUID()],
    { env:{...process.env, COVE_DATA_DIR:home, COVE_WORD_TIMING_RUNTIME:helper}, stdio:["ignore","pipe","ignore"] });
  const lines = createInterface({ input:service.stdout });
  const [line] = await once(lines, "line", { signal:AbortSignal.timeout(15000) });
  const { url, launch_token } = JSON.parse(line);
  assert.equal(new URL(url).hostname, "127.0.0.1");
  const handoff = await install(url, launch_token);
  browser = await chromium.launch({ channel:process.env.BROWSER_CHANNEL || "chrome", args:["--mute-audio"] });
  await exercise(browser, url, handoff);
} finally {
  await browser?.close();
  if (service?.pid && service.exitCode === null && !service.signalCode) {
    const exit = once(service, "exit");
    service.kill("SIGTERM");
    await exit;
  }
  await rm(home, { recursive:true, force:true });
}
