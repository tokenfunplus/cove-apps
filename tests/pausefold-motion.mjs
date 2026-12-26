// Run with node tests/pausefold-motion.mjs /path/to/Pausefold.html
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

assert.ok(process.argv[2], "Provide the standalone Pausefold HTML file.");
const store = new URL("../node_modules/.pnpm/", import.meta.url);
const bundled = readdirSync(store).find(name => name.startsWith("playwright-core@"));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ||
  (bundled ? fileURLToPath(new URL(bundled + "/node_modules/playwright-core", store)) : "playwright-core"));

// Measure the visible specimen alone. A moving playhead or changing label
// elsewhere in the editor must not make a frozen canvas pass.
async function sample(page, delay = 800) {
  const pixels = await page.locator("#art").evaluate(async (canvas, ms) => {
    await new Promise(resolve => setTimeout(resolve, ms));
    await new Promise(requestAnimationFrame);
    const copy = document.createElement("canvas");
    copy.width = 144;
    copy.height = 80;
    const ctx = copy.getContext("2d", { alpha: false });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, 0, copy.width, copy.height);
    return Array.from(ctx.getImageData(0, 0, copy.width, copy.height).data);
  }, delay);
  const frame = Buffer.from(pixels);
  assert.ok(frame.some((value, i) => i % 4 !== 3 && value > 80), "Empty waveform canvas");
  return frame;
}

function expectChange(a, b, label) {
  // Ignore small rounding differences and require visible change across the image.
  let changed = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i+1] - b[i+1]), Math.abs(a[i+2] - b[i+2])) >= 5)
      changed++;
  }
  const percent = changed * 400 / a.length;
  assert.ok(percent >= 0.5, label + " changed only " + percent.toFixed(2) + "% of pixels");
  return percent.toFixed(1) + "%";
}

async function check(renderer) {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    args: [renderer === "webgl" ? "--enable-unsafe-swiftshader" : "--disable-webgl"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 640 },
      offline: true, reducedMotion: "no-preference", locale: "en-US" });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", err => errors.push(err.message));
    const click = id => page.locator(id).click();
    await page.goto(pathToFileURL(process.argv[2]).href);
    await page.locator("#art[data-renderer='" + renderer + "']").waitFor();
    const duration = await page.locator("#after").textContent();
    const initial = await page.locator("#cap").textContent();
    const scene = () => page.locator("#art").getAttribute("data-scene");
    assert.equal(await scene(), "1");
    const idle = expectChange(await sample(page, 450), await sample(page), renderer + " idle");
    const measurements = [idle];
    for(const n of [2,3,4,5,6]){
      await click("#scenePick");
      await click('#sceneList button[data-scene="' + n + '"]');
      assert.equal(await scene(),String(n));
      assert.equal(await page.locator("#thumb").isVisible(),n===3);
      const first = await sample(page,1400);
      measurements.push(expectChange(first,await sample(page),renderer+" scene "+n));
      assert.equal(await page.locator("#art").getAttribute("data-renderer"),renderer);
      assert.equal(await page.locator("#after").textContent(),duration);
      assert.equal(await page.locator("#cap").textContent(),initial);
    }
    console.log("Live scene changes for "+renderer+": "+measurements.join(", "));
    await click("#playAll");
    assert.equal(await scene(),"1");
    await page.keyboard.press("Escape");
    assert.equal(await scene(),"3");
    assert.equal(await page.locator("#playAll").getAttribute("aria-pressed"),"false");

    await click("#preview");
    assert.equal(await scene(),"5");
    await page.waitForFunction(() => Number(document.querySelector("#track").getAttribute("aria-valuenow")) > 0.2);
    const playing = expectChange(await sample(page, 100), await sample(page), renderer + " playback");
    await click("#preview");
    assert.equal(await scene(),"3");

    // Compare two gaps with animation off, so ambient movement cannot mask a
    // renderer that ignores the selected section of the recording.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const still = await sample(page);
    assert.ok(await page.locator("#playAll").isDisabled());
    assert.ok(still.equals(await sample(page)), renderer + " kept moving with reduced motion");
    const index = await page.locator("#gapIndex").textContent();
    await click("#next");
    assert.notEqual(await page.locator("#gapIndex").textContent(), index);
    const next = await sample(page, 450);
    const gap = expectChange(still, next, renderer + " gap selection");
    assert.ok(next.equals(await sample(page)), renderer + " restarted motion on gap selection");

    await page.emulateMedia({ reducedMotion: "no-preference" });
    expectChange(await sample(page, 300), await sample(page), renderer + " resumed motion");
    if (await page.locator("#motion").count()) {
      await click("#actions");
      await click("#motion");
      assert.equal(await page.locator("#motion").getAttribute("aria-pressed"), "false");
      assert.ok((await sample(page)).equals(await sample(page)), renderer + " ignored the motion switch");
    }
    assert.equal(await page.locator("#art").getAttribute("data-renderer"), renderer);
    assert.equal(await page.locator("#after").textContent(), duration, "Motion changed the edit");
    assert.deepEqual(errors, []);
    console.log("Pausefold " + renderer + " passed. Changed pixels at idle " + idle +
      ", during playback " + playing + ", after selecting a gap " + gap + ". Reduced motion stayed still.");
  } finally {
    await browser.close();
  }
}

await check("webgl");
await check("canvas");
