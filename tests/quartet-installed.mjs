// Run from a scratch directory. PNG evidence is written to the working directory.
// node quartet-installed.mjs <package-dir> <app-name> --preview
// node quartet-installed.mjs <app-name>.coveapp --upgrade <previous.coveapp> --addon quartet-flows.mjs
// Both modes use disposable data and Chrome. Preview Chat is simulated.
const legacyCases = {
  async lumi({ f, click, fill, shot, rerun, page }) {
    await click("#add");
    await fill("[name=title]", "Testing a bookmark");
    await fill("[name=text]", "First line\nSecond line\nThird line");
    await click("[data-save]");
    await f.locator("dialog").waitFor({ state: "hidden" });
    await click("#forward");
    await f.waitForTimeout(450);
    await click("#note");
    await fill("[name=note]", "Keep this note");
    await click("[data-save]");
    await f.locator("em").waitFor();
    await click("#settings");
    const picker = f.locator("[name=theme] + .choiceButton");
    if (await picker.count()) {
      await picker.press("Enter");
      await f.locator("[role=option]").filter({ hasText: "Night" }).click();
    } else await f.selectOption("[name=theme]", "Night");
    await click("[data-save]");
    await f.locator("dialog").waitFor({ state: "hidden" });
    const next = await rerun();
    assert.equal(await next.locator("h1").innerText(), "Testing a bookmark");
    assert.equal(await next.locator("em").innerText(), "Keep this note");
    assert.equal(await next.locator("#count").innerText(), "2 / 3");
    assert.equal(
      await next.locator("body").getAttribute("data-theme"),
      "Night",
    );
  },
  async "second-take"({ f, click, fill, shot, rerun }) {
    await click("#timer");
    await f.waitForTimeout(1250);
    await click("#stop");
    await fill("[name=words]", "Um, welcome to our rehearsal.");
    await click("[data-save]");
    await f.locator("#analysis").waitFor();
    await click("#manual");
    await fill("[name=duration]", "15");
    await fill("[name=words]", "Welcome to the rehearsal.");
    await click("[data-save]");
    await f.locator(".pair>div").nth(1).waitFor();
    await shot("review");
    const next = await rerun();
    assert.equal(await next.locator(".pair>div").count(), 2);
  },
  async marquee({ f, click, fill, shot, rerun }, old = false) {
    await click("#pick");
    await fill("[name=time]", "90");
    await click("[data-save]");
    if (!old) {
      await f.locator(".candidate").nth(2).waitFor();
      assert.equal(await f.locator(".candidate").count(), 3);
      await shot("candidates");
      await click("#duo");
      await click(".candidate");
      assert.equal(await f.locator(".candidate").count(), 2);
      const winner = await f.locator(".candidate b").last().innerText();
      await click(".candidate");
      assert.equal(await f.locator(".detail h2").innerText(), winner);
    }
    await f.locator(".detail").waitFor();
    await click("#dismiss");
    await click("#add");
    await fill("[name=title]", "Sunrise");
    await fill("[name=minutes]", "85");
    await click("[data-save]");
    await f.locator(".film").filter({ hasText: "Sunrise" }).click();
    await click("#log");
    await fill("[name=note]", "Quiet sea");
    await click("[data-save]");
    await f.locator("dialog .stub").waitFor();
    await shot("ticket");
    const next = await rerun();
    await next.locator("[data-tab=Tickets]").click();
    assert.match(await next.locator(".stub").innerText(), /Quiet sea/);
  },
  async split({ f, click, fill, shot, rerun }) {
    await click("#create");
    await fill("[name=title]", "Road trip");
    await fill("[name=people]", "A,B,C");
    await click("[data-save]");
    await click("#scan");
    await fill("[name=raw]", "Drinks 10.00\nTax 0.50\nTip 0.50\nTotal 11.01");
    await click("[data-save]");
    assert.match(await f.innerText("[role=alert]"), /differ/);
    await fill("[name=raw]", "Drinks 10.00\nTax 0.50\nTip 0.50\nTotal 11.00");
    await click("[data-save]");
    await click("[data-j='2']");
    assert.match(await f.innerText(".moves"), /5.50/);
    await click("#save");
    await f.waitForSelector("#status:not([hidden])");
    const next = await rerun();
    assert.match(await next.innerText(".big"), /11.00/);
    assert.match(await next.innerText(".moves"), /5.50/);
  },
};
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
    upgrade: { type: "string" },
    addon: { type: "string" },
    "only-addon": { type: "boolean" },
  },
});
if (!archive)
  throw new Error(
    "Supply an archive or --preview package folder and app name.",
  );
if (options.preview && options.upgrade)
  throw new Error("Specify upgrade checks with an archive.");
const app = name || archive.split("/").at(-1).replace(".coveapp", "");
if (!Object.hasOwn(legacyCases, app)) throw new Error("Unknown app name.");
const addon =
  options.addon && (await import(pathToFileURL(options.addon))).default;
if (options["only-addon"] && !addon)
  throw new Error("Supply --addon path/to/module.mjs.");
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
    args: ["--mute-audio", "--disable-background-networking"],
  });
}

async function install(path, version, target = "") {
  step = (target ? "upgrade to " : "install ") + version;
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
  return copy.id;
}

async function open(id, reload) {
  step = options.preview ? "open CLI preview" : "open installed copy";
  const page =
    reload ||
    (await browser.newPage({
      locale: "en-US",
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
          el.style.boxSizing = "content-box";
          el.style.width = w + "px";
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

// Work only with our own fixtures. The query checks data continuity without
// inferring it from a successful install or a nonempty app screen.
const records = (f) =>
  f.evaluate(async () => {
    const rows = await host.sql.query(
      "SELECT id,title,body FROM entries WHERE id<>? ORDER BY id",
      ["prefs"],
    );
    return rows.map((row) => ({ ...row, body: JSON.parse(row.body) }));
  });

// The old comparison default may only be used to seed 1.0.0 upgrade tests.
const currentCases = {
  ...legacyCases,
  async "second-take"(w) {
    await w.click("#timer");
    await w.f.waitForTimeout(1250);
    await w.click("#stop");
    await w.click("[data-save]");
    await w.f.locator("#analysis").waitFor();
    assert.doesNotMatch(await w.f.innerText("#analysis"), /units \/ min/);
    await w.click("#manual");
    await w.fill("[name=duration]", "15");
    await w.fill("[name=words]", "Welcome to the rehearsal.");
    await w.click("[data-save]");
    await w.f.locator("#compare + .choiceButton").waitFor();
    assert.equal(await w.f.locator(".pair > div").count(), 1);
    const picker = w.f.locator("#compare + .choiceButton");
    await picker.press("ArrowDown");
    await picker.press("Enter");
    await w.f.locator(".pair > div").nth(1).waitFor();
    assert.equal(await w.f.locator("#includeOther").isChecked(), false);
    await w.shot("review");
    const next = await w.rerun();
    assert.equal(await next.locator(".pair > div").count(), 1);
    assert.match(await next.innerText("#analysis"), /Welcome to the rehearsal/);
  },
};

async function upgradeArchive(archive, legacy) {
  const id = await install(legacy, "1.0.0");
  const w = await workspace(id, "legacy-");
  await legacyCases[app](w, true);
  const before = await records(w.f);
  assert.ok(before.length, "No previous records");
  await w.page.close();
  await install(archive, "1.1.0", id);
  const current = await workspace(id, "upgraded-");
  step = "check legacy records after upgrade";
  assert.deepEqual(await records(current.f), before);
  await current.shot("home");
  await current.page.close();
  console.log(
    app,
    "same-copy 1.0.0 to 1.1.0 upgrade retained",
    before.length,
    "records",
  );
}

async function exportAccess(w, enabled) {
  const [menu, button] = {
    split: ["#more", "#export"],
    lumi: ["#options", "#export"],
    marquee: ["#export", "#listFile"],
    "second-take": [null, "#download"],
  }[app];
  const before = await records(w.f);
  if (menu) await w.click(menu);
  const launcher = w.f.locator(button);
  step = enabled ? "cancel host export" : "check denied access";
  if (enabled) {
    await launcher.click();
    const approval = w.page
      .getByRole("button", { name: "Cancel", exact: true })
      .last();
    await approval.click();
    await approval.waitFor({ state: "hidden" });
  } else if ((await launcher.isVisible()) && (await launcher.isEnabled())) {
    await launcher.click();
    await w.f
      .locator("#status:not([hidden]), [role=alert]")
      .filter({
        hasText:
          /access|denied|permission|enable|not allowed|granted|unavailable|App settings/i,
      })
      .first()
      .waitFor();
  } else {
    // Export can be hidden if the SDK marks it unavailable. Require the core
    // editor to remain usable in the absence of file access.
    if (menu) await w.click("#dismiss");
    await cancelEdit(w);
  }
  assert.deepEqual(await records(w.f), before);
  console.log(
    app,
    enabled ? "cancelled host export" : "revoked files.save",
    "preserved data",
  );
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
  await exportAccess(w, false);
  await w.page.close();
}

async function cancelEdit(w) {
  const [trigger, field] = {
    split: ["#create", "[name=title]"],
    marquee: ["#add", "[name=title]"],
    lumi: ["#add", "[name=title]"],
    "second-take": ["#script", "[name=script]"],
  }[app];
  const before = await records(w.f);
  await w.click(trigger);
  const value = "Cancelled on a narrow screen";
  await w.fill(field, value);
  await w.resize(320);
  await w.theme("dark");
  assert.equal(await w.f.locator(field).inputValue(), value);
  await w.shot("narrow-dark");
  await w.resize(480);
  await w.theme("light");
  assert.equal(await w.f.locator(field).inputValue(), value);
  await w.f.locator("#dismiss").press("Enter");
  await w.f.locator("dialog").waitFor({ state: "hidden" });
  await w.resize(1280);
  assert.deepEqual(await records(w.f), before);
  console.log(app, "320–480 px, live themes and cancellation preserved work");
}

try {
  const previewUrl = options.preview && (await launchPreview());
  if (!options.preview) await launch();
  await launchChrome();
  if (options.upgrade) await upgradeArchive(archive, options.upgrade);
  const id = previewUrl || (await install(archive, "1.1.0"));
  const w = await workspace(id, options.preview ? "preview-" : "");
  await w.shot("home");
  if (!options["only-addon"]) {
    await cancelEdit(w);
    await w.rerun();
    if (app === "split") {
      await w.click("#scan");
      await w.f.locator("[name=people]").waitFor();
      assert.equal(await w.f.locator("[name=raw]").count(), 0);
      await w.click("#dismiss");
    }
    await currentCases[app](w);
    const selected = await w.f.evaluate(() => recent(items));
    assert.ok(
      selected.items?.length > 0,
      "Cove context action returns saved items",
    );
    assert.ok(Buffer.byteLength(JSON.stringify(selected)) < 65536);
    await w.resize(390);
    await w.shot("mobile");
    await w.resize(1280);
    await w.rerun();
    if (options.preview) {
      step = "validate saved.review and simulated draft";
      await w.page.locator("#runAction").click();
      await w.page.locator("#actionResult input").first().check();
      assert.equal(await w.page.inputValue("#draft"), "");
      await w.page.locator("#actionResult button").click();
      assert.ok(
        (await w.page.inputValue("#draft")).includes(selected.items[0].content),
      );
      console.log(
        app,
        "same-tab preview reload and simulated Chat draft passed",
      );
    } else await exportAccess(w, true);
    await w.rerun();
  }
  if (addon) {
    step = "run app-specific regression";
    await addon(w);
  }
  await w.page.close();
  if (!options.preview && !options["only-addon"]) await revokeExport(id);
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
    .filter((r) => /quartet-(?:installed|flows)\.mjs:\d+/.test(r));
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
