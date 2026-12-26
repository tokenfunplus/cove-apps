import test from 'node:test';
import assert from 'node:assert/strict';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/circuit.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/phrases.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/evolution.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/apocalypse.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/editions.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/locale.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/mic.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/rehearsals.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/issues.js';

const { Issues, Rehearsals, Mic, L10n, Roar } = globalThis;
const pairs = [[3,1],[1,0],[1,4],[1,2],[2,1],[3,0]];
const play = (d, pair) => Roar.play(d.board, [pair, ...d.plans.slice(1)]);
const uses = (html, cls) => html.split('class="' + cls).length - 1;
const languages = ['en', 'zh', 'ja', 'ko'];

test('Each rehearsal has exactly one winning pair and immutable rival intent on retry', () => {
  assert.equal(Rehearsals.count, 6);
  assert.throws(() => Rehearsals.deal(-1), RangeError);
  assert.throws(() => Rehearsals.deal(6), RangeError);
  for (const i of Mic.ids) {
    const d = Rehearsals.deal(i), original = JSON.stringify(d);
    assert.equal(d.kind, 'rehearsal');
    assert.equal(d.index, i);
    assert.equal(d.call, i);
    assert.equal(d.crew[0], [0,1,2,5,1,0][i]);
    assert.deepEqual(d.crew, d.board.crew);
    assert.equal(d.board.cutAvailable, false);
    assert.equal(Mic.eligible(d.board, i), true);
    assert.deepEqual(d.plans[0], d.picks);
    assert.equal(Rehearsals.won(d, play(d,d.picks)), false);
    const successful = [];
    for (let a=0; a<5; a++) for (let b=0; b<5; b++) {
      if (a === b) continue;
      const r = play(d,[a,b]);
      if (!Rehearsals.won(d,r)) continue;
      successful.push([a,b]);
      assert.equal(r.beats.length, 2);
      assert.ok(r.beats[1].state.players[0].hp > 0);
      for (const [n,beat] of r.beats.entries()) for (const seat of [1,2]) {
        assert.equal(beat.cards[seat], d.board.players[seat].hand[d.plans[seat][n]]);
      }
    }
    assert.deepEqual(successful, [pairs[i]]);
    assert.equal(JSON.stringify(d), original);
    d.plans[2].reverse();
    d.picks[0] = 180;
    d.board.players[0].hand.pop();
    assert.equal(JSON.stringify(Rehearsals.deal(i)), original);
  }
});

test('Live language changes update all six declarations and five albums', () => {
  const cases = Mic.ids.map(Rehearsals.deal);
  assert.deepEqual(Issues.heroes, [0,1,2,3,5]);
  assert.equal(Issues.gallery(4,63), '');
  assert.equal(Issues.gallery(6,63), '');
  const translations = cases.map(() => []);
  for (const code of languages) {
    L10n.set(code);
    for (const [i,d] of cases.entries()) {
      assert.equal(d.title, Rehearsals.title(i));
      assert.equal(d.loss, Mic.info(i).goal);
      translations[i].push([d.title, d.loss, d.hint, d.answer]);
    }
    for (const hero of Issues.heroes) {
      const hidden = Issues.gallery(hero);
      assert.equal(uses(hidden, 'is-empty'), 6);
      assert.match(hidden, /is-book is-locked/);
      for (const mask of [1, 13, 42, 63]) {
        const album = Issues.gallery(hero, mask);
        assert.ok(album.includes('var(--sheet' + hero + ')'));
        assert.doesNotMatch(album, /is-locked|undefined/);
        assert.equal(uses(album, 'is-inked'), Mic.ids.filter(i => mask & (1<<i)).length);
        assert.equal(uses(album, 'is-seal'), 6);
        for (const i of Mic.ids) assert.ok(album.includes(Mic.info(i).name));
      }
    }
  }
  for (const localized of translations) for (let k=0; k<4; k++) {
    const words = localized.map(row => row[k]);
    assert.ok(words.every(Boolean));
    assert.equal(new Set(words).size, 4);
  }
  L10n.set('en');
});

function publicState(s) {
  return { ...s, players: s.players.map(({hp,stars}) => ({
    hp,stars, get hand() { throw Error('Read a hidden card'); }
  })) };
}

test('Each comic reflects the actual reveal and final standings, including a failed call', () => {
  assert.equal(Issues.strip({}, {}, []), '');
  for (const i of Mic.ids) {
    const d = Rehearsals.deal(i);
    for (const won of [false, true]) {
      const round = play(d, won ? pairs[i] : d.picks);
      const history = round.beats.map((b,n) => ({
        before: publicState(n ? round.beats[n-1].state : d.board),
        n, b: { ...b, state: publicState(b.state) }
      }));
      const final = { ...history.at(-1).b.state, result:{winner:won ? 0 : null, reason:won ? 'ratings' : 'down'} };
      const boast = { ...Mic.judge(i,d.board,round), round:d.board.round };
      const move = Roar.cards[history[boast.beat].b.cards[0]];
      for (const mode of ['arcade', 'tour', 'doom']) {
        const session = { crew:d.crew, mode };
        const plain = Issues.strip(session, final, history);
        assert.equal(uses(plain, 'is-panel'), 3);
        assert.equal(uses(plain, 'is-mark'), 0);
        const paper = Issues.strip({...session,boast},final,history);
        assert.equal(uses(paper,'is-panel'), 3);
        assert.equal(uses(paper, 'is-mark'), Number(won));
        assert.ok(paper.includes(Mic.info(i).name));
        assert.ok(paper.includes(L10n.t(move.name)));
        assert.ok(paper.includes(L10n.t('Round {0}', d.board.round)));
        for (const p of final.players) assert.ok(paper.includes('<b>' + p.stars + ' \u2605</b>'));
        assert.doesNotMatch(paper, /undefined|\{\d\}|NaN/);
      }
    }
  }
});

test('All five Doom Tour cities report final objective progress, including a losing battle', () => {
  for (let city=0; city<5; city++) {
    const opening = Circuit.create(5,19,{stop:Math.floor(city/2),city,branch:0});
    const history = [];
    let state = opening;
    while (!state.result) {
      assert.ok(state.round <= 6);
      const r = Roar.play(state,[[0,1],[0,1],[0,1]]);
      for (const [n,b] of r.beats.entries()) {
        history.push({before:n ? r.beats[0].state : state,b,n});
      }
      state = r.state;
    }
    const goal = Circuit.goal(state);
    for (const lang of languages) {
      L10n.set(lang);
      const comic = Issues.strip({crew:state.crew,mode:'doom'},state,history);
      assert.ok(comic.includes(L10n.t('Doom Tour')));
      assert.ok(comic.includes(L10n.t(goal.name) + ' ' + goal.progress + '/' + goal.target));
      assert.equal(uses(comic,'is-panel'),3);
    }
  }
  L10n.set('en');
});
