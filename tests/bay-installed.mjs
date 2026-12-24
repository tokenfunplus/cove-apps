import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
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
    addon: { type: "string" },
    "upgrade-from": { type: "string" },
  },
});
if (!archive) throw new Error("Supply an archive or --preview package folder.");
const app = "bay";
if (name && name !== app) throw new Error("Expected Bay.");
const previous = options["upgrade-from"];
if (previous && (options.preview || options.addon))
  throw new Error("Use --upgrade-from with two archives in a separate run.");
const addon =
  options.addon && (await import(pathToFileURL(options.addon))).default;
if (!previous && !addon) throw new Error("Supply --addon path/to/module.mjs.");
const service =
  process.env.COVE_LOCAL_SERVICE ||
  "/Applications/Cove.app/Contents/Resources/cove-local-service";
const home = await mkdtemp(join(tmpdir(), "cove-installed-"));
let child, browser, origin, session, csrf;
let step = "start isolated Cove service";
let browserErrors = 0,
  currentWorkspace;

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
  const cli =
    process.env.COVEAPP || "/Applications/Cove.app/Contents/MacOS/coveapp";
  const data = join(home, "preview");
  const file = join(home, "launch.json");
  const config = {
    stdio: "ignore",
    env: { ...process.env, COVE_DATA_DIR: data },
  };
  execFileSync(cli, ["validate", archive], config);
  child = spawn(
    cli,
    ["dev", archive, "--no-open", "--launch-file", file, "--data-dir", data],
    config,
  );
  for (let i = 0; i < 150 && child.exitCode === null && !existsSync(file); i++)
    await delay(50);
  if (!existsSync(file)) throw Error("Preview descriptor unavailable");
  const { address, url } = JSON.parse(await readFile(file, "utf8"));
  assert.match(address, /^http:\/\/127\.0\.0\.1:\d+$/);
  if (!url.startsWith(address + "/launch#"))
    throw Error("Unexpected preview URL");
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
  const response = await fetch(
    origin + "/launch?token=" + encodeURIComponent(launch.launch_token),
    { redirect: "manual" },
  );
  session = new URLSearchParams(
    response.headers.get("location").split("#")[1],
  ).get("cove-session");
  assert.ok(session);
  csrf = (await api("session")).csrf_token;
  assert.equal((await api("browser-apps")).apps.length, 0);
}

async function launchChrome() {
  step = "launch muted Chrome";
  browser = await chromium.launch({
    channel: "chrome",
    args: [
      "--force-device-scale-factor=" + (options.preview ? 3 : 1),
      "--window-size=1700,1250",
      "--mute-audio",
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
  const listing = (await api("browser-apps")).apps.find(
    (a) => a.id === copy.id,
  );
  assert.equal(listing?.manifest.icon, "icon.png");
  assert.equal(listing.manifest.version, version);
  assert.ok(listing.releaseId);
  const icon = await fetch(
    origin + "/browser-app-assets/" + listing.releaseId + "/icon.png",
  );
  assert.ok(icon.ok);
  assert.equal(
    Buffer.from(await icon.arrayBuffer()).toString("ascii", 1, 4),
    "PNG",
  );
  return copy.id;
}

async function open(id, reload) {
  step = options.preview ? "open CLI preview" : "open installed copy";
  const page =
    reload ||
    (await browser.newPage({
      locale: "en-US",
      deviceScaleFactor: options.preview ? 3 : 1,
      viewport: options.preview
        ? { width: 1500, height: 1060 }
        : { width: 1280, height: 850 },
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
      .goto(
        options.preview
          ? id
          : origin +
              "/apps/" +
              id +
              "#cove-session=" +
              encodeURIComponent(session),
      )
      .catch(() => {
        throw Error("Unable to open isolated workspace");
      });
  } else
    await page.reload().catch(() => {
      throw Error("Unable to reload isolated workspace");
    });
  const nested = options.preview
    ? page.locator("iframe#app")
    : page
        .locator(".browser-app-frame > iframe")
        .first()
        .contentFrame()
        .locator("iframe")
        .first();
  await nested
    .contentFrame()
    .locator("#app > :first-child")
    .waitFor({ state: "visible" });
  const frame = await (await nested.elementHandle()).contentFrame();
  return { page, frame };
}

async function workspace(id, prefix = "") {
  let { page, frame: f } = await open(id);
  async function checkLayout(label) {
    const [full, viewport, dialog] = await f.evaluate(() => {
      const d = document.querySelector("dialog[open]");
      return [
        document.documentElement.scrollWidth,
        innerWidth,
        d ? d.scrollWidth - d.clientWidth : 0,
      ];
    });
    assert.ok(
      full <= viewport + 1 && dialog <= 1,
      label + " overflow " + [full, viewport, dialog].join("/"),
    );
  }
  return (currentWorkspace = {
    app,
    get page() {
      return page;
    },
    get f() {
      return f;
    },
    click: async (s) => {
      step = s;
      await f.locator(s).first().click();
    },
    fill: async (s, v) => {
      step = s;
      await f.locator(s).fill(v);
    },
    shot: async (label) => {
      await page.mouse.move(1, 1);
      await page.waitForTimeout(350);
      await checkLayout(label);
      await (
        await f.frameElement()
      ).screenshot({ path: app + "-" + prefix + label + ".png" });
    },
    rerun: async () => {
      if (!options.preview) await page.close();
      ({ page, frame: f } = await open(id, options.preview ? page : null));
      return f;
    },
    resize: async (width) => {
      step = "resize " + width;
      if (options.preview) {
        const panel = width <= 480;
        await page.selectOption("#width", panel ? "narrow" : "wide");
        await page.locator("iframe#app").evaluate((el, w) => {
          document.querySelector("main").style.maxWidth = "none";
          Object.assign(document.querySelector("#viewport").style, {
            width: w + "px",
            maxWidth: "none",
          });
          el.style.borderRadius = "0";
          el.style.boxSizing = "content-box";
          el.style.width = w + "px";
          el.style.height = w <= 480 ? "810px" : "720px";
          el.style.border = "0";
        }, width);
        await f.waitForFunction(
          ({ width, surface }) =>
            innerWidth === width && cove.ui.getContext().surface === surface,
          { width, surface: panel ? "panel" : "page" },
        );
      } else await page.setViewportSize({ width, height: 844 });
      await f.waitForFunction((w) => Math.abs(innerWidth - w) <= 90, width);
      await f.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      await page.waitForTimeout(250);
      await checkLayout(step);
    },
    theme: async (value) => {
      step = "switch theme to " + value;
      if (options.preview) await page.selectOption("#theme", value);
      else
        await page.evaluate((v) => {
          document.documentElement.dataset.theme = v;
        }, value);
      await f.waitForFunction(
        (v) => document.documentElement.dataset.coveTheme === v,
        value,
      );
    },
  });
}

async function revokeExport(id) {
  step = "revoke files.save in isolated installed settings";
  const path = "browser-apps/instances/" + id;
  const cfg = await api(path);
  assert.ok(cfg.grants.includes("files.save"));
  const result = await api(path, {
    revision: cfg.revision,
    name: cfg.name,
    enabled: true,
    grants: cfg.grants.filter((grant) => grant !== "files.save"),
    cloud: false,
  });
  assert.ok(!result.grants.includes("files.save"));
  const w = await workspace(id);
  await addon(w, { ...options, denied: true });
  await w.page.close();
}
try {
  const previewUrl = options.preview && (await launchPreview());
  if (!options.preview) await launch();
  await launchChrome();
  if (previous) {
    const { upgrade } = await import("./bay-upgrade.mjs");
    await upgrade({ app, previous, archive, install, workspace });
  } else {
    const id = previewUrl || (await install(archive, "1.5.0"));
    const w = await workspace(id, options.preview ? "preview-" : "");
    await addon(w, options);
    await w.page.close();
    if (!options.preview) await revokeExport(id);
  }
  assert.equal(browserErrors, 0);
  console.log(app, "passed");
} catch (error) {
  console.log(
    "Failed",
    step,
    error.name,
    error.message
      .split("\n")[0]
      .replace(/https?:\/\/\S+/g, "[private URL]")
      .slice(0, 120),
  );
  const at = error.stack
    ?.split("\n")
    .filter((r) =>
      /bay-(?:installed|flows|upgrade|studio|samples|tour|film)\.mjs:\d+/.test(
        r,
      ),
    );
  if (at?.length)
    console.log("Failed in", at.map((r) => r.split("/").at(-1)).join(", "));
  if (currentWorkspace && !currentWorkspace.page.isClosed()) {
    const frame = await currentWorkspace.f.frameElement().catch(() => null);
    if (frame)
      await frame
        .screenshot({ path: app + "-failure.png", timeout: 1500 })
        .catch(() => {});
  }
  process.exitCode = 1;
} finally {
  await browser?.close();
  child?.kill("SIGTERM");
  if (child && child.exitCode === null && !child.signalCode)
    await Promise.race([
      once(child, "exit"),
      new Promise((r) => setTimeout(r, 800)),
    ]);
  await rm(home, { force: true, recursive: true });
}
