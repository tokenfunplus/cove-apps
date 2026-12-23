#!/usr/bin/env node
// Usage: node development/quartet/catalog.cjs OUTPUT_DIR [split second-take lumi marquee]
// Requires Chrome, playwright-core, sharp, and the matching Cove CLI.
"use strict";
const { chromium } = require("playwright-core");
const sharp = require("sharp");
const { readFile, writeFile, mkdir, mkdtemp, rm, readdir, copyFile } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { resolve, join } = require("node:path");
const { spawn, execFileSync } = require("node:child_process");
const { once } = require("node:events");
const { setTimeout: pause } = require("node:timers/promises");
const assert = require("node:assert/strict");
const { specs, composeCover, composePair, gallery } = require("./catalog-layout.cjs");
const version = "1.1.0";
const root = resolve(__dirname, "../..");
const cli = process.env.COVEAPP_CLI || "/Applications/Cove.app/Contents/MacOS/coveapp";
const shot = { animations: "disabled", caret: "hide", timeout: 8000 };
const viewport = { width: 1280, height: 720 };
const fixture = { locale: "en-US", reducedMotion: "reduce", timezoneId: "UTC" };
const required = [3840, 2160];

async function launch(app, dir) {
  const source = join(root, "apps/cove", app, "versions", version, "package");
  const data = join(dir, "data"),
    file = join(dir, "launch.json");
  const child = spawn(cli, ["dev", source, "--no-open", "--launch-file", file, "--data-dir", data], {
    env: { ...process.env, COVE_DATA_DIR: data },
    stdio: "ignore",
  });
  let failure;
  child.on("error", (error) => {
    failure = error;
  });
  async function stop() {
    if (child.exitCode !== null || child.signalCode || !child.pid) return;
    const exited = once(child, "exit");
    child.kill("SIGTERM");
    await Promise.race([exited, pause(3500, null, { ref: false })]);
    if (child.exitCode == null && !child.signalCode) {
      child.kill("SIGKILL");
      await exited;
    }
  }
  try {
    for (let n = 0; n < 150; n++) {
      if (failure || child.exitCode !== null) throw Error("Cove CLI did not start");
      let launch;
      try {
        launch = JSON.parse(await readFile(file, "utf8"));
      } catch {
        await pause(100);
        continue;
      }
      const url = new URL(launch.url);
      assert.equal(url.protocol, "http:");
      assert.equal(url.hostname, "127.0.0.1");
      assert(!url.username && !url.password);
      return { url, source, stop };
    }
    throw Error("Cove CLI did not create a preview");
  } catch (error) {
    await stop();
    throw error;
  }
}

async function stabilize(frame) {
  await frame.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (img) => img.decode()));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await frame.page().waitForTimeout(175);
}

async function surface(page, f, width, height, theme, panel = false) {
  await page.selectOption("#width", panel ? "narrow" : "wide");
  await page.evaluate(
    ([w, h]) => {
      const frame = document.querySelector("#app");
      document.querySelector("main").style.maxWidth = "none";
      const box = document.querySelector("#viewport");
      box.style.width = w + "px";
      box.style.maxWidth = "none";
      Object.assign(frame.style, { width: w + "px", height: h + "px", border: "0", borderRadius: "0" });
      frame.scrollIntoView({ block: "center" });
    },
    [width, height],
  );
  await page.selectOption("#theme", theme);
  await f
    .waitForFunction(
      ([width, height, theme, mode]) =>
        innerWidth === width &&
        innerHeight === height &&
        cove.ui.getContext().surface === mode &&
        document.documentElement.dataset.coveTheme === theme,
      [width, height, theme, panel ? "panel" : "page"],
    )
    .catch(async () => {
      throw Error(
        "Unexpected preview size or theme " +
          JSON.stringify(
            await f.evaluate(() => [
              innerWidth,
              innerHeight,
              cove.ui.getContext().surface,
              document.documentElement.dataset.coveTheme,
            ]),
          ),
      );
    });
  await page.mouse.move(3, 3);
  await stabilize(f);
  assert.equal(
    await f.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
    false,
    "Horizontal clipping",
  );
}

async function screenshot(page, f) {
  await stabilize(f);
  const frame = page.locator("#app");
  const bg = await f.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const png = await frame.screenshot(shot);
  const { width, height } = await sharp(png).metadata();
  assert(width >= 2780 && height >= 2160, "Expected a high-DPI capture");
  // Preserve the app's natural content width. Extend the surrounding paper on tall screens.
  const w = Math.round((2160 * width) / height);
  const left = Math.floor((3840 - w) / 2);
  return sharp(png)
    .resize(w, 2160)
    .extend({ left, right: 3840 - w - left, top: 0, bottom: 0, background: bg })
    .png()
    .toBuffer();
}

async function card(browser, source, item, app) {
  // The CLI has real page and panel surfaces. Its developer shell does not embed Chat cards.
  // Run the packaged inline entry with just the read-only snapshot and two UI capabilities.
  const page = await browser.newPage({
    ...fixture,
    viewport: { width: 624, height: 650 },
    deviceScaleFactor: 3,
  });
  page.setDefaultTimeout(5000);
  try {
    await page.route("**/*", (route) => {
      const u = new URL(route.request().url());
      if (u.origin !== "https://catalog.invalid" || !/^\/[\w.-]+\.(?:css|js|html|png|webp)$/.test(u.pathname))
        return route.abort();
      if (u.pathname === "/cove-sdk.js")
        return route.fulfill({ contentType: "text/javascript", body: "// Inline preview" });
      return route.fulfill({ path: join(source, u.pathname) });
    });
    await page.addInitScript((item) => {
      const ctx = { surface: "inline", width: 624, height: 650, theme: "light", snapshot: { items: [item] } };
      window.cove = {
        ready: Promise.resolve(),
        supports: (method) =>
          [
            "ui.getContext",
            "ui.onContextChange",
            "ui.openPanelWithDraft",
            "ui.openPanel",
            "ui.setInlineHeight",
          ].includes(method),
        ui: { getContext: () => ctx, onContextChange: () => () => {}, setInlineHeight: async () => {} },
      };
      document.addEventListener(
        "DOMContentLoaded",
        () => (document.documentElement.dataset.coveTheme = "light"),
      );
    }, item);
    await page.goto("https://catalog.invalid/inline.html");
    await page.waitForSelector("#trial");
    const toggle = page.locator("#trial #zoom, #trial #flip, #trial #details");
    if (await toggle.count()) await toggle.first().click();
    if (app === "second-take") await page.locator("#trial input[type=range]").press("ArrowRight");
    await page.mouse.move(5, 5);
    await stabilize(page.mainFrame());
    const size = await page.locator("#app").boundingBox();
    assert(size.height > 100 && size.height <= 600, "Unexpected inline height");
    return await page.locator("#app").screenshot(shot);
  } finally {
    await page.close();
  }
}

async function compose(browser, html) {
  const page = await browser.newPage({ ...fixture, viewport, deviceScaleFactor: 3 });
  try {
    await page.setContent(html);
    await stabilize(page.mainFrame());
    const scales = await page.evaluate(() =>
      [...document.images].map((img) => img.naturalWidth / img.clientWidth),
    );
    assert(
      scales.every((v) => v >= 2.995),
      "An artwork crop would enlarge source pixels: " + scales.join(", "),
    );
    return await page.screenshot(shot);
  } finally {
    await page.close();
  }
}

async function selectSnapshot(page, f, app) {
  const results = page.locator("#actionResult");
  await page.click("#runAction");
  await results.locator("input[type=checkbox]").first().waitFor();
  const records = await f.evaluate(() => recent(items));
  assert.equal(
    await results.locator("label").count(),
    records.items.length,
    "Preview and saved selection must agree",
  );
  const i =
    app === "marquee"
      ? Math.max(
          0,
          records.items.findIndex((r) => r.content.includes("projector")),
        )
      : 0;
  await results.locator("input[type=checkbox]").nth(i).check();
  await results.locator("button").click();
  const entry = records.items[i];
  assert(
    (await page.locator("#draft").inputValue()).includes(entry.content),
    "Selection differs from reviewed item",
  );
  return entry;
}

async function capture(browser, app, folder, tmp) {
  const info = specs[app];
  const dev = await launch(app, tmp);
  let page;
  try {
    page = await browser.newPage({
      ...fixture,
      deviceScaleFactor: 4,
      viewport: { width: 1460, height: 1220 },
    });
    page.setDefaultTimeout(6200);
    await page.route("**/*", (r) =>
      new URL(r.request().url()).origin === dev.url.origin ? r.continue() : r.abort(),
    );
    await page.goto(dev.url.href).catch(() => {
      throw Error("Cannot open isolated preview");
    });
    const ref = await page.waitForSelector("#app[src]");
    const f = await ref.contentFrame();
    await f.waitForSelector(info.ready);
    const [w, h] = info.size;
    await surface(page, f, w, h, "light");
    const light = await f.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const first = await screenshot(page, f);
    const cover = await compose(browser, await composeCover(app, f, dev.source));
    await surface(page, f, 1280, 720, "dark");
    assert.notEqual(
      await f.evaluate(() => getComputedStyle(document.body).backgroundColor),
      light,
      "Dark theme not applied",
    );
    await story(f, app);
    await page.mouse.move(3, 3);
    const second = await screenshot(page, f);
    const panelWidth = app === "second-take" ? 472 : 390;
    await surface(page, f, panelWidth, Math.floor((panelWidth * 622) / 390), "light", true);
    await panelView(f, app);
    await stabilize(f);
    const panel = await page.locator("#app").screenshot(shot);
    const selected = await selectSnapshot(page, f, app);
    const inline = await card(browser, dev.source, selected, app);
    const panelCard = await compose(browser, composePair(app, panel, inline));
    const records = [];
    const data = [
      ["cover", cover],
      ["page", first],
      ["detail", second],
      ["chat", panelCard],
    ];
    for (const [key, capture] of data) {
      const filename = key + ".webp";
      const bytes = await sharp(capture).webp({ lossless: true, effort: 3 }).toBuffer();
      const { width, height } = await sharp(bytes).metadata();
      assert.deepEqual([width, height], required);
      const [caption, alt] = info[key];
      await writeFile(join(tmp, filename), bytes);
      records.push({
        file: filename,
        caption,
        alt,
        width,
        height,
        bytes: bytes.length,
        source:
          key === "cover"
            ? "Composed cover artwork"
            : key === "chat"
              ? "Cove CLI panel and packaged card in a simulated read-only Chat context"
              : "Cove CLI page preview",
        theme: key === "detail" ? "dark" : "light",
      });
    }
    await mkdir(folder, { recursive: true });
    for (const r of records) await copyFile(join(tmp, r.file), join(folder, r.file));
    await writeFile(
      join(folder, "metadata.json"),
      JSON.stringify({ app, name: info.name, version, images: records }, null, 2) + "\n",
    );
    console.log(
      info.name +
        " · 4 × 3840 × 2160 · " +
        (records.reduce((sum, r) => sum + r.bytes, 0) / 1e6).toFixed(2) +
        " MB",
    );
  } finally {
    await page?.close().catch(() => {});
    await dev.stop();
  }
}

async function story(f, app) {
  const save = async () => {
    await f.click("[data-save]");
    await f.waitForSelector("#sheet", { state: "hidden" });
  };
  const field = (name, value) => f.fill('[name="' + name + '"]', value);
  if (app === "split") {
    await f.click("#create");
    await field("title", "Saturday lunch");
    await field("people", "Mia, Flynn, Nora");
    await save();
    await f.click("#details");
    await field("title", "The Green Room");
    await save();
    await f.click("#scan");
    await field(
      "raw",
      "Mushroom pizza 24.00\nGreen salad 12.00\nIced coffee 9.00\nTax 3.60\nTip 5.40\nTotal: 54.00",
    );
    await save();
    await f.click('[data-i="1"][data-j="0"]');
    await f.click('[data-i="2"][data-j="2"]');
    await f.click("#save");
    await f.waitForSelector("#status", { state: "visible" });
    await f.waitForSelector("#status", { state: "hidden", timeout: 8000 });
    await f.click('[data-person="1"]');
    await f.waitForSelector(".miniSlip");
  } else if (app === "second-take") {
    await f.click("#newProject");
    await field("project", "The coastal trail");
    await field("target", "20");
    await field("script", "Lead with the change.");
    await save();
    const take = async (seconds, words) => {
      await f.click("#manual");
      await field("duration", seconds);
      await field("words", words);
      await save();
      await f.waitForSelector("#analysis");
    };
    await take(
      "26",
      "Um, when we opened, our maps were all behind the counter. So, you know, we moved the maps to the front window and more people began to explore the coast on foot. I’m Tess, and I run the visitor center.",
    );
    await take(
      "18",
      "Twice as many visitors walked the coast this spring. We made one change. We moved the trail maps from behind the counter to the front window. I’m Tess, and I run the visitor center.",
    );
    await f.locator("#compare").selectOption({ index: 1 }, { force: true });
    await f.waitForSelector("#includeOther");
    await f.locator("#analysis").evaluate((el) => el.scrollIntoView({ block: "center" }));
  } else if (app === "lumi") {
    await f.click("#forward");
    await f.click("#note");
    await field("note", "A rhythm can be a signature. Look up the light on our next walk.");
    await save();
    await alignReading(f, 3);
  } else if (app === "marquee") {
    await f.locator(".film").filter({ hasText: "Low Tide" }).first().click();
    await f.click("#log");
    await field(
      "note",
      "After the last wave, only the sound of the projector. We stayed until the lights came on.",
    );
    await f.click("[data-save]");
    await f.waitForSelector("dialog .stub");
  }
}

async function alignReading(f, index) {
  // End the viewport between paragraphs so the fixed reading tools never bisect a line.
  await f.locator('[data-line="' + index + '"]').evaluate((el) => {
    const footer = document.querySelector("footer");
    scrollBy(0, el.getBoundingClientRect().bottom - footer.getBoundingClientRect().top + 8);
  });
}

async function panelView(f, app) {
  if (await f.locator("dialog[open]").count()) await f.click("#dismiss");
  if (app === "second-take" || app === "split") await f.evaluate(() => window.scrollTo(0, 0));
  if (app === "lumi") await alignReading(f, 1);
}

async function run() {
  const [out, ...selection] = process.argv.slice(2);
  assert(
    out && selection.every((app) => Object.hasOwn(specs, app)),
    "Expected OUTPUT_DIR followed by optional app IDs",
  );
  const output = resolve(out);
  assert(
    execFileSync(cli, ["--version"], { encoding: "utf8" }).includes("0.1.0-beta.28"),
    "Requires Cove beta.28",
  );
  await mkdir(output, { recursive: true });
  // Keep Chrome's native DPR in sync with the cross-origin app iframe.
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking", "--mute-audio", "--force-device-scale-factor=4"],
  });
  try {
    for (const app of selection.length ? selection : Object.keys(specs)) {
      console.log("Capturing " + app);
      const tmp = await mkdtemp(join(tmpdir(), "quartet-preview-"));
      try {
        await capture(browser, app, join(output, app), tmp);
      } finally {
        await rm(tmp, { recursive: true, force: true });
      }
    }
  } finally {
    await browser.close();
  }
  const names = await readdir(output),
    entries = [];
  for (const app of Object.keys(specs))
    if (names.includes(app)) {
      const record = JSON.parse(await readFile(join(output, app, "metadata.json"), "utf8"));
      assert(record.app === app && record.version === version);
      entries.push(record);
    }
  await writeFile(join(output, "index.html"), gallery(entries));
}

run().catch((error) => {
  console.error(
    error.message
      .split("\n")
      .slice(0, 6)
      .join("\n")
      .replace(/https?:\/\/\S+/g, "[private preview]"),
  );
  process.exitCode = 1;
});
