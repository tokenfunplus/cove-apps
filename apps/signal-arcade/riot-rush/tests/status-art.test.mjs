import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const root=new URL("../versions/3.0.0/package/",import.meta.url);
const read=name=>readFileSync(new URL(name,root),"utf8");
const sandbox={document:{createElement:()=>({getContext:()=>({clearRect(){},drawImage(){},fillRect(){}})})}};
const {statusPainter,Rush}=runInNewContext(["legends.js","battle.js","encore.js","status-art.js"]
  .map(read).join("\n")+";({statusPainter,Rush})",sandbox);
const tones=Object.fromEntries(Object.keys(Rush.effects).map(k=>[k,"#90eeff"]));

function scene(still=false){
  const calls=[];
  const log=(name,...args)=>{
    for(const number of args.filter(v=>typeof v==="number"))assert(Number.isFinite(number),name);
    calls.push([name,...args]);
  };
  const c={globalAlpha:1};
  for(const k of ["translate","rotate","save","restore","scale","beginPath","lineTo","moveTo","fill","closePath","arc","rect","clip","stroke"])
    c[k]=(...args)=>log(k,...args);
  c.drawImage=(image,...args)=>log(image.sheet||"mask",...args);
  const art=statusPainter({c,imageFor:sheet=>({sheet,width:1024}),glow:(...args)=>log("glow",...args),
    star:(...args)=>log("star",...args),tones,reduced:{matches:still}});
  const pose={sheet:"echo"};
  const draw=(a,tick)=>{
    calls.length=0;
    const v=art.sample(a,tick);
    art.behind(a,v,pose,176,176);
    art.inFront(a,v);
    return {scale:v?.scale??1,calls:[...calls]};
  };
  return {art,draw};
}

test("all status layers draw real atlas cells and leave game state alone",()=>{
  const g=new Rush.Run(6),boss=new Rush.Run(6,()=>{},false,null,Rush.profile(),0,true).enemies[0];
  const {draw,art}=scene();
  for(const key of Object.keys(Rush.effects)){
    for(const who of [g.p,g.enemies[0],boss]){
      g.clearStatus(who);
      g.applyStatus(who,key);
      art.enter(who,key,0);
      const before=structuredClone(who);
      const {calls}=draw(who,18);
      assert(calls.some(([id])=>["elements","details","auras"].includes(id)),key);
      assert.equal(calls.filter(([id])=>id==="save").length,calls.filter(([id])=>id==="restore").length);
      assert.deepEqual(structuredClone(who),before);
    }
  }
});

test("growth and shrink animate independently and settle at the combat scale",()=>{
  const {draw,art}=scene(),a={giant:200},b={shrink:180};
  art.enter(a,"giant",0);art.enter(b,"shrink",0);
  assert.equal(draw(a,0).scale,1);
  assert.equal(draw(b,0).scale,1);
  assert(draw(a,4).scale>1&&draw(b,4).scale<1);
  assert.equal(draw(a,22).scale,Rush.scale(a));
  assert.equal(draw(b,22).scale,Rush.scale(b));
  a.giant=0;
  assert.deepEqual(draw(a,200),{scale:1,calls:[]});
});

test("ice breaks once on thaw and leaves no debris after the burst",()=>{
  const {draw}=scene(),a={freeze:20};
  draw(a,1);
  a.freeze=0;
  const thaw=draw(a,21);
  assert(thaw.calls.some(([id])=>id==="details"));
  assert.deepEqual(thaw,draw(a,21));
  assert.deepEqual(draw(a,39).calls,[]);
});

test("reduced motion holds every layered effect still and skips traveling shards",()=>{
  const {draw}=scene(true);
  for(const key of Object.keys(Rush.effects)){
    const a={[key]:100,hero:0,seat:0,walking:2};
    assert.deepEqual(draw(a,1),draw(a,35),key);
    a[key]=0;
    assert.deepEqual(draw(a,36).calls,[]);
  }
});

test("the standalone builder can find the effects and their renderer in the app",()=>{
  const ids=read("graphics.js").match(/const ids="([^"]+)"/)[1].split(" ");
  for(const id of ["sigils","elements","details","auras"]){
    assert(ids.includes(id));
    assert.equal(readFileSync(new URL(id+".webp",root)).toString("ascii",8,12),"WEBP");
  }
  const html=read("index.html");
  assert.match(html,/<script src="status-art.js"><\/script>[\s\S]*<script src="graphics.js">/);
});
