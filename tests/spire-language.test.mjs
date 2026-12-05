import assert from 'node:assert/strict';
import test from 'node:test';
import {newRun,describe} from '../apps/cove/spire-of-tides/versions/1.0.2/package/adventure.js';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';
import {formatRecord} from '../apps/cove/spire-of-tides/versions/1.0.2/package/record-format.js';
import {translate} from '../apps/cove/spire-of-tides/versions/1.0.2/package/translate.js';
import {floorName} from '../apps/cove/spire-of-tides/versions/1.0.2/package/world.js';

test('English UI preserves every attack breakpoint and keeps a saved message available in Chinese', () => {
  const message='攻击 +1（至 124）可少打 1 轮，预计损血降至 152。';
  assert.deepEqual(translate(message).match(/\d+/g),['1','124','1','152']);
  assert.doesNotMatch(translate(message),/\p{Script=Han}/u);
  assert.equal(translate(message,'zh'),message);
  assert.equal(translate('潮痕之塔'),'Spire of Tides');
  for(let floor=1;floor<=50;floor++) assert.doesNotMatch(translate(floorName(floor)),/\p{Script=Han}/u);
});

test('new, mid-campaign and completed voyages share the same board and resource totals in either language', () => {
  const sample=[newRun()];
  playCampaign({mode:'collect',trade:true,onStep(action,args,state) {
    if ((action==='actOnTile'&&[24,35,49].includes(state.floor)&&['y','b'].includes(args[1]))||state.finished) {
      sample.push(structuredClone(state));
    }
  }});
  assert.equal(sample.length,5);
  for(const state of sample) {
    const old=structuredClone(state),zh=describe(state),en=formatRecord(zh,'en');
    assert.match(en,new RegExp('^Floor '+state.floor+' '));
    assert.doesNotMatch(en,/\p{Script=Han}/u);
    assert.equal(formatRecord(en,'zh'),zh);
    assert.deepEqual(state,old);
  }
});
