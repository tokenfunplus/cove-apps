import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

function load(residents){
 const host=vm.createContext({Path2D:class {constructor(path){this.path=path}}});
 host.window=host;
 const scripts=['coastal','abyssal','species','inlets'];
 if(residents)scripts.push('sanctuary-fauna');
 scripts.push('instinct','sea','shoal');
 for(const script of scripts){
  vm.runInContext(readFileSync(new URL('../apps/personal/driftborn/versions/1.3.0/package/'+script+'.js',import.meta.url),'utf8'),host);
 }
 return vm.runInContext('({Sea,Shoal,Bestiary,Species,Instinct})',host)
}
const {Sea,Shoal,Bestiary,Species,Instinct}=load(true);

test('Each sanctuary has five peaceful animals with distinct localized names and notes',()=>{
 for(const zone of [0,1,2,3]){
  const ids=Shoal.ids(zone);
  assert.equal(ids.length,5);
  for(const id of ids){
   const entry=Bestiary[id];
   assert.equal(entry.trait,'sanctuary');
   assert.equal(entry.sanctuary,zone);
   assert.equal(Sea.regionOf(id),zone);
   assert.equal(Instinct.profile(id),entry.profile);
   assert.ok(['guard','graze','shy','shoal','eddy'].includes(entry.profile.style));
   assert.equal(Instinct.note(id),entry.profile.note);
   for(const key of ['cadence','turn','reach'])assert.ok(entry.profile[key]>0);
  }
 }
 for(let n=0;n<4;n++){
  const names=new Set(),notes=new Set();
  for(let id=1;id<=140;id++){
   const name=(Species[id]??Bestiary[id]).name[n],note=Instinct.note(id)[n];
   if(id>=121){
    assert.ok(name.trim()&&!names.has(name),name);
    assert.ok(note.trim()&&!notes.has(note),note)
   }
   names.add(name);notes.add(note)
  }
 }
});

test('Registering sanctuary residents preserves the seeded food web in every region',()=>{
 const baseline=load(false).Sea;
 function sample(sim,z){
  const s=sim.create(15684+z),samples=[];
  s.zone=z;s.stage=3*z+1;
  for(let i=0;i<100;i++){
   s.life=[];s.food=[];s.terrain=[];
   sim.step(s,{x:0,y:0},1/60);
   samples.push(...s.life.map(e=>e.k))
  }
  return samples
 }
 for(let z=0;z<4;z++){
  const swimmers=sample(Sea,z);
  assert.deepEqual(swimmers,sample(baseline,z));
  assert.ok(swimmers.every(id=>id<=120));
 }
});

// Canvas command traces exercise every animated body without a browser dependency.
function paint(id,phase,r,options={}){
 const trace=[];
 let depth=0;
 const grad=()=>({addColorStop(){}});
 const ctx={save(){depth++},restore(){assert.ok(depth>0);depth--},
  globalAlpha:1,createLinearGradient:grad,createRadialGradient:grad};
 for(const method of ['translate','scale','rotate','beginPath','lineTo','closePath','moveTo',
                       'bezierCurveTo','quadraticCurveTo','arc','ellipse','fill','stroke']){
  ctx[method]=(...args)=>{
   for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),method);
   trace.push([method,...args])
  }
 }
 Bestiary[id].draw(ctx,r,4,{phase,detail:r>20,...options});
 assert.equal(depth,0);
 return JSON.stringify(trace)
}
test('All resident silhouettes animate in miniature and respond to steering and feeding',()=>{
 const poses=new Set();
 for(let id=121;id<=140;id++){
  assert.notEqual(paint(id,.1,13),paint(id,2,13));
  const still=paint(id,1,94);
  poses.add(still);
  assert.notEqual(still,paint(id,1,94,{turn:-.6,lag:-.4,aim:-.8}));
  assert.notEqual(still,paint(id,1,94,{bite:1,gulp:.52}));
 }
 assert.equal(poses.size,20)
});
