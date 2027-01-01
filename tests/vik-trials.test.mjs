import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import {
  openChest,
  chestAction,
  useMechanism,
  equip,
} from '../apps/cove/vik/versions/1.0.0/package/treasures.js';
import {
  shrines,
  nextTouch,
  solved,
  advance,
  complete,
} from '../apps/cove/vik/versions/1.0.0/package/trials.js';
import { trialItems, trialWords } from '../apps/cove/vik/versions/1.0.0/package/trial-words.js';
import { dens } from '../apps/cove/vik/versions/1.0.0/package/hunts.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { blowHorn, hornLife } from '../apps/cove/vik/versions/1.0.0/package/flight.js';
import { speedFor } from '../apps/cove/vik/versions/1.0.0/package/mythic.js';
import { relicArt } from '../apps/cove/vik/versions/1.0.0/package/relic-art.js';
import { t, setLanguage } from '../apps/cove/vik/versions/1.0.0/package/locale.js';

const h = makeField().height;
const walk = () => createWalker(walkingSurface(h), collisions());
const approach = ({ x, z, yaw }, r = 1.75) => ({
  x: x + r * Math.sin(yaw),
  z: z + r * Math.cos(yaw),
  yaw: -yaw,
  bearing: -yaw,
});
const wait = (w, n, input = { forward: 0, right: 0 }) => {
  for (let k = 0; k < n; k++) w.tick(1 / 120, input);
};
test('Every reachable mechanism state has a finite solution, including wrong moves', () => {
  assert.equal(new Set(shrines.map((b) => b.id)).size, 10);
  for (const b of shrines) {
    const visited = new Set(),
      queue = [b.initial],
      goal = complete(b).join();
    while (queue.length) {
      const values = queue.pop(),
        key = values.join();
      if (visited.has(key) || key === goal) continue;
      visited.add(key);
      let a = values;
      for (let k = 0; k < 18 && a.join() !== goal; k++) {
        const next = nextTouch(b, a);
        assert.ok(next >= 0 && next < 3, b.id);
        a = advance(b, a, next);
      }
      assert.equal(a.join(), goal, b.id);
      for (let i = 0; i < 3; i++) queue.push(advance(b, values, i));
    }
    assert.ok(visited.size >= 3, b.id);
  }
});
test('Ruins have safe approaches and never overlap a hunt', () => {
  const w = walk();
  for (const b of shrines) {
    assert.ok(
      dens.every((d) => Math.hypot(b.x - d.x, b.z - d.z) > 44),
      b.id,
    );
    for (const s of [b, ...b.stones]) {
      w.reset(approach(s));
      wait(w, 24);
      assert.equal(w.p.combat.active, false, b.id);
      assert.equal(chestAction(w.p)?.box, b);
      assert.equal(chestAction(w.p)?.i, s.i ?? -1);
      assert.equal(openChest(w.p), undefined);
    }
  }
});
test('Each shrine resumes intermediate steps, wakes the local formation and grants one permanent, removable treasure', () => {
  const w = walk(),
    p = w.p;
  for (const b of shrines) {
    w.reset(approach(b));
    wait(w, 10);
    assert.equal(useMechanism(p), 'read');
    for (let k = 0; k < 18 && !solved(p, b); k++) {
      const progress = keepsakes(p),
        i = nextTouch(b, p.trials[b.id]);
      w.reset({ ...progress, ...approach(b.stones[i]) });
      wait(w, 6);
      assert.ok(!p.combat.active);
      assert.equal(chestAction(p)?.i, i, b.id);
      assert.ok(['light', 'unlock'].includes(useMechanism(p)));
      assert.notDeepEqual(progress.trials[b.id], p.trials[b.id]);
    }
    assert.ok(solved(p, b));
    assert.equal(openChest(p), undefined);
    wait(w, 20);
    assert.equal(p.combat.cache, b);
    assert.ok(p.combat.active);
    assert.deepEqual(
      p.combat.enemies.filter((e) => e.hp).map((e) => e.role),
      b.foes,
    );
    for (let k = 0; k < 3600 && p.combat.active; k++) {
      w.attack();
      wait(w, 1);
    }
    assert.deepEqual(p.defeated, [b.id], b.id);
    w.reset({ ...keepsakes(p), ...approach(b) });
    wait(w, 10);
    assert.equal(openChest(p), b.id, b.id);
    assert.equal(openChest(p), undefined);
    assert.ok(p.equipped.includes(b.id));
    assert.ok(equip(p, b.id));
    w.reset({ ...keepsakes(p), ...approach(b) });
    wait(w, 12);
    assert.ok(p.treasures.includes(b.id) && !p.equipped.includes(b.id) && !p.combat.active);
    assert.ok(!chestAction(p));
    assert.ok(equip(p, b.id));
  }
});
test('A corrupt or older camp cannot bypass the guardians', () => {
  const w = walk();
  for (const b of shrines) {
    w.reset({ ...approach(b), trials: { [b.id]: [-4, 6, 10] } });
    wait(w, 20);
    assert.deepEqual(w.p.trials[b.id], b.initial);
    w.reset({ ...approach(b), trials: { [b.id]: complete(b) } });
    wait(w, 20);
    assert.ok(w.p.combat.active && !openChest(w.p));
  }
});
test('Every guardian, inscription and relic has three locales and a distinct inventory icon', () => {
  const art = new Set();
  for (const b of shrines) {
    const svg = relicArt(b.id);
    assert.match(svg, /<svg/);
    art.add(svg);
    assert.ok(trialItems[b.id].every((key) => trialWords[key]));
  }
  assert.equal(art.size, 10);
  for (const lang of ['zh', 'ja', 'en']) {
    setLanguage(lang);
    for (const [key, pair] of Object.entries(trialWords)) {
      assert.equal(t(key), lang === 'en' ? key : pair[lang === 'zh' ? 0 : 1], key);
    }
  }
});
test('The reed extends a summoned current, the anklets speed up sprinting and the two marine relics boost different depths', () => {
  const w = walk(),
    p = w.p;
  function run(id) {
    w.reset({
      treasures: ['horn', 'sandlace', 'reed'],
      equipped: id ? ['horn', 'sandlace', 'reed'] : ['horn'],
      canGlide: true,
    });
    const z = p.z;
    wait(w, 120, { forward: 1, right: 0, run: true });
    const span = z - p.z;
    assert.ok(blowHorn(p));
    return [span, p.hornLift.top - p.y, p.hornLift.life];
  }
  const base = run(false),
    boost = run(true);
  assert.ok(boost[0] > base[0] * 1.12);
  assert.equal(Math.round(boost[1] - base[1]), 50);
  assert.ok(boost[2] > hornLife);
  const speed = (depth, id) =>
    speedFor({ depth, swimming: true, horse: { kind: 'wyrm' }, equipped: [id] }, { run: false });
  assert.equal(speed(0, 'tern'), 1.25 * speed(0, 'nautilus'));
  assert.equal(speed(4, 'nautilus'), 1.35 * speed(4, 'tern'));
});
