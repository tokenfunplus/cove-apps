import assert from 'node:assert/strict';
import test from 'node:test';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';
import {actOnTile,describe,tiles} from '../apps/cove/spire-of-tides/versions/1.0.7/package/adventure.js';
import {landmarkDone,sealLead,upgradeRun} from '../apps/cove/spire-of-tides/versions/1.0.7/package/campaign.js';
import {activeFormation,formationHint} from '../apps/cove/spire-of-tides/versions/1.0.7/package/tactics.js';

test('the star-rail hint and chat record keep the bearing undiscovered until the ruler is read',()=>{
  const {s}=playCampaign({mode:'explore',trade:true,stopAt:32});
  const rail=activeFormation(s);
  assert.doesNotMatch(formationHint(rail),/西弦/);
  assert.throws(()=>actOnTile(s,rail.cells[0]),e=>e.message.includes('偏光镜')&&!e.message.includes('西弦'));
  assert.doesNotMatch(describe(s),/西弦/);
  assert.match(sealLead(s,36),/先读 32F 观星尺/);

  const ruler=tiles(s).join('').indexOf('u');
  actOnTile(s,ruler+13); // Open the door outside the instrument.
  assert.equal(landmarkDone(s,32),false);
  assert.doesNotMatch(describe(s),/西弦/);
  actOnTile(s,ruler);
  assert.match(s.message,/西弦/);
  const reloaded=upgradeRun(JSON.parse(JSON.stringify(s)));
  assert.match(describe(reloaded),/西弦/);
  assert.match(sealLead(reloaded,36),/西弦/);
});
