import assert from 'node:assert/strict';
import test from 'node:test';
import {actOnTile, describe, encounter, newRun, tileAt} from '../apps/cove/spire-of-tides/versions/1.0.7/package/adventure.js';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';

function equippedTraveller(floor) {
  const state = Object.assign(newRun(), {floor, highest:floor, hp:900, atk:80, def:65});
  state.pos = floor === 13 ? 14 : 118;
  return state;
}

test('the kiln shows the actual stationed guards and honours damage and ward forecasts', () => {
  const cabinet = equippedTraveller(13);
  assert.equal(encounter(cabinet, 73).loss, 18);
  assert.equal(encounter(cabinet, 105).loss, 52);
  assert.equal(encounter(cabinet, 29).loss, 68);
  assert.match(describe(cabinet), /藏药釉衣蜥.*68/);
  assert.match(describe(cabinet), /守柜釉衣蜥.*52/);

  for (const [attack, ward, expectedLoss] of [[80, false, 76], [80, true, 57], [84, false, 38]]) {
    const sandPit = equippedTraveller(14);
    sandPit.atk = attack;
    sandPit.ward = ward;
    const preview = encounter(sandPit, 119);
    assert.equal(preview.enemy.name, '熔砂釉衣蜥');
    assert.equal(preview.reason, '');
    assert.equal(preview.loss, expectedLoss);
    actOnTile(sandPit, 119);
    assert.equal(sandPit.hp, preview.result.heroHp);
    assert.equal(sandPit.ward, false);
    assert.equal(tileAt(sandPit, 119), '.');
  }
});

test('the medicine cabinet is a separate choice from collecting the red glaze and reaching the stairs', () => {
  for (const mode of ['direct', 'explore', 'collect']) {
    const {s} = playCampaign({mode, trade:true, stopAt:15});
    assert.equal(s.floor, 15);
    const cabinet = s.cleared[13];
    assert.ok(cabinet.includes(105) && cabinet.includes(118), 'guard and red glaze');
    assert.equal(cabinet.includes(29), mode === 'collect', 'optional medicine guard');
    assert.equal(cabinet.includes(16), mode === 'collect', 'medicine stays behind its guard');
    assert.ok(s.cleared[14].includes(63), 'east corridor supply');
    assert.ok(s.cleared[14].includes(89) && s.cleared[14].includes(102), 'stone guards');
    assert.equal(s.cleared[14].includes(119), mode === 'collect', 'entrance shortcut');
  }
});
