import assert from 'node:assert/strict';
import test from 'node:test';
import {newRun} from '../apps/cove/spire-of-tides/versions/1.0.0/package/adventure.js';
import {campaignFloor} from '../apps/cove/spire-of-tides/versions/1.0.0/package/campaign.js';
import {resolveMelee} from '../apps/cove/spire-of-tides/versions/1.0.0/package/combat.js';
import {blades,weaponAffixText} from '../apps/cove/spire-of-tides/versions/1.0.0/package/equipment.js';
import {buy,equipWeapon,forecast,offerEffect,ownedWeapons,wares} from '../apps/cove/spire-of-tides/versions/1.0.0/package/market.js';
import {opponentAt} from '../apps/cove/spire-of-tides/versions/1.0.0/package/tactics.js';
import {translate} from '../apps/cove/spire-of-tides/versions/1.0.0/package/translate.js';
import {foe} from '../apps/cove/spire-of-tides/versions/1.0.0/package/world.js';

test('an older voyage keeps each purchased weapon and switches without spending gold or changing base ATK',()=>{
  const s=newRun();
  s.atk=104;s.gold=200;s.gear.weapon={name:blades[2],value:12};
  s.sales={'aman/0/blade':1,'aman/2/blade':1,'aman/1/shield':1};
  assert.deepEqual(ownedWeapons(s).map(w=>w.name),['缆刀',blades[0],blades[2]]);
  assert.throws(()=>equipWeapon(s,blades[3]));
  equipWeapon(s,blades[0]);
  assert.equal(s.atk,96);
  const loaded=JSON.parse(JSON.stringify(s));
  equipWeapon(loaded,blades[2]);equipWeapon(loaded,blades[2]);
  assert.equal(loaded.atk,104);assert.equal(loaded.gold,200);

  // An unpurchased earlier model is still for sale on a return visit.
  loaded.floor=11;
  const offer=wares(loaded,'misha').find(item=>item.id==='blade');
  assert.equal(offer.reason,'');assert.equal(offerEffect(loaded,offer),'攻击 104 → 100');
  buy(loaded,'misha','blade');
  assert.equal(loaded.atk,100);assert.equal(loaded.gold,200-offer.price);
  loaded.floor=18;
  assert.throws(()=>buy(loaded,'aman','blade'));
  equipWeapon(loaded,'缆刀');
  assert.throws(()=>buy(loaded,'aman','blade'));
  assert.equal(loaded.gold,200-offer.price);assert.equal(loaded.atk,92);
});

test('a weapon purchase quote includes its third-hit critical and leaves the current equipment untouched',()=>{
  const s={...newRun(),floor:31,gold:300,hp:1000};
  const pos=campaignFloor(s).join('').indexOf('3');
  const enemy=pos<0?foe('3',31):opponentAt(s,pos);
  const offer=wares(s,'nao').find(item=>item.id==='blade');
  s.atk=enemy.def+27-offer.amount;s.def=enemy.atk-2;
  const original=structuredClone(s),quote=forecast(s,offer);
  assert.deepEqual(s,original);
  buy(s,'nao','blade');
  const actual=resolveMelee(s,enemy);
  assert.equal(quote.after,(s.hp-actual.heroHp)+' 点');
  assert.ok(actual.heroHp>resolveMelee({...s,gear:original.gear},enemy).heroHp);
  for(const name of blades)assert.doesNotMatch(translate(weaponAffixText({name})),/\p{Script=Han}/u);
});
