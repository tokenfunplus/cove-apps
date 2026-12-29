import assert from 'node:assert/strict';
import test from 'node:test';
import { daily, localDay } from '../apps/cove/cloudworks/versions/1.0.0/package/daily.js';
import { simulate } from '../apps/cove/cloudworks/versions/1.0.0/package/climate.js';
import { validate } from '../apps/cove/cloudworks/versions/1.0.0/package/memory.js';

test('Daily routes follow local midnight and remain solvable for two leap cycles', () => {
  const now = localDay(new Date(2026, 11, 29, 23, 59));
  assert.equal(now, localDay(new Date(2026, 11, 29)));
  assert.equal(now + 1, localDay(new Date(2026, 11, 30)));
  const routes = new Set();
  for (let day = now; day < now + 2922; day++) {
    const task = daily(day),
      a = task.start;
    assert.equal(task.won(simulate(a)), false);
    let solved = false;
    for (let height = 100; height <= 700; height += 5) {
      const b = { ...a, wind: -a.wind, height };
      if (task.won(simulate(b))) {
        const copy = validate({ a, b, day, m: -2, recorded: true });
        assert.equal(copy.day, day);
        assert.equal(daily(day).won(simulate(copy.b)), true);
        solved = true;
        break;
      }
    }
    assert.ok(solved);
    for (const lang of ['en', 'zh', 'ja', 'ko']) assert.match(task.goal(lang), /[0-9] mm/);
    routes.add(task.goal('en'));
  }
  assert.ok(routes.size > 100);
});
