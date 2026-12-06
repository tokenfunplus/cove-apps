import assert from "node:assert/strict";
import test from "node:test";
import { tavernMotion } from "../apps/cove/duskbell-keep/versions/1.3.3/package/tavern-motion.js";
import { SPEAKERS } from "../apps/cove/duskbell-keep/versions/1.3.3/package/tavern-dialogue.js";

test("each tavern role remains seated and periodically raises a cup and lowers it again", () => {
  for (const role of SPEAKERS) {
    const motion = Array.from({length:600},(_,frame)=>tavernMotion(role,frame/60,null,false));
    assert.ok(motion.some(frame=>frame.pose==="drink"),role);
    assert.ok(motion.some(frame=>frame.pose==="idle"),role);
    assert.ok(motion.every(frame=>Math.abs(frame.lean)<=1 && Math.abs(frame.lift)<=1),role);
  }
});

test("speech gestures take priority over a sip and settle back into a resting frame", () => {
  const now=2.15;
  assert.equal(tavernMotion("cavalry",now,null,false).pose,"drink");
  assert.equal(tavernMotion("cavalry",now,{speaker:"cavalry",elapsed:.2},false).pose,"talk");
  assert.equal(tavernMotion("cavalry",now,{speaker:"cavalry",elapsed:.8},false).pose,"idle");
  assert.deepEqual(tavernMotion("cavalry",now,{speaker:"cavalry",elapsed:.2},true),
    {pose:"idle",lean:0,lift:0,stretch:1});
});
