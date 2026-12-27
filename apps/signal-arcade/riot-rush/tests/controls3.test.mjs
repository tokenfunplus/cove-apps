import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const root=new URL("../versions/3.0.0/package/",import.meta.url);
const source=["locale","fx-words","legends","battle","encore","arcade"]
  .map(name=>readFileSync(new URL(name+".js",root),"utf8")).join("\n");

// Exercise the shipping event handlers and simulation, with a deterministic
// animation clock and just the menu targets needed by these input tests.
async function cabinet(profile={},value=JSON.stringify({profile})){
  const nodes=new Map(),handlers={};
  class Button{
    classList={remove(){},add(){},toggle(){}};
    style={};firstElementChild={style:{}};
    querySelectorAll(){return []}
    querySelector(){return null}
    getAttribute(){return ""}
    setAttribute(){}
    replaceChildren(){}
    append(node){nodes.set(node.id,node)}
    focus(){}
  }
  const get=id=>{
    if(!nodes.has(id))nodes.set(id,new Button());
    return nodes.get(id);
  };
  const pad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]};
  let render,ui,now=0;
  const storage={blocked:false,getItem(){return value},setItem(key,v){
    if(this.blocked)throw Error("Storage unavailable");
    value=v;
  }};
  const sandbox={
    document:{title:"",documentElement:{},getElementById:get,createElement:()=>new Button(),addEventListener(){}},
    window:{addEventListener(k,f){handlers[k]=f}},
    HTMLButtonElement:Button,navigator:{language:"en",getGamepads:()=>[pad]},localStorage:storage,
    matchMedia:()=>({matches:false}),performance:{now:()=>now},requestAnimationFrame(f){render=f},
    Art:{load(){},resize(){},step(){},practiceIcon(){},size:()=>[1280,720],caption:()=>"",event(){},
      draw(state){
        ui=state;
        return (ui.pause?["language","page","exit","resume"]:ui.game?.mode==="market"?["deal0","deal1","deal2","leave"]:["start"])
          .map(id=>({id,name:id,x:0,y:0,w:1,h:1}));
      }},
    Mixer:{start(){},play(){},set(){},event(){}}
  };
  runInNewContext(source,sandbox);
  await new Promise(resolve=>setImmediate(resolve));
  function step(count=1){while(count-->0)render(now+=17)}
  step();
  const key=code=>{
    handlers.keydown({code,preventDefault(){}});step();handlers.keyup({code});
  };
  const tap=i=>{pad.buttons[i].pressed=true;step();pad.buttons[i].pressed=false;step()};
  return {ui,key,tap,step,storage,get,read:()=>value};
}

test("fighter selection follows visual order including Echo and keeps 2P visible",async()=>{
  const {ui,key}=await cabinet();
  key("ArrowRight");assert.equal(ui.pick,2);
  key("ArrowLeft");key("ArrowLeft");assert.equal(ui.pick,1);
  key("ArrowLeft");assert.equal(ui.pick,6);assert.equal(ui.group,2);
  key("KeyR");assert.equal(ui.pick,0);
  key("Digit2");assert.equal(ui.partner,2);
  key("ArrowRight");assert.equal(ui.partner,4);assert.equal(ui.group,1);
  key("KeyD");assert.equal(ui.pick,2);assert.equal(ui.group,0);
});

test("controller can buy, continue, and quit a paused fight without a mouse",async()=>{
  const {ui,key,tap,step}=await cabinet();
  key("Enter");key("Escape");key("Enter");
  const g=ui.game;
  g.deals=[0,1,2];g.mode="market";g.event("market");step(12);
  tap(0);assert.equal(g.profile.coins,425);assert.equal(g.mode,"market");
  tap(15);tap(2);assert.equal(g.profile.coins,245);
  tap(1);assert.equal(g.mode,"fight");
  tap(9);assert(ui.pause);
  tap(13);tap(13);tap(13);tap(0);assert.equal(ui.game,null);
});

test("practice supports nine effects, stacking, clearing, parry and special",async()=>{
  const {ui,key,step}=await cabinet();
  key("KeyC");
  const g=ui.game,seen=new Set();
  for(let i=0;i<9;i++){
    const effect=ui.practiceEffect;
    seen.add(effect);
    key("KeyV");key("KeyB");
    assert(g.p[effect]>0&&g.enemies[0][effect]>0,effect);
    key("KeyX");
  }
  assert.equal(seen.size,9);
  assert(g.p.poison>0&&g.p.haste>0);
  key("KeyV");assert.equal(g.p.poison,0);assert.equal(g.p.haste,0);
  key("KeyF");assert(g.p.parry>0);step(12);
  key("KeyU");assert(g.p.specialCool>0);
  assert.equal(ui.profile.coins,500);
});

test("practice icon picker changes the selected effect without applying it to either side",async()=>{
  const {ui,key,get}=await cabinet();
  key("KeyC");
  for(const name of ["freeze","shrink","haste","poison","giant","blind","slow","shock","burn"]){
    get("choose-"+name).onclick();
    assert.equal(ui.practiceEffect,name);
    assert(!ui.game.p[name]&&!ui.game.enemies[0][name]);
  }
  key("KeyB");
  assert(ui.game.enemies[0].burn&&!ui.game.p.burn);
});

test("practice can swap in a boss, test resistance and break its guard without changing the save",async()=>{
  const {ui,key,tap,get,step}=await cabinet();
  key("KeyC");
  const g=ui.game,original=JSON.stringify(ui.profile),x=g.p.x;
  key("KeyB");const normal=g.enemies[0].poison;
  key("KeyT");const boss=g.enemies[0];
  assert(boss.boss&&!boss.poison);
  tap(13);assert.equal(g.p.y,565);assert.equal(g.p.x,x);
  assert(boss.poison>0&&boss.poison<normal);
  for(let i=1;i<9;i++){
    tap(15);tap(13);assert(boss[ui.practiceEffect]>0,ui.practiceEffect);
  }
  g.clearStatus(boss);
  g.hurt(boss,10,1,6,"parry");
  assert(boss.broken>0);step(80);
  assert.equal(boss.guard,boss.guardMax);
  tap(11);assert(!g.enemies[0].boss);
  get("practiceSwap").onclick();assert(g.enemies[0].boss);
  assert.equal(g.enemies.length,1);assert.equal(JSON.stringify(ui.profile),original);
});

test("unlocked secret route and per-fighter records honor restored progression",async()=>{
  const {ui,key}=await cabinet({secretOpen:true});
  key("KeyR");key("KeyR");key("KeyZ");
  assert.equal(ui.book,"records");assert.equal(ui.folio,6);
  key("ArrowRight");assert.equal(ui.folio,7);
  key("ArrowRight");assert.equal(ui.folio,0);
  key("Escape");key("KeyE");key("Enter");key("Escape");
  assert(ui.game.secret&&ui.story);
  key("ArrowRight");assert.equal(ui.road,0);
  key("Enter");assert.equal(ui.game.road,null);
});

test("failed saves retry the latest snapshot and never overwrite unread data",async()=>{
  const c=await cabinet();
  c.storage.blocked=true;c.key("KeyM");
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(c.get("saveError").hidden,false);
  c.key("KeyD");c.storage.blocked=false;
  c.get("saveRetry").onclick();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(c.get("saveError").hidden,true);
  assert.equal(JSON.parse(c.read()).pick,2);
  const broken=await cabinet({},"{");
  broken.key("KeyM");await new Promise(resolve=>setImmediate(resolve));
  assert.equal(broken.get("saveError").hidden,false);
  assert.equal(broken.read(),"{");
});
