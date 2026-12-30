import { heroes } from './engine.js';
import { items } from './items.js';

// Match results live outside the simulation. Proficiency never changes combat stats.
export const ranks = [0, 40, 140, 300, 540, 840];
export const rankFor = (xp) => ranks.filter((floor) => xp >= floor).length - 1;
export const fronts = ['classic', 'duel', 'brawl', 'story'];
const slots = ['classic', 'lanes', 'story'];
const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? Math.min(n, 99999999) : 0);
const list = (xs) => (Array.isArray(xs) ? xs : []);
const ledgerLimit = 32;

const deeds = {
  debut: () => true,
  keep: ({ won, front }) => won && front === 'classic',
  duel: ({ won, front }) => won && front === 'duel',
  brawl: ({ won, front }) => won && front === 'brawl',
  freedom: ({ game }) => game.winner === 0 && game.story?.chapter === 2,
  hunter: ({ side }) => side.camps >= 3,
  dragon: ({ game }) => game.objectives?.stats?.[0]?.dragons > 0,
  banner: ({ game }) => game.objectives?.stats?.[0]?.captures >= 2,
  siege: ({ game }) => game.lanes?.stats?.[0]?.towers >= 2,
  arsenal: ({ profile }) => profile.collectibles.length >= 5,
  company: ({ profile }) => profile.heroes.filter((h) => h.xp > 0).length >= 5,
  champion: ({ rank }) => rank >= 3,
};

export const medals = Object.keys(deeds);
const itemKeys = Object.keys(items);
const has = (xs, key) => list(xs).includes(key);

function heroRecord(saved) {
  const wins = fronts.map((_, i) => count(saved?.wins?.[i]));
  return {
    xp: count(saved?.xp),
    plays: count(saved?.plays),
    wins,
  };
}

export function readCareer(raw) {
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = null;
    }
  }
  const ledger = {};
  for (const slot of slots) {
    ledger[slot] = list(raw?.ledger?.[slot])
      .filter((x) => typeof x === 'string' && x.length <= 145)
      .slice(-ledgerLimit - 3);
  }
  return {
    heroes: heroes.map((_, i) => heroRecord(raw?.heroes?.[i])),
    medals: medals.filter((key) => has(raw?.medals, key)),
    collectibles: itemKeys.filter((key) => has(raw?.collectibles, key)),
    ledger,
  };
}

export function awardCareer(saved, game, uniqueId, { chapterClear = false, savedId } = {}) {
  const profile = readCareer(saved);
  const empty = { profile, reward: null };
  const side = game?.sides?.[0];
  const hero = side?.hero;
  if (!Number.isInteger(hero) || !heroes[hero]) return empty;
  const mode = game.mode ?? 'classic';
  if (!slots.includes(mode) || typeof uniqueId !== 'string' || !uniqueId || uniqueId.length > 140)
    return empty;
  const chapter = mode === 'story' ? game.story?.chapter : 0;
  if (![0, 1, 2].includes(chapter)) return empty;
  const advanced = chapterClear && mode === 'story' && chapter < 2 && game.winner === null;
  if (!advanced && game.winner !== 0 && game.winner !== 1) return empty;
  const receipt = chapter + '/' + uniqueId;
  const recent = profile.ledger[mode];
  if (recent.includes(receipt)) return empty;
  // Retain the currently resumable save even after many unsaved rematches.
  recent.push(receipt);
  profile.ledger[mode] = recent.filter(
    (id, i) => i >= recent.length - ledgerLimit || id.slice(2) === savedId,
  );

  const front = mode === 'lanes' ? (game.lanes?.brawl ? 'brawl' : 'duel') : mode;
  const won = advanced || game.winner === 0;
  const xp = won ? 70 : 40;
  const record = profile.heroes[hero];
  const before = rankFor(record.xp);
  record.plays++;
  if (won) record.wins[fronts.indexOf(front)]++;
  record.xp += xp;
  const rank = rankFor(record.xp);

  const pack = [...list(side.inventory), ...list(side.reserve)];
  const collectibles = itemKeys.filter((key) => pack.includes(key) && !profile.collectibles.includes(key));
  profile.collectibles.push(...collectibles);
  const unlocked = medals.filter(
    (key) => !profile.medals.includes(key) && deeds[key]({ profile, game, front, side, won, rank }),
  );
  profile.medals.push(...unlocked);
  return {
    profile,
    reward: { hero, xp, rank, rankUp: rank > before, medals: unlocked, collectibles },
  };
}
