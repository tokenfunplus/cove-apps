// Run from the repo root with COVE_LOCAL_SERVICE and COVEAPP_CLI from beta.29.
// Only synthetic records are used. The temporary service has no model credentials.
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { chromium } from "playwright-core";

const cli = process.env.COVEAPP_CLI, service = process.env.COVE_LOCAL_SERVICE;
assert.ok(cli && service, "Set COVEAPP_CLI and COVE_LOCAL_SERVICE.");
const output = ".artifacts/upgrade";
await mkdir(output, { recursive: true });
const home = await mkdtemp(join(tmpdir(), "workflow-upgrades-"));
const env = { ...process.env, COVE_DATA_DIR: home, COVE_INSECURE_FILE_SECRET_STORE: "1" };
const cases = [
  ["receipt-ledger", "0.3.0", "0.5.0", {merchant:"Orchard Market", date:"2026-10-16", currency:"USD", amount:"36.40", category:"Groceries"}],
  ["rowfold", "0.11.0", "0.12.0", {title:"Autumn book fair"}],
  ["recipe-prep", "0.1.1", "0.3.0", {title:"Garden salad", ingredients:"Cucumber | 1 | piece", steps:"Slice and serve."}],
  ["product-image-studio", "0.1.1", "0.4.0", {title:"Amber bottle", facts:"Made of glass."}],
  ["interview-notes", "0.1.1", "0.4.0", {title:"Bakers", transcript:"We start at dawn.", notes:"Morning shift."}],
];
let child, browser, origin, session, csrf, frame, step, errorCount = 0;
async function api(path, payload) {
  const headers = { Origin: origin, "X-Cove-Session-Token": session };
  if (csrf) headers["X-Cove-CSRF-Token"] = csrf;
  const form = payload instanceof FormData;
  if (payload && !form) headers["Content-Type"] = "application/json";
  const response = await fetch(origin + "/api/" + path, {
    method: payload ? "POST" : "GET", redirect:"error", headers,
    body: form ? payload : JSON.stringify(payload),
  });
  assert.ok(response.ok, path + " HTTP " + response.status);
  return response.json();
}

async function launch() {
  child = spawn(service, [
    "--port", String(19500 + Math.floor(Math.random() * 500)), "--data-dir", home,
    "--control-token", randomUUID(), "--insecure-file-secret-store",
  ], { env, stdio: ["ignore","pipe","ignore"] });
  const lines = createInterface({input:child.stdout});
  const [line] = await once(lines, "line", {signal:AbortSignal.timeout(15000)});
  const launch = JSON.parse(line);
  origin = launch.url;
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const response = await fetch(origin + "/launch?token=" + encodeURIComponent(launch.launch_token), {redirect:"manual"});
  session = new URLSearchParams(response.headers.get("location").split("#")[1]).get("cove-session");
  assert.ok(session);
  csrf = (await api("session")).csrf_token;
  assert.equal((await api("browser-apps")).apps.length, 0);
  browser = await chromium.launch({channel:"chrome", args:["--mute-audio","--disable-background-networking"]});
}

async function install(app, version, target = "") {
  step = "pack and install " + app + " " + version;
  const file = join(home, app + "-" + version + "-" + randomUUID() + ".coveapp");
  execFileSync(cli, ["pack", "apps/cove/" + app + "/versions/" + version + "/package", file], {env});
  execFileSync(cli, ["validate", file], {env});
  const body = new FormData();
  body.set("archive", new Blob([await readFile(file)]), "sample.coveapp");
  const preview = await api("browser-apps/import", body);
  const copy = await api("browser-apps/install", {
    preview:preview.id, target, name:preview.manifest.name, grants:preview.manifest.capabilities, cloud:false,
  });
  if (target) assert.equal(copy.id, target);
  const listed = (await api("browser-apps")).apps.find(a => a.id === copy.id);
  assert.equal(listed.manifest.version, version);
  return copy.id;
}

async function open(id) {
  const page = await browser.newPage({viewport:{width:1280,height:925},locale:"en-US",colorScheme:"light"});
  page.setDefaultTimeout(7000);
  page.on("pageerror", () => errorCount++);
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.goto(origin + "/apps/" + id + "#cove-session=" + encodeURIComponent(session))
    .catch(() => { throw Error("Could not open isolated copy."); });
  const nested = page.locator(".browser-app-frame > iframe").first().contentFrame().locator("iframe").first();
  frame = await (await nested.elementHandle()).contentFrame();
  await frame.locator("main").waitFor({state:"attached"});
  return page;
}

async function shot(name) {
  await frame.page().mouse.move(1, 1);
  await frame.page().waitForTimeout(200);
  await (await frame.frameElement()).screenshot({ path:join(output, name + ".png") });
}

async function download(page, button) {
  await frame.click(button);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download file" }).click(),
  ]);
  return readFile(await download.path());
}

async function save(data) {
  for (const [id, value] of Object.entries(data)) {
    const input = frame.locator("#" + id);
    if (id === "date" && !await input.isVisible()) {
      await input.evaluate((field, date) => { field.value = date; }, value);
    } else await input.fill(value);
  }
  await frame.click("#save");
  await frame.waitForFunction(() => /saved/i.test(document.querySelector("#status").textContent) &&
    !document.querySelector("#save").disabled);
}

async function upgrade([app, old, next, data]) {
  const id = await install(app, old);
  const before = await open(id);
  step = "save in " + app + " " + old;
  await frame.locator(app === "rowfold" ? "#starter-demo:enabled" : "#save:enabled").waitFor();
  await shot(app + "-before");
  if (app === "rowfold") await frame.click("#starter-demo");
  await save(data);
  await before.close();
  await install(app, next, id);
  const page = await open(id);
  step = "verify retained data for " + app;
  if (app === "rowfold") {
    await frame.waitForFunction(title => document.querySelector("#title").value === title, data.title);
    await frame.click("#import");
    assert.equal(await frame.isDisabled("#web-guide"), true);
    await frame.click("#cancel");
    await frame.click("#web-guide");
    await frame.locator("#setup[open] #open-setup").waitFor();
    await frame.click("#setup-close");
    assert.equal(await frame.inputValue("#title"), data.title);
    await frame.click("#import");
    await frame.fill("#paste", "Details\n\n|City|Fare|\n|---|---:|\n|East|$12|\n\nOr\n\nName | Price\n--- | ---\nNorth | $29\nSouth | $41");
    await frame.click("#preview");
    await frame.click("#table-picker .cv-choice");
    await frame.getByRole("option").filter({hasText:"Name / Price"}).click();
    assert.equal(await frame.locator("#incoming td").first().innerText(), "North");
    await frame.click("#create");
    assert.equal(await frame.inputValue("#title"), "Pasted · Name");
    await frame.click("#save");
    await frame.locator("#status").filter({hasText:"Saved on this Mac"}).waitFor();
    await frame.click("#shelf");
    const saved = frame.locator("#saved button").filter({hasText:data.title}).first();
    await saved.click();
    await frame.waitForFunction(title => document.querySelector("#title").value === title, data.title);
    await frame.getByRole("button",{name:"Side by side",exact:true}).click();
    assert.match(await frame.innerText(".matrix"), /Price \+ shipping/);
    await frame.getByRole("button",{name:"Scenarios",exact:true}).click();
    await frame.fill(".scenario-editor input","Equal weights");
    await frame.click(".scenario-editor button");
    await frame.click("#save");
    await frame.locator("#status").filter({hasText:"Saved on this Mac"}).waitFor();
    await frame.click("#shelf");
    await frame.locator("#saved button").filter({hasText:data.title}).first().click();
    await frame.getByRole("button",{name:"Scenarios",exact:true}).click();
    assert.match(await frame.innerText(".scenario-cards"), /Equal weights/);
    await shot("rowfold-compare");
    const extra = await open(await install(app, next));
    await frame.locator("#starter-paste:enabled").waitFor();
    await shot("rowfold");
    step = "pairing instructions and practice without a live session";
    await frame.click("#starter-paste");
    await frame.fill("#paste", "A discarded list");
    await frame.click("#cancel");
    await frame.click("#starter-pair");
    assert.equal(await frame.locator("#setup input").count(), 0);
    await frame.locator("#open-setup").waitFor();
    await frame.click("#setup-demo");
    await frame.click("#tour-rows .book-title");
    await frame.click("#tour-rows .cost");
    assert.equal(await frame.locator("#tour-sheet .sheet-line").count(), 3);
    await frame.click("#tour-send");
    assert.match(await frame.locator("#tour-sheet .sheet-line").first().innerText(), /Quiet Cities/);
    await frame.locator("#tour-sheet button").first().click();
    assert.equal(await frame.locator("#tour-rows [aria-pressed=true] .book-title").innerText(), "Quiet Cities");
    await frame.click("#tour-dismiss");
    await frame.click("#starter-paste");
    await frame.fill("#paste", "List kept while practicing");
    await frame.click("#import");
    await frame.click("#starter-tour");
    await frame.click("#tour-rows .book-title");
    await frame.click("#tour-rows .cost");
    await frame.click("#tour-send");
    await frame.click("#tour-use");
    await frame.click("#import");
    assert.equal(await frame.inputValue("#paste"), "List kept while practicing");
    await frame.click("#cancel");
    await extra.close();
    const narrow = await open(await install(app, next));
    await frame.locator("#starter-tour:enabled").waitFor();
    await narrow.setViewportSize({ width: 320, height: 870 });
    await frame.waitForFunction(() => innerWidth <= 320);
    assert.ok(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await frame.click("#starter-paste");
    await frame.fill("#paste", "| Day | Score |\n| --- | --- |\n| Wed | 15 |");
    await frame.click("#preview");
    await frame.locator("#incoming td").first().waitFor();
    assert.ok(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await narrow.close();
    await page.close();
    return;
  }
  if (app === "interview-notes") {
    await frame.click("#library");
    await frame.fill("#filter", "Missing");
    await frame.press("#filter","Enter");
    await frame.locator("#saved p").filter({hasText:"No matching"}).waitFor();
    await frame.fill("#filter", "BAKERS");
    await frame.locator("#library-dialog").getByRole("button",{name:"Search"}).click();
  }
  if (app === "product-image-studio") {
    step = "export a sample PNG in the installed studio";
    await frame.click('[data-for="custom"]');
    await frame.locator(".cv-popup").waitFor();
    await page.keyboard.press("Escape");
    const photo = await download(page, "#export-image");
    assert.equal(photo.toString("ascii", 1, 4), "PNG");
    assert.equal(photo.readUInt32BE(16), 1600);
    assert.equal(photo.readUInt32BE(20), 1600);
    step = "export a ZIP with three sizes";
    const zip = await download(page, "#export-all");
    assert.equal(zip.toString("ascii", 0, 2), "PK");
    for (const size of ["1600x1600","1600x2000","1920x1080"]) assert.ok(zip.includes("product-" + size + ".png"));
    await frame.click("#recent");
  }
  await frame.locator("#saved button").filter({hasText:data.merchant || data.title}).first().click();
  if (app === "recipe-prep") {
    await frame.locator("#name").filter({hasText:data.title}).waitFor();
    await frame.click("#more");
    await frame.click("#basket");
    await frame.locator("#shopping button").first().click();
    await frame.locator('#shopping button[aria-checked="true"]').first().waitFor();
  } else {
    for (const [key, text] of Object.entries(data)) {
      await frame.waitForFunction(({key,text}) => document.getElementById(key).value === text, {key,text});
    }
  }
  if (app === "receipt-ledger") {
    for (const [merchant, amount, currency, category, date] of [
      ["Eastline Rail","24.90","EUR","Travel","2026-10-15"],
      ["Moss Coffee","8.15","USD","Dining","2026-10-15"],
      ["Paper & Pine","23.00","USD","Supplies","2026-10-12"],
      ["Eastline Rail","-5.00","EUR","Travel","2026-10-12"],
      ["City Books","32.75","USD","Books","2026-09-24"],
    ]) {
      await frame.click("#new");
      await save({merchant,amount,currency,category,date});
    }
    await frame.click("#new");
    assert.match(await frame.innerText("#totals"), /100.30/);
    assert.match(await frame.innerText("#totals"), /19.90/);
    await shot("receipt");
    await frame.click('[data-for="date"]');
    await frame.locator(".cv-popup").waitFor();
    await page.keyboard.press("Escape");
    step = "filter by month";
    await frame.click('[data-for="month"]');
    await frame.getByRole("option", {name:"October 2026"}).click();
    await frame.click("#filter");
    await frame.waitForFunction(() => document.querySelector("#totals").innerText.includes("67.55"));
    step = "filter by merchant";
    await frame.fill("#search","eastline");
    await frame.click("#filter");
    await frame.waitForFunction(() => document.querySelectorAll(".entry").length === 2);
    step = "download filtered CSV";
    const csv = await download(page, "#export");
    assert.equal(csv.toString().trim().split("\n").length, 3);
    assert.ok(csv.includes("-5.00"));
    assert.ok(!csv.includes("Market"));
    await frame.click("#reset");
    step = "review a photo from the inbox and verify retained source";
    await frame.locator("#attach:enabled").waitFor();
    const original = await readFile("apps/cove/receipt-ledger/versions/0.5.0/package/icon.png");
    await frame.setInputFiles("#picture", {name:"proof.png",mimeType:"image/png",buffer:original});
    await frame.click("#queue");
    await frame.click("#next-photo");
    await frame.locator("#preview:visible").waitFor();
    await frame.click("#capture summary");
    await frame.fill("#source","Private receipt text\nTotal USD 7.00");
    await frame.check("#keep");
    await save({merchant:"Bookshop",currency:"USD",date:"2026-12-05",amount:"7.00"});
    await frame.click("#new");
    await frame.locator("#saved button").filter({hasText:"Bookshop"}).first().click();
    await frame.locator("#preview:visible").waitFor();
    await frame.click("#amount");
    assert.match(await frame.innerText("#matches"),/7\.00/);
    assert.equal(await frame.isVisible("#waiting"),false);
    assert.equal(await frame.isChecked("#keep"),true);
    assert.ok(!(await download(page, "#export")).includes("Private receipt text"));
    await frame.click("#preview");
    await frame.locator("#zoom img").waitFor();
    await frame.click("#close-photo");
    await frame.click("#detach");
    await frame.click("#capture summary");
    await frame.uncheck("#keep");
    await frame.click("#save");
    await frame.locator("#status").filter({hasText:"Receipt saved"}).waitFor();
    assert.equal(await frame.inputValue("#source"),"");
    assert.equal(await frame.isVisible("#preview"),false);

  }
  for (const width of [480,320]) {
    await page.setViewportSize({width,height:870});
    await page.waitForTimeout(200);
    assert.ok(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), app + " overflow");
  }
  await page.close();
}

try {
  await launch();
  for (const item of cases) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(item[0])) continue;
    await upgrade(item);
    console.log("Passed", item[0], item[1], "to", item[2]);
  }
  assert.equal(errorCount, 0, "Unexpected browser errors");
} catch (error) {
  if (frame && !frame.isDetached()) {
    console.error("Status", (await frame.locator("#status").textContent().catch(() => ""))?.slice(0,120));
    await shot("failed-installed");
  }
  console.error(step, error.name, error.message.split("\n").slice(0,4).map(line => line.replace(/https?:[^ ]+/g, "[URL]")));

  process.exitCode = 1;
} finally {
  await browser?.close();
  if (child?.exitCode === null) {
    child.kill();
    await once(child, "exit").catch(() => {});
  }
  await rm(home, {recursive:true,force:true});
}
