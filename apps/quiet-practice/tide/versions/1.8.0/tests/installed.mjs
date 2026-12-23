// node tests/installed.mjs Tide-1.8.0.coveapp [Tide-1.4.3.coveapp]
// Requires the installed Cove service (or COVE_LOCAL_SERVICE), Chrome and playwright-core.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const [archive, prior] = process.argv.slice(2);
if (!archive) throw new Error("Supply the Tide 1.8.0 archive and optionally the 1.4.3 archive.");
const service = process.env.COVE_LOCAL_SERVICE || "/Applications/Cove.app/Contents/Resources/cove-local-service";
const home = await mkdtemp(join(tmpdir(), "tide-installed-"));
let child, browser, origin, session, csrf;
let step = "start isolated Cove service";
let browserErrors = 0;

async function api(path, payload) {
  const headers = {Origin:origin, "X-Cove-Session-Token":session};
  if (csrf) headers["X-Cove-CSRF-Token"] = csrf;
  const form = payload instanceof FormData;
  if (payload && !form) headers["Content-Type"] = "application/json";
  const response = await fetch(origin + "/api/" + path, {
    method:payload ? "POST" : "GET", redirect:"error", headers,
    body:form ? payload : JSON.stringify(payload),
  });
  if (!response.ok) {
    step += " (" + path + ", HTTP " + response.status + ")";
    throw new Error("Unexpected service response.");
  }
  return response.json();
}

async function launch() {
  child = spawn(service, [
    "--port", String(19500 + Math.floor(Math.random() * 500)), "--data-dir", home,
    "--control-token", randomUUID(), "--insecure-file-secret-store",
  ], {
    env:{...process.env, COVE_DATA_DIR:home, COVE_INSECURE_FILE_SECRET_STORE:"1"},
    stdio:["ignore", "pipe", "ignore"],
  });
  const lines = createInterface({input:child.stdout});
  const [line] = await Promise.race([
    once(lines, "line", {signal:AbortSignal.timeout(15000)}),
    once(child, "exit").then(() => { throw new Error("Service stopped during launch."); }),
  ]);
  const launch = JSON.parse(line);
  origin = launch.url;
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const response = await fetch(origin + "/launch?token=" + encodeURIComponent(launch.launch_token), {redirect:"manual"});
  session = new URLSearchParams(response.headers.get("location").split("#")[1]).get("cove-session");
  assert.ok(session);
  csrf = (await api("session")).csrf_token;
  assert.equal((await api("browser-apps")).apps.length, 0);
  step = "launch muted Chrome";
  browser = await chromium.launch({channel:"chrome", args:["--mute-audio", "--disable-background-networking"]});
}

async function install(path, version, target = "") {
  step = (target ? "upgrade to " : "install ") + version;
  const data = new FormData();
  data.set("archive", new Blob([await readFile(path)]), "tide.coveapp");
  const preview = await api("browser-apps/import", data);
  assert.equal(preview.manifest.publisher, "quiet-practice");
  assert.equal(preview.manifest.app, "tide");
  assert.equal(preview.manifest.version, version);
  // Exercise the complete local practice with no optional access or models.
  const copy = await api("browser-apps/install", {
    preview:preview.id, target, name:"Tide", grants:[], cloud:false,
  });
  if (target) assert.equal(copy.id, target);
  return copy.id;
}

async function open(id) {
  step = "open installed copy";
  const page = await browser.newPage({locale:"en-US", viewport:{width:1280,height:850}});
  page.setDefaultTimeout(12000);
  page.on("pageerror", () => { browserErrors++; });
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.goto(origin + "/apps/" + id + "#cove-session=" + encodeURIComponent(session));
  const nested = page.locator(".browser-app-frame > iframe").first().contentFrame().locator("iframe").first();
  const frame = await (await nested.elementHandle()).contentFrame();
  await frame.locator("#start").waitFor({state:"visible"});
  return {page, frame};
}

async function seedLegacy(id) {
  const {page, frame} = await open(id);
  step = "save legacy preferences and a completed session";
  await frame.evaluate(async () => {
    for (const [id, value] of [["language","ja"], ["voice-rate","1.1"], ["duration","1"], ["pattern","even"]]) {
      const input = document.getElementById(id);
      input.value = value;
      input.dispatchEvent(new Event("change", {bubbles:true}));
    }
    await preferencesWrite;
    await cove.sql.execute("INSERT INTO practice(id, finished, pattern, minutes) VALUES(?, ?, ?, ?)",
      ["legacy", Date.now(), "pause", 10]);
  });
  await page.close();
}

async function rows(frame) {
  return frame.evaluate(() => cove.sql.query("SELECT id, minutes, pattern, mood FROM practice ORDER BY finished, id"));
}

async function journal(frame, count) {
  step = "verify the calendar and daily log";
  await frame.click("#journal");
  await frame.locator("#journal-panel").waitFor();
  await frame.locator("#calendar button").first().waitFor();
  await frame.locator("#log li").nth(count - 1).waitFor();
  assert.equal(await frame.locator("#log li").count(), count);
  assert.ok(await frame.locator("#stats").innerText());
  await frame.click("#close");
}

async function check(id, upgraded) {
  const expected = upgraded ? 1 : 0;
  const minutes = upgraded ? 1 : 5;
  const lang = upgraded ? "ja" : "en";
  const {page, frame} = await open(id);
  step = "verify settings and independent records";
  assert.equal(await frame.locator("html").getAttribute("lang"), lang);
  assert.equal((await rows(frame)).length, expected);
  if (upgraded) {
    assert.deepEqual(await rows(frame), [{id:"legacy", minutes:10, pattern:"pause", mood:null}]);
    await journal(frame, 1);
  }
  // Persist one preference so that the newly saved settings also exercise legacy migration.
  step = "verify the saved settings";
  await frame.click("#mute");
  await frame.waitForFunction(async () => {
    const [row] = await cove.sql.query("SELECT data FROM settings WHERE id=1");
    return row && JSON.parse(row.data).muted;
  });
  const saved = await frame.evaluate(async () => JSON.parse((await cove.sql.query("SELECT data FROM settings WHERE id=1"))[0].data));
  assert.equal(saved.muted, true);
  assert.equal(saved.language, lang);
  assert.equal(saved.rate, upgraded ? 1.1 : .8);
  assert.equal(saved.scenes.daily.pattern, upgraded ? "even" : "ease");
  assert.equal(saved.scenes.daily.minutes, minutes);

  step = "pause, resume and end without recording";
  await frame.click("#start");
  await frame.locator("#practice").waitFor();
  const running = await frame.locator("#toggle").innerText();
  await frame.click("#toggle");
  assert.notEqual(await frame.locator("#toggle").innerText(), running);
  await frame.click("#toggle");
  assert.equal(await frame.locator("#toggle").innerText(), running);
  await frame.click("#end");
  await frame.locator("#start").waitFor();
  assert.equal((await rows(frame)).length, expected);

  if (upgraded && process.env.TIDE_REALTIME === "1") {
    step = "run one minute with bundled music and breath cues";
    await frame.click("#mute");
    await frame.click("#eyes");
    await frame.evaluate(() => {
      window.captionCount = 0;
      window.lastPhase = "";
      new MutationObserver(() => {
        if (document.getElementById("guide").textContent) window.captionCount++;
      }).observe(document.getElementById("guide"), {childList:true});
      new MutationObserver(() => {
        window.lastPhase = document.getElementById("phase").textContent;
      }).observe(document.getElementById("phase"), {childList:true});
    });
    const started = Date.now();
    await frame.click("#start");
    await frame.waitForFunction(() => music.level() > 0);
    await frame.locator("#complete-panel").waitFor({timeout:70000});
    assert.ok(Date.now() - started >= 60000);
    assert.equal(await frame.evaluate(() => lastPhase === copy("settle")),true);
    assert.ok(await frame.evaluate(() => captionCount >= 3));
    console.log("Real-time breath timing, audio output, caption changes and final rest passed.");
  } else {
    step = "complete a practice with an accelerated frame clock";
    // Shift only the Mini App's monotonic clock. The database, completion date and host run in real time.
    await frame.evaluate(() => {
      const now = performance.now.bind(performance);
      const raf = requestAnimationFrame.bind(window);
      window.tideOffset = 0;
      Object.defineProperty(performance, "now", {value:() => now() + window.tideOffset});
      window.requestAnimationFrame = fn => raf(time => fn(time + window.tideOffset));
    });
    await frame.click("#start");
    await frame.locator("#practice").waitFor();
    await frame.evaluate(duration => { window.tideOffset = duration * 60000 + 500; }, minutes);
    await frame.locator("#complete-panel").waitFor();
  }
  step = "save an optional mood";
  await frame.locator("#moods button").first().click();
  await frame.waitForFunction(async () => (await cove.sql.query("SELECT id FROM practice WHERE mood IS NOT NULL")).length === 1);
  await frame.click("#done");
  await page.close();

  step = "reopen the completed session";
  const reopened = await open(id);
  const records = await rows(reopened.frame);
  assert.equal(records.length, expected + 1);
  assert.equal(records.at(-1).minutes, minutes);
  assert.ok(records.at(-1).mood);
  if (upgraded) assert.equal(records[0].mood, null);
  await journal(reopened.frame, expected + 1);
  await reopened.page.close();
  assert.equal(browserErrors, 0);
  console.log(upgraded ? "Tide 1.4.3 to 1.8.0 upgrade passed." : "Tide 1.8.0 fresh install passed.");
}

try {
  await launch();
  if (prior) {
    const existing = await install(prior, "1.4.3");
    await seedLegacy(existing);
    await check(await install(archive, "1.8.0", existing), true);
  }
  await check(await install(archive, "1.8.0"), false);
} catch (error) {
  // Browser errors can carry session URLs. Report only the failing step and local source line.
  const location = error.stack?.match(/installed\.mjs:\d+:\d+/)?.[0] || "";
  console.error("Tide installed check failed at", step, error.name, location);
  process.exitCode = 1;
} finally {
  await browser?.close();
  if (child?.pid && child.exitCode === null && child.signalCode === null) {
    const exited = once(child, "exit");
    child.kill("SIGTERM");
    const timer = setTimeout(() => child.kill("SIGKILL"), 8000);
    await exited;
    clearTimeout(timer);
  }
  await rm(home, {recursive:true, force:true});
}
