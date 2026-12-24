import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// Run against a host with reviewed MP4 and WebM export enabled. The test
// starts with the built-in sample and only downloads to the temporary profile.
export default async function film(w, options) {
  const { page, click, f } = w;
  page.setDefaultTimeout(22000);
  await click("#walk");
  await f.waitForSelector("#tourLoad", { state: "hidden" });
  await click("#studioButton");
  await click('[data-studio="film"]');
  await click('[data-duration="6"]');
  await click("#recordFilm");
  await click("#recordingBar button");
  await f.waitForSelector("#recordingBar", { state: "hidden" });
  assert.equal(await f.locator("#saveFilm").count(), 0);
  await click("#recordFilm");
  await f.waitForSelector("#filmStrip img");
  await w.shot("recording");
  if (options.denied) {
    // A supported SDK method can still require a grant at invocation.
    let downloaded = false;
    page.on("download", () => (downloaded = true));
    for (const selector of ["#saveFilm", "#sequence"]) {
      if (!(await f.locator(selector).isVisible())) continue;
      await click(selector);
      await f
        .locator("#tourNotice:not([hidden])")
        .filter({ hasText: /permission|settings|denied|grant|access/i })
        .waitFor();
      assert.equal(
        await page.getByRole("button", { name: "Download file" }).count(),
        0,
      );
      await f.locator("#tourNotice").waitFor({ state: "hidden" });
    }
    assert.equal(downloaded, false);
    console.log("Denied export kept both files in Bay.");
    return;
  }
  async function review(selector, format) {
    await click(selector);
    await page.getByText(format).first().waitFor();
    const file = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download file" }).click();
    const download = await file;
    assert.match(download.suggestedFilename(), format);
    return readFile(await download.path());
  }
  const movie = await review("#saveFilm", /^Bay-tour\.(mp4|webm)$/);
  assert.ok(movie.length > 8192 && movie.length <= 32 * 1048576);
  assert.ok(
    movie.toString("ascii", 4, 8) === "ftyp" ||
      movie.readUInt32BE(0) === 0x1a45dfa3,
  );
  const zip = await review("#sequence", /^Bay-frames\.zip$/);
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  assert.equal(zip.readUInt16LE(zip.length - 12), 12);
  await click("#exitTour");
  console.log("Confirmed movie and twelve-frame ZIP downloads.");
}
