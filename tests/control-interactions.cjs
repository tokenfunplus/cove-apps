const assert = require("node:assert/strict");
const path = require("node:path");
const {chromium} = require("playwright-core");

(async () => {
  const browser=await chromium.launch({channel: process.env.BROWSER_CHANNEL || "chrome"});
  const dir=path.resolve(__dirname,"../development/controls");
  try {
    for (const lang of ["en", "zh", "ja", "ko", "es"]) {
      const p=await browser.newPage({viewport:{width:320,height:520},locale:lang});
      const errors=[];
      p.on("pageerror",e=>errors.push(e.message));
      p.setDefaultTimeout(2400);
      await p.setContent('<html lang="'+lang+'"><body style="color:white;background:#141916"><form>'+
        '<label>Version<select id="v"><option>Alpha</option><option disabled>Beta</option><option>Gamma</option></select></label>'+
        '<input type="range" min="0" max="10" value="5"><input type="checkbox">'+
        '<input type="file"><input type="date" value="2024-02-28" min="2024-02-28" max="2024-03-05">'+
        '<input type="time" value="23:30"><input list="items" id="entry"><datalist id="items"><option>Item</option></datalist>'+
        '</form><dialog></dialog></body></html>');
      await p.addStyleTag({path:path.join(dir,"cove-controls.css")});
      await p.addScriptTag({path:path.join(dir,"cove-controls.js")});
      const button = type=>p.locator('button[data-kind="'+type+'"]');
      const key = k=>p.keyboard.press(k);
      const popup = p.locator(".cv-popup");
      const choice = button("choice");
      await choice.focus();
      await key("ArrowDown");
      assert.equal(await popup.locator("[data-active]").innerText(),"Gamma");
      await key("Escape");
      assert.equal(await p.inputValue("#v"),"Alpha");
      assert(await choice.evaluate(el=>el===document.activeElement));
      await key("g");
      await key("Enter");
      assert.equal(await p.inputValue("#v"),"Gamma");
      await p.evaluate(()=>{
        const sel=document.querySelector("#v");
        sel.replaceChildren(new Option("Delta","4"),new Option("Epsilon","5"));
        sel.value="5";
        sel.disabled=true;
      });
      assert(await choice.isDisabled());
      assert.equal(await choice.innerText(),"Epsilon");
      await p.evaluate(()=>{document.querySelector("#v").disabled=false;document.forms[0].reset()});
      await p.waitForFunction(()=>document.querySelector(".cv-value").textContent==="Delta");
      await p.locator("[type=range]").press("ArrowRight");
      assert.equal(await p.locator("[type=range]").evaluate(el=>el.style.getPropertyValue("--cv-pct")),"60%");
      await p.locator("[type=checkbox]").press("Space");
      assert(await p.locator("[type=checkbox]").isChecked());
      await button("date").click();
      const r=await popup.boundingBox();
      assert(r.x>=0 && r.x+r.width<=320 && r.y>=0 && r.y+r.height<=520);
      await key("ArrowRight");
      await key("Enter");
      assert.equal(await p.inputValue("[type=date]"),"2024-02-29");
      await button("time").click();
      await key("ArrowDown");
      await popup.locator(".cv-save").click();
      assert.equal(await p.inputValue("[type=time]"),"00:30");
      await p.locator("#entry").click();
      await popup.locator('[role=option]').click();
      assert.equal(await p.inputValue("#entry"),"Item");
      const [files]=await Promise.all([p.waitForEvent("filechooser"),button("file").click()]);
      await files.setFiles({name:"sample.txt",mimeType:"text/plain",buffer:Buffer.from("sample")});
      assert.equal(await button("file").innerText(),"sample.txt");
      await p.evaluate(()=>{
        const dialog=document.querySelector("dialog");
        dialog.innerHTML='<input type="color">';
        dialog.showModal();
      });
      await button("color").click();
      await popup.locator("input").fill("f00");
      await key("Enter");
      assert.equal(await popup.locator("input").getAttribute("aria-invalid"),"true");
      await popup.locator("input").fill("12AB34");
      await key("Enter");
      assert.equal(await p.inputValue("[type=color]"),"#12ab34");
      await button("color").click();
      await p.evaluate(()=>document.querySelector("dialog").close());
      await popup.waitFor({state:"detached"});
      assert.deepEqual(errors,[]);
      await p.close();
      console.log(lang, "control interactions passed");
    }
  } finally { await browser.close(); }
})();
