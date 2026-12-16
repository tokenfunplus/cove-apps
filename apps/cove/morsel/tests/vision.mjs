import { readdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

// Supply an isolated paired test page with local vision already enabled.
// Pick synthetic or public fixtures only. Never save a meal or emit the model text.
export async function reviewPhotos(page, frame, fixtures) {
  const results = [];
  for (const [dish, expected] of Object.entries({
    pizza: ["170373", "172096"], steak: ["168731"], sushi: ["dish-sushi"],
  })) {
    const dir = join(fixtures, dish);
    const images = readdirSync(dir).filter(name=>name.endsWith(".jpg")).sort().slice(0,3);
    assert.equal(images.length, 3);
    for (const name of images) {
      const picker = page.waitForEvent("filechooser");
      await frame.locator('[data-a="snap"]').first().click();
      const start = Date.now();
      await (await picker).setFiles(join(dir, name));
      await frame.locator("#reviewPhoto, #issue:not(:empty)").first().waitFor({timeout:95000});
      assert.ok((await frame.locator("#words").inputValue()).trim());
      const predictions = await frame.locator("select[id^=match]").evaluateAll(list=>list.map(x=>x.value));
      results.push({dish, matched:predictions.some(id=>expected.includes(id)), first:expected.includes(predictions[0]), ms: Date.now()-start});
      await frame.locator('#sheet [data-a="close"]').first().click();
      await frame.locator("#sheet").waitFor({state:"hidden"});
    }
  }
  return results;
}
