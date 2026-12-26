import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
const root=new URL('../apps/cove/hourwire/versions/0.6.1/package/',import.meta.url);
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
try{
  const page=await browser.newPage({viewport:{width:1600,height:1000},hasTouch:true,timezoneId:'Asia/Tokyo'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(4500);
  const origin='https://hourwire.invalid';
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==origin||url.pathname==='/cove-sdk.js')return route.abort();
    return route.fulfill({path:fileURLToPath(new URL('.'+url.pathname,root))});
  });
  await page.clock.install({time:new Date('2027-06-12T11:59:00Z')});
  await page.clock.pauseAt(new Date('2027-06-12T12:00:00Z'));
  const tick=ms=>page.clock.runFor(ms);
  const turn=page.locator('#turn');
  const clocks=()=>page.locator('.cityTime span').allTextContents();
  const value=async()=>Number(await turn.getAttribute('aria-valuenow'));
  const readWire=()=>page.locator('#wires path').first().getAttribute('d');
  const key=async k=>{await page.keyboard.press(k);await tick(540)};
  const undo=()=>key('Control+z');
  const click=s=>page.locator(s).click();
  const cdp=await page.context().newCDPSession(page);
  // Give the browser timestamps as well as a frame clock so gesture speed
  // does not depend on system load, screenshot overhead or frame batching.
  let stamp=Date.now()/1000;
  async function mouse(type,x,dt=20){
    stamp+=dt/1000;
    const a=Math.asin((x-758)/2550);
    const y=745+2550*(1-Math.cos(a));
    await cdp.send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,
      clickCount:type==='mouseMoved'?0:1,timestamp:stamp});
    if(type!=='mouseReleased')await tick(dt);
  }
  const press=(x=758)=>mouse('mousePressed',x);
  const move=(x,dt)=>mouse('mouseMoved',x,dt);
  const release=(x,dt)=>mouse('mouseReleased',x,dt);
  const flick=async()=>{
    await press();
    for(const x of [814,870,926,982])await move(x,16);
    await release(982,3);
  };
  await page.goto(origin+'/index.html#example');
  await tick(400);
  assert.deepEqual(await clocks(),['08:00','13:00','21:00']);
  const wire=await readWire();
  assert.equal(await page.locator('.primary-action:visible span').textContent(),'Find a time');

  // Regression: the old extra roll selected 15:30 over the printed 15.
  await page.locator('.cityName').nth(1).click();
  await press();
  for(const x of [870,975,1080,1184,1292])await move(x,85);
  assert.deepEqual(await clocks(),['10:00','15:00','23:00']);
  await release(1292,10);
  await tick(520);
  assert.equal(await value(),15*60);
  await undo();
  await undo();
  assert.equal(await readWire(),wire);
  // A pause at the end of a quick drag suppresses the throw.
  await press();
  for(const x of [814,870,926,982])await move(x,16);
  await tick(160);await release(982,160);await tick(500);
  assert.equal(await value(),21*60+45);
  await undo();

  // A deliberate flick continues, moves through intermediate ticks, settles
  // on the grid and takes exactly one undo, with no late timer mutation.
  await flick();
  const releaseTime=await value();
  await tick(80);
  const moving=await value();
  await tick(710);
  const settled=await value();
  assert.equal(releaseTime,21*60+45);
  assert.ok(moving>releaseTime&&settled>=moving,'The grip did not coast');
  assert.equal(settled%15,0);
  assert.equal(await readWire(),wire);
  await undo();assert.equal(await value(),1260);
  await flick();await tick(64);
  const caught=await value();
  await press();await release(758);await tick(760);
  assert.equal(await value(),caught);
  await undo();assert.equal(await value(),1260);
  await flick();await tick(48);await key('Escape');
  assert.equal(await value(),1260);
  assert.equal(await readWire(),wire);

  // The physical sky advances between detents, then returns to exactly the
  // same ink after a cancelled gesture. Sample only the top illustration.
  const signature=()=>page.locator('#sky').evaluate(canvas=>{
    const small=document.createElement('canvas');
    small.width=150;small.height=42;
    const c=small.getContext('2d');
    c.drawImage(canvas,0,0,canvas.width,canvas.height*.45,0,0,150,42);
    return small.toDataURL();
  });
  const baseline=await signature();
  await press();await move(780,32);
  assert.equal(await value(),1260);
  assert.notEqual(await signature(),baseline);
  await move(207,95);await tick(150);
  assert.equal(await value(),19*60);
  assert.equal(await page.locator('.edit use').last().getAttribute('href'),'#i-low');
  await key('Escape');await release(207);
  assert.equal(await signature(),baseline);

  // A single tap selects immediately. The sky should sweep into dusk
  // instead of cutting directly from a full night to the last frame.
  await page.mouse.click(211,876);
  assert.equal(await value(),19*60);
  const departure=await signature();
  await tick(95);
  const twilight=await signature();
  await tick(460);
  assert.notEqual(departure,twilight);
  assert.notEqual(await signature(),twilight);
  await undo();
  assert.equal(await signature(),baseline);

  await page.emulateMedia({reducedMotion:'reduce'});
  await flick();
  assert.equal(await value(),1305);
  assert.equal(await readWire(),wire);
  await tick(800);
  assert.equal(await value(),1305);
  await undo();
  await click('#planner');
  await click('.hp-footer .hp-main');
  assert.equal(await page.locator('.primary-action:visible b').textContent(),'Draft invite');
  await click('#invite');
  assert.match(await page.locator('.hw-invite ul').textContent(),/21:00.*21:30/);
  await key('Escape');
  await key('ArrowRight');
  assert.equal(await page.locator('.primary-action:visible span').textContent(),'Find a time');
  await page.setViewportSize({width:390,height:844});
  await tick(64);
  const box=await turn.boundingBox();
  const touchPoint=f=>({x:box.x+box.width*f/1600,y:box.y+box.height*.34,id:4});
  const touch=async(type,points)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});await tick(48)};
  await touch('touchStart',[touchPoint(758)]);
  await touch('touchMove',[touchPoint(1033)]);
  await touch('touchEnd',[]);
  assert.equal(await value(),22*60+15);
  await touch('touchStart',[touchPoint(758)]);
  await touch('touchMove',[touchPoint(500)]);
  await touch('touchCancel',[]);
  assert.equal(await value(),22*60+15);
  assert.deepEqual(errors,[]);
  console.log('Hourwire precise pulls, coasting, catch, rollback, sky motion, reduced motion, next action and touch passed.');
}finally{
  await browser.close();
}
