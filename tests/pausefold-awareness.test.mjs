import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pausefold/versions/0.9.2/package/awareness.js";
import "../apps/cove/pausefold/versions/0.9.2/package/scenes.js";

const {create,still}=globalThis.PauseAwareness;
const {director,lengths}=globalThis.PauseScenes;
function advance(receptor,seconds,fps=60){
  for(let i=0;i<Math.round(seconds*fps);i++)receptor.step(1/fps,28);
  return {...receptor.step(0)};
}

test("attention has a delay, then a fast stroke startles without snapping to its destination",()=>{
  const a=create();
  a.contact(.63,-.4,0);
  assert.equal(advance(a,.3).watch,0);
  const near=advance(a,1.5);
  assert.ok(near.watch>.94&&near.x>.6&&near.y<-.36);
  assert.equal(near.flinch,0);
  a.contact(-.72,.18,1.82);
  const startled=advance(a,.13);
  assert.ok(startled.flinch>.8);
  assert.ok(startled.x>.35&&startled.y<-.2);
  a.leave();
  const calm=advance(a,4);
  assert.ok(calm.watch<.001&&calm.flinch<.001&&Math.abs(calm.x)<.01);
});

test("small movements and slow contact do not produce a startle at different sample rates",()=>{
  for(const fps of [24,30,60,120]){
    const a=create();
    for(let i=0;i<fps*3;i++){
      a.contact(.51+.003*Math.sin(i),-.32+.002*Math.cos(i),i/fps);
      assert.equal(a.step(1/fps).flinch,0);
    }
    assert.ok(a.step(0).watch>.99);
    for(let i=0;i<fps*2;i++){
      a.contact(.51-i*.48/fps,-.32,3+i/fps);
      assert.equal(a.step(1/fps).flinch,0);
    }
  }
});

test("loss of focus clears contact and queued strokes while the specimen continues to breathe",()=>{
  const a=create();
  a.contact(.4,.3,0);
  advance(a,2);
  a.contact(-.7,.6,2.02);
  a.forget();
  const state=advance(a,.12);
  for(const key of ["x","y","flinch","watch"])assert.equal(state[key],0);
  assert.notEqual(state.breath,advance(a,1).breath);
  assert.ok(Object.isFrozen(still)&&Object.values(still).every(v=>v===0));
});

test("all pairs use their own duration and share the same reflex through a reversible cut",()=>{
  const a=create(),durations=[];
  const sense=a.step(.01);
  const source=Object.freeze({a:.42,b:.73,transition:"immersive",sense,progress:-1});
  const d=director(()=>{});
  let sample;
  const paint=dt=>d.draw(source,dt,true,(now,prior,mix)=>{sample={now,prior,mix}});
  paint(0);
  for(let i=1;i<=5;i++){
    d.action(i,{instant:true});
    d.action(i+1);
    paint(.27);
    const before=sample;
    assert.equal(before.now.sense,sense);
    assert.equal(before.prior.sense,sense);
    if(i===3)assert.ok(Math.abs(before.now.heal-before.prior.heal)<1e-8);
    d.action(i);
    paint(0);
    assert.ok(Math.abs(sample.mix+before.mix-1)<1e-8);
    assert.ok(Math.abs(sample.now.approach-before.prior.approach)<1e-8);
    d.action(i+1);
    paint(0);
    let frames=0;
    while(sample.prior&&frames<120){paint(.01);frames++}
    assert.ok(frames<120);
    durations.push(frames);
  }
  assert.equal(new Set(durations).size,5);
  d.sequence(true);
  paint(lengths[1]+.4);
  const tourMix=sample.mix;
  d.action(1);
  paint(0);
  assert.ok(Math.abs(tourMix+sample.mix-1)<1e-8);
});
