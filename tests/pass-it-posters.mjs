// Offline browser checks for small codes on long and wide posters.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const pkg = new URL("../apps/cove/pass-it/versions/0.1.2/package/", import.meta.url);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome", headless: true });
const signup = "https://example.com/signup?s=park";
const map = "https://example.com/map?s=park#gate-a";

try {
  const page = await browser.newPage();
  for (const file of ["vendor/encode.js", "vendor/decode.js", "qr.js"]) {
    await page.addScriptTag({ path: fileURLToPath(new URL(file, pkg)) });
  }
  const result = await page.evaluate(async ({ signup, map }) => {
    const { encode, draw, decode, merge } = PassQR;
    const poster = (width, height, codes) => {
      const source = document.createElement("canvas");
      source.width = width;
      source.height = height;
      const ctx = source.getContext("2d");
      ctx.fillStyle = "#ffe";
      ctx.fillRect(0, 0, width, height);
      for (const [text, scale, x, y] of codes) {
        ctx.drawImage(draw(encode(text), document.createElement("canvas"), scale), x, y);
      }
      return { width, height, source };
    };
    const image = poster(1080, 4500, [[signup, 13, 90, 300], [map, 3, 610, 3900]]);
    const whole = await decode(image);
    const crop = await decode(image, { region: { x: .48, y: .81, width: .44, height: .14 } });
    const merged = merge(Object.freeze(crop), Object.freeze(whole));
    const tall = await decode(poster(1080, 8300, [[map, 4, 690, 7500]]));
    // A code crosses a tile boundary. The duplicated text on the right is
    // a second physical code and should survive both scanning and merging.
    const wide = await decode(poster(4500, 1080, [[map, 3, 1220, 500], [map, 3, 3940, 500]]));
    let windows = 0, cancellation;
    try {
      await decode({
        width: image.width, height: image.height,
        get source() { windows++; return image.source; },
      }, { cancelled: () => windows >= 2 });
    } catch (error) { cancellation = error.code; }
    return {
      whole, crop, merged, tall, wide, cancellation, windows,
      freshCoordinates: merged[1]?.points === crop[0]?.points,
      duplicateCount: merge(wide, wide).length,
    };
  }, { signup, map });
  const texts = hits => hits.map(hit => hit.text);
  assert.deepEqual(texts(result.whole), [signup, map]);
  assert.deepEqual(texts(result.crop), [map]);
  assert.deepEqual(texts(result.merged), [signup, map]);
  assert.ok(result.freshCoordinates);
  for (const hit of [result.whole[1], result.crop[0]]) {
    assert.ok(Math.abs(hit.points[0].x * 1080 - 622) < 2);
    assert.ok(Math.abs(hit.points[0].y * 4500 - 3912) < 2);
  }
  assert.deepEqual(texts(result.tall), [map]);
  assert.deepEqual(texts(result.wide), [map, map]);
  assert.ok(result.wide[0].points[0].x < .3 && result.wide[1].points[0].x > .85);
  assert.equal(result.duplicateCount, 2);
  assert.equal(result.windows, 2);
  assert.equal(result.cancellation, "CANCELLED");
  console.log("PASS IT! long poster and crop checks passed");
} finally {
  await browser.close();
}
