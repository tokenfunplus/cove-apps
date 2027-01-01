import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import {
  makeField,
  walkingSurface,
  charted,
  sites,
} from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import {
  album,
  correspondent,
  letterName,
  nextPost,
  posts,
  recoverPost,
  postHint,
} from '../apps/cove/vik/versions/1.0.0/package/wander.js';
import { conversation } from '../apps/cove/vik/versions/1.0.0/package/stories.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { language, setLanguage } from '../apps/cove/vik/versions/1.0.0/package/locale.js';
import { discoveries } from '../apps/cove/vik/versions/1.0.0/package/frontier.js';

const surface = walkingSurface(makeField().height);
const walker = () => createWalker(surface, collisions());
const idle = { forward: 0, right: 0 };
function visit(w, i, save = {}) {
  const [[x, z]] = posts[i].path;
  // Approach beside the lamp, clear of its footprint.
  w.reset({ ...save, x: x + Math.sin(posts[i].a) * 1.36, z: z - Math.cos(posts[i].a) * 1.36 });
  assert.equal(w.p.neighbor?.post, i);
  assert.ok(w.startTalk());
  return conversation(w.p, w.p.speaker, new Set());
}
test('rangers at all ten hidden lookouts give local clues in each language without uncovering a pin', () => {
  const w = walker(),
    original = language();
  try {
    for (const code of ['en', 'zh', 'ja']) {
      setLanguage(code);
      for (let i = 0; i < discoveries.length; i++) {
        const id = posts.findIndex((s) => s.place === discoveries[i][0]);
        assert.ok(id >= 0);
        const session = visit(w, id),
          n = w.p.speaker;
        assert.equal(session.name, correspondent(id).name);
        const tip = session.ask('news');
        assert.ok(tip.choices.find((c) => c.topic === 'bell'));
        assert.ok(session.ask('bell').text);
        assert.ok(n.voice > 0 && Number.isFinite(n.voice));
        assert.ok(!charted(sites.indexOf(discoveries[i]), new Set()));
        w.p.elements.rung.push(i + 1);
        assert.ok(
          !conversation(w.p, n, new Set())
            .ask('news')
            .choices.some((c) => c.topic === 'bell'),
        );
        w.endTalk();
      }
    }
  } finally {
    setLanguage(original);
  }
});

test('a letter, fresh delivery, sprint effect and postmark survive travel without duplicate rewards', () => {
  const w = walker();
  const session = visit(w, 0);
  assert.equal(w.p.post.to, -1);
  session.ask('accept');
  assert.equal(w.p.post.to, 1);
  assert.ok(letterName(w.p.post).includes(correspondent(1).name));
  assert.ok(postHint(w.p).includes('South Ridge'));
  w.endTalk();
  const save = keepsakes(w.p);
  visit(w, 2, save).ask('deliver');
  assert.equal(w.p.post.total, 0);
  w.endTalk();
  const arrival = visit(w, 1, save);
  arrival.ask('deliver');
  arrival.ask('deliver');
  assert.equal(save.post.total, 0);
  assert.equal(w.p.post.total, 1);
  assert.equal(w.p.post.tailwind, 180);
  assert.equal(album(w.p.post).length, 1);
  arrival.ask('next');
  arrival.ask('accept');
  assert.equal(w.p.post.from, 1);
  assert.equal(w.p.post.to, 2);
  w.endTalk();
  w.reset(keepsakes(w.p));
  assert.equal(w.p.post.stamps, 2);
  assert.equal(w.p.post.tailwind, 180);
  for (let i = 0; i < 40; i++) w.tick(1 / 60, { ...idle, run: true, forward: 1 });
  assert.ok(w.p.speed > 8.6);
  assert.ok(w.p.post.tailwind < 180);
});

test('from any first stop the changing route covers all stamps and keeps offering work', () => {
  for (let start = 0; start < posts.length; start++) {
    let id = start,
      s = recoverPost();
    for (let j = 0; j < posts.length * 3; j++) {
      const next = nextPost(id, s);
      assert.ok(posts[id].links.includes(next));
      id = next;
      s.stamps |= 1 << id;
      s.total++;
    }
    assert.equal(album(s).length, posts.length);
  }
});

test('abandoned mail and invalid old saves leave the post open', () => {
  const w = walker();
  visit(w, 0).ask('accept');
  w.endTalk();
  const post = visit(w, 3, keepsakes(w.p));
  post.ask('directions');
  post.ask('return');
  assert.equal(w.p.post.to, -1);
  assert.equal(w.p.post.stamps, 0);
  assert.deepEqual(
    recoverPost({ from: -1, to: 14, tailwind: Infinity, stamps: -2, total: -1 }),
    recoverPost(),
  );
});

test('distant couriers make rounds and pause to speak', () => {
  const w = walker();
  const start = w.p.wanderers.map((n) => [n.x, n.z]);
  for (let i = 0; i < 410; i++) w.tick(1 / 30, idle);
  w.p.wanderers.forEach((n, i) => assert.ok(Math.hypot(n.x - start[i][0], n.z - start[i][1]) > 1));
  visit(w, 0);
  const n = w.p.speaker,
    { x, z } = n;
  for (let i = 0; i < 60; i++) w.tick(1 / 30, idle);
  assert.ok(n.talk > 0.9);
  assert.deepEqual([n.x, n.z], [x, z]);
});
