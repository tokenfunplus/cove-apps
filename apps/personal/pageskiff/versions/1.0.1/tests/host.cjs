const choose=require("./choose.cjs");
const run=require("./open.cjs"),assert=require("node:assert/strict"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),path=require("node:path");
run(async(app,tab,browser)=>{
  const primary=()=>app.locator("#actions .primary").click();
  const open=id=>app.evaluate(id=>tool(id),id);
  const close=()=>app.evaluate(()=>dialog.close());
  await app.setInputFiles("#input",["samples/Tidal Atlas.pdf","samples/Light Studies.pdf"]);await app.waitForSelector(".page");
  await app.fill("#search","harbor");await app.click("#selectAll");
  await app.click("#draft");assert((await app.locator("#body textarea").inputValue()).includes("Tidal Atlas"));
  await primary();await tab.waitForFunction(()=>document.querySelector("#draft").value.includes("Light Studies"));
  console.log("42 verified with a developer draft");
  await app.click("#export");await primary();await app.waitForSelector(".payload");
  const raw=await app.locator(".payload").inputValue();
  assert.equal(JSON.parse(raw).name,"PageSkiff.pdf");
  const output=await browser.newPage({offline:true});
  await output.goto(pathToFileURL(path.resolve("PageSkiff.html")).href);
  await output.evaluate(raw=>{
    const d=new DataTransfer();d.setData("text/plain",raw);
    document.dispatchEvent(new DragEvent("drop",{dataTransfer:d,bubbles:true,cancelable:true}));
  },raw);
  const [download]=await Promise.all([output.waitForEvent("download"),output.click("#actions .primary")]);
  await download.saveAs("tests/out/transfer.pdf");
  assert.equal(fs.readFileSync("tests/out/transfer.pdf").toString("base64"),JSON.parse(raw).base64);
  console.log("Binary transfer verified byte-for-byte");
  await app.getByText("Save JSON",{exact:true}).click();
  const [json]=await Promise.all([tab.waitForEvent("download"),tab.getByText("Download file",{exact:true}).click()]);
  await json.saveAs("tests/out/transfer.json");assert.equal(fs.readFileSync("tests/out/transfer.json","utf8"),raw);
  await output.locator("#close").click();await output.setInputFiles("#input","tests/out/transfer.json");
  await output.waitForSelector("#actions .primary");console.log("Reviewed JSON round trip");
  await open("17");await primary();await primary();await tab.getByText("Download file",{exact:true}).waitFor();
  const [txt]=await Promise.all([tab.waitForEvent("download"),tab.getByText("Download file",{exact:true}).click()]);
  await txt.saveAs("tests/out/cove.txt");assert(fs.readFileSync("tests/out/cove.txt","utf8").includes("harbor"));
  for(const id of ["40","41","43"]){
    await open(id);
    if(id==="43")await app.fill("#body input","What happened?");
    if(id==="41"){
      await choose(app,"#body select","3",0);await choose(app,"#body select","1",-1);
    }
    await primary();
    if(id==="41"){
      const accept=tab.locator('[value="approve"]');await accept.waitFor();
      assert((await tab.locator("#prompt").innerText()).includes("\ud55c\uad6d\uc5b4"));
      await accept.click();
    }
    await app.locator("#body section textarea").last().waitFor();
    console.log("Cove simulation",id);await close();
  }
  await open("46");await primary();await tab.getByText("Start reading",{exact:true}).waitFor();
  await tab.keyboard.press("Escape");await close();console.log("46 speech review and cancellation");
  await open("39");await primary();await app.waitForSelector("#issue");await close();console.log("39 unavailable model state");
  await choose(app,"#language","ja");
  await app.waitForTimeout(500);
  await app.evaluate(()=>location.reload());
  await tab.frameLocator("#app").locator("#sample").waitFor();await tab.waitForTimeout(600);
  assert.equal(await tab.frameLocator("#app").locator("#language").inputValue(),"ja");
  console.log("Preference persists");
},true)
