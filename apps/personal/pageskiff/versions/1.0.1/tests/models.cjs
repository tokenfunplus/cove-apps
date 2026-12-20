const run=require("./open.cjs"),assert=require("node:assert/strict");
if(!/^http:\/\/127\.0\.0\.1:\d+\/v1$/.test(process.env.SKIFF_TEST_LOCAL))throw Error("Start a local model first");
run(async(app,tab)=>{
  await app.click("#sample");await app.waitForSelector(".page");await app.click("#file1-2");
  for(const id of ["40","41","43"]){
    await app.evaluate(id=>tool(id),id);
    if(id==="43")await app.fill("#body input","What did the observers see on the shore?");
    await app.click("#actions .primary");
    const result=app.locator("#body section textarea");
    await result.waitFor();
    const value=await result.inputValue();
    console.log("On-device",id,Buffer.byteLength(value),"bytes. Citation count",await app.locator(".passages button").count());
    assert(value.trim().length>2);
    if(id==="41")assert(/\p{Script=Han}/u.test(value));
    await app.click("#close");
  }
},true)
