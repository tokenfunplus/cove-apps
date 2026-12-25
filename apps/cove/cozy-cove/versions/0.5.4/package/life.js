import {
  visitorOf,
  season,
  seasons,
  canPack,
  firstFish,
  destinations,
  lunches,
  friends,
} from './almanac.js';
import { shops, menus, previewStreet, buildLock, renovation } from './street.js';
import { tales, holidays } from './memories.js';
import { spare, reserved } from './supplies.js';
import { crops, items } from './island.js';
import { areas, resources } from './journey.js';
import { icon } from './icons.js';
import { translate } from './i18n.js';
import { travelArt } from './travel-art.js';

const shopsUI = {
  park: ['Park', '小公园', 'plant'],
  bakery: ['Bakery', '面包房', 'pie'],
  cafe: ['Café', '咖啡馆', 'soup'],
  florist: ['Florist', '花店', 'flower'],
  inn: ['Inn', '旅店', 'house'],
  fish: ['Fish bar', '烤鱼铺', 'skewer'],
};
const dishes = {
  plain: ['House tea', '海风茶', 'soup'],
  carrot: ['Carrot soup', '胡萝卜汤', 'carrot'],
  berry: ['Berry cake', '草莓蛋糕', 'berry'],
  fish: ['Grilled fish', '烤鱼串', 'fish'],
  apple: ['Apple pie', '苹果派', 'apple'],
};
const voices = [
  [
    'The beam reaches the far reef when it’s clear. Can you see it from home?',
    '天气好时，灯光能照到最远的礁石。你从家里也能看见吗？',
    'I marked a seam of iron for you. Try the first rock on the ridge.',
    '我帮你标出了铁矿脉。试着敲开山脊的第一块矿石。',
    'Last night I left the light on until I saw your window glow.',
    '昨晚一直等到你家的窗户亮了，我才熄灯。',
  ],
  [
    'Kitchen’s open! What’s growing behind your house?',
    '厨房开张了！你家屋后种了什么？',
    'Your carrots have made it onto the menu. We’ll split the tips!',
    '你的胡萝卜上菜单啦，小费咱俩分！',
    'I keep two bowls warm now. One for you and one for Pip.',
    '我总给你们留两碗热汤。你一碗，皮皮一碗。',
  ],
  [
    'My ferry is missing a splash of red. Maybe a little strawberry paint?',
    '我的渡船还缺一抹红。要不试试草莓颜料？',
    'I stitched another pocket onto Maple’s satchel. Look inside!',
    '我给栗子的挎包多缝了个口袋，瞧瞧里面有什么！',
    'I painted your cottage on the bow. Now every tide brings us home.',
    '我把你家小屋画上了船头。每次潮起，都像是在回家。',
  ],
];
const $ = (id) => document.getElementById(id);
const photoIcon = `<svg aria-hidden="true" viewBox="0 0 48 48" width="36" height="36" stroke="#563b2d" stroke-width="2.3" stroke-linejoin="round"><g transform="rotate(-9 24 24)"><rect x="4" y="9" width="40" height="31" rx="5" fill="#fff6d4"/><path fill="#ffd483" d="m5 12 19 15 19-15v24l-2 3H7l-2-3Z"/><path fill="none" d="m6 37 14-13m22 13L28 24"/><path fill="#fff9e5" d="m15 22-1-9 7 4h6l7-4-1 9q5 12-9 12T15 22Z"/><path fill="#b25a3b" stroke="none" d="M15 15l7 4-1 8-5 1-1-4z"/><path fill="#ed8c45" stroke="none" d="m33 15-7 4 4 3h2z"/><path d="M19 24v2m10-2v2m-6 2 1 1 1-1" stroke-linecap="round"/></g></svg>`;

export function lifeUI({ get, view, sheet, row, primary, dialog, commit, say, sfx, toast, notice }) {
  const l = (r) => say(r[0], r[1]);
  const tr = (x) => translate(x, get().lang || 'en');
  const money = (n) => '<b>' + icon('coin', 19) + n + '</b>';
  const text = (x) => '<p>' + x + '</p>';
  const panel = (title, pic, body) =>
    sheet(title, pic, '<div data-local class="living">' + body + '</div>');
  const task = (key, label, off = false) => primary('life:' + key, label, off);
  const tile = (key, img, title, sub, tail = '', off = false) =>
    row('life:' + key, img, title, sub, tail, '', off);
  const shopName = (id) => l(shopsUI[id]);
  const seasonName = () => l(seasons[season(get().day)]);
  const title = () => say('Boardwalk', '栈桥商街');
  const back = () => task('back', say('Back to the pier', '回到栈桥'));
  const area = $('pier'),
    pads = $('lots');
  let move = -1;
  function countVisitors(n) {
    return say(n + (n === 1 ? ' guest' : ' guests'), n + ' 位客人');
  }
  function guests(n) {
    return (n > 0 ? '+' : '') + countVisitors(n);
  }
  const stage = (rank) => say('Rank ' + rank, rank + ' 星');
  // Once the doors close, evaluate moves against the next opening day.
  function planning() {
    const s = get();
    return s.street.lastOpen === s.day ? { ...s, day: s.day + 1 } : s;
  }
  const partners = (p, id) =>
    p.pairs.filter((pair) => pair.includes(id)).map((pair) => pair.find((k) => k !== id));
  const upgradeName = (level) => (level === 1 ? say('Lanterns', '花灯') : say('Gold pennant', '鎏金旗'));
  const periodName = (p) =>
    (get().street.lastOpen !== get().day ? say('Today', '今天') : say('Tomorrow', '明天')) +
    ' · ' +
    l(seasons[p.season]);
  function pierRefresh() {
    const s = planning(),
      st = s.street,
      p = previewStreet(s);
    $('pierTitle').innerHTML =
      icon('village', 32) +
      '<span>' +
      title() +
      '<small>' +
      stage(st.rank) +
      ' · ' +
      (p.nextRank ? st.visitors + '/' + p.nextRank : st.visitors) +
      ' ' +
      say('visits', '人次') +
      '</small></span>';
    $('pierCash').innerHTML = icon('coin', 23) + s.coins;
    $('pierBack').innerHTML = icon('house', 25) + say('Back', '返回');
    const done = st.lastOpen === get().day;
    const timing = (done ? say('Tomorrow · ', '明天 · ') : '') + l(seasons[p.season]);
    const hint =
      move >= 0
        ? say('Swap for free · Guest change shown', '免费搬迁 · 数字为客流变化')
        : p.base === 1
          ? say('Pair the café with a ', '咖啡馆旁建') +
            shopName(partners(p, 'cafe').includes('park') ? 'park' : 'bakery') +
            ' +2'
          : say(p.links.length + '/7 pairs', p.links.length + '/7 组搭配') +
            (p.tourists ? ' · ' + say(p.tourists + ' by boat', p.tourists + ' 位慕名游客') : '');
    $('pierHint').textContent =
      timing + ' · ' + hint + (p.festival ? say(' · Festival +3', ' · 庆典 +3') : '');

    $('pierInfo').innerHTML = icon('book', 24) + say('Guide', '指南');
    $('pierTrade').dataset.do = move >= 0 ? 'life:cancel' : 'life:menu';
    $('pierTrade').innerHTML =
      move >= 0
        ? say('Cancel move', '取消移动')
        : done
          ? say('Today’s sales', '今日营业额') + ' · ' + money(st.lastCoins)
          : say('Open shop', '开门营业') + ' · ' + countVisitors(p.visitors);
    st.lots.forEach((type, i) => {
      let b = pads.children[i];
      if (!b) {
        b = document.createElement('button');
        b.dataset.do = 'life:lot:' + i;
        pads.append(b);
      }
      let label = type ? shopName(type) : say('Build', '建造');
      let bonus = '';
      if (move >= 0 && move !== i) {
        const lots = st.lots.slice();
        [lots[move], lots[i]] = [lots[i], lots[move]];
        const diff = previewStreet({ ...s, street: { ...st, lots } }).visitors - p.visitors;
        bonus = ' ' + (diff >= 0 ? '+' : '') + diff;
      }
      const level = st.upgrades[i];
      b.className =
        'lot' +
        (type ? ' built' : ' vacant') +
        (move === i ? ' selected' : '') +
        (bonus && Number(bonus) > 0 ? ' improve' : bonus && Number(bonus) < 0 ? ' decrease' : '');
      b.innerHTML =
        '<span>' +
        (type || move >= 0 ? '' : '＋ ') +
        (!type && move >= 0 ? say('Move', '搬到') : label) +
        bonus +
        (move < 0 && level ? '<i aria-hidden="true">' + '★'.repeat(level) + '</i>' : '') +
        '</span>';
      b.setAttribute(
        'aria-label',
        say('Lot ' + (i + 1) + ', ', '地块 ' + (i + 1) + '，') +
          label +
          (level ? ' · ' + upgradeName(level) : '') +
          (bonus ? ' · ' + bonus + say(' guests', ' 位客人') : ''),
      );
    });
  }
  function position(anchor) {
    for (let i = 0; i < pads.children.length; i++) {
      const [x, y] = anchor('lot:' + i),
        b = pads.children[i];
      b.style.left = Math.round(x) + 'px';
      b.style.top = Math.round(y) + 'px';
    }
  }
  function openPier(value) {
    dialog.close();
    move = -1;
    $('game').classList.toggle('onPier', value);
    area.hidden = !value;
    $('toast').hidden = true;
    view.pier(value);
    if (value) {
      pierRefresh();
      position(view.anchor);
      pads.firstElementChild.focus({ preventScroll: true });
    } else $('menuToggle').focus({ preventScroll: true });
  }
  function slot(i) {
    const s = planning(),
      st = s.street,
      id = st.lots[i],
      p = previewStreet(s);
    if (id) {
      const level = st.upgrades[i];
      const likes = partners(p, id);
      const linked = p.links
        .filter((pair) => pair.includes(i))
        .map((pair) => st.lots[pair.find((index) => index !== i)]);
      const offer = renovation(s, i);
      let upgrade = '';
      if (offer) {
        const { rank, level: next, material, cost, ready } = offer;
        const resource = material ? tr(resources[material].name) : '';
        const details = [guests(next)];
        if (material) details.push(resource + ' ×1');
        if (rank > st.rank) details.push(stage(rank));
        upgrade = tile(
          'upgrade:' + i + ':' + next,
          material || 'hammer',
          say('Add ', '加装') + upgradeName(next),
          details.join(' · '),
          money(cost),
          !ready,
        );
        if (material && !s.trip.stock[material])
          upgrade += text(
            say('Find ', '寻找') + resource + ' · ' + tr(areas[resources[material].area].name),
          );
      }
      return panel(
        shopName(id),
        shopsUI[id][2],
        '<div class="card">' +
          periodName(p) +
          say(' pairings', '搭配') +
          '<div class="pairTags">' +
          likes
            .map(
              (k) =>
                '<span class="' +
                (linked.includes(k) ? 'paired' : '') +
                '">' +
                (linked.includes(k) ? '✓ ' : '') +
                shopName(k) +
                '</span>',
            )
            .join('') +
          '</div>' +
          '<small>' +
          say('+2 for each matching neighbor', '每组相邻搭配 +2 位客人') +
          (level ? ' · ' + upgradeName(level) + ' +' + (level === 1 ? 1 : 3) : '') +
          '</small></div>' +
          (id === 'inn'
            ? text(
                say(
                  'The inn doubles the postcard guest limit to 6.',
                  '旅店将明信片吸引的游客上限提升至 6 位。',
                ),
              )
            : '') +
          task('move:' + i, say('Move or swap for free', '免费搬迁或互换')) +
          upgrade +
          back(),
      );
    }
    panel(
      say('Build on lot ', '建造 · 地块 ') + (i + 1),
      'hammer',
      text(
        l(seasons[p.season]) +
          ' · ' +
          s.coins +
          say(' coins. Tap once to build.', ' 金币。点选一家店进行建造。'),
      ) +
        Object.keys(shops)
          .filter((k) => !st.lots.includes(k))
          .map((k) => {
            const { rank, cost } = shops[k],
              lock = buildLock(s, k);
            const lots = st.lots.slice();
            lots[i] = k;
            const more = previewStreet({ ...s, street: { ...st, lots } }).visitors - p.visitors;
            const hint =
              lock === 'food'
                ? say('Serve a dish other than tea', '营业时供应一次特色菜')
                : lock === 'letter'
                  ? say('Collect one travel postcard', '收集一张旅行明信片')
                  : say('Pairs with ', '搭配 ') + partners(p, k).map(shopName).join(' / ');
            return tile(
              'build:' + i + ':' + k,
              shopsUI[k][2],
              shopName(k) + ' · ' + (lock === 'rank' ? stage(rank) : guests(more)),
              hint,
              money(cost),
              !!lock || s.coins < cost,
            );
          })
          .join('') +
        back(),
    );
  }
  function guide() {
    const s = planning(),
      p = previewStreet(s),
      lots = s.street.lots;
    const factors = [
      [say('Shops', '店铺'), p.base],
      [say('Pairs', '搭配'), p.links.length * 2],
      [say('In season', '应季'), p.seasonal.length],
      [say('Upgrades', '升级'), p.upgradeBonus],
      [say('Postcards', '明信片'), p.tourists],
      [say('Festival', '庆典'), p.festival ? 3 : 0],
    ];
    const badge = (k) => icon(shopsUI[k][2], 22) + '<span>' + shopName(k) + '</span>';
    panel(
      title(),
      'book',
      '<div class="card">' +
        periodName(p) +
        ' · ' +
        countVisitors(p.visitors) +
        '<div class="incomeGrid">' +
        factors.map(([n, v]) => '<span>' + n + ' <b>+' + v + '</b></span>').join('') +
        '</div></div>' +
        text(
          say(
            'Tea earns 1 coin per guest. A dish earns 2 per guest plus the ingredient price.',
            '茶每人 1 金币，特色菜每人 2 金币，另加食材原价。',
          ),
        ) +
        '<h3>' +
        l(seasons[p.season]) +
        say(' pairings', '搭配') +
        ' · ' +
        p.links.length +
        '/7</h3>' +
        text(
          say(
            'Place these pairs side by side for 2 extra guests each. The list changes every season.',
            '下列店铺上下或左右相邻时，每组多 2 位客人。每季搭配不同。',
          ),
        ) +
        '<div class="pairList">' +
        p.pairs
          .map(([a, b]) => {
            const active = p.links.some(
              (link) => link.some((i) => lots[i] === a) && link.some((i) => lots[i] === b),
            );
            return (
              '<div class="' +
              (active ? 'paired' : '') +
              '">' +
              badge(a) +
              '<b>+</b>' +
              badge(b) +
              '<b>' +
              (active ? '✓' : '') +
              '</b></div>'
            );
          })
          .join('') +
        '</div>' +
        text(
          say(
            'Each new postcard brings 1 guest, up to 3 or 6 with an inn. Day seven brings 3 festival guests.',
            '每种明信片吸引 1 位游客，上限为 3 位，建旅店后可达 6 位。每季最后一天还有 3 位庆典客人。',
          ),
        ) +
        '<h3>' +
        say('New shops', '解锁店铺') +
        '</h3>' +
        text(
          say(
            '10 visits for a florist. 30 and one dish for a fish bar. 60 and a postcard for an inn.',
            '累计 10 人次解锁花店。满 30 人次且供应过特色菜解锁烤鱼铺。满 60 人次且有明信片解锁旅店。',
          ),
        ) +
        back(),
    );
  }
  function menu() {
    const s = get(),
      st = s.street,
      p = previewStreet(s);
    if (st.lastOpen === s.day) return receipt();
    panel(
      say('Today’s menu', '今日菜单'),
      'soup',
      text(
        say(
          'Open once a day. Tap to serve. Tea earns 1 coin per guest, food earns 2 plus the ingredient price.',
          '每天可营业一次，点选即开张。茶每位 1 金币，特色菜每位 2 金币，另加食材原价。',
        ),
      ) +
        [p.featured, ...menus.filter((m) => m !== p.featured)]
          .map((k) => {
            const q = previewStreet(s, k);
            const source =
              k === 'plain'
                ? say('Free', '免费')
                : k === 'apple'
                  ? tr('Apple')
                  : k === 'fish'
                    ? tr(items[firstFish(s)]?.name || 'Any fish')
                    : tr(k === 'berry' ? 'Strawberry' : 'Carrot');
            return tile(
              'serve:' + k,
              dishes[k][2],
              (k === p.featured ? '★ ' : '') + l(dishes[k]),
              source +
                (k === 'plain' ? '' : ' ×1') +
                ' · ' +
                (q.available
                  ? countVisitors(q.visitors)
                  : q.held
                    ? say('Held for delivery', '已预留给委托')
                    : say('Missing', '缺食材')),
              q.available ? money(q.coins) : '',
              !q.ready,
            );
          })
          .join('') +
        back(),
    );
  }
  function receipt(upgraded = false) {
    const s = get(),
      st = s.street,
      p = previewStreet(s);
    panel(
      say('Closing time', '今日打烊'),
      'coin',
      '<div class="tally">' +
        icon('village', 64) +
        '<strong>+' +
        st.lastCoins +
        say(' coins', ' 金币') +
        '</strong>' +
        countVisitors(st.lastVisitors) +
        ' · ' +
        stage(st.rank) +
        '</div>' +
        text(
          upgraded
            ? say('Rank up! Check the guide for your next shop.', '升星啦！在指南里查看新店开张条件。')
            : say('Come back tomorrow with a fresh menu.', '明天带上新食材再来吧。'),
        ) +
        (p.nextRank
          ? '<h3>' +
            say('Next rank', '下次升星') +
            ' · ' +
            st.visitors +
            '/' +
            p.nextRank +
            '</h3><progress max="' +
            p.nextRank +
            '" value="' +
            st.visitors +
            '"></progress>'
          : '') +
        task('home', say('Return to the island', '返回小岛')) +
        back(),
    );
  }
  function homecoming(c) {
    const d = destinations[c.id];
    panel(
      l(d),
      'book',
      '<div class="print">' +
        travelArt(c.id) +
        '<div><small>' +
        say('From Maple · Day ' + c.day, '栗子寄来 · 第 ' + c.day + ' 天') +
        '</small><p>' +
        say(d[3], d[4]) +
        '</p></div></div>' +
        '<div class="travelGift">' +
        icon(d[2], 32) +
        tr(resources[d[2]].name) +
        ' ×' +
        c.qty +
        say(' · In your pack', ' · 已放入背包') +
        '</div>' +
        text(
          say(
            'Different postcards bring new guests to your boardwalk.',
            '不同的明信片会给栈桥商街带来新游客。',
          ),
        ) +
        primary(
          'tide:story:' + c.id,
          (get().mem.pages[c.id] ? say('Relive', '重温') : say('New story', '新奇遇')) +
            ' · ' +
            l(tales[c.id].title),
        ) +
        (cove.supports?.('ui.reviewContext') && c.id === get().voyage.cards[0].id
          ? primary('postcard', say('Review in Chat', '在聊天中预览'))
          : '') +
        task('trips', say('Back to Maple’s journal', '返回旅行手账')),
    );
  }
  function arrival() {
    const v = get().voyage,
      a = v.away;
    if (!a) return '';
    if (a.due <= Date.now()) return say('Maple is docking…', '栗子正在靠岸…');
    const nights = a.back - get().day;
    return say(
      'Back after ' +
        nights +
        (nights === 1 ? ' night' : ' nights') +
        ' or about ' +
        Math.max(1, Math.ceil((a.due - Date.now()) / 60000)) +
        ' min.',
      '再睡 ' +
        nights +
        ' 晚或约 ' +
        Math.max(1, Math.ceil((a.due - Date.now()) / 60000)) +
        ' 分钟后回来。',
    );
  }
  const freeFish = (s) => s.bag.map((_, i) => i).filter((i) => i >= 3 && spare(s, i) > 0);
  function chooseFish(s) {
    panel(
      say('Pack a fish parcel', '挑选旅粮'),
      'fish',
      text(say('Pick one fish for Maple’s ferry trip.', '选一条鱼给栗子带上渡船。')) +
        freeFish(s)
          .map((i) =>
            tile(
              'sail:1:' + i,
              items[i].icon,
              tr(items[i].name),
              say('Available ×', '可用 ×') + spare(s, i),
              say('Send', '出航'),
            ),
          )
          .join('') +
        task('trips', say('Back', '返回')),
    );
  }
  function trips() {
    const s = get(),
      v = s.voyage,
      a = v.away;
    const message = a
      ? '<div class="card">' + lunchCaption(a) + '<small id="tripTimer">' + arrival() + '</small></div>'
      : text(
          say(
            'Maple is the mail cat in the red scarf. Pack her lunch for the trip. Pip stays home with you.',
            '戴红围巾的猫邮差栗子要出海啦。选一份旅粮，等栗子寄回明信片。皮皮会留在家里陪你。',
          ),
        );
    const choices = a
      ? ''
      : lunches
          .map((r, i) => {
            const ingredient =
              i === 0
                ? say('Free', '免费')
                : i === 1
                  ? freeFish(s).length > 1
                    ? say('Select fish', '选择鱼种')
                    : tr(items[firstFish(s)]?.name || 'Any fish') + ' ×1'
                  : tr('Strawberry') + ' ×1';
            return tile(
              'sail:' + i,
              ['forest', 'fish', 'berry'][i],
              l(r),
              say(r[3], r[4]) + ' · ' + say(r[5] === 1 ? '1 night' : '2 nights', r[5] + ' 晚'),
              '<b>' + ingredient + '</b>',
              !canPack(s, i),
            );
          })
          .join('');
    panel(
      say('Maple’s travels', '栗子的旅行'),
      'bag',
      message +
        choices +
        (!a && s.bag.some((_, i) => reserved(s, i) && (i === 1 || i >= 3))
          ? row(
              'market',
              'bag',
              say('One item held for delivery', '已为委托预留一份'),
              say('Manage in your bag', '在背包中调整'),
            )
          : '') +
        '<h3>' +
        say('Postcard album', '旅行相册') +
        ' · ' +
        v.album.length +
        '/6</h3><div class="travelGrid">' +
        destinations
          .map((d, i) => {
            const found = v.album.includes(i);
            return (
              '<button ' +
              (found ? 'data-do="life:card:' + i + '"' : 'disabled') +
              '>' +
              (found ? travelArt(i, true) : icon(lunches[Math.floor(i / 2)][2], 31)) +
              '<span>' +
              (found ? l(d) : l(lunches[Math.floor(i / 2)])) +
              '</span></button>'
            );
          })
          .join('') +
        '</div>' +
        primary('tide:pages', say('Postcard stories', '明信片奇遇')) +
        (v.cards.length && cove.actions?.register
          ? text(
              say(
                'Mention @Cozy Cove in Chat to share the latest photo.',
                '在聊天中输入 @Cozy Cove 可分享最新明信片。',
              ),
            )
          : '') +
        (a
          ? task('rest', say('Plan tomorrow', '准备过夜'))
          : task('friends', say('Meet your neighbors', '认识邻居'))),
    );
  }
  function lunchCaption(a) {
    const r = lunches[Math.floor(a.id / 2)];
    return say('Maple is away · ' + r[3], '栗子出门了 · ' + r[4]);
  }
  function finishOuting() {
    if (!$('game').classList.contains('together')) return;
    $('game').classList.remove('together');
    view.meet(null);
  }
  dialog.addEventListener('close', finishOuting);
  function outing(i, previous) {
    const s = get(),
      f = s.friends[i];
    const quote = [
      [
        say(
          'We’ll have to come back at dawn. Pip likes to drink the dew off the leaves.',
          '明早一起再来吧。皮皮最爱舔叶子上的露珠。',
        ),
        say(
          'Every time a seed sprouts I put a tiny mark on my lantern.',
          '每发一颗芽，我就在提灯上刻一道小记号。',
        ),
      ],
      [
        say(
          'That crunch! These are the first apples from my little tree. Save one for a pie?',
          '听，多脆！这是我那棵小树结的第一批苹果。留一个烤派吧？',
        ),
        say(
          'Pip had a bite of my sandwich while you were looking at the clouds.',
          '刚才你抬头看云，皮皮偷偷咬了一口我的三明治。',
        ),
      ],
      [
        say(
          'See that tiny orange dot on my canvas? Pip sat there just long enough.',
          '画布上那个橘色的小点是皮皮。它刚好坐了那么一会儿。',
        ),
        say(
          'I mixed three colors to get that blue. The tide changed it again.',
          '我调了三种颜色才画出那片蓝。结果潮水一来，又变了。',
        ),
      ],
    ][i][Math.floor((s.day - 1) / 3) % 2];
    const wet = s.watered - previous.watered;
    const reward = [
      wet
        ? say('Watered ' + wet + (wet === 1 ? ' bed' : ' beds'), '已浇水 ' + wet + ' 块地')
        : say('Garden tended', '菜园照料完毕'),
      say('+1 apple', '苹果 +1'),
      say('+1 seashell', '贝壳 +1'),
    ][i];
    const gain = previous.friends[i].hearts < f.hearts;
    const bond = gain
      ? ' · +1 ♥' + (f.hearts === 5 ? say(' · +40 coins', ' · +40 金币') : '')
      : ' · ' + heartBar(f.hearts);
    $('game').classList.add('together');
    view.meet(i);
    panel(
      l(friends[i]),
      ['water', 'apple', 'shell'][i],
      '<p>“' +
        quote +
        '”</p><button class="togetherNext" data-do="life:neighbor:' +
        i +
        '">' +
        say('Continue', '继续聊天') +
        ' ›</button>',
    );
    notice(reward + bond);
  }
  function neighbor(i) {
    finishOuting();
    const s = get(),
      r = friends[i],
      f = s.friends[i],
      d = voices[i],
      level = f.hearts === 5 ? 4 : f.hearts >= 2 ? 2 : 0;
    const item = items[r[2]],
      qty = spare(s, r[2]);
    const perk = [
      say('Your first iron deposit each day gives 1 extra iron.', '每日第一次挖铁多获得 1 块铁矿。'),
      say('Earn 5 extra coins on each meal at Teo’s kitchen.', '在提奥的厨房每份菜多赚 5 金币。'),
      say('Maple brings back twice as many souvenirs.', '栗子每次旅行带回双份伴手礼。'),
    ][i];
    const here = i === visitorOf(s) && !s.room && s.trip.area === 'farm',
      done = f.visit === s.day;
    const invite = [
      ['Water the garden together', '一起浇菜', 'Water every dry bed', '浇完所有缺水的菜地'],
      ['Share a picnic', '一起野餐', 'Take home an apple', '带回 1 个苹果'],
      ['Draw by the shore', '一起去海边写生', 'Find a seashell', '捡到 1 枚贝壳'],
    ][i];
    const reply = [
      [
        'The soil smells so sweet after a watering. I’ll bring the big can next time.',
        '浇过水的泥土真香。下次我把大水壶也带来。',
      ],
      [
        'I packed an extra apple for you. Maybe save it for tomorrow’s pie?',
        '我给你多装了个苹果。明天留着烤派怎么样？',
      ],
      [
        'Hold that shell to your ear. Can you hear the tide we just painted?',
        '把贝壳放到耳边。听见我们刚刚画下的那片海了吗？',
      ],
    ][i];
    panel(
      l(r),
      ['lighthouse', 'soup', 'map'][i],
      '<div class="card"><strong class="friendship">' +
        heartBar(f.hearts) +
        '</strong> · ' +
        say(r[3], r[4]) +
        '<small>“' +
        (done ? l(reply) : say(d[level], d[level + 1])) +
        '”</small></div>' +
        (here
          ? tile(
              'hang:' + i,
              ['water', 'apple', 'shell'][i],
              done ? say('See you next time!', '下次见！') : l(invite),
              say(invite[2], invite[3]),
              done ? '✓' : f.hearts === 5 ? icon('heart', 23) : '+1 ♥',
              done,
            )
          : '') +
        text(
          say(
            'Spend time together, deliver an order or give a favorite gift.',
            '一起活动、完成委托或送上喜欢的礼物，都能增加好感。',
          ),
        ) +
        '<h3>' +
        say(
          f.hearts >= 2 ? 'Friendship perk' : 'At two hearts',
          f.hearts >= 2 ? '友情特长' : '两颗心后',
        ) +
        '</h3>' +
        text(perk) +
        '<p>' +
        say('Five hearts · 40 coins', '五颗心 · 40 金币') +
        '</p>' +
        tile(
          'gift:' + i,
          item.icon,
          f.hearts === 5
            ? say('Best friends', '挚友')
            : f.gift === s.day
              ? say('Gift given today', '今天已送礼')
              : say('Give one ', '送一份') + tr(item.name),
          tr(item.name) + ' ×' + qty + (reserved(s, r[2]) ? say(' · 1 held', ' · 另预留 1 份') : ''),
          icon('heart', 25),
          !qty || f.hearts === 5 || f.gift === s.day,
        ) +
        task('friends', say('All neighbors', '全部邻居')),
    );
  }
  const heartBar = (n) => '♥'.repeat(n) + '♡'.repeat(5 - n);
  function community() {
    const s = get();
    panel(
      say('Neighbors', '岛上邻居'),
      'heart',
      text(
        say(
          l(friends[visitorOf(s)]) + ' is at the farm today. A different friend stops by each morning.',
          l(friends[visitorOf(s)]) + '今天来农场做客。每天早晨都有朋友来串门。',
        ),
      ) +
        friends
          .map((r, i) =>
            tile(
              'neighbor:' + i,
              ['lighthouse', 'soup', 'map'][i],
              l(r),
              say(r[3], r[4]),
              '<b class="friendship">' + heartBar(s.friends[i].hearts) + '</b>',
            ),
          )
          .join('') +
        primary('mail', say('Read today’s letter', '阅读今日来信')) +
        task('calendar', say('Season calendar', '四季日历')),
    );
  }
  function calendar() {
    const s = get(),
      now = season(s.day),
      d = (s.day - 1) % 7;
    panel(
      say('Island calendar', '海岛日历'),
      'sun',
      primary(
        'tide:party',
        l(holidays[now]) + ' · ' + (d === 6 ? say('Today', '今天') : say('Preview', '预览')),
      ) +
        '<div class="calendar">' +
        seasons
          .map(
            (r, i) =>
              '<div class="' + (i === now ? 'current' : '') + '">' + icon(r[2], 30) + l(r) + '</div>',
          )
          .join('') +
        '</div>' +
        '<h3>' +
        seasonName() +
        ' · ' +
        (d + 1) +
        '/7</h3><div class="week">' +
        Array.from(
          { length: 7 },
          (_, i) =>
            '<span class="' + (i === d ? 'current' : '') + '">' + (i === 6 ? '★' : i + 1) + '</span>',
        ).join('') +
        '</div>' +
        text(
          say(
            'Each season lasts seven sleeps. On day seven, three extra visitors come to the pier.',
            '每季七天，最后一天举办庆典，商街额外迎来三位客人。',
          ),
        ) +
        '<div class="card">' +
        say('Double yield this week', '本周双倍收获') +
        ' · ' +
        tr(now === 3 ? 'Any fish' : crops[now].name) +
        '<small>' +
        say('Featured menu', '推荐菜单') +
        ' · ' +
        l(dishes[previewStreet(s).featured]) +
        '</small></div>' +
        task('friends', say('Meet your neighbors', '认识邻居')) +
        task('pier', title()),
    );
  }
  function refresh() {
    const s = get(),
      v = s.voyage,
      st = s.street;
    $('boardwalk').innerHTML =
      icon('village', 36) +
      '<span>' +
      title() +
      '<small>' +
      stage(st.rank) +
      (st.lastOpen === s.day ? say(' · Closed', ' · 已打烊') : say(' · Ready', ' · 待营业')) +
      '</small></span>';
    $('courier').innerHTML =
      photoIcon +
      '<span>' +
      say('Mail boat', '栗子出海') +
      '<small>' +
      (v.unread
        ? say('New mail!', '新来信！')
        : v.away
          ? say('Away', '旅行中')
          : say('Pack a lunch', '准备旅粮')) +
      '</small></span>';
    $('courier').classList.toggle('unread', v.unread);
    $('community').innerHTML =
      icon(seasons[season(s.day)][2], 24) + seasonName() + ' · ' + (((s.day - 1) % 7) + 1) + '/7';
    $('community').title = say('Season calendar and neighbors', '四季日历和邻居');
    if (!area.hidden) pierRefresh();
  }
  async function run(key) {
    const [, act, arg, param] = key.split(':'),
      i = Number(arg),
      s = get();
    switch (act) {
      case 'pier':
        openPier(true);
        sfx('open');
        break;
      case 'home':
        openPier(false);
        break;
      case 'back':
        dialog.close();
        break;
      case 'lot':
        if (move < 0) return slot(i);
        if (move !== i && (await commit('street:move', { from: move, to: i }))) {
          sfx('plant');
          toast(say('Moved for free', '已免费搬迁'));
        }
        move = -1;
        pierRefresh();
        break;
      case 'cancel':
        move = -1;
        pierRefresh();
        break;
      case 'move':
        move = i;
        dialog.close();
        pierRefresh();
        break;
      case 'build':
        if (await commit('street:build', { lot: i, shop: param })) {
          dialog.close();
          sfx('shop');
          const next = planning();
          const more = previewStreet(next).visitors - previewStreet({ ...s, day: next.day }).visitors;
          toast(shopName(param) + ' · ' + guests(more));
        }
        break;
      case 'upgrade':
        if (await commit('street:upgrade', { lot: i, level: Number(param) })) {
          dialog.close();
          sfx('shop');
          toast(
            shopName(s.street.lots[i]) +
              ' · ' +
              upgradeName(Number(param)) +
              ' · ' +
              guests(Number(param)),
          );
        }
        break;
      case 'menu':
        menu();
        break;
      case 'guide':
        guide();
        break;
      case 'serve':
        if (await commit('street:open', arg)) {
          sfx('shop');
          receipt(get().street.rank > s.street.rank);
        }
        break;
      case 'visit':
        neighbor(visitorOf(s));
        break;
      case 'hang':
        if (await commit('visit', i)) {
          sfx(i === 0 ? 'water' : 'pet');
          outing(i, s);
        }
        break;
      case 'friends':
        community();
        break;
      case 'calendar':
        calendar();
        break;
      case 'neighbor':
        neighbor(i);
        break;
      case 'gift':
        if (await commit('gift', i)) {
          sfx('pet');
          neighbor(i);
          notice(
            l(friends[i]) +
              ' +1 ♥' +
              (get().friends[i].hearts === 5 ? say(' · +40 coins', ' · +40 金币') : ''),
          );
        }
        break;
      case 'trips':
        if (s.voyage.away?.due <= Date.now() && !(await commit('homecoming', Date.now()))) return;
        if (get().voyage.unread) {
          if (await commit('read-trip')) homecoming(get().voyage.cards[0]);
        } else trips();
        break;
      case 'card':
        homecoming(s.voyage.cards.find((c) => c.id === i));
        break;
      case 'sail':
        if (i === 1 && param === undefined && freeFish(s).length > 1) return chooseFish(s);
        if (
          await commit('sail', {
            lunch: i,
            fish: param === undefined ? undefined : Number(param),
            now: Date.now(),
            roll: Math.random(),
          })
        ) {
          dialog.close();
          sfx('hook');
          toast(lunchCaption(get().voyage.away) + ' · ' + arrival(), 4000);
        }
        break;
      case 'rest':
        return;
      case 'arrive':
        if (await commit('homecoming', Date.now())) {
          sfx('catch');
          if (dialog.open && $('tripTimer')) return run('life:trips');
          toast(say('Maple brought a postcard!', '栗子带回了一张明信片！'));
        }
        break;
    }
  }
  return { refresh, position, run, active: () => !area.hidden, moving: () => move >= 0, arrival };
}
