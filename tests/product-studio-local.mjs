// Drive only a synthetic canvas, the installed App and reviewed local models.
import assert from "node:assert/strict";
import { runLocal } from "./workflow-local.mjs";

await runLocal("product-image-studio", async ({ page, frame, shot, download, ready }) => {
  const click = selector => frame.locator(selector).click();
  const button = name => page.getByRole("button", {name, exact: true});
  const finished = async selector => {
    await frame.locator(selector + ":enabled").waitFor({timeout: 180_000});
    const error = await frame.locator("#status").getAttribute("data-error");
    assert.notEqual(error, "true", await frame.innerText("#status"));
  };
  const nextPaint = () => frame.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await finished("#upload");
  await nextPaint();
  const sample = await frame.locator("#photo").evaluate(canvas => canvas.toDataURL());
  const photo = { name: "amber.png", mimeType: "image/png", buffer: Buffer.from(sample.split(",")[1], "base64") };
  assert.ok(photo.buffer.byteLength <= 4 * 1024 ** 2);
  await click("#transparent");
  await frame.locator("#shadow").press("Home");
  await nextPaint();
  const reference = await frame.locator("#photo").evaluate(canvas => canvas.toDataURL());
  await click("#lilac");
  await frame.setInputFiles("#file", photo);
  await frame.waitForFunction(() => document.getElementById("filename").textContent === "amber.png");
  const compareMask = image => image.evaluate(async (result, expected) => {
    const reference = new Image();
    reference.src = expected;
    await Promise.all([reference.decode(), result.decode()]);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext("2d");
    function alpha(source) {
      ctx.clearRect(0, 0, 512, 512);
      ctx.drawImage(source, 0, 0, 512, 512);
      return ctx.getImageData(0, 0, 512, 512).data;
    }
    const truth = alpha(reference);
    const actual = alpha(result);
    let intersection = 0, union = 0;
    for (let i = 3; i < truth.length; i += 4) {
      if (truth[i] > 127 && actual[i] > 127) intersection++;
      if (truth[i] > 127 || actual[i] > 127) union++;
    }
    return { width: result.naturalWidth, height: result.naturalHeight, iou: intersection / union };
  }, reference);
  await click("#remove-background");
  if (ready.includes("sam21-tiny")) {
    const preview = page.getByAltText("Input preview");
    await preview.waitFor();
    const {width, height} = await preview.boundingBox();
    const point = (x, y) => preview.click({position:{x:width*x, y:height*y}});
    await point(.5, .4);
    await point(.5, .7);
    await page.getByRole("checkbox",{name:"Exclude"}).click();
    await point(.08, .08);
    await button("Run locally").click();
    await button("Share result with Product Image Studio").waitFor({timeout:120_000});
    const selected = await compareMask(page.getByAltText("Processed result"));
    console.log("SAM 2.1 Tiny", selected);
    assert.ok(selected.iou > .8, "The selection diverged from the synthetic object");
    await button("Share result with Product Image Studio").click();
    await finished("#remove-background");
    assert.match(await frame.innerText("#status"), /Cutout ready/);
    await shot("product-local-selection");
  } else {
    await page.getByRole("button", {name:/Download and install|Retry or resume/}).first().waitFor();
    assert.equal(await button("Run locally").count(), 0);
    await button("Close").click();
    await finished("#remove-background");
    console.log("SAM absent. Preserved the input and switched to BiRefNet without downloading.");
  }
  assert.equal(await frame.innerText("#filename"), "amber.png");
  const begin = Date.now();
  await click("#cutout-file");
  await page.getByLabel("Choose a file", {exact: true}).setInputFiles(photo);
  await button("Remove background").click();
  await button("Share with Product Image Studio").waitFor({timeout: 120_000});
  const mask = await compareMask(page.getByAltText("Image with its background removed"));
  console.log("BiRefNet Lite", mask, Date.now() - begin + " ms");
  assert.ok(mask.iou > .8, "The approved foreground diverged from the synthetic object");
  await button("Share with Product Image Studio").click();
  await button("Confirm").click();
  await finished("#remove-background");
  await shot("product-local-cutout");
  const exported = await download(page, "#export-image");
  assert.equal(exported.toString("ascii", 1, 4), "PNG");

  await click("#listing-tab");
  await frame.fill("#title", "CALA Cedar Bath Oil");
  await frame.fill("#facts", "100 ml. Amber bottle, black cap and a cream label with an orange sun.");
  const describe = Date.now();
  await click("#describe-image");
  await button("Recognize PNG").waitFor({timeout: 20_000});
  await page.getByAltText("Picture provided by the app").waitFor();
  await button("Recognize PNG").click();
  await button("Share answer").click({timeout: 120_000});
  await finished("#describe-image");
  const notes = await frame.inputValue("#observation");
  assert.ok(notes.trim());
  console.log("SmolVLM2", notes, Date.now() - describe + " ms");
  assert.equal(await frame.isChecked("#use-notes"), false);
  await frame.fill("#observation", "");
  await click("#check-color");
  await button("Recognize PNG").click();
  await button("Share answer").click({timeout: 120_000});
  await finished("#check-color");
  const color = await frame.inputValue("#observation");
  console.log("SmolVLM2 color", color);
  assert.ok(color.trim());
  const draft = Date.now();
  await click("#draft");
  await finished("#draft");
  const result = {};
  for (const key of ["listing-title", "alt", "description"]) result[key] = await frame.inputValue("#" + key);
  console.log("Qwen 2.5", result, Date.now() - draft + " ms", await frame.innerText("#status"));
  assert.ok(Object.values(result).every(value => value.trim()));
  assert.doesNotMatch(Object.values(result).join(" "), /supplement|organic|100%|natural|12|bathroll/i);
  assert.equal(result.description.match(/100\s*ml/gi)?.length, 1);
  await shot("product-local-listing");
  await click("#save");
  await finished("#save");
  const markdown = await download(page, "#export");
  assert.ok(markdown.includes(result.description));

  await click("#image-tab");
  await click('[data-scene="Midnight"]');
  await click("#save-project");
  await click("#confirm-project");
  await finished("#save-project");
  assert.match(await frame.innerText("#status"), /Project saved/);
  await click("#new");
  await click("#recent");
  await frame.locator("#saved .entry").filter({hasText:"CALA Cedar Bath Oil"}).first().click();
  await finished("#save-project");
  assert.match(await frame.innerText("#status"), /Project opened/);
  assert.equal(await frame.inputValue("#description"), result.description);
  assert.equal(await frame.locator('[data-scene="Midnight"]').getAttribute("aria-pressed"),"true");
  await click("#compare");
  assert.equal(await frame.innerText("#before-label"), "Original");
  await shot("product-local-restored");
  console.log("Reopened saved media, style and generated listing, then compared the original to the final scene.");
}, ["sam21-tiny"]);
