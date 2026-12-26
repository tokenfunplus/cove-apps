import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

import { setTimeout as delay } from "node:timers/promises";
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const {
  positionals: [archive, name],
  values: options,
} = parseArgs({
  allowPositionals: true,
  options: {
    preview: { type: "boolean" },
    screens: { type: "string" },
    "upgrade-from": { type: "string" },
  },
});
if (!archive) throw new Error("Supply an archive or --preview package folder.");
const app = "gather";
if (name && name !== app) throw new Error("Expected Gather.");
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

async function launchPreview() {
  step = "validate folder and launch isolated CLI preview";
  const cli = process.env.COVEAPP || "/Applications/Cove.app/Contents/MacOS/coveapp";
  const data = join(home, "preview");
  const file = join(home, "launch.json");
  const config = {
    stdio: "ignore",
    env: { ...process.env, COVE_DATA_DIR: data },
  };
  execFileSync(cli, ["validate", archive], config);
  child = spawn(cli, ["dev", archive, "--no-open", "--launch-file", file, "--data-dir", data], config);
  for (let i = 0; i < 150 && child.exitCode === null && !existsSync(file); i++) await delay(50);
  if (!existsSync(file)) throw Error("Preview descriptor unavailable");
  const { address, url } = JSON.parse(await readFile(file, "utf8"));
  assert.match(address, /^http:\/\/127\.0\.0\.1:\d+$/);
  if (!url.startsWith(address + "/launch#")) throw Error("Unexpected preview URL");
  origin = address;
  return url;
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
  step = options.preview ? "open CLI preview" : "open installed copy";
  const page =
    reload ||
    (await browser.newPage({
      locale: "en-US",
      deviceScaleFactor: 1,
      viewport: options.preview ? { width: 1500, height: 1060 } : { width: 1280, height: 850 },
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
    await page
      .goto(options.preview ? id : origin + "/apps/" + id + "#cove-session=" + encodeURIComponent(session))
      .catch(() => {
        throw Error("Unable to open isolated workspace");
      });
  } else
    await page.reload().catch(() => {
      throw Error("Unable to reload isolated workspace");
    });
  const nested = options.preview
    ? page.locator("iframe#app")
    : page.locator(".browser-app-frame > iframe").first().contentFrame().locator("iframe").first();
  await nested.contentFrame().locator("#plan").waitFor({ state: "visible" });
  const frame = await (await nested.elementHandle()).contentFrame();
  return { page, frame };
}

try {
  const previewUrl = options.preview && (await launchPreview());
  if (!options.preview) await launch();
  await launchChrome();
  const previous = options["upgrade-from"];
  let target = "",
    snapshot = "";
  if (previous) {
    assert.ok(!options.preview);
    target = await install(previous, "1.0.0");
    const old = await open(target);
    step = "prepare existing copy with a checked in guest and an edited name";
    await old.frame.locator("#plan .seat").first().click();
    await old.frame.locator("#full").fill("Legacy guest");
    await old.frame.locator("#popup [data-do=save]").click();
    await old.frame.locator("#popup .sheet").waitFor({ state: "hidden" });
    await old.frame.locator('[data-do="nav:door"]').click();
    await old.frame.locator('[data-do^="check:"]').first().click();
    await old.frame.locator("h1").filter({ hasText: "1 of 56" }).waitFor();
    snapshot = await old.frame.evaluate(() => JSON.stringify(p));
    await old.page.close();
  }
  const id = previewUrl || (await install(archive, "1.1.0", target));
  let { page, frame: f } = await open(id);
  const click = (key) =>
    f
      .locator('[data-do="' + key + '"]')
      .first()
      .click();
  const status = (msg) => f.locator("#message").filter({ hasText: msg }).waitFor();
  if (target) {
    step = "verify the complete saved event after upgrading the copy";
    assert.equal(await f.evaluate(() => JSON.stringify(p)), snapshot);
    assert.ok(
      await f.evaluate(
        () => p.guests[0].lock && p.guests[0].arrived && p.guests[0].name === "Legacy guest",
      ),
    );
    console.log("Gather upgrade preserved the existing event, assignments, locks and arrivals.");
    await click("events");
    await click("sample");
  }
  step = "validate sample";
  assert.equal(await f.locator("#plan .seat").count(), 68);
  assert.equal(await f.locator("#list .guest").count(), 56);
  assert.equal(await f.locator("input,select,textarea,dialog").count(), 0);
  await click("desk");
  await f.locator(".desk-stats").waitFor();
  const available = await f.evaluate(() =>
    Array.from(document.querySelectorAll("#popup [data-do]")).map((b) => b.dataset.do),
  );
  for (const key of ["waiting", "pending", "info", "briefing", "brief", "ai"])
    assert.ok(available.includes(key), "Missing " + key);
  if (!options.preview) {
    for (const key of ["review", "scan", "ocr"]) assert.ok(available.includes(key), "Missing " + key);
  }
  if (options.screens) {
    await f.locator("#popup .sheet").screenshot({ path: join(options.screens, "Host-desk.png") });
    await click("briefing");
    await f.locator(".brief-totals").waitFor();
    assert.doesNotMatch(await f.locator(".brief-totals").innerText(), /Clara|James|Stone|Alice|Family/);
    await f.locator("#popup .sheet").screenshot({ path: join(options.screens, "Briefing.png") });
  }
  await click("close");
  step = "compare arrangements and commit to local SQL";
  await click("auto");
  await click("mode:1");
  await click("mode:2");
  await click("mode:0");
  await click("save");
  await status("applied");
  await click("undo");
  await status("undone");
  await click("redo");
  await status("restored");
  step = "check in a guest";
  await click("nav:door");
  await f.locator('[data-do^="check:"]').first().click();
  await f.locator("h1").filter({ hasText: "1 of 56" }).waitFor();
  step = "reload and verify persistence";
  if (options.preview) ({ frame: f } = await open(id, page));
  else {
    await page.close();
    ({ page, frame: f } = await open(id));
  }
  await f.locator('.dock [data-do="warnings"]').filter({ hasText: "56 / 68" }).waitFor();
  await click("nav:door");
  await f.locator("h1").filter({ hasText: "1 of 56" }).waitFor();
  step = "new event and CSV review";
  await click("events");
  await click("new");
  await f.locator("#eventname").fill("Garden dinner");
  await click("save");
  await status("Ready to import");
  await click("import");
  await click("example");
  await click("save");
  await click("append");
  await status("3 guests added");
  await click("auto");
  await click("save");
  await status("applied");
  step = "check printable sheets";
  await click("print");
  for (let i = 0; i < 5; i++) {
    await click("printmode:" + i);
    assert.equal(await f.locator("#proof canvas").count(), 1);
  }
  await f.locator('#popup [data-do="close"]').last().click();
  step = "verify WebGL and night tour";
  await click("3d");
  await f.locator("#theatre canvas").waitFor();
  await click("next3");
  await click("sun");
  assert.equal(await f.locator(".tour span").textContent(), "Table 01");
  await click("plan");
  await page.close();
  assert.equal(browserErrors, 0);
  console.log("Gather: " + (options.preview ? "preview" : "installed archive") + " checks passed.");
} catch (error) {
  console.error("Gather check failed during", step, error.name);
  const location = error.stack
    ?.split("\n")
    .filter((s) => s.includes("gather-installed.mjs:"))
    .map((s) => s.match(/mjs:(\d+)/)?.[1]);
  console.error("Test line", location);
  process.exitCode = 1;
} finally {
  await browser?.close();
  child?.kill("SIGTERM");
  if (child && child.exitCode === null && !child.signalCode)
    await Promise.race([once(child, "exit"), delay(800)]);
  await rm(home, { force: true, recursive: true });
}
