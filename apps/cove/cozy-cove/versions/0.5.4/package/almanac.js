import { spare, firstFish } from './supplies.js';
// All progress lives with the island. Trips can finish in real time or by sleeping in game.
export const season = (day) => Math.floor((day - 1) / 7) % 4;
export const seasons = [
  ['Spring', '春季', 'carrot'],
  ['Summer', '夏季', 'berry'],
  ['Autumn', '秋季', 'flower'],
  ['Winter', '冬季', 'fish'],
];
export const friends = [
  ['Mira', '米拉', 2, 'Lighthouse keeper', '灯塔管理员'],
  ['Teo', '提奥', 0, 'Harbor cook', '港口厨师'],
  ['Nell', '内尔', 1, 'Ferry painter', '渡船画师'],
];
export const freshFriends = () => [0, 1, 2].map(() => ({ hearts: 0, gift: 0, visit: 0 }));
export const visitorOf = (s) => (s.day - 1) % 3;
export function hangOut(s, who) {
  if (s.room || s.trip.area !== 'farm' || who !== visitorOf(s) || s.friends[who].visit === s.day)
    return false;
  s.friends[who].visit = s.day;
  if (who === 0) {
    const days = [1, 2, 3];
    for (const p of s.plots)
      if (p && !p.wet && p.age < days[p.kind]) {
        p.wet = true;
        s.watered++;
      }
  } else if (who === 1) s.trip.stock.apple++;
  else s.trip.stock.shell++;
  befriend(s, who);
  s.actions++;
  return true;
}
export const freshVoyage = () => ({ album: [], cards: [], away: null, unread: false, total: 0 });
export const destinations = [
  [
    'Maple Falls',
    '枫糖瀑布',
    'wood',
    'I ate on the warmest rock. The waterfall ate the crumbs.',
    '我挑了块最暖的石头吃午饭。剩下的面包屑，全被瀑布吃掉了。',
  ],
  [
    'Firefly Mill',
    '萤火水车',
    'mushroom',
    'I lost my way at dusk. A hundred little lights walked me home.',
    '天黑时我迷了路。一百盏小灯陪我走到了家。',
  ],
  [
    'Glasswater Reef',
    '琉璃浅礁',
    'shell',
    'A hermit crab tried on my lunch box. It was a little too big.',
    '一只寄居蟹试了试我的饭盒。好像大了一点。',
  ],
  [
    'Moon Ferry',
    '月光渡口',
    'pearl',
    'The skipper let me ring the bell. I rang it once for you.',
    '船长让我摇了摇船铃。最后那一声是给你的。',
  ],
  [
    'Quartz Springs',
    '石英温泉',
    'ore',
    'Steam curled my whiskers. I hope you still recognize me.',
    '热气把我的胡须烫卷了。你还认得出我吧？',
  ],
  [
    'Aurora Express',
    '极光夜车',
    'gem',
    'I saved you a window seat. Next time, let’s ride all the way to the stars.',
    '我给你留了靠窗的位置。下次我们一起坐到星星那里吧。',
  ],
];
// Route is suggested by the picnic. The actual scene is a surprise until the return.
export const lunches = [
  ['Pocket roll', '小面包', 'forest', 'Maple trail', '枫林小径', 1],
  ['Fish parcel', '烤鱼包', 'beach', 'Island ferry', '海岛渡船', 1],
  ['Berry tart', '莓果挞', 'mine', 'Mountain railway', '山间铁路', 2],
];
export { firstFish } from './supplies.js';
export function canPack(s, k) {
  return (
    !s.voyage.away &&
    !s.voyage.unread &&
    (k === 0 || (k === 1 && firstFish(s) >= 0) || (k === 2 && spare(s, 1) > 0))
  );
}
const int = (v) => Number.isSafeInteger(v) && v >= 0;
export function validLife(s) {
  const v = s.voyage,
    a = v?.away;
  const slot = (i) => int(i) && i < 6;
  return (
    Array.isArray(s.friends) &&
    s.friends.length === 3 &&
    s.friends.every(
      (f) =>
        f &&
        int(f.hearts) &&
        f.hearts <= 5 &&
        int(f.gift) &&
        f.gift <= s.day &&
        int(f.visit) &&
        f.visit <= s.day,
    ) &&
    v &&
    int(v.total) &&
    typeof v.unread === 'boolean' &&
    Array.isArray(v.album) &&
    Array.isArray(v.cards) &&
    v.album.length <= 6 &&
    v.total >= v.album.length &&
    (!v.unread || (v.total > 0 && !a)) &&
    v.album.length === v.cards.length &&
    new Set(v.album).size === v.album.length &&
    (v.total === 0) === (v.cards.length === 0) &&
    v.album.every(
      (id, i) =>
        slot(id) &&
        v.cards[i]?.id === id &&
        int(v.cards[i].day) &&
        v.cards[i].day > 0 &&
        v.cards[i].day <= s.day &&
        [1, 2].includes(v.cards[i].qty),
    ) &&
    (a === null ||
      (a && slot(a.id) && int(a.back) && a.back > s.day && a.back <= s.day + 2 && int(a.due)))
  );
}
export function setSail(s, lunch, now, roll, fishIndex = firstFish(s)) {
  if (!canPack(s, lunch) || !int(now) || !Number.isFinite(roll) || roll < 0 || roll >= 1) return false;
  if (lunch === 1) {
    if (!Number.isInteger(fishIndex) || fishIndex < 3 || !spare(s, fishIndex)) return false;
    s.bag[fishIndex]--;
  }
  if (lunch === 2) s.bag[1]--;
  const v = s.voyage,
    nights = lunches[lunch][5];
  const pair = [2 * lunch, 2 * lunch + 1];
  const missing = pair.filter((i) => !v.album.includes(i));
  const choices = missing.length ? missing : pair;
  v.away = {
    id: choices[Math.floor(roll * choices.length)],
    back: s.day + nights,
    due: now + nights * 15 * 60000,
  };
  return true;
}
export function land(s, now = 0) {
  const v = s.voyage,
    a = v.away;
  if (!a || !int(now) || (s.day < a.back && now < a.due)) return false;
  const id = a.id,
    qty = s.friends[2].hearts >= 2 ? 2 : 1;
  s.trip.stock[destinations[id][2]] += qty;
  const cards = v.cards.filter((c) => c.id !== id);
  v.cards = [{ id, day: s.day, qty }, ...cards];
  v.album = v.cards.map((c) => c.id);
  v.away = null;
  v.unread = true;
  v.total++;
  return true;
}
export function befriend(s, i) {
  const f = s.friends[i];
  if (f.hearts >= 5) return;
  f.hearts++;
  if (f.hearts === 5) {
    s.coins += 40;
    s.sold += 40;
  }
}
export function giveGift(s, i) {
  if (!Number.isInteger(i) || !friends[i]) return false;
  const index = friends[i][2],
    f = s.friends[i];
  if (f.gift === s.day || f.hearts >= 5 || !spare(s, index)) return false;
  s.bag[index]--;
  f.gift = s.day;
  befriend(s, i);
  return true;
}
