import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pausefold/versions/0.9.2/package/scenes.js";

const { director, duration }=globalThis.PauseScenes;
function rig() {
  const visits=[];
  const stage=director(n=>visits.push(n));
  const source=Object.freeze({a:.45,b:.62,seconds:0,progress:-1,levels:new Float32Array(256)});
  function draw(dt=0,moving=true,audio=source){
    let frame;
    stage.draw(audio,dt,moving,(now,prior,mix)=>{frame={now,prior,mix}});
    return frame;
  }
  draw();
  return {stage,draw,visits,source};
}

test("one silent tour visits all six specimens in order and returns to editing",()=>{
  const {stage,draw,visits,source}=rig();
  stage.sequence(true);
  for(let i=0;i<Math.ceil(duration*40)+4;i++){
    const {now,prior,mix}=draw(.025);
    assert.ok(mix>=0&&mix<=1);
    assert.equal(now.b,source.b);
    assert.equal(now.progress,-1);
    assert.equal(now.levels,source.levels);
    if(prior)assert.notEqual(now.scene,prior.scene);
    if(now.scene===5)assert.equal(now.seconds,now.age);
  }
  assert.deepEqual(visits,[1,2,3,4,5,6,3]);
  assert.equal(stage.touring,false);
});

test("both sides keep evolving through focus pulls, and immediate reversals preserve their ages",()=>{
  const {stage,draw}=rig();
  stage.action(2);
  const first=draw(.25);
  const second=draw(.12);
  assert.ok(second.prior.age>first.prior.age);
  assert.ok(second.now.age>first.now.age);
  stage.action(1);
  const reverse=draw();
  assert.equal(reverse.prior.age,second.now.age);
  assert.equal(reverse.now.age,second.prior.age);
  assert.ok(Math.abs(reverse.mix+second.mix-1)<1e-8);
  stage.action(3,{instant:true});
  assert.equal(draw().prior,null);
});

test("real operations interrupt tours and short-lived effects without a pending jump",()=>{
  const {stage,draw}=rig();
  stage.sequence(true);
  draw(1.5);
  stage.action(4,{count:2,stay:4.9});
  assert.equal(draw(.25).now.count,2);
  assert.equal(stage.touring,false);
  stage.action(5);
  const playback=draw(.025,true,{progress:.98,seconds:2.45});
  assert.equal(playback.now.seconds,2.45);
  assert.equal(draw(6).now.scene,5);
  stage.action(6,{stay:6.35});
  assert.equal(draw(6).now.scene,6);
  assert.equal(draw(.4).now.scene,3);
});

test("reduced motion drops pending dissolves and leaves individual scenes available",()=>{
  const {stage,draw}=rig();
  stage.sequence(true);
  draw(4.8);
  assert.equal(draw(0,false).now.scene,3);
  assert.equal(stage.touring,false);
  for(let n=1;n<=6;n++){
    stage.action(n);
    assert.equal(draw(.5,false).prior,null);
    assert.deepEqual(draw(1,false),draw(3,false));
    assert.equal(stage.current,n);
  }
});

test("video duration drives the sequence and short clips stay in the listening view",()=>{
  for(const seconds of [5,13,31.1,60]){
    const {stage,visits,draw}=rig();
    for(let i=0;i<=seconds*20;i++){
      stage.record(i/(seconds*20),seconds);
      draw(.05);
    }
    assert.deepEqual(visits,seconds===5?[5]:seconds===60?[1,2,3,4,5,6,1,2,3,4,5,6]:[1,2,3,4,5,6]);
  }
});

test("immersive geometry follows both moving views and preserves the calibrated endpoints",()=>{
  const {stage,draw,source}=rig();
  stage.action(3,{instant:true});
  stage.action(4);
  const audio={...source,transition:"immersive"};
  const middle=draw(.51,true,audio);
  assert.equal(middle.prior.peer,4);
  assert.equal(middle.now.peer,3);
  assert.ok(middle.prior.heal>0&&middle.prior.heal<1);
  assert.ok(Math.abs(middle.prior.approach+middle.now.approach-1)<1e-6);
  for(const s of [middle.now,middle.prior]){
    assert.equal(s.a,source.a);
    assert.equal(s.b,source.b);
  }
  const soft=draw(.07,true,{...audio,transition:"soft"});
  assert.equal(soft.now.approach,0);
  assert.equal(soft.prior.approach,0);
  const cut=draw(.03,true,{...audio,transition:"cut"});
  assert.equal(cut.now.scene,4);
  assert.equal(cut.prior,null);
  assert.equal(draw(.03,true,audio).prior,null);
});
