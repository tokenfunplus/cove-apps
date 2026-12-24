import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const dir = new URL('../apps/cove/setbook/versions/0.5.0/package/', import.meta.url);
const load = (ctx, name) => runInContext(readFileSync(new URL(name, dir), 'utf8'), ctx, { filename: name });
const set = (reps, kg) => ({ done: true, kind: 'work', reps, kg, rpe: 7 });
const fixture = () => ({
  id: 'private-session',
  name: 'Chest & core',
  day: '2026-12-01',
  note: 'private-journal',
  started: 5000,
  ended: 1205000,
  planId: 'private-plan',
  items: [
    {
      exerciseId: 'bench',
      note: 'private-note',
      sets: [
        { ...set(3, 10), kind: 'warm' },
        set(8, 50),
        set(8, 50),
        { ...set(7, 40), kind: 'drop' },
        { ...set(1, 90), done: false },
      ],
    },
    { exerciseId: 'pullup', sets: [set(10, null)] },
    { exerciseId: 'assisted-pullup', sets: [set(10, 15)] },
    { exerciseId: 'plank', sets: [{ done: true, seconds: 45 }] },
    { exerciseId: 'cycling', sets: [{ done: true, seconds: 600, km: 2.4 }] },
  ],
});
function mount(sessions = [fixture()]) {
  const actions = {},
    pref = { id: 'settings' };
  const cove = {
    actions: {
      register: (name, cb) => {
        actions[name] = cb;
      },
    },
  };
  const document = {
    addEventListener() {},
    getElementById() {
      return null;
    },
  };
  const ctx = createContext({
    cove,
    window: { cove },
    document,
    navigator: { language: 'en' },
    crypto,
    TextEncoder,
  });
  load(ctx, 'core.js');
  const sb = runInContext('SB', ctx);
  Object.assign(sb, {
    records: (type) => (type === 'session' ? sessions : []),
    get: (type, id) =>
      type === 'pref' && id === 'settings' ? pref : sb.records(type).find((x) => x.id === id),
  });
  for (const file of ['exercises.js', 'workout.js', 'plans.js', 'sharing.js']) load(ctx, file);
  sb.initSharing();
  return { sb, pref, ctx, review: actions['workouts.review'] };
}
async function card(snapshot) {
  const element = () => ({
    append(...children) {
      this.children = children;
    },
    replaceChildren(...children) {
      this.children = children;
    },
  });
  const dom = {},
    io = {};
  const document = {
    documentElement: {},
    querySelector: (q) => (dom[q] ??= element()),
    createElement: element,
  };
  const cove = {
    ready: Promise.resolve(),
    ui: {
      getContext: () => ({ snapshot }),
      openPanelWithDraft: async (text) => {
        io.draft = text;
      },
    },
    supports: (name) => name === 'ui.openPanelWithDraft',
  };
  load(
    createContext({ document, window: { cove }, cove, TextEncoder, navigator: { language: 'en' } }),
    'inline.js',
  );
  await new Promise((resolve) => setImmediate(resolve));
  return { dom, io };
}

test('Setbook does not return private records before explicit opt-in or after revocation', async () => {
  const { pref, review } = mount();
  assert.equal((await review()).items, undefined);
  pref.share = true;
  const selected = await review();
  assert.equal(selected.items.length, 1);
  assert.doesNotMatch(JSON.stringify(selected), /private-|rpe|note|meal|photo/);
  const s = JSON.parse(selected.items[0].content);
  assert.equal(s.minutes, 20);
  assert.equal(s.workSets, 7);
  assert.equal(s.volumeKg, 1080);
  assert.equal(s.items[0].sets.length, 3);
  assert.equal(s.items[0].sets[2].drop, true);
  pref.share = false;
  assert.equal((await review()).items, undefined);
});

test('frozen cards transfer varying loads, bodyweight, assistance and timed sets for plan review', async () => {
  const session = fixture();
  const { pref, review, sb } = mount([session]);
  pref.share = true;
  const selected = await review();
  session.name = 'Subsequent edit';
  const { dom, io } = await card(selected);
  assert.equal(dom.h1.textContent, 'Chest & core');
  assert.equal(io.draft, undefined);
  dom['#unit'].onclick();
  assert.equal(dom['#unit'].textContent, 'lb');
  await dom['#open'].onclick();
  const result = sb.parsePlan(io.draft);
  assert.equal(result.issues.length, 0);
  const rows = result.plan.days[0].items;
  assert.equal(rows.length, 6);
  assert.equal(rows[0].sets, 2);
  assert.equal(rows[0].kg, 50);
  assert.equal(rows[1].kg, 40);
  assert.equal(rows[1].kind, 'drop');
  assert.equal(rows[2].kg, null);
  assert.equal(rows[3].kg, 15);
  assert.equal(rows[4].seconds, 45);
  assert.equal(rows[5].km, 2.4);
  assert.equal(rows[5].seconds, 600);
});

test('cards reject malformed records and keep the review budget bounded', async () => {
  const { pref, review } = mount(Array.from({ length: 100 }, fixture));
  pref.share = true;
  const selected = await review();
  assert.ok(selected.items.length <= 12);
  assert.ok(Buffer.byteLength(JSON.stringify(selected)) < 60000);
  const { dom } = await card({ items: [{ content: '{}' }] });
  assert.equal(dom['#entry'].hidden, true);
  assert.match(dom['#message'].textContent, /unavailable/);
});

test('training CSV reimports all modes, keeping zero load, drop sets and quoted session names', async () => {
  const session = fixture();
  session.name = 'Saturday, "Lifts"';
  const { sb, ctx } = mount([session]);
  const actions = {};
  let csv;
  ctx.cove.ready = new Promise(() => {});
  ctx.cove.files = {
    save: async (file) => {
      csv = file.text;
    },
  };
  sb.on = (name, fn) => (actions[name] = fn);
  load(ctx, 'app.js');
  session.items[2].sets[0].kg = 0;
  for (const item of session.items) {
    for (const v of item.sets) {
      v.reps ??= 0;
      v.seconds ??= 0;
      v.km ??= 0;
    }
  }
  const modes = ['weight', 'body', 'assisted', 'time', 'distance'];
  for (const lang of ['en', 'zh-CN']) {
    ctx.navigator.language = lang;
    await actions.export();
    assert.match(csv, /"Saturday, ""Lifts"""/);
    assert.match(csv, /"work","0","10","",""/);
    assert.match(csv, /"work","","","600","2.4"/);
    assert.doesNotMatch(csv, /private-/);
    const { plan, issues } = sb.parsePlan(csv);
    assert.deepEqual(Array.from(issues), []);
    assert.equal(plan.days.length, 1);
    const rows = Array.from(plan.days[0].items);
    assert.deepEqual([...new Set(rows.map((i) => sb.exercise(i.exerciseId).mode))], modes);
    assert.equal(rows[0].sets, 2);
    assert.equal(rows[1].kind, 'drop');
    assert.equal(rows[3].kg, 0);
    assert.equal(rows[4].seconds, 45);
    assert.equal(rows[5].km, 2.4);
  }
});
