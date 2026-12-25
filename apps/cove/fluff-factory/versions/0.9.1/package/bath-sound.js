// Every spray and brush stroke uses a different stretch of the same noise.
// Keep it scoped to the existing, opt-in AudioContext.
const noiseBuffers = new WeakMap();
function noise(ctx) {
  let buffer = noiseBuffers.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
    noiseBuffers.set(ctx, buffer);
  }
  return buffer;
}

export function bathSound(ctx, kind) {
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const pitch = 0.91 + Math.random() * 0.18;

  // Short, upward chirps for droplets. A fixed pitch gives a softer bell.
  function chime(from, to, level, duration, delay = 0) {
    const t = now + delay;
    const wave = ctx.createOscillator();
    const volume = ctx.createGain();
    wave.frequency.setValueAtTime(from, t);
    wave.frequency.exponentialRampToValueAtTime(to, t + duration * 0.45);
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(level, t + 0.008);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    wave.connect(volume).connect(ctx.destination);
    wave.start(t);
    wave.stop(t + duration);
  }

  // Shape the noise with a broad moving passband. Longer tails crossfade
  // the next dryer or rinse stroke rather than clicking at each sample.
  function swish(from, to, level, duration, attack) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const volume = ctx.createGain();
    source.buffer = noise(ctx);
    filter.type = 'bandpass';
    filter.Q.value = 0.72;
    filter.frequency.setValueAtTime(from * pitch, now);
    filter.frequency.exponentialRampToValueAtTime(to * pitch, now + duration);
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(level, now + attack);
    volume.gain.linearRampToValueAtTime(level * 0.85, now + duration * 0.6);
    volume.gain.linearRampToValueAtTime(0, now + duration);
    source.connect(filter).connect(volume).connect(ctx.destination);
    source.start(now, Math.random() * (1 - duration), duration);
  }

  switch (kind) {
    case 'duck':
      chime(570 * pitch, 1100 * pitch, 0.055, 0.13);
      chime(995 * pitch, 490 * pitch, 0.046, 0.17, 0.095);
      break;
    case 'water':
      swish(4900, 1950, 0.036, 0.21, 0.018);
      chime(980 * pitch, 1530 * pitch, 0.013, 0.09, 0.088);
      break;
    case 'soap':
      chime(456 * pitch, 1020 * pitch, 0.046, 0.14);
      chime(680 * pitch, 1310 * pitch, 0.025, 0.105, 0.095);
      break;
    case 'rinse':
      swish(2600, 1180, 0.054, 0.31, 0.072);
      chime(540 * pitch, 890 * pitch, 0.012, 0.085, 0.15);
      break;
    case 'dry':
      swish(780, 990, 0.077, 0.34, 0.128);
      break;
    case 'brush':
      swish(3500, 640, 0.049, 0.216, 0.044);
      break;
    case 'finish':
      chime(660, 660, 0.05, 0.2);
      chime(830, 830, 0.044, 0.21, 0.075);
      chime(988, 988, 0.04, 0.23, 0.15);
      break;
  }
}
