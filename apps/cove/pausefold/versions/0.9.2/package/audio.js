(() => {
  "use strict";

  function lengthOf(channels, rate) {
    if (!Number.isInteger(rate) || rate <= 0 || !channels.length ||
        channels.some(channel => channel.length !== channels[0].length))
      throw new RangeError("Expected aligned channels and a positive sample rate.");
    return channels[0].length;
  }

  // All ranges are half-open frame offsets in the original recording. Keep
  // channels separate so out-of-phase speech cannot cancel in a mono mix.
  function detect(channels, rate, { minGap = 0.75, segments = [] } = {}) {
    const frames = lengthOf(channels, rate);
    const minimum = Math.ceil(minGap * rate);
    if (!Number.isFinite(minimum) || minimum < 1 || frames <= minimum) return [];

    const windows = Math.min(100, rate);
    const boundary = i => Math.min(frames, Math.round(i * rate / windows));
    const levels = new Float32Array(Math.ceil((frames - 0.5) * windows / rate));
    for (let i = 0; i < levels.length; i++) {
      const start = boundary(i), end = boundary(i + 1);
      let loudest = 0;
      for (const channel of channels) {
        let power = 0;
        for (let j = start; j < end; j++) power += channel[j] * channel[j];
        loudest = Math.max(loudest, power);
      }
      levels[i] = Math.sqrt(loudest / (end - start));
    }

    // Estimate room tone and speech on this recording. Only treat quiet
    // windows as gaps if they are also well below the speaker's level.
    const sorted = levels.slice().sort();
    const noise = sorted[Math.floor(sorted.length * 0.05)];
    const voice = sorted[Math.floor(sorted.length * 0.98)] || sorted.at(-1);
    if (!(voice > 0)) return [];
    const threshold = Math.min(voice * 0.1, Math.max(noise * 2, voice * 0.01));

    // Locate both ends before applying speech estimates. A stray tap or
    // inaccurate estimate in the lead-in must not create an internal pause.
    let first = -1, last = -1, run = 0;
    for (let i = 0; i < levels.length; i++) {
      run = levels[i] >= threshold ? run + 1 : 0;
      if (run < 3) continue;
      if (first === -1) first = i;
      last = i;
    }
    if (last <= first) return [];
    for (const segment of segments ?? []) {
      if (Number.isFinite(segment?.start) && Number.isFinite(segment.end) &&
          segment.end > segment.start && segment.end > 0) {
        levels.fill(Infinity, Math.max(0, Math.floor(segment.start * windows)),
          Math.ceil(segment.end * windows));
      }
    }
    const gaps = [];
    let start = boundary(first + 1);
    for (let i = first + 1; i <= last; i++) {
      if (levels[i] < threshold) continue;
      const end = boundary(i);
      if (end - start >= minimum) gaps.push({ start, end });
      start = boundary(i + 1);
    }
    return gaps;
  }

  function checkGap(start, end, previousEnd, frameCount) {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
        start < previousEnd || end <= start || end > frameCount)
      throw new RangeError("Pause ranges must be ordered and inside the recording.");
  }

  // Rank pauses for listening once at import. Scores are relative priorities,
  // not speech probabilities. Never alter the detection or edit to fit a score.
  function assess(channels, rate, gaps) {
    const frames = lengthOf(channels, rate);
    const step = Math.max(1, Math.round(rate * .01));
    const guard = Math.floor(Math.round(rate * .2) / 2);
    const flank = Math.round(rate * .4);
    function envelope(channel, from, to) {
      const rms = new Float32Array(Math.ceil((to - from) / step));
      for (let i = 0, start = from; start < to; i++, start += step) {
        let power = 0;
        const end = Math.min(to, start + step);
        for (let k = start; k < end; k++) power += channel[k] * channel[k];
        rms[i] = Math.sqrt(power / (end - start));
      }
      return rms;
    }
    let previousEnd = 0;
    return gaps.map(({start, end}) => {
      checkGap(start, end, previousEnd, frames);
      previousEnd = end;
      const result = {reason: "", score: 0};
      // Even the shortest 200 ms cap retains 100 ms on either side.
      if (end - start <= 2 * guard) return result;
      const left = Math.max(0, start - flank), right = Math.min(frames, end + flank);
      let reference = 0;
      for (const channel of channels) {
        const context = [...envelope(channel, left, start), ...envelope(channel, end, right)];
        context.sort((a, b) => a - b);
        reference = Math.max(reference, context[Math.floor(context.length * .9)] || 0);
      }
      for (const channel of channels) {
        const inside = envelope(channel, start + guard, end - guard);
        const floor = inside.slice().sort()[Math.floor(inside.length * .2)];
        // Require a rise above local room tone and a minimum relative level.
        // The stronger channel supplies the reference even for a quiet mic.
        const base = Math.max(.0001, reference * .003, floor * 1.5);
        let run = 0, longest = 0, peak = 0;
        for (const level of inside) {
          run = level > base ? run + 1 : 0;
          longest = Math.max(longest, run);
          peak = Math.max(peak, level);
        }
        const contrast = floor / Math.max(.0003, reference * .065);
        const rise = peak / base;
        if (longest >= 4 || rise > 2) {
          const score = Math.min(1, .5 + .1 * rise + .01 * longest);
          if (score > result.score) {
            result.reason = longest >= 4 ? "Sound in pause" : "Brief sound";
            result.score = score;
          }
        } else if (contrast >= 1 && result.score < .6) {
          result.reason = "Low contrast";
          result.score = Math.max(result.score, Math.min(.6, .4 + .1 * contrast));
        }
      }
      return result;
    });
  }

  function plan(frameCount, rate, gaps, capMs, protectedSet = new Set()) {
    if (!Number.isFinite(capMs) || capMs < 0) throw new RangeError("Invalid pause duration.");
    const keep = Math.round(capMs * rate / 1000);
    const cuts = [];
    let removed = 0, previousEnd = 0;
    gaps.forEach(({ start, end }, index) => {
      checkGap(start, end, previousEnd, frameCount);
      previousEnd = end;
      const excess = end - start - keep;
      if (excess <= 0 || protectedSet.has(index)) return;
      const from = start + Math.floor(keep / 2);
      cuts.push({ start: from, end: from + excess, index });
      removed += excess;
    });
    return { frames: frameCount - removed, removed, cuts };
  }

  // Search with the same integer sample rounding as the actual edit. The
  // resulting plan may still exceed the deadline at the minimum pause.
  function fit(frameCount, rate, gaps, targetSeconds, protectedSet = new Set(), minMs = 200) {
    if (!Number.isInteger(rate) || rate <= 0 || !Number.isFinite(targetSeconds) ||
        !Number.isFinite(minMs) || minMs < 0)
      throw new RangeError("Invalid time limit or sample rate.");
    let longest = 0;
    for (const gap of gaps) longest = Math.max(longest, gap.end - gap.start);
    let high = Math.ceil(1000 * longest / rate);
    let low = Math.min(high, Math.ceil(minMs));
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (plan(frameCount, rate, gaps, middle, protectedSet).frames / rate <= targetSeconds)
        low = middle;
      else high = middle - 1;
    }
    return low;
  }

  function render(channels, rate, { frames, cuts }) {
    const length = lengthOf(channels, rate);
    const ramp = Math.round(0.003 * rate);
    return channels.map(channel => {
      const out = new Float32Array(frames);
      let cursor = 0, offset = 0;
      for (const cut of cuts) {
        out.set(channel.subarray(cursor, cut.start), offset);
        offset += cut.start - cursor;
        cursor = cut.end;
      }
      out.set(channel.subarray(cursor), offset);

      // Fade to zero over 3 ms on either side without overlapping time or
      // changing the sample count used to check the deadline.
      let removed = 0;
      for (let i = 0; i < cuts.length; i++) {
        const cut = cuts[i];
        const join = cut.start - removed;
        const room = Math.min(cut.start - (cuts[i - 1]?.end ?? 0),
          (cuts[i + 1]?.start ?? length) - cut.end);
        const fade = Math.min(ramp, Math.floor(room / 2));
        for (let j = 0; j < fade; j++) {
          const gain = Math.sin(j * Math.PI / (2 * fade));
          out[join - 1 - j] *= gain;
          out[join + j] *= gain;
        }
        removed += cut.end - cut.start;
      }
      return out;
    });
  }

  function checkFormat(count, rate, frames) {
    if (rate < 8000 || rate > 96000)
      throw new RangeError("Choose a recording at 8 to 96 kHz.");
    if (count < 1 || count > 2 || frames > 600 * rate || count * frames > 64000000)
      throw new RangeError("Choose mono or stereo audio up to 10 minutes long, or a smaller file.");
    if (!Number.isInteger(frames) || frames <= 0) throw new Error("Incomplete audio frames.");
  }

  // Web Audio can normalize the two halves of a signed sample differently.
  // Read PCM16 directly so a no-op edit preserves every integer sample.
  function readWave(view) {
    if (view.byteLength < 12 || view.getUint32(0) !== 0x52494646 || view.getUint32(8) !== 0x57415645)
      return null;
    const short = offset => view.getUint16(offset, true);
    const word = offset => view.getUint32(offset, true);
    let fmt, data, length;
    for (let offset = 12; offset + 8 <= view.byteLength;) {
      const tag = view.getUint32(offset), size = word(offset + 4), start = offset + 8;
      if (start + size > view.byteLength) throw new Error("Truncated WAV chunk.");
      if (tag === 0x666d7420 && size >= 16 && !fmt) fmt = start;
      if (tag === 0x64617461) {
        if (data) throw new Error("Multiple WAV data chunks.");
        data = start;
        length = size;
      }
      offset = start + size + (size % 2);
    }
    if (!fmt || !data || !length) throw new Error("Missing WAV format or audio.");
    const count = short(fmt + 2), rate = word(fmt + 4);
    if (short(fmt) !== 1 || short(fmt + 14) !== 16) return {rate};
    const stride = count * 2;
    if (short(fmt + 12) !== stride || word(fmt + 8) !== stride * rate)
      throw new Error("Invalid WAV frame size.");
    const frames = length / stride;
    checkFormat(count, rate, frames);
    const channels = Array.from({length: count}, () => new Float32Array(frames));
    for (let ch = 0; ch < count; ch++) {
      const channel = channels[ch];
      for (let i = 0, offset = data + ch * 2; i < frames; i++, offset += stride)
        channel[i] = view.getInt16(offset, true) / 32768;
    }
    return {channels, rate};
  }

  async function decode(raw) {
    const view = new DataView(raw);
    const wave = readWave(view);
    if (wave?.channels) return wave;
    // Web Audio resamples to its context rate. Preserve WAV rates and the
    // rate from FLAC STREAMINFO, using 48 kHz for other browser codecs.
    const flac = view.byteLength > 42 && view.getUint32(0) === 0x664c6143 && (view.getUint8(4) & 127) === 0;
    const rate = wave?.rate ?? (flac ? view.getUint32(18) >>> 12 : 48000);
    const count = flac ? ((view.getUint8(20) >> 1) & 7) + 1 : 1;
    const pcm16 = flac && ((view.getUint16(20) >>> 4) & 31) === 15;
    const frames = flac ? (view.getUint8(21) & 15) * 4294967296 + view.getUint32(22) : 0;
    checkFormat(count, rate, frames || 1);
    const audio = await new OfflineAudioContext(1, 1, rate).decodeAudioData(raw);
    checkFormat(audio.numberOfChannels, audio.sampleRate, audio.length);
    const channels = Array.from({length: audio.numberOfChannels}, (_, i) => audio.getChannelData(i));
    // Some browsers map positive PCM16 values to [0, 1] using 32767.
    // An exact 1/32768 grid rules out that extra scaling. Check the whole
    // stream because individual near-full-scale samples can round onto it.
    if (pcm16 && count === channels.length && rate === audio.sampleRate &&
        channels.some(channel => channel.some(value => value > 0 && !Number.isInteger(value * 32768)))) {
      for (const channel of channels) {
        for (let i = 0; i < channel.length; i++)
          if (channel[i] > 0) channel[i] = Math.round(channel[i] * 32767) / 32768;
      }
    }
    return {channels, rate: audio.sampleRate};
  }

  function wav(channels, rate) {
    const frames = lengthOf(channels, rate);
    const stride = channels.length * 2;
    const size = frames * stride;
    if (size > 0xffffffff - 36 || stride > 0xffff || rate * stride > 0xffffffff)
      throw new RangeError("Recording exceeds the WAV format limits.");
    const view = new DataView(new ArrayBuffer(44 + size));
    const text = (at, value) => {
      for (let i = 0; i < value.length; i++) view.setUint8(at + i, value.charCodeAt(i));
    };
    text(0, "RIFF");
    view.setUint32(4, 36 + size, true);
    text(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels.length, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * stride, true);
    view.setUint16(32, stride, true);
    view.setUint16(34, 16, true);
    text(36, "data");
    view.setUint32(40, size, true);
    let offset = 44;
    for (let i = 0; i < frames; i++) {
      for (const channel of channels) {
        const value = Math.min(1, Math.max(-1, channel[i]));
        // PCM16 decodes in units of 1/32768. Saturate only the positive endpoint.
        view.setInt16(offset, Math.min(32767, Math.round(value * 32768)), true);
        offset += 2;
      }
    }
    return new Blob([view.buffer], { type: "audio/wav" });
  }

  globalThis.PauseAudio = Object.freeze({ decode, detect, assess, plan, fit, render, wav });
})();
