import { saleValue, spare, reserved } from './supplies.js';
import {
  request,
  crops,
  items,
  fish,
  furnishings,
  hearts,
  apply,
  periods,
  period,
  raining,
  plotAction,
  readyCount,
  dryCount,
  total,
  summary,
  availableFish,
  catchLimit,
} from './island.js';
import { openIsland, save, readCharm, writeCharm } from './save.js';
import { createScene } from './scene.js';
import { sound, mute } from './audio.js';
import { icon } from './icons.js';
import { expedition, actions, describeSpot } from './expedition.js';
import { nodes, stalls } from './journey.js';
import { setLanguage, translate } from './i18n.js';
import { registerPostcard } from './postcard.js';
import { nextStep } from './errands.js';
import { lifeUI } from './life.js';
import { visitorOf, friends, season } from './almanac.js';
import { festivalNow, holidays } from './memories.js';
import { decorator } from './decor-ui.js';
import { tideUI } from './tides.js';
import { islandControls } from './hud.js';
let journey, life, tide, decor, hud;

const $ = (id) => document.getElementById(id);
const dialog = document.querySelector('dialog');
const line = (d, s = 22) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" width="' +
  s +
  '" height="' +
  s +
  '" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  d +
  '"/></svg>';
const xmark = line('M6 6L18 18M6 18L18 6', 18);
const arrows = line('M5 9L12 3L19 9V18Q19 21 16 21H8Q5 21 5 18Z M10 20V13H14V20', 19);
const row = (action, name, title, subtitle, tail = '', cls = '', off = false) =>
  '<button class="row ' +
  cls +
  '" data-do="' +
  action +
  '" ' +
  (off ? 'disabled' : '') +
  '>' +
  icon(name, 40) +
  '<span>' +
  title +
  '<small>' +
  subtitle +
  '</small></span>' +
  tail +
  '</button>';
const primary = (action, label, off = false) =>
  '<button class="primary" data-do="' +
  action +
  '" ' +
  (off ? 'disabled' : '') +
  '>' +
  label +
  '</button>';
const coins = (n) => '<b>' + icon('coin', 20) + n + '</b>';
const count = (n, name) => n + ' ' + name + (n === 1 ? '' : 's');
const isPhoto = () => cove.supports?.('images.removeBackground');
let state,
  view,
  charm = '',
  target = '',
  busy = false,
  biteTimer,
  cast = false,
  biting = false,
  toastTimer;
let markers = [];
const sfx = (key) => {
  if (state.sound) sound(key);
};

function toast(text, delay = 2100) {
  clearTimeout(toastTimer);
  $('toast').textContent = text;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => ($('toast').hidden = true), delay);
}
function error(text) {
  dialog.close();
  // A failed crossing would otherwise request the same save on every frame.
  view?.stop();
  const load = $('load');
  for (const child of $('game').children) child.inert = child !== load;
  load.hidden = false;
  load.innerHTML =
    '<strong>Cozy Cove</strong><span></span><button data-do="retry">Reopen island</button>';
  load.querySelector('span').textContent = text;
  load.querySelector('button').focus({ preventScroll: true });
}
function plotText(i) {
  const p = state.plots[i],
    crop = crops[p?.kind ?? state.seed];
  const action = plotAction(state, i);
  return {
    plant: 'Plant ' + crop.name.toLowerCase(),
    harvest: 'Pick ' + crop.name.toLowerCase(),
    water: 'Water ' + crop.name.toLowerCase(),
    wait: 'Watered · ' + count(crop.days - (p?.age || 0), 'night') + ' left',
  }[action];
}
function describe(key) {
  if (key.startsWith('tide:story:')) return say('Read the story', '查看奇遇');
  if (key === 'life:trips') return say('Pack for Maple', '准备旅粮');
  if (key === 'life:visit') return '';
  if (view.spots.has(key)) return describeSpot(state, key);
  if (key.startsWith('plot')) return plotText(+key.at(-1));
  return (
    {
      mail: 'Read mail',
      room: 'Enter cottage',
      pet: state?.pet ? 'Play with Pip' : 'Pet Pip',
      star: 'Window charm',
      rest: 'Sleep until morning',
      lamp: 'Switch light',
      fish: 'Fish at the jetty',
      market: 'Cottage market',
    }[key] || ''
  );
}
function hover(key) {
  target = key;
  $('tip').textContent = describe(key);
}
function marker(key, html, dy) {
  const node = document.createElement('i');
  node.innerHTML = html;
  $('marks').append(node);
  markers.push({ key, node, dy });
}
function reward(key, picture) {
  const [x, y] = view.anchor(key),
    node = document.createElement('div');
  node.className = 'reward';
  node.innerHTML = icon(picture, 40);
  node.style.left = x + 'px';
  node.style.top = y + 'px';
  $('game').appendChild(node);
  setTimeout(() => node.remove(), 1200);
}
const lang = () => (state?.lang === 'zh' ? 'zh' : 'en');
const say = (en, cn) => (lang() === 'zh' ? cn : en);
const hostTheme = () => Boolean(cove.ui?.getContext);
const isDark = () => document.documentElement.dataset.coveTheme === 'dark';
function preferences() {
  if (!hostTheme())
    document.documentElement.dataset.coveTheme =
      (state.dark ?? matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  setLanguage(lang());
  $('journal').innerHTML = icon('sun', 25) + say('Today’s log', '今日日记');
  $('journal').setAttribute('aria-label', say('Island log and sharing', '海岛日记与分享'));
  const b = $('language');
  b.textContent = say('中', 'EN');
  b.lang = say('zh-Hans', 'en');
  b.title = say('简体中文', 'English');
  b.setAttribute('aria-label', b.title);
}
function renderErrand() {
  const step = nextStep(state);
  const route = $('routeAction');
  route.innerHTML =
    icon(step.picture, 38) +
    '<span><strong>' +
    step.title +
    '</strong><small>' +
    step.detail +
    '</small></span>' +
    line('M9 6L15 12L9 18', 21);
  $('today').hidden = false;
  $('tend').hidden = state.room || state.trip.area !== 'farm';
  $('tend').setAttribute('aria-label', say('Tend the six garden beds', '照料六块菜地'));
  state.plots.forEach((p, i) => {
    let button = $('tend').children[i];
    if (!button) {
      button = document.createElement('button');
      button.dataset.bed = i;
      button.dataset.do = 'plot' + i;
      $('tend').append(button);
    }
    const action = plotAction(state, i);
    const label = {
      plant: say('Plant', '播种'),
      water: say('Water', '浇水'),
      harvest: say('Pick', '采摘'),
      wait: say('Wet', '已浇'),
    }[action];
    button.dataset.kind = action;
    const full = translate('Bed ' + (i + 1) + ', ' + plotText(i));
    button.setAttribute('aria-label', full);
    button.title = full;
    button.innerHTML = icon(p ? crops[p.kind].icon : 'seeds', 27) + label;
  });
}
function drawUI() {
  const s = state;
  view.sync(s);
  journey.refresh();
  renderErrand();
  life.refresh();
  tide.refresh();
  decor.refresh();
  hud.refresh(s);
  const who = visitorOf(s),
    visited = s.friends[who].visit === s.day;
  $('visitor').innerHTML = icon(visited ? 'heart' : 'flower', 16) + say(friends[who][0], friends[who][1]);
  $('visitor').setAttribute(
    'aria-label',
    say('Talk to ' + friends[who][0], '和' + friends[who][1] + '聊天') +
      (visited ? say(' · Visited today', ' · 今天已见面') : ''),
  );
  const time = period(s),
    sky = raining(s.day) ? 'cloud' : time === 3 ? 'moon' : 'sun';
  const compact = (n) =>
    n < 10000
      ? n
      : new Intl.NumberFormat(lang(), { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  $('date').innerHTML =
    icon(sky, 32) +
    '<span><strong data-local>' +
    say('Day ' + compact(s.day), '第 ' + compact(s.day) + ' 天') +
    '</strong><small>' +
    periods[time] +
    '</small></span>';
  const amount = s.bag.reduce((n, x) => n + x, 0);
  $('wallet').innerHTML = icon('coin', 23) + '<span>' + compact(s.coins) + '</span>';
  $('wallet').setAttribute('aria-label', 'Market and bag, ' + s.coins + ' coins, ' + amount + ' items');
  $('audio').innerHTML = line(
    'M3 9H7L12 5V19L7 15H3Z ' +
      (s.sound ? 'M16 8Q19 12 16 16M19 5Q25 12 19 19' : 'M16 9L22 15M22 9L16 15'),
    24,
  );
  $('audio').title = s.sound ? 'Mute sound' : 'Enable sound';
  $('audio').setAttribute('aria-label', $('audio').title);
  const list = s.room
    ? [
        ['room', 'house', 'Outside'],
        ['pet', 'heart', s.pet ? 'Play' : 'Pip'],
        ['lamp', 'lamp', s.lamp ? 'Light off' : 'Light on'],
        ['star', 'star', 'Charm'],
        ['rest', 'bed', 'Sleep'],
      ]
    : s.trip.area !== 'farm'
      ? actions(s.trip.area)
      : [
          ['seeds', 'seeds', 'Seeds'],
          ['garden', 'water', 'Garden'],
          ['fish', 'rod', 'Fish'],
          ['pet', 'heart', s.pet ? 'Play' : 'Pip'],
          ['room', 'house', 'Cottage'],
        ];
  const focus = $('actions').contains(document.activeElement) ? document.activeElement.dataset.do : null;
  $('actions').innerHTML = list
    .map(
      ([action, pic, label]) =>
        '<button data-do="' +
        action +
        '">' +
        icon(pic, 44) +
        (action === 'seeds' ? '<span class="token">' + icon(crops[s.seed].icon, 18) + '</span>' : '') +
        label +
        '</button>',
    )
    .join('');
  if (focus)
    (
      [...$('actions').children].find((btn) => btn.dataset.do === focus) || $('actions').firstElementChild
    )?.focus({ preventScroll: true });
  $('marks').replaceChildren();
  markers = [];
  if (!s.room && s.trip.area !== 'farm') {
    for (const [id, n] of view.spots) {
      if (n.area !== s.trip.area || s.trip.gathered.includes(id)) continue;
      if (stalls[id]) marker(id, '<b class="hotspot">' + icon(stalls[id].icon, 22) + '</b>', 22);
      else marker(id, '<span class="spark">✦</span>', nodes[id] === 'apple' ? 39 : 15);
    }
  }
  if (!s.room && s.trip.area === 'farm')
    s.plots.forEach((p, i) => {
      const a = plotAction(s, i);
      if (a === 'harvest') marker('plot' + i, '<span class="spark">✦</span>', p.kind === 2 ? 44 : 20);
      if (a === 'water') marker('plot' + i, icon('water', 19), p.kind === 2 ? 33 : 19);
    });
  hover('');
}
function track(anchor) {
  if (tide?.active()) return tide.position(anchor);
  if (decor?.active()) return decor.position(anchor);
  if ($('game').matches('.together,.viewOnly')) return;
  if (life?.active()) {
    life.position(anchor);
    return;
  }
  if (journey?.active()) {
    journey.position(anchor);
    return;
  }
  function place(node, key, dy) {
    const [x, y] = anchor(key);
    node.style.left = Math.round(x) + 'px';
    node.style.top = Math.round(y - dy) + 'px';
  }
  const compact = innerWidth < 590;
  const guest = $('visitor');
  guest.hidden = state.room || cast || state.trip.area !== 'farm';
  if (!guest.hidden) {
    place(guest, 'life:visit', 11);
    const x = parseFloat(guest.style.left),
      y = parseFloat(guest.style.top);
    const edge = guest.offsetWidth / 2 + 5;
    if (x < edge || x > innerWidth - edge || y < 106 || y > innerHeight - 88) guest.hidden = true;
  }
  for (const { node, key, dy } of markers) {
    node.hidden = cast || (compact && innerWidth < 370);
    if (!node.hidden) place(node, key, dy * (compact ? 0.52 : 1));
  }
  const tip = $('tip'),
    guide = $('guide');
  tip.hidden = busy || cast || !target || !tip.textContent;
  if (!tip.hidden) {
    place(tip, target, 24);
    tip.style.left =
      Math.max(
        tip.offsetWidth / 2 + 4,
        Math.min(innerWidth - tip.offsetWidth / 2 - 4, parseFloat(tip.style.left)),
      ) + 'px';
  }
  guide.hidden =
    busy ||
    cast ||
    state.trip.area !== 'farm' ||
    target !== '' ||
    state.room ||
    state.day !== 1 ||
    state.actions !== 0 ||
    plotAction(state, 3) !== 'harvest' ||
    dialog.open;
  if (!guide.hidden) {
    place(guide, 'plot3', compact ? 18 : 32);
    const x = parseFloat(guide.style.left),
      y = parseFloat(guide.style.top);
    const edge = guide.offsetWidth / 2 + 4;
    if (x < edge || x > innerWidth - edge || y < 110 || y > innerHeight - 92) guide.hidden = true;
  }
  if (!guest.hidden) {
    const rival = tip.hidden ? guide : tip;
    if (!rival.hidden) {
      const a = guest.getBoundingClientRect(),
        b = rival.getBoundingClientRect();
      if (a.right + 4 > b.left && a.left - 4 < b.right && a.bottom + 8 > b.top && b.bottom + 8 > a.top)
        guest.hidden = true;
    }
  }
}
function sheet(title, pic, html) {
  const refresh = dialog.open && dialog.dataset.menu === title;
  const focused = refresh && document.activeElement?.dataset.do;
  const scroll = refresh ? dialog.scrollTop : 0;
  dialog.dataset.menu = title;
  $('toast').hidden = true;
  $('sheet').innerHTML =
    '<div class="sheetTitle"><button class="close" aria-label="Close" data-do="close">' +
    xmark +
    '</button><h2 id="title">' +
    icon(pic, 36) +
    title +
    '</h2></div>' +
    html +
    '<div role="status" id="status"></div>';
  if (!dialog.open) dialog.showModal();
  const buttons = [...dialog.querySelectorAll('button')];
  const previous = buttons.findIndex((b) => b.dataset.do === focused);
  const selected =
    previous < 0
      ? buttons[0]
      : [...buttons.slice(previous), ...buttons.slice(0, previous).reverse()].find((b) => !b.disabled);
  selected?.focus({ preventScroll: true });
  dialog.scrollTop = scroll;
  if (previous >= 0 && selected?.dataset.do !== focused && selected?.matches(':focus-visible'))
    selected.scrollIntoView({ block: 'nearest' });
}
function notice(msg) {
  if (dialog.open) $('status').textContent = msg;
  else toast(msg);
}
function marketStock(s) {
  const amount = saleValue(s),
    k = request(s).index;
  if (!total(s)) return '<p>Pick ripe crops or catch a fish to sell here.</p>';
  const protect = !!reserved(s, k);
  const name = (i) => translate(items[i].name, lang());
  const rows = s.bag
    .map((n, i) =>
      !n
        ? ''
        : row(
            'sellOne:' + i,
            items[i].icon,
            name(i) + ' ×' + n,
            (reserved(s, i) ? say('1 held · ', '已预留 1 份 · ') : '') +
              (spare(s, i) ? say('Sell one', '卖出一份') : say('For delivery', '委托物品')),
            coins(items[i].price),
            '',
            !spare(s, i),
          ),
    )
    .join('');
  const keep =
    !s.delivered && s.bag[k]
      ? '<button class="holdOrder" data-do="reserve">' +
        icon('book', 24) +
        '<span>' +
        (protect
          ? say('Saving one ' + name(k).toLowerCase() + ' for the letter', '为委托留了 1 份' + name(k))
          : say('Reserved stock released for today', '今天已解除预留')) +
        '</span><b>' +
        (protect ? say('Release', '解除') : say('Keep one', '留一份')) +
        '</b></button>'
      : '';
  return (
    '<div data-local class="inventory">' +
    keep +
    rows +
    primary(
      'sell',
      (protect ? say('Sell surplus', '卖出多余物品') : say('Sell all', '全部卖出')) +
        ' · +' +
        amount +
        say(' coins', ' 金币'),
      !amount,
    ) +
    '</div>'
  );
}
function showMenu(name) {
  const s = state;
  const letter = request(s);
  const mailLink = row(
    'mail',
    items[letter.index].icon,
    s.delivered ? 'Letter delivered' : 'Mail from ' + letter.from.split(',')[0],
    s.delivered
      ? 'New mail tomorrow'
      : items[letter.index].name + ' wanted · ' + letter.reward + ' coins',
  );
  if (name === 'mail')
    sheet(
      'Island post',
      'book',
      '<div data-local>' +
        primary('life:friends', say('Visit neighbors', '拜访邻居')) +
        '</div>' +
        '<p>Day ' +
        s.day +
        ' · ' +
        letter.from +
        '</p>' +
        '<div class="card">' +
        letter.text +
        '</div>' +
        '<p>' +
        (s.letters === 1 ? '1 delivery' : s.letters + ' deliveries') +
        ' made · New mail every morning</p>' +
        (s.delivered
          ? '<h3>Delivered · Thank you!</h3>'
          : row(
              'deliver',
              items[letter.index].icon,
              'Send ' + items[letter.index].name.toLowerCase(),
              s.bag[letter.index] + ' in your bag',
              coins(letter.reward),
              '',
              !s.bag[letter.index],
            )) +
        primary('market', 'Open market'),
    );
  if (name === 'seeds')
    sheet(
      'Seed pouch',
      'seeds',
      '<p>Choose a seed, then tap an empty bed. You pay only when you plant.</p>' +
        crops
          .map((c, i) =>
            row(
              'seed' + i,
              c.icon,
              c.name,
              count(c.days, 'watered night') + ' · Sells for ' + c.price,
              c.cost ? coins(c.cost) : '<b>Free</b>',
              i === s.seed ? 'active' : '',
            ),
          )
          .join(''),
    );
  if (name === 'market') {
    const next = furnishings[s.owned];
    sheet(
      'Island market',
      'bag',
      '<p>' +
        s.coins +
        ' coins in your purse</p>' +
        mailLink +
        '<h3>In your bag</h3>' +
        marketStock(s) +
        '<h3>Cottage keepsakes · ' +
        s.owned +
        '/3</h3>' +
        (next
          ? row(
              'buy',
              next.icon,
              'Buy ' + next.name.toLowerCase(),
              'Placed in your cottage',
              coins(next.price),
              '',
              s.coins < next.price,
            )
          : '<p>You’ve collected the whole set!</p>') +
        (s.owned
          ? '<div class="finds">' +
            furnishings
              .slice(0, s.owned)
              .map((f) => icon(f.icon, 36))
              .join('') +
            '</div>'
          : ''),
    );
  }
  if (name === 'garden')
    sheet(
      'Kitchen garden',
      'water',
      '<p>Tap a bed here or on the island. Watered plants grow while you sleep.</p><div class="grid">' +
        s.plots
          .map((p, i) =>
            row(
              'plot' + i,
              crops[p?.kind ?? s.seed].icon,
              p ? crops[p.kind].name : 'Empty',
              { plant: 'Plant', water: 'Water', wait: 'Watered', harvest: 'Harvest' }[plotAction(s, i)],
              '',
              '',
              plotAction(s, i) === 'wait',
            ),
          )
          .join('') +
        '</div>' +
        row('seeds', 'seeds', 'Select seeds', 'Now planting ' + crops[s.seed].name.toLowerCase()),
    );
  if (name === 'garden') {
    [...$('sheet').querySelectorAll('.grid button')].forEach((b, i) =>
      b.setAttribute('aria-label', 'Bed ' + (i + 1) + ', ' + plotText(i)),
    );
  }
  if (name === 'rest')
    sheet(
      'Turn in for the night?',
      'moon',
      '<div class="card">' +
        count(s.picked, 'crop') +
        ' picked · ' +
        s.caught +
        ' fish caught<small>' +
        s.sold +
        ' coins earned today</small></div>' +
        '<p>' +
        (dryCount(s) ? count(dryCount(s), 'dry bed') + ' will wait another day. ' : '') +
        'Watered crops grow overnight. Ripe crops stay fresh.</p><h3>Tomorrow · ' +
        (raining(s.day + 1) ? 'Rain waters your garden' : 'Sunny') +
        '</h3>' +
        '<div data-local>' +
        (s.voyage.away ? '<p>' + life.arrival() + '</p>' : '') +
        (festivalNow(s)
          ? row(
              'tide:party',
              holidays[season(s.day)][2],
              say(...holidays[season(s.day)].slice(0, 2)),
              say('Last chance for the stamp tonight', '今晚可以领节日印章'),
              '<b>' + say('Join', '参加') + '</b>',
            )
          : '') +
        (s.street.lastOpen !== s.day
          ? '<p>' + say('The boardwalk is still open for business.', '今天的商街还没有营业。') + '</p>'
          : '') +
        '</div>' +
        primary('sleep', 'Sleep until day ' + (s.day + 1)),
    );
  if (name === 'log')
    sheet(
      'Island log',
      'sun',
      '<div data-local>' +
        primary('tide:book', say('Island journal', '海岛回忆录')) +
        primary('life:friends', say('Visit neighbors', '拜访邻居')) +
        '</div>' +
        '<div class="card note">' +
        summary(s) +
        '</div><p>' +
        readyCount(s) +
        ' ready to pick · ' +
        dryCount(s) +
        ' need water</p>' +
        mailLink +
        (cove.supports?.('ui.reviewContext')
          ? '<div data-local>' +
            primary('postcard', say('Review my island postcard', '预览我的海岛明信片')) +
            '</div>'
          : cove.actions?.register
            ? '<p data-local>' +
              say(
                'In Chat, type @Cozy Cove to review and attach a postcard from this day.',
                '在聊天中输入 @Cozy Cove，预览并附上今天的海岛明信片。',
              ) +
              '</p>'
            : '') +
        (cove.supports?.('chat.addToDraft') ? primary('share', 'Add to chat draft') : '') +
        row('book', 'book', 'Field book', 'Collection and controls'),
    );
  if (name === 'book')
    sheet(
      'Cozy Cove',
      'book',
      '<p>Travel across seven bridges, or use the map to jump to an island. Help Mira restore the lighthouse in Lantern Port.</p>' +
        (hostTheme()
          ? ''
          : '<div data-local>' +
            primary(
              'theme',
              isDark() ? say('Use light theme', '切换至浅色') : say('Use dark theme', '切换至深色'),
            ) +
            '</div>') +
        '<div data-local>' +
        primary('tide:book', say('Island journal', '海岛回忆录')) +
        primary('tide:calendar', say('Island festivals', '四季庆典')) +
        (s.trip.area === 'farm' ? primary('tide:pip', say('Play with Pip', '陪皮皮玩')) : '') +
        '</div>' +
        primary('kit', 'View expedition progress') +
        '<h3>Field book · ' +
        s.album.filter(Boolean).length +
        '/' +
        items.length +
        '</h3><div class="finds">' +
        items
          .map(
            (item, i) =>
              '<span role="img" aria-label="' +
              item.name +
              ' × ' +
              s.album[i] +
              '" title="' +
              item.name +
              ' × ' +
              s.album[i] +
              '" class="' +
              (s.album[i] ? '' : 'locked') +
              '">' +
              icon(item.icon, 36) +
              '</span>',
          )
          .join('') +
        '</div>' +
        '<p>Pet Pip once a day to grow your bond. ' +
        hearts(s) +
        '/5 hearts.</p>' +
        '<h3>Life on the island</h3><p>Tap sparkling crops to harvest. Tap an empty bed to sow, then tap again to water. Carrot seeds are always free.</p>' +
        '<div class="card">Fish at the jetty and sell your haul from the bag. Buy three keepsakes for your cottage.<small>Tap the bed inside to sleep. Nothing wilts while you’re away.</small></div>' +
        '<p>Tap the grass to walk or use WASD and arrow keys. Drag to turn the island, scroll to zoom. Your copy saves automatically.</p>' +
        primary('log', 'Today’s log'),
    );
  if (name === 'star')
    sheet(
      'Window charm',
      'star',
      '<div class="card">' +
        (charm ? '<img id="print" alt="Your charm">' : 'A little star to catch the morning light.') +
        '</div>' +
        '<p>Hang a keepsake by the window. Tap it to make it swing.</p>' +
        primary('swing', 'Give it a swing') +
        (isPhoto() ? row('photo', 'heart', 'Make a photo charm', 'Use Cove’s local cutout tool') : '') +
        (charm ? primary('clear', 'Restore the star') : ''),
    );
  if ($('print')) $('print').src = charm;
}

function beginFishing() {
  cast = true;
  biting = false;
  view.fish(true);
  sfx('hook');
  $('actions').hidden = true;
  for (const button of document.querySelectorAll('header button:not(#audio)')) button.disabled = true;
  $('fishing').hidden = false;
  $('toast').hidden = true;
  $('camera').hidden = true;
  $('fishing').innerHTML =
    icon('rod', 40) +
    '<div role="status"><strong>Watch the float…</strong><small>' +
    count(catchLimit - state.caught, 'cast') +
    ' left today</small></div>' +
    '<button class="primary" data-do="reel" disabled>Wait…</button><button class="close" data-do="stop" aria-label="Stop fishing">' +
    xmark +
    '</button>';
  const btn = $('fishing').querySelector('.primary');
  biteTimer = setTimeout(
    () => {
      biting = true;
      view.bite();
      sfx('water');
      $('fishing').querySelector('strong').textContent = 'A bite!';
      btn.textContent = 'Reel in';
      btn.disabled = false;
      btn.focus({ preventScroll: true });
    },
    1400 + Math.random() * 1300,
  );
}
function endFishing() {
  clearTimeout(biteTimer);
  cast = biting = false;
  $('fishing').hidden = true;
  $('camera').hidden = false;
  $('actions').hidden = false;
  for (const button of document.querySelectorAll('header button:not(#audio)')) button.disabled = false;
  view.fish(false);
  hud.afterFishing();
}
function reach(key) {
  return new Promise((done) => view.approach(key, done));
}
async function commit(evt, value) {
  const next = apply(state, evt, value);
  if (next === state) return false;
  try {
    await save(next);
  } catch {
    error('Your island may have changed in another window. Reopen to check your last save.');
    return false;
  }
  state = next;
  if (evt === 'language' || evt === 'theme') preferences();
  drawUI();
  return true;
}
async function usePlot(i) {
  const act = plotAction(state, i),
    p = state.plots[i],
    crop = crops[p?.kind ?? state.seed];
  if (act === 'wait') return toast(plotText(i));
  if (act === 'plant' && state.coins < crop.cost) {
    showMenu('seeds');
    notice('Not enough coins. Carrots are free.');
    return;
  }
  await reach('plot' + i);
  if (!(await commit('plot', i))) return;
  view.action(act);
  sfx(act);
  if (act === 'harvest') reward('plot' + i, crop.icon);
  const note = {
    harvest: crop.name + ' picked! Open the bag to sell.',
    plant:
      crop.name +
      ' planted · ' +
      (raining(state.day)
        ? 'Rain watered it'
        : state.trip.tools.includes('sprinkler')
          ? 'Sprinkler on'
          : 'Tap again to water'),
    water:
      'Watered · ' +
      (dryCount(state) ? count(dryCount(state), 'dry bed') + ' left' : 'All set for the night!'),
  };
  if (act === 'harvest' && p.kind === season(state.day)) {
    toast(
      say(crop.name + ' picked! ×2 · Seasonal harvest', '收获' + translate(crop.name) + ' ×2 · 当季双倍'),
    );
  } else if (act === 'harvest' && !state.delivered && request(state).index === p.kind) {
    const { from, reward: pay } = request(state);
    toast(
      say(
        crop.name + ' picked! Deliver to ' + from.split(',')[0] + ' for ' + pay + ' coins.',
        '收获了' + translate(crop.name) + '！交付委托可获得 ' + pay + ' 金币。',
      ),
    );
  } else toast(note[act]);
}
async function charmImage(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
async function changeCharm(remove) {
  let data = '',
    img;
  if (!remove) {
    const result = await cove.images.removeBackground();
    if (!result || !dialog.open) return;
    const original = await charmImage(result.dataUrl);
    const a = document.createElement('canvas');
    a.width = a.height = 160;
    const s = 148 / Math.max(original.width, original.height),
      w = original.width * s,
      h = original.height * s;
    a.getContext('2d').drawImage(original, 80 - w / 2, 80 - h / 2, w, h);
    data = a.toDataURL('image/png');
    img = await charmImage(data);
  }
  try {
    await writeCharm(data);
  } catch {
    error('Your charm could not be saved. Reopen to check the latest version.');
    return;
  }
  charm = data;
  view.charm(img);
  dialog.close();
  view.action('star');
  sfx('charm');
}
async function handle(key) {
  if (key === 'retry') {
    location.reload();
    return;
  }
  if (!key || !state || !$('load').hidden) return;
  if (busy) {
    if (key.startsWith('enter:')) return;
    if (!dialog.open && $('load').hidden && $('transition').hidden) toast('One moment…', 600);
    return;
  }
  hud.before(key);
  if (key === 'next' && !cast) key = nextStep(state).key;

  if (key === 'life:rest') key = 'rest';
  if (life.active() && !key.startsWith('life:') && key !== 'close') return;
  if (tide.active() && !key.startsWith('tide:')) return;
  if (decor.active() && !key.startsWith('decor:') && key !== 'close') return;
  if (key === 'close') {
    dialog.close();
    return;
  }
  if (cast && !['reel', 'stop', 'sound'].includes(key)) return;
  if (key === 'plus' || key === 'minus' || key === 'reset')
    return view.adjust({ plus: 0.12, minus: -0.12, reset: 0 }[key]);
  if (['seeds', 'garden', 'book', 'log', 'market', 'rest', 'star', 'mail'].includes(key)) {
    sfx('open');
    showMenu(key);
    if (key === 'star') view.action('star');
    return;
  }
  busy = true;
  try {
    if (key.startsWith('tide:')) return await tide.run(key);
    if (key.startsWith('decor:')) return await decor.run(key);
    if (key === 'life:visit') {
      await reach(key);
      view.action('chat');
      sfx('open');
    }
    if (key.startsWith('life:')) return await life.run(key);
    if (key === 'language') {
      $('toast').hidden = true;
      await commit('language');
      return;
    }
    if (key === 'theme') {
      if (await commit('theme', isDark())) showMenu('book');
      return;
    }
    if (key === 'postcard') {
      try {
        const result = await cove.ui.reviewContext();
        if (result?.ok) dialog.close();
        else
          notice(
            say(
              'In Chat, type @Cozy Cove to attach a postcard.',
              '在聊天中输入 @Cozy Cove 即可附上明信片。',
            ),
          );
      } catch {
        notice(
          say(
            'Check Chat access, then type @Cozy Cove in Chat.',
            '检查聊天权限，然后在聊天中输入 @Cozy Cove。',
          ),
        );
      }
      return;
    }
    if (journey.handles(key)) return await journey.run(key);
    if (key === 'share') {
      try {
        await cove.chat.addToDraft(translate(summary(state)));
        notice('Added to your chat draft. Review it before sending.');
      } catch {
        notice(
          'Chat is unavailable. Check the Chat permission and open this island beside a conversation.',
        );
      }
      return;
    }
    if (key === 'photo' || key === 'clear') return await changeCharm(key === 'clear');
    if (key.startsWith('sellOne:') || key === 'reserve') {
      const i = Number(key.split(':')[1]);
      if (await commit(key === 'reserve' ? 'reserve' : 'sellOne', i)) {
        showMenu('market');
        if (key !== 'reserve') {
          sfx('shop');
          notice(translate(items[i].name, lang()) + ' · +' + items[i].price + say(' coins', ' 金币'));
        }
      }
      return;
    }
    if (!['buy', 'sell'].includes(key)) dialog.close();
    if (key === 'sound') {
      if (await commit('sound')) {
        if (state.sound) sfx('open');
        else mute();
      }
    } else if (key.startsWith('plot')) await usePlot(+key.at(-1));
    else if (key.startsWith('seed')) {
      if (await commit('seed', +key.at(-1))) {
        sfx('open');
        toast(crops[state.seed].name + ' seeds · Tap an empty bed');
      }
    } else if (key === 'fish') {
      if (state.caught >= catchLimit) return toast('The tide is out. Come back tomorrow.');
      await reach('fish');
      beginFishing();
    } else if (key === 'stop') endFishing();
    else if (key === 'reel' && biting) {
      const rewardFish = fish[availableFish(state)];
      endFishing();
      if (await commit('fish')) {
        sfx('catch');
        reward('fish', rewardFish.icon);
        toast(
          season(state.day) === 3
            ? say(rewardFish.name + ' ×2 · Winter catch', translate(rewardFish.name) + ' ×2 · 冬季双倍')
            : 'Caught a ' + rewardFish.name.toLowerCase() + '! Worth ' + rewardFish.price + ' coins.',
        );
      }
    } else if (key === 'give' || key === 'deliver') {
      const { reward: pay, from } = request(state),
        old = state;
      if (await commit('deliver')) {
        const i = friends.findIndex((r) => from.startsWith(r[0]));
        const extra = state.coins - old.coins - pay;
        const gained = state.friends[i].hearts > old.friends[i].hearts;
        const note =
          say(...friends[i].slice(0, 2)) +
          say(' · Delivery +', ' · 委托 +') +
          pay +
          say(' coins', ' 金币') +
          (extra ? say(' · 5 hearts +40 coins', ' · 满心奖励 +40 金币') : gained ? ' · +1 ♥' : '');
        sfx('shop');
        if (key === 'deliver') {
          showMenu('market');
          notice(note);
        } else {
          reward('mail', 'coin');
          toast(note, 3100);
        }
      }
    } else if (key === 'pet' || key === 'pet-again') {
      if (key === 'pet' && state.pet) return tide.run('tide:pip');
      await reach('pet');
      await commit('pet');
      view.action('pet');
      sfx('pet');
      reward('pet', 'heart');
      toast('Pip purrs · ' + hearts(state) + '/5 hearts');
    } else if (key === 'swing') {
      view.action('star');
      sfx('charm');
    } else if (key === 'buy' || key === 'sell') {
      const label =
        key === 'buy'
          ? furnishings[state.owned].name + ' added to your cottage!'
          : 'Sold for ' + saleValue(state) + ' coins.';
      if (await commit(key, state.owned)) {
        sfx('shop');
        showMenu('market');
        notice(label);
      }
    } else if (key === 'room' || key === 'lamp') {
      if (await commit(key)) sfx(key === 'lamp' ? 'lamp' : 'open');
    } else if (key === 'sleep') {
      sfx('rest');
      const cover = $('transition');
      cover.innerHTML =
        icon(raining(state.day + 1) ? 'cloud' : 'sun', 72) +
        '<strong>Day ' +
        (state.day + 1) +
        '</strong>';
      cover.hidden = false;
      if (await commit('rest')) {
        await new Promise((resolve) => setTimeout(resolve, 950));
        if (state.voyage.unread) {
          sfx('catch');
          await life.run('life:trips');
        } else if (state.voyage.away) toast(life.arrival(), 3400);
        else if (state.day % 7 === 0)
          toast(
            say('Festival day! Three extra guests at the pier.', '今天有庆典！商街多了 3 位客人。'),
            3400,
          );
        else
          toast(
            (raining(state.day) ? 'Rain watered the garden' : 'Good morning, Pip!') +
              ' · ' +
              readyCount(state) +
              ' ready to pick',
          );
      }
      cover.hidden = true;
    }
  } catch {
    if (key === 'photo')
      notice(
        say(
          'Check image access and install the background removal model in Cove. Your charm is unchanged.',
          '请检查图片权限，并在 Cove 中安装抠图模型。原挂件已保留。',
        ),
      );
    else notice('That didn’t work. Check app permissions and try again.');
  } finally {
    busy = false;
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-do]');
  if (b) handle(b.dataset.do);
  if (e.target === dialog && !busy) dialog.close();
});
// Arrow keys navigate the focused group. Only the island itself uses them for walking.
document.addEventListener('keydown', (e) => {
  if (!$('load').hidden || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Escape' && !dialog.open && hud?.escape()) {
    e.preventDefault();
    return;
  }
  if (tide?.active()) {
    if (e.key === 'Escape') {
      e.preventDefault();
      handle('tide:exit');
    }
    return;
  }
  if (decor?.active() || $('game').classList.contains('viewOnly')) return;
  if (life?.active() && !dialog.open && e.key === 'Escape') {
    e.preventDefault();
    handle(life.moving() ? 'life:cancel' : 'life:home');
    return;
  }
  const group = e.target.closest?.('#regions,#lots,#tend,#actions,.chimes,.sand,.grid');
  if (group && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
    const buttons = [...group.querySelectorAll('button')];
    const width = group.matches('.sand') ? 4 : group.matches('.grid,#regions,#lots') ? 3 : 1;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -width, ArrowDown: width, Home: 1, End: -1 }[
      e.key
    ];
    let index = e.key === 'Home' ? -1 : e.key === 'End' ? buttons.length : buttons.indexOf(e.target);
    e.preventDefault();
    for (let i = 0; i < buttons.length; i++) {
      index = (index + step + buttons.length) % buttons.length;
      if (!buttons[index].disabled) {
        buttons[index].focus();
        break;
      }
    }
    return;
  }
  if (cast && !busy && e.key === 'Escape') endFishing();
  else if (
    !cast &&
    !busy &&
    !dialog.open &&
    !state?.room &&
    !e.altKey &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.repeat &&
    (e.key.toLowerCase() === 'm' || (e.key === 'Escape' && journey?.active()))
  )
    handle('map');
});
async function init() {
  $('book').innerHTML = icon('book', 28) + '<span>Field book</span>';
  $('guide').textContent = 'Tap to harvest';
  $('camera').innerHTML =
    '<button data-do="plus" aria-label="Zoom in">+</button><button data-do="reset" aria-label="Reset view" title="Reset view">' +
    arrows +
    '</button><button data-do="minus" aria-label="Zoom out">−</button>';
  try {
    state = await openIsland();
    preferences();
    registerPostcard(() => state, lang);
    const adapt = (context) => {
      $('game').dataset.surface = context?.surface === 'panel' ? 'panel' : 'page';
    };
    adapt(cove.ui?.getContext?.());
    cove.ui?.onContextChange?.(adapt);
    charm = (await readCharm()) || '';
  } catch {
    return error('Could not open your local save. Open the app again in Cove.');
  }
  try {
    hud = islandControls(say, line, () => busy || cast || !!dialog.open);
    view = createScene($('island'), handle, hover, track);
    life = lifeUI({
      get: () => state,
      view,
      sheet,
      row,
      primary,
      dialog,
      commit,
      say,
      sfx,
      toast,
      notice,
    });
    tide = tideUI({
      get: () => state,
      view,
      sheet,
      row,
      primary,
      dialog,
      commit,
      say,
      sfx,
      toast,
      showMenu,
    });
    decor = decorator({ get: () => state, view, sheet, row, dialog, commit, say, sfx });
    $('worldMap').insertAdjacentHTML('afterbegin', icon('map', 34));
    journey = expedition({
      get: () => state,
      view,
      sheet,
      row,
      primary,
      dialog,
      notice,
      sfx,
      commit,
      reach,
      reward,
      toast,
    });
    drawUI();
  } catch (e) {
    console.error('Scene startup failed', e.name);
    return error('Could not open the 3D scene. Check that WebGL 2 is enabled in this browser.');
  }
  if (charm)
    try {
      view.charm(await charmImage(charm));
    } catch {
      toast('Could not display your photo charm.');
    }
  $('load').hidden = true;
  const checkBoat = () => {
    if (!state.voyage.away || document.hidden || busy || hud.active() || !$('load').hidden) return;
    const timer = dialog.open && $('tripTimer');
    if (timer) timer.textContent = life.arrival();
    if (
      (!dialog.open || timer) &&
      !cast &&
      !life.active() &&
      !journey.active() &&
      !decor.active() &&
      !tide.active() &&
      state.voyage.away.due <= Date.now()
    )
      void handle('life:arrive');
  };
  checkBoat();
  document.addEventListener('visibilitychange', checkBoat);
  window.addEventListener('focus', checkBoat);
  dialog.addEventListener('close', checkBoat);
  setInterval(checkBoat, 1000);
}
init();
