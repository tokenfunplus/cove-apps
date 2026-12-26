import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';

const read = file => fs.readFileSync(new URL('../apps/cove/wattline/versions/1.0.0/package/'+file, import.meta.url),'utf8');
const Watt = vm.runInNewContext(read('math.js')+'; Watt');
const sample = structuredClone(Watt.sample);
test('normalization separates length and rate changes without intermediate rounding',()=>{
  const result = Watt.compare(sample,true);
  assert.equal(result.totalChange,'+6.1%');
  assert.equal(result.dailyChange,'-10%');
  assert.equal(result.lengthEffect,50);
  assert.equal(result.rateEffect,-33);
  assert.equal(result.net,17);
  const zero = structuredClone(sample);
  zero[0].usage='0';
  assert.equal(Watt.compare(zero,true).dailyChange,'+9 kWh/day');
  assert.ok(!Watt.summary(sample).includes('Home'));
});
test('invalid comparisons withhold the verdict',()=>{
  for (const patch of [{meter:'Different'},{kind:'cumulative'},{kind:'other'},{reading:'unknown'},{reading:'estimated'},{days:'0'},{days:'34'},{usage:'1,234'},{usage:'-1'},{start:'2026-02-30'}, {start:'2026-02-28',end:'2026-04-01'}]) {
    const pair=[sample[0],{...sample[1],...patch}];
    assert.ok(Watt.compare(pair,true).error,JSON.stringify(patch));
    assert.throws(()=>Watt.csv(pair));
  }
  assert.ok(Watt.compare(sample,false).error);
  assert.ok(Watt.cumulative('Meter reading'));
  assert.equal(Watt.candidate('Current reading kWh'),'');
  assert.equal(Watt.candidate('Consumption kWh'),'usage');
  assert.match(Watt.csv(sample.map(v=>({...v,meter:'=unsafe'}))),/"'=unsafe"/);
});
test('the actual startup schema stores confirmed pairs and de-duplicates interrupted saves',()=>{
  const db=new DatabaseSync(':memory:');
  const steps=vm.runInNewContext(read('schema.js')+'; migrationSteps');
  assert.equal(JSON.stringify(steps),JSON.stringify(JSON.parse(read('cove-startup.json')).steps));
  for(const step of steps)for(const {sql} of step) db.exec(sql);
  for(let i=0;i<2;i++)for(const {sql,params} of Watt.statements(sample,'repeat')) db.prepare(sql).run(...params);
  const records=db.prepare(Watt.query).all();
  assert.equal(records.length,1);
  assert.equal(Watt.summary(Watt.unpack(records[0])),Watt.summary(sample));
  assert.equal(db.prepare('SELECT count(*) AS n FROM bills').get().n,2);
  db.close();
});
