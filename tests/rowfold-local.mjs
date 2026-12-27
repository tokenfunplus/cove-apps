import assert from "node:assert/strict";
import { runLocal } from "./workflow-local.mjs";

await runLocal("rowfold", async ({page, frame, shot, browser, download, ready}) => {
  const grid = [
    ["Plan","Cost","Score"],
    ["North","$32","92"],
    ["West","$19","80"],
    ["South","$27","95"],
  ];
  const paper = await browser.newPage({viewport:{width:856,height:400}});
  await paper.setContent('<table style="margin:32px;border-collapse:collapse;font:30px Arial"></table>');
  await paper.evaluate(grid => {
    const table = document.querySelector("table");
    for (const row of grid) {
      const tr = table.insertRow();
      for (const text of row) {
        const cell = tr.insertCell();
        cell.style = "width:210px;height:72px;border:1px solid #bcc9c7;padding-left:24px";
        cell.textContent = text;
      }
    }
  },grid);
  const buffer = await paper.screenshot();
  await paper.close();
  await frame.click("#starter-scan");
  await frame.click("#scan-structured");
  const dialog = page.getByRole("dialog");
  const file = {name:"offers.png",mimeType:"image/png",buffer};
  const readGrid = () => frame.locator("#incoming tr").evaluateAll(rows => rows.map(row => [...row.cells].map(td => td.textContent)));
  if (ready.includes("slanet-plus")) {
    await dialog.getByLabel("Local input").setInputFiles(file);
    await dialog.getByRole("button",{name:"Run locally"}).click();
    await dialog.getByRole("button",{name:"Share result with Rowfold"}).click({timeout:120_000});
    await frame.locator("#incoming tbody tr").first().waitFor();
    assert.deepEqual(await readGrid(), grid);
    await shot("rowfold-structured");
    await frame.click("#import");
    console.log("SLANet Plus and OCR verified all 12 cells.");
  } else {
    await dialog.getByRole("button",{name:/Download and install|Retry or resume/}).first().waitFor();
    await dialog.getByRole("button",{name:"Close",exact:true}).click();
    await frame.locator("#status").filter({hasText:"Read as text"}).waitFor();
    console.log("SLANet Plus unavailable. Continuing with OCR.");
  }
  await frame.click("#starter-scan");
  await frame.click("#scan-text");
  await dialog.locator("input[type=file]").setInputFiles(file);
  const start = Date.now();
  await dialog.getByRole("button",{name:"Extract text",exact:true}).click();
  await dialog.getByRole("button",{name:"Share with Rowfold"}).click({timeout:60000});
  await frame.locator("#ocr-config:visible").waitFor();
  console.log("OCR", Date.now()-start, JSON.stringify(await frame.inputValue("#ocr-lines")));
  await frame.locator("#ocr-config .cv-choice").click({timeout:3500});
  await frame.getByRole("option",{name:"3",exact:true}).click();
  await frame.locator("#incoming tbody tr").first().waitFor();
  if (await frame.locator("#align-scan").isVisible()) {
    await shot("rowfold-review");
    await frame.click("#align-scan");
    assert.equal(await frame.innerText("#align-scan"),"Undo alignment");
  }
  assert.deepEqual(await readGrid(), grid);
  await shot("rowfold-real");
  await frame.click("#create");
  assert.equal(await frame.locator("#workspace .metric").count(),2);
  await frame.locator("#workspace .presets").getByRole("button",{name:"Cost",exact:true}).click();
  assert.equal(await frame.innerText("#workspace .story strong"),"#1 West");
  await frame.locator("#workspace .presets").getByRole("button",{name:"Score",exact:true}).click();
  assert.equal(await frame.innerText("#workspace .story strong"),"#1 South");
  await frame.getByRole("button",{name:"Side by side",exact:true}).click();
  assert.match(await frame.innerText(".matrix"), /South/);
  await frame.getByRole("button",{name:"Scenarios",exact:true}).click();
  await frame.fill(".scenario-editor input","Highest score");
  await frame.click(".scenario-editor button");
  await frame.locator(".presets").getByRole("button",{name:"Cost",exact:true}).click();
  assert.equal(await frame.innerText(".story strong"),"#1 West");
  await frame.locator(".scenario-cards article").first().getByText("Apply").click();
  assert.equal(await frame.innerText(".story strong"),"#1 South");
  await shot("rowfold-local-score");
  await frame.click("#save");
  await frame.locator("#status").filter({hasText:"Saved on this Mac"}).waitFor();
  const csv = await download(page,"#export");
  assert.ok(csv.includes('"West","$19","80"'));
  console.log("All 12 cells, price and score rankings, save and CSV verified.");
}, ["slanet-plus"]);
