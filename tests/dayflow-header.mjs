import assert from 'node:assert/strict';
import {browser,open,errors,db} from './dayflow-browser.mjs';

try{
  const page=await open(390,655);
  const issues=[];
  const sizes=[[390,655],[320,468],[360,550],[375,551],[390,680],[390,681],[430,826],[600,640],[740,350]];
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    for(const chinese of [false,true]){
      const results=await page.evaluate(chinese=>{
        ctx.phone=true;zh=chinese;day=TODAY;
        rows=[{id:'team',kind:'meeting',day,name:'Meeting',start:900,dur:60,lock:true,done:false}];
        const result=[];
        const read=label=>{
          const h=document.querySelector('header'),r=h.getBoundingClientRect(),title=$('heading').getBoundingClientRect();
          const action=$('actions').getBoundingClientRect();
          result.push({label,top:r.top,height:r.height,x:title.left,mid:title.y+title.height/2,right:action.right,
            overflow:Math.max(0,h.scrollWidth-h.clientWidth,Math.round(action.right-innerWidth))});
        };
        go(TODAY);read('today');
        go(TODAY+1);read('tomorrow');
        go(TODAY-1);read('yesterday');
        go(TODAY);action('focus');read('now');
        action('extend:team:15');read('extend');
        action('compare');read('compare');
        action('original');read('original');
        action('cancel');read('cancel');
        saving=true;notice('Saving on Mac…');read('saving');
        saving=false;notice('Check the connection','checkFresh','Try again');read('retry');
        notice();read('saved');
        return result;
      },chinese);
      const initial=results[0];
      for(const r of results){
        if(r.overflow||r.top!==initial.top||r.height!==initial.height||Math.abs(r.mid-initial.mid)>0.5||r.x!==initial.x)
          issues.push({width,height,chinese,...r});
      }
      assert.equal(initial.height,52);
    }
  }
  // Exercise real dock taps after changing the available height.
  for(const height of [844,655,468,710]){
    await page.setViewportSize({width:390,height});
    await page.tap('#dock [data-act=today]');
    await page.waitForSelector('#dock [data-act=today][aria-pressed=true]');
    await page.tap('#dock [data-act=focus]');
    await page.waitForSelector('.subject');
    await page.tap('#actions [data-act=replan]');
    await page.waitForSelector('#compare:visible');
    await page.tap('#mobile');
    await page.waitForSelector('.subject');
  }
  assert.deepEqual(errors,[]);
  assert.equal(issues.length,0,JSON.stringify(issues.slice(0,4)));
  console.log('Stable header across '+sizes.length+' phone and compact sizes in both languages.');
}finally{await browser.close();db.close()}
