import { smooth, clamp, randomStream } from './valley.js';
import { glacier } from './highlands.js';
import { area } from './frontier.js';
import { heatAt } from './magma.js';

const { max, floor, abs, exp } = Math;
export const dayLength = 1440;
export const firstMorning = 520;
const frontLength = 120;
const transition = 16;
const dryTime = 29;
const patterns = {
  clear: [0.05, 0, 0, 0.03],
  cloud: [0.78, 0, 0, 0.16],
  wind: [0.42, 0, 0, 0.84],
  rain: [0.9, 0.78, 0, 0.32],
  storm: [1, 1, 1, 0.91],
};
const opening = [
  'clear',
  'cloud',
  'rain',
  'cloud',
  'clear',
  'wind',
  'rain',
  'storm',
  'cloud',
  'clear',
  'clear',
  'clear',
];
// One real second advances the almanac one minute. A daily sequence is
// reconstructible from the clock, even when arriving from another scene.
const almanac = new Map([[0, opening]]);
function fronts(day) {
  if (!almanac.has(day)) {
    const rng = randomStream(Math.imul(day, 197983) ^ 0x76d6);
    const list = [
      'clear',
      'cloud',
      'wind',
      'clear',
      'rain',
      'cloud',
      'clear',
      'wind',
      'clear',
      'storm',
      'cloud',
      'clear',
    ];
    for (let i = list.length - 1; i > 0; i--) {
      const j = floor(rng() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    if (almanac.size >= 5) almanac.delete([...almanac.keys()].find((k) => k !== 0));
    almanac.set(day, list);
  }
  return almanac.get(day);
}
function front(i) {
  if (i < 0) return 'clear';
  return fronts(floor(i / 12))[i % 12];
}
export function phaseAt(x, z, ground) {
  // The icefield descends below the usual snow line.
  const cold = area(x, z) === 4 ? 1 : Math.max(smooth(143, 186, ground), glacier(x, z));
  return clamp(cold);
}
export function weatherAt(minutes, cold = 0, c = {}) {
  const i = floor(minutes / frontLength),
    age = minutes - i * frontLength;
  const prev = patterns[front(i - 1)],
    next = patterns[front(i)];
  const k = smooth(0, transition, age);
  const mix = (n) => prev[n] + k * (next[n] - prev[n]);
  const day = floor(minutes / dayLength),
    hour = (minutes - day * dayLength) / 60;
  c.minutes = minutes;
  c.day = day + 1;
  c.hour = hour;
  c.dawn = 1 - smooth(0, 1.35, abs(hour - 5.9));
  c.dusk = 1 - smooth(0, 1.43, abs(hour - 18.65));
  c.night = 1 - smooth(4.8, 6.6, hour) + smooth(18, 20.1, hour);
  c.cloud = mix(0);
  // First the light goes flat, then the leading edge of the shower
  // passes. The player can see rain coming while the turf is still dry.
  if (age > frontLength - 26 && !next[1]) {
    const incoming = patterns[front(i + 1)];
    if (incoming[1]) c.cloud += (incoming[0] - c.cloud) * smooth(frontLength - 26, frontLength, age);
  }
  c.wind = mix(3);
  c.precip = mix(1);
  if (!prev[1] && next[1]) {
    c.cloud = next[0];
    c.precip = next[1] * smooth(0, 5, age);
  }
  c.cold = cold;
  c.rain = c.precip * (1 - cold);
  c.snow = c.precip * cold;
  c.storm = mix(2);
  // A shower leaves a conductive film that drains gradually. Computing
  // it from the previous front also preserves drying across rests and loads.
  const draining = prev[1] > 0 && !next[1] ? 1 - smooth(transition, transition + dryTime, age) : 0;
  c.wet = max(smooth(0.004, 0.31, c.precip), draining) * (1 - cold);
  c.damp = c.precip > 0.005 || c.wet > 0.04;
  c.sky =
    c.snow > 0.02 && c.cold >= 0.5
      ? c.storm > 0.5
        ? 'Blizzard'
        : 'Snow'
      : c.storm > 0.33
        ? 'Thunderstorm'
        : c.rain > 0.005
          ? 'Rain'
          : c.wind > 0.56
            ? 'Gale'
            : c.cloud > 0.48
              ? 'Overcast'
              : 'Clear skies';
  // Distant double flashes have a quiet interval between them. Thunder
  // follows the same strike, once, regardless of render frame rate.
  const strike = floor(minutes / 14);
  const lag = minutes - strike * 14 - 1.6 - (((strike * 239 + 31) % 89) / 89) * 6.2;
  c.flash = c.storm * (lag < 0 ? 0 : max(exp(-lag * 9), lag < 0.23 ? 0 : 0.53 * exp(-15 * (lag - 0.23))));
  c.strike = lag >= 0 && c.storm > 0.5 ? strike : -1;
  c.delay = lag;
  return c;
}
export function advanceClimate(p, dt) {
  const c = p.climate,
    prev = c.strike;
  const cold = phaseAt(p.x, p.z, p.y);
  weatherAt(c.minutes + dt, cold, c);
  const sheltered = p.inVault || p.depth > 1;
  if (sheltered) {
    c.flash = c.rain = c.snow = 0;
    p.thunder = -100;
  } else if (c.strike !== prev && c.strike !== -1 && c.delay < 0.12) {
    p.thunder = p.time + 1.1 + (c.strike % 7) * 0.17;
  }
  p.rain = c.rain;
}
export function restoreClimate(p, minutes) {
  const time = Number.isFinite(minutes) && minutes >= 0 && minutes < 1e10 ? minutes : firstMorning;
  p.climate = weatherAt(time, phaseAt(p.x, p.z, p.y));
  p.thunder = -100;
  advanceClimate(p, 0);
}
export function canWait(p) {
  return (
    !p.inVault &&
    !p.combat.active &&
    !p.speaker &&
    !p.flight &&
    !p.soaring &&
    !p.swimming &&
    !p.wild.rider &&
    !p.wild.aim &&
    !p.ringing &&
    !p.climbing &&
    !p.auto &&
    !p.boat.auto &&
    p.combat.action === 'idle' &&
    ((p.grounded && p.boat.mode === 'tied' && p.rideState === 'foot') || p.boat.mode === 'rowing') &&
    !heatAt(p.x, p.z, p.y)
  );
}
export function nextHour(c, hour) {
  const at = (c.day - 1) * dayLength + hour * 60;
  return at > c.minutes + 1 ? at : at + dayLength;
}
export function nextWeather(c, kind) {
  const start = floor(c.minutes / frontLength);
  for (let n = start; n <= start + 24; n++) {
    const at = n * frontLength + (kind === 'clear' ? transition + dryTime + 1 : transition + 1);
    if (front(n) === kind && at > c.minutes + 1) return at;
  }
}
export function clockText(m) {
  return String(floor(m / 60) % 24).padStart(2, '0') + ':' + String(floor(m) % 60).padStart(2, '0');
}
