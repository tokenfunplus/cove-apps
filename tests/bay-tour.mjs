import assert from "node:assert/strict";

// Use with the bay-installed harness and a temporary Cove profile.
export default async function walk(w, options) {
  if (options.denied) return;
  const { click, shot, resize } = w;
  w.page.setDefaultTimeout(16000);
  const wait = (selector) => w.f.waitForSelector(selector);
  const gone = (selector) => w.f.waitForSelector(selector, { state: "hidden" });
  const plan = () =>
    w.f.evaluate(() => ({
      parts: room.partitions?.length || 0,
      pieces: room.items.length,
      image: room.trace?.length || 0,
      time: room.lighting?.time,
    }));
  const picture = async () => {
    await gone("#tourLoad");
    assert.ok(
      await w.f
        .locator("#baySpace")
        .evaluate((c) => c.width > 300 && c.height > 300),
    );
    await w.page.waitForTimeout(480);
  };
  await resize(1280);
  const original = await plan();
  await click("#floorPlan");
  await click("#traceExample");
  await shot("calibration");
  await click("#traceNext");
  await click("#traceAdd");
  await click("#traceClose");
  assert.deepEqual(await plan(), original);
  await click("#walk");
  await picture();
  await shot("day");
  const pov = () => w.f.getAttribute("#pov", "transform");
  const start = await pov();
  await w.page.keyboard.down("w");
  await w.f.waitForFunction(
    (initial) =>
      document.querySelector("#pov").getAttribute("transform") !== initial,
    start,
  );
  await w.page.keyboard.up("w");
  await click("#resetTour");
  await click("#lightButton");
  await click('[data-sky="Night"]');
  await w.f.locator("#light-warmth").press("ArrowRight");
  await shot("lamps");
  await click('[data-sky="Sunset"]');
  await shot("settings");
  await click("#keepLight");
  await click("#above");
  await shot("orbit");
  await click("#onFoot");
  await click("#focusTour");
  await gone("#tourNotice");
  await shot("lens");
  await click("#revealTour");
  await resize(390);
  await shot("touch");
  await click("#exitTour");
  await gone("#tour");
  await resize(1280);
  assert.equal((await plan()).time, 1030);
  await click("#floorPlan");
  await click("#traceExample");
  await click("#traceNext");
  await click("#traceAdd");
  await w.fill("#traceWallX", "32");
  await w.fill("#traceWallW", "46");
  await w.fill("#traceWallY", "89");
  await w.fill("#traceWallD", "10");
  await w.theme("dark");
  await shot("tracing");
  await w.theme("light");
  await click("#traceApply");
  await gone("#planImport");
  await wait("#stage image");
  const current = await plan();
  assert.ok(current.image > 1000);
  assert.equal(current.parts, 1);
  assert.equal(current.pieces, original.pieces);
  await click("#undo");
  assert.equal((await plan()).image, 0);
  await click("#redo");
  await click("#save");
  await w.fill("#sheet [name=title]", "Courtyard");
  await click("[data-save]");
  await gone("#sheet");
  await w.f.waitForFunction(
    () => document.querySelector("#savedState").textContent === "Draft saved",
  );
  assert.ok(
    await w.f.evaluate(async () => {
      const choice = (await reviewItems()).items[0];
      return (
        !choice.content.includes("base64") &&
        unpackRoom(choice.content).partitions.length === 1
      );
    }),
  );
  await w.rerun();
  w.page.setDefaultTimeout(16000);
  assert.deepEqual(await plan(), current);
  await click("#plan");
  await wait("#stage image");
  await shot("overlay");
  await click("#floorPlan");
  await click("#editTrace");
  await wait("#traceCanvas");
  await click("#traceApply");
  await gone("#planImport");
  await click("#walk");
  await picture();
  await click("#above");
  await shot("partitions");
  await w.page.keyboard.press("Escape");
  await gone("#tour");
  assert.deepEqual(await plan(), current);
  console.log(
    "Tour, plan import, undo, lighting, private image and reopen checks passed.",
  );
}
