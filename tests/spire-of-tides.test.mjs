import test from 'node:test';
import assert from 'node:assert/strict';
import {levels} from '../apps/cove/spire-of-tides/versions/1.0.2/package/levels.js';
import {people,personById,residentSpots} from '../apps/cove/spire-of-tides/versions/1.0.2/package/people.js';
import {newRun,tiles,tileAt,safePath,claim,visit,purchase,lightLamp,actOnTile,revisit,undoDoor,encounter,describe,canBindSeal,bindSeal,outpostResult} from '../apps/cove/spire-of-tides/versions/1.0.2/package/adventure.js';
import {buy,forecast,wares} from '../apps/cove/spire-of-tides/versions/1.0.2/package/market.js';
import {foe,keeperLevelRanges} from '../apps/cove/spire-of-tides/versions/1.0.2/package/world.js';
import {campaignFloor,floorGuards,landmarkDone,upgradeRun} from '../apps/cove/spire-of-tides/versions/1.0.2/package/campaign.js';
import {levelProgress,experienceReward,experienceForLevel} from '../apps/cove/spire-of-tides/versions/1.0.2/package/growth.js';
import {activeFormation,formationRecord,readFormationRecord,elitePositions,readElitePositions} from '../apps/cove/spire-of-tides/versions/1.0.2/package/tactics.js';
import {reviewRoute,stairFights} from '../apps/cove/spire-of-tides/tools/review-floors.mjs';
import {playCampaign} from '../apps/cove/spire-of-tides/tools/play-campaign.mjs';
import {resolveMelee,survivalHint} from '../apps/cove/spire-of-tides/versions/1.0.2/package/combat.js';
import {heroCombatStyle,drawFieldClash,drawHeroTechnique} from '../apps/cove/spire-of-tides/versions/1.0.2/package/combat-art.js';
import {summitHit} from '../apps/cove/spire-of-tides/versions/1.0.2/package/map-art.js';
import {beastGlyph,roster} from '../apps/cove/spire-of-tides/versions/1.0.2/package/bestiary.js';
import {openSave} from '../apps/cove/spire-of-tides/versions/1.0.2/package/save.js';

test('Cove save contention preserves a single action and detects competing revisions',async t=>{
  const busy=()=>Error('database is locked (5) (SQLITE_BUSY)');
  const state=newRun(),next={...state,gold:0};
  let row={revision:0,payload:JSON.stringify(state)},attempts=0;
  let migrations=0,inserts=0,reads=0;
  const sql={
    async migrate(){if(++migrations===1)throw busy();},
    async query(){if(++reads===1)throw busy();return [row];},
    async execute(statement,[payload,revision]){
      if(statement.startsWith('INSERT')){
        if(++inserts===1)throw busy();
        return {changes:0};
      }
      attempts++;
      if(attempts<=2)throw busy();
      if(row.revision!==revision)return {changes:0};
      row={revision:revision+1,payload};
      return {changes:1};
    }
  };
  globalThis.cove={ready:Promise.resolve(),sql};t.after(()=>{delete globalThis.cove;});
  const store=await openSave();
  assert.deepEqual(await store.read(),{revision:0,state});assert.deepEqual([migrations,inserts,reads],[2,2,2]);
  await store.write(next,0);
  assert.equal(attempts,3);assert.deepEqual(await store.read(),{revision:1,state:next});

  // A lost acknowledgement can be followed by a busy read as well.
  let firstRead=true;
  sql.query=async()=>{if(firstRead){firstRead=false;throw busy();}return [row];};
  sql.execute=async(statement,[payload,revision])=>{
    if(row.revision!==revision)return {changes:0};
    row={revision:revision+1,payload};throw busy();
  };
  const advanced={...next,hp:75};await store.write(advanced,1);
  assert.deepEqual(await store.read(),{revision:2,state:advanced});

  sql.execute=async()=>{row={revision:3,payload:JSON.stringify({...advanced,gold:10})};throw busy();};
  await assert.rejects(store.write({...advanced,gold:7},2),/另一扇窗口/);
  assert.equal((await store.read()).state.gold,10);

  attempts=0;sql.execute=async()=>{attempts++;throw busy();};
  await assert.rejects(store.write(advanced,3),/存档暂时被占用/);
  assert.ok(attempts>1&&attempts<10);assert.equal((await store.read()).revision,3);

  attempts=0;sql.execute=async()=>{attempts++;throw Error('permission denied');};
  await assert.rejects(store.write(advanced,3),/permission denied/);assert.equal(attempts,1);
});

test('all rooms are connected; residents occupy traversable ground and bells guard one exit each',()=>{
  assert.equal(levels.length,50);
  assert.equal(new Set(levels.map(rows=>rows.join(''))).size,50);
  assert.equal(new Set(people.map(p=>p.id)).size,16);
  for(let i=0;i<levels.length;i++){
    const floor=i+1,rows=campaignFloor({},floor),map=rows.join(''), queue=[map.indexOf('<')], seen=new Set(queue);
    assert.equal(rows.length,11);assert.ok(rows.every(row=>row.length===13));
    for(const pos of queue){
      for(const step of [-13,13,-1,1]){
        const next=pos+step;
        if(map[next] && map[next]!=='#' && !seen.has(next)){seen.add(next);queue.push(next);}
      }
    }
    assert.equal(seen.size,[...map].filter(t=>t!=='#').length,'floor '+floor);
    const spots=residentSpots(floor,rows);
    assert.equal(new Set(spots.map(p=>p.pos)).size,spots.length);
    for(const p of spots){assert.ok('.S'.includes(map[p.pos]));assert.ok(personById(p.id));}
    assert.equal([...map].filter(t=>t==='Q').length,floor%10===0?1:0);
    assert.equal([...map].filter(t=>t==='>'||t==='*').length,1);
  }
});

test('trading, affordability, duplicate equipment, forecasts and guard drops',()=>{
  const s=newRun();
  assert.throws(()=>purchase(s,'aman','shield'));
  visit(s,'aman');
  assert.deepEqual(forecast(s,wares(s,'aman')[0]),{name:'堤岸石卫',before:'24 点',after:'18 点'});
  purchase(s,'aman','shield');assert.equal(s.gold,0);assert.equal(s.def,9);
  assert.throws(()=>purchase(s,'aman','shield'));assert.throws(()=>purchase(s,'aman','tonic'));
  for(const p of [94,97,99,61])actOnTile(s,p);
  assert.equal(s.hp,74);assert.equal(s.gold,8);actOnTile(s,61);assert.equal(s.gold,8);
  visit(s,'aman');purchase(s,'aman','tonic');assert.equal(s.hp,98);assert.equal(s.gold,3);
  assert.equal(s.sales['aman/0/tonic'],1);
});

test('stock follows a travelling shop and errands pay once',()=>{
  const s=newRun();s.highest=10;s.gold=100;
  revisit(s,10);actOnTile(s,tiles(s).join('').indexOf('y'));visit(s,'aman');purchase(s,'aman','bronze');purchase(s,'aman','bronze');
  revisit(s,8);assert.equal(wares(s,'aman').find(x=>x.id==='bronze').remaining,0);
  revisit(s,1);visit(s,'ating');assert.throws(()=>claim(s,'ating'));
  s.bosses.push(10);claim(s,'ating');assert.throws(()=>claim(s,'ating'));assert.equal(s.gold,94);
});

test('both outposts are reachable before combat and honour their forecast once, also on old maps',()=>{
  for(const floor of [35,44])for(const legacyThrough of [0,50]){
    const s=newRun();s.highest=50;s.legacyThrough=legacyThrough;s.hp=490;s.gold=0;
    revisit(s,floor);const pos=tiles(s).join('').indexOf('K');
    assert.equal(safePath(s,pos).length,floor===35?2:1);
    assert.match(describe(s),/K 巡守整备台/);
    const forecast=outpostResult(s);
    assert.equal(forecast.hp,500);actOnTile(s,pos);
    assert.deepEqual([s.hp,s.atk,s.def],[forecast.hp,forecast.atk,forecast.def]);
    assert.equal(s.gold,0);
    const loaded=JSON.parse(JSON.stringify(s));revisit(loaded,floor);
    assert.equal(tileAt(loaded,pos),'.');
    loaded.hp=1;actOnTile(loaded,pos);assert.equal(loaded.hp,1);
  }
  const trained=newRun();Object.assign(trained,{floor:44,hp:700,atk:250,def:250});
  assert.deepEqual(outpostResult(trained),{hp:700,atk:250,def:250});
});

test('the estuary stall and its supplies are available on each map edition',()=>{
  for(const edition of [{},{legacyThrough:50},{originalPatrolsThrough:50}]){
    const s=Object.assign(newRun(),edition,{highest:27});
    revisit(s,5);assert.equal(tileAt(s,s.pos+13),'H');
    revisit(s,8);
    const stall=residentSpots(8,tiles(s)).find(person=>person.id==='aman');
    assert.equal(safePath(s,stall.pos).length,1);
    assert.equal(tileAt(s,47),'H');
    revisit(s,21);const bottle=s.pos-13;
    assert.equal(tileAt(s,bottle),'H');s.cleared[21]=[bottle];
    assert.equal(tileAt(s,bottle),'.');
    for(const [floor,trainingLevel,hpLimit,steps] of [[10,7,470,4],[20,13,360,1],[27,17,480,2]]){
      const run=Object.assign(newRun(),edition,{highest:floor,hp:8,atk:200,def:150,gold:0});
      revisit(run,floor);
      if(floor===10){
        actOnTile(run,tiles(run).join('').indexOf('y'));
        const stall=residentSpots(floor,tiles(run)).find(spot=>spot.id==='aman');
        assert.ok(safePath(run,stall.pos),'can shop before deciding to train');
      }
      const post=tiles(run).join('').indexOf('K');
      assert.equal(safePath(run,post).length,steps);
      const forecast=outpostResult(run);
      assert.equal(run.xp,0);
      assert.deepEqual(forecast,{hp:hpLimit,atk:200+trainingLevel-1,def:150+trainingLevel-1,xp:experienceForLevel(trainingLevel)});
      assert.equal(levelProgress(forecast.xp).level,trainingLevel);
      assert.equal(levelProgress(forecast.xp-1).level,trainingLevel-1);
      actOnTile(run,post);
      for(const stat of ['hp','atk','def','xp'])assert.equal(run[stat],forecast[stat]);
      assert.equal(run.gold,0);
      const loaded=structuredClone(run);revisit(loaded,floor);
      loaded.hp=1;actOnTile(loaded,post);assert.equal(loaded.hp,1);assert.equal(loaded.xp,forecast.xp);
      Object.assign(run,{xp:experienceForLevel(20)+5,hp:650});
      assert.deepEqual(outpostResult(run),{hp:650,atk:forecast.atk,def:forecast.def});
    }
  }
});

test('crown medicine uses the original bottle on 41F and a new square on 43F across map editions',()=>{
  for(const edition of [{},{legacyThrough:50},{originalPatrolsThrough:50}]){
    const s=Object.assign(newRun(),edition,{highest:43,cleared:{41:[22]}});
    revisit(s,41);assert.equal(tiles(s).join('')[22],'H');assert.equal(tileAt(s,22),'.');
    revisit(s,43);assert.equal(tileAt(s,66),'H');
    s.pos=79;s.cleared[43]=[79]; // Just past the ray, heading to the western stairs.
    const hp=s.hp;actOnTile(s,66);assert.equal(s.hp,hp+100);
    assert.equal(tileAt(s,66),'.');actOnTile(s,66);assert.equal(s.hp,hp+100);
  }
});

test('the crown stall is beside the stairs and training honours equipment bought on either visit',()=>{
  const after=[];
  for(const trainFirst of [false,true]){
    const s=newRun();s.highest=44;s.gold=80;revisit(s,44);
    const shop=residentSpots(44,tiles(s)).find(spot=>spot.id==='aman');
    assert.equal(safePath(s,shop.pos).length,1);
    const station=tiles(s).join('').indexOf('K');
    if(trainFirst)actOnTile(s,station);
    visit(s,'aman');purchase(s,'aman','shield');
    if(!trainFirst)actOnTile(s,station);
    after.push([s.atk,s.def,s.gear.shield.value,s.gold]);
  }
  assert.deepEqual(after[0],after[1]);assert.ok(after[0][2]>0);
});

test('portable lamp is consumed on the first damaging enemy hit, including a preemptive attack',()=>{
  const s=newRun();s.highest=3;revisit(s,3);visit(s,'yanpo');purchase(s,'yanpo','oil');
  assert.equal(s.oil,1);lightLamp(s);assert.throws(()=>lightLamp(s));assert.equal(s.oil,0);
  const opener=resolveMelee(s,{hp:8,atk:20,def:1,trait:'先手'});
  assert.equal(opener.hits[0].warded,true);assert.equal(opener.hits[0].damage,0);
  revisit(s,1);for(const p of [94,97,99,61])actOnTile(s,p);
  assert.equal(s.ward,false);assert.equal(s.hp,80);
});

test('the library stall follows the traveller and the observatory has its own entrance dispensary',()=>{
  const s=newRun();s.highest=33;s.gold=300;
  for(const [floor,merchant,gain] of [[29,'aman',80],[31,'yanpo',90]]){
    revisit(s,floor);
    const shop=residentSpots(floor,tiles(s)).find(spot=>spot.id===merchant);
    assert.equal(safePath(s,shop.pos).length,1);
    visit(s,merchant);purchase(s,merchant,'amber');
    const dose=tiles(s).join('').indexOf('H'),hp=s.hp;
    assert.ok(describe(s).includes('H 浓潮露（生命 +'+gain+'）'));
    if(floor===31)actOnTile(s,tiles(s).join('').indexOf('g'));
    actOnTile(s,dose);assert.equal(s.hp,hp+gain);
    revisit(s,floor);assert.equal(tileAt(s,dose),'.');
    assert.equal(wares(s,merchant).find(item=>item.id==='amber').remaining,2);
  }
  revisit(s,28);
  assert.equal(wares(s,'aman').find(item=>item.id==='amber').remaining,2);
  revisit(s,33);
  assert.equal(wares(s,'su').find(item=>item.id==='amber').remaining,3);
});

test('all field-guide silhouettes read as separate creatures and fit inside one map tile',()=>{
  const outlines=new Set();
  for(const [zone,region] of roster.entries())for(const kind of region.keys()){
    const pixels=[];
    beastGlyph((x,y,w,h,color)=>{
      assert.match(color,/^#[0-9a-f]{6}$/i);
      assert.ok(x>=0 && y>=0 && x+w<=24 && y+h<=24,`creature ${zone}/${kind} crosses a tile edge`);
      pixels.push([x,y]);
    },4,7,zone,kind);
    assert.ok(pixels.length>0);
    const left=Math.min(...pixels.map(([x])=>x)),top=Math.min(...pixels.map(([,y])=>y));
    // Discard colour and placement so a duplicate silhouette cannot pass by recolouring it.
    const silhouette=pixels.map(([x,y])=>(y-top)*24+x-left).sort((a,b)=>a-b).join(',');
    assert.ok(!outlines.has(silhouette),`reused outline for creature ${zone}/${kind}`);
    outlines.add(silhouette);
  }
});

test('the summit guardian can be inspected across its painted silhouette until defeated',()=>{
  const grid=campaignFloor(newRun(),50),pos=grid.join('').indexOf('Q');
  // Visor sits above the combat tile; the top left corner of the same tile is air.
  assert.equal(summitHit(grid,[],156,29),pos);
  assert.equal(summitHit(grid,[],144,24),null);
  assert.equal(summitHit(grid,[pos],156,29),null);
  const withLoot=grid.map(row=>row.replace('*','h'));
  assert.equal(summitHit(withLoot,[],156,29),null);
});

test('elite marks agree between the active chart and the attached card, including older expeditions',()=>{
  for(const floor of [13,14,24,28,33,35,39,49]){
    const state={...newRun(),floor,highest:floor};
    const board=campaignFloor(state,floor).join('');
    state.pos=board.indexOf('<');
    const marks=elitePositions(state),lines=describe(state).split('\n');
    assert.ok(marks.size>0,'missing elite on '+floor+'F');
    assert.deepEqual(readElitePositions(lines,board),marks);
    assert.equal(readElitePositions(lines.map(l=>l.replace('精英 · ','')),board).size,0);
    state.cleared[floor]=[...marks];
    assert.equal(elitePositions(state).size,0);
    assert.equal(readElitePositions(describe(state).split('\n'),board).size,0);
    assert.deepEqual(readElitePositions(lines,board),marks);
    state.cleared={};state.preSalvageThrough=floor;
    assert.equal(elitePositions(state).size,floor<=14?marks.size:0);
  }
  const tile='.2';
  assert.equal(readElitePositions(['1 精英 · 守卫 · 第 1 行 2 列','2 精英 · 守卫 · 第 0 行 15 列'],tile).size,0);
});

test('all five bell keepers use their disclosed attack patterns',()=>{
  const hero={hp:1000,atk:12,def:5};
  const hits=floor=>resolveMelee(hero,{...foe('Q',floor),hp:39,atk:8,def:4}).hits;
  const counters=floor=>hits(floor).filter(h=>h.side==='guard').map(h=>[h.technique,h.damage]);
  assert.deepEqual(counters(10),[['',3],['',3],['铜鳍拍浪',17],['',3]]);
  assert.deepEqual(hits(20).slice(0,3).map(h=>[h.technique,h.damage]),[['釉甲碎裂',4],['窑心喷焰',17],['',8]]);
  assert.deepEqual(hits(30).slice(0,3).map(h=>[h.side,h.damage]),[['guard',19],['hero',8],['guard',3]]);
  assert.deepEqual(counters(40),[['',3],['',3],['外环追击',19],['',3],['',3],['外环追击',19]]);
  for(const [floor,move] of [[20,'窑心喷焰'],[30,'翻页抢攻']]){
    const keeper={...foe('Q',floor),hp:39,atk:8,def:4};
    const first=resolveMelee({...hero,ward:true},keeper).hits.find(h=>h.side==='guard');
    assert.deepEqual([first.technique,first.warded,first.damage],[move,true,0]);
  }
  // A killing blow cancels a pending breaker, burst or second orbit.
  for(const [floor,hp] of [[10,24],[20,4],[40,16]]){
    const {hits}=resolveMelee(hero,{...foe('Q',floor),hp,atk:8,def:4});
    assert.equal(hits.at(-1).side,'hero');
    assert.ok(!hits.some(h=>['铜鳍拍浪','窑心喷焰','外环追击'].includes(h.technique)));
  }
  const final=hits(50).filter(h=>h.side==='guard');
  assert.deepEqual(final.map(h=>[h.technique,h.damage]),[['',3],['沉锚破浪',33],['',3],['终潮丧钟',53]]);
  const keeper={...foe('Q',50),hp:39,def:4,atk:8};
  // A blow that skips a phase provokes only the deeper toll. A lethal hit silences both.
  const crossed=resolveMelee({...hero,atk:34,ward:true},keeper);
  assert.deepEqual(crossed.hits.filter(h=>h.side==='guard').map(h=>[h.technique,h.warded,h.damage]),[['终潮丧钟',true,0]]);
  assert.equal(resolveMelee({...hero,atk:44},keeper).hits.length,1);
});

test('a confirmed door can be reversed once after a reload or a read-only inspection',()=>{
  const s=newRun();actOnTile(s,94);
  const from=s.pos;actOnTile(s,97);
  const resumed=JSON.parse(JSON.stringify(s));
  encounter(resumed,61);describe(resumed);
  undoDoor(resumed);assert.equal(resumed.keys.y,1);assert.equal(resumed.pos,from);assert.equal(tileAt(resumed,97),'Y');
  assert.throws(()=>undoDoor(resumed));
  actOnTile(resumed,97);actOnTile(resumed,99);
  assert.throws(()=>undoDoor(resumed));assert.equal(resumed.keys.y,0);
});

test('sealed or distant enemies disclose the same conditions in previews, actions and chat',()=>{
  const s=newRun();s.highest=10;revisit(s,10);
  const pos=tiles(s).join('').indexOf('Q'),info=encounter(s,pos);
  assert.match(info.reason,/缺少海盐印/);assert.match(info.reason,/第 3 层/);assert.match(info.reason,/道路受阻/);
  assert.ok(describe(s).includes(info.reason));
  assert.throws(()=>actOnTile(s,pos),{message:info.reason});
  revisit(s,2);
  const guard=tiles(s).join('').indexOf('4');
  assert.equal(safePath(s,guard),null);assert.equal(encounter(s,guard).result.outcome,'won');
});

test('each chapter awards its seal once and rejects premature turn-ins or incorrect alignment',()=>{
  const s=newRun();s.highest=50;
  function at(f,t,bearing){
    revisit(s,f);const board=tiles(s).join(''),pos=board.indexOf(t);
    assert.ok(pos>=0);s.pos=pos;actOnTile(s,pos,bearing);
  }
  at(13,'u');assert.ok(landmarkDone(s,13));assert.equal(canBindSeal(s,'misha'),false);
  at(15,'u');revisit(s,11);visit(s,'misha');bindSeal(s,'misha');assert.throws(()=>bindSeal(s,'misha'));
  const alt=structuredClone(s);revisit(alt,26);alt.pos=tiles(alt).join('').indexOf('i');actOnTile(alt,alt.pos);assert.ok(alt.seals.includes(2));
  at(23,'u');revisit(s,21);visit(s,'cen');bindSeal(s,'cen');at(26,'i');
  assert.throws(()=>at(36,'u','西弦'));at(32,'u');assert.throws(()=>at(36,'u','东弦'));assert.ok(!landmarkDone(s,36));at(36,'u','西弦');
  at(49,'u');at(42,'u');assert.ok(!s.seals.includes(4));at(46,'u');
  assert.deepEqual(s.seals,[1,2,3,4]);
});

test('original saves keep entered chapter objectives, inventory and cleared positions',()=>{
  const s=newRun();s.version=1;s.highest=26;s.floor=23;s.seals=[0,1];s.etched=[0,1,2];s.cleared={23:[69]};
  const before=structuredClone(s);upgradeRun(s);assert.equal(s.legacyThrough,30);
  assert.deepEqual(s.cleared,before.cleared);assert.deepEqual(s.keys,before.keys);assert.deepEqual(s.seals,before.seals);
  assert.equal(tiles(s).join('')[68],'i');assert.equal(tileAt(s,69),'.');
  assert.ok(campaignFloor(s,32).join('').includes('u'));const once=structuredClone(s);upgradeRun(s);assert.deepEqual(s,once);
});

test('a reachable defeat can be played through without altering the travel checkpoint',()=>{
  const s=newRun(),guard=tiles(s).join('').indexOf('3');
  assert.equal(encounter(s,guard).canAttempt,true);
  s.hp=1;s.ward=true;
  const checkpoint=structuredClone(s);
  const {result,canAttempt}=encounter(s,guard);
  assert.equal(canAttempt,true);
  assert.equal(result.outcome,'lost');
  assert.equal(result.heroHp,0);
  assert.ok(result.enemyHp>0);
  assert.ok(result.hits.some(hit=>hit.warded));
  assert.throws(()=>actOnTile(s,guard),/生命不足/);
  assert.deepEqual(s,checkpoint);
});

test('a challenge cannot bypass armour, an obstructed route or a missing chapter seal',()=>{
  const s=newRun(),guard=tiles(s).join('').indexOf('3');
  s.atk=foe('3',1).def;
  const blocked=encounter(s,guard);
  assert.equal(blocked.result.outcome,'blocked');
  assert.equal(blocked.canAttempt,false);
  assert.equal(blocked.result.hits.length,0);

  s.highest=10;
  revisit(s,2);s.atk=64;s.def=40;
  const distant=encounter(s,tiles(s).join('').indexOf('1'));
  assert.equal(distant.result.outcome,'won');
  assert.equal(distant.canAttempt,false);
  assert.match(distant.reason,/道路受阻/);

  revisit(s,10);
  const cells=tiles(s).join(''),boss=cells.indexOf('Q');
  s.pos=[boss-13,boss+13,boss-1,boss+1].find(pos=>cells[pos]==='.');
  s.hp=1;
  const sealed=encounter(s,boss);
  assert.equal(sealed.result.outcome,'lost');
  assert.equal(sealed.canAttempt,false);
  assert.match(sealed.reason,/缺少海盐印/);
  s.seals.push(0);
  assert.equal(encounter(s,boss).canAttempt,true);
});

test('equipment and experience independently determine the traveller’s fighting style',()=>{
  const run=newRun();
  const starting=heroCombatStyle(run);
  assert.deepEqual([starting.level,starting.bladeTier,starting.shieldTier,starting.mastery],[1,0,0,0]);
  run.gear.weapon={name:'镜叶细剑',value:12};
  run.gear.shield={name:'锚铁盾',value:4};
  const equipped=heroCombatStyle(run);
  assert.deepEqual([equipped.bladeTier,equipped.shieldTier,equipped.mastery],[3,2,0]);
  assert.notEqual(equipped.label,starting.label);
  run.xp=experienceForLevel(24);
  const trained=heroCombatStyle(run);
  assert.equal(trained.bladeTier,equipped.bladeTier);
  assert.equal(trained.mastery,3);
  assert.equal(trained.level,24);
});

function paintedFrame(draw,view){
  const pixels=[],labels=[];
  const c={
    save(){},restore(){},strokeText(){},
    fillRect(x,y,w,h){pixels.push([x,y,w,h,this.fillStyle]);},
    fillText(text){labels.push(text);}
  };
  draw({getContext:()=>c},view);
  return {pixels,labels};
}

test('combat art holds reduced-motion poses and differentiates ward, armour and damage',()=>{
  const heroStyle=heroCombatStyle(newRun()),enemy=foe('2',13);
  const frame=(phase,reduced,hit)=>paintedFrame(drawFieldClash,{token:'2',zone:1,enemy,heroStyle,phase,reduced,hit,struck:true});
  const hit={side:'guard',round:1,damage:0,warded:true,technique:'先手'};
  const warded=frame(.52,true,hit);
  assert.deepEqual(warded,frame(.90,true,hit));
  assert.deepEqual(warded.labels,['护灯']);
  assert.deepEqual(frame(.6,false,{...hit,warded:false}).labels,['格挡']);
  assert.deepEqual(frame(.6,false,{...hit,warded:false,damage:8}).labels,['−8']);
  assert.notDeepEqual(frame(.52,false,hit).pixels,frame(.90,false,hit).pixels);
});

test('trained footwork changes the approach and recovery while keeping one impact per recorded strike',()=>{
  const run=newRun(),enemy=foe('2',13),hit={side:'hero',round:1,damage:9};
  run.gear.weapon={name:'镜叶细剑',value:12};
  const frame=(level,phase)=>{
    const heroStyle=heroCombatStyle({...run,xp:experienceForLevel(level)});
    return paintedFrame(drawFieldClash,{token:'2',zone:1,enemy,heroStyle,phase,reduced:false,hit,struck:phase>=.48});
  };
  const frontBoot=frame=>frame.pixels.find(([x,y,w,h,color])=>color==='#786d57'&&w===8)[0];
  assert.ok(frontBoot(frame(8,.20))>frontBoot(frame(1,.20)));
  assert.ok(frontBoot(frame(16,.48))>frontBoot(frame(8,.48)));
  assert.ok(frontBoot(frame(24,.60))>frontBoot(frame(16,.60)));
  for(const level of [1,8,16,24,32]){
    assert.deepEqual(frame(level,.47).labels,[]);
    assert.deepEqual(frame(level,.48).labels,['−9']);
  }
});

test('the stone guardian’s weapon hilt stays in the ranger’s fist at rest and on contact',()=>{
  const run=newRun();
  run.xp=experienceForLevel(32);run.gear.weapon={name:'白潮长刃',value:20};
  for(const [reduced,handX,handY] of [[true,89,77],[false,150,78]]){
    const {pixels}=paintedFrame(drawHeroTechnique,{token:'3',heroStyle:heroCombatStyle(run),hit:{side:'hero',damage:3},phase:.48,struck:true,reduced});
    assert.ok(pixels.some(([x,y,w,h,color])=>color==='#805d47'&&x<=handX&&handX<x+w&&y<=handY&&handY<y+h));
  }
});

test('winning crosses the XP threshold once, with no bonus for inspection, blocked combat or a rematch',()=>{
  const s=newRun();
  actOnTile(s,94);actOnTile(s,97);actOnTile(s,99);
  const guard=61;
  encounter(s,guard);assert.equal(s.xp,0);
  actOnTile(s,guard);assert.equal(s.xp,7);actOnTile(s,guard);assert.equal(s.xp,7);
  assert.deepEqual(levelProgress(s.xp),{level:1,into:7,needed:12});
  s.highest=2;revisit(s,2);const board=tiles(s).join('');
  const enemy=board.indexOf('1');
  assert.throws(()=>actOnTile(s,enemy));assert.equal(s.xp,7);
  s.pos=enemy-1;
  const before={atk:s.atk,def:s.def};actOnTile(s,enemy);
  assert.deepEqual(levelProgress(s.xp),{level:2,into:0,needed:17});
  assert.equal(s.atk,before.atk+1);assert.equal(s.def,before.def+1);
  assert.match(s.message,/升至 2 级/);assert.match(describe(s),/旅人 2 级 · 经验 0 \/ 17/);
  assert.equal(floorGuards(tiles(s),s.cleared[2]).remaining,2);
  assert.deepEqual(upgradeRun(JSON.parse(JSON.stringify(s))),s);
});

test('v2 gets credit for old guard positions exactly once and adopts new patrols on unvisited floors',()=>{
  const s=newRun();s.version=2;delete s.xp;s.highest=2;s.floor=2;s.pos=96;
  s.cleared={1:[94,61],2:[96,96]};const old={atk:s.atk,def:s.def};
  upgradeRun(s);
  assert.equal(s.xp,experienceReward('3',1)+experienceReward('4',2));
  assert.equal(s.atk,old.atk+1);assert.equal(s.def,old.def+1);
  assert.equal(s.originalPatrolsThrough,2);assert.equal(tiles(s).join('')[96],'4');assert.equal(tileAt(s,96),'.');
  assert.equal(floorGuards(tiles(s),s.cleared[2]).remaining,3);
  assert.equal(floorGuards(campaignFloor(s,3)).total,3);
  assert.equal(floorGuards(campaignFloor({},2)).total,3);
  const resumed=structuredClone(s);upgradeRun(resumed);assert.deepEqual(resumed,s);
});

test('enemy counts and mandatory encounters follow the five chapter difficulty bands',()=>{
  const bands=[[3,4],[4,5],[5,6],[6,7],[7,8]];
  for(let f=1;f<=50;f++){
    const grid=campaignFloor({},f),board=grid.join(''),z=Math.floor((f-1)/10);
    const {total}=floorGuards(grid),boss=f%10===0;
    if(f===1)assert.equal(total,1);
    else if(boss)assert.equal(total,[2,3,4,4,5][z]);
    else assert.ok(total>=bands[z][0]&&total<=bands[z][1],'count on '+f);
    // Fewest fights from the entrance to the stairs when key/quest gates are open.
    const guards=stairFights(board);
    const min=f===1?0:1+Math.floor(z/2),max=z<2?2:3;
    assert.ok(guards>=min&&guards<=max,'stair guards on '+f);
    if(f>2)for(const t of '1234')for(const stat of ['hp','atk','def']){
      assert.ok(foe(t,f)[stat]>foe(t,f-1)[stat],stat+' on '+f);
    }
  }
});

for(const mode of ['collect','explore','direct']){
  test('equipped '+mode+' route reaches all five bells with meaningful late encounters',()=>{
    const {s,fights,bosses}=playCampaign({mode,trade:true});
    assert.equal(s.finished,true);assert.deepEqual(s.bosses,[10,20,30,40,50]);
    assert.deepEqual(s.seals,[0,1,2,3,4]);
    const middle=fights.filter(h=>h.floor>=21&&h.floor<=40);
    assert.ok(middle.filter(h=>h.loss>0).length>=middle.length*.4);
    bosses.forEach(({level},z)=>{
      const [low,high]=keeperLevelRanges[z];assert.ok(level>=low&&level<=high);
    });
    for(let i=1;i<bosses.length;i++){
      assert.ok(bosses[i].level>bosses[i-1].level);
      assert.ok(bosses[i].loss>bosses[i-1].loss);
    }
    assert.ok(bosses.at(-1).loss>=100);
  });
}

test('moving the fourth-bell supplies preserves prior purchases, pickups and victories on reload',()=>{
  const s=newRun();Object.assign(s,{version:3,floor:40,highest:40,cleared:{40:[24,32,93,124]},bosses:[10,20,30,40]});
  s.sales['aman/3/amber']=2;
  const original=structuredClone(s);original.originalPatrolsThrough=40;
  upgradeRun(s);assert.deepEqual(s.cleared[40],[84,32,45,123]);assert.equal(tileAt(s,119),'H');
  assert.equal(s.sales['aman/3/amber'],2);assert.ok(s.bosses.includes(40));
  const once=structuredClone(s);upgradeRun(s);assert.deepEqual(s,once);
  upgradeRun(original);assert.deepEqual(original.cleared[40],[24,32,93,124]);
});

test('the 200 HP rush can take the straight path to the fourth bell without shopping or clearing a side room',()=>{
  const {s}=playCampaign({mode:'direct',healBelow:200,trade:true,stopAt:40});
  const board=tiles(s).join(''),start=s.pos,boss=board.indexOf('Q');
  assert.equal(board[start+1],'H');
  // Follow the entrance corridor to the central aisle, then straight up to the bell.
  const turn=start-start%13+boss%13;
  for(let p=start+1;p<=turn;p++)actOnTile(s,p);
  for(let p=turn-13;p>=boss;p-=13)actOnTile(s,p);
  assert.deepEqual(s.bosses,[10,20,30,40]);
  assert.ok(s.hp>=50,'the boss leaves enough health to keep walking');
  const afterFight=s.hp;
  assert.equal(tileAt(s,boss-13),'h');
  actOnTile(s,boss-13);assert.equal(s.hp,afterFight+25);
  actOnTile(s,board.indexOf('>'));assert.equal(s.floor,41);
});

for(const mode of ['explore','direct','collect']){
  test('the '+mode+' route keeps supplies within reach and a health reserve across shopping thresholds',()=>{
    for(const healBelow of [100,160,200,230]){
      const {finished,floors}=reviewRoute(mode,{healBelow});
      assert.ok(finished);assert.equal(floors.length,50);
      for(const [floor,reserve] of [[5,30],[8,60],[21,100],[27,70]]){
        assert.ok(floors[floor-1].low>=reserve,mode+' / '+healBelow+' HP / '+floor+'F');
      }
      assert.equal(floors[4].lowestVisitedFloor,3);
      for(const row of floors.slice(5,10))assert.equal(row.lowestVisitedFloor,row.floor,'a single seal trip is enough on '+row.floor+'F');
      for(const row of floors.slice(10)){
        assert.equal(row.lowestVisitedFloor,row.floor,'no supply detour on '+row.floor+'F');
        assert.ok(row.low>=45,'reserve on '+row.floor+'F');
      }
      if(healBelow===160&&mode==='explore')assert.ok(floors[40].low>=110,'exploring the two rays on 41F');
      if(healBelow===160&&mode==='direct')assert.ok(floors[42].low>=110,'taking the western stairs on 43F');
      for(const row of floors.slice(39)){
        const context=mode+' / '+healBelow+' HP / '+row.floor+'F';
        const reserve=row.floor===40?50:90;
        assert.ok(row.low>=reserve,context+' lowest health was '+row.low);
        assert.equal(row.lowestVisitedFloor,row.floor,context+' needed an earlier floor');
      }
    }
  });
}

test('the summit reserve charges its displayed premium only after ordinary amber is exhausted',()=>{
  const s=newRun();s.floor=30;s.gold=1000;
  const stock=()=>wares(s,'aman').find(item=>item.id==='amber');
  for(let i=3;i>=1;i--){
    assert.equal(stock().remaining,i);assert.equal(stock().price,15);buy(s,'aman','amber');
  }
  s.floor=28;assert.equal(stock().remaining,0);assert.ok(stock().reason);
  s.floor=30;
  for(let i=4;i>=1;i--){
    const offer=stock();assert.ok(offer.reserve);assert.equal(offer.remaining,i);
    assert.equal(offer.price,21);const gold=s.gold;buy(s,'aman','amber');assert.equal(gold-s.gold,21);
  }
  assert.throws(()=>buy(s,'aman','amber'));assert.equal(stock().remaining,0);
});

test('survival thresholds and shop projections agree with combat at the last hit point',()=>{
  for(const floor of [10,20,30,40,50]){
    const boss=foe('Q',floor),s=newRun();s.floor=floor;s.hp=1;s.atk=boss.def+8;s.def=boss.atk-5;
    for(const ward of [true,false]){
      s.ward=ward;
      const hint=survivalHint(s,boss),required=Number(/需要 (\d+) 生命/.exec(hint)[1]);
      assert.equal(resolveMelee({...s,hp:required},boss).heroHp,1);
      assert.equal(resolveMelee({...s,hp:required-1},boss).outcome,'lost');
      const offer=wares(s,'aman').find(x=>x.id==='tonic');
      const quote=forecast(s,offer);
      assert.equal(quote.name,boss.name);assert.equal(quote.requirement,survivalHint({...s,hp:s.hp+offer.gain},boss));
    }
    assert.match(survivalHint({...s,atk:boss.def},boss),/破甲还差 1/);
  }
});

test('the southern passage reaches the original etched key on current and previously visited floors',()=>{
  for(const edition of [{},{legacyThrough:10},{originalPatrolsThrough:10}]){
    const s=Object.assign(newRun(),edition,{highest:5});
    revisit(s,5);
    const board=tiles(s).join('');
    for(const [pos,tile] of [[27,'H'],[97,'y'],[70,'Y'],[59,'H'],[46,'t']]){
      assert.equal(board[pos],tile);
      assert.ok(safePath(s,pos));
      actOnTile(s,pos);
    }
    assert.deepEqual(s.etched,[0]);assert.equal(s.xp,0);
    // A save predating the passage keeps its already collected key and old guard positions.
    const saved=Object.assign(structuredClone(s),{cleared:{5:[15,46]},pos:46});
    const loaded=upgradeRun(saved);
    assert.equal(tileAt(loaded,46),'.');assert.equal(tileAt(loaded,15),'.');
    assert.equal(tileAt(loaded,59),'H');assert.deepEqual(loaded.etched,[0]);
  }
});

test('every shopping threshold returns from the first 3F visit with the seal and reaches the first bell locally',()=>{
  for(const mode of ['direct','explore','collect'])for(const healBelow of [100,160,200,230]){
    const trip=[];
    const {s}=playCampaign({mode,healBelow,trade:true,stopAt:11,onStep(action,args,state){
      if(state.highest!==5||action!=='revisit')return;
      if(state.floor===3)trip.push(state.etched.includes(0)?'arrived with key':'missing key');
      if(state.floor===5&&trip.length)trip.push(state.seals.includes(0)?'returned with seal':'missing seal');
    }});
    assert.deepEqual(trip,['arrived with key','returned with seal'],mode+' / '+healBelow);
    assert.deepEqual(s.bosses,[10]);assert.equal(s.floor,11);
  }
});

test('both library seal routes work from the campaign entrance without taking the other route',()=>{
  for(const route of ['vault','rubbing']){
    const {s}=playCampaign({mode:'explore',trade:true,stopAt:31,archiveRoute:route});
    assert.ok(s.bosses.includes(30));assert.equal(s.floor,31);
    assert.equal(landmarkDone(s,23),route==='rubbing');
    assert.equal(s.cleared[26].includes(campaignFloor(s,26).join('').indexOf('i')),route==='vault');
  }
});

test('each first ascent retains the audited routes, with nearby recovery in the reworked rooms',async t=>{
  const routes=['explore','direct','collect'].map(mode=>reviewRoute(mode));
  for(const r of routes){assert.ok(r.finished);assert.equal(r.floors.length,50);}
  for(let i=0;i<50;i++)await t.test((i+1)+'F '+routes[0].floors[i].name,()=>{
    const usual=routes[0].floors[i];
    for(const route of routes){
      const row=route.floors[i];assert.equal(row.floor,i+1);
      assert.equal(row.exit.floor,row.floor);
      assert.ok(row.fights>=row.mandatory&&row.fights<=row.total);
      assert.ok(row.low>0&&row.exit.xp>=row.entry.xp+row.xp);
      if([29,31,35,40,44].includes(row.floor)){
        assert.equal(row.lowestVisitedFloor,row.floor,'reaches the stairs without a trip to an older floor');
        assert.ok(row.exit.hp>=90,'leaves with a reserve for the next floor');
        if(row.floor!==29)assert.ok(row.low>=45,'survives without approaching a single hit point');
      }
      if(row.floor>35){
        assert.ok(row.floor-row.lowestVisitedFloor<=2,'continues on supplies from this part of the tower');
        assert.ok(row.low>=30,'has a health reserve on the remaining floors');
      }
    }
    if([26,27,33,37].includes(usual.floor))assert.ok(usual.low>=20);
    if([30,37,50].includes(usual.floor))assert.ok([...usual.recovery].every(f=>f>=usual.floor-1));
  });
});


test('a kiln lizard loses its glaze on the opening hit, then counters twice at its printed attack',()=>{
  const enemy=foe('4',13),damage=11;
  const hero={hp:1000,atk:enemy.def+damage,def:enemy.atk-2};
  const hits=resolveMelee(hero,enemy).hits;
  assert.equal(hits[0].technique,'釉甲碎裂');assert.equal(hits[0].damage,5);
  assert.deepEqual(hits.slice(1,4).map(h=>h.damage),[2,2,11]);
  assert.equal(resolveMelee({...hero,atk:enemy.def+1},enemy).hits[0].damage,1);
  assert.equal(resolveMelee({...hero,atk:enemy.def},enemy).outcome,'blocked');
});

test('the library offers a lit direct fight and an independent way to cut spore support',()=>{
  const {s}=playCampaign({mode:'explore',trade:true,stopAt:23});
  revisit(s,22);visit(s,'su');purchase(s,'su','oil');revisit(s,23);
  const link=activeFormation(s),target=link.cells[0],source=link.source;
  const full=encounter(s,target);
  assert.equal(full.reason,'');assert.equal(full.result.hits[0].technique,'孢光抢攻');
  assert.equal(full.result.hits[0].side,'guard');assert.ok(full.result.hits[0].damage>0);
  assert.deepEqual(readFormationRecord(describe(s).split('\n')),link);

  const lit=structuredClone(s);lightLamp(lit);
  const forecast=encounter(lit,target);
  assert.ok(forecast.result.hits[0].warded);
  assert.equal(full.loss-forecast.loss,full.result.hits[0].damage);
  actOnTile(lit,target);assert.equal(lit.hp,forecast.result.heroHp);
  assert.equal(lit.ward,false);assert.equal(tileAt(lit,source),'2');
  assert.equal(activeFormation(lit),null);

  const detour=structuredClone(s);
  actOnTile(detour,79); // The side passage contains a blade crystal.
  assert.ok(safePath(detour,source));actOnTile(detour,source);
  const saved=JSON.parse(JSON.stringify(detour));
  assert.equal(activeFormation(saved),null);
  assert.equal(encounter(saved,target).result.hits[0].side,'hero');
  assert.equal(saved.oil,1);actOnTile(saved,target);
  assert.equal(readFormationRecord(describe(saved).split('\n')),null);
});

test('star rails block the selected tile and release immediately when the sentry falls',()=>{
  const {s}=playCampaign({mode:'explore',trade:true,stopAt:32});
  const link=activeFormation(s),pos=link.cells[0];
  assert.equal(tileAt(s,pos),'d');assert.equal(safePath(s,pos),null);
  assert.throws(()=>actOnTile(s,pos),/星轨/);
  assert.deepEqual(readFormationRecord(describe(s).split('\n')),link);
  actOnTile(s,link.source);
  assert.equal(activeFormation(s),null);assert.ok(safePath(s,pos));
  const before=s.def;actOnTile(s,pos);assert.ok(s.def>before);
});

test('the player can reach the mirror from 1F, release three rails and revisit their treasure with the sentries alive',()=>{
  const {s}=playCampaign({mode:'explore',trade:true,stopAt:37,waitForMirror:true});
  assert.equal(s.floor,37);assert.ok(landmarkDone(s,36));assert.ok(s.seals.includes(3));
  const loaded=JSON.parse(JSON.stringify(s));
  for(const [floor,source,prize] of [[32,83,84],[35,126,125],[36,93,92]]){
    revisit(loaded,floor);assert.equal(tileAt(loaded,source),'2');
    assert.equal(activeFormation(loaded),null);assert.ok(safePath(loaded,prize));
    actOnTile(loaded,prize);
  }
});

test('supported attacks and stars remain absent on the older patrol layout and in older snapshots',()=>{
  const s=newRun();s.highest=36;revisit(s,23);s.originalPatrolsThrough=36;
  assert.equal(activeFormation(s),null);assert.doesNotMatch(describe(s),/孢光连线/);
  revisit(s,32);assert.equal(activeFormation(s),null);
  delete s.originalPatrolsThrough;
  const link=activeFormation(s);
  assert.deepEqual(readFormationRecord([formationRecord(link)]),link);
  assert.equal(readFormationRecord(['封锁星轨（列,行） (45,2) → (1,4)']),null);
  assert.equal(readFormationRecord(['旧版楼层记录']),null);
});
