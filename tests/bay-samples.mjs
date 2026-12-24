import assert from "node:assert/strict";

// Use the bay-installed harness to exercise a separate sample preview
// over an existing draft, including the nested tour and language switch.
export default async function samples(w, options) {
  if (options.denied) return;
  const { click, resize, shot } = w;
  const draft = () => w.f.evaluate(() => JSON.stringify(room));
  const period = (name) => '[data-period="' + name + '"]';
  const locale = async (tag) => {
    await w.f.locator("#samplesPanel select").selectOption(tag);
    await w.f.waitForFunction(
      (tag) =>
        document.documentElement.lang === tag &&
        document.querySelector("#samplesPanel select").value === tag,
      tag,
    );
  };
  w.page.setDefaultTimeout(18000);
  await resize(1280);
  await click("#measure");
  const title = "Study \u66f8\u658e 04";
  await w.fill("#sheet [name=title]", title);
  await click("#sheet [data-save]");
  await w.f.waitForFunction(
    () => room.title.startsWith("Study") && saveState === "Draft saved",
  );
  const before = await draft();
  await click("#samples");
  assert.equal(await w.f.locator("[data-home]").count(), 6);
  await locale("zh-Hans");
  await click("#sampleModel");
  await shot("sample-model");
  await resize(390);
  await locale("ko");
  await click('[data-home="2"]');
  await shot("sample-panel");
  await locale("ja");
  await resize(320);
  await shot("sample-narrow");
  assert.ok(
    await w.f.locator("#sampleApply").evaluate((el) => el.clientHeight <= 46),
  );
  await click("#samplePlan");
  await click("#sampleFurnished");
  await resize(1280);
  await click("#sampleApply");
  const empty = JSON.parse(await draft());
  assert.equal(empty.items.length, 0);
  assert.equal(empty.w, 600);
  assert.ok(empty.partitions.length);
  await click("#undo");
  assert.equal(await draft(), before);
  await click("#samples");
  await locale("zh-Hans");
  await click('[data-home="3"]');
  await click("#sampleWalk");
  await w.f.waitForSelector("#tourLoad", { state: "hidden" });
  const camera = () => w.f.getAttribute("#pov", "transform");
  const initial = await camera();
  await click("#byWindow");
  await shot("window-day");
  const close = await camera();
  assert.notEqual(close, initial);
  await click(period("Night"));
  await shot("window-night");
  assert.equal(await camera(), close);
  await click("#byWindow");
  await w.f.waitForFunction(
    (value) =>
      document.querySelector("#pov").getAttribute("transform") === value,
    initial,
  );
  assert.equal(await w.f.getAttribute(period("Night"), "aria-pressed"), "true");
  await shot("sample-night");
  await click("#lightButton");
  assert.ok(await w.f.isHidden("#keepLight"));
  await click("#closeLight");
  await click(period("Daylight"));
  await shot("sample-day");
  await click("#above");
  await shot("sample-orbit");
  await click("#byWindow");
  assert.equal(await w.f.getAttribute("#onFoot", "aria-pressed"), "true");
  await click("#byWindow");
  assert.equal(await w.f.getAttribute("#above", "aria-pressed"), "true");
  await click("#exitTour");
  assert.equal(await draft(), before);
  await click("#samplesClose");
  await w.f.waitForFunction(() => saveState === "Draft saved");
  await w.rerun();
  await w.f.waitForSelector("#measure");
  assert.equal(await w.f.getAttribute("html", "lang"), "zh-Hans");
  assert.equal(await draft(), before);
  await click("#open");
  await click("#browse");
  await click('[data-home="4"]');
  await click("#sampleApply");
  const current = JSON.parse(await draft());
  assert.ok(current.items.length >= 16);
  assert.equal(current.w, 1100);
  await w.f.locator("header select").selectOption("en");
  assert.equal(await draft(), JSON.stringify(current));
  await click("#walk");
  await w.f.waitForSelector("#tourLoad", { state: "hidden" });
  await click(period("Night"));
  await click("#lightButton");
  await click("#keepLight");
  await click("#exitTour");
  await w.f.waitForFunction(() => saveState === "Draft saved");
  await w.rerun();
  await w.f.waitForSelector("#measure");
  assert.equal(await w.f.getAttribute("html", "lang"), "en");
  assert.equal(JSON.parse(await draft()).lighting.time, 1210);
}
