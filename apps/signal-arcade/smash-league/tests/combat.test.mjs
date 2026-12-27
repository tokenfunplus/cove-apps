import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext, runInContext} from 'node:vm';

const pkg = new URL('../versions/2.1.0/package/', import.meta.url);
const world = createContext({});
for (const file of ['book.js','physics.js'])
  runInContext(readFileSync(new URL(file,pkg),'utf8'),world,{filename:file});
const {Arena:A,League:L} = runInContext('({Arena,League})',world);

const event = (s,kind,v) => s.events.find(e => e.kind===kind && (v===undefined||e.v===v));
function empty(opts={}) {
  const s=A.setup({mode:1,...opts});
  s.lots=[];
  return s;
}
function advance(s,n) {
  for (let i=0; i<n && s.phase==='flight'; i++) A.tick(s);
}
function settle(s) {
  advance(s,730);
  assert.notEqual(s.phase,'flight','shots must resolve before six seconds plus one step');
}
function skip(s) {
  assert.ok(A.shoot(s,A.aim(s)));
  assert.ok(A.act(s,'brake'));
  settle(s);
}
function build(...ids) {
  return Array.from({length:8},(_,i)=>ids.filter(k=>k===i).length);
}
function rival(...ids) {
  const s=empty({mode:0,build:build(...ids)});
  skip(s);
  assert.equal(s.side,1);
  s.people[1].x=s.people[0].x+154;
  A.shoot(s,Math.PI);
  return s;
}
function block(k,x=251,y=360) {
  return {k,x,y,r:35,solid:false,alive:true,hit:0};
}
function tile(kind,x,y) {
  return {kind,x,y,r:40,owner:0,life:8,age:0,hit:0,spread:false};
}

test('A queued guard starts on launch and reflects a close hit only once',()=>{
  const s=empty(), [attacker,target]=s.people;
  target.x=300;
  assert.equal(A.act(s,'guard'),true);
  assert.equal(A.act(s,'counter'),false);
  assert.equal(target.guard,0);
  assert.equal(A.shoot(s,0),true);
  assert.ok(target.guard>0);
  advance(s,10);
  assert.ok(attacker.hp<attacker.max && attacker.vx<0);
  assert.equal(target.hp,target.max);
  assert.equal(s.parries,1);
  assert.equal(s.meter[1],64);
  assert.ok(event(s,'parry'));
  assert.equal(A.act(s,'evade'),false);
});

test('Guard times out, while an on-demand evade clears the line at an energy cost',()=>{
  const s=empty();
  A.shoot(s,0);
  A.act(s,'guard');
  advance(s,58);
  assert.equal(s.people[1].guard,0);
  assert.equal(A.act(s,'guard'),false);
  settle(s);
  assert.equal(s.parries,0);
  assert.ok(s.people[1].hp<s.people[1].max);

  for(const hero of [0,1,5,9]) {
    const m=empty({hero}), target=m.people[1];
    target.x=333;m.meter[1]=19;
    A.shoot(m,0);
    assert.equal(A.act(m,'evade'),false);
    m.meter[1]=20;
    assert.equal(A.act(m,'evade',Math.PI/2),true);
    assert.equal(m.meter[1],0);
    A.act(m,'skill');
    A.act(m,'chain');
    advance(m,18);
    assert.ok(target.y>425);
    assert.equal(target.hp,target.max);
    assert.equal(target.cold,0);
    assert.ok(event(m,'evade'));
  }
});

test('Counters bank power across turns and spend it on the following launch',()=>{
  const s=empty();
  s.people[1].x=320;
  A.shoot(s,0);
  A.act(s,'counter');
  advance(s,12);
  const saved=s.stored[1];
  assert.ok(saved>0 && saved<=48);
  assert.equal(event(s,'counter').extra,saved);
  assert.ok(s.people[1].hp<s.people[1].max);
  settle(s);
  assert.equal(s.stored[1],saved);
  A.shoot(s,Math.PI);
  assert.equal(s.stored[1],0);
  assert.equal(s.charged,saved);
  assert.equal(s.pierces,1);
  assert.equal(event(s,'surge').extra,saved);
});

test('At critical health the same counter fully blocks damage and ripostes',()=>{
  const s=empty();
  s.people[0].hp=30;
  skip(s);
  assert.ok(s.clutch);
  s.people[1].x=320;
  A.shoot(s,Math.PI);
  A.act(s,'counter');
  advance(s,12);
  assert.ok(event(s,'clutch'));
  assert.ok(s.people[1].hp<s.people[1].max);
  assert.equal(s.people[0].hp,30);
  assert.ok(s.stored[0]>0);
});

test('Every fighter has an ordinary, hidden and awakened three-input route',()=>{
  assert.equal(A.routes.length,15);
  for (let hero=0;hero<A.routes.length;hero++) {
    const name=L.fighters[hero].name;
    assert.ok(A.routes[hero].length===3 && A.routes[hero].every(k=>k.split('|').length===3),name);
    for (const kind of ['plain','bank','super']) {
      const s=empty({hero});
      A.shoot(s,0);
      assert.equal(A.act(s,'chain'),false);
      assert.ok(A.act(s,'skill'),name);
      assert.equal(s.chain,1);
      if(kind==='bank') {
        s.bank=.25;
        assert.ok(A.act(s,'boost'),name);
        assert.equal(s.perfects,1);
      }
      if(kind==='super') {
        assert.equal(A.act(s,'awaken'),false);
        s.meter[0]=100;
        assert.ok(A.act(s,'awaken'),name);
        assert.equal(s.meter[0]<100,true);
        s.meter[0]=100;
        assert.equal(A.act(s,'awaken'),false);
        assert.equal(s.supers,1);
        assert.ok(event(s,'awaken',hero));
      }
      assert.ok(A.act(s,'chain'),name);
      assert.equal(s.chain,2);
      assert.ok(A.act(s,'chain'),name);
      assert.equal(s.chain,0);
      assert.equal(A.act(s,'chain'),false);
      const input=s.events.filter(e=>e.kind==='chain'||e.kind==='secret');
      assert.equal(input.length,2,name);
      assert.equal(input[0].extra,2,name);
      assert.equal(input[1].extra,3,name);
      assert.equal(input[1].kind,kind==='plain'?'chain':'secret',name);
      settle(s);
      assert.ok(s.people.every(p=>Number.isFinite(p.x+p.y+p.hp)),name);
    }
  }
});

test('A chain can be completed after braking but expires if the second input is late',()=>{
  const s=empty();
  A.shoot(s,0);
  A.act(s,'skill');
  A.act(s,'brake');
  advance(s,105);
  assert.equal(s.chain,1);
  assert.ok(A.act(s,'chain'));
  advance(s,116);
  assert.equal(s.chain,0);
  assert.equal(A.act(s,'chain'),false);
});

test('A team pass launches one ally and a squad awakening calls living allies only',()=>{
  const s=empty({mode:2});
  A.shoot(s,0);
  assert.equal(s.team,1);
  assert.ok(A.act(s,'team',0));
  assert.equal(A.act(s,'team'),false);
  assert.equal(s.people.filter(p=>p.vx>0).length,2);
  s.people[1].hp=0;
  s.meter[0]=100;
  assert.ok(A.act(s,'awaken'));
  assert.equal(s.events.filter(e=>e.kind==='team').length,2);
  assert.equal(s.bolts.length,1);
  assert.ok(A.speed(s.people[2])>1500);
  settle(s);
  assert.equal(s.active,3);
  assert.equal(s.side,1);
});

test('Power ranks only apply to Tour and Wreck Wave and never to an opponent',()=>{
  for(let mode=0;mode<=6;mode++) {
    const s=A.setup({mode,build:[99,-1,3,1,1,1,1,1]});
    const allowed=mode===0||mode===5;
    assert.deepEqual([...s.build],allowed?[3,0,3,1,1,1,1,1]:build());
    if(s.solo)assert.equal(A.act(s,'guard'),false);
    if(mode===4||mode===6) {
      s.meter[0]=100;
      A.shoot(s,0);
      assert.equal(A.act(s,'awaken'),false);
      A.act(s,'skill');
      assert.equal(s.chain,0);
      settle(s);
      assert.equal(s.terrain.length,0);
    }
  }
  const cpu=rival(0,1,2,4,6,7);
  advance(cpu,2);
  assert.equal(cpu.bolts.length,0);
  assert.equal(cpu.magnet,0);
  assert.equal(cpu.terrain.length,0);
});

test('Fire, lightning, clones, reflect, gravity, berserk, demolition and summons affect play',()=>{
  for (let i=0;i<8;i++) {
    const s=empty({mode:0,build:build(i,i)}), [p,t]=s.people;
    const regular=empty();
    A.shoot(regular,0);
    t.x=p.x+180;
    if (i===5) p.hp=30;
    if (i===6) s.lots.push(block(0));
    A.shoot(s,0);
    advance(s,2);
    switch(i) {
      case 0:assert.equal(s.terrain[0].kind,'fire');break;
      case 1:assert.ok(t.hp<t.max&&event(s,'arc'));break;
      case 2:assert.equal(s.bolts.filter(b=>b.kind===1).length,2);break;
      case 3:{
        assert.equal(p.shield,6);
        const cpu=rival(3,3);
        advance(cpu,13);
        assert.ok(cpu.people[1].hp<cpu.people[1].max);
        break;
      }
      case 4:assert.ok(t.vx<0);break;
      case 5:assert.ok(p.shield>0 && A.speed(p)>A.speed(regular.people[0]));break;
      case 6:assert.equal(s.mines.length,1);break;
      case 7:assert.equal(s.bolts.filter(b=>b.seeker).length,2);break;
    }
  }
});

test('Each offensive evolution changes the shot with only its required ranks',()=>{
  for(const id of [0,1,2,4]) {
    const s=empty({mode:0,build:build(...A.fusions[id].need)});
    assert.equal(s.fused.filter(Boolean).length,1);
    s.lots.push(block(0));
    A.shoot(s,0);
    if(id===2)A.act(s,'skill');
    advance(s,2);
    assert.ok(event(s,'fusion',id));
    if(id===0)assert.ok(event(s,'boom'));
    if(id===1)assert.ok(s.bolts.some(b=>b.storm));
    if(id===2)assert.equal(s.bolts.filter(b=>b.kind===1).length,3);
    if(id===4)assert.ok(s.people[1].vx<-400);
  }
});

test('Arc shield reflects extra damage, Revenge heals, Phoenix revives once, Orbit guard intercepts two shots',()=>{
  const arc=rival(...A.fusions[3].need);
  advance(arc,12);
  assert.ok(event(arc,'fusion',3));
  assert.ok(arc.people[1].hp<arc.people[1].max-3);

  const revenge=rival(...A.fusions[5].need);
  revenge.people[0].hp=20;
  A.act(revenge,'counter');
  advance(revenge,12);
  assert.ok(event(revenge,'fusion',5));
  assert.ok(revenge.people[0].hp>20);

  const revive=rival(...A.fusions[6].need);
  revive.people[0].hp=4;
  advance(revive,12);
  assert.ok(event(revive,'fusion',6));
  assert.equal(revive.people[0].hp,Math.ceil(revive.people[0].max*.25));
  assert.equal(revive.revival,false);

  const orbit=rival(...A.fusions[7].need);
  const p=orbit.people[0];p.shield=0;
  for(let i=0;i<3;i++)orbit.bolts.push({kind:2,ttl:1,r:12,x:p.x+51,y:p.y,vx:-790,vy:0,damage:10});
  A.tick(orbit);
  assert.equal(orbit.drones,0);
  assert.equal(orbit.bolts.length,0);
  assert.equal(p.hp,p.max-10);
  assert.ok(event(orbit,'fusion',7));
});

test('Collapsing a tower leaves rubble that banks a subsequent shot; fuel burns across turns',()=>{
  const s=empty();
  s.lots.push(block(2));
  A.shoot(s,0);
  advance(s,2);
  assert.ok(event(s,'collapse'));
  assert.equal(s.terrain[0].kind,'rubble');
  A.act(s,'brake');
  settle(s);
  assert.ok(s.terrain[0].age>.18);
  s.people[1].x=343;
  s.people[0].y=180;
  A.shoot(s,Math.PI);
  advance(s,7);
  assert.ok(Math.abs(s.people[1].vy)>300);
  assert.ok(s.bank>0);

  const m=empty();
  m.lots.push(block(4));
  A.shoot(m,0);
  advance(m,2);
  A.act(m,'brake');
  settle(m);
  assert.equal(m.terrain[0].kind,'fire');
  const victim=m.people[1];
  victim.x=259;
  A.shoot(m,0);
  advance(m,5);
  assert.equal(victim.hp,victim.max-6);
  advance(m,3);
  assert.equal(victim.hp,victim.max-6,'one damage tick per flame and fighter');
});

test('The express train derails on rubble, flood washes away fire, quake opens rifts and magma burns',()=>{
  for(let risk=0;risk<4;risk++) {
    const s=empty({stage:L.tracks.findIndex(track=>track.risk===risk)});
    skip(s);
    assert.equal(s.warning,true);
    if(risk===0)s.terrain.push(tile('rubble',600,s.lane));
    if(risk===1)s.terrain.push(tile('fire',600,s.lane));
    A.shoot(s,Math.PI);
    A.act(s,'brake');
    for(let i=0;i<650&&s.phase==='flight'&&!s.hazard;i++)A.tick(s);
    assert.ok(event(s,'danger',risk));
    assert.equal(A.act(s,'guard'),false);
    assert.equal(A.act(s,'skill'),false);
    if(risk===0) {
      advance(s,54);
      assert.equal(s.hazard.derailed,true);
      assert.ok(event(s,'derby'));
      assert.equal(s.terrain.filter(z=>z.kind==='fire').length,2);
    }
    if(risk===1)assert.ok(!s.terrain.some(z=>z.kind==='fire'));
    if(risk===2)assert.equal(s.terrain.filter(z=>z.kind==='rift').length,3);
    if(risk===3)assert.ok(s.terrain.some(z=>z.kind==='fire'));
    settle(s);
    assert.equal(s.turn,2);
  }
});

test('A hard wall slam can knock out an unshielded critical target immediately after a hit',()=>{
  for(const shield of [0,15]) {
    const s=empty();
    const t=s.people[1];
    A.shoot(s,0);
    Object.assign(t,{x:1187,vx:1200,cool:.15,hp:8,shield});
    A.tick(s);
    assert.equal(t.hp,shield?8:0);
    assert.equal(Boolean(event(s,'ringout')),!shield);
    if(!shield) {
      assert.equal(event(s,'ringout').extra,1);
      settle(s);
      assert.equal(s.won,true);
    }
  }
});

test('All eight champions change phase once and deploy a stronger second signature',()=>{
  const champions=new Set();
  L.tracks.forEach(({boss,foe},stage)=>{
    if(!boss)return;
    const s=empty({mode:3,hero:4,stage});
    const [p,t]=s.people;
    champions.add(t.id);
    assert.equal(t.id,foe);
    assert.equal(s.bossPhase,1);
    t.hp=Math.ceil(t.max*.5);
    const mass=t.mass;
    A.shoot(s,0);
    A.act(s,'brake');
    A.act(s,'skill');
    assert.equal(s.bossPhase,2);
    assert.ok(t.enraged && t.mass>mass && t.r>t.base && t.shield===9);
    assert.ok(s.mines.some(m=>m.hostile && m.x===p.x && m.y===p.y));
    assert.ok(event(s,'rage',foe));
    settle(s);
    assert.equal(p.hp,p.max-16,'warning mine deals 22 minus braking shield');
    assert.equal(s.active,1);
    assert.ok(t.r>t.base);
    A.shoot(s,Math.PI);
    assert.ok(s.pierces>0);
    A.act(s,'skill');
    switch(foe) {
      case 7:assert.ok(s.magnet>.9 && s.bolts[0].seeker);break;
      case 8:assert.ok(s.burn>1.6 && s.bolts.length===2);break;
      case 9:assert.ok(s.ghost>.5);break;
      case 10:assert.equal(s.sonic,5);break;
      case 11:assert.equal(s.bolts.length,8);break;
      case 12:assert.equal(s.mines.length,3);break;
      case 13:assert.equal(s.bolts.length,2);break;
      case 14:assert.equal(s.bolts.length,3);break;
    }
    settle(s);
    assert.equal(s.events.filter(e=>e.kind==='rage').length,1);
  });
  assert.equal(champions.size,8);
});

test('The predictor and CPU search never consume live reactions, power, terrain or events',()=>{
  const s=empty({mode:0,level:2,build:build(0,1,2,3,4,5,6,7)});
  s.terrain.push(tile('rubble',240,360));
  s.stored[0]=32;
  s.lots.push(block(1));
  A.act(s,'counter');
  const before=JSON.stringify(s);
  const dots=A.guide(s,0,1);
  assert.ok(dots.length>0 && dots.every(pair=>pair.every(Number.isFinite)));
  const angle=A.plan(s);
  assert.ok(Number.isFinite(angle));
  assert.equal(angle,A.plan(s));
  assert.equal(JSON.stringify(s),before);
  A.shoot(s,0);
  A.tick(s);
  assert.deepEqual([...dots[0]],[s.people[0].x,s.people[0].y]);
});

test('Fully stacked Tour and Wreck Wave matches stay finite with all fifteen fighters',()=>{
  for (let hero=0;hero<15;hero++) for(const mode of [0,5]) {
    const s=A.setup({mode,hero,stage:hero,level:2,build:Array(8).fill(3),seed:919,ammo:5});
    for(let turn=0;turn<30&&s.phase==='ready';turn++) {
      assert.ok(A.shoot(s,A.aim(s),.95));
      advance(s,16);
      A.act(s,['guard','counter','evade'][turn%3]);
      A.act(s,'awaken');
      A.act(s,'skill');
      for(let j=0;j<2;j++) {
        advance(s,20);
        A.act(s,'chain');
      }
      A.act(s,'boost',A.aim(s));
      settle(s);
      assert.ok(s.people.every(p=>Number.isFinite(p.x+p.y+p.vx+p.vy+p.hp+p.shield) && p.hp>=0 && p.hp<=p.max));
      assert.ok(s.terrain.length<=32);
      assert.ok(s.meter.every(n=>n>=0 && n<=100));
      assert.ok(Number.isFinite(s.score));
    }
    assert.equal(s.phase,'result');
  }
});
