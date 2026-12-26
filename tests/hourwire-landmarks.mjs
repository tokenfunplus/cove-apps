import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const root=new URL('../apps/cove/hourwire/versions/0.6.1/package/',import.meta.url);
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
try {
  // Fulfill from disk at one origin so Chromium permits pixel reads. No server or SDK.
  const origin='https://hourwire.invalid';
  const page=await browser.newPage({offline:true,serviceWorkers:'block',timezoneId:'Asia/Shanghai'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==origin){
      errors.push('Unexpected external resource');
      return route.abort();
    }
    if(url.pathname==='/cove-sdk.js')return route.abort();
    return route.fulfill({path:fileURLToPath(new URL('.'+url.pathname,root))});
  });
  await page.goto(origin+'/index.html');
  await page.waitForSelector('#surface:not([inert]) .cityTime');
  const ids=await page.evaluate(async()=>{
    const sky=HourSky;
    const cities=HourCities.list.filter(city=>sky.hasLandmark(city));
    const others=HourCities.list.filter(city=>!sky.hasLandmark(city));
    if(!cities.length)throw Error('Missing illustrated cities');
    if(others.length<2)throw Error('Expected two cities without landmarks');

    function load(city){
      return new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error('Missing sprite for '+city.id)),5000);
        function read(){
          const pair=sky.landmark(city,read);
          if(!pair)return;
          clearTimeout(timeout);
          resolve(pair);
        }
        read();
      });
    }

    const thumb=document.createElement('canvas');
    thumb.width=64;thumb.height=40;
    const ctx=thumb.getContext('2d');
    function signature(canvas){
      ctx.clearRect(0,0,thumb.width,thumb.height);
      ctx.drawImage(canvas,0,0,thumb.width,thumb.height);
      return thumb.toDataURL();
    }
    async function inspect(city){
      const {day,dark}=await load(city);
      const check=(ok,detail)=>{if(!ok)throw Error(city.id+': '+detail)};
      const {width:w,height:h}=day;
      check(w>0&&h>0&&dark.width===w&&dark.height===h,'invalid layer dimensions');
      const pixels=canvas=>canvas.getContext('2d').getImageData(0,0,w,h).data;
      const a=pixels(day),b=pixels(dark);
      const rows=new Uint8Array(h),columns=new Uint8Array(w);
      let filled=0;
      for(let i=0;i<w*h;i++){
        const alpha=4*i+3;
        check(Math.abs(a[alpha]-b[alpha])<=1,'night ink extends outside the daytime silhouette');
        if(a[alpha]<128)continue;
        rows[Math.floor(i/w)]=columns[i%w]=1;
        filled++;
      }
      check(filled>0&&filled<w*h,'empty or unmasked sprite');
      // Empty margins are fine. An empty row between pieces often means part
      // of a neighboring skyline was copied from the sheet.
      for(const axis of [rows,columns]){
        const span=axis.subarray(axis.indexOf(1),axis.lastIndexOf(1)+1);
        check(!span.includes(0),'gap or disconnected strip inside sprite bounds');
      }
      const daylight=signature(day),night=signature(dark);
      check(daylight!==night,'day and night are identical');
      return [daylight,night];
    }

    const fallback=await inspect(others[0]);
    const seen=new Map(fallback.map(layer=>[layer,'fallback']));
    let first;
    for(const city of cities){
      const pair=await inspect(city);
      for(const layer of pair){
        if(seen.has(layer))throw Error(city.id+' duplicates a layer of '+seen.get(layer));
        seen.set(layer,city.id);
      }
      first??=pair;
    }
    // Revisit both entries after cycling past the eight-tile cache.
    const reloaded=await inspect(cities[0]),other=await inspect(others[1]);
    if(first.some((layer,i)=>layer!==reloaded[i]))throw Error('First landmark changed after cache turnover');
    if(fallback.some((layer,i)=>layer!==other[i]))throw Error('Missing neutral skyline fallback');
    return cities.map(city=>city.id);
  });
  for(const city of ['guangzhou','hangzhou','toronto','dubai'])assert.ok(ids.includes(city),'Missing '+city);
  assert.ok(ids.length>=31,'Expected at least 31 illustrated cities, found '+ids.length);
  await page.setViewportSize({width:320,height:690});
  await page.locator('#add').click();
  const filter=page.locator('.hw-pick-landmarks'), input=page.locator('.hw-pick-query');
  const options=page.locator('.hw-pick-list [role=option]');
  assert.ok(await options.count()>ids.length);
  await filter.click();
  assert.equal(await options.count(),ids.length);
  await page.waitForSelector('.hw-pick-portrait canvas');
  assert.ok(await page.locator('.hw-pick-portrait canvas').count()<ids.length);
  await input.fill('Guangzhou');
  await page.waitForSelector('#hw-pick-guangzhou canvas');
  assert.equal(await options.count(),1);
  assert.ok(await page.locator('.hw-pick-list').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await input.fill('Kathmandu');
  assert.equal(await options.count(),0);
  await filter.click();
  assert.equal(await options.count(),1);
  await input.fill('Dubai');
  await input.press('Enter');
  await page.waitForSelector('.hw-pick-dialog',{state:'detached'});
  assert.ok((await page.locator('.cityName').allTextContents()).includes('Dubai'));
  assert.deepEqual(errors,[]);
  console.log('Hourwire verified '+ids.length+' offline landmark pairs, cache turnover and neutral fallback.');
} finally {
  await browser.close();
}
