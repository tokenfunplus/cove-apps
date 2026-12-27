import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script = new URL('../versions/2.1.0/package/ringside.js', import.meta.url);
const {group, place} = runInNewContext(readFileSync(script, 'utf8') + ';Ringside');

function impact(target, at, v, kind='hit', x=304) {
  return Object.freeze({kind, target, at, v, x, y:240});
}

test('damage is accumulated within one combo by fighter, not by proximity', () => {
  const events = Object.freeze([
    impact(1, 0, 7), impact(2, .01, 6), impact(1, .14, 11, 'hit', 470),
    impact(1, .15, 6, 'guard'), impact(2, .42, 21), impact(2, .47, 8, 'heal')
  ]);
  const {numbers} = group(events, .6);
  assert.equal(numbers.length, 5);
  assert.equal(numbers[0].v, 18);
  assert.equal(numbers[0].x, 470);
  assert.equal(numbers[1].target, 2);
  assert.equal(numbers[1].v, 6);
  assert.equal(numbers.at(-1).kind, 'heal');
  assert.equal(events[0].v, 7);
});

test('a simultaneous knockout wins over the local blast, distant hits remain', () => {
  const events = [
    impact(0, 0, 50), impact(0, 1, 210, 'boom'), impact(0, 1, 77, 'hit'),
    impact(1, 1, 20, 'hit', 579), impact(0, 1, 0, 'ko'), impact(1, 2, 18)
  ];
  const {impacts, numbers} = group(events, 1.1);
  assert.equal(impacts.length, 2);
  assert.equal(impacts.at(-1).kind, 'ko');
  assert.equal(impacts[0].x, 579);
  assert.equal(numbers.length, 2);
});

test('chain reaction rendering is bounded and expires without touching snapshots', () => {
  const events = Array.from({length:54}, (_, i) => impact(i, .5, 10, 'hit', i*110));
  const frame = group(events, .65);
  assert.equal(frame.impacts.length, 10);
  assert.equal(frame.numbers.length, 6);
  assert.equal(group(events, 1.41).numbers.length, 0);
  assert.equal(group(events, 1.41).impacts.length, 0);
});

test('corner hits avoid the HUD and reserve space for following numbers', () => {
  for (const [x,y] of [[83,140],[1192,570],[640,360]]) {
    const reserved = [];
    const bodies = [{hp:70,x,y,r:39}];
    for (let i=0; i<2; i++) {
      const b = place(x,y,88,42,reserved,bodies);
      assert.ok(b.x-44>=72 && b.x+44<=1208);
      assert.ok(b.y-21>=134 && b.y+21<=584);
      assert.ok(Math.abs(x-b.x)>75 || Math.abs(y-b.y)>55);
    }
    const [a,b] = reserved;
    assert.ok(Math.abs(a.x-b.x)>=88 || Math.abs(a.y-b.y)>=42);
  }
});
