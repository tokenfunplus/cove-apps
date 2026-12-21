const choose=require("./choose.cjs");
const run=require("./open.cjs"),assert=require("node:assert/strict");
run(async app=>{
  await app.click("#sample");await app.waitForSelector(".page");
  const errors=new Set();
  for(const theme of ["light","dark"]){
    await app.emulateMedia({colorScheme:theme,reducedMotion:"reduce"});
    for(const width of [320,480,1300]){
      await app.setViewportSize({width,height:820});
      for(const lang of ["en","zh","ja","ko","es"]){
        await choose(app,"#language",lang);
        const issues=await app.evaluate(async()=>{
          const errors=new Set();
          const check=(id,query)=>{
            for(const el of document.querySelectorAll(query)){
              if(el.offsetWidth>0&&el.scrollWidth>el.clientWidth+2)errors.add(id+" "+(el.id||el.className||el.tagName));
            }
          };
          check("Desk","header,#desk,main,#bar,#scroll,#selection,footer,#head");
          if(innerWidth<=950){menu(true);check("Menu","#sidebar,#categories button");menu(false)}
          library();check("Library","dialog,.toolList button,.toolbar");
          if(document.querySelectorAll("[data-tool]").length!==34)errors.add("Tool count");
          selected=new Set([pages[1]]);render();
          check("Selected","#bar,#selection,footer");
          for(const id of Object.keys(toolStrings)){
            tool(id);
            await Promise.resolve();
            if(!$("title").textContent.includes(toolStrings[id][0][language]))errors.add(id+" title");
            if(!body.textContent.includes(toolStrings[id][1][language]))errors.add(id+" description");
            check(id,"dialog,#body,#actions,#actions button,.params,.columns,.dialogHeader,.scope,.row,.note");
          }
          close();clearSelection();return [...errors];
        });
        if(issues.length)errors.add(lang+width+" "+issues.join(","));
        if(lang==="zh"&&theme==="dark"||lang==="es"&&theme==="light")await app.screenshot({path:"proofs/"+lang+width+".png"});
      }
    }
  }
  if(errors.size)console.log([...errors].slice(0,15));
  assert.equal(errors.size,0);
  await app.setViewportSize({width:1250,height:850});await choose(app,"#language","zh");
  await app.click("#file1-2");await app.keyboard.press("Control+k");await app.fill("#toolSearch","31");
  await app.keyboard.press("Enter");await app.waitForSelector(".artboard");await choose(app,"#body select",{index:3},-1);
  await app.screenshot({path:"proofs/editor.png"});await app.keyboard.press("Escape");
  await app.focus("#file1-2");await app.keyboard.press("Space");await app.waitForSelector(".stage");await app.keyboard.press("ArrowRight");
  assert((await app.locator("#title").innerText()).includes("3"));
  await app.keyboard.press("Escape");await app.keyboard.press("Escape");
  await app.click("#file1-1");await app.locator("#file1-4").click({modifiers:["Shift"]});assert.equal(await app.locator(".page[aria-pressed=true]").count(),4);
  await app.keyboard.press("Escape");
  const original=await app.evaluate(()=>pages[0].id);
  await app.dragAndDrop("#file1-1","#file1-3",{targetPosition:{x:100,y:70}});
  assert.notEqual(await app.evaluate(()=>pages[0].id),original);
  await app.keyboard.press("Control+z");assert.equal(await app.evaluate(()=>pages[0].id),original);
  console.log("PASS 1020 tool dialog checks, 5 locales, 2 color schemes, 3 widths, keyboard and drag");
});
