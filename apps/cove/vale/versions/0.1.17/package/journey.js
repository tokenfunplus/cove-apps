import { bindChains, releaseChains, resumeChains } from './chains.js';
import { createRescue } from './rescue.js';
import { W, H } from './map.js';
import script, { chapters, endings, conversation, words as w } from './story-script.js';
export { chapters, endings };
const lines = { ...script };
function line(en, zh, ja, ko) {
  lines[en] = [zh, ja, ko];
  return en;
}
export default lines;
const travel = line(
  'Lead your hero to the marker.',
  '带英雄走到标记处。',
  '英雄を目印まで移動。',
  '영웅을 표식으로 이동하세요.',
);
const keepClose = line(
  'Clear a path. The cart follows you.',
  '清出一条路，粮车会跟紧你。',
  '道を開けると荷車が後に続きます。',
  '길을 열면 수레가 뒤따라옵니다.',
);
const hunt = line(
  'Defeat all marked enemies.',
  '击败所有标记的敌人。',
  '印の付いた敵をすべて倒そう。',
  '표시된 적을 모두 처치하세요.',
);
const goals = {
  courier: [
    line('Catch the bookkeeper', '追上账房，夺回账本', '帳簿を奪い返せ', '회계 담당자를 쫓아 장부 탈환'),
    line(
      'Slow or stun him before he calls for guards at the bridge.',
      '赶在他到桥边叫来援兵前，用减速或晕眩拦住他。',
      '橋で衛兵を呼ぶ前に減速か気絶で止めよう。',
      '다리에서 지원을 부르기 전에 둔화나 기절로 막으세요.',
    ),
  ],
  escortGuard: [
    line(
      'Take the ledger and defeat the guards',
      '夺回账本，击退援兵',
      '帳簿を奪い衛兵を倒せ',
      '장부를 되찾고 경비대 격퇴',
    ),
    line(
      'The bookkeeper reached the bridge. Defeat the whole group.',
      '账房叫来了两名守卫。击败他们就能拿到账本。',
      '橋に衛兵が二人来た。全員を倒して帳簿を取ろう。',
      '경비병 둘이 합류했습니다. 모두 물리치세요.',
    ),
  ],
  stockade: [
    line('Free both porters', '救出两名搬运工', '二人の荷運び人を救え', '짐꾼 두 명 구출'),
    line(
      'Break the gate first. The jailers will run.',
      '集中火力砸牢门。门一破，看守就会逃走。',
      '牢の扉を壊せば看守は逃げる。',
      '감옥 문을 먼저 부수면 간수가 달아납니다.',
    ),
  ],

  west: [line('Find Westwatch', '寻找西哨站', '西の哨所を探せ', '서쪽 초소 찾기'), travel],
  bridge: [w.bridge, w.hearth],
  witnesses: [w.hearth, hunt],
  east: [w.eastGate, travel],
  sentries: [
    line('Defeat the false watch', '击败假冒的守哨人', '偽の衛兵を倒せ', '가짜 경비병 처치'),
    hunt,
  ],
  cart: [w.shop, travel],
  quarry: [
    line('Bring grain to the quarry', '送粮到采石场', '採石場に食糧を届けよ', '채석장으로 곡물 운반'),
    keepClose,
  ],
  ford: [line('Reach the ice bridge', '护送粮车到冰桥', '氷の橋に着け', '얼음 다리로 이동'), keepClose],
  ambush: [
    line('Repel the ambush', '击退伏兵', '伏兵を退けよ', '매복 부대 격퇴'),
    line(
      'Keep the raiders off the cart.',
      '优先消灭袭击粮车的敌人。',
      '荷車を襲う敵を優先しよう。',
      '수레를 노리는 적부터 처치하세요.',
    ),
  ],
  rear: [line('Defend the rear of the convoy', '保护车队后方', '後方を守れ', '수레 후방 방어'), hunt],
  ovens: [
    line('Deliver the seed grain', '把种粮送到东岸', '東岸に種もみを届けよ', '동쪽 강둑에 종자 배달'),
    keepClose,
  ],
  repair: [
    line('Repair the broken axle', '修好断裂的车轴', '車軸を修理せよ', '부러진 차축 수리'),
    line(
      'Stand by the wreck for 4s.',
      '在损坏的粮车旁停留 4 秒。',
      '残骸のそばで4秒待とう。',
      '부서진 수레 곁에서 4초간 기다리세요.',
    ),
  ],
  forge: [w.fort, travel],
  keeper: [w.fort, hunt],
  pyre: [line('Find the last furnace', '找到最后的熔炉', '最後の炉を探せ', '마지막 용광로 찾기'), travel],
  flame: [line('Quench the furnace', '熄灭炉火', '炉を消せ', '용광로 끄기'), hunt],
  nest: [line('Approach the dragon’s nest', '靠近龙巢', '竜の巣へ向かえ', '고룡의 둥지로 이동'), travel],
  boss: [w.free, w.blast],
  victory: [w.decision, w.last],
};
const revived = line(
  'Revived at the last lantern.',
  '已在上一处灯火旁复活。',
  '前の灯のそばで復活した。',
  '마지막 등불 곁에서 부활했습니다.',
);
const flamesOut = w.pot;
const wheel = line('Axle repaired.', '车轴已修复。', '車軸を修理した。', '차축을 수리했습니다.');
const where = ({ x, z }) => ({ x, z });
const near = (p, dx, dz) => ({ x: p.x + dx, z: p.z + dz });

export function createJourney(tools) {
  const {
    spawn,
    order,
    openSpot,
    distance,
    fx,
    message,
    experience,
    aiMagic,
    findKind,
    get,
    updateStats,
    protect,
    eliteKinds,
    chooseAI,
  } = tools;
  const chainTools = { ...tools, task };
  const rescue = createRescue(chainTools);
  const leader = (g) => findKind(g, 0, 'hero');
  const escorts = (g) => g.entities.filter((e) => e.team === 0 && e.hp > 0 && e.companion);
  function task(g, stage, destination) {
    const s = g.story;
    s.stage = stage;
    [s.goal, s.hint] = goals[stage];
    s.waypoint = openSpot(g, destination);
    s.enemies = [];
    fx(g, 'ring', s.waypoint, '#ffdb7c', 2.4, 0.88);
  }
  function say(g, speaker, text) {
    g.story.radio = { speaker, text, until: g.time + 7.5 };
  }
  function speak(g, key) {
    g.story.dialog = conversation(g.story, key);
    g.story.radio = null;
    const h = leader(g);
    if (h) order(h);
  }
  function savePoint(g, amount = 0, coins = 0) {
    const h = leader(g);
    g.story.checkpoint = where(h);
    if (amount) experience(g, h, amount);
    g.sides[0].gold += coins;
    for (const unit of [h, ...escorts(g)]) {
      unit.hp = unit.maxHp;
      fx(g, 'heal', unit, '#b1fce5', 1.9, 0.69);
    }
    h.mana = h.maxMana;
  }
  function recruit(g, kind, slot) {
    const h = leader(g),
      s = g.story;
    const e = spawn(g, kind, 0, openSpot(g, near(h, slot % 2 ? 1.75 : -1.75, 0.9)));
    e.companion = true;
    e.slot = slot;
    const hp = 100 + 50 * s.chapter;
    e.hp = e.maxHp += hp;
    e.damage += s.chapter * 5;
    e.speed = Math.max(e.speed, 4.55);
    order(e, 'follow', h.id);
    fx(g, 'ring', e, '#ffdb7c', 1.65, 0.8);
    return e;
  }
  // Slot names persist, not entity references or active buffs. Casualties
  // return at the next checkpoint so there is always a path out of a wipe.
  function rally(g) {
    const live = escorts(g);
    g.story.party.forEach((kind, i) => {
      if (!live.some((e) => e.slot === i)) recruit(g, kind, i);
    });
  }
  function addMember(g, kind) {
    const s = g.story;
    s.party.push(kind);
    recruit(g, kind, s.party.length - 1);
  }
  function cartAt(g, p) {
    const cart = spawn(g, 'siege', 0, openSpot(g, p));
    cart.caravan = true;
    cart.damage = 0;
    cart.range = 0;
    cart.sight = 7;
    cart.speed = 3.9;
    cart.hp = cart.maxHp = (g.story.choices.share === false ? 850 : 540) + (g.difficulty === 0 ? 220 : 0);
    order(cart, 'move', null, where(cart));
    g.story.cart = cart.id;
    return cart;
  }
  function restore(g) {
    const s = g.story;
    if (!s) return;
    s.title = chapters[s.chapter].title;
    if (goals[s.stage]) [s.goal, s.hint] = goals[s.stage];
    if (s.fate) s.ending = endings[s.fate][0];
    if (s.dialog) s.dialog = conversation(s, s.dialog.key);
    if (s.stage === 'boss' && !s.chains && leader(g)) {
      g.entities = g.entities.filter((e) => e.id !== g.objectives.boss.id);
      bindChains(g, chainTools);
    }
  }
  function init(g, carry) {
    const chapter = carry?.chapter ?? 0;
    const h = leader(g),
      side = g.sides[0];
    g.objectives.sites = [];
    g.objectives.boss.at = 1e9;
    g.story = {
      chapter,
      title: chapters[chapter].title,
      stage: '',
      goal: '',
      hint: '',
      waypoint: null,
      dialog: null,
      ending: null,
      party: [...(carry?.party ?? [])],
      cart: null,
      enemies: [],
      choices: { ...carry?.choices },
      checkpoint: where(h),
      heroId: h.id,
      breakdowns: carry?.breakdowns ?? 0,
      elapsed: carry?.elapsed ?? 0,
    };
    if (carry) {
      const { inventory, mastery, relics } = carry.side;
      Object.assign(side, carry.side, {
        inventory: [...inventory],
        reserve: [...(carry.side.reserve ?? Array(6).fill(null))],
        charges: { ...carry.side.charges },
        mastery: { ...mastery },
        growth: carry.side.growth ? structuredClone(carry.side.growth) : undefined,
        relics: [...relics],
      });
      Object.assign(h, carry.hero);
      updateStats(g, h);
      h.hp = Math.min(h.maxHp, carry.hero.hp);
      h.mana = Math.min(h.maxMana, carry.hero.mana);
    } else {
      side.gold = g.difficulty === 0 ? 235 : 135;
      side.wood = 0;
      side.inventory[0] = 'health';
      side.inventory[1] = 'mana';
    }
    if (g.difficulty === 0) protect(h, 165, g.time, 22);
    rally(g);
    if (chapter === 0) {
      task(g, 'west', { x: 25, z: 31 });
      speak(g, 'start');
    } else if (chapter === 1) {
      const c = cartAt(g, { x: 20, z: 65 });
      task(g, 'cart', c);
      say(g, 'mia', w.arrival);
    } else {
      task(g, 'forge', { x: 44, z: 44 });
      say(g, 'pip', w.rift);
    }
  }
  function nextChapter(g) {
    const s = g.story,
      h = leader(g);
    const { inventory, gold, wood, mastery, kills, camps, heroDeaths, relics } = g.sides[0];
    const { level, xp, nextXp, hp, mana } = h;
    const chapter = s.chapter + 1;
    const carry = {
      chapter,
      choices: { ...s.choices },
      party: [...s.party],
      breakdowns: s.breakdowns,
      elapsed: s.elapsed + g.time,
      hero: { level, xp, nextXp, hp, mana },
      side: {
        inventory: [...inventory],
        reserve: [...(g.sides[0].reserve ?? Array(6).fill(null))],
        charges: { ...g.sides[0].charges },
        gold,
        wood,
        growth: g.sides[0].growth ? structuredClone(g.sides[0].growth) : undefined,
        mastery: { ...mastery },
        kills,
        camps,
        heroDeaths: heroDeaths || 0,
        relics: [...relics],
      },
    };
    s.transition = { map: chapters[chapter].map, carry };
    return s.transition;
  }
  function ambush(g, stage, kinds, center, fromWest = false) {
    const s = g.story;
    task(g, stage, center);
    const cart = get(g, s.cart);
    const main = leader(g);
    const target = stage === 'ambush' && s.choices.decoy ? main : cart || main;
    const list = g.difficulty === 2 ? [...kinds, 'archer'] : kinds;
    for (const [i, kind] of list.entries()) {
      const sign = fromWest ? -1 : 1;
      const p = openSpot(
        g,
        near(center, sign * (3.5 + 1.2 * (i % 2)), (i - (list.length - 1) * 0.5) * 1.65),
      );
      const e = spawn(g, kind, 1, p);
      e.raider = true;
      if (kind === 'hero') {
        e.level = [3, 4, 5][g.difficulty];
        chooseAI(e, g.sides[1]);
        updateStats(g, e);
        e.mana = e.maxMana;
        s.captain = e.id;
        e.storyRole = 'baron';
      }
      e.hp = e.maxHp = Math.round(e.maxHp * [0.73, 1, 1.16][g.difficulty]);
      e.damage = Math.round(e.damage * [0.78, 1, 1.12][g.difficulty]);
      if (stage === 'rear' && s.choices.decoy === false) e.hp = Math.ceil(e.hp / 2);
      s.enemies.push(e.id);
      order(e, 'attack', target.id);
      e.focus = target.id;
      fx(g, 'ring', e, '#f47745', 1.32, 0.87);
    }
    s.waypoint = where(get(g, s.enemies[0]));
  }
  function choose(g, index) {
    const s = g.story;
    const key = s.dialog?.key;
    if (!Number.isInteger(index) || !s.dialog || index < 0 || index >= s.dialog.choices.length) return null;
    s.dialog = null;
    switch (key) {
      case 'start':
      case 'arrival':
      case 'rift':
        break;
      case 'west':
        s.choices.proof = index === 0;
        addMember(g, index === 0 ? 'archer' : 'guard');
        rescue.begin(g);
        break;
      case 'lamp':
        task(g, 'east', { x: 65, z: 43 });
        break;
      case 'east':
      case 'delivered':
        return nextChapter(g);
      case 'choice': {
        s.choices.share = index === 0;
        if (index === 0) task(g, 'quarry', { x: 37, z: 69 });
        else {
          const c = get(g, s.cart);
          c.hp = c.maxHp += 310;
          g.sides[0].gold += 180;
          task(g, 'ford', { x: 53, z: 48 });
        }
        break;
      }
      case 'rescue':
        addMember(g, 'archer');
        task(g, 'ford', { x: 53, z: 48 });
        break;
      case 'ford':
        s.choices.decoy = index === 0;
        if (s.choices.decoy) protect(leader(g), 180, g.time, 10);
        ambush(g, 'ambush', ['guard', 'guard', 'archer'], get(g, s.cart));
        break;
      case 'forge':
        s.choices.quench = index === 0;
        if (index === 0) task(g, 'pyre', { x: 49, z: 58 });
        else task(g, 'nest', { x: 60, z: 44 });
        break;
      case 'chains':
        bindChains(g, chainTools);
        break;
      case 'decision':
        s.choices.publish = index === 0;
        s.fate = index === 0 ? (s.choices.proof ? 'trial' : 'star') : s.choices.share ? 'flags' : 'harvest';
        s.ending = endings[s.fate][0];
        speak(g, 'ending');
        break;
      case 'ending':
        g.winner = 0;
        break;
    }
    return null;
  }
  function kill(g, e) {
    const s = g.story;
    if (e.kind === 'hero') {
      if (e.team === 0) g.sides[0].respawn = 6;
      else g.sides[1].respawn = 0;
    }
    if (e.caravan) {
      s.cart = null;
      s.breakdowns++;
      // While the axle is broken, travel orders must lead to the wreck,
      // even if a surviving raider has wandered away from the encounter.
      s.repair = { at: where(e), time: 0, stage: s.stage, waypoint: s.waypoint, enemies: s.enemies };
      s.enemies = [];
      s.stage = 'repair';
      s.waypoint = where(e);
      [s.goal, s.hint] = goals.repair;
    }
  }
  function trackCart(g, h, dt) {
    const s = g.story;
    if (s.repair) {
      const fix = s.repair;
      fix.time = distance(h, fix.at) < 3 ? fix.time + dt : 0;
      if (fix.time >= 4 - 1e-7) {
        cartAt(g, fix.at);
        s.stage = fix.stage;
        [s.goal, s.hint] = goals[fix.stage];
        s.waypoint = fix.waypoint;
        s.enemies = fix.enemies ?? [];
        delete s.repair;
        message(g, wheel);
      }
      return;
    }
    const c = get(g, s.cart);
    if (!c) return;
    if (s.stage === 'cart') s.waypoint = where(c);
    // Travel to the hero's last position. Stop advancing beyond the current
    // road marker and let the hero return for it before starting a battle.
    if (s.nextCartUpdate > g.time && c.order === 'move') return;
    s.nextCartUpdate = g.time + 0.58;
    const walking = ['quarry', 'ford', 'ovens'].includes(s.stage);
    const close = distance(h, s.waypoint) <= 3.25;
    const destination = walking && close ? s.waypoint : walking && distance(c, h) > 3.2 ? h : c;
    if (c.order !== 'move' || distance(c.dest, destination) > 1.1)
      order(c, 'move', null, where(destination));
  }
  function reunite(g, h) {
    const s = g.story;
    if (h.id === s.heroId) return;
    s.heroId = h.id;
    Object.assign(h, openSpot(g, s.checkpoint));
    fx(g, 'heal', h, '#94ffe8', 3);
    message(g, revived);
    rally(g);
    for (const ally of escorts(g)) {
      Object.assign(ally, openSpot(g, near(h, ally.slot % 2 ? -1.4 : 1.4, 1)));
      order(ally, 'follow', h.id);
    }
    const target = get(g, g.objectives.boss.id);
    if (target && s.chains) resumeChains(g, chainTools);
  }
  function allies(g, h) {
    const s = g.story;
    if (s.thinkAt > g.time) return;
    s.thinkAt = g.time + 0.42;
    const enemy = get(g, s.captain);
    if (enemy && h) {
      enemy.focus = h.id;
      aiMagic(g, enemy);
    }
    for (const ally of escorts(g)) {
      if (!h) {
        order(ally, 'hold');
        continue;
      }
      const target = get(g, s.repair?.enemies?.[0] ?? s.enemies[0]);
      if (distance(ally, h) > 11) order(ally, 'move', null, where(h));
      else if (target && distance(h, target) < 11) {
        if (ally.target !== target.id) order(ally, 'attack', target.id);
      } else if (ally.order !== 'follow' || ally.target !== h.id) order(ally, 'follow', h.id);
    }
  }
  function complete(g, h) {
    const s = g.story;
    switch (s.stage) {
      case 'witnesses':
        savePoint(g, 100, 55);
        rally(g);
        say(g, 'pip', w.lamp);
        const brother = spawn(g, 'archer', 0, openSpot(g, near(h, 1.9, 0)));
        Object.assign(brother, { storyRole: 'pip', companion: true, slot: -4 });
        order(brother, 'follow', h.id);
        task(g, 'east', { x: 65, z: 43 });
        break;
      case 'sentries':
        savePoint(g, 130, 75);
        speak(g, 'east');
        break;
      case 'ambush':
        say(g, 'pip', w.behind);
        ambush(g, 'rear', ['archer', 'guard'], get(g, s.cart), true);
        break;
      case 'rear':
        savePoint(g, 155, 55);
        rally(g);
        say(g, 'mia', w.clear);
        task(g, 'ovens', { x: 95, z: 33 });
        break;
      case 'keeper':
        savePoint(g, 180, 100);
        rally(g);
        speak(g, 'forge');
        break;
      case 'flame':
        savePoint(g, 190, 75);
        rally(g);
        message(g, flamesOut);
        say(g, 'pip', w.cooled);
        task(g, 'nest', { x: 60, z: 44 });
        break;
      case 'boss':
        if (s.chains) releaseChains(g, chainTools);
        task(g, 'victory', h);
        speak(g, 'decision');
        break;
    }
  }
  function tick(g, dt) {
    const s = g.story;
    if (s.dialog || s.transition) return;
    const h = leader(g);
    if (h) reunite(g, h);
    allies(g, h);
    if (!h) return;
    trackCart(g, h, dt);
    if (s.stage === 'repair') return;
    if (['courier', 'escortGuard', 'stockade'].includes(s.stage)) {
      if (rescue.tick(g, h)) {
        task(g, 'bridge', { x: W / 2, z: H / 2 });
        savePoint(g, 20, 20);
        say(g, 'mia', s.choices.proof ? w.caught : w.saved);
      }
      return;
    }
    if (s.enemies.length || (s.stage === 'boss' && s.chains)) {
      s.enemies = s.enemies.filter((id) => get(g, id));
      const e = get(g, s.enemies[0]);
      if (e) {
        s.waypoint = where(e);
        return;
      }
      if (s.stage === 'boss' && s.chains && !s.chains.released) return;
      complete(g, h);
      return;
    }
    const cart = get(g, s.cart);
    if (distance(h, s.waypoint) > 3 || (cart && distance(cart, s.waypoint) > 3.8)) return;
    switch (s.stage) {
      case 'west':
        savePoint(g, 70, 40);
        speak(g, 'west');
        break;
      case 'bridge':
        ambush(g, 'witnesses', ['guard', 'archer'], s.waypoint);
        break;
      case 'east':
        ambush(g, 'sentries', ['guard', 'archer', 'guard'], s.waypoint);
        break;
      case 'cart':
        savePoint(g, 75, 40);
        speak(g, 'choice');
        break;
      case 'quarry':
        savePoint(g, 95);
        say(g, 'mia', w.rescued);
        addMember(g, 'archer');
        task(g, 'ford', { x: 53, z: 48 });
        break;
      case 'ford':
        savePoint(g, 80);
        rally(g);
        speak(g, 'ford');
        break;
      case 'ovens':
        savePoint(g, 150, 90);
        speak(g, 'delivered');
        break;
      case 'forge':
        g.sides[1].hero = g.sides[0].hero === 8 ? 17 : 8;
        g.sides[1].race = 3;
        ambush(g, 'keeper', ['hero', 'guard', 'archer'], s.waypoint);
        break;
      case 'pyre':
        ambush(g, 'flame', ['brute', 'archer', 'guard'], s.waypoint);
        break;
      case 'nest':
        savePoint(g, 110, 70);
        rally(g);
        addMember(g, eliteKinds[g.sides[0].race]);
        speak(g, 'chains');
        break;
    }
  }
  return { init, tick, kill, choose, restore };
}
