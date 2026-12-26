import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, mkdir, rm } from "node:fs/promises";
import { tmpdir, homedir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";

// Opt-in installed-app exercise. Only clone listed weights. Never copy the user's database.
export async function runLocal(app, scenario) {
  const output = ".artifacts/upgrade";
  const cli = process.env.COVEAPP_CLI || resolve(output,"coveapp");
  const service = process.env.COVE_LOCAL_SERVICE || resolve(output,"cove-local-service");
  const resources = process.env.COVE_RESOURCES || resolve(output, "runtime");
  await mkdir(output,{recursive:true});
  const home = await mkdtemp(join(tmpdir(), "workflow-local-"));
  const env = { ...process.env, COVE_DATA_DIR:home, COVE_INSECURE_FILE_SECRET_STORE:"1",
    COVE_INFERENCE_RUNTIME:join(resources, "inference", "llama-server"),
    COVE_SPEECH_RUNTIME:join(resources, "speech"),
  };
  const models = {
    "recipe-prep":["0.3.0", []],
    "rowfold":["0.11.0", ["pp-ocrv6-small"]],
    "receipt-ledger":["0.5.0", ["pp-ocrv6-small"]],
    "interview-notes":["0.4.0", ["whisper-tiny"]],
    "product-image-studio":["0.4.0", ["birefnet-lite", "smolvlm2-500m"]],
  };
  const [version, extra] = models[app];
  const selected = "qwen25-1-5b-chat";
  const wanted = app === "rowfold" ? extra : [selected, ...extra];
  const sources = process.env.COVE_TEST_MODEL_DIRS?.split(":") ||
    ["Cove", "Cove Morsel"].map(name => join(homedir(),"Library/Application Support",name,"models"));
  let child, browser, origin, session, csrf, frame, errorCount = 0;
  async function api(path, payload, method) {
    const headers = { Origin: origin, "X-Cove-Session-Token": session };
    if (csrf) headers["X-Cove-CSRF-Token"] = csrf;
    const form = payload instanceof FormData;
    if (payload && !form) headers["Content-Type"] = "application/json";
    const response = await fetch(origin + "/api/" + path, {
      method: method || (payload ? "POST" : "GET"), redirect:"error", headers,
      body: form ? payload : JSON.stringify(payload),
    });
    assert.ok(response.ok, path + " HTTP " + response.status);
    return response.json();
  }

  async function launch() {
    child = spawn(service, [
      "--port", String(21000 + Math.floor(Math.random() * 10000)), "--data-dir", home,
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
    page.setDefaultTimeout(20000);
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


  try {
    await mkdir(join(home,"models"));
    for (const id of wanted) {
      const root = sources.find(dir => existsSync(join(dir,id)));
      assert.ok(root, "Missing local model " + id);
      execFileSync("/bin/cp", ["-cR",join(root,id),join(home,"models")]);
    }
    await launch();
    const ready = (await api("local-models")).filter(m => m.state === "installed" && m.runtime_ready).map(m => m.id);
    console.log(app, "Local models ready", ready.join(", "));
    for (const id of wanted) assert.ok(ready.includes(id), "Model unavailable " + id);
    if (wanted.includes(selected)) {
      const settings = await api("settings");
      const target = { provider_id:"cove-local", model_id:selected };
      const current = await api("settings", { ...settings, active_model_set:[target] }, "PATCH");
      assert.equal(current.active_model_set[0].model_id, selected);
    }
    const id = await install(app,version);
    const page = await open(id);
    await scenario({page, frame, home, api, shot, download, browser, id});
    assert.equal(errorCount,0,"Unexpected browser errors");
  } finally {
    await browser?.close();
    if (child?.exitCode === null) {
      child.kill();
      await once(child, "exit").catch(() => {});
    }
    await rm(home, {recursive:true,force:true});
  }
}
