// Run with node tests/interview-notes-capture-browser.mjs. All data stays in memory.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";

const pkg = new URL("../apps/cove/interview-notes/versions/0.5.1/package/", import.meta.url);
const db = new DatabaseSync(":memory:");
const browser = await chromium.launch({channel:"chrome",args:["--disable-background-networking"]});
function fixture() {
  window.received = [];
  window.allowed = true;
  let context = { surface:"page" };
  window.cove = {
    ready: Promise.resolve(),
    ai: {generateLocal: async () => '{"ids":[0,999]}'},
    supports: method => context.surface === "page" || ["ai.generateLocal","ai.generate","ui.acceptBrowserSelection"].includes(method),
    actions: { register() {} },
    ui: {
      getContext: () => context,
      onContextChange(fn) { window.update = next => fn(context = next); fn(context); },
      confirm: async () => ({ confirmed: allowed }),
      openChromeSetup: async () => { window.setup = true; return { ok: true }; },
      acceptBrowserSelection: async id => received.push(id),
    },
    sql: {
      migrate: async steps => rpc({steps}), query: (sql,args) => rpc({sql,args}),
      execute: (sql,args) => rpc({sql,args,write:true}),
    },
  };
}
try {
  const page = await browser.newPage({viewport:{width:1220,height:850}});
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.exposeFunction("rpc", ({steps,sql,args=[],write}) => {
    if (steps) {
      for (const step of steps.flat()) db.exec(step.sql);
      return 1;
    }
    return write ? db.prepare(sql).run(...args) : db.prepare(sql).all(...args);
  });
  await page.route("**/*", route => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (file === "favicon.ico") return route.abort();
    const body = file === "cove-sdk.js" ? "(" + fixture.toString() + ")()" : readFileSync(new URL(file, pkg));
    const contentType = file.endsWith(".js") ? "text/javascript" : file.endsWith(".css") ? "text/css" : "text/html";
    return route.fulfill({body, contentType});
  });
  await page.goto("https://notes.test/index.html");
  const click = id => page.click("#" + id);
  const ready = () => page.waitForSelector("#save:enabled");
  const entries = () => db.prepare("SELECT body FROM entries").all().map(record => JSON.parse(record.body));
  const deliver = (id, text) => page.evaluate(({id,text}) => update({
    surface: "panel", browserSelection:{format:"cove.browser-selection/1", id, text, domain:"talks.test", url:"https://talks.test/episode?private=1"},
  }), {id,text});
  await ready();
  await click("web-guide");
  await click("ask-pair");
  assert.ok(await page.evaluate(() => setup));
  await click("web-guide");
  await click("ask-demo");
  assert.match(await page.innerText("#web-excerpt"), /Who will cover the weekend/);
  await click("web-new");
  await ready();
  assert.equal(await page.inputValue("#title"), "First light at Juniper");
  assert.deepEqual(await page.evaluate(() => received), []);
  assert.deepEqual(entries(), []);
  await click("new");
  await click("example");
  await click("save");
  await ready();
  const [previous] = entries();
  await click("new");
  await ready();
  const excerpt = "[02:35] Mira: We moved the <b>oven</b>.";
  await deliver("clip-a",excerpt);
  await deliver("clip-a",excerpt);
  assert.equal(await page.inputValue("#transcript"), "");
  assert.equal(await page.locator("#web-excerpt b").count(), 0);
  for (const width of [480,380,320]) {
    await page.setViewportSize({width,height:750});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await click("web-guide");
  await click("ask-demo");
  assert.equal(await page.innerText("#web-excerpt"), excerpt);
  await click("web-choose");
  await page.click(".entry");
  await ready();
  await click("web-append");
  await ready();
  assert.deepEqual(entries(), [previous]);
  await click("save");
  await ready();
  const [updated] = entries();
  assert.equal(updated.transcript, previous.transcript + "\n\n" + excerpt);
  assert.equal(updated.notes, previous.notes);
  assert.deepEqual(updated.actions, previous.actions);
  assert.deepEqual(updated.quotes, previous.quotes);
  assert.deepEqual(updated.sources,[{domain:"talks.test",url:"https://talks.test/episode"}]);
  await click("new");
  await click("library");
  await page.click(".entry");
  await ready();
  assert.ok(await page.isVisible("#web-sources"));
  await deliver("clip-b","[03:51] What next?");
  await page.fill("#title", "Unsaved rename");
  await page.evaluate(() => window.allowed = false);
  await click("web-new");
  await ready();
  assert.equal(await page.inputValue("#title"), "Unsaved rename");
  assert.ok(await page.isVisible("#web-incoming"));
  await page.evaluate(() => window.allowed = true);
  await click("web-new");
  await ready();
  assert.equal(await page.inputValue("#transcript"), "[03:51] What next?");
  assert.equal(await page.inputValue("#notes"), "");
  assert.deepEqual(await page.evaluate(() => received), ["clip-a","clip-b"]);
  assert.deepEqual(entries(), [updated]);
  await click("summarize");
  await ready();
  assert.ok(await page.isVisible("#draft-hint"));
  assert.match(await page.inputValue("#notes"), /What next/);
  await click("edit-notes");
  await page.fill("#notes", "My existing notes.");
  await click("summarize");
  await ready();
  assert.ok(await page.isHidden("#draft-hint"));
  assert.match(await page.textContent("#status"), /unchanged/);
  assert.equal(await page.inputValue("#notes"), "My existing notes.");
  assert.deepEqual(entries(), [updated]);
  assert.deepEqual(errors, []);
  console.log("Interview Notes capture checks passed.");
} finally {
  db.close();
  await browser.close();
}
