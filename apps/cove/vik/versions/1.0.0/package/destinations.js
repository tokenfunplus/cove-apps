import { t } from './locale.js';
import { charted, atlasSites as sites, skySite } from './valley.js';
import { districts, siteDistrict } from './districts.js';

// Contour symbols share the quiet ink colours of the map itself.
const marks = {
  valley: 'M2 19h20M4 17l5-10 5 10m-3-5 5-8 6 13M7 11l2 1 2-1m3-3 2 1 2-1',
  ice: 'M2 18 10 4l8 14H2Zm11-9 3-4 6 13h-4M6 11l3 1 2-2 3 1',
  basin: 'M2 12 8 5l4 5 4-4 6 6M2 15q2-2 5 0t5 0 5 0 5 0M2 19q2-2 5 0t5 0 5 0 5 0',
  coast: 'M3 19 9 9l3 2 3-2 6 10ZM10 6 7 3m7 3 3-3m-5 3V2M7 16l3-2 2 2 2-3 3 2',
  sky: 'M6 17a4 4 0 1 1 0-8 6 6 0 0 1 12 2 3 3 0 0 1 0 6H6ZM8 21h8',
  flags: 'M5 21V3m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0',
};
function tag(type, cls, text) {
  const el = document.createElement(type);
  el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}
export function destinations(atlas, player, seen, move) {
  const trigger = atlas.querySelector('#places');
  const panel = atlas.querySelector('#destinations');
  const list = panel.querySelector('.placeList');
  const tabs = [...panel.querySelectorAll('[data-scope]')];
  const full = matchMedia('(min-width: 940px) and (min-height: 570px)');
  let scope = 'all',
    goal = -1,
    pin = -1;
  const chart = atlas.querySelector('#mapArea');
  function align() {
    if (panel.hidden) return;
    panel.style.setProperty('--size', chart.offsetWidth + 'px');
    panel.style.setProperty('--left', chart.offsetLeft + 'px');
    panel.style.setProperty('--top', chart.offsetTop + 'px');
  }
  new ResizeObserver(align).observe(chart);
  full.addEventListener('change', align);
  function open(yes, focus = false) {
    panel.hidden = !yes;
    trigger.setAttribute('aria-expanded', String(yes));
    if (yes) {
      align();
      render();
      list.scrollTop = 0;
      const selected = list.querySelector('[aria-pressed=true]');
      if (selected) list.scrollTop = selected.offsetTop - list.clientHeight / 2;
      if (focus) (selected ?? list.querySelector('button') ?? tabs[0]).focus({ preventScroll: true });
    } else {
      list.replaceChildren();
      if (focus) trigger.focus({ preventScroll: true });
    }
  }
  function render() {
    const groups = new Map();
    function add(id, name, x, z, i, isPin) {
      const visited = isPin || seen.has(i);
      if (scope === 'visited' && !visited) return;
      const range = Math.round(Math.hypot(player.x - x, player.z - z));
      const distance = range < 1000 ? range + ' m' : (range / 1000).toFixed(1) + ' km';
      const row = tag('button', 'stopRow');
      if (isPin) row.dataset.flag = i;
      else row.dataset.site = i;
      row.classList.toggle('known', visited);
      row.setAttribute('aria-pressed', isPin ? pin === i : goal === i);
      row.setAttribute(
        'aria-label',
        name + ' · ' + distance + (visited && !isPin ? ' · ' + t('Visited') : ''),
      );
      row.append(tag('i', 'waypoint'), tag('span', 'stopName', name), tag('span', 'stopDistance', distance));
      row.onclick = () => {
        if (!full.matches) open(false, true);
        move(isPin ? -1 : i, isPin ? i : -1);
      };
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(row);
    }
    if (scope !== 'flags')
      sites.forEach((site, i) => {
        if (charted(i, seen)) add(siteDistrict(site, i === skySite), t(site[0]), site[1], site[2], i, false);
      });
    if (scope === 'flags')
      player.pins.forEach(({ x, z }, i) =>
        add('flags', t('Flag {number}', { number: i + 1 }), x, z, i, true),
      );
    const content = document.createDocumentFragment();
    for (const [id, rows] of groups) {
      const title = tag('h3', 'districtTitle');
      title.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + marks[id] + '"/></svg>';
      title.append(
        tag('span', '', t(id === 'flags' ? 'Flags' : districts[id].name)),
        tag('small', '', String(rows.length)),
      );
      content.append(title, ...rows);
    }
    if (!groups.size)
      content.append(
        tag(
          'p',
          'noStops',
          t(
            scope === 'flags'
              ? 'Use the flag on the map to mark your position.'
              : 'Visit a place to add it here.',
          ),
        ),
      );
    list.replaceChildren(content);
    for (const btn of tabs) btn.setAttribute('aria-pressed', scope === btn.dataset.scope);
  }
  trigger.onclick = () => open(panel.hidden, true);
  tabs.forEach(
    (tab) =>
      (tab.onclick = () => {
        scope = tab.dataset.scope;
        render();
        list.scrollTop = 0;
      }),
  );
  atlas.addEventListener(
    'keydown',
    (e) => {
      if (panel.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        open(false, true);
        return;
      }
      if (!panel.contains(e.target)) return;
      if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.stopPropagation();
      e.preventDefault();
      const entries = [...list.querySelectorAll('button')];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const next =
          tabs[
            (tabs.findIndex((btn) => btn.dataset.scope === scope) +
              (e.key === 'ArrowLeft' ? -1 : 1) +
              tabs.length) %
              tabs.length
          ];
        next.click();
        next.focus({ preventScroll: true });
        return;
      }
      const n = entries.indexOf(e.target);
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? entries.length - 1
            : Math.max(0, Math.min(entries.length - 1, n + (e.key === 'ArrowDown' ? 1 : -1)));
      entries[next]?.focus();
    },
    true,
  );
  atlas.addEventListener(
    'pointerdown',
    (e) => {
      if (!full.matches && !panel.hidden && !panel.contains(e.target) && !trigger.contains(e.target))
        open(false);
    },
    true,
  );
  return {
    reset() {
      scope = 'all';
      open(false);
    },
    update(i, j) {
      goal = i;
      pin = j;
      if (!panel.hidden) {
        const old = list.scrollTop;
        const focused = list.contains(document.activeElement);
        if (pin >= 0) scope = 'flags';
        render();
        list.scrollTop = old;
        if (focused) (list.querySelector('[aria-pressed=true]') ?? trigger).focus({ preventScroll: true });
      }
    },
  };
}
