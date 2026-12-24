import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = (file) => readFileSync(
  new URL('../apps/personal/wobble-club/versions/1.1.0/package/' + file, import.meta.url), 'utf8',
);
function open(cove, localStorage) {
  const scope = { cove, localStorage, structuredClone };
  scope.window = scope;
  for (const file of ['post.js', 'records.js']) runInNewContext(source(file), scope, { filename: file });
  return scope;
}
function issue(time) {
  return {
    team: [{ name: 'Private runner', ink: [[1, 2, 3, 4]] }, { name: 'Another runner' }],
    end: { event: 'cake', cargo: 'cherry', saves: 2, time, difficulty: 1, solo: false },
  };
}

// Fill the 480 x 320 sketchpad with pen loops up to the editor's per-runner
// save limit. Validate the same strokes against the release's importer.
function denseDrawing(Artists, index) {
  const ink = [];
  for (let n = 0; n < 160; n++) {
    const line = [(n + index) % 6, 6];
    const x = 40 + (n % 10) * 44, y = 40 + Math.floor(n / 10) * 33;
    for (let i = 0; i <= 40; i++) {
      const angle = i * Math.PI / 20;
      line.push(Math.round(x + (18 + index) * Math.cos(angle)), Math.round(y + 17 * Math.sin(angle)));
    }
    if (JSON.stringify([...ink, line]).length > 22500) break;
    ink.push(line);
  }
  assert.ok(JSON.stringify(ink).length > 22000);
  const runner = { type: 'custom', name: 'Loops ' + index, leg: index ? 0.85 : 0.16, ink };
  assert.deepEqual(structuredClone(Artists.safe(runner)), runner);
  return runner;
}

function fullReplay() {
  const editor = { window: {} }, sim = {};
  runInNewContext(source('artists.js'), editor);
  runInNewContext(source('sim.js'), sim);
  const team = [0, 1].map(i => denseDrawing(editor.window.Artists, i));
  // Two widely separated runners keep different groups of plates on screen.
  const game = sim.Meet.create({ event: 'hotpot', team, solo: true, difficulty: 2, seed: 27 });
  const samples = [];
  for (let tick = 0; tick < 3600; tick++) {
    if (tick % 89 === 0) game.press(0);
    if (tick % 89 === 16) game.release(0);
    game.tick(1 / 60);
    game.drain();
    if (tick % 4) continue;
    samples.push(game.snapshot());
    if (samples.at(-1).done) break;
  }
  const end = samples.at(-1);
  assert.ok(end.done);
  const at = progress => samples.find(frame => frame.progress >= progress);
  const crossing = samples.find(frame => frame.players.some(p => p.finish));
  const race = [...Array.from({ length: 21 }, (_, i) => at(i / 21)), end];
  const peak = samples.findIndex(frame => frame.features.length >= 15);
  assert.ok(peak >= 21);
  const clip = samples.slice(peak - 21, peak + 18);
  assert.equal(clip.length, 39);
  const frames = [...[0.024, 0.235, 0.4, 0.62, 0.78, 0.94].map(at), clip[10], clip[25]];
  const round = (_, value) => typeof value === 'number' ? Math.round(value * 10000) / 10000 : value;
  return JSON.parse(JSON.stringify({ team, end, crossing, frames, picks: [6, 7], clip, race }, round));
}

test('a packed full race and slow motion with two dense drawings survive SQL reload under 256 KiB', async (t) => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  let migrated = false;
  const host = {
    actions: { register() {} },
    sql: {
      async migrate(steps) {
        if (!migrated) steps.flat().forEach(({ sql }) => db.exec(sql));
        migrated = true;
      },
      query: async (sql, params = []) => db.prepare(sql).all(...params),
      execute: async (sql, params) => ({ lastInsertId: db.prepare(sql).run(...params).lastInsertRowid }),
    },
  };
  const { Records } = open(host);
  await Records.init(null, assert.fail);
  const original = fullReplay();
  const { id } = await Records.add(structuredClone(original));
  const { body } = db.prepare('SELECT body FROM issues WHERE id = ?').get(id);
  const packed = JSON.parse(body);
  assert.ok(packed.replay && !packed.race && !packed.clip);
  const bytes = Buffer.byteLength(body);
  const responseBytes = Buffer.byteLength(JSON.stringify([{ body }]));
  t.diagnostic(`Replay body ${bytes} bytes, SQL row response ${responseBytes} bytes`);
  assert.ok(responseBytes < 256 * 1024);
  assert.deepEqual(structuredClone((await Records.recent())[0]), { ...original, id });
  await Records.edit(id, [2, 3]);
  const reopened = open(host).Records;
  await reopened.init(null, assert.fail);
  assert.deepEqual(structuredClone((await reopened.recent())[0]), { ...original, id, picks: [2, 3] });
});

test('standalone reload keeps legacy plain clips alongside new packed issues', async () => {
  const legacy = { ...issue(12), id: 1, frames: [{ time: 1 }, { time: 9 }], picks: [0, 1],
    clip: [{ time: 8 }, { time: 8.067 }] };
  const store = new Map([['wobble-club.v1.issues', JSON.stringify([legacy])]]);
  const storage = { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value) };
  const { Records } = open(null, storage);
  await Records.init(null, assert.fail);
  const next = { ...issue(15), clip: legacy.clip, race: [{ time: 0 }, { time: 15 }] };
  await Records.add(structuredClone(next));
  await Records.edit(legacy.id, [1, 0]);
  const reopened = open(null, storage).Records;
  await reopened.init(null, assert.fail);
  assert.deepEqual(structuredClone(await reopened.recent()), [{ ...next, id: 2 }, { ...legacy, picks: [1, 0] }]);
});

test('review reads only the newest reports and omits personal names and stroke data', async (t) => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  let review;
  const { Records } = open({
    actions: { register(name, handler) {
      assert.equal(name, 'meet.results');
      review = handler;
    } },
    sql: {
      migrate: async (steps) => steps.flat().forEach(({ sql }) => db.exec(sql)),
      query: async (sql, params = []) => db.prepare(sql).all(...params),
      execute: async (sql, params) => ({ lastInsertId: db.prepare(sql).run(...params).lastInsertRowid }),
    },
  });
  await Records.init(null, () => assert.fail('unexpected storage failure'));
  assert.match((await review()).text, /No races/);
  await Records.save({ keys: ['F', 'J'] });
  for (let i = 1; i <= 15; i++) await Records.add(issue(i));
  const history = await Records.recent();
  assert.equal(history.length, 12);
  assert.equal(history[0].id, 15);
  assert.equal(history.at(-1).id, 4);
  const before = db.prepare('SELECT total_changes() AS n').get().n;
  const { items } = await review({});
  assert.equal(items.length, 4);
  assert.equal(items[0].label, '#15 · THE CHERRY MADE IT.');
  assert.match(items[0].content, /15.0 s, cargo cherry, saves 2/);
  assert.doesNotMatch(JSON.stringify(items), /runner|ink/i);
  assert.equal(db.prepare('SELECT total_changes() AS n').get().n, before);
});

test('canceling host export leaves the issue alone and older hosts get the image preview', async () => {
  const page = { toDataURL: () => 'data:image/png;base64,AA==' };
  const { Records } = open({
    supports: (name) => name === 'media.export',
    media: { export: async ({ name }) => {
      assert.equal(name, 'Wobble-Post-4.png');
      return { downloaded: false };
    } },
  });
  assert.equal(await Records.download(page, 4), 'cancel');
  assert.equal(await open({}).Records.download(page, 4), 'preview');
});

test('the standalone copy reloads a bounded archive and keeps its next issue number', async () => {
  const store = new Map();
  const storage = { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value) };
  const { Records } = open(null, storage);
  await Records.init(null, assert.fail);
  await Records.save({ solo: true });
  for (let n = 0; n < 14; n++) await Records.add(issue(30));
  const reopened = open(null, storage).Records;
  assert.equal((await reopened.init(null, assert.fail)).solo, true);
  assert.equal((await reopened.recent()).length, 12);
  assert.equal((await reopened.add(issue(34))).id, 15);
});

test('the tea headline recognizes a slower finish with a better adjusted time', () => {
  const { Post } = open();
  const end = { event: 'tea', winner: 0, players: [
    { finish: 31, tea: 1, score: 31 }, { finish: 26, tea: 0.4, score: 35 },
  ], solo: true, difficulty: 2 };
  assert.equal(Post.outcome(end, false)[0], 'SLOW & STEADY WINS!');
  assert.match(Post.summary({ end, id: 3 }).content, /tea left 40%, adjusted 35.0 s, winner P1/);
});

test('an existing installation migrates, keeps distinct drawings and edits only selected panels', async (t) => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec('CREATE TABLE club (id INTEGER PRIMARY KEY, prefs TEXT NOT NULL)');
  db.exec('CREATE TABLE issues (id INTEGER PRIMARY KEY, body TEXT NOT NULL)');
  db.prepare('INSERT INTO club VALUES (1,?)').run(JSON.stringify({ solo: false }));
  const previous = { ...issue(18), picks: [0, 1] };
  db.prepare('INSERT INTO issues VALUES (1,?)').run(JSON.stringify(previous));
  let stepsApplied = 1;
  const host = {
    actions: { register() {} },
    sql: {
      async migrate(steps) {
        for (const step of steps.slice(stepsApplied)) {
          for (const { sql } of step) db.exec(sql);
          stepsApplied++;
        }
      },
      query: async (sql, params = []) => db.prepare(sql).all(...params),
      execute: async (sql, params) => ({ lastInsertId: db.prepare(sql).run(...params).lastInsertRowid }),
    },
  };
  const { Records } = open(host);
  assert.equal((await Records.init(null, assert.fail)).solo, false);
  const drawing = (i) => ({ type: 'custom', ink: [[1, 9, 7, 4]], leg: 0.5, name: 'Runner ' + i });
  for (let i = 1; i <= 15; i++) await Records.keep([drawing(i), drawing(i)]);
  const rows = Records.runners();
  assert.equal(rows.length, 12);
  assert.equal(rows.at(-1).athlete.name, 'Runner 4');
  assert.equal(rows[0].athlete.name, 'Runner 15');
  rows[0].athlete.name = 'Changed outside';
  assert.equal(Records.runners()[0].athlete.name, 'Runner 15');
  await Records.forget(rows[2].id);
  const latest = await Records.add({ ...issue(30), picks: [2, 3] });
  await Records.edit(1, [2, 1]);
  const restored = open(host).Records;
  await restored.init(null, assert.fail);
  assert.equal(restored.runners().length, 11);
  assert.equal(restored.runners().some(row => row.athlete.name === 'Runner 13'), false);
  const [current, prior] = await restored.recent();
  assert.deepEqual(structuredClone(current), latest);
  assert.deepEqual(structuredClone(prior), { ...previous, picks: [2, 1], id: 1 });
});

test('offline storage failure still permits local drawing, reprinting and removing', async () => {
  let notified = 0;
  const { Records } = open(null, { getItem: () => null, setItem: () => { throw new Error('Full'); } });
  await Records.init(null, () => notified++);
  await Records.keep([{ type: 'custom', name: 'One' }, { type: 'bean', name: 'Bean' }]);
  assert.equal(Records.runners().length, 1);
  await Records.forget(Records.runners()[0].id);
  assert.equal(Records.runners().length, 0);
  const item = await Records.add({ ...issue(17), picks: [1, 0] });
  await Records.edit(item.id, [0, 1]);
  assert.deepEqual([...(await Records.recent())[0].picks], [0, 1]);
  assert.equal(notified, 1);
});
