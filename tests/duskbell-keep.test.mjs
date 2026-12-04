import test from "node:test";
import assert from "node:assert/strict";
import { newRun, startWave, tick, drawBow, loose, castFrost, aimAt, enemyY, upgrade, upgradeCost, WAVE_COUNT, ageEffects }
  from "../apps/cove/duskbell-keep/versions/1.0.0/package/engine.js";

import { languages, messages, translate } from "../apps/cove/duskbell-keep/versions/1.0.0/package/languages.js";
import { soundscape } from "../apps/cove/duskbell-keep/versions/1.0.0/package/sound.js";

const step = 1 / 60;
function advance(s, seconds) {
  for (let f = 0; f < seconds * 60; f++) tick(s, step);
}

test("a drawn arrow travels to its target and one kill awards points and currency once", () => {
  const run = newRun();
  startWave(run); advance(run, 1);
  const target = run.enemies[0];
  target.x = 180; target.speed = 0;
  aimAt(run, target.x, enemyY(target,run.time));
  drawBow(run); advance(run, 0.8); loose(run); loose(run);
  assert.equal(run.shots, 1);
  advance(run, 1);
  assert.deepEqual([run.hits, run.kills, run.score, run.coins], [1,1,100,2]);
});

test("frost has a local area, slows survivors, and consumes its cooldown", () => {
  const run = newRun(); startWave(run); advance(run, 6);
  for (const [i,e] of run.enemies.entries()) { e.x = 50 + i*42; e.hp = i===0 ? 1 : 5; }
  aimAt(run,50,169); assert.ok(castFrost(run)); assert.equal(run.kills,1);
  assert.equal(run.enemies[0].hp,3); assert.equal(run.enemies[0].slow,3);
  assert.equal(run.enemies[1].hp,5); assert.equal(run.enemies[1].slow,0);
  assert.equal(castFrost(run),false);
});

test("the undefended gate can fall and a loss stops all game time", () => {
  const run = newRun();
  for(let wave=0; wave<WAVE_COUNT && run.phase!=="lost"; wave++) {
    startWave(run); advance(run,80);
  }
  assert.equal(run.phase,"lost"); assert.equal(run.hp,0);
  const before=structuredClone(run); advance(run,1); startWave(run); assert.deepEqual(run,before);
});

test("upgrades cost embers only in camp and the final boss wave ends in victory", () => {
  const run = newRun(); let bossSeen=false;
  for(let wave=1;wave<=WAVE_COUNT;wave++) {
    startWave(run); assert.equal(run.wave,wave); assert.equal(upgrade(run,"keep"),false);
    for(let i=0;i<4000 && run.phase==="battle";i++) {
      tick(run,step);
      for(const enemy of run.enemies) {
        if(enemy.kind==="king")bossSeen=true;
        aimAt(run,enemy.x,enemyY(enemy,run.time));
        drawBow(run); if(run.charge>=0.45)loose(run);
      }
    }
    assert.equal(run.phase,wave===WAVE_COUNT?"won":"camp");
    if(wave===1) {
      const price=upgradeCost(run,"keep"), balance=run.coins;
      assert.ok(upgrade(run,"keep")); assert.equal(run.coins,balance-price);assert.equal(run.maxHp,80);
      assert.equal(upgrade(run,"rune"),false);
    }
  }
  assert.ok(bossSeen); assert.ok(run.kills>=35);
});

test("all six languages cover the same game text and interpolation arguments", () => {
  assert.deepEqual(Object.keys(languages), ["en","ja","zh-CN","es","ko","ru"]);
  const keys = Object.keys(messages.en).sort();
  const slots = text => Array.from(text.matchAll(/\{(\w+)\}/g),match=>match[1]).sort();
  for(const language of Object.keys(languages)){
    assert.deepEqual(Object.keys(messages[language]).sort(),keys);
    for(const key of keys){
      assert.ok(messages[language][key].trim());
      assert.deepEqual(slots(messages[language][key]),slots(messages.en[key]),language+" "+key);
    }
    assert.ok(translate(language,"battle",{wave:3,total:6}).includes("3"));
    for(let wave=1;wave<=WAVE_COUNT;wave++) assert.ok(messages[language]["wave"+wave] && messages[language]["story"+wave]);
  }
});

test("effects follow accepted game actions and expire after a wave without changing the result", () => {
  const s=newRun(); startWave(s);
  assert.equal(s.effects[0].kind,"watch");
  assert.equal(drawBow(s),true); assert.equal(drawBow(s),false);
  loose(s);loose(s); assert.equal(s.effects.filter(f=>f.kind==="loose").length,1);
  assert.ok(castFrost(s));assert.equal(castFrost(s),false);
  advance(s,80);
  assert.equal(s.phase,"camp");assert.ok(s.effects.some(f=>f.kind==="clear"));
  assert.ok(s.hp<60);
  const result=[s.time,s.score,s.coins,s.hp]; ageEffects(s,2);
  assert.equal(s.effects.length,0);assert.deepEqual([s.time,s.score,s.coins,s.hp],result);
});

test("synthesis unlocks on demand, coalesces bursts and silences scheduled notes when muted", () => {
  let contexts=0,started=0,stopped=0;
  const param={setValueAtTime(){},exponentialRampToValueAtTime(){}};
  const context={state:"running",currentTime:1,destination:{},
    createGain:()=>({gain:param,connect(){},disconnect(){}}),
    createOscillator:()=>({frequency:param,connect(){},disconnect(){},start(){started++},stop(){stopped++}})};
  const sound=soundscape(()=>{contexts++;return context});
  sound.play("watch");assert.equal(contexts,0);
  sound.unlock();sound.play("watch");assert.equal(started,2);
  sound.play("watch");assert.equal(started,2);
  sound.setEnabled(false);assert.equal(stopped,4);
  sound.play("frost");assert.equal(started,2);
  sound.setEnabled(true);sound.unlock();sound.play("frost");assert.equal(started,5);assert.equal(contexts,1);
});
