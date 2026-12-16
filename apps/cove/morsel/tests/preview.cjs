const { chromium } = require("playwright-core"),
  fs = require("fs"),
  assert = require("node:assert/strict");
const path = require("node:path"),
  os = require("node:os"),
  { spawn } = require("node:child_process");
const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "morsel-smoke-"));
process.env.MTEST = workspace;
process.env.DEST = process.env.MORSEL_SCREENSHOTS || workspace;
fs.mkdirSync(process.env.DEST, { recursive: true });
process.env.PKG = path.resolve(__dirname, "../versions/0.5.1/package");
const cli =
  process.env.COVE_APP_CLI || "/Applications/Cove.app/Contents/MacOS/coveapp";
async function scenario(name) {
  const data = path.join(workspace, name);
  fs.mkdirSync(data);
  process.env.DESC = path.join(data, "launch.json");
  const proc = spawn(
    cli,
    [
      "dev",
      process.env.PKG,
      "--data-dir",
      path.join(data, "preview"),
      "--no-open",
      "--launch-file",
      process.env.DESC,
    ],
    { env: { ...process.env, COVE_DATA_DIR: data }, stdio: "ignore" },
  );
  try {
    for (let i = 0; i < 100 && !fs.existsSync(process.env.DESC); i++)
      await new Promise((r) => setTimeout(r, 100));
    if (!fs.existsSync(process.env.DESC)) throw Error("Preview unavailable");
    const browser = await chromium.launch({
      channel: "chrome",
      headless: true,
    });
    try {
      const page = await browser.newPage({
          viewport: { width: 1430, height: 1200 },
        }),
        errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.setDefaultTimeout(4700);
      await page
        .goto(JSON.parse(fs.readFileSync(process.env.DESC)).url)
        .catch(() => {
          throw Error("Launch failed");
        });
      const f = page.frameLocator("iframe").first(),
        l = (s) => f.locator(s),
        click = async (s) => {
          try {
            await l(s).first().click();
          } catch (e) {
            throw Error(s + " " + e.message);
          }
        },
        a = (n, v) =>
          click(
            '[data-a="' +
              n +
              '"]' +
              (v === undefined ? "" : '[data-v="' + v + '"]'),
          ),
        fill = (n, v) => l("#" + n).fill(String(v)),
        wait = (t) => f.getByText(t, { exact: true }).first().waitFor(),
        shot = async (name, width = 1080) => {
          await page
            .locator("iframe")
            .first()
            .evaluate((o, w) => {
              o.style.cssText =
                "width:" + w + "px;max-width:none;height:2150px;border:none";
            }, width);
          await page.setViewportSize({ width: 1450, height: 2460 });
          await page.waitForTimeout(240);
          await l("#status").evaluate((o) => (o.hidden = true));
          await l("body").screenshot({
            path: process.env.DEST + "/" + name + ".png",
          });
          assert(
            await l("body").evaluate((o) => o.scrollWidth <= o.clientWidth),
          );
        };
      try {
        await l(".logo").waitFor();
        // Wait until the preview toolbar and its frame finish the initial resize.
        await page.waitForLoadState("networkidle");
        await l("#quickName").waitFor();
        assert.equal(await l("#sheet").isVisible(),false);
        await a("goals");
        if (name === "mobile") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          for (const width of [320, 390, 430, 844]) {
            await page.locator("iframe").first().evaluate((el, w) => {
              el.style.cssText = "border:none;width:" + w + "px;height:680px;max-width:none";
            }, width);
            for (const tab of ["Diary", "Library", "Progress", "Insights", "Today"]) {
              await a("tab", tab);
              await l('nav .active[data-v="' + tab + '"]').waitFor();
              const metrics = await l("html").evaluate((root) => [
                root.clientWidth, root.scrollWidth,
                getComputedStyle(root).overscrollBehaviorX,
                getComputedStyle(root).touchAction,
                ...["nav", ".week"].flatMap((s) => {
                  const el = document.querySelector(s);
                  return el && el.scrollWidth > el.clientWidth ? [s] : [];
                }),
              ]);
              assert.deepEqual(metrics, [width, width, "none", "pan-y pinch-zoom"], tab);
              if (tab === "Today" || tab === "Diary") {
                const fits = await l("#dayPicker").evaluate((input) => {
                  const date = input.getBoundingClientRect();
                  const row = input.parentElement.getBoundingClientRect();
                  return date.left >= row.left - 1 && date.right <= row.right + 1;
                });
                assert(fits, "Date input exceeds its label at " + width);
              }
            }
          }
          await a("log");
          await a("describe");
          await fill("words", "100g rice");
          await a("parse");
          await fill("words", "1. 2. 2. Eggs and a banana");
          assert.equal(await l('[data-a="useMatches"]').count(), 0);
          await a("parse");
          assert.equal(await l("#g0").inputValue(), "");
          await a("useMatches");
          assert.match(await l("#issue").innerText(), /Enter grams for Eggs/);
          await fill("g0", 100);
          await a("useMatches");
          await a("saveMeal");
          await l(".entry").first().waitFor();
          await a("tab", "Library");
          await fill("foodSearch", "banana");
          await l("#foodRows").evaluate((rows) => {
            rows.querySelector('[data-a="star"][data-v="173944"]').click();
            rows.querySelector('[data-a="portion"][data-v="173944"]').click();
          });
          await l("#portion").waitFor();
          assert.equal(await l('button.star[data-v="173944"]').innerText(), "★");
        }
        if (name === "replacement") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("log");
          await l("summary").last().click();
          await l("#picture").setInputFiles(path.join(process.env.PKG, "icon.png"));
          await l("#sheet .snapshot").waitFor();
          await l("#picture").setInputFiles({
            name: "invalid.jpg", mimeType: "image/jpeg", buffer: Buffer.from("broken"),
          });
          await l('[data-a="keepPhoto"]').waitFor();
          await a("vision");
          assert.match(await l("#issue").innerText(), /Confirm the previous photo/);
          await a("keepPhoto");
          assert.equal(await l('[data-a="keepPhoto"]').count(), 0);
          await a("label");
          await fill("labelText", "Energy 1,260 kJ");
          await a("readLabel");
          assert.equal(await l("#labelk").inputValue(), "301");
          await fill("labelText", "New label");
          assert.equal(await l("#labelk").inputValue(), "");
        }
        if (name === "m2") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("log");
          await fill("name", "Bowl");
          for (const [k, v] of Object.entries({
            k0: 480,
            p0: 20,
            c0: 55,
            f0: 20,
            servings: 1.5,
          }))
            await fill(k, v);
          await a("saveMeal");
          await wait("720 kcal");
          await a("edit");
          await fill("servings", 0.5);
          await a("saveMeal");
          await wait("240 kcal");
          await page.reload();
          await wait("240 kcal");
          await a("prev");
          await a("copy");
          await a("saveMeal");
          await wait("240 kcal");
          await a("tab", "Diary");
          await fill("query", "Bowl");
          assert.equal(await l(".entry").count(), 2);
        }
        if (name === "m3") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("tab", "Library");
          await fill("foodSearch", "\u9999\u8549");
          await a("star", "173944");
          await a("portion", "173944");
          await fill("portion", 150);
          await a("addPortion");
          await a("saveMeal");
          await a("tab", "Today");
          await wait("133.5 kcal");
          await a("log");
          await a("choose");
          await fill("foodSearch", "whole milk");
          await a("portion", "171265");
          await l("#basis").selectOption({ label: "Milliliters" });
          await fill("portion", 236.588);
          await a("addPortion");
          assert.equal(+(await l("#q0").inputValue()), 244);
          await a("saveMeal");
          await a("tab", "Library");
          await a("custom");
          await fill("foodName", "Mix");
          await click("#foodNutrition > summary");
          for (let i = 0; i < 4; i++) await fill("n" + i, [160, 10, 20, 4][i]);
          await fill("sourceGrams", 50);
          await a("saveFood");
          await wait("Mix");
          await a("portion");
          assert.equal(await l("#portion").inputValue(), "50");
          await fill("portion", 100);
          await a("addPortion");
          await a("saveMeal");
          await a("tab", "Today");
          await wait("320 kcal");
          await shot("m3", 320);
        }
        if (name === "m4") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("log");
          await a("describe");
          await fill("words", "150 g rice, 2 eggs, 1 banana");
          await a("parse");
          assert.equal(await l("#g1").inputValue(), "100");
          await a("useMatches");
          await l("summary").last().click();
          await l("#picture").setInputFiles(process.env.PKG + "/icon.png");
          await l("#sheet .snapshot").waitFor();
          await a("saveMeal");
          await l("#sheet").waitFor({ state: "hidden" });
          await page.reload();
          await a("edit");
          await l("#sheet .snapshot").waitFor();
          await a("close");
          await a("log");
          await a("label");
          await fill(
            "labelText",
            "Calories 321\nTotal Fat 12g\nProtein 22g\nTotal Carbohydrate 30g",
          );
          await a("readLabel");
          await fill("labelName", "Snack pack");
          await a("useLabel");
          await a("saveMeal");
          await wait("321 kcal");
          await a("log");
          await a("describe");
          await fill(
            "words",
            "\u4e24\u4e2a\u9e21\u86cb\uff0c\u725b\u5976250ml",
          );
          await a("parse");
          await a("useMatches");
          assert.equal(await l("#q0").inputValue(), "100");
          await a("saveMeal");
        }
        if (name === "m5") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          for (const t of [
            { steps: 1234 },
            { steps: 1234 },
            { kg: 66 },
            { active: 150, km: 3, minutes: 30 },
          ]) {
            await a("sync");
            await fill(
              "healthJSON",
              JSON.stringify({ day: await l("#dayPicker").inputValue(), ...t }),
            );
            await a("reviewJSON");
            await a("saveTransfer");
            await l("#sheet").waitFor({ state: "hidden" });
            await wait("1,234");
            if (t.kg || t.km) await wait("66 kg");
          }
          await page.reload();
          await a("totals");
          assert.equal(await l("#dailysteps").inputValue(), "1234");
          assert.equal(await l("#dailyactive").inputValue(), "150");
          await a("close");
        }
        if (name === "m6") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("water");
          await wait("250 ml");
          await a("activities");
          await a("workout");
          await fill("workName", "Run");
          await fill("duration", 30);
          await fill("burn", 230);
          await a("saveWorkout");
          await wait("230 kcal active");
          await a("tab", "Library");
          await a("recipe");
          await fill("name", "Rice bowl");
          await fill("yield", 2);
          await a("choose");
          await fill("foodSearch", "rice");
          await click('#sheet [data-v="168878"]');
          await fill("portion", 200);
          await a("addPortion");
          await a("saveRecipe");
          await a("cook");
          await fill("servings", 1.5);
          await a("saveMeal");
          await a("tab", "Today");
          await wait("195 kcal");
          await a("tab", "Progress");
          await a("period", "90");
          assert.equal(await l(".plot button").count(), 90);
          await l("#trend").selectOption("water");
          await wait("250");
          await a("totals");
          await fill("dailykg", 68);
          await l("#picture").setInputFiles(process.env.PKG + "/icon.png");
          await l("#sheet .snapshot").waitFor();
          await a("saveDay");
          await a("progressPhoto");
          await l("#sheet .snapshot").waitFor();
          await a("close");
          await shot("progress", 320);
        }
        if (name === "m7") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("water");
          await wait("250 ml");
          await a("activities");
          await a("workout");
          await fill("workName", "Run");
          await fill("duration", 30);
          await fill("burn", 230);
          await a("saveWorkout");
          await wait("230 kcal active");
          await a("tab", "Library");
          await a("recipe");
          await fill("name", "Rice bowl");
          await fill("yield", 2);
          await a("choose");
          await fill("foodSearch", "rice");
          await click('#sheet [data-v="168878"]');
          await fill("portion", 200);
          await a("addPortion");
          await a("saveRecipe");
          await a("cook");
          await fill("servings", 1.5);
          await a("saveMeal");
          await a("tab", "Today");
          await wait("195 kcal");
          await a("tab", "Progress");
          await a("period", "90");
          assert.equal(await l(".plot button").count(), 90);
          await l("#trend").selectOption("water");
          await wait("250");
          await a("totals");
          await fill("dailykg", 68);
          await l("#picture").setInputFiles(process.env.PKG + "/icon.png");
          await l("#sheet .snapshot").waitFor();
          await a("saveDay");
          await a("progressPhoto");
          await l("#sheet .snapshot").waitFor();
          await a("close");
          await a("tab", "Insights");
          await a("oneDay");
          await wait("Rice");
          await a("draftSummary");
          await a("sendDraft");
          for (const name of [
            "nutrition.selected",
            "nutrition.today",
            "nutrition.history",
            "meals.recent",
            "meals.search",
            "weight.history",
            "activity.summary",
            "recipes.list",
            "nutrition.weekly",
          ]) {
            await page.selectOption("#action", name);
            if (name === "meals.search")
              await page.fill("#inputs [data-name]", "rice");
            await page.click("#runAction");
            await page.locator("#actionResult label").first().waitFor();
            console.log("ok", name);
          }
          await shot("insights");
        }
        if (name === "m8") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("log");
          await a("describe");
          await fill("words", "150 g rice, 2 eggs, 1 banana");
          await a("parse");
          assert.equal(await l("#g1").inputValue(), "100");
          await a("useMatches");
          await l("summary").last().click();
          await l("#picture").setInputFiles(process.env.PKG + "/icon.png");
          await l("#sheet .snapshot").waitFor();
          await a("saveMeal");
          await l("#sheet").waitFor({ state: "hidden" });
          await page.reload();
          await a("edit");
          await l("#sheet .snapshot").waitFor();
          await a("close");
          await a("log");
          await a("label");
          await fill(
            "labelText",
            "Calories 321\nTotal Fat 12g\nProtein 22g\nTotal Carbohydrate 30g",
          );
          await a("readLabel");
          await fill("labelName", "Snack pack");
          await a("useLabel");
          await a("saveMeal");
          await wait("321 kcal");
          await a("log");
          await a("describe");
          await fill(
            "words",
            "\u4e24\u4e2a\u9e21\u86cb\uff0c\u725b\u5976250ml",
          );
          await a("parse");
          await a("useMatches");
          assert.equal(await l("#q0").inputValue(), "100");
          await a("saveMeal");
          await l("#sheet").waitFor({ state: "hidden" });
          const confirmHost = () =>
            page.getByRole("button", { name: "Confirm", exact: true }).click();
          const file = process.env.MTEST + "/diary.json";
          await a("settings");
          const download = page
            .waitForEvent("download", { timeout: 9000 })
            .catch(() => null);
          await a("backup");
          await page.getByRole("button", { name: "Download file" }).click();
          await (await download).saveAs(file);
          const saved = JSON.parse(fs.readFileSync(file));
          assert.equal(saved.pictures.length, 1);
          await a("settings");
          await l("#sheet summary").click();
          await fill("eraseWord", "DELETE");
          await a("erase");
          await confirmHost();
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("settings");
          await a("restore");
          await page.getByLabel("Text file for App").setInputFiles(file);
          await confirmHost();
          await wait("321 kcal");
          await page.reload();
          await wait("321 kcal");
          await wait("Photo");
          await a("tab", "Library");
          await a("scan");
          await fill("digits", "4006381333931");
          await a("lookup");
          assert.equal(await l("#code").inputValue(), "4006381333931");
          await a("close");
        }
        if (name === "m9") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          await a("log");
          await a("describe");
          await fill("words", "200g example");
          await a("parse");
          await fill("term0", "rice");
          await l("#remember").check();
          await a("useMatches");
          await a("saveMeal");
          await wait("Rice");
          await page.reload();
          await wait("Rice");
          await a("log");
          await a("describe");
          await fill("words", "80g example");
          await a("parse");
          assert.equal(await l("#match0").inputValue(), "168878");
          await a("backMeal");
          await a("close");
          await a("settings");
          await a("restore");
          await page.getByLabel("Text file for App").setInputFiles({
            name: "damaged.json",
            mimeType: "application/json",
            buffer: Buffer.from(
              '{"format":"morsel/1","rows":[],"pictures":[]}',
            ),
          });
          await l("#issue:not(:empty)").waitFor();
          await a("close");
          await wait("Rice");
          await a("settings");
          const dl = page
            .waitForEvent("download", { timeout: 7000 })
            .catch(() => null);
          await a("csv");
          await page.getByRole("button", { name: "Download file" }).click();
          const file = await (await dl).path();
          assert.match(fs.readFileSync(file, "utf8"), /Rice/);
        }
        if (name === "volume") {
          await a("skip");
          await l("#sheet").waitFor({ state: "hidden" });
          const day = await l("#dayPicker").inputValue();
          const data = {
            format: "morsel/1",
            pictures: [],
            rows: [
              {
                day,
                kind: "profile",
                id: "profile",
                system: "metric",
                aim: "Maintain",
              },
              ...Array.from({ length: 1250 }, () => ({
                id: crypto.randomUUID(),
                kind: "water",
                day,
                ml: 1,
              })),
            ],
          };
          await a("settings");
          await a("restore");
          await page
            .getByLabel("Text file for App")
            .setInputFiles({
              name: "long.json",
              mimeType: "application/json",
              buffer: Buffer.from(JSON.stringify(data)),
            });
          await page
            .getByRole("button", { name: "Confirm", exact: true })
            .click();
          await wait("1,250 ml");
          await page.reload();
          await wait("1,250 ml");
        }
        if (name === "demo") {
          for (const [key, value] of Object.entries({
            k: 2150,
            p: 120,
            c: 245,
            f: 75,
          }))
            await fill("goal" + key, value);
          await fill("water", 2000);
          await fill("stepGoal", 9000);
          await a("profile");
          await a("sync");
          await fill(
            "healthJSON",
            JSON.stringify({
              steps: 7241,
              kg: 71.6,
              active: 198,
              minutes: 31,
              day: await l("#dayPicker").inputValue(),
            }),
          );
          await a("reviewJSON");
          await a("saveTransfer");
          for (let i = 0; i < 3; i++) await a("water");
          for (const [name, desc, slot] of [
            [
              "Overnight oats",
              "60 g oats, 1 banana, 150 g Greek yogurt",
              "Breakfast",
            ],
            [
              "Chicken rice bowl",
              "150 g rice, 140 g chicken breast, 85 g broccoli",
              "Lunch",
            ],
            ["Afternoon snack", "1 apple, 25 g almonds", "Snack"],
          ]) {
            await a("log");
            await fill("name", name);
            await l("#slot").selectOption(slot);
            await a("describe");
            await fill("words", desc);
            await a("parse");
            await a("useMatches");
            await a("saveMeal");
            await wait(name);
          }
          await shot("today");
          await shot("panel", 320);
          await page.selectOption("#theme", "dark");
          await shot("dark", 980);
          await a("tab", "Library");
          await shot("library", 940);
          await a("tab", "Insights");
          await shot("insights");
        }
        assert.deepEqual(errors, []);
        console.log(name, "PASS");
      } catch (e) {
        console.log(
          "Failure",
          e.message.split("Call log")[0].slice(0, 200),
          errors,
          (
            await l("body")
              .innerText({ timeout: 800 })
              .catch(() => "")
          ).slice(-770),
        );
        process.exitCode = 1;
      }
    } finally {
      await browser.close();
    }
  } finally {
    proc.kill("SIGINT");
  }
}
(async () => {
  try {
    for (const name of process.argv.length > 2
      ? process.argv.slice(2)
      : ["m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "mobile", "replacement", "volume", "demo"])
      await scenario(name);
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
})();
