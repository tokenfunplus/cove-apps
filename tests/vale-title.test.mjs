import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, heroes, races } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { epilogue } from '../apps/cove/vale/versions/0.1.17/package/chronicle.js';
import { choose, tr } from '../apps/cove/vale/versions/0.1.17/package/locale.js';
import { lore } from '../apps/cove/vale/versions/0.1.17/package/lore.js';
import { omens } from '../apps/cove/vale/versions/0.1.17/package/omens.js';
import { sounds } from '../apps/cove/vale/versions/0.1.17/package/art.js';
import { createScore } from '../apps/cove/vale/versions/0.1.17/package/score.js';

test('the title, lore and battle rules are localized for every hero', () => {
  const story = [
    lore.prologue,
    ...Object.values(lore.maps),
    ...Object.values(lore.objectives),
    ...lore.factions,
    ...lore.heroes,
  ];
  assert.equal(new Set(story).size, 31);
  assert.equal(lore.heroes.length, heroes.length);
  assert.equal(lore.factions.length, races.length);
  for (const language of ['zh', 'ja', 'ko']) {
    choose(language);
    for (const line of [
      ...story,
      ...Object.values(omens).flatMap((rule) => [rule.name, rule.desc]),
      'Oath of Ashes',
      'The chronicles',
      'The bridge',
      'Enter the Vale',
      'Hero story',
      'Music',
      'New expedition',
    ]) {
      assert.ok(tr(line) && tr(line) !== line, line);
    }
  }
  choose('en');
});

test('the six endings follow actual deeds and victory, without changing game state', () => {
  const g = createGame({ hero: 0 });
  const stories = new Set();
  const read = () => {
    const before = JSON.stringify(g);
    const line = epilogue(g).match(/<p>(.+?)<\/p>/)[1];
    assert.equal(JSON.stringify(g), before);
    stories.add(line);
    for (const lang of ['zh', 'ja', 'ko']) {
      choose(lang);
      assert.notEqual(tr(line), line);
    }
    choose('en');
  };
  g.winner = 1;
  read();
  g.objectives.stats[0].captures++;
  read();
  g.winner = 0;
  read();
  g.sides[0].camps = 4;
  read();
  for (const post of g.objectives.sites) post.owner = 0;
  read();
  g.objectives.stats[0].dragons++;
  read();
  assert.equal(stories.size, 6);
});

test('music starts on input, crossfades for a real threat, ducks in pause and loops with one spare player', async (t) => {
  let tick;
  const fields = new Map();
  function channel(id) {
    return {
      id,
      volume: 1,
      paused: true,
      currentTime: 0,
      duration: 80,
      async play() {
        this.paused = false;
      },
      pause() {
        this.paused = true;
      },
      cloneNode() {
        const copy = channel(id);
        fields.set(id + '-copy', copy);
        return copy;
      },
    };
  }
  for (const id of ['oath', 'crossing']) fields.set(id, channel(id));
  const endings = ['victory', 'defeat'].map(channel);
  const events = new EventTarget();
  events.getElementById = (id) => fields.get(id) ?? endings.find((cue) => cue.id === id);
  let at = 0;
  for (const [key, value] of Object.entries({
    document: events,
    window: events,
    setInterval: (cb) => {
      tick = cb;
      return 1;
    },
    clearInterval: () => {
      tick = null;
    },
  })) {
    const old = globalThis[key];
    t.after(() => {
      if (old === undefined) delete globalThis[key];
      else globalThis[key] = old;
    });
    globalThis[key] = value;
  }
  t.mock.method(performance, 'now', () => at);
  const score = createScore();
  const advance = async () => {
    for (let i = 0; i < 20; i++) {
      at += 100;
      tick();
      await Promise.resolve();
    }
  };
  const music = fields.get('oath'),
    battle = fields.get('crossing');
  assert.equal(music.paused, true);
  events.dispatchEvent(new Event('pointerdown'));
  await advance();
  assert.ok(!music.paused && music.volume > 0.3 && battle.paused);
  const g = createGame();
  g.time = 40;
  g.ai.incoming = { until: 45, ids: [g.entities.find((e) => e.team === 1).id] };
  score.watch(g);
  await advance();
  assert.ok(!battle.paused && music.paused && battle.volume > 0.5);
  score.dim(true);
  await advance();
  assert.ok(battle.volume > 0 && battle.volume < 0.25);
  score.dim(false);
  g.time += 22;
  score.watch(g);
  await advance();
  assert.ok(!music.paused && battle.paused);
  music.currentTime = 79;
  await advance();
  const copy = fields.get('oath-copy');
  assert.ok(music.paused && !copy.paused);
  copy.currentTime = 79;
  await advance();
  assert.ok(copy.paused && !music.paused && fields.size === 3);
  // Results suppress the score through the fanfare, then let it fade back in.
  const effects = sounds();
  score.dim(true);
  for (const cue of endings) {
    cue.currentTime = 14;
    effects.play(cue.id);
    assert.equal(cue.currentTime, 0);
    assert.ok(!cue.paused && cue.volume > 0);
    await advance();
    assert.equal(music.volume, 0);
    cue.currentTime = cue.duration - 1;
    await advance();
    assert.ok(music.volume > 0 && music.volume < 0.2);
    effects.stopCues();
    assert.ok(cue.paused);
  }
  effects.play('defeat');
  effects.toggle();
  effects.play('victory');
  assert.ok(endings.every((cue) => cue.paused));
  score.volume = 0;
  assert.equal(tick, null);
  assert.ok(music.paused);
  score.volume = 60;
  await advance();
  assert.ok(!music.paused);
  events.hidden = true;
  events.dispatchEvent(new Event('visibilitychange'));
  assert.ok(music.paused);
});
