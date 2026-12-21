import { holidays } from './memories.js';
import { destinations, season, seasons } from './almanac.js';
import { areas, available, locations, resources, stages } from './journey.js';
import { translate } from './i18n.js';

// Keep the review item readable even when the App is disabled or replaced.
// Only the supplies for the next repair and the six displayed stats leave the game.
export function postcard(state, language = 'en') {
  const { day, picked, caught, coins, trip } = state;
  const { area, stage, daysLit } = trip;
  const stock = Object.keys(stages[stage]?.cost ?? {}).map((k) => available(state, k));
  return describe(
    { day, area, stage, picked, caught, coins, visited: trip.visited.length, stock, daysLit },
    language,
  ).item;
}

export function describe(card, language) {
  const zh = language === 'zh';
  const name = (s) => (zh ? translate(s, 'zh') : s);
  const { day, area, stage, picked, caught, coins, visited, stock, daysLit } = card;
  const title = stages[stage] ? name(stages[stage].name) : zh ? '灯塔已点亮' : 'Light restored';
  const supplies = Object.entries(stages[stage]?.cost ?? {}).map(([key, need], i) => ({
    key,
    need,
    held: stock[i],
    material: name(resources[key]?.name ?? 'Sunflower'),
    source: name(areas[resources[key]?.area ?? 'farm'].name),
  }));
  const missing = supplies.filter((s) => s.held < s.need);
  const label = (zh ? '第 ' + day + ' 天' : 'Day ' + day) + ' · ' + name(areas[area].name);
  const progress = (zh ? '灯塔 ' : 'Lighthouse ') + stage + '/' + stages.length;
  const goal = progress + ' · ' + title;
  const stats = zh
    ? '今日收获 ' +
      picked +
      ' · 钓鱼 ' +
      caught +
      ' · 金币 ' +
      coins +
      ' · 到访岛屿 ' +
      visited +
      '/' +
      locations.length
    : 'Harvest ' +
      picked +
      ' · Fish ' +
      caught +
      ' · Coins ' +
      coins +
      ' · Islands ' +
      visited +
      '/' +
      locations.length;
  let next;
  if (!supplies.length) {
    next = zh
      ? '每早获得 18 枚金币，已领取 ' + daysLit + ' 次'
      : '18 coins each morning · Mornings paid ' + daysLit;
  } else if (!missing.length) {
    next = zh ? '材料齐了，去灯塔港吧！' : 'Ready to build at Lantern Port';
  } else {
    next =
      (zh ? '还缺 ' : 'Needed · ') +
      missing.map((s) => s.material + ' ×' + (s.need - s.held)).join(zh ? '、' : ', ');
  }
  const detail = goal + '\n' + next;
  const lines = supplies.map((s) => s.material + ' ' + s.held + '/' + s.need + ' · ' + s.source);
  const destination = zh
    ? '材料数量为已有 / 所需。带齐后去灯塔港。'
    : 'Supplies held / required. Bring them to Lantern Port.';
  const content = [label, goal, stats, ...(lines.length ? [destination, ...lines] : []), next].join('\n');
  return { item: { label, detail, content }, title, progress, supplies, next };
}

// Decode only our own complete, versioned selection. Older or edited references
// stay readable as plain text and never fall back to the live island.
function readIsland(content) {
  if (typeof content !== 'string' || content.length > 2048) return null;
  const [label, goal, stats, , ...rest] = content.split('\n');
  const numbers = (line) => (line?.match(/\d+/g) ?? []).map(Number);
  const language = label.startsWith('第 ') ? 'zh' : 'en';
  const area = locations.find((key) =>
    label.endsWith(' · ' + (language === 'zh' ? translate(areas[key].name, 'zh') : areas[key].name)),
  );
  const [day] = numbers(label);
  const [stage] = numbers(goal);
  const [picked, caught, coins, visited] = numbers(stats);
  const stock = rest.slice(0, -1).map((line) => numbers(line)[0]);
  const daysLit = stage === stages.length ? numbers(content.split('\n').at(-1))[1] : 0;
  if (
    !area ||
    !day ||
    !visited ||
    visited > locations.length ||
    stage > stages.length ||
    ![day, stage, picked, caught, coins, visited, ...stock, daysLit].every(Number.isSafeInteger)
  )
    return null;
  const card = { language, day, area, stage, picked, caught, coins, visited, stock, daysLit };
  return describe(card, language).item.content === content ? card : null;
}

export function describeTravel({ id, day, qty }, language = 'en') {
  const zh = language === 'zh';
  const [english, chinese, key, storyEN, storyZH] = destinations[id];
  const place = zh ? chinese : english;
  const story = zh ? storyZH : storyEN;
  const gift = translate(resources[key].name, language) + ' ×' + qty;
  const stamp = zh ? '栗子来信 · 第 ' + day + ' 天' : 'From Maple · Day ' + day;
  const label = zh ? '栗子的旅行 · ' + place : 'Maple’s trip · ' + place;
  const detail = stamp + (zh ? ' · 伴手礼 ' : ' · Gift of ') + gift;
  const content = [label, detail, story].join('\n');
  return { place, story, key, gift, stamp, item: { label, detail, content } };
}

function readTravel(content) {
  if (typeof content !== 'string' || content.length > 1024) return null;
  const [label, detail] = content.split('\n');
  const language = label.startsWith('栗子') ? 'zh' : 'en';
  const id = destinations.findIndex((d) => label.endsWith(' · ' + d[language === 'zh' ? 1 : 0]));
  const [day, qty] = (detail?.match(/\d+/g) ?? []).map(Number);
  if (id < 0 || !Number.isSafeInteger(day) || day < 1 || ![1, 2].includes(qty)) return null;
  const card = { language, id, day, qty };
  return describeTravel(card, language).item.content === content ? card : null;
}

// The stamp identifies a finished event. Preview visits stay on the island.
export function describeFestival({ day }, language = 'en') {
  const id = season(day);
  const zh = language === 'zh';
  const event = holidays[id];
  const place = event[zh ? 1 : 0];
  const story = event[zh ? 6 : 5];
  const label = (zh ? '海岛庆典 · ' : 'Festival · ') + place;
  const stamp = (zh ? '第 ' + day + ' 天' : 'Day ' + day) + ' · ' + seasons[id][zh ? 1 : 0];
  const content = [label, stamp, story].join('\n');
  return { place, story, stamp, key: event[2], item: { label, detail: stamp, content } };
}

function readFestival(content) {
  if (typeof content !== 'string' || content.length > 1024) return null;
  const [label, stamp] = content.split('\n');
  const language = label.startsWith('海岛庆典') ? 'zh' : 'en';
  const day = Number(stamp?.match(/\d+/)?.[0]);
  if (!Number.isSafeInteger(day) || day < 7 || day % 7 !== 0) return null;
  const card = { language, day, id: season(day) };
  return describeFestival(card, language).item.content === content ? card : null;
}

// Each reference is self-contained, even if other checkboxes were cleared.
// Unknown or duplicated entries stay visible as their original plain text.
export function readCards(snapshot) {
  const items = snapshot?.items;
  if (!Array.isArray(items) || ![1, 2, 3].includes(items.length)) return null;
  const cards = {};
  for (const item of items) {
    const island = readIsland(item?.content);
    const travel = !island && readTravel(item?.content);
    const kind = island ? 'island' : travel ? 'travel' : 'festival';
    const card = island || travel || readFestival(item?.content);
    if (!card || cards[kind]) return null;
    cards[kind] = card;
  }
  return cards;
}

export function readPostcard(snapshot) {
  return readCards(snapshot)?.island ?? null;
}

export function registerPostcard(getState, getLanguage) {
  if (!cove.supports?.('actions.register')) return;
  cove.actions.register('island.postcard', async () => {
    const state = await getState();
    if (!state) return { items: [] };
    const language = getLanguage();
    const items = [postcard(state, language)];
    const latest = state.voyage?.cards[0];
    if (latest) items.push(describeTravel(latest, language).item);
    const stamps = state.mem?.festival;
    if (stamps?.some(Boolean)) items.push(describeFestival({ day: Math.max(...stamps) }, language).item);
    return { items };
  });
}
