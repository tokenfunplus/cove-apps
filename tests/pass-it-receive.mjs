// Regression checks for selecting codes on a narrow poster preview.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome", headless: true });
const pkg = new URL("../apps/cove/pass-it/versions/0.1.2/package/", import.meta.url);
const page = await browser.newPage({ locale:"en-US", viewport:{ width:318, height:560 }, reducedMotion:"reduce" });
const errors = [];
page.on("pageerror", e => errors.push(e.message));
page.setDefaultTimeout(5000);
try {
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== "https://receive.test") return route.abort();
    if (url.pathname === "/cove-sdk.js") return route.fulfill({ contentType:"text/javascript", body:"" });
    return route.fulfill({ path:fileURLToPath(new URL(url.pathname.slice(1), pkg)) });
  });
  await page.goto("https://receive.test/index.html");
  await page.click("#receive");
  const links = ["https://example.com/signup", "https://example.com/map", "https://example.com/pass?token=fixture"];
  const upload = async (height, codes) => {
    const png = await page.evaluate(({ height, codes }) => {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, height);
      for (const [i, value] of codes.entries()) {
        const qr = PassQR.draw(PassQR.encode(value), document.createElement("canvas"), 6);
        ctx.drawImage(qr, 100 + i*300, height - 1070);
      }
      return canvas.toDataURL().split(",")[1];
    }, { height, codes });
    await page.setInputFiles("#imageFile", { name:"poster.png", mimeType:"image/png", buffer:Buffer.from(png,"base64") });
    await page.waitForFunction(() => !PassReceive.state.busy);
  };
  await upload(1920, links);
  const rows = page.locator("#scanList button");
  assert.equal(await rows.count(), 3);
  const marker = page.locator(".qr-target").nth(1);
  const rect = await marker.boundingBox();
  assert.ok(rect.width > 0 && rect.width < 20);
  await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
  assert.equal(await page.textContent("#resultText"), links[1]);
  assert.equal(await rows.nth(1).getAttribute("aria-pressed"), "true");
  await rows.nth(1).press("ArrowDown");
  assert.equal(await rows.nth(2).getAttribute("aria-pressed"), "true");
  assert.doesNotMatch(await page.locator("#photo").innerHTML(), /fixture/);
  assert.doesNotMatch(await page.textContent("#resultText"), /fixture/);
  await rows.first().click();
  assert.equal(await page.textContent("#resultText"), links[0]);
  await page.click("#next");
  assert.equal(await page.textContent("#resultText"), links[1]);

  // Focusing a crop preserves an explicit path back to the other results.
  await page.click("#crop");
  const edges = page.locator(".crop-edges input");
  for (const [i, edge] of [35,40,62,61].entries()) await edges.nth(i).fill(String(edge));
  await page.click("#body .primary");
  await page.waitForFunction(() => !PassReceive.state.busy);
  assert.equal(await rows.count(), 1);
  await page.click("#scanCount button");
  assert.equal(await rows.count(), 3);
  assert.equal(await page.textContent("#resultText"), links[1]);

  await upload(8300, links.slice(0,1));
  assert.equal(await rows.count(), 1);
  assert.equal(await page.locator("#scanCount button").count(), 0);
  await page.click("#crop");
  assert.ok((await page.locator(".crop-stage").boundingBox()).width >= 160);
  await edges.nth(1).fill("85");
  assert.ok(await page.locator(".crop-viewport").evaluate(el => el.scrollTop > 0));
  await page.keyboard.press("Escape");
  await page.click("#discard");
  assert.equal(await rows.count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS IT! Marker, list, privacy, crop history and long image checks passed.");
} finally {
  await browser.close();
}
