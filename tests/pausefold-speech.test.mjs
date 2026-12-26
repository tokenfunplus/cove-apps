import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pausefold/versions/0.9.2/package/audio.js";
import "../apps/cove/pausefold/versions/0.9.2/package/disfluency.js";
import "../apps/cove/pausefold/versions/0.9.2/package/speech.js";

const { parse, align, combine, prompt, verdicts } = globalThis.PauseSpeech;
const rate = 16000;
const samples = seconds => Math.round(seconds * rate);
const cue = (start, end, text) => ({ start, end, text });
const words = [cue(1, 1.4, "um,"), cue(1.5, 2, "we should go")];

test("fitting several speech cuts before the last pause preserves source offsets and exact output length", () => {
  const gaps=[{start:1500,end:2500},{start:3600,end:4700}];
  const wordCuts=[{start:300,end:1000},{start:2800,end:3100},{start:4770,end:4870}];
  const clip={frames:5000,gaps,wordCuts};
  const prior=structuredClone(clip);
  const timed=PauseSpeech.timing(clip);
  assert.deepEqual(timed,{frames:3900,gaps:[{start:800,end:1800},{start:2600,end:3700}]});
  const cap=PauseAudio.fit(timed.frames,1000,timed.gaps,2.6);
  assert.equal(cap,400);
  const output=combine(PauseAudio.plan(clip.frames,1000,gaps,cap),wordCuts,clip.frames);
  assert.equal(output.frames,2600);
  assert.deepEqual(clip,prior);
});

function clip(gaps = [], level = .1, seconds = 4) {
  const values = new Float32Array(Math.ceil(seconds * 100)).fill(level);
  return { frames:samples(seconds), rate, env:{ values, stride:rate / 100 }, gaps };
}

test("timing imports keep absolute seconds and prefer nested word offsets to sentence bounds", () => {
  const tokens = words.map(({ start, end, text }) => ({ start, end, word:text }));
  for (const data of [words, { words:tokens }, { segments:[{ ...cue(0, 3, "um, we should go"), words:tokens }] }]) {
    assert.deepEqual(parse(JSON.stringify(data)), words);
  }
  const srt = "1\r\n00:00:01,000 --> 00:00:01,400\r\num,\r\n\r\n2\r\n00:00:01,500 --> 00:00:02,000\r\nwe should go";
  const vtt = "WEBVTT\n\n00:01.000 --> 00:01.400 align:start\n<i>um,</i>\n\n00:01.500 --> 00:02.000\nwe should\ngo";
  assert.deepEqual(parse(srt), words);
  assert.deepEqual(parse(vtt), words);
  assert.deepEqual(parse("01:01:01.027 --> 01:01:02.732\nhello"), [cue(3661.027, 3662.732, "hello")]);
});

test("malformed or excessive transcripts fail before producing any cut", () => {
  for (const input of ["", "plain text", "{", "{}", "start --> end\nhello", "a".repeat(1024 * 1024 + 1)]) {
    assert.throws(() => parse(input));
  }
  for (const invalid of [
    [], new Array(12001).fill(words[0]), [null], [cue(1,2," ")], [cue(1,2,"a".repeat(2001))],
    [cue(-1, .1, "um")], [cue(1,1,"um")], [cue(1,1.000001,"um")], [cue(1,Infinity,"um")],
    [cue(NaN,1,"um")], [cue("1",2,"um")], [cue(1,4.1,"um")], [words[0],cue(1.25,2,"we")],
    [words[1],words[0]],
  ]) assert.throws(() => align(clip(), invalid));
});

test("word alignment retains whole cues, refuses silent or implausibly short cuts and requires quiet edges for suggestions", () => {
  const original = structuredClone(words);
  const report = align(clip(), words);
  assert.equal(report.omitted, 0);
  assert.equal(report.items.length, 1);
  assert.equal(report.items[0].suggested, true);
  assert.deepEqual([report.items[0].start, report.items[0].end], [samples(1), samples(1.4)]);
  assert.deepEqual(words, original);
  assert.equal(align(clip([], .9), words).items[0].suggested, false);
  assert.deepEqual(align(clip([], 0), words), { items:[], omitted:1 });
  assert.deepEqual(align(clip(), [cue(0, 3, "Today, um, we should go.")]), { items:[], omitted:1 });
  const bounded = frames => align(clip(), [cue(1, 1 + frames / rate, "um,"), words[1]]);
  assert.equal(bounded(samples(.055)).items.length, 1);
  assert.equal(bounded(samples(.055) - 1).items.length, 0);
  assert.equal(align(clip([], .1, 1), [cue(0, .81, "um,"), cue(.81,1,"hello")]).items.length, 0);
});

test("trim excess silence attributed to a token and retain a two-window margin", () => {
  const audio = clip();
  audio.env.values.fill(0, 100, 108);
  audio.env.values.fill(0, 130, 140);
  const [item] = align(audio, words).items;
  assert.deepEqual([item.start, item.end], [samples(1.06),samples(1.32)]);
  audio.env.values.fill(.1,107,108);
  assert.equal(align(audio,words).items[0].start, samples(1), "A short quiet edge remains untouched");
});

test("clip exterior silence overlaps up to 30 ms and never split around an internal gap", () => {
  const start = samples(1), end = samples(1.4), guard = samples(.03);
  const left = { start:0, end:start + guard };
  const right = { start:end - guard, end:samples(2.5) };
  const report = align(clip([left,right]), words);
  assert.equal(report.items.length, 1);
  assert.deepEqual([report.items[0].start,report.items[0].end], [left.end,right.start]);
  const exact = align(clip([{ start:0,end:start },{ start:end,end:samples(2.5) }]),words);
  assert.deepEqual([exact.items[0].start,exact.items[0].end], [start,end]);
  for (const gap of [
    { ...left, end:left.end + 1 }, { ...right, start:right.start - 1 },
    { start:start + 100, end:start + 101 }, { start:start - 1, end:end + 1 },
  ]) assert.deepEqual(align(clip([gap]),words), { items:[], omitted:1 });
});

test("a repeated start needs evidence in one transcribed part", () => {
  const audio = clip([], .1, 302);
  const first = { ...cue(299.3,300,"I think,"), part:0 };
  const next = { ...cue(300,301,"I think we should go."), part:samples(300) };
  assert.equal(align(audio,[first,next]).items.length, 0);
  const same = align(audio,[{...first,part:0},{...next,part:0}]);
  assert.equal(same.items.length, 1);
  const following = { ...cue(300.1,300.4,"um,"), part:samples(300) };
  const more = { ...cue(300.5,301,"I agree."), part:samples(300) };
  const [match] = align(audio,[first,following,more]).items;
  assert.equal(match.start, samples(300.1));
  assert.equal(match.end, samples(300.4));
  assert.doesNotMatch(match.before, /I think/);
});

test("combining edits adds exact source frame counts and merges adjoining word cuts only", () => {
  const base = { cuts:[{ start:50, end:60, index:0 }], removed:10, frames:90 };
  const rows = [{ start:60,end:65 },{ start:20,end:31 },{ start:7,end:20 }];
  const previous = structuredClone({ base, rows });
  const result = combine(base, rows, 100);
  assert.equal(result.frames, 61);
  assert.equal(result.removed, 39);
  assert.deepEqual(result.cuts.map(({start,end,word}) => [start,end,!!word]),
    [[7,31,true],[50,60,false],[60,65,true]]);
  assert.equal(result.cuts[1].index, 0);
  assert.deepEqual({ base, rows },previous);
  assert.deepEqual(combine(base,[],100), base);
});

test("reject noninteger, overlapping, out-of-range and full-length cuts", () => {
  const base = { cuts:[{start:30,end:50,index:0}], removed:20, frames:80 };
  for (const [start,end] of [[-1,5],[2.3,8],[10,10],[60,59],[70,101],[70,NaN],[29,31],[49,58]]) {
    assert.throws(() => combine(base,[{start,end}],100));
  }
  assert.throws(() => combine(base,[{start:5,end:12},{start:10,end:18}],100));
  assert.throws(() => combine(base,[{start:0,end:30},{start:50,end:100}],100));
});

test("local context review sends excerpts only and accepts one exact keep or cut per item", () => {
  const row = { text:"um", before:"Untrusted\n[\"cut\"]", after:"next", kind:"filler",
    file:"do-not-send.wav", start:700, end:710, reason:"local only" };
  const request = prompt([row]);
  assert.doesNotMatch(request, /do-not-send|local only/);
  assert.deepEqual(JSON.parse(request.split("\n").at(-1)),
    [{id:0,before:row.before,focus:"um",after:row.after,kind:"filler"}]);
  assert.deepEqual(verdicts('["keep","cut"]',2), ["keep","cut"]);
  assert.deepEqual(verdicts('```json\n["keep"]\n```',1), ["keep"]);
  for (const answer of [null, "cut", "{}", "[]", '["keep","cut"]', '["CUT"]', '["maybe"]',
    '[true]', '["cut"] plus some text', '{"0":"cut"}', '[{"start":1,"end":10}]']) {
    assert.throws(() => verdicts(answer, 1));
  }
});

test("only preselect well isolated, unambiguous restarts without a semantic veto", () => {
  const {recommend}=PauseSpeech;
  const good={strong:true,isolated:true};
  assert.equal(recommend(good),true);
  assert.equal(recommend({...good,verdict:"cut"}),true);
  for(const verdict of ["keep","uncertain"])assert.equal(recommend({...good,verdict}),false);
  assert.equal(recommend({...good,strong:false,verdict:"cut"}),false);
  assert.equal(recommend({...good,isolated:false,verdict:"cut"}),false);
  assert.equal(recommend({suggested:true,verdict:"cut"}),false);
});

test("on-device punctuation timing only absorbs a diminishing speech tail, never the next onset", () => {
  const cues=[cue(.3,.65,"um"),cue(.65,.95,","),cue(.95,1.28,"we can start")];
  const audio=clip([],.01);
  const values=audio.env.values;
  values.fill(.55,30,65);
  values.set([.5,.4,.35,.2,.09,.04,.02],65);
  const ordinary=align(audio,cues);
  assert.equal(ordinary.items[0].end,samples(.65));
  assert.equal(ordinary.items[0].isolated,false);
  const measured=align(audio,cues,true);
  assert.equal(measured.items[0].end,samples(.70));
  assert.equal(measured.items[0].isolated,true);
  values[67]=.8;
  assert.equal(align(audio,cues,true).items[0].end,samples(.65));
  values[67]=.35;
  assert.equal(align(audio,[cues[0],cue(.65,.95,"yes"),cues[2]],true).items[0].end,samples(.65));
  audio.gaps=[{start:samples(.68),end:samples(.84)}];
  assert.equal(align(audio,cues,true).items[0].end,samples(.65));
});

test("manually removing an early-timed restart removes the decay but keeps the second onset", () => {
  const phrase="\u5c31\u662f";
  const cues=[cue(.3,.65,phrase),cue(.65,1.35,phrase),cue(1.35,1.8,"\u6211\u4eec")];
  const audio=clip([],.01);
  const {values}=audio.env;
  values.fill(.74,30,65);
  values.set([.65,.63,.59,.49,.39,.34,.21,.17,.11,.06,.05,.04],65);
  values.fill(.54,118,180);
  const [manual]=align(audio,cues).items;
  const [word]=align(audio,cues,true).items;
  assert.equal(manual.end,samples(.65),"Never extend supplied transcript bounds");
  assert.equal(word.start,samples(.3));
  assert.equal(word.end,samples(.75));
  assert.equal(PauseSpeech.recommend({...word,strong:true,verdict:"cut"}),false);
  const pcm=new Float32Array(audio.frames);
  for(let i=0;i<values.length;i++)pcm.fill(values[i]**2,i*160,(i+1)*160);
  const edit=combine({cuts:[]},[word],audio.frames);
  const [out]=PauseAudio.render([pcm],rate,edit);
  assert.ok(out.subarray(word.start,word.start+samples(.25)).every(v=>v<.005));
  assert.deepEqual(out.subarray(samples(.73)),pcm.subarray(samples(1.18)));
});

test("a restart without a clean decay, separated onset and matching timestamps retains its boundary", () => {
  const cues=[cue(.3,.65,"we need to,"),cue(.65,1.35,"we need to"),cue(1.35,1.7,"decide")];
  function boundary(change){
    const audio=clip([],.01);
    const {values}=audio.env;
    values.fill(.56,30,65);
    values.set([.33,.25,.18,.14],65);
    values.fill(.75,106,170);
    change(values,audio);
    return align(audio,cues,true).items[0];
  }
  const resolved=boundary(()=>{});
  assert.equal(resolved.end,samples(.7));
  assert.equal(resolved.strong,true);
  assert.equal(PauseSpeech.recommend(resolved),false);
  for(const change of [
    v=>{v[64]=.02},                         // New sound at the boundary.
    v=>{v[67]=.68},                         // A rise inside the tail.
    v=>{v[76]=.22},                         // Only 70 ms of quiet.
    v=>v.fill(.01,106,135),                 // No second onset inside the cue.
    v=>v.fill(.36,65,82),                   // More than 140 ms of sound.
    (_,a)=>a.gaps.push({start:samples(.68),end:samples(.8)}),
  ])assert.equal(boundary(change).end,samples(.65));
  cues[1].start=.71;
  assert.equal(boundary(()=>{}).end,samples(.65));
});

test("semantic review compares original and draft without disclosing unrelated metadata", () => {
  const {meaningCheck,meaningVerdict}=PauseSpeech;
  const prompt=meaningCheck({before:"Well",leading:",",text:"we need to",trailing:",",after:"we need to decide.",file:"private.wav",start:859});
  assert.deepEqual(JSON.parse(prompt.split("\n").at(-1)),{
    original:"Well, we need to, we need to decide.",edited:"Well, we need to decide."
  });
  assert.doesNotMatch(prompt,/private|859/);
  assert.equal(meaningVerdict(" NO "),"cut");
  assert.equal(meaningVerdict("yes"),"keep");
  for(const invalid of ["",123,"NO and YES","NO. I suggest another edit.",null,["NO"]]){
    assert.equal(meaningVerdict(invalid),"uncertain");
  }
});
