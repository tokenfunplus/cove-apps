// Run with PLAYWRIGHT_CORE set to the local Playwright Core module, no service or network required.
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const pkg = new URL("../apps/cove/pass-it/versions/0.1.2/package/", import.meta.url);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome", headless: true });
const page = await browser.newPage();
const errors = [];
const paths = [];
page.on("pageerror", error => errors.push(error.message));
try {
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== "https://engine.test") return route.abort();
    const path = url.pathname.slice(1);
    paths.push(path);
    if (path === "") {
      return route.fulfill({
        contentType: "text/html",
        headers: { "content-security-policy": "sandbox allow-scripts; default-src 'none'; script-src https://engine.test; img-src data:" },
        body: '<script src="vendor/encode.js"></script><script src="qr.js"></script>',
      });
    }
    if (["vendor/encode.js", "qr.js", "vendor/decode.js"].includes(path)) {
      return route.fulfill({ contentType: "text/javascript", body: await readFile(new URL(path, pkg)) });
    }
    return route.abort();
  });
  await page.goto("https://engine.test/");
  assert.ok(!paths.includes("vendor/decode.js"));
  const results = await page.evaluate(async () => {
    const { encode, draw, loadImage, decode } = PassQR;
    const raster = (text, scale = 6) => draw(encode(text), document.createElement("canvas"), scale);
    const blob = (canvas, type = "image/png") => new Promise(resolve => canvas.toBlob(resolve, type, 0.97));
    const scan = async (file, options) => {
      const image = await loadImage(file);
      try { return await decode(image, options); }
      finally { image.close(); }
    };
    const url = "https://example.com/road-trip?from=one%20two#meet";
    const roundTrips = [];
    for (const text of [url, " \n \u4f60\u597d\u{1f9ed} A\u0301\r\n", "\ufeffStart", "a".repeat(400), "a".repeat(1000), "a".repeat(2000)]) {
      const canvas = raster(text);
      const values = await scan(await blob(canvas));
      roundTrips.push([canvas.width, values.length === 1 && values[0].text === text]);
    }
    const poster = document.createElement("canvas");
    poster.width = 900;
    poster.height = 650;
    const ctx = poster.getContext("2d");
    const a = raster("A");
    const b = raster("B");
    ctx.drawImage(a, 80, 60);
    ctx.drawImage(b, 500, 50);
    ctx.save();
    ctx.translate(40 + a.width, 390);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(a, 0, 0);
    ctx.restore();
    ctx.filter = "invert(1)";
    ctx.drawImage(raster("C"), 680, 410);
    ctx.filter = "none";
    const multi = await scan(await blob(poster));
    const crop = await scan(await blob(poster), { region: { x: 0.5, y: 0, width: 0.4, height: 0.5 } });
    const webp = await scan(await blob(raster(url), "image/webp"));
    const jpg = await scan(await blob(raster(url), "image/jpeg"));
    // EXIF orientation 6 rotates the uncompressed frame clockwise by 90 degrees.
    const photo = document.createElement("canvas");
    photo.width = 420;
    photo.height = 300;
    const photoCtx = photo.getContext("2d");
    photoCtx.fillStyle = "white";
    photoCtx.fillRect(0, 0, photo.width, photo.height);
    photoCtx.drawImage(a, 0, 0);
    const jpeg = await blob(photo, "image/jpeg");
    const app1 = "ffe100224578696600004d4d002a00000008000101120003000000010006000000000000";
    const exif = Uint8Array.from(app1.match(/../g), hex => parseInt(hex, 16));
    const oriented = await loadImage(new Blob([jpeg.slice(0, 2), exif, jpeg.slice(2)], { type: jpeg.type }));
    const dimensions = [oriented.width, oriented.height];
    const rotated = await decode(oriented);
    oriented.close();
    const grid = document.createElement("canvas");
    grid.width = grid.height = a.width * 3;
    const gridCtx = grid.getContext("2d");
    for (let i = 0; i < 9; i++) gridCtx.drawImage(a, i % 3 * a.width, Math.floor(i / 3) * a.height);
    const capped = (await scan(await blob(grid))).length;
    const blank = await scan(await blob(document.createElement("canvas")));
    let cancelled;
    try { await scan(await blob(poster), { cancelled: () => true }); }
    catch (error) { cancelled = error.code; }
    return {
      roundTrips, multi, crop, webp: webp[0]?.text === url, jpg: jpg[0]?.text === url,
      dimensions, rotated, capped, blank, cancelled,
    };
  });
  assert.deepEqual(errors, []);
  assert.equal(paths.filter(path => path === "vendor/decode.js").length, 1);
  for (const [width, exact] of results.roundTrips) assert.ok(exact, "Round-trip mismatch at " + width + " px");
  assert.deepEqual(results.multi.map(hit => hit.text), ["A", "B", "A", "C"]);
  assert.deepEqual(results.crop.map(hit => hit.text), ["B"]);
  const origin = results.crop[0].points[0];
  assert.ok(Math.abs(origin.x * 900 - 524) < 2 && Math.abs(origin.y * 650 - 74) < 2);
  assert.ok(results.webp && results.jpg);
  assert.deepEqual(results.dimensions, [300, 420]);
  assert.equal(results.rotated[0].text, "A");
  assert.ok(results.rotated[0].points.every(point => point.x > 0.45 && point.y < 0.45));
  assert.equal(results.capped, 8);
  assert.deepEqual(results.blank, []);
  assert.equal(results.cancelled, "CANCELLED");
  console.log("PASS IT! offline QR browser checks passed");
} finally {
  await browser.close();
}
