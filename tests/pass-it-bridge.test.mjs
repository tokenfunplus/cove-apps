import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const pkg = new URL("../apps/cove/pass-it/versions/0.1.2/package/", import.meta.url);
const read = name => readFileSync(new URL(name, pkg), "utf8");
const scripts = read("payload.js") + "\n" + read("bridge.js");
const manifest = JSON.parse(read("manifest.json"));
const address = "https://example.com/road-trip";
const saved = { items: [{ label: "Trip", content: address }, { label: "Time", content: "9:30 AM" }] };

function load(globals = {}) {
  const context = vm.createContext({ URL, TextEncoder, ...globals });
  vm.runInContext(scripts, context);
  return { payload: context.PassPayload, bridge: context.PassBridge };
}

function host(context) {
  const calls = [], listeners = new Set(), actions = new Map();
  const method = name => async value => { calls.push([name, value]); return { ok: true }; };
  const sdk = {
    ready: Promise.resolve(),
    supports: () => true,
    actions: { register: (name, fn) => { assert.ok(!actions.has(name)); actions.set(name, fn); } },
    ui: {
      getContext: () => context,
      onContextChange(fn) { listeners.add(fn); fn(context); return () => listeners.delete(fn); },
      reviewContext: method("review"), requestExpand: method("expand"),
      openPanel: method("open"), openPanelWithDraft: method("handoff"), setInlineHeight: method("height")
    },
    chat: { addToDraft: method("draft") },
    media: { export: async options => { calls.push(["export", options]); return { downloaded: false }; } }
  };
  const update = patch => {
    context = { ...context, ...patch };
    for (const fn of listeners) fn(context);
  };
  return { ...load({ cove: sdk }), calls, actions, sdk, update };
}

test("PASS IT preserves the exact original and counts UTF-8 bytes", () => {
  const { payload } = load();
  const text = " \u5317\u95e8\n\u{1f68c} ";
  assert.equal(payload.describe(text).bytes, 13);
  assert.equal(payload.describe(text).text, text);
  assert.equal(payload.describe("\u{1f68c}".repeat(500)).valid, true);
  assert.equal(payload.describe("\u{1f68c}".repeat(500) + ".").reason, "tooLong");
  assert.equal(payload.describe("\ud83d").reason, "invalid");
  assert.equal(payload.describe(" \n").reason, "empty");
  assert.equal(payload.describe(address).bytes, 29);
});

test("PASS IT classifies display hosts without normalizing payloads or trusting lookalikes", () => {
  const { payload } = load();
  const value = "HTTPS://EXAMPLE.com:8080/Case%20Sensitive?a=1&b=2#map";
  assert.equal(payload.describe(value).host, "example.com:8080");
  assert.equal(payload.describe(value).text, value);
  assert.equal(payload.describe("https://example.com?q=a%20b").warning, "");
  assert.equal(payload.describe("\u{1f469}\u200d\u{1f4bb}").warning, "");
  for (const text of ["javascript:alert(1)", "file:///src", "https:/site", "http://x y", "ftp://a", "https://examp\nle.com"]) {
    assert.equal(payload.describe(text).host, "");
  }
  const idn = payload.describe("https://b\u00fccher.example/path");
  assert.equal(idn.host, "xn--bcher-kva.example");
  assert.equal(idn.warning, "suspicious");
  const link = payload.describe("https://user:pass@actual.example/");
  assert.equal(link.host, "actual.example");
  assert.equal(link.warning, "credentials");
  for (const text of ["WIFI:T:WPA;S:house;P:123;;", "otpauth://totp/a", value + "&access_token=abc", "https://x/?%74oken=abc"]) {
    assert.equal(payload.describe(text).sensitive, true);
  }
});

test("PASS IT screens links inside prose, including mixed safe and private choices", () => {
  const { payload } = load();
  for (const url of [
    address + "?token=sample", address + "?%74oken=sample",
    "https://user:pass@example.com/", address + "#access_token=sample"
  ]) {
    for (const text of [url, url + "\n", "Entry " + url, address + "\n\u5730\u56fe " + url + "\u3002"]) {
      assert.equal(payload.describe(text).sensitive, true);
      assert.equal(payload.describe(text).text, text);
    }
  }
  assert.equal(payload.describe("Entry " + address + "?gate=north").sensitive, false);
  const choices = [address, "https://example.com/map"];
  assert.equal(payload.destination(payload.describe(address), choices), "example.com/road-trip");
});

test("PASS IT discovers distinct links while leaving the full passage intact", () => {
  const { payload } = load();
  const second = "https://example.com/wiki/Q_(test)?x=1&y=2#map";
  const passage = "Visit (" + address + "), then " + second + "\u3002 " + address;
  assert.deepEqual([...payload.links(passage)], [address, second]);
  assert.deepEqual([...payload.links(address + "," + second)], [address, second]);
  assert.deepEqual([...payload.links(address + "\uff0c" + second)], [address, second]);
  assert.deepEqual([...payload.links("https://[::1]/abc.")], ["https://[::1]/abc."]);
  assert.deepEqual([...payload.links("mailto:a@example.com")], []);
});

test("PASS IT review is a manual bounded read, separate from draft text", async () => {
  const { bridge, calls, actions } = host({ surface: "page" });
  let selection = [address, "9:30 AM"];
  let reads = 0;
  const getItems = () => { reads++; return selection; };
  await bridge.start({ getItems });
  const review = actions.get(manifest.assistant.contextAction);
  await bridge.review();
  assert.equal(reads, 0);
  const result = await review({});
  assert.equal(reads, 1);
  assert.deepEqual(Array.from(result.items, i => i.content), selection);
  assert.match(result.items[0].detail, /29 bytes/);
  selection[0] = "other";
  assert.equal(result.items[0].content, address);
  await bridge.addToDraft("  exact\n");
  assert.deepEqual(calls, [["review", undefined], ["draft", "  exact\n"]]);
  selection = ["&".repeat(2000), "<".repeat(2000)];
  await assert.rejects(review({}), { code: "tooLarge" });
  selection = Array(5).fill("a");
  await assert.rejects(review({}), { code: "tooLarge" });
  await assert.rejects(bridge.addToDraft("a".repeat(16385)), { code: "tooLarge" });
  await bridge.start({ getItems });
  assert.equal(actions.size, 1);
  bridge.stop();
  await assert.rejects(review({}), { code: "unavailable" });
});

test("PASS IT panel consumes each activation once and rejects invalid transfers", async () => {
  const passage = { origin: "answer", text: "\u{1f68c}".repeat(12000) };
  const { bridge, update } = host({ surface: "panel", suggestedText: passage });
  const inputs = [], errors = [];
  const dispose = await bridge.start({ onInput: i => inputs.push(i), onError: e => errors.push(e.code) });
  update({ width: 320, suggestedText: { ...passage } });
  assert.equal(inputs.length, 1);
  assert.equal(inputs[0].texts[0], passage.text);
  const handoff = { id: 1, snapshot: saved, text: '{"v":1,"index":1}' };
  update({ suggestedText: undefined, handoff });
  update({ width: 640 });
  assert.equal(inputs.length, 2);
  assert.equal(inputs[1].texts[inputs[1].index], "9:30 AM");
  update({ handoff: { id: 2, snapshot: saved } });
  update({ handoff });
  assert.equal(inputs.length, 3);
  assert.equal(inputs[2].index, 0);
  update({ handoff: { ...handoff, id: 3, text: '{"v":1,"index":2}' } });
  update({ handoff: { ...handoff, id: 4, text: "bad" } });
  update({ handoff: { ...handoff, id: 5, snapshot: { items: [{ content: "" }] } } });
  update({ handoff: undefined, suggestedText: { ...passage, text: passage.text + "a" } });
  assert.deepEqual(errors, ["invalid", "invalid", "invalid", "invalid"]);
  dispose();
  update({ handoff: { ...handoff, id: 6 } });
  assert.equal(inputs.length, 3);
});

test("PASS IT cards use only the saved selection and forward only a validated index", async () => {
  const { bridge, actions, calls } = host({ surface: "inline", readOnly: true, snapshot: saved });
  await bridge.start({ getItems: () => [address] });
  assert.equal(actions.size, 0);
  assert.equal(bridge.snapshot(saved)[0], address);
  assert.equal(bridge.snapshot({ text: "live", items: saved.items }).length, 0);
  assert.equal(bridge.snapshot({ text: "9:30 AM" })[0], "9:30 AM");
  assert.equal(bridge.snapshot({ items: [{ content: "a".repeat(2001) }] }).length, 0);
  assert.equal(bridge.supports("media.export"), false);
  await assert.rejects(bridge.review(), { code: "unavailable" });
  await assert.rejects(bridge.addToDraft(address), { code: "unavailable" });
  await assert.rejects(bridge.openPanel(-1), { code: "invalid" });
  await bridge.openPanel(1);
  await bridge.setHeight(30);
  await bridge.setHeight(119.1);
  await bridge.setHeight(620);
  await bridge.openPanel();
  assert.deepEqual(calls, [["handoff", '{"v":1,"index":1}'], ["height", 120], ["height", 600], ["open", undefined]]);
});

test("PASS IT checks current support, handles cancellation and sanitizes permission errors", async () => {
  const { bridge, sdk, calls } = host({ surface: "page" });
  await bridge.start();
  const canvas = { toDataURL: () => "data:image/png;base64,AA==" };
  assert.equal((await bridge.exportPNG(canvas)).downloaded, false);
  assert.equal(calls[0][1].name, "pass-it-qr.png");
  const first = bridge.addToDraft(address);
  await assert.rejects(bridge.addToDraft(address), { code: "busy" });
  await first;
  sdk.media.export = async () => { throw new Error("Allow files.save " + address); };
  await assert.rejects(bridge.exportPNG(canvas), e => e.code === "permission" && !e.message.includes(address));
  sdk.supports = () => false;
  await assert.rejects(bridge.exportPNG(canvas), { code: "unavailable" });
});

test("PASS IT limits standalone mode to direct PNG downloads", async () => {
  let clicked = false;
  const anchor = { click: () => { clicked = true; } };
  const { bridge } = load({ document: { createElement: () => anchor } });
  await bridge.start();
  assert.equal(bridge.supports("media.export"), true);
  assert.equal(bridge.supports("ui.reviewContext"), false);
  await bridge.exportPNG({ toDataURL: () => "data:image/png;base64,AA==" });
  assert.equal(clicked, true);
  assert.equal(anchor.download, "pass-it-qr.png");
});

test("PASS IT never uses standalone downloads to bypass a failed or older SDK", async () => {
  const { sdk, bridge } = host({ surface: "page" });
  const errors = [];
  sdk.ready = Promise.reject(new Error("Host failed"));
  await bridge.start({ onError: e => errors.push(e.code) });
  assert.deepEqual(errors, ["startup"]);
  sdk.ready = Promise.resolve();
  sdk.supports = method => ["files.save", "chat.addToDraft"].includes(method);
  await bridge.start();
  assert.equal(bridge.supports("chat.addToDraft"), true);
  await assert.rejects(bridge.exportPNG(null), { code: "unavailable" });
  await assert.rejects(bridge.review(), { code: "unavailable" });
});
