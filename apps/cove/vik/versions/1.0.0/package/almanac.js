import { clockText, canWait, weatherAt, nextHour, nextWeather } from './climate.js';
import { language, t } from './locale.js';

const svg = (body) => '<svg viewBox="0 0 28 28" aria-hidden="true">' + body + '</svg>';
const cloud = '<path d="M7 18a5 5 0 1 1 .3-10 7 7 0 0 1 13.5 1.6A4.2 4.2 0 0 1 21 18Z"/>';
const symbols = {
  sun: svg(
    '<circle cx="14" cy="14" r="6"/><path d="M14 2V5M14 23V26M2 14H5M23 14H26M5.5 5.5L7.6 7.6M20.4 20.4L22.5 22.5M5.5 22.5L7.6 20.4M20.4 7.6L22.5 5.5"/>',
  ),
  moon: svg('<path d="M11 3A11 11 0 1 0 25 17 10 10 0 0 1 11 3ZM20 3V10M16.5 6.5H23.5"/>'),
  dawn: svg('<path d="M3 18H25M7 22H21M7 18A7 7 0 1 1 21 18M14 4V7M4 8L6 10M24 8L22 10"/>'),
  dusk: svg('<path d="M3 17H25M6 21H22M11 25H17M8 17A6 6 0 1 1 20 17M14 3V7M5 7L7 9M23 7L21 9"/>'),
  Rain: svg(cloud + '<path d="M9 21L7.5 24M15 21L13.5 24M21 21L19.5 24"/>'),
  Snow: svg(
    '<path d="M14 2V26M3.6 8L24.4 20M3.6 20L24.4 8M10 4L14 8 18 4M10 24L14 20 18 24M4 13L9 11 8 6M20 22L19 17 24 15M4 15L9 17 8 22M20 6L19 11 24 13"/>',
  ),
  Overcast: svg('<g transform="translate(0 3)">' + cloud + '</g>'),
  Thunderstorm: svg(
    cloud + '<path fill="currentColor" stroke="#183343" d="M14 11L8 21H13L11 27L21 16H16L19 11Z"/>',
  ),
  Gale: svg('<path d="M3 10H16A3.5 3.5 0 1 0 12.5 6.5M4 14H22A3 3 0 1 0 19 11M2 18H15A3 3 0 1 1 12 21"/>'),
};
const icon = (c) =>
  (c.sky === 'Blizzard' ? symbols.Snow : symbols[c.sky]) ||
  symbols[c.night > 0.5 ? 'moon' : c.dawn > 0.5 ? 'dawn' : c.dusk > 0.5 ? 'dusk' : 'sun'];
const name = (c) => (c.sky === 'Clear skies' && c.night > 0.5 ? 'Clear night' : c.sky);
const times = [
  ['First light', 6.1, 'dawn'],
  ['Midday', 12, 'sun'],
  ['Sunset', 18.65, 'dusk'],
  ['Nightfall', 22, 'moon'],
];
export function almanac(walker, overlay, save, unlock) {
  const p = walker.p,
    button = document.getElementById('weatherBtn'),
    panel = document.getElementById('almanac');
  const get = (id) => panel.querySelector('#' + id);
  const landscape = get('watchLandscape'),
    forecast = get('outlook');
  let shown = '',
    changing = false;
  function update() {
    const c = p.climate;
    const hidden = !!(p.inVault || p.depth > 1 || p.combat.active || p.speaker);
    if (hidden !== button.hidden) button.hidden = hidden;
    if (hidden) return;
    const stamp = clockText(c.minutes),
      key = stamp + name(c) + language();
    if (key === shown) return;
    shown = key;
    button.innerHTML = icon(c) + '<time>' + stamp + '</time><kbd>T</kbd>';
    button.title = t('Time and weather') + ' · ' + t(name(c)) + ' (T)';
    button.setAttribute('aria-label', button.title + ' ' + stamp);
  }
  function until(minutes) {
    if (changing || panel.hidden || !canWait(p)) return;
    changing = true;
    if (!walker.waitUntil(minutes)) {
      changing = false;
      return;
    }
    update();
    save();
    overlay('');
    document
      .getElementById('view')
      .animate?.([{ opacity: 0.09 }, { opacity: 1 }], { duration: 620, easing: 'ease-out' });
    changing = false;
  }
  function choice(id, title, at, logo) {
    const el = document.createElement('button');
    el.dataset.until = id;
    const tom = Math.floor(at / 1440) > p.climate.day - 1;
    const label = clockText(at) + (tom ? ' · ' + t('Tomorrow') : '');
    el.innerHTML = logo + '<b>' + t(title) + '</b><span>' + label + '</span>';
    el.onclick = () => until(at);
    el.disabled = !canWait(p);
    return el;
  }
  function render() {
    const c = p.climate;
    landscape.dataset.sky =
      c.storm > 0.3 || c.precip > 0.1
        ? 'rain'
        : c.night > 0.68
          ? 'night'
          : c.dusk > 0.27 || c.dawn > 0.27
            ? 'rose'
            : 'day';
    get('watchDay').textContent = t('Day {n}', { n: c.day });
    get('watchTime').textContent = clockText(c.minutes);
    get('watchSky').innerHTML = icon(c) + '<span>' + t(name(c)) + '</span>';
    forecast.replaceChildren();
    for (let i = 0; i < 6; i++) {
      const minutes = Math.floor(c.minutes / 60) * 60 + (i + 1) * 60;
      const q = weatherAt(minutes, c.cold),
        el = document.createElement('span');
      el.title = t(name(q));
      el.innerHTML = '<time>' + clockText(minutes) + '</time>' + icon(q);
      el.setAttribute('aria-label', clockText(minutes) + ' ' + el.title);
      forecast.append(el);
    }
    const slots = get('dayChoices'),
      fronts = get('frontChoices');
    slots.replaceChildren();
    fronts.replaceChildren();
    for (const [title, h, key] of times) slots.append(choice(key, title, nextHour(c, h), symbols[key]));
    for (const type of ['clear', 'wind', 'rain', 'storm']) {
      const at = nextWeather(c, type);
      if (at === undefined) continue;
      const q = weatherAt(at, c.cold);
      const title =
        type === 'storm'
          ? c.cold > 0.5
            ? 'Blizzard'
            : 'Thunderstorm'
          : type === 'clear'
            ? 'Clear skies'
            : name(q);
      fronts.append(choice(type, title, at, icon(q)));
    }
    const note = !canWait(p)
      ? 'Find a safe place to rest.'
      : c.snow > 0.05
        ? 'Water freezes quickly in the snow.'
        : c.rain > 0.005
          ? 'Wet grass will not burn. Lightning travels farther.'
          : c.wet > 0.04
            ? 'The grass is still wet.'
            : c.wind > 0.55
              ? 'Wind carries flames across dry grass.'
              : c.hour >= 21 || c.hour < 6
                ? 'The village wakes at six.'
                : 'Watch the sky for a change in the wind.';
    get('watchNote').textContent = t(note);
  }
  button.onclick = () => {
    if (p.inVault || p.speaker || p.combat.active || p.depth > 1) return;
    unlock();
    overlay('clock');
  };
  return { update, render, panel };
}
