// Exercise reviewed inputs with a fixture SDK and disposable SQLite, without inference.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";

const browser = await chromium.launch({channel:"chrome",args:["--disable-background-networking"]});
const errors = [];
const sdk = `
const context = { surface:"panel" };
const listeners = [], deliveries = [];
window.deliver = input => {
  Object.assign(context,input);
  listeners.forEach(fn=>fn(context));
};
const ack = async id => {
  deliveries.push(id);
  deliver({browserSelection:null,browserTable:null});
  return {ok:true};
};
window.cove = {
  ready:Promise.resolve(),
  supports:name=>name !== "chat.addToDraft" && !name.startsWith("browser."),
  ui:{ getContext:()=>context, onContextChange:fn=>{listeners.push(fn);fn(context)}, acceptBrowserSelection:ack, acceptBrowserTable:ack, confirm:async()=>({confirmed:!!window.approve}) },
  actions:{ register:()=>{} },
  ai:{generateLocal:async()=>JSON.stringify({merchant:"West Books",amount:"8.00"})},
  sql:{migrate,query,execute,transaction,dataVersion:async()=>"one"}
};
document.documentElement.dataset.coveTheme="dark";
document.documentElement.style.cssText="--cove-bg:#121a18;--cove-surface:#202c28;--cove-border:#35483e;--cove-text:#eaf7f0;--cove-muted:#aac3b7";
`;

async function run(app, version, check) {
  const db = new DatabaseSync(":memory:");
  const dir = new URL("../apps/cove/" + app + "/versions/" + version + "/package/", import.meta.url);
  const page = await browser.newPage({viewport:{width:380,height:840}});
  page.setDefaultTimeout(4000);
  page.on("pageerror", error => errors.push(error.message));
  await page.exposeFunction("migrate", steps => {
    for (const step of steps) for (const {sql,params=[]} of step) db.prepare(sql).run(...params);
  });
  await page.exposeFunction("transaction", statements => {
    for (const {sql,params=[]} of statements) db.prepare(sql).run(...params);
  });
  await page.exposeFunction("query", (sql,params=[]) => db.prepare(sql).all(...params));
  await page.exposeFunction("execute", (sql,params=[]) => db.prepare(sql).run(...params));
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice(1);
    if (url.origin !== "https://intake.invalid" || !/^[a-z-]+\.(html|js|css|png|svg)$/.test(file)) return route.abort();
    const contentType = {js:"text/javascript",css:"text/css",html:"text/html",png:"image/png",svg:"image/svg+xml"}[file.split(".").at(-1)];
    const body = file === "cove-sdk.js" ? sdk : await readFile(new URL(file,dir));
    await route.fulfill({body,contentType});
  });
  try {
    await page.goto("https://intake.invalid/index.html");
    await check(page,db);
    for (const width of [320,480,1100]) {
      await page.setViewportSize({ width, height:840 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), app + " overflow at " + width);
    }
  } finally {
    await page.close();
    db.close();
  }
}

try {
  await run("receipt-ledger","0.6.0",async (page,db) => {
    const count = () => db.prepare("SELECT count(*) AS n FROM entries").get().n;
    const click = id => page.locator("#"+id).click();
    const ready = () => page.locator("#save:enabled").waitFor({state:"attached"});
    const fit = async () => {
      for (const width of [320,480,1100,380]) {
        await page.setViewportSize({width,height:840});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1), "Overflow at " + width);
      }
    };
    await ready();
    await page.fill("#merchant","Unsaved");
    await page.evaluate(()=>deliver({browserSelection:{
      format:"cove.browser-selection/1",id:"excerpt",domain:"orders.example",url:"https://orders.example/one",
      text:"West Books\n2026-10-04\nRefund amount USD 8.00",
    }}));
    assert.deepEqual(await page.evaluate(()=>deliveries),["excerpt"]);
    await fit();
    await click("web-guide");
    await click("ask-demo");
    await page.locator("#order-review").waitFor();
    assert.equal(await page.locator("#order-rows input[name=amount]").nth(1).inputValue(),"-12.80");
    assert.match(await page.innerText("#order-total"),/47\.60/);
    await fit();
    await click("order-save");
    assert.equal(await page.inputValue("#merchant"),"Unsaved");
    await click("web-review");
    await ready();
    assert.equal(await page.inputValue("#merchant"),"Unsaved");
    await page.evaluate(()=>{ window.approve = true; });
    await click("web-review");
    await page.evaluate(()=>{
      window.originalModel = cove.ai.generateLocal;
      window.modelCalls = 0;
      cove.ai.generateLocal = async () => { window.modelCalls++; return "Invalid JSON"; };
    });
    await page.fill("#source","x".repeat(8200));
    await click("extract");
    await ready();
    assert.match(await page.innerText("#status"),/Ask Cove panel/);
    assert.equal(await page.evaluate(()=>window.modelCalls),0);
    await page.fill("#source","West Books\n2026-10-04\nRefund amount USD 8.00");
    await click("extract");
    await ready();
    assert.equal(await page.inputValue("#merchant"),"");
    assert.equal(await page.inputValue("#amount"),"-8.00");
    assert.equal(await page.inputValue("#currency"),"USD");
    assert.equal(await page.inputValue("#date"),"2026-10-04");
    assert.match(await page.innerText("#status"),/incomplete form/);
    await page.fill("#merchant","Manual edit");
    await page.fill("#amount","-8.50");
    await click("extract");
    await ready();
    assert.equal(await page.inputValue("#merchant"),"Manual edit");
    assert.equal(await page.inputValue("#amount"),"-8.50");
    await page.evaluate(()=>{ cove.ai.generateLocal = window.originalModel; });
    await click("extract");
    await ready();
    assert.equal(await page.inputValue("#amount"),"-8.00");
    assert.equal(count(),0);
    await click("save");
    await ready();
    assert.equal(count(),1);
    assert.equal(await page.innerText("#page-name"),"https://orders.example/one");
    assert.equal(db.prepare("SELECT source_text FROM entries").get().source_text,null);
    await page.evaluate(()=>deliver({browserTable:{
      id:"table",format:"cove.browser-table/1",domain:"orders.example",
      headers:["Vendor","Date","Total","Currency","Type"],
      rows:[
        ["West Books","2026-10-04","8.00","USD","Refund"],
        ["East Rail","2026-10-06","40.00","USD","Paid"],
        ["East Rail","2026-10-07",null,"USD","Paid"],
      ],
    }}));
    await click("web-review");
    await page.locator("#order-review").waitFor();
    assert.equal(await page.locator("#order-rows input:checked").count(),2);
    await fit();
    await page.locator("#order-rows input[name=amount]").nth(1).fill("30.00");
    await page.evaluate(()=>{ window.approve = false; });
    await click("order-save");
    await ready();
    assert.equal(count(),1);
    await page.evaluate(()=>{ window.approve = true; });
    await click("order-save");
    await ready();
    assert.equal(count(),2);
    assert.equal(await page.inputValue("#sort"),"recent");
    assert.equal(JSON.parse(db.prepare("SELECT body FROM entries WHERE id = 'web-table-1'").get().body).amount,"30.00");
    assert.deepEqual(await page.evaluate(()=>deliveries),["excerpt","table"]);
  });
  assert.deepEqual(errors,[]);
  console.log("Receipt Ledger capture, practice, confirmation, duplicates and responsive UI passed.");
} finally { await browser.close(); }
