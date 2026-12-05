import assert from 'node:assert/strict';
import test from 'node:test';
import {actOnTile,describe,newRun,tileAt} from '../apps/cove/spire-of-tides/versions/1.0.7/package/adventure.js';
import {campaignFloor,upgradeRun} from '../apps/cove/spire-of-tides/versions/1.0.7/package/campaign.js';
import {availableParts,branchReward,drawFerry,restoredParts,shipParts,voyageLine} from '../apps/cove/spire-of-tides/versions/1.0.7/package/salvage.js';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';

function atChest(part){
  const s=newRun();
  s.floor=part.floor;s.highest=part.floor;
  const board=campaignFloor(s).join('');
  s.pos=[1,-1,13,-13].map(delta=>part.pos+delta).find(pos=>board[pos]&&board[pos]!=='#');
  s.gold=part.gold;
  s.keys={...part.keys,r:1};
  return s;
}

for(const part of shipParts){
  test(part.floor+'F requires an explicit, affordable recipe before charging',()=>{
    const s=atChest(part);
    assert.equal(tileAt(s,part.pos),'C');
    for(const key of [undefined,'r','constructor','西弦']){
      const before=structuredClone(s);
      assert.throws(()=>actOnTile(s,part.pos,key),/请选择/);
      assert.deepEqual(s,before);
    }
    for(const key of ['b','y']){
      for(const missing of ['key','gold']){
        const short=structuredClone(s);
        if(missing==='key')short.keys[key]--;
        else short.gold--;
        const before=structuredClone(short);
        assert.throws(()=>actOnTile(short,part.pos,key),/打捞需要/);
        assert.deepEqual(short,before);
      }
      const voyage=structuredClone(s),spare=key==='y'?'b':'y';
      actOnTile(voyage,part.pos,key);
      assert.equal(voyage.gold,0);assert.equal(voyage.keys[key],0);
      assert.equal(voyage.keys[spare],s.keys[spare]);
      assert.equal(voyage.keys.r,1);
      assert.deepEqual(restoredParts(voyage),[part]);
      assert.equal(voyage.hp,s.hp);assert.equal(voyage.atk,s.atk);assert.equal(voyage.def,s.def);
      const loaded=upgradeRun(JSON.parse(JSON.stringify(voyage)));
      assert.equal(tileAt(loaded,part.pos),'.');
      const afterReload=structuredClone(loaded);
      assert.throws(()=>actOnTile(loaded,part.pos,key),/没有待修复/);
      assert.deepEqual(loaded,afterReload);
      assert.equal(loaded.gold,0);assert.equal(loaded.keys[key],0);
      assert.deepEqual(restoredParts(loaded),[part]);
      assert.match(describe(loaded),new RegExp('归航船具 1/3 · '+part.name));
    }
    const inaccessible=atChest(part);
    inaccessible.pos=campaignFloor(inaccessible).join('').indexOf('<');
    const checkpoint=structuredClone(inaccessible);
    assert.throws(()=>actOnTile(inaccessible,part.pos,'b'),/没有直达道路/);
    assert.deepEqual(inaccessible,checkpoint);
  });
}

test('unvisited refitted decks are available and older cleared squares never become recovered fittings',()=>{
  const s=newRun();
  s.version=4;s.highest=35;s.floor=35;
  s.cleared={24:[128],35:[14]};
  upgradeRun(s);
  assert.deepEqual(availableParts(s).map(p=>p.floor),[49]);
  assert.deepEqual(restoredParts(s),[]);
  assert.equal(branchReward(s,24),'');assert.equal(branchReward(s,33),'');
  assert.match(branchReward(s,49),/410 金.*8 把铜钥.*2 把靛钥/);
});

test('each recovered part changes the ferry and the ending on its own',()=>{
  const scenes=new Set(),epilogues=new Set();
  for(let mask=0;mask<8;mask++){
    const parts=shipParts.filter((_,i)=>mask&(1<<i));
    const pixels=[],context={fillRect(...r){pixels.push([this.fillStyle,...r]);}};
    drawFerry({getContext:()=>context},parts);
    scenes.add(JSON.stringify(pixels));epilogues.add(voyageLine(parts));
  }
  assert.equal(scenes.size,8);
  assert.equal(epilogues.size,8);
});

test('the full sweep recovers all three fittings locally under each medicine policy',()=>{
  for(const healBelow of [100,160,200,230]){
    const {s,restorations}=playCampaign({mode:'collect',trade:true,healBelow,onStep(action,args,state){
      if(action==='actOnTile'&&['b','y'].includes(args[1]))assert.equal(state.highest,state.floor);
    }});
    assert.ok(s.finished);
    assert.deepEqual(restoredParts(s),shipParts);
    assert.equal(restorations.reduce((gold,part)=>gold+part.gold,0),930);
    assert.deepEqual(restorations.map(r=>r.floor),[24,35,49]);
  }
  for(const mode of ['explore','direct']){
    const {s,restorations}=playCampaign({mode,trade:true});
    assert.ok(s.finished);assert.deepEqual(restorations,[]);assert.deepEqual(restoredParts(s),[]);
  }
});
