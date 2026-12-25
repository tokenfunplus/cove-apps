// The motor and short one-shots share the studio's opt-in audio context.
const libraries = new WeakMap();
const tau = Math.PI * 2;

function sample(ctx, kind) {
  let library = libraries.get(ctx);
  if (!library) libraries.set(ctx, (library = new Map()));
  if (library.has(kind)) return library.get(kind);
  const rate = ctx.sampleRate;
  const clip = ctx.createBuffer(1, rate, rate);
  const data = clip.getChannelData(0);
  let end = 0;

  // A damped resonator with a short broadband attack for the latch and padding.
  function hit(delay, duration, hz, level, grit = 0, bend = 0) {
    const start = Math.round(delay * rate);
    const length = Math.ceil(duration * rate);
    end = Math.max(end, start + length);
    let noise = 0;
    for (let i = 0; i < length; i++) {
      const t = i / rate;
      const phase = tau * hz * t * (1 + bend * Math.exp(-t * 42));
      const amp = level * Math.min(1, t * 540) * Math.exp((-6.5 * t) / duration);
      noise += (Math.random() * 2 - 1 - noise) * Math.min(0.94, hz / 2000);
      data[start + i] += amp * (Math.sin(phase) + 0.18 * Math.sin(2.014 * phase) + grit * noise);
    }
  }
  switch (kind) {
    case 'motor':
      // Periodic gears over a low hum. A single playback rate keeps them in sync.
      end = rate;
      for (let i = 0; i < rate; i++) {
        const t = (tau * i) / rate;
        const mesh = 0.76 + 0.24 * Math.sin(17 * t);
        const whine = Math.sin(312 * t + 0.44 * Math.sin(8 * t));
        data[i] = 0.017 * Math.sin(104 * t) + mesh * (0.01 * whine + 0.006 * (Math.random() - 0.5));
      }
      break;
    case 'start':
      hit(0, 0.11, 240, 0.047, 1.5, 0.5);
      hit(0.04, 0.18, 880, 0.041);
      break;
    case 'close':
      hit(0, 0.09, 630, 0.035, 1.7);
      hit(0.057, 0.14, 217, 0.059, 2.7, 0.35);
      break;
    case 'release':
      hit(0, 0.1, 350, 0.045, 1.2);
      hit(0.04, 0.125, 1210, 0.024, 1.1);
      break;
    case 'bump':
      hit(0, 0.21, 114, 0.092, 2.8, 0.85);
      break;
    case 'won':
      [523, 659, 784, 1047, 1319].forEach((hz, i) => hit(i * 0.086, i === 4 ? 0.56 : 0.31, hz, 0.067));
      hit(0.344, 0.52, 784, 0.038);
      break;
    case 'miss':
      hit(0, 0.24, 494, 0.047);
      hit(0.137, 0.39, 392, 0.044, 0, 0.13);
      break;
    case 'mix':
      [310, 417, 540].forEach((hz, i) => hit(i * 0.07, 0.2, hz, 0.044, 0.45, -0.42));
      break;
    case 'tick':
      hit(0, 0.072, 817, 0.028, 1, 0.45);
      break;
    default:
      return null;
  }
  const sound = { clip, duration: end / rate };
  library.set(kind, sound);
  return sound;
}

const clamp = (value) => Math.min(1, Math.max(0, value || 0));
export function createCraneSound(ctx) {
  const active = new Set();
  let drive,
    disposed = false,
    bumped = -Infinity;
  function voice({ clip, duration }, volume, rate, loop = false) {
    const source = ctx.createBufferSource();
    const output = ctx.createGain();
    source.buffer = clip;
    source.loop = loop;
    source.playbackRate.value = rate;
    output.gain.value = volume;
    source.connect(output).connect(ctx.destination);
    const entry = { source, gain: output.gain };
    active.add(entry);
    source.onended = () => {
      if (drive === entry) drive = null;
      source.disconnect();
      output.disconnect();
      active.delete(entry);
    };
    if (loop) source.start();
    else source.start(ctx.currentTime, 0, duration);
    return entry;
  }
  function coast(entry) {
    const now = ctx.currentTime;
    entry.gain.cancelScheduledValues(now);
    entry.gain.setTargetAtTime(0, now, 0.012);
    entry.source.stop(now + 0.09);
  }
  function motor(speed) {
    if (disposed || !ctx) return;
    speed = clamp(speed);
    if (speed < 0.012 || ctx.state !== 'running') {
      if (drive) coast(drive);
      drive = null;
      return;
    }
    const now = ctx.currentTime;
    const rate = 0.56 + 0.82 * speed;
    drive ??= voice(sample(ctx, 'motor'), 0, rate, true);
    const { source, gain } = drive;
    source.playbackRate.setTargetAtTime(rate, now, 0.058);
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(Math.sqrt(speed), now, 0.025);
    // A backgrounded game may stop receiving frames without sending a final zero.
    gain.setTargetAtTime(0, now + 0.24, 0.04);
    source.stop(now + 0.55);
  }
  function play(kind, power = 1) {
    if (disposed || ctx?.state !== 'running' || !clamp(power)) return;
    const bump = kind === 'bump';
    if (bump && ctx.currentTime - bumped < 0.075) return;
    if (bump) bumped = ctx.currentTime;
    const cue = sample(ctx, kind);
    if (cue) voice(cue, clamp(power), bump ? 0.91 + 0.18 * Math.random() : 1);
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const entry of active) coast(entry);
    drive = null;
  }
  return { motor, play, dispose };
}
