import { wildFX } from './wild-fx.js';
import { bloodCuts, impacts } from './ultimates.js';
const cuts = bloodCuts.map((delay) => ({ delay }));

const voices = {
  aegis: 'shield',
  snare: 'trap',
  flame: 'fire',
  forge: 'shield',
  embers: 'fire',
  inferno: 'nova',
  bloodpact: 'drain',
  magma: 'fire',
  fissure: 'quake',
  rime: 'shield',
  halo: 'spring',
  brand: 'shield',
  veil: 'trap',
  siphon: 'drain',
};

// Synthesized from a shared noise bed, short resonances and pitch envelopes.
// Schedule in time order. An explicit clock also works in OfflineAudioContext.
export function createBattleMixer(context, output = context.destination) {
  const bus = context.createDynamicsCompressor();
  bus.threshold.value = -13;
  bus.knee.value = 8;
  bus.ratio.value = 6;
  bus.attack.value = 0.002;
  bus.release.value = 0.12;
  bus.connect(output);

  let seed = 7541;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const bed = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = bed.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = 2 * random() - 1;

  // A formation can land dozens of blows in a single tick. Reserve channels
  // for the opening and impact of spells even when melee is at capacity.
  const spacing = { swing: 0.078, shot: 0.064, impact: 0.046, fall: 0.086, cast: 0.06, spell: 0.06 };
  const ready = new Map();
  let active = [];
  return (f, pan = 0, at = context.currentTime, speed = 1) => {
    const liveCuts = f.effect === 'bloodmoon' && f.kind === 'spell';
    if (wildFX[f.effect]) f = { ...f, effect: wildFX[f.effect][0] };
    const { kind, surface, weapon } = f;
    const effect = voices[f.effect] ?? f.effect;
    // Only the contact event owns this timeline. Individual damage events
    // retain their regular, quieter impact sounds even during large battles.
    const sequence = liveCuts
      ? cuts
      : kind === 'spell' && Object.hasOwn(impacts, effect)
        ? impacts[effect]
        : null;
    const magic = kind === 'cast' || kind === 'spell';
    if (!Object.hasOwn(spacing, kind) || at < (ready.get(kind) ?? 0)) return;
    active = active.filter((until) => until > at);
    if (active.length >= (magic ? 16 : 12)) return;
    ready.set(kind, at + spacing[kind]);
    const strength = Math.min(1, Math.max(0, f.force ?? 0.5));
    const pitch = (0.95 + random() * 0.1) * (magic ? 1 : 1.09 - strength * 0.18);
    const channel = context.createGain();
    channel.gain.value = magic
      ? 0.96
      : (0.55 + strength * 0.45) * (weapon === 'spell' && kind === 'impact' ? 0.54 : 1);
    if (context.createStereoPanner) {
      const panner = context.createStereoPanner();
      panner.pan.value = Math.min(1, Math.max(-1, pan)) * 0.72;
      channel.connect(panner);
      panner.connect(bus);
    } else channel.connect(bus);

    const scheduled = sequence ? [] : null;
    let end = at;
    function layer(noise, startHz, endHz, delay, length, level, rise = 0.003, q = 0.8) {
      const source = noise ? context.createBufferSource() : context.createOscillator();
      const shape = noise ? context.createBiquadFilter() : source;
      if (noise) {
        source.buffer = bed;
        shape.type = 'bandpass';
        shape.Q.value = q;
        source.connect(shape);
        // Low frequency bands have less energy after filtering white noise.
        level *= Math.min(2.5, Math.sqrt(1600 / startHz));
      }
      const start = at + delay;
      const stop = start + length;
      shape.frequency.setValueAtTime(startHz * pitch, start);
      shape.frequency.exponentialRampToValueAtTime(endHz * pitch, stop);
      const env = context.createGain();
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(level, start + rise);
      env.gain.exponentialRampToValueAtTime(level * 0.01, stop - 0.004);
      env.gain.linearRampToValueAtTime(0, stop);
      shape.connect(env);
      env.connect(channel);
      if (noise) source.start(start, random() * (bed.duration - length));
      else source.start(start);
      source.stop(stop);
      scheduled?.push(source);
      end = Math.max(end, stop);
    }
    const hiss = (...args) => layer(true, ...args);
    const tone = (...args) => layer(false, ...args);
    function thump(delay, level, low = 54) {
      tone(low * 3.3, low, delay, 0.17, level);
      hiss(440, 118, delay, 0.21, level * 2.2);
    }
    function clang(delay, level, hz) {
      hiss(5500, 830, delay, 0.104, 0.46 * level);
      for (const k of [1, 1.61, 2.72]) {
        tone(hz * k, hz * k * 0.993, delay, 0.33 / k, (0.041 * level) / k);
      }
    }
    function shards(delay, n, high, spread) {
      for (let i = 0; i < n; i++) {
        const t = delay + (spread * (i + random())) / n;
        hiss(high * (0.7 + random() * 0.6), high * 0.2, t, 0.07 + random() * 0.08, 0.23 * (1 - i / n));
      }
    }

    if (sequence) {
      // The buildup follows game time. Impact resonances decay in real
      // time so faster matches still have distinct metal and stone hits.
      const beat = (i) => sequence[i].delay / speed;
      const sweep = (time, span, from, to, volume, q = 1.5) => {
        const duration = Math.min(time, span / speed, 1.66);
        hiss(from, to, time - duration, duration + 0.095, volume, duration * 0.92, q);
      };
      const rumble = (time, volume, low = 36) => {
        thump(time, volume, low + 5);
        tone(116, low, time + 0.011, 0.71, volume * 0.53, 0.046);
        hiss(440, 72, time, 0.83, volume * 1.32, 0.032);
      };
      const first = beat(0);
      const last = beat(sequence.length - 1);
      switch (effect) {
        case 'judgment':
          // Suspended bronze, then the blow and its returning shockwave.
          clang(0, 0.56, 825);
          sweep(first, 1.16, 260, 2110, 0.29);
          tone(340, 76, first * 0.65, first * 0.35 + 0.16, 0.055, first * 0.32);
          rumble(first, 0.199);
          clang(first + 0.004, 1.26, 671);
          shards(first + 0.013, 6, 2680, 0.32);
          sweep(last, 0.39, 1250, 218, 0.22);
          rumble(last, 0.153, 47);
          clang(last + 0.014, 0.66, 930);
          break;
        case 'wildhunt':
          // Two pairs of hooves followed by three flights of arrows.
          sweep(first, 0.58, 290, 1210, 0.22, 2.6);
          for (const offset of [0.08, 0.17, 0.42, 0.51]) thump(offset / speed, 0.084, 69);
          thump(first, 0.15, 51);
          hiss(1644, 319, first, 0.42, 0.24);
          for (let i = 1; i < sequence.length; i++) {
            const time = beat(i);
            sweep(time, 0.39, 4310, 861, 0.27, 4);
            tone(388, 139, time - 0.055, 0.113, 0.037);
            thump(time, 0.11, 65);
            shards(time, 4, 3140, 0.16);
          }
          break;
        case 'singularity':
          tone(72, 189, 0, first + 0.16, 0.062, first * 0.88);
          for (let i = 0; i < sequence.length; i++) {
            const time = beat(i);
            sweep(time, i === 0 ? 0.38 : 0.75, 152, 2670, 0.22, 3.4);
            if (time !== last) {
              tone(383, 61, time, 0.41, 0.092);
              thump(time, 0.115, 37);
            }
          }
          tone(56, 288, last * 0.6, last * 0.4 + 0.07, 0.068, last * 0.386);
          rumble(last, 0.205, 31);
          hiss(3780, 91, last, 0.54, 0.38, 0.016);
          break;
        case 'icepalace':
          sweep(first, 0.58, 430, 4510, 0.21);
          thump(first, 0.126);
          clang(first, 0.87, 1790);
          shards(first, 9, 5220, 0.64);
          hiss(616, 3137, first, 1.39, 0.121, 0.53, 6);
          sweep(last, 0.65, 530, 3110, 0.21);
          thump(last, 0.187, 41);
          clang(last, 0.86, 1354);
          shards(last, 12, 4300, 0.57);
          break;
        case 'thunderlord':
          for (let i = 0; i < sequence.length; i++) {
            const time = beat(i);
            sweep(time, 0.28, 1150, 5410, 0.19, 2.4);
            hiss(5910, 521, time, 0.13, 0.42);
            shards(time, 5, 4420, 0.16);
            rumble(time + 0.022, i === 2 ? 0.174 : 0.131, 38);
            hiss(244, 71, time + 0.09, 0.91, 0.181, 0.071);
          }
          break;
        case 'cataclysm':
        case 'starfall': {
          const comet = effect === 'starfall';
          hiss(298, 103, 0, 1.49, 0.162, 0.16);
          for (let i = 0; i < sequence.length; i++) {
            const time = beat(i);
            if (comet) {
              sweep(time, 0.46, 2640, 370, 0.235, 2.5);
              tone(427, 62, time - 0.15, 0.22, 0.046, 0.124);
              thump(time, 0.132, 50);
            } else {
              sweep(time, 0.68, 148, 920, 0.26);
              rumble(time, 0.158, 37);
            }
            hiss(comet ? 1820 : 774, 163, time, 0.51, 0.222, 0.032);
            shards(time, comet ? 3 : 5, comet ? 2680 : 1400, 0.257);
          }
          break;
        }
        case 'apotheosis':
          // Air displaced by unfolding wings, with a glassy shimmer.
          hiss(791, 2440, 0, 1.3, 0.147, 0.246, 3);
          for (let i = 0; i < sequence.length; i++) {
            const time = beat(i);
            sweep(time, 0.395, 392, 3250, 0.19);
            hiss(1024, 152, time, 0.52, 0.201, 0.053);
            tone(872, 886, time, 0.675, 0.022, 0.033);
            tone(893, 883, time + 0.019, 0.67, 0.018, 0.044);
            clang(time, 0.51, 1412);
          }
          break;
        case 'maelstrom':
          hiss(228, 800, 0, 1.57, 0.202, 0.49, 2);
          for (let i = 0; i < sequence.length; i++) {
            const time = beat(i);
            sweep(time, 0.32, 438, 2460, 0.237);
            thump(time, 0.107, 54);
            if (i % 2) clang(time, 0.61, 944);
            else shards(time, 4, 3960, 0.183);
          }
          break;
        case 'bloodmoon':
          hiss(1497, 118, 0, 0.73, 0.177, 0.183);
          for (let i = 0; i < sequence.length - 1; i++) {
            const time = beat(i);
            sweep(time, 0.26, i % 2 ? 820 : 1410, 4700, 0.23, 3);
            hiss(2960, 310, time, 0.176, 0.252);
            tone(267, 87, time, 0.126, 0.071);
          }
          sweep(last, 0.38, 151, 2100, 0.281);
          rumble(last, 0.167, 38);
          clang(last, 0.72, 1120);
          hiss(3360, 127, last, 0.57, 0.24);
          break;
      }
    } else if (kind === 'swing') {
      // Build toward the contact frame, then cut away under the impact.
      const heavy = weapon === 'hammer' || weapon === 'stone';
      const wind = Math.min(0.24, 0.132 / speed);
      hiss(heavy ? 250 : 460, heavy ? 830 : 1880, 0, wind * 1.55, 0.23, wind * 0.89);
      if (weapon === 'blade') hiss(1000, 4700, 0.01, wind * 1.45, 0.11, wind * 0.95, 3);
    } else if (kind === 'shot') {
      if (weapon === 'stone') {
        thump(0, 0.125);
        shards(0, 4, 850, 0.14);
      } else if (weapon === 'bolt' || weapon === 'spell') {
        tone(370, 91, 0, 0.3, 0.04);
        hiss(2350, 270, 0, 0.31, 0.25, 0.032, 4);
      } else {
        // Bowstring snap and the short whistle of passing fletching.
        tone(264, 125, 0, 0.103, 0.05);
        hiss(2800, 1550, 0, 0.065, 0.24);
        hiss(weapon === 'thorn' ? 4100 : 2400, 630, 0.015, 0.23, 0.19, 0.063, 6);
      }
    } else if (kind === 'impact') {
      const heavy = weapon === 'hammer' || weapon === 'stone';
      thump(0, heavy ? 0.178 : 0.11, heavy ? 43 : 64);
      hiss(1740, 480, 0, 0.089, 0.45);
      if (surface === 'shield' || surface === 'armor') clang(0.004, 1, surface === 'shield' ? 644 : 1178);
      else if (surface === 'stone' || surface === 'wood')
        shards(0.006, 4, surface === 'stone' ? 3420 : 940, 0.15);
      else if (weapon === 'blade' || weapon === 'claw') hiss(3450, 310, 0.009, 0.135, 0.32);
      else if (weapon === 'arrow' || weapon === 'thorn') tone(591, 242, 0.003, 0.11, 0.039);
    } else if (kind === 'fall') {
      // Delay the weight until the articulated body reaches the ground.
      const ground = ({ wolf: 0.44, golem: 0.63, siege: 0.4 }[f.unit] ?? 0.56) / speed;
      hiss(720, 190, 0, ground * 0.98, 0.103, ground * 0.39);
      thump(ground, 0.119, 45);
      if (f.unit === 'golem' || f.unit === 'siege') shards(ground, 6, 1700, 0.35);
      else if (f.unit !== 'wolf') clang(ground + 0.046, 0.5, 775);
    } else if (kind === 'cast') {
      const dark = ['fire', 'nova', 'drain', 'trap', 'eclipse', 'blink', 'caldera'].includes(effect);
      const charge = 0.22 / speed;
      hiss(dark ? 1380 : 265, dark ? 167 : 2090, 0, charge * 1.55, 0.26, charge * 0.82, 2.5);
    } else if (effect === 'sunray' || effect === 'seraph') {
      const descent = effect === 'seraph';
      hiss(2450, 440, 0, descent ? 1.18 : 0.44, 0.31, 0.042);
      clang(0.025, 0.66, 1140);
      thump(0.013, 0.17);
      if (descent) {
        hiss(310, 3810, 0.04, 1.57, 0.19, 0.4, 1.7);
        shards(0.08, 8, 4360, 0.54);
        clang(0.46 / speed, 0.58, 767);
      }
    } else if (effect === 'caldera') {
      hiss(272, 83, 0, 1.65, 0.32, 0.15);
      for (let i = 0; i < 3; i++) {
        const delay = (i * 0.6) / speed;
        thump(delay, 0.19, 48 - i * 5);
        hiss(1280, 290, delay, 0.51, 0.28, 0.036);
        shards(delay, 4, 2100, 0.34);
      }
    } else if (effect === 'harpoon' || effect === 'cleave' || effect === 'avalanche') {
      const heavy = effect === 'avalanche';
      hiss(440, 2360, 0, heavy ? 1.28 : 0.41, 0.25, 0.08);
      clang(0.025, 0.73, 1350);
      shards(0.035, heavy ? 12 : 5, 4320, heavy ? 0.96 : 0.24);
      thump(0.02, 0.15);
      if (heavy) {
        hiss(1190, 127, 0.04, 1.58, 0.38, 0.21);
        for (let j = 0; j < 3; j++) thump((0.31 + 0.4 * j) / speed, 0.13, 41 + 6 * j);
      } else if (effect === 'harpoon') {
        for (let j = 1; j <= 3; j++) clang((j * 0.092) / speed, 0.34, 1000 + 122 * j);
      }
    } else if (effect === 'eclipse' || effect === 'blink') {
      const pull = effect === 'eclipse';
      const collapse = pull ? 1.2 / speed : 0.047;
      hiss(180, 3400, 0, Math.min(1.88, collapse + 0.34), 0.26, Math.min(1.36, collapse * 0.85), 1.6);
      tone(60, 201, 0, collapse + 0.15, 0.074, collapse * 0.69);
      thump(collapse, pull ? 0.25 : 0.14, 38);
      hiss(3310, 190, collapse, 0.43, 0.36, 0.014);
      if (pull) shards(collapse, 5, 1960, 0.19);
    } else if (f.effect === 'spark' || f.effect === 'tempest' || f.effect === 'surge') {
      const storm = f.effect === 'tempest';
      const power = f.effect === 'surge' ? 0.45 : 1;
      hiss(4700, 1160, 0, 0.14, 0.49 * power);
      shards(0, storm ? 11 : 5, 4250, storm ? 0.41 : 0.17);
      hiss(470, 110, 0.05, storm ? 1.17 : 0.47, 0.29 * power);
      thump(0.036, 0.16 * power, 51);
      if (storm) thump(0.27, 0.13, 36);
    } else if (f.effect === 'frost' || f.effect === 'blizzard' || f.effect === 'glacier') {
      const shatter = f.effect === 'glacier';
      clang(0, 0.85, 1720);
      hiss(425, 2470, 0, shatter ? 0.84 : 0.48, 0.25, 0.08);
      shards(0.02, shatter ? 11 : 6, 5170, shatter ? 0.59 : 0.3);
      if (shatter) thump(0.013, 0.22, 46);
    } else if (effect === 'slam' || effect === 'quake') {
      const quake = effect === 'quake';
      thump(0, 0.218, 38);
      clang(0, 1.15, 770);
      hiss(245, 86, 0.034, quake ? 1.14 : 0.62, 0.4, 0.045);
      shards(0.028, quake ? 11 : 6, 1830, quake ? 0.63 : 0.27);
      if (quake) thump(0.19, 0.14, 39);
    } else if (effect === 'volley' || effect === 'rain') {
      const rain = effect === 'rain';
      hiss(3450, 540, 0, rain ? 0.86 : 0.37, 0.34, 0.027);
      shards(0.01, rain ? 12 : 6, 2760, rain ? 0.72 : 0.25);
      thump(0.072, 0.12);
    } else if (['fire', 'nova', 'drain', 'trap'].includes(effect)) {
      const inward = effect === 'drain' || effect === 'trap';
      const length = effect === 'nova' ? 1.18 : 0.73;
      hiss(inward ? 265 : 2050, inward ? 2350 : 110, 0, length, 0.42, inward ? 0.18 : 0.016, 2);
      tone(inward ? 57 : 143, inward ? 420 : 34, 0, length, 0.11, 0.062);
      thump(inward ? 0.21 : 0, 0.167, 41);
      if (effect === 'fire' || effect === 'nova') shards(0.025, 7, 3570, 0.31);
      if (effect === 'trap') clang(0.21, 0.82, 1410);
      if (f.effect === 'embers') thump(0.1, 0.145, 39);
      if (f.effect === 'inferno') hiss(470, 87, 0.085, 1.05, 0.31, 0.064);
    } else {
      // Air and a soft resonant shimmer for protection and healing.
      hiss(495, 3550, 0, 0.81, 0.28, 0.09, 1.6);
      if (effect === 'shield') clang(0.01, 0.75, 970);
      if (f.effect === 'forge') shards(0.04, 6, 2550, 0.22);
      if (f.effect === 'aegis') clang(0.115, 0.37, 1690);
      if (effect === 'spring') shards(0.06, 5, 3910, 0.27);
      if (effect !== 'haste') {
        tone(903, 919, 0, 0.76, 0.026, 0.081);
        tone(919, 921, 0.01, 0.81, 0.02, 0.07);
      }
    }
    active.push(end);
    if (scheduled) {
      // A rehearsal can be interrupted by another skill or by entering
      // combat. Fade this channel without cutting off concurrent effects.
      return () => {
        const now = context.currentTime;
        if (now >= end || !scheduled.length) return;
        channel.gain.setTargetAtTime(0, now, 0.004);
        for (const node of scheduled) node.stop(now + 0.025);
        scheduled.length = 0;
        const index = active.indexOf(end);
        if (index >= 0) active.splice(index, 1);
      };
    }
  };
}
