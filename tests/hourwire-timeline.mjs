import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const url=new URL('../apps/cove/hourwire/versions/0.6.1/package/index.html',import.meta.url);
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
try {
  const page=await browser.newPage({viewport:{width:320,height:670},hasTouch:true,timezoneId:'Asia/Shanghai'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await page.goto(url.href);
  const slider=page.locator('.hp-slider');
  const stamp=async expected=>assert.equal(await page.locator('.hp-stamp').textContent(),expected);
  const key=async (press,expected)=>{await slider.press(press);await stamp(expected)};
  const activeDay=()=>page.locator('.hp-day[aria-pressed=true]').getAttribute('data-date');
  const cdp=await page.context().newCDPSession(page);
  async function touch(type,...touchPoints){
    // Chromium can acknowledge a move before its coalesced pointer event arrives.
    if(type==='touchMove')await slider.evaluate(e=>{
      e.moved=false;
      e.addEventListener('pointermove',()=>{e.moved=true},{once:true});
    });
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    if(type==='touchMove')await page.waitForFunction(()=>document.querySelector('.hp-slider').moved);
  }

  async function drag() {
    const box=await slider.boundingBox();
    const point=(fraction,id=1)=>({id,x:box.x+box.width*fraction,y:box.y+box.height/2});
    await touch('touchStart',point(.5));
    await stamp('12:00');
    await touch('touchMove',point(.75));
    await stamp('18:00');
    await touch('touchEnd');
    await stamp('18:00');

    // A second finger cannot replace the owner or its rollback instant.
    await touch('touchStart',point(.5));
    await touch('touchStart',point(.5),point(.125,2));
    await touch('touchMove',point(.5),point(.25,2));
    await stamp('12:00');
    await touch('touchMove',point(.625),point(.25,2));
    await stamp('15:00');
    await touch('touchCancel');
    await stamp('18:00');
    assert.equal(await slider.getAttribute('aria-valuenow'),'1080');
  }

  const cases=[
    ['2027-03-14T06:45Z',23], // New York spring gap
    ['2027-11-07T05:45Z',25], // New York repeated hour
    ['2027-06-12T12:00Z',24],
    ['2027-06-12T12:00Z',24]
  ];
  for(const theme of ['light','dark']){
    await page.emulateMedia({colorScheme:theme,reducedMotion:theme==='dark'?'reduce':'no-preference'});
    for(const [index,[when,hours]] of cases.entries()){
      const cities=['new-york','london','tokyo','kathmandu'].slice(0,index+1).map(id=>({id,hours:null,alias:''}));
      const group={title:'',anchor:hours===24?2:0,preview:Date.parse(when),duration:30,cities};
      await page.evaluate(group=>localStorage.setItem('cove.hourwire.v1',JSON.stringify({
        active:0,groups:[group],lang:'en',theme:'auto',h12:false
      })),group);
      await page.reload();
      await page.locator('#mode').tap();
      await page.locator('.planner-open:visible').tap();
      await slider.waitFor();
      assert.equal(await page.locator('html').getAttribute('data-tone'),theme);
      assert.equal(await page.locator('.hp-track').count(),cities.length);
      assert.equal(await slider.getAttribute('aria-valuemax'),String(hours*60-1));
      if(hours!==24){
        await stamp('01:45');
        await key('ArrowRight',hours===23?'03:00':'01:00');
        assert.equal(await slider.getAttribute('aria-valuenow'),'120');
        if(hours===25)assert.match(await slider.getAttribute('aria-valuetext'),/UTC.05:00/);
        await key('ArrowLeft','01:45');
        if(hours===25)assert.match(await slider.getAttribute('aria-valuetext'),/UTC.04:00/);
      }else{
        await stamp('21:00');
        await drag();
        await key('Shift+ArrowRight','19:00');
        await key('Shift+ArrowLeft','18:00');
        await key('Home','00:00');
        await key('ArrowLeft','23:45');
        assert.equal(await activeDay(),'2027-06-11');
        await key('ArrowRight','00:00');
        assert.equal(await activeDay(),'2027-06-12');
      }
      // Slanted art extends past the slider's time scale into the margins.
      // Check its visible bounds and ensure no scroll container pans sideways.
      const overflow=await page.locator('html,.hp-dialog,.hp-view,.hp-slider,.hp-stamp,.hp-grip,.hp-track canvas,.hp-trim').evaluateAll(nodes=>
        nodes.filter(node=>{
          const box=node.getBoundingClientRect();
          const scrolls=node.matches('html,.hp-dialog,.hp-view,.hp-stamp')&&node.scrollWidth>node.clientWidth+1;
          return box.left< -1||box.right>innerWidth+1||scrolls;
        }).map(node=>node.className||node.tagName));
      assert.deepEqual(overflow,[],theme+' with '+cities.length+' cities');
      if(theme==='dark')assert.equal(await slider.evaluate(e=>e.getAnimations({subtree:true}).length),0);
    }
  }
  // A multi-hour overlap need not begin on a quarter hour. Preserve its
  // exact edges on tap, keyboard, and a no-op grip press on a small display.
  const openGroup=async hours=>{
    const cities=hours.map((h,i)=>({id:['new-york','london','tokyo'][i],hours:h,alias:''}));
    const group={title:'',anchor:2,preview:Date.parse('2027-06-12T09:30Z'),duration:30,cities};
    await page.evaluate(group=>localStorage.setItem('cove.hourwire.v1',JSON.stringify({
      active:0,groups:[group],lang:'en',theme:'auto',h12:false
    })),group);
    await page.reload();
    await page.locator('#mode').tap();
    await page.locator('.planner-open:visible').tap();
    await slider.waitFor();
  };
  await openGroup([[300,720],[640,840],[1080,1400]]);
  const pick=page.locator('.hp-pick');
  assert.equal(await pick.textContent(),'18:40 – 21:30');
  await pick.tap();
  await stamp('18:40');
  await page.locator('.hp-grip').tap();
  await stamp('18:40');
  await key('End','23:45');
  await key('Enter','21:30');
  await openGroup([[240,1090],[540,1310],[1200,600]]);
  assert.equal(await pick.count(),2);
  await pick.first().tap();
  await stamp('05:20');
  await pick.last().tap();
  await stamp('20:00');
  assert.deepEqual(errors,[]);
  console.log('Hourwire timeline passed touch, cancellation, keyboard, midnight, DST and 320 px checks.');
}finally{
  await browser.close();
}
