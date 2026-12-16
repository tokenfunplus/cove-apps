import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
const dir = new URL("../versions/0.5.1/package/", import.meta.url);
const source = (name) => readFileSync(new URL(name, dir), "utf8");
const ctx = vm.createContext({
  crypto: webcrypto,
  TextEncoder,
  structuredClone,
  setInterval() {},
  cove: { actions: { register() {} } },
  document: {
    getElementById() {
      return { addEventListener() {} };
    },
    addEventListener() {},
  },
  window: { addEventListener() {} },
});
const run = (text) => vm.runInContext(text, ctx);
for (const [, name] of source("index.html").matchAll(/src="([^"/]+\.js)"/g))
  run(source(name));
test("Morsel computes per-serving totals and preserves unknown nutrients", () => {
  assert.equal(
    run("nutrition({items:[{qty:2,k:100}],servings:1.5,yield:4}).k"),
    75,
  );
  assert.equal(run("totals([{k:100},{k:200,sugar:10}]).sugar"), null);
  assert.equal(run("totals([{sodium:0}]).sodium"), 0);
  assert.throws(() => run("num('')"));
  assert.throws(() => run("num(Infinity)"));
  assert.equal(run("validDay('2026-02-29')"), false);
  assert.equal(run("shift('2024-03-01',-1)"), "2024-02-29");
});
test("Targets take effect on the chosen day and estimate requires consent", () => {
  assert.throws(() => run("estimate({kg:65})"));
  assert.equal(
    run("estimate({eligible:true,sex:'m',age:30,kg:70,cm:180,pal:1.5}).k"),
    2520,
  );
  assert.equal(
    run("rows=[{kind:'goal',day:'2026-01-02',k:2000}];goals('2026-01-01').k"),
    undefined,
  );
  run("rows=[]");
});
test("Catalog identities, aliases, label units and localized portions", () => {
  assert.equal(run("byId.size"), 7740 + run("mealTemplates.length"));
  assert.equal(run("USDA[1].length"), 7740);
  assert.equal(run("findFood('\\u9999\\u8549')[0].id"), "173944");
  assert.equal(run("amount(food('173424'),simpleFoods('2 eggs')[0])"), 100);
  assert.equal(
    run("amount(food('171265'),simpleFoods('236.588ml milk')[0])"),
    244,
  );
  assert.equal(
    run("amount(food('168878'),simpleFoods('120ml rice')[0])"),
    null,
  );
  assert.equal(
    run(
      "labelValues('Energy 418.4 kJ\\nProtein: 3g\\nTotal Fat 1g\\nCarbohydrate 20g').join()",
    ),
    "100,3,20,1",
  );
  assert.throws(() =>
    run('modelFoods(\'[{"name":"egg","grams":-10}]\').map(x=>amount(null,x))'),
  );
  assert.throws(() => run("modelFoods('no usable result')"));
  assert.equal(run('JSON.stringify(modelFoods(\'[{"name":"egg","grams":50,"foodID":"123","k":0}]\'))'),
    '[{"name":"egg","grams":50}]');
});
test("Health values are bounded and same-day totals take priority over workouts", () => {
  assert.throws(() => run("validatedValues({steps:1.2})"));
  assert.throws(() => run("validatedValues({minutes:1441})"));
  assert.equal(run("validatedValues({steps:0}).steps"), 0);
  assert.equal(
    run(
      "rows=[{kind:'daily',id:'day-2026-01-02',active:150},{kind:'workout',day:'2026-01-02',kcal:125}];activity('2026-01-02').active",
    ),
    150,
  );
  run("rows=[]");
});
test("A malformed backup cannot introduce dangling pictures, duplicate IDs or unknown entries", () => {
  run(
    "const sampleProfile={id:'profile',kind:'profile',day:date(),system:'us',aim:'Maintain'}",
  );
  for (const obj of [
    "{format:'other'}",
    "{format:'morsel/1',rows:[sampleProfile,sampleProfile],pictures:[]}",
    "{format:'morsel/1',rows:[sampleProfile],pictures:[['other','x']]}",
    "{format:'morsel/1',rows:[sampleProfile,{id:'x',kind:'script',day:date()}],pictures:[]}",
  ])
    assert.throws(() => run("validateBackup(" + obj + ")"));
  assert.equal(run("csvCell('=1+2')"), '"\'=1+2"');
  assert.equal(run("esc('<img>')"), "&lt;img&gt;");
});
test("Offline EAN-13 verifies parity and checksum, including reversed scan lines", () => {
  const bits =
    "101" +
    "0001101" +
    "0100111" +
    "0101111" +
    "0111101" +
    "0001001" +
    "0110011" +
    "01010" +
    "1000010" +
    "1000010" +
    "1000010" +
    "1110100" +
    "1110100" +
    "1100110" +
    "101";
  const generate = (code) =>
    run(
      "(()=>{const code='" +
        code +
        "',pattern=parityCodes[code[0]];return '101'+[...code.slice(1,7)].map((d,i)=>(pattern[i]==='L'?leftCodes:evenCodes)[d]).join('')+'01010'+[...code.slice(7)].map(d=>rightCodes[d]).join('')+'101'})()",
    );
  const encoded = generate("4006381333931");
  assert.equal(encoded.length, bits.length);
  assert.equal(run("decodeEAN('" + encoded + "')"), "4006381333931");
  assert.equal(
    run("decodeEAN('" + generate("4006381333932") + "')"),
    undefined,
  );
  ctx.line = [...("0000000" + encoded + "0000000")]
    .reverse()
    .flatMap((x) => [1, 2, 3].map(() => (x === "1" ? 8 : 245)));
  assert.equal(run("scanLine(line)"), "4006381333931");
});
test("Manifest exposes exactly the supported read actions and no remote dependencies", () => {
  assert.deepEqual(
    JSON.parse(source("manifest.json"))
      .actions.map((a) => a.name)
      .sort(),
    Array.from(run("Object.keys(readActions).sort()")),
  );
  for (const [, name] of source("index.html").matchAll(/src="([^"/]+\.js)"/g))
    assert.doesNotMatch(
      source(name),
      /\b(fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(|cove\.ai\.generate\(/,
    );
});

test("Spoken quantities survive transcription and portion review", () => {
  const parsed = run("simpleFoods('One apple, two eggs, and a banana.')");
  assert.equal(parsed.length, 3);
  assert.deepEqual(
    Array.from(parsed, (x) => x.name),
    ["apple", "eggs", "banana"],
  );
  assert.equal(
    run(
      "simpleFoods('one apple, two eggs, and a banana.').map(x=>amount(findFood(x.name)[0],x)).join()",
    ),
    "182,100,118",
  );
});
test("Ambiguous spoken counts require review without losing the food", () => {
  const list = run("simpleFoods('1. 2. 2. Eggs and a banana')");
  assert.equal(list[0].name, "Eggs");
  assert.equal(list[0].count, null);
  assert.equal(run("amount(food('173424'),simpleFoods('1. 2. 2. Eggs')[0])"), null);
  assert.equal(list[1].count, 1);
  assert.equal(run("simpleFoods('2.5 eggs')[0].count"), 2.5);
});
test("A vision caption proposes a single reviewed ingredient, never a direct write", () => {
  const list = run(
    "captionFoods('A single yellow banana. The banana is ripe.')",
  );
  assert.equal(list.length, 1);
  assert.equal(list[0].name, "Banana");
  assert.equal(run("captionFoods('3').length"), 0);
  assert.equal(run("rows.length"), 0);
});

test("Cooking terms cannot turn fried eggs into fried rice", () => {
  const list = run(
    "captionFoods('Fried eggs, bacon, sausages, mushrooms, tomatoes and baked beans.')",
  );
  assert.equal(list.length, 6);
  assert.ok(list.some((item) => /egg.*fried/i.test(item.name)));
  assert.ok(list.every((item) => !/rice/i.test(item.name)));
  assert.equal(run("captionFoods('fried rice')[0].name"), "Meatless fried rice");
  assert.equal(run("captionFoods('plain rice')[0].name"), "Rice");
  assert.equal(run("captionFoods('bacon')[0].count"), null);
  for (const item of list) {
    const q = JSON.stringify(item.name);
    assert.equal(run("shortName(findFood(" + q + ")[0])"), item.name);
  }
});

test("pending photos survive backup, do not count as meals and keep revision checks on conversion", () => {
  const photo = run("({id:id(),kind:'inbox',photo:true,time:'11:30',day:date(),rev:3})");
  ctx.pendingPhoto = photo;
  try {
    run("rows = [pendingPhoto]");
    assert.equal(run("meals().length"), 0);
    assert.equal(run("cleanRecord(pendingPhoto).kind"), "inbox");
    assert.throws(() => run("cleanRecord({...pendingPhoto,time:'25:20'})"));
    assert.throws(() => run("cleanRecord({...pendingPhoto,photo:false})"));
    const statement = run("change({...pendingPhoto,kind:'meal'})");
    assert.equal(statement.params.at(-1), 3);
    assert.equal(JSON.parse(statement.params[3]).rev, 4);
    assert.match(statement.sql, /WHERE id=\? AND rev=\?/);
  } finally {
    run("rows=[]");
    delete ctx.pendingPhoto;
  }
});

test("label amounts preserve thousands, decimal commas and mixed separators", () => {
  const values = (s) => Array.from(run("labelValues(" + JSON.stringify(s) + ")"));
  assert.deepEqual(values("Energy 1,260 kJ\nProtein 3,2g\nCarbs 40g\nFat 0,125g"), [301,"3.2","40","0.125"]);
  assert.equal(values("Energy 1,260.5 kJ")[0],301);
  assert.equal(values("Energy 1.260,5 kJ")[0],301);
  assert.equal(values("Energy 1\u202f260 kJ")[0],301);
  assert.equal(values("Calories 1,120")[0],"1120");
  assert.equal(values("Energy 1,260 kJ / 302 kcal")[0],"302");
  assert.equal(values("\u80fd\u91cf\uff1a\uff11\uff0c\uff12\uff16\uff10 \u5343\u7126")[0],301);
  assert.equal(values("Energy 1,2,3 kJ")[0],"");
});

test("diary refresh uses a stable database version across paged reads", async () => {
  const prior = ctx.cove;
  const versions = ["old","new","new"];
  let pages = 0;
  ctx.cove = {
    ui: {getContext:()=>({phone:true})},
    supports: name => name === "sql.dataVersion",
    sql: {
      dataVersion: async () => versions.shift(),
      query: async (_, [cursor]) => cursor ? [] : [
        {position:1,body:JSON.stringify({id:++pages===1?"stale":"latest",rev:1,day:"2026-12-16"})},
      ],
    },
  };
  try {
    await run("load()");
    assert.equal(run("rows[0].id"),"latest");
    assert.equal(run("loadedVersion"),"new");
    assert.equal(pages,2);
  } finally {
    ctx.cove = prior;
    run("rows=[]; loadedVersion=undefined");
  }
});

test("changing a label clears the prior product and ignores a late OCR result", async () => {
  const fields = Object.fromEntries(
    ["labelName","labelQty","labelk","labelp","labelc","labelf","labelText","issue"]
      .map(id => [id,{value:"321"}]),
  );
  fields.labelCamera = {id:"labelCamera", files:[]};
  fields.labelFile = {id:"labelFile", files:[{}]};
  const changes = [];
  let finish;
  const started = Promise.withResolvers();
  const sandbox = vm.createContext({
    act: {}, keys: ["k","p","c","f"], $: id=>fields[id],
    phone: ()=>true,
    cove: {
      supports: ()=>true,
      images: {extractText: () => new Promise(resolve => { finish=resolve; started.resolve(); })},
    },
    document: {addEventListener: (name, handler) => {
      if (name==="change") changes.push(handler);
    }},
  });
  vm.runInContext(source("assist.js"), sandbox);
  vm.runInContext('compress = async () => "test"', sandbox);
  const reading = sandbox.act.ocr();
  await started.promise;
  fields.labelCamera.files = [{}];
  fields.labelFile.files = [];
  for (const notify of changes) notify({target:fields.labelCamera});
  finish({text:"Calories 321"});
  await reading;
  for (const name of ["labelText","labelName","labelk","labelp","labelc","labelf"])
    assert.equal(fields[name].value,"");
  assert.equal(fields.labelQty.value,"1");
});

test("Mixed photo matches keep preparation alternatives separate and avoid repeated foods", () => {
  const result = run("captionFoods('Two eggs, a fried egg, bacon, beans, baked beans and tomatoes')");
  assert.deepEqual(Array.from(result, x => x.foodID).sort(), ["168322","170457","173423","175182"]);
  assert.equal(run("captionFoods('a plate of eggs')[0].count"), null);
  assert.equal(run("captionFoods('scrambled eggs')[0].foodID"), "172187");
  assert.equal(run("captionFoods('poached egg')[0].foodID"), "172186");
  assert.equal(run("captionFoods('mushroom, mushrooms and eggs').length"), 2);
});

test("Phone review updates totals and requires complete new ingredients before saving", () => {
  const old = ctx.cove, lookup = ctx.document.getElementById;
  const fields = {term0:"banana",term1:"rice",match0:"173944",g0:"100",match1:"168878",g1:"100",reviewSlot:"Snack"};
  ctx.cove = { ui: { getContext: () => ({phone:true}) } };
  ctx.document.getElementById = id => ({value:fields[id], checked:false});
  try {
    run("draft={id:id(),kind:'meal',name:'',day:date(),time:'12:00',items:[blankItem()],servings:'1'}; suggestions=[{q:'banana',foodID:'173944'},{q:'rice'}]");
    assert.equal(run("nutrition(reviewedMatches()).k"), 219);
    assert.equal(run("reviewedMatches().slot"), "Snack");
    fields.g1 = "";
    assert.throws(() => run("reviewedMatches()"), /Enter grams/);
    fields.match1 = "omit";
    assert.equal(run("nutrition(reviewedMatches()).k"), 89);
    fields.match0 = "omit";
    assert.throws(() => run("reviewedMatches()"), /at least one/);
    assert.equal(run("newPhotoMatches('banana and mushrooms').length"), 1);
    fields.match0 = "dish-sushi";
    assert.equal(run("newPhotoMatches('avocado and salmon').length"), 0);
    assert.equal(run("newPhotoMatches('a side of avocado and 120 g salmon').length"), 2);
    fields.match0 = "";
    fields.term0 = "unknown";
    assert.throws(() => run("reviewedMatches()"), /Edit meal/);
    assert.equal(run("draft.rev=1; canSaveMatches()"), false);
    assert.equal(run("delete draft.rev; draft.items[0].p=1; canSaveMatches()"), false);
    assert.equal(run("rows.length"), 0);
  } finally {
    run("draft=undefined; suggestions=[]");
    ctx.cove = old;
    ctx.document.getElementById = lookup;
  }
});

test("A higher-resolution preview only belongs to its original phone photo", () => {
  const old = ctx.cove;
  ctx.cove = { ui: { getContext: () => ({phone:true}) } };
  try {
    run("savedPhoto='diary'; analysisPhoto='preview'");
    assert.equal(run("recognitionInput('diary').image"),"preview");
    assert.equal(run("recognitionInput('replacement').image"),"replacement");
    assert.equal(run("resetPhoto(); analysisPhoto"),null);
  } finally {
    ctx.cove = old;
    run("resetPhoto()");
  }
});

test("Portion shortcuts come from the selected catalog food", () => {
  assert.deepEqual(Array.from(run("portionSuggestions(food('173423'))[0]")), ["1 large", 46]);
  assert.deepEqual(Array.from(run("portionSuggestions(food('168322'))[0]")), ["1 slice", 11.5]);
  assert.equal(run("portionSuggestions(food('173944'))[0][1]"), 118);
  assert.equal(run("portionSuggestions({}).length"), 0);
});

test("Quick photos require explicit review and ignore late results from a dismissed sheet", async () => {
  const fields = {
    sheet: {open:true, querySelector:()=>retry},
    photoCapture: {
      isConnected:true,
      setAttribute() {},
      removeAttribute() {},
    },
    issue:{}, photoState:{},
  };
  const retry = {hidden:true};
  const results = [], failures = [];
  let request;
  const sandbox = vm.createContext({
    act:{}, $: id => fields[id], savedPhoto:"test", checkPhoto() {},
    cove:{ui:{getContext:()=>({connected:true})}}, recognizePhoto:()=>request.promise,
    reviewRecognition:value=>results.push(value),
    newMealDraft:()=>({}), draft:null, fail:error=>failures.push(error.message),
    date:()=>"2026-01-01",
  });
  vm.runInContext(source("phone.js"),sandbox);
  request = Promise.withResolvers();
  const first = sandbox.act.scanMeal();
  request.reject(new Error("Mac unavailable"));
  await first;
  assert.deepEqual(failures,["Mac unavailable"]);
  assert.equal(retry.hidden,false);
  assert.equal(sandbox.savedPhoto,"test");
  request = Promise.withResolvers();
  const second = sandbox.act.scanMeal();
  fields.photoCapture.isConnected = false;
  request.resolve("Old result");
  await second;
  assert.deepEqual(results,[]);
  fields.photoCapture.isConnected = true;
  request = Promise.withResolvers();
  const third = sandbox.act.scanMeal();
  request.resolve("Banana");
  await third;
  assert.deepEqual(results,["Banana"]);
  assert.deepEqual(failures,["Mac unavailable"]);
});

test("Photo and typed meals share specific matches without counting toppings twice", () => {
  const ids = phrase => Array.from(run("captionFoods("+JSON.stringify(phrase)+")"), x=>x.foodID).sort();
  assert.deepEqual(ids("A burger with lettuce, tomato and onion, and a french fry"), ["170694","170698"]);
  assert.deepEqual(ids("A slice of pizza topped with pepperoni"), ["172096"]);
  assert.deepEqual(ids("A pizza and a side of lettuce"), ["169249","170373"]);
  assert.deepEqual(ids("Rice, an egg and broccoli. The bowl contains rice."), ["168878","170379","173424"]);
  assert.deepEqual(ids("No banana or a pineapple"), []);
  assert.equal(run("findFood('pizza')[0].id"),"170373");
  assert.equal(run("findFood('toast')[0].id"),"174925");
  assert.equal(run("findFood('brown rice')[0].id"),"169704");
  assert.equal(run("findFood('\\u7c73\\u996d')[0].id"),"168878");
});

test("Counts stay with the correct foods, repeated captions do not add servings", () => {
  const grams = s => Array.from(run("captionFoods("+JSON.stringify(s)+").map(x=>amount(food(x.foodID),x))"));
  assert.deepEqual(grams("A pair of bananas. Each banana is yellow."),[236]);
  assert.deepEqual(grams("Two ripe bananas and a single apple"),[236,182]);
  assert.deepEqual(grams("half a banana"),[59]);
  assert.deepEqual(grams("two slices of pizza"),[138]);
  assert.deepEqual(grams("A burger with lettuce and french fries"),[97,117]);
  assert.deepEqual(grams("A bowl of white rice, a small egg and broccoli"),[158,50,91]);
  assert.deepEqual(grams("150 g rice, 2 eggs, 1 banana"),[150,100,118]);
  assert.deepEqual(grams("1.5 cups of rice"),[237]);
  assert.deepEqual(grams("a whole pizza"),[556]);
  assert.equal(run("amount(food('168878'),simpleFoods('a bowl of rice')[0])"),158);
  assert.equal(run("amount(food('170373'),simpleFoods('2 slices of pizza')[0])"),138);
  assert.equal(run("amount(food('173944'),simpleFoods('half a banana')[0])"),59);
});

test("Chinese home dishes support gram, bowl, piece, and basket amounts", () => {
  const input = text => run("simpleFoods("+JSON.stringify(text)+").map(x=>{const f=findFood(x.name)[0];return f.id+':'+amount(f,x)}).join()");
  assert.equal(input("\u4e00\u4efd\u756a\u8304\u7092\u86cb\uff0c\u4e00\u7897\u7c73\u996d"),"dish-tomato-egg:250,168878:158");
  assert.equal(input("\u4e00\u7b3c\u5c0f\u7b3c\u5305"),"dish-soup-bun:180");
  assert.equal(input("\u516d\u4e2a\u5c0f\u7b3c\u5305"),"dish-soup-bun:180");
  assert.equal(input("150\u514b\u7c73\u996d\uff0c100\u514b\u9e21\u80f8\u8089"),"168878:150,171477:100");
  assert.equal(input("\u4e00\u4efd\u9ebb\u5a46\u8c46\u8150"),"dish-mapo:250");
  assert.equal(input("\u534a\u4efd\u9ebb\u5a46\u8c46\u8150"),"dish-mapo:125");
  assert.equal(input("\u4e00\u7897\u7cd9\u7c73\u996d"),"169704:202");
  assert.equal(input("\u4e00\u676f\u5976\u8336"),"dish-milk-tea:350");
  assert.equal(input("\u6211\u5403\u4e86\u4e00\u6839\u9999\u8549\u548c\u4e00\u676f\u725b\u5976"),"173944:118,171265:244");
  assert.equal(input("0.2 kg rice"),"168878:200");
  assert.equal(run("captionFoods('\u756a\u8304\u7092\u86cb\u548c\u7c73\u996d').map(x=>x.foodID).join()"),"dish-tomato-egg,168878");
  assert.ok(run("catalog.filter(x=>x.recipe).every(x=>x.recipe.length && x.parts.length && x.k>0 && keys.slice(0,4).every(k=>Number.isFinite(x[k])))"));
  assert.equal(run("Math.round(nutrition({items:[foodItem(food('dish-congee'),300)],servings:1}).k)"),124);
});

test("Mac install schema and SDK startup are identical", () => {
  const startup=JSON.parse(source("cove-startup.json"));
  assert.equal(startup.format,"cove.startup/1");
  assert.deepEqual(startup.steps,JSON.parse(run("JSON.stringify(migrations)")));
});

test("Personal foods keep unknown values through portions, meals and backups", () => {
  const result = run(`(() => {
    const food = personal({name:"Oat bar",serving:45,p:0});
    const item = foodItem(food,45);
    const m = validateMeal({...newMealDraft(),items:[item]});
    const restored = cleanRecord(m);
    const saved = cleanRecord(food);
    const known = foodItem({...food,k:200},50);
    return [nutrition(restored).k, nutrition(restored).p, saved.c, saved.serving,
      saved.k, knownEnergy(m), knownEnergy({...m,items:[item,known]}),
      nutrition({...m,items:[item,known]}).k, servingValue({...food,k:200},"k")];
  })()`);
  assert.deepEqual([...result], [null,0,null,45,null,null,100,null,90]);
  assert.throws(()=>run('personal({name:"   "})'), /name/);
  assert.throws(()=>run('personal({name:"Bar",p:-1})'));
  assert.throws(()=>run('personal({name:"Bar",serving:0})'));
  assert.throws(()=>run('validateMeal({...newMealDraft(),name:"Bar"})'), /calories/);
  assert.throws(()=>run('validateMeal({...newMealDraft(),items:[foodItem(personal({name:"Food"}),100),foodItem(personal({name:"Big",k:15000}),400)]})'), /portions/);
});

test("Partial food labels cannot turn unknown calories into zero or unused budget", () => {
  const old = ctx.cove;
  ctx.cove = { ui: { getContext: () => ({phone:true}) } };
  try {
    run('rows=[{kind:"goal",day:date(),k:2200,p:100},validateMeal({...newMealDraft(),items:[foodItem(personal({name:"Food"}),100)]})]');
    assert.match(run("summary()"), /—<\/b>known kcal/);
    assert.doesNotMatch(run("summary()"), /kcal left|NaN/);
    assert.equal(run("coverage([date()])"),"—");
    assert.match(run("periodSummary([date()])"), /— kcal/);
    run('rows.push(validateMeal({...newMealDraft(),items:[foodItem(personal({name:"Known",k:100}),50)]}))');
    assert.match(run("summary()"), /50<\/b>known kcal/);
  } finally {
    run("rows=[]");
    ctx.cove = old;
  }
});


test("Food names use local catalog facts before asking the local model", async () => {
  const old = ctx.cove;
  const prompts = [];
  ctx.cove = {
    supports: key => key==="ai.generateLocal",
    ai: {generateLocal: async prompt => {
      prompts.push(prompt);
      return '{"rice":150,"beef":100,"oil":5}';
    }},
  };
  try {
    assert.equal((await run("estimateFood('\\u9999\\u8549')")).values.k,89);
    assert.equal((await run("estimateFood('\\u86cb\\u7092\\u996d')")).method,"Recipe estimate");
    assert.equal(prompts.length,0);
    const mixed = await run("estimateFood('House special rice plate')");
    assert.equal(prompts.length,1);
    assert.match(prompts[0], /"House special rice plate"$/);
    assert.equal(mixed.method,"Local AI recipe");
    assert.ok(Math.abs(mixed.values.k - (130*150+178*100+884*5)/255)<0.0001);
    assert.ok(mixed.values.p>0 && mixed.values.c>0 && mixed.values.f>0);
    assert.ok(run("Array.from(recipeAliases.values()).every(Boolean)"));
    assert.equal(run("cleanRecord(personal({name:'Meal',k:142,estimate:'Local AI recipe'})).estimate"),"Local AI recipe");
    assert.equal(run("cleanRecord(personal({name:'Meal',k:142,estimate:'<b>'})).estimate"),undefined);
  } finally {ctx.cove=old;}
});
test("Reject unusable AI recipes instead of guessing missing ingredients", () => {
  for (const bad of ["not food", "[]", "{}", '{"butter":-2}', '{"rice":0}', '{"salt":99999}', '{"egg":"75"}',
    '{"rice":60,"unknown topping":50}', '{"kcal":105,"fat":3}', '{"__proto__":5}', '{"egg":1e500}']) {
    assert.equal(run("recipeEstimate("+JSON.stringify(bad)+")"),null);
  }
  const valid = run("recipeEstimate("+JSON.stringify('```json\n{"rice":100}\n```')+")");
  assert.equal(valid.values.k,130);
});

test("Reject an AI recipe that replaces explicitly named ingredients", () => {
  const plate = "requiredFoods('\\u9ed1\\u6912\\u725b\\u67f3\\u996d')";
  assert.deepEqual([...run(plate + ".map(([key])=>key)")], ["rice","beef"]);
  assert.equal(run('recipeEstimate(\'{"noodles":120,"beef":70}\','+plate+')'),null);
  assert.equal(run('recipeEstimate(\'{"rice":120,"chicken":70}\','+plate+')'),null);
  assert.ok(run('recipeEstimate(\'{"rice":120,"beef":70,"cooking_oil":6}\','+plate+')'));
  assert.ok(run("namedIngredients.every(([,,ids])=>ids.every(id=>byId.has(id)))"));
});

test("A household amount scales one food, without counting the amount twice", async () => {
  const portion = async text => (await run("estimateFood("+JSON.stringify(text)+")"))?.portion;
  for (const [text,grams] of [
    ["\u4e00\u7897\u725b\u8089\u9762",500], ["\u534a\u7897\u725b\u8089\u9762",250],
    ["\u725b\u8089\u9762",500], ["\u4e00\u4e2a\u82f9\u679c",182],
    ["\u4e24\u4e2a\u5927\u82f9\u679c",446], ["\u4e00\u4e2a\u5c0f\u82f9\u679c",149],
    ["\u4e24\u4e2a\u9e21\u86cb",100], ["\u7c73\u996d150\u514b",150],
    ["\u4e00\u5927\u7897\u725b\u8089\u9762",625], ["\u4e00\u676f\u725b\u5976",244],
    ["half an apple",91], ["2 apples",364], ["1.5 bowls of beef noodle soup",750],
    ["apple 90g",90], ["0.25kg rice",250], ["half a bowl of rice",79],
    ["1/2 apple",91], ["-2 apples",undefined], ["0 apples",undefined], ["300 apples",undefined], ["2 ml apple",undefined]
  ]) assert.equal((await portion(text))?.grams, grams, text);
  assert.equal(run("portionQuery('\\u4e09\\u660e\\u6cbb').name"),"\u4e09\u660e\u6cbb");
  assert.equal(run("portionQuery('\\u4e09\\u6587\u9c7c').count"),1);
});

test("Local AI yields one portion, rescaled once, preserved in saved meals and backups", async () => {
  const old = ctx.cove;
  const prompts = [];
  ctx.cove = {supports:()=>true, ai:{generateLocal:async prompt=>{
    prompts.push(prompt);
    return '{"beef":80,"rice":200,"oil":5}';
  }}};
  try {
    const result = await run("estimateFood('two bowls of black pepper beef rice')");
    assert.equal(result.portion.each,285);
    assert.equal(result.portion.grams,570);
    assert.match(prompts[0], /one bowl/);
    assert.match(prompts[0], /"black pepper beef rice"$/);
    const item = run(`(()=>{
      const x = cleanRecord(personal({name:"Test",k:120,serving:142.5,estimate:"Local AI recipe",measure:{each:285,unit:"bowl"}}));
      if (serving(x)[1]!==285 || portionSuggestions(x)[0][1]!==285) throw Error("Missing saved portion");
      return foodItem(x,x.serving,x.measure);
    })()`);
    assert.equal(item.base,"1 bowl");
    assert.equal(item.qty,0.5);
    assert.equal(item.k*item.qty,171);
    assert.equal(run("personal({name:'Test',estimate:'USDA estimate',measure:{each:150,unit:'bad'}}).measure"),undefined);
    assert.equal(run("foodPortion({count:1,unit:'bowl'},null,3000)"),null);
  } finally {ctx.cove=old;}
});

test("The home example matches a local bowl even without a model", async () => {
  const item = await run("estimateFood('A bowl of beef noodles')");
  assert.equal(item.source, "Beef noodle soup");
  assert.equal(item.portion.grams,500);
});
test("Chat reviews the selected day and reads only saved text", () => {
  const manifest=JSON.parse(source("manifest.json"));
  assert.equal(manifest.assistant.contextAction,"nutrition.selected");
  assert.equal(run("savedBlocks({items:[null,{content:'95 kcal'},{content:123}]}).join()"),"95 kcal");
  assert.equal(run("savedBlocks({items:42,text:'saved'}).join()"),"saved");
  assert.equal(run("savedBlocks({}).length"),0);
});

test("Manual calories save without pretending missing macros are zero", () => {
  const m = run(`(() => {
    const draft = newMealDraft();
    draft.name = "Bowl";
    draft.items[0].k = 480;
    draft.items[0].p = 0;
    return nutrition(cleanRecord(validateMeal(draft)));
  })()`);
  assert.deepEqual([m.k,m.p,m.c,m.f],[480,0,null,null]);
});
test("The Health setup names the paired shortcut", () => {
  assert.match(source("health.js"), /Morsel Sync Steps/);
  assert.doesNotMatch(source("health.js")+source("language.js"), /Morsel Steps/);
});

test("Photo captions identify rolls without duplicating fillings or losing a portioned side",()=>{
  const ids=s=>Array.from(run("captionFoods("+JSON.stringify(s)+")"),x=>x.foodID);
  assert.deepEqual(ids("sushi rolls filled with salmon and cucumber"),["dish-sushi"]);
  assert.ok(ids("a sushi roll and 120 g salmon").includes("175168"));
  assert.deepEqual(ids("a steak with potatoes").slice(0,1),["168731"]);
  assert.equal(run("portionGrams(food('dish-sushi'),captionFoods('a sushi roll')[0])"),192);
});

test("Personal portions preserve edits and distinguish default servings from explicit counts", async () => {
  run('rows=[personal({preferred:true,name:"apple",serving:90,k:60,estimate:"Saved serving",measure:{unit:"apple",each:180}})]');
  try {
    assert.equal(run("photoServing(captionFoods('apple')[0])?.serving"),90);
    assert.equal(run("photoServing(captionFoods('two apples')[0])"),undefined);
    assert.equal(run("photoServing(captionFoods('50 g apple')[0])"),undefined);
    assert.equal(run("photoServing(captionFoods('banana')[0])"),undefined);
    assert.equal(run("photoServing(captionFoods('apple')[0],food('173944'))"),undefined);
    for (const [name,grams] of [["apple",90],["two apples",360],["an apple",180],["50 g apple",50]]) {
      const result = await run("estimateFood("+JSON.stringify(name)+")");
      assert.equal(result.portion.grams,grams,name);
      assert.equal(result.values.k,60);
    }
  } finally { run("rows=[]"); }
});

test("Local dish names resolve to editable templates with calorie and macro data", async () => {
  for(const [name,id] of [["\u4e00\u4efd\u5bab\u4fdd\u9e21\u4e01", "dish-kung-pao"], ["\u4e00\u4efd\u756a\u8304\u725b\u8169\u996d", "dish-tomato-beef-rice"], ["\u4e00\u4efd\u9e21\u86cb\u997c", "dish-egg-pancake"], ["\u4e00\u4efd\u9ebb\u8fa3\u70eb", "dish-malatang"], ["\u4e00\u4efd\u756a\u8304\u7092\u86cb\u76d6\u996d", "dish-egg-tomato-rice"], ["\u4e00\u4efd\u897f\u5170\u82b1\u7092\u9e21\u80f8\u8089", "dish-chicken-broccoli"], ["\u4e00\u4efd\u5e72\u7178\u56db\u5b63\u8c46", "dish-pork-beans"], ["\u4e00\u4efd\u9178\u8fa3\u7c89", "dish-sour-noodles"], ["\u4e00\u4efd\u867e\u4ec1\u7092\u996d", "dish-shrimp-rice"], ["\u4e00\u4efd\u624b\u6495\u5305\u83dc", "dish-cabbage-pork"], ["\u4e00\u4efd\u8471\u6cb9\u9e21", "dish-ginger-chicken"], ["\u4e00\u4efd\u767d\u83dc\u8c46\u8150\u6c64", "dish-tofu-soup"]]) {
    const result=await run("estimateFood("+JSON.stringify(name)+")");
    assert.equal(result?.values.id,id);
    assert.ok(result.portion.grams>0);
    for(const key of ["k","p","c","f"]) assert.ok(Number.isFinite(result.values[key]),id+key);
  }
});

test("Usual meals rank by meal time then frequency, copy latest, skip drafts",()=>{
  const result=run('rows=["Tea","Eggs","eggs","Tea","Tea"].map((name,i)=>({name,id:i,day:"2026-12-02",time:"1"+i+":00",kind:"meal",slot:name==="Tea"?"Dinner":"Lunch"}));rows.push({...rows[1],kind:"pendingMeal"});rankedMeals("2026-12-03","Lunch")');
  assert.equal(result[0].meal.id,2);
  assert.equal(result[0].count,2);
  assert.equal(run('rankedMeals("2027-01-01","Lunch").length'),0);
  run("rows=[]");
});

test("Target match is symmetric, excludes unknowns and needs a configured goal",()=>{
  assert.equal(run('targetFit({k:100},{})'),null);
  assert.equal(run('targetFit({k:900,p:null,c:125},{k:1000,p:50,c:100}).score'),83);
  assert.equal(run('targetFit({k:3000},{k:1000}).score'),0);
});

test("Chat handoff validates a meal request and preserves the user's quantities",()=>{
  for (const s of ["null","not JSON",JSON.stringify({version:1,meal:"x".repeat(121)}),JSON.stringify({version:2,meal:"x"})])
    assert.equal(run("mealHandoff("+JSON.stringify(s)+")"),"");
  assert.equal(run('parseRequest("Breakfast: an apple").slot'),"Breakfast");
  assert.equal(run('parseRequest("\u5e2e\u6211\u8bb0\u5f55\u4eca\u5929\u5348\u9910\u5403\u4e86\u4e00\u7897\u725b\u8089\u9762").name'),"\u4e00\u7897\u725b\u8089\u9762");
  assert.equal(run('parseRequest("dinner: same as yesterday").name'),"same as yesterday");
});

test("Seven-day recap counts only saved meals within bounds, never empty dates or drafts",()=>{
  const stat=run('rows=["2026-11-30","2026-12-01","2026-12-07","2026-12-07","2026-12-08"].map((day,i)=>({day,kind:i===3?"pendingMeal":"meal",time:"12:00",servings:1,items:[{qty:1,k:100*i}]}));weekStats("2026-12-07")');
  assert.equal(stat.count,2);
  assert.equal(stat.average,150);
  assert.equal(stat.dates.length,7);
  run("rows=[]");
});

test("Diary reminder honors opted-in schedule, snooze and missing-meal rule",()=>{
  const check=(h,count)=>run('reminderDue({enabled:true,time:"19:00",onlyMissing:true},new Date(2026,11,16,'+h+'),'+count+')');
  assert.equal(check(18,0),false);
  assert.equal(check(19,0),true);
  assert.equal(check(20,1),false);
  run("snoozeUntil=new Date(2026,11,16,19,15).getTime()");
  assert.equal(check(19,0),false);
  assert.equal(check(20,0),true);
  run("snoozeUntil=0");
});

test("Offline products use equivalent UPC/EAN codes, preserve serving basis and prioritize personal labels",()=>{
  assert.equal(run("byBarcode.size"),4096);
  assert.ok(run('packagedProducts.every(([code])=>{const x=packagedFood("gtin-"+code);return x.serving>0 && keys.slice(0,4).every(k=>Number.isFinite(x[k]))})'));
  assert.equal(run('findFood("0000300300152")[0].fdc'),2088466);
  assert.equal(run('productMatch("000300300152").serving'),40);
  assert.equal(run('productMatch("000000000000")'),undefined);
  run('rows=[personal({name:"My food",code:"000300300152",k:333})]');
  assert.equal(run('productMatch("0000300300152").k'),333);
  run("rows=[]");
});

test("Photo descriptions recognize named cuts and bilingual prepared dishes before ingredients",()=>{
  assert.equal(run("photoDescription('Sushi, Sushi, Sushi, sushi, sushi, salmon')"),"Sushi, salmon");
  assert.equal(run("photoDescription('Apple, apple, toast')"),"Apple, apple, toast");
  const ids=s=>Array.from(run("captionFoods("+JSON.stringify(s)+")"),x=>x.foodID);
  assert.deepEqual(ids("A beef tenderloin with broccoli"),["168731","170379"]);
  assert.deepEqual(ids("Rib-eye, served with broccoli"),["168731","170379"]);
  assert.deepEqual(ids("Beef noodles with noodles, beef and scallions"),["dish-beef-noodles"]);
  assert.deepEqual(ids("\u4e00\u7897\u725b\u8089\u9762\uff0c\u91cc\u9762\u6709\u725b\u8089\u548c\u9762\u6761"),["dish-beef-noodles"]);
  assert.deepEqual(ids("The main dish is a pepperoni pizza with chicken, onions and green beans"),["172096"]);
  assert.deepEqual(ids("Sushi rolls with avocado, rice and salmon"),["dish-sushi"]);
  assert.deepEqual(ids("Sushi with an orange roll and orange vegetables"),["dish-sushi"]);
  assert.deepEqual(ids("Sushi with pieces of orange and green"),["dish-sushi"]);
  assert.deepEqual(ids("Sushi and an orange"),["dish-sushi","169097"]);
  assert.deepEqual(ids("Steak garnished with tomatoes and possibly spring onions"),["168731"]);
  assert.deepEqual(ids("Pizza with a tomato sauce base"),["170373"]);
  assert.equal(run("uncertainMeat('Pizza topped with meat',captionFoods('pizza'))"),false);
  assert.equal(run("uncertainMeat('Meat with a side of peas',[])"),true);
  assert.equal(run("uncertainMeat('No meat',[])"),false);
  assert.equal(run("portionGrams(food('dish-sushi'),captionFoods('two sushi rolls')[0])"),384);
  assert.equal(run("portionGrams(food('dish-sushi'),captionFoods('two pieces of sushi')[0])"),64);
  assert.deepEqual(ids("sushi with a side of avocado"),["dish-sushi","171705"]);
  assert.deepEqual(ids("Sushi with 120 g avocado"),["dish-sushi","171705"]);
  assert.deepEqual(ids("pizza and 100 g chicken breast"),["170373","171477"]);
  assert.deepEqual(ids("No food is visible. Possibly a burger."),[]);
  assert.deepEqual(ids("A pizza without any pepperoni"),["170373"]);
  assert.deepEqual(ids("\u6ca1\u6709\u82f9\u679c\uff0c\u53ea\u6709\u9999\u8549"),["173944"]);
  assert.deepEqual(ids("A burger with a side of sliced tomatoes"),["170694","170457"]);
});
