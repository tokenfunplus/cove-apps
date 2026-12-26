import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const root=new URL('../apps/cove/hourwire/versions/0.6.1/package/',import.meta.url);
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
try {
  // A single offline origin allows pixel comparisons on the real masked cutouts.
  const origin='https://hourwire.invalid';
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==origin || url.pathname==='/cove-sdk.js')return route.abort();
    return route.fulfill({path:fileURLToPath(new URL('.'+url.pathname,root))});
  });
  await page.goto(origin+'/index.html');
  const count=await page.evaluate(async()=>{
    const cities=HourCities.list.filter(city=>HourSky.hasLandmark(city));
    const canvas=document.createElement('canvas');
    const c=canvas.getContext('2d',{willReadFrequently:true});
    function load(city){
      return new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error('Missing artwork for '+city.id)),5000);
        function read(){
          const tile=HourSky.landmark(city,read);
          if(!tile)return;
          clearTimeout(timeout);
          resolve(tile);
        }
        read();
      });
    }
    for(const city of [...cities,{id:'generic'}]){
      const tile=await load(city);
      const {width,height}=tile.day;
      canvas.width=width;
      canvas.height=height;
      const check=(ok,message)=>{if(!ok)throw Error(city.id+' '+message)};
      const pixels=()=>c.getImageData(0,0,width,height).data;
      c.drawImage(tile.day,0,0);
      const mask=pixels();
      // Read the lighting layer in isolation. No light may escape into the sky.
      function exposure(elevation){
        c.clearRect(0,0,width,height);
        c.globalAlpha=.75;
        HourLights.draw(c,city.id,tile,{elevation});
        check(c.globalAlpha===.75,'changed the parent opacity');
        const p=pixels();
        let total=0;
        for(let i=3;i<p.length;i+=4){
          if(!mask[i]&&p[i])throw Error(city.id+' leaked light outside the silhouette');
          total+=p[i];
        }
        return total;
      }
      const stages=[15,3,-3,-14].map(exposure);
      check(new Set(stages).size===4,'missing a twilight stage');
      check(stages[3]>0,'missing night lights');
      check(exposure(-3)===stages[2]&&exposure(15)===stages[0],'lighting drift after rewinding');
    }
    return cities.length;
  });
  assert.ok(count>=35);
  console.log('Hourwire verified reversible twilight lighting on '+count+' landmarks and the fallback.');
} finally {
  await browser.close();
}
