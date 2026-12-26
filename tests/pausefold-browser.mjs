// Run with node tests/pausefold-browser.mjs /path/to/Pausefold.html
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

assert.ok(process.argv[2], "Provide the standalone Pausefold HTML file.");
const store = new URL("../node_modules/.pnpm/", import.meta.url);
const bundled = readdirSync(store).find(name => name.startsWith("playwright-core@"));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ||
  (bundled ? fileURLToPath(new URL(bundled + "/node_modules/playwright-core", store)) : "playwright-core"));

// Two distinct two-second speech stand-ins with two seconds of silence between them.
function fixture() {
  const rate = 16000;
  const bytes = Buffer.alloc(44 + 6 * rate * 2);
  bytes.write("RIFF");
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(rate, 24);
  bytes.writeUInt32LE(rate * 2, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(bytes.length - 44, 40);
  let seed = 15;
  for (let i = 0; i < 2 * rate; i++) {
    seed = seed * 16807 % 2147483647;
    bytes.writeInt16LE((seed % 16000) - 8000, 44 + i * 2);
    bytes.writeInt16LE((seed % 8000) - 4000, 44 + (4 * rate + i) * 2);
  }
  return { name: "Two blocks.wav", mimeType: "audio/wav", buffer: bytes };
}

function checkWav(bytes) {
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 12), "WAVE");
  const rate = bytes.readUInt32LE(24);
  assert.equal(bytes.readUInt16LE(22), 1);
  assert.equal(bytes.readUInt16LE(34), 16);
  assert.equal(bytes.length - 44, bytes.readUInt32LE(40));
  assert.equal(bytes.length - 44, rate * 2 * 5, "Expected a five-second mono edit");
  const active = second => bytes.subarray(44 + second * rate * 2, 44 + second * rate * 2 + 1600).some(Boolean);
  assert.ok(active(1) && !active(2.5) && active(4), "Expected both speech blocks and their pause");
}

async function check(browser, width, height, chinese = false) {
  const page = await browser.newPage({ viewport: { width, height }, offline: true,
    acceptDownloads: true, reducedMotion: "reduce", locale: "en-US" });
  const errors = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if(msg.type()==="error") errors.push(msg.text()); });
  const click = id => page.locator(id).click();
  const expectCap = value => page.locator("#cap").filter({ hasText: value }).waitFor();
  async function duration() {
    const [minutes, seconds] = (await page.locator("#after").innerText()).split(":").map(Number);
    return minutes * 60 + seconds;
  }
  async function limit(seconds) {
    await click("#limit");
    await page.locator('#input[type="number"]').fill(String(seconds));
    await click("#accept");
    await page.locator("#dialog").waitFor({ state: "hidden" });
    assert.equal(await page.locator("#limit.over").count(), 0);
  }
  await page.goto(pathToFileURL(process.argv[2]).href);
  assert.equal(await page.locator("#art").getAttribute("data-scene"), "1");
  await click("#editPauses");
  assert.equal(await page.locator("#art").getAttribute("data-scene"), "3");
  assert.equal(await page.locator("#amount span").innerText(), "Cap for all unlocked pauses");
  await expectCap("0.40 s");
  assert.equal(await duration(), 60);
  const rect=await page.locator("#thumb").boundingBox();
  const x=rect.x+rect.width/2, y=rect.y+rect.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+24,y,{steps:4});
  assert.ok(await duration()>60);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.equal(await duration(),60);
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x-26,y,{steps:4});
  await page.mouse.up();
  assert.ok(await duration()<60);
  await click("#undo");
  assert.equal(await duration(),60);
  await click("#protect");
  assert.equal(await duration(),61.15);
  const notice = page.locator("#notice");
  await notice.waitFor();
  const toast = await notice.boundingBox();
  const wave = await page.locator("#track").boundingBox();
  assert.ok(toast.y + toast.height <= wave.y, "The confirmation must not hide the timeline");
  const kept = await page.locator("#kept").boundingBox();
  assert.ok(kept.y + kept.height <= toast.y, "The confirmation must not hide the pause length");
  assert.match(await page.locator("#hint").innerText(), /over limit/i);
  await click("#undo");
  assert.ok(await notice.isHidden(), "Undo left a stale lock confirmation");
  assert.equal(await notice.textContent(), "");
  assert.equal(await duration(),60);
  await click("#amount");
  assert.equal(await page.locator("#title").innerText(), "Cap for all unlocked pauses");
  await page.locator("#input").fill("0.401");
  await click("#accept");
  assert.equal(await duration(),60.012);
  await click("#undo");
  await page.locator("#thumb").press("ArrowRight");
  await expectCap("0.41 s");
  await page.locator("#limit.over").waitFor();
  assert.ok(await duration() > 60);
  await click("#undo");
  await expectCap("0.40 s");
  assert.equal(await duration(), 60);
  await click("#preview");
  await page.locator("#preview").filter({ hasText: "Pause" }).waitFor();
  await click("#preview");
  await page.locator("#preview").filter({ hasText: /Preview|Resume/ }).waitFor();
  await limit(59);
  assert.ok(Math.abs(await duration() - 59) < 0.02);

  if (chinese) {
    await click("#openSettings");
    await page.locator('#settings input[name="language"][value="zh"]').check();
    await click("#doneSettings");
    assert.equal(await page.locator("#amount span").innerText(),
      "\u6240\u6709\u672a\u9501\u5b9a\u505c\u987f\u7684\u4e0a\u9650");
  }
  await click("#words");
  assert.equal(await page.locator("#art").getAttribute("data-scene"), "2");
  await click("#trySpeech");
  await page.locator(".candidate").first().waitFor();
  const sampleLength = await duration();
  assert.equal(await page.locator(".candidate input:checked").count(), 1);
  assert.equal(await page.locator(".candidate[data-decision=suggest] mark").innerText(),
    "\u6211\u4eec\u5148\u770b\u4e00\u4e0b");
  assert.equal(await page.locator("#draftDuration").innerText(),"00:19.035");
  assert.deepEqual(await page.locator(".projection small").allInnerTexts(), chinese ?
    ["\u539f\u97f3", "\u8349\u7a3f"] : ["Original", "Draft"]);
  assert.equal(await page.locator("#sourceDuration").innerText(), "00:21.765");
  const breakdown = async (count, total, words) => {
    const text = await page.locator("#difference").innerText();
    assert.deepEqual(text.match(/\d+(?:\.\d+)?/g), [String(count), total, "1.48", words]);
    assert.match(text, chinese ? /\u505c\u987f.*\u8bed\u53e5/ : /Pauses.*Words/);
  };
  await breakdown(1, "2.73", "1.25");
  await click("#clearWords");
  assert.equal(await page.locator("#draftDuration").innerText(), "00:20.285");
  await breakdown(0, "1.48", "0.00");
  await click("#suggested");
  await breakdown(1, "2.73", "1.25");
  await click("#playDraft");
  await page.locator("#playDraft[aria-pressed=true]").waitFor();
  await click("#listenFirst");
  assert.equal(await page.locator(".candidate input").count(),3);
  assert.equal(await page.locator("#playDraft").getAttribute("aria-pressed"),"false");
  await click("#listenFirst");
  assert.equal(await duration(),sampleLength);
  await click("#applySpeech");
  assert.equal(await duration(),19.035);
  assert.ok(await notice.isVisible());
  await click("#undo");
  assert.ok(await notice.isHidden(), "Undo left a stale speech confirmation");
  assert.equal(await duration(),sampleLength);
  await click("#words");
  assert.equal(await page.locator(".candidate input:checked").count(),0);
  await click("#wordClose");

  await click("#file");
  const [picker] = await Promise.all([page.waitForEvent("filechooser"), click("#open")]);
  await picker.setFiles(fixture());
  await page.locator("#filename").filter({ hasText: "Two blocks" }).waitFor();
  await limit(5);
  await click("#actions");
  const [download] = await Promise.all([page.waitForEvent("download"), click("#save")]);
  assert.match(download.suggestedFilename(), /\.wav$/i);
  checkWav(await readFile(await download.path()));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  await page.close();
  console.log("Passed Pausefold standalone at " + width + "x" + height + (chinese ? " with Chinese labels" : ""));
}

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
  await check(browser, 1440, 900);
  await check(browser, 320, 680);
  await check(browser, 320, 620, true);
} finally {
  await browser.close();
}
