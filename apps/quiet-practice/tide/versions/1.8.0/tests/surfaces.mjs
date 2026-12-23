// Standalone layout and interaction checks with a simulated SDK. See installed.mjs for Cove checks.
import {createRequire} from "node:module";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
const {chromium} = createRequire(import.meta.url)("playwright-core");
const db = new DatabaseSync(":memory:");
const browser = await chromium.launch({channel:"chrome",args:["--mute-audio","--disable-background-networking"]});
const errors = [];
const page = await browser.newPage({viewport:{width:1280,height:800},locale:"zh-CN"});
const shots = process.env.TIDE_SHOTS;
page.on("pageerror",error => errors.push(error.message));
page.setDefaultTimeout(5000);
await page.exposeFunction("sql", (mode,sql,args=[]) => mode === "query" ? db.prepare(sql).all(...args) : {changes:db.prepare(sql).run(...args).changes});
const sdk = `
  const context = {surface:"page",speechNarrationAvailable:true,speechRoles:[{model:"Model",voice:"Soft",languages:["en","zh"],id:"calm"}],speechAutoplay:true};
  let offset = 0;
  const now = performance.now.bind(performance);
  Object.defineProperty(performance,"now",{value:()=>now()+offset});
  window.advance = value => { offset += value * 1000; };
  const listeners = new Set();
  let audioEnd;
  function playback(state){context.speechPlayback=state;for(const listener of listeners) listener(context);}
  window.prompts = [];
  window.cove = {
    ready:Promise.resolve(),supports:m=>!["ui.requestExpand","ui.toast"].includes(m),
    ui:{getContext:()=>context,onContextChange:fn=>{listeners.add(fn);fn(context);return ()=>listeners.delete(fn);}},
    actions:{register(name,fn){window.recentAction=fn;}},
    chat:{addToDraft:async text=>{window.shared=text;return {ok:true};}},
    files:{save:async obj=>{window.exported=obj.text;return {downloaded:true};}},
    ai:{cancel:async()=>true,generateLocal:async prompt=>{
      prompts.push(prompt);
      if(prompt.includes("journal reflection"))return "A private moment.";
      return "Notice the weight of your hands.";
    }},
    speech:{read:async()=>{playback("preparing");playback("playing");audioEnd=setTimeout(()=>playback("idle"),1300);return {accepted:true};},
      stop:async()=>{clearTimeout(audioEnd);playback("idle");}},
    sql:{migrate:async steps=>{if(!(await sql("query","SELECT name FROM sqlite_master WHERE name='practice'")).length)
        for(const item of steps.flat())await sql("run",item.sql);},
      query:(statement,args)=>sql("query",statement,args), execute:(statement,args)=>sql("run",statement,args)},
  }; `;
await page.route("**/*",async route=>{
  const url = new URL(route.request().url());
  if(url.hostname !== "tide.test")return route.abort();
  const path=url.pathname.slice(1);
  if(path === "cove-sdk.js")return route.fulfill({body:sdk,contentType:"application/javascript"});
  const type = {js:"application/javascript",css:"text/css",html:"text/html",mp3:"audio/mpeg"}[path.split(".").pop()];
  if(!type)return route.abort();
  await route.fulfill({body:await readFile(new URL("../package/"+path,import.meta.url)),contentType:type});
});
const click = id => page.click(id);
const close = async()=>{await click("#close");await page.waitForTimeout(45);};
const shot = async name => {
  await page.waitForTimeout(345);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+" horizontal overflow");
  if(shots)await page.screenshot({path:join(shots,name+".png")});
};
const size = (width,height)=>page.setViewportSize({width,height});
try {
  await page.goto("http://tide.test/index.html");
  await page.waitForSelector("#start");
  await shot("home");
  assert.ok(await page.evaluate(()=>{const ids=[...document.querySelectorAll("[id]")].map(el=>el.id);return new Set(ids).size===ids.length;}));
  await click("[data-open=landscape]");
  await shot("scenes");
  await click("#timer");
  assert.ok(await page.locator("#remaining-time").evaluate(el=>el.hidden));
  await click("#timer");
  for(const key of ["aurora","ember","moon","mist","void","ocean"])await click("[data-key="+key+"]");
  await close();
  await click("#settings");
  await click("[data-for=language]");
  await page.getByText("English",{exact:true}).last().click();
  await close();
  await shot("home-en");
  await click("[data-open=rhythm]");
  await click("#quick-times [data-key='1']");
  await click("[data-key=even]");
  await shot("rhythm");
  await close();
  await click("[data-open=sounds]");
  await click("#cues");
  await page.locator("#rain").fill("27");
  await click("#preview-mix");
  await page.waitForTimeout(300);
  await click("#preview-mix");
  await shot("mix");
  await close();
  await click("[data-open=guidance]");
  await click("#ai");
  await click("#voice");
  await page.fill("#note","private test intention");
  await click("[data-key=clear]");
  await shot("guide");
  await close();
  await click("#start");
  await shot("practice");
  await page.waitForFunction(()=>window.prompts.length);
  assert.ok((await page.evaluate(()=>prompts[0])).includes("private test intention"));
  await page.waitForTimeout(4500);
  assert.ok(await page.locator("#app.quiet").count());
  await page.mouse.click(510,245);
  await click("#live-mute");
  await click("#toggle");
  await shot("paused");
  await click("#toggle");
  await page.evaluate(()=>advance(52));
  await page.waitForFunction(()=>document.getElementById("phase").textContent === "Rest");
  await page.evaluate(()=>advance(5));
  await click("#moods button:first-child");
  await shot("completed");
  await click("#done");
  await click("#journal");
  await click("#calendar button");
  await click("#reflect");
  await page.waitForSelector("#review:not(:empty)");
  await shot("calendar");
  await click("#export");
  await click("#log li > button");
  const result=await page.evaluate(async()=>JSON.stringify([window.exported,window.shared,await recentAction()]));
  assert.doesNotMatch(result,/mood|private test intention|calm|ocean/i);
  assert.ok(!JSON.stringify(db.prepare("SELECT * FROM settings").all()).includes("private test intention"));
  assert.doesNotMatch(await page.evaluate(()=>prompts.at(-1)),/private test intention/);
  await click("#log .entry-top button");
  await click("#log .choices button:last-child");
  await page.waitForTimeout(100);
  assert.equal(db.prepare("SELECT mood FROM practice").get().mood,null);
  await close();
  await page.reload();
  await page.waitForSelector("#start");
  assert.equal(await page.inputValue("#rain"),"27");
  assert.equal(await page.inputValue("#note"),"");
  await size(390,844);
  await click("#scenes [data-key=sleep]");
  await shot("phone");
  await click("#eyes");
  assert.equal(await page.locator("#mute").getAttribute("aria-pressed"),"true");
  await click("#mute");
  await click("#start");
  await shot("phone-playing");
  await click("#live-landscape");
  await shot("phone-scenes");
  await close();
  await click("#end");
  await size(320,568);
  await shot("narrow");
  await click("#journal");
  await shot("narrow-log");
  await close();
  await size(844,390);
  await shot("landscape");
  await size(480,320);
  await click("#start");
  await page.keyboard.down("Escape");
  await page.keyboard.down("Escape");
  await page.keyboard.up("Escape");
  assert.ok(await page.isVisible("#toggle"));
  await shot("short");
  await click("#end");
  await size(390,844);
  await page.evaluate(()=>{
    window.setTideConnection = (connected,phoneCanEdit) => {
      Object.assign(context,{phone:true,connected,phoneCanEdit});
      for (const listener of listeners) listener(context);
    };
    window.setTideConnection(true,false);
  });
  const before=db.prepare("SELECT count(*) AS n FROM practice").get().n;
  await click("#start");
  await page.evaluate(()=>advance(610));
  await page.waitForSelector("#complete-panel");
  assert.ok(await page.locator("#check-in").isHidden());
  assert.equal(db.prepare("SELECT count(*) AS n FROM practice").get().n,before);
  await click("#done");
  await page.evaluate(()=>setTideConnection(true,true));
  await click("#start");
  await page.evaluate(()=>{setTideConnection(false,true);advance(610);});
  await page.waitForSelector("#complete-panel");
  await page.evaluate(()=>setTideConnection(true,true));
  await click("#retry");
  await page.waitForSelector("#moods button");
  assert.equal(db.prepare("SELECT count(*) AS n FROM practice").get().n,before+1);
  await click("#done");
  await page.evaluate(()=>{
    const execute=cove.sql.execute;
    cove.sql.execute=async(sql,args)=>{
      if(!window.failOnce && sql.startsWith("INSERT INTO practice")) {
        window.failOnce=true; throw new Error("Save interrupted");
      }
      return execute(sql,args);
    };
  });
  await click("#start");
  await page.evaluate(()=>advance(610));
  await page.waitForSelector("#retry");
  await click("#done");
  await click("#retry-home");
  await page.waitForSelector("#moods button");
  assert.equal(db.prepare("SELECT count(*) AS n FROM practice").get().n,before+2);
  assert.deepEqual(errors,[]);
  console.log("Tide simulated SDK workflows passed.");
} finally {
  if(errors.length)console.error(errors);
  await browser.close();
  db.close();
}
