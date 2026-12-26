// Exercise reviewed inputs with a fixture SDK and disposable SQLite, without inference.
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";

const output = ".artifacts/upgrade";
await mkdir(output, {recursive:true});
const browser = await chromium.launch({channel:"chrome"});
const errors = [];
const sdk = `
const context = { surface:"panel", suggestedText:{origin:"answer",text:window.shared} };
const actions = {};
window.cove = {
  ready:Promise.resolve(),
  supports:name=>!name.startsWith("browser."),
  ui:{ getContext:()=>context, onContextChange:fn=>fn(context), confirm:async()=>({confirmed:false}) },
  actions:{ register:(name,action)=>{actions[name]=action} },
  images:{extractText:async()=>({text:"Plan\\nPrice\\nNorth\\n$13\\n$19\\nWest\\nSouth\\n$27"})},
  local:{table:async options=>options.readText && (window.scanResult ?? null)},
  ai:{generateLocal:async()=>JSON.stringify({merchant:"Cove Books",date:"2026-09-10",amount:"9.90",currency:"USD"})},
  sql:{migrate,query,execute,dataVersion:async()=>"one"}
};
document.documentElement.dataset.coveTheme="dark";
document.documentElement.style.cssText="--cove-bg:#121a18;--cove-surface:#202c28;--cove-border:#35483e;--cove-text:#eaf7f0;--cove-muted:#aac3b7";
`;

async function run(app, version, shared, check) {
  const db = new DatabaseSync(":memory:");
  const dir = new URL("../apps/cove/" + app + "/versions/" + version + "/package/", import.meta.url);
  const page = await browser.newPage({viewport:{width:380,height:840}});
  page.setDefaultTimeout(4000);
  page.on("pageerror", error => errors.push(error.name));
  await page.exposeFunction("migrate", steps => {
    for (const step of steps) for (const {sql,params=[]} of step) db.prepare(sql).run(...params);
  });
  await page.exposeFunction("query", (sql,params=[]) => db.prepare(sql).all(...params));
  await page.exposeFunction("execute", (sql,params=[]) => db.prepare(sql).run(...params));
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice(1);
    if (url.origin !== "https://intake.invalid" || !/^[a-z-]+\.(html|js|css|png|svg)$/.test(file)) return route.abort();
    const contentType = {js:"text/javascript",css:"text/css",html:"text/html",png:"image/png",svg:"image/svg+xml"}[file.split(".").at(-1)];
    const body = file === "cove-sdk.js" ? "window.shared=" + JSON.stringify(shared) + ";" + sdk : await readFile(new URL(file,dir));
    await route.fulfill({body,contentType});
  });
  try {
    await page.goto("https://intake.invalid/index.html");
    await check(page,db);
    await page.waitForTimeout(300);
    await page.screenshot({path:output + "/" + app + "-panel.png", fullPage:true});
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
  await run("rowfold","0.11.0","Answer\n\nOffer | Cost\n---|---\nBlue | $43",async (page,db) => {
    await page.locator("#incoming td").first().waitFor();
    assert.equal(await page.innerText("#summary"),"1 row · Chat");
    assert.equal(db.prepare("SELECT count(*) AS n FROM collections").get().n, 0);
    await page.click("#scan");
    await page.click("#scan-structured");
    assert.equal(await page.locator("#incoming td").first().innerText(),"Blue");
    await page.click("#import");
    await page.evaluate(() => {
      window.scanResult = {cells:[["Plan","Monthly cost"],["North","$13"],["West","$19"],["South",""]]
        .flatMap((items,row) => items.map((text,column)=>({row,column,text,rowSpan:1,columnSpan:1})))};
    });
    await page.click("#starter-scan");
    await page.click("#scan-structured");
    assert.equal(await page.locator("#incoming th").first().innerText(),"Plan");
    assert.equal(await page.locator("#incoming td").last().innerText(),"Unknown");
    await page.uncheck("#use-header");
    assert.equal(await page.locator("#incoming td").first().innerText(),"Plan");
    await page.check("#use-header");
    assert.equal(await page.locator("#incoming tbody tr").count(),3);
    await page.click("#scan");
    await page.click("#scan-text");
    await page.click("#ocr-config .cv-choice"); await page.getByRole("option",{name:"2",exact:true}).click();
    await page.click("#align-scan");
    assert.equal(await page.locator("#incoming tbody tr").nth(1).locator("td").first().innerText(),"West");
    await page.click("#align-scan");
    assert.equal(await page.locator("#incoming tbody tr").nth(1).locator("td").first().innerText(),"$19");
    await page.click("#ocr-details summary");
    await page.fill("#ocr-lines","Plan\nPrice\nTest");
    await page.click("#ocr-update");
    assert.match(await page.innerText("#ocr-error"), /incomplete/);
    assert.equal(await page.isVisible("#create"),false);
    await page.fill("#ocr-lines","Plan\nPrice\nTest\n$12");
    await page.click("#ocr-update");
    assert.equal(await page.locator("#incoming td").last().innerText(),"$12");
  });
  await run("receipt-ledger","0.5.0","Cove Books 2026-09-10 USD 9.90",async (page,db) => {
    await page.locator("#extract:enabled").waitFor();
    assert.equal(await page.inputValue("#source"),"Cove Books 2026-09-10 USD 9.90");
    assert.equal(await page.inputValue("#merchant"),"");
    await page.click("#extract");
    assert.equal(await page.inputValue("#merchant"),"Cove Books");
    assert.equal(db.prepare("SELECT count(*) AS n FROM entries").get().n,0);
    await page.click("#save");
    await page.click("#show-list");
    await page.click("#by-count");
    await page.locator("#ring b").filter({hasText:"1"}).waitFor();
    assert.match(await page.innerText("#legend"), /Uncategorized/);
    await page.click("#show-entry");
    const item = {merchant:"Cove Books",date:"2026-09-10",amount:"9.90",currency:"USD"};
    await page.locator("#save:enabled").waitFor();
    assert.match(await page.evaluate(async data => (await actions["receipt.add"](data)).text, item), /already saved/);
    assert.equal(db.prepare("SELECT count(*) AS n FROM entries").get().n,1);
    await page.fill("#notes","This is an unsaved note.");
    await page.click("#new");
    assert.equal(await page.inputValue("#notes"),"This is an unsaved note.");
    await page.click("#show-list");
  });
  assert.deepEqual(errors,[]);
  console.log("Reviewed intake and narrow layout checks passed.");
} finally {
  await browser.close();
}
