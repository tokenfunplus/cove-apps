// Run with Node, Playwright Core, Chrome and Cove's coveapp CLI.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require("playwright-core");

const cli = process.env.COVE_APP_CLI || "/Applications/Cove.app/Contents/MacOS/coveapp";
const pkg = path.resolve(__dirname, "../../versions/1.0.2/package");
let step = "launching the isolated preview";

async function exercise(page, descriptor) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.name));
  page.setDefaultTimeout(4200);
  await page.goto(JSON.parse(fs.readFileSync(descriptor, "utf8")).url);
  const frame = page.frameLocator("iframe#app");
  const find = (q) => frame.locator(q),
    one = (q) => find(q + ":visible").first();
  const click = async (q) => {
    step = q;
    for (let attempt = 0; ; attempt++) {
      try {
        await one(q).scrollIntoViewIfNeeded();
        await page.waitForTimeout(90);
        await one(q).click();
        break;
      } catch (e) {
        if (attempt > 1 || !/detach|not attached/.test(e.message)) throw e;
      }
    }
  };
  const p = (key) => click("[data-p=" + key + "]"),
    a = (key) => click("[data-act=" + key + "]");
  const fit = async (name, sizes = [320, 390, 1050]) => {
    for (const w of sizes) {
      step = "checking " + name + " at " + w;
      await page
        .locator("iframe#app")
        .evaluate(
          (el, w) => (el.style.cssText = "border:0;width:" + w + "px;max-width:none;height:865px"),
          w,
        );
      await find("html").evaluate(async (root, w) => {
        const deadline = performance.now() + 1400;
        while (innerWidth !== w && performance.now() < deadline) await new Promise(requestAnimationFrame);
        await document.fonts.ready;
        await new Promise(requestAnimationFrame);
      }, w);
      const issues = await find("html").evaluate((el) =>
        [el, ...document.querySelectorAll("pour-panel[open]")]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => [e.nodeName, e.scrollWidth, e.clientWidth]),
      );
      if (issues.length) console.log(issues);
      assert.deepEqual(issues, []);
    }
  };
  await find("[data-p=barista]").waitFor();
  await fit("home");
  await p("scenes");
  await click('[data-p=scene][data-index="1"]');
  await find(".station .moment-1").waitFor();
  await p("gear");
  await find("#p-mill").fill("My grinder");
  await find("#p-mark").fill("18");
  await p("kit-save");
  await p("daily");
  await find(".p-review").waitFor();
  await a("cancel");
  await p("handoff");
  await p("receive");
  await p("clear-offer");
  await p("barista");
  await fit("barista");
  await click('[data-p=question][data-mode="1"]');
  await p("ask");
  await p("check-ai");
  assert.match(await find(".p-review").innerText(), /450 g/);
  await a("cancel");
  await a("start");
  await p("lock");
  assert.ok(await find("[data-act=pause]").isDisabled());
  await p("lock");
  await a("pause");
  await fit("paused timer");
  await page.reload();
  await p("continue");
  await find(".pour-art").waitFor();
  assert.match(await find(".clock-face").innerText(), /Paused/i);
  await a("stop");
  await a("confirm");
  await find(".station").waitFor();
  await a("beans");
  await a("bean-add");
  await fit("bag");
  await p("paste");
  await find(".p-label textarea").fill(
    "Name: Green Hills\nOrigin: Panama\nWashed\nLight roast\n250 g\nRoast date: 2025-01-29",
  );
  await p("fill");
  assert.equal(await find("[name=name]").evaluate((el) => el.value), "Green Hills");
  await find("input[name=cover]").setInputFiles(path.join(pkg, "daylight.webp"));
  await find(".label-shot").waitFor();
  await click(".p-private .pc-summary");
  await find("#price").fill("30");
  await find("[name=buyAgain]").click();
  await click("#bean-form [data-submit]");
  await find(".bag .pack-photo").waitFor();
  await click("[data-filter=again]");
  await a("bean-use");
  await p("lab");
  await p("create-lab");
  await fit("lab");
  for (let i = 0; i < 3; i++) {
    await click('[data-p=trial][data-index="' + i + '"]');
    await a(i === 1 ? "quick" : "log");
    await click('[data-n="' + (3 + i) + '"]');
    await click('[data-choice="3"]');
    await click(".p-taste .pc-summary");
    await find("#use-radar").click();
    await find(".axis")
      .first()
      .locator(`[data-step="${i + 2}"]`)
      .click();
    if (!i) await fit("tasting");
    await click("#params [data-submit]");
    await find(".j-entry").first().waitFor();
    await p("lab");
  }
  await find(".p-radar").first().waitFor();
  await find("[data-p=save-best]").waitFor();
  await p("save-best");
  await a("commit-recipe");
  await find("pour-panel[open]").waitFor({ state: "hidden" });
  await p("lab");
  await p("close-trial");
  await p("end-lab");
  await p("stats");
  await fit("month");
  await p("span");
  await fit("year");
  assert.match(await find(".stat-lines").innerText(), /USD 1.80/);
  await p("poster");
  step = "rendering PNG";
  await find("#report").waitFor();
  await page.waitForTimeout(300);
  assert.ok(await find("#report").evaluate((el) => el.toDataURL("image/png").length > 60000));
  await a("cancel");
  await a("learn");
  await p("lesson");
  await p("next-lesson");
  await fit("lesson");
  for (const key of ["kono", "matsuya", "kasuya"]) await click("[data-key=" + key + "]");
  await click("#tail");
  await click('.pc-menu [data-value="2"]');
  await a("cancel");
  await p("shape");
  await click('[data-p=section][data-index="1"]');
  await a("cancel");
  await p("map");
  await p("country");
  await find(".guide-land").waitFor();
  await p("ratio");
  await click('#cups [data-step="2"]');
  await p("convert");
  await a("theme");
  await a("locale");
  await click('[data-lang="zh"]');
  await fit("dark Chinese");
  assert.deepEqual(errors, []);
}

async function run() {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), "pour-smoke-"));
  const descriptor = path.join(data, "launch.json");
  const proc = spawn(
    cli,
    ["dev", pkg, "--data-dir", path.join(data, "preview"), "--no-open", "--launch-file", descriptor],
    { env: { ...process.env, COVE_DATA_DIR: data }, stdio: "ignore" },
  );
  const stopped = new Promise((resolve) => proc.once("close", resolve));
  let failed = false;
  proc.once("error", () => {
    failed = true;
  });
  try {
    for (let i = 0; i < 100 && !failed && proc.exitCode === null && !fs.existsSync(descriptor); i++) {
      await delay(100);
    }
    assert.ok(fs.existsSync(descriptor));
    step = "starting Chrome";
    const browser = await chromium.launch({ channel: "chrome", headless: true });
    try {
      const page = await browser.newPage({ locale: "en-US", viewport: { width: 1430, height: 1160 } });
      step = "loading the private preview";
      await exercise(page, descriptor);
      console.log("Pour preview passed");
    } finally {
      await browser.close();
    }
  } finally {
    if (proc.pid && proc.exitCode === null) proc.kill("SIGINT");
    const timer = setTimeout(() => proc.kill("SIGKILL"), 3000);
    await stopped;
    clearTimeout(timer);
    fs.rmSync(data, { recursive: true, force: true });
  }
}

run().catch(() => {
  // Browser diagnostics can include the private, single-use launch URL.
  console.error("Pour preview failed while " + step + ".");
  process.exitCode = 1;
});
