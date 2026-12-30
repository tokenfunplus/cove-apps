import { advanced } from './advancement.js';
import { createBattleMixer } from './combat-audio.js';
export { createBattleMixer };

// Compact heraldic motifs and action glyphs for the brass command bar.
const paths = {
  medallion:
    'M4 2h5l3 5 3-5h5l-5 8a6.5 6.5 0 1 1-6 0L4 2M9 10l3-1 3 1M12 12l1 2.3 2.5.3-1.9 1.7.5 2.5-2.1-1.3-2.1 1.3.5-2.5-1.9-1.7 2.5-.3z',
  heroFocus: 'M4 9V4h5M15 4h5v5m0 6v5h-5M9 20H4v-5M8 12a4 4 0 1 1 8 0 4 4 0 1 1-8 0',
  music:
    'M9 17.6V5l12-3v12.6M9 9l12-3M9 17.6a3.6 2.8 0 1 0-7 1.5 3.6 2.8 0 1 0 7-1.5M21 14.6a3.6 2.8 0 1 0-7 1.5 3.6 2.8 0 1 0 7-1.5',
  wind: 'M2 7h12a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M5 17h9a3 3 0 1 1-3 3',
  home: 'M2 10L12 2l10 8M5 9v12h5v-7h4v7h5V9',
  ashwing: 'M10 9L6 5L1 4L4 13L7 11L10 15L12 21L14 15L17 11L20 13L23 4L18 5L14 9L15 2L12 6L9 2Z',
  pack: 'M8 6V5a4 3 0 0 1 8 0v1M4 11q0-5 5-5h6q5 0 5 5v9q0 2-2 2H6q-2 0-2-2zM4 11q8 4 16 0M10 13h4v3h-4zM8 18v4m8-4v4',
  merchant:
    'M3 10v11h18V10M2 9l3-6h14l3 6q-2 5-5 1-2 4-5 0-3 4-5 0-3 4-5-1zM7 10l2-7m3 7V3m5 7-2-7M8 21v-6h5v6',

  attack:
    'M4 3l4 1 11 13-2 2L4 7zM14 20l6-6m-2 4 3 3M13 8l4-4 4-1-1 4-4 4M8 13l-4 4 3 3 4-5M4 14l6 6m-4-2-3 3',
  book: 'M12 7Q9 3 2 4v15q6-2 10 1 4-3 10-1V4q-6-1-10 3v13M6 9h2m-2 4h2m8-4h2m-2 4h2',
  sound: 'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
  mute: 'M3 9h4l6-5v16l-6-5H3zM16 9l6 6m-6 0 6-6',
  map: 'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15',
  gold: 'M4 8q0-7 16-4 6 4-3 7-10 2-13-3zm0 0v5q1 5 12 3 5-1 5-5V7M4 12v5q1 6 14 3l3-2v-6M10 7h4',
  wood: 'M11 2l6 8h-3l5 6h-6v6H9v-6H3l5-6H5z',
  supply: 'M6 14q6-3 12 0l3 7H3zm2-7a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  stag: 'M2 3l2 5 5 3M6 2l1 7M22 3l-2 5-5 3m3-9-1 7M3 12l5 1 2-3h4l2 3 5-1-5 4-2 5h-4l-2-5zM10 15h.1M14 15h.1M11 19h2',
  scarab:
    'M10 7L8 2l4 2 4-2-2 5M7 11L3 7l1-4m13 8 4-4-1-4M6 14H2m16 0h4M7 17l-4 4m14-4 4 4M6 13a6 7 0 1 1 12 0v2a6 7 0 1 1-12 0zM6 12h12m-6 0v10',
  manta: 'M8 9l1-5 3 3 3-3 1 5 7 2-6 2-5 5-5-5-6-2zM12 18q1 4-3 4M10 11h.1m4 0h.1',
  wyvern: 'M9 19l-4-8-4 2 2-8 6 4 3-6 3 6 6-4 2 8-4-2-4 8-3 3zM9 13l3 2 3-2m-4 5h2',
  boar: 'M3 11L1 5l6 2 5-3 5 3 6-2-2 6-2 6-3 4H8l-3-4zM7 12h1m8 0h1M9 18h.1m5 0h.1M6 17l-4-3 1 5 4 1m11-3 4-3-1 5-4 1',
  spider:
    'M9 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M8 14a4 5 0 1 0 8 0 4 5 0 1 0-8 0M8 9L5 6V2m11 7 3-3V2M8 11L3 9 1 12m15-1 5-2 2 3M8 14l-5 1-2 4m15-5 5 1 2 4M8 17l-3 3v2m11-5 3 3v2',
  titan: 'M3 8L1 3l7 3 4-5 4 5 7-3-3 7v7l-8 5-8-5zM7 12l3 1m4 0 3-1M9 17h6',
  wolf: 'M3 3l7 5h4l7-5-2 12-7 7-7-7zM8 12l2 2m4 0 2-2',
  golem: 'M4 6l8-4 8 4 2 8-6 7H8l-6-7zM7 10l3 2m4 0 3-2M9 17h6',
  mine: 'M2 17l5-9 3 3 5-8 7 14-5 4H6zM7 8l5 11 3-16 2 14',
};
export function icon(key) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="' +
    (key === 'pause' ? 4 : 1.7) +
    '" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    paths[key] +
    '"/></svg>'
  );
}
export function champion(index) {
  return (
    '<i class="art champion" style="background-position:' +
    ((index % 4) * 100) / 3 +
    '% ' +
    Math.floor(index / 4) * 25 +
    '%"></i>'
  );
}
export const crest = (race) => (race < 3 ? art(race + 3) : champion(race + 1));
function tileIcon(sheet, column, row, cols = 4) {
  return (
    '<i aria-hidden="true" class="art ' +
    sheet +
    '" style="background-position:' +
    (column * 100) / (cols - 1) +
    '% ' +
    row * 25 +
    '%"></i>'
  );
}
export function art(index, isSpell = false) {
  if (isSpell && index >= 24) return tileIcon('vanguard', index % 4, 1 + Math.floor((index - 24) / 4));
  if (isSpell && index >= 12) return champion(index - 4);
  const cols = isSpell ? 4 : 3;
  const row = Math.floor(index / cols);
  const y = isSpell ? row * 50 : [0, 49, 100][row];
  return (
    '<i class="art ' +
    (isSpell ? 'rune' : 'face') +
    '" style="background-position:' +
    ((index % cols) * 100) / (cols - 1) +
    '% ' +
    y +
    '%"></i>'
  );
}
export function spellArt(hero, slot) {
  if (hero >= 10)
    return (
      '<i class="art wild-spell sheet' +
      Math.floor((hero - 10) / 5) +
      '" style="background-position:' +
      slot * 25 +
      '% ' +
      (hero % 5) * 25 +
      '%"></i>'
    );
  if (slot !== 4) return art(hero * 4 + slot, true);
  return (
    '<i class="art ultimate" style="background-position:' +
    (hero % 5) * 25 +
    '% ' +
    Math.floor(hero / 5) * 100 +
    '%"></i>'
  );
}
const troops = ['worker', 'guard', 'archer', 'siege'];
const buildings = ['keep', 'barracks', 'house', 'tower', 'forge', 'outpost'];
export const paintings = [
  [0, 6, 10, 11],
  [1, 4, 12, 13],
  [5, 7, 14, 15],
  [3, 8, 16, 17],
  [2, 9, 18, 19],
];
export function badge(kind, hero, race) {
  const d = advanced[kind];
  if (d?.art) return tileIcon(d.art, d.column, d.race);
  if (kind === 'hero') {
    const row = paintings.findIndex((ids) => ids.includes(hero));
    if (row >= 0)
      return (
        '<i class="art legend family' +
        row +
        '" style="background-position:' +
        (paintings[row].indexOf(hero) * 100) / 3 +
        '% ' +
        (hero === 18 ? 40 : 4) +
        '%"></i>'
      );
  }
  if (kind === 'frostguard') return champion(3);
  if (kind === 'wraith') return champion(6);
  if (kind === 'upgrade') return champion(7);
  if (race != null) {
    if (troops.includes(kind)) return tileIcon('warbands', troops.indexOf(kind), race);
    if (buildings.includes(kind)) return tileIcon('citadels', buildings.indexOf(kind), race, 6);
  }
  const order = { attackMove: 0, move: 1, hold: 2, stop: 3, outpost: 4, upgrade: 5, rally: 6, army: 7 }[kind];
  if (order != null)
    return (
      '<i class="art order" style="background-position:' +
      ((order % 4) * 100) / 3 +
      '% ' +
      Math.floor(order / 4) * 100 +
      '%"></i>'
    );
  const tile = {
    warden: 0,
    thorn: 1,
    reaver: 2,
    house: 3,
    tower: 4,
    forge: 5,
    siege: 6,
    keep: 7,
    barracks: 8,
  }[kind];
  if (tile != null)
    return (
      '<i class="art army" style="background-position:' +
      (tile % 3) * 50 +
      '% ' +
      Math.floor(tile / 3) * 50 +
      '%"></i>'
    );
  const index = { hero, worker: 6, guard: 7, archer: 8 }[kind];
  return index == null ? icon(kind) : art(index);
}
export function sounds() {
  let audio,
    volume,
    mixer,
    enabled = true;
  const cues = new Map([
    ['arrival', 0.37],
    ['rally', 0.47],
    ['victory', 0.5],
    ['defeat', 0.54],
  ]);
  function stopCues() {
    for (const id of cues.keys()) document.getElementById(id)?.pause();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopCues();
  });
  window.addEventListener('pagehide', stopCues);
  function unlock() {
    if (!enabled || !globalThis.AudioContext) return false;
    if (!audio) {
      audio = new AudioContext();
      volume = audio.createGain();
      volume.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return true;
  }
  function play(name) {
    try {
      if (cues.has(name)) {
        if (!enabled || document.hidden) return;
        const cue = document.getElementById(name);
        cue.currentTime = 0;
        cue.volume = cues.get(name);
        cue.play().catch(() => {});
        return;
      }
      if (!unlock()) return;
      const [freq, end, decay, level, type] = {
        pick: [680, 430, 0.055, 0.05, 'sine'],
        order: [320, 540, 0.09, 0.045, 'sine'],
        cast: [250, 1250, 0.35, 0.055, 'sine'],
        error: [125, 80, 0.17, 0.06, 'triangle'],
        build: [250, 65, 0.14, 0.12, 'triangle'],
        hit: [136, 42, 0.12, 0.065, 'triangle'],
      }[name];
      const o = audio.createOscillator(),
        v = audio.createGain(),
        t = audio.currentTime;
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(end, t + decay);
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(level, t + 0.009);
      v.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(v);
      v.connect(volume);
      o.start(t);
      o.stop(t + decay + 0.01);
    } catch {
      /* Audio is optional in the sandbox. */
    }
  }
  return {
    play,
    stopCues,
    battle(event, pan, speed) {
      try {
        if (!unlock()) return;
        mixer ??= createBattleMixer(audio, volume);
        return mixer(event, pan, audio.currentTime, speed);
      } catch {
        /* The game also runs where audio synthesis is unavailable. */
      }
    },
    toggle() {
      enabled = !enabled;
      if (!enabled) stopCues();
      if (volume) volume.gain.setTargetAtTime(enabled ? 1 : 0, audio.currentTime, 0.005);
      play('pick');
      return enabled;
    },
  };
}
