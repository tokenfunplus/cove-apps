// Create the audio context on the first interaction.
let ctx, output, noise;

export function mute() {
  // A new output on the next gesture keeps queued notes from coming back.
  output?.disconnect();
  output = null;
}

function voice(source, at, duration, level, attack = 0.006, filter) {
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(level, at + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  (filter || source).connect(envelope).connect(output);
  source.start(at);
  source.stop(at + duration);
}

function tone(at, hz, duration, level, end = hz) {
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(hz, at);
  osc.frequency.exponentialRampToValueAtTime(end, at + duration * 0.58);
  voice(osc, at, duration, level);
}

function rustle(at, hz, duration, level) {
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(hz, at);
  filter.frequency.exponentialRampToValueAtTime(hz / 3, at + duration);
  source.connect(filter);
  voice(source, at, duration, level, 0.014, filter);
}

function play(key, t) {
  const pluck = (notes, step, length) =>
    notes.forEach((hz, i) => {
      tone(t + i * step, hz, length, 0.061, hz * 0.997);
      tone(t + i * step, hz * 2.01, length * 0.42, 0.015, hz * 2);
    });
  if (key.startsWith('note')) {
    pluck([[392, 493.88, 587.33, 783.99][+key.at(-1)]], 0, 0.46);
    return;
  }
  switch (key) {
    case 'pet':
      for (const n of [1, 2, 3]) {
        const mew = ctx.createOscillator();
        mew.frequency.setValueAtTime(354 * n, t);
        mew.frequency.exponentialRampToValueAtTime(633 * n, t + 0.112);
        mew.frequency.exponentialRampToValueAtTime(407 * n, t + 0.339);
        voice(mew, t, 0.46, 0.046 / n, 0.113);
      }
      break;
    case 'plant':
      rustle(t, 1350, 0.23, 0.15);
      tone(t + 0.042, 196, 0.18, 0.074, 99);
      break;
    case 'water':
      rustle(t, 3600, 0.48, 0.12);
      [580, 807, 674, 910].forEach((hz, i) => tone(t + i * 0.079, hz, 0.126, 0.032, hz * 1.95));
      break;
    case 'hook':
      rustle(t, 1900, 0.38, 0.22);
      tone(t, 380, 0.16, 0.072, 92);
      tone(t + 0.119, 412, 0.166, 0.047, 859);
      break;
    case 'catch':
      pluck([392, 587, 784, 988], 0.072, 0.51);
      break;
    case 'harvest':
      pluck([523, 659, 784], 0.065, 0.35);
      break;
    case 'rest':
      pluck([392, 494, 587, 880, 784, 587], 0.148, 1.16);
      break;
    case 'shop':
      pluck([880, 1175], 0.084, 0.41);
      break;
    case 'festival':
      pluck([523, 659, 784, 1047, 1175, 1568], 0.085, 0.7);
      [0.21, 0.56, 0.92].forEach((offset) => rustle(t + offset, 1350, 0.41, 0.145));
      break;
    case 'charm':
      pluck([659, 988, 1319], 0.056, 0.53);
      break;
    case 'open':
      tone(t, 665, 0.083, 0.048, 392);
      break;
    case 'lamp':
      rustle(t, 2640, 0.066, 0.105);
      tone(t, 480, 0.069, 0.05, 217);
      break;
  }
}

export function sound(key) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (!output) {
      output = ctx.createGain();
      output.connect(ctx.destination);
    }
    play(key, ctx.currentTime + 0.005);
  } catch {
    // Browser audio may be unavailable. Game actions are always independent.
  }
}
