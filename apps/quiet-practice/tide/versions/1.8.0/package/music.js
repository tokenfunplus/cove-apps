const tideTracks = ["meditation-01", "meditation-02", "meditation-03", "silver-blue-light", "calmant"];

// Each layer has a low wash and a brighter band with independent motion.
// Frequencies, base gains, modulation depths and rates are in Hz and linear gain.
const tideBeds = {
  ocean:  [[240, .36, .12, .093], [1400, .078, .073, .101]],
  rain:   [[740, .16, .02, .131], [3600, .083, .012, .19]],
  forest: [[350, .26, .09, .059], [1800, .044, .031, .137]],
  fire:   [[170, .42, .10, .38], [810, .042, .024, .62]],
  stream: [[940, .18, .04, .27], [2500, .064, .015, .35]],
  night:  [[300, .18, .04, .066], [1700, .023, .01, .135]],
};

function tideNoise(context) {
  const buffer = context.createBuffer(2, 158400, 24000);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
  }
  return buffer;
}

// A second, longer loop places individual calls, drops and crackles against
// the stereo bed. Its duration is independent of both the wash and the swells.
function tideDetails(context, kind) {
  const rate = 16000;
  const buffer = context.createBuffer(1, rate * (22 + Math.random() * 7), rate);
  const samples = buffer.getChannelData(0);
  function pulse(time, length, from, to, amplitude) {
    const start = Math.floor(time * rate);
    const count = Math.floor(length * rate);
    let phase = 0;
    for (let i = 0; i < count; i++) {
      const u = i / count;
      phase += 2 * Math.PI * (from + (to - from) * u) / rate;
      const wave = from ? Math.sin(phase) : 2 * Math.random() - 1;
      samples[(start + i) % samples.length] += wave * amplitude * Math.sin(Math.PI * u) * (1 - u);
    }
  }
  let time = .2;
  while (time < buffer.duration) {
    const r = Math.random();
    if (kind === "forest") {
      const f = 1500 + 800 * r;
      pulse(time, .19, f, f + 600, .044);
      pulse(time + .21, .23, f + 700, f - 200, .038);
      time += 3 + 5 * Math.random();
    } else if (kind === "night") {
      for (let i = 0; i < 4; i++) pulse(time + i * .064, .041, 3420 + r * 90, 3580, .019);
      time += .46 + 1.5 * r;
    } else if (kind === "fire") {
      pulse(time, .004 + .02 * r, 0, 0, .04 + .18 * r);
      pulse(time, .036, 340, 95, .09 * r);
      time += .009 + .32 * Math.random() ** 2;
    } else if (kind === "stream") {
      const f = 490 + 1300 * r;
      pulse(time, .024 + .042 * r, f, f * 1.62, .016 + .055 * Math.random());
      time += .007 + .045 * Math.random();
    } else {
      pulse(time, .012, 0, 0, r * .13);
      time += .005 + .031 * Math.random();
    }
  }
  return buffer;
}

function tideLayer(context, output, kind, noise) {
  const level = context.createGain();
  level.gain.value = 0;
  level.connect(output);
  const sources = [];
  function loop(buffer, destination) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(destination);
    source.start(0, Math.random() * buffer.duration);
    sources.push(source);
  }
  tideBeds[kind].forEach(([frequency, gain, depth, speed], index) => {
    const filter = context.createBiquadFilter();
    filter.type = index ? "bandpass" : "lowpass";
    filter.frequency.value = frequency;
    filter.Q.value = .7;
    const mix = context.createGain();
    mix.gain.value = gain;
    filter.connect(mix).connect(level);
    loop(noise, filter);
    const motion = context.createOscillator();
    motion.frequency.value = speed;
    const amount = context.createGain();
    amount.gain.value = depth;
    motion.connect(amount).connect(mix.gain);
    motion.start();
    sources.push(motion);
  });
  if (kind !== "ocean") loop(tideDetails(context, kind), level);
  return {
    gain: level.gain,
    stop() {
      level.disconnect();
      for (const source of sources) source.stop();
    },
  };
}

function createTideMusic(onError) {
  let context, master, bed, duck, music, bells, analyser, samples, noise;
  let active = false, speaking = false, suspended = false, warned = false, fade = 1, ending;
  let settings = {}, player, last, bag = [];
  const layers = new Map(), tones = new Set(), retiring = new Set();
  const volume = value => Math.max(0, Math.min(1, Number(value) / 100 || 0));
  const audible = () => active && !settings.muted;
  const wantsMusic = () => volume(settings.music) && (settings.track === "shuffle" || tideTracks.includes(settings.track));
  function warn() {
    if (!warned) onError();
    warned = true;
  }
  function change(param, value, speed = .04) {
    param.cancelScheduledValues(context.currentTime);
    if (speed) param.setTargetAtTime(value, context.currentTime, speed);
    else param.setValueAtTime(value, context.currentTime);
  }
  function bus(destination, initial = 0) {
    const node = context.createGain();
    node.gain.value = initial;
    node.connect(destination);
    return node;
  }
  function open() {
    if (!context && window.AudioContext) {
      try {
        context = new AudioContext();
        analyser = context.createAnalyser();
        analyser.fftSize = 512;
        samples = new Float32Array(analyser.fftSize);
        analyser.connect(context.destination);
        master = bus(analyser);
        bed = bus(master, fade);
        duck = bus(bed, 1);
        music = bus(duck);
        bells = bus(master);
      } catch {
        context?.close().catch(() => {});
        context = undefined;
      }
    }
    // A rapid mute/unmute can arrive before Chrome reports the pending suspend.
    if (context && (suspended || context.state !== "running")) {
      suspended = false;
      context.resume().catch(() => { if (audible()) warn(); });
    }
  }
  function next() {
    if (settings.track !== "shuffle") return settings.track;
    if (!bag.length) {
      bag = [...tideTracks];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.at(-1) === last) [bag[0], bag[bag.length - 1]] = [last, bag[0]];
    }
    return bag.pop();
  }
  function discard(item) {
    clearTimeout(item.timeout);
    retiring.delete(item);
    item.gain?.disconnect();
    item.audio.onended = null;
    item.audio.pause();
    item.audio.removeAttribute("src");
    item.audio.load();
  }
  function retire() {
    const item = player;
    player = undefined;
    if (!item) return;
    if (!item.gain || item.audio.paused || !audible()) return discard(item);
    change(item.gain.gain, 0, .12);
    item.timeout = setTimeout(() => discard(item), 680);
    retiring.add(item);
  }
  function directVolume() {
    if (player && !player.gain) {
      player.audio.volume = volume(settings.music) * fade * (speaking ? .44 : 1);
    }
  }
  function play() {
    const item = player;
    item.audio.play().catch(() => {
      if (item === player && audible() && item.audio.paused) warn();
    });
  }
  function selectTrack() {
    retire();
    const audio = new Audio();
    const item = player = {audio, track:settings.track};
    audio.crossOrigin = "anonymous";
    if (context) {
      try {
        const source = context.createMediaElementSource(audio);
        item.gain = bus(music);
        source.connect(item.gain);
        change(item.gain.gain, 1, .24);
      } catch { warn(); }
    }
    directVolume();
    last = next();
    audio.loop = settings.track !== "shuffle";
    audio.onended = () => { if (player === item && audible()) selectTrack(); };
    audio.src = `music/${last}.mp3`;
    play();
  }
  function removeLayer(name) {
    const layer = layers.get(name);
    clearTimeout(layer.timeout);
    layer.stop();
    layers.delete(name);
  }
  function silence() {
    clearTimeout(ending);
    ending = undefined;
    if (context) {
      change(master.gain, 0, 0);
      for (const tone of tones) tone.stop();
      tones.clear();
      if (!suspended) context.suspend().catch(() => {});
      suspended = true;
      for (const [name, layer] of layers) {
        if (layer.timeout) removeLayer(name);
      }
    }
    if (player) player.audio.pause();
    for (const item of retiring) discard(item);
  }
  function apply() {
    if (!audible()) return silence();
    const names = Object.keys(tideBeds).filter(name => volume(settings.ambient?.[name]));
    const cues = settings.cues && volume(settings.cueVolume);
    if (!names.length && !cues && !wantsMusic()) return silence();
    open();
    if (context) {
      change(master.gain, 1, .06);
      change(bed.gain, fade);
      change(duck.gain, speaking ? .44 : 1, speaking ? .1 : .32);
      change(music.gain, volume(settings.music));
      change(bells.gain, cues || 0, cues ? .01 : 0);
      for (const name of names) {
        if (!layers.has(name)) {
          noise ??= tideNoise(context);
          layers.set(name, tideLayer(context, duck, name, noise));
        }
        const layer = layers.get(name);
        clearTimeout(layer.timeout);
        layer.timeout = undefined;
        change(layer.gain, volume(settings.ambient[name]), .15);
      }
      for (const [name, layer] of layers) {
        if (!names.includes(name) && !layer.timeout) {
          change(layer.gain, 0);
          layer.timeout = setTimeout(() => removeLayer(name), 280);
        }
      }
    } else if (names.length || cues) warn();
    if (!wantsMusic()) retire();
    else if (player?.track !== settings.track || player.audio.ended || player.audio.error) selectTrack();
    else {
      directVolume();
      if (player.audio.paused) play();
    }
  }
  function notes(pitches, duration, gain) {
    const time = context.currentTime;
    pitches.forEach((pitch, index) => {
      const start = time + index * Math.min(.19, duration / 5);
      const osc = context.createOscillator();
      osc.frequency.value = pitch;
      const amp = bus(bells);
      amp.gain.setValueAtTime(0, start);
      amp.gain.linearRampToValueAtTime(gain, start + .045);
      amp.gain.exponentialRampToValueAtTime(.0001, start + duration);
      osc.connect(amp);
      osc.onended = () => { tones.delete(osc); amp.disconnect(); };
      tones.add(osc);
      osc.start(start);
      osc.stop(start + duration);
    });
  }
  function stop() {
    active = speaking = false;
    silence();
    retire();
    for (const name of layers.keys()) removeLayer(name);
    fade = 1;
    if (context) change(bed.gain, 1, 0);
  }
  return {
    configure(options) {
      settings = options;
      if (active) apply();
      else if (ending && (settings.muted || !settings.cues || !volume(settings.cueVolume))) stop();
    },
    start() {
      if (ending) stop();
      active = true;
      warned = false;
      apply();
    },
    pause() {
      active = speaking = false;
      silence();
    },
    stop,
    setNarration(value) {
      speaking = value;
      if (context) change(duck.gain, speaking ? .44 : 1, speaking ? .1 : .32);
      directVolume();
    },
    level() {
      if (!audible() || !analyser || context.state !== "running") return 0;
      analyser.getFloatTimeDomainData(samples);
      let energy = 0;
      for (const sample of samples) energy += sample * sample;
      return Math.min(1, Math.sqrt(energy / samples.length) * 24);
    },
    cue(phase, seconds) {
      if (!context || !audible() || !settings.cues || !volume(settings.cueVolume) || !fade) return;
      const pitches = {inhale:[262, 330, 392], exhale:[392, 330, 262], hold:[330]}[phase];
      if (pitches) notes(pitches, Math.min(1.25, seconds * .6), (phase === "hold" ? .081 : .14) * fade);
    },
    fade(factor) {
      fade = Math.max(0, Math.min(1, factor));
      if (context) change(bed.gain, fade, .025);
      directVolume();
    },
    finish() {
      if (!audible() || !context || !settings.cues || !volume(settings.cueVolume)) return stop();
      active = false;
      retire();
      for (const item of retiring) discard(item);
      change(bed.gain, 0, 0);
      notes([262, 392, 523], 2.1, .105);
      ending = setTimeout(stop, 2550);
    },
  };
}
