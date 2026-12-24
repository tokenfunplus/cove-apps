import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const base = new URL('../apps/cove/setbook/versions/0.2.2/package/', import.meta.url);
function fixture({ language = 'en', rows = {}, cove = {} } = {}) {
  const handlers = new Map(),
    events = new Map(),
    controls = new Map([['modal', { addEventListener: (type, fn) => events.set(type, fn) }]]),
    view = {};
  const document = {
    addEventListener() {},
    getElementById: (id) => controls.get(id),
    querySelector: (key) => controls.get(key),
    querySelectorAll: (key) => controls.get(key) || [],
  };
  const ctx = createContext({
    document,
    navigator: { language },
    crypto,
    structuredClone,
    window: { cove },
    cove,
  });
  const load = (file) => runInContext(readFileSync(new URL(file, base), 'utf8'), ctx, { filename: file });
  load('core.js');
  const SB = runInContext('SB', ctx);
  Object.assign(SB, {
    records: (kind) => rows[kind] || [],
    get: (kind, id) => rows[kind]?.find((entry) => entry.id === id),
    on: (name, fn) => handlers.set(name, fn),
    async batch(updates) {
      for (const { type, id, value } of updates) {
        rows[type] = (rows[type] || []).filter((entry) => entry.id !== id);
        if (value) rows[type].push(structuredClone(value));
      }
    },
    save: (type, value) => SB.batch([{ type, id: value.id, value }]),
    remove: (type, id) => SB.batch([{ type, id, value: null }]),
    modal: (title, html) => Object.assign(view, { title, html }),
    toast() {},
    close() {},
    render() {},
    confirm: async () => true,
  });
  ['exercises.js', 'plans.js'].forEach(load);
  const click = (name, key, attrs) => handlers.get('pl-' + name)({ dataset: { key }, ...attrs });
  return { SB, rows, controls, view, click, events, load, document };
}
const plain = (value) => JSON.parse(JSON.stringify(value));
test('Setbook provides 200 distinct, bilingual exercises with valid equipment, modes and muscle references', () => {
  const { SB } = fixture();
  const all = SB.exercises();
  assert.equal(all.length, 200);
  for (const field of ['id', 'name', 'zh']) assert.equal(new Set(all.map((e) => e[field])).size, all.length);
  for (const e of all) {
    assert.equal(SB.exercise(e.id), e);
    assert.ok(e.cue && e.cueZh);
    assert.ok(SB.equipment[e.equipment] && SB.modes[e.mode]);
    assert.ok(SB.muscles[e.muscle]);
    assert.ok(e.secondary.every((k) => k !== e.muscle && SB.muscles[k]));
  }
});
test('Setbook templates localize independently, reference real movements and open a clean preview', () => {
  const { SB, view, click } = fixture();
  const plans = SB.templates();
  assert.equal(plans.length, 8);
  assert.equal(new Set(plans.map((p) => p.id)).size, plans.length);
  for (const p of plans) {
    assert.ok(p.days.some((d) => d.items.length > 0));
    if (p.mode === 'weekly') assert.equal(new Set(p.days.map((d) => d.weekday)).size, p.days.length);
    click('preview', p.id);
    assert.equal(view.title, p.name);
    assert.doesNotMatch(view.html, /NaN|undefined|Unknown exercise/);
    for (const day of p.days)
      for (const item of day.items) {
        const ex = SB.exercise(item.exerciseId);
        assert.ok(ex);
        assert.ok(item.sets > 0 && (item.reps > 0 || item.seconds > 0));
        if (ex.mode === 'distance') assert.ok(item.km > 0);
      }
  }
  plans[0].days[0].items.splice(0);
  assert.ok(SB.templates()[0].days[0].items.length > 0);
  const { SB: zh } = fixture({ language: 'zh-CN' });
  assert.equal(zh.exName('bench'), '\u6760\u94c3\u5367\u63a8');
  assert.notEqual(zh.templates()[0].name, plans[0].name);
});
test('Setbook keeps the poster in English when the app or a saved workout uses Chinese', () => {
  const cove = { ready: new Promise(() => {}), ui: { getContext: () => ({}) } };
  const { SB, rows, controls, load, document } = fixture({ language: 'zh-CN', cove });
  document.documentElement = { dataset: { coveTheme: 'light' } };
  document.body = { classList: { toggle() {} } };
  for (const id of ['topbar', 'tabs', 'page', 'resume', 'status']) controls.set(id, {});
  let draft;
  Object.assign(SB, {
    live: () => draft,
    previous: () => [],
    muscleThumb: () => '',
    summary: () => ({ total: 1 }),
    macroSummary: () => ({}),
    lastWeight() {},
    tick() {},
    isStale: () => false,
  });
  load('app.js');
  const poster = () => {
    SB.render();
    const html = controls.get('page').innerHTML;
    const hero = html.match(/<section class="hero"[^>]*>[\s\S]*?<\/section>/)[0];
    assert.match(hero, /lang="en" translate="no"/);
    assert.doesNotMatch(hero, /\p{Script=Han}/u);
    return hero.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  };
  assert.match(poster(), /Starter workout Full body A 5 exercises 13 sets Start/);
  assert.match(controls.get('tabs').innerHTML, /\u4eca\u5929/);
  const plan = SB.templates()[0];
  rows.plan = [plan];
  rows.pref = [{ id: 'active', planId: plan.id, index: 1 }];
  assert.match(poster(), /Dumbbell foundations Rest day No session today Next day/);
  draft = { name: plan.days[0].name, items: [plan.days[0].items[0]] };
  rows.pref.push({ id: 'settings', lang: 'en' });
  assert.match(poster(), /In progress Full body A 1 exercise 1 set Resume/);
  assert.equal(draft.name, '\u5168\u8eab A');
  draft.name = '\u81ea\u5b9a\u4e49';
  assert.match(poster(), /In progress My workout/);
  draft.name = 'Heavy Friday';
  assert.match(poster(), /In progress Heavy Friday/);
});
test('Setbook activates template copies, preserves independent days and leaves past sessions intact on deletion', async () => {
  const { SB, rows, click } = fixture({ rows: { session: [{ id: 'past' }] } });
  await click('activate', 'starter-home');
  const first = SB.get('pref', 'active').planId;
  assert.notEqual(first, 'starter-home');
  await click('activate', 'starter-home');
  const next = SB.get('pref', 'active').planId;
  assert.equal(rows.plan.length, 2);
  assert.notEqual(first, next);
  assert.notEqual(rows.plan[0].days[0].id, rows.plan[1].days[0].id);
  await click('delete', first);
  assert.equal(SB.get('pref', 'active').planId, next);
  await click('delete', next);
  assert.equal(SB.get('pref', 'active'), undefined);
  assert.equal(rows.plan.length, 0);
  assert.equal(rows.session[0].id, 'past');
});
test('Setbook parses English, Chinese, explicit weekday headings, weights, rep ranges and rests', () => {
  const { SB } = fixture();
  const text = [
    'Monday: Bench press 3 sets of 8-10 reps @ 40kg, rest 90s',
    '45° leg press 4x8 160lb',
    '\u5468\u4e94\uff1a\u5367\u63a8 60kg \u00d7 8\u6b21 \u00d7 3\u7ec4',
    '\u5e73\u677f\u652f\u6491 2\u00d730\u79d2',
    'Unrecognized movement 2x10',
    'Squat 8x0',
    'Deadlift 3x10-5',
  ].join('\n');
  const parsed = SB.parsePlan(text);
  assert.equal(parsed.total, 4);
  assert.equal(parsed.issues.length, 3);
  assert.equal(parsed.plan.mode, 'weekly');
  assert.deepEqual(plain(parsed.plan.days.map((day) => day.weekday)), [1, 5]);
  const [a, b] = parsed.plan.days;
  assert.deepEqual(plain(a.items[0]), {
    exerciseId: 'bench',
    sets: 3,
    reps: 8,
    maxReps: 10,
    kg: 40,
    rest: 90,
  });
  assert.equal(a.items[1].kg, 72.57478);
  assert.deepEqual(plain(b.items[0]), { exerciseId: 'bench', sets: 3, reps: 8, kg: 60, rest: 90 });
  assert.equal(b.items[1].seconds, 30);
});
test('Setbook accepts TSV handoffs and markdown tables without discarding blank columns', () => {
  const { SB } = fixture();
  const result = SB.parsePlan(
    [
      'Exercise\tSets\tReps\tKg\tSeconds\tKm\tRest',
      'Bench press\t3\t8\t40\t\t\t90',
      'Plank\t2\t\t\t30\t\t45',
      'Walking\t1\t\t\t600\t2\t0',
    ].join('\n'),
  );
  assert.equal(result.total, 3);
  const [bench, plank, walk] = result.plan.days[0].items;
  assert.equal(bench.kg, 40);
  assert.equal(plank.seconds, 30);
  assert.equal(walk.km, 2);
  assert.equal(walk.seconds, 600);
  assert.equal(walk.rest, 0);
  const markdown = SB.parsePlan('| Exercise | Sets | Reps |\n|---|---|---|\n| Deadlift | 3 | 5 |');
  assert.equal(markdown.total, 1);
  assert.equal(markdown.plan.days[0].items[0].exerciseId, 'deadlift');
});
test('Setbook generates equipment-constrained offline routines for 1–7 days and respects core focus', () => {
  const { SB } = fixture();
  for (const place of ['gym', 'db', 'home'])
    for (const goal of ['general', 'strength', 'volume']) {
      for (let days = 1; days <= 7; days++) {
        const plan = SB.generatePlan({ days, place, goal, focus: 'core', minutes: 35 });
        assert.equal(new Set(plan.days.map((d) => d.weekday)).size, days);
        for (const day of plan.days) {
          assert.equal(day.items.length, 4);
          assert.equal(new Set(day.items.map((i) => i.exerciseId)).size, 4);
          assert.equal(SB.exercise(day.items[0].exerciseId).muscle, 'abs');
          for (const item of day.items) {
            const ex = SB.exercise(item.exerciseId);
            assert.ok(item.kg == null);
            if (place === 'home') assert.equal(ex.equipment, 'body');
            if (place === 'db') assert.ok(['body', 'dumbbell'].includes(ex.equipment));
          }
        }
      }
    }
});
test('Setbook keeps AI optional, blocks external fallback and validates local output before editing', async () => {
  let calls = 0,
    external = 0;
  const cove = {
    supports: (k) => ['ai.generateLocal', 'ai.cancel'].includes(k),
    ai: {
      generate() {
        external++;
      },
      async generateLocal(prompt) {
        calls++;
        assert.match(prompt, /Focus: Upper body/);
        assert.doesNotMatch(prompt, /secret note/);
        return 'Day 1\nbench 2x8 80kg';
      },
    },
  };
  const { SB, click, view, controls, rows } = fixture({
    cove,
    rows: { exerciseMeta: [{ id: 'bench', note: 'secret note' }] },
  });
  SB.aiPlan();
  assert.match(view.html, /data-action="pl-generate"/);
  for (const [name, value] of Object.entries({
    goal: 'strength',
    focus: 'upper',
    place: 'gym',
    minutes: '35',
    days: '1',
    extra: '',
  }))
    controls.set('pl-' + name, { value });
  controls.set('modal', { open: true });
  controls.set('pl-ai-status', {});
  controls.set('[data-action="pl-cancel-ai"]', {});
  await click('generate', '', { isConnected: true });
  assert.equal(calls, 1);
  assert.equal(external, 0);
  assert.match(controls.get('pl-ai-status').textContent, /outside the outline/);
  assert.equal(rows.plan, undefined);
  cove.supports = (k) => k === 'ai.generate';
  SB.aiPlan();
  assert.doesNotMatch(view.html, /data-action="pl-generate"/);
});
test('Setbook escapes custom labels and stores favorites separately from exercise metadata', async () => {
  const ex = { id: 'custom', name: '<em>test</em>', muscle: 'other', equipment: 'other', mode: 'body' };
  const { SB, click, view } = fixture({
    rows: { exercise: [ex], exerciseMeta: [{ id: ex.id, note: '</textarea><script>' }] },
  });
  SB.showExercise(ex.id);
  assert.match(view.html, /&lt;\/textarea&gt;&lt;script&gt;/);
  assert.doesNotMatch(view.html, /<script>/);
  await click('favorite', ex.id);
  assert.equal(SB.get('exerciseMeta', ex.id).favorite, true);
  assert.equal(SB.get('exerciseMeta', ex.id).note, '</textarea><script>');
  assert.equal(SB.exercises().length, 201);
});

test('Setbook local day suggestions require confirmation, keep adjacent days and preserve the active cycle position', async () => {
  const cove = {
    supports: (k) => ['ai.generateLocal', 'ai.cancel'].includes(k),
    ai: {
      async generateLocal() {
        return 'Day 1\nbench 2x8\nrow 3x10\npulldown 2x10';
      },
    },
  };
  const { SB, click, view, controls, rows } = fixture({ cove });
  await click('activate', 'starter-full');
  const active = SB.get('pref', 'active');
  active.index = 1;
  active.completed = '2026-12-22';
  const stored = rows.plan[0];
  const original = plain(stored);
  for (const id of ['modalBody', 'pl-name', 'pl-day-name', 'pl-mode', 'pl-activate']) controls.set(id, {});
  controls.set('.pl-day-list', { children: [{ offsetLeft: 0, offsetWidth: 100 }], clientWidth: 400 });
  for (const [name, value] of Object.entries({
    goal: 'strength',
    focus: 'upper',
    place: 'gym',
    minutes: '35',
    extra: '',
  }))
    controls.set('pl-' + name, { value });
  controls.set('modal', { open: true });
  controls.set('pl-ai-status', {});
  controls.set('[data-action="pl-cancel-ai"]', {});
  SB.editPlan(stored);
  click('adjust');
  await click('generate', '', { isConnected: true });
  assert.match(view.html, /Replace exercises/);
  assert.deepEqual(plain(stored), original);
  click('replace-day');
  assert.deepEqual(plain(stored), original);
  await click('save');
  const updated = SB.get('plan', stored.id);
  assert.deepEqual(
    updated.days[0].items.map((item) => item.exerciseId),
    ['bench', 'row', 'pulldown'],
  );
  assert.deepEqual(plain(updated.days.slice(1)), original.days.slice(1));
  assert.deepEqual(plain(SB.get('pref', 'active')), plain(active));
});

test('Setbook keeps cycle days separate after rest and recognizes explicit units in tables', () => {
  const { SB } = fixture();
  const source = 'Bench press 3x8\nRest\nSquat 3x10\nRest\nBench press 2x6';
  const cycle = SB.parsePlan(source);
  assert.deepEqual(plain(cycle.plan.days.map((d) => d.items.map((i) => i.exerciseId))), [
    ['bench'],
    [],
    ['squat'],
    [],
    ['bench'],
  ]);
  const table = SB.parsePlan(
    'Day\tExercise\tSets\tReps\tLoad (lb)\tRest (min)\nMonday\tBench press\t3\t8\t125\t2\n\tSquat\t4\t6\t0\t1.5',
  );
  assert.equal(table.issues.length, 0);
  assert.equal(table.plan.days.length, 1);
  const [a, b] = table.plan.days[0].items;
  assert.equal(a.kg, 56.69905);
  assert.equal(a.rest, 120);
  assert.equal(b.kg, 0);
  assert.equal(b.rest, 90);
  const zh = SB.parsePlan(
    '\u52a8\u4f5c,\u7ec4\u6570,\u6b21\u6570,\u91cd\u91cf(\u516c\u65a4),\u4f11\u606f(\u5206\u949f)\n\u5367\u63a8,3,8,80,2',
  );
  assert.equal(zh.plan.days[0].items[0].kg, 80);
  assert.equal(zh.plan.days[0].items[0].rest, 120);
});

test('Setbook reports rows missing targets or containing unsupported units instead of changing the prescription', () => {
  const { SB } = fixture();
  for (const source of [
    'Bench press 3 sets',
    'Plank 3 sets',
    'Bench press 3x',
    'Bench press 3x8 60',
    'Exercise,Sets,Reps,Weight (lb)\nBench press,3,,125',
    'Exercise,Sets,Seconds,Km\nWalking,3,,2',
    'Exercise,Sets,Reps,Weight (stone)\nBench press,3,8,12',
    'Exercise,Sets,Reps,Rest (hrs)\nBench press,3,8,2',
    'Exercise,Sets,Reps,Weight,Unit\nBench press,3,8,100,oz',
    'Exercise,Sets,Reps,Seconds,km\nBench press,3,8,0,0',
    'Exercise,Sets,Reps\n"Bench press,3,8',
  ]) {
    const result = SB.parsePlan(source);
    assert.equal(result.total, 0, source);
    assert.equal(result.issues.length, 1, source);
  }
});

test('Setbook reads legacy CSV zero placeholders by movement, keeps real zero loads, quotes and ordered drops', () => {
  const { SB } = fixture();
  const result = SB.parsePlan(
    [
      '"Day","Session","Exercise","Type","kg","Reps","Seconds","km","RPE"',
      '"2026-12-12","A, ""push""","Barbell bench press","warm","10","12","0","0","5"',
      '"2026-12-12","A, ""push""","Barbell bench press","work","65","8","0","0","7"',
      '"2026-12-12","A, ""push""","Barbell bench press","work","65","8","0","0","8"',
      '"2026-12-12","A, ""push""","Barbell bench press","work","72","5","0","0","9"',
      '"2026-12-12","A, ""push""","Barbell bench press","drop","55","10","0","0","8"',
      '"2026-12-12","A, ""push""","Bench press","work","0","8","0","0","8"',
      '"2026-12-12","B","Plank","work","0","0","30","0",""',
      '"2026-12-12","B","Walking","work","","0","600","1.2",""',
      '"2026-12-13","B","Pushup","work","","8","0","0",""',
    ].join('\r\n'),
  );
  assert.deepEqual(plain(result.issues), []);
  assert.equal(result.warmups, 1);
  assert.equal(result.plan.days.length, 3);
  const [a, b] = result.plan.days;
  assert.match(a.name, /A, "push"/);
  assert.equal(a.items.length, 4);
  assert.equal(a.items[0].sets, 2);
  assert.equal(a.items[1].continuation, true);
  assert.equal(a.items[1].kg, 72);
  assert.equal(a.items[2].kind, 'drop');
  assert.equal(a.items[3].kg, 0);
  assert.equal(b.items[0].seconds, 30);
  assert.equal(b.items[0].kg, null);
  assert.equal(b.items[1].km, 1.2);
  assert.equal(b.items[1].seconds, 600);
});

test('Setbook preserves drop-set markers from inline TSV, through editing and preview', async () => {
  const { SB, click, controls, view } = fixture();
  const result = SB.parsePlan(
    'Exercise\tSets\tReps\tKg\tSeconds\tKm\tType\nBench press\t2\t8\t70\t\t\twork\nBench press\t1\t10\t55\t\t\tdrop',
  );
  assert.equal(result.issues.length, 0);
  const { plan } = result;
  assert.equal(plan.days[0].items[1].kind, 'drop');
  for (const key of ['modalBody', 'pl-name', 'pl-day-name', 'pl-mode', 'pl-activate']) controls.set(key, {});
  controls.set('.pl-day-list', { children: [{ offsetLeft: 0, offsetWidth: 100 }], clientWidth: 400 });
  const checkbox = { dataset: { plValue: 'kind' }, closest: () => ({ dataset: { plItem: '1' } }) };
  controls.set('[data-pl-value]', [checkbox]);
  SB.editPlan(plan);
  assert.match(view.html, /data-pl-value="kind" checked/);
  await click('save');
  click('preview', plan.id);
  assert.match(view.html, /Drop set/);
  click('edit', plan.id);
  checkbox.checked = false;
  checkbox.oninput();
  await click('save');
  click('preview', plan.id);
  assert.doesNotMatch(view.html, /Drop set/);
  assert.equal(SB.get('plan', plan.id).days[0].items[1].kg, 55);
});

test('Setbook returns from nested trends through the picker without resetting the plan or backfill ordering', () => {
  const sessions = [
    { day: '2026-12-05', started: 30, ended: 60, items: [{ exerciseId: 'bench' }] },
    { day: '2026-12-09', started: 10, ended: 20, items: [{ exerciseId: 'bench' }] },
    { day: '2026-12-09', started: 20, ended: 30, items: [{ exerciseId: 'squat' }] },
  ];
  const { SB, click, controls, view, events } = fixture({ rows: { session: sessions } });
  for (const key of [
    'pl-name',
    'pl-day-name',
    'pl-mode',
    'pl-activate',
    'pl-search',
    'pl-muscle',
    'pl-equipment',
    'pl-results',
  ])
    controls.set(key, {});
  controls.set('modalBody', { querySelector: (action) => view.html.includes(action.slice(1, -1)) });
  controls.set('.pl-day-list', { children: [{ offsetLeft: 0, offsetWidth: 100 }], clientWidth: 400 });
  SB.editPlan(SB.templates()[0]);
  controls.get('pl-name').oninput({ target: { value: 'Unfinished routine' } });
  click('add-item');
  click('scope', 'recent');
  const results = controls.get('pl-results').innerHTML;
  assert.ok(results.indexOf('data-key="squat"') < results.indexOf('data-key="bench"'));
  click('detail', 'bench');
  assert.match(view.html, /Last trained Dec 9/);
  controls.set('pl-note', { value: 'Unsaved tempo cue' });
  SB.trend = () => SB.modal('Trend', 'Trend');
  click('trend', 'bench');
  assert.equal(SB.isPlanTrend(), true);
  controls.set('pl-note', { value: '' });
  SB.modal('Trend', 'Switched metric');
  const dismiss = () => events.get('cancel')({ type: 'cancel', preventDefault() {}, stopPropagation() {} });
  dismiss();
  assert.match(view.html, /data-action="pl-choose"/);
  assert.equal(SB.isPlanTrend(), false);
  assert.equal(controls.get('pl-note').value, 'Unsaved tempo cue');
  dismiss();
  assert.match(view.html, /id="pl-search"/);
  dismiss();
  assert.match(view.html, /value="Unfinished routine"/);
});

test('Setbook rejects a duplicate-only local draft and arbitrary model-supplied rest periods', async () => {
  for (const response of [
    'Day 1\nbench 2x8\nbench 2x8\nbench 2x8',
    'Day 1\nbench 2x8 rest 3600s\nrow 2x8\npulldown 3x12',
  ]) {
    const cove = {
      supports: (key) => ['ai.generateLocal', 'ai.cancel'].includes(key),
      ai: { generateLocal: async () => response },
    };
    const { SB, controls, rows, click } = fixture({ cove });
    SB.aiPlan();
    for (const [key, value] of Object.entries({
      goal: 'strength',
      place: 'gym',
      days: '1',
      minutes: '20',
      focus: 'upper',
      extra: '',
    }))
      controls.set('pl-' + key, { value });
    controls.set('modal', { open: true });
    controls.set('pl-ai-status', {});
    controls.set('[data-action="pl-cancel-ai"]', {});
    await click('generate', '', { isConnected: true });
    assert.match(controls.get('pl-ai-status').textContent, /outside the outline/);
    assert.equal(rows.plan, undefined);
  }
});

test('Setbook budgets AI drafts per day, counting work and rest except after the last set', async () => {
  const movements = ['bench', 'row', 'pulldown', 'curl', 'lateral', 'face-pull'];
  for (const [minutes, counts, limit, accepted] of [
    [20, [3, 3, 3], 10, true],
    [20, [3, 3, 2, 2], 10, true],
    [20, [3, 3, 3, 2], 10, false],
    [20, [3, 3, 3, 3, 3, 3], 10, false],
    [35, [3, 3, 3, 3, 3, 3], 18, true],
  ]) {
    let prompt;
    const cove = {
      supports: (key) => ['ai.generateLocal', 'ai.cancel'].includes(key),
      ai: {
        generateLocal: async (text) => {
          prompt = text;
          return ['Day 1', ...counts.map((sets, i) => movements[i] + ' ' + sets + 'x8')].join('\n');
        },
      },
    };
    const { SB, controls, click, view } = fixture({ cove });
    SB.aiPlan();
    for (const [key, value] of Object.entries({
      goal: 'strength',
      place: 'gym',
      days: '1',
      minutes,
      focus: 'upper',
      extra: '',
    }))
      controls.set('pl-' + key, { value });
    for (const key of ['modalBody', 'pl-name', 'pl-day-name', 'pl-mode', 'pl-weekday', 'pl-activate'])
      controls.set(key, {});
    controls.set('.pl-day-list', { children: [{ offsetLeft: 0, offsetWidth: 100 }], clientWidth: 400 });
    controls.set('modal', { open: true });
    controls.set('pl-ai-status', {});
    controls.set('[data-action="pl-cancel-ai"]', {});
    await click('generate', '', { isConnected: true });
    assert.ok(prompt.includes('at most ' + limit + ' total sets per day'));
    if (accepted) assert.match(view.html, /class="pl-editor"/);
    else assert.match(controls.get('pl-ai-status').textContent, /outside the outline/);
  }
});

test('Setbook interprets mm:ss and h:mm:ss in durations and rests without changing the rep count', () => {
  const { SB } = fixture();
  const result = SB.parsePlan('Bench press 3x8 rest 1:30\nPlank 3x1:30\nWalking 1:02:05 5km');
  assert.deepEqual(plain(result.issues), []);
  const [bench, plank, walk] = result.plan.days[0].items;
  assert.equal(bench.rest, 90);
  assert.equal(bench.reps, 8);
  assert.equal(plank.seconds, 90);
  assert.equal(walk.seconds, 3725);
  const table = SB.parsePlan('Exercise,Sets,Time,Km,Rest\nRunning,1,25:00,5,0:45');
  assert.deepEqual(plain(table.issues), []);
  const run = table.plan.days[0].items[0];
  assert.equal(run.seconds, 1500);
  assert.equal(run.rest, 45);
  assert.equal(run.km, 5);
});

test('Setbook reports ambiguous punctuation, invalid signs, malformed clocks and missing timed targets', () => {
  const { SB } = fixture();
  for (const source of [
    'Bench press 3x8, 10',
    'Bench press 3x8@10',
    'Bench press 3x8:10',
    'Bench press 3x8 rest 1:60',
    'Bench press 3x8 -10kg',
    'Bench press -10kg 3x8',
    'Bench press -3x8',
    'Bench press 3x8 reps 10',
    'Plank 3x1:5',
    'Plank 2x0:99',
    'Plank 3 reps',
    'Plank 3x8 reps',
    'Exercise,Sets,Reps,Seconds,Km\nWalking,3,8,,2',
    'Exercise,Sets,Reps\nPlank,3,8',
    'Exercise,Sets,Reps,Weight (kg)\nBench press,3,8,-25',
  ]) {
    const result = SB.parsePlan(source);
    assert.equal(result.total, 0, source);
    assert.equal(result.issues.length, 1, source);
  }
});

test('Setbook locks the builder during local generation and discards replies after leaving or choosing templates', async () => {
  for (const action of ['return-editor', 'offline', 'cancel-ai']) {
    const replies = [];
    let cancellations = 0;
    const cove = {
      supports: (key) => ['ai.generateLocal', 'ai.cancel'].includes(key),
      ai: {
        generateLocal: () => new Promise((resolve) => replies.push(resolve)),
        cancel: async () => cancellations++,
      },
    };
    const { SB, controls, view, click } = fixture({ cove });
    for (const key of ['modalBody', 'pl-name', 'pl-day-name', 'pl-mode', 'pl-weekday', 'pl-activate'])
      controls.set(key, {});
    controls.set('.pl-day-list', { children: [{ offsetLeft: 0, offsetWidth: 100 }], clientWidth: 400 });
    if (action === 'return-editor') {
      SB.editPlan(SB.templates()[0]);
      click('adjust');
    } else {
      SB.aiPlan();
      controls.set('pl-days', { value: '1' });
    }
    const fields = { goal: 'strength', place: 'gym', minutes: '20', focus: 'upper', extra: 'Tempo' };
    for (const [id, value] of Object.entries(fields)) controls.set('pl-' + id, { value });
    controls.set('modal', { open: true });
    controls.set('pl-ai-status', {});
    controls.set('[data-action="pl-cancel-ai"]', {});
    const button = { isConnected: true };
    const pending = click('generate', '', button);
    for (const key of Object.keys(fields)) assert.equal(controls.get('pl-' + key).disabled, true);
    if (action !== 'return-editor') assert.equal(controls.get('pl-days').disabled, true);
    await click(action);
    assert.equal(cancellations, 1);
    for (const key of Object.keys(fields)) assert.equal(controls.get('pl-' + key).disabled, false);
    const kept = view.html;
    replies[0]('Day 1\nbench 2x8\nrow 2x8\npulldown 3x12');
    await pending;
    assert.equal(view.html, kept);
    if (action === 'return-editor') assert.match(view.html, /Dumbbell foundations/);
    if (action === 'offline') assert.match(view.html, /Gym · Strength/);
  }
});
