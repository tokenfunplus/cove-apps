import { festivalNow, tales, holidays } from './memories.js';
import { season, visitorOf, friends } from './almanac.js';
import { translate } from './i18n.js';
import { request, items, plotAction, catchLimit, availableFish, crops as seeds } from './island.js';
import { areas, resources, stages, available, nodes } from './journey.js';

// The same button takes one deliberate step. It never spends supplies, changes day,
// or delivers goods without first showing exactly what the next tap will do.
export function nextStep(s) {
  const t = s.trip;
  const zh = s.lang === 'zh';
  const say = (en, cn) => (zh ? cn : en);
  const route = (key, picture, title, detail) => ({ key, picture, title, detail });
  const nameOf = (text) => translate(text, s.lang || 'en');
  const go = (id, detail) =>
    route(
      'go:' + id,
      areas[id].icon,
      say('Visit ' + areas[id].name, '前往' + nameOf(areas[id].name)),
      detail,
    );
  const bed = (kind, action) =>
    s.plots.findIndex((p, i) => p?.kind === kind && plotAction(s, i) === action);

  if (s.voyage.unread)
    return route(
      'life:trips',
      'book',
      say('Maple is back!', '栗子回来啦！'),
      say('Open a new postcard', '拆开新的明信片'),
    );
  if (s.mem.pinned !== null) {
    const i = s.mem.pinned,
      tale = tales[i];
    const n = available(s, tale.icon),
      src = resources[tale.icon];
    if (
      n < tale.need &&
      Object.keys(nodes).some((id) => nodes[id] === tale.icon && !t.gathered.includes(id))
    ) {
      if (s.room || t.area !== src.area) return go(src.area, say(...tale.title));
      return route(
        'find:' + tale.icon,
        tale.icon,
        say(src.verb, '采集' + nameOf(src.name)),
        say(...tale.title) + ' · ' + n + '/' + tale.need,
      );
    }
    if (n >= tale.need && (s.room || t.area !== tale.area)) return go(tale.area, say(...tale.title));
    return route(
      (n >= tale.need ? 'tide:meet:' : 'tide:story:') + i,
      tale.icon,
      say(...tale.title),
      n >= tale.need
        ? say('Finish the story', '完成奇遇')
        : nameOf(resources[tale.icon].name) + ' · ' + n + '/' + tale.need,
    );
  }
  if (festivalNow(s))
    return route(
      'tide:party',
      'star',
      say(...holidays[season(s.day)].slice(0, 2)),
      say('Tonight only · Join in', '今日限定 · 参加庆典'),
    );
  if (s.room)
    return route(
      'rest',
      'moon',
      say('Plan tomorrow', '准备过夜'),
      say('See what will grow', '查看明天的收成'),
    );
  if (t.area === 'farm' && s.voyage.away && s.friends[visitorOf(s)].visit !== s.day) {
    const i = visitorOf(s),
      [name, cn] = friends[i];
    return route(
      'life:visit',
      'heart',
      say('Join ' + name, '和' + cn + '一起'),
      [
        say('Tend the garden', '照料菜园'),
        say('Share a picnic', '草地野餐'),
        say('Paint by the shore', '海边写生'),
      ][i],
    );
  }
  if (!s.delivered && t.area === 'farm') {
    const { index, reward, from } = request(s);
    const guest = from.split(',')[0];
    const name = nameOf(guest);
    const item = items[index];
    if (s.bag[index])
      return route(
        'give',
        item.icon,
        say('Deliver to ' + name, '交给' + name),
        say(item.name + '  →  +' + reward + ' coins', nameOf(item.name) + '  →  +' + reward + ' 金币'),
      );
    const commission = say(
      'For ' + name + '  ·  +' + reward + ' coins',
      name + '的委托  ·  +' + reward + ' 金币',
    );
    const canCatch = Array.from(
      { length: catchLimit - s.caught },
      (_, i) => availableFish({ ...s, caught: s.caught + i }) + seeds.length,
    ).includes(index);
    if (canCatch) return route('fish', 'rod', say('Fish at the jetty', '去码头钓鱼'), commission);
    const at = bed(index, 'harvest');
    if (at >= 0)
      return route(
        'plot' + at,
        item.icon,
        say('Pick a ' + item.name.toLowerCase(), '收获' + nameOf(item.name)),
        commission,
      );
  }
  if (t.area === 'farm' && s.street.lastOpen === 0 && s.coins >= 14)
    return route(
      'life:pier',
      'village',
      say('Open the boardwalk', '经营商街'),
      say('Try a park by the café', '试试在咖啡馆旁建公园'),
    );
  if (t.area === 'farm' && !s.voyage.away && !s.voyage.total && s.street.lastOpen > 0)
    return route(
      'life:trips',
      'bag',
      say('Pack for Maple', '准备旅粮'),
      say('Send the mail boat', '送栗子去旅行'),
    );
  if (t.area === 'farm' && s.day % 7 === 0 && s.street.lastOpen !== s.day)
    return route(
      'life:pier',
      'village',
      say('Harbor festival', '海港庆典'),
      say('3 extra guests today', '今天多 3 位客人'),
    );
  const stage = stages[t.stage];
  const goal = stage && nameOf(stage.name);
  if (stage) {
    const missing = Object.keys(stage.cost).filter((k) => available(s, k) < stage.cost[k]);
    if (!missing.length)
      return t.area === 'village'
        ? route('find:keeper', 'lighthouse', goal, say('Visit Mira at the beacon', '去灯塔找米拉'))
        : go('village', goal);
    const ready = missing.filter((k) =>
      k === 'flower'
        ? bed(2, 'harvest') >= 0
        : Object.keys(nodes).some((id) => nodes[id] === k && !t.gathered.includes(id)),
    );
    const where = (k) => (k === 'flower' ? 'farm' : resources[k].area);
    const k = ready.find((k) => where(k) === t.area) || ready[0];
    if (k) {
      const what = nameOf(resources[k]?.name || 'Sunflower');
      const detail = say('Beacon', '灯塔') + ' · ' + what + '  ' + available(s, k) + '/' + stage.cost[k];
      if (where(k) !== t.area) return go(where(k), detail);
      const verb = say(
        resources[k]?.verb || 'Pick a sunflower',
        {
          wood: '收集木材',
          ore: '开采铁矿',
          wool: '剪羊毛',
          shell: '拾贝壳',
          gem: '开采水晶',
          pearl: '沙滩寻宝',
          flower: '收获向日葵',
        }[k],
      );
      return route(k === 'flower' ? 'plot' + bed(2, 'harvest') : 'find:' + k, k, verb, detail);
    }
    if (missing.includes('flower')) {
      if (t.area !== 'farm') return go('farm', say('Grow a sunflower', '种一株向日葵'));
      const water = bed(2, 'water');
      if (water >= 0)
        return route('plot' + water, 'water', say('Water a sunflower', '给向日葵浇水'), goal);
      if (!s.plots.some((p) => p?.kind === 2)) {
        const empty = s.plots.indexOf(null);
        if (empty < 0)
          return route('garden', 'flower', say('Make space for a flower', '给向日葵腾出空地'), goal);
        if (s.coins < items[2].cost)
          return route('market', 'bag', say('Save 8 coins for seeds', '攒够 8 金币买种子'), goal);
        if (s.seed !== 2)
          return route('seeds', 'seeds', say('Choose sunflower seeds', '选择向日葵种子'), goal);
        return route(
          'plot' + empty,
          'flower',
          say('Plant a sunflower', '种向日葵'),
          say('Costs 8 coins', '花费 8 金币'),
        );
      }
    }
    return t.area === 'farm'
      ? route(
          'rest',
          'moon',
          say('Plan tomorrow', '准备过夜'),
          say('Supplies return at dawn', '天亮后可再次采集'),
        )
      : go('farm', say('Rest to refresh supplies', '休息后可再次采集'));
  }
  if (t.area === 'farm' && !s.pet)
    return route(
      'pet',
      'heart',
      say('Pet Pip', '摸摸皮皮'),
      say('The beacon is shining!', '灯塔已经点亮！'),
    );
  return route(
    'log',
    'book',
    say('Read your island log', '查看海岛日记'),
    say('Beacon lit · +18 each dawn', '灯塔已亮 · 每天 +18 金币'),
  );
}
