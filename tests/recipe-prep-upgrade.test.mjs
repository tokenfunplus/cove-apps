import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  displayIngredient, ingredientKey, ingredientLines, listText, portions, recipeText,
  shoppingList, suggestedRecipe, updateList,
} from "../apps/cove/recipe-prep/versions/0.4.0/package/recipe-rules.js";

const first = {
  title: "Flatbread", servings: 2, steps: ["Mix.", "Bake."],
  ingredients: ingredientLines("Flour | 1/2 | kg\nWater | 300 | ml\nSalt"),
};
const second = {
  title: "Breadsticks", servings: 4, steps: ["Mix.", "Bake."],
  ingredients: ingredientLines("flour | 200 | grams\nWater | 1/2 | cup\nGarlic | 1 | clove"),
};

test("the checkmark follows the quantity, even when recipes share ingredients", () => {
  const recipes = [{recipe: first, servings: 4}, {recipe: second, servings: 4}];
  const before = shoppingList(recipes);
  assert.deepEqual(before.map(displayIngredient), [
    "Flour · 1200 g", "Garlic · 1 clove", "Salt · as needed", "Water · 600 ml", "Water · 0.5 cup",
  ]);
  const updated = updateList([{recipe:first,servings:4}], before.map(ingredientKey));
  assert.equal(updated.checked.length,2);
  assert.equal(listText(updated),
    "# Shopping list\n\n- [ ] Flour · 1000 g\n- [x] Salt · as needed\n- [x] Water · 600 ml\n");
});

test("scaling for cooking, sharing and shopping leaves the base recipe intact", () => {
  const ingredients = ingredientLines("Garlic | 1 | clove\nGarlic | 1 | cloves");
  const recipe = {...second, ingredients};
  assert.match(recipeText(recipe, 8), /Servings: 8[\s\S]*Garlic · 4 cloves/);
  assert.match(recipeText(recipe), /Servings: 4[\s\S]*Garlic · 2 cloves/);
  assert.equal(recipe.ingredients.length, 2);
  for (const invalid of ["0", "-1", "1.5", "1001", ""]) assert.throws(() => portions(invalid));
});

test("model suggestions preserve unknown quantities and cannot silently drop malformed ingredients", () => {
  const source = {
    title:"Toast",servings:null,ingredients:[{name:"Bread",quantity:null,unit:""}],steps:["Toast."],
  };
  assert.deepEqual(suggestedRecipe(source),{...source,servings:""});
  for (const item of [{name:" ",quantity:null,unit:""},{name:"Bread",quantity:0,unit:""}]) {
    assert.throws(() => suggestedRecipe({...source, ingredients:[...source.ingredients,item]}));
  }
  assert.throws(() => suggestedRecipe({...source,steps:[""]}));
  assert.throws(() => suggestedRecipe({...source,steps:["x".repeat(701)]}));
});

test("phone startup keeps the historical recipe schema and appends shopping, planning and cooking migrations", () => {
  const root = new URL("../apps/cove/recipe-prep/versions/", import.meta.url);
  const old = readFileSync(new URL("0.1.1/package/kit.js",root),"utf8");
  const {steps} = JSON.parse(readFileSync(new URL("0.4.0/package/cove-startup.json",root),"utf8"));
  const historical = [...old.matchAll(/\{ sql: "(CREATE [^"]+)" \}/g)].map(([,sql]) => ({sql}));
  assert.equal(historical.length,2);
  assert.deepEqual(steps[0],historical);
  assert.equal(steps.length,3);
  assert.match(steps[2][0].sql,/CREATE TABLE meal_plan/);
  assert.match(steps[2][1].sql,/CREATE TABLE bookmarks/);
  assert.match(steps[1][0].sql,/CREATE TABLE shopping/);
});

test("single model objects survive framing and common measurement formats", async () => {
  const {parseObject} = await import("../apps/cove/recipe-prep/versions/0.4.0/package/kit.js");
  const response = {
    title: "Porridge", servings: "2", ingredients: [
      {name:"Oats",quantity:"1/2 cup",unit:""},
      {name:"Milk",quantity:"200ml"},
      {name:"1 1/2 tsp honey"},
      {name:"Salt",quantity:"to taste"},
    ], steps:["1. Stir.", "Step 2: Serve."],
  };
  const result = suggestedRecipe(parseObject("Here is the recipe.\n" + "\x60\x60\x60json\n" + JSON.stringify(response) + "\n\x60\x60\x60"));
  assert.deepEqual(result.steps,["Stir.","Serve."]);
  assert.deepEqual(result.ingredients,ingredientLines("Oats | 1/2 | cup\nMilk | 200 | ml\nhoney | 1 1/2 | tsp\nSalt"));
  assert.throws(()=>parseObject('{"title":"one"} {"title":"two"}'));
  assert.throws(()=>suggestedRecipe({...response,ingredients:[{name:"Oats",quantity:"1/2 cup",unit:"kg"}]}));
});

test("source measurements take priority over dropped ingredients, swapped units and guessed yields", () => {
  const response = {
    servings:2, ingredients:[{name:"bread",quantity:2},{name:"honey",quantity:1.5,unit:"tbsp"}],
    steps:["Toast the bread.","Add honey."],
  };
  const result = suggestedRecipe(response,"Honey toast\nIngredients:\n2 slices bread\n1 1/2 tsp honey\nMethod:\nToast the bread.\nAdd honey.");
  assert.equal(result.servings,"");
  assert.equal(result.title,"Honey toast");
  assert.deepEqual(result.ingredients,ingredientLines("bread | 2 | slices\nhoney | 1.5 | tsp"));
  const source = "\u756a\u8304\n3\u4eba\u4efd\n\u98df\u6750\uff1a\n\u756a\u8304 300\u514b\n\u76d0\u9002\u91cf\n\u505a\u6cd5\uff1a\n\u7092\u719f\u3002";
  const tomato = suggestedRecipe({recipeText:source,ingredients:[{name:"\u756a\u8304",quantity:"300\u514b"}],steps:["1. \u7092\u719f\u3002"]},source);
  assert.equal(tomato.servings,3);
  assert.equal(tomato.title,"\u756a\u8304");
  assert.deepEqual(tomato.ingredients,ingredientLines("\u756a\u8304 | 300 | \u514b\n\u76d0"));
});

test("numbered source steps preserve order, times and quantities on a valid but wrong model draft", () => {
  const model = {title:"Soup", ingredients:[{name:"carrots",unit:"g",quantity:500}], steps:["Boil for 15 minutes."]};
  const heading = "Soup\nServes 2\nIngredients:\n200 g carrots\nMethod:\n";
  const numbered = "1. Wash well.\nStep 2: Boil in 250 ml water for 10 minutes.";
  const recipe = suggestedRecipe(model,heading + numbered);
  assert.deepEqual(recipe.steps,["Wash well.","Boil in 250 ml water for 10 minutes."]);
  assert.deepEqual(recipe.ingredients,ingredientLines("carrots | 200 | g"));
  assert.deepEqual(suggestedRecipe(model,"Steps:\n1\u3001Rinse.\n2\uff0eServe.").steps,["Rinse.","Serve."]);
  for (const partial of ["1. Rinse.\n3. Serve.", "1.5 cups of water", numbered + "\nMore recipes"]) {
    assert.deepEqual(suggestedRecipe(model, heading + partial).steps, model.steps);
  }
});

test("multiline local responses keep separate cooking steps and flag original measurements when scaling", () => {
  const answer = {
    title:"Water", servings:1, ingredients:[{name:"Water",quantity:"100ml"}],
    steps:["1. Add 100 ml water.\n2. Wait 2 minutes.\n3. Serve."],
  };
  const recipe = suggestedRecipe(answer);
  assert.deepEqual(recipe.steps,["Add 100 ml water.","Wait 2 minutes.","Serve."]);
  assert.match(recipeText(recipe,2), /200 ml[\s\S]*original measurements[\s\S]*Wait 2 minutes/);
  assert.doesNotMatch(recipeText(recipe,1), /original measurements/);
});

test("unusable output can only fall back to an explicit source list and method", () => {
  assert.equal(suggestedRecipe(null,"Serve something with rice."),null);
  assert.equal(suggestedRecipe(null,"Beans\nIngredients:\n1 can beans"),null);
  assert.equal(suggestedRecipe(null,"Beans\nIngredients:\n1-2 cans beans\nMethod:\nServe."),null);
  assert.deepEqual(suggestedRecipe(null,"Beans\nServes 3\nIngredients:\n1 can beans\nMethod:\n1. Drain.\n2. Serve."),{
    title:"Beans",servings:3,ingredients:ingredientLines("beans | 1 | can"),steps:["Drain.","Serve."],
  });
});

test("a measured name in prose restores a dropped unit but avoids ambiguous matches", () => {
  const candidate = {
    title:"Juice", ingredients:[{ name:"lime juice", quantity:40, unit:"" }], steps:["Mix."],
  };
  const amount = text => suggestedRecipe(candidate,text).ingredients[0];
  assert.deepEqual(amount("Add 40 ml lime juice."),{name:"lime juice",quantity:40,unit:"ml"});
  assert.equal(amount("Add 40 ml lime juice and 30 ml lime juice.").unit,"");
  assert.equal(amount("Add 40 ml lime juices.").unit,"");
});

test("meal plans use local Monday weeks and combine servings by recipe identity", async () => {
  const { localDay, weekDates, mealTotals } = await import("../apps/cove/recipe-prep/versions/0.4.0/package/week.js");
  const sunday = new Date(2027, 0, 3, 23, 58);
  assert.deepEqual(weekDates(sunday).map(localDay),[
    "2026-12-28","2026-12-29","2026-12-30","2026-12-31","2027-01-01","2027-01-02","2027-01-03",
  ]);
  assert.equal(localDay(weekDates(sunday,1)[0]),"2027-01-04");
  assert.deepEqual([...mealTotals([{recipe:"A",servings:2},{recipe:"B",servings:4},{recipe:"A",servings:1}])],
    [["A",3],["B",4]]);
});

test("suggest only an unambiguous duration and show accurate remaining time", async () => {
  const { suggestedSeconds, timerDuration, timerLabel } = await import("../apps/cove/recipe-prep/versions/0.4.0/package/kitchen.js");
  assert.equal(suggestedSeconds("Bake for 12 minutes."),720);
  assert.equal(suggestedSeconds("Chill for 1 hour."),3600);
  assert.equal(suggestedSeconds("Fold for 20 seconds."),20);
  assert.equal(suggestedSeconds("15\u5206\u949f"),900);
  for (const phrase of ["Simmer 12-15 minutes.","About 1.5 minutes.","2 to 3 min","1 hour then 2 sec","Serve."]) {
    assert.equal(suggestedSeconds(phrase),null);
  }
  assert.equal(timerDuration("2","07"),127000);
  assert.equal(timerLabel(1001),"0:02");
  assert.equal(timerLabel(3600000),"60:00");
  assert.equal(timerLabel(-10),"0:00");
  for (const duration of [["0","00"],["3","60"],["-1","0"],[".2","01"],["1000","0"]]) {
    assert.throws(()=>timerDuration(...duration));
  }
});

test("step references use whole words and avoid ambiguous short names", async () => {
  const { mentioned } = await import("../apps/cove/recipe-prep/versions/0.4.0/package/kitchen.js");
  const food = ingredientLines("Olive oil\nSesame oil\nFresh basil\nWater\n\u9e21\u86cb");
  assert.deepEqual(mentioned(food,"Use oil for the watermelon. Add basil."),[food[2]]);
  assert.deepEqual(mentioned(food,"Warm the sesame oil."),[food[1]]);
  assert.deepEqual(mentioned(food,"\u52a0\u5165\u9e21\u86cb"),[food[4]]);
});


test("web sources retain only the reviewed page and never include credentials or tracking", async () => {
  const {sourceLink,practiceSource} = await import("../apps/cove/recipe-prep/versions/0.4.0/package/web-recipe.js");
  assert.equal(sourceLink("https://kitchen.example/pasta?tracking=123#steps"),"https://kitchen.example/pasta");
  for (const raw of [undefined,"","file:///tmp/input","https://me@site.test/","data:text/plain,hi"]) {
    assert.equal(sourceLink(raw),"");
  }
  const preview = suggestedRecipe(null,practiceSource);
  assert.equal(preview.ingredients.length,4);
  assert.equal(preview.steps.length,3);
});
