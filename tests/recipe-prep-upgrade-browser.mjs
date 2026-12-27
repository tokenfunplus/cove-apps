// Browser smoke test with a simulated SDK, fixture text and ephemeral SQLite.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
const output = ".artifacts/upgrade";
mkdirSync(output, {recursive:true});
const root = new URL("../apps/cove/recipe-prep/versions/0.4.0/package/", import.meta.url);
const read = file => readFileSync(new URL(file, root), "utf8");
const startup = JSON.parse(read("cove-startup.json"));
const db = new DatabaseSync(":memory:");
const run = ({sql, params=[]}) => db.prepare(sql).run(...params);
const errors = [];
const host = `
const context = {surface:"page"}, actions = {}, calls = [];
let notify, confirmed = true, changeToken = 1;
window.cove = {
  ready:Promise.resolve(),
  supports:()=>true,
  actions:{register:(key,action)=>{actions[key]=action}},
  ui:{
    openChromeSetup:async()=>{calls.push("pair");return {ok:true}},
    onContextChange:fn=>{notify=fn;fn(context)}, getContext:()=>context,
    confirm:async()=>({confirmed}), reviewContext:()=>calls.push("review"),
    acceptBrowserSelection:id=>calls.push(id)
  },
  chat:{addToDraft:text=>calls.push(text)},
  speech:{
    speak:arg=>calls.push(arg),
    setAutoplay:({enabled})=>{context.speechAutoplay=enabled;notify(context)},
  },
  web:{readPage:({url})=>{calls.push(url);return url.endsWith("/cancel") ? null : {url,title:"Oats",text:"A recipe excerpt."}}},

  ai:{generateLocal:async prompt=>{
    calls.push(prompt);
    return JSON.stringify({title:"Pesto",servings:2,ingredients:[{name:"Garlic",quantity:1,unit:"clove"}],steps:["Crush."]});
  }},
  files:{save:input=>{calls.push(input);return {downloaded:true}}},
  sql:{
    dataVersion:async()=>changeToken,
    migrate:steps=>sqlRequest({steps}),
    execute:(sql,params)=>sqlRequest({sql,params,execute:true}),
    query:(sql,params)=>sqlRequest({sql,params})
  }
};`;
let version = 0;
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome",headless:true});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(2500);
  page.on("pageerror", error => errors.push(error.message));
  await page.exposeFunction("sqlRequest", ({steps, sql, params=[], execute}) => {
    if (steps) {
      assert.deepEqual(steps, startup.steps);
      while (version < steps.length) steps[version++].forEach(run);
      return version;
    }
    return execute ? run({sql,params}) : db.prepare(sql).all(...params);
  });
  let suggestedText;
  await page.route("https://prep.invalid/**", route => {
    const file = new URL(route.request().url()).pathname.slice(1);
    const contentType = {js:"text/javascript",html:"text/html",css:"text/css",svg:"image/svg+xml"}[file.split(".").pop()];
    route.fulfill({contentType:contentType+"; charset=utf-8", body:file==="cove-sdk.js" ?
      host+(suggestedText?'context.surface="panel";context.suggestedText='+JSON.stringify(suggestedText):"") : read(file)});
  });
  const idle = () => page.waitForSelector("#recipe-nav:enabled");
  const click = async id => { await page.locator("#"+id).click(); await idle(); };
  const text = id => page.locator("#"+id).innerText();
  async function width(w, theme="light") {
    await page.setViewportSize({width:w,height:850});
    await page.evaluate(theme=>document.documentElement.dataset.coveTheme=theme, theme);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.waitForTimeout(150);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), "overflow at "+w);
  }
  async function open() {
    await page.goto("https://prep.invalid/index.html");
    await page.waitForSelector("#sheet:visible");
    await idle();
  }
  const shot = name=>page.screenshot({path:output+"/"+name+".png",fullPage:name==="recipe"});
  await open();
  await width(1280);
  await shot("recipe");
  await click("web-guide");
  await click("ask-pair");
  assert.equal(await page.evaluate(()=>calls.pop()),"pair");
  await click("web-guide");
  await click("ask-demo");
  assert.match(await page.inputValue("#ingredients"),/180/);
  assert.equal(db.prepare("SELECT count(*) n FROM entries").get().n,0);
  await click("cancel");
  await width(320,"dark");
  await shot("recipe-panel");
  await click("more");
  assert.match(await text("scaled"), /270 g/);
  await click("cook");
  await click("next");
  assert.equal(await text("step-count"),"Step 2 of 4");
  await click("speak-step");
  assert.match(await page.evaluate(()=>calls.at(-1).text),/Boil/);
  await shot("recipe-cook");
  assert.match(await text("step-food"), /270 g/);
  await click("auto-read");
  assert.equal(await page.evaluate(()=>calls.at(-1).autoplay),true);
  await click("next");
  assert.match(await page.evaluate(()=>calls.at(-1).text),/skillet/);
  await click("auto-read");
  await width(1280);
  await shot("recipe-kitchen");
  await click("start-timer");
  const timers = page.locator("#timers .timer");
  await timers.first().getByText("Pause").click();
  assert.match(await timers.first().innerText(),/Resume/);
  await shot("recipe-timers");
  await width(320);
  await click("previous");
  await page.fill("#minutes","0");
  await page.fill("#seconds","01");
  await click("start-timer");
  assert.equal(await timers.count(),2);
  await page.waitForSelector(".timer[data-done=true]");
  assert.match(await text("timer-alert"),/step 2 finished/);
  await timers.last().getByText("Clear").click();
  await timers.first().getByText("Resume").click();
  await timers.first().getByText("Clear").click();
  assert.equal(await timers.count(),0);
  await page.evaluate(()=> { context.phone=true; context.phoneCanEdit=false; context.connected=false; notify(context); });
  await click("next");
  assert.equal(await text("step-count"),"Step 3 of 4");
  await click("close-cook");
  assert.equal(await page.isDisabled("#basket"),true);
  await page.evaluate(()=> { context.connected=true; notify(context); });
  assert.equal(await page.isDisabled("#basket"),true);
  await page.evaluate(()=> { context.phoneCanEdit=true; notify(context); });
  await click("basket");
  await page.getByRole("checkbox").first().click();
  await idle();
  assert.match(await text("checked"), /1 of 6/);
  await click("export-shopping");
  assert.match(await page.evaluate(()=>calls.at(-1).text),/\[x\]/);
  await open();
  await click("shop-nav");
  assert.match(await text("checked"), /1 of 6/);
  await click("recipe-nav");
  await click("fewer");
  await click("basket");
  assert.match(await text("checked"), /0 of 6/);
  await page.getByRole("checkbox").first().click();
  await idle();
  await width(480);
  await shot("recipe-shopping");
  db.exec("UPDATE shopping SET revision = revision + 1");
  await click("reset");
  assert.match(await text("status"), /another window/);
  assert.match(await text("checked"), /1 of 6/);
  const payload = JSON.parse(db.prepare("SELECT payload FROM shopping").get().payload);
  payload.checked=[];
  db.prepare("UPDATE shopping SET payload=?, revision=revision+1").run(JSON.stringify(payload));
  await page.evaluate(()=> { changeToken++; document.dispatchEvent(new Event("visibilitychange")); });
  await page.waitForFunction(()=>document.getElementById("checked").innerText.includes("0 of 6"));
  await click("new");
  await width(320);
  await page.fill("#url","file:///test");
  await click("read-page");
  assert.match(await text("status"),/public HTTP/);
  assert.equal(await page.evaluate(()=>calls.length),0);
  await page.fill("#url","https://recipe.invalid/recipe");
  await click("read-page");
  assert.equal(await page.inputValue("#source"),"A recipe excerpt.");
  assert.equal(await page.inputValue("#title"),"");
  await page.fill("#url","https://recipe.invalid/cancel");
  await click("read-page");
  assert.equal(await page.inputValue("#source"),"A recipe excerpt.");
  await page.fill("#title","Test recipe");
  await page.fill("#ingredients","Miso | 1/2 | tbsp\nTofu | 200 | g");
  await page.fill("#steps","Slice.\nStir.");
  await click("preview");
  await click("save-preview");
  await open();
  assert.equal(await text("name"),"Test recipe");
  assert.equal(await page.evaluate(async()=>(await actions["entries.recent"]()).items[0].label),"Test recipe");
  await click("more");
  await click("cook");
  await open();
  assert.equal(await page.inputValue("#target-servings"),"3");
  await click("cook");
  assert.equal(await text("step-count"),"Step 1 of 2");
  await click("next");
  await open();
  assert.equal(await text("start-label"),"Resume step 2");
  assert.equal(await page.inputValue("#target-servings"),"3");
  await click("cook");
  assert.equal(await text("instruction"),"Stir.");
  await click("next");
  assert.equal(await text("start-label"),"Start cooking");
  const day = async index => { await page.locator("#week-days button").nth(index).click(); await idle(); };
  await day(0);
  await click("plan-day");
  await day(1);
  await click("plan-day");
  assert.equal(await page.locator('#week-days [data-planned="true"]').count(),2);
  await click("future-week");
  assert.equal(await page.locator('#week-days [data-planned="true"]').count(),0);
  await click("past-week");
  await click("shop-week");
  assert.match(await text("shopping"),/600 g/);
  await click("recipe-nav");
  await click("shop-week");
  assert.match(await text("shopping"),/600 g/);
  await open();
  await day(0);
  assert.match(await text("day-meal"),/serves 3/);
  await click("clear-day");
  await day(1);
  db.exec("UPDATE meal_plan SET servings = 5, revision = revision + 1");
  await click("clear-day");
  assert.match(await text("status"), /changed elsewhere/);
  await day(1);
  assert.match(await text("day-meal"),/serves 5/);
  await click("open-meal");
  assert.equal(await page.inputValue("#target-servings"),"5");
  await click("edit");
  await page.fill("#steps","A new step.");
  await click("save");
  await open();
  assert.match(await text("cooking-steps"),/A new step/);
  await click("review");
  assert.equal(await page.evaluate(()=>calls.at(-1)), "review");
  suggestedText = {origin:"answer",text:"Mash one clove of garlic."};
  await open();
  assert.equal(await page.inputValue("#source"),suggestedText.text);
  assert.equal(await page.evaluate(()=>calls.length),0);
  await click("extract");
  assert.equal(await page.inputValue("#title"),"Pesto");
  await page.evaluate(()=>{
    confirmed=false;
    context.browserSelection={id:"fixture",domain:"recipes.test",url:"https://recipes.test/garlic",format:"cove.browser-selection/1",text:"Peel the garlic."};
    notify(context);
  });
  await click("receive");
  assert.equal(await page.inputValue("#source"),suggestedText.text);
  assert.deepEqual(await page.evaluate(()=>calls.slice(1)),["fixture"]);
  await page.evaluate(()=>confirmed=true);
  await click("receive");
  assert.equal(await page.inputValue("#source"),"Peel the garlic.");
  assert.equal(await page.evaluate(()=>calls.at(-1)),"fixture");
  await click("extract");
  await page.fill("#servings","2");
  await click("save");
  assert.match(await text("status"),/Recipe saved/);
  suggestedText = null;
  await open();
  assert.equal(await page.inputValue("#original-url"), "https://recipes.test/garlic");
  await click("edit");
  await click("forget-url");
  await click("save");
  assert.equal(await page.isVisible("#original"),false);
  assert.deepEqual(errors,[]);
  console.log("Recipe Prep browser checks passed.");
} finally {
  db.close();
  await browser.close();
}
