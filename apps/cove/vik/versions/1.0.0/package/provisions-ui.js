import { clockText, nextHour } from './climate.js';
import { language, t } from './locale.js';
import { coin, illustration } from './provision-art.js';
import { provisionStyles } from './provision-styles.js';
import {
  goods,
  offerings,
  serve,
  unavailable,
  sprintPercent,
  jumpPercent,
  letterWage,
  rewardDistance,
} from './provisions.js';

const pick = (en, zh, ja) => (language() === 'zh' ? zh : language() === 'ja' ? ja : en);
const names = {
  shop: ['Shop', '商店', '売店'],
  cook: ['Kitchen', '厨房', '台所'],
  inn: ['Inn', '旅馆', '宿屋'],
  rye: ['Rye flour', '黑麦粉', 'ライ麦粉'],
  milk: ['Fresh milk', '鲜牛奶', '生乳'],
  berries: ['Cloudberries', '云莓', 'クラウドベリー'],
  roll: ['Cardamom roll', '豆蔻面包卷', 'カルダモンロール'],
  tea: ['Wild thyme tea', '野百里香茶', '野生のタイムティー'],
  trout: ['Smoked trout', '熏鳟鱼', 'マスの燻製'],
  stew: ['Lamb stew', '炖羊肉', '羊肉のシチュー'],
  cake: ['Honey pancakes', '蜂蜜松饼', '蜂蜜パンケーキ'],
  porridge: ['Rye porridge', '牛奶黑麦粥', 'ライ麦のミルク粥'],
  skyr: ['Cloudberry skyr', '云莓酸奶', 'クラウドベリーのスキール'],
  bun: ['Berry bun', '云莓面包', 'ベリーのパン'],
  stay: ['Bed & breakfast', '住宿含早餐', '朝食付きの一泊'],
  full: ['Full', '已满', '満杯'],
  enough: ['Active', '已生效', '効果中'],
  poor: ['Need', '还需', '不足'],
  away: ['Closed', '已打烊', '閉店中'],
  busy: ['Find a safe place to rest.', '现在还不能休息。', '今はまだ休めません。'],
  missing: ['Missing', '缺食材', '材料不足'],
  buy: ['Buy', '购买', '買う'],
  eat: ['Eat', '享用', '食べる'],
  drink: ['Drink', '饮用', '飲む'],
  make: ['Cook & eat', '烹饪并享用', '作って食べる'],
  book: ['Stay', '入住', '泊まる'],
  jump: ['Jump', '跳跃', 'ジャンプ'],
  sprint: ['Sprint', '疾跑', 'ダッシュ'],
};
const word = (id) => pick(...names[id]);
function effects(id) {
  const { sprint, jump } = goods[id];
  const benefits = [];
  if (sprint) benefits.push(word('sprint') + ' +' + sprintPercent + '%');
  if (jump) benefits.push(word('jump') + ' +' + jumpPercent + '%');
  return benefits.join(' · ') + ' · ' + (sprint || jump) + pick(' h', ' 小时', ' 時間');
}

const ridge = `<svg class="goodsRidge" viewBox="0 0 460 108" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><path id="goodsPine" d="M0 0L-5 11H-3L-9 21H-5L-11 34H11L5 21H9L3 11H5Z"/></defs>
<circle cx="323" cy="35" r="25" fill="#ffdf9b31"/><circle cx="323" cy="35" r="18" fill="#ffdf9b76"/>
<path d="M39 108L155 84 169 87 263 34 280 48 308 30 346 60 409 29 460 58V108" fill="#9dc4b449"/>
<path d="M211 108L316 54 336 64 367 30 410 68 460 51V108" fill="#1c3c4cb8"/>
<path d="M336 64L367 30 395 55 368 42 374 52 360 45Z" fill="#eae2c588"/>
<path d="M0 108Q234 91 272 82L355 70Q411 68 460 36V108" fill="#15323e"/>
<g fill="#163639"><use href="#goodsPine" x="252" y="65"/><use href="#goodsPine" x="281" y="59"/><use href="#goodsPine" x="398" y="49"/><use href="#goodsPine" x="437" y="29"/><use href="#goodsPine" x="454" y="37"/></g>
<path d="M285 108L308 80H354L394 108" fill="#315157"/>
<path d="M299 63H338L352 77V94H294V75Z" fill="#733c2c"/>
<path d="M286 78L300 61H339L354 78" fill="#c1d0c2"/>
<path d="M324 77L338 61 352 77V95H324Z" fill="#462f2c"/>
<path d="M330 81H336V89H330ZM340 81H346V89H340ZM300 81H307V89H300Z" fill="#ffcc70"/>
<path d="M197 108Q308 95 321 92T460 67V108" fill="#0b2733"/>
<g fill="#0b2733"><use href="#goodsPine" x="313" y="69"/><use href="#goodsPine" x="383" y="58"/><use href="#goodsPine" x="420" y="43"/></g>
</svg>`;

function detail(id, p) {
  const item = goods[id];
  const stock = p.provisions;
  if (item.staple) {
    const stored = pick('In your pack', '背包中', '所持数');
    return '<p>' + stored + ' <span class="goodQty">× ' + stock[id] + '</span></p>';
  }
  let line = '';
  if (item.recipe) {
    line = item.recipe
      .map((key) => {
        const text = word(key) + ' × ' + stock[key];
        return stock[key] ? text : '<i>' + text + '</i>';
      })
      .join('  ·  ');
  }
  if (id === 'stay') {
    const next = nextHour(p.climate, 7);
    const tomorrow = Math.floor(next / 1440) >= p.climate.day;
    line =
      pick('Wake at ', '睡到', '起床 ') +
      (tomorrow ? pick('07:00 tomorrow', '明早 07:00', '明朝 07:00') : '07:00');
  }
  return '<p>' + effects(id) + '</p>' + (line ? '<small>' + line + '</small>' : '');
}
const funded = (n) => pick(n + ' coins', n + ' 枚钱币', n + ' コイン');
const iconPath = {
  sprint: 'M6 3L12 8 6 13M1 3L7 8 1 13',
  jump: 'M3 7L8 2 13 7M8 3V12M3 14H13',
};
const icon = (key) => '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + iconPath[key] + '"/></svg>';

export function packedFood(count, p) {
  const state = p.provisions;
  if (!state) return;
  const summary = document.createElement('span');
  summary.id = 'packedFood';
  const ingredients = Object.keys(goods).filter((id) => goods[id].staple);
  summary.innerHTML =
    '<span>' +
    coin +
    state.coins +
    '</span>' +
    ingredients.map((id) => '<span>' + illustration(id) + state[id] + '</span>').join('');
  for (const [i, label] of [
    funded(state.coins),
    ...ingredients.map((id) => word(id) + ' × ' + state[id]),
  ].entries()) {
    const node = summary.children[i];
    node.title = label;
    node.setAttribute('aria-label', label);
  }
  count.append(summary);
}

// The modal shares the game's pause layer. It never starts a second game
// clock or holds onto the player state from before a save was restored.
export function provisionsUI(walker, overlay, save, notify) {
  const p = walker.p;
  const panel = document.createElement('section');
  panel.id = 'provisions';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'goodsTitle');
  panel.innerHTML = `<style>${provisionStyles}</style>
   <header>${ridge}<div><small></small><h2 id="goodsTitle"></h2></div>
    <span class="goodsCoins"></span><button class="close">×</button>
   </header>
   <div class="goodsList"></div>
   <footer><b role="status"></b><span></span></footer>`;
  document.getElementById('shade').append(panel);
  const find = (selector) => panel.querySelector(selector);
  const list = find('.goodsList'),
    purse = find('.goodsCoins'),
    message = find('footer b');
  const close = find('.close');
  close.onclick = () => overlay('');
  const clock = document.getElementById('weatherBtn');
  const status = document.createElement('span');
  status.id = 'mealStatus';
  let house,
    type,
    shown = '',
    lastCoins,
    award = 0,
    hideAt = 0;
  function render() {
    purse.innerHTML = coin + p.provisions.coins;
    purse.title = funded(p.provisions.coins);
    for (const button of list.querySelectorAll('button')) {
      const id = button.dataset.goods;
      const item = goods[id];
      const reason = unavailable(p, house, type, id);
      const action = item.recipe
        ? 'make'
        : id === 'stay'
          ? 'book'
          : item.staple
            ? 'buy'
            : id === 'tea'
              ? 'drink'
              : 'eat';
      const label = word(reason || action);
      button.disabled = !!reason;
      const price = reason === 'poor' ? item.cost - p.provisions.coins : reason ? 0 : item.cost;
      button.innerHTML = label + (price ? coin + price : '');
      button.setAttribute(
        'aria-label',
        [label, word(id), item.cost ? funded(item.cost) : ''].filter(Boolean).join(' · '),
      );
      const title = word(id);
      button.previousElementSibling.innerHTML = '<strong>' + title + '</strong>' + detail(id, p);
    }
  }
  function open(target, action) {
    const items = offerings(target, action);
    if (!items.length || p.room?.id !== target.id) return false;
    house = target;
    type = action;
    panel.dataset.mode = action;
    find('h2').textContent = t(house.title);
    find('header small').textContent = word(action).toUpperCase() + '  ·  ' + clockText(p.climate.minutes);
    close.setAttribute('aria-label', pick('Close', '关闭', '閉じる'));
    message.textContent = '';
    list.innerHTML = items
      .map(
        (id) =>
          '<article>' + illustration(id) + '<div></div><button data-goods="' + id + '"></button></article>',
      )
      .join('');
    find('footer span').textContent =
      action === 'cook'
        ? pick(
            'One of each ingredient per dish. Find more in village shops.',
            '每种食材各用一份。缺少的食材可以去村里的商店买。',
            '一皿につき各材料を一つずつ使います。補充は村の売店で。',
          )
        : pick(
            'Earn 1 coin every ' + rewardDistance + ' m on land and ' + letterWage + ' per delivery.',
            '每走或骑行 ' + rewardDistance + ' 米赚 1 枚钱币，每送一封信赚 ' + letterWage + ' 枚。',
            '徒歩・騎乗で ' + rewardDistance + ' m ごとに 1 枚、手紙の配達で ' + letterWage + ' 枚。',
          );
    render();
    overlay('provisions');
    panel.scrollTop = 0;
    return true;
  }
  list.onclick = (e) => {
    const button = e.target.closest('button[data-goods]');
    if (!button || button.disabled || panel.hidden) return;
    const id = button.dataset.goods;
    const problem = serve(walker, house, type, id);
    if (problem) {
      message.textContent = word(problem);
      return;
    }
    lastCoins = p.provisions.coins;
    save();
    if (id === 'stay') {
      overlay('');
      document
        .getElementById('view')
        .animate?.([{ opacity: 0.03 }, { opacity: 1 }], { duration: 1150, easing: 'ease-out' });
      notify(
        pick(
          'Good morning. Breakfast is served!',
          '早安，早餐已经准备好了！',
          'おはようございます。朝食ができました！',
        ) +
          '  ·  ' +
          effects(id),
      );
    } else {
      render();
      message.textContent =
        word(id) +
        ' · ' +
        (goods[id].staple ? pick('Packed', '已放进背包', 'バッグに入れました') : effects(id));
      if (button.disabled) close.focus({ preventScroll: true });
    }
    update();
  };

  // Share the small clock badge so the status never obscures a waypoint.
  function update() {
    const state = p.provisions;
    if (!state) return;
    if (lastCoins !== undefined && state.coins > lastCoins && !p.room) {
      award = state.coins - lastCoins;
      hideAt = p.time + 2.5;
    }
    lastCoins = state.coins;
    if (clock.hidden) return;
    const minute = p.climate.minutes;
    const sprint = Math.max(0, Math.ceil(state.sprint - minute));
    const jump = Math.max(0, Math.ceil(state.jump - minute));
    const gained = award && p.time < hideAt && hideAt - p.time <= 2.5 ? award : 0;
    if (!sprint && !jump && !gained) {
      if (shown) status.remove();
      shown = '';
      return;
    }
    const key = language() + [sprint, jump, gained].join('/');
    if (shown !== key) {
      shown = key;
      const format = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
      const timer = (kind, m) => (m ? icon(kind) + format(m) : '');
      status.innerHTML = gained
        ? coin + '+' + gained
        : sprint && sprint === jump
          ? icon('sprint') + timer('jump', jump)
          : timer('sprint', sprint) + timer('jump', jump);
      status.title = gained
        ? funded(state.coins)
        : [
            sprint ? word('sprint') + ' +' + sprintPercent + '%' : '',
            jump ? word('jump') + ' +' + jumpPercent + '%' : '',
          ]
            .filter(Boolean)
            .join(' · ');
    }
    if (!status.isConnected) clock.append(status);
  }
  return { panel, open, update };
}
