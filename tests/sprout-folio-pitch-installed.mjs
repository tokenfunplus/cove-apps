// Install an archive in an isolated Cove service, share a reviewed selection and reopen it.
// COVE_LOCAL_SERVICE=... node tests/sprout-folio-pitch-installed.mjs path/to/app.coveapp
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { chromium } from "playwright-core";

// Optionally pass the previous .coveapp to test in-place upgrades.
// NO_GRANTS=1 checks local workflows with all grants declined.
const [archive, prior] = process.argv.slice(2);
const service = process.env.COVE_LOCAL_SERVICE || "/Applications/Cove.app/Contents/Resources/cove-local-service";
const shots = process.env.COVE_SHOTS;
const denied = process.env.NO_GRANTS === "1";
const home = await mkdtemp(join(tmpdir(), "three-cove-apps-"));
const requests = [], errors = [];
let csrf, info, page, browser, child, url, session, slug, model, replies, workspace;
const step = label => console.log((slug || "Cove") + " / " + label);
const fixture = createServer(async (req, res) => {
  if (req.method === "GET") {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({data:[{id:model}]}));
    return;
  }
  let body = "";
  for await (const chunk of req) body += chunk;
  requests.push(JSON.parse(body));
  const content = replies[body.includes(replies[2]) ? 3 : 1];
  res.writeHead(200, {"Content-Type":"text/event-stream"});
  res.end("data: " + JSON.stringify({choices:[{delta:{content}}]}) + "\n\ndata: [DONE]\n\n");
});
async function api(path, method = "GET", data) {
  const form = data instanceof FormData;
  const headers = {Origin:url,"X-Cove-Session-Token":session};
  if(csrf) headers["X-Cove-CSRF-Token"]=csrf;
  if (!form) headers["Content-Type"] = "application/json";
  const res = await fetch(url + "/api/" + path, {
    redirect:"error", method, headers, body:form ? data : JSON.stringify(data),
  });
  assert.ok(res.ok, path + " failed with status " + res.status);
  if(res.status!==204) return res.json();
}
async function install(source, target = "") {
  const form = new FormData();
  form.set("archive", new Blob([await readFile(source)]), "example.coveapp");
  const preview = await api("browser-apps/import","POST",form);
  info = preview.manifest;
  slug = info.app;
  const grants = denied ? [] : info.capabilities;
  const app = await api("browser-apps/install","POST",{preview:preview.id,target,name:info.name,grants});
  assert.deepEqual(app.grants?.slice().sort() || [], grants.slice().sort());
  if (target) assert.equal(app.id,target);
  step("installed " + info.version + (target ? " over previous copy" : "") + (denied ? " without access" : ""));
  return app.id;
}
async function open(path) {
  page = await browser.newPage({viewport:path.startsWith("/apps/")?{width:1456,height:846}:{width:1440,height:810}, locale:"en-US", deviceScaleFactor:shots ? 3 : 1, colorScheme:"light"});
  page.setDefaultTimeout(12500);
  page.on("pageerror", err => errors.push(err.name));
  await page.route("**/*", r => r.request().url().startsWith(url + "/") ? r.continue() : r.abort());
  if (slug === "pitch") await page.addInitScript(() => {
    window.tones = [];
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function(...args) {
      window.tones.push(this.frequency.value);
      return start.apply(this,args);
    };
  });
  await page.goto(url + path + "#cove-session=" + encodeURIComponent(session));
}
async function view(surface, ready) {
  const parent = {page:".browser-app-frame",panel:".app-side-panel .browser-app-frame",inline:".browser-app-frame-inline"}[surface];
  const outer = page.locator(parent + ">iframe").first();
  const nested = outer.contentFrame().locator("iframe").first();
  const frame = await (await nested.elementHandle()).contentFrame();
  await frame.waitForFunction(s => window.cove?.ui.getContext().surface === s, surface);
  await frame.locator(ready || "#language").first().waitFor({state:"attached"});
  await page.waitForTimeout(250);
  await fit(frame);
  return frame;
}
async function fit(frame) {
  const [w,h,total] = await frame.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]);
  assert.ok(total <= w+1, "Content is wider than the frame at "+w+" x "+h+" ("+total+")");
  return w;
}
async function theme(frame, colorScheme) {
  await page.emulateMedia({colorScheme});
  await frame.locator("html[data-cove-theme="+colorScheme+"]").waitFor();
  await fit(frame);
}
async function photograph(name, frame) {
  if (!shots) return;
  await mkdir(shots,{recursive:true});
  await frame.evaluate(async () => {await document.fonts.ready; await Promise.all(Array.from(document.images, i=>i.decode().catch(()=>{})))});
  await page.waitForTimeout(430);
  const target = name.startsWith("page-") ? page.locator(".browser-app-frame>iframe").first() : page;
  const opts = {path:join(shots,name+".png"),scale:"device"};
  if(name==="card") {
    const b=await page.locator(".browser-app-frame-inline>iframe").first().boundingBox();
    opts.clip={x:Math.round(b.x+b.width/2-512),y:Math.round(b.y+b.height-({sprout:494,folio:542,pitch:526}[slug])),width:1024,height:576};
  }
  await target.screenshot(opts);
  step("captured " + name);
}
async function toggle(frame) {
  const lang = () => frame.evaluate(()=>document.documentElement.lang);
  assert.match(await lang(),/^en/);
  await frame.click("#language");
  await frame.waitForFunction(()=>document.documentElement.lang.startsWith("zh"));
  await fit(frame);
  await theme(frame,"dark");
  await frame.click("#language");
  await frame.waitForFunction(()=>document.documentElement.lang.startsWith("en"));
  await fit(frame);
  await theme(frame,"light");
}
async function note(f,s) {
  const before = await f.evaluate(()=>tones.length);
  await f.click(s);
  await f.waitForFunction(n=>tones.length>n,before);
  return Math.round(69+12*Math.log2(await f.evaluate(n=>tones[n],before)/440));
}
async function round(f, misses, record = false) {
  for (let i=1;i<=10;i++) {
    const answer = await note(f,"#primary");
    assert.ok([60,62,64,65,67,69,71,72].includes(answer));
    if (i===1) assert.equal(await note(f,"#replay"),answer);
    const key = misses.includes(i) ? (answer===60 ? 62 : 60) : answer;
    assert.equal(await note(f,"#keys button[data-midi='"+key+"']"),key);
    await f.waitForSelector("#keys [data-midi='"+answer+"'].yes");
    if (record && i===6) {await theme(f,"dark"); await photograph("page-practice",f);}
  }
  await f.click("#primary");
  await f.waitForFunction(n => document.querySelector("#status").textContent.replaceAll(" ","").includes(n+"/10"),10-misses.length);
  await f.waitForSelector("#share",{state:"attached"});
}
const plants = ["Monstera","Prickly pear","Fiddle-leaf fig","Snake plant","Peace lily","Pilea"];
async function plant(f,i) {
  await f.click(i===0 ? ".starter[data-start='0']" : "#add");
  if (i) await f.click("[data-kind='"+i+"']");
  await f.fill("#name",plants[i]);
  if (!i) {
    await f.fill("#interval","0");
    await f.click("#save");
    await f.waitForSelector("#error:not(:empty)");
    assert.equal(await f.inputValue("#name"),plants[i]);
  }
  await f.fill("#interval",String([6,14,8,12,5,7][i]));
  await f.click("#save");
  await f.locator(".plant").filter({hasText:plants[i]}).first().waitFor();
}
const documentText = "# Tide notes\n\n## Dawn\n\nStart at the harbor.\n\n## Dusk\n\nThe boats turned towards the lighthouse.\n\n~~~\n# Not a heading\n~~~";
const excerpt = "The lighthouse came on before the sun had set. A single white line crossed the water, disappeared, then returned. For the first time all afternoon, I could tell how far the boats had drifted.";
async function full(f) {
  step("first use, language, themes and recovery");
  for (let i=0;i<3;i++) {
    const [w,h]=await f.evaluate(()=>[innerWidth,innerHeight]);
    if (Math.abs(w-1408)<=2 && Math.abs(h-792)<=1) break;
    const viewport=page.viewportSize();
    await page.setViewportSize({width:viewport.width+1408-w,height:viewport.height+792-h});
    await page.waitForTimeout(180);
  }
  step("page "+(await fit(f)));
  await photograph("page-start",f);
  await toggle(f);
  if (slug==="sprout") {
    for (let i=0;i<6;i++) await plant(f,i);
    for (const i of [0,2,4]) {
      const card = f.locator(".plant").filter({hasText:plants[i]}).first();
      await page.waitForTimeout(220);
      await card.locator(".water").click();
      await card.locator(".undo").waitFor();
    }
    await f.locator("#flash:empty").waitFor({state:"attached"});
    await photograph("page-garden",f);
    for (const offset of [6,12,18]) {
      await f.locator(".plant").filter({hasText:plants[0]}).first().locator(".backfill").click();
      const d = new Date();
      d.setDate(d.getDate()-offset);
      await f.fill("#backfill-date",[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"));
      await f.click("#backfill-save");
      await f.waitForSelector("#backfill",{state:"hidden"});
    }
    await f.click("#journal");
    await f.locator(".row").nth(2).waitFor();
    await theme(f,"dark");
    await photograph("page-journal",f);
    await f.locator(".row .undo").first().click();
    await f.waitForFunction(()=>document.querySelectorAll(".row").length===5);
  }
  if (slug==="pitch") {
    assert.equal(await note(f,"#reference"),69);
    await round(f,[2,6,9],true);
    await theme(f,"light");
    await photograph("page-score",f);
    assert.equal(await f.locator("#pairs [data-question]").count(),3);
    await note(f,"#pairs [data-question='2'] [data-part='choice']");
    await note(f,"#pairs [data-question='2'] [data-part='target']");
  }
  if (slug==="folio") {
    const dialog=page.getByRole("dialog");
    const cancel=()=>dialog.getByRole("button",{name:"Cancel",exact:true}).click();
    await f.click("#find");
    await f.fill("#query","lighthouse");
    await f.waitForFunction(()=>document.querySelector("#findCount").innerText==="1 / 4");
    await f.press("#query","Shift+Enter");
    await f.waitForFunction(()=>document.querySelector("#findCount").innerText==="4 / 4");
    await f.press("#query","Enter");
    await f.press("#query","Enter");
    await theme(f,"dark");
    await photograph("page-find",f);
    await f.press("#query","Escape");
    if (!denied) {
      await f.click("#open"); await cancel();
      await f.click("#open");
      await dialog.locator("input[type=file]").setInputFiles({name:"tides.md",mimeType:"text/markdown",buffer:Buffer.from(documentText)});
      await f.locator("#article h1").filter({hasText:"Tide notes"}).waitFor();
      await f.click("#export"); await cancel();
      await f.click("#export");
      const [file]=await Promise.all([page.waitForEvent("download"),dialog.getByRole("button",{name:"Download file",exact:true}).click()]);
      assert.equal(await readFile(await file.path(),"utf8"),"Tide notes\n  Dawn\n  Dusk\n");
    }
    await f.click("#paste");
    await f.fill("#source",documentText+"\n\n"+("Harbor ".repeat(40)+"\n\n").repeat(150)+"## "+"Heading".repeat(70)+"\n\nend");
    await f.click("#read");
    await f.evaluate(()=>scrollTo(0,document.body.scrollHeight));
    await fit(f);
    if (denied) {
      for(const s of ["#open","#export"]) {
        if(await f.isVisible(s)&&await f.isEnabled(s)) await f.click(s);
        assert.ok(await dialog.isHidden());
        assert.equal(await f.innerText("#article h1"),"Tide notes");
      }
    }
  }
  await fit(f);
}

const examples = {
  sprout:["Garden notes","How can I keep a watering journal without making it a chore?","Give each pot a name and record the day you actually water it.\n\nWhen a plant comes due, check the soil first. If it still feels damp, wait and check again.","Can you read this watering record?","This is the schedule you shared for your Monstera. Open the saved card to see the dates as they were when you sent them."],
  folio:["Reading notes","What should I look for when reading a coastal essay?","Pick one detail that changes over time. Notice the way the writer marks the change.\n\nTry finding every mention of the lighthouse. Read the sentence just before each one.","How does the writer suggest distance here?","The beam gives the narrator a point of reference. Its return measures time, while the drifting boats reveal distance."],
  pitch:["Practice notes","How can I get better at identifying notes?","Start with a familiar reference like A4. Listen to the next note and decide whether it sits above or below it.\n\nAfter ten questions, play each missed pair slowly. Sing the second note before replaying it.","What should I practice after this round?","Replay the three missed pairs. For each one, sing your choice, then listen to the target. Try those notes again before starting another round."],
};
async function chat() {
  step("Chat panel at 320 and 480 pixels");
  await open("/");
  const start=page.getByText("Start a new conversation",{exact:true});
  if(await start.isVisible({timeout:700}) || await start.waitFor({timeout:1300}).then(()=>true,()=>false)) await start.click();
  const composer=page.locator("#generation-input");
  const review=page.getByRole("dialog");
  const ask=async text=>{
    await composer.fill(text);
    await page.click('button[aria-label="Send message"]');
    await page.getByText((text===replies[0]?replies[1]:replies[3]).split(".")[0],{exact:false}).first().waitFor();
    await page.waitForSelector('button[aria-label="Stop generation"]',{state:"detached"});
  };
  await ask(replies[0]);
  async function mention() {
    await composer.fill("@"+info.name);
    await page.locator('[role=listbox][aria-label="Installed apps"] [role=option]').first().click();
    await review.waitFor();
  }
  await mention();
  await review.getByRole("button",{name:"Close",exact:true}).click();
  const f=await view("panel");
  const divider=page.locator(".app-panel-resize");
  async function resize(width) {
    const r=await divider.boundingBox();
    await page.mouse.move(r.x+3,r.y+50);
    await page.mouse.down();
    const edge=await divider.evaluate(el=>el.parentElement.getBoundingClientRect().right);
    await page.mouse.move(edge-width,r.y+50,{steps:6});
    await page.mouse.up();
    await page.waitForTimeout(220);
    if(width===320) for(let i=0;i<14 && await divider.getAttribute("aria-valuenow")!=="320";i++) await divider.press("ArrowRight");
    await page.waitForTimeout(150);
    const actual=await fit(f);
    step("width "+width+" => "+actual);
    assert.ok(Math.abs(actual-width)<7);
  }
  await resize(320);
  await toggle(f);
  await resize(480);
  await resize(320);
  const modern=await f.evaluate(()=>cove.supports("ui.reviewContext"));
  await theme(f,"dark");
  if (slug==="sprout") {
    const card=f.locator(".plant").filter({hasText:"Prickly pear"}).first();
    await card.locator(".water").click();
    await card.locator(".undo").click();
    await card.locator(".water").waitFor();
    await f.evaluate(()=>scrollTo(0,0));
    await f.locator("#flash:empty").waitFor({state:"attached"});
    await photograph("panel",f);
    if (modern) {
      await f.locator(".plant").filter({hasText:"Monstera"}).first().locator(".history").click();
      await f.click("#share");
      await f.click("#review");
    }
  } else if (slug==="folio") {
    await f.click("#find");
    await f.fill("#query","lighthouse");
    await f.press("#query","Enter");
    await fit(f);
    await photograph("panel",f);
    await f.click("#closeFind");
    await f.click("#paste");
    await f.fill("#source","# Sea light\n\n"+excerpt+"\n\nPRIVATE_OTHER_PARAGRAPH");
    await f.click("#read");
    await f.click("#share");
    await f.fill("#excerpt",excerpt);
    await f.click("#review");
  } else {
    await round(f,[2,6,9]);
    await photograph("panel",f);
    if (modern) {
      await f.click("#share");
    }
  }
  await fit(f);
  if (!modern) await mention();
  step("review and attach one record");
  await review.getByText("Load records for review",{exact:true}).click();
  const options=review.locator("label");
  const selected=slug==="sprout"?options.filter({hasText:"Monstera"}):options;
  await selected.locator("[role=checkbox]").first().click();
  await review.getByText("Attach 1 selected record",{exact:true}).click();
  await review.waitFor({state:"hidden"});
  await page.getByText(/1 selected record/i).first().waitFor({state:"visible"});
  await ask(replies[2]);
  const interactive=page.getByText("Open interactive view",{exact:true}).first();
  await interactive.waitFor();
  const close=page.locator('[aria-label="Close app panel"]');
  if(await close.isVisible()) await close.click();
  await page.emulateMedia({colorScheme:"light"});
  await page.setViewportSize({width:1440,height:1290});
  await interactive.click();
  const selector={sprout:"#card-name",pitch:"#card-score",folio:"#passage"}[slug];
  const card=await view("inline",selector);
  const saved=await card.evaluate(()=>cove.ui.getContext());
  assert.ok(saved.readOnly);
  const {items}=saved.snapshot;
  assert.equal(items.length,1);
  const content=items[0].content;
  const contains=(value,part)=>typeof value==="string"?value.includes(part):!!value&&typeof value==="object"&&Object.values(value).some(v=>contains(v,part));
  const fragments = content.split("\n").filter(s=>s.trim().length>0);
  assert.ok(requests.some(payload=>contains(payload,replies[2]) && fragments.every(s=>contains(payload,s)||contains(payload,JSON.stringify(s).slice(1,-1)))));
  if(slug==="sprout") {
    assert.equal(await card.innerText("#card-name"),"Monstera");
    assert.ok(!contains(requests,"Prickly pear"));
    await card.locator("#card-history time").first().waitFor();
  }
  if(slug==="folio") {
    assert.ok(!contains(requests,"PRIVATE_OTHER_PARAGRAPH"));
    assert.ok(content.includes(excerpt));
    await card.click("#cardType");
  }
  if(slug==="pitch") {
    assert.match(await card.innerText("#card-score"),/7\s*\/\s*10/);
    await note(card,"#pairs [data-part]");
  }
  await page.locator(".browser-app-frame-inline>iframe").first().scrollIntoViewIfNeeded();
  await photograph("card",card);
  await theme(card,"dark");
  if(slug==="sprout"&&await card.isVisible("#live")) {
    await card.click("#live");
    await view("panel");
    await close.click();
  }
  await fit(card);
  step("change workspace and reload historical selection");
  const conversation=page;
  await open("/apps/"+workspace);
  const live=await view("page");
  if(slug==="sprout") {
    await live.locator(".plant").filter({hasText:"Monstera"}).first().locator(".edit").click();
    await live.fill("#name","Window seat");
    await live.click("#save");
    await live.getByText("Window seat",{exact:true}).first().waitFor();
  } else if(slug==="folio") {
    assert.ok(!(await live.innerText("body")).includes("PRIVATE_OTHER_PARAGRAPH"));
    await live.click("#paste");
    await live.fill("#source","A different text");
    await live.click("#read");
  } else {
    await round(live,[]);
  }
  await page.close();
  page=conversation;
  await page.reload();
  await interactive.click();
  const reopened=await view("inline",selector);
  assert.deepEqual(await reopened.evaluate(()=>cove.ui.getContext().snapshot),saved.snapshot);
  assert.equal(await reopened.evaluate(()=>cove.ui.getContext().readOnly),true);
  step("original selection restored");
}
async function run(){
  child=spawn(service,["--port",String(19100+Math.floor(Math.random()*500)),"--data-dir",home,"--control-token",randomUUID(),"--insecure-file-secret-store"],{
    env:{...process.env,COVE_DATA_DIR:home,COVE_INSECURE_FILE_SECRET_STORE:"1"},stdio:["ignore","pipe","ignore"]
  });
  const lines=createInterface({input:child.stdout});
  const [line]=await once(lines,"line",{signal:AbortSignal.timeout(15000)});
  const launch=JSON.parse(line);
  url=launch.url;
  assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/);
  const response=await fetch(url+"/launch?token="+encodeURIComponent(launch.launch_token),{redirect:"manual"});
  session=new URLSearchParams(response.headers.get("location").split("#")[1]).get("cove-session");
  assert.ok(session);
  csrf=(await api("session")).csrf_token;
  assert.equal((await api("browser-apps")).apps.length,0);
  browser=await chromium.launch({channel:"chrome",args:["--force-device-scale-factor="+(shots?3:1),"--disable-background-networking","--mute-audio"]});
  if(prior){
    workspace=await install(prior);
    if(slug==="sprout"){
      await open("/apps/"+workspace);
      const old=await view("page","#add");
      await old.click("#add");
      await old.fill("#name","Before update");
      await old.click("#save");
      await old.waitForSelector(".plant");
      await page.close();
    }
  }
  workspace=await install(archive,workspace);
  [model,...replies]=examples[slug];
  fixture.listen(0,"127.0.0.1");
  await once(fixture,"listening");
  const provider=await api("models","POST",{kind:"openai_compatible",name:"Local fixture",auth_method:"bearer",endpoint:"http://127.0.0.1:"+fixture.address().port,secret:randomUUID()});
  await api("settings","PATCH",{...(await api("settings")),active_model_set:[{provider_id:provider.id,model_id:model}]});
  await open("/apps/"+workspace);
  const f=await view("page");
  if (prior && slug==="sprout") {
    await f.getByText("Before update",{exact:true}).first().waitFor();
    await toggle(f);
  } else {
    await full(f);
    await page.reload();
    const again=await view("page");
    if(slug==="sprout") assert.equal(await again.locator(".plant").count(),6);
    if(slug==="folio") assert.ok(!(await again.innerText("body")).includes("Tide notes"));
  }
  await page.close();
  if(!denied&&!prior) await chat();
  assert.deepEqual(errors,[]);
  step("PASS");
}
try {await run();}
catch(e){
  console.error("Installed app check failed", slug, e.name, e.stack.split("\n").filter(line => line.includes("sprout-folio-pitch-installed.mjs:")).slice(0,3), errors);
  process.exitCode=1;
} finally {
  await browser?.close();
  if(child?.pid&&child.exitCode===null&&child.signalCode===null) {
    const exit=once(child,"exit");
    child.kill("SIGTERM");
    const timeout = setTimeout(() => child.kill("SIGKILL"), 8000);
    await exit;
    clearTimeout(timeout);
  }
  fixture.close();
  await rm(home,{recursive:true,force:true});
}
