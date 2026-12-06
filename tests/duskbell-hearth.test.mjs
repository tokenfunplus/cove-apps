import assert from "node:assert/strict";
import test from "node:test";
import { tavernConversation } from "../apps/cove/duskbell-keep/versions/1.3.3/package/tavern-conversation.js";
import { chirpScore, renderChirp } from "../apps/cove/duskbell-keep/versions/1.3.3/package/tavern-chirp.js";
import { soundscape } from "../apps/cove/duskbell-keep/versions/1.3.3/package/sound.js";
import { tavernPrompt, readTavernDialogue } from "../apps/cove/duskbell-keep/versions/1.3.3/package/tavern-dialogue.js";

const flush = () => new Promise(resolve => setImmediate(resolve));
const line = n => ({speaker:"archer",line:"Passage " + n + "."});

test("continuous dialogue asks ahead across batches and includes the spoken and queued lines in context", async () => {
  const contexts = [];
  let batch = 0, state;
  const conversation = tavernConversation({
    generate: async previous => {
      contexts.push(previous.map(turn=>turn.line));
      return Array.from({length:3},()=>line(++batch));
    },
    cancel() {},
    onChange(value) { state=value; },
  });
  conversation.start();
  await flush();
  assert.deepEqual(contexts,[[]]);
  for (let number=1;number<=8;number++) {
    assert.deepEqual(conversation.take(),line(number));
    if (number===2) {
      await flush();
      assert.deepEqual(contexts[1],["Passage 1.","Passage 2.","Passage 3."]);
      assert.equal(state.waiting,false);
    }
    conversation.finish();
    await flush();
  }
  assert.ok(contexts.length>=3);
  assert.equal(state.running,true);
  conversation.stop();
  assert.equal(state.running,false);
  assert.equal(conversation.take(),null);
});

test("stop cancels an in-flight request, discards late replies, and preserves context for resuming", async () => {
  let finishRequest, finishCancel, cancelled=0;
  const contexts=[];
  const conversation=tavernConversation({
    generate(previous) {
      contexts.push(previous.map(turn=>turn.line));
      if(contexts.length===1) return Promise.resolve([line(1),line(2),line(3)]);
      if(contexts.length===2) return new Promise(resolve=>{finishRequest=resolve;});
      return Promise.resolve([line(7),line(8),line(9)]);
    },
    cancel() { cancelled++; return new Promise(resolve=>{finishCancel=resolve;}); },
    onChange() {},
  });
  conversation.start();
  await flush();
  assert.deepEqual(conversation.take(),line(1));
  conversation.finish();
  assert.ok(conversation.take());
  await flush();
  conversation.stop();
  conversation.start();
  finishRequest([line(4),line(5),line(6)]);
  await flush();
  assert.equal(cancelled,1);
  assert.equal(contexts.length,2);
  assert.equal(conversation.take(),null);
  finishCancel();
  await flush();
  assert.deepEqual(contexts[2],["Passage 1."]);
  assert.deepEqual(conversation.take(),line(7));
  conversation.stop();
});

test("unreadable replies get one recovery attempt, and complete sentences stay in each turn", async () => {
  let calls=0, state;
  const conversation=tavernConversation({
    async generate() { calls++;return []; },
    cancel() {},
    onChange(value) { state=value; },
  });
  conversation.start();
  await flush();
  assert.equal(calls,2);
  assert.deepEqual(state,{running:false,error:"tavernUnclear",waiting:false,spoken:0});
  const parsed=readTavernDialogue("A|The alley floods at dusk. I put a plank across it last night.\nB|That explains the knock on the gate.\nE|The watch can borrow my lantern.");
  assert.equal(parsed[0].line,"The alley floods at dusk. I put a plank across it last night.");
  const localized = readTavernDialogue("A\u5f13\u624b|I saw the watch leave at dawn. B\u6b65\u5175|They came back at dusk.");
  assert.deepEqual(localized.map(turn=>turn.speaker),["archer","infantry"]);
  assert.match(tavernPrompt({topic:"the watch",language:"English",locale:"en",wave:4,previous:parsed}),
    /two or three complete sentences/);
});

test("character speech produces audible, distinct vowel clips independently of combat effects", () => {
  const text="The baker brought warm bread. Shall we save a piece?";
  const score=chirpScore(text);
  assert.ok(score.duration>1 && score.cues.length>8);
  assert.equal(score.reveal.at(-1).end,text.length);
  const companion=renderChirp(score,"mage"), rider=renderChirp(score,"cavalry");
  assert.ok(companion.samples.some((sample,index)=>sample!==rider.samples[index]));
  assert.ok(companion.samples.some(sample=>Math.abs(sample)>.25));
  assert.ok(companion.samples.every(sample=>Math.abs(sample)<=1));

  let audioNodes=0, stops=0, volumeMoves=0;
  const context={
    state:"running",currentTime:3,destination:{},
    createGain:()=>({gain:{setTargetAtTime(){volumeMoves++;}},connect(){}}),
    createBuffer:(channels,length)=>({copyToChannel(samples){assert.equal(samples.length,length);}}),
    createBufferSource:()=>({connect(){},disconnect(){},start(){audioNodes++;},stop(){stops++;}}),
  };
  const audio=soundscape(()=>context);
  audio.setEffects(false);
  audio.speak(score,"priest");
  assert.equal(audioNodes,1);
  audio.setSpeech(false);
  assert.equal(stops,1);
  audio.speak(score,"priest");
  assert.equal(audioNodes,1);
  assert.ok(volumeMoves>=2);
});
