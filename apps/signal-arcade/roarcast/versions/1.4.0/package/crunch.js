// Foley is processed once in place. Keep the announcer's master clean for remixing.
globalThis.Crunch = (() => {
  'use strict';

  const processed = new WeakSet();
  const effects = { scale: 128, hold: 3, wet: 0.20 };
  const speech = { scale: 512, hold: 2, wet: 0.09 };

  function process(buffer, kind) {
    const profile = kind === 'effects' ? effects : kind === 'speech' ? speech : null;
    if (!profile || typeof buffer?.getChannelData !== 'function' || processed.has(buffer)) return buffer;
    const channels = buffer.numberOfChannels;
    if (!Number.isInteger(channels) || channels < 1 || channels > 32) return buffer;

    const { scale, hold, wet } = profile;
    for (let channel = 0; channel < channels; channel++) {
      const data = buffer.getChannelData(channel);
      let held = 0;
      for (let i = 0; i < data.length; i++) {
        const clean = Number.isFinite(data[i]) ? data[i] : 0;
        if (i % hold === 0) {
          // Quantize just the wet branch to signed 8-bit or 10-bit samples.
          held = Math.max(-scale, Math.min(scale - 1, Math.round(clean * scale))) / scale;
        }
        const mixed = clean + wet * (held - clean);
        const peak = Math.abs(mixed);
        data[i] = peak <= 0.9 ? mixed
          : Math.sign(mixed) * (0.9 + 0.1 * Math.tanh((peak - 0.9) * 10));
      }
    }
    processed.add(buffer);
    return buffer;
  }

  function voice(buffer, amount = 0.64) {
    if (typeof buffer?.getChannelData !== 'function' || typeof AudioBuffer !== 'function') return buffer;
    const { numberOfChannels, length, sampleRate } = buffer;
    const result = new AudioBuffer({ numberOfChannels, length, sampleRate });
    const depth = Number.isFinite(amount) ? Math.min(1, Math.max(0, amount)) : 0.64;

    // Use the same quantizer range on both sides, even on a quiet recording.
    let peak = 0;
    for (let ch = 0; ch < numberOfChannels; ch++) {
      const src = buffer.getChannelData(ch);
      if (!depth) {
        result.getChannelData(ch).set(src);
        continue;
      }
      for (let i = 0; i < length; i++) {
        if (Number.isFinite(src[i])) peak = Math.max(peak, Math.abs(src[i]));
      }
    }
    if (!peak) return result;

    // At 64% the wet path gets 25 levels at 8.2 kHz. At full tilt it's
    // 9 levels at 4.83 kHz, with some clean signal retained for consonants.
    const steps = Math.round(2 ** (6.5 - 4.5 * depth));
    const clock = Math.min(1, 21000 * 0.23 ** depth / sampleRate);
    const wet = depth * (1.18 - 0.32 * depth);
    const drive = 1 + 1.85 * depth;
    const pole = hz => 1 - Math.exp(-2 * Math.PI * hz / sampleRate);
    const bass = pole(65 + 140 * depth);
    const mids = pole(1450);
    const edge = pole(10500 - 2300 * depth);
    for (let ch = 0; ch < numberOfChannels; ch++) {
      const src = buffer.getChannelData(ch);
      const dst = result.getChannelData(ch);
      let low = 0, body = 0, phase = 1, held = 0, radio = 0;
      for (let i = 0; i < length; i++) {
        const dry = Number.isFinite(src[i]) ? src[i] : 0;
        // Roll off boom and emphasize the upper mids before the saturator.
        low += bass * (dry - low);
        body += mids * (dry - body);
        if (phase >= 1) {
          phase -= 1;
          const filtered = dry - low + 0.44 * (dry - body);
          const driven = Math.tanh(filtered * drive / peak);
          held = Math.round(driven * steps) / steps * peak * 1.5 / drive;
        }
        phase += clock;
        // Round off the sharpest edges of the held waveform only.
        radio += edge * (held - radio);
        const mixed = dry + wet * (radio - dry);
        const level = Math.abs(mixed);
        dst[i] = level <= 0.82 ? mixed
          : Math.sign(mixed) * (0.82 + 0.14 * Math.tanh((level - 0.82) / 0.14));
      }
    }
    return result;
  }

  return Object.freeze({ process, voice });
})();
