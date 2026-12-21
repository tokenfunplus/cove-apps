// Install an archive in an isolated Cove service, share a reviewed selection and reopen it.
// COVE_LOCAL_SERVICE=... node tests/forma-id-installed.mjs path/to/app.coveapp
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { chromium } from "playwright-core";

// COVE_SHOTS optionally captures the installed surfaces at 3x.
// NO_GRANTS=1 checks local workflows with all grants declined.
const [archive] = process.argv.slice(2);
const service =
  process.env.COVE_LOCAL_SERVICE || "/Applications/Cove.app/Contents/Resources/cove-local-service";
const shots = process.env.COVE_SHOTS;
const denied = process.env.NO_GRANTS === "1";
const home = await mkdtemp(join(tmpdir(), "forma-id-check-"));
const requests = [],
  errors = [];
let csrf, info, page, browser, child, url, session, slug, model, replies, workspace;
const step = (label) => console.log((slug || "Cove") + " / " + label);
const fixture = createServer(async (req, res) => {
  if (req.method === "GET") {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ data: [{ id: model }] }));
    return;
  }
  let body = "";
  for await (const chunk of req) body += chunk;
  requests.push(JSON.parse(body));
  const content = replies[body.includes(replies[2]) ? 3 : 1];
  res.writeHead(200, { "Content-Type": "text/event-stream" });
  res.end("data: " + JSON.stringify({ choices: [{ delta: { content } }] }) + "\n\ndata: [DONE]\n\n");
});
async function api(path, method = "GET", data) {
  const form = data instanceof FormData;
  const headers = { Origin: url, "X-Cove-Session-Token": session };
  if (csrf) headers["X-Cove-CSRF-Token"] = csrf;
  if (!form) headers["Content-Type"] = "application/json";
  const res = await fetch(url + "/api/" + path, {
    redirect: "error",
    method,
    headers,
    body: form ? data : JSON.stringify(data),
  });
  assert.ok(res.ok, path + " failed with status " + res.status);
  if (res.status !== 204) return res.json();
}
async function install(source, target = "") {
  const form = new FormData();
  form.set("archive", new Blob([await readFile(source)]), "example.coveapp");
  const preview = await api("browser-apps/import", "POST", form);
  info = preview.manifest;
  slug = info.app;
  const grants = denied ? [] : info.capabilities;
  const app = await api("browser-apps/install", "POST", {
    preview: preview.id,
    target,
    name: info.name,
    grants,
  });
  assert.deepEqual(app.grants?.slice().sort() || [], grants.slice().sort());
  if (target) assert.equal(app.id, target);
  step(
    "installed " + info.version + (target ? " over previous copy" : "") + (denied ? " without access" : ""),
  );
  return app.id;
}
async function open(path) {
  page = await browser.newPage({
    viewport: path.startsWith("/apps/") ? { width: 1480, height: 854 } : { width: 1440, height: 810 },
    locale: "en-US",
    deviceScaleFactor: shots ? 3 : 1,
    colorScheme: "light",
  });
  page.setDefaultTimeout(12500);
  page.on("pageerror", (err) => errors.push(err.name));
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(url + "/")
      ? r.continue()
      : r.abort(),
  );
  await page.goto(url + path + "#cove-session=" + encodeURIComponent(session));
}
async function view(surface, ready) {
  const parent = {
    page: ".browser-app-frame",
    panel: ".app-side-panel .browser-app-frame",
    inline: ".browser-app-frame-inline",
  }[surface];
  const outer = page.locator(parent + ">iframe").first();
  const nested = outer.contentFrame().locator("iframe").first();
  const frame = await (await nested.elementHandle()).contentFrame();
  await frame.waitForFunction((s) => window.cove?.ui.getContext().surface === s, surface);
  await frame
    .locator(ready || "#language")
    .first()
    .waitFor({ state: "attached" });
  await page.waitForTimeout(450);
  await fit(frame);
  return frame;
}
async function fit(frame) {
  const [w, h, total] = await frame.evaluate(() => [
    innerWidth,
    innerHeight,
    document.documentElement.scrollWidth,
  ]);
  assert.ok(total <= w + 1, "Content is wider than the frame at " + w + " x " + h + " (" + total + ")");
  return w;
}
async function theme(frame, colorScheme) {
  await page.emulateMedia({ colorScheme });
  await frame.locator("html[data-cove-theme=" + colorScheme + "]").waitFor();
  await fit(frame);
}
async function photograph(name, frame) {
  if (!shots) return;
  await mkdir(shots, { recursive: true });
  await frame.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (i) => i.decode().catch(() => {})));
  });
  await page.waitForTimeout(430);
  const target = name.startsWith("page-") ? page.locator(".browser-app-frame>iframe").first() : page;
  const opts = { path: join(shots, name + ".png"), scale: "device" };

  if (name.startsWith("page-")) {
    const rect = await target.boundingBox();

    opts.clip = {
      x: Math.round(rect.x + (rect.width - 1408) / 2),
      y: Math.round(rect.y + (rect.height - 792) / 2),
      width: 1408,
      height: 792,
    };
    await page.screenshot(opts);
  } else {
    if (name === "card") {
      const box = await page.locator(".browser-app-frame-inline>iframe").first().boundingBox();
      opts.clip = {
        x: Math.round(box.x + box.width / 2 - 480),
        y: Math.max(0, Math.round(box.y + box.height - 464)),
        width: 960,
        height: 540,
      };
    }
    await target.screenshot(opts);
  }
  step("captured " + name);
}
async function toggle(frame) {
  const lang = () => frame.evaluate(() => document.documentElement.lang);
  assert.match(await lang(), /^en/);
  await frame.click("#language");
  await frame.waitForFunction(() => document.documentElement.lang.startsWith("zh"));
  await fit(frame);
  await theme(frame, "dark");
  await frame.click("#language");
  await frame.waitForFunction(() => document.documentElement.lang.startsWith("en"));
  await fit(frame);
  await theme(frame, "light");
}
async function full(f) {
  step("first use, language, themes and recovery");

  step("page " + (await fit(f)));
  await photograph("page-start", f);
  await toggle(f);
  step("sample switcher, compare, focus and file size limits");
  await f.press("#portraits button:first-child", "ArrowRight");
  await f.waitForSelector("#portraits button:nth-child(2)[aria-pressed=true]");
  assert.equal(await f.evaluate(() => document.activeElement.dataset.src), "leo.webp");
  await f.click("#portraits button:first-child");
  await f.waitForSelector("#portraits button:first-child[aria-pressed=true]");
  await f.click("#white");
  await f.click("#compare");
  assert.equal(await f.evaluate(() => document.activeElement.id), "split");
  await f.press("#split", "ArrowRight");
  assert.equal(await f.inputValue("#split"), "51");
  await f.press("#split", "Escape");
  assert.equal(await f.getAttribute("#compare", "aria-pressed"), "false");
  await f.click("#compare");
  await photograph("page-compare", f);
  await f.click("#compare");
  await f.click("#export");
  await f.selectOption("#fileLimit", "50");
  const compressed = await f.locator("#finished").evaluate(async (img) => {
    await img.decode();
    return [img.naturalWidth, img.naturalHeight, atob(img.src.split(",")[1]).length];
  });
  assert.deepEqual(compressed.slice(0, 2), [413, 531]);
  assert.ok(compressed[2] > 1000 && compressed[2] <= 50000);
  await f.click("#done");
  await f.click("#export");
  assert.equal(await f.inputValue("#fileLimit"), "50");
  await f.click("#done");
  await f.click("#format");
  await f.click('#filters [data-type="visa"]');
  await f.fill("#search", "Japan");
  await f.press("#search", "Enter");
  assert.match(await f.innerText("#name"), /Japan visa/);
  await f.click("#quick-standard");
  await f.click("#sheet");
  const choose = async (input) => {
    const picker = page.waitForEvent("filechooser");
    await f.click("#import");
    await (await picker).setFiles(input);
  };
  const png = await f.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 800;
    const g = c.getContext("2d");
    g.fillStyle = "#91b8ec";
    g.fillRect(0, 0, 640, 800);
    return c.toDataURL().split(",")[1];
  });
  await choose({ name: "empty.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await f.locator("#clear").waitFor();
  assert.equal(await f.getAttribute("#orig", "aria-pressed"), "true");
  await f.click("#check");
  await f.locator("#chooseAnother").waitFor();
  const another = page.waitForEvent("filechooser");
  await f.click("#chooseAnother");
  await (await another).setFiles([]);
  await f.click("#clear");
  await f.locator("#sample").waitFor();
  await f.click("#white");
  await f.click("#sheet");
  await choose("apps/cove/forma-id/versions/1.4.0/package/sample.webp");
  await f.locator("#clear").waitFor();
  assert.equal(await f.getAttribute("#white", "aria-pressed"), "true");
  assert.equal(await f.getAttribute("#sheet", "aria-pressed"), "true");
  await f.click("#single");
  await f.click("#white");
  await f.click("#more");
  const zoom = await f.inputValue("#zoom");
  await f.click("#quick-standard");
  assert.equal(await f.inputValue("#zoom"), zoom);
  await f.click("#quick-us");
  await f.click("#check");
  assert.ok(await f.isVisible("#keepOriginal"));
  await photograph("page-check", f);
  await f.click("#keepOriginal");
  assert.equal(await f.getAttribute("#orig", "aria-pressed"), "true");
  await f.click("#quick-standard");
  assert.equal(await f.inputValue("#zoom"), zoom);
  await f.click("#white");
  await choose([]);
  assert.equal(await f.inputValue("#zoom"), zoom);
  await choose({ name: "invalid.jpg", mimeType: "image/jpeg", buffer: Buffer.from([1, 2, 3]) });
  await f.getByText(/Choose a JPEG/).waitFor();
  assert.equal(await f.inputValue("#zoom"), zoom);
  step("zoom, pan, inspect, cancel, and replay edge strokes");
  const centerPixel = () =>
    f
      .locator("#maskView")
      .evaluate((c) => [
        ...c.getContext("2d").getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data,
      ]);
  await f.click("#refine");
  await f.click("#mag4");
  assert.ok(await f.isEnabled("#pan"));
  const center = await centerPixel();
  await f.press("#radius", "End");
  await f.click("#maskView");
  assert.deepEqual(await centerPixel(), [255, 255, 255, 255]);
  await f.click("#undo");
  assert.deepEqual(await centerPixel(), center);
  await f.click("#redo");
  assert.deepEqual(await centerPixel(), [255, 255, 255, 255]);
  await f.click("#undo");
  await f.click("#pan");
  await f.press("#maskView", "ArrowUp");
  assert.notDeepEqual(await centerPixel(), center);
  await f.click("#restore");
  await f.click("#close");
  await f.click("#refine");
  await f.click("#mag2");
  for (let i = 0; i < 4; i++) await f.press("#maskView", "ArrowUp");
  await f.click("#inspect");
  await f.click("#pan");
  await photograph("page-edges", f);
  await f.click("#mag1");
  await f.click("#erase");
  await f.click("#maskView", { position: { x: 10, y: 10 } });
  await f.click("#undo");
  await f.click("#apply");
  assert.equal(await f.getAttribute("#white", "aria-pressed"), "true");
  assert.equal(await f.inputValue("#zoom"), zoom);
  await f.click("#format");
  await f.fill("#search", "New Zealand");
  await f.press("#search", "Enter");
  assert.match(await f.innerText("#name"), /New Zealand/);
  await f.click("#rules");
  assert.match(await f.inputValue("#sourceURL"), /passports.govt.nz/);
  await f.press("#sourceURL", "Escape");
  await f.click("#custom");
  await f.fill("#w", "40");
  await f.fill("#h", "60");
  await f.click("#pixels");
  assert.equal(await f.inputValue("#w"), "472");
  assert.equal(await f.inputValue("#h"), "709");
  await f.click("#units");
  assert.equal(await f.inputValue("#w"), "40");
  assert.equal(await f.inputValue("#h"), "60");
  await f.click("#pixels");
  await f.fill("#w", "358");
  await f.fill("#h", "441");
  await f.click("#apply");
  assert.ok(await f.isDisabled("#sheet"));
  await f.click("#export");
  assert.deepEqual(
    await f.locator("#finished").evaluate((i) => [i.naturalWidth, i.naturalHeight]),
    [358, 441],
  );
  await f.click("#done");
  step("search by dimensions, preview a gradient and export its exact pixels");
  await f.click("#format");
  await f.fill("#search", "420 x 560");
  await f.press("#search", "Enter");
  assert.equal(await f.innerText("#mm"), "420 × 560 px");
  await f.click("#other");
  await f.click("#gradient");
  await f.fill("#hex", "#123456");
  await f.click("#endColor");
  await f.fill("#hex", "#abcdef");
  await fit(f);
  await photograph("page-background", f);
  await f.click("#apply");
  await f.click("#export");
  const finished = async () =>
    f.locator("#finished").evaluate(async (img) => {
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      const pixel = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data).slice(0, 3);
      return {
        size: [c.width, c.height],
        left: pixel(5, 5),
        right: pixel(c.width - 6, 5),
        mid: pixel(5, c.height / 2),
      };
    });
  const fade = await finished();
  assert.deepEqual(fade.size, [420, 560]);
  assert.ok(Math.abs(fade.left[0] - 18) < 10 && fade.mid[0] > 78 && fade.mid[0] < 116);
  await f.click("#done");
  await f.click("#custom");
  await f.click("#inches");
  await f.fill("#w", "1.25");
  await f.fill("#h", "1.75");
  await f.click("#swap");
  assert.match(await f.innerText("#sizeReport"), /525 × 375/);
  await f.click("#swap");
  await f.click("#apply");
  assert.ok(await f.isEnabled("#sheet"));
  await f.click("#export");
  assert.deepEqual((await finished()).size, [375, 525]);
  await f.click("#done");
  step("use a local background image and check both sides of the exported crop");
  await f.click("#other");
  await f.click("#picture");
  await fit(f);
  assert.ok(await f.isDisabled("#apply"));
  const bg = await f.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 420;
    const g = c.getContext("2d");
    g.fillStyle = "#f31040";
    g.fillRect(0, 0, 600, 420);
    g.fillStyle = "#1040f3";
    g.fillRect(600, 0, 600, 420);
    return c.toDataURL().split(",")[1];
  });
  const bgPicker = page.waitForEvent("filechooser");
  await f.click("#selectBg");
  await (
    await bgPicker
  ).setFiles({ name: "test.png", mimeType: "image/png", buffer: Buffer.from(bg, "base64") });
  await f.locator("#bgZoom:enabled").waitFor();
  await f.press("#bgZoom", "ArrowRight");
  await f.press("#bgPreview", "ArrowRight");
  await f.click("#fitBg");
  await f.click("#apply");
  await f.click("#export");
  const split = await finished();
  assert.deepEqual(split.size, [375, 525]);
  assert.ok(split.left[0] > 225 && split.right[2] > 225 && split.left[2] < 78 && split.right[0] < 33);
  await f.click("#done");
  await f.click("#other");
  await f.click("#solid");
  await f.fill("#hex", "not a color");
  assert.ok(await f.isDisabled("#apply"));
  await f.press("#hex", "Escape");
  assert.match(await f.innerText("#bgNote"), /Image background/);
  await f.click("#quick-standard");
  await f.click("#other");
  await f.click("#solid");

  await f.fill("#hex", "#a6c6ea");
  await f.press("#hex", "Enter");
  assert.equal(await f.isVisible("#modal"), false);
  await f.click("#guides");
  await f.click("#guides");
  await f.click("#orig");
  await f.click("#rotate");
  await f.click("#rotate");
  await f.click("#rotate");
  await f.click("#rotate");
  await f.click("#format");
  await f.fill("#search", "US visa");
  await f.press("#search", "Enter");
  await f.click("#export");
  assert.ok(await f.locator("#finished").evaluate((img) => atob(img.src.split(",")[1]).length <= 240000));
  await f.click("#done");
  await f.click("#format");
  await f.fill("#search", "United States");
  await f.press("#search", "ArrowDown");
  assert.match(await f.locator(":focus").innerText(), /US passport/);
  await f.press("#list button:focus", "Enter");
  assert.equal(await f.innerText("#mm"), "50.8 × 50.8 mm");
  await f.click("#orig");
  await f.click("#export");
  assert.deepEqual(
    await f.locator("#finished").evaluate((i) => [i.naturalWidth, i.naturalHeight]),
    [600, 600],
  );
  await f.click("#done");
  await f.click("#custom");
  await f.fill("#w", "0");
  await f.click("#apply");
  await f.waitForSelector("#error:not(:empty)");
  await f.press("#w", "Escape");
  await f.click("#quick-standard");
  await f.click("#sheet");
  await f.click("#density");
  await f.click("#export");
  assert.deepEqual(
    await f.locator("#finished").evaluate((i) => [i.naturalWidth, i.naturalHeight]),
    [3600, 2400],
  );
  const density = await f
    .locator("#finished")
    .evaluate((img) => Array.from(atob(img.src.split(",")[1]).slice(13, 18), (ch) => ch.charCodeAt(0)));
  assert.deepEqual(density, [1, 2, 88, 2, 88]);
  await f.click("#done");
  await f.click("#clear");
  await f.waitForSelector("#sample");
  await f.click("#navy");
  await f.click("#sheet");
  await theme(f, "dark");
  await f.click("#language");
  await page.waitForTimeout(3100);
  await photograph("page-print", f);
  if (denied) {
    await f.click("#share");
    await f.locator("#modal").waitFor();
  }
}
async function chat() {
  step("Chat panel at 320 and 480 pixels");
  await open("/");
  const start = page.getByText("Start a new conversation", { exact: true });
  if (
    (await start.isVisible({ timeout: 700 })) ||
    (await start.waitFor({ timeout: 1300 }).then(
      () => true,
      () => false,
    ))
  )
    await start.click();
  const composer = page.locator("#generation-input");
  const review = page.getByRole("dialog");
  const ask = async (text) => {
    await composer.fill(text);
    await page.click('button[aria-label="Send message"]');
    await page
      .getByText((text === replies[0] ? replies[1] : replies[3]).split(".")[0], { exact: false })
      .first()
      .waitFor();
    await page.waitForSelector('button[aria-label="Stop generation"]', { state: "detached" });
  };
  await ask(replies[0]);
  async function mention() {
    await composer.fill("@Forma");
    await page.locator('[role=listbox][aria-label="Installed apps"] [role=option]').first().click();
    await review.waitFor();
  }
  await mention();
  await review.getByRole("button", { name: "Close", exact: true }).click();
  const f = await view("panel");
  const divider = page.locator(".app-panel-resize");
  async function resize(width) {
    const r = await divider.boundingBox();
    await page.mouse.move(r.x + 3, r.y + 50);
    await page.mouse.down();
    const edge = await divider.evaluate((el) => el.parentElement.getBoundingClientRect().right);
    await page.mouse.move(edge - width, r.y + 50, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(220);
    if (width === 320)
      for (let i = 0; i < 14 && (await divider.getAttribute("aria-valuenow")) !== "320"; i++)
        await divider.press("ArrowRight");
    await page.waitForTimeout(150);
    const actual = await fit(f);
    step("width " + width + " => " + actual);
    assert.ok(Math.abs(actual - width) < 7);
  }
  await resize(320);
  await toggle(f);
  const initial = (await f.locator("#preview").boundingBox()).height;
  await f.click("#expand");
  await f.waitForFunction(() => document.body.classList.contains("expanded"));
  assert.ok((await f.locator("#preview").boundingBox()).height > initial);
  await f.press("#expand", "Escape");
  assert.equal(await f.evaluate(() => document.activeElement.id), "expand");
  assert.equal(await f.getAttribute("#expand", "aria-pressed"), "false");
  await f.click("#format");
  await f.locator("#list").evaluate((el) => (el.scrollTop = el.scrollHeight));
  await f.getByRole("button", { name: /Colombia/ }).click();
  assert.equal(await f.evaluate(() => document.activeElement.id), "format");
  await f.click("#format");
  await f.fill("#search", "New Zealand");
  await f.press("#search", "Enter");
  await f.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await f.click("#blue");
  await f.click("#check");
  await f.click("#keepOriginal");
  assert.equal(await f.getAttribute("#orig", "aria-pressed"), "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await fit(f);
  await resize(480);
  await f.click("#format");
  await f.fill("#search", "Standard");
  await f.press("#search", "Enter");
  await f.evaluate(() => scrollTo(0, 0));
  await f.click("#orig");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await resize(320);
  const modern = await f.evaluate(() => cove.supports("ui.reviewContext"));
  await theme(f, "dark");

  await f.click("#white");
  await f.click("#guides");
  await f.click("#sheet");
  await f.click("#guides");
  await page.waitForTimeout(3050);
  await photograph("panel-guides", f);
  await f.click("#sheet");
  await page.waitForTimeout(3200);
  assert.ok(
    await f.evaluate(() => document.getElementById("export").getBoundingClientRect().bottom <= innerHeight),
  );
  await photograph("panel", f);
  step("export a sheet from the narrow Chat panel and return to the same layout");
  await f.click("#export");
  assert.deepEqual(
    await f.locator("#finished").evaluate(async (img) => {
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    }),
    [1800, 1200],
  );
  await fit(f);
  await f.click("#done");
  assert.equal(await f.getAttribute("#sheet", "aria-pressed"), "true");
  assert.ok(await f.evaluate(() => document.activeElement.id === "export"));
  if (modern) await f.click("#share");
  await fit(f);
  if (!modern) await mention();
  step("review and attach one record");
  await review.getByText("Load records for review", { exact: true }).click();
  const options = review.locator("label");
  const selected = options;
  await selected.locator("[role=checkbox]").first().click();
  await review.getByText("Attach 1 selected record", { exact: true }).click();
  await review.waitFor({ state: "hidden" });
  await page
    .getByText(/1 selected record/i)
    .first()
    .waitFor({ state: "visible" });
  await ask(replies[2]);
  const interactive = page.getByText("Open interactive view", { exact: true }).first();
  await interactive.waitFor();
  const close = page.locator('[aria-label="Close app panel"]');
  if (await close.isVisible()) await close.click();
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize({ width: 1440, height: 810 });
  await interactive.click();
  const selector = "#proof";
  const card = await view("inline", selector);
  const saved = await card.evaluate(() => cove.ui.getContext());
  assert.ok(saved.readOnly);
  const { items } = saved.snapshot;
  assert.equal(items.length, 1);
  const content = items[0].content;
  const contains = (value, part) =>
    typeof value === "string"
      ? value.includes(part)
      : !!value && typeof value === "object" && Object.values(value).some((v) => contains(v, part));
  const fragments = content.split("\n").filter((s) => s.trim().length > 0);
  assert.ok(
    requests.some(
      (payload) =>
        contains(payload, replies[2]) &&
        fragments.every((s) => contains(payload, s) || contains(payload, JSON.stringify(s).slice(1, -1))),
    ),
  );

  assert.ok(items[0].previews?.[0].image.startsWith("data:image/"));
  assert.ok(!JSON.stringify(requests).includes("data:image/"));
  assert.match(content, /35 × 45/);
  assert.match(content, /8 copies/);
  await card.click("#switch");
  await card.click("#switch");
  assert.equal(items[0].previews.length, 2);
  await page.locator(".browser-app-frame-inline>iframe").first().scrollIntoViewIfNeeded();
  await photograph("card", card);
  await theme(card, "dark");
  await fit(card);
  await page.setViewportSize({ width: 480, height: 840 });
  await fit(card);
  await page.setViewportSize({ width: 1440, height: 810 });
  await theme(card, "light");
  step("change workspace and reload historical selection");
  const conversation = page;
  await open("/apps/" + workspace);
  const live = await view("page");

  await live.click("#red");
  await live.click("#quick-us");
  await page.close();
  page = conversation;
  await page.reload();
  await interactive.click();
  const reopened = await view("inline", selector);
  assert.deepEqual(await reopened.evaluate(() => cove.ui.getContext().snapshot), saved.snapshot);
  assert.equal(await reopened.evaluate(() => cove.ui.getContext().readOnly), true);
  step("original selection restored");
}
async function run() {
  child = spawn(
    service,
    [
      "--port",
      String(19100 + Math.floor(Math.random() * 500)),
      "--data-dir",
      home,
      "--control-token",
      randomUUID(),
      "--insecure-file-secret-store",
    ],
    {
      env: { ...process.env, COVE_DATA_DIR: home, COVE_INSECURE_FILE_SECRET_STORE: "1" },
      stdio: ["ignore", "pipe", "ignore"],
    },
  );
  const lines = createInterface({ input: child.stdout });
  const [line] = await once(lines, "line", { signal: AbortSignal.timeout(15000) });
  const launch = JSON.parse(line);
  url = launch.url;
  assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/);
  const response = await fetch(url + "/launch?token=" + encodeURIComponent(launch.launch_token), {
    redirect: "manual",
  });
  session = new URLSearchParams(response.headers.get("location").split("#")[1]).get("cove-session");
  assert.ok(session);
  csrf = (await api("session")).csrf_token;
  assert.equal((await api("browser-apps")).apps.length, 0);
  browser = await chromium.launch({
    channel: "chrome",
    args: [
      "--force-device-scale-factor=" + (shots ? 3 : 1),
      "--disable-background-networking",
      "--mute-audio",
    ],
  });
  workspace = await install(archive, workspace);

  model = "Print desk";
  replies = [
    "How do I print ID photos on a 4 × 6 sheet?",
    "Choose a photo size first. For a 35 × 45 mm portrait, you can fit eight copies on one 4 × 6 inch sheet.\n\nKeep the print scale at 100% and turn off automatic enlargement. Cut along the small marks between portraits.",
    "What should I check before printing this layout?",
    "Print one test sheet at actual size. Measure a single portrait before cutting the rest. It should be 35 mm wide and 45 mm tall.",
  ];
  fixture.listen(0, "127.0.0.1");
  await once(fixture, "listening");
  const provider = await api("models", "POST", {
    kind: "openai_compatible",
    name: "Local fixture",
    auth_method: "bearer",
    endpoint: "http://127.0.0.1:" + fixture.address().port,
    secret: randomUUID(),
  });
  await api("settings", "PATCH", {
    ...(await api("settings")),
    active_model_set: [{ provider_id: provider.id, model_id: model }],
  });
  await open("/apps/" + workspace);
  const f = await view("page");
  await full(f);
  await page.reload();
  const again = await view("page");
  await again.waitForFunction(() => document.documentElement.lang === "zh-Hans");

  assert.equal(await again.evaluate(() => document.documentElement.lang), "zh-Hans");
  await again.click("#language");
  await page.waitForTimeout(450);
  await page.close();
  if (!denied) await chat();
  assert.deepEqual(errors, []);
  step("PASS");
}
try {
  await run();
} catch (e) {
  console.error(
    e.name,
    e.stack
      .split("\n")
      .filter((s) => s.includes("forma-id-installed.mjs:"))
      .slice(-4),
    errors,
  );
  if (shots) await page?.screenshot({ path: join(shots, "error.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  await browser?.close();
  if (child?.pid && child.exitCode === null && child.signalCode === null) {
    const exit = once(child, "exit");
    child.kill("SIGTERM");
    const timeout = setTimeout(() => child.kill("SIGKILL"), 8000);
    await exit;
    clearTimeout(timeout);
  }
  fixture.close();
  await rm(home, { recursive: true, force: true });
}
