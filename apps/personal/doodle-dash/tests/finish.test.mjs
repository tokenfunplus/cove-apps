import assert from 'node:assert/strict';
import {test} from 'node:test';

globalThis.Dash = {};
await import('../versions/2.0.0/package/finish.js');
const {prompt,decode,effect} = Dash.finish;
const stroke = {color:'#4285f4',width:9,points:[[135,210],[390,300],[455,260]]};

test('local model prompt includes the subject, bounds, mirror and sampled lines only', () => {
  const letter = '\u82b1';
  const line = {...stroke,mirror:true,points:Array.from({length:160},(_,i)=>[100+i,200+i,58])};
  const text = prompt(letter,Array(24).fill({...line,internal:'private field'}));
  const {subject,bounds,sketch} = JSON.parse(text.split('\n').at(-1));
  assert.equal(subject,letter);
  assert.deepEqual(bounds,[100,200,800,359]);
  assert.equal(sketch.length,16);
  assert.ok(sketch.every(item=>item.mirror && item.points.length === 9));
  assert.deepEqual(sketch[0].points.at(-1),[259,359]);
  assert.doesNotMatch(text,/private field/);
  assert.ok(Buffer.byteLength(text) < 4096);
});

test('built-in effects follow the sketch and stay on the canvas even at the edges', () => {
  const original = structuredClone(stroke);
  for (const key of ['pet','stars','bloom']) {
    const center = effect(key,[stroke]);
    assert.ok(center.length > 6);
    assert.deepEqual(effect(key,[stroke]),center);
    for (const x of [0,900]) for (const y of [0,600]) {
      const corner = effect(key,[{...stroke,points:[[x,y]]}]);
      assert.notDeepEqual(corner,center);
      for (const line of corner) {
        assert.match(line.color,/^#[a-f0-9]{6}$/i);
        assert.ok(line.width >= 1 && line.width <= 100);
        for (const [px,py] of line.points) {
          assert.ok(Number.isInteger(px) && px >= 0 && px <= 900);
          assert.ok(Number.isInteger(py) && py >= 0 && py <= 600);
        }
      }
    }
  }
  assert.deepEqual(stroke,original);
  assert.deepEqual(effect('pet',[{...stroke,color:'#ffffff'}]),[]);
});

test('a model can add lines and choose a preset without replacing existing ink', () => {
  const answer = JSON.stringify({effect:'pet',strokes:[stroke]});
  const original = [{...stroke,mirror:true}];
  const added = decode('```json\n'+answer+'\n```',original);
  assert.deepEqual(added,[...effect('pet',original),stroke]);
  assert.deepEqual(original,[{...stroke,mirror:true}]);
  assert.deepEqual(decode(JSON.stringify({strokes:[stroke]}),original),[stroke]);
});

test('invalid, unbounded or partially unsafe model output is rejected as a whole', () => {
  const ok = {strokes:[stroke]};
  const failures = [
    '', null, '[]', 'null', 'endless'.repeat(2000), 'Here is some code '+JSON.stringify(ok),
    JSON.stringify({effect:'pet',strokes:[]}), JSON.stringify({...ok,effect:'constructor'}),
    JSON.stringify({...ok,html:'<img>'}), JSON.stringify({strokes:Array(17).fill(stroke)}),
  ];
  for (const text of failures) assert.equal(decode(text,[stroke]),null);
  const badFields = [
    {color:'#ffffff'},{color:'url()'},{width:33},{width:7.1},{width:0},{brush:'invalid'},
    {points:[[100,20],[300,810]]},{points:[[-1,5],[30,90]]},{points:[[0,0],[0,0]]},
    {points:[['0',1],[3,4]]},{points:[[10,12],[13,20,80]]},{points:Array(25).fill([0,0])},
  ];
  for (const fields of badFields) {
    const text = JSON.stringify({effect:'pet',strokes:[stroke,{...stroke,...fields}]});
    assert.equal(decode(text,[stroke]),null);
  }
});
