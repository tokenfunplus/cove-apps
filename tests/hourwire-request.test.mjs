import test from 'node:test';
import assert from 'node:assert/strict';
import '../apps/cove/hourwire/versions/0.6.1/package/cities.js';
import '../apps/cove/hourwire/versions/0.6.1/package/time.js';
import '../apps/cove/hourwire/versions/0.6.1/package/plan-time.js';
import '../apps/cove/hourwire/versions/0.6.1/package/intent.js';
import '../apps/cove/hourwire/versions/0.6.1/package/options.js';
import '../apps/cove/hourwire/versions/0.6.1/package/request.js';

const {prepare,promptFor,reconcile,proposal}=HourRequest;
const MIN=60_000;
const ctx={
  now:Date.parse('2026-12-26T07:00Z'),ms:Date.parse('2026-12-29T13:30Z'),
  cities:['shanghai','london','new-york'].map(id=>({...HourCities.get(id),alias:'private',hours:[521,1300]})),
  duration:45,anchor:0,lang:'en',h12:false
};
const options=[0,1,2].map(i=>({ms:ctx.ms+(i-1)*86400000-15*MIN,duration:45}));
const run=(q,reply)=>reconcile(prepare(q,ctx),JSON.stringify(reply),ctx);

test('a relative move never takes a new meeting length, date, zone or city list from the model',()=>{
  const q='\u521a\u624d\u8f6c\u8fc7\u4e86\uff0c\u4ece\u73b0\u5728\u8868\u76d8\u7684\u4f4d\u7f6e\u5f80\u56de\u632a\u4e00\u523b\u949f\u3002';
  const expected={kind:'shift',minutes:-15};
  for(const reply of [
    {kind:'shift',minutes:-60},{kind:'shift',minutes:15},{kind:'find',duration:15},
    {kind:'at',minute:1275,date:'2026-12-31',source:'tokyo'},{kind:'check'},
    {kind:'duration',duration:15},{kind:'shift',minutes:-15,duration:15},{},null
  ]){
    const result=run(q,reply);
    assert.equal(result.source,'corrected');
    assert.deepEqual(result.intent,expected);
    const plan=proposal(result.intent,ctx,options);
    assert.equal(plan.slot.ms,ctx.ms-15*MIN);
    assert.equal(plan.slot.duration,45);
    assert.deepEqual(plan.slots,options);
    assert.deepEqual(plan.cities.map(c=>c.id),ctx.cities.map(c=>c.id));
    assert.equal(plan.anchor,ctx.anchor);
  }
  assert.equal(run(q,expected).source,'AI');
});

test('calendar and weekday come from the source city, not a guessed model date or the demo dial',()=>{
  const q='Are you available next Friday at 3 PM Eastern?';
  for(const date of ['2027-06-17','2027-01-02','2027-02-29','']){
    const result=run(q,{kind:'at',source:'new-york',minute:900,date});
    assert.equal(result.source,'corrected');
    const plan=proposal(result.intent,ctx,options);
    assert.equal(plan.anchor,2);
    assert.deepEqual(plan.slot,{ms:Date.parse('2027-01-01T20:00Z'),duration:45});
  }
  const same=run(q,{minute:900,date:'2027-01-01',source:'new-york',kind:'at'});
  assert.equal(same.source,'AI');
});

test('duration edits keep the current instant and saved options, selection preserves its own duration',()=>{
  const change=run('Change duration to 25 minutes',{kind:'shift',minutes:25});
  assert.deepEqual(change.intent,{kind:'duration',duration:25});
  const plan=proposal(change.intent,ctx,options);
  assert.deepEqual(plan.slot,{ms:ctx.ms,duration:25});
  assert.deepEqual(plan.slots,options);
  assert.deepEqual(proposal(run('Choose B',{kind:'pick',index:0}).intent,ctx,options).slot,options[1]);
  assert.throws(()=>proposal({kind:'pick',index:2},ctx,options.slice(0,2)),/available/);
  assert.throws(()=>HourOptions.plan({kind:'duration',duration:181},ctx),/180/);
});

test('extra or missing constraints cannot narrow a search, and conflict checks never become edits',()=>{
  const q='Find a 45 minute meeting in Shanghai, London and New York next week.';
  const given=prepare(q,ctx);
  assert.equal(given.date,'2026-12-28');
  for(const patch of [{duration:40},{period:'morning'},{days:3},{source:'tokyo'},{ids:['shanghai']},{date:undefined}]){
    const result=run(q,{...given,...patch});
    assert.equal(result.source,'corrected');
    assert.deepEqual(result.intent,given);
  }
  assert.deepEqual(run('Who has a conflict?',{kind:'shift',minutes:60}).intent,{kind:'check'});
});

test('model-only suggestions require review, uncertainties cannot change the dial, prompts omit private data',()=>{
  const q='Could we catch up over coffee?';
  assert.equal(prepare(q,ctx),null);
  assert.equal(run(q,{kind:'shift',minutes:20}).review,true);
  assert.throws(()=>run(q,{}),/unconfirmed/);
  assert.throws(()=>prepare('Move it later',ctx));
  assert.throws(()=>prepare('Move 15 minutes earlier or 30 minutes later',ctx));
  assert.throws(()=>prepare('New York 2027-03-13 Sunday at 10am',ctx));
  const text='30 minutes later';
  const prompt=promptFor(text,ctx,prepare(text,ctx));
  assert.doesNotMatch(prompt,/private|521|1300/);
  assert.match(prompt,/Details {"minutes":30}/);
  assert.match(prompt,/"minute":1290/);
  const checked=reconcile(prepare(text,ctx),'unexpected text',ctx);
  assert.equal(checked.reason,'unreadable');
  assert.deepEqual(checked.intent,{kind:'shift',minutes:30});
});
