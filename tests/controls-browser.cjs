// Run against the current CLI. Launch files contain private, short-lived URLs.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawn } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require("playwright-core");
const { releases } = require("../catalog/browser-app-index.json");
const root = path.resolve(__dirname, "..");
const latest = new Map();
for (const {channel, manifest: m} of releases) {
  const id = m.publisher + "/" + m.app;
  if (channel !== "stable") continue;
  if (!latest.has(id) || m.version.localeCompare(latest.get(id).version, "en", { numeric: true }) > 0)
    latest.set(id, m);
}

async function exercise(tab, frame, app) {
  const open=async selector=>frame.locator(selector).first().click({timeout:3500});
  const picker=async (selector, choose=false)=>{
    const control=frame.locator(selector).first();
    await control.click({timeout:3500});
    const pop=frame.locator(".cv-popup");
    await pop.waitFor();
    const bounds=await pop.boundingBox();
    assert.ok(bounds.width>0 && bounds.x>=0 && bounds.x+bounds.width<=1101);
    if (process.env.CONTROL_SHOTS) await tab.screenshot({path:path.join(process.env.CONTROL_SHOTS,app+"-"+await control.getAttribute("data-kind")+".png")});
    if (choose) await pop.locator('[role=option]:not([aria-selected=true]):not([aria-disabled=true])').first().click();
    else await tab.keyboard.press('Escape');
    await pop.waitFor({state:'detached'});
  };
  switch(app) {
    case 'setbook': {
      await open('#tabs [data-to=plans]');
      await open('[data-action=pl-ai]');
      const before=await frame.locator('#pl-goal').inputValue();
      await picker('[data-for=pl-goal]',true);
      assert.notEqual(await frame.locator('#pl-goal').inputValue(),before);
      await open('#dismiss');
      await open('#tabs [data-to=nutrition]');
      await picker('[data-for=nut-day]');
      await open('[data-action=nut-add]');
      await open('[data-action=nut-pick]');
      await open('[data-action=nut-use]');
      await picker('[data-for=nut-time]');
      await picker('[data-for=nut-slot]',true);
      break;
    }
    case 'bay': await picker('[data-for=gapWidth]',true); break;
    case 'forma-id':
      await open('#export');
      await picker('[data-for=fileLimit]',true);
      break;
    case 'fluff-factory': await picker('[data-for=language]',true); break;
    case 'marquee':
      await open('#gallery [data-id]');
      await open('#log');
      await picker('[data-kind=date]');
      break;
    case 'split':
      await open('#details');
      await picker('[data-kind=date]');
      break;
    case 'ripple':
      await open('#more');
      await open('.palette-top button');
      await picker('[data-for=picker]');
      break;
  }
}

async function inlineChoices(browser, id, m) {
  const dir = path.join(root, "apps", id, "versions", m.version, "package");
  const page = await browser.newPage({viewport:{width:320,height:420}});
  const errors = [];
  page.on("pageerror", error => errors.push(error.name));
  page.setDefaultTimeout(3000);
  try {
    await page.route("**/*", route => {
      const url=new URL(route.request().url());
      if (url.origin!=="https://app.test") return route.abort();
      const file=path.basename(url.pathname);
      if (file==="cove-sdk.js") return route.fulfill({contentType:"text/javascript",body:`
        const items=[{label:"First",content:"One"},{label:"Second",content:"Two"}];
        window.cove={ready:Promise.resolve(), supports:()=>false,
          ui:{getContext:()=>({snapshot:{items}}),onContextChange:()=>{}}};
      `});
      return route.fulfill({path:path.join(dir,file)});
    });
    await page.goto("https://app.test/inline.html");
    const trigger = page.locator("button.cv-choice").first();
    await trigger.click();
    await page.getByRole("option",{name:"Second"}).click();
    assert.equal(await trigger.innerText(),"Second");
    assert.equal(await page.locator("select").first().isVisible(),false);
    assert.equal(await page.locator(m.app==="ripple" ? "h1" : "p").first().innerText(),
      m.app==="ripple" ? "Second" : "Two");
    assert.deepEqual(errors,[]);
  } finally {
    await page.close();
  }
}

async function checkApp(browser, id, m) {
  if (["ripple","wobble-club"].includes(m.app)) await inlineChoices(browser,id,m);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cove-controls-"));
  const launch = path.join(tmp, "launch.json");
  const pkg = path.join(root, "apps", id, "versions", m.version, "package");
  const styled = fs.existsSync(path.join(pkg, "cove-controls.css"));
  const proc = spawn(process.env.COVEAPP_DEV_CLI || "coveapp",
    ["dev", pkg, "--simulate", "--no-open", "--launch-file", launch, "--data-dir", path.join(tmp,"preview")],
    { env: {...process.env, COVE_DATA_DIR:tmp}, stdio:"ignore" });
  const tab = await browser.newPage({ viewport: {width:1100,height:800}, reducedMotion:"reduce" });
  const errors = [];
  tab.on("pageerror", e => errors.push(e.name));
  tab.setDefaultTimeout(4000);
  try {
    for (let i=0; i<100 && !fs.existsSync(launch) && proc.exitCode===null; i++) await delay(50);
    assert(fs.existsSync(launch), "No preview page");
    await tab.route("**/*", route => {
      const {hostname, protocol} = new URL(route.request().url());
      if (hostname==="127.0.0.1" || ["data:","blob:"].includes(protocol)) return route.continue();
      return route.abort();
    });
    await tab.goto(JSON.parse(fs.readFileSync(launch)).url);
    await tab.frameLocator("#app").locator("body").waitFor({state:"attached"});
    const frame = tab.frames().find(f=>f!==tab.mainFrame());
    await frame.waitForLoadState("load");
    await delay(260);
    const result = await frame.evaluate(() => {
      const controls = document.querySelectorAll('select,input,progress,summary');
      const raw = [];
      for (const el of controls) {
        const r = el.getBoundingClientRect(), s=getComputedStyle(el);
        if (r.width<=1 || r.height<=1 || s.visibility==="hidden" || s.opacity==="0" || s.clipPath!=="none") continue;
        if (el.matches("select,[type=color],[type=time],[type=date],[type=file],[list]") ||
          (el.matches("progress,[type=radio],[type=checkbox],[type=range],[type=number],[type=search]") && s.appearance!=="none") ||
          (el.matches("summary") && s.listStyleType!=="none" && s.display==="list-item"))
          raw.push(el.tagName+"." + (el.type||"")+"#"+el.id);
      }
      return {raw, loaded:!!document.querySelector('link[href="cove-controls.css"]')?.sheet, count:document.querySelectorAll(".cv-choice").length};
    });
    if (styled) assert(result.loaded, "Missing stylesheet");
    console.log(id, m.version, "choices", result.count, "unwrapped", result.raw.join(",") || "-", "errors", errors.join(",") || "-");
    assert.deepEqual(result.raw, []);
    assert.deepEqual(errors, []);
    const control = frame.locator('button.cv-choice[aria-haspopup]:visible:enabled').first();
    if (await control.count()) {
      await control.click({timeout:1400});
      await frame.locator(".cv-popup").waitFor();
      await tab.keyboard.press("Escape");
      await frame.locator(".cv-popup").waitFor({state:"detached"});
    }
    await exercise(tab,frame,m.app);
    assert.deepEqual(errors, []);
  } finally {
    await tab.close();
    proc.kill();
    fs.rmSync(tmp, {recursive:true, force:true});
  }
}

(async () => {
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome"});
  let failed=0, tested=0;
  try {
    for (const [id, m] of latest) {
      if (process.argv.length>2 && !process.argv.slice(2).includes(m.app)) continue;
      tested++;
      try { await checkApp(browser, id, m); }
      catch(e) {
        // Never include Playwright navigation URLs or launch contents in diagnostics.
        console.error("FAIL",id,e.name,e.message.split("\n")[0].replace(/https?:\S+/g,"[local]"));
        failed++;
      }
    }
    console.log("Stable app smoke tests", tested-failed, "of",tested);
    if (failed) process.exitCode=1;
  } finally { await browser.close(); }
})();
