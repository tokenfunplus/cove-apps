// The chronicle records milestones once, in game days. Older islands start at their current day.
import { season, befriend, firstFish } from './almanac.js';
import { available, areas } from './journey.js';

export const holidays = [
  [
    'Blossom picnic',
    '花见野餐会',
    'flower',
    'Scatter petals',
    '撒一阵花雨',
    'Pip came home with a petal on each ear.',
    '皮皮回家的时候，两只耳朵上各顶着一片花瓣。',
  ],
  [
    'Fireworks bay',
    '海湾烟火夜',
    'star',
    'Light the sky',
    '点亮夜空',
    'We waited for the echoes. One more sparkle came from the reef.',
    '我们等着最后一声回响，礁石那边又亮了一朵。',
  ],
  [
    'Harvest fair',
    '丰收集市',
    'carrot',
    'Begin the harvest',
    '庆祝丰收',
    'Teo kept a corner of the table empty for next year’s friends.',
    '提奥特意把桌子的一角留给明年才会认识的朋友。',
  ],
  [
    'Night of lanterns',
    '星灯之夜',
    'lamp',
    'Send up the lights',
    '放飞星灯',
    'When all the lights went up, the snow turned gold.',
    '灯一起飞起来的时候，连雪都变成了金色。',
  ],
];
// Each postcard starts a short trip through the playable islands. A made souvenir stays in the cottage.
export const tales = [
  {
    area: 'forest',
    who: 0,
    icon: 'wood',
    need: 1,
    title: ['The wishing bridge', '许愿木桥'],
    hint: [
      'Maple found a cedar plank caught in the falls. Bring it to the woods and help me carve our names on it.',
      '栗子在瀑布下捡了块杉木。来枫叶林吧，我们把名字刻在上面。',
    ],
    end: [
      'We tucked the offcut under the bridge. Pip signed with a muddy paw.',
      '我们把木片藏在桥下。皮皮用泥爪印签了名。',
    ],
  },
  {
    area: 'village',
    who: 1,
    icon: 'mushroom',
    need: 1,
    title: ['A bowl for the road', '深夜的蘑菇汤'],
    hint: [
      'A miller missed the last ferry. Bring a mushroom to the harbor. I’ll leave the stove on.',
      '水车坊的客人错过了末班船。带颗蘑菇来港口吧，我把灶火留着。',
    ],
    end: [
      'The miller shared his recipe. A bowl now waits for the last boat every night.',
      '客人留下了家传食谱。从此每晚都有一碗热汤，等着最后一班船。',
    ],
  },
  {
    area: 'beach',
    who: 2,
    icon: 'shell',
    need: 3,
    title: ['A song in a shell', '贝壳里的歌'],
    hint: [
      'The reef rings in three different notes. Find three shells with me at Pearl Bay.',
      '浅礁的风里有三个不同的音。来珍珠湾，陪我挑三枚贝壳吧。',
    ],
    end: [
      'We strung them on a fishing line. You can hear the sea even with the windows shut.',
      '我们用鱼线串起贝壳。窗户关上了，海还在唱歌。',
    ],
  },
  {
    area: 'village',
    who: 0,
    icon: 'pearl',
    need: 2,
    title: ['A light for two', '两盏月亮'],
    hint: [
      'One light for the ship, one for its reflection. Bring two pearls to Lantern Port.',
      '给船一盏灯，也给倒影一盏。带两颗珍珠来灯塔港吧。',
    ],
    end: [
      'Two lights blinked back. For a moment the ferry was sailing between two moons.',
      '两道光一闪一闪。渡船像是行驶在两轮月亮之间。',
    ],
  },
  {
    area: 'mine',
    who: 1,
    icon: 'ore',
    need: 4,
    title: ['The singing kettle', '会唱歌的水壶'],
    hint: [
      'I sketched the kettle from the hot springs. Meet me at the ridge with four iron pieces.',
      '我画下了温泉边那把水壶的样子。带四块铁矿来山脊找我。',
    ],
    end: [
      'The first whistle sounded just like the train. Maple came running with her bag.',
      '第一声汽笛响起，栗子以为火车来了，背着包就跑了过来。',
    ],
  },
  {
    area: 'pasture',
    who: 2,
    icon: 'gem',
    need: 3,
    title: ['Window seat', '靠窗的座位'],
    hint: [
      'Maple saved us a seat. Bring three crystals to Clover Hill and I’ll show you the northern sky.',
      '栗子给我们留了座。带三块水晶来三叶草山，我让你看看北方的天空。',
    ],
    end: [
      'We held the glass to the clouds and watched green ribbons dance over our own cottage.',
      '水晶映着云，小屋上空飘起了轻柔的绿丝带。',
    ],
  },
];
export const freshMemories = () => ({
  pages: Array(6).fill(0),
  festival: Array(4).fill(0),
  play: 0,
  treat: 0,
  welcomed: 0,
  stars: 0,
  best: 0,
  first: {},
  pinned: null,
});
export const milestones = [
  ['harvest', 'carrot', 'First harvest', '第一篮收成', (s) => s.album.slice(0, 3).some(Boolean)],
  ['pip', 'heart', 'Pip trusts me', '皮皮的信任', (s) => s.bond >= 5],
  ['market', 'village', 'Our first customers', '开张大吉', (s) => s.street.lastOpen > 0],
  ['letter', 'bag', 'A stamp from afar', '远方来信', (s) => s.voyage.total > 0],
  ['friend', 'flower', 'A best friend', '第一位挚友', (s) => s.friends.some((f) => f.hearts === 5)],
  ['beacon', 'lighthouse', 'A light in the fog', '灯塔重燃', (s) => s.trip.stage === 3],
  ['house', 'house', 'Room to grow', '小屋扩建', (s) => s.decor?.deck || s.decor?.sunroom],
  [
    'islands',
    'map',
    'Across seven bridges',
    '走过七座桥',
    (s) => s.trip.visited.length === Object.keys(areas).length,
  ],
];
export function record(s, previous) {
  for (const [k, , , , test] of milestones)
    if (!s.mem.first[k] && test(s) && !test(previous)) s.mem.first[k] = s.day;
  return s;
}
export function validMemories(s) {
  const m = s.mem,
    day = (d) => Number.isSafeInteger(d) && d >= 0 && d <= s.day;
  return (
    !!m &&
    Array.isArray(m.pages) &&
    m.pages.length === 6 &&
    m.pages.every((d, i) => day(d) && (!d || s.voyage.album.includes(i))) &&
    Array.isArray(m.festival) &&
    m.festival.length === 4 &&
    m.festival.every((d, i) => day(d) && (!d || (d % 7 === 0 && season(d) === i))) &&
    [m.play, m.treat, m.welcomed, m.stars].every(day) &&
    Number.isSafeInteger(m.best) &&
    m.best >= 0 &&
    m.best <= 9 &&
    (m.pinned === null ||
      (Number.isInteger(m.pinned) && s.voyage.album.includes(m.pinned) && !m.pages[m.pinned])) &&
    m.first &&
    typeof m.first === 'object' &&
    !Array.isArray(m.first) &&
    Object.entries(m.first).every(([k, d]) => day(d) && milestones.some((a) => k === a[0]))
  );
}
export const completed = (s) => s.mem.pages.filter(Boolean).length;
export const availableStory = (s, i) =>
  Number.isInteger(i) && s.voyage.album.includes(i) && !s.mem.pages[i];
export const starOpen = (s) => completed(s) >= 2;
export const festivalNow = (s) => s.day % 7 === 0 && s.mem.festival[season(s.day)] !== s.day;
export const foodForPip = (s) => firstFish(s);
export function remember(s, action, value) {
  const m = s.mem;
  switch (action) {
    case 'pin':
      if (value !== null && !availableStory(s, value)) return false;
      m.pinned = value;
      break;
    case 'story': {
      if (!availableStory(s, value) || s.room) return false;
      const { area, who, icon, need } = tales[value];
      if (s.trip.area !== area || available(s, icon) < need) return false;
      s.trip.stock[icon] -= need;
      m.pages[value] = s.day;
      if (m.pinned === value) m.pinned = null;
      befriend(s, who);
      s.actions++;
      break;
    }
    case 'party':
      if (!festivalNow(s)) return false;
      m.festival[season(s.day)] = s.day;
      if (!m.welcomed) m.welcomed = s.day;
      break;
    case 'welcome':
      if (m.welcomed) return false;
      m.welcomed = s.day;
      break;
    case 'play':
      if (m.play === s.day || s.trip.area !== 'farm') return false;
      m.play = s.day;
      s.trip.stock.shell++;
      break;
    case 'treat': {
      const i = foodForPip(s);
      if (i < 0 || m.treat === s.day || s.trip.area !== 'farm') return false;
      s.bag[i]--;
      m.treat = s.day;
      s.trip.stock.gem++;
      break;
    }
    case 'stars':
      if (!starOpen(s) || m.stars === s.day || !sailed(s.day, value)) return false;
      m.best = 9;
      m.stars = s.day;
      s.trip.stock.pearl++;
      break;
    default:
      return false;
  }
  return true;
}

// A single continuous course, no diagonal steps or repeats. Endpoints rotate daily.
const courses = [
  [6, 2],
  [0, 8],
  [8, 0],
  [2, 6],
  [6, 8],
  [0, 2],
  [8, 2],
  [2, 0],
  [0, 6],
  [8, 6],
  [6, 0],
  [2, 8],
];
export const ends = (day) => courses[(day - 1) % courses.length];
export const adjacent = (a, b) =>
  Math.abs((a % 3) - (b % 3)) + Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) === 1;
export function sailed(day, path) {
  const [a, b] = ends(day);
  return (
    Array.isArray(path) &&
    path.length === 9 &&
    path[0] === a &&
    path[8] === b &&
    new Set(path).size === 9 &&
    path.every(
      (id, i) => Number.isInteger(id) && id >= 0 && id <= 8 && (i === 0 || adjacent(path[i - 1], id)),
    )
  );
}
