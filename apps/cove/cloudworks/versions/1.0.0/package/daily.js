import { simulate, habitats } from './climate.js';
import { translator } from './words.js';

// Use the user's civil day, independent of DST and network time.
export function localDay(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

export function daily(day) {
  const habitat = ((day % 4) + 4) % 4;
  const wind = Math.floor(day / 4) % 2 ? 1 : -1;
  const site = wind === 1 ? 'west' : 'east';
  const key = habitat === 2 ? 'snow' : 'rain';
  const temp = [18, 14, -3, 26][habitat];
  const start = { habitat, wind: -wind, speed: 4, humidity: 87, evaporation: 52, temp, height: 410 };
  // Sampling the model itself guarantees an attainable target on the real
  // five-metre detents, without shipping a list of solutions to the UI.
  const height = 420 + Math.abs(Math.imul(day, 7919) % 55) * 5;
  const amount = simulate({ ...start, wind, height })[site][key];
  const goal = (lang) => {
    const t = translator(lang);
    return (
      habitats[habitat][site](lang) +
      ' · ' +
      t(key) +
      ' ' +
      (amount - 0.1).toFixed(1) +
      '–' +
      (amount + 0.1).toFixed(1) +
      ' mm'
    );
  };
  return {
    start,
    habitat,
    title: (l) => translator(l)('daily'),
    goal,
    hint: (l) => translator(l)('dailyHint'),
    won: (r) => Math.abs(r[site][key] - amount) < 0.101,
  };
}
