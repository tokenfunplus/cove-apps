import assert from 'node:assert/strict';
import test from 'node:test';
import {describe, encounter, newRun, tiles} from '../apps/cove/spire-of-tides/versions/1.0.2/package/adventure.js';
import {formatRecord} from '../apps/cove/spire-of-tides/versions/1.0.2/package/record-format.js';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';

test('English and Chinese field notes preserve the captured map, elite guards, formations and ferry', () => {
  for (const floor of [21, 35]) {
    const {s} = playCampaign({mode:'collect', trade:true, stopAt:floor});
    const chinese = describe(s);
    const english = formatRecord(chinese, 'en');
    assert.match(english, new RegExp('^Floor '+floor+' · '));
    assert.doesNotMatch(english, /\p{Script=Han}/u);
    assert.match(english, floor===21?/Spore link \(col,row\)/:/Star rail \(col,row\)/);
    if (floor===35) {
      assert.match(english, /Ferry fittings 1\/3 · Brass Nameplate/);
      assert.match(english, /2 Elite · Eclipse Sentry .*row 2, col 3/);
    }
    assert.equal(formatRecord(english, 'zh'), chinese);
  }
});

test('legacy seal clues round-trip, and a freeform attached note stays verbatim', () => {
  const s = {...newRun(), floor:30, highest:30, legacyThrough:30};
  const chinese = describe(s);
  const english = formatRecord(chinese, 'en');
  assert.doesNotMatch(english, /\p{Script=Han}/u);
  assert.equal(formatRecord(english, 'zh'), chinese);
  const note = '阿满 once told me to save a key.';
  assert.equal(formatRecord(note,'en'),note);
  assert.equal(formatRecord(note,'zh'),note);
});

test('selected encounters archive the current gear, exact outcome and access conditions in either language',()=>{
  const s=newRun(),guard=tiles(s).join('').indexOf('3');
  const capture=()=>formatRecord(describe(s,guard),'en');
  const archive=capture(),quote=encounter(s,guard);
  assert.match(archive,/Selected guard: Dike Golem · row 5, col 10/);
  assert.match(archive,/Weapon: Rigging Knife/);
  assert.ok(archive.includes('Forecast: Lose '+quote.loss+' HP · '+quote.result.heroHp+' HP left'));
  assert.equal(formatRecord(archive,'zh'),describe(s,guard));
  s.hp=1;
  assert.match(capture(),/Forecast: Defeat · 0 HP left/);
  assert.match(capture(),/Fight conditions: You do not have enough HP/);
  assert.equal(formatRecord(capture(),'zh'),describe(s,guard));
  s.atk=0;
  assert.match(capture(),/Forecast: Your attacks cannot pierce the guard’s armor/);
  s.cleared[1]=[guard];
  assert.doesNotMatch(capture(),/Selected guard|Forecast:/);
  assert.doesNotMatch(describe(s),/关注守卫/);
  assert.match(archive,/Forecast: Lose 24 HP · 56 HP left/);
});
