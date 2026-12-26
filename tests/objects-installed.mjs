import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

import { setTimeout as delay } from "node:timers/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const [archive, app] = process.argv.slice(2);
if (!archive || !app) throw Error("Supply an archive and its app identifier.");
const expanded = ["wilding", "pitstop"].includes(app);
const service =
  process.env.COVE_LOCAL_SERVICE || "/Applications/Cove.app/Contents/Resources/cove-local-service";
const home = await mkdtemp(join(tmpdir(), "cove-installed-"));
let child, browser, origin, session, csrf;
let step = "start isolated Cove service";
let browserErrors = 0;

async function api(path, payload) {
  const headers = { Origin: origin, "X-Cove-Session-Token": session };
  if (csrf) headers["X-Cove-CSRF-Token"] = csrf;
  const form = payload instanceof FormData;
  if (payload && !form) headers["Content-Type"] = "application/json";
  const response = await fetch(origin + "/api/" + path, {
    method: payload ? "POST" : "GET",
    redirect: "error",
    headers,
    body: form ? payload : JSON.stringify(payload),
  });
  if (!response.ok) {
    step += " (" + path + ", HTTP " + response.status + ")";
    throw new Error("Unexpected service response.");
  }
  return response.json();
}

async function launch() {
  child = spawn(
    service,
    [
      "--port",
      String(19500 + Math.floor(Math.random() * 500)),
      "--data-dir",
      home,
      "--control-token",
      randomUUID(),
      "--insecure-file-secret-store",
    ],
    {
      env: {
        ...process.env,
        COVE_DATA_DIR: home,
        COVE_INSECURE_FILE_SECRET_STORE: "1",
      },
      stdio: ["ignore", "pipe", "ignore"],
    },
  );
  const lines = createInterface({ input: child.stdout });
  const [line] = await Promise.race([
    once(lines, "line", { signal: AbortSignal.timeout(15000) }),
    once(child, "exit").then(() => {
      throw new Error("Service stopped during launch.");
    }),
  ]);
  const launch = JSON.parse(line);
  origin = launch.url;
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const response = await fetch(origin + "/launch?token=" + encodeURIComponent(launch.launch_token), {
    redirect: "manual",
  });
  session = new URLSearchParams(response.headers.get("location").split("#")[1]).get("cove-session");
  assert.ok(session);
  csrf = (await api("session")).csrf_token;
  assert.equal((await api("browser-apps")).apps.length, 0);
}

async function launchChrome() {
  step = "launch muted Chrome";
  browser = await chromium.launch({
    channel: "chrome",
    args: [
      "--force-device-scale-factor=" + 1,
      "--window-size=1700,1250",
      "--mute-audio",
      "--enable-unsafe-swiftshader",
      "--disable-background-networking",
    ],
  });
}

async function install(path, version, target = "") {
  const data = new FormData();
  data.set("archive", new Blob([await readFile(path)]), "sample.coveapp");
  const preview = await api("browser-apps/import", data);
  assert.equal(preview.manifest.publisher, "cove");
  assert.equal(preview.manifest.app, app);
  assert.equal(preview.manifest.version, version);
  // Grant app capabilities only in this isolated test copy.
  const copy = await api("browser-apps/install", {
    preview: preview.id,
    target,
    name: preview.manifest.name,
    grants: preview.manifest.capabilities,
    cloud: false,
  });
  if (target) assert.equal(copy.id, target);
  step = "verify installed My apps icon";
  const listing = (await api("browser-apps")).apps.find((a) => a.id === copy.id);
  assert.equal(listing?.manifest.icon, "icon.png");
  assert.equal(listing.manifest.version, version);
  assert.ok(listing.releaseId);
  const icon = await fetch(origin + "/browser-app-assets/" + listing.releaseId + "/icon.png");
  assert.ok(icon.ok);
  assert.equal(Buffer.from(await icon.arrayBuffer()).toString("ascii", 1, 4), "PNG");
  return copy.id;
}

async function open(id, reload) {
  step = "open installed copy";
  const page =
    reload ||
    (await browser.newPage({
      locale: "en-US",
      deviceScaleFactor: 1,
      viewport: { width: 1280, height: 850 },
    }));
  if (!reload) {
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => {
      browserErrors++;
      console.log("Browser error", e.name);
    });
    await page.route("**/*", (route) =>
      route
        .request()
        .url()
        .startsWith(origin + "/")
        ? route.continue()
        : route.abort(),
    );
    await page.goto(origin + "/apps/" + id + "#cove-session=" + encodeURIComponent(session)).catch(() => {
      throw Error("Unable to open isolated workspace");
    });
  } else
    await page.reload().catch(() => {
      throw Error("Unable to reload isolated workspace");
    });
  const nested = page.locator(".browser-app-frame > iframe").first().contentFrame().locator("iframe").first();
  await nested.contentFrame().locator("#save").waitFor({ state: "visible" });
  const frame = await (await nested.elementHandle()).contentFrame();
  return { page, frame };
}
try {
  await launch();
  await launchChrome();
  let id;
  if (process.env.UPGRADE_FROM) {
    step = "install previous package, edit and upgrade in place";
    id = await install(
      process.env.UPGRADE_FROM,
      process.env.PREVIOUS_VERSION || (expanded ? "1.3.0" : "1.2.0"),
    );
    let prev = await open(id);
    let before = await prev.frame.evaluate(async () => {
      edit(() => (state.beforeUpgrade = "preserved"));
      await flush();
      return JSON.stringify(state);
    });
    await prev.page.close();
    await install(archive, process.env.APP_VERSION || (expanded ? "1.4.0" : "1.3.0"), id);
    const migrated = await open(id);
    assert.equal(await migrated.frame.evaluate(() => JSON.stringify(state)), before);
    await migrated.page.close();
    console.log(app, "upgrade preserved original workspace");
  } else id = await install(archive, process.env.APP_VERSION || (expanded ? "1.4.0" : "1.3.0"));
  let { page, frame } = await open(id);
  step = "verify host bridge";
  console.log(
    app,
    await frame.evaluate(() => [
      has("ai.generateLocal"),
      has("chat.addToDraft"),
      has("ui.reviewContext"),
      has("media.export"),
      has("camera.capture"),
    ]),
  );
  const revisionBefore = await frame.evaluate(() => revision);
  await frame.evaluate(async () => {
    edit(() => (state.testProbe = 1));
    await flush();
  });
  assert.equal(await frame.evaluate(() => revision), revisionBefore + 1);
  step = "verify persistence after reload";
  const next = await open(id, page);
  assert.equal(await next.frame.evaluate(() => state.testProbe), 1);
  await next.frame.locator("[data-act=cove]").first().click();
  await next.frame.locator(".dialog").waitFor();
  await next.frame.locator("[data-act=close]").click();
  step = "verify conflicting revisions preserve the newer body";
  const conflict = await next.frame.evaluate(async () => {
    const db = await fetchDoc();
    const replacement = { ...JSON.parse(db.body), testProbe: 2 };
    await host.sql.execute("UPDATE studio SET body=?,revision=revision+1 WHERE id=1 AND revision=?", [
      JSON.stringify(replacement),
      db.revision,
    ]);
    edit(() => (state.testProbe = 3));
    await flush();
    return [blocked, JSON.parse((await fetchDoc()).body).testProbe, state.testProbe];
  });
  assert.deepEqual(conflict, [true, 2, 3]);
  await next.frame.locator("[data-act=reload]").click();
  await next.frame.waitForFunction(() => state.testProbe === 2 && !dirty);
  step = "review dark and narrow theme";
  await next.frame.evaluate(() => {
    document.documentElement.dataset.coveTheme = "dark";
  });
  await page.setViewportSize({ width: 460, height: 800 });
  await delay(350);
  assert(await next.frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert.equal(browserErrors, 0);
  console.log(app, "installed OK");
} catch (e) {
  console.error(step, e.name, e.message.split("\n")[0].replaceAll(/https?:[^ ]+/g, "[redacted]"));
  process.exitCode = 1;
} finally {
  await browser?.close();
  child?.kill("SIGTERM");
  if (child && child.exitCode === null && !child.signalCode)
    await Promise.race([once(child, "exit"), delay(800)]);
  await rm(home, { force: true, recursive: true });
}
