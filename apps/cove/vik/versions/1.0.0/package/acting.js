import { clamp, smooth, randomStream, sites, cows, tower } from './valley.js';

const { min, max, sin, cos, exp } = Math;
export const stature = [0.959, 1.02, 0.977, 0.945, 1.052, 0.978, 0.992, 0.974, 1.036];
export const eyeHeight = (id) => 1.554 * stature[id];
const pulse = (t, start, peak, end) => smooth(start, peak, t) * (1 - smooth(peak, end, t));
const ease = (rate, dt) => 1 - exp(-rate * dt);

// Each row follows the greeting and the two replies in each branch. A place
// gives the actor a reason to break eye contact, independent of the language.
const mill = sites[3].slice(1),
  ridge = sites[6].slice(1),
  dairy = sites[1].slice(1);
const cues = [
  [cows[0], cows[0], 'tease', mill, dairy],
  ['tease', 'show', 'wry', ridge, 'tease'],
  ['show', 'wry', 'tease', tower, 'recall'],
  ['bright', 'show', 'recall', dairy, 'bright'],
  ['show', 'recall', 'recall', 'wry', 'tease'],
  ['bright', 'show', 'bright', 'recall', sites[7].slice(1)],
  ['show', 'bright', 'tease', dairy, 'wry'],
  ['bright', [435, -1705], 'recall', 'show', 'tease'],
  ['show', 'wry', 'tease', [438, -1930], 'recall'],
];
const tempo = [1, 1.06, 1.15, 0.95, 1.12, 1.02, 0.93, 1.04, 0.96];

// Score the visible text once, on selection. Vowel groups and kana/hanzi
// give approximate mouth beats. Punctuation leaves an actual gap to breathe.
export function speak(n, text, cue) {
  const beats = [],
    breaks = [];
  const japanese = /[\u3040-\u30ff]/.test(text);
  const tokens = text.match(/[a-z]+(?:[’'][a-z]+)*|[\p{L}\p{N}]|[.,!?;:、。！？，…]+/giu) || [];
  let cursor = cue < 0 ? 0.35 : 0.21;
  for (const token of tokens) {
    if (/^[.,!?;:、。！？，…]/.test(token)) {
      breaks.push(cursor);
      cursor += /^[,、，]/.test(token) ? 0.14 : 0.29;
      continue;
    }
    const english = /^[a-z]/i.test(token);
    const vowels = english
      ? token
          .toLowerCase()
          .replace(/([^aeiou])e$/, '$1')
          .match(/[aeiouy]+/g)
      : null;
    for (const unit of vowels || [token]) {
      const code = unit.codePointAt(0);
      const span = (english ? 0.162 : japanese ? 0.099 : 0.132) * (0.91 + (code % 6) * 0.04) * tempo[n.id];
      const round = /^[ouうおウオ]/.test(unit) || (!english && code % 5 === 0);
      const open = /^[aあア]/.test(unit) ? 0.98 : 0.48 + ((code + beats.length * 3) % 7) * 0.068;
      beats.push({ at: cursor, span, round, open });
      cursor += span;
    }
    if (english) cursor += 0.017;
  }
  const duration = clamp(cursor, 1.5, 6.5);
  const scale = duration / cursor;
  const pauses = breaks.filter((b) => b > 0.75 && b < cursor - 0.55);
  const [pause] = pauses;
  const second = pauses.find((b) => b - pause > 1.14 && b < cursor - 0.85);
  const emphasis = clamp((pause ?? cursor * 0.46) * scale, 0.72, duration - 0.45);
  n.utterance = {
    start: n.time,
    cue,
    mood: cues[n.id][cue + 1],
    beats,
    scale,
    emphasis,
    second: second ? second * scale : null,
    duration,
  };
  n.voice = duration;
}

// The simulation clock drives every cue. Small differences in head, gaze
// and wrist response times are preserved across frame rates and pauses.
export function performanceFor(id) {
  const random = randomStream(9387 + id * 17093);
  const f = {
    open: 0,
    round: 0,
    blink: 0,
    x: 0,
    y: 0,
    turn: 0,
    pitch: 0,
    tilt: 0,
    brow: 0,
    arch: 0,
    smile: 0,
    lean: 0,
    hand: 0,
    palm: 0,
    shift: 0,
    rest: 0,
    laugh: 0,
  };
  let actor, line, nextBlink, blinkAt, repeat, nextLook, focusX, focusY;
  return function sample(dt, n) {
    const time = n.time,
      talk = n.talk || 0,
      wave = n.wave || 0;
    if (actor !== n) {
      actor = n;
      for (const key in f) f[key] = 0;
      nextLook = time;
      nextBlink = time + 1.35 + random() * 3;
      blinkAt = -10;
      repeat = false;
    }
    if (line !== n.utterance) {
      line = n.utterance;
      if (line) {
        const pause = line.start + line.emphasis;
        if (pause - blinkAt > 1.6) nextBlink = pause + random() * 0.13;
      }
    }
    if (time >= nextBlink) {
      blinkAt = nextBlink;
      repeat = !repeat && random() < 0.09;
      nextBlink = blinkAt + (repeat ? 0.31 : 2.15 + 3.05 * random());
    }
    const shut = time - blinkAt;
    f.blink = smooth(0, 0.069, shut) * (1 - smooth(0.097, 0.219, shut));
    if (time >= nextLook) {
      // Alternate between the listener's eyes and the mouth.
      focusX = (random() - 0.5) * 0.0025;
      focusY = (random() - 0.66) * 0.0017;
      nextLook = time + 0.54 + random() * 1.17;
    }
    let turn = 0,
      dip = 0,
      nod = 0,
      tilt = 0,
      brow = 0,
      arch = 0;
    let open = 0,
      round = 0,
      hand = 0,
      palm = 0,
      lean = 0;
    let rest = 0;
    f.laugh = 0;
    let smile = 0.14 + 0.65 * wave + 0.32 * talk;
    if (line) {
      const { start, cue, mood, duration, emphasis: at } = line;
      const age = time - start;
      if (n.speaking) {
        const local = age / line.scale;
        for (const beat of line.beats) {
          const u = (local - beat.at) / beat.span;
          if (u < -0.34) break;
          if (u > 1.25) continue;
          const weight = pulse(u, -0.34, 0.4, 1.25);
          open = max(open, beat.open * weight);
          if (beat.round) round = max(round, weight);
        }
      }
      const place = Array.isArray(mood);
      const quiet = mood === 'recall' || mood === 'wry';
      const playful = mood === 'tease' || mood === 'bright';
      const side = (id + cue) % 2 ? -1 : 1;
      const accent = pulse(age, at - 0.52, at - 0.12, at + 0.54);
      const respond = pulse(age, 0, cue < 0 ? 0.51 : 0.235, cue < 0 ? 0.91 : 0.53);
      const finish = pulse(age, duration - 0.91, duration - 0.32, duration + 0.62);
      const glance = pulse(age, at - 0.52, at - 0.24, at + 0.42);
      const listening = smooth(duration - 0.22, duration + 0.55, age);
      const next = line.second;
      const stress = next ? pulse(age, next - 0.35, next, next + 0.46) : 0;
      // Once the speaker has finished, let the shoulders and hand settle.
      // Keep the listener engaged with the occasional small acknowledging nod.
      const wait = age - duration;
      rest = smooth(0.21, 1.29, wait);
      const attend = pulse(wait % (5.73 + id * 0.33), 1.61, 1.82, 2.25) * rest;
      if (place) {
        const angle = Math.atan2(mood[0] - n.x, n.z - mood[1]) - n.yaw;
        turn = clamp(Math.atan2(sin(angle), cos(angle)), -1, 1) * glance;
        dip = -0.16 * glance;
      } else {
        turn = (mood === 'show' ? 0.6 : side * (quiet ? 0.72 : 0.36)) * glance;
        dip = (mood === 'show' ? 1 : quiet ? 0.48 : -0.33) * glance;
      }
      nod = (cue < 0 ? 0.042 : -0.072) * respond - 0.052 * finish + 0.03 * accent;
      tilt = side * ((playful ? 0.104 : 0.046) * accent + 0.036 * listening + 0.04 * respond);
      brow = (quiet ? -0.28 : 0.83) * respond + (playful ? 0.94 : 0.55) * accent + 0.22 * finish;
      arch = side * ((mood === 'wry' || mood === 'tease' ? 1 : 0.37) * accent + 0.25 * listening);
      smile += (playful ? 0.47 : 0.22) * finish + (quiet ? -0.32 : 0.24) * accent;
      lean = 0.56 * respond + 0.64 * accent + 0.23 * listening;
      hand =
        (quiet ? 0.45 : 0.92) * pulse(age, at - 0.57, at + 0.02, at + 0.91) +
        (playful ? 0.75 : 0.33) * finish;
      palm = (place || playful ? 1 : 0.38) * hand;
      nod -= 0.054 * stress + 0.042 * attend;
      tilt -= side * 0.033 * stress;
      brow += 0.31 * stress + 0.19 * attend;
      smile += 0.17 * attend;
      hand += 0.24 * stress;
      if (mood === 'tease' && cue >= 0) {
        // A brief smile reaches the eyes just before the punchline ends.
        f.laugh = smooth(-0.56, -0.4, wait) * (1 - smooth(-0.16, 0.06, wait));
        f.blink = max(f.blink, f.laugh);
        smile = min(1, smile + 0.32 * f.laugh);
        open = max(open, 0.38 * f.laugh);
        tilt += 0.068 * side * f.laugh;
        nod += 0.083 * f.laugh;
        brow += 0.26 * f.laugh;
      }
    }
    const eye = ease(34, dt),
      head = ease(9, dt),
      body = ease(5.6, dt);
    f.x += (focusX + turn * 0.0056 - f.turn * 0.012 - f.x) * eye;
    f.y += (focusY - dip * 0.003 - nod * 0.012 - f.y) * eye;
    f.turn += (turn * 0.186 - f.turn) * head;
    f.pitch += (nod - dip * 0.096 - f.pitch) * head;
    f.tilt += (tilt - f.tilt) * head;
    f.brow += (brow - f.brow) * head;
    f.arch += (arch - f.arch) * head;
    f.smile += (smile - f.smile) * head;
    f.open += (open - f.open) * eye;
    f.round += (round - f.round) * eye;
    f.lean += (lean - f.lean) * body;
    f.rest += (rest - f.rest) * body;
    f.shift += (talk * (0.014 * sin(time * 0.92 + id) - 0.013 * lean) - f.shift) * body;
    f.hand += (min(1, hand) - f.hand) * body;
    f.palm += (min(1, palm) - f.palm) * head;
    return f;
  };
}
