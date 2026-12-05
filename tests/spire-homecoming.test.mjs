import assert from 'node:assert/strict';
import test from 'node:test';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';
import {commissionLights, describe, residentsHere, revisit, safePath, visit} from '../apps/cove/spire-of-tides/versions/1.0.7/package/adventure.js';
import {drawFerry, runningLights} from '../apps/cove/spire-of-tides/versions/1.0.7/package/salvage.js';
import {formatRecord} from '../apps/cove/spire-of-tides/versions/1.0.7/package/record-format.js';
import {translate} from '../apps/cove/spire-of-tides/versions/1.0.7/package/translate.js';
import {harborSignals, homeportArrival, homeportEpilogue} from '../apps/cove/spire-of-tides/versions/1.0.7/package/world.js';
import {bellsRung, ferryStop, passageLog, savedVoyageScreen} from '../apps/cove/spire-of-tides/versions/1.0.7/package/ferry-log.js';

test('the ferry log advances once per bell and holds outside the gate until the player rings the last bell', () => {
  const stops = ['Open water', 'Red buoy at the reef', 'Inside the sandbar', 'Pilot channel', 'Outside the west gate', 'West Harbor pier'];
  const state = {bosses: [], finished: false};
  for (const [count, stop] of stops.entries()) {
    if (count > 0) state.bosses.push(count * 10);
    if (count === 5) {
      assert.equal(bellsRung(state), 4);
      state.finished = true;
    }
    assert.equal(bellsRung(state), count);
    assert.equal(translate(ferryStop(count)), stop);
    const log = passageLog(count);
    assert.match(log, /\p{Script=Han}/u);
    assert.doesNotMatch(translate(log), /\p{Script=Han}/u);
  }
});

test('a fresh voyage opens the prologue and an existing save resumes its chosen screen', () => {
  const fresh = {highest: 1, finished: false};
  assert.equal(savedVoyageScreen(fresh, 0), 'intro');
  assert.equal(savedVoyageScreen(fresh, 4), '');
  assert.equal(savedVoyageScreen({highest: 20, finished: false}, 35), '');
  assert.equal(savedVoyageScreen({highest: 50, finished: true}, 140), '');
  for (const saved of ['title', 'intro']) {
    assert.equal(savedVoyageScreen({...fresh, voyageScreen: saved}, 5), saved);
  }
});

test('the rescue is promised at Tidegate and completed by ringing the bell after the final keeper', () => {
  let sawCrown = false, freedBell = false;
  const {s} = playCampaign({mode:'direct', trade:true, onStep(action, args, state) {
    if (action === 'newRun') assert.equal(state.message, harborSignals[0]);
    if (state.floor === 50 && !sawCrown) {
      assert.match(translate(state.message), /seven nights/);
      sawCrown = true;
    }
    if (state.bosses.includes(50) && !state.finished) freedBell = true;
  }});
  assert.ok(sawCrown && freedBell && s.finished);
  assert.equal(s.message, homeportArrival);
  for (const line of [...harborSignals, homeportArrival, homeportEpilogue]) {
    assert.doesNotMatch(translate(line), /\p{Script=Han}/u);
    assert.equal(translate(line, 'zh'), line);
  }
  revisit(s, 50);
  assert.ok(s.finished);
  assert.doesNotMatch(translate(s.message), /seven nights/);
});

test('completed field notes with and without the epilogue round-trip in English and Chinese', () => {
  for (const mode of ['direct', 'collect']) {
    const {s} = playCampaign({mode, trade:true});
    const current = describe(s);
    assert.ok(current.includes(homeportEpilogue));
    const archived = current.split('\n').filter(line => line !== homeportEpilogue).join('\n');
    for (const chinese of [archived, current]) {
      const english = formatRecord(chinese, 'en');
      assert.doesNotMatch(english, /\p{Script=Han}/u);
      assert.equal(english.includes('the morning ferry'), chinese === current);
      assert.equal(formatRecord(english, 'zh'), chinese);
      assert.equal(formatRecord(formatRecord(english, 'zh'), 'en'), english);
    }
  }
});

test('a traveler can commission running lights in person and see the lasting result in the homecoming note and ferry',()=>{
  let atKeeper=null;
  const route={mode:'explore',trade:true,healBelow:160};
  const unlit=playCampaign(route).s;
  const {s}=playCampaign({...route,onStep(action,args,state){
    if(state.floor!==46||state.ferryLights||action!=='actOnTile')return;
    const keeper=residentsHere(state).find(spot=>spot.id==='bai');
    if(!safePath(state,keeper.pos))return;
    visit(state,'bai');atKeeper=structuredClone(state);
    const gold=state.gold;
    commissionLights(state);assert.equal(state.gold,gold-runningLights.price);
    assert.throws(()=>commissionLights(state),/已装上/);
    assert.equal(state.gold,gold-runningLights.price);
  }});
  assert.ok(s.finished&&s.ferryLights);
  assert.equal(s.gold,unlit.gold-runningLights.price);
  const chinese=describe(s),english=formatRecord(chinese,'en');
  assert.match(english,/running lights are fitted/);
  assert.match(english,/Red and green lamps/);
  assert.equal(formatRecord(english,'zh'),chinese);
  const pixels=lights=>{
    const calls=[],context={fillRect(...args){calls.push([this.fillStyle,...args]);}};
    drawFerry({getContext:()=>context},[],lights);
    return calls;
  };
  assert.notDeepEqual(pixels(false),pixels(true));
  for(const change of [state=>{state.gold=599;},state=>{state.pos=-1;},state=>{state.floor=41;}]){
    const copy=structuredClone(atKeeper);change(copy);const before=structuredClone(copy);
    assert.throws(()=>commissionLights(copy));assert.deepEqual(copy,before);
  }
});
