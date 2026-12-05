import {battleScores} from './battle-scores.js';

// Each row is a measure of eighth notes. A dash holds the previous note and a
// dot leaves space. The five-note ferry call comes home in a major key.
const scores = {
  ...battleScores,
  salt: {
    title: ['Soundings', '浅滩探潮'], bpm: 83, lead: 'reed', harmony: 'triangle',
    chords: ['D3 F3 A3', 'C3 E3 G3', 'Bb2 D3 F3', 'A2 D3 E3', 'F3 A3 C4', 'G2 Bb2 D3', 'A2 C#3 E3', 'D3 F3 A3'],
    melody: [
      'D4 - A4 - . E4', 'G4 - - E4 D4 .', '. F4 A4 Bb4 - F4', 'E4 - . . A3 .',
      'F4 - C5 - . G4', 'Bb4 - A4 G4 - D4', '. E4 A4 G4 E4 C#4', 'D4 - - . . .'
    ], answer: [
      'A4 . G4 F4 - D4', 'E4 . G4 C5 - G4', 'Bb4 - . F4 D4 Bb3', 'E4 . A4 G4 - .'
    ], bass: '1..3..', arp: '.2.3.2', drums: 'k...t.', pressure: '.t.s.t'
  },
  kiln: {
    title: ['Hammer in Seven', '七拍炉锤'], bpm: 108, lead: 'pulse', harmony: 'reed',
    chords: ['E3 G3 B3', 'E3 G3 D4', 'C3 E3 G3', 'B2 D#3 F#3', 'E3 B3 D4', 'G2 B2 D3', 'C3 E3 G3', 'B2 D#3 F#3'],
    melody: [
      'E4 . G4 . B4 - A4', 'G4 . E4 B3 . D4 .', 'E4 . G4 . C5 - B4', 'A4 F#4 . D#4 - . .',
      'E4 . B4 . D5 B4 .', 'G4 A4 B4 . D5 - G4', 'E4 . G4 C5 . B4 G4', 'F#4 . D#4 . B3 - .'
    ], answer: [
      'B3 D4 E4 . G4 . A4', 'B4 . G4 E4 . D4 .', 'C5 . B4 G4 E4 - .', 'D#4 . F#4 A4 . F#4 .'
    ], bass: '1..1.3.', arp: '.3..2.3', drums: 'k.mkt.m', pressure: '.ts.tst'
  },
  kelp: {
    title: ['Marginalia', '书页间的潮声'], bpm: 77, lead: 'glass', harmony: 'triangle',
    chords: ['A2 C3 E3', 'D3 F3 A3', 'G2 B2 D3', 'C3 E3 G3', 'F2 A2 C3', 'D3 F3 A3', 'E3 G3 B3', 'A2 C3 E3'],
    melody: [
      '. E5 - . C5 .', 'A4 - . F4 - .', '. B4 D5 . A4 .', 'G4 - - . . .',
      '. E5 C5 A4 - .', 'F4 . A4 . C5 .', 'B4 - . G4 E4 .', 'A4 - - . . .'
    ], answer: [
      '. A4 C5 E5 - .', 'F5 - . A4 . F4', '. G4 B4 . D5 .', 'E5 - . C5 - .'
    ], bass: '1...3.', arp: '..2.3.', drums: '....t.', pressure: 'k.ts.t'
  },
  watch: {
    title: ['The Crooked Meridian', '偏斜子午线'], bpm: 106, lead: 'triangle', harmony: 'glass',
    chords: ['B2 D3 F#3', 'A2 C#3 E3', 'G2 B2 D3', 'E3 G3 B3', 'D3 F#3 A3', 'G2 B2 D3', 'F#2 A#2 C#3', 'B2 D3 F#3'],
    melody: [
      'B4 - . F#5 . C#5 - . . .', 'E5 - C#5 . A4 - . E4 . .',
      '. B4 D5 A5 - . F#5 D5 . .', 'E5 - - . B4 . G4 - . .',
      'A4 - . D5 F#5 . E5 - . .', 'D5 - B4 . G4 - . D5 . .',
      '. A#4 C#5 F#5 - . E5 C#5 . .', 'B4 - - . F#4 . B3 - . .'
    ], answer: [
      'F#4 . B4 D5 . C#5 - . B4 .', 'A4 - . E5 A5 . E5 C#5 - .', '. G4 B4 D5 - . G5 D5 . .', 'B4 - G4 . E4 - - . . .'
    ], bass: '1...3.1...', arp: '.23.2..32.', drums: 'k...t..t..', pressure: '..s..t.s.t'
  },
  crown: {
    title: ['The White Procession', '白潮行列'], bpm: 84, lead: 'reed', harmony: 'glass',
    chords: ['F3 Ab3 C4', 'Db3 F3 Ab3', 'Eb3 G3 Bb3', 'C3 Eb3 G3', 'Ab2 C3 Eb3', 'Bb2 Db3 F3', 'C3 E3 G3', 'F3 Ab3 C4'],
    melody: [
      'F4 - - . C5 - G4 .', 'Ab4 - . F4 Db4 - - .', 'Eb4 - Bb4 - G4 - F4 .', 'Eb4 - - . C4 - . .',
      'Ab4 - C5 - Eb5 - C5 .', 'Db5 - . Bb4 Ab4 - F4 .', 'G4 . C5 - Bb4 G4 E4 .', 'F4 - - - . C4 F4 .'
    ], answer: [
      'C5 - Ab4 . F4 - C4 .', 'Db4 F4 Ab4 - . F4 Db4 .', 'G4 - . Bb4 Eb5 - Bb4 .', 'G4 - Eb4 . C4 - . .'
    ], bass: '1...3.1.', arp: '..23..3.', drums: 'k...s...', pressure: '..mk..st'
  },
  abyss: {
    title: ['Under the Fifth Bell', '第五钟之下'], bpm: 136, lead: 'pulse', harmony: 'reed',
    chords: ['D2 F2 A2', 'Eb2 Gb2 Bb2', 'D2 F2 A2', 'A2 C#3 E3', 'Bb2 D3 F3', 'G2 Bb2 Db3', 'Eb2 G2 Bb2', 'A2 C#3 E3'],
    melody: [
      'D4 - A3 D4 . Eb4 - D4', 'Gb4 - Eb4 Bb3 . Eb4 Gb4 .', 'F4 - D4 A3 D4 . F4 A4', 'G4 . E4 C#4 - A3 C#4 .',
      'Bb3 D4 F4 Bb4 - A4 F4 .', 'G4 - Db4 Bb3 . G3 Bb3 Db4', 'Eb4 G4 Bb4 . A4 - G4 Eb4', 'E4 - C#4 . A3 - . .'
    ], answer: [
      'D3 A3 D4 F4 . A4 F4 D4', 'Eb4 - Gb4 Bb4 . Gb4 Eb4 .', 'D4 . F4 A4 D5 - A4 F4', 'E4 C#4 . A3 E3 - . .'
    ], bass: '1.13.131', arp: '.3.2.32.', drums: 'ktskktsm', pressure: '...m..t.'
  },
  market: {
    title: ["The Chandler's Scales", '秤盘小调'], bpm: 102, lead: 'triangle', harmony: 'reed',
    chords: ['G2 B2 D3', 'D3 F#3 A3', 'E3 G3 B3', 'C3 E3 G3', 'G2 B2 D3', 'A2 C3 E3', 'D3 F#3 A3', 'G2 B2 D3'],
    melody: [
      '. B4 D5 . B4 A4 G4 .', 'A4 . F#4 A4 - . D4 .', '. G4 B4 D5 . B4 E5 .', 'C5 - G4 E4 . G4 . .',
      'G4 . B4 D5 - G5 D5 .', 'C5 B4 A4 . E4 . A4 .', 'F#4 . A4 D5 . C5 A4 .', 'B4 G4 . D4 G4 - . .'
    ], answer: [
      '. D4 G4 B4 D5 . B4 .', 'A4 - . D4 F#4 A4 . .', 'B4 . G4 E4 . G4 B4 .', 'C5 E5 . G4 E4 - . .'
    ], bass: '1..3.1.3', arp: '..23..23', drums: '..t...t.', pressure: '........'
  },
  home: {
    title: ['The Ferry Answers', '归船应钟'], bpm: 82, lead: 'glass', harmony: 'triangle',
    chords: ['D3 F#3 A3', 'A2 C#3 E3', 'B2 D3 F#3', 'G2 B2 D3', 'D3 F#3 A3', 'G2 B2 D3', 'A2 C#3 E3', 'D3 F#3 A3'],
    melody: [
      'D4 - A4 - . E4', 'C#5 - B4 A4 - .', 'F#4 A4 B4 D5 - B4', 'G4 - - . D4 .',
      'F#4 - A4 D5 - .', 'B4 - G4 D4 - .', 'E4 . A4 B4 A4 C#5', 'D5 - - - . .'
    ], answer: [
      'D5 . A4 F#4 - A4', 'C#5 B4 A4 E4 - .', 'B4 - D5 F#5 - D5', 'G4 . B4 D5 - .'
    ], bass: '1...3.', arp: '.23.32', drums: 'k.....', pressure: '......'
  }
};

const districts = ['salt', 'kiln', 'kelp', 'watch', 'crown'];
const keepers = ['broadside', 'crucible', 'marginal', 'transit', 'abyss'];
export function scoreFor(floor, scene) {
  if (scene === 'victory') return 'home';
  if (scene === 'market') return 'market';
  if (scene === 'fight') return 'skirmish';
  const region = Math.min(4, Math.max(0, Math.floor((floor - 1) / 10)));
  return scene === 'keeper' ? keepers[region] : districts[region] || 'salt';
}
export const scoreTitle = (id, lang) => scores[id].title[lang === 'zh' ? 1 : 0];

const sampleRate = 22050;
const steps = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
function frequency(note) {
  const [, letter, accidental, octave] = /^([A-G])([#b]?)(\d)$/.exec(note);
  const midi = (Number(octave) + 1) * 12 + steps[letter] + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0);
  return 440 * 2 ** ((midi - 69) / 12);
}

// Two synchronized PCM channels provide a melody and an optional battle drum
// layer. Pre-render on region entry so a busy map frame cannot break the beat.
export function renderScore(id) {
  const score = scores[id], step = 30 / score.bpm, width = score.bass.length;
  const measures = [...score.melody, ...score.answer];
  const length = Math.round(step * width * measures.length * sampleRate);
  const music = new Float32Array(length), pressure = new Float32Array(length);
  function voice(target, start, seconds, pitch, timbre, level) {
    const origin = Math.round(start * sampleRate);
    const count = Math.min(Math.round(seconds * sampleRate), length - origin);
    const attack = Math.max(1, Math.min(count / 4, sampleRate * (timbre === 'bass' ? .018 : .007)));
    const release = Math.max(1, Math.min(count / 2, sampleRate * (timbre === 'glass' ? .15 : .046)));
    let phase = 0;
    const increment = pitch / sampleRate;
    for (let n = 0; n < count; n++) {
      const triangle = 1 - 4 * Math.abs(phase - .5);
      let value = triangle;
      if (timbre === 'pulse' || timbre === 'reed') {
        // Rounded 25% and 50% pulse edges, retaining the hollow chip timbre.
        const duty = timbre === 'pulse' ? .25 : .5;
        const edge = Math.min(.08, .015 + 1.8 * increment);
        const pulse = Math.max(-1, Math.min(1, (phase < duty ? Math.min(phase, duty - phase) : -Math.min(phase - duty, 1 - phase)) / edge));
        value = triangle * .20 + (pulse - (duty * 2 - 1)) * .66;
      } else if (timbre === 'glass') {
        const overtone = 1 - 4 * Math.abs((phase * 3 % 1) - .5);
        value = (triangle + .32 * overtone) * (1 - n / count * .85);
      }
      const envelope = Math.min(1, n / attack, (count - 1 - n) / release);
      target[origin + n] += value * level * envelope;
      phase += increment;
      if (phase >= 1) phase -= 1;
    }
  }
  function percussion(target, at, kind, weight) {
    if (kind === '.') return;
    if (kind === 'm') {
      voice(target, at, .065, 763, 'glass', .052 * weight);
      voice(target, at, .095, 1172, 'triangle', .036 * weight);
      return;
    }
    const origin = Math.round(at * sampleRate), kick = kind === 'k';
    const count = Math.min(length - origin, Math.round(sampleRate * (kick ? .12 : kind === 's' ? .09 : .034)));
    let bits = 0x6d2b, phase = 0, last = 0;
    for (let n = 0; n < count; n++) {
      const tail = 1 - n / count;
      bits = (bits >> 1) | (((bits ^ (bits >> 1)) & 1) << 14);
      const noise = (bits & 1) * 2 - 1;
      phase += (42 + 80 * tail * tail) / sampleRate;
      const signal = kick ? (1 - 4 * Math.abs(phase % 1 - .5)) * .16 : (noise - last * .72) * (kind === 's' ? .045 : .027);
      target[origin + n] += signal * tail * tail * Math.min(1, n / 45) * weight;
      last = noise;
    }
  }
  measures.forEach((bar, measure) => {
    const answering = measure >= score.melody.length;
    const chord = score.chords[measure % score.chords.length].split(' ').map(frequency), phrase = bar.split(' ');
    for (let tick = 0; tick < width; tick++) {
      const at = (measure * width + tick) * step, note = phrase[tick];
      if (note !== '.' && note !== '-') {
        let held = 1;
        while (phrase[tick + held] === '-') held++;
        voice(music, at, step * (held - .12), frequency(note), score.lead, answering ? .13 : .15);
      }
      const bass = Number(score.bass[tick]);
      if (bass) voice(music, at, step * (score.bass[tick + 1] === '.' ? 1.65 : .78), chord[bass - 1] / 2, 'bass', .16);
      const arp = Number(score.arp[tick]);
      if (arp) voice(music, at, step * .68, chord[arp - 1] * 2, score.harmony, answering ? .085 : .065);
      percussion(music, at, score.drums[tick], 1);
      percussion(pressure, at, score.pressure[tick], 1.45);
    }
  });
  return {sampleRate, music, pressure};
}
