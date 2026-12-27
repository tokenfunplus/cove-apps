// Node 22+, no browser or live Cove session. Exercise package code against an
// in-memory copy of the original migration with manual wall and steady clocks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import vm from "node:vm";
const root = new URL("../apps/personal/kissa-25/versions/2.0.0/package/", import.meta.url);
const file = name => fs.readFileSync(new URL(name, root), "utf8");
const source=['catalog.js','words.js','main.js'].map(file).join('\n').replace(/paint\(\);boot\(\);\s*$/,'');
function setup(){
  const database=new DatabaseSync(':memory:');
  const time={now:Date.UTC(2026,0,11,10),steady:1000};
  let version=1;
  const sql={
    async migrate(schema){
      if(database.prepare('SELECT count(*) AS n FROM sqlite_master WHERE name=?').get('seat').n)return 1;
      for(const migration of schema)for(const op of migration)database.prepare(op.sql).run(...op.params||[]);
      return 1;
    },
    async dataVersion(){return String(version)},
    async execute(q,p=[]){version++;return database.prepare(q).run(...p)},
    async query(q,p=[]){return database.prepare(q).all(...p)},
    async transaction(ops){
      database.exec('BEGIN');
      try{
        for(const op of ops)database.prepare(op.sql).run(...op.params||[]);
        database.exec('COMMIT');version++;
      }catch(e){database.exec('ROLLBACK');throw e}
      return {ok:true};
    }
  };
  async function open(){
    const element={addEventListener(){},focus(){},close(){this.open=false},open:false};
    const ctx=vm.createContext({
      window:{addEventListener(){}},
      navigator:{language:'en'},
      document:{hidden:false,body:{append(){}},querySelector(){return element},addEventListener(){}},
      cove:{ready:Promise.resolve(),supports:()=>true,sql,actions:{register(){}},ui:{getContext:()=>({}),onContextChange(){}}},
      Radio:{unlock(){},chime(){},pause(){}},setInterval(){},setTimeout(){},clearTimeout(){},
      matchMedia(){return {matches:false}},Date:class extends Date{static now(){return time.now}},
      performance:{now:()=>time.steady},console
    });
    const run=code=>vm.runInContext(code,ctx);
    run(source);
    await run(`
      paint=clock=wake=playback=countDraft=toast=()=>{};
      display=(name)=>{sheet.open=true;panel=name};
      showReceipt=async(id)=>{receipt=await first('SELECT * FROM visits WHERE id=?',[id]);selected=id;display('receipt')};
      boot()
    `);
    assert.equal(run('ready'),true);
    const act=action=>run('handle('+JSON.stringify(action)+')');
    const advance=async(wall,steady=wall)=>{
      time.now+=wall;time.steady+=steady;
      run('tick()');
      await new Promise(r=>setImmediate(r));
      assert.equal(run('needsCheck'),false);
    };
    return {act,advance,run};
  }
  return {sql,time,open};
}

test('hidden finish uses exactly the target duration and pauses stay excluded',async()=>{
  const {open}=setup(),{act,advance,run}=await open();
  await act('mins-50');await act('play');
  await advance(20001);await act('play');await advance(99999);await act('play');
  run('document.hidden=true');
  await advance(3000000);await advance(45000);
  assert.equal(run('away'),null);assert.equal(run('state.phase'),'receipt');
  assert.equal(run('receipt.seconds'),3000);assert.equal(run('stats.count'),1);
  assert.equal(run('stats.days'),1);assert.equal(run('stats.cities[0]'),1);assert.equal(run('stats.last'),0);
});

test('Cove drafts queue during work, break and receipt, then await explicit save at the seat',async()=>{
  const {open}=setup(),{act,advance,run}=await open();
  await run("commit({...state,mins:1,task:'Old title'})");
  await act('play');run("context({suggestedText:{text:'Draft 1'}});context({suggestedText:{text:'Draft 1'}})");
  assert.equal(run('sheet.open'),false);assert.equal(run('suggestions.length'),1);
  await advance(60100);
  run("context({suggestedText:{text:'Draft 2'}})");
  assert.equal(run('panel'),'receipt');assert.equal(run('state.task'),'Old title');
  await act('rest-15');
  run("context({suggestedText:{text:'Draft 3'}})");
  assert.equal(run('sheet.open'),false);
  await advance(910000);await advance(250);
  assert.equal(run('state.mins'),1);assert.equal(run('panel'),'task');
  assert.equal(run('textDraft'),'Draft 1');assert.equal(run('state.task'),'Old title');
  await act('save');assert.equal(run('state.task'),'Draft 1');
  await advance(250);assert.equal(run('textDraft'),'Draft 2');
  await act('close');await advance(250);assert.equal(run('textDraft'),'Draft 3');
});

test('repeat preserves carried titles and honors completed or unchecked carry flags',async()=>{
  const {open}=setup(),{act,advance,run}=await open();
  await run("commit({...state,mins:1,task:'Project'})");
  await act('play');await advance(61000);
  await act('again');assert.equal(run('state.phase'),'work');assert.equal(run('state.task'),'Project');
  await advance(61000);await run("checkTask('carry',false)");
  await act('again');assert.equal(run('state.task'),'');
  await run("commit({...state,task:'Next'})");
  await advance(61000);await run("checkTask('checked',true)");
  await act('rest-5');await act('skip');assert.equal(run('state.task'),'');
  assert.equal(run('stats.count'),3);assert.equal(run("state.mins"),1);
});

test('sleep and clock rollback do not auto-charge disputed time, including time spent reviewing',async()=>{
  const {open}=setup(),{act,advance,run}=await open();
  await act('play');await advance(42000);
  await advance(480000,50);assert.equal(run('panel'),'restore');
  assert.equal(run('away.elapsed'),42000);await advance(20000);
  await act('keep');assert.equal(run('elapsed()'),522000);
  await advance(3000);await advance(-5000,1200);
  assert.equal(run('panel'),'restore');await act('omit');
  assert.equal(run('state.since'),0);assert.equal(run('elapsed()'),525000);
  await act('play');await advance(2500000,1400);
  assert.equal(run('panel'),'restore');await act('keep');
  assert.equal(run('receipt.seconds'),1500);assert.equal(run('stats.count'),1);
});

test('reopening an expired running timer asks first, then commits at most one receipt from competing copies',async()=>{
  const {open,time}=setup(),a=await open();
  await a.act('play');time.now+=1800000;time.steady+=1800000;
  const b=await open();assert.equal(b.run('panel'),'restore');
  await a.advance(50);await b.act('keep');
  assert.equal(b.run('state.phase'),'receipt');assert.equal(b.run('stats.count'),1);
  assert.equal(a.run('state.last'),b.run('state.last'));
});

test('open timing preserves the zero-minute setting across breaks',async()=>{
  const {open}=setup(),{act,advance,run}=await open();
  await act('mins-0');await act('play');await advance(1822111);
  await act('play');await act('leave');assert.equal(run('receipt.seconds'),1822);
  await act('rest-5');await advance(301000);assert.equal(run('state.mins'),0);
});

test('older settings merge, corrupt preferences fall back and rapid changes survive a seat commit',async()=>{
  const {open,sql}=setup(),{act,run}=await open();
  await sql.execute('INSERT INTO prefs(device,config) VALUES (?,?)',['mac',JSON.stringify({goal:50,lang:'ja',motion:2,air:-.2,vol:1.5})]);
  await run('reload(true)');assert.equal(run('opt.goal'),50);assert.equal(run('opt.lang'),'ja');assert.equal(run('opt.air'),0);assert.equal(run('opt.vol'),1);
  await sql.execute("UPDATE prefs SET config='{'");await run('reload(true)');
  assert.equal(run('opt.lang'),'en');
  run("opt.vol=.33;savePrefs();opt.lang='ja';savePrefs()");await act('play');
  assert.equal(run('opt.lang'),'ja');assert.equal(run('opt.vol'),.33);
});

test('zen view defers new suggestions and night, desk and seasonal options roundtrip with the app',async()=>{
  const {open}=setup(),{run,advance}=await open();
  run("viewOnly=true;context({suggestedText:{text:'Later'}})");
  await advance(240);assert.equal(run('sheet.open'),false);
  run("viewOnly=false");
  await advance(240);assert.equal(run('textDraft'),'Later');
  await run("Object.assign(opt,{sun:3,season:4,cat:1,weather:2,desk:false,pin:true});savePrefs();prefQueue");
  const b=await open();
  assert.equal(b.run("opt.sun===3&&opt.season===4&&opt.cat===1&&opt.weather===2&&!opt.desk&&opt.pin"),true);
  assert.equal(b.run("state.task"),'');assert.equal(b.run("suggestions.length"),0);
});

test('paused state survives reload and acting before the first wake-up tick still detects a rollback',async()=>{
  const {open,time}=setup(),a=await open();
  await a.act('play');await a.advance(53000);await a.act('play');
  time.now+=120000;time.steady+=120000;
  const b=await open();assert.equal(b.run('elapsed()'),53000);
  await b.act('play');await b.advance(7000);
  time.now-=7000;
  await b.act('play');assert.equal(b.run('panel'),'restore');
  await b.act('keep');assert.equal(b.run('away'),null);
  assert.equal(b.run('elapsed()'),60000);assert.equal(b.run('state.phase'),'work');
});
