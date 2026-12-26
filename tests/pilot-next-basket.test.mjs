import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';

const read = file=>fs.readFileSync(new URL('../apps/cove/next-basket/versions/1.0.0/package/'+file,import.meta.url),'utf8');
const Basket = vm.runInNewContext(read('basket.js')+'; Basket');
test('two baseline and four trial weeks produce a descriptive comparison',()=>{
  const fixture=Basket.fixture();
  const result=Basket.compare(fixture);
  assert.equal(result.before,400);
  assert.equal(result.after,300);
  assert.equal(result.label,'25% less');
  assert.equal(Basket.csv(fixture).split('\r\n').length,7);
  assert.doesNotMatch(Basket.summary(fixture),/Bought too much|Left over/);
  fixture.changed=true;
  assert.equal(Basket.compare(fixture).label,undefined);
});
test('missing and measured zeros are distinct',()=>{
  const fixture=Basket.fixture();
  fixture.weeks[0]={week:1,status:'missing',grams:null};
  assert.equal(Basket.compare(fixture).measured,5);
  assert.equal(Basket.compare(fixture).label,undefined);
  fixture.weeks[0]={week:1,status:'zero',grams:0};
  fixture.weeks[1]={week:2,status:'zero',grams:0};
  assert.equal(Basket.compare(fixture).label,'+300 g/week');
  assert.equal(Basket.baselineReady(fixture.weeks),true);
});
test('speech recognizes explicit grams and withholds ambiguous amounts',()=>{
  assert.equal(Basket.parseSpeech('100 grams of spinach, bought too much').grams,100);
  assert.equal(Basket.parseSpeech('100 grams of spinach, bought too much').reason,'Bought too much');
  for(const text of ['100 g and 50 g','2 kg','1,200 g','3 tomatoes','-1 g'])assert.equal(Basket.parseSpeech(text).grams,undefined);
});
test('SQLite saves are idempotent and concurrent changes cannot silently overwrite a run',()=>{
  const db=new DatabaseSync(':memory:');
  const steps=vm.runInNewContext(read('schema.js')+'; migrationSteps');
  assert.equal(JSON.stringify(steps),JSON.stringify(JSON.parse(read('cove-startup.json')).steps));
  for(const step of steps)for(const {sql} of step)db.exec(sql);
  const plan={...Basket.fixture(),run:'test',revision:0};
  for(let i=0;i<2;i++)db.prepare(Basket.insert).run(...Basket.params(plan,'same'));
  assert.throws(()=>db.prepare(Basket.insert).run(...Basket.params(plan,'stale')));
  const list=db.prepare(Basket.latest).all();
  assert.equal(list.length,1);
  assert.equal(Basket.compare(Basket.unpack(list[0])).label,'25% less');
  db.close();
});
