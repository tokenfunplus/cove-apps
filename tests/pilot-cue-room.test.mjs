import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = file => readFileSync(new URL("../apps/cove/cue-room/versions/1.0.0/package/" + file, import.meta.url), "utf8");
const C = vm.runInNewContext(read("core.js") + "; CueRoom");

test("ferry example fits its warning without pushing the next cue", () => {
  const sheet = C.example();
  const [first, second] = sheet.cues;
  assert.equal(C.speed(first), 25);
  assert.equal(C.characters(first.text), 40);
  first.end = C.fit(sheet, 0);
  assert.equal(first.end, 2000);
  assert.equal(C.speed(first), 20);
  assert.equal(second.start - first.end, 400);
  sheet.speed = 10;
  assert.equal(C.fit(sheet, 0), second.start);
  assert.equal(C.characters("\uD83C\uDF0A\n A!"), 4);
  assert.equal(C.verify(sheet), "");
});

test("bad cues block text and CSV export, safe text escapes markup and spreadsheet formulas", () => {
  for (const change of [{ text: "" }, { end: 0 }, { end: 2600 }, { start:-1 }, { end: 300001 }, { text:"a\n\nb" }]) {
    const s = C.example();
    Object.assign(s.cues[0], change);
    assert.ok(C.verify(s));
    assert.throws(() => C.exportText(s, true));
    assert.throws(() => C.exportText(s));
  }
  const s = C.example();
  s.cues[0].text = '=H1 "<text>&"';
  assert.match(C.exportText(s), /^WEBVTT\n\n00:00:00\.000 --> 00:00:01\.600/);
  assert.match(C.exportText(s), /&lt;text&gt;&amp;/);
  assert.match(C.exportText(s,true), /"'=H1 ""/);
  assert.doesNotMatch(C.excerpt(s.cues[0]), /crossing|first ferry/i);
});

test("manual splits keep the transcript and reviewed segment times are in seconds", () => {
  const s = C.example();
  const original = s.cues[0].text;
  assert.ok(!C.split(s,0,0));
  assert.ok(C.split(s,0,15));
  assert.equal(s.cues[0].end,s.cues[1].start);
  assert.equal(s.cues[1].end,1600);
  assert.equal(s.cues[1].original,original);
  assert.equal(C.fromSegments([{start:.5,end:1.6}])[0].end,1600);
  assert.equal(C.fromSegments([{start:2,end:301}]),undefined);
  assert.equal(C.fromSegments([]),undefined);
});

test("startup schema supports optimistic updates and saved captions omit audio", () => {
  assert.equal(JSON.stringify(C.migration), JSON.stringify(JSON.parse(read("cove-startup.json")).steps));
  const db = new DatabaseSync(":memory:");
  for (const step of C.migration) for (const {sql} of step) db.exec(sql);
  const sql = [...read("app.js").matchAll(/"(INSERT INTO clips[^"]+|UPDATE clips[^"]+)"/g)].map(m=>m[1]);
  const data = JSON.stringify(C.example());
  db.prepare(sql.find(s=>s.startsWith("INSERT"))).run("id","test",data,1);
  const update = () => db.prepare(sql.find(s=>s.startsWith("UPDATE"))).run("updated",data,2,"id",1);
  assert.equal(update().changes,1);
  assert.equal(update().changes,0);
  assert.doesNotMatch(db.prepare("SELECT sheet FROM clips").get().sheet,/audio/);
  db.close();
});
