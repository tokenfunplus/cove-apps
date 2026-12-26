"use strict";

// One short, locally rendered contact sound per gesture. The sound of the board
// comes from a different set of damped resonances than the edge of a loose piece.
const clickWood = (() => {
  const rate = 32000;
  const piece = [
    [1040, 6, 0.36],
    [1925, 4.6, 0.56],
    [3330, 2.8, 0.39],
    [4910, 1.9, 0.22],
    [7190, 1, 0.12],
  ];
  const board = [
    [218, 16, 0.28],
    [395, 13, 0.36],
    [645, 10, 0.53],
    [1135, 7, 0.26],
    [1580, 4, 0.24],
  ];
  const peaks = [0.075, 0.155, 0.086, 0.078, 0.095, 0.18, 0.045];
  const cache = new Map();
  const playing = new Set();
  let context;

  function render(tone) {
    const buffer = context.createBuffer(1, Math.ceil(rate * (tone === 4 ? 0.23 : 0.155)), rate);
    const samples = buffer.getChannelData(0);
    const start = (ms) => Math.round((ms * rate) / 1000);
    const signed = () => 2 * Math.random() - 1;

    // Excite the grain with a short band of friction. Two low-pass filters
    // suppress hiss and remove DC. The contact pressure fluctuates as it slides.
    function rub(at, ms, level, hardness) {
      const count = start(ms);
      const first = start(at);
      let low = 0,
        high = 0,
        pressure = 0;
      for (let i = 0; i < count; i++) {
        const t = i / count;
        low += (0.3 + 0.5 * hardness) * (signed() - low);
        high += 0.115 * (low - high);
        pressure = 0.965 * pressure + 0.16 * signed();
        samples[first + i] += (low - high) * level * 6.75 * t * (1 - t) ** 2 * (1 + 0.38 * pressure);
      }
    }

    // Each mode is a damped impulse. Random contact position changes which
    // modes couple strongly, keeping repeated taps from sounding identical.
    function knock(at, modes, amplitude, size, damping) {
      const first = start(at);
      for (const [hz, decay, level] of modes) {
        const omega = (2 * Math.PI * hz * size * (1 + 0.018 * signed())) / rate;
        const life = (decay * damping * rate) / 1000;
        const loss = Math.exp(-1 / life);
        const c = 2 * loss * Math.cos(omega);
        const end = Math.min(samples.length, first + Math.ceil(life * 7));
        let current = Math.sin(omega) * amplitude * level * (1 + 0.28 * signed());
        let previous = 0;
        for (let i = first; i < end; i++) {
          samples[i] += current * Math.min(1, (i - first) / 5);
          const next = c * current - loss * loss * previous;
          previous = current;
          current = next;
        }
      }
    }

    if (tone === 0) {
      rub(0, 35, 0.46, 0.24);
      knock(1, piece, 0.48, 1.12, 0.63);
      knock(5, board, 0.22, 1.12, 0.55);
    } else if (tone === 1 || tone === 5) {
      // Rim, short slide down the cut, then the underside meets the board.
      const seat = 6 + 1.4 * signed();
      knock(0, piece, 0.44, 1.1, 0.55);
      rub(0, 12, 0.46, 0.8);
      knock(seat, piece, 0.63, 0.96, 0.92);
      knock(seat + 0.4, board, tone === 5 ? 1.2 : 0.91, 1, tone === 5 ? 1.18 : 0.95);
      knock(seat + 9, piece, 0.125, 0.89, 0.56);
    } else if (tone === 2) {
      rub(0, 40, 0.44, 0.12);
      knock(1, board, 0.8, 0.86, 0.62);
      knock(2.3, piece, 0.19, 0.88, 0.43);
      knock(18, board, 0.2, 0.98, 0.37);
    } else if (tone === 3) {
      rub(0, 46, 0.46, 0.3);
      knock(0, piece, 0.18, 1.13, 0.6);
      knock(23, piece, 0.41, 0.93, 0.67);
    } else if (tone === 4) {
      rub(0, 186, 0.32, 0.33);
      for (const ms of [3, 31, 53, 94, 118, 159]) {
        const t = ms + 2.4 * signed();
        knock(t, piece, 0.39 + 0.13 * signed(), 1 + 0.21 * signed(), 0.68);
        knock(t, board, 0.29, 0.96, 0.5);
      }
    } else {
      rub(0, 14, 0.38, 0.35);
      knock(0.4, piece, 0.34, 1.16, 0.41);
    }
    let peak = 0;
    for (const value of samples) peak = Math.max(peak, Math.abs(value));
    const gain = peaks[tone] / Math.max(0.01, peak);
    for (let i = 0; i < samples.length; i++) samples[i] *= gain;
    return buffer;
  }

  function mute() {
    for (const voice of playing) voice.stop();
    playing.clear();
  }

  return function clickWood(tone = 0, strength = 1, pos = 0, delay = 0) {
    try {
      if (!data?.sound) return mute();
      if (!context || context.state === "closed") {
        mute();
        cache.clear();
        context = new AudioContext({ latencyHint: "interactive" });
      }
      if (context.state !== "running") context.resume().catch(mute);
      const key = tone * 3 + Math.floor(Math.random() * 3);
      if (!cache.has(key)) cache.set(key, render(tone));
      const voice = context.createBufferSource();
      voice.buffer = cache.get(key);
      voice.playbackRate.value = 0.96 + 0.08 * Math.random();
      const gain = context.createGain();
      gain.gain.value = clamp(strength, 0.5, 1.5);
      voice.connect(gain);
      if (context.createStereoPanner) {
        // Keep center and off-axis hits at the same perceived level.
        gain.gain.value *= 1.13;
        const pan = context.createStereoPanner();
        pan.pan.value = clamp(pos, -1, 1) * 0.5;
        gain.connect(pan).connect(context.destination);
      } else gain.connect(context.destination);
      if (playing.size >= 3) {
        const oldest = playing.values().next().value;
        oldest.stop();
        playing.delete(oldest);
      }
      playing.add(voice);
      voice.onended = () => playing.delete(voice);
      voice.start(context.currentTime + clamp(delay, 0, 1000) / 1000);
    } catch {
      // The board remains playable on hosts that block Web Audio.
    }
  };
})();
