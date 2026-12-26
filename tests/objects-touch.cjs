// Mobile interaction checks use Chromium touch events, including simultaneous contacts.
const { chromium } = require("playwright-core");

const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const name = process.argv[2],
  base = process.argv.includes("--baseline"),
  out = process.env.O;
async function mobile() {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message.slice(0, 140));
    });
    page.setDefaultTimeout(5200);
    const get = (s) => page.locator(s).first(),
      act = (a) => get('[data-act="' + a + '"]'),
      tap = async (a) => {
        await act(a).tap();
        await wait(100);
      },
      wait = (ms) => page.waitForTimeout(ms),
      ev = (c) => page.evaluate(c);
    const resize = async (width, height) => {
      await page.setViewportSize({ width, height });
      await wait(200);
    };
    const shot = async (tag) => {
      await wait(220);
      await page.screenshot({
        path: join(out, name + (base ? "-old" : "") + "-" + tag + ".png"),
        animations: "disabled",
        scale: "css",
      });
    };
    const cdp = await page.context().newCDPSession(page);
    async function touch(type, ...points) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touch" + type,
        touchPoints: points.map(([x, y], id) => ({ x, y, id })),
      });
    }
    async function swipe(x, y, X, Y) {
      await touch("Start", [x, y]);
      for (let i = 1; i <= 6; i++) await touch("Move", [x + ((X - x) * i) / 6, y + ((Y - y) * i) / 6]);
      await touch("End");
      await wait(200);
    }
    async function report() {
      let r = await ev(
        `(()=>{const btns=[...document.querySelectorAll('[role=button],[role=slider]')].filter(e=>e.offsetWidth&&e.getAttribute('aria-disabled')!=='true'),bad=btns.filter(e=>e.offsetWidth<40||e.offsetHeight<40);return {width:innerWidth,height:innerHeight,document:document.documentElement.scrollWidth,scroll:document.documentElement.scrollHeight,short:bad.length,buttons:btns.length,problems:bad.slice(0,7).map(e=>[e.dataset.act||e.dataset.range,e.offsetWidth,e.offsetHeight])}})()`,
      );
      console.log(name, JSON.stringify(r));
      if (!base) {
        assert(r.document <= r.width + 1, "Horizontal overflow");
        assert.equal(r.short, 0, "Small tap targets");
      }
    }
    const type = async (k, v) => get('[data-key="' + k + '"]').fill(String(v));
    const entry =
      process.env.PACKAGE_ROOT && !base
        ? join(process.env.PACKAGE_ROOT, name, "index.html")
        : join(base ? process.env.BASELINE : out, name + ".html");
    await page.goto(pathToFileURL(entry).href);
    await page.waitForSelector("[data-act=cove]");
    await wait(330);
    await shot("phone");
    for (let [w, h] of [
      [390, 844],
      [320, 568],
      [360, 640],
      [375, 667],
      [430, 932],
      [568, 320],
      [667, 375],
      [844, 390],
    ]) {
      await resize(w, h);
      await report();
      if (w === 320 || w === 844 || w === 568) await shot("phone" + w);
    }
    if (!base) {
      await resize(390, 844);
      await ev("document.documentElement.dataset.coveTheme='dark'");
      await shot("darkPhone");
      await ev("document.documentElement.dataset.coveTheme='light'");
      await shot("lightPhone");
      await ev("delete document.documentElement.dataset.coveTheme");
      await tap("cove");
      assert(await ev("document.querySelector('#app').inert"));
      await tap("close");
      await require("./" + name.toLowerCase() + "-touch.cjs")({
        page,
        act,
        get,
        ev,
        tap,
        wait,
        resize,
        shot,
        touch,
        swipe,
        type,
        assert,
        report,
      });
    }
    assert.deepEqual(errors, []);
    console.log(name, "phone OK");
  } finally {
    await browser.close();
  }
}
mobile().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
