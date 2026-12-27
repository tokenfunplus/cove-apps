import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import '../versions/2.0.0/package/play.js';

const script = readFileSync(new URL('../versions/2.0.0/package/artist.js', import.meta.url),'utf8');
const prompt = {word:'teapot',clue:'a secret hint',aliases:['kettle']};
const sketch = [{color:'#334455',points:[[150,50]],width:8}];

function fixture() {
  const calls = [], reports = [], listeners = {}, elements = {};
  const dialog = {open:false,addEventListener:(name,fn) => { listeners[name] = fn; }};
  const $ = id => elements[id] ||= {value:'',textContent:'',removeAttribute(){},scrollIntoView(){}};
  const Dash = {
    $,dialog,context:() => ({phone:true}),supports:() => true,
    esc:str => str.replaceAll('<','&lt;'),button:label=>label,row:(...items)=>items.join(''),
    show(title,body) { dialog.open = true; reports.push(body); },
  };
  const cove = {
    ai:{cancel: async () => calls.push('canceled')},
    images:{recognize:async req => { calls.push(req); return {text:answers.shift()}; }},
  };
  const answers = [];
  const Lang = {t:v=>v,pick:v=>v,word:p=>p.word};
  const play = {...Play,canvasContext:() => ({}),still:(_,phone) => phone ? 'jpeg' : 'png'};
  runInNewContext(script,{Dash,Lang,cove,Play:play,icon:()=>'',SketchPad:{paint(){}},
    structuredClone,requestAnimationFrame:fn=>fn()});
  return {artist:Dash.artist,cove,calls,reports,answers,$,dialog,Lang,
    close() { dialog.open = false; listeners.close(); }};
}

const cards = ['camera','ticket','hat','popcorn','clock','umbrella'].map(
  (word,i) => ({word,clue:'Unique hint number '+i}));

test('only a validated six-card deck can be activated and reused across drawings',async () => {
  const {artist,dialog,cove,$} = fixture();
  dialog.open = true;
  $('#theme').value = 'Movies';
  const create = async data => {
    cove.ai.generateLocal = async () => JSON.stringify(data);
    await artist.ideas();
  };
  assert.match(artist.themes(),/Idioms/);
  await create(cards);
  assert.equal(artist.deck,null);
  assert.equal(artist.pick(2).word,'hat');
  assert.equal(artist.use('0').word,'camera');
  artist.reset();
  assert.equal(artist.deck.length,6);
  assert.equal(artist.deck[5].clue,cards[5].clue);
  for (const candidate of [
    [...cards,cards[4]], cards.slice(1), [null,...cards.slice(1)],
    [{word:'HAT',clue:'Duplicate'},...cards.slice(1)],
    [{word:'unauthorized prop',clue:'Unknown'},...cards.slice(1)],
    [{word:'camera',clue:'a camera'},...cards.slice(1)],
    [{word:'camera',clue:'<html>'},...cards.slice(1)]
  ]) {
    await create(candidate);
    assert.match($('#note').textContent,/six/);
    assert.equal(artist.deck[0].word,'camera');
  }
  artist.use(-1);
  assert.equal(artist.deck,null);
});

test('closing the picker cancels generation and ignores a late response',async () => {
  const {artist,cove,dialog,close,calls} = fixture();
  dialog.open = true;
  const late = Promise.withResolvers();
  cove.ai.generateLocal = () => late.promise;
  const task = artist.ideas();
  close();
  late.resolve(JSON.stringify(cards));
  await task;
  assert.deepEqual(calls,['canceled']);
  assert.equal(artist.pick(0),undefined);
});

test('a stale request cannot replace the newer deck or its status',async () => {
  const {artist,cove,dialog,$} = fixture();
  dialog.open = true;
  const late = Promise.withResolvers();
  cove.ai.generateLocal = () => late.promise;
  const first = artist.ideas();
  artist.cancel();
  cove.ai.generateLocal = async () => '```json\n'+JSON.stringify(cards)+'\n```';
  await artist.ideas();
  late.reject(new Error('canceled'));
  await first;
  assert.equal($('#note').textContent,'');
  assert.equal(artist.pick(2).word,'hat');
});

test('vision receives only ink and previous misses, counts distinct answers, and wins on aliases',async () => {
  const {artist,answers,calls,reports,close} = fixture();
  let wins = 0;
  answers.push('A sailboat.','SAILBOAT','kettle');
  for (let i=0;i<3;i++) await artist.guess(prompt,sketch,() => wins++);
  assert.equal(wins,1);
  assert.equal(artist.hasReport,true);
  assert.equal(calls[0].image,'jpeg');
  assert.doesNotMatch(JSON.stringify(calls),/teapot|kettle|secret/i);
  assert.doesNotMatch(calls[0].prompt,/sailboat/);
  assert.equal(calls[2].prompt.match(/sailboat/gi).length,1);
  assert.equal(reports.length,1);
  assert.match(reports[0],/Detail detective/);
  close();
  artist.report();
  assert.equal(reports[0],reports[1]);
  artist.reset();
  assert.equal(artist.hasReport,false);
});

test('separator variants win immediately without sending another request',async () => {
  const {artist,answers,calls,reports,close} = fixture();
  answers.push('tea-pot');
  await artist.guess(prompt,sketch);
  assert.match(reports[0],/One-take wonder/);
  close();
  await artist.guess(prompt,sketch);
  assert.equal(calls.length,1);
});

test('after three misses the report remembers actual guesses and ignores canceled and empty reviews',async () => {
  const {artist,answers,reports,calls} = fixture();
  answers.push('teapot',null,'<html>','box','plate','cup');
  const pending = artist.guess(prompt,sketch);
  artist.cancel();
  await pending;
  assert.equal(artist.hasReport,false);
  for(let i=0;i<6;i++) await artist.guess(prompt,sketch);
  assert.equal(calls.length,6);
  assert.equal(reports.length,1);
  assert.match(reports[0],/Wild imagination/);
  assert.match(reports[0],/box.*plate.*cup/);
  assert.doesNotMatch(reports[0],/<html>/);
});
