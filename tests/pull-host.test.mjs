import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const root = new URL("../apps/cove/pull/versions/0.5.3/package/", import.meta.url);
const file = name => readFileSync(new URL(name, root), "utf8");
const html = file("index.html");

test("PULL ships a Cove page and panel without independent extension permissions", () => {
  const app = JSON.parse(file("manifest.json"));
  assert.equal(app.format, "cove.browser-app/1");
  assert.equal(app.min_host_version, "0.1.0-beta.30");
  assert.equal(app.entry, "index.html");
  assert.deepEqual(app.views, { page: app.entry, panel: app.entry });
  assert.deepEqual(app.capabilities, []);
  assert.deepEqual(JSON.parse(file("cove-optional-inputs.json")), ["cove.browser-tabs/1"]);
  for (const key of ["manifest_version", "permissions", "host_permissions", "optional_permissions",
    "optional_host_permissions", "background", "content_scripts", "action", "side_panel"]) {
    assert.equal(Object.hasOwn(app, key), false, key);
  }
  assert.match(html, /<script src="\/cove-sdk\.js"><\/script>/);
  const files = readdirSync(root, { recursive: true });
  for (const name of files.filter(name => /\.(?:m?js|html)$/.test(name))) {
    assert.doesNotMatch(file(name), /\bchrome\s*\.|\b(?:postMessage|fetch|XMLHttpRequest|WebSocket|localStorage|indexedDB|sessionStorage)\b/, name);
  }
});

const snapshot = mode => ({
  ok: true, mode, token: mode + "-snapshot", total: 1,
  tabs: [{ id: "t-A", title: "Review", host: "example.test" }], selected: ["t-A"],
});

// Run the shipped classic scripts with the host, canvas and DOM boundaries stubbed.
async function openApp({ enabled = true, installed = true, motion = true, mode = "pick", surface = "panel", chat = false, ...overrides } = {}) {
  const calls = [];
  const tabs = {
    list() { calls.push("list"); return snapshot(mode); },
    prepare(request) { calls.push(structuredClone(request)); return { ok: true, approval: request.action + "-once" }; },
    commit(request) {
      calls.push(structuredClone(request));
      return request.approval === "pull-once" ? snapshot("undo") : { ok: true, mode: "home" };
    },
    ...overrides,
  };
  let contextChange, endedTabReturn;
  const cove = installed ? {
    ready: Promise.resolve(),
    supports: method => (surface === "page" && method === "ui.openChromeSetup") || (chat && method === "ui.requestExpand") ||
      (enabled && method.startsWith("browser.tabs.")),
    browser: { tabs },
    ui: {
      getContext: () => ({surface, endedTabReturn}),
      onContextChange(listener) { contextChange = listener; },
      openChromeSetup() { calls.push("setup"); },
    },
  } : undefined;
  const elements = Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, {
    classList: { toggle() {} }, setAttribute() {}, querySelector: () => ({}), replaceChildren() {},
    firstElementChild: {}, lastElementChild: {},
  }]));
  const document = {
    body: { dataset: { mode: "loading" }, classList: { remove() {} } },
    querySelectorAll: () => [], querySelector: () => null, addEventListener() {},
  };
  await runInNewContext(file("selection.js") + "\n" + file("pull.js"), {
    cove, window: { cove, addEventListener() {} }, document, $: id => elements[id],
    setTimeout() {}, clearTimeout() {}, scene: { display() {}, rail() {}, clear() {} },
    tabMotion: {
      play(action) { calls.push("animate-" + action); return motion; },
      cancel() {}, clear() {},
    },
  });
  return { calls, ...elements, ended(id) { endedTabReturn = id; contextChange(); }, change(value) { enabled = value; contextChange(); } };
}

test("only an enabled Cove surface can connect, always on explicit request", async () => {
  const standalone = await openApp({ installed: false });
  await standalone.connectTabs.onclick();
  assert.equal(standalone.stage.hidden, true);
  assert.equal(standalone.setupGuide.hidden, false);
  assert.deepEqual(standalone.calls, []);

  const page = await openApp({ surface: "page" });
  await page.chromeSetup.onclick();
  assert.deepEqual(page.calls, ["setup"]);
  const app = await openApp({ enabled: false });
  assert.equal(app.connectGuide.hidden, true);
  await app.chromeSetup.onclick();
  app.change(true);
  assert.equal(app.connectGuide.hidden, false);
  assert.deepEqual(app.calls, []);
  await Promise.all([app.connectTabs.onclick(), app.connectTabs.onclick()]);
  app.change(true);
  assert.deepEqual(app.calls, ["list"]);
  assert.equal(app.stage.hidden, false);
  app.change(false);
  assert.equal(app.stage.hidden, true);
  await app.action.onclick();
  assert.deepEqual(app.calls, ["list"]);
});

test("the page, Chat panel, older Mac and unsupported Chrome extension have distinct recovery paths", async () => {
  assert.doesNotMatch(html, /Update both|Tab access unavailable|Ask Cove \(Dev\)|devHint/);
  const panel = html.match(/<div id="panelGuide" hidden>([\s\S]*?)<\/div>/)[1];
  assert.match(panel, /Chrome Web Store.+Ask Cove.+tab management.+Apps → PULL/);
  for (const [options,guide] of [
    [{surface:"page"}, "setupGuide"],
    [{chat:true}, "setupGuide"],
    [{commit:undefined}, "hostGuide"],
    [{surface:"page",list:undefined}, "hostGuide"],
    [{enabled:false}, "panelGuide"],
  ]) {
    const app = await openApp(options);
    for (const id of ["setupGuide","hostGuide","panelGuide","connectGuide"])
      assert.equal(app[id].hidden, id !== guide);
    assert.equal(app.chromeSetup.hidden, options.surface !== "page" || guide !== "setupGuide");
    await app.connectTabs.onclick();
    assert.deepEqual(app.calls, []);
  }
  const ready = await openApp();
  assert.equal(ready.connectGuide.hidden, false);
  assert.equal(ready.panelGuide.hidden, true);
});

test("refresh resets the selection and submits only the latest share's handles", async () => {
  let share = 0;
  const app = await openApp({
    list() {
      const id = "handle-" + (++share);
      return { ...snapshot("pick"), token: "share-" + share, tabs: [{ id, title: "Same page", host: "example.test" }], selected: [id] };
    },
  });
  await app.connectTabs.onclick();
  assert.equal(app.refresh.title, "Refresh tabs and reset selection");
  await app.refresh.onclick();
  assert.match(app.notice.textContent, /Selection reset/);
  await app.action.onclick();
  assert.deepEqual(app.calls[0], { action: "pull", token: "share-2", ids: ["handle-2"] });
  assert.equal(app.refresh.title, "Refresh return");
});

test("pull and return use reviewed handles and one approval per move", async () => {
  const app = await openApp();
  await app.connectTabs.onclick();
  await Promise.all([app.action.onclick(), app.action.onclick()]);
  await app.action.onclick();
  assert.deepEqual(app.calls, [
    "list",
    { action: "pull", token: "pick-snapshot", ids: ["t-A"] },
    "animate-pull", { approval: "pull-once" },
    { action: "restore", token: "undo-snapshot", ids: ["t-A"] },
    "animate-restore", { approval: "restore-once" },
  ]);
  assert.equal(app.stage.hidden, true);
});

test("Keep separate asks for confirmation without moving or re-listing tabs", async () => {
  const app = await openApp({ mode: "undo" });
  await app.connectTabs.onclick();
  await app.dismiss.onclick();
  assert.deepEqual(app.calls, [
    "list", { action: "dismiss", token: "undo-snapshot", ids: [] }, { approval: "dismiss-once" },
  ]);
  assert.equal(app.stage.hidden, true);
});

test("declined access, cancelled review and interrupted motion never commit", async () => {
  const cancel = () => ({ ok: false, cancelled: true });
  const declined = await openApp({ list: cancel });
  await declined.connectTabs.onclick();
  assert.equal(declined.stage.hidden, true);
  const review = await openApp({ prepare: cancel });
  await review.connectTabs.onclick();
  await review.action.onclick();
  assert.deepEqual(review.calls, ["list"]);
  const interrupted = await openApp({ motion: false });
  await interrupted.connectTabs.onclick();
  await interrupted.action.onclick();
  assert.deepEqual(interrupted.calls, [
    "list", { action: "pull", token: "pick-snapshot", ids: ["t-A"] }, "animate-pull",
  ]);
});

test("a late approval is discarded when Cove revokes the tab surface", async () => {
  const pending = Promise.withResolvers();
  const app = await openApp({ prepare: () => pending.promise });
  await app.connectTabs.onclick();
  const action = app.action.onclick();
  app.change(false);
  pending.resolve({ ok: true, approval: "stale" });
  await action;
  assert.deepEqual(app.calls, ["list"]);
  assert.equal(app.stage.hidden, true);
});

test("only the current return ends when the other window completes it", async () => {
  const app = await openApp({list: () => ({ ...snapshot("undo"), returnId:"mine" })});
  await app.connectTabs.onclick();
  app.ended("other");
  assert.equal(app.stage.hidden, false);
  app.ended("mine");
  await app.action.onclick();
  assert.equal(app.stage.hidden, true);
  assert.match(app.homeStatus.textContent, /return has ended/);
  assert.deepEqual(app.calls, []);
});

test("a concurrent return invalidates an open approval and prevents motion", async () => {
  const pending = Promise.withResolvers();
  const app = await openApp({
    list: () => ({ ...snapshot("undo"), returnId:"mine" }),
    prepare: () => pending.promise,
  });
  await app.connectTabs.onclick();
  const operation = app.action.onclick();
  app.ended("mine");
  pending.resolve({ok:true, approval:"obsolete"});
  await operation;
  assert.equal(app.stage.hidden, true);
  assert.deepEqual(app.calls, []);
});

test("the local receipt event during commit does not swallow the partial result", async () => {
  const app = await openApp({
    list: () => ({ ...snapshot("undo"), returnId:"mine", pulledCount:3 }),
    commit() { app.ended("mine"); return {ok:true, mode:"home", returnedCount:1, skippedCount:2}; },
  });
  await app.connectTabs.onclick();
  assert.equal(app.count.textContent,"1 of 3");
  await app.action.onclick();
  assert.equal(app.stage.hidden,true);
  assert.match(app.homeStatus.textContent,/Returned 1 tab. Skipped 2/);
});

test("a clear-only review never plays a return animation", async () => {
  const app = await openApp({
    mode:"undo",
    prepare: () => ({ok:true, approval:"clear-only", dismissed:true}),
    commit: () => ({ok:true, mode:"home", dismissed:true}),
  });
  await app.connectTabs.onclick();
  await app.action.onclick();
  assert.deepEqual(app.calls,["list"]);
  assert.match(app.homeStatus.textContent,/kept separate/);
});

test("connection recovery distinguishes the service, app session and Chrome permission", async () => {
  for (const [code,expected] of [
    ["service_unreachable", /Open Cove/], ["app_view_expired", /Reopen PULL/],
    ["tabs_permission", /Chrome prompt/], ["tabs_hidden", /front/], ["extension_disconnected", /Pair/],
    ["tabs_storage", /back in place/], ["tabs_manual_return", /drag the first tab back/],
  ]) {
    const app = await openApp({list() { throw Object.assign(Error("secret-url"), {code}); }});
    await app.connectTabs.onclick();
    assert.match(app.homeStatus.textContent,expected);
    assert.doesNotMatch(app.homeStatus.textContent,/secret-url/);
    assert.equal(app.connectTabs.disabled,false);
  }
  const app = await openApp({list: () => ({cancelled:true,permissionDenied:true})});
  await app.connectTabs.onclick();
  assert.match(app.homeStatus.textContent,/did not grant/);
});

test("a lost confirmation requires a new review and never replays the move", async () => {
  let attempts = 0;
  const app = await openApp({
    list: () => snapshot(attempts ? "undo" : "pick"),
    commit() {
      attempts++;
      throw Object.assign(Error("private-url"), {code:"tab_commit_unknown"});
    },
  });
  await app.connectTabs.onclick();
  await app.action.onclick();
  assert.equal(app.stage.hidden, true);
  assert.match(app.homeStatus.textContent, /Connect tabs.*pending return/);
  assert.doesNotMatch(app.homeStatus.textContent, /cancelled|private-url/i);
  await app.action.onclick();
  await app.connectTabs.onclick();
  assert.equal(app.stage.hidden, false);
  assert.equal(app.action.firstElementChild.textContent, "Return tabs");
  assert.equal(attempts, 1);
});
