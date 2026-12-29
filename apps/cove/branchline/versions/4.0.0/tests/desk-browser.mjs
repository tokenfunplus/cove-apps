import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

export async function exerciseDesk({ page, open, inspect, resize, db }) {
  const $ = (s) => page.locator(s);
  const click = async (s) => $(s).first().click();
  const key = (k) => page.keyboard.press(k);
  const escape = () => key("Escape");
  const command = async (name) => {
    await key("Control+k");
    await $("#commandQuery").fill(name);
    await $("#commandQuery").press("Enter");
  };
  const saved = () => $("#mapKind").filter({ hasText: "Saved map" }).waitFor({ timeout: 9000 });
  const stored = () => db.prepare("SELECT * FROM maps WHERE title='Project launch'").get();
  db.exec("DELETE FROM prefs");
  await resize(1280, 840);
  await open({ surface: "page" });
  const point = '[data-point="0-0"]';
  for (const width of [1280, 1024, 860, 770, 490, 375, 320, 280]) {
    await resize(width, 730);
    await click(point);
    await $("#tool-more").waitFor();
    const layout = await page.evaluate(() => {
      const rect = (s) => document.querySelector(s).getBoundingClientRect();
      const map = rect("#network"),
        dock = rect(".edit-bar");
      const overflow = [...document.querySelectorAll(".mast button,.work-tools button,.edit-bar button")]
        .filter((el) => el.offsetWidth && el.getBoundingClientRect().right > innerWidth + 1)
        .map((el) => el.id);
      return { height: map.height, below: dock.top >= map.bottom - 1, overflow };
    });
    assert.ok(layout.below, "Selection tools must stay outside the canvas");
    assert.ok(layout.height > 435, width + "px map height " + layout.height);
    assert.deepEqual(layout.overflow, [], width + "px controls");
    if (width === 320) await inspect("mobile-dock");
    await click("#tool-close");
  }
  await click("#sheetPeek");
  await $("#panes").waitFor();
  await inspect("detail-sheet");
  await click("#panelHide");
  await resize(1280, 840);
  await click("#panelToggle");
  await $("#inspector").waitFor({ state: "hidden" });
  await click("#panelToggle");
  await $("#network").focus();
  for (let i = 0; i < 12; i++) {
    await key("Tab");
    assert.equal(await $("#inlineName").count(), 0);
  }
  await command("Template gallery");
  assert.equal(await $(".template-card").count(), 7);
  await inspect("template-gallery");
  await click(".template-card");
  await $("#title").filter({ hasText: "Project launch" }).waitFor();
  await key("Control+s");
  await saved();
  const original = stored();
  await click(point);
  await click("#tool-child");
  await $("#inlineName").fill("Canceled");
  await escape();
  assert.equal(await $("#inlineName").count(), 0);
  assert.ok(await $("#undo").isDisabled());
  await $(point).click({ button: "right" });
  await click("#opt-child");
  await $("#inlineName").fill("Proof");
  await key("Enter");
  await click("#undo");
  assert.equal(await $("#network").getByText("Proof", { exact: true }).count(), 0);
  assert.ok(await $("#undo").isDisabled());
  await click("#redo");
  await saved();
  assert.equal(stored().revision, original.revision + 1);
  assert.match(stored().body, /Proof/);
  await $(point).click({ button: "right" });
  await click("#opt-settings");
  await $("#detailTags").fill("release, QA");
  await $("#detailProgress").fill("42");
  const picture = fileURLToPath(new URL("../package/icon.png", import.meta.url));
  await $("#detailImage").setInputFiles(picture);
  await $(".cover-thumb").waitFor();
  await click("#nodeApply");
  await key("Control+s");
  await saved();
  assert.match(stored().body, /image\/webp/);
  await command("Edit presentation");
  await $(".slide-edit textarea").first().fill("Presenter only");
  await $(".slide-edit input[placeholder]").first().fill("Launch plan");
  await click(".slide-order button");
  await click("#saveSlides");
  await click("#present");
  await $("#deckNotes").waitFor();
  assert.doesNotMatch(await $(".slide").innerText(), /Presenter only/);
  await click("#deckNotes");
  await inspect("presentation");
  assert.match(await $(".slide").innerText(), /Presenter only/);
  await escape();
  await key("Control+s");
  await saved();
  await click("#whiteboard");
  await $(".space-empty").waitFor();
  await inspect("whiteboard-start");
  await click(".space-nav button");
  await $(".space-edit button").filter({ hasText: "Project launch" }).first().click();
  await $(".space-item canvas").waitFor();
  await click(".space-nav button:nth-child(2)");
  await $("#spaceText").fill("Visit the hall on Friday.\nConfirm the lighting plan with the team.");
  await click("#spaceSave");
  await $(".space-text").waitFor();
  await $("#spaceFile").setInputFiles(picture);
  await $(".space-item img").waitFor();
  await $("#spaceFile").setInputFiles({
    name: "Agenda.md",
    mimeType: "text/markdown",
    buffer: Buffer.from("Review the schedule."),
  });
  await $("#spaceText").waitFor();
  await click("#spaceSave");
  await $('.space-item[data-type="doc"]').waitFor();
  await click(".space-foot button:last-child");
  await inspect("whiteboard");
  const cards = await $(".space-item").evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().toJSON()),
  );
  for (const [i, a] of cards.entries())
    for (const b of cards.slice(i + 1))
      assert.ok(
        a.right <= b.left || a.left >= b.right || a.top >= b.bottom || a.bottom <= b.top,
        "New cards must not overlap.",
      );
  await click('.space-item[data-type="doc"] button');
  await $('.space-item[data-type="doc"]').waitFor({ state: "hidden" });
  await click(".space-foot button");
  await $('.space-item[data-type="doc"]').waitFor();
  await escape();
  await page.reload();
  await $("#whiteboard:enabled").click();
  await $(".space-item canvas").waitFor();
  assert.equal(await $(".space-item").count(), 4);
  await click('.space-item[data-type="note"] .space-text');
  db.exec("UPDATE board_items SET version=version+1");
  await $("#spaceText").fill("A concurrent copy");
  await click("#spaceSave");
  await $("#spaceSave").filter({ hasText: "Save a copy" }).click();
  await $('.space-item[data-type="note"]').nth(1).waitFor();
  await click('.space-item[data-type="map"]>button');
  await saved();
  await page.evaluate(() => {
    const d = new DataTransfer();
    d.setData("text/plain", "# Demo\n## Team\n- Design\n  - Sketch\n- Research");
    document.body.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true }),
    );
  });
  await click("#deskDialog .primary");
  await $("#title").filter({ hasText: "Demo" }).waitFor();
  await key("Control+s");
  await saved();
  assert.match(db.prepare("SELECT body FROM maps WHERE title='Demo'").get().body, /parentId/);
  await command("Workspace preferences");
  await click(".desk-setting input");
  await escape();
  const previous = stored();
  await click("#whiteboard");
  await click('.space-item[data-type="map"]>button');
  await saved();
  await click(point);
  await click("#tool-child");
  await $("#inlineName").fill("Keep private");
  await key("Enter");
  await $("#mapKind").filter({ hasText: "Draft saved" }).waitFor();
  await page.waitForTimeout(4800);
  assert.equal(stored().revision, previous.revision);
  console.log(
    "Desk passed responsive controls, reversible editing, templates, autosave, covers, presentation, whiteboard and outline import.",
  );
}
