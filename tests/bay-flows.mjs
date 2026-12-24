import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const saved = (w) =>
  w.f.evaluate(async () => (await reviewItems()).items || []);
export default async function test(w, options) {
  const { click, resize, shot, theme } = w;
  async function exportFile() {
    const before = await saved(w);
    await click("#more");
    const s = "#download";
    if (!options.denied) {
      await click(s);
      const cancel = w.page
        .getByRole("button", { name: "Cancel", exact: true })
        .last();
      await cancel.click();
      await cancel.waitFor({ state: "hidden" });
    } else if (
      (await w.f.locator(s).isVisible()) &&
      (await w.f.locator(s).isEnabled())
    ) {
      await click(s);
      await w.f
        .locator("#status:not([hidden]),[role=alert]")
        .filter({
          hasText:
            /access|permission|unavailable|denied|grant|enable|settings/i,
        })
        .first()
        .waitFor();
    }
    if (await w.f.locator("dialog[open]").count()) await click("#dismiss");
    assert.deepEqual(await saved(w), before);
    console.log(
      options.denied ? "Denied" : "Cancelled",
      "export preserved records",
    );
  }
  if (options.denied) {
    assert.ok((await saved(w)).length);
    await exportFile();
    return;
  }
  await resize(1280);
  await theme("light");
  await shot("home");
  await bay(w, options, exportFile);
  console.log(w.app, "persistence, themes, resizing and workflow passed");
}

async function bay(w, options, exportFile) {
  const { click, fill, resize, theme, shot } = w;
  const field = (k) => '[name="' + k + '"]';
  const apply = async () => {
    await click("[data-save]");
    await w.f.waitForSelector("dialog", { state: "hidden" });
  };
  const live = () => w.f.evaluate(() => JSON.stringify(room));
  const original = await live();
  await click("#measure");
  await fill(field("w"), "220");
  await click("[data-save]");
  await w.f.waitForSelector("[role=alert]:not(:empty)");
  for (const width of [480, 390, 320]) await resize(width);
  await theme("dark");
  await click("#dismiss");
  assert.equal(await live(), original);
  await resize(1280);
  await click("#save");
  await fill(field("title"), "Sunroom · Reading");
  await apply();
  await click("#plus");
  assert.equal(await w.f.innerText("#percent"), "125%");
  await click("#percent");
  assert.equal(await w.f.innerText("#percent"), "100%");
  await click("#guides");
  assert.ok((await w.f.innerText("#stage")).includes("97 cm"));
  await click("#guides");
  await click("#plan");
  await click("#rotate");
  await click("#undo");
  const first = await live();
  const desk = w.f.locator('[data-piece="4"]');
  const rect = await desk.boundingBox();
  const mouse = w.page.mouse;
  await mouse.move(rect.x + rect.width * 0.5, rect.y + rect.height * 0.5);
  await mouse.down();
  await mouse.move(
    rect.x + rect.width * 0.5 + 32,
    rect.y + rect.height * 0.5 + 16,
    { steps: 6 },
  );
  await mouse.up();
  assert.notEqual(await live(), first, "drag moved the table");
  await click("#undo");
  assert.equal(await live(), first);
  await click("#redo");
  await click("#edit");
  await fill(field("x"), "303");
  await fill(field("y"), "251");
  await apply();
  assert.match(await w.f.innerText("#report"), /door swing/i);
  await click("#resolve");
  assert.equal(await w.f.locator("#resolve").count(), 0);
  await click("#undo");
  assert.match(await w.f.innerText("#report"), /door swing/i);
  await click("#undo");
  await click('[data-prop=wall][data-shade="1"]');
  await click("#more");
  await click("#paste");
  await fill(field("source"), "Console 100 × 38 cm");
  await click("[data-save]");
  await w.f.waitForSelector(field("w"));
  assert.equal(await w.f.inputValue(field("w")), "100");
  await fill(field("name"), "Low cabinet");
  await apply();
  await click("#edit");
  await fill(field("x"), "121");
  await fill(field("y"), "267");
  await apply();
  await click("#save");
  await fill(field("title"), "Sunroom · Music");
  await apply();
  const items = await saved(w);
  assert.equal(items.length, 2);
  await writeFile("bay-sample.json", JSON.stringify(items));
  await w.f.waitForSelector("#status", { state: "hidden", timeout: 6400 });
  await shot("finished");
  await click("#compare");
  await click('[data-open="1"]');
  await click("#swap");
  await shot("compare");
  await click("#wipe");
  await w.f.locator("#reveal").press("ArrowRight");
  assert.equal(await w.f.inputValue("#reveal"), "51");
  await click("#wipe");
  await click("#dismiss");
  await theme("light");
  await click("#iso");
  await resize(400);
  await shot("panel");
  await resize(320);
  await resize(1280);
  if (!options.preview) await exportFile();
  await w.f.waitForFunction(
    () => document.querySelector("#savedState").textContent === "Draft saved",
  );
  const last = await live();
  await w.rerun();
  assert.equal(await live(), last);
  await click("#open");
  await click('[data-open="1"]');
  await apply();
  assert.equal(await live(), first);
  assert.deepEqual(await saved(w), items);
}
