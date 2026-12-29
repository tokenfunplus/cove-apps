import { strict as assert } from "node:assert";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { deflateRawSync } from "node:zlib";

function documentFixture() {
  const name = Buffer.from("word/document.xml");
  const bytes = Buffer.from(
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Travel</w:t></w:r></w:p><w:p><w:r><w:t>Train arrives at noon.</w:t></w:r></w:p></w:body></w:document>',
  );
  const data = deflateRawSync(bytes);
  const local = Buffer.alloc(30),
    entry = Buffer.alloc(46),
    end = Buffer.alloc(22);
  local.writeUInt32LE(0x04034b50);
  local.writeUInt16LE(8, 8);
  local.writeUInt16LE(name.length, 26);
  entry.writeUInt32LE(0x02014b50);
  entry.writeUInt16LE(8, 10);
  entry.writeUInt32LE(data.length, 20);
  entry.writeUInt32LE(bytes.length, 24);
  entry.writeUInt16LE(name.length, 28);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(30 + name.length + data.length, 16);
  return Buffer.concat([local, name, data, entry, name, end]);
}

export async function exerciseStudio({ page, open, inspect, resize, db }) {
  const $ = (s) => page.locator(s);
  const click = (s) => $(s).first().click();
  const esc = () => page.keyboard.press("Escape");
  const view = async (name) => {
    await click("#viewSwitch");
    await click("#view-" + name);
  };
  const save = async () => {
    await click("#keep");
    await $("#mapKind").filter({ hasText: "Saved map" }).waitFor();
  };
  const enter = async (label) => {
    await $("#inlineName").fill(label);
    await $("#inlineName").press("Enter");
  };
  db.exec("DELETE FROM prefs");
  await resize(1380, 875);
  await open({ surface: "page" });
  for (const style of ["minimal", "sketch", "editorial", "neon", "cards"]) {
    await click("#appearance");
    await click('#paletteMenu [value="' + style + '"]');
    await esc();
    await $(".shell[data-style=" + style + "]").waitFor();
    await inspect(style);
  }
  await click("#branchTab");
  await click('[data-point="0-0"]');
  await inspect("tools");
  await click("#tool-child");
  await enter("Personal follow-up");
  assert.match(await $("#quoteLabel").textContent(), /My idea/);
  assert.doesNotMatch(
    await page.evaluate(() => JSON.stringify(cove.actions["map.branches"]({}))),
    /Personal follow-up/,
  );
  await click("#nodeOptions");
  await $("#detailNote").fill("Verify the venue with Sue");
  await $("#detailTask").selectOption("doing", { force: true });
  await $("#detailShape").selectOption("pill", { force: true });
  await $("#detailColor").selectOption("#bf3764", { force: true });
  await $("#detailDue").evaluate((el) => {
    el.value = "2027-05-01";
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await click("#detailImportant");
  await inspect("details");
  await click("#nodeApply");
  await click("#nodeLinks");
  await $("#edgeType").selectOption("depends", { force: true });
  await $("#edgeTarget").selectOption({ index: 4 }, { force: true });
  await click("#nodeApply");
  await $(".bl-relation").first().waitFor();
  await inspect("linked");
  await view("timeline");
  assert.match(await $("#alternate").textContent(), /2027-05-01/);
  await inspect("timeline");
  await view("board");
  await $(".lane[data-state=doing] select").first().selectOption("done", { force: true });
  assert.match(await $(".lane[data-state=done]").textContent(), /Personal follow-up/);
  assert.equal(await $(".lane[data-state=inbox] .plan-card").count(), 8);
  await inspect("board");
  await view("graph");
  await $(".graph-edge").first().waitFor();
  await inspect("relations");
  await view("map");
  await view("outline");
  await $("#viewSwitch").filter({ hasText: "Outline" }).waitFor();
  await view("map");
  await click("#present");
  await click("#deckNext");
  await inspect("presentation");
  await esc();
  await save();
  await page.reload();
  await $(".bl-relation").first().waitFor();
  await click("#assistant");
  await page.evaluate(() => {
    cove.ai.generateLocal = async () => "IDEA | Check launch | Verify the date | S0";
  });
  await click("#assistantRun");
  await $(".assistant-accept").first().waitFor();
  await inspect("assistant");
  await click(".assistant-accept");
  await esc();
  assert.match(await $(".bl-world").textContent(), /Check launch/);
  await click("#citationLinks button");
  assert.doesNotMatch(await $("#quote").textContent(), /Check launch/);
  await click("#assistant");
  await click('[data-mode="learn"]');
  await click("#assistantLocal");
  await click(".assistant-quiz button");
  await $(".assistant-answer").waitFor();
  await inspect("study");
  await esc();
  await save();
  await click("#library");
  await click("#newFolder");
  await $("#folderName").fill("Planning");
  await click("#saveFolder");
  await $(".lib-folder").filter({ hasText: "Planning" }).first().waitFor();
  await inspect("folders");
  await esc();
  await click("#library");
  await $("#shelfSearch").fill("deposit has not");
  await $(".lib-open")
    .filter({ hasText: /deposit/i })
    .first()
    .click();
  await $(".excerpt[aria-current]")
    .filter({ hasText: /deposit/i })
    .waitFor();
  await view("library");
  await $("#graphFocus").waitFor({ state: "attached" });
  await inspect("library-graph");
  await esc();
  await click("#library");
  await $("#shelfSearch").fill("Weekend book fair");
  await $(".lib-row")
    .filter({ hasText: "Current" })
    .locator(".lib-actions button:not(.lib-star)")
    .first()
    .click();
  await click(".lib-compare");
  await $("#restoreSelection").waitFor();
  await inspect("history");
  await esc();
  await click("#new");
  await click("#blank");
  await enter("Kickoff");
  await $('[data-point="0-0"]').dblclick();
  await enter("Trip plan");
  await $('[data-point="0-0"]').press("Tab");
  await enter("Buy rail tickets");
  await $('[data-point="0-1"]').press("Enter");
  await enter("Check times");
  await click('[data-point="0-1"]');
  await $('[data-point="0-2"]').click({ modifiers: ["Shift"] });
  assert.equal(await $(".multi").count(), 2);
  await click("#tool-copy");
  await click("#tool-paste");
  assert.match(await $("#count").innerText(), /5 ideas/);
  await click("#undo");
  assert.match(await $("#count").innerText(), /3 ideas/);
  await click("#redo");
  assert.match(await $("#count").innerText(), /5 ideas/);
  await click("#undo");
  await click("#freeBranch");
  await enter("Schedule");
  await click('[data-point="0-1"]');
  await $('[data-point="0-2"]').click({ modifiers: ["Shift"] });
  await click("#tool-move");
  await $("#batchTarget").selectOption("1", { force: true });
  await click("#nodeApply");
  assert.match(await $("#routeName").textContent(), /Schedule/);
  assert.equal(await $('[data-point^="1-"]').count(), 3);
  assert.equal(await $("#share").isVisible(), false);
  await save();
  await click("#new");
  await click("#template");
  await $("#assistantInput").fill("Organize a workshop");
  await click("#assistantLocal");
  await click(".assistant-create button");
  assert.equal(await $("#editor").isVisible(), false);
  await inspect("template");
  await click("#new");
  await page.evaluate(() => {
    cove.images = { extractText: async () => null };
    cove.speech = { transcribe: async () => ({ text: "One meeting." }) };
    cove.files = { open: async () => ({ text: "Original memo.", name: "Note.md" }) };
  });
  await click("#import");
  await click('[data-method="images.extractText"]');
  assert.equal(await $("#importReview").count(), 0);
  await page.evaluate(() => {
    cove.images.extractText = async () => ({ text: "Page one." });
  });
  for (const [method, value] of [
    ["images.extractText", "Page one."],
    ["speech.transcribe", "One meeting."],
    ["files.open", "Original memo."],
  ]) {
    await click('[data-method="' + method + '"]');
    await $("#importReview").waitFor();
    assert.equal(await $("#importReview").inputValue(), value);
    await esc();
    assert.equal(await $("#inputText").inputValue(), "");
    await click("#import");
  }
  await $("#sourceFile").setInputFiles({
    name: "bad.docx",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("bad"),
  });
  await $("#importBody [role=status]")
    .filter({ hasText: /Could not read/ })
    .waitFor();
  await $("#sourceFile").setInputFiles({
    name: "itinerary.docx",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: documentFixture(),
  });
  await $("#useImport").waitFor();
  assert.match(await $("#importReview").inputValue(), /## Travel/);
  await click("#useImport");
  await click("#build");
  await $("#editor").waitFor({ state: "hidden" });
  assert.match(await $("#quote").textContent(), /noon/);
  await click("#append");
  await $("#inputText").fill("## Travel\nTrain arrives at four.\nBook a taxi.");
  await click("#build");
  await $("#mergeMethod").selectOption({ index: 1 }, { force: true });
  await inspect("revision");
  await click("#mergeApply");
  await $("#inContext").click();
  assert.match(await $(".source-text").textContent(), /four/);
  await page.evaluate(() => {
    cove.media = {
      export: async (args) => {
        window.exported = args;
        return { downloaded: true };
      },
    };
  });
  await click("#download");
  await click("#asSVG");
  assert.match(await $("#markdown").inputValue(), /^<svg/);
  await click("#pdf");
  const pdf = await page.evaluate(() => window.exported.dataUrl);
  assert.match(pdf, /^data:application\/pdf;base64,JVBER/);
  if (process.env.BRANCHLINE_SCREENSHOTS)
    await writeFile(
      join(process.env.BRANCHLINE_SCREENSHOTS, "map.pdf"),
      Buffer.from(pdf.split(",")[1], "base64"),
    );
  await click("#savePNG");
  assert.match(
    await page.evaluate(() => window.exported.dataUrl.slice(0, 33)),
    /^data:image\/png;base64,iVBOR/,
  );
  await esc();
  await resize(300, 600);
  await inspect("phone-3");
  await click("#assistant");
  await inspect("assistant-300");
  await esc();
  await view("board");
  await inspect("board-300");
  await open({ surface: "panel", mindMap: { unexpected: true } });
  assert.equal((await page.evaluate(() => cove.actions["map.branches"]({}))).items.length, 0);
  assert.doesNotMatch(await $("#title").textContent(), /itinerary/);
  console.log(
    "Studio passed styles, free editing, private notes, relations, views, tasks, revisions, history, folder, AI fixtures, study, Word and PDF/PNG/SVG.",
  );
}
