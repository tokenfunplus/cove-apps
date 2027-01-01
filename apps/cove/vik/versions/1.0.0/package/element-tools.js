import { powers, canChannel } from './elements.js';
import { bells, carvingInView, songs } from './windbells.js';
import { language, t } from './locale.js';

const tools = {
  fire: [
    'Fire',
    '#ffa567',
    'M13 2C12 8 4 9 5 15A7 7 0 1 0 19 14L17 10L15 13Q16 7 13 2ZM10 21Q8 17 12 14Q16 18 14 21',
    'Light dry grass. Rising heat lifts an open glider.',
  ],
  water: [
    'Water',
    '#80dfff',
    'M12 2C10 6 5 11 5 15A7 7 0 1 0 19 15C19 11 14 6 12 2ZM8 15Q8 18 11 18',
    'Douse fires or cool a path through lava.',
  ],
  ice: [
    'Ice',
    '#c1f7ff',
    'M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7L15 4M9 20L12 17L15 20M3 11L7 9L6 5M18 19L17 15L21 13M3 13L7 15L6 19M18 5L17 9L21 11',
    'Freeze the shore. Cast again from the edge of the ice.',
  ],
  spark: [
    'Lightning',
    '#ffdb76',
    'M14 2L4 14H11L10 22L20 10H13Z',
    'A spark jumps between connected pools of water.',
  ],
  wind: [
    'Wind',
    '#81f6c2',
    'M3 8H13A3 3 0 1 0 10 5M2 12H19A2.7 2.7 0 1 0 16.3 9.3M4 16H13A3 3 0 1 1 10 19',
    'Fan a fire, push a guard or give your boat a tailwind.',
  ],
  axe: [
    'Hatchet',
    '#f9ce96',
    'M5 21L16 3L18 4L7 22ZM14 5L9 3Q4 6 3 11L10 12M17 7L20 9L22 6L19 4',
    'Stand close. The tree falls away from you.',
  ],
};
const rosette =
  '<svg viewBox="0 0 32 32" aria-hidden="true">' +
  Array.from(
    { length: 5 },
    (_, i) => '<path transform="rotate(' + 72 * i + ' 16 16)" d="M16 2L20 8 16 13 12 8Z"/>',
  ).join('') +
  '<circle cx="16" cy="16" r="1.3"/></svg>';
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" style="color:' +
  tools[k][1] +
  '"><path d="' +
  tools[k][2] +
  '"/></svg>';
const $ = (id) => document.getElementById(id);
export function elementTools(walker, save, say, unlock) {
  const { p } = walker,
    btn = $('elementBtn'),
    tray = $('elementTray'),
    tip = $('elementHint'),
    cast = $('elementCast'),
    cancel = $('putAway'),
    bar = $('elementBar'),
    examine = $('bellInspect'),
    score = $('bellScore'),
    log = $('bellLog');
  let last,
    chosen = '',
    count = -1;
  const choices = powers.map((kind, i) => {
    const b = document.createElement('button');
    b.dataset.kind = kind;
    b.innerHTML = '<kbd>' + (i + 1) + '</kbd>' + icon(kind) + '<span></span>';
    b.onclick = () => choose(kind);
    b.onpointerenter = b.onfocus = () => (tip.textContent = t(tools[kind][3]));
    $('elementRow').append(b);
    return b;
  });
  function label() {
    btn.title = t('Elements') + ' (Z)';
    btn.setAttribute('aria-label', btn.title);
    cancel.title = t('Put away') + ' (Esc)';
    cancel.setAttribute('aria-label', cancel.title);
    choices.forEach((b, i) => {
      const tool = tools[powers[i]];
      b.querySelector('span').textContent = t(tool[0]);
      b.title = t(tool[3]);
    });
    chosen = '';
    count = -1;
    last = language();
  }
  function showLog(open) {
    score.setAttribute('aria-expanded', String(open));
    log.hidden = !open;
    if (!open) return;
    const rung = p.elements.rung;
    $('bellStatus').textContent = t(
      rung.length === bells.length ? 'All windbells are awake.' : 'Awakened windbells',
    );
    $('bellPlaces').replaceChildren(
      ...rung.map((i) => {
        const entry = document.createElement('li');
        entry.textContent = t(bells[i].site);
        return entry;
      }),
    );
    log.scrollTop = 0;
  }
  function close() {
    if (tray.hidden) return;
    showLog(false);
    tray.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }
  function choose(k) {
    close();
    p.elements.mode = k;
    p.wild.aim = p.combat.charge = 0;
    chosen = '';
    walker.aimElement();
    $('view').focus({ preventScroll: true });
  }
  function toggle() {
    if (!tray.hidden) {
      close();
      return;
    }
    if (!canChannel(p)) return;
    unlock();
    tray.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    tip.textContent = t('Choose a tool. Look down to aim closer.');
    for (const b of choices) {
      b.disabled = p.onLake && b.dataset.kind !== 'wind';
      b.setAttribute('aria-pressed', String(b.dataset.kind === p.elements.mode));
    }
  }
  function use() {
    const f = p.elements;
    if (!f.mode || !canChannel(p)) return;
    unlock();
    close();
    if (f.wait > 0) return;
    const ok = walker.castElement();
    if (!ok && f.mode === 'axe') say('Move closer to a tree with a clear trunk.');
    if (ok && f.mode === 'axe') save();
  }
  function inspect() {
    if (!tray.hidden || !canChannel(p)) return false;
    const i = carvingInView(p, walker.view.yaw);
    if (i < 0) return false;
    unlock();
    say(songs[bells[i].tune][0]);
    $('view').focus({ preventScroll: true });
    return true;
  }
  function awakened() {
    const n = p.elements.rung.length;
    if (n === bells.length) say('All windbells are awake.');
    else say('Windbell awakened · {count}/{total}', { count: n, total: bells.length });
    save();
  }
  function update() {
    if (last !== language()) label();
    const f = p.elements,
      active = f.mode,
      usable = canChannel(p);
    if (!usable || (p.onLake && active !== 'wind')) {
      close();
      if (active && (p.inVault || p.mounted || p.speaker || p.onLake || p.island)) f.mode = null;
    }
    if (btn.hidden === usable) btn.hidden = !usable;
    bar.hidden = !f.mode || !usable || !tray.hidden;
    if (chosen !== (f.mode || 'none')) {
      chosen = f.mode || 'none';
      btn.innerHTML = (f.mode ? icon(f.mode) : rosette) + '<kbd>Z</kbd>';
      if (f.mode) cast.innerHTML = icon(f.mode) + '<span>' + t(tools[f.mode][0]) + '</span><kbd>J</kbd>';
    }
    if (!bar.hidden) {
      cast.disabled = f.wait > 0 || p.combat.action !== 'idle';
      cast.style.setProperty(
        '--wait',
        Math.min(1, f.wait / (active === 'spark' ? 1.42 : active === 'axe' ? 0.78 : 0.66)) * 100 + '%',
      );
    }
    const inspecting = usable && tray.hidden && carvingInView(p, walker.view.yaw) >= 0;
    if (examine.hidden === inspecting) examine.hidden = !inspecting;
    if (count !== f.rung.length) {
      count = f.rung.length;
      score.hidden = !count;
      score.textContent = count ? t('Windbells') + '   ' + count + ' / ' + bells.length : '';
      score.title = t('Windbell journal');
      score.classList.toggle('complete', count === bells.length);
      if (!log.hidden) showLog(count > 0);
    }
  }
  btn.onclick = toggle;
  score.onclick = (event) => {
    showLog(log.hidden);
    if (!log.hidden && event.detail === 0) log.focus({ preventScroll: true });
  };
  log.onkeydown = (event) => {
    if (['ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.stopPropagation();
  };
  examine.onclick = inspect;
  cast.onclick = use;
  cancel.onclick = () => choose(null);
  $('closeTools').onclick = close;
  label();
  return {
    update,
    inspect,
    awakened,
    use,
    close,
    key(code) {
      if (code === 'KeyZ') {
        toggle();
        if (!tray.hidden && !score.hidden) score.focus({ preventScroll: true });
        return true;
      }
      if (code === 'Escape' && !log.hidden) {
        showLog(false);
        score.focus({ preventScroll: true });
        return true;
      }
      if (code === 'Escape' && (!tray.hidden || p.elements.mode)) {
        if (tray.hidden) choose(null);
        else close();
        return true;
      }
      if (!tray.hidden && /^Digit[1-6]$/.test(code)) {
        const b = choices[Number(code.at(-1)) - 1];
        if (!b.disabled) b.click();
        return true;
      }
      if (code === 'KeyJ' && p.elements.mode) {
        if (log.hidden) use();
        return true;
      }
      if (/^Digit[1-4]$/.test(code) && p.elements.mode) choose(null);
      return false;
    },
  };
}
