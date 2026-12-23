import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import test from "node:test";
import {createContext, runInContext} from "node:vm";

const read = file => readFileSync(new URL("../package/" + file, import.meta.url), "utf8");
const scripts = ["common.js", "locale.js", "music.js", "practice.js", "store.js"].map(read).join("\n");
const startup = JSON.parse(read("cove-startup.json"));
const plain = value => JSON.parse(JSON.stringify(value));
const legacy = [
  ["CREATE TABLE preferences(id INTEGER PRIMARY KEY CHECK(id = 1), pattern TEXT NOT NULL, minutes INTEGER NOT NULL)",
    "CREATE TABLE practice(id TEXT PRIMARY KEY, finished INTEGER NOT NULL, pattern TEXT NOT NULL, minutes INTEGER NOT NULL)"],
  ["CREATE TABLE voice_preferences(id INTEGER PRIMARY KEY CHECK(id = 1), role TEXT NOT NULL, rate REAL NOT NULL)"],
  ["CREATE TABLE narration_preferences(id INTEGER PRIMARY KEY CHECK(id = 1), language TEXT NOT NULL, voices TEXT NOT NULL)"],
  ["ALTER TABLE narration_preferences ADD COLUMN rate REAL NOT NULL DEFAULT 0.8"],
].map(step => step.map(sql => ({sql})));

function setup(t, upgrade = false) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const context = {}, errors = [];
  const cove = {
    ui:{getContext:() => context},
    sql:{
      async query(sql, params = []) { return db.prepare(sql).all(...params); },
      async execute(sql, params = []) { return db.prepare(sql).run(...params); },
    },
  };
  const app = createContext({
    cove, crypto:webcrypto, navigator:{language:"zh-CN"},
    describe:(pattern, lang) => lang + " " + pattern, announce:key => errors.push(key),
  });
  runInContext(scripts, app);
  const migrate = steps => {
    for (const {sql} of steps.flat()) db.exec(sql);
  };
  const steps = runInContext("tideMigrations", app);
  migrate(upgrade ? legacy : steps);
  return {app, db, context, errors, upgrade:() => migrate(steps.slice(legacy.length))};
}

test("every duration leaves only whole cycles, with a quiet remainder after the final exhale", t => {
  const {app} = setup(t);
  for (let minutes = 1; minutes <= 60; minutes++) {
    const total = minutes * 60;
    for (const [pattern, cycle] of [["ease", 10], ["even", 8], ["pause", 12]]) {
      const end = total - total % cycle;
      const at = elapsed => app.breathPhase(pattern, total, elapsed);
      assert.equal(at(0).key, "inhale");
      assert.equal(at(4).key, pattern === "pause" ? "hold" : "exhale");
      assert.equal(at(6).key, "exhale");
      assert.equal(at(end - .001).key, "exhale");
      assert.ok(Math.abs(at(end - .001).scale - .74) < .00001);
      assert.deepEqual(plain(at(end)), {key:"settle", end, scale:.74});
      assert.equal(at(total).key, "settle");
      if (end < total) assert.equal(at(total - .001).key, "settle");
    }
  }
});

test("phase offsets and scale follow the same clock across cycle boundaries", t => {
  const {app} = setup(t);
  const at = elapsed => app.breathPhase("pause", 180, elapsed);
  assert.equal(at(12).scale, .74);
  assert.equal(at(16).seconds, 2);
  assert.equal(at(17).scale, 1);
  assert.equal(at(18).scale, 1);
  assert.equal(at(21).offset, 3);
  assert.equal(at(21).seconds, 6);
  assert.equal(at(21).scale, at(14).scale);
  assert.equal(at(24).offset, 0);
});

test("startup and runtime migrations preserve every 1.4.3 step, record and narration preference", async t => {
  const {app, db, upgrade} = setup(t, true);
  assert.equal(startup.format, "cove.startup/1");
  assert.deepEqual(startup.steps, plain(runInContext("tideMigrations", app)));
  assert.deepEqual(startup.steps.slice(0, legacy.length), legacy);
  db.exec("INSERT INTO preferences VALUES (1, 'pause', 10)");
  db.exec("INSERT INTO practice VALUES ('older', 123, 'even', 5)");
  db.prepare("INSERT INTO narration_preferences VALUES (1, ?, ?, ?)").run("ja", '{"en":"system","ja":"local-role"}', .75);
  upgrade();
  const settings = await app.readSettings();
  assert.equal(settings.scenes.daily.pattern, "pause");
  assert.equal(settings.scenes.daily.minutes, 10);
  assert.equal(settings.scenes.reset.minutes, 1);
  assert.equal(settings.language, "ja");
  assert.equal(settings.rate, .75);
  assert.deepEqual(plain(settings.voices), {zh:"", ja:"local-role", en:""});
  assert.deepEqual(plain(await app.rangeRows(new Date(0), new Date(124))), [
    {id:"older", finished:123, pattern:"even", minutes:5, scene:null, theme:null, mood:null},
  ]);
  settings.scenes.daily.minutes = 8;
  app.storeSettings(settings);
  await runInContext("writes", app);
  assert.equal((await app.readSettings()).scenes.daily.minutes, 8);
});

test("malformed settings fall back safely and valid scene overrides remain independent", async t => {
  const {app, db} = setup(t);
  const defaults = await app.readSettings();
  assert.equal(defaults.language, "zh");
  for (const broken of ["{", "null", "[]", '"text"', "0"]) {
    db.prepare("INSERT OR REPLACE INTO settings VALUES (1, ?)").run(broken);
    assert.deepEqual(plain(await app.readSettings()), plain(defaults));
  }
  for (const minutes of [true, {toString:null}]) {
    const data = JSON.stringify({scenes:{daily:{minutes}}});
    db.prepare("INSERT OR REPLACE INTO settings VALUES (1, ?)").run(data);
    assert.deepEqual(plain(await app.readSettings()), plain(defaults));
  }
  const settings = app.resolveSettings({
    language:"xx", scene:"unknown", rate:5, ai:"yes", muted:true, voice:1,
    voices:{zh:"system", en:42, ja:"local"}, note:"private",
    scenes:{daily:{minutes:61, track:"unknown", frequency:"bad", pattern:"toString",
      theme:"missing", music:101, cues:"true", ambient:{rain:64, ocean:-1, invalid:5}},
      sleep:{minutes:60, cueVolume:0, track:"calmant", cues:true}},
  }, "ja");
  assert.equal(settings.language, "ja");
  assert.equal(settings.scene, "daily");
  assert.equal(settings.rate, .8);
  assert.equal(settings.ai, false);
  assert.equal(settings.voice, false);
  assert.equal(settings.muted, true);
  assert.equal("note" in settings, false);
  assert.deepEqual(plain(settings.voices), {en:"", ja:"local", zh:""});
  const daily = plain(defaults.scenes.daily);
  daily.ambient.rain = 64;
  assert.deepEqual(plain(settings.scenes.daily), daily);
  assert.equal(settings.scenes.sleep.track, "calmant");
  assert.equal(settings.scenes.sleep.cueVolume, 0);
  assert.equal(settings.scenes.sleep.minutes, 60);
  assert.equal(settings.scenes.sleep.cues, true);
  assert.deepEqual(plain(app.resolveSettings(settings)), plain(settings));
});

test("calendar grids start on Monday and include only local days in the selected month", t => {
  const {app} = setup(t);
  for (const [year, month, leading, count] of [[2024,0,0,31], [2024,1,3,29], [2025,1,5,28], [2024,11,6,31]]) {
    const grid = app.monthGrid(new Date(year, month, 14));
    assert.equal(grid.length, leading + count);
    assert.ok(grid.slice(0, leading).every(date => date === null));
    grid.slice(leading).forEach((date, i) => {
      assert.equal(date.getFullYear(), year);
      assert.equal(date.getMonth(), month);
      assert.equal(date.getDate(), i + 1);
      assert.equal(date.getDay(), (i + leading + 1) % 7);
    });
  }
});

test("monthly queries include midnight, exclude next month and paginate timestamp ties", async t => {
  const {app, db} = setup(t);
  const start = new Date(2024,11,1), end = new Date(2025,0,1);
  const add = db.prepare("INSERT INTO practice (id, finished, pattern, minutes) VALUES (?, ?, 'ease', 1)");
  add.run("before", start.getTime() - 1);
  add.run("after", end.getTime());
  add.run("last", end.getTime() - 1);
  for (let i = 0; i < 401; i++) add.run(String(i).padStart(3,"0"), start.getTime());
  const rows = await app.rangeRows(start, end);
  assert.equal(rows.length, 402);
  assert.equal(new Set(rows.map(row => row.id)).size, 402);
  assert.equal(rows[0].id, "last");
  assert.equal(rows[1].id, "400");
  assert.equal(rows.at(-1).id, "000");
  const recent = await app.recent();
  assert.equal(recent.length, 12);
  assert.equal(recent[0].id, "after");
});

test("summary groups local days, skips unrecognized moods and preserves legacy minutes", t => {
  const {app} = setup(t);
  const now = new Date(2024,2,1).getTime();
  const summary = app.summarize([
    {finished:now, minutes:1, mood:"calm", theme:"mist"},
    {finished:now - 1, minutes:5, mood:"calm", theme:"ocean"},
    {finished:now - 2, minutes:10, mood:"unknown", theme:"mist"},
    {finished:now - 3, minutes:3, mood:null, theme:null},
  ]);
  assert.equal(summary.minutes, 19);
  assert.equal(summary.days.size, 2);
  assert.equal(summary.days.get(app.dayKey(new Date(2024,1,29))).length, 3);
  assert.deepEqual(plain(summary.feelings), {calm:2});
  assert.equal(summary.favorite, "mist");
  const empty = app.summarize([]);
  assert.equal(empty.minutes, 0);
  assert.equal(empty.days.size, 0);
  assert.equal(empty.favorite, undefined);
});

test("session IDs, retries, mood corrections and private exports share a single saved record", async t => {
  const {app, db} = setup(t);
  const ids = runInContext("Array.from({length:64}, () => recordId())", app);
  assert.equal(new Set(ids).size, 64);
  assert.ok(ids.every(id => /^[0-9a-f]{32}$/.test(id)));
  const entry = {id:ids[0], finished:new Date(2024,1,29,20).getTime(), pattern:"even",
    minutes:1, scene:"sleep", theme:"ember", note:"private note", mood:"restless"};
  await app.storeSession(entry);
  await app.updateMood(entry.id, "bright");
  await app.storeSession({...entry, minutes:10});
  const [saved] = db.prepare("SELECT * FROM practice").all();
  assert.equal(saved.mood, "bright");
  assert.equal(saved.minutes, 1);
  assert.equal("note" in saved, false);
  const recent = await app.recent();
  assert.equal(recent.length, 1);
  assert.deepEqual(Object.keys(recent[0]), ["id","finished","pattern","minutes"]);
  assert.equal(app.exportRows([entry]), "Date,Pattern,Minutes\n2024-02-29,Even breathing,1\n");
  const ref = app.reference(entry);
  assert.match(ref, /Pattern: Even breathing/);
  assert.match(ref, /Duration: 1 minute$/);
  for (const key of ["scene", "theme", "note", "mood", "id"]) assert.ok(!ref.includes(entry[key]));
  await assert.rejects(app.updateMood(entry.id, "invalid"));
  await assert.rejects(app.updateMood(ids[1], "tired"));
  await app.updateMood(entry.id, null);
  assert.equal(db.prepare("SELECT mood FROM practice").get().mood, null);
});

test("read-only and disconnected phone copies cannot write, including already queued preferences", async t => {
  const {app, db, context} = setup(t);
  assert.equal(app.editable({readOnly:true}), false);
  Object.assign(context, {phone:true, connected:true});
  assert.equal(app.editable(), false);
  context.phoneCanEdit = true;
  assert.equal(app.editable(), true);
  const settings = await app.readSettings();
  app.storeSettings(settings);
  context.connected = false;
  await runInContext("writes", app);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM settings").get().count, 0);
  await assert.rejects(app.storeSession({id:"a", finished:10, pattern:"even", minutes:1}));
  await assert.rejects(app.updateMood("a", "calm"));
  context.connected = true;
  app.storeSettings(settings);
  settings.scene = "sleep";
  await runInContext("writes", app);
  assert.equal((await app.readSettings()).scene, "daily");
});
