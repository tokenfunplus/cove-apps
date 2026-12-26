// Run with node tests/pausefold-pacing.mjs /path/to/Pausefold.html
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import "../apps/cove/pausefold/versions/0.9.2/package/audio.js";

assert.ok(process.argv[2], "Provide the standalone Pausefold HTML file.");
const store = new URL("../node_modules/.pnpm/", import.meta.url);
const bundled = readdirSync(store).find(name => name.startsWith("playwright-core@"));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ||
  (bundled ? fileURLToPath(new URL(bundled + "/node_modules/playwright-core", store)) : "playwright-core"));

// Two one-second pauses. Only the second contains a quiet event, so a review
// starting on that splice demonstrates that priority wins over source order.
async function fixture(withGaps) {
  const rate = 16000;
  const channel = new Float32Array(rate * 5).fill(.25);
  if (withGaps) {
    channel.fill(.002, rate, 2 * rate);
    channel.fill(.002, 3 * rate, 4 * rate);
    channel.fill(.0036, 3.3 * rate, 3.5 * rate);
  }
  const wav = globalThis.PauseAudio.wav([channel], rate);
  return { name: withGaps ? "Two pauses.wav" : "Continuous.wav",
    mimeType: "audio/wav", buffer: Buffer.from(await wav.arrayBuffer()) };
}

async function check(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, offline: true,
    reducedMotion: "reduce", locale: "en-US" });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  const click = selector => page.locator(selector).click();
  const text = selector => page.locator(selector).innerText();
  const pressed = async selector => (await page.locator(selector).getAttribute("aria-pressed")) === "true";
  async function expectEdit(mode, cap, seconds) {
    assert.equal(await page.locator('.modes [aria-pressed="true"]').getAttribute("id"), mode);
    assert.equal(Number(await page.locator("#thumb").getAttribute("aria-valuenow")), cap);
    const [m, s] = (await text("#after")).split(":").map(Number);
    assert.equal(m * 60 + s, seconds);
  }
  async function open(file) {
    await click("#file");
    const [picker] = await Promise.all([page.waitForEvent("filechooser"), click("#open")]);
    await picker.setFiles(file);
    await page.locator("#filename").filter({ hasText: file.name }).waitFor();
  }
  await page.goto(pathToFileURL(process.argv[2]).href);
  await expectEdit("limit", 400, 60);
  await click("#natural");
  await expectEdit("natural", 680, 63.36);
  await click("#tight");
  await expectEdit("tight", 320, 59.04);
  await click("#undo");
  await expectEdit("natural", 680, 63.36);

  await click("#limit");
  await click('#durations [data-seconds="60"]');
  assert.equal(await page.locator("#input").inputValue(), "60");
  await click("#accept");
  await expectEdit("limit", 400, 60);
  await click("#protect");
  assert.ok(await pressed("#protect"));
  await expectEdit("limit", 400, 61.15);
  assert.ok(await page.locator("#limit.over").isVisible());
  await click("#tight");
  assert.ok(await pressed("#protect"));
  await expectEdit("tight", 320, 60.27);
  await click("#undo");
  await click("#undo");
  assert.ok(!await pressed("#protect"));
  await expectEdit("limit", 400, 60);

  await click("#limit");
  await page.locator("#input").fill("58.8");
  await page.locator("#input").press("Enter");
  await expectEdit("limit", 300, 58.8);
  await click("#limit");
  await click('#durations [data-seconds="30"]');
  await click("#accept");
  await expectEdit("limit", 200, 57.6);
  assert.ok(await page.locator("#limit.over").isVisible());
  assert.match(await text("#hint"), /over limit/i);
  await click("#actions");
  await click("#save");
  assert.match(await text("#description"), /27.6 s over your 30 s limit/);
  await click("#dismiss");
  await expectEdit("limit", 200, 57.6);

  await open(await fixture(true));
  await expectEdit("natural", 680, 4.68);
  assert.match(await text("#review"), /1 cut/);
  await click("#next");
  assert.equal(await text("#gapIndex"), "02 / 02");
  assert.ok(await pressed("#protect"));
  assert.match(await text("#kept"), /Sound in pause.*Kept/);
  await click("#tight");
  await expectEdit("tight", 320, 3.64);
  assert.ok(!await pressed("#protect"));
  assert.match(await text("#hint"), /1 flagged/);
  await click("#undo");
  assert.ok(await pressed("#protect"));
  await expectEdit("natural", 680, 4.68);
  await click("#tight");
  await click("#prev");
  assert.equal(await text("#gapIndex"), "01 / 02");

  // Use actual AudioContext completion rather than fixed sleeps or a fake clock.
  await click("#review");
  assert.ok(await pressed("#review"));
  assert.equal(await text("#gapIndex"), "02 / 02");
  assert.match(await text("#kept"), /Sound in pause/);
  assert.match(await text("#preview"), /Pause/);
  const track = await page.locator("#track").boundingBox();
  for (const id of ["#protect", "#kept"]) {
    const rect = await page.locator(id).boundingBox();
    assert.ok(rect.y + rect.height <= track.y, id + " overlaps the timeline while reviewing");
  }
  await page.locator("#gapIndex").filter({ hasText: "01 / 02" }).waitFor();
  assert.match(await text("#hint"), /Cut 2 of 2/);
  await click("#review");
  assert.ok(!await pressed("#review"));

  // Lock the flagged cut while listening. Only the unflagged cut remains.
  await click("#review");
  assert.equal(await text("#gapIndex"), "02 / 02");
  await click("#protect");
  assert.equal(await text("#gapIndex"), "01 / 02");
  assert.ok(await pressed("#review"));
  await page.locator('#review[aria-pressed="false"]').waitFor();
  assert.match(await text("#review"), /1 cut/);
  await expectEdit("tight", 320, 4.32);
  await click("#next");
  assert.ok(await pressed("#protect"));
  await click("#undo");
  await expectEdit("tight", 320, 3.64);
  assert.ok(!await pressed("#protect"));

  await open(await fixture(false));
  assert.ok(await page.locator("#empty").isVisible());
  for (const id of ["#review", "#natural", "#tight", "#undo"])
    assert.ok(await page.locator(id).isDisabled(), id + " should be disabled without pauses");
  for (const id of ["#measure", "#gapTools", "#kept"])
    assert.ok(await page.locator(id).isHidden(), id + " should be hidden without pauses");
  assert.equal(await text("#after"), "00:05");
  assert.deepEqual(errors, []);
  await page.close();
  console.log("Passed Pausefold pacing and review at " + width + " px");
}

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
  await check(browser, 1440, 900);
  await check(browser, 320, 680);
} finally {
  await browser.close();
}
