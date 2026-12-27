// From the cove-apps root, set COVEAPP_CLI (beta.26) and COVE_LOCAL_SERVICE
// and run node tests/the-edit-upgrade.mjs with Chrome installed.
// Only synthetic records are used, including a photo from the old wardrobe.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { chromium } from "playwright-core";

const cli = process.env.COVEAPP_CLI, service = process.env.COVE_LOCAL_SERVICE;
assert.ok(cli && service, "Set COVEAPP_CLI and COVE_LOCAL_SERVICE.");
const versions = "apps/personal/the-edit/versions";
const home = await mkdtemp(join(tmpdir(), "the-edit-upgrade-"));
const env = {
  PATH: process.env.PATH, HOME: home, TMPDIR: tmpdir(),
  COVE_DATA_DIR: home, COVE_INSECURE_FILE_SECRET_STORE: "1",
};
let child, browser, origin, session, csrf, page, frame;
let step = "launch isolated service", errors = 0;

async function api(path, data) {
  const form = data instanceof FormData;
  const headers = { Origin: origin, "X-Cove-Session-Token": session };
  if (csrf) headers["X-Cove-CSRF-Token"] = csrf;
  if (data && !form) headers["Content-Type"] = "application/json";
  const res = await fetch(origin + "/api/" + path, {
    method: data ? "POST" : "GET", redirect: "error", headers,
    body: form ? data : JSON.stringify(data),
  });
  if (!res.ok) step += " (" + path + ", HTTP " + res.status + ")";
  assert.ok(res.ok);
  return res.json();
}

async function launch() {
  child = spawn(service, [
    "--port", String(19500 + Math.floor(Math.random() * 500)), "--data-dir", home,
    "--control-token", randomUUID(), "--insecure-file-secret-store",
  ], { env, stdio: ["ignore", "pipe", "ignore"] });
  const lines = createInterface({ input: child.stdout });
  const [line] = await Promise.race([
    once(lines, "line", { signal: AbortSignal.timeout(15000) }),
    once(child, "exit").then(() => { throw Error("Service stopped during launch."); }),
  ]);
  const boot = JSON.parse(line);
  origin = boot.url;
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const res = await fetch(origin + "/launch?token=" + encodeURIComponent(boot.launch_token), { redirect: "manual" });
  session = new URLSearchParams(res.headers.get("location").split("#")[1]).get("cove-session");
  assert.ok(session);
  csrf = (await api("session")).csrf_token;
  assert.equal((await api("browser-apps")).apps.length, 0);
  step = "launch isolated Chrome";
  browser = await chromium.launch({ channel: "chrome", args: ["--mute-audio", "--disable-background-networking"] });
}

async function install(version, target = "") {
  step = "pack and validate " + version;
  const file = join(home, randomUUID() + ".coveapp");
  const source = join(versions, version, "package");
  const run = args => execFileSync(cli, args, { env, stdio: "pipe" });
  run(["validate", source]);
  run(["pack", source, file]);
  run(["validate", file]);
  const bytes = await readFile(file);
  console.log("Validated", version, bytes.length, "bytes", createHash("sha256").update(bytes).digest("hex"));
  step = "install " + version;
  const body = new FormData();
  body.set("archive", new Blob([bytes]), "the-edit.coveapp");
  const preview = await api("browser-apps/import", body);
  assert.equal(preview.manifest.app, "the-edit");
  assert.equal(preview.manifest.publisher, "personal");
  assert.equal(preview.manifest.version, version);
  const copy = await api("browser-apps/install", {
    preview: preview.id, target, name: preview.manifest.name, grants: [], cloud: false,
  });
  if (target) assert.equal(copy.id, target);
  const listed = (await api("browser-apps")).apps;
  assert.equal(listed.find(app => app.id === copy.id)?.manifest.version, version);
  return copy.id;
}

async function open(id) {
  step = "open installed copy";
  page = await browser.newPage({
    viewport: { width: 1460, height: 948 }, locale: "en-US", colorScheme: "light", reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  page.on("pageerror", e => { errors++; console.error("Browser exception", e.name); });
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.goto(origin + "/apps/" + id + "#cove-session=" + encodeURIComponent(session));
  const nested = page.locator(".browser-app-frame > iframe").first().contentFrame().locator("iframe").first();
  frame = await (await nested.elementHandle()).contentFrame();
  await frame.locator("button[data-a=gallery]").first().waitFor();
  assert.ok(await frame.evaluate(() => !!window.cove));
  await waitForOutfit();
}

async function waitForOutfit() {
  step = "decode visible outfit";
  await frame.waitForFunction(() => {
    if (document.querySelector("#app").inert) return false;
    const pieces = Array.from(document.querySelectorAll(".board .garment"));
    return pieces.length === S.outfit.filter(present).length && pieces.every(btn => {
      const im = btn.querySelector("img"), id = S.outfit[+btn.dataset.slot];
      return im.complete && im.naturalWidth > 0 && items[id] && im.src === items[id].src;
    });
  });
}

async function click(action, root = "") {
  step = "use action " + action;
  await frame.locator(root + ' [data-a="' + action + '"]').first().click();
}

async function snapshot() {
  step = "read retained state";
  return frame.evaluate(() => ({
    lang, own: S.own, meta: S.meta, pins: S.pins, uid: S.uid, outfit: S.outfit, layout: S.layout,
    ref: S.ref, week: S.week, faves: S.faves, log: S.log, style: S.style ?? 0, completed: S.completed,
  }));
}

async function compare(expected) {
  const actual = await snapshot();
  for (const key of Object.keys(expected)) {
    step = "compare retained " + key;
    assert.deepEqual(actual[key], expected[key]);
  }
}

async function commit() {
  step = "flush synthetic state";
  assert.equal(await frame.evaluate(() => save()), true);
}

async function prepare() {
  await click("gallery");
  await click("story11", "#box");
  await click("use11", "#box");
  await click("love");
  await click("book");
  await click("edit0", "#box");
  await frame.fill("#box textarea", "Sunset walk");
  await click("memo0", "#box");
  await click("close", "#box");
  await click("slot1", "aside");
  await click("add", "#box");
  step = "import example garment";
  await frame.setInputFiles("input.file", {
    name: "sample.webp", mimeType: "image/webp", buffer: await readFile(join(versions, "1.1.2/package/t3.webp")),
  });
  await frame.fill(".closet-import .name", "My pale shirt");
  await frame.click(".closet-import .save");
  await frame.waitForFunction(() => S.outfit[1] === 20 && S.own[20]?.name === "My pale shirt");
  await frame.locator('.board .garment[data-slot="1"]').press("ArrowLeft");
  await click("pin1", ".gesture");
  await click("love");
  await click("plan");
  step = "set tomorrow and record wear";
  await frame.locator("#box .jSet").nth(1).click();
  await click("wore", "#box");
  await click("close", "#box");
  await click("language");
  await commit();
  step = "check initial state";
  assert.ok(await frame.evaluate(() =>
    lang === 1 && S.faves.length === 2 && S.faves[1].note === "Sunset walk" && S.pins[1] &&
    S.layout && Object.values(S.week)[0].outfit[1] === 20 && Object.values(S.log)[0].includes(20)
  ));
}

async function testExport(number) {
  await click("export");
  await click("template1", "#box");
  step = "verify magazine canvas is readable inside the sandbox";
  await frame.locator("#box .jPrint canvas").evaluate(canvas => canvas.getContext("2d").getImageData(0, 0, 1, 1).width);
  await click("download", "#box");
  step = "verify actual JPEG preview";
  const image = frame.locator("dialog.ready figure img");
  await image.waitFor();
  assert.equal(await frame.locator("dialog.ready .file span").textContent(), "The-Edit-" + number + ".jpg");
  assert.ok(await image.evaluate(im =>
    im.src.startsWith("data:image/jpeg;base64,") && im.naturalWidth === 1800 && im.naturalHeight === 2250
  ));
  await frame.locator("dialog.ready .done").click();
  await click("close", "#box");
}

async function verifyStyles() {
  await click("stylist");
  await click("lock1", "#box");
  for (const style of [1, 2, 4, 5, 6, 7, 8, 3]) {
    step = "use recommendation style " + style;
    await frame.click("[data-for=stylePreference]");
    await frame.locator(".cv-popup [role=option]").nth(style).click();
    await frame.waitForFunction(style =>
      prefs.style === style && proposals.length === 3 &&
      proposals.every(f => f.outfit[1] === 20 && styleOf(f.ref) === style), style
    );
  }
  for (const action of ["take0", "mix"]) {
    await click(action);
    await waitForOutfit();
    assert.ok(await frame.evaluate(() => S.style === 3 && S.outfit[1] === 20 && styleOf(S.ref) === 3));
  }
  await click("briefs");
  assert.equal(await frame.locator("#box .missions button").count(), 46);
  // The winter brief for the Chinese collection restores portrait 124.
  await click("start25", "#box");
  await waitForOutfit();
  const tasks = await frame.evaluate(() => briefs()[S.challenge].tasks);
  assert.equal(tasks.length, 4);
  for (const [i, [slot, id]] of tasks.entries()) {
    if (i > 0) await click("progress");
    await click("slot" + slot, "#box");
    await click("wear" + id, "#box .rack");
    await waitForOutfit();
  }
  await click("stamp", "#box");
  await click("close", "#box");
  assert.ok(await frame.evaluate(() => S.completed[25] && S.challenge === null && matchLook(S) === 124));
  await testExport(125);
  await commit();
}

async function checkGalleryPage(expected, index = 0) {
  step = "verify gallery page " + (index + 1);
  const choices = await frame.locator("#box .gallery [data-a^=story]").evaluateAll(
    buttons => buttons.map(button => Number(button.dataset.a.slice(5)))
  );
  assert.deepEqual(choices, expected.slice(index * 16, (index + 1) * 16));
  const pager = frame.locator("#box .issueTools .pageNav");
  if (expected.length <= 16) {
    assert.equal(await pager.count(), 0);
  } else {
    assert.equal(await pager.locator("button").first().isDisabled(), index === 0);
    assert.equal(await pager.locator("button").last().isDisabled(), (index + 1) * 16 >= expected.length);
  }
}

async function relatedLooks() {
  await click("closet");
  await frame.click("[data-for=wardrobeStyle]");
  await frame.locator(".cv-popup [role=option]").nth(3).click();
  await click("category0", "#box");
  const outerwear = await frame.evaluate(() => [...new Set(styleLooks(3).map(i => looks[i][0]))]);
  const rack = await frame.locator("#box .rack .tile").evaluateAll(
    buttons => buttons.map(button => Number(button.dataset.a.slice(4)))
  );
  assert.deepEqual(new Set(rack), new Set(outerwear));
  const piece = await frame.evaluate(() => options[0][26]);
  await click("detail" + piece, "#box .rack");
  await click("related" + piece, "#box");
  const expected = await frame.evaluate(id => galleryOrder.filter(i => looks[i].includes(id)), piece);
  assert.ok(expected.includes(100));
  await checkGalleryPage(expected);
  await click("story100", "#box");
  await click("resumegallery", "#box");
  await checkGalleryPage(expected);
  await click("unpick", "#box");
  await checkGalleryPage(await frame.evaluate(() => galleryOrder));
  await click("close", "#box");
  assert.equal(await frame.evaluate(() => S.style), 8);
}

async function fresh(id) {
  await open(id);
  step = "check startup decoded only the current outfit";
  assert.equal(await frame.evaluate(() => Object.keys(items).length), 6);
  for (let style = 1; style <= 8; style++) {
    await click("filter" + style);
    await waitForOutfit();
    const first = await frame.evaluate(() => S.ref);
    assert.equal(await frame.evaluate(() => styleOf(S.ref)), style);
    for (const direction of ["back", "next"]) {
      await click(direction, ".cover");
      await waitForOutfit();
      assert.equal(await frame.evaluate(() => styleOf(S.ref)), style);
    }
    assert.equal(await frame.evaluate(() => S.ref), first);
  }
  await relatedLooks();
  await click("plan");
  await frame.locator("#box .jSet").first().click();
  const today = await frame.evaluate(() => Object.values(S.week)[0]);
  await click("close", "#box");
  await click("gallery");
  await click("collection8", "#box");
  await click("collection3", "#box");
  await frame.waitForFunction(() => document.querySelectorAll(".trio canvas:not([data-view])").length === 3);
  await click("schedule3", "#box");
  const planned = await frame.evaluate(() => Object.values(S.week));
  assert.equal(planned.length, 4);
  assert.deepEqual(planned[0], today);
  assert.ok(planned.slice(1).every(day => day.style === 3));
  await click("close", "#box");
  await page.close();
}

async function updated() {
  step = "validate expanded catalog";
  assert.equal(await frame.evaluate(() => looks.length), 292);
  assert.equal(await frame.evaluate(() => Object.keys(catalog).length), 195);
  await click("book");
  assert.match(await frame.locator("#box .jLook").nth(1).innerText(), /Sunset walk/);
  await click("close", "#box");
  await click("week");
  await frame.locator("#box .jPlan canvas").waitFor();
  await click("close", "#box");
  await click("gallery");
  for (let style = 1; style <= 8; style++) {
    await click("browse" + style, "#box");
    await checkGalleryPage(await frame.evaluate(style => styleLooks(style), style));
  }
  await click("browse3", "#box");
  const collection = await frame.evaluate(() => styleLooks(3));
  for (const index of [1, 2]) {
    await click("page" + index, "#box .issueTools");
    await checkGalleryPage(collection, index);
  }
  await click("story" + collection.at(-1), "#box");
  await click("resumegallery", "#box");
  await checkGalleryPage(collection, 2);
  // Changing a season resets pagination. The occasion further narrows that season.
  await click("quarter4", "#box");
  const winter = await frame.evaluate(() => styleLooks(3).filter(i => seasonOf(i) === 4));
  assert.equal(winter.length, 8);
  await checkGalleryPage(winter);
  await frame.click("[data-for=eventFilter]");
  await frame.locator(".cv-popup [role=option]").nth(2).click();
  const work = await frame.evaluate(rows => rows.filter(i => scenes[i] === 1), winter);
  assert.ok(work.length > 0 && work.length < winter.length);
  await checkGalleryPage(work);
  await frame.click("[data-for=eventFilter]");
  await frame.locator(".cv-popup [role=option]").first().click();
  await click("quarter0", "#box");
  await checkGalleryPage(collection);
  await click("story18", "#box");
  await click("use18", "#box");
  await waitForOutfit();
  assert.equal(await frame.evaluate(() => matchLook(S)), 18);
  await testExport(19);
  await click("slot1", "aside");
  await click("wear20", "#box");
  await waitForOutfit();
  assert.ok(await frame.evaluate(() => S.outfit[1] === 20 && S.own[20].name === "My pale shirt"));
  await click("love");
  await verifyStyles();
  await click("gallery");
  await page.setViewportSize({ width: 390, height: 844 });
  await frame.waitForFunction(() => innerWidth <= 390);
  assert.ok(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await click("close", "#box");
}

try {
  await launch();
  await fresh(await install("1.2.0"));
  console.log("Passed fresh install, filtered navigation, wardrobe and three-day scheduling.");
  const id = await install("1.1.2");
  await open(id);
  await prepare();
  const initial = await snapshot();
  await page.close();
  await install("1.2.0", id);
  await open(id);
  await compare(initial);
  console.log("Preserved saved looks, note, imported photo, pins, layout, language, planner and wear log.");
  await updated();
  const next = await snapshot();
  await page.close();
  await open(id);
  await compare(next);
  assert.equal(errors, 0);
  console.log("Passed gallery and styling filters, JPEG export, remix, challenge, narrow layout and reopening.");
} catch (e) {
  // Browser navigation errors can include session URLs. Only report the failed step.
  console.error("Failed", step, e.name);
  process.exitCode = 1;
} finally {
  await browser?.close();
  if (child?.exitCode === null && !child.signalCode) {
    child.kill();
    await Promise.race([once(child, "exit"), new Promise(resolve => setTimeout(resolve, 1500))]);
  }
  await rm(home, { recursive: true, force: true });
}
