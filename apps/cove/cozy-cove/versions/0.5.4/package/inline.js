import { readCards, describe, describeTravel, describeFestival } from './postcard.js';
import { travelArt } from './travel-art.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id);
let cards,
  choices,
  current = 0,
  route = false,
  zh = false;
const notes = { travel: false, festival: false };
const label = (en, cn) => (zh ? cn : en);

function row(key, text, quantity, ready) {
  const li = document.createElement('li');
  const source = document.createElement('span');
  const value = document.createElement('b');
  li.innerHTML = icon(key, 24);
  source.textContent = text;
  value.textContent = quantity;
  if (ready) value.className = 'ready';
  li.append(source, value);
  $('rows').append(li);
}

function renderIsland(card) {
  const { title, progress, item, supplies } = describe(card, zh ? 'zh' : 'en');
  $('card').classList.toggle('lit', !supplies.length);
  $('day').textContent = item.label;
  $('goal').textContent = title;
  $('progress').textContent = progress;
  $('crops').textContent = label('Harvest', '收获');
  $('fish').textContent = label('Fish', '钓鱼');
  $('money').textContent = label('Coins', '金币');
  $('places').textContent = label('Islands', '岛屿');
  $('harvest').textContent = card.picked;
  $('catch').textContent = card.caught;
  $('balance').textContent = card.coins;
  $('visited').textContent = card.visited + '/6';
  $('rows').replaceChildren();
  if (supplies.length) {
    const ready = supplies.every((s) => s.held >= s.need);
    $('supplies').textContent = route
      ? label('Gather for Lantern Port', '收集材料后前往灯塔港')
      : ready
        ? label('Ready for Lantern Port', '材料齐了，去灯塔港吧！')
        : label('Supplies · held / needed', '修复材料 · 已有 / 所需');
    for (const { key, held, need, material, source } of supplies) {
      const amount = held >= need ? label('Packed', '已备齐') : material + ' ×' + (need - held);
      row(key, route ? source : material, route ? amount : held + ' / ' + need, held >= need);
    }
    return route ? label('Show supplies', '查看材料') : label('Show route', '查看路线');
  } else {
    $('supplies').textContent = label('Lantern Port · Lighthouse income', '灯塔港 · 灯塔收入');
    row('lighthouse', label('Mornings paid', '已领取天数'), card.daysLit);
    row(
      'coin',
      route ? label('All coins earned', '累计收入') : label('Coins per morning', '每日收入'),
      route ? String(BigInt(card.daysLit) * 18n) : '18',
      true,
    );
    return route ? label('Daily income', '每日收入') : label('Total income', '累计收入');
  }
}
// Four paper-cut prints share an island silhouette and a hand-stamped paw.
function festivalArt(id) {
  const [sky, horizon, sea, shore, foliage, accent, light] = [
    ['#63d6ee', '#ffeab3', '#23bccc', '#78ac47', '#eb6888', '#ffacca', '#ffe2d9'],
    ['#171853', '#e6739d', '#325288', '#226368', '#0e3658', '#275284', '#56a8bb'],
    ['#ff7e53', '#ffe09b', '#457f96', '#c98636', '#af3933', '#f47621', '#ffb932'],
    ['#14255a', '#6edada', '#285493', '#d4e5fa', '#106174', '#319c9e', '#ffffff'],
  ][id];
  const series = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const burst = (x, y, r, c) =>
    `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="3">${series(18, (i) => `<path transform="rotate(${i * 20})" opacity="${i % 2 ? 1 : 0.62}" d="M0 8v${r * (i % 2 ? 0.57 : 0.31)}m0 8v2"/>`)}</g>`;
  const stamp = `<g transform="translate(545 52) rotate(14)" fill="#ba3e38"><circle r="39" fill="#fff0cc" stroke="#fff0cc" stroke-dasharray="1 5" stroke-width="5"/><circle r="33" stroke="#ba3e38" fill="none" stroke-width="2"/><path d="M0-4C-7-5-21 11-16 16Q-12 21 0 17Q14 21 17 16C21 10 6-5 0-4"/>${series(4, (i) => `<ellipse transform="rotate(${i * 41 - 61} 0 5)" cy="-15" rx="4.3" ry="6"/>`)}</g>`;
  const star =
    '<path d="m0-13 4 8 9 2-7 6 2 9-8-5-8 5 2-9-7-6 9-2Z" fill="#fff590" stroke="#ffb63d" stroke-width="2"/>';
  const trees = series(
    2,
    (i) =>
      `<g transform="translate(${i ? 488 : 105} 168) scale(${i ? -0.85 : 1} .87)"><path stroke="#753d35" stroke-width="16" d="M0 8v-97m0 54 38-43M0-19l-46-36"/>${id === 3 ? `<path fill="${foliage}" d="M0-121 46-64H32l37 42h-17l31 31H-83l31-31h-17l37-42h-14Z"/><path fill="white" d="M0-121 36-76 21-83 0-70l-11-10-24 4zm-49 80 34-2 23 4 42-7 13 17-49 6-23-6-49 4Z"/><g transform="translate(0 -120)">${star}</g>` : `<g fill="${foliage}"><circle cy="-87" r="54"/><circle cx="-45" cy="-57" r="38"/><circle cx="42" cy="-73" r="34"/></g><path fill="${accent}" d="M-74-52Q-106-99-48-111Q-28-167 33-129Q72-143 86-99Q77-61 31-63Q3-39-29-65Q-65-36-74-52"/><path fill="${light}" d="M-61-83Q-53-114-32-119Q-2-153 38-127Q24-100 6-105Q-6-78-29-91Q-47-74-61-83"/>`}</g>`,
  );
  const sweets = [
    '<ellipse cy="12" rx="42" ry="13" fill="#02a6ac"/><rect x="-33" y="-22" width="66" height="34" fill="#ffe8ab"/><path stroke="#f05252" stroke-width="8" d="M-33-1h66"/><ellipse cy="-20" rx="36" ry="12" fill="white"/><path fill="#ed4848" d="M-10-23q0-28 14-18 18 21-14 18"/><path fill="#7eae23" d="M-12-43Q2-56 9-41"/>',
    '<path d="M-18-22h36v24h-36z" fill="#ffcf65"/><ellipse rx="31" ry="34" fill="#f24634"/><path d="M-18-33h36M-18 33h36" stroke="#592339" stroke-width="9"/>' +
      star,
    '<path stroke="#437231" stroke-width="8" d="M0-14l9-21"/><g fill="#ff8324" stroke="#dc5922" stroke-width="4"><ellipse cx="-14" rx="22" ry="24"/><ellipse cx="14" rx="22" ry="24"/><ellipse rx="14" ry="26"/></g>',
    '<g transform="scale(2.9)">' + star + '</g>',
  ][id];
  const bunting = series(
    9,
    (i) =>
      `<g transform="translate(${140 + 40 * i} ${19 + 28 * Math.sin((Math.PI * i) / 8)})">${id === 3 ? star : id === 1 ? '<ellipse cy="7" rx="9" ry="13" fill="#ffb954"/><path stroke="#6e163d" stroke-width="4" d="M-6-5H6M-6 17H6"/>' : `<path fill="${['#f84d43', '#28b59a', '#ffca4b'][i % 3]}" d="M-14 0h28L0 24Z"/>`}</g>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" aria-hidden="true" class="travel-art">
 <defs><linearGradient id="season-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/></linearGradient></defs>
 <path fill="url(#season-sky)" d="M0 0h600v160H0z"/>
 <circle cx="393" cy="89" r="34" fill="#fff9c3"/>
 ${id === 1 ? burst(112, 73, 80, '#ffe479') + burst(478, 100, 64, '#6ceaff') + burst(195, 104, 49, '#ff9ab6') : ''}
 <path fill="${foliage}" opacity=".56" d="M0 152 67 104l31 24 38-13 95 37 63-43 61 41 105-49 38 23 59-36 43 49v46H0Z"/>
 <path fill="${sea}" d="M0 154h600v150H0z"/>
 <path stroke="#d0f5ff" stroke-width="3" opacity=".69" d="M22 194h55m-17 15h42m414-25h58m-96 9h44M4 239h61m442 14h69M17 271h80m-16 10h123m102 7h125m32-10h90"/>
 <ellipse rx="254" ry="18" cx="300" cy="256" fill="#fff5cc" opacity=".55"/>
 <path fill="#583a47" d="M44 231 73 212H511l43 20-41 24-168 16-209-12-65-10Z"/>
 <ellipse cx="300" cy="209" rx="257" ry="50" fill="${shore}"/>
 <path d="M102 165V12M498 165V12M102 13q198 69 396 0" stroke="#572b47" stroke-width="5" fill="none"/>${bunting}
 ${id === 1 ? '' : trees}
 ${series(28, (i) => `<ellipse fill="${id === 2 ? '#ffbe31' : id === 0 ? '#ffdbef' : '#fff9d1'}" rx="${id % 2 ? 2 : 6}" ry="2.8" transform="translate(${(i * 93 + 31) % 596} ${(i * 71 + 21) % 226}) rotate(${i * 105})"/>`)}
 <ellipse cx="300" cy="223" rx="141" ry="22" fill="#562a40" opacity=".24"/>
 <g transform="translate(300 170)" stroke="#6d342a" stroke-width="4">
 <path stroke="#733321" stroke-width="28" fill="none" d="M-43 39q-71 0-64-42"/>
 <path stroke="#fb8b2e" stroke-width="21" fill="none" d="M-43 39q-71 0-64-42"/>
 <path fill="#ffa643" d="M-49 51q-8-77 49-77t49 77Z"/>
 <path fill="#15bdac" d="M-45 18q45 29 90 0l-4 21-41 12-41-12Z"/>
 <path fill="#ffab41" d="M-65-19l6-59 33 21q26-7 51 0l34-21 6 59Q87 33 0 33T-65-19Z"/>
 <path fill="#ff8c82" stroke="none" d="M-55-44v-21l17 13M55-44v-21L38-52"/>
 <path stroke="none" fill="#d7561c" d="M-15-58l8 16 8-17 8 17 7-16M-65-8l16 4-16 4M65-8 49-4l16 4"/>
 <ellipse fill="#ffeab8" stroke="none" cy="10" rx="38" ry="21"/>
 <path fill="none" d="M-37-9q10-15 22 0M15-9q11-15 22 0M-12 9q8 10 12 0 7 10 12 0M-3 4h6L0 7ZM-48 1l-25-5m24 12-22 4M48 1l25-5M49 8l22 4"/>
 ${id === 0 ? '<g fill="#ffc2dc" stroke="#cf6277" stroke-width="2"><ellipse cx="-54" cy="-76" rx="13" ry="6"/><ellipse cx="55" cy="-73" rx="13" ry="6"/></g>' : ''}
 <ellipse fill="#fff5d1" cx="-34" cy="52" rx="18" ry="10"/><ellipse fill="#fff5d1" cx="34" cy="52" rx="18" ry="10"/></g>
 <g transform="translate(155 214)">${sweets}</g><g transform="translate(441 217) scale(.86)">${sweets}</g>${stamp}</svg>`;
}

function renderPicture(kind) {
  const festival = kind === 'festival';
  const note = notes[kind];
  const card = cards[kind];
  const describeCard = festival ? describeFestival : describeTravel;
  const { place, story, key, gift, stamp } = describeCard(card, zh ? 'zh' : 'en');
  if ($('travel').dataset.kind !== kind) {
    $('travel').dataset.kind = kind;
    $('travelArt').innerHTML = festival ? festivalArt(card.id) : travelArt(card.id);
  }
  $('travelDay').textContent = stamp;
  $('travelName').textContent = place;
  $('travelStory').textContent = story;
  $('travelGift').innerHTML = icon(key, 24);
  const caption = festival ? label('Festival memory', '庆典回忆') : gift;
  $('travelGift').append(caption);
  $('travelArt').inert = note;
  $('travelNote').inert = !note;
  $('travelScene').setAttribute(
    'aria-label',
    note
      ? story + ' ' + caption + '. ' + label('Show the picture', '查看照片')
      : (festival
          ? label('Read the memory from ', '阅读庆典回忆 · ')
          : label('Read Maple’s note from ', '阅读栗子的来信 · ')) + place,
  );
  return note
    ? label('Show picture', '看照片')
    : festival
      ? label('Read memory', '读回忆')
      : label('Read note', '读来信');
}

function render() {
  document.documentElement.lang = zh ? 'zh-Hans' : 'en';
  $('card').hidden = false;
  $('status').textContent = '';
  const kind = choices[current];
  const travel = kind !== 'island';
  $('islandFace').inert = travel;
  $('travel').inert = !travel;
  const next = choices[(current + 1) % choices.length];
  $('switchCard').textContent = {
    island: label('Island', '海岛'),
    travel: label('Maple', '栗子旅行'),
    festival: label('Festival', '庆典'),
  }[next];
  $('flip').setAttribute('aria-controls', travel ? 'travelScene' : 'supplies rows');
  $('language').textContent = label('中文', 'EN');
  $('language').lang = zh ? 'en' : 'zh-Hans';
  $('language').setAttribute('aria-label', label('切换到简体中文', 'Switch to English'));
  $('open').textContent = label('Open App', '打开应用');
  const picture = travel ? kind : choices.find((k) => k !== 'island');
  const noteLabel = picture && renderPicture(picture);
  const routeLabel = cards.island && renderIsland(cards.island);
  $('flip').textContent = travel ? noteLabel : routeLabel;
}

function update(context) {
  $('open').hidden = !cove.supports?.('ui.openPanel');
  // The host may deliver resize and theme events on every frame. Keep the
  // active side, language and focused control for this frozen selection.
  if (cards) return;
  cards = readCards(context.snapshot);
  if (cards) {
    choices = ['island', 'travel', 'festival'].filter((kind) => cards[kind]);
    zh = cards[choices[current]].language === 'zh';
    $('islandFace').hidden = !cards.island;
    $('travel').hidden = !cards.travel && !cards.festival;
    $('switchCard').hidden = choices.length === 1;
    render();
  } else {
    const { items, text } = context.snapshot ?? {};
    const fallback = Array.isArray(items) ? items.map((item) => item?.content).join('\n\n') : '';
    $('status').textContent = fallback || text || 'No island postcard was attached to this answer.';
  }
}

$('switchCard').onclick = () => {
  current = (current + 1) % choices.length;
  render();
};
$('flip').onclick = $('travelScene').onclick = () => {
  const kind = choices[current];
  if (kind === 'island') route = !route;
  else notes[kind] = !notes[kind];
  render();
  const side = $(kind === 'island' ? 'rows' : notes[kind] ? 'travelNote' : 'travelArt');
  side.classList.add('turn');
};
$('panes').onanimationend = (event) => event.target.classList.remove('turn');
$('language').onclick = () => {
  zh = !zh;
  render();
};
$('open').onclick = async () => {
  const button = $('open');
  if (button.hasAttribute('aria-disabled')) return;
  button.setAttribute('aria-disabled', 'true');
  $('status').textContent = '';
  try {
    const result = await cove.ui.openPanel();
    if (!result?.ok) throw Error('Panel unavailable');
  } catch {
    $('status').textContent = label(
      'Could not open the island. Try opening it from My apps.',
      '无法打开小岛。请从“我的应用”重试。',
    );
  } finally {
    button.removeAttribute('aria-disabled');
  }
};

async function boot() {
  await cove.ready;
  update(cove.ui.getContext());
  cove.ui.onContextChange(update);
  if (cove.supports?.('ui.setInlineHeight')) {
    let previous = 0;
    new ResizeObserver(([entry]) => {
      const height = Math.ceil(entry.target.getBoundingClientRect().height);
      if (height === previous) return;
      previous = height;
      cove.ui.setInlineHeight(height).catch(() => {});
    }).observe(document.querySelector('main'));
  }
}
boot().catch(() => {
  $('status').textContent = 'Could not open this postcard. Reopen the saved answer to try again.';
});
