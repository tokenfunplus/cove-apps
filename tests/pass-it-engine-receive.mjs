// Exercises the real page offline. PLAYWRIGHT_CORE can point to a local installation.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome", headless: true });
const pkg = new URL("../apps/cove/pass-it/versions/0.1.2/package/", import.meta.url);
const page = await browser.newPage({ viewport: { width: 1320, height: 900 }, locale: "en-US" });
const errors = [];
const decoder = Promise.withResolvers();
page.on("pageerror", error => errors.push(error.message));

const settled = () => page.waitForFunction(() => !PassReceive.state.busy);
const result = () => page.locator("#resultText").textContent();
const state = () => page.evaluate(() => PassReceive.state);

try {
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== "https://receive.test") return route.abort();
    const path = url.pathname.slice(1);
    if (path === "cove-sdk.js") return route.fulfill({ contentType: "text/javascript", body: "" });
    if (!/^(assets\/|vendor\/)?[\w.-]+$/.test(path)) return route.abort();
    if (path === "vendor/decode.js") await decoder.promise;
    await route.fulfill({ path: fileURLToPath(new URL(path, pkg)) });
  });
  await page.goto("https://receive.test/index.html");
  await page.locator("#message").fill("Keep this draft");
  const png = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 730;
    canvas.height = 370;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#d4e9fa";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const [suffix, x] of [["a", 60], ["b", 400]]) {
      const matrix = PassQR.encode("https://example.com/" + suffix);
      ctx.drawImage(PassQR.draw(matrix, document.createElement("canvas"), 8), x, 60);
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    const transfer = new DataTransfer();
    transfer.items.add(new File([blob], "poster.png", { type: blob.type }));
    document.dispatchEvent(new ClipboardEvent("paste", {
      bubbles: true, cancelable: true, clipboardData: transfer,
    }));
    return canvas.toDataURL().split(",")[1];
  });
  // Hold the lazy decoder request until an actual cancellation click.
  await page.waitForFunction(() => PassReceive.state.hasImage);
  await page.locator("#cancelRead").click();
  assert.equal((await state()).error, "CANCELLED");
  decoder.resolve();
  await page.locator("#draft").click();
  await settled();
  assert.equal(await result(), "https://example.com/a");
  assert.equal(await page.locator(".qr-target").count(), 2);
  await page.locator("#selectLink").click();
  assert.equal(await page.evaluate(()=>getSelection().toString()),"https://example.com/a");
  await page.locator(".qr-target").first().press("ArrowRight");
  assert.equal(await result(), "https://example.com/b");
  await page.locator("#next").click();
  assert.equal(await result(), "https://example.com/a");
  await page.locator(".qr-target").last().click();
  assert.equal((await state()).index, 1);

  await page.setViewportSize({ width: 320, height: 480 });
  await page.locator("#crop").click();
  const box = await page.locator(".crop-stage").boundingBox();
  assert.ok(box && box.x >= 0 && box.x + box.width <= 320);
  await page.mouse.move(box.x + box.width * .5, box.y + box.height * .01);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .99, box.y + box.height * .96, { steps: 8 });
  await page.mouse.up();
  await page.locator("#body .primary").click();
  await settled();
  assert.equal(await result(), "https://example.com/b");
  assert.equal((await state()).results.length, 1);
  const preview = await page.locator("#preview").boundingBox();
  const highlight = await page.locator(".qr-target").boundingBox();
  assert.ok(Math.abs((highlight.x - preview.x) / preview.width - (400 + 4 * 8) / 730) < .02);

  // Empty keyboard-only selection, then recover from the original image.
  await page.locator("#crop").click();
  await page.locator('.crop-edges input[aria-label="Left"]').press("End");
  await page.locator("#body .primary").click();
  await settled();
  assert.equal((await state()).error, "NO_CODE");
  assert.equal(await result(), "");
  await page.locator("#draft").click();
  await settled();
  assert.equal((await state()).results.length, 2);

  const invalid = page.waitForEvent("filechooser");
  await page.locator("#replace").click();
  await (await invalid).setFiles({ name: "bad.png", mimeType: "image/png", buffer: Buffer.from("invalid image") });
  await page.locator("#notice").waitFor({ state: "visible" });
  assert.equal((await state()).results.length, 2);
  await page.locator("#discard").click();
  assert.equal((await state()).hasImage, false);
  const chooser = page.waitForEvent("filechooser");
  await page.locator("#pick").click();
  await (await chooser).setFiles({ name: "poster.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await settled();
  assert.equal((await state()).results.length, 2);
  await page.locator("#discard").click();

  // A late drop must not replace the cleared image or the user's Send draft.
  await page.evaluate(async base64 => {
    const files = new DataTransfer();
    const png = Uint8Array.from(atob(base64), ch => ch.charCodeAt(0));
    files.items.add(new File([png], "picture.png", { type: "image/png" }));
    document.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: files }));
    if (!PassReceive.state.busy) throw new Error("Drop did not start a read");
    document.getElementById("discard").click();
  }, png);
  await page.locator("#send").click();
  await page.locator("#receive").click();
  assert.equal((await state()).hasImage, false);
  assert.equal(await page.locator(".qr-target").count(), 0);
  await page.locator("#send").click();
  assert.equal(await page.locator("#message").inputValue(), "Keep this draft");
  assert.deepEqual(errors, []);
  console.log("PASS IT! Receive page checks passed");
} finally {
  decoder.resolve();
  await browser.close();
}
