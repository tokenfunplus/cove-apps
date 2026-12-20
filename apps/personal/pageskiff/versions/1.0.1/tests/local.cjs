const choose=require("./choose.cjs");
const run=require("./open.cjs"),assert=require("node:assert/strict"),fs=require("node:fs");
run(async(app,tab)=>{
  const click=s=>app.locator(s).click(),count=s=>app.locator(s).count(),val=(s,value)=>app.locator(s).first().fill(value);
  const close=()=>app.evaluate(()=>dialog.close());
  const open=async(id)=>{
    console.log("Tool",id);
    await app.evaluate(id=>tool(id),id);
  };
  const primary=()=>click("#actions .primary");
  const saved=async(filename)=>{
    await app.waitForFunction(()=>document.querySelector("#issue")||document.querySelector("#title").textContent==="New copy");
    if(await count("#issue"))throw Error(await app.locator("#issue").textContent());
    const [out]=await Promise.all([app.waitForEvent("download"),primary()]);
    await out.saveAs("tests/out/"+filename);
    await close();
    console.log("Saved",filename,fs.statSync("tests/out/"+filename).size)
  };
  const reset=async items=>{
    await app.evaluate(()=>{dialog.close();clearWorkspace()});
    await app.setInputFiles("#input",items.map(n=>n.includes("/")?n:"tests/out/"+n));
    await app.waitForFunction(()=>!dialog.open||document.querySelector("#issue")||document.querySelector("#title").textContent==="Files skipped");
    if(await count("#issue"))throw Error(await app.locator("#issue").textContent());
  };
  const exportDoc=async(name)=>{await click("#export");await primary();await saved(name)};
  const apply=async()=>{await primary();await app.waitForFunction(()=>!dialog.open||document.querySelector("#issue"));if(await count("#issue"))throw Error(await app.locator("#issue").textContent())};
  const pick=async(...ids)=>app.evaluate(ids=>{selected=new Set(ids.map(i=>pages[i-1]));render()},ids);
  const draw=async(selector)=>{
    await app.locator(selector).evaluate(el=>el.scrollIntoView({block:"center"}));await app.waitForTimeout(180);
    const box=await app.locator(selector).boundingBox();
    await tab.mouse.move(box.x+box.width*.18,box.y+box.height*.4);await tab.mouse.down();
    await tab.mouse.move(box.x+box.width*.7,box.y+box.height*.68,{steps:8});await tab.mouse.up();
  };
  await tab.screenshot({path:"proofs/start.png"});
  await click("#sample");await app.waitForSelector(".page");
  await choose(app,"#language","zh");await tab.screenshot({path:"proofs/desk.png"});
  await choose(app,"#language","en");
  await open("37");await primary();await val("#search","harbor");assert.equal(await count(".page"),3);
  await click("#selectAll");await click("#all");await open("03");await primary();await primary();await saved("extract.pdf");
  await click("#file1");await click("#remove");assert.equal(await app.locator("#title").innerText(),"Review hidden pages");
  await close();await click("#all");await open("04");await apply();assert.equal(await count(".page"),5);
  await click("#undo");assert.equal(await count(".page"),8);await click("#redo");await click("#undo");
  await open("05");await apply();assert.equal(await app.locator(".page").first().getAttribute("id"),"file1-2");
  await click("#undo");await pick();await open("08");await apply();assert.equal(await count(".page"),9);
  await click("#undo");await open("01");await primary();await primary();await saved("merged.pdf");
  await open("02");await choose(app,"#body select",{label:"3"});await primary();await saved("split.zip");
  await open("09");await app.locator("#actions .primary").first().click();await primary();await saved("odd.pdf");
  await pick(2);await open("11");await apply();await exportDoc("crop.pdf");
  await open("12");await apply();await exportDoc("resize.pdf");
  await open("28");await val("#body input[type=number]","5");await apply();
  for(const id of ["25","26","27","29","31","32"]){
    await open(id);await app.waitForSelector(".artboard");
    if(id==="26")await draw(".signPad");
    if(id==="25"||id==="27"||id==="29")await val("#body input[type=text]",id==="25"?"\u4e2d\u6587 \u65e5\u672c\u8a9e \ud55c\uad6d\uc5b4 Espa\u00f1ol":"PageSkiff");
    if(id==="31")await choose(app,"#body select",{index:3},-1);
    if(id==="32")await draw(".artboard");
    await apply();
  }
  await exportDoc("marks.pdf");await open("15");await primary();await saved("marked.png");
  for(const id of ["17","18"]){await open(id);await primary();await saved(id==="17"?"read.txt":"read.md")}
  await reset(["table.pdf","bad.pdf","locked.pdf"]);assert.equal(await count(".page"),1);
  assert.equal(await count("#body p"),2);await close();
  await open("50");assert(!(await app.locator("#body").innerText()).includes("person@example.test"));
  await app.locator("#body .row button").first().click();assert((await app.locator("#body").innerText()).includes("person@example.test"));await close();
  await open("20");await primary();await saved("table.csv");
  await reset(["meta.pdf"]);await open("35");await val("#body input","Revised");await primary();await saved("revised.pdf");
  await open("36");await primary();await saved("clean.pdf");
  await reset(["form.pdf"]);await open("33");await val("#body input[type=text]","Mia \u7530\u4e2d");await click("#body input[type=checkbox]");
  await choose(app,"#body select",{label:"Blue"},0);await choose(app,"#body select",{label:"Two"},-1);
  await primary();await saved("filled.pdf");
  await reset(["photo.jpg","samples/tidal.png"]);await open("16");await apply();await exportDoc("photos.pdf");
  await pick(1);await open("14");await primary();await app.waitForSelector(".compare");await primary();await saved("compressed.pdf");
  await open("19");await primary();await app.waitForSelector("#body .row img");await primary();await saved("embedded.png");
  await reset(["rotate.pdf"]);await open("25");await app.waitForSelector(".artboard");await val("#body input[type=text]","Rotate");await apply();await exportDoc("rotation.pdf");
  console.log("Local tools passed");
});
