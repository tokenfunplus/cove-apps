// Local integration checks with a controlled SDK. The installed-host test is separate.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const pkg = new URL("../apps/cove/pass-it/versions/0.1.2/package/", import.meta.url);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome", headless: true });
const page = await browser.newPage({ locale:"en-US", viewport:{width:1280,height:800} });
const pageErrors = [], external = [];
page.on("pageerror", e => pageErrors.push(e.message));
const first = "https://example.com/road-trip?gate=east#entry";
const second = "https://example.org/plan";
const code = page.locator("#code");
const ready = async () => {
  await code.waitFor({state:"visible"});
  await page.waitForFunction(()=>document.querySelector("#code").width>0);
};
const text = () => page.locator("#message").inputValue();
const settle = () => page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
const noScroll = async (w,h) => {
  await page.setViewportSize({width:w,height:h});
  await settle();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), "Width "+w);
};
try {
  page.setDefaultTimeout(5000);
  await page.route("**/*", async route=>{
    const url = new URL(route.request().url());
    if (url.origin !== "https://pass-it.test") {external.push(url.origin);return route.abort();}
    const path = url.pathname.slice(1);
    if (path === "cove-sdk.js") return route.fulfill({contentType:"text/javascript",body:""});
    if (!/^(assets\/|vendor\/)?[\w.-]+$/.test(path)) return route.abort();
    return route.fulfill({path:fileURLToPath(new URL(path,pkg))});
  });
  await page.goto("https://pass-it.test/index.html");
  assert.equal(await page.isVisible("#code"),false);
  await page.fill("#message",first);
  await ready();
  assert.equal(await page.textContent("#caption"),"example.com");
  // Layout changes preserve the text and integral module grid.
  for(const [w,h] of [[1586,992],[1280,667],[840,660],[839,760],[600,768],[480,600],[318,480],[320,680]]) {
    await noScroll(w,h);
    assert.equal(await text(),first);
    assert(await code.evaluate(c=>c.width===c.height && c.width%41===0 && c.clientWidth<=c.parentNode.clientWidth));
    if(w===318)assert(await page.locator("#message").evaluate(n=>n.scrollHeight<=n.clientHeight+1));
  }
  await page.click("#enlarge");
  assert.equal(await page.locator(".original").textContent(), first);
  assert(await page.locator(".zoomField canvas").evaluate(c=>c.width>document.querySelector("#code").width));
  await page.keyboard.press("Escape");
  await page.click("#clear");
  assert(await code.isHidden());
  await page.click("#notice button");
  await ready();
  assert.equal(await text(),first);
  await page.fill("#message","Meet at "+first+" or "+second);
  await ready();
  for (const [w,h] of [[318,480],[318,617],[320,700],[375,812],[600,768]]) {
    await noScroll(w,h);
    assert(await page.locator("#sentActions").evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight),
      "Wrapped text must leave room for the action bar at "+w+"x"+h);
  }
  await noScroll(320,680);
  await page.click("#choose");
  await page.locator(".choice").last().click();
  assert.equal(await page.textContent("#caption"),"example.org");
  const mapCode = await code.evaluate(c=>c.toDataURL());
  await page.click("#clear");
  await page.click("#notice button");
  assert.equal(await code.evaluate(c=>c.toDataURL()),mapCode);
  await page.click("#edit");
  await page.click("#dialog .primary");
  assert.equal(await code.evaluate(c=>c.toDataURL()),mapCode);
  await page.click("#edit");
  await page.fill("#dialog textarea",second+"\n"+first);
  await page.click("#dialog .primary");
  assert.equal(await code.evaluate(c=>c.toDataURL()),mapCode);
  assert.equal(await page.textContent("#choose"),"Link 1");
  // During the debounce interval the previous code must be cleared without
  // shifting the active input or changing the selected address.
  const inputTop = () => page.locator("#message").evaluate(el=>el.getBoundingClientRect().top);
  const y = await inputTop();
  await page.locator("#message").press("Control+End");
  await page.keyboard.type(" ");
  assert.equal(await inputTop(),y);
  await ready();
  assert.equal(await inputTop(),y);
  assert.equal(await code.evaluate(c=>c.toDataURL()),mapCode);
  await page.click("#edit");
  await page.fill("#dialog textarea","Tickets "+first);
  await page.click("#dialog .primary");
  assert(await code.isHidden());
  assert(await page.isDisabled("#save"));
  assert.match(await page.textContent("#warning"),/choose/i);
  await page.click("#choose");
  await page.locator(".choice").last().click();
  assert.equal(await page.textContent("#caption"),"example.com");
  const png = page.waitForEvent("download");
  await page.click("#save");
  assert.equal((await png).suggestedFilename(),"pass-it-qr.png");
  await page.fill("#message","At the gate https://example.com/?token=sample\n"+first);
  await page.waitForTimeout(250);
  assert(await code.isHidden());
  assert(await page.isDisabled("#save"));
  await page.click("#choose");
  await page.locator(".choice").last().click();
  await ready();
  assert.equal(await page.textContent("#caption"),"example.com/road-trip?gate=east#entry");
  await page.fill("#message","https://example.com/?token=sample");
  await page.waitForSelector("#enlarge:enabled");
  await page.waitForFunction(()=>document.querySelector("#warning").textContent.includes("private"));
  assert(await code.isHidden());
  await page.click("#enlarge");
  await page.click("#dialog .primary");
  await ready();
  await page.click("#receive");await page.click("#send");
  assert(await code.isHidden());
  await page.fill("#message","x".repeat(2001));
  assert(await page.isDisabled("#save"));
  assert.match(await page.textContent("#warning"), /1 bytes?/);
  await page.click("#choose");
  await page.locator("#dialog textarea").evaluate(n=>n.setSelectionRange(3,8));
  await page.locator("#dialog .row button").first().click();
  assert.equal(await text(),"xxxxx");
  await noScroll(1100,700);
  await ready();
  // Sample an exact frame without depending on scheduler timing on slower hosts.
  const frame = await page.evaluate(()=>{
    document.getElementById("lever").click();
    const animations = document.getAnimations();
    for (const a of animations) { a.pause(); a.currentTime=155; }
    return {
      parts:animations.map(a=>a.effect.target.id),
      code:getComputedStyle(document.getElementById("code")).visibility
    };
  });
  for (const part of ["ticket","rollers","stick","capTip","letter"]) assert(frame.parts.includes(part),part);
  assert.equal(frame.code,"hidden","Keep moving QR modules out of view");
  await page.evaluate(()=>document.getAnimations().forEach(a=>a.play()));
  await page.fill("#message",first);
  assert.equal(await code.evaluate(c=>c.width),0);
  await ready();
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.click("#lever");
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.click("#more");
  await page.locator("#dialog .cv-choice").click();
  await page.getByRole("option",{name:"\u7b80\u4f53\u4e2d\u6587"}).click();
  await page.click("#close");
  assert.equal(await page.getAttribute("html","lang"),"zh-Hans");
  assert.equal(await text(),first);
  await noScroll(318,480);
  await page.fill("#message","x".repeat(2000));
  await page.locator("#dense").waitFor();
  assert(await code.isHidden());
  assert(await page.isEnabled("#save"));
  // A review can be dismissed by the host with no callback. Both entry
  // points must still agree, including a deliberately empty selection.
  await page.addInitScript(()=>{
    if(location.search!=="?panel")return;
    const ctx={surface:"panel"};
    window.cove={
      ready:Promise.resolve(),
      supports:m=>["ui.reviewContext","actions.register","ui.requestExpand"].includes(m),
      ui:{getContext:()=>ctx,onContextChange:fn=>{window.deliver=fn;fn(ctx);return ()=>{};},
          reviewContext:async()=>{},requestExpand:async()=>{window.expanded=true;}},
      actions:{register:(_,fn)=>{window.records=fn;}}
    };
  });
  await page.goto("https://pass-it.test/index.html?panel");
  const top = await page.locator("#message").evaluate(n=>n.getBoundingClientRect().top);
  await page.fill("#message",first+"\n"+second);
  await ready();
  assert.equal(await page.locator("#message").evaluate(n=>n.getBoundingClientRect().top),top);
  await page.click("#choose");
  await page.locator(".choice").nth(1).click();
  await page.click("#miniMore");
  const choices=page.locator(".candidate input");
  await choices.first().uncheck();
  await choices.last().check();
  await page.click("#review");
  await page.click("#miniMore");
  assert(await choices.last().isChecked());
  assert.equal(await page.evaluate(async()=>(await records()).items[0].content),second);
  await choices.last().uncheck();
  assert(await page.isDisabled("#review"));
  await choices.first().check();
  await page.click("#close");
  assert.equal(await page.evaluate(async()=>(await records()).items[0].content),first);
  await page.click("#enlarge");
  assert.equal(await page.evaluate(()=>window.expanded),true);
  await page.keyboard.press("Escape");
  await page.click("#edit");
  const editor=page.locator("#dialog textarea");
  await editor.fill("Temporary note");
  const incoming=id=>page.evaluate(id=>deliver({surface:"panel",handoff:{id,snapshot:{text:"New ticket"}}}),id);
  for (const id of [1,2]) {
    await editor.evaluate(n=>n.setSelectionRange(1,5,"backward"));
    await incoming(id);
    if(id===1) await page.click("#replaceCancel");
    else await page.keyboard.press("Escape");
    assert.deepEqual(await editor.evaluate(n=>[n.value,n.selectionStart,n.selectionEnd,n.selectionDirection,n===document.activeElement]),
      ["Temporary note",1,5,"backward",true]);
  }
  await incoming(3);
  await page.click("#replaceApply");
  assert.equal(await text(),"New ticket");
  // The installed version of the inline view only gets a read-only snapshot.
  await page.addInitScript(({first,second})=>{
    const ctx={surface:"inline",readOnly:true,snapshot:{items:[{content:first},{content:second}]}};
    window.calls=[];
    window.cove={
      ready:Promise.resolve(),
      supports:m=>!location.search || m==="ui.openPanel",
      ui:{getContext:()=>ctx,onContextChange:fn=>{fn(ctx);return ()=>{};},
          setInlineHeight:async h=>calls.push(["height",h]),
          openPanelWithDraft:async draft=>calls.push(["handoff",draft]),
          openPanel:async()=>calls.push(["open"])}
    };
  },{first,second});
  await page.goto("https://pass-it.test/inline.html");
  await ready();
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.click("#next");
  await page.click("#text");
  assert.equal(await page.textContent(".original"),second);
  await page.keyboard.press("Escape");
  await page.click("#openPanel");
  const calls=await page.evaluate(()=>window.calls);
  assert(calls.some(([k,h])=>k==="height" && h<=600));
  assert.deepEqual(JSON.parse(calls.find(([k])=>k==="handoff")[1]),{v:1,index:1});
  await page.goto("https://pass-it.test/inline.html?legacy");
  await ready();
  for(const width of [318,758]) {
    await noScroll(width,360);
    assert(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),"Fixed card height");
  }
  await page.click("#openPanel");
  assert.deepEqual(await page.evaluate(()=>window.calls),[["open"]]);
  assert.deepEqual(external,[]);
  assert.deepEqual(pageErrors,[]);
  console.log("PASS IT! Send, across widths, animation, dense codes, text choice, privacy and inline cards passed.");
} finally {await browser.close();}
