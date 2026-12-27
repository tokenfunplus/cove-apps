import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {test} from "node:test";
import {setImmediate} from "node:timers/promises";
import "../versions/2.0.0/package/store.js";

const startup = JSON.parse(readFileSync(new URL("../versions/2.0.0/package/cove-startup.json", import.meta.url)));
const ink = x => [{color: "#202336", width: 10, points: [[x, 300]]}];
const play = {turn: "turn-a", phase: "play"};

async function game(t) {
  const db = new DatabaseSync(":memory:");
  assert.equal(startup.format, "cove.startup/1");
  for (const step of startup.steps) for (const {sql} of step) db.exec(sql);
  let version = 0, elapsed = 0;
  t.mock.timers.enable({apis: ["setTimeout"]});
  t.mock.method(performance, "now", () => elapsed);
  globalThis.document = new EventTarget();
  document.hidden = false;
  const stops = [];
  t.after(() => {
    stops.forEach(stop => stop());
    db.close();
    delete globalThis.document;
  });

  async function client(ctx) {
    let observer;
    const events = [], errors = [], calls = {queries: 0, versions: 0, writes: 0};
    const sql = {
      async migrate(steps) { assert.deepEqual(steps, startup.steps); },
      async dataVersion() { calls.versions++; return String(version); },
      async query(q, params = []) {
        calls.queries++;
        const rows = db.prepare(q).all(...params);
        assert.ok(Buffer.byteLength(JSON.stringify(rows)) <= 256 * 1024);
        return rows;
      },
      async execute(q, params) {
        assert.doesNotMatch(q, /REPLACE|DELETE/i);
        calls.writes++;
        const result = db.prepare(q).run(...params);
        if (result.changes) version++;
        return result;
      },
    };
    const store = new DashStore({
      sql,
      supports: name => name === "sql.dataVersion" && !ctx.legacy,
      ui: {
        getContext: () => ctx,
        onContextChange(fn) { observer = fn; fn(ctx); return () => { observer = null; }; },
      },
    });
    await store.init();
    return {
      store, events, errors, calls, sql,
      context(patch) { Object.assign(ctx, patch); observer?.(ctx); },
      watch() {
        const stop = store.watch(data => events.push(data), error => errors.push(error));
        stops.push(stop);
        return stop;
      },
    };
  }

  return {
    mac: await client({}),
    phone: await client({phone: true, connected: true, phoneCanEdit: true}),
    async tick(ms = 0) {
      elapsed += ms;
      t.mock.timers.tick(ms);
      await setImmediate();
    },
  };
}

test("startup migrations match, scores only increase and a full deck rotates within query limits", async t => {
  const {mac, phone} = await game(t);
  assert.deepEqual(await phone.store.load(), {best: 0, cards: []});
  await phone.store.score(121);
  await mac.store.score(88);
  const strokes = ink(400);
  strokes[0].points = Array(4750).fill([888, 555]);
  const words = Array.from({length: 15}, (_, i) => "'\u732b" + i);
  for (const word of words) await phone.store.save({word, strokes});
  const {best, cards} = await mac.store.load();
  assert.equal(best, 121);
  assert.deepEqual(cards.map(c => c.word), words.slice(-12).reverse());
  assert.deepEqual(cards[0].strokes, strokes);
  await assert.rejects(phone.store.save({word: "Large", strokes: [...strokes, ...strokes]}), RangeError);
});

test("one player wins a state race, ink coalesces independently and clearing preserves the clock", async t => {
  const {mac, phone, tick} = await game(t);
  mac.watch();
  phone.watch();
  await tick();
  const first = mac.events[0];
  assert.deepEqual(first, {rev: 0, started: 0, state: null, strokes: [], now: first.now});
  assert.ok(Math.abs(Date.now() - first.now) < 1000);
  assert.deepEqual(await Promise.all([phone.store.set(0, play), mac.store.set(0, null)]), [true, false]);
  await tick();
  assert.deepEqual(mac.events.at(-1).state, play);
  const before = phone.calls.writes;
  for (let i = 0; i <= 90; ++i) phone.store.ink(play.turn, ink(i));
  await tick();
  assert.equal(phone.calls.writes - before, 1);
  assert.ok(await mac.store.set(1, {...play, guess: "Cloud"}));
  await tick(150);
  assert.equal(phone.calls.writes - before, 2);
  await tick(240);
  const shared = mac.events.at(-1);
  assert.equal(shared.rev, 2);
  assert.equal(shared.state.guess, "Cloud");
  assert.deepEqual(shared.strokes, ink(90));
  assert.ok(shared.started >= first.now && shared.started <= shared.now);
  phone.store.ink(play.turn, []);
  await tick(240);
  assert.deepEqual(mac.events.at(-1).strokes, []);
  assert.equal(mac.events.at(-1).started, shared.started);
  assert.deepEqual([...mac.errors, ...phone.errors], []);
});

test("finishing flushes queued ink and stale strokes cannot cross a turn boundary", async t => {
  const {mac, phone, tick} = await game(t);
  mac.watch();
  await phone.store.set(0, play);
  phone.store.ink(play.turn, ink(1));
  phone.store.ink(play.turn, ink(2));
  assert.ok(await phone.store.set(1, {...play, phase: "result"}));
  await tick(240);
  phone.store.ink(play.turn, ink(3));
  await tick(240);
  assert.deepEqual(mac.events.at(-1).strokes, ink(2));
  assert.ok(await mac.store.set(2, {...play, turn: "turn-b"}, true));
  phone.store.ink(play.turn, ink(4));
  await tick(240);
  assert.deepEqual(mac.events.at(-1).strokes, []);
  assert.equal(mac.events.at(-1).started, 0);
});

test("idle and hidden views skip reads, disconnect drops queued ink and recovery reloads the room", async t => {
  const {mac, phone, tick} = await game(t);
  const stop = phone.watch();
  await tick();
  await tick(240);
  assert.deepEqual(phone.calls, {queries: 1, versions: 2, writes: 0});
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  await mac.store.set(0, play);
  await tick(300);
  assert.equal(phone.calls.versions, 2);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  await tick();
  assert.deepEqual(phone.events.at(-1).state, play);
  phone.store.ink(play.turn, ink(1));
  phone.store.ink(play.turn, ink(2));
  phone.context({connected: false});
  assert.equal(phone.store.canWrite, false);
  await assert.rejects(phone.store.set(1, null));
  await tick(500);
  phone.context({connected: true, phoneCanEdit: false});
  await tick();
  assert.equal(phone.store.canWrite, false);
  await assert.rejects(phone.store.score(10));
  await assert.rejects(phone.store.save({word: "Moon", strokes: ink(2)}));
  assert.deepEqual(phone.events.at(-1).strokes, ink(1));
  assert.equal(phone.calls.writes, 1);
  stop();
  const count = phone.calls.versions;
  await tick(500);
  assert.equal(phone.calls.versions, count);
});

test("an interrupted stroke reports one error and is never replayed", async t => {
  const {phone, tick} = await game(t);
  phone.context({legacy: true});
  phone.watch();
  let attempts = 0;
  phone.sql.execute = async () => { attempts++; throw new Error("Interrupted"); };
  phone.store.ink(play.turn, ink(5));
  await tick();
  await tick(500);
  assert.equal(attempts, 1);
  assert.equal(phone.errors[0].message, "Interrupted");
  assert.equal(phone.events.length, 1);
  assert.equal(phone.calls.versions, 0);
});

test("a read from before a reconnect cannot overwrite newer game state", async t => {
  const {mac, phone, tick} = await game(t);
  const query = phone.sql.query;
  const held = Promise.withResolvers();
  phone.sql.query = async (...args) => {
    const rows = await query(...args);
    await held.promise;
    return rows;
  };
  phone.watch();
  await tick();
  phone.context({connected: false});
  await mac.store.set(0, play);
  phone.context({connected: true});
  await tick(240);
  assert.equal(phone.calls.queries, 1);
  held.resolve();
  await tick();
  await tick();
  assert.deepEqual(phone.events.map(snapshot => snapshot.state), [play]);
});

test("upgrading an existing copy keeps every v1 row and the active match", async t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  for (const {sql} of startup.steps[0]) db.exec(sql);
  db.prepare("UPDATE room SET best=?,rev=5,state=?,strokes=? WHERE id=1")
    .run(388,JSON.stringify(play),JSON.stringify(ink(50)));
  db.prepare("INSERT INTO cards VALUES(0,1,?,?)").run("Rocket",JSON.stringify(ink(40)));
  const copy = new DashStore({sql:{
    async migrate(steps) {
      assert.deepEqual(steps[0],startup.steps[0]);
      for (const step of steps.slice(1)) for (const {sql} of step) db.exec(sql);
    },
    query:(q,args=[]) => db.prepare(q).all(...args),
  }});
  await copy.init();
  assert.deepEqual(await copy.load(), {best:388,cards:[{word:"Rocket",strokes:ink(40)}]});
  const row = db.prepare("SELECT rev,state,strokes FROM room").get();
  assert.equal(row.rev,5);
  assert.deepEqual(JSON.parse(row.state),play);
  assert.deepEqual(JSON.parse(row.strokes),ink(50));
  assert.equal((await copy.calendar()).days.length,0);
});

test("daily awards keep the best score and solved count independently across clients", async t => {
  const {mac,phone} = await game(t);
  const {day} = await phone.store.calendar();
  await phone.store.recordDaily(day,105,1);
  await mac.store.recordDaily(day,90,2);
  await phone.store.recordDaily(day,50,1);
  const data = await mac.store.calendar();
  assert.equal(day,data.day);
  assert.deepEqual({...data.days[0]},{day,points:105,solved:2});
  phone.context({phoneCanEdit:false});
  await assert.rejects(phone.store.recordDaily(day,400,3));
});

test("the comic archives only completed turns and stale calls never leak ink to a new match", async t => {
  const {mac,phone} = await game(t);
  let rev = 0;
  const history = [];
  for (let i=0;i<6;i++) {
    const turn = {...play,turn:"page-"+i,i};
    await mac.store.set(rev++,turn,true);
    const strokes = ink(200+i);
    strokes[0].points = Array(4500).fill([500,300+i]);
    await phone.store.turnPage(rev,{...turn,phase:"result",gain:0},"Ignore");
    assert.equal((await phone.store.comic(rev)).length,i);
    mac.store.ink(turn.turn,strokes);
    const done = {...turn,phase:"result",gain:i*10};
    await mac.store.set(rev++,done);
    history.push({puzzle:{word:turn.turn,strokes},gain:done.gain});
    await Promise.all([mac.store.turnPage(rev,done,turn.turn),phone.store.turnPage(rev,done,turn.turn)]);
  }
  const old = rev;
  await phone.store.set(rev++,{phase:"finished"},true);
  await mac.store.turnPage(old,{i:5,gain:10},"Late");
  assert.deepEqual(await mac.store.comic(rev),history);
  await phone.store.set(rev++,{phase:"waiting"},true);
  assert.deepEqual(await mac.store.comic(rev-1),[]);
  assert.deepEqual(await phone.store.comic(rev),[]);
});
