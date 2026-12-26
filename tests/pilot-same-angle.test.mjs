import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = file => readFileSync(new URL("../apps/cove/same-angle/versions/1.0.0/package/" + file, import.meta.url), "utf8");
const A = vm.runInNewContext(read("core.js") + "; Angle");
const visits = [{date:"2026-02-05",id:"left-id"},{date:"2026-02-07",id:"right-id"}];
const makePair = spot => ({ ...spot, visits, decision:"Already visible", note:"Small mark on left." });

test("room progress includes all planned spots and keeps unclear pairs unresolved", () => {
  const spots = A.plan("Kitchen",[]).map(makePair);
  spots[1].decision = "Unclear";
  spots[4].decision = "Retake needed";
  spots[5].visits = [visits[0],null];
  assert.deepEqual({...A.progress(spots)}, {count:4,total:6,unresolved:1});
  spots[4].decision = "Changed";
  assert.equal(A.progress(spots).count,5);
  assert.equal(A.progress(spots, new Set(["right-id"])).count,0);
  assert.ok(!A.reviewed(A.status({...spots[0], note:""})));
  assert.doesNotMatch(A.describe(spots[0]), /left-id|right-id/);
});

test("first visits can be saved but invalid dates, duplicate frames and reversed pairs are rejected", () => {
  const spot = makePair(A.plan("Entry",[])[0]);
  assert.equal(A.validate({...spot,visits:[visits[0],null]}),"");
  assert.equal(A.validate(spot),"");
  for (const pair of [[visits[1],visits[0]], [visits[0],visits[0]], [visits[0],{...visits[1],date:"2026-02-30"}]])
    assert.ok(A.validate({...spot,visits:pair}));
  assert.ok(A.validate(spot,new Set(["left-id"])));
  assert.ok(A.validate({...spot,note:" "}));
});

test("PDF points at the correct object offsets and includes two separate page streams", () => {
  const result = A.pdf([{w:5,h:5,image:"\xff\xd8\xff\xd9"},{w:6,h:6,image:"\xff\xd8\xff\xd9"}]);
  assert.match(result,/^%PDF-1\.4/);
  assert.match(result,/\/Count 2/);
  const offset = Number(/startxref\n(\d+)/.exec(result)[1]);
  assert.equal(result.slice(offset,offset+4),"xref");
  const entries = [...result.matchAll(/(\d{10}) 00000 n /g)];
  entries.forEach((m,i)=>assert.ok(result.slice(Number(m[1])).startsWith((i+1)+" 0 obj")));
  assert.equal(entries.length,8);
});

test("startup schema and save operations preserve six stable spot IDs and reject stale edits", () => {
  assert.equal(JSON.stringify(A.migration), JSON.stringify(JSON.parse(read("cove-startup.json")).steps));
  const db = new DatabaseSync(":memory:");
  for (const step of A.migration) for (const {sql} of step) db.exec(sql);
  const sql = [...read("app.js").matchAll(/"(INSERT INTO spots[^"]+|UPDATE spots[^"]+)"/g)].map(m=>m[1]);
  const params = [JSON.stringify(makePair(A.plan("Bathroom",[])[1])),1,"Bathroom",1];
  db.prepare(sql.find(s=>s.startsWith("INSERT"))).run(...params);
  const update = () => db.prepare(sql.find(s=>s.startsWith("UPDATE"))).run(...params,1);
  assert.equal(update().changes,1);
  assert.equal(update().changes,0);
  const rows = db.prepare("SELECT * FROM spots").all();
  const spots = A.plan("Bathroom", rows);
  assert.equal(spots.length,6);
  assert.equal(spots[1].revision,2);
  assert.equal(spots[1].visits[0].id,"left-id");
  db.close();
});
