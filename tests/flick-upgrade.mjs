// Run through flick-installed.mjs NEW.coveapp --upgrade-from OLD.coveapp.
// The harness provides a disposable instance and a virtual camera. Set
// COVE_REQUIRE_CAMERA_REFERENCE=1 to require live preview rather than fallback.
import assert from "node:assert/strict";

export async function upgrade({ previous, archive, install, workspace }) {
  const id = await install(previous, ["1.0.0", "1.5.0"]);
  let w = await workspace(id);
  const tap = (key) => w.click('[data-act="' + key + '"]');
  const ok = () => w.click("#sheet [data-act=ok]");
  const idle = () =>
    w.f.waitForFunction(() => !busy && !locking && !sheetOpen());
  const read = () => w.f.evaluate(() => structuredClone(reel()));
  const title = "The test print \u00B7 \u661F";
  const selectedPhoto = () =>
    w.f.waitForFunction(() => {
      const photo = current()?.photo;
      return !!photo && assets.has(photo) && !busy && !locking;
    });

  // Add a synthetic photograph with a familiar center color to the first
  // example. The source frame lets us verify the actual live guide pixels.
  await w.f.waitForFunction(() => assets.has("fox0"));
  await w.f.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 360;
    const g = c.getContext("2d");
    g.fillStyle = "#fc4c18";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#152443";
    g.fillRect(0, 0, 60, c.height);
    const blob = await new Promise((resolve) => c.toBlob(resolve, "image/png"));
    const item = new DataTransfer();
    item.items.add(new File([blob], "registration.png", { type: "image/png" }));
    document.dispatchEvent(new DragEvent("drop", { dataTransfer: item }));
  });
  await w.f.waitForFunction(() => !!document.querySelector("#vscale") && !busy);
  await ok();
  await selectedPhoto();
  await tap("edit");
  await tap("more");
  await idle();
  await tap("caption");
  await w.fill("#text", title);
  await ok();
  await idle();
  const before = await read();
  assert.equal(before.frames.length, 25);
  assert.equal(before.frames[1].h, 2);
  assert.equal(before.frames[1].title, title);
  assert.ok(before.frames[1].photo);
  await w.page.close();

  // Use the target copy for upgrade. Installing a fresh app could mask a
  // broken migration or a photo library disconnected from the original.
  assert.equal(await install(archive, ["1.5.1"], id), id);
  w = await workspace(id);
  await selectedPhoto();
  assert.deepEqual(await read(), before);
  const pixels = await w.f.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const g = c.getContext("2d");
    const image = await loadFrame(current());
    g.drawImage(image, 0, 0, 1, 1);
    return g.getImageData(0, 0, 1, 1).data[0];
  });
  assert.ok(pixels > 210);
  console.log(
    "Upgraded in place. Reel, title, timing and photograph survived.",
  );
  const live = await w.f.evaluate(
    () => cove.ui.getContext().cameraReference === true,
  );
  if (process.env.COVE_REQUIRE_CAMERA_REFERENCE === "1")
    assert.ok(live, "Host lacks live camera references.");
  await tap("ghost");
  const hostButton = (name) =>
    w.page
      .getByRole("button", { name, exact: typeof name === "string" })
      .last();
  const layer = w.page.getByLabel("App reference frame");
  const startPreview = async () => {
    await tap("camera");
    if (live) {
      await hostButton("Open camera").click();
      await layer.waitFor();
      const [red, green, blue, alpha] = await layer.evaluate((canvas) => {
        const g = canvas.getContext("2d");
        return Array.from(
          g.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data,
        );
      });
      assert.ok(red > 235 && green < 95 && blue < 45 && alpha === 255);
      await hostButton(/Hide reference/).click();
      await layer.waitFor({ state: "hidden" });
      await hostButton(/Show reference/).click();
      await layer.waitFor();
    }
  };
  await startPreview();
  await hostButton("Cancel").click();
  await idle();
  assert.deepEqual(await read(), before);
  await startPreview();
  await hostButton("Start").click();
  await w.f.waitForFunction(
    () => !!document.querySelector("#vghost") && !busy,
    undefined,
    { timeout: 16000 },
  );
  await layer.waitFor({ state: "hidden" });
  assert.deepEqual(await read(), before);
  await ok();
  await w.f.waitForFunction(
    () => reel().frames.length === 26 && !busy && !locking,
  );
  const after = await read();
  assert.ok(after.frames[2].photo);
  assert.notEqual(after.frames[2].photo, before.frames[1].photo);
  assert.deepEqual(after.frames[1], before.frames[1]);
  await w.rerun();
  await selectedPhoto();
  assert.deepEqual(await read(), after);
  assert.ok(
    await w.f.evaluate(async () =>
      (await getCuts()).some(
        ({ p }) => p.id === reel().id && p.frames.length === 25,
      ),
    ),
  );
  await w.page.close();
  console.log(
    live
      ? "Live reference, cancellation, alignment, checkpoint and reopen passed."
      : "Legacy post-capture alignment, cancellation, checkpoint and reopen passed.",
  );
}
