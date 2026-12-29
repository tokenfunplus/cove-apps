import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const pkg = new URL('../apps/cove/doughlight/versions/1.0.0/package/', import.meta.url);
const kitchen = vm.createContext({ structuredClone });
for (const file of ['recipes.js', 'dough.js']) {
  vm.runInContext(readFileSync(new URL(file, pkg), 'utf8'), kitchen, {filename: file});
}
const { breads, scaled, schedule, newPlan, transition } = kitchen;
const { amount, total, liquid } = vm.runInContext("({amount, total, liquid})", kitchen);
const minute = 60000;
const close = (a,b) => assert.ok(Math.abs(a-b) < 1e-8, `${a} vs ${b}`);
const checkText = (s, max) => {
  assert.ok(typeof s === 'string' && s.trim() && s.length <= max && !s.includes('|'));
};

test('Four complete editions share the same formulas, art, stages and oven settings', () => {
  const base = breads('en');
  assert.equal(base.length, 12);
  assert.equal(new Set(base.map(r => r.id)).size, base.length);
  assert.equal(new Set(base.map(r => JSON.stringify(r.ingredients))).size, base.length);
  const profile = r => [
    r.id, r.art, r.ingredients.map(i => [i.g,i.kind]),
    r.steps.map(s => [s.kind,s.min,s.how.match(/\d+°C/g)])
  ];
  for (const lang of ['en','zh','ja','ko']) {
    const book = breads(lang);
    assert.equal(book.length, base.length);
    for (const [index, r] of book.entries()) {
      assert.equal(r.art, index);
      assert.deepEqual(profile(r), profile(base[index]));
      checkText(r.name,80);
      checkText(r.desc,200);
      checkText(r.yield,200);
      checkText(r.tip,500);
      if (lang !== 'en') {
        for (const key of ['name', 'desc', 'yield', 'tip']) assert.notEqual(r[key], base[index][key]);
      }
      assert.ok(r.ingredients.length <= 24 && r.steps.length <= 24);
      assert.ok(amount(r, 'flour') > 0 && amount(r, 'water') > 0);
      for (const [i, item] of r.ingredients.entries()) {
        checkText(item.name,80);
        if (lang !== 'en') assert.notEqual(item.name, base[index].ingredients[i].name);
        assert.ok(['water','flour','other'].includes(item.kind));
        assert.ok(Number.isFinite(item.g) && item.g > 0);
      }
      assert.ok(r.steps.some(s => s.kind === 'rise'));
      assert.equal(r.steps.at(-1).kind, 'bake');
      assert.match(r.steps.at(-1).how, /\d+°C/);
      assert.ok(r.steps.slice(0,-1).some(s => s.how.includes(r.steps.at(-1).how.match(/\d+°C/)[0])));
      for (const [i, step] of r.steps.entries()) {
        checkText(step.name,80);
        checkText(step.how,800);
        if (lang !== 'en') {
          assert.notEqual(step.name, base[index].steps[i].name);
          assert.notEqual(step.how, base[index].steps[i].how);
        }
        assert.ok(['work','rise','bake'].includes(step.kind));
        assert.ok(Number.isInteger(step.min) && step.min > 0 && step.min <= 2880);
      }
    }
  }
});

test('Rescaling preserves flour blends and leaves fat, eggs and toppings out of hydration', () => {
  for (const r of breads()) {
    const flour = amount(r, 'flour');
    const small = scaled(r,280);
    const wetter = scaled(r,280,85);
    close(amount(small,'flour'),280);
    close(amount(wetter,'flour'),280);
    close(liquid(small),liquid(r));
    close(amount(wetter,'water'),238);
    for (const [index,i] of r.ingredients.entries()) {
      close(small.ingredients[index].g, i.g*280/flour);
      if (i.kind !== 'water') close(wetter.ingredients[index].g,small.ingredients[index].g);
    }
    close(amount(r,'flour'),flour);
    close(total(small),total(r));
  }
  const [rosemary,milk] = breads();
  close(amount(scaled(rosemary,280)),542.5);
  close(amount(scaled(rosemary,280),'water'),224);
  close(amount(milk,'water'),215);
});

test('A Sunday morning focaccia crosses midnight and shifts only on a manual decision', () => {
  const target = Date.UTC(2027,0,10,9);
  const start = Date.UTC(2027,0,9,19,40);
  const plan = newPlan(breads()[0],target);
  const times = schedule(plan,start);
  assert.equal(times[0],start);
  assert.equal(times[2],Date.UTC(2027,0,9,20,30));
  assert.equal(times[3],Date.UTC(2027,0,10,6,30));
  assert.equal(times.at(-1),target);
  let b = transition(plan,'start',start);
  b = transition(b,'next',times[1]);
  b = transition(b,'next',times[2]);
  b = JSON.parse(JSON.stringify(b));
  const late = times[3]+15*minute;
  assert.equal(schedule(b,late).at(-1),target);
  assert.equal(b.index,2);
  b = transition(b,'next',late);
  assert.equal(schedule(b,late).at(-1),target+15*minute);
  assert.equal(b.actual[2].ms,615*minute);
  b = transition(b,'pause',late+5*minute);
  b = transition(JSON.parse(JSON.stringify(b)),'resume',late+8*minute);
  assert.equal(schedule(b,late+8*minute).at(-1),target+18*minute);
});
