const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),{spawn}=require("node:child_process");
const {chromium}=require("playwright"),{pathToFileURL}=require("node:url");
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const assert=require("node:assert/strict");
process.chdir(path.join(__dirname,".."));
fs.mkdirSync("proofs",{recursive:true});
function safe(text){return String(text).replace(/(?:http|file)[^\s]+/g,"[local]").replace(/[A-Za-z0-9_-]{31,}/g,"[value]").slice(0,500)}
module.exports=async function run(work,dev=false,locale="en"){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"skiff-"));
  let proc,browser;
  try{
    const launch=path.join(root,"launch.json");
    let url=pathToFileURL(path.resolve("PageSkiff.html")).href;
    if(dev){
      proc=spawn("coveapp",["dev","package","--no-open","--launch-file",launch,"--data-dir",path.join(root,"preview"),...(process.env.SKIFF_TEST_LOCAL?["--model-endpoint",process.env.SKIFF_TEST_LOCAL]:["--simulate"])],{env:{...process.env,COVE_DATA_DIR:root},stdio:"ignore"});
      for(let i=0;i<140&&!fs.existsSync(launch);i++)await delay(50);
      assert(fs.existsSync(launch),"Cove preview failed");
      url=JSON.parse(fs.readFileSync(launch)).url;
    }
    browser=await chromium.launch({headless:true});
    const tab=await browser.newPage({locale,viewport:{width:1300,height:860},acceptDownloads:true});
    tab.setDefaultTimeout(process.env.SKIFF_TEST_LOCAL?45000:6500);
    const errors=[];
    tab.on("pageerror",e=>{console.log("ERROR",safe(e.message));errors.push(e.message)});
    tab.on("console",m=>{if(["warning","error"].includes(m.type()))console.log(safe(m.text()).slice(0,180))});
    await tab.route("**/*",r=>["file:","blob:","data:"].includes(new URL(r.request().url()).protocol)||new URL(r.request().url()).hostname==="127.0.0.1"?r.continue():r.abort());
    const boot=Date.now();
    await tab.goto(url);
    if(dev)await tab.frameLocator("#app").locator("#sample").waitFor();
    const app=dev?tab.frames().find(f=>f!==tab.mainFrame()):tab;
    await app.waitForSelector("#sample");
    console.log("Cold start ms",Date.now()-boot);
    await work(app,tab,browser);
    assert.equal(errors.length,0);
  }catch(e){console.error(safe(e.stack));process.exitCode=1}
  finally{proc?.kill();await browser?.close()}
}
if(require.main===module)module.exports(async(app,tab)=>{
  await tab.screenshot({path:"proofs/start.png"});
  const begin=Date.now();
  await app.click("#sample");
  await app.waitForSelector(".page");
  console.log("8 pages ms",Date.now()-begin,await app.locator(".page").count());
  await app.fill("#search","harbor");
  console.log("Matches",await app.locator(".page").count());
  await app.click("#all");
  await tab.screenshot({path:"proofs/desk.png"});
  await app.click("#export");await app.click("#actions .primary");
  await app.waitForTimeout(600);
  console.log(await app.locator("#title").textContent(),(await app.locator("#body").textContent()).slice(0,90));
},process.argv.includes("--dev"))
