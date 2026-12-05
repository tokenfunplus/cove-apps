import assert from 'node:assert/strict';
import test from 'node:test';
import {actOnTile, describe, encounter, newRun, safePath, tileAt} from '../apps/cove/spire-of-tides/versions/1.0.7/package/adventure.js';
import {campaignFloor, upgradeRun} from '../apps/cove/spire-of-tides/versions/1.0.7/package/campaign.js';
import {formatRecord} from '../apps/cove/spire-of-tides/versions/1.0.7/package/record-format.js';
import {translate} from '../apps/cove/spire-of-tides/versions/1.0.7/package/translate.js';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';
import {describe as describePrevious, newRun as previousRun} from '../apps/cove/spire-of-tides/versions/1.0.6/package/adventure.js';

test('exploring and collecting on the first ascent offer both safe fights and sustained resistance', () => {
  for (const mode of ['explore', 'collect']) {
    const {fights} = playCampaign({mode, trade:true, stopAt:11});
    const early = fights.filter(hit => hit.floor >= 6 && hit.floor <= 9);
    assert.ok(early.some(hit => hit.loss === 0), mode+' has an inexpensive way to use earned equipment');
    assert.ok(early.filter(hit => hit.loss > 0).length >= early.length / 2, mode+' has regular counterattacks');
    for (const floor of [6,7,8,9]) assert.ok(early.some(hit => hit.floor === floor && hit.loss > 0), mode+' '+floor+'F');
  }
});

test('the north niche trades an optional guard fight for the existing blade crystal', () => {
  const s = Object.assign(newRun(), {floor:9, highest:9, hp:716, atk:65, def:52, xp:183});
  s.gear.weapon = {name:'潮纹短刃', value:4};
  const board = campaignFloor(s).join('');
  s.pos = board.indexOf('<');
  // Open every other obstacle. The guard alone blocks the crystal and the stairs remain reachable.
  s.cleared[9] = Array.from(board).flatMap((tile,p) => !'#.<>S'.includes(tile) && p !== 31 && p !== 18 ? [p] : []);
  assert.equal(tileAt(s,18),'a');
  assert.equal(tileAt(s,22),'.');
  assert.equal(safePath(s,18),null);
  assert.ok(safePath(s,board.indexOf('>')));
  const {enemy, loss} = encounter(s,31);
  assert.equal(enemy.name,'截潮石卫');
  assert.equal(loss,44);
  assert.equal(translate(enemy.name),'Sluice Golem');
  assert.doesNotMatch(translate(enemy.note), /\p{Script=Han}/u);
  const chinese = describe(s,31), english = formatRecord(chinese,'en');
  assert.match(english,/Elite · Sluice Golem/);
  assert.equal(formatRecord(english,'zh'),chinese);
  actOnTile(s,31);
  assert.equal(s.hp,716-loss);
  const attack = s.atk;
  actOnTile(s,18);
  assert.equal(s.atk,attack+2);
  assert.equal(tileAt(s,18),'.');
});

test('upgrading keeps visited tidegate terrain, spent crystals, character position and old field notes', () => {
  for (const collected of [false,true]) {
    const previous = Object.assign(previousRun(), {floor:9, highest:10, pos:18, hp:716, atk:65, def:52, cleared:{9:collected?[22,31]:[]}});
    const attachment = describePrevious(previous);
    const upgraded = upgradeRun(structuredClone(previous));
    assert.deepEqual(upgraded.cleared,previous.cleared);
    assert.equal(upgraded.atk,previous.atk);
    assert.equal(upgraded.pos,18);
    assert.equal(tileAt(upgraded,18),'.');
    assert.equal(tileAt(upgraded,22),collected?'.':'a');
    assert.equal(tileAt(upgraded,31),collected?'.':'1');
    if (!collected) assert.equal(encounter(upgraded,31).loss,7);
    assert.equal(formatRecord(formatRecord(attachment,'en'),'zh'),attachment);
    assert.deepEqual(upgradeRun(structuredClone(upgraded)),upgraded);
  }
  const unseen = upgradeRun(Object.assign(previousRun(), {floor:8,highest:8}));
  assert.deepEqual(campaignFloor(unseen,9),campaignFloor(newRun(),9));
});
