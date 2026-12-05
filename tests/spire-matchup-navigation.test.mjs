import assert from 'node:assert/strict';
import test from 'node:test';
import {actOnTile,encounter,newRun} from '../apps/cove/spire-of-tides/versions/1.0.6/package/adventure.js';
import {mapReading} from '../apps/cove/spire-of-tides/versions/1.0.6/package/map-reading.js';
import {equipWeapon,spareWeaponForecasts} from '../apps/cove/spire-of-tides/versions/1.0.6/package/market.js';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';

test('the weapon offered at the 32F owl reproduces the exact next battle without spending supplies',()=>{
  let previous,hero;
  playCampaign({mode:'direct',trade:true,healBelow:160,stopAt:33,onStep(action,args,state){
    if(previous?.floor===32 && action==='actOnTile' && args[0]===76 && state.xp>previous.xp)hero=previous;
    previous=structuredClone(state);
  }});
  const before=structuredClone(hero),current=encounter(hero,76);
  assert.equal(current.loss,96);
  const [spare]=spareWeaponForecasts(hero,current.enemy);
  assert.deepEqual(hero,before);
  assert.equal(spare.weapon.name,'镜叶细剑');
  assert.equal(hero.hp-spare.result.heroHp,48);
  equipWeapon(hero,spare.weapon.name);
  assert.deepEqual(encounter(hero,76).result,spare.result);
  assert.equal(hero.gold,before.gold);assert.equal(hero.oil,before.oil);
  actOnTile(hero,76);assert.equal(hero.hp,spare.result.heroHp);
});

test('the spoken map tracks the live position, people, stairs, walls and pickups in both languages',()=>{
  const s=newRun();
  assert.match(mapReading(s,'en'),/Floor 1, row 10, column 2\. North passage, East A-Man, South wall, West wall/);
  assert.match(mapReading(s,'zh'),/第 1 层，第 10 行 2 列。北 通道，东 阿满，南 墙，西 墙/);
  actOnTile(s,93);
  assert.match(mapReading(s,'en'),/East Copper Key/);
  actOnTile(s,94);actOnTile(s,93);
  assert.match(mapReading(s,'en'),/East passage/);
});
