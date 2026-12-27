// Synthetic selections only. Exercise the actual panel document with disposable local SQL.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";
import { selectionType, practice } from "../apps/cove/product-image-studio/versions/0.5.3/package/web-facts.js";

const root = new URL("../apps/cove/product-image-studio/versions/0.5.3/package/", import.meta.url);
const db = new DatabaseSync(":memory:");
const browser = await chromium.launch({channel:"chrome",args:["--disable-background-networking"]});
try {
  const page = await browser.newPage({ viewport:{width:394,height:824} });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.exposeFunction("migrate", ([step]) => step.forEach(({sql}) => db.exec(sql)));
  await page.exposeFunction("query", (sql,args=[]) => db.prepare(sql).all(...args));
  await page.exposeFunction("execute", (sql,args=[]) => db.prepare(sql).run(...args));
  const selection = {format:selectionType,id:"pick-a",domain:"studio.example",url:"https://studio.example/clock",text:"Clock\n36 mm"};
  const sdk = `
    window.context = { surface:"panel", browserSelection: ${JSON.stringify(selection)} };
    const changes = [];
    window.approve = false;
    window.acks = [];
    window.publish = input => {
      context.browserSelection = undefined;
      context.browserTable = input;
      changes.forEach(handler => handler(context));
    };
    function accept(id) { acks.push(id);publish();return {ok:true}; }
    window.cove = {
      ready:Promise.resolve(), supports:name=>!name.startsWith("media."),
      ui:{getContext:()=>context, onContextChange:fn=>changes.push(fn), confirm:()=>({confirmed:approve}),
        acceptBrowserSelection:accept, acceptBrowserTable:accept},
      actions:{register(){}},sql:{query,execute,migrate},
      browser:{requestSession:async()=>({pick:async()=>(${JSON.stringify(practice)}),close:async()=>{window.closedPicker=true}})},
      images:{recognize:({prompt})=>({text:prompt.startsWith("What color")?"Blue":"Round dial"})},
      ai:{generateLocal:async prompt=>{window.promptUsed=prompt;return '{"listingTitle":"Desk clock","alt":"Desk clock","description":"Desk clock, 36 mm"}'}}
    };
  `;
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice(1);
    if (url.origin !== "https://studio.invalid" || !/^[a-z-]+\.(html|css|js|png)$/.test(file)) return route.abort();
    const contentType = {html:"text/html",css:"text/css",js:"application/javascript",png:"image/png"}[file.split(".")[1]];
    await route.fulfill({contentType,body:file==="cove-sdk.js"?sdk:await readFile(new URL(file,root))});
  });
  const click = async selector => {
    await page.locator(selector).click();
    await page.locator("#save:enabled").waitFor({state:"attached"});
  };
  const checkWidth = async width => {
    await page.setViewportSize({width,height:824});
    assert.equal(await page.evaluate(()=>document.body.scrollWidth),width);
  };
  await page.goto("https://studio.invalid/index.html");
  await page.locator("#web-apply:enabled").waitFor();
  assert.equal(await page.inputValue("#web-preview"),selection.text);
  assert.equal(await page.inputValue("#facts"),"");
  assert.deepEqual(await page.evaluate(()=>acks),["pick-a"]);
  assert.equal(db.prepare("SELECT count(*) AS count FROM entries").get().count,0);
  for (const width of [320,394,760,761,968,1071,1170,1280]) await checkWidth(width);
  await page.fill("#web-preview","Desk clock, 36 mm");
  await click("#web-apply");
  assert.deepEqual(await page.evaluate(()=>acks),["pick-a"]);
  assert.equal(await page.inputValue("#title"),"Clock");
  assert.equal(await page.inputValue("#facts"),"Desk clock, 36 mm");
  await click("#describe-image");
  await page.check("#use-notes");
  await click("#check-color");
  assert.equal(await page.inputValue("#observation"), "Round dial\nColor: Blue");
  assert.equal(await page.isChecked("#use-notes"),false);
  await click("#draft");
  assert.doesNotMatch(await page.evaluate(()=>promptUsed),/studio\.example|Round dial/);
  assert.equal(await page.inputValue("#listing-title"),"Desk clock");
  await click("#original-title");
  assert.equal(await page.inputValue("#listing-title"),"Clock");
  await click("#save");
  const {body,excerpt}=db.prepare("SELECT body,excerpt FROM entries").get();
  assert.deepEqual(JSON.parse(body).sources,[selection.url]);
  assert.doesNotMatch(excerpt,/studio\.example/);
  await click("#new");
  await click("#recent");
  await click(".entry");
  assert.equal(await page.locator("#web-references span").textContent(),selection.url);
  await page.evaluate(table=>publish(table),{...practice,id:"pick-b"});
  await page.locator("#web-append:enabled").waitFor();
  await checkWidth(320);
  await checkWidth(394);
  await page.locator("#web-choice .cv-choice").click();
  await page.getByRole("option").filter({hasText:"CDR-L"}).click();
  assert.match(await page.inputValue("#web-preview"),/200 ml/);
  await click("#web-apply");
  assert.equal(await page.inputValue("#facts"),"Desk clock, 36 mm");
  assert.deepEqual(await page.evaluate(()=>acks),["pick-a","pick-b"]);
  await click("#web-append");
  assert.match(await page.inputValue("#facts"),/^Desk clock, 36 mm\nSKU: CDR-L/);
  assert.equal(await page.inputValue("#title"),"Clock");
  assert.deepEqual(await page.evaluate(()=>acks),["pick-a","pick-b"]);
  await click("#web-pick");
  assert.equal(await page.evaluate(()=>closedPicker),true);
  await click("#web-dismiss");
  await click("#web-guide");
  await click("#ask-demo");
  assert.match(await page.inputValue("#web-preview"),/100 ml/);
  await click("#web-dismiss");
  assert.deepEqual(await page.evaluate(()=>acks),["pick-a","pick-b"]);
  await page.evaluate(()=>{
    window.approve=true;
    cove.ai.generateLocal=async () => 'Draft {"listingTitle":"CALA Cedar","alt":"Amber bottle","description":"CALA Cedar Bath Oil, 100 ml",}';
  });
  await page.fill("#title","CALA Cedar");
  await page.fill("#facts","CALA Cedar Bath Oil\n100 ml\nAmber glass bottle with a black cap.\nCedar and citrus scent.");
  await click("#draft");
  assert.equal(await page.inputValue("#listing-title"),"CALA Cedar Bath Oil");
  assert.equal(await page.inputValue("#title"),"CALA Cedar");
  await click("#original-title");
  assert.equal(await page.inputValue("#listing-title"),"CALA Cedar");
  await page.evaluate(()=>{ cove.ai.generateLocal=async () => '{"listingTitle":"Invented"'; });
  const copy = () => Promise.all(["#listing-title","#alt","#description"].map(key => page.inputValue(key)));
  const savedCopy = await copy();
  await click("#draft");
  assert.match(await page.innerText("#status"),/unchanged/);
  assert.deepEqual(await copy(),savedCopy);
  for (const key of ["#listing-title","#alt","#description"]) await page.fill(key,"");
  await click("#draft");
  assert.match(await page.innerText("#status"),/original details/);
  assert.equal(await page.inputValue("#alt"), "CALA Cedar");
  assert.doesNotMatch(await page.inputValue("#description"),/Invented/);
  await page.fill("#facts",'"'.repeat(3500));
  await page.fill("#observation","x".repeat(3550));
  await page.check("#use-notes");
  await click("#draft");
  assert.match(await page.innerText("#status"),/panel limit/);
  assert.equal(await page.inputValue("#listing-title"),"CALA Cedar");
  assert.equal(db.prepare("SELECT revision FROM entries").get().revision,1);
  assert.deepEqual(errors,[]);
  console.log("Product Image Studio panel checks passed.");
} finally {
  await browser.close();
  db.close();
}
