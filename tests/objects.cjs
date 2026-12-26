const { chromium } = require("playwright-core"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  sharp = require("sharp");
const { pathToFileURL } = require("node:url");
const name = process.argv[2],
  out = process.env.O || process.cwd();
async function main() {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--disable-background-networking", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1260, height: 822 } }),
      errors = [];
    page.on("pageerror", (e) => {
      console.log(e.message, e.stack?.slice(0, 300));
      errors.push(e.message);
    });
    page.on("console", (e) => {
      if (e.type() === "error") console.log(e.text().slice(0, 230));
    });
    const get = (s) => page.locator(s).first(),
      click = async (a) => get('[data-act="' + a + '"]').click({ timeout: 2800 }),
      wait = (ms) => page.waitForTimeout(ms),
      ev = (code) => page.evaluate(code),
      type = async (k, v) => get('[data-key="' + k + '"]').fill(String(v), { timeout: 2500 }),
      shot = async (s = "", width = 900) => {
        await wait(320);
        let b = await page.screenshot({ animations: "disabled" });
        await sharp(b)
          .resize(width)
          .png()
          .toFile(out + "/" + name + s + ".png");
      },
      resize = (width, height = 830) => page.setViewportSize({ width, height }),
      drag = async (s, x, y, dx, dy) => {
        let b = await get(s).boundingBox();
        await page.mouse.move(b.x + x * b.width, b.y + y * b.height);
        await page.mouse.down();
        await page.mouse.move(b.x + x * b.width + dx, b.y + y * b.height + dy, { steps: 6 });
        await page.mouse.up();
      };
    await page.goto(pathToFileURL(out + "/" + name + ".html").href);
    await wait(380);
    if (process.argv[3] === "look") {
      await shot();
      await resize(390);
      await shot("-small", 390);
    } else
      await require("./" + name.toLowerCase() + "-objects.cjs")({
        page,
        get,
        ev,
        click,
        wait,
        type,
        shot,
        resize,
        drag,
        assert,
      });
    assert.deepEqual(errors, []);
    console.log(name, "OK");
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
