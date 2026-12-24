import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
const path = new URL('../../versions/0.5.0/package/', import.meta.url);
function setup() {
  const rows = [],
    handlers = new Map(),
    context = createContext({
      window: {},
      document: { getElementById() {}, addEventListener() {} },
      crypto,
      structuredClone,
      navigator: { language: 'en-US' },
    });
  const load = (name) => runInContext(readFileSync(new URL(name + '.js', path), 'utf8'), context);
  load('core');
  const sb = runInContext('SB', context);
  Object.assign(sb, {
    get() {},
    records: (key) => (key === 'session' ? rows : []),
    on: (k, fn) => handlers.set(k, fn),
    today: () => '2026-03-01',
  });
  ['exercises', 'plans', 'progress', 'workout', 'motion', 'reports', 'coach'].forEach(load);
  return { sb, rows, handlers };
}
const day = (sb, id = 'bench') => ({
  index: 0,
  started: 1,
  day: sb.today(),
  items: [sb.fromItem({ exerciseId: id, sets: 3, reps: 8, maxReps: 10, kg: 55, rest: 90 })],
});
const session = (sb, id, date, kg) => {
  const s = day(sb);
  s.id = id;
  s.day = date;
  s.ended = 120001;
  s.prescribed = [{ exerciseId: 'bench', sets: 4 }];
  for (const v of s.items[0].sets) {
    v.done = true;
    v.kg = kg;
  }
  return s;
};
test('bilingual voice units, decimal plates, multiple exercises and explicit rests', () => {
  const { sb } = setup();
  const [press, plank] = sb.parseQuickLog(
    '\u5367\u63a8\u516d\u5341\u70b9\u4e94\u516c\u65a4\u516b\u6b21\uff0c\u4f11\u606f\u4e5d\u5341\u79d2\nPlank 2 sets 30 seconds',
  );
  assert.deepEqual([press.exerciseId, press.kg, press.reps, press.rest], ['bench', 60.5, 8, 90]);
  assert.deepEqual([plank.exerciseId, plank.sets, plank.seconds], ['plank', 2, 30]);
  assert.equal(sb.parseQuickLog('Bench press 132 lb 8 reps')[0].kg, 59.87419);
  assert.equal(sb.parseQuickLog('Bench press sixty kg eight reps rest ninety seconds')[0].rest, 90);
  assert.equal(sb.parseQuickLog('60kg 3x8', 'bench')[0].sets, 3);
});
test('ambiguous input is not partially consumed', () => {
  const { sb } = setup();
  for (const text of [
    'Bench press 60 8',
    'Bench press -8 kg 4 reps',
    'Bench press 40kg 3 sets 5 reps or 8 reps',
    'Bench press 60 kg 8 reps\njunk',
    'Plank 8 reps',
    'Bench press 60 kg 100 sets 8 reps',
    'Push up 5kg 10 reps',
    'Bench press 61,5kg 8 reps',
  ]) {
    assert.throws(() => sb.parseQuickLog(text), text);
  }
});
test('review keeps completed sets intact and never mutates the current draft', () => {
  const { sb } = setup(),
    base = day(sb);
  base.items[0].sets[0].done = true;
  const preview = sb.quickDraft(base, sb.parseQuickLog('60kg 8 reps rest 75s', 'bench'));
  assert.equal(sb.summary(base).done, 1);
  assert.equal(sb.summary(preview).done, 2);
  assert.equal(preview.items[0].sets[0].kg, 55);
  assert.equal(preview.items[0].sets[1].kg, 60);
  assert.equal(preview.items[0].rest, 90);
  assert.equal(preview.interval, 75);
  const single = sb.quickDraft(undefined, sb.parseQuickLog('Bench press 45 kg 12 reps rest 2 minutes'));
  assert.equal(single.interval, 120);
  assert.ok(single.until > Date.now());
});
test('replacement keeps compatible targets, not the load or the personal note', () => {
  const { sb } = setup(),
    base = day(sb);
  const old = base.items[0];
  old.note = 'personal';
  const next = sb.replacement(base, old, 'db-bench');
  assert.deepEqual(
    [next.target, next.maxReps, next.sets.length, next.rest, next.note, next.sets[0].kg],
    [8, 10, 3, 90, '', null],
  );
  old.sets[0].done = true;
  assert.throws(() => sb.replacement(base, old, 'db-bench'));
});
test('adaptation respects the time limit, equipment and grouped or completed exercises', () => {
  const { sb } = setup(),
    base = day(sb);
  const { draft } = sb.tuned(base, 2, 'dumbbell');
  assert.equal(draft.items[0].sets.length, 1);
  assert.equal(sb.exercise(draft.items[0].exerciseId).equipment, 'dumbbell');
  assert.equal(base.items[0].sets.length, 3);
  assert.equal(sb.exercise(sb.tuned(base, 10, 'body').draft.items[0].exerciseId).equipment, 'body');
  base.items[0].group = 'a';
  assert.throws(() => sb.tuned(base, 3, ''));
  base.items[0].group = '';
  base.items[0].sets[0].done = true;
  assert.throws(() => sb.tuned(base, 3, ''));
});
test('plan comparison caps matched sets per exercise and omits legacy sessions', () => {
  const { sb } = setup(),
    s = session(sb, 'a', sb.today(), 50);
  s.items[0].sets[1].kind = 'warm';
  s.items.push({ ...s.items[0], exerciseId: 'db-bench' });
  assert.equal(sb.compliance([s, { ...s, prescribed: undefined }]).percent, 50);
  assert.equal(sb.compliance([{ ...s, prescribed: undefined }]).percent, null);
  s.prescribed[0].sets = 1;
  assert.equal(sb.compliance([s]).percent, 100);
});
test('posters compare against past periods and exclude later results', () => {
  const { sb, rows } = setup();
  rows.push(
    session(sb, 'b', '2026-02-28', 60),
    session(sb, 'a', '2026-01-01', 55),
    session(sb, 'c', '2026-03-01', 70),
  );
  const feb = sb.posterPeriod('2026-02');
  assert.equal(feb.points.length, 28);
  assert.equal(feb.prs.length, 1);
  assert.equal(feb.points[27], 3);
  assert.equal(sb.posterPeriod('2024-02').points.length, 29);
  assert.equal(sb.posterPeriod('2026').points.length, 12);
  assert.equal(sb.posterPeriod('2026-01').prs.length, 0);
});
test('history uses local observations only and omits private journal text', () => {
  const { sb, rows } = setup();
  rows.push({ ...session(sb, 'a', '2026-01-01', 55), note: 'PRIVATE' }, session(sb, 'b', '2026-03-01', 65));
  const history = sb.coachHistory('How did my bench press change over 90 days?');
  assert.match(history.lines.join(' '), /55 kg/);
  assert.match(history.lines.join(' '), /65 kg/);
  assert.doesNotMatch(JSON.stringify(history), /PRIVATE/);
});
test('all demo references and action names resolve', () => {
  const { sb, handlers } = setup();
  assert.equal(sb.motion.size, 56);
  for (const id of sb.motion.keys()) assert.ok(sb.exercise(id), id);
  for (const name of [
    'coach-log',
    'coach-mic',
    'coach-apply',
    'coach-explain',
    'report-save',
    'report-timeline',
    'demo-related',
  ])
    assert.ok(handlers.has(name));
});
