import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const entry=new URL("../versions/3.0.0/package/",import.meta.url);
const read=file=>readFileSync(new URL(file,entry),"utf8");
const words=runInNewContext(read("locale.js")+read("fx-words.js")+";Words");
const game=runInNewContext(read("legends.js")+read("battle.js")+read("encore.js")+";Rush");

test("match device locales, respect manual selection and ignore unknown saved values",()=>{
  assert.equal(words.detect("zh-Hans"),"zh-CN");
  assert.equal(words.detect("ja-JP"),"ja");
  assert.equal(words.detect("en-GB"),"en");
  assert.equal(words.detect("fr"),"en");
  words.use("ja");words.use(null);assert.equal(words.code,"ja");
  assert.equal(words.text("STAGE 0{0}",2),"\u30b9\u30c6\u30fc\u30b8 2");
  words.use("zh-CN");
  assert.equal(words.text("STAGE 0{0}",4),"\u7b2c 4 \u5173");
  words.use("en");assert.equal(words.text("STAGE 0{0}",4),"STAGE 04");
});

test("both translations cover fighters, bosses, districts, challenges, boosts and every piece of gear",()=>{
  const labels=[
    ...game.heroes.flatMap(h=>[h.name,h.role,h.move]),...game.gang.map(h=>h.name),
    ...game.stages.flatMap(h=>[h.name,h.tip]),...game.goals.map(a=>a[0]),
    ...game.upgrades.flatMap(u=>[u.title,u.detail]),...game.gear.flatMap(r=>r.slice(0,2)),
    "Select","Pause","Jump","Gear","Hit","Dash","Rush","Armory","Start Run","Game Over","Tag team!","Air chain!"
  ];
  for(const code of ["zh-CN","ja"]){
    words.use(code);
    for(const label of labels){
      assert(words.has(label),label);
      assert.match(words.text(label),/[\u3000-\u9fff]/,label);
    }
  }
});

test("Chinese and Japanese cover all seven briefings, roads, combos and unlocks",()=>{
  const lore=runInNewContext(read("legends.js")+";Legends");
  assert.equal(lore.stories.length,game.stages.length);
  const text=[...lore.stories.flat(),...lore.routes.flat(),...lore.arts.flatMap(r=>r.slice(0,2)),
    ...lore.schools.flat(),...lore.names,...lore.signatures,...lore.offers.flatMap(r=>r.slice(0,2)),
    ...lore.elements.flat().filter(s=>typeof s==="string"),...lore.trophies.flat(),
    ...lore.looks.map(r=>r[0]),"Menu","Combo","Combo list  >","Dojo","Collection","Daily run"];
  for(const lang of ["zh-CN","ja"]){
    words.use(lang);
    for(const label of text){
      assert(words.has(label),label);
      assert.match(words.text(label),/[\u3000-\u9fff]/,label);
    }
  }
});

test("all seven origins and seven radio stories are complete in every language",()=>{
  const lore=runInNewContext(read("legends.js")+";Legends");
  assert.equal(lore.origins.length,game.heroes.length);
  assert.equal(lore.chapters.length,game.stages.length);
  assert.equal(lore.dispatch.length,lore.routes.length);
  assert.equal(lore.clues.length,game.stages.length);
  assert(lore.origins.every(row=>row.length===5));
  assert(lore.chapters.every(row=>row.length===7));
  const script=[...lore.chapters.flat(),...lore.origins.flat(),...lore.clues,...lore.dispatch,...lore.retorts,
    "ON AIR","ORIGIN","DISTRESS CALL","STORY LOG","OFF AIR","FACE OFF","NEXT","SKIP"];
  for(let i=0;i<game.heroes.length;i++)script.push(lore.encounter(game.stages.length-1,i)[3][1]);
  for(const lang of words.codes){
    words.use(lang);
    for(const line of script){
      assert(words.has(line),line);
      if(lang!=="en")assert.match(words.text(line),/[\u3000-\u9fff]/,line);
      else assert.equal(words.text(line),line);
    }
  }
});

test("the selected heroes speak in turn and each has a different answer at the tower",()=>{
  const lore=runInNewContext(read("legends.js")+";Legends");
  for(let level=0;level<game.stages.length;level++){
    const replies=new Set();
    for(let hero=0;hero<game.heroes.length;hero++){
      const partner=(hero+1)%game.heroes.length;
      const solo=lore.encounter(level,hero);
      const duo=lore.encounter(level,hero,partner);
      assert.deepEqual(Array.from(solo,([id])=>id),[null,hero,null,hero]);
      assert.deepEqual(Array.from(duo,([id])=>id),[null,hero,null,partner]);
      assert.equal(duo[3][1],lore.encounter(level,partner)[3][1]);
      assert.deepEqual(Array.from(solo.slice(0,3),row=>row[1]),Array.from(lore.chapters[level].slice(1,4)));
      replies.add(solo[3][1]);
    }
    assert.equal(replies.size,game.heroes.length);
  }
});
