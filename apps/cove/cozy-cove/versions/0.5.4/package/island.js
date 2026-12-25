import { freshDecor, decorate } from './decor.js';
import { freshMemories, remember, record } from './memories.js';
import { crops, fish, items, request, availableFish, saleValue, spare } from './supplies.js';
export { crops, fish, items, request, availableFish } from './supplies.js';
import { freshStreet, runStreet } from './street.js';
import {
  freshVoyage,
  freshFriends,
  season,
  land,
  setSail,
  befriend,
  giveGift,
  friends,
  hangOut,
} from './almanac.js';
import { fresh, areas, nextMorning, conduct } from './journey.js';
export const furnishings = [
  { name: 'Monstera', icon: 'plant', price: 25 },
  { name: 'Gramophone', icon: 'record', price: 60 },
  { name: 'Tide tank', icon: 'tank', price: 115 },
];
export const periods = ['Morning', 'Afternoon', 'Sunset', 'Night'];
export const period = (s) =>
  Math.min(3, Math.floor((s.actions + s.trip.gathered.length * 0.6 + s.trip.echo * 0.6) / 4));
export const raining = (day) => day % 5 === 3;
export const ripe = (p) => p && p.age >= crops[p.kind].days;
export const total = (s) => items.reduce((n, item, i) => n + item.price * s.bag[i], 0);
export const hearts = (s) => Math.min(5, s.bond);
export const catchLimit = 3;

const plant = (kind, age = 0, wet = false) => ({ kind, age, wet });
export function start() {
  return {
    mem: freshMemories(),
    decor: freshDecor(),
    trip: fresh(),
    street: freshStreet(),
    voyage: freshVoyage(),
    friends: freshFriends(),
    day: 1,
    releaseDay: 0,
    coins: 12,
    actions: 0,
    seed: 0,
    room: false,
    lamp: true,
    sound: true,
    bond: 0,
    pet: false,
    bag: items.map(() => 0),
    album: items.map(() => 0),
    owned: 0,
    caught: 0,
    picked: 0,
    sold: 0,
    watered: 0,
    delivered: false,
    letters: 0,
    plots: [plant(2, 3), plant(1, 1), plant(2, 2), plant(0, 1), null, plant(1, 2)],
  };
}

export function plotAction(s, i) {
  const p = s.plots[i];
  if (!p) return 'plant';
  if (ripe(p)) return 'harvest';
  return p.wet ? 'wait' : 'water';
}
export const dryCount = (s) => s.plots.filter((p) => p && !ripe(p) && !p.wet).length;
export const readyCount = (s) => s.plots.filter(ripe).length;
export function summary(s) {
  const lines = [
    'Cozy Cove • Day ' + s.day + ' • ' + periods[period(s)] + (raining(s.day) ? ' • Rain' : ''),
    'Today I harvested ' +
      s.picked +
      (s.picked === 1 ? ' crop' : ' crops') +
      ', watered ' +
      s.watered +
      (s.watered === 1 ? ' bed' : ' beds') +
      ' and caught ' +
      s.caught +
      ' fish.',
    'I earned ' + s.sold + ' coins today. My balance is ' + s.coins + '.',
    'I’ve petted Pip on ' +
      s.bond +
      (s.bond === 1 ? ' day.' : ' days.') +
      ' My cottage has ' +
      s.owned +
      ' of 3 keepsakes.',
  ];
  lines.push(
    'I visited ' +
      s.trip.visited.map((k) => areas[k].name).join(', ') +
      '. Lighthouse repairs: ' +
      s.trip.stage +
      '/3.',
  );
  if (s.delivered) {
    const { from, index } = request(s);
    lines.push('I delivered a ' + items[index].name.toLowerCase() + ' to ' + from + '.');
  }
  const found = items.filter((_, i) => s.album[i]).map((o) => o.name);
  if (found.length) lines.push('In my field book: ' + found.join(', ') + '.');
  return lines.join('\n');
}

// Only a deliberate rest advances crops. No wall-clock simulation or missed-day penalties.
export function apply(state, event, value) {
  const next = change(state, event, value);
  return next === state ? state : record(next, state);
}
function change(state, event, value) {
  const s = structuredClone(state);
  if (event.startsWith('decor:')) return decorate(s, event.slice(6), value) ? s : state;
  if (event.startsWith('mem:')) return remember(s, event.slice(4), value) ? s : state;
  const collect = (i) => {
    s.bag[i]++;
    s.album[i]++;
  };
  if (event.startsWith('street:')) return runStreet(s, event.slice(7), value) ? s : state;
  switch (event) {
    case 'sail':
      return setSail(s, value?.lunch, value?.now, value?.roll, value?.fish) ? s : state;
    case 'homecoming':
      return land(s, value) ? s : state;
    case 'read-trip':
      if (!s.voyage.unread) return state;
      s.voyage.unread = false;
      return s;
    case 'visit':
      return hangOut(s, value) ? s : state;
    case 'gift':
      return giveGift(s, value) ? s : state;
    case 'language':
      s.lang = s.lang === 'zh' ? 'en' : 'zh';
      return s;
    case 'theme':
      s.dark = !value;
      return s;
    case 'plot': {
      if (!Number.isInteger(value) || value < 0 || value >= s.plots.length) return state;
      const p = s.plots[value];
      switch (plotAction(s, value)) {
        case 'harvest':
          collect(p.kind);
          if (p.kind === season(s.day)) collect(p.kind);
          s.plots[value] = null;
          s.picked++;
          break;
        case 'plant':
          if (s.coins < crops[s.seed].cost) return state;
          s.coins -= crops[s.seed].cost;
          s.plots[value] = plant(s.seed, 0, raining(s.day) || s.trip.tools.includes('sprinkler'));
          break;
        case 'water':
          p.wet = true;
          s.watered++;
          break;
        default:
          return state;
      }
      break;
    }
    case 'fish':
      if (s.caught >= catchLimit) return state;
      collect(crops.length + availableFish(s));
      if (season(s.day) === 3) collect(crops.length + availableFish(s));
      s.caught++;
      break;
    case 'pet':
      if (s.pet) return state;
      s.bond++;
      s.pet = true;
      break;
    case 'rest':
      s.day++;
      nextMorning(s);
      land(s);
      s.actions = s.caught = s.picked = s.watered = 0;
      s.sold = s.trip.stage === 3 ? 18 : 0;
      s.pet = s.room = s.delivered = false;
      for (const p of s.plots) {
        if (!p) continue;
        if (p.wet && !ripe(p)) p.age++;
        p.wet = !!((raining(s.day) || s.trip.tools.includes('sprinkler')) && !ripe(p));
      }
      return s;
    case 'deliver': {
      const { index, reward } = request(s);
      if (s.delivered || !s.bag[index]) return state;
      s.bag[index]--;
      s.coins += reward;
      s.sold += reward;
      s.delivered = true;
      befriend(
        s,
        friends.findIndex((r) => request(s).from.startsWith(r[0])),
      );
      s.letters = (s.letters ?? 0) + 1;
      return s;
    }
    case 'reserve':
      if (s.delivered) return state;
      s.releaseDay = s.releaseDay === s.day ? 0 : s.day;
      return s;
    case 'sellOne':
      if (!Number.isInteger(value) || !items[value] || !spare(s, value)) return state;
      s.bag[value]--;
      s.sold += items[value].price;
      s.coins += items[value].price;
      return s;
    case 'sell': {
      const amount = saleValue(s);
      if (!amount) return state;
      s.sold += amount;
      s.coins += amount;
      s.bag = s.bag.map((v, i) => v - spare(s, i));
      return s;
    }
    case 'buy': {
      const next = furnishings[s.owned];
      if (!next || value !== s.owned || s.coins < next.price) return state;
      s.owned++;
      s.coins -= next.price;
      return s;
    }
    case 'seed':
      if (!Number.isInteger(value) || !crops[value]) return state;
      s.seed = value;
      return s;
    case 'sound':
    case 'room':
    case 'lamp':
      if (event === 'room') s.trip.area = 'farm';
      s[event] = !s[event];
      return s;
    default:
      return conduct(s, event, value) ? s : state;
  }
  s.actions++;
  return s;
}
