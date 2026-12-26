import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';

const read = file => fs.readFileSync(new URL('../apps/cove/petal-press/versions/1.0.0/package/'+file,import.meta.url),'utf8');
const Seasons=vm.runInNewContext(read('seasons.js')+'; Seasons');
const Tokyo=vm.runInNewContext(read('tokyo.js')+'; Tokyo');
test('the ten JMA intervals use civil dates across month boundaries',()=>{
  assert.deepEqual(Array.from(Tokyo.rows,v=>Seasons.elapsed(v.start,v.end)),[10,12,7,6,8,8,7,8,6,6]);
  assert.equal(Seasons.elapsed('2024-02-28','2024-03-01'),2);
  assert.ok(Number.isNaN(Seasons.elapsed('2023-02-29','2023-03-01')));
  assert.match(Tokyo.source,/Japan Meteorological Agency/);
});
const first={token:'one',tree_id:'Bridge',observed_on:'2024-03-11',stage:'First seen',note:'Private note',photo_id:'photo',cutout_id:''};
const second={...first,observed_on:'2024-03-21',token:'two',stage:'In full flower'};
test('personal entries remain separate across years and trees',()=>{
  const groups=Seasons.group([second,first,{...first,tree_id:'Park'},{...first,observed_on:'2025-03-11'}]);
  assert.equal(groups.size,3);
  const summary=Seasons.summary(groups.get(Seasons.key(first)));
  assert.match(summary,/10 days between visits/);
  assert.doesNotMatch(summary,/Private|photo/);
  assert.match(Seasons.summary([first]),/One visit/);
  assert.ok(Seasons.valid(first,'2023-12-31'));
  assert.ok(Seasons.valid({...first,stage:''},'2025-04-11'));
});
test('phone startup and Mac migration match, retries and duplicate visits are safe',()=>{
  const steps=vm.runInNewContext(read('schema.js')+'; migrationSteps');
  assert.equal(JSON.stringify(steps),JSON.stringify(JSON.parse(read('cove-startup.json')).steps));
  const db=new DatabaseSync(':memory:');
  for(const step of steps)for(const {sql} of step) db.exec(sql);
  for (const v of [first,second,second]) db.prepare(Seasons.insert).run(...Seasons.params(v));
  assert.throws(()=>db.prepare(Seasons.insert).run(...Seasons.params({...first,token:'other'})));
  assert.equal(db.prepare(Seasons.recent).all().length,2);
  db.close();
});
