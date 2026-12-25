// The same commands stay mounted when moving between a full window and the chat panel.
import { icon } from './icons.js';
const $ = (id) => document.getElementById(id);
const focus = (el) => el?.focus({ preventScroll: true });

export function islandControls(say, line, blocked) {
  const game = $('game'),
    menu = $('quickMenu'),
    tray = $('tray'),
    more = $('menuToggle'),
    tools = $('toolToggle');
  const narrow = matchMedia('(max-width: 739px), (max-height: 470px)');
  const closeIcon = line('M5 5L19 19M19 5L5 19', 20);
  const hamburger = line('M4 6H20M4 12H20M4 18H20', 21);
  let opened = null,
    unread = false;
  const label = (el, text) => {
    el.title = text;
    el.setAttribute('aria-label', text);
  };
  function refresh() {
    more.classList.toggle('newMail', unread);
    more.innerHTML = opened === menu ? closeIcon : hamburger;
    label(
      more,
      opened === menu
        ? say('Close menu', '收起菜单')
        : unread
          ? say('Menu · New mail', '菜单 · 有新来信')
          : say('Island menu', '小岛菜单'),
    );
    tools.innerHTML =
      (opened === tray ? closeIcon : icon('bag', 28)) +
      '<span>' +
      (opened === tray ? say('Close', '收起') : say('Actions', '行动')) +
      '</span>';
    label(
      tools,
      opened === tray ? say('Close actions', '收起行动栏') : say('Show actions', '展开行动栏'),
    );
    label($('hideHud'), say('Hide controls · Drag to look around', '隐藏界面 · 拖动欣赏小岛'));
    label($('restoreHud'), say('Show controls', '显示界面'));
    label(menu, say('Island menu', '小岛菜单'));
  }
  function change(next, back = false) {
    const old = opened;
    opened = next;
    menu.hidden = next !== menu;
    tray.hidden = narrow.matches && next !== tray;
    tools.hidden = !narrow.matches;
    $('dismissHud').hidden = !next;
    more.setAttribute('aria-expanded', String(next === menu));
    tools.setAttribute('aria-expanded', String(next === tray));
    game.classList.toggle('menuOpen', next === menu);
    game.classList.toggle('toolsOpen', next === tray);
    refresh();
    if (next) focus(next.querySelector('button:not([disabled])'));
    else if (back) focus(old === menu ? more : tools);
  }
  function close(back = true) {
    if (opened) change(null, back);
  }
  function scenery(on) {
    close(false);
    game.classList.toggle('viewOnly', on);
    $('restoreHud').hidden = !on;
    $('toast').hidden = true;
    focus(on ? $('restoreHud') : more);
  }
  function toggle(panel) {
    if (blocked()) return;
    $('toast').hidden = true;
    if (opened === panel) close();
    else change(panel);
  }
  $('hideHud').innerHTML = line('M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1 -6 0a3 3 0 1 1 6 0', 22);
  $('restoreHud').innerHTML = hamburger;
  $('hideHud').onclick = () => scenery(true);
  $('restoreHud').onclick = () => scenery(false);
  more.onclick = () => toggle(menu);
  tools.onclick = () => toggle(tray);
  $('dismissHud').onclick = () => close();
  document.addEventListener('focusin', (e) => {
    if (
      !opened ||
      opened.contains(e.target) ||
      more.contains(e.target) ||
      tools.contains(e.target) ||
      e.target === $('dismissHud')
    )
      return;
    close(false);
  });
  narrow.addEventListener('change', () => {
    const inside = tray.contains(document.activeElement) || document.activeElement === tools;
    change(null);
    if (inside) focus(narrow.matches ? tools : $('actions').firstElementChild);
  });
  change(null);
  return {
    refresh(s) {
      unread = s.voyage.unread;
      refresh();
    },
    active: () => !!opened || game.classList.contains('viewOnly'),
    before(key) {
      if (
        !opened ||
        ['sound', 'language', 'plus', 'reset', 'minus'].includes(key) ||
        key.startsWith('enter:')
      )
        return;
      if (opened === tray && key.startsWith('plot')) return;
      close();
    },
    escape() {
      if (game.classList.contains('viewOnly')) {
        scenery(false);
        return true;
      }
      if (!opened) return false;
      close();
      return true;
    },
    afterFishing() {
      focus(narrow.matches ? tools : $('actions').querySelector('[data-do=fish]'));
    },
  };
}
