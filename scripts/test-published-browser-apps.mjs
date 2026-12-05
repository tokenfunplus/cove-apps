import http from "node:http";
// Isolated integration acceptance. Requires built Cove binaries and Chrome.
// No personal browser profile, Provider Key or user database is used.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { randomUUID, createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, writeFile, rm, cp } from "node:fs/promises";
import { createInterface } from "node:readline";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import index from "../catalog/browser-app-index.json" with { type: "json" };
import { downloadPublishedArchive } from "./published-download.mjs";
import { releaseKey } from "./publication-baseline.mjs";
const repo = resolve(process.env.COVE_REPO_DIR ?? "../cove");
const { debugPort, debuggerSocket, boundedCDP, callBrowserFunction } =
  await import(pathToFileURL(join(repo, "scripts/browser-test-transport.mjs")));
const { stopTestProcess } = await import(
  pathToFileURL(join(repo, "scripts/test-process.mjs"))
);
const binary =
  process.env.COVE_SERVICE_BIN ??
  join(repo, ".artifacts/cove-local-service");
const cli =
  process.env.COVEAPP_TEST_CLI ?? process.env.COVEAPP_CLI ?? join(repo, ".artifacts/coveapp");
const website = process.env.COVEWEB_TEST_URL ?? "http://127.0.0.1:54977";
function compareVersions(left, right) {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);
  for (let index = 0; index < 3; index++) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
}
const stableVersions = new Map();
const publishedVersions = new Map();
const unlisted = new Set(index.unlisted_releases ?? []);
const visibleReleases = index.releases.filter((release) => !unlisted.has(releaseKey(release)));
for (const release of visibleReleases) {
  const { publisher, app, version } = release.manifest;
  const key = `${publisher}/${app}`;
  if (!publishedVersions.has(key)) publishedVersions.set(key, new Set());
  publishedVersions.get(key).add(version);
  if (release.channel !== "stable") continue;
  const previous = stableVersions.get(key);
  if (!previous || compareVersions(version, previous) > 0)
    stableVersions.set(key, version);
}
const work = await mkdtemp(join(tmpdir(), "cove-publication-"));
const evidence = resolve(
  process.env.COVE_APP_EVIDENCE_DIR ??
    join(repo, ".artifacts/browser-app-publication"),
);
await mkdir(evidence, { recursive: true });
const fixtureProviderName = "Local publication fixture (not real inference)";
const modelFixture = http.createServer((request, response) => {
  request.resume();
  if (request.url === "/v1/models") {
    response.setHeader("Content-Type", "application/json");
    response.end(
      JSON.stringify({
        data: [{ id: "publication-fixture", object: "model" }],
      }),
    );
  } else if (request.url === "/v1/chat/completions") {
    response.setHeader("Content-Type", "text/event-stream");
    const text = JSON.stringify([
      { question: "What does mizu mean?", answer: "Water" },
    ]);
    response.end(
      "data: " +
        JSON.stringify({ choices: [{ delta: { content: text } }] }) +
        "\n\ndata: [DONE]\n\n",
    );
  } else {
    response.writeHead(404);
    response.end();
  }
});
await new Promise((resolve) => modelFixture.listen(0, "127.0.0.1", resolve));
let service, chrome, socket, base, headers, cdp;
const checks = [],
  exceptions = [];
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(fn, label, timeout = 20000) {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    try {
      const value = await fn();
      if (value) return value;
    } catch (error) {
      last = error;
    }
    await pause(100);
  }
  throw new Error(label + ": " + (last?.message ?? "timeout"));
}
const check = (name) => {
  checks.push(name);
  console.log("PASS:", name);
};
async function start() {
  service = spawn(
    binary,
    [
      "--data-dir",
      join(work, "data"),
      "--port",
      "19560",
      "--control-token",
      randomUUID(),
    ],
    {
      env: { ...process.env, COVE_DATA_DIR: join(work, "data") },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  service.stderr.resume();
  const lines = createInterface({ input: service.stdout });
  const ready = JSON.parse(
    (await once(lines, "line", { signal: AbortSignal.timeout(15000) }))[0],
  );
  lines.close();
  base = ready.url;
  const response = await fetch(
    base + "/launch?token=" + encodeURIComponent(ready.launch_token),
    { redirect: "manual" },
  );
  assert.equal(response.status, 303);
  const token = new URLSearchParams(
    response.headers.get("location").split("#")[1],
  ).get("cove-session");
  const session = await (
    await fetch(base + "/api/session", {
      headers: { "X-Cove-Session-Token": token },
    })
  ).json();
  headers = {
    "X-Cove-Session-Token": token,
    "X-Cove-CSRF-Token": session.csrf_token,
    Origin: base,
  };
  return token;
}
async function api(route, body) {
  const r = await fetch(base + route, {
    method: body === undefined ? "GET" : "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const value = await r.json();
  assert.equal(r.status, 200, route + ": " + JSON.stringify(value));
  return value;
}
async function install(raw, target = "") {
  const form = new FormData();
  form.set("archive", new Blob([raw]), "app.coveapp");
  const r = await fetch(base + "/api/browser-apps/import", {
    method: "POST",
    headers,
    body: form,
  });
  const preview = await r.json();
  assert.equal(r.status, 200, JSON.stringify(preview));
  return api("/api/browser-apps/install", {
    preview: preview.id,
    target,
    name: preview.manifest.name,
    grants: preview.manifest.capabilities,
  });
}
const call = (fn, ...args) => callBrowserFunction(cdp, fn, args);
async function browserApp(fn, ...args) {
  const targets = await (
    await fetch("http://127.0.0.1:" + port + "/json/list")
  ).json();
  const target = targets.find(
    (t) =>
      t.type === "iframe" && t.url.startsWith(base + "/browser-app-assets/"),
  );
  if (!target) throw new Error("App frame not ready");
  const child = new WebSocket(
    debuggerSocket(target.webSocketDebuggerUrl, port),
  );
  try {
    await once(child, "open", { signal: AbortSignal.timeout(5000) });
    return await callBrowserFunction(boundedCDP(child), fn, args);
  } finally {
    child.close();
  }
}
async function navigate(url) {
  await cdp("Page.navigate", { url });
}
async function openApp(name, token) {
  await navigate(
    base +
      "/apps?acceptance=" +
      randomUUID() +
      "#cove-session=" +
      encodeURIComponent(token),
  );
  await until(
    () =>
      call(
        (name) =>
          [...document.querySelectorAll("a.browser-app-open")].some((link) =>
            link.textContent.trim() === name,
          ),
        name,
      ),
    "App listing",
  );
  await call(
    (name) =>
      [...document.querySelectorAll("a.browser-app-open")]
        .find((link) => link.textContent.trim() === name)
        .click(),
    name,
  );
  await until(
    () =>
      browserApp(() =>
        document.getElementById("status")?.textContent.includes("ready."),
      ),
    "App startup",
  );
}
async function button(text, selector = "button") {
  await until(
    () =>
      browserApp(
        (text, selector) =>
          !![...document.querySelectorAll(selector)].find(
            (b) =>
              !b.disabled &&
              b.getClientRects().length &&
              b.textContent.trim() === text,
          ),
        text,
        selector,
      ),
    "visible button " + text,
  );
  await browserApp(
    (text, selector) =>
      [...document.querySelectorAll(selector)]
        .find(
          (b) =>
            !b.disabled &&
            b.getClientRects().length &&
            b.textContent.trim() === text,
        )
        .click(),
    text,
    selector,
  );
}
async function sql(app, source, params = []) {
  return api("/api/browser-apps/instances/" + app.id + "/rpc", {
    generation: app.generation,
    method: "sql.query",
    statement: { sql: source, params },
  });
}
async function action(app, name, input = {}) {
  const route = "/api/browser-apps/instances/" + app.id + "/actions/" + name;
  await api(route, { generation: app.generation, input });
  const result = await call(
    (name, input) =>
      new Promise((resolve, reject) => {
        const frame = document.querySelector(".browser-app-frame > iframe");
        const id = crypto.randomUUID();
        const timer = setTimeout(() => {
          removeEventListener("message", receive);
          reject(new Error("App action timeout"));
        }, 10000);
        function receive(event) {
          const data = event.data;
          if (
            event.source !== frame.contentWindow ||
            data?.namespace !== "cove-spike" ||
            data.type !== "action-result" ||
            data.id !== id
          )
            return;
          clearTimeout(timer);
          removeEventListener("message", receive);
          data.error ? reject(new Error(data.error)) : resolve(data.value);
        }
        addEventListener("message", receive);
        frame.contentWindow.postMessage(
          { namespace: "cove-spike", type: "invoke", id, name, input },
          location.origin,
        );
      }),
    name,
    input,
  );
  return api(route, { generation: app.generation, result });
}
async function screenshot(name) {
  await call(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  const image = await cdp("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  });
  await writeFile(
    join(evidence, name + ".png"),
    Buffer.from(image.data, "base64"),
  );
}
let port;
try {
  let token = await start();
  const configured = await fetch(base + "/api/models", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      kind: "openai_compatible",
      name: fixtureProviderName,
      endpoint: `http://127.0.0.1:${modelFixture.address().port}/v1`,
      auth_method: "none",
    }),
  });
  assert.equal(configured.status, 201);
  const provider = await configured.json();
  const settings = await api("/api/settings");
  const active = await fetch(base + "/api/settings", {
    method: "PATCH",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      ...settings,
      active_model_set: [
        { provider_id: provider.id, model_id: "publication-fixture" },
      ],
    }),
  });
  assert.equal(active.status, 200);
  const profile = join(work, "chrome");
  await mkdir(profile);
  chrome = spawn(
    process.env.COVE_BROWSER_BIN ??
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    [
      "--headless=new",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-sync",
      "--disable-background-networking",
      "--remote-debugging-port=0",
      "--user-data-dir=" + profile,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  port = await until(
    async () =>
      debugPort(await readFile(join(profile, "DevToolsActivePort"), "utf8")),
    "Chrome startup",
  );
  const target = (
    await (await fetch("http://127.0.0.1:" + port + "/json/list")).json()
  ).find((t) => t.type === "page");
  socket = new WebSocket(debuggerSocket(target.webSocketDebuggerUrl, port));
  await once(socket, "open");
  cdp = boundedCDP(socket);
  socket.addEventListener("message", ({ data }) => {
    const event = JSON.parse(data);
    if (event.method === "Page.javascriptDialogOpening")
      void cdp("Page.handleJavaScriptDialog", { accept: true });
    if (event.method === "Runtime.exceptionThrown")
      exceptions.push(event.params.exceptionDetails.text);
  });
  await cdp("Runtime.enable");
  await cdp("Page.enable");
  const websiteCookie = process.env.COVEWEB_TEST_COOKIE;
  if (websiteCookie) {
    const cookies = websiteCookie.split(";").filter((part) => part.trim()).map((part) => {
      const separator = part.indexOf("=");
      if (separator < 1) throw new Error("COVEWEB_TEST_COOKIE must be a Cookie header value.");
      return { name: part.slice(0, separator).trim(), value: part.slice(separator + 1).trim(), url: website };
    });
    await cdp("Network.enable");
    await cdp("Network.setCookies", { cookies });
  }
  await cdp("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1100,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await navigate(website + "/apps");
  const publishedApps = [...stableVersions.keys()].map((key) => `/apps/${key}`);
  if (!publishedApps.length) throw new Error("The published App catalog has no stable App.");
  await until(
    () => call((paths) => {
      const status = document.querySelector("#app-results [role=status]")?.textContent.trim();
      const expected = `${paths.length} ${paths.length === 1 ? "app" : "apps"}`;
      return status === expected && [...document.querySelectorAll("#app-results a[href^='/apps/']")]
        .some((link) => paths.includes(new URL(link.href).pathname));
    }, publishedApps),
    "public collection",
  );
  await screenshot("01-coveweb-collection");
  for (const key of unlisted) {
    const [publisher, app, version] = key.split("/");
    const detail = `${website}/apps/${publisher}/${app}?version=${version}`;
    const download = `${website}/apps/${key}.coveapp`;
    const headers = websiteCookie ? { Cookie: websiteCookie } : {};
    for (const [url, method] of [[detail, "GET"], [download, "HEAD"], [download, "GET"]]) {
      const response = await fetch(url, { method, headers, redirect: "manual" });
      await response.body?.cancel();
      assert.equal(response.status, 404, `Unlisted ${key} must return 404 for ${method} ${url}`);
    }
  }
  for (const [key, versions] of publishedVersions) {
    const detail = `${website}/apps/${key}?version=`;
    if (versions.has("1.0.0")) {
      assert.equal((await fetch(detail + "1.0.0")).status, 200, `Published ${key}@1.0.0 must be available`);
    }
    let patch = 0;
    while (versions.has(`1.0.${patch}`)) patch++;
    const missing = `1.0.${patch}`;
    assert.equal((await fetch(detail + missing)).status, 404, `Unpublished ${key}@${missing} must return 404`);
  }
  check("Published and unknown version links match the catalog");
  for (const release of visibleReleases) {
    const p = release.manifest;
    const isDefault = release.channel === "stable" &&
      stableVersions.get(`${p.publisher}/${p.app}`) === p.version;
    const page = `/apps/${p.publisher}/${p.app}` + (isDefault ? "" : `?version=${p.version}`);
    await navigate(website + page);
    await until(
      () => call(() => !!document.querySelector("a[download]") ||
        document.body.textContent.includes("Sign in to download")),
      "download control or sign-in prompt",
    );
    if (!(await call(() => !!document.querySelector("a[download]"))))
      throw new Error("The website requires sign-in for App downloads; set COVEWEB_TEST_COOKIE to an authenticated session Cookie header.");
    const href = await call(() =>
      document.querySelector("a[download]").getAttribute("href"),
    );
    assert.equal(href, release.download_url);
    assert.equal(
      await call(
        (digest) => document.body.textContent.includes(digest),
        release.digest,
      ),
      true,
      "Displayed download digest must match the archive",
    );
    const bytes = await downloadPublishedArchive({ website, release, cookie: websiteCookie });
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      release.digest,
    );
    release.raw = bytes;
    await screenshot("02-" + p.app + "-" + p.version + "-download");
  }
  check(
    "Production collection, published detail pages and exact downloadable archives",
  );
  const japanese = visibleReleases.find(
      (r) => r.manifest.app === "japanese-review-book",
    ),
    reading = visibleReleases.find((r) => r.manifest.app === "reading-inbox");
  // Immutable pre-publication browser v1 code fixture, without any user data.
  let book = await install(
    await readFile("tests/fixtures/japanese-review-book-browser-v1.coveapp"),
  );
  await openApp("Japanese Review Book", token);
  await browserApp(() => {
    document.getElementById("tab-create").click();
    document.getElementById("question").value = "What does neko mean?";
    document.getElementById("answer").value = "Cat";
    document.getElementById("add").click();
  });
  await until(
    async () =>
      ((await sql(book, "SELECT * FROM questions")).rows ?? []).length === 1,
    "old question saved",
  );
  book = await install(japanese.raw, book.id);
  await openApp("Japanese Review Book", token);
  assert.equal(
    (await sql(book, "SELECT * FROM questions")).rows[0].answer,
    "Cat",
  );
  check(
    "Japanese browser v1 to v2 update retains questions and migrates archive state",
  );
  await button("Show answer");
  await button("Remembered");
  await until(
    async () =>
      ((await sql(book, "SELECT * FROM questions")).rows ?? [])[0]?.reviews ===
      1,
    "review progress",
  );
  await browserApp(() => document.getElementById("tab-library").click());
  await until(
    () => browserApp(() => !!document.querySelector("[data-question-id]")),
    "question library",
  );
  await browserApp(() => {
    document.querySelector('[aria-label="Edit answer"]').value = "A cat";
    [...document.querySelectorAll("button")]
      .find((b) => b.textContent === "Save edits")
      .click();
  });
  await until(
    async () =>
      (await sql(book, "SELECT answer FROM questions")).rows[0].answer ===
      "A cat",
    "edited answer",
  );
  await button("Archive question");
  await until(
    async () =>
      (await sql(book, "SELECT archived FROM questions")).rows[0].archived ===
      1,
    "archived question",
  );
  await browserApp(() => {
    const box = document.getElementById("archived");
    box.checked = true;
    box.dispatchEvent(new Event("change"));
  });
  await until(
    () =>
      browserApp(() =>
        [...document.querySelectorAll("button")].some(
          (b) => b.textContent === "Restore question",
        ),
      ),
    "archived library",
  );
  await button("Restore question");
  await until(
    async () =>
      (await sql(book, "SELECT archived FROM questions")).rows[0].archived ===
      0,
    "restored question",
  );
  await browserApp(() => {
    document.getElementById("archived").checked = false;
    document.getElementById("archived").dispatchEvent(new Event("change"));
  });
  await until(
    () => browserApp(() => !!document.querySelector("[data-question-id]")),
    "restored library",
  );
  await screenshot("03-japanese-review-book");
  check(
    "Japanese reveal, schedule, edit, archive and restore through the real SDK",
  );
  await action(book, "review.addQuestion", {
    question: "Added from a manual Chat action",
    answer: "An editable answer",
  });
  const due = await action(book, "review.listDue", { limit: 3 });
  assert.ok(
    due.items.some((item) =>
      item.content.includes("Added from a manual Chat action"),
    ),
  );
  check(
    "Japanese declared read/write actions execute in the visible frame and pass host input/result validation",
  );
  book = await api("/api/browser-apps/instances/" + book.id, {
    operation: "configure",
    revision: book.revision,
    name: book.name,
    enabled: true,
    grants: book.grants,
    cloud: true,
    provider: provider.id,
    model: "publication-fixture",
  });
  await openApp("Japanese Review Book", token);
  await browserApp(() => {
    document.getElementById("tab-create").click();
    document.getElementById("material").value =
      "Japanese vocabulary: mizu means water.";
    document.getElementById("generate").click();
  });
  const fixtureEndpoint = `http://127.0.0.1:${modelFixture.address().port}/v1`;
  const promptState = await until(
    async () => {
      if (
        await browserApp(
          () => !!document.querySelector('[aria-label="Candidate question"]'),
        )
      ) {
        return "candidates";
      }
      if (
        await call(
          (endpoint, providerName) =>
            [...document.querySelectorAll('[role="dialog"]')].some(
              (dialog) =>
                dialog.getClientRects().length &&
                dialog.textContent.includes(
                  `Send prompt to ${providerName}?`,
                ) &&
                dialog.textContent.includes(endpoint) &&
                [...dialog.querySelectorAll("button")].some(
                  (button) =>
                    !button.disabled &&
                    button.textContent.trim() === "Send prompt",
                ),
              ),
          fixtureEndpoint,
          fixtureProviderName,
        )
      ) {
        return "review";
      }
      return false;
    },
    "model prompt review or candidates",
  );
  if (promptState === "review") {
    await call((endpoint, providerName) => {
      const dialog = [...document.querySelectorAll('[role="dialog"]')].find(
        (item) =>
          item.getClientRects().length &&
          item.textContent.includes(
            `Send prompt to ${providerName}?`,
          ) &&
          item.textContent.includes(endpoint),
      );
      const send = [...(dialog?.querySelectorAll("button") ?? [])].find(
        (button) =>
          !button.disabled && button.textContent.trim() === "Send prompt",
      );
      if (!send) throw new Error("Model prompt review is no longer available");
      send.click();
    }, fixtureEndpoint, fixtureProviderName);
  }
  await until(
    () =>
      browserApp(
        () => !!document.querySelector('[aria-label="Candidate question"]'),
      ),
    "model fixture candidates",
  );
  await browserApp(() => {
    document.querySelector('[aria-label="Candidate answer"]').value =
      "Water (reviewed)";
  });
  await button("Save candidate");
  await until(
    async () =>
      (await sql(book, "SELECT count(*) AS n FROM questions")).rows[0].n === 3,
    "AI candidate saved",
  );
  check(
    "Japanese trusted AI review, generation, candidate editing and saving with a labelled local API fixture",
  );
  assert.equal(
    (await sql(book, "SELECT answer FROM questions ORDER BY id DESC LIMIT 1"))
      .rows[0].answer,
    "Water (reviewed)",
  );
  await browserApp(() => document.getElementById("tab-library").click());
  await until(
    () =>
      browserApp(
        () => document.querySelectorAll("[data-question-id]").length === 3,
      ),
    "three saved questions",
  );
  await browserApp(
    () => (document.querySelector("[data-question-id] details").open = true),
  );
  await button("Delete permanently");
  await until(
    async () =>
      (await sql(book, "SELECT count(*) AS n FROM questions")).rows[0].n === 2,
    "question deletion",
  );
  check(
    "Japanese edited AI candidate is saved and explicit deletion retains the other questions",
  );
  let inbox = await install(reading.raw);
  await openApp("Reading Inbox", token);
  await browserApp(() => {
    document.getElementById("title").value = "A quiet moment to read";
    document.getElementById("note").value =
      "Keep this idea for my next project.";
    document.getElementById("url").value = "https://example.com/essay";
    document.getElementById("add").click();
  });
  await until(
    async () =>
      ((await sql(inbox, "SELECT * FROM items")).rows ?? []).length === 1,
    "reading saved",
  );
  await screenshot("04-reading-inbox");
  await button("Read later");
  await until(
    async () =>
      (await sql(inbox, "SELECT deferrals FROM items")).rows[0].deferrals === 1,
    "first deferral",
  );
  let row = (await sql(inbox, "SELECT * FROM items")).rows[0];
  const { deferredDate, localDate } =
    await import("../apps/bookshelf/reading-inbox/versions/2.1.0/package/rules.js");
  assert.equal(row.revisit, deferredDate(0));
  await browserApp(() => document.getElementById("view-upcoming").click());
  await until(
    () => browserApp(() => !!document.querySelector("[data-item-id]")),
    "upcoming view",
  );
  await button("Read later");
  await until(
    async () =>
      (await sql(inbox, "SELECT deferrals FROM items")).rows[0].deferrals === 2,
    "second deferral",
  );
  row = (await sql(inbox, "SELECT * FROM items")).rows[0];
  assert.equal(row.revisit, deferredDate(1));
  await button("Archive", "[data-item-id] button");
  await until(
    async () =>
      (await sql(inbox, "SELECT status FROM items")).rows[0].status ===
      "archived",
    "reading archived",
  );
  await browserApp(() => document.getElementById("view-archived").click());
  await until(
    () =>
      browserApp(() =>
        [...document.querySelectorAll("button")].some(
          (b) => b.textContent === "Restore to queue",
        ),
      ),
    "archive view",
  );
  await button("Restore to queue");
  await until(
    async () =>
      (await sql(inbox, "SELECT deferrals FROM items")).rows[0].deferrals === 0,
    "reading restored",
  );
  row = (await sql(inbox, "SELECT * FROM items")).rows[0];
  assert.equal(row.revisit, localDate());
  check(
    "Reading add, first two-day/later seven-day deferrals, archive and restored-cycle reset",
  );
  await browserApp(() => document.getElementById("view-ready").click());
  await until(
    () => browserApp(() => !!document.querySelector("[data-item-id]")),
    "ready view",
  );
  await browserApp(() => {
    document.querySelector("[data-item-id] details").open = true;
    document.querySelector('[aria-label="Edit note"]').value =
      "Edited note retained on update.";
    [...document.querySelectorAll("button")]
      .find((b) => b.textContent === "Save edits")
      .click();
  });
  await until(
    async () =>
      (await sql(inbox, "SELECT note FROM items")).rows[0].note ===
      "Edited note retained on update.",
    "reading edit",
  );
  await openApp("Reading Inbox", token);
  await until(
    () =>
      browserApp(
        () =>
          document.getElementById("status")?.textContent ===
          "Your inbox is ready.",
      ),
    "reading reload",
  );
  assert.equal(
    (await sql(inbox, "SELECT note FROM items")).rows[0].note,
    "Edited note retained on update.",
  );
  await cdp("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 980,
    deviceScaleFactor: 1,
    mobile: true,
  });
  assert.equal(
    await browserApp(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
    true,
  );
  await screenshot("05-reading-inbox-mobile");
  await browserApp(() => {
    document.getElementById("search").value = "missing-entry";
    document.getElementById("search").dispatchEvent(new Event("input"));
  });
  await until(
    () =>
      browserApp(
        () => document.querySelectorAll("[data-item-id]").length === 0,
      ),
    "reading search empty state",
  );
  await browserApp(() => {
    document.getElementById("search").value = "";
    document.getElementById("search").dispatchEvent(new Event("input"));
  });
  await until(
    () => browserApp(() => !!document.querySelector("[data-item-id]")),
    "reading search reset",
  );
  const queue = await action(inbox, "inbox.queue");
  assert.ok(queue.items[0].content.includes("Edited note retained on update."));
  await action(inbox, "inbox.add", {
    title: "Added by a manual Chat action",
    note: "A second reading",
  });
  assert.equal(
    (await sql(inbox, "SELECT count(*) AS n FROM items")).rows[0].n,
    2,
  );
  await button("Add to Chat", "[data-item-id] button");
  await until(
    () =>
      call(
        () =>
          document.body.innerText.includes("A second reading") ||
          [...document.querySelectorAll("textarea")].some((input) =>
            input.value.includes("A second reading"),
          ),
      ),
    "unsent Chat reference",
  );
  check(
    "Reading declared read/write actions and App-to-Chat unsent reference attachment",
  );
  // A patch update is built in temporary storage, never listed as a public release.
  const next = join(work, "inbox-next");
  await cp("apps/bookshelf/reading-inbox/versions/2.1.0/package", next, {
    recursive: true,
  });
  const manifest = JSON.parse(await readFile(join(next, "manifest.json")));
  const [major, minor, patch] = reading.manifest.version.split(".").map(Number);
  manifest.version = `${major}.${minor}.${patch + 1}`;
  await writeFile(join(next, "manifest.json"), JSON.stringify(manifest));
  const nextPackage = join(work, "inbox-next.coveapp");
  assert.equal(spawnSync(cli, ["pack", next, nextPackage]).status, 0);
  inbox = await install(await readFile(nextPackage), inbox.id);
  await openApp("Reading Inbox", token);
  assert.equal(
    (await sql(inbox, "SELECT note,deferrals FROM items ORDER BY id")).rows[0]
      .note,
    "Edited note retained on update.",
  );
  check(
    "Reading edits survive reload and a separately imported patch update; narrow layout fits",
  );
  await stopTestProcess(service);
  service = undefined;
  token = await start();
  await openApp("Reading Inbox", token);
  assert.equal(
    (await sql(inbox, "SELECT count(*) AS n FROM items")).rows[0].n,
    2,
  );
  check("Installed package and data survive a full Cove process restart");
  await browserApp(
    () =>
      (document.querySelector("[data-item-id] details:last-child").open = true),
  );
  await button("Delete permanently");
  await until(
    async () =>
      (await sql(inbox, "SELECT count(*) AS n FROM items")).rows[0].n === 1,
    "reading deletion",
  );
  check("Explicit deletion removes only the chosen reading");
  assert.deepEqual(exceptions, []);
  await writeFile(
    join(evidence, "results.json"),
    JSON.stringify(
      { checks, exceptions, model: "No real Provider inference used." },
      null,
      2,
    ),
  );
  console.log("Screenshots:", evidence);
} catch (error) {
  console.error(
    "Visible page:",
    await call(() => document.body.innerText).catch(() => "(unavailable)"),
  );
  console.error(
    "App:",
    await browserApp(() => document.body.innerText).catch(
      () => "(unavailable)",
    ),
  );
  console.error("Exceptions:", exceptions);
  throw error;
} finally {
  socket?.close();
  await stopTestProcess(service);
  await stopTestProcess(chrome);
  await new Promise((resolve) => modelFixture.close(resolve));
  await rm(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
}
