// Usage: node tests/pausefold-installed.mjs COVE_LOCAL_SERVICE PAUSEFOLD_ARCHIVE [PREVIOUS_ARCHIVE]
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { readdirSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const [binary, archive, previous] = process.argv.slice(2);
assert.ok(binary && archive, "Provide a local service and a Pausefold archive.");
const store = new URL("../node_modules/.pnpm/", import.meta.url);
const bundled = readdirSync(store).find(name => name.startsWith("playwright-core@"));
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ||
  (bundled ? fileURLToPath(new URL(bundled + "/node_modules/playwright-core", store)) : "playwright-core"));

// A two-second quiet gap between distinct full-range stereo blocks. Put a
// metadata chunk before fmt to catch decoders that assume a fixed rate offset.
const rate = 44100;
const header = 56;
function recording() {
  const buffer = Buffer.alloc(header + rate * 6 * 4);
  buffer.write("RIFF");
  buffer.writeUInt32LE(buffer.length - 8, 4);
  buffer.write("WAVEJUNK", 8);
  buffer.writeUInt32LE(4, 16);
  buffer.write("testfmt ", 20);
  buffer.writeUInt32LE(16, 28);
  buffer.writeUInt16LE(1, 32);
  buffer.writeUInt16LE(2, 34);
  buffer.writeUInt32LE(rate, 36);
  buffer.writeUInt32LE(rate * 4, 40);
  buffer.writeUInt16LE(4, 44);
  buffer.writeUInt16LE(16, 46);
  buffer.write("data", 48);
  buffer.writeUInt32LE(buffer.length - header, 52);
  for (let i = 0; i < 6 * rate; i++) {
    if (i >= rate * 2 && i < rate * 4) continue;
    buffer.writeUInt16LE((i * 449) & 65535, header + i * 4);
    buffer.writeUInt16LE((i * 269 + 1424) & 65535, header + i * 4 + 2);
  }
  return {name: "Field take.wav", mimeType: "audio/wav", buffer};
}

async function install(url, launchToken) {
  const response = await fetch(url + "/launch?token=" + encodeURIComponent(launchToken), {redirect:"manual"});
  assert.equal(response.status, 303);
  const session = new URLSearchParams(response.headers.get("location").split("#")[1]).get("cove-session");
  const headers = {"X-Cove-Session-Token":session, Origin:url};
  const info = await (await fetch(url + "/api/session", {headers})).json();
  headers["X-Cove-CSRF-Token"] = info.csrf_token;
  async function call(path, data) {
    const form = data instanceof FormData;
    const result = await fetch(url + "/api/browser-apps" + path, {method:"POST",
      headers:form ? headers : {...headers, "Content-Type":"application/json"},
      body:form ? data : JSON.stringify(data)});
    assert.equal(result.status, 200, path);
    return result.json();
  }
  async function copy(path, grants, target = "") {
    const form = new FormData();
    form.set("archive", new Blob([await readFile(path)]), "Pausefold.coveapp");
    const preview = await call("/import", form);
    return call("/install", {preview:preview.id, target, name:"Pausefold", grants});
  }
  const old = previous && await copy(previous, ["local.denoise","files.save"]);
  const app = await copy(archive, ["files.save"], old?.id);
  if (old) assert.equal(app.id, old.id, "The updated copy must keep its identity");
  assert.deepEqual(app.grants.sort(), ["files.save"]);
  return (await call("/instances/" + app.id + "/open", {})).url;
}

async function exercise(browser, url, handoff) {
  const page = await browser.newPage({viewport:{width:1440,height:900}, locale:"en-US", acceptDownloads:true, reducedMotion:"reduce"});
  page.setDefaultTimeout(12000);
  const reviews = [], violations = [], downloads = [];
  page.on("download", file => downloads.push(file));
  page.on("pageerror", error => violations.push(error.name));
  await page.route("**/*", route => {
    const request = route.request();
    if (!request.url().startsWith(url + "/")) return route.abort();
    const body = request.postDataBuffer();
    if (body?.length > 16384 || body?.includes("Field take") || body?.includes("local.denoise"))
      violations.push("unexpected payload");
    if (request.url().endsWith("/rpc") && body) {
      const rpc = JSON.parse(body.toString());
      if (rpc.method === "audio.save") {
        reviews.push(rpc.method);
        if (Object.keys(rpc).some(key => !["method","generation","revision"].includes(key)))
          violations.push("audio request included extra fields");
      }
    }
    return route.continue();
  });
  await page.goto(url + handoff).catch(() => {throw new Error("Could not open the installed copy.");});
  const frame = page.frameLocator("iframe").first().frameLocator("iframe").first();
  const click = id => frame.locator("#" + id).click();
  const waitIdle = () => frame.locator("#busy").waitFor({state:"hidden"});
  const button = name => page.getByRole("button", {name, exact:true});
  const pick = async file => {
    await click("file");
    assert.match(await frame.locator("#fileNote").innerText(), /Drop audio/);
    assert.equal(await frame.locator("#files button:visible").first().getAttribute("id"), "open");
    const [picker] = await Promise.all([page.waitForEvent("filechooser"), click("open")]);
    await picker.setFiles(file);
  };
  const save = async () => { await click("actions"); await click("save"); };
  await frame.locator("#editPauses").waitFor();
  await pick([]);
  await waitIdle();
  assert.equal(await frame.locator("#filename").textContent(), "Voice intro.wav");

  const file = recording();
  await pick({...file, buffer:Buffer.from("Invalid recording")});
  await frame.locator("#notice").filter({hasText:/Could not decode/}).waitFor();
  await waitIdle();
  assert.equal(await frame.locator("#filename").textContent(), "Voice intro.wav");

  // Exercise drag-and-drop in the installed sandbox without the host model picker.
  await frame.locator("#editor").evaluate((root, encoded) => {
    const dataTransfer = new DataTransfer();
    const bytes = Uint8Array.from(atob(encoded), c=>c.charCodeAt(0));
    dataTransfer.items.add(new File([bytes], "Dropped.wav", {type:"audio/wav"}));
    for(const type of ["dragover","drop"]) root.dispatchEvent(new DragEvent(type, {dataTransfer, bubbles:true, cancelable:true}));
  }, file.buffer.toString("base64"));
  await frame.locator("#filename").filter({hasText:"Dropped.wav"}).waitFor();
  await waitIdle();
  await pick(file);
  await frame.locator("#filename").filter({hasText:file.name}).waitFor();
  assert.equal(await frame.locator("#original span").textContent(), "Original");
  await click("limit");
  await frame.locator("#input").fill("5");
  await click("accept");
  await frame.locator("#after").filter({hasText:"00:05"}).waitFor();
  await click("actions");
  assert.match(await frame.locator("#saveFormat").textContent(), /16-bit.*44\.1 kHz.*Stereo/);
  const canSaveWav = await frame.locator("#editor").evaluate(() => globalThis.cove.supports("audio.save"));
  assert.equal(await frame.locator("#save").isVisible(), canSaveWav);
  if (canSaveWav) {
    await click("save");
    await button("Cancel").click();
    await waitIdle();
    assert.equal(downloads.length, 0);
    assert.equal(await frame.locator("#after").textContent(), "00:05");

    await save();
    await page.getByText("Field take-edited.wav", {exact:true}).waitFor();
    const [download] = await Promise.all([page.waitForEvent("download"), button("Download file").click()]);
    await waitIdle();
    assert.equal(download.suggestedFilename(), "Field take-edited.wav");
    const out = await readFile(await download.path());
    assert.equal(out.readUInt16LE(20), 1);
    assert.equal(out.readUInt16LE(22), 2);
    assert.equal(out.readUInt32LE(24), rate);
    assert.equal(out.readUInt16LE(34), 16);
    assert.equal(out.length, 44 + rate * 5 * 4);
    assert.equal(out.readUInt32LE(40), out.length - 44);
    const expected = Buffer.concat([file.buffer.subarray(header, header + rate * 2 * 4),
      Buffer.alloc(rate * 4), file.buffer.subarray(header + rate * 4 * 4)]);
    assert.ok(out.subarray(44).equals(expected), "Every retained stereo sample must survive the edit.");
    assert.equal(downloads.length, 1);
    assert.ok(reviews.length >= 2, "Expected review before each save attempt.");
    await click("actions");
    console.log("Host WAV export passed. 44.1 kHz stereo, sample-exact, cancel and retry.");
  } else {
    assert.match(await frame.locator("#exportNote").innerText(), /WAV export is unavailable/);
    assert.equal(reviews.length, 0);
    console.log("Host has no WAV export. No WAV action was offered.");
  }
  await click("video");
  await click("accept");
  await button("Download file").waitFor({timeout:40000});
  const [video] = await Promise.all([page.waitForEvent("download"), button("Download file").click()]);
  await waitIdle();
  const movie = await readFile(await video.path());
  assert.ok(movie.length > 24000, "The recording should include a rendered video.");
  if (video.suggestedFilename().endsWith(".mp4")) {
    assert.ok(movie.includes("soun") && movie.includes("vide"), "Expected audio and video tracks.");
  } else {
    assert.match(video.suggestedFilename(), /[.]webm$/);
    assert.ok(movie.includes("A_OPUS") && movie.includes("V_VP8"), "Expected audio and video tracks.");
  }
  assert.equal(downloads.length, canSaveWav ? 2 : 1);
  assert.deepEqual(violations, []);
  console.log("Installed Pausefold passed. Import by picker and drop, 6 s to 5 s, no denoise or audio upload.",
    video.suggestedFilename(), movie.length, "bytes with both tracks.");
}

const home = await mkdtemp(join(tmpdir(), "pausefold-installed-"));
let service, browser;
try {
  service = spawn(binary, ["--port", "19537", "--data-dir", home, "--control-token", randomUUID()],
    {env:{...process.env, COVE_DATA_DIR:home}, stdio:["ignore","pipe","ignore"]});
  const lines = createInterface({input:service.stdout});
  const [line] = await once(lines, "line", {signal:AbortSignal.timeout(15000)});
  const {url, launch_token} = JSON.parse(line);
  assert.equal(new URL(url).hostname, "127.0.0.1");
  const handoff = await install(url, launch_token);
  browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome", args:["--enable-unsafe-swiftshader"]});
  await exercise(browser, url, handoff);
} finally {
  await browser?.close();
  if (service?.pid && service.exitCode === null && !service.signalCode) {
    const exit = once(service, "exit");
    service.kill("SIGTERM");
    await exit;
  }
  await rm(home, {recursive:true, force:true});
}
