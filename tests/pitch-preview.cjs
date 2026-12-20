// Run with node --test tests/pitch-preview.cjs. Supply COVEAPP and CHROME_PATH as needed.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawn, execFileSync } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { setTimeout: pause } = require("node:timers/promises");
const { chromium } = require(process.env.PITCH_PLAYWRIGHT || "playwright-core");

const cwd = path.resolve(__dirname, "../apps/ear-studio/pitch/versions/1.3.0");
const cli = process.env.COVEAPP || "coveapp";
const white = [60,62,64,65,67,69,71,72];
const wrongKey = midi => midi === 60 ? 62 : 60;

test("Pitch reviews only missed questions, including repeated notes and retries", {timeout:60000}, async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),"pitch-test-"));
  const launch = path.join(dir,"launch.json");
  const env = {...process.env, COVE_DATA_DIR:path.join(dir,"data")};
  fs.mkdirSync(env.COVE_DATA_DIR);
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  execFileSync(cli,["validate","package"],{cwd,env});
  const server = spawn(cli,["dev","package","--no-open","--launch-file",launch],{cwd,env,stdio:"ignore"});
  t.after(async ()=>{
    if (server.exitCode===null && !server.signalCode) {
      const exit = once(server,"exit");
      server.kill("SIGINT");
      await exit;
    }
  });
  for (let i=0;i<150 && !fs.existsSync(launch);i++) {
    assert.equal(server.exitCode,null,"Cove preview exited before launch");
    await pause(100);
  }
  assert.ok(fs.existsSync(launch),"No preview descriptor");
  const browser = await chromium.launch({
    executablePath:process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args:["--mute-audio"]
  });
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:1360,height:940}});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror",error=>errors.push(error.name));
  await page.addInitScript(()=>{
    const start = OscillatorNode.prototype.start;
    window.played = [];
    window.testGains = [];
    const connect = AudioNode.prototype.connect;
    const gainFor = new WeakMap();
    AudioNode.prototype.connect = function(node,...args) {
      if (this instanceof OscillatorNode) gainFor.set(this,node.gain);
      return connect.call(this,node,...args);
    };
    OscillatorNode.prototype.start = function(...args) {
      if (window.failNext) {
        window.failNext = false;
        throw new Error("Test playback failure");
      }
      start.apply(this,args);
      window.testGains.push(gainFor.get(this));
      window.soundClock = this.context;
      window.played.push(this.frequency.value);
    };
  });
  const url = JSON.parse(fs.readFileSync(launch,"utf8")).url;
  await page.goto(url).catch(()=>assert.fail("Could not launch Cove preview"));
  const app = page.frameLocator("#app");
  const find = selector=>app.locator(selector);
  const text = id=>find("#"+id).innerText();
  const click = selector=>find(selector).click();
  const play = async selector=>{
    const before = await find("body").evaluate(()=>window.played.length);
    await click(selector);
    const frequencies = await find("body").evaluate(async (_,before)=>{
      // AudioContext.resume is asynchronous on the first gesture.
      for(let i=0; i<90 && window.played.length===before; i++) await new Promise(requestAnimationFrame);
      return window.played;
    },before);
    assert.equal(frequencies.length,before+1,"Expected one tone from "+selector);
    const hz = frequencies.at(-1), midi = Math.round(69+12*Math.log2(hz/440));
    assert.ok(Math.abs(hz-440*2**((midi-69)/12))<.001);
    return midi;
  };
  async function inspect(width,theme,name) {
    await page.selectOption("#theme",theme);
    await page.locator("#app").evaluate((el,width)=>{
      el.style.setProperty("width",width+"px","important");
      el.style.setProperty("height","720px","important");
      el.style.setProperty("box-sizing","content-box","important");
    },width);
    await find("html[data-cove-theme="+theme+"]").waitFor();
    const size = await find("body").evaluate(async (_,width)=>{
      for(let i=0;i<60 && innerWidth!==width;i++) await new Promise(done=>requestAnimationFrame(done));
      // Let the parent compositor finish resizing the frame before the next pointer hit.
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      return [innerWidth,document.body.scrollWidth];
    },width);
    assert.deepEqual(size,[width,width]);
    assert.ok(await find("#pairs button").evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth)));
    if (process.env.PITCH_TEST_IMAGES) {
      await page.locator("#app").screenshot({path:path.join(process.env.PITCH_TEST_IMAGES,name+".png")});
    }
  }
  async function answer(target,choice) {
    assert.ok(white.includes(target));
    assert.equal(await play('[data-midi="'+choice+'"]'),choice);
    assert.equal(await find("#keys .yes").getAttribute("data-midi"),String(target));
    assert.equal(await find("#keys .no").count(),target===choice ? 0 : 1);
    assert.equal(await find("#keys button:enabled").count(),0);
  }
  async function standard(miss) {
    const wrong = [];
    const sequence = [];
    for (let n=1;n<=10;n++) {
      const target = await play("#primary");
      assert.notEqual(target,sequence.at(-1));
      sequence.push(target);
      assert.equal(await text("counter"),"Note "+n+" / 10");
      assert.equal(await find("#mistakes").isVisible(),false);
      const choice = miss(n) ? wrongKey(target) : target;
      if (target!==choice) wrong.push({n,target,choice});
      await answer(target,choice);
    }
    assert.equal(new Set(sequence).size,8);
    assert.ok(white.every(key=>sequence.filter(note=>note===key).length<=2));
    await click("#primary");
    assert.equal(await text("status"),(10-wrong.length)+" / 10 correct");
    assert.equal(await find("#pairs [data-question]").count(),wrong.length);
    assert.equal(await find("#review").isVisible(),wrong.length>0);
    assert.equal(await find("#mistakes").isVisible(),wrong.length>0);
    return wrong;
  }

  await find("#primary").waitFor();
  await find("#language:enabled").waitFor();
  assert.equal(await text("status"),"Match the note");
  await inspect(320,"light","opening");
  const keyPosition = () => find('[data-midi="60"]').boundingBox();
  const initial = await keyPosition();
  await find("#primary").press("Enter");
  assert.equal(await find("body").evaluate(()=>document.activeElement.id),"replay");
  const target = await find("body").evaluate(()=>window.played.at(-1));
  await page.keyboard.press("Space");
  assert.equal(await find("body").evaluate(()=>window.played.at(-1)),target);
  assert.equal(await find("body").evaluate(()=>window.played.length),2);
  await page.keyboard.press("a");
  assert.equal(await find("body").evaluate(()=>document.activeElement.id),"primary");
  assert.deepEqual(await keyPosition(),initial);
  await page.keyboard.press("Enter");
  assert.equal(await text("counter"),"Note 2 / 10");
  assert.deepEqual(await keyPosition(),initial);
  await page.reload();
  await find("#language:enabled").waitFor();
  assert.equal(await play("#reference"),69);
  await click("#free");
  await find("body").evaluate(()=>window.failNext=true);
  await click("#bright");
  assert.equal(await find("#bright").getAttribute("aria-pressed"),"false");
  assert.ok(await find("#error").isVisible());
  await play("#bright");
  assert.equal(await find("#bright").getAttribute("aria-pressed"),"true");
  const beforeChord = await find("body").evaluate(()=>window.played.length);
  for (const key of ["d","f","t","g"]) await find("body").press(key);
  assert.equal(await find("body").evaluate(()=>window.played.length),beforeChord+4);
  await click("#train");
  // Measure the envelope on the audio clock. Background tabs may process fewer audio blocks.
  const readings = await find("body").evaluate(async ()=>{
    const until=window.soundClock.currentTime+.1;
    const deadline=performance.now()+2500;
    while(window.soundClock.currentTime<until && performance.now()<deadline) {
      await new Promise(done=>setTimeout(done,10));
    }
    return window.testGains.slice(-4).map(g=>g.value);
  });
  assert.ok(readings.every(v=>v<.001),JSON.stringify(readings));
  const missed = await standard(n=>[1,3,8].includes(n));
  await find("#share:enabled").waitFor();
  await inspect(1080,"light","results");
  await click("#share");
  if (await find("#sharing").isVisible()) assert.match(await text("sharing"),/@Pitch/);
  await click("#progress");
  await find("#meters button").first().waitFor();
  assert.equal(await find("#meters button").count(),8);
  await inspect(320,"dark","progress");
  await page.keyboard.press("Escape");
  assert.ok(await find("#history").isHidden());
  await page.locator("#runAction").click();
  await page.getByText(/7\/10 correct/).first().waitFor();
  for (const item of missed) {
    for (const part of ["choice","target"]) {
      const selector = '[data-question="'+item.n+'"] [data-part="'+part+'"]';
      assert.equal(await play(selector),item[part]);
    }
  }
  await inspect(320,"dark","narrow");
  await find("body").evaluate(()=>window.failNext=true);
  await click("#review");
  assert.ok(await find("#error").isVisible());
  assert.equal(await text("status"),"7 / 10 correct");
  const targets = [];
  for (let i=0;i<3;i++) {
    const target = await play(i ? "#primary":"#review");
    targets.push(target);
    assert.ok(!await find("#error").isVisible());
    assert.equal(await text("counter"),"Review "+(i+1)+" / 3");
    assert.equal(await find("#pairs button").count(),0);
    if (i===0) {
      await click("#free");
      assert.equal(await play('[data-midi="61"]'),61);
      await click("#train");
      await inspect(480,"light","review");
    }
    assert.equal(await play("#replay"),target);
    await answer(target,i ? target:wrongKey(target));
    assert.equal(await play("#replay"),target);
  }
  assert.deepEqual(targets.slice().sort(),missed.map(item=>item.target).sort());
  await click("#primary");
  assert.equal(await text("status"),"2 / 3 correct");
  assert.match(await text("detail"),/Original 7\/10/);
  assert.equal(await find("#pairs [data-question]").count(),1);
  const remaining = await find("#pairs [data-question]").getAttribute("data-question");
  assert.ok(missed.some(item=>item.n===Number(remaining) && item.target===targets[0]));
  for (const correct of [false,true]) {
    assert.equal(await play("#review"),targets[0]);
    assert.equal(await text("counter"),"Review 1 / 1");
    await answer(targets[0],correct ? targets[0]:wrongKey(targets[0]));
    await click("#primary");
    assert.equal(await text("status"),Number(correct)+" / 1 correct");
    assert.match(await text("detail"),/Original 7\/10/);
    assert.equal(await find("#review").isVisible(),!correct);
    assert.equal(await find("#mistakes").isVisible(),!correct);
  }
  await inspect(320,"light","corrected");
  await standard(()=>false);
  assert.match(await text("detail"),/Perfect/);
  const all = await standard(()=>true);
  await inspect(320,"dark","all");
  await inspect(1080,"dark","all-large");
  const repeats = [];
  for (let n=0;n<10;n++) {
    const target = await play(n ? "#primary":"#review");
    repeats.push(target);
    await answer(target,wrongKey(target));
  }
  assert.deepEqual(repeats.sort(),all.map(item=>item.target).sort());
  await click("#primary");
  assert.equal(await text("status"),"0 / 10 correct");
  assert.match(await text("detail"),/Original 0\/10/);
  assert.equal(await find("#pairs [data-question]").count(),10);
  await play("#primary");
  assert.equal(await text("counter"),"Note 1 / 10");
  assert.equal(await text("score"),"0 right");
  await click("#language");
  await find("body").evaluate(()=>cove.sql.query("SELECT language FROM pitch_settings"));
  assert.equal(await find("html").getAttribute("lang"),"zh-CN");
  await page.reload();
  await find("#language:enabled").waitFor();
  assert.equal(await find("html").getAttribute("lang"),"zh-CN");
  await click("#language");
  await find("#primary").waitFor();
  assert.equal(await text("status"),"Match the note");
  assert.equal(await find("#mistakes").isVisible(),false);
  assert.deepEqual(errors,[]);
});

test("Pitch inline view replays only the frozen selection (simulated SDK)", async t => {
  const read = name=>fs.readFileSync(path.join(cwd,"package",name),"utf8");
  const browser = await chromium.launch({
    executablePath:process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    args:["--mute-audio"]
  });
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:530,height:420}});
  page.setDefaultTimeout(3000);
  await page.setContent(read("inline.html").replace(/<link[^>]*>|<script[^>]*><\/script>/g,""));
  for (const name of ["style.css","inline.css"]) await page.addStyleTag({content:read(name)});
  for (const name of ["music.js","results.js"]) await page.addScriptTag({content:read(name)});
  await page.evaluate(()=>{
    const live = {
      completed:1780192200000, originalHits:null,
      answers:[60,67,65,62,69,72,71,64,60,69].map((target,i)=>({
        number:i+1,target,choice:i===0 ? 62 : i===5 ? 69 : target
      }))
    };
    const items = [resultItem(live,"en")];
    live.answers.forEach(item=>item.choice=item.target);
    items.push(resultItem(live,"zh"));
    const context={surface:"inline",readOnly:true,snapshot:{items}};
    window.cove={ready:Promise.resolve(),supports:()=>false,ui:{getContext:()=>context,onContextChange:fn=>window.redraw=fn}};
    const start=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(...args){window.lastHz=this.frequency.value;start.apply(this,args);};
  });
  await page.addScriptTag({content:read("inline.js")});
  const score = page.locator("#card-score");
  assert.equal(await score.innerText(),"8 / 10");
  assert.equal(await page.locator("#pairs div").count(),2);
  if (process.env.PITCH_TEST_IMAGES) await page.screenshot({path:path.join(process.env.PITCH_TEST_IMAGES,"card.png")});
  await page.locator('[data-question="1"] [data-part="choice"]').click();
  assert.ok(Math.abs(await page.evaluate(()=>window.lastHz)-293.6648)<.001);
  await page.locator('[data-question="1"] [data-part="target"]').click();
  assert.ok(Math.abs(await page.evaluate(()=>window.lastHz)-261.6256)<.001);
  await page.setViewportSize({width:320,height:600});
  await page.locator("html").evaluate(el=>el.dataset.coveTheme="dark");
  assert.equal(await page.evaluate(()=>document.body.scrollWidth),320);
  if (process.env.PITCH_TEST_IMAGES) await page.screenshot({path:path.join(process.env.PITCH_TEST_IMAGES,"card-small.png")});
  await page.locator("#next").click();
  assert.equal(await score.innerText(),"10 / 10");
  assert.equal(await page.locator("html").getAttribute("lang"),"zh-CN");
  await page.locator("#previous").click();
  assert.equal(await score.innerText(),"8 / 10");
  await page.evaluate(()=>window.redraw({snapshot:{items:[{content:"<script>untrusted</script>"}]}}));
  assert.ok(await page.locator("#error").isVisible());
  assert.ok(await score.isHidden());
});
