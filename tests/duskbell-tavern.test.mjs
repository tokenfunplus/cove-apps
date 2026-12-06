import assert from "node:assert/strict";
import test from "node:test";
import {
  AREA_SPELLS, BOW, GATE, MONSTERS, WAVE_COUNT, aimAt, castArea, drawBow, enemyY, loose, newRun, purchase, startWave, tick,
} from "../apps/cove/duskbell-keep/versions/1.3.3/package/engine.js";
import { BOSSES } from "../apps/cove/duskbell-keep/versions/1.3.3/package/bosses.js";
import { VIEW_HEIGHT, VIEW_TOP, WIDTH } from "../apps/cove/duskbell-keep/versions/1.3.3/package/field.js";
import { anotherTopic, readTavernDialogue, tavernPrompt, TOPICS } from "../apps/cove/duskbell-keep/versions/1.3.3/package/tavern-dialogue.js";
import { messages } from "../apps/cove/duskbell-keep/versions/1.3.3/package/languages.js";
import { themeFor } from "../apps/cove/duskbell-keep/versions/1.3.3/package/music.js";

const frame = 1 / 60;
function advance(run, seconds) {
  for (let i = 0; i < Math.round(seconds / frame); i++) tick(run,frame);
}
function fixture(kind, x, extra = {}) {
  const spec = MONSTERS[kind];
  return {...spec, kind, x, id:15, maxHp:spec.hp, speed:0, slow:0, flash:0, attackWait:0, abilityWait:0, bossWait:0, ...extra};
}
function defeatBoss(run, boss, phase) {
  const plan=BOSSES[boss.kind][phase-1];
  assert.equal(boss.bossCast?.move,plan.move);
  assert.ok(boss.bossCast.left > 1);
  assert.ok(boss.bossCast.zones.length);
  return plan;
}

test("every boss drops its original pattern at half health and telegraphs its distinct second phase", () => {
  const patterns=new Set();
  for (const kind of Object.keys(BOSSES)) {
    const run=Object.assign(newRun(),{phase:"camp",coins:250});
    purchase(run,"barricade");
    startWave(run);
    run.spawnWait=100;
    const unit=run.defenses[0], boss=fixture(kind,unit.x-65);
    run.enemies=[boss];
    tick(run,frame);
    assert.equal(boss.bossPhase,1);
    const first=defeatBoss(run,boss,1);
    patterns.add(first.move);
    boss.hp=Math.floor(boss.maxHp/2);
    advance(run,.92);
    assert.equal(boss.bossPhase,2);
    const last=defeatBoss(run,boss,2);
    patterns.add(last.move);
    assert.ok(run.effects.some(effect=>effect.kind==="bossShift"));
    assert.equal(unit.hp,unit.maxHp);
    advance(run,last.time+.1);
    assert.ok(run.effects.some(effect=>effect.kind===(kind==="king"?"bossSummon":last.move)));
    if (kind==="king") assert.equal(run.enemies.filter(monster=>monster.kind==="royalShade").length,2);
    if (kind==="titan") assert.ok(boss.x>unit.x);
    if (kind==="herald" || kind==="wyrm") assert.ok(unit.hp<unit.maxHp);
  }
  assert.equal(patterns.size,8);
});

test("frost interrupts a warning, hurricane displaces ground mobs, and thunderstorm strikes in pulses", () => {
  const run=newRun(), boss=fixture("herald",GATE-120), mob=fixture("shell",GATE-150,{hp:35});
  startWave(run);
  run.spawnWait=100;
  run.enemies=[boss,mob];
  tick(run,frame);
  assert.ok(boss.bossCast);
  aimAt(run,boss.x,enemyY(boss,run.time));
  assert.ok(castArea(run,"frost"));
  tick(run,frame);
  assert.equal(boss.bossCast,null);
  const x=mob.x, bossX=boss.x;
  assert.ok(castArea(run,"hurricane"));
  assert.equal(castArea(run,"hurricane"),false);
  assert.ok(mob.x<x-25);
  assert.equal(boss.x,bossX);
  assert.ok(castArea(run,"storm"));
  assert.equal(run.areaWait.storm,AREA_SPELLS.storm.cooldown);
  const health=boss.hp;
  advance(run,1.35);
  assert.equal(boss.hp,health-6);
  assert.equal(run.storms.length,0);
  assert.ok(run.areaWait.frost>0 && run.areaWait.hurricane>0);
});

test("each enchanted arrow creates its own impact effect on the wider field", () => {
  assert.deepEqual([WIDTH,VIEW_HEIGHT,VIEW_TOP],[720,312,-72]);
  assert.equal(BOW.x-GATE,13);
  for (const [kind, impact] of [["flame","flameImpact"],["frost","frostImpact"],["lightning","lightningImpact"]]) {
    const run=Object.assign(newRun(),{phase:"camp",coins:25});
    assert.ok(purchase(run,kind,"enchant"));
    startWave(run);
    run.spawnWait=100;
    const enemy=fixture("shell",GATE-180,{hp:12});
    run.enemies=[enemy];
    aimAt(run,enemy.x,enemyY(enemy,run.time));
    drawBow(run);
    advance(run,.65);
    loose(run);
    advance(run,.55);
    assert.ok(run.effects.some(effect=>effect.kind===impact),kind);
  }
});

test("tavern requests are grounded in a random topic and continuation uses only generated turns", () => {
  assert.equal(anotherTopic(TOPICS[0][0],()=>0)[0],TOPICS[1][0]);
  const valid=readTavernDialogue('Here is the dialogue: ```json\n[{"speaker":"mage","line":"The old road is quiet."},{"speaker":"unknown","line":"Discard this."},{"speaker":"priest","line":"The queen\'s lantern still burns."}]\n```');
  assert.deepEqual(valid.map(item=>item.speaker),["mage","priest"]);
  const prompt=tavernPrompt({topic:TOPICS[0][1],language:"English",wave:5,previous:valid});
  assert.match(prompt,/Topic: the king/);
  assert.match(prompt,/Continue the same topic/);
  assert.match(prompt,/E\|The old road is quiet/);
  assert.equal(readTavernDialogue("Not dialogue").length,0);
  assert.deepEqual(readTavernDialogue("A|\u9152\u70ed\u4e86\u3002B|It's warm.").map(turn=>turn.speaker),["archer","infantry"]);
  assert.deepEqual(readTavernDialogue("|B|The road is quiet.\nD: For now.").map(turn=>turn.speaker),["infantry","priest"]);
  assert.notEqual(themeFor("tavern",5),themeFor("camp",5));
  for(const locale of Object.values(messages)) {
    for(const [key] of TOPICS) assert.ok(locale[key]);
    for(const phase of Object.values(BOSSES).flat()) assert.ok(locale[phase.move]);
  }
});

test("the wider campaign is playable through all sixteen waves", () => {
  const run=newRun(), seen=new Set();
  const strategy=["infantry","archer","mage","priest","frost","cavalry","catapult"];
  for(let wave=1;wave<=WAVE_COUNT;wave++) {
    startWave(run);
    for(let i=0;i<6800 && run.phase==="battle";i++) {
      tick(run,frame);
      for(const enemy of run.enemies) if(enemy.boss) seen.add(enemy.kind);
      const target=run.enemies.filter(enemy=>enemy.x>38).sort((a,b)=>b.x-a.x)[0];
      if(!target) continue;
      const y=enemyY(target,run.time);
      aimAt(run,target.x+target.speed*Math.hypot(BOW.x-target.x,BOW.y-y)/365,y);
      if(target.x>103 && (target.hp>6 || run.enemies.length>=3)) castArea(run,"frost");
      if(target.x>200 && run.enemies.length>=3) castArea(run,"storm");
      if(target.x>GATE-130) castArea(run,"hurricane");
      drawBow(run);
      if(run.charge>=.61) loose(run);
    }
    assert.equal(run.phase,wave===WAVE_COUNT?"won":"camp","wave "+wave);
    if(run.hp+25<run.maxHp) purchase(run,"keep");
    while(strategy.length && purchase(run,strategy[0],strategy[0]==="frost"?"enchant":undefined)) strategy.shift();
    if(run.coins>=14) purchase(run,"bow");
    if(run.coins>=20) purchase(run,"rune");
    if(run.coins>=25) for(const unit of ["infantry","mage","priest","cavalry","catapult"]) purchase(run,unit,"rank");
  }
  assert.deepEqual(seen,new Set(Object.keys(BOSSES)));
});
