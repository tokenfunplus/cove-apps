const choose=require("./choose.cjs");
const run=require("./open.cjs"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url");
run(async(_,tab,browser)=>{
  // A test-only SDK supplies results unavailable in coveapp dev. The production files are unchanged.
  const transcript=fs.readFileSync("tests/out/vision.txt","utf8");
  const frame=await browser.newPage({offline:true});frame.setDefaultTimeout(5000);
  await frame.addInitScript(text=>{
    window.received=[];window.cove={
      ready:Promise.resolve(),supports:()=>true,
      images:{extractText:async()=>({text})},
      speech:{speak:async request=>{received.push(request);return {started:true}},stop:async()=>received.push("stop")},
      ai:{generateLocal:async()=>"Example [P1] and invalid [P9]",cancel:async()=>received.push("cancel")}
    };
  },transcript);
  fs.writeFileSync("tests/out/shell.html",'<iframe src="../../PageSkiff.html" width="900" height="700"></iframe>');
  await frame.goto(pathToFileURL(path.resolve("tests/out/shell.html")).href);
  const f=frame.frameLocator("iframe");await f.locator("#sample").waitFor();
  const app=frame.frames().at(-1);
  const tool=id=>app.evaluate(id=>tool(id),id),primary=()=>app.click("#actions .primary");
  await app.setInputFiles("#input","tests/out/scan.png");await app.waitForSelector(".page");
  assert.equal(await app.evaluate(()=>transcript(pages[0])),"");
  await tool("39");await primary();await app.waitForSelector("#body textarea");
  assert((await app.inputValue("#body textarea")).includes("harbor"));
  assert(await app.isDisabled("#actions .primary"));
  await choose(app,"#body select","1");await primary();
  await app.fill("#search","harbor");assert.equal(await app.locator(".page").count(),1);
  await app.click("#undo");assert.equal(await app.evaluate(()=>transcript(pages[0])),"");await app.click("#redo");
  await tool("46");await primary();await app.getByText("Stop",{exact:true}).click();
  const calls=await app.evaluate(()=>received);assert.equal(calls[0].language,"en-US");assert(calls[0].text.includes("harbor"));assert.equal(calls[1],"stop");
  await app.click("#close");await tool("43");await app.fill("#body input","Test");await primary();
  await app.waitForSelector(".passages button");assert.equal(await app.locator(".passages button").count(),1);
  assert((await app.locator("#body").innerText()).includes("Missing or unknown"));
  await app.click("#close");await tool("42");await app.fill("#body textarea","A".repeat(16385));
  assert(await app.isDisabled("#actions .primary"));
  console.log("PASS OCR contract with local Vision fixture, explicit source, search, undo, speech request/stop, invalid citation filtering, 16 KiB draft cap");
  await frame.close();
  await tab.click("#sample");await tab.waitForSelector(".page");
  await tab.evaluate(()=>{tool("15");document.querySelector("#actions .primary").click();dialog.close()});
  await tab.waitForTimeout(450);assert(!await tab.locator("dialog").isVisible());
  await tab.evaluate(()=>{tool("02");document.querySelector("#body input").value="1, 1, 9";document.querySelector("#body input").oninput()});
  assert(await tab.isDisabled("#actions .primary"));await tab.click("#close");
  await choose(tab,"#language","ko");await tab.reload();await tab.waitForSelector("#sample");assert.equal(await tab.inputValue("#language"),"ko");
  console.log("PASS cancelled export, invalid split and persistent locale");
})
