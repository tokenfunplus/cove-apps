// Run with Node and Playwright Core. Set CALCA_BASELINES to compare against an earlier run.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_CORE || "playwright-core",
);
const output = resolve(process.env.CALCA_SHOTS || ".artifacts/calca");
mkdirSync(output, { recursive: true });
const pkg = new URL(
  "../apps/cove/calca/versions/0.6.0/package/",
  import.meta.url,
);
const read = (name) => readFileSync(new URL(name, pkg), "utf8");
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "chrome",
  headless: true,
});
const errors = [];
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.on("pageerror", (e) => errors.push(e.message));
  // Seed the original notebook shape. Exercise migration without touching user data.
  const original = {
    sheets: [
      {
        title: "Weekend",
        symbol: "mountain",
        lines: [
          "People = 8",
          "Nights = 3",
          "Cabin = $480 * Nights",
          "Food = $45 * People",
          "Total = (Cabin + Food) / People",
        ],
      },
    ],
    active: 0,
  };
  let saved = JSON.stringify(original);
  let snapshot;
  await page.route("https://calca.invalid/**", async (route) => {
    const file = new URL(route.request().url()).pathname.slice(1);
    const sdk = `window.cove={ready:Promise.resolve(),actions:{register:(_,fn)=>window.share=fn},sql:{query:()=>[{data:${JSON.stringify(saved)}}],execute:(_,args)=>{window.saved=args[0];return {changes:1}},migrate:()=>{}},ui:{onContextChange:()=>{},getContext:()=>({snapshot:${JSON.stringify(snapshot)}})}};`;
    const types = {
      html: "text/html",
      js: "application/javascript",
      css: "text/css",
      svg: "image/svg+xml",
    };
    assert.match(file, /^[a-z-]+\.(html|js|css|svg)$/);
    await route.fulfill({
      contentType: types[file.split(".").pop()] + "; charset=utf-8",
      body: file === "cove-sdk.js" ? sdk : read(file),
    });
  });
  const act = (id) =>
    page
      .locator('[data-do="' + id + '"]:visible')
      .last()
      .click();
  async function open(surface, theme, width) {
    await page.setViewportSize({
      width,
      height: surface === "inline" ? 360 : 830,
    });
    await page.goto(
      "https://calca.invalid/" +
        (surface === "inline" ? "inline" : "index") +
        ".html",
    );
    await page.evaluate(
      ({ surface, theme }) =>
        Object.assign(document.documentElement.dataset, {
          coveSurface: surface,
          coveTheme: theme,
        }),
      { surface, theme },
    );
  }
  async function shot(name, card = false) {
    // Resizes trigger a measurement pass in the card before its next paint.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
    });
    const layout = await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.body.scrollWidth,
      height: document.querySelector(".ticket")?.offsetHeight,
    }));
    assert(layout.scroll <= layout.width, name + " has horizontal overflow");
    if (card) assert.equal(await page.locator(".ticket").count(), 1, name);
    if (card)
      assert(
        layout.height > 0 && layout.height <= 320,
        name + " does not fit the card",
      );
    const png = await page.screenshot({
      animations: "disabled",
      caret: "hide",
    });
    const path = join(output, name + ".png");
    if (process.env.CALCA_BASELINES) {
      const baseline = readFileSync(
        join(process.env.CALCA_BASELINES, name + ".png"),
      );
      const drift = await page.evaluate(
        async ([a, b]) => {
          const pixels = async (encoded) => {
            const picture = new Image();
            picture.src = "data:image/png;base64," + encoded;
            await picture.decode();
            const ctx = new OffscreenCanvas(
              picture.width,
              picture.height,
            ).getContext("2d");
            ctx.drawImage(picture, 0, 0);
            return ctx.getImageData(0, 0, picture.width, picture.height).data;
          };
          const first = await pixels(a),
            second = await pixels(b);
          if (first.length !== second.length) return 1;
          let changed = 0;
          for (let i = 0; i < first.length; i += 4)
            if (
              [0, 1, 2].some((k) => Math.abs(first[i + k] - second[i + k]) > 20)
            )
              changed++;
          return (changed * 4) / first.length;
        },
        [baseline.toString("base64"), png.toString("base64")],
      );
      if (drift > 0.005)
        errors.push(name + " changed by " + (drift * 100).toFixed(2) + "%");
    }
    writeFileSync(path, png);
  }
  for (const theme of ["light", "dark"]) {
    await open("page", theme, 1330);
    assert.equal(await page.locator("#number").innerText(), "$225.00");
    await shot(theme + "-page");
    await page.locator("#line0").fill("People = 9");
    await page.waitForFunction(() => !!window.saved);
    saved = await page.evaluate(() => window.saved);
    await open("panel", theme, 320);
    assert.equal(await page.locator("#line0").inputValue(), "People = 9");
    await shot(theme + "-panel");
    await act("what");
    await page.locator('[data-index="0"]').press("ArrowRight");
    const trial = await page.locator("#number").innerText();
    assert.equal(trial, "$189.00");
    await act("card");
    assert.equal(await page.locator("#number").innerText(), trial);
    assert.match(
      (await page.evaluate(() => window.share())).items[0].detail,
      /Trial.*189/,
    );
    await act("share-base");
    assert.equal(await page.locator("#number").innerText(), "$205.00");
    await act("closecard");
    assert.equal(await page.locator("#number").innerText(), trial);
    snapshot = await page.evaluate(() => window.share());
    await act("compare");
    await act("cmp-add");
    const plans = await page.evaluate(() => window.share());
    await open("inline", theme, 326);
    assert.equal(await page.locator("#number").innerText(), "$205.00");
    await page.locator('[data-index="0"]').press("ArrowRight");
    await act("ticket-detail");
    assert.match(await page.locator(".ledger-body").innerText(), /189.00/);
    await act("ticket-original");
    assert.match(await page.locator(".ledger-body").innerText(), /205.00/);
    await act("ticket-back");
    assert.equal(await page.locator("#number").innerText(), trial);
    await shot(theme + "-trial", true);
    await act("ticket-transfer");
    assert.match(
      await page.locator("#trial-lines").inputValue(),
      /People = 10/,
    );
    await act("ticket-back");
    await page.locator("#value0").fill("25");
    await page.locator("#value0").press("Enter");
    assert.equal(await page.locator("#number").innerText(), "$102.60");
    snapshot = plans;
    await open("inline", theme, 720);
    await page.selectOption("#base-plan", "1");
    await page.selectOption("#goal", "Low");
    assert.equal(await page.locator(".target").count(), 1);
    await shot(theme + "-plans", true);
    await page.setViewportSize({ width: 302, height: 360 });
    await shot(theme + "-plans-narrow", true);
    await act("ticket-detail");
    await shot(theme + "-details", true);
    saved = JSON.stringify(original);
  }
  assert.deepEqual(errors, []);
  console.log("Calca surface checks passed");
} finally {
  await browser.close();
}
