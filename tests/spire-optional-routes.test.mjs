import assert from 'node:assert/strict';
import test from 'node:test';
import {actOnTile, encounter, newRun, revisit, safePath, tileAt} from '../apps/cove/spire-of-tides/versions/1.0.2/package/adventure.js';
import {approachNote, campaignFloor, upgradeRun} from '../apps/cove/spire-of-tides/versions/1.0.2/package/campaign.js';
import {salvageAttackHint} from '../apps/cove/spire-of-tides/versions/1.0.2/package/combat.js';
import {opponentAt} from '../apps/cove/spire-of-tides/versions/1.0.2/package/tactics.js';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';

// Attack and defense are the collector's first-visit stats. The next breakpoint
// is the first increase that removes a full counter, or both claws of a double hit.
const rooms = [
  {floor:24, guard:115, prize:128, tile:'C', name:'封函镜叶螳', atk:123, def:109, next:124, loss:228, improved:152},
  {floor:28, guard:126, prize:14, tile:'s', name:'装帧石卫', atk:137, def:120, next:140, loss:196, improved:147},
  {floor:33, guard:31, prize:18, tile:'s', name:'护匣碎晶鸮', atk:157, def:142, next:159, loss:270, improved:180},
  {floor:35, guard:15, prize:14, tile:'C', name:'月蚀偏星哨', atk:167, def:153, next:169, loss:250, improved:200},
  {floor:39, guard:102, prize:74, tile:'s', name:'双弦碎晶鸮', atk:180, def:167, next:182, loss:288, improved:192},
  {floor:49, guard:81, prize:68, tile:'C', name:'断缆冠冕哨', atk:221, def:209, next:222, loss:236, improved:177}
];

test('each optional guard controls its reward but leaves the stairs and seal stations accessible', () => {
  for (const {floor, guard, prize, tile, name} of rooms) {
    const s = newRun();
    s.highest = 50;
    revisit(s, floor);
    const board = campaignFloor(s).join('');
    // Resolve other obstacles to isolate this guard even when every detour is open.
    s.cleared[floor] = [...board].flatMap((t, i) => '#<>*u'.includes(t) || i === guard || i === prize ? [] : [i]);
    assert.equal(tileAt(s, prize), tile);
    assert.ok(safePath(s, guard), name);
    assert.ok(safePath(s, board.indexOf('>')), floor+'F stairs');
    if (board.includes('u')) assert.ok(safePath(s, board.indexOf('u')), floor+'F seal station');
    assert.equal(safePath(s, prize), null, name+' guards the side room');
    s.cleared[floor].push(guard);
    assert.ok(safePath(s, prize), floor+'F prize reachable after combat');
  }
});

test('a small, reachable increase in weapon power removes one retaliation at each optional post', () => {
  for (const {floor, guard, name, atk, def, next, loss, improved} of rooms) {
    const s = Object.assign(newRun(), {floor, highest:floor, pos:guard, hp:1200, atk, def});
    const first = encounter(s, guard);
    assert.equal(first.enemy.name, name);
    assert.ok(first.enemy.elite);
    assert.equal(first.reason, '');
    assert.equal(first.loss, loss);
    assert.equal(salvageAttackHint(s, first.enemy, first.result), '攻击 +'+(next-atk)+'（至 '+next+'）可少打 1 轮，预计损血降至 '+improved+'。');
    s.atk = next-1;
    assert.equal(encounter(s, guard).loss, loss);
    s.atk = next;
    assert.equal(encounter(s, guard).loss, improved);
    if (first.enemy.trait === '先手') {
      s.ward = true;
      assert.equal(encounter(s, guard).loss, improved-(first.enemy.atk-def));
    }
  }
});

test('the equipment tip reflects the actual lamp and stays silent for ordinary fights and unhelpful purchases', () => {
  const room = rooms.find(r => r.floor === 35);
  const s = Object.assign(newRun(), {floor:35, highest:35, pos:room.guard, hp:900, atk:room.atk, def:room.def, ward:true});
  const tip = pos => {
    const {enemy,result} = encounter(s, pos);
    return salvageAttackHint(s, enemy, result);
  };
  assert.match(tip(room.guard), /攻击 \+2.*少打 1 轮，预计损血降至 150。/);
  assert.equal(tip(126), ''); // The ordinary rail sentry uses the same species.
  s.ward = false;
  s.hp = 50;
  assert.equal(tip(room.guard), ''); // Cannot survive the opener.
  s.hp = 900;
  s.atk = room.next+100;
  assert.equal(tip(room.guard), ''); // Already wins in one round but still pays for the opener.
  s.def = 250;
  assert.equal(tip(room.guard), ''); // No damage to improve.
  s.atk = 100;
  assert.equal(tip(room.guard), ''); // Armor cannot be pierced.
});

test('a traveller can leave the nameplate, replace their blade, return to the same guard and repair it', () => {
  const earlier = playCampaign({mode:'explore',trade:true,stopAt:25}).s;
  revisit(earlier, 24);
  const early = encounter(earlier, 115);
  const later = playCampaign({mode:'explore',trade:true,stopAt:30}).s;
  revisit(later, 24);
  const late = encounter(later, 115);
  assert.equal(early.reason, '');
  assert.equal(late.reason, '');
  assert.equal(early.enemy.name, late.enemy.name);
  assert.notEqual(earlier.gear.weapon.name, later.gear.weapon.name);
  assert.ok(late.loss < early.loss / 2);
  actOnTile(later, 115);
  actOnTile(later, 128, 'b');
  assert.equal(tileAt(later, 128), '.');
});

test('an upgraded save keeps the old guards and old loot on every floor already visited', () => {
  const old = Object.assign(newRun(), {version:4, highest:35, floor:35, gold:201, cleared:{24:[128], 28:[14]}});
  const s = upgradeRun(structuredClone(old));
  assert.equal(s.version, 5);
  assert.deepEqual(s.cleared, old.cleared);
  assert.equal(s.gold, old.gold);
  const fresh = newRun();
  for (const {floor, guard, name} of rooms) {
    s.floor = fresh.floor = floor;
    assert.equal(opponentAt(fresh, guard).name, name);
    assert.equal(opponentAt(s, guard).name === name, floor > old.highest);
    assert.equal(approachNote(s, floor).includes(name), floor > old.highest);
  }
  for (const f of [24, 35]) assert.ok(!campaignFloor(s, f).join('').includes('C'));
  assert.equal(campaignFloor(s, 28).join('')[126], '4');
  assert.equal(campaignFloor(s, 39).join('')[74], 's');
  assert.equal(campaignFloor(s, 49).join('')[68], 'C');
  assert.deepEqual(upgradeRun(structuredClone(s)), s);
});

test('all twelve campaigns can finish without returning for provisions or entering an unwanted side room', () => {
  for (const mode of ['direct','explore','collect']) for (const healBelow of [100,160,200,230]) {
    const label = mode+' '+healBelow;
    const {s, bosses} = playCampaign({mode, healBelow, trade:true, onStep(action, args, state) {
      if (state.highest > 5) assert.equal(state.floor, state.highest, label+' detour');
    }});
    assert.ok(s.finished, label);
    assert.equal(bosses.length, 5);
    for (const {floor, guard, prize} of rooms) {
      assert.equal(s.cleared[floor].includes(guard), mode === 'collect', label+' '+floor+'F guard');
      assert.equal(s.cleared[floor].includes(prize), mode === 'collect', label+' '+floor+'F prize');
    }
  }
});
