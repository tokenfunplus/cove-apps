import assert from 'node:assert/strict';
import test from 'node:test';
import {
  awardCareer,
  medals,
  rankFor,
  ranks,
  readCareer,
} from '../apps/cove/vale/versions/0.1.17/package/career.js';
import { createGame, heroes } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { honorsTitle, rewardLine } from '../apps/cove/vale/versions/0.1.17/package/honors.js';
import { choose } from '../apps/cove/vale/versions/0.1.17/package/locale.js';
import { honorText } from '../apps/cove/vale/versions/0.1.17/package/locale-honors.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const result = (hero, options = {}) => ({
  ...createGame({ hero, ...options }),
  winner: 0,
});

test('Career records completed matches only and never modifies the game or the previous profile', () => {
  const game = createGame({ hero: 2 });
  const saved = readCareer();
  assert.equal(awardCareer(saved, game, 'unfinished').reward, null);
  assert.equal(awardCareer(saved, game, 'not-a-story', { chapterClear: true }).reward, null);
  game.winner = 1;
  const before = JSON.stringify(game);
  const { profile, reward } = awardCareer(saved, game, 'defeat');
  assert.equal(JSON.stringify(game), before);
  assert.deepEqual(saved, readCareer());
  assert.equal(reward.rankUp, true);
  assert.equal(reward.xp, 40);
  assert.deepEqual(reward.medals, ['debut']);
  assert.deepEqual(profile.heroes[2], { xp: 40, plays: 1, wins: [0, 0, 0, 0] });
  assert.equal(profile.heroes[0].plays, 0);
  const reloaded = readCareer(JSON.stringify(profile));
  assert.deepEqual(reloaded, profile);
  assert.equal(awardCareer(reloaded, game, 'defeat').reward, null);
  assert.equal(awardCareer(reloaded, { ...game, winner: 0 }, 'defeat').reward, null);
});

test('A saved victory remains spent even after many unsaved rematches and a restart', () => {
  const game = result(4, { mode: 'lanes', brawl: true });
  let { profile } = awardCareer(null, game, 'slot');
  for (let i = 0; i < 500; i++) {
    profile = awardCareer(profile, game, 'match-' + i, { savedId: 'slot' }).profile;
  }
  assert.equal(profile.heroes[4].plays, 501);
  assert.equal(rankFor(profile.heroes[4].xp), ranks.length - 1);
  assert.ok(profile.ledger.lanes.length < 40);
  assert.equal(awardCareer(copy(profile), game, 'slot').reward, null);
  assert.equal(awardCareer(copy(profile), game, 'match-499').reward, null);
});

test('Every chapter has a distinct receipt and only finishing the final chapter earns its medal', () => {
  const game = createGame({ hero: 1, mode: 'story' });
  let profile = readCareer();
  const clear = { chapterClear: true, savedId: 'story' };
  for (const i of [0, 1]) {
    game.story.chapter = i;
    const earned = awardCareer(profile, game, 'story', clear);
    assert.equal(earned.reward.xp, 70);
    assert.equal(earned.profile.medals.includes('freedom'), false);
    profile = readCareer(JSON.stringify(earned.profile));
    assert.equal(awardCareer(profile, game, 'story', clear).reward, null);
  }
  game.story.chapter = 2;
  assert.equal(awardCareer(profile, game, 'story', clear).reward, null);
  game.winner = 0;
  const end = awardCareer(profile, game, 'story');
  assert.deepEqual(end.reward.medals, ['freedom']);
  assert.deepEqual(end.profile.heroes[1].wins, [0, 0, 0, 3]);
  assert.equal(awardCareer(end.profile, game, 'story').reward, null);
  game.story.chapter = 0;
  assert.equal(awardCareer(end.profile, game, 'story', clear).reward, null);
});

test('Hero stats distinguish 1v1, 3v3 and skirmish wins, ignoring AI companion loadouts', () => {
  const solo = result(8, { mode: 'lanes' });
  const team = result(8, { mode: 'lanes', brawl: true });
  team.lanes.stats[0].towers = 2;
  const classic = result(8);
  const first = awardCareer(null, solo, 'solo');
  assert.deepEqual(first.reward.medals, ['debut', 'duel']);
  const second = awardCareer(first.profile, team, 'team');
  assert.deepEqual(second.reward.medals, ['brawl', 'siege']);
  assert.equal(second.reward.rank, 2);
  const third = awardCareer(second.profile, classic, 'classic');
  assert.deepEqual(third.reward.medals, ['keep']);
  assert.deepEqual(third.profile.heroes[8], { xp: 210, plays: 3, wins: [1, 1, 1, 0] });
  assert.equal(third.profile.heroes.filter((record) => record.plays).length, 1);
});

test('Objective trophies use allied results and the armory collects both rows once, even after defeat', () => {
  const game = result(11);
  game.winner = 1;
  game.sides[0].inventory = ['blade', 'blade', 'ring', null, null, 'boots'];
  game.sides[0].reserve = ['crown', 'axe', 'unknown', null, null, null];
  game.sides[0].camps = 3;
  game.objectives.stats[0].captures = 2;
  game.objectives.stats[1].dragons = 1;
  const first = awardCareer(null, game, 'one');
  assert.deepEqual(first.reward.collectibles, ['blade', 'boots', 'ring', 'crown', 'axe']);
  assert.deepEqual(first.reward.medals, ['debut', 'hunter', 'banner', 'arsenal']);
  game.objectives.stats[0].dragons = 1;
  const next = awardCareer(first.profile, game, 'two');
  assert.deepEqual(next.reward.collectibles, []);
  assert.deepEqual(next.reward.medals, ['dragon']);
  assert.equal(next.profile.collectibles.length, 5);
});

test('The company and champion medals reward breadth and depth independently', () => {
  let profile = readCareer();
  for (const hero of [0, 4, 11, 14, 19]) {
    profile = awardCareer(profile, result(hero), 'hero-' + hero).profile;
  }
  assert.ok(profile.medals.includes('company'));
  assert.ok(!profile.medals.includes('champion'));
  const game = result(19);
  for (let n = 0; n < 4; n++) profile = awardCareer(profile, game, 'win-' + n).profile;
  assert.ok(profile.medals.includes('champion'));
  assert.ok(!awardCareer(profile, game, 'last').reward.medals.includes('champion'));
});

test('Read malformed or absent profiles safely and retain only known collectibles and medals', () => {
  assert.deepEqual(readCareer('broken'), readCareer());
  const profile = readCareer({
    heroes: [{ xp: -5, plays: NaN, wins: ['no'] }],
    medals: ['unknown', 'debut', 'debut'],
    collectibles: ['ring', 'fake', 'ring'],
    ledger: { classic: [false, 7, {}, 'bad'.repeat(300)] },
  });
  assert.equal(profile.heroes.length, heroes.length);
  assert.deepEqual(profile.heroes[0], readCareer().heroes[0]);
  assert.deepEqual(profile.medals, ['debut']);
  assert.deepEqual(profile.collectibles, ['ring']);
  assert.deepEqual(profile.ledger.classic, []);
  assert.equal(awardCareer(profile, result(0), '').reward, null);
});

test('The hall, results and every achievement have names and requirements in all four languages', () => {
  const reward = awardCareer(null, result(0), 'win').reward;
  const titles = new Set();
  for (const language of ['en', 'zh', 'ja', 'ko']) {
    choose(language);
    titles.add(honorsTitle());
    assert.equal(rewardLine(null), '');
    assert.match(rewardLine(reward), /\+70/);
    for (const key of medals) {
      assert.ok(honorText(key)?.length > 0);
      assert.ok(honorText(key + 'Goal')?.length > 0);
    }
  }
  assert.equal(titles.size, 4);
  choose('en');
});
