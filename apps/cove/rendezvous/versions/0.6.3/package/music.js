import { tr } from './i18n.js';

// Backing music has a separate transport from the ticket machine. Store only
// loudness. A new window, saved card or incoming Chat scan starts silently.
let track;
let level = 22;
let requested = false;
let generation = 0;
let fade, restore;
let ducked = false;
const get = id => document.getElementById(id);

function ramp(to, duration, done) {
  cancelAnimationFrame(fade);
  const from = track.volume;
  const start = performance.now();
  function frame(now) {
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    track.volume = from + (to - from) * (0.5 - 0.5 * Math.cos(Math.PI * t));
    if (t < 1) fade = requestAnimationFrame(frame);
    else done?.();
  }
  fade = requestAnimationFrame(frame);
}

function mix(ms) {
  if (requested && !document.hidden && track && !track.paused)
    ramp(level / 100 * (ducked ? 0.4 : 1), ms);
}

export function lowerMusicForPrint() {
  if (!requested || !track || track.paused) return;
  clearTimeout(restore);
  ducked = true;
  mix(115);
  restore = setTimeout(() => {
    ducked = false;
    mix(590);
  }, 1120);
}

export function refreshMusic() {
  const title = requested ? tr('Pause Last Train', '暂停《末班车》') : tr('Play Last Train', '播放《末班车》');
  for (const key of [get('music'), get('playMusic')]) {
    if (!key) continue;
    key.title = title;
    key.setAttribute('aria-label', title);
    key.setAttribute('aria-pressed', String(requested));
  }
  if (get('musicLevel')) {
    get('musicLevel').value = level;
    get('musicValue').textContent = level + '%';
  }
}

function pause(immediate) {
  generation++;
  clearTimeout(restore);
  ducked = false;
  if (!track) return;
  cancelAnimationFrame(fade);
  if (immediate || track.paused || !track.volume) {
    track.pause();
    track.volume = 0;
  } else ramp(0, 180, () => track.pause());
}

function start() {
  const attempt = ++generation;
  cancelAnimationFrame(fade);
  const fail = () => {
    if (attempt !== generation) return;
    requested = false;
    pause(true);
    track = undefined;
    refreshMusic();
    notify(tr('Music could not start. Tap the music note to retry.', '音乐未能播放，请点音符重试。'));
  };
  try {
    if (!track) {
      track = new Audio();
      track.loop = true;
      track.volume = 0;
      track.crossOrigin = 'anonymous';
      track.src = 'assets/last-train.mp3';
    }
    track.onerror = fail;
    track.play().then(() => {
      if (attempt === generation) mix(620);
    }, fail);
  } catch {
    fail();
  }
}

export function toggleMusic() {
  requested = !requested;
  refreshMusic();
  if (requested) start();
  else pause(document.hidden);
}

let notify;
export function initMusic(volume, onError) {
  notify = onError;
  if (Number.isInteger(volume) && volume >= 1 && volume <= 100) level = volume;
  refreshMusic();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause(true);
    else if (requested) start();
  });
  window.addEventListener('pagehide', () => {
    requested = false;
    pause(true);
    refreshMusic();
  });
}

export function musicPanel() {
  return '<section class="tuner" translate="no">' +
    '<button type="button" id="playMusic"><i aria-hidden="true"></i></button>' +
    '<div class="tuning"><label for="musicLevel">' + tr('Background music', '背景音乐') +
    ' · ' + tr('Last Train', '末班车') + '</label>' +
    '<div><input type="range" id="musicLevel" min="1" max="100" aria-label="' +
    tr('Music volume', '音乐音量') + '"><output id="musicValue" for="musicLevel"></output></div></div></section>';
}

export function bindTuner(save) {
  refreshMusic();
  get('playMusic').onclick = toggleMusic;
  const dial = get('musicLevel');
  dial.oninput = () => {
    level = dial.valueAsNumber;
    get('musicValue').textContent = level + '%';
    mix(55);
  };
  dial.onchange = () => save(level);
}
