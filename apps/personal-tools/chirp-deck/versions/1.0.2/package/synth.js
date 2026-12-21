// Short glottal pulses filtered by two vocal resonances give each chirp a vowel.
const Chirp = (() => {
  const sampleRate = 22050;
  const voices = {
    moss: {name: "Moss", pitch: 148, throat: 0.85, bite: 0.13},
    relay: {name: "Relay", pitch: 205, throat: 1.04, bite: 0.55},
    ember: {name: "Ember", pitch: 290, throat: 1.23, bite: 0.24}
  };
  const vowels = [[780, 1240], [460, 2010], [310, 2250], [500, 950], [335, 810]];
  const contour = [0, 3, 2, 5, -1, 2, 0];
  const graphemes = new Intl.Segmenter(undefined, {granularity: "grapheme"});

  function plan(text, tempo) {
    // Group Latin onsets with their vowel. Other scripts and emoji keep grapheme boundaries.
    const segments = Array.from(graphemes.segment(text));
    const cues = [];
    let duration = 0, syllable = 0;
    for (let i = 0; i < segments.length; i++) {
      const first = segments[i];
      let unit = first.segment;
      if (/^[a-z]$/i.test(unit)) {
        while (!/[aeiouy]/i.test(unit) && unit.length < 3 && /^[a-z]$/i.test(segments[i + 1]?.segment ?? "")) {
          unit += segments[++i].segment;
        }
      }
      const voiced = /[\p{L}\p{N}]/u.test(unit);
      const terminal = /[.!?\u3002\uff01\uff1f\n]/u.test(unit);
      const pause = terminal ? 0.31 : /[,;:\u3001\uff0c\uff1b\uff1a]/u.test(unit) ? 0.20 : 0.055;
      const seed = [...unit].reduce((n, ch) => (n * 31 + ch.codePointAt(0)) >>> 0, 0);
      const vowel = "aeiou".indexOf((unit.match(/[aeiou]/i)?.[0] ?? "#").toLowerCase());
      const length = (voiced ? 0.111 + (seed % 5) * 0.008 : pause) / tempo;
      cues.push({offset: duration, length, end: first.index + unit.length, voiced, seed,
        vowel: vowel < 0 ? seed % vowels.length : vowel, step: syllable});
      duration += length;
      if (voiced) syllable++;
      if (terminal) syllable = 0;
    }
    return {cues, duration};
  }

  function render(text, voiceId, tempo) {
    const voice = voices[voiceId];
    const {cues, duration} = plan(text, tempo);
    const samples = new Float32Array(Math.max(1, Math.ceil(duration * sampleRate)));
    for (const cue of cues) {
      if (!cue.voiced) continue;
      const start = Math.round(cue.offset * sampleRate);
      const frames = Math.floor((cue.length * 0.87) * sampleRate);
      const pitch = voice.pitch * 2 ** ((contour[cue.step % contour.length] + cue.seed % 3 - 1) / 12);
      const [low, high] = vowels[cue.vowel];
      const radius = 0.976;
      const coefficients = [low, high].map(hz => 2 * radius * Math.cos(2 * Math.PI * hz * voice.throat / sampleRate));
      let phase = 0, low1 = 0, low2 = 0, high1 = 0, high2 = 0;
      for (let i = 0; i < frames; i++) {
        const t = i / frames;
        phase += pitch * (1.08 - 0.16 * t) / sampleRate;
        const pulse = phase >= 1 ? 1 : 0;
        phase %= 1;
        const l = pulse + coefficients[0] * low1 - radius * radius * low2;
        const h = pulse + coefficients[1] * high1 - radius * radius * high2;
        low2 = low1; low1 = l; high2 = high1; high1 = h;
        const envelope = Math.min(1, i / 100, (frames - i) / 220);
        const buzz = voice.bite * (phase < 0.28 ? 0.72 : -0.28);
        samples[start + i] = Math.tanh((l * 0.28 + h * 0.30 + buzz) * 1.6) * envelope * 0.68;
      }
    }
    return {samples, sampleRate, cues};
  }
  return {voices, render};
})();
