import { lowerMusicForPrint } from './music.js';

const symbols = {
  music: 'M9 17V5l12-2v12M9 9l12-2M9 17a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0',
  copy: 'M9 7h12v15H9zM5 17H3V2h12v2',
  scan: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M3 12h18',
  send: 'M3 3l19 9L3 21l3-9zm3 9h15',
  save: 'M12 2v13M7 10l5 5 5-5M3 15v6h18v-6',
  check: 'M3 13l6 6L21 5',
  minus: 'M4 12h16',
  shift: 'M5 6h15l-4-4M20 18H5l4 4M20 6l-4 4M5 18l4-4',
  spark: 'M11 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM20 1v6m-3-3h6',
  plus: 'M12 3v18M3 12h18',
  undo: 'M9 4 3 10l6 6M4 10h10a6 6 0 1 1 0 12h-4',
  history: 'M4 11a9 9 0 1 1 2 7M1 8l3 3 4-3M13 6v6l4 2',
  edit: 'M14 5l5 5M3 21l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16z',
  sliders: 'M3 7h4m6 0h8M3 17h9m6 0h3M7 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  close: 'M5 5l14 14M5 19 19 5',
  share: 'M12 16V2M7 7l5-5 5 5M5 11H3v10h18V11h-2',
  ticket: 'M1 5H23V10a2 2 0 0 0 0 4v5H1v-5a2 2 0 0 0 0-4ZM16 6v3h1V6Zm0 5v2h1v-2Zm0 4v3h1v-3Z',
  arrow: 'M0 9H16L10 3h6l9 9-9 9h-6l6-6H0Z',
};

export function icon(name) {
  const fill = ['ticket', 'arrow'].includes(name);
  return (
    '<svg viewBox="0 0 25 24" aria-hidden="true"><path d="' +
    symbols[name] +
    '" fill="' +
    (fill ? 'currentColor' : 'none') +
    '" fill-rule="evenodd" stroke="' +
    (fill ? 'none' : 'currentColor') +
    '" stroke-width="' +
    (name === 'plus' || name === 'undo' ? 3.3 : 2) +
    '" stroke-linejoin="round"/></svg>'
  );
}

export const motion = () =>
  !document.documentElement.classList.contains('still') &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches;
let audio;
let enabled = false;
export function setSound(on) {
  enabled = !!on;
  const key = document.querySelector('#sound');
  key.innerHTML = icon(on ? 'sound' : 'mute');
  key.setAttribute('aria-pressed', String(enabled));
  // Discard any queued roller hits instead of replaying them on the next unmute.
  if (!enabled && audio) {
    audio.close().catch(() => {});
    audio = undefined;
  }
}

// Mix short noise transients through two resonances for the metal shell and switch.
function noise(offset, length, hz, volume, q = 2) {
  const start = audio.currentTime + offset;
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let n = 0; n < data.length; n++) data[n] = Math.random() * 2 - 1;
  const source = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    gain = audio.createGain();
  filter.type = 'bandpass';
  filter.frequency.value = hz;
  filter.Q.value = q;
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(audio.destination);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.start(start);
}
function printSound() {
  lowerMusicForPrint();
  noise(0.03, 0.18, 180, 0.5, 3);
  // Match the four advances and the rebound in station.css @keyframes feed.
  const duration = 1.22;
  for (const [start, end, count] of [[.22, .32, 3], [.36, .53, 5], [.56, .73, 5], [.76, .91, 4]]) {
    for (let k = 0; k < count; k++) {
      const offset = duration * (start + k * (end - start) / count);
      const strength = k === 0 ? 1.12 : 0.93;
      noise(offset, .099, 540 + 185 * offset, .18 * strength, 5);
      noise(offset, .092, 1680, .046 * strength, 1);
    }
  }
  noise(duration * .91, .11, 1200, .35);
  noise(duration * .93, .15, 295, .61, 3);
}

export function sound(kind) {
  if (!enabled || !window.AudioContext || document.hidden) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    if (kind === 'drawer' && motion()) {
      noise(.018, .18, 375, .25, 2);
      noise(.065, .16, 810, .11, 1.2);
      noise(.158, .085, 955, .24, 3);
      noise(.167, .105, 215, .38, 2);
    } else if (kind === 'latch') {
      noise(0, .092, 460, .36, 2);
      noise(.011, .058, 1560, .19, 2);
      noise(.022, .105, 195, .37, 3);
    } else if (kind === 'feed' && motion()) {
      printSound();
    } else if (kind === 'flap') {
      for (let k = 0; k < 3; k++) noise(0.082 + k * 0.063, 0.092, 970 + k * 190, 0.22);
    } else {
      noise(0, 0.043, 2400, 0.25);
      noise(0.006, 0.115, 315, 0.56, 3);
      noise(0.056, 0.06, 1200, 0.135);
    }
  } catch {
    /* Keep controls usable when the audio context is unavailable. */
  }
}

export function setupMachine() {
  for (const el of document.querySelectorAll('[data-icon]'))
    el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
  for (const [el, n] of [
    ['.deck', 4],
    ['.printer', 2],
    ['.mouth', 2],
  ]) {
    document
      .querySelector(el)
      .insertAdjacentHTML('beforeend', '<i class="bolt" aria-hidden="true"></i>'.repeat(n));
  }
  document.querySelector('.vents').innerHTML = '<i></i>'.repeat(9);
  document.addEventListener(
    'click',
    (e) => {
      const key = e.target.closest('button:not(:disabled)');
      if (!key || key.id === 'sound' || (motion() && key.dataset.act === 'close')) return;
      sound('key');
    },
    true,
  );
  const ro = new ResizeObserver(() => fit());
  for (const row of document.querySelectorAll('.slot')) ro.observe(row);
  document.fonts.ready.then(fit);
}

function half(value, lower) {
  const face = document.createElement('span'),
    type = document.createElement('span');
  face.className = 'half' + (lower ? ' low' : '');
  type.textContent = value;
  face.append(type);
  return face;
}
function cell(value, old, index, word, animate) {
  const node = document.createElement('span');
  node.className = 'cell' + (word ? ' word' : value === ':' ? ' colon' : '');
  if (word && /\p{Script=Han}/u.test(value)) node.classList.add('han');
  node.dataset.value = value;
  node.append(half(value, false), half(value, true));
  if (animate && old !== undefined && old !== value) {
    const back = half(old, true),
      front = half(old, false),
      fall = half(value, true);
    node.append(back, front, fall);
    const timing = { duration: 122, delay: index * 32, fill: 'both', easing: 'cubic-bezier(.6,0,1,.65)' };
    front.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(-90deg)' }], timing);
    const done = fall.animate(
      [
        { transform: 'rotateX(90deg)' },
        { transform: 'rotateX(-6deg)', offset: 0.83 },
        { transform: 'rotateX(0)' },
      ],
      { ...timing, delay: timing.delay + 119, easing: 'ease-out' },
    );
    done.onfinish = () => {
      front.remove();
      back.remove();
      fall.remove();
    };
  }
  return node;
}
function fit() {
  // Retain exact glyph proportions vertically while fitting wide stations or times.
  for (const span of document.querySelectorAll('.half span')) {
    const max = span.clientWidth * 0.954;
    if (!max) continue;
    const range = document.createRange();
    range.selectNodeContents(span);
    const current = Number(span.dataset.fit || 1);
    const natural = range.getBoundingClientRect().width / current;
    if (!natural) continue;
    const sx = Math.max(0.07, Math.min(1.24, max / natural));
    span.style.transform = 'scaleX(' + sx + ')';
    span.dataset.fit = String(sx);
  }
}

// Keep the differing words in view even when the two addresses share a long prefix.
export function stationNames(before, after) {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const chars = (value) => Array.from(segmenter.segment(value), (x) => x.segment);
  const size = (ch) => (/[^\x00-\xff]/.test(ch) ? 2 : 1);
  const width = (s) => s.reduce((sum, c) => sum + size(c), 0);
  const a = chars(before || ''),
    b = chars(after);
  let offset = 0;
  while (offset < Math.min(a.length, b.length) && a[offset] === b[offset]) offset++;
  const limit = before && before !== after ? 17 : 32;
  function excerpt(s) {
    if (width(s) <= limit) return s.join('');
    let from = 0;
    if (limit === 17 && width(s.slice(0, offset + 3)) > limit) {
      from = offset;
      while (from > 0 && width(s.slice(from - 1, offset)) <= 5 && /[a-z0-9]/i.test(s[from - 1])) from--;
      if (from === offset && from) from--;
      while (from > 0 && width(s.slice(from)) < limit - 2) from--;
    }
    let end = from,
      used = 0;
    while (end < s.length && used + size(s[end]) <= limit) used += size(s[end++]);
    return (from ? '…' : '') + s.slice(from, end).join('').trim() + (end < s.length ? '…' : '');
  }
  return [excerpt(a), excerpt(b)];
}

export function row(el, before, after, animated = true, replay = false) {
  const previous = replay ? [] : Array.from(el.querySelectorAll('.cell'), (x) => x.dataset.value);
  const digits = el.id === 'timeRow';
  const split = !!before && before !== after;
  const key = JSON.stringify([before, after]);
  if (el.dataset.content === key && !(replay && split && motion())) return false;
  el.dataset.content = key;
  const animate = motion() && animated;
  el.setAttribute(
    'aria-label',
    (digits ? 'Meeting time' : 'Meeting point') +
      (split ? ', ' + before + ' changed to ' : ', ') +
      after +
      '. Edit',
  );
  const fragment = document.createElement('span');
  fragment.style.display = 'contents';
  fragment.setAttribute('aria-hidden', 'true');
  const names = digits ? [] : stationNames(before, after);
  const shape = (value) => {
    if (digits) return Array.from(value);
    if (!value.trim()) return [' '];
    return [value === before ? names[0] : names[1]];
  };
  function section(value, earlier) {
    const part = document.createElement('span');
    part.className = (digits ? 'digits' : 'wordGroup') + (earlier ? ' earlier' : '');
    const old = earlier ? [] : previous.slice(-shape(value).length);
    const fallback = shape(before || (digits ? '--:--' : ' '));
    shape(value).forEach((v, i) => part.append(cell(v, old[i] ?? fallback[i], i, !digits, animate && !earlier)));
    return part;
  }
  if (split) {
    fragment.append(section(before, true));
    fragment.insertAdjacentHTML('beforeend', icon('arrow'));
  }
  fragment.append(section(after, false));
  el.classList.toggle('single', !split);
  el.replaceChildren(fragment);
  fit();
  return true;
}
