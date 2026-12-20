const run=require("./open.cjs");
run(async(app,tab)=>{
 const client=await tab.context().newCDPSession(tab);
 const measurements=[];
 const sample=async()=>{const {usedSize,backingStorageSize}=await client.send("Runtime.getHeapUsage");measurements.push(usedSize+(backingStorageSize||0))};
 await sample();
 const interval=setInterval(()=>sample().catch(()=>{}),45);
 const start=Date.now();
 await app.click("#sample");await app.waitForSelector(".page");
 const latency=Date.now()-start;
 await app.click("#export");await app.click("#actions .primary");await app.waitForSelector(".payload");
 clearInterval(interval);await sample();
 console.log("Eight-page import ms",latency,"peak sampled JS heap plus backing store bytes",Math.max(...measurements));
},true)
