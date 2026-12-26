// Run with a recent coveapp CLI and Chrome. The clock is fixed only in the test browser.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { setTimeout: wait } = require("node:timers/promises");
const { chromium } = require("playwright-core");
const cli = process.env.COVE_APP_CLI || "/Applications/Cove.app/Contents/MacOS/coveapp";
const pkg = process.env.DINER_PACKAGE || path.resolve(__dirname, "../versions/0.1.1/package");
const size = { width: 1280, height: 800 };
let step = "preview launch";

async function exercise(page, url) {
  let errors = 0;
  page.on("pageerror", () => errors++);
  page.setDefaultTimeout(6000);
  const at = (hours, minutes) => page.clock.setFixedTime(new Date(2026, 11, 26, hours, minutes, 0, 0));
  // Observe the audio actually scheduled in the sandbox, including
  // the case where two dishes are due and only one is plated.
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      globalThis.testPlayer = this;
      return play.apply(this, args);
    };
    globalThis.kitchenSounds = [];
    AudioBufferSourceNode.prototype.start = function (...args) {
      const offsets = globalThis.DinerCues?.offsets || {};
      const key = Object.keys(offsets).find((name) => offsets[name][0] === args[1]);
      if (key) globalThis.kitchenSounds.push(key);
      return start.apply(this, args);
    };
  });
  const sounds = () => find("#tools").evaluate(() => globalThis.kitchenSounds);
  await at(18, 25);
  await page.goto(url);
  const frame = page.frameLocator("iframe#app");
  const find = (sel) => frame.locator(sel);
  const click = (sel) => {
    step += " " + sel;
    return find(sel + ":visible")
      .first()
      .click();
  };
  const action = (name) => click("[data-act=" + name + "]");
  const close = () => click("#close");
  const choose = async (trigger, label) => {
    await trigger.click();
    await frame.getByRole("option", { name: label, exact: true }).click();
    assert.equal(await trigger.innerText(), label);
  };
  const submit = async () => {
    await click("dialog [data-submit]");
    step += " hidden";
    await find("dialog").waitFor({ state: "hidden" });
  };
  const clock = async (value) => {
    await find(".digits").filter({ hasText: value }).waitFor();
  };
  async function resize(width, height) {
    await page.locator("iframe#app").evaluate(
      (el, s) => {
        el.style.cssText = "border:0;width:" + s.width + "px;max-width:none;height:" + s.height + "px";
      },
      { width, height },
    );
    await wait(240);
    assert.ok(await find("html").evaluate((el, w) => el.clientWidth === w && el.scrollWidth <= w + 1, width));
  }
  step = "draft";
  await clock("18:30");
  assert.equal(await find(".dish").count(), 3);
  for (const width of [320, 375, 800, 1280]) await resize(width, 800);
  step = "quick menus";
  const menus = () => click("#actions [data-act=menu]");
  const chooseDinner = async (ref) => {
    await action("library");
    await click("[data-act=dinner][data-ref=" + ref + "]");
    await action("usePicks");
  };
  step = "typed order and quick start";
  await menus();
  assert.equal(await find(".picked").count(), 0);
  await find(".entry textarea").fill("Rice, Steak, Greens");
  assert.equal(await find(".previewDishes > span").count(), 3);
  assert.match(await find(".total").innerText(), /30/);
  assert.match(await find("[data-act=cookNow]").innerText(), /Rice/i);
  await action("cookNow");
  await find("[data-kind=rice] .count").waitFor();
  await page.clock.setFixedTime(new Date(2026, 11, 26, 18, 26, 10));
  await find("#diner[data-waiting]:not([data-dancing])").waitFor();
  await action("focus");
  for (const width of [320, 390, 1280]) {
    await resize(width, width === 320 ? 568 : 780);
    assert.ok(await find("#actions").evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight));
  }
  const countBells = async () => (await sounds()).filter((name) => name === "bell").length;
  const bells = await countBells();
  await at(18, 38);
  await find("#diner[data-check]").waitFor();
  await wait(180);
  assert.equal(await countBells(), bells + 1);
  for (const [seconds, count] of [
    [16, 2],
    [46, 3],
    [57, 3],
  ]) {
    await page.clock.setFixedTime(new Date(2026, 11, 26, 18, 38, seconds));
    await wait(690);
    assert.equal(await countBells(), bells + count);
  }
  await action("start");
  await clock("12:00");
  await action("focus");
  await action("settings");
  await click("dialog [data-act=blank]");
  await action("replace");
  await find("dialog").waitFor({ state: "hidden" });
  await at(18, 25);
  step = "quick menus";
  await menus();
  await chooseDinner("japan");
  await find(".dish")
    .filter({ hasText: /Teriyaki chicken/ })
    .waitFor();
  assert.equal(await find(".dish .plateArt").count(), 2);
  await action("now");
  await find("[data-kind=rice] .count").waitFor();
  await click("#add [data-act=menu]");
  await chooseDinner("west");
  await find("[data-act=replace]").waitFor();
  await close();
  await find("[data-kind=rice] .count").waitFor();
  await action("undo");
  await find("[data-act=now]").waitFor();
  await menus();
  await chooseDinner("west");
  await find(".dish")
    .filter({ hasText: /Roast vegetables/ })
    .waitFor();
  assert.equal(await find(".dish .plateArt").count(), 3);
  await find(".dish")
    .filter({ hasText: /Tomato pasta/ })
    .click();
  await click(".chooser summary");
  assert.equal(await find(".dishGrid .pick").count(), 50);
  const search = find(".chooser input[type=search]");
  await click(".chooser [data-group=seafood]");
  assert.equal(await find(".dishGrid .pick:visible").count(), 3);
  await search.fill("Steak");
  assert.equal(await find(".chooser .noMatch").isVisible(), true);
  await click(".chooser [data-group=all]");
  await search.fill("\u5bab\u7206\u9e21\u4e01");
  assert.equal(await find(".dishGrid .pick:visible").getAttribute("data-ref"), "kungpao");
  await search.fill("Steak");
  await click("[data-act=preset][data-ref=steak]");
  await find(".dish")
    .filter({ hasText: /Pan-seared steak/ })
    .waitFor();
  await menus();
  step = "mixed order";
  await action("browse");
  await click(".quickFilters [data-group=seafood]");
  assert.equal(await find(".quickDish:visible").count(), 3);
  await click(".quickFilters [data-group=all]");
  await action("browse");
  assert.equal(await find(".picked").count(), 0);
  await click("[data-repeat=current]");
  assert.equal(await find(".picked").count(), 3);
  await action("clearPicks");
  const entry = find(".entry textarea");
  const rows = find(".picked");
  await entry.fill("Steak, Greens, Sushi, Onigiri, Risotto");
  await action("addNames");
  assert.match(await find("#error").innerText(), /four/i);
  assert.equal(await rows.count(), 0);
  await entry.fill("Steak, Greens\nSushi\u3001Marinated mushrooms");
  await action("addNames");
  assert.equal(await rows.count(), 4);
  assert.equal(await find(".picked input:invalid").count(), 1);
  await find(".picked input:invalid").fill("12");
  await choose(rows.last().getByRole("combobox"), "Pot");
  for (const width of [320, 375, 1280]) {
    await resize(width, 800);
    assert.ok(await find(".sheet").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  }
  await action("usePicks");
  await find("dialog").waitFor({ state: "hidden" });
  assert.equal(await find(".dish").count(), 4);
  assert.equal(await find("#performance").isVisible(), true);
  assert.equal(await find(".dish .count").count(), 0);
  await menus();
  await click("[data-repeat=current]");
  const custom = rows.filter({ hasText: "Marinated mushrooms" });
  assert.equal(await custom.locator("select").inputValue(), "Pot");
  assert.equal(await custom.locator("input").inputValue(), "12");
  await custom.locator(".removePick").click();
  await entry.fill("Rice ball");
  await click(".quickDish");
  assert.equal(await rows.count(), 4);
  await action("library");
  await action("returnPad");
  assert.equal(await rows.count(), 4);
  await close();
  await find(".dish").filter({ hasText: "Marinated mushrooms" }).waitFor();
  await menus();
  assert.equal(await rows.count(), 0);
  await entry.fill("Udon, Salad, Marinated mushrooms 12 min");
  await action("usePicks");
  await find("dialog").waitFor({ state: "hidden" });
  await find(".dish").filter({ hasText: "Marinated mushrooms" }).waitFor();
  assert.equal(await find(".dish").count(), 3);
  step = "custom artwork";
  await menus();
  assert.equal(await rows.count(), 0);
  const pork = "\u56de\u9505\u8089",
    ramen = "\u62c9\u9762";
  await entry.fill(pork + " 1 min, " + ramen + " 10 min, Outer Space 4 min");
  await action("addNames");
  assert.equal(await rows.locator(".artButton .monogram").count(), 1);
  const art = (selector) => selector.locator("svg.plateArt").evaluate((el) => el.outerHTML);
  const first = await art(rows.first());
  const second = await art(rows.nth(1));
  assert.notEqual(first, second);
  await rows.first().locator(".artButton").click();
  assert.equal(await find(".artOptions button").count(), 50);
  await click(".artPicker [data-group=seafood]");
  assert.equal(await find(".artOptions button:visible").count(), 3);
  const replacement = await art(find("[data-art=fish]"));
  await click("[data-art=fish]");
  assert.equal(await art(rows.first()), replacement);
  assert.equal(await rows.first().locator("input").inputValue(), "1");
  await action("usePicks");
  await find("dialog").waitFor({ state: "hidden" });
  await page.reload();
  const savedDish = find(".dish").filter({ hasText: pork });
  assert.equal(await art(savedDish), replacement);
  assert.equal(await art(find(".dish").filter({ hasText: ramen })), second);
  await savedDish.click();
  await click(".artPreview button");
  await click(".autoArt");
  await submit();
  assert.equal(await art(savedDish), first);
  await menus();
  await chooseDinner("home");
  await clock("18:30");
  await page.reload();
  await clock("18:30");
  step = "music and silent dance";
  await action("music");
  await find("#tools[data-music=playing]").waitFor();
  await find("#diner[data-dancing]").waitFor();
  const beat = () => find("#tools").evaluate(() => globalThis.DinerRadio.beat());
  const firstBeat = await beat();
  await wait(400);
  assert.ok((await beat()) > firstBeat);
  step = "jukebox";
  const playing = (id) => find("#tools[data-music=playing][data-track=" + id + "]").waitFor();
  const endTrack = () =>
    find("#tools").evaluate(() => {
      const player = globalThis.testPlayer;
      player.currentTime = player.duration - 0.25;
    });
  await playing("swing");
  await action("jukebox");
  assert.equal(await find("[data-song]").count(), 5);
  await find("[data-mode=all][aria-pressed=true]").waitFor();
  await click("[data-song=keys]");
  await playing("keys");
  for (const next of ["strings", "mambo", "midnight", "swing"]) {
    await endTrack();
    await playing(next);
    assert.equal(await find("#tools").evaluate(() => globalThis.testPlayer.paused), false);
  }
  await action("jukebox");
  await click("[data-mode=one]");
  await find("[data-mode=one][aria-pressed=true]").waitFor();
  await click("[data-song=mambo]");
  await playing("mambo");
  await endTrack();
  await wait(850);
  assert.ok(
    await find("#tools").evaluate(() => {
      const player = globalThis.testPlayer;
      return player.loop && !player.paused && player.currentTime < 4;
    }),
  );
  await page.reload();
  await clock("18:30");
  await action("jukebox");
  await find("[data-song=mambo][aria-current=true]").waitFor();
  await find("[data-mode=one][aria-pressed=true]").waitFor();
  await click("[data-mode=all]");
  await find("[data-mode=all][aria-pressed=true]").waitFor();
  await click("[data-song=swing]");
  await playing("swing");
  step = "silent dance";
  await action("music");
  await find("#tools[data-music=paused]").waitFor();
  await action("settings");
  await find("[name=dance]").uncheck();
  await submit();
  await action("music");
  await find("#tools[data-music=playing]").waitFor();
  assert.equal(await find("#diner[data-dancing]").count(), 0);
  await action("settings");
  await find("[name=dance]").check();
  await submit();
  await action("adopt");
  await at(18, 30);
  await action("start");
  await at(18, 46);
  await action("start");
  step = "18:52";
  await at(18, 52);
  await clock("03:00");
  await find("#diner[data-dancing]").waitFor();
  assert.match(await find("#next").innerText(), /Check eggs in/i);
  assert.match(await find("[data-kind=rice]").innerText(), /08:00/);
  await click("[data-kind=greens]");
  await click("#notice [data-act=blocked]");
  assert.match(await find("#content").innerText(), /Wait for/i);
  await close();
  await action("extend");
  await clock("04:00");
  assert.match(await find("#slip").innerText(), /19:01/);
  assert.match(await find("[data-kind=rice]").innerText(), /08:00/);
  await action("undo");
  await clock("03:00");
  step = "pan handoff";
  await at(18, 55);
  await find("[data-act=swap]").waitFor();
  await find("#diner[data-check]:not([data-dancing])").waitFor();
  await action("settings");
  await action("dance");
  await find("#diner[data-check][data-dancing]").waitFor();
  await at(19, 0);
  await find("#diner[data-check]:not([data-dancing])").waitFor();
  await at(18, 55);
  await page.reload();
  await find("[data-act=swap]").waitFor();
  for (const width of [320, 820, 1280]) await resize(width, 800);
  await action("swap");
  await clock("05:00");
  assert.equal(await find("#actions [data-act=out]").count(), 0);
  await action("early");
  assert.match(await find("#content").innerText(), /05:00/);
  await close();
  await action("focus");
  assert.equal(await find("#diner[data-focus]").count(), 1);
  await action("focus");
  await at(19, 0);
  await find("#next")
    .filter({ hasText: /Also check Rice/ })
    .waitFor();
  for (let i = 0; i < 30 && !(await sounds()).includes("bell"); i++) await wait(50);
  const beforePlating = await sounds();
  assert.ok(beforePlating.includes("applause"));
  assert.ok(beforePlating.includes("bell"));
  await action("out");
  await find("#next")
    .filter({ hasText: /Check rice/ })
    .waitFor();
  const afterPlating = (await sounds()).slice(beforePlating.length);
  assert.ok(afterPlating.includes("bravo"));
  assert.ok(!afterPlating.includes("bell"));
  await action("out");
  await find("[data-act=serve]").waitFor();
  assert.ok(!(await sounds()).includes("ovation"));
  await action("serve");
  await find("[data-act=again]").waitFor();
  assert.ok((await sounds()).includes("fanfare"));
  assert.ok((await sounds()).includes("ovation"));
  await action("play");
  assert.equal((await sounds()).filter((name) => name === "fanfare").length, 2);
  step = "reuse dish estimates from a served dinner";
  await click("#add [data-act=menu]");
  assert.equal(await rows.count(), 0);
  await click(".quickDish");
  await entry.fill("Steak");
  await action("addNames");
  assert.equal(await rows.count(), 2);
  assert.match(await find(".total").innerText(), /About/);
  await close();
  await find("[data-act=again]").waitFor();
  step = "favorites";
  await click("#actions [data-act=saveFav]");
  await submit();
  await action("again");
  await find("[data-act=adopt]").waitFor();
  await click("#actions [data-act=menu]");
  await action("library");
  await action("useFav");
  await action("usePicks");
  step = "meal editor";
  await action("add");
  await find("[name=dish]").fill("Mushroom risotto");
  assert.equal(await find("[name=minutes]").inputValue(), "25");
  await find("[name=minutes]").fill("4");
  await find("[name=dish]").fill("Pho");
  assert.equal(await find("[name=minutes]").inputValue(), "4");
  assert.equal(await find("[name=station]").inputValue(), "Pot");
  await find("[name=dish]").fill("Bread & butter");
  await choose(find("[name=station] + .cv-choice"), "Other equipment…");
  await find("[name=custom]").fill("Toaster");
  await find("[name=minutes]").fill("4");
  await submit();
  assert.equal(await find(".dish").count(), 4);
  await find(".dish").last().click();
  await action("remove");
  step += " hidden";
  await find("dialog").waitFor({ state: "hidden" });
  await action("target");
  await click("[data-for=day]");
  await find(".cv-grid").waitFor();
  await page.keyboard.press("Escape");
  await find(".cv-popup").waitFor({ state: "detached" });
  await click("[data-for=at]");
  await click('.cv-clock [aria-label="Minute 15"]');
  await click(".cv-popup .cv-save");
  assert.match(await find("[data-for=at]").innerText(), /:15$/);
  await action("later");
  assert.match(await find("[data-for=at]").innerText(), /:25$/);
  await submit();
  step = "import and preferences";
  await click("#actions [data-act=menu]");
  await action("library");
  await action("paste");
  await find("textarea").fill("Rice - 32 min\nBroccoli 5 min\n<test> 4 minutes");
  await click("dialog [data-submit]");
  assert.equal(await find("[name=min0]").inputValue(), "32");
  await click("dialog [data-submit]");
  await action("replace");
  await find(".dish").filter({ hasText: "<test>" }).waitFor();
  await action("settings");
  await choose(find("[name=lang] + .cv-choice"), "\u7b80\u4f53\u4e2d\u6587");
  await find("[name=still]").check();
  await choose(find("[name=theme] + .cv-choice"), "Night");
  await submit();
  await find("html[lang=zh-Hans][data-night][data-static]").waitFor();
  await resize(320, 700);
  assert.equal(errors, 0);
}
async function run() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "diner-check-"));
  const descriptor = path.join(root, "launch.json");
  const child = spawn(
    cli,
    ["dev", pkg, "--no-open", "--launch-file", descriptor, "--data-dir", path.join(root, "preview")],
    { env: { ...process.env, COVE_DATA_DIR: path.join(root, "data") }, stdio: "ignore" },
  );
  let browser;
  try {
    for (let i = 0; !fs.existsSync(descriptor) && i < 100 && child.exitCode === null; i++) await wait(100);
    assert.ok(fs.existsSync(descriptor), "Set COVE_APP_CLI to a compatible Cove CLI");
    browser = await chromium.launch(
      process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
    );
    const page = await browser.newPage({ viewport: size });
    await exercise(page, JSON.parse(fs.readFileSync(descriptor)).url);
    console.log("Ding’s Diner passed the isolated Cove preview.");
  } finally {
    await browser?.close();
    if (child.exitCode === null) {
      child.kill();
      for (let i = 0; child.exitCode === null && i < 30; i++) await wait(50);
    }
    fs.rmSync(root, { recursive: true, force: true });
  }
}
// Playwright errors can contain a private launch URL. Report only the failing step.
run().catch((e) => {
  console.error("Diner preview failed during", step, e.name, e.stack?.match(/preview\.cjs:\d+/)?.[0]);
  process.exitCode = 1;
});
