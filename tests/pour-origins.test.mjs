import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const body = { dataset: {} };
const app = { document: { body, documentElement: { lang: "en" } } };
app.window = app;
for (const name of [
  "core",
  "methods",
  "recommend",
  "ui",
  "guide-data",
  "guide",
  "method-view",
  "beans",
  "recommend-view",
  "palate-view",
]) {
  const source = new URL("../apps/cove/pour/versions/1.0.0/package/" + name + ".js", import.meta.url);
  runInNewContext(readFileSync(source, "utf8"), app, { filename: name + ".js" });
}
const { originScene } = app.PourRecommend;
const { scene } = app.PourMethodView;

test("Country and region labels share one scene in both languages", () => {
  const examples = {
    ethiopia: ["GUJI", "Ethiopia / Yirgacheffe", "\u53e4\u5409", "\u8036\u52a0\u96ea\u83f2"],
    kenya: ["Kenya AA", "Nyeri", "\u80af\u5c3c\u4e9a"],
    colombia: ["Colombia", "Nari\u00f1o", "Huila", "\u8559\u5170"],
    brazil: ["Brazilian", "Minas Gerais", "\u5df4\u897f\u559c\u62c9\u591a"],
    panama: ["Panama", "Boquete", "\u6ce2\u594e\u7279"],
    indonesia: ["Indonesia", "Sumatra", "\u66fc\u7279\u5b81"],
    yunnan: ["China, Yunnan", "Pu\u2019er", "\u4e91\u5357\u4fdd\u5c71", "\u666e\u6d31"],
    japan: ["Japan", "Okinawa", "\u65e5\u672c\u51b2\u7ef3", "\u6c96\u7e04", "\u6c96\u7e69"],
  };
  for (const [expected, labels] of Object.entries(examples)) {
    for (const label of labels) assert.equal(originScene(label), expected, label);
  }
  for (const card of app.PourGuideData.filter((c) => c.group === "origins")) {
    for (const label of card.title) assert.equal(originScene(label), card.title[0].toLowerCase());
  }
});

test("Ambiguous, unknown and non-geographical labels leave the scene neutral", () => {
  for (const origin of [
    undefined,
    null,
    12,
    "",
    "Rwanda",
    "Gesha",
    "\u7470\u590f",
    "SL28",
    "China",
    "AA",
    "Giling Basah",
    "Brazil & Kenya",
    "\u4e91\u5357\u62fc\u5df4\u897f",
    "Kenya / Japan",
  ]) {
    assert.equal(originScene(origin), "coffee");
    assert.equal(app.PourGuide.matches({ origin }).length, 0);
  }
  assert.equal(app.PourGuide.matches({ origin: "Nyeri" })[0].title[0], "Kenya");
});

test("Only the four Japanese methods take precedence over the bag in brew mode", () => {
  const bag = { origin: "Huila" };
  for (const method of ["kono", "horiguchi", "matsuya", "kasuya"]) {
    assert.equal(scene({ method }, bag), "japan");
    assert.equal(scene({ method }), "japan");
  }
  assert.equal(scene({ method: "du" }, bag), "colombia");
  assert.equal(scene({ brewer: "KONO", name: "Japan" }, bag), "colombia");
  assert.equal(scene({}, { name: "Kenya", variety: "SL28" }), "coffee");
  assert.equal(scene({}), "coffee");
});

test("Recommendations follow the selected bag even when recommending a Japanese method", () => {
  const root = { querySelector: () => null };
  const recipe = app.PourMethods.recipes.find((r) => r.method === "kasuya");
  const state = { index: 0, taste: "sweet", choices: [{ recipe, reasons: [] }] };
  const bag = { name: "Panama", variety: "Gesha" };
  for (const [origin, expected] of [
    ["Sidamo", "ethiopia"],
    ["\u4fdd\u5c71", "yunnan"],
    ["", "coffee"],
  ]) {
    app.PourRecommendView.render(root, { beans: [] }, state, { ...bag, origin }, {});
    assert.equal(body.dataset.scene, expected);
  }
});

test("Guide search refreshes the page and plate together, including empty results", () => {
  const panel = { dataset: {} };
  const input = { value: "" };
  const list = { querySelectorAll: () => [] };
  const elements = { ".plate": panel, ".guide-list": list, input };
  const root = { querySelector: (s) => elements[s] || {}, querySelectorAll: () => [] };
  app.PourGuide.render(root, { group: "origins" });
  assert.equal(body.dataset.scene, "ethiopia");
  assert.match(list.innerHTML, /data-scene="colombia"/);
  for (const [q, expected] of [
    ["Nyeri", "kenya"],
    ["\u7470\u590f", "coffee"],
    ["\u5df4\u62ff\u9a6c", "panama"],
    ["xyz", "coffee"],
  ]) {
    input.value = q;
    input.oninput();
    assert.equal(body.dataset.scene, expected);
    assert.equal(panel.dataset.scene, expected);
  }
  assert.equal(panel.hidden, true);
});
