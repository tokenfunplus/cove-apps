import test from "node:test";
import assert from "node:assert/strict";
import { recipes, tr } from "../apps/cove/sizzle/versions/0.1.12/package/core.js";
import {
  mealContext, parseHandoff, draftText,
} from "../apps/cove/sizzle/versions/0.1.12/package/sharing.js";

const menu = { dishes: recipes.slice(0, 4), servings: 3, limit: 60, lang: "en" };
const decode = item => JSON.parse(item.content);
const localized = text => ({ en: text, zh: text });
const custom = {
  id: "u-1234567890abcdef", name: localized("Toast"), servings: 1, category: "staple",
  ingredients: [{ key: "bread", qty: 1, unit: "slice" }, { key: "jam", qty: null, unit: "g", optional: true }],
  steps: [{ text: localized("Toast the bread."), minutes: 3, tool: "none", passive: true }],
  photo: "private-media", note: "private-notes", source: { url: "https://private-url.example/" },
};

test("all catalog dishes round-trip in both languages with independently selectable details", () => {
  for (const lang of ["en", "zh"]) {
    for (let i = 0; i < recipes.length; i += 4) {
      const dishes = recipes.slice(i, i + 4);
      const { items } = mealContext({ ...menu, dishes, lang });
      assert.equal(items.length, dishes.length);
      assert.ok(Buffer.byteLength(JSON.stringify({ items })) < 16384);
      const last = items.at(-1);
      const dish = dishes.at(-1);
      assert.equal(last.label, tr(dish.name, lang));
      assert.match(last.detail, /3/);
      const restored = parseHandoff({ snapshot: { items: [last] } });
      assert.equal(restored.lang, lang);
      assert.equal(restored.limit, 60);
      assert.equal(restored.servings, 3);
      assert.deepEqual(restored.dishes, [dish]);
      assert.notEqual(restored.dishes[0], dish);
    }
  }
});

test("user recipes share selected fields, keep base yield and restore under a fresh local ID", () => {
  const selected = { ...menu, dishes: [custom], pantry: [{ key: "private-food" }] };
  const snapshot = mealContext(selected);
  const record = decode(snapshot.items[0]);
  assert.doesNotMatch(JSON.stringify(snapshot), /private-|u-1234567890abcdef/);
  assert.equal(record.baseServings, 1);
  assert.equal(record.ingredients[0].qty, 1);
  assert.equal(record.servings, 3);
  const plain = draftText(selected);
  assert.doesNotMatch(plain, /private-|u-1234567890abcdef/);
  assert.match(plain, /bread 3 slice/);
  assert.match(plain, /jam to taste/);
  const [dish] = parseHandoff({ snapshot }).dishes;
  assert.match(dish.id, /^u-[0-9a-f]{16}$/);
  assert.notEqual(dish.id, custom.id);
  assert.deepEqual(dish.steps, custom.steps);
  assert.equal(dish.ingredients[1].qty, null);
  assert.equal(dish.ingredients[1].optional, true);
});

test("changed catalog content cannot claim a built-in ID, artwork or unreviewed fields", () => {
  const snapshot = mealContext(menu);
  const item = snapshot.items[0];
  const record = decode(item);
  record.steps[0].text = "Different step.";
  record.ingredients[0].photo = "untrusted";
  record.photo = "untrusted";
  record.note = "untrusted";
  item.content = JSON.stringify(record);
  const [dish] = parseHandoff({ snapshot }).dishes;
  assert.match(dish.id, /^u-/);
  assert.equal(dish.steps[0].text.en, "Different step.");
  assert.doesNotMatch(JSON.stringify(dish), /untrusted/);
  assert.notEqual(recipes[0].steps[0].text.en, dish.steps[0].text.en);
});

test("trial changes portions only, and a malformed trial leaves the saved selection available", () => {
  const snapshot = mealContext(menu);
  const trial = JSON.stringify({ version: 1, servings: 1, dishes: [], limit: 111 });
  const result = parseHandoff({ snapshot, text: trial });
  assert.equal(result.servings, 1);
  assert.equal(result.dishes.length, menu.dishes.length);
  assert.equal(result.limit, menu.limit);
  assert.equal(decode(snapshot.items[0]).servings, 3);
  for (const text of ["", "bad-json", "\u4eba".repeat(2000),
    ...[0, 13, 0.5, "4"].map(servings => JSON.stringify({ version: 1, servings }))]) {
    const restored = parseHandoff({ snapshot, text });
    assert.ok(restored.invalidTrial);
    assert.equal(restored.servings, menu.servings);
  }
});

test("malformed, inconsistent or duplicated recipes cannot partly restore", () => {
  const { items } = mealContext(menu);
  for (const snapshot of [{}, { items: [] }, { items: [{ content: "bad" }] },
    { items: [items[0], items[0]] }, { items: [...items, items[0]] }]) {
    assert.equal(parseHandoff({ snapshot }), null);
  }
  for (const change of [
    { servings: 2 }, { limit: 10 }, { lang: "zh" }, { name: "" }, { category: "other" },
    { baseServings: 0 }, { steps: [] }, { ingredients: [] }, { name: "x".repeat(20000) },
    { ingredients: [{ key: "__proto__", qty: 1, unit: "g" }] },
    { ingredients: [{ key: "egg", qty: -1, unit: "pc" }] },
    { steps: [{ text: "Cook", minutes: 0, tool: "pot" }] },
    { steps: [{ text: "Cook", minutes: 4, tool: "other" }] },
  ]) {
    const item = { content: JSON.stringify({ ...decode(items[0]), ...change }) };
    assert.equal(parseHandoff({ snapshot: { items: [item, items[1]] } }), null);
  }
});

test("oversized items produce actionable feedback without truncating a recipe", () => {
  const oversize = { ...custom, steps: Array(20).fill({
    ...custom.steps[0], text: localized("<".repeat(320)),
  }) };
  assert.match(mealContext({ ...menu, dishes: [oversize] }).text, /limit/);
  assert.match(mealContext({ ...menu, dishes: [] }).text, /Choose/);
  assert.match(mealContext({ ...menu, dishes: recipes.slice(0, 5) }).text, /four/);
  const large = { ...custom, steps: Array(20).fill({
    ...custom.steps[0], text: localized("x".repeat(320)),
  }) };
  const { items } = mealContext({ ...menu, dishes: Array(4).fill(large) });
  assert.match(items[0].detail, /batches/);
  assert.equal(parseHandoff({ snapshot: { items } }), null);
  assert.ok(parseHandoff({ snapshot: { items: [items[0]] } }));
});

import { mealReply, mealNames } from "../apps/cove/sizzle/versions/0.1.12/package/meal-card.js";

test("the visible choice and its exact label come from one menu without private kitchen data", () => {
  const choice = { lang:"en", names:["Rice", "Peas"], servings:2, minutes:15, flavor:"garlic",
    shopping:0, pantry:["private stock"], note:"private notes", history:["private meal"] };
  assert.equal(mealNames(choice), "Rice and Peas");
  assert.match(mealReply(choice), /^Tonight I suggest Rice and Peas for 2, about 15 minutes/);
  assert.match(mealReply({...choice,review:true}), /^Menu to review/);
  const selected = mealReply(choice,true);
  assert.ok(selected.startsWith("You chose " + mealNames(choice)));
  assert.match(selected,/Garlicky/);
  assert.doesNotMatch(selected,/private/);
  assert.doesNotMatch(mealReply({...choice,names:[]}),/Rice/);
  const changed = {...choice, lang:"zh", names:["One\nTwo","Three"]};
  assert.ok(mealReply(changed,true).includes(mealNames(changed)));
  assert.doesNotMatch(mealNames(changed),/[\r\n]/);
});
