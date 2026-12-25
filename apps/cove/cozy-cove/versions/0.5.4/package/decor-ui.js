import { furniture, palettes, places, plans, usableSpot } from './decor.js';
import { icon } from './icons.js';

const paths = {
  move: 'M12 2V22M2 12H22M8 6L12 2L16 6M6 8L2 12L6 16M18 8L22 12L18 16M8 18L12 22L16 18',
  turn: 'M21 10A9 9 0 1 0 20 17M21 3V10H14',
  pack: 'M3 9H21V20H3ZM2 5H22V9H2ZM9 13H15',
  add: 'M5 12H19M12 5V19',
  prev: 'M15 5L8 12L15 19',
  next: 'M9 5L16 12L9 19',
  finish: 'M4 12L10 18L20 6',
};
function glyph(key, size = 24) {
  return paths[key]
    ? '<svg width="' +
        size +
        '" height="' +
        size +
        '" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        paths[key] +
        '" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"/></svg>'
    : icon(key, size);
}
export function decorator({ get, view, sheet, row, dialog, commit, say, sfx }) {
  const game = document.getElementById('game');
  const ui = document.createElement('section');
  ui.id = 'decorator';
  ui.dataset.local = '';
  ui.hidden = true;
  game.append(ui);
  const name = (item) => say(item[0], item[1]);
  const nameAt = (i) =>
    get().decor.cells[i] ? name(furniture[get().decor.cells[i].id]) : say('Empty space', '空位');
  const space = (i) => say('Spot ' + (i + 1), '位置 ' + (i + 1));
  const money = (n) => '<b>' + icon('coin', 20) + n + '</b>';
  const panel = (title, symbol, body) =>
    sheet(title, symbol, '<div class="decorSheet" data-local>' + body + '</div>');
  const button = (id, inside, label = '', style = '') =>
    '<button type="button" data-do="decor:' +
    id +
    '" class="' +
    style +
    '"' +
    (label ? ' aria-label="' + label + '"' : '') +
    '>' +
    inside +
    '</button>';
  const tool = (id, symbol, text) => button(id, glyph(symbol) + '<span>' + text + '</span>');
  const control = (id) => ui.querySelector('[data-do="decor:' + id + '"]');
  const part = (cls) => ui.querySelector('.' + cls);
  let at = 0,
    moving = false;
  const focusSpot = () => control('spot:' + at)?.focus({ preventScroll: true });
  function show() {
    if (!get().room) return;
    const done = say('Done', '完成');
    at = Math.max(0, get().decor.cells.findIndex(Boolean));
    moving = false;
    ui.innerHTML =
      '<div class="decHeader"><div class="decCoins panel"></div>' +
      button('expand', icon('hammer', 24) + say('Expand', '扩建'), '', 'panel') +
      button('end', glyph('finish', 19) + done, '', 'panel') +
      '</div>' +
      '<div class="decSpots">' +
      places.map((_, i) => button('spot:' + i, '', '', 'decSpot')).join('') +
      '</div>' +
      '<div class="decFooter"><div class="decSelect panel">' +
      button('prev', glyph('prev', 18), say('Previous spot', '上一个位置')) +
      '<div role="status" class="decCaption"></div>' +
      button('next', glyph('next', 18), say('Next spot', '下一个位置')) +
      '</div>' +
      '<div class="decTools panel">' +
      tool('stock', 'treasure', say('Place', '摆放')) +
      tool('move', 'move', say('Move', '移动')) +
      tool('turn', 'turn', say('Turn', '旋转')) +
      tool('pack', 'pack', say('Store', '收纳')) +
      tool('colors', 'flower', say('Style', '配色')) +
      '</div>' +
      button('cancel', say('Cancel move', '取消移动'), '', 'panel decCancel') +
      '</div>';
    dialog.close();
    document.getElementById('toast').hidden = true;
    game.classList.add('editingRoom');
    ui.hidden = false;
    view.editRoom(true);
    refresh();
    position(view.anchor);
    focusSpot();
  }
  function close() {
    moving = false;
    ui.hidden = true;
    game.classList.remove('editingRoom');
    view.editRoom(false);
    document.getElementById('menuToggle').focus({ preventScroll: true });
  }
  function position(anchor) {
    if (ui.hidden) return;
    for (const [i, node] of Array.from(part('decSpots').children).entries()) {
      if (node.hidden) continue;
      const [x, y] = anchor('decor:' + i);
      const pos =
        'translate(' +
        Math.round(x) +
        'px,' +
        Math.round(y + (node.classList.contains('used') ? (innerWidth < 540 ? 7 : 12) : 0)) +
        'px) translate(-50%,-50%)';
      if (node.style.transform !== pos) node.style.transform = pos;
    }
  }
  function refresh() {
    if (ui.hidden) return;
    const s = get(),
      d = s.decor,
      cell = d.cells[at];
    part('decCoins').innerHTML = money(s.coins);
    for (const [i, node] of Array.from(part('decSpots').children).entries()) {
      const item = d.cells[i];
      node.hidden = !usableSpot(d, i);
      if (node.hidden) continue;
      const selected = i === at;
      node.setAttribute('aria-pressed', String(selected));
      node.setAttribute('aria-label', space(i) + ' · ' + nameAt(i));
      node.classList.toggle('used', !!item);
      node.innerHTML = selected && moving ? glyph('move', 18) : item ? String(i + 1) : glyph('add', 17);
      node.tabIndex = selected ? 0 : -1;
    }
    const help = moving
      ? say('Choose a spot to move or swap', '点选位置搬动或互换')
      : cell
        ? say('Choose a piece or an empty spot', '选择家具或空位')
        : say('Open Place to pick a piece', '点「摆放」挑选家具');
    part('decCaption').innerHTML =
      '<strong>' + space(at) + ' · ' + nameAt(at) + '</strong><small>' + help + '</small>';
    part('decTools').hidden = moving;
    control('cancel').hidden = !moving;
    control('expand').disabled = moving;
    for (const key of ['turn', 'move', 'pack']) control(key).disabled = !cell;
  }
  function stock() {
    const s = get(),
      d = s.decor;
    const rows = Object.entries(furniture)
      .map(([id, item]) => {
        const pos = d.cells.findIndex((o) => o?.id === id);
        const owned = d.owned.includes(id);
        const sub =
          pos >= 0
            ? space(pos)
            : owned
              ? say('In storage', '已收纳')
              : say('Buy and place', '购买并摆放');
        return {
          rank: pos >= 0 ? 2 : owned ? 0 : 1,
          html: row(
            'decor:place:' + id,
            item[3],
            name(item),
            sub,
            owned ? (pos >= 0 ? '✓' : say('Place', '摆放')) : money(item[2]),
            '',
            pos >= 0 || (!owned && s.coins < item[2]),
          ),
        };
      })
      .sort((a, b) => a.rank - b.rank);
    const hint = d.cells[at]
      ? say('Your previous piece goes back into storage.', '换下的家具会放回收纳箱。')
      : say('Choose a piece for this spot.', '挑一件家具放到这里。');
    panel(
      space(at),
      'treasure',
      '<div class="decBalance">' +
        money(s.coins) +
        '<p>' +
        hint +
        '</p></div>' +
        rows.map((o) => o.html).join(''),
    );
  }
  function colors() {
    const s = get(),
      d = s.decor;
    panel(
      say('Cottage colors', '小屋配色'),
      'flower',
      '<p>' +
        say(
          'Match the quilt, curtains and rug. Keep every palette you unlock.',
          '床被、窗帘和地毯一起换色。已解锁的配色可免费换用。',
        ) +
        '</p>' +
        palettes
          .map((p, i) => {
            const owned = d.colors.includes(i),
              current = d.theme === i;
            const swatch =
              '<span class="decSwatch" style="background:linear-gradient(120deg,' +
              p[3] +
              ' 50%,' +
              p[4] +
              ' 50%)"></span>';
            return row(
              'decor:paint:' + i,
              '',
              name(p),
              current
                ? say('Current', '使用中')
                : owned
                  ? say('Apply', '换用')
                  : say('Buy and apply', '购买并换用'),
              owned ? (current ? '✓' : '') : money(p[2]),
              current ? 'active' : '',
              current || (!owned && s.coins < p[2]),
            ).replace(icon('', 40), swatch);
          })
          .join(''),
    );
  }
  function expand() {
    const s = get();
    panel(
      say('Expand your home', '扩建小屋'),
      'house',
      '<div class="decBalance">' +
        money(s.coins) +
        '<p>' +
        say('Each addition has four new spots for furniture.', '每次扩建都能增加四个家具位置。') +
        '</p></div>' +
        Object.entries(plans)
          .map(([key, plan]) =>
            row(
              'decor:extend:' + key,
              plan[3],
              name(plan),
              key === 'deck'
                ? say('A flower-lined terrace over the sea', '有鲜花和围栏的亲海平台')
                : say('A sunny tea bar with a citrus garden', '阳光、果树和小茶吧'),
              s.decor[key] ? say('Built', '已建成') : money(plan[2]),
              '',
              s.decor[key] || s.coins < plan[2],
            ),
          )
          .join(''),
    );
  }
  async function select(i) {
    if (!usableSpot(get().decor, i)) return;
    if (moving) {
      if (i !== at && !(await commit('decor:move', { at, to: i }))) return;
      sfx('plant');
      moving = false;
    }
    at = i;
    refresh();
    focusSpot();
  }
  function step(by) {
    let i = at;
    do {
      i = (i + by + places.length) % places.length;
    } while (!usableSpot(get().decor, i));
    return i;
  }
  ui.addEventListener('keydown', (e) => {
    if (
      !e.target.closest('.decSpot') ||
      !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
    )
      return;
    e.preventDefault();
    const by = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1;
    let i = Number(e.target.closest('button').dataset.do.split(':')[2]);
    do {
      i = (i + by + places.length) % places.length;
    } while (!usableSpot(get().decor, i));
    if (moving) control('spot:' + i).focus({ preventScroll: true });
    else {
      at = i;
      refresh();
      focusSpot();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!ui.hidden && !dialog.open && e.key === 'Escape') {
      e.preventDefault();
      control(moving ? 'cancel' : 'end').click();
    }
  });
  async function run(key) {
    const [, action, arg] = key.split(':');
    if (action === 'open') return show();
    if (ui.hidden || !get().room) return;
    if (action === 'end') return close();
    if (action === 'spot') {
      const i = Number(arg),
        wasMoving = moving;
      await select(i);
      if (!wasMoving && !get().decor.cells[i]) stock();
      return;
    }
    if (action === 'prev' || action === 'next') return select(step(action === 'prev' ? -1 : 1));
    if (action === 'move' || action === 'cancel') {
      moving = action === 'move';
      refresh();
      focusSpot();
      return;
    }
    if (action === 'stock') return stock();
    if (action === 'expand') return expand();
    if (action === 'colors') return colors();
    const value =
      action === 'place'
        ? { at, id: arg }
        : action === 'extend'
          ? arg
          : action === 'paint'
            ? Number(arg)
            : { at };
    if (!(await commit('decor:' + action, value))) return;
    if (action === 'extend') at = places.findIndex((p) => p[3] === arg);
    sfx(action === 'extend' || action === 'place' ? 'shop' : action === 'paint' ? 'charm' : 'plant');
    dialog.close();
    refresh();
    position(view.anchor);
    if (action !== 'turn') focusSpot();
  }
  return { run, refresh, position, active: () => !ui.hidden };
}
