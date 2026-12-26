import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const base = new URL("../apps/cove/dings-diner/versions/0.1.1/package/", import.meta.url);
const load = (...names) => names.map((name) => readFileSync(new URL(name + ".js", base), "utf8")).join("\n");
const { DinerOrder, DinerCatalog } = vm.runInNewContext(
  load("catalog", "order") + "\n({DinerOrder,DinerCatalog})",
);
const { parse, role, cast, artwork } = DinerOrder;
const { keys, templates, groups, byName, matches } = DinerCatalog;
const styleOf = (d) => (d.kind === "custom" ? byName(d.name) || "custom" : d.kind);
const actors = (...dishes) => [...cast(dishes, styleOf)];
const custom = (name) => ({ kind: "custom", name });

test("only exact dish names and aliases can supply a recipe", () => {
  assert.equal(byName(" Pan-Seared   STEAK "), "steak");
  assert.equal(byName("\u725b\u6392"), "steak");
  assert.equal(byName("\u304a\u306b\u304e\u308a"), "onigiri");
  assert.equal(byName(""), undefined);
  assert.equal(byName("Pepper steak"), undefined);
  assert.equal(role("custom", "Pepper steak"), "steak");
  assert.equal(role("custom", "Lemon linguine"), "pasta");
  assert.equal(role("custom", "Risotto"), "risotto");
});

test("all 50 recipes are searchable, bilingual, illustrated and have editable cooking estimates", () => {
  const art = vm.runInNewContext(load("sides", "smalls", "mains", "world", "plates") + "\nDinerPlates");
  assert.equal(keys.length, 50);
  assert.equal(Object.keys(art).length, 47);
  const pictures = new Set();
  for (const k of keys) {
    const { en, cn, minutes, station, hands, wait, group, aliases } = templates[k];
    assert.ok(Object.hasOwn(groups, group), k);
    assert.ok(Number.isInteger(minutes) && minutes > 0 && minutes <= 240, k);
    assert.ok(Number.isInteger(wait) && wait >= 0, k);
    assert.equal(typeof hands, "boolean");
    assert.ok(["Rice cooker", "Pot", "Oven", "Pan A", "Pan B", "Prep board"].includes(station));
    for (const name of [en, cn, ...aliases]) {
      assert.equal(byName(name), k, name);
      assert.equal(artwork("custom", name), k, name);
      assert.ok(matches(k, name), name);
    }
    if (["rice", "eggs", "greens"].includes(k))
      pictures.add(readFileSync(new URL(k + ".webp", base), "base64"));
    else {
      assert.match(art[k], /^<svg class='plateArt'/);
      pictures.add(art[k]);
    }
  }
  assert.equal(pictures.size, 50);
  assert.equal(byName("TWICE COOKED  PORK"), "pork");
  assert.equal(byName("\u56de \u9505 \u8089"), "pork");
  assert.ok(matches("wings", "\u9e21"));
  assert.equal(matches("eggs", "\u9e21"), false);
  assert.equal(matches("eggplant", "\u9c7c"), false);
  assert.ok(matches("taco", "beef"));
  assert.ok(matches("shrimp", "prawns"));
  assert.equal(byName("Marinated mushrooms"), undefined);
  assert.equal(artwork("custom", "Marinated mushrooms"), "mushrooms");
});

test("specific dishes take precedence over general ingredient art", () => {
  for (const [name, key] of [
    ["\u7ea2\u70e7\u8089", "braisedPork"],
    ["\u9c7c\u9999\u8304\u5b50", "eggplant"],
    ["\u5bb6\u5e38\u5bab\u4fdd\u9e21\u4e01", "kungpao"],
    ["\u62cd\u9ec4\u74dc", "cucumber"],
    ["\u9ed1\u6912\u725b\u8089\u62c9\u9762", "ramen"],
    ["Spicy prawn fried rice", "friedRice"],
    ["Fresh salmon sushi", "sushi"],
    ["Wild mushroom risotto", "risotto"],
    ["Vietnamese beef pho", "pho"],
    ["Garlic chicken wings", "wings"],
    ["Fried egg sandwich", "sandwich"],
    ["Steamed soup dumplings", "bao"],
    ["Shrimp wontons", "wonton"],
  ])
    assert.equal(artwork("custom", name), key, name);
});

test("custom pork and noodle orders keep their times, get separate artwork and dance together", () => {
  const dishes = parse("\u56de\u9505\u8089 1 \u5206\u949f\u3001\u62c9\u9762 10 \u5206\u949f");
  assert.deepEqual(
    Array.from(dishes, (d) => d.minutes),
    [1, 10],
  );
  assert.deepEqual(
    Array.from(dishes, (d) => byName(d.name)),
    ["pork", "ramen"],
  );
  assert.deepEqual(actors(...dishes.map((d) => custom(d.name))), ["pork", "ramen"]);
});

test("menu art recognizes a dish before its toppings and leaves unknown names unassigned", () => {
  for (const [name, key] of [
    ["\u849c\u82d7\u56de\u934b\u8089", "pork"],
    ["\u8c5a\u9aa8\u62c9\u9eb5", "ramen"],
    ["\u30e9\u30fc\u30e1\u30f3", "ramen"],
    ["Chicken RAMEN", "ramen"],
    ["Pork dumplings", "dumplings"],
    ["\u9ebb\u5a46\u8c46\u8150", "tofu"],
    ["Chicken fried rice", "friedRice"],
    ["\u6e05\u84b8\u9c88\u9c7c", "fish"],
    ["\u51ac\u9634\u529f", "tomyum"],
    ["Thai green chicken curry", "curry"],
    ["Fried chicken", "chicken"],
    ["Pepperoni pizza", "pizza"],
    ["Cheeseburger", "burger"],
    ["Strawberry cake", "dessert"],
    ["\u756a\u8304\u610f\u5927\u5229\u9762", "pasta"],
    ["\u7167\u70e7\u9e21\u4e4c\u51ac\u9762", "udon"],
    ["Miso soup", "miso"],
    ["Salmon sushi", "sushi"],
    ["Chicken salad", "salad"],
    ["Chef's special", "custom"],
  ])
    assert.equal(artwork("custom", name), key, name);
  assert.equal(artwork("roast", "Roast vegetables"), "roast");
  assert.equal(role("roast", "Roast vegetables"), "salad");
});

test("a mixed ticket keeps the cast in dish order through plating, with one of each character", () => {
  const dishes = [{ kind: "greens" }, custom("Steak"), custom("\u5bff\u53f8"), custom("Flank steak")];
  assert.deepEqual(actors(...dishes), ["greens", "steak", "sushi"]);
  assert.deepEqual(actors(...dishes.map((d) => ({ ...d, end: 123 }))), ["greens", "steak", "sushi"]);
  assert.deepEqual(actors(custom("Rice ball"), custom("Nigiri")), ["onigiri", "sushi"]);
  assert.deepEqual(actors({ kind: "roast" }, { kind: "salad" }), ["salad"]);
});

test("the original kitchen crew stays together and empty menus have a fallback", () => {
  assert.deepEqual(actors({ kind: "rice" }, { kind: "eggs" }, { kind: "greens" }), ["greens"]);
  assert.deepEqual(actors({ kind: "rice" }), ["rice"]);
  assert.deepEqual(actors({ kind: "eggs" }, custom("Steak")), ["eggs", "steak"]);
  assert.deepEqual(actors(), ["custom"]);
});

test("commas before durations stay with their dish across languages and list formats", () => {
  assert.deepEqual(
    structuredClone(
      parse("1. Steak, 12 MIN, \u9752\u83dc\uff0c\uff15\u5206\u949f\r\n- Sushi: 8 minutes\u3001Rice ball"),
    ),
    [
      { name: "Steak", minutes: 12 },
      { name: "\u9752\u83dc", minutes: 5 },
      { name: "Sushi", minutes: 8 },
      { name: "Rice ball" },
    ],
  );
});

test("invalid explicit times reach validation and unitless numbers stay in the name", () => {
  assert.deepEqual(structuredClone(parse("Steak 0 min; Greens 241 minutes, Soup 2, Rice")), [
    { name: "Steak", minutes: 0 },
    { name: "Greens", minutes: 241 },
    { name: "Soup 2" },
    { name: "Rice" },
  ]);
});

test("ranges, negative values and fractional times cannot become shortened positive timers", () => {
  for (const value of ["-5", "2.5", "4-8", "4 - 8"]) {
    const [item] = parse("Soup " + value + " min");
    assert.ok(item.minutes <= 0);
  }
  assert.equal(parse("Soup - 7 min")[0].minutes, 7);
  assert.equal(parse("1\u3001Steak\n2\u3001Rice").length, 2);
});
