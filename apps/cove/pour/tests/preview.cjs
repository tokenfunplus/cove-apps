// Run with Node, Playwright Core, Chrome and Cove's coveapp CLI.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require("playwright-core");

const cli = process.env.COVE_APP_CLI || "/Applications/Cove.app/Contents/MacOS/coveapp";
const pkg = path.resolve(__dirname, "../versions/0.4.2/package");
let step = "launching the isolated preview";

async function exercise(page, descriptor) {
  let pageErrors = 0;
  page.on("pageerror", () => {
    pageErrors++;
  });
  page.setDefaultTimeout(8000);
  await page.goto(JSON.parse(fs.readFileSync(descriptor, "utf8")).url);
  const frame = page.frameLocator("iframe#app");
  const find = (selector) => frame.locator(selector);
  const click = async (selector) => {
    const target = find(selector + ":visible").first();
    // The outer preview and its embedded view scroll independently. Settle
    // both before the pointer hit test, especially just after resizing.
    await target.scrollIntoViewIfNeeded();
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    await target.click();
  };
  // Let the newly loaded frame receive keyboard focus without relying on
  // the preview host's previous scroll position or iframe bounds.
  async function reopenFinder() {
    await page.reload();
    const button = find(".station [data-act=recommend]");
    await button.waitFor();
    await button.press("Enter");
    await find(".match").waitFor();
  }
  const save = () => click("#params .form-actions button.primary");
  const note = "Stone fruit, sweet finish";
  const bean = "Preview Highlands";
  async function widths(view, sizes) {
    for (const width of sizes) {
      step = "checking " + view + " at " + width + " px";
      await page.locator("iframe#app").evaluate((el, w) => {
        el.style.cssText = "border:0;width:" + w + "px;max-width:none;height:875px";
      }, width);
      const fits = await find("html").evaluate(async (root, target) => {
        // Chrome may deliver iframe resize events later than the next paint in the host.
        const deadline = performance.now() + 3000;
        while (root.clientWidth !== target && performance.now() < deadline) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
        }
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return [
          root.clientWidth,
          root.scrollWidth,
          ...Array.from(
            root.querySelectorAll("dialog[open]"),
            (dialog) => dialog.scrollWidth <= dialog.clientWidth + 1,
          ),
        ];
      }, width);
      assert.equal(fits[0], width);
      assert.ok(fits[1] <= width + 1 && fits.slice(2).every(Boolean));
    }
  }

  async function checkLandscape(origin) {
    step = "checking the " + origin + " illustration";
    return find("body").evaluate(async (body, expected) => {
      const sky = getComputedStyle(body, "::before").backgroundImage;
      const land = getComputedStyle(body, "::after").backgroundImage;
      const dark = document.documentElement.dataset.appearance === "dark";
      const topic = body.querySelector(".guide-land");
      const phone = body.querySelector(".story-info, .match-lot");
      const ritual = expected === "japan" && body.querySelector(".station");
      const file = ritual ? (dark ? "twilight.webp" : "ritual.webp") : expected + ".webp";
      if (body.dataset.scene !== expected || !land.includes(file)) throw new Error("Unexpected origin");
      if (!sky.includes("bough.webp")) throw new Error("Unexpected page decoration");
      const relief = getComputedStyle(body, "::after").filter;
      if (!ritual && !relief.includes("#paper-relief")) throw new Error("Missing print relief");
      if (topic && getComputedStyle(topic).backgroundImage !== land)
        throw new Error("Stale guide illustration");
      if (phone && window.innerWidth < 740 && getComputedStyle(phone, "::before").backgroundImage !== land)
        throw new Error("Unexpected narrow layout illustration");
      const assets = [file, "bough.webp"];
      if (!ritual && body.querySelector(".station")) {
        const narrow = window.innerWidth < 740;
        const still = body.querySelector(narrow ? ".story-info" : ".station");
        if (
          !getComputedStyle(still, narrow ? "::after" : "::before").backgroundImage.includes(
            "implements.webp",
          )
        )
          throw new Error("Missing foreground");
        assets.push("implements.webp");
      }
      for (const src of assets) {
        const image = new Image();
        image.src = src;
        await image.decode();
        if (image.naturalWidth < 800) throw new Error("Landscape resolution is too low");
      }
      return dark;
    }, origin);
  }

  step = "opening the brew page";
  await find("#main").waitFor();
  await find("[data-act=quick]:visible").first().waitFor();
  const initialLandscape = await checkLandscape("coffee");
  step = "checking the wave pattern and decorative marks";
  assert.ok(
    await find("[data-act=start]").evaluate(async (button) => {
      if (!getComputedStyle(button).backgroundImage.includes("waves.svg")) return false;
      const tile = new Image();
      tile.src = "waves.svg";
      await tile.decode();
      return tile.naturalWidth > 0;
    }),
  );
  assert.equal(await find(".plan .crest[aria-hidden=true]").count(), 2);
  await widths("the brew page", [320, 390]);
  await checkLandscape("coffee");
  await widths("the brew page", [1050]);

  const narrow = () =>
    page.locator("iframe#app").evaluate((el) => {
      el.style.cssText = "border:0;width:320px;max-width:none;height:640px";
    });
  const unobstructed = (el) => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
  };
  step = "checking keyboard focus above the save bar";
  await narrow();
  await click("[data-act=quick]");
  await find("#params [name=grind]").press("Tab");
  const dose = find("#params [name=dose]");
  assert.ok(await dose.evaluate((el) => el === document.activeElement));
  assert.ok(await dose.evaluate(unobstructed));
  step = "parsing a water-first note";
  await find("input[name=note]").fill("150g water 10g coffee 2m");
  await click("[data-act=parse]");
  assert.equal(await dose.inputValue(), "10");
  assert.equal(await find("input[name=water]").inputValue(), "150");
  assert.equal(await find("input[name=duration]").inputValue(), "2:00");
  assert.match(await find("#parsed").innerText(), /10 g coffee/);
  await widths("the quick log", [1050]);
  step = "parsing a quick log";
  await find("input[name=note]").fill("Origami 16g 93°C 40/140/256 2:35");
  await click("[data-act=parse]");
  assert.equal(Number(await find("input[name=dose]").inputValue()), 16);
  assert.equal(Number(await find("input[name=water]").inputValue()), 256);
  assert.equal(Number(await find("input[name=temp]").inputValue()), 93);
  await find("input[name=bean]").fill(bean);
  await find("textarea[name=notes]").fill(note);
  await click('[data-n="4"]');
  await widths("the quick log", [320, 960]);

  step = "saving the first brew";
  await save();
  await find(".j-entry").first().waitFor();
  assert.equal(await find(".j-entry").count(), 1);
  await widths("the journal", [320, 390, 1050]);

  step = "checking persistence after a full reload";
  await page.reload();
  await click("[data-act=journal]");
  await find(".j-entry").first().waitFor();
  assert.equal(await find(".j-entry").count(), 1);
  assert.ok((await find(".j-entry").innerText()).includes(bean));
  assert.equal((await find(".j-entry .j-rating").innerText()).trim(), "4");

  step = "checking saved brew details";
  await find(".j-search input").fill("Highlands");
  await find(".j-tools select").selectOption({ label: bean });
  await click(".j-favorites");
  await click(".j-entry");
  const details = find(".j-dialog[open]");
  await details.waitFor();
  assert.ok((await details.innerText()).includes(note));
  assert.match(await details.innerText(), /Origami/);
  assert.deepEqual(await details.locator(".j-steps tbody td:last-child").allInnerTexts(), [
    "40 g",
    "140 g",
    "256 g",
  ]);
  await widths("the saved brew", [320, 900]);

  step = "correcting the note in place";
  await click("[data-j=edit]");
  const updated = "Apricot with a clean finish";
  await find("textarea[name=notes]").fill(updated);
  await save();
  await find(".j-entry").filter({ hasText: updated }).waitFor();
  assert.equal(await find(".j-entry").count(), 1);
  assert.equal(await find(".j-search input").inputValue(), "Highlands");
  assert.equal(await find(".j-tools option:checked").innerText(), bean);
  assert.equal(await find(".j-favorites").getAttribute("aria-pressed"), "true");

  step = "checking the reviewed brew in the simulated Chat draft";
  await page.locator("#runAction").click();
  const choice = page.locator("#actionResult label").filter({ hasText: bean });
  await choice.locator("input").check();
  await page.locator("#actionResult button").click();
  assert.ok((await page.locator("#draft").inputValue()).includes(updated));
  const act = (name) => click('[data-act="' + name + '"]');
  step = "adding a bag in the sandbox";
  await act("beans");
  await act("bean-add");
  await find("#bean-form input[name=name]").fill(bean);
  assert.ok(await find("#bean-form [name=includeUnlinked]").isChecked());
  await find("#bean-form input[name=weight]").fill("250");
  await find("#bean-form input[name=variety]").fill("Gesha");
  await find("#bean-form input[name=origin]").fill("Panama");
  await find("#bean-form select[name=process]").selectOption("Washed");
  await click("#bean-form [data-submit]");
  await find(".bag-left").filter({ hasText: "234 g" }).waitFor();
  step = "keeping accepted history across bag renames";
  for (const name of [bean + " Winter", bean]) {
    await act("bean-edit");
    await find("#bean-form [name=name]").fill(name);
    await click("#bean-form [data-submit]");
    await find("#bean-form").waitFor({ state: "hidden" });
    await find(".bag-left").filter({ hasText: "234 g" }).waitFor();
  }
  await act("bean-repeat");
  await checkLandscape("panama");

  step = "scaling the previous brew and correcting an invalid pour";
  await act("adjust");
  await find("input[name=dose]").fill("20");
  await find("input[name=dose]").blur();
  assert.equal(await find("input[name=water]").inputValue(), "320");
  await find(".stage-edit input[type=number]").last().fill("310");
  await save();
  await find("#params .warning:visible").waitFor();
  await find(".stage-edit input[type=number]").last().fill("320");
  await save();
  await find("#params:visible").waitFor({ state: "hidden" });
  assert.match(await find(".stage strong").last().innerText(), /320/);
  await act("save-recipe");
  await find("#modal input[name=name]").fill("Weekend");
  await act("commit-recipe");
  await find("#modal[open]").waitFor({ state: "hidden" });
  await act("recipes");
  await widths("recipes", [320, 780]);
  await click(".recipe-row [data-act=select-recipe]");
  assert.equal((await find("h1").innerText()).trim(), "Weekend");

  step = "trying the timer without a save";
  await act("start");
  await find(".live").waitFor();
  assert.deepEqual(await find(".pour-delta").allTextContents(), ["Add +50 g", "Add +125 g", "Add +145 g"]);
  await widths("the active timer", [320, 390, 1024]);
  await act("pause");
  await find(".clock-face").filter({ hasText: "Paused" }).waitFor();
  await act("pause");
  await act("stop");
  await act("confirm");
  await find(".station").waitFor();

  step = "comparing two brews";
  await act("log");
  await click(".brew-review summary");
  await find("input[name=temp]").fill("90");
  await save();
  await find(".j-entry").nth(1).waitFor();
  await click("[data-j=compare]");
  await widths("comparison", [320, 1080]);
  assert.ok((await find(".j-diff .j-change").count()) >= 2);
  await click("[data-j=close]");

  step = "switching the journal illustration with the bean filter";
  await find(".j-tools select").selectOption({ label: bean });
  await checkLandscape("panama");
  await find(".j-tools select").selectOption("");
  await checkLandscape("coffee");

  step = "checking deletion, undo and inventory";
  await click(".j-entry");
  await click("[data-j=remove]");
  await act("confirm");
  await find("[data-act=undo]").waitFor();
  assert.equal(await find(".j-entry").count(), 1);
  await narrow();
  await click("nav [data-act=brew]");
  await find(".station [data-act=start]").waitFor();
  assert.ok(await find(".station [data-act=start]").evaluate(unobstructed));
  await act("undo");
  await find("#toast").filter({ hasText: "Restored" }).waitFor();
  await act("journal");
  await widths("undo", [1050]);
  await find(".j-entry").nth(1).waitFor();
  await act("beans");
  await find(".bag-left").filter({ hasText: "214 g" }).waitFor();

  step = "matching a recipe to the saved bag and taste";
  await act("recommend");
  assert.equal(await find("#match-bag option:checked").textContent(), bean);
  assert.equal(await find("[data-taste]").count(), 6);
  assert.equal(await find("[data-taste][aria-pressed=true]").getAttribute("data-taste"), "balanced");
  await checkLandscape("panama");
  assert.equal(await find("[data-act=match-option]").count(), 2);
  assert.equal(await find(".taste svg").count(), 6);
  await click("[data-taste=floral]");
  const pick = find(".match-lead h2");
  assert.match(await pick.innerText(), /Du Jianing/);
  const reason = await find(".match-reason").innerText();
  for (const term of [/floral/i, /Gesha/, /Panama/, /washed/i]) assert.match(reason, term);
  await click('[data-act=match-option][data-index="1"]');
  assert.doesNotMatch(await pick.innerText(), /Du Jianing/);
  assert.equal(await find(".match-lead").getAttribute("data-rank"), "1");
  step = "keeping the selected alternative after a recipe review";
  const alternative = await pick.innerText();
  await act("match-setup");
  await act("recommend");
  assert.equal(await pick.innerText(), alternative);
  await click('[data-act=match-option][data-index="0"]');
  assert.match(await pick.innerText(), /Du Jianing/);
  await click('[data-act=match-option][data-index="2"]');
  assert.equal(await find(".match-lead").getAttribute("data-rank"), "2");
  await click("[data-taste=sweet]");
  assert.equal(await find(".match-lead").getAttribute("data-rank"), "0");
  assert.match(await pick.innerText(), /Kasuya/);
  assert.deepEqual((await find(".match-steps").innerText()).match(/\d+ g/g), [
    "50 g",
    "70 g",
    "90 g",
    "90 g",
  ]);
  await widths("the recommendation", [320, 390, 740, 1100]);
  step = "resizing a recommended 4:6 brew before starting";
  await act("resize-dose");
  const grams = find("#dose-form [name=dose]");
  await grams.fill("0.1");
  await click("#dose-form [data-submit]");
  await find("#dose-form .warning:visible").waitFor();
  await click('#dose-form [data-grams="15"]');
  assert.equal(await find("#dose-form output").innerText(), "225 g");
  await widths("the dose preview", [320, 390, 740, 1100]);
  await click("#dose-form [data-submit]");
  assert.match(await find(".match-reason").innerText(), /38 g/);
  // Only control Date. Resizing and hitting controls inside the host iframe depends on native paints.
  const brewStart = Date.now();
  await page.clock.setFixedTime(brewStart);
  await act("match-start");
  assert.deepEqual(await find(".stage strong").allTextContents(), ["38 g", "90 g", "158 g", "225 g"]);
  await page.clock.setFixedTime(brewStart + 41000);
  await find("#next.imminent").waitFor();
  await act("finish");
  assert.equal(await find("#params [name=water]").inputValue(), "");
  assert.equal(await find("#params [name=count]").inputValue(), "");
  await save();
  await find("#params .warning:visible").waitFor();
  await act("cancel");
  await act("stop");
  await act("confirm");

  step = "reopening the recipe finder from Brew after reload";
  await reopenFinder();
  step = "checking the saved taste after reload";
  assert.equal(await find("[data-taste][aria-pressed=true]").getAttribute("data-taste"), "sweet");
  assert.match(await pick.innerText(), /Kasuya/);
  assert.match(await find(".match-stock").innerText(), /214 g/);
  step = "starting the recommended timer directly";
  await act("match-start");
  await find(".live").waitFor();
  await checkLandscape("japan");
  assert.equal(await find(".session .eyebrow").first().textContent(), bean);
  assert.deepEqual(await find(".stage strong").allTextContents(), ["50 g", "120 g", "210 g", "300 g"]);
  step = "checking that an immediate finish cannot log the planned brew";
  await act("finish");
  for (const field of ["water", "count", "duration"])
    assert.equal(await find("#params [name=" + field + "]").inputValue(), "");
  await save();
  await find("#params .warning:visible").waitFor();
  await act("cancel");
  step = "stopping the recommended timer";
  await act("stop");
  await act("confirm");
  await find(".station").waitFor();

  step = "checking that stopping a recommended brew leaves the journal and inventory unchanged";
  await act("journal");
  assert.equal(await find(".j-entry").count(), 2);
  await act("beans");
  await find(".bag-left").filter({ hasText: "214 g" }).waitFor();
  await act("locale");
  await act("theme");
  await widths("localized bag list", [320, 760]);
  assert.notEqual(await checkLandscape("panama"), initialLandscape);
  await find('[lang="zh-CN"][data-appearance]').first().waitFor({ state: "attached" });
  await act("recommend");
  await checkLandscape("panama");
  await widths("the localized recommendation", [320, 390, 740, 1100]);
  await act("match-back");
  step = "looking up a saved bag and searching by alternate spelling";
  await act("bag-guide");
  assert.equal(await find("[data-card]").count(), 3);
  await find(".guide-title input").fill("Geisha");
  assert.match(await find(".plate").innerText(), /Gesha/);
  await widths("the coffee guide", [320, 390, 1024]);
  await checkLandscape("coffee");
  await click("[data-topic=origins]");
  for (const region of ["ethiopia", "kenya", "colombia", "brazil", "panama", "indonesia", "yunnan"]) {
    await click("[data-card][data-scene=" + region + "]");
    await checkLandscape(region);
  }

  const method = async (name) => {
    step = "using the " + name + " recipe";
    await click('nav [data-act="recipes"]');
    await click('[data-act="select-recipe"][data-id="' + name + '"]');
  };
  await method("du");
  assert.notEqual(await find("body").getAttribute("data-scene"), "japan");
  assert.deepEqual(await find(".stage strong").allTextContents(), ["60 g", "140 g", "190 g", "240 g"]);
  await method("kasuya");
  await act("tune");
  await click("[data-balance=sweet]");
  await click('[data-tail="2"]');
  await find('[data-balance="sweet"][aria-pressed=true]').waitFor();
  await find('[data-tail="2"][aria-pressed=true]').waitFor();
  await widths("tuning 4:6", [320, 1040]);
  step = "applying and rescaling the 4:6 recipe";
  await find('[data-act="apply-46"]').press("Enter");
  await find("#modal").waitFor({ state: "hidden" });
  assert.deepEqual(await find(".stage strong").allTextContents(), ["50 g", "120 g", "210 g", "300 g"]);
  await act("adjust");
  await find("input[name=dose]").fill("15");
  await find("input[name=dose]").blur();
  await save();
  await find("#modal").waitFor({ state: "hidden" });
  assert.deepEqual(await find(".stage strong").allTextContents(), ["38 g", "90 g", "158 g", "225 g"]);
  await method("kono");
  await checkLandscape("japan");
  await act("adjust");
  await find("[name=target]").fill("135");
  await click("#method-plan [data-submit]");
  await find("#modal").waitFor({ state: "hidden" });
  assert.deepEqual(await find(".cue-volume").allTextContents(), ["45 mL", "90 mL", "135 mL"]);
  await method("horiguchi");
  assert.equal(await find(".cues .stage").count(), 3);
  await method("matsuya");
  const restStart = brewStart + 60000;
  await page.clock.setFixedTime(restStart);
  await act("start");
  await act("next-cue");
  await find(".live .eyebrow").filter({ hasText: "2 / 4" }).waitFor();
  step = "keeping the Matsuya rest timer when reviewing the previous step";
  await page.clock.setFixedTime(restStart + 120000);
  await act("prev-cue");
  await act("next-cue");
  assert.match(await find("#next").innerText(), /(?:1:00|0:5\d)/);
  await widths("the Matsuya rest timer", [320, 1080]);
  await act("finish");
  await find("#params [name=bypassMl]").waitFor();
  await widths("the concentrate log", [320, 1030]);
  step = "recording measured concentrate and bypass";
  assert.equal(await find("[name=water]").inputValue(), "");
  await find("[name=water]").fill("94");
  await find("[name=duration]").fill("4:10");
  await find("[name=yieldMl]").fill("62");
  await find("[name=bypassMl]").fill("65");
  await save();
  await find(".j-entry").nth(2).waitFor();
  step = "checking the measured concentrate in the journal";
  const concentrate = find(".j-entry").filter({ hasText: /Matsuya|\u677e\u5c4b/ });
  await concentrate.click();
  const facts = await find(".j-facts").innerText();
  for (const part of ["94 g", "62 mL", "65 mL"]) assert.ok(facts.includes(part));
  step = "starting a new measured brew without reusing the last readings";
  await click(".j-dialog [data-j=repeat]");
  await act("start");
  await act("finish");
  for (const field of ["water", "yieldMl", "bypassMl"]) {
    assert.equal(await find("#params input[name=" + field + "]").inputValue(), "");
  }
  await act("cancel");
  await act("stop");
  await act("confirm");
  await act("locale");
  await method("classic-v60");
  step = "matching typed bag names and prefilling an unknown coffee";
  const choose = async (name) => {
    await act("choose-bean");
    await find("#bean-text").fill(name);
    await act("choose");
  };
  await choose("Other lot");
  await act("recommend");
  assert.equal(await find("#bean-form [name=name]").inputValue(), "Other lot");
  await find("#bean-form [name=weight]").fill("12");
  await click("#bean-form [data-submit]");
  await find("#match-bag").waitFor();
  step = "prefilling a quick log from the displayed recommendation";
  await act("quick");
  assert.equal(await find("#params [name=bean]").inputValue(), "Other lot");
  await act("cancel");
  await act("fit-dose");
  assert.equal(await find(".dose-trigger").textContent(), "12 g");
  await act("match-back");
  await choose("  " + bean.toLowerCase() + "  ");
  await act("recommend");
  assert.equal(await find("#match-bag option:checked").textContent(), bean);
  await act("match-back");
  step = "following a count-only brew and pausing it";
  await act("quick");
  await find("[name=note]").fill("V60 15g 92C 3 pours 225g water 2:10");
  await act("parse");
  await save();
  await click("[data-j=repeat]");
  await act("start");
  assert.equal(await find(".live .eyebrow").textContent(), "Free brew");
  assert.match(await find(".live h2").innerText(), /225 g/);
  assert.match(await find(".live p").innerText(), /3 pours/);
  await act("pause");
  await find(".clock-face").filter({ hasText: "Paused" }).waitFor();
  await act("stop");
  await act("confirm");
  step = "replacing a bag and charging only new repeats to it";
  await act("beans");
  const lot = find(".bag").filter({ hasText: bean });
  await lot.locator("[data-act=bean-remove]").click();
  await act("confirm");
  await lot.waitFor({ state: "detached" });
  await act("bean-add");
  await find("#bean-form [name=name]").fill(bean);
  await find("#bean-form [name=weight]").fill("200");
  assert.equal(await find("#bean-form [name=includeUnlinked]").isChecked(), false);
  await click("#bean-form [data-submit]");
  await lot.locator(".bag-left").filter({ hasText: "200 g" }).waitFor();
  await act("journal");
  await click(".j-entry");
  await click("[data-j=edit]");
  await find("[name=notes]").fill("Still sweet");
  await save();
  await find("#params").waitFor({ state: "hidden" });
  await act("beans");
  await lot.locator(".bag-left").filter({ hasText: "200 g" }).waitFor();
  await act("journal");
  await click("[data-j=repeat]");
  await act("log");
  await save();
  await find("#params").waitFor({ state: "hidden" });
  await act("beans");
  await lot.locator(".bag-left").filter({ hasText: "185 g" }).waitFor();
  step = "learning from both a tag and a tasting note";
  for (const stars of [4, 5]) {
    await act("quick");
    await click('[data-n="' + stars + '"]');
    if (stars === 4) await click("[data-flavor=Rich]");
    else await find("[name=notes]").fill("Full-bodied and round");
    await save();
    await find("#params").waitFor({ state: "hidden" });
  }
  await act("palate");
  await find(".palate h3").filter({ hasText: "body" }).waitFor();
  await widths("the taste profile", [320, 390, 860]);
  await find(".palate summary").click();
  await act("palate-apply");
  await find('[data-taste="rich"][aria-pressed=true]').waitFor();
  await find(".palate-summary").filter({ hasText: "2 high-rated cups" }).waitFor();
  step = "remembering a manual taste and the learning switch";
  await click("[data-taste=bright]");
  await act("palate");
  await act("palate-toggle");
  await find("[data-act=palate-toggle][aria-checked=false]").waitFor();
  await act("cancel");
  await find("#modal").waitFor({ state: "hidden" });
  await reopenFinder();
  assert.equal(await find("[data-taste][aria-pressed=true]").getAttribute("data-taste"), "bright");
  assert.equal(await find(".palate-summary").count(), 0);
  await act("palate");
  await find("[data-act=palate-toggle][aria-checked=false]").waitFor();
  await act("palate-toggle");
  await find("[data-act=palate-toggle][aria-checked=true]").waitFor();
  await act("palate-apply");
  await find('[data-taste="rich"][aria-pressed=true]').waitFor();
  assert.equal(pageErrors, 0);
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
