import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
export default async function test(w, opt) {
  const { page } = w;
  page.setDefaultTimeout(11000);
  const tap = (a) => w.click('[data-act="' + a + '"]'),
    s = (a) => w.click('#sheet [data-act="' + a + '"]'),
    frame = (n) => w.click('[data-ix="' + n + '"]');
  const check = async (n) => {
    await w.f.waitForFunction((n) => reel().frames.length === n && !locking, n);
  };
  const state = () => w.f.evaluate(() => JSON.stringify(reel()));
  const unavailable = async () => {
    const sheet = w.f.locator("#sheet");
    await sheet.getByText(/Enable Save files for Flick in Cove/).waitFor();
    assert.equal(await sheet.locator(".choice:visible").count(), 0);
    await s("close");
  };
  await w.f.waitForFunction(
    () =>
      $("#scene") &&
      !!current() &&
      (current().puppet || assets.has(keyOf(current()))),
  );
  if (opt.denied) {
    const before = await state();
    await tap("export");
    // Installed Mac pages can still advertise the method after grant revocation.
    if (await w.f.evaluate(() => can("media.export"))) {
      await s("still");
      await s("ok");
      await w.f.waitForFunction(() => !$("#status").hidden);
      assert.match(await w.f.locator("#status").innerText(), /Save files/);
    } else {
      await unavailable();
    }
    assert.equal(await state(), before);
    assert.equal(
      await page.getByRole("button", { name: "Download file" }).count(),
      0,
    );
    console.log("Denied export preserved the reel.");
    return;
  }
  await w.resize(1280);
  await w.theme("light");
  await w.shot("desk");
  console.log(
    "Loaded",
    await w.f.evaluate(() => [
      typeof VideoEncoder,
      can("media.export"),
      can("camera.capture"),
    ]),
  );
  await tap("mode");
  await w.f.waitForFunction(() => reel().mode === "bounce");
  await tap("undo");
  await w.f.waitForFunction(() => reel().mode === "loop");
  await tap("faster");
  await w.f.waitForFunction(() => reel().fps === 9);
  await tap("undo");
  await w.f.waitForFunction(() => reel().fps === 8);
  await tap("play");
  await w.f.waitForFunction(() => at >= 3);
  await tap("play");
  await frame(0);
  await tap("dup");
  await check(25);
  await tap("undo");
  await check(24);
  await tap("redo");
  await check(25);
  await tap("undo");
  await check(24);
  await tap("edit");
  await tap("more");
  await w.f.waitForFunction(() => current().h === 2);
  await tap("undo");
  await w.f.waitForFunction(() => !current().h);
  await tap("multi");
  await frame(3);
  await tap("caption");
  await w.fill("#text", "Meadow");
  await s("ok");
  await w.f.waitForFunction(() => reel().frames[3]?.title === "Meadow");
  await tap("undo");
  await w.f.waitForFunction(() => !reel().frames[0].title);
  await tap("shoot");
  await w.f.waitForFunction(() => !busy);
  await tap("shelf");
  await w.shot("shelf");
  await s("new");
  await w.fill("#name", "Moonrise");
  await s("ok");
  await check(0);
  await tap("puppets");
  await s("cast:2");
  await s("pose");
  await s("again");
  await check(1);
  await w.f.waitForFunction(() => !!$("#stage") && !!$("#vghost") && !busy);
  const box = await w.f.locator("#stage").boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 94, y - 40, { steps: 10 });
  await page.mouse.up();
  await w.f.locator('[data-slider="tween"]').click();
  await w.shot("puppets");
  await s("ok");
  await check(6);
  assert.ok(
    await w.f.evaluate(() => current().x > 700 && reel().frames[2].x > 640),
  );
  await tap("plan");
  await w.fill(
    "#idea",
    "A tiny rocket visits a planet. Its engine sputters. It floats away.",
  );
  await s("outline");
  await w.shot("plan");
  await s("ok");
  await w.f.waitForFunction(() => reel().beats.length === 3);
  await w.theme("dark");
  for (const width of [480, 390, 320]) {
    await w.resize(width);
    if (opt.preview) {
      await w.f.evaluate(() => ($("#status").hidden = true));
      await w.shot("panel" + width);
    }
  }
  await tap("edit");
  await tap("more");
  await w.f.waitForFunction(() => current().h === 2);
  const before = await state();
  await w.rerun();
  await w.f.waitForFunction(() => !locking);
  assert.equal(await state(), before);
  assert.ok(
    (await w.f.evaluate(() => reviewItems())).items[0].content.includes(
      "rocket",
    ),
  );
  console.log(
    "Playback, history, range titles, puppets, in-betweens, plan, resize, theme and reopen passed.",
  );
  await w.resize(1280);
  await tap("shelf");
  await s("open:1");
  await frame(0);
  await tap("puppets");
  await s("cast:1");
  await s("plus");
  await s("plus");
  await w.shot("moon");
  await s("ok");
  await check(26);
  assert.equal(await w.f.evaluate(() => current().fox), 25);
  await tap("undo");
  await check(24);
  await tap("edit");
  await tap("adjust");
  await s("close");
  await w.f.waitForFunction(() => !sheetOpen());
  await tap("shoot");
  await tap("export");
  if (opt.preview && !(await w.f.evaluate(() => can("media.export")))) {
    await unavailable();
    console.log("Preview correctly reports unavailable export.");
    return;
  }
  await s("video");
  await w.page.waitForTimeout(1000);
  console.log(
    "Export",
    await w.f.evaluate(() => [
      busy,
      locking,
      $("h2")?.textContent,
      $("#status").textContent.slice(0, 80),
    ]),
  );
  await w.f.waitForFunction(
    () => $("#headline")?.textContent === "Ready to save",
    undefined,
    { timeout: 15000 },
  );
  await w.shot("export");
  if (opt.preview) {
    await s("close");
    return;
  }
  const file = w.page.waitForEvent("download", { timeout: 20000 });
  await s("ok");
  await w.page.getByRole("button", { name: "Download file" }).click();
  const dl = await file;
  await dl.saveAs("test-" + dl.suggestedFilename());
  console.log("Film downloaded", dl.suggestedFilename());
  await w.f.waitForFunction(() => !busy);
  const prior = await state();
  await tap("export");
  await s("still");
  await w.f.waitForFunction(
    () => $("#headline")?.textContent === "Ready to save",
  );
  await s("ok");
  await w.page
    .getByRole("button", { name: "Cancel", exact: true })
    .last()
    .click();
  await w.f.waitForFunction(() => !busy);
  assert.equal(await state(), prior);
  await s("close");
  console.log("Cancel preserved the reel.");
  const data = await w.f.evaluate(() => embeddedFox[5].split(",")[1]);
  await w.f.evaluate((data) => {
    const t = new DataTransfer();
    t.items.add(
      new File(
        [Uint8Array.from(atob(data), (x) => x.charCodeAt(0))],
        "exposure.jpg",
        { type: "image/jpeg" },
      ),
    );
    document.dispatchEvent(new DragEvent("drop", { dataTransfer: t }));
  }, data);
  await w.f.waitForFunction(() => !!$("#vscale") && !busy);
  await s("ok");
  await check(25);
  const saved = await w.f.evaluate(() => current().photo);
  assert.ok(saved);
  await w.rerun();
  await w.f.waitForFunction(
    (saved) => current()?.photo === saved && assets.has(saved),
    saved,
  );
  console.log("Photo saved, read and restored.");
  const old = await state();
  await tap("camera");
  await w.page
    .getByRole("button", { name: "Cancel", exact: true })
    .last()
    .click();
  await w.f.waitForFunction(() => !busy);
  assert.equal(await state(), old);
  await tap("timer");
  await s("count:2");
  await s("interval:1");
  await s("ok");
  await tap("camera");
  await w.page
    .getByRole("button", { name: "Start", exact: true })
    .last()
    .click();
  await w.f.waitForFunction(
    () => !!$("#takeIndex") && $("#takeIndex").textContent === "1 / 2" && !busy,
    undefined,
    { timeout: 16000 },
  );
  await s("next");
  await w.f.waitForFunction(() => $("#takeIndex").textContent === "2 / 2");
  await s("ok");
  await check(27);
  console.log("Fake camera, interval sequence and cancellation passed.");
  await tap("export");
  await s("archive:0");
  await w.f.waitForFunction(
    () => $("#headline").textContent === "Ready to save",
  );
  await s("ok");
  const review = w.page.getByRole("button", { name: "Download file" });
  await review.waitFor({ timeout: 18000 });
  const zip = w.page.waitForEvent("download");
  await review.click();
  const file2 = await zip;
  const bytes = await readFile(await file2.path());
  assert.equal(bytes.readUInt16LE(bytes.length - 12), 27);
  console.log("Frame ZIP passed.");
  await w.f.waitForFunction(() => !busy && !sheetOpen());
  await tap("room");
  await s("projects");
  await w.f.waitForSelector('[data-act="cut:0"]');
  await s("backup");
  await w.f.waitForSelector('[data-act="part:0"]');
  await s("close");
  await tap("shelf");
  await s("try:0");
  await check(100);
  await w.f.waitForFunction(() => !!preparedFelt("fox"));
  await tap("edit");
  await tap("adjust");
  await s("eyes");
  await s("ok");
  await w.f.waitForFunction(() => current().face === 1 && !busy);
  await tap("sound");
  await s("trash");
  await s("ok");
  await w.f.waitForFunction(() => reel().tracks.length === 7);
  await tap("room");
  await s("language");
  await s("language:1");
  await w.f.waitForFunction(
    () => document.documentElement.lang === "zh-Hans" && !busy,
  );
  await w.rerun();
  await w.f.waitForFunction(() => document.documentElement.lang === "zh-Hans");
  assert.equal(await w.f.evaluate(() => reel().tracks.length), 7);
  await w.shot("zh");
  await tap("room");
  await s("language");
  await s("language:0");
  await w.f.waitForFunction(
    () => document.documentElement.lang === "en" && !busy,
  );
  console.log(
    "Stored snapshots, backup, acting, sound and locale reopen passed.",
  );
}
