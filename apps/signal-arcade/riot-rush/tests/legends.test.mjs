import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const root=new URL("../versions/3.0.0/package/",import.meta.url);
const source=["legends.js","battle.js","encore.js"].map(name=>readFileSync(new URL(name,root),"utf8")).join("\n");
const {R,L}=runInNewContext(source+";({R:Rush,L:Legends})");

function tick(g,n,first={},second={}){
  for(let i=0;i<n;i++)g.step(first,second);
}
function emptyArena(g){
  g.pending=[];g.enemies=[];g.props=[];g.hazards=[];g.drops=[];g.bullets=[];
}
function advance(g){
  const area=g.area;
  emptyArena(g);
  g.p.x=g.camera+1215;
  for(let n=0;n<150&&g.area===area;n++)g.step({x:1});
  assert.equal(g.area,area+1);
}

const combos=[
  ["jab","cross","drive"],
  ["upper","cross","dive","slam"],
  ["spin","cross","spin","drive","launch"],
  ["drive","jab","cross","upper","dive","slam"]
];
function practice(hero=0,partner=null){
  const moves=[[],[]],finishers=[[],[]];
  const g=new R.Run(hero,(event,a)=>{
    if(event==="strike"&&a.p.atk.series)moves[a.p.seat].push(a.kind);
    if(event==="final")finishers[a.p.seat].push(a.series);
  },false,partner);
  emptyArena(g);
  return {g,moves,finishers};
}

for(const [index,pattern] of combos.entries()){
  const count=index+1;
  test("H x "+count+" selects a "+pattern.length+"-tap J route on every fighter",()=>{
    for(let hero=0;hero<R.heroes.length;hero++){
      const {g,moves,finishers}=practice(hero);
      for(let i=0;i<count;i++){
        g.step({presses:1});tick(g,15);
      }
      assert.deepEqual(moves[0],[]);
      for(let j=0;j<pattern.length;j++){
        // Hold well past the active frames, then release before the next press.
        tick(g,27,{combo:true});g.step();
        assert.deepEqual(moves[0],pattern.slice(0,j+1),R.heroes[hero].name);
        assert.deepEqual(finishers[0],j===pattern.length-1?[count]:[]);
      }
      tick(g,95,{combo:true});
      assert.equal(g.p.series,0);
      assert.deepEqual(moves[0],pattern,"J alone cannot restart a finished route");
      assert.deepEqual(finishers[0],[count]);
    }
  });
  test("route "+count+" buffers rapid J taps through hit stop",()=>{
    for(let hero=0;hero<R.heroes.length;hero++){
      const {g,moves,finishers}=practice(hero);
      g.hitStop=2;
      g.step({presses:count,comboPresses:2});
      g.step({comboPresses:1});
      tick(g,pattern.length-3,{comboPresses:1});
      tick(g,230);
      assert.deepEqual(moves[0],pattern,R.heroes[hero].name);
      assert.deepEqual(finishers[0],[count]);
    }
  });
}

test("surplus J taps stop at the finisher and never spill into a fresh H route",()=>{
  const {g,moves,finishers}=practice();
  g.step({presses:1,comboPresses:9});tick(g,110);
  assert.deepEqual(moves[0],combos[0]);
  assert.deepEqual(finishers[0],[1]);
  g.step({presses:2});tick(g,25);
  assert.deepEqual(moves[0],combos[0]);
  g.step({comboPresses:1});tick(g,40);
  assert.deepEqual(moves[0],[...combos[0],"upper"]);
});

test("a second J within the idle window can advance a partial combo after recovery",()=>{
  const {g,moves,finishers}=practice();
  g.step({presses:2,comboPresses:1});
  for(let i=0;i<80&&(!moves[0].length||g.p.atk);i++)g.step();
  tick(g,39);
  g.step({comboPresses:1});tick(g,80);
  assert.deepEqual(moves[0],["upper","cross"]);
  assert.deepEqual(finishers[0],[]);
});

test("a held J never advances beyond one move or starts a new H route",()=>{
  const {g,moves,finishers}=practice();
  g.step({presses:2});
  tick(g,150,{combo:true});
  assert.deepEqual(moves[0],["upper"]);
  assert.equal(g.p.series,0);
  g.step({presses:1,combo:true});
  tick(g,20,{combo:true});
  assert.deepEqual(moves[0],["upper"]);
  g.step();g.step({combo:true});tick(g,60);
  assert.deepEqual(moves[0],["upper","jab"]);
  assert.deepEqual(finishers[0],[]);
});

test("the input order within one frame matters and separate seats keep independent queues",()=>{
  const {g,moves,finishers}=practice(1,4);
  // Ignore the first J. Counts mirror the same keydowns and must not be applied twice.
  g.step({sequence:["combo","hit","hit","combo"],presses:2,comboPresses:2},
    {sequence:["hit","combo","combo","combo"]});
  tick(g,36);
  assert.deepEqual(moves[0],["upper"]);
  g.step({comboPresses:3});tick(g,120);
  assert.deepEqual(moves,[combos[1],combos[0]]);
  assert.deepEqual(finishers,[[2],[1]]);
});

test("expired routes and interruptions discard pending J actions",()=>{
  for(const action of ["timeout","dash","weapon","rush","damage"]){
    const {g,moves,finishers}=practice();
    g.step({presses:4,comboPresses:action==="timeout"?1:6});
    for(let n=0;n<80&&!moves[0].length;n++)g.step();
    assert.deepEqual(moves[0],["drive"]);
    if(action==="damage"){g.p.safe=0;g.damage(8,-1)}
    else if(action==="timeout")tick(g,80);
    else{g.p.energy=100;g.step({[action]:true})}
    tick(g,100);g.step({comboPresses:1});tick(g,80);
    assert.deepEqual(moves[0],["drive"],action);
    assert.deepEqual(finishers[0],[],action);
  }
});

test("a late first J cannot act on stale H taps",()=>{
  const {g,moves}=practice();
  g.step({presses:2});tick(g,95);
  g.step({comboPresses:1});tick(g,60);
  assert.deepEqual(moves[0],[]);
});

test("practice tracks four drills once per session without earning campaign rewards",()=>{
  const saved=R.profile({coins:721,xp:[320],styles:[true,true,true,false],unlocked:3});
  const before=JSON.stringify(saved),drills=[],rewards=[];
  const open=()=>new R.Run(0,(key,a)=>{
    if(key==="drill")drills.push(a.complete);
    if(key==="earn"||key==="trophy")rewards.push(key);
  },true,3,saved,-3,true);
  const g=open();
  assert(g.practice&&!g.duo&&!g.hard&&!g.gauntlet&&!g.goal);
  assert.equal(g.p.rank,3);
  g.step({rush:true});tick(g,90);
  assert.equal(g.p.energy,100);
  for(const route of [1,2,2,3,4,4]){
    g.step({presses:route,comboPresses:route+2});tick(g,170);
    assert.equal(g.enemies[0].hp,g.enemies[0].max);
  }
  assert.deepEqual(drills,[false,false,false,true]);
  assert(g.drills.every(Boolean));
  assert.equal(g.earned,0);
  assert.deepEqual(rewards,[]);
  assert(!g.profile.badges[1]);
  assert(!open().drills.some(Boolean));
  assert.equal(JSON.stringify(saved),before);

  // The same finisher in a real match should still unlock Freestyle.
  const campaign=new R.Run(0,()=>{},false,null,saved);
  campaign.p.x=campaign.enemies[0].x-100;
  campaign.p.y=campaign.enemies[0].y;
  campaign.finisher(campaign.p,{series:4});
  assert(saved.styles.every(Boolean)&&saved.badges[1]);
});

function districtPickup(item){
  const g=new R.Run(0);
  g.begin(item-13);
  const prop=g.props.find(a=>a.type===3);
  assert.equal(prop.drop,item);
  Object.assign(g.p,{x:prop.x,y:prop.y,weapon:3,reload:120});
  g.crack(prop,g.p);g.crack(prop,g.p);
  assert.equal(g.drops.length,1);
  g.collect();
  assert.equal(g.drops.length,0);
  assert.equal(g.p.weapon,3);assert.equal(g.p.reload,120);
  return g;
}

test("the magnet pulls distant coins but leaves food in place",()=>{
  const g=districtPickup(13),coins=g.profile.coins;
  assert.equal(g.p.magnet,720);
  const far={x:100,y:g.p.y};
  g.drop(far,4);g.drop(far,2);
  for(let i=0;i<45;i++)g.collect();
  assert.equal(g.profile.coins-coins,18);
  assert.equal(g.drops.length,1);
  assert.equal(g.drops[0].item,2);assert.equal(g.drops[0].x,far.x);
  g.begin(1);assert.equal(g.p.magnet,0);
});

test("the hourglass slows enemy decisions and enemy shots for six seconds",()=>{
  const g=districtPickup(14),e=g.enemies[0];
  g.pending=[];g.enemies=[e];e.wait=600;
  assert.equal(g.slow,360);
  const shot={x:100,y:100,v:8,ttl:10,friend:false};
  const returned={...shot,friend:true,owner:g.p};
  g.bullets.push(shot,returned);
  tick(g,2);
  assert.equal(shot.x,108);assert.equal(returned.x,116);
  tick(g,358);
  assert.equal(g.slow,0);assert.equal(e.wait,420);
  tick(g,2);assert.equal(e.wait,418);
});

test("ice orbs freeze bosses for less time and spare transforming targets",()=>{
  const g=districtPickup(15);
  assert(g.enemies.every(e=>e.freeze===180));
  const [rival,boss]=g.enemies;
  rival.freeze=220;boss.boss=true;boss.freeze=0;boss.transform=12;
  g.drop(g.p,15);g.collect();
  assert.equal(rival.freeze,220);assert.equal(boss.freeze,0);
  boss.transform=0;
  g.drop(g.p,15);g.collect();
  assert.equal(boss.freeze,64);
});

test("blazing fists ignite melee targets for delayed damage without affecting other hits",()=>{
  const g=districtPickup(16),[melee,other]=g.enemies;
  assert.equal(g.p.flame,540);
  g.hurt(other,1,1,1,"arc");assert(!other.burn);
  g.hurt(melee,1,1,1,"jab");
  assert.equal(melee.burn,90);assert.equal(melee.burner,g.p);
  const hp=melee.hp;
  for(let i=0;i<30;i++)g.rival(melee);
  assert.equal(melee.hp,hp-5);
  g.begin(4);assert.equal(g.p.flame,0);
});

test("camera glides from a far-right clear into each lock even with dashing teammates",()=>{
  const g=new R.Run(0,()=>{},false,4);
  for(let area=0;area<3;area++){
    emptyArena(g);
    g.p.x=g.camera+85;g.players[1].x=g.camera+1215;
    for(let i=0;i<160&&g.area===area;i++){
      const prev=g.camera;
      g.step({x:1},{x:1,dash:i%50===0});
      const dx=g.camera-prev;
      assert(dx>=0&&dx<=16.001,"camera jump of "+dx);
      assert(g.players.every(p=>p.x>=g.camera+65&&p.x<=g.camera+1215));
    }
    assert.equal(g.camera,(area+1)*R.space);
    assert.equal(g.area,area+1);
    assert(!g.scroll&&g.enemies.length>0);
  }
});

test("market stops play, rolls three distinct deals and charges exactly once",()=>{
  const g=new R.Run(0);
  g.chooseRoad(0);advance(g);
  emptyArena(g);g.step();
  assert.equal(g.mode,"market");assert.equal(new Set(g.deals).size,3);
  const frame=g.frame;
  tick(g,50,{x:1});assert.equal(g.frame,frame);
  const cost=L.offers[g.deals[0]][2];
  g.profile.coins=cost-1;assert(!g.purchase(0));
  g.profile.coins=cost;assert(g.purchase(0));
  assert.equal(g.profile.coins,0);assert.equal(g.deals[0],null);
  g.profile.coins=500;assert(!g.purchase(0));assert.equal(g.profile.coins,500);
  g.mode="fight";advance(g);assert.equal(g.area,2);
});

test("six vault cases pay once, while a timed-out vault still permits progression",()=>{
  for(const win of [true,false]){
    const g=new R.Run(2);
    g.chooseRoad(1);advance(g);
    assert.equal(g.vaultLeft,6);assert.equal(g.vault,720);
    const lives=g.lives;
    if(win){
      g.p.energy=100;g.step({rush:true});tick(g,40);
    }else{
      tick(g,719);assert(!g.scroll);g.step();
    }
    assert(g.scroll);assert.equal(g.vault,0);
    assert(!g.props.some(a=>a.vault));
    assert.equal(g.profile.badges[3],win);
    assert.equal(g.lives,lives+Number(win));
    advance(g);
  }
});

test("elite patrol fields tougher targets, records encounters and rewards elite KOs",()=>{
  const g=new R.Run(3);
  g.chooseRoad(2);
  assert(g.enemies[0].elite,"the opening ambush should already include an elite");
  advance(g);
  const elite=g.enemies.find(e=>e.elite);
  assert(elite&&elite.max>R.gang[elite.kind].hp);
  assert(g.profile.seen[elite.kind]);assert(g.profile.used[3]);
  g.hurt(elite,9999,1,1,"jab");
  assert(g.earned>=100);assert.equal(g.profile.elites,1);
});

test("finishers need contact to heal and record mastery, with no repeat saves",()=>{
  const events=[];
  const g=new R.Run(0,k=>events.push(k)),p=g.p,e=g.enemies[0];
  emptyArena(g);
  p.rank=6;p.path=2;p.hp=40;
  events.length=0;
  g.finisher(p,{series:1});
  assert.equal(p.hp,40);assert(!g.profile.styles[0]);
  assert(!events.includes("master")&&!events.includes("earn"));
  Object.assign(e,{x:p.x+100,y:p.y,hp:500,max:500});g.enemies.push(e);
  g.finisher(p,{series:1});g.finisher(p,{series:1});
  assert.equal(p.hp,46);assert(g.profile.styles[0]);
  assert.equal(events.filter(k=>k==="master").length,2);
  assert.equal(events.filter(k=>k==="earn").length,1);
});

test("each equipment set changes its element, including the critical hit cadence",()=>{
  for(let type=0;type<L.elements.length;type++)for(const paired of [false,true]){
    const g=new R.Run(0);
    const {p,enemies:[e,other]}=g;
    p.element=type;p.wear=paired?L.elements[type][2]:4;p.hp=40;
    other.x=e.x+110;other.y=e.y;
    if(type===1){
      const third={...other,x:other.x+60};g.enemies.push(third);
      g.imbue(p,e);
      assert(other.hp<other.max);assert.equal(third.hp<third.max,paired);
    }else{
      g.imbue(p,e);
      if(type===0){assert(e.burn>0);assert.equal(!!other.burn,paired)}
      if(type===2){assert.equal(!!e.freeze,paired);g.imbue(p,e);assert(e.freeze>0)}
      if(type===3)assert.equal(p.hp,paired?48:44);
      if(type===4)assert.equal(g.imbue(p,e),paired?2:1);
    }
  }
});

test("skin gates, schools and hero-specific builds survive profile reload",()=>{
  assert.equal(R.profile({colors:[3]}).colors[0],0);
  for(let path=0;path<3;path++){
    const saved=R.profile();
    saved.badges[L.looks[path+1][1]]=true;saved.colors[5]=path+1;
    saved.paths[5]=path;saved.mods[5]=4;saved.xp[5]=800;
    const g=new R.Run(5,()=>{},false,null,R.profile(JSON.parse(JSON.stringify(saved))));
    assert.equal(g.p.skin,path+1);assert.equal(g.p.path,path);assert.equal(g.p.element,4);
    assert.equal(g.p.rank,6);
    g.p.x=g.enemies[0].x-100;g.p.y=g.enemies[0].y;
    g.p.hp-=10;
    g.finisher(g.p,{series:2});
    if(path===0)assert.equal(g.bullets.filter(b=>b.friend).length,2);
    if(path===1){assert.equal(g.echoes.length,1);tick(g,12);assert.equal(g.echoes.length,0)}
    if(path===2){assert.equal(g.p.hp,g.p.max-7);assert(g.enemies.every(e=>e.stun>0))}
  }
});

test("new fighters have distinct Rush benefits",()=>{
  for(const hero of [3,4,5]){
    const g=new R.Run(hero);
    emptyArena(g);g.p.hp-=45;g.p.energy=100;
    g.step({rush:true});tick(g,25);
    if(hero===3)assert(g.p.shield);
    if(hero===4)assert(g.p.haste);
    if(hero===5)assert(g.p.hp>g.p.max-45);
  }
});

test("joint Rush consumes both full meters and a nearby ally can rescue without spending a life",()=>{
  const g=new R.Run(3,()=>{},false,5),[a,b]=g.players;
  emptyArena(g);a.energy=b.energy=100;
  g.step({rush:true},{rush:true});
  assert.equal(a.energy+b.energy,0);assert(a.joint);assert(g.profile.badges[6]);
  tick(g,95);b.x=a.x+95;b.y=a.y;
  g.damage(999,-1,b);assert(b.dead);
  const lives=g.lives;
  tick(g,30,{combo:true});assert(b.dead);
  tick(g,40,{combo:true});
  assert(!b.dead&&b.hp>0&&b.hp<b.max);assert.equal(g.lives,lives);
  assert(g.profile.badges[8]);
});

test("boss transitions expose a weak point, break nearby props and allow an execution",()=>{
  const seen=[];
  const g=new R.Run(0,k=>seen.push(k),false,null,R.profile(),0,true);
  const e=g.enemies[0];
  e.hp=Math.floor(e.max*.49);
  g.rival(e);assert(e.angry);assert(seen.includes("rage"));
  g.addProp(e.x,e.y,0,3);const crate=g.props.at(-1);
  e.wind=1;e.move="punch";
  g.rival(e);assert(e.weak>0);assert(crate.broken);assert(g.ruin>1);
  e.hp=Math.ceil(.2*e.max);g.hurt(e,1,1,1,"final");
  assert(e.dead);assert(seen.includes("execute"));assert(g.profile.badges[0]);
});

test("daily loadouts override prior upgrades, preserve campaign progression and pay once",()=>{
  const saved=R.profile({xp:Array(6).fill(1440),ranks:Array(10).fill(5),unlocked:1});
  const daily=()=>new R.Run(5,()=>{},true,4,saved,-2);
  for(const first of [true,false]){
    const g=daily();
    const plan=L.daily(g.daily.day);
    assert(!g.hard&&!g.duo&&!g.goal);
    assert.deepEqual([g.level,g.hero,g.p.weapon,g.p.element],[plan.stage,plan.hero,plan.weapon,plan.element]);
    assert.equal(g.p.rank,4);assert.equal(g.p.quality,1);
    emptyArena(g);g.area=3;tick(g,110);
    assert.equal(g.mode,"win");assert.equal(g.prize,first?320:0);
    assert.equal(saved.unlocked,1);assert(saved.badges[4]);
    assert(saved.dailyBest>=g.score);
  }
});

test("level six finishers combine every discipline with a unique hero signature",()=>{
  for(let hero=0;hero<6;hero++)for(let path=0;path<3;path++){
    const g=new R.Run(hero),p=g.p;
    p.rank=6;p.path=path;
    const [e,far]=g.enemies;
    e.hp=far.hp=999;e.x=p.x+110;e.y=p.y;
    const b={x:p.x+60,y:p.y,friend:false,v:-8};
    g.bullets.push(b);
    g.addProp(p.x+210,p.y,0,2);
    const crate=g.props.at(-1);
    g.finisher(p,{series:1});
    if(hero===0)assert(e.toss);
    if(hero===1)assert(far.hp<999);
    if(hero===2)assert(e.freeze>0);
    if(hero===3)assert(b.friend&&b.v>0);
    if(hero===4)assert(g.echoes.length>=2);
    if(hero===5)assert(e.vz>0&&crate.broken);
    if(path===0)assert(g.bullets.length>=3);
    if(path===1)assert(g.echoes.length>=1);
    if(path===2)assert(far.stun>0);
  }
});

test("overkill cannot bypass the enraged phase or earn mastery during transformation",()=>{
  const g=new R.Run(0,()=>{},false,null,R.profile(),0,true);
  const e=g.enemies[0];
  g.p.x=e.x-100;g.p.y=e.y;g.p.path=2;g.p.hp-=20;
  g.hurt(e,99999,1,1,"burst");
  assert(e.angry&&e.transform>0&&!e.dead);
  assert.equal(e.hp,Math.ceil(e.max/2));
  g.finisher(g.p,{series:4});
  assert(!g.profile.styles[3]);assert.equal(g.p.hp,g.p.max-20);
  assert.equal(e.hp,Math.ceil(e.max/2));
});

test("a random campaign bounty belongs to one road and pays once",()=>{
  for(const chase of [true,false]){
    const g=new R.Run(1);
    const contract=g.bounty;
    g.chooseRoad((contract.route+Number(!chase))%3);
    g.area=2;emptyArena(g);g.wave();
    const wanted=g.pending.filter(a=>a.bounty);
    assert.equal(wanted.length,Number(chase));
    if(!chase)continue;
    g.pending=wanted;g.enemies=[];g.materialize();
    const e=g.enemies[0],coins=g.profile.coins;
    assert(e.bounty);assert.equal(e.kind,contract.kind);
    for(let i=0;i<2;i++)g.hurt(e,10000,1,10,"burst");
    assert.equal(g.profile.coins-coins,89);
  }
});
