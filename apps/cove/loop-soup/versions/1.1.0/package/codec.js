/* Silent, constant-rate loops. The timeline, never the rendering speed, sets the clock. */
(() => {
  'use strict';

  const str = text => new TextEncoder().encode(text);
  const zeros = n => new Uint8Array(n);
  const length = parts => parts.reduce((sum, part) => sum + part.byteLength, 0);
  const u16 = (...values) => new Uint8Array(values.flatMap(v => [v >>> 8, v]));
  const u32 = (...values) => new Uint8Array(values.flatMap(v => [v >>> 24, v >>> 16, v >>> 8, v]));
  function concat(...parts) {
    const result = zeros(length(parts));
    let offset = 0;
    for (const part of parts) {
      result.set(part, offset);
      offset += part.byteLength;
    }
    return result;
  }

  // One AVC track with a single contiguous chunk. Baseline AVC has no reordered frames.
  function mp4({width, height, fps}, samples, description) {
    const box = (name, ...parts) => concat(u32(8 + length(parts)), str(name), ...parts);
    const full = (name, ...parts) => box(name, u32(0), ...parts);
    const ftyp = box('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41'));
    const matrix = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 1 << 30);
    const count = samples.length;
    const timescale = Math.round(fps * 1000);
    const duration = count * 1000;
    const mvhd = full('mvhd', u32(0, 0, timescale, duration, 65536), u16(256), zeros(10),
      matrix, zeros(24), u32(2));
    const tkhd = box('tkhd', u32(7, 0, 0, 1, 0, duration), zeros(16), matrix,
      u32(width << 16, height << 16));
    const mdhd = full('mdhd', u32(0, 0, timescale, duration), u16(0x55c4, 0));
    const hdlr = full('hdlr', u32(0), str('vide'), zeros(12), str('Loop Soup\0'));
    const avc1 = box('avc1', zeros(6), u16(1), zeros(16), u16(width, height),
      u32(72 << 16, 72 << 16, 0), u16(1), zeros(32), u16(24, 65535), box('avcC', description));
    const keys = samples.flatMap((sample, i) => sample.key ? [i + 1] : []);
    const chunks = samples.map(sample => sample.bytes);
    const tables = [
      full('stsd', u32(1), avc1),
      full('stts', u32(1, count, 1000)),
      full('stss', u32(keys.length, ...keys)),
      full('stsc', u32(1, 1, count, 1)),
      full('stsz', u32(0, count, ...chunks.map(chunk => chunk.length)))
    ];
    const vmhd = box('vmhd', u32(1, 0, 0));
    const dinf = box('dinf', full('dref', u32(1), box('url ', u32(1))));
    function movie(offset) {
      const stbl = box('stbl', ...tables, full('stco', u32(1, offset)));
      const minf = box('minf', vmhd, dinf, stbl);
      return box('moov', mvhd, box('trak', tkhd, box('mdia', mdhd, hdlr, minf)));
    }
    // Fixed-width offset lets the sample index precede the payload for fast opening.
    const moov = movie(ftyp.length + movie(0).length + 8);
    return new Blob([ftyp, moov, u32(length(chunks) + 8), str('mdat'), ...chunks], {type: 'video/mp4'});
  }

  // WebM uses integer EBML sizes. All elements here fit within four bytes.
  function uint(value) {
    const n = Math.max(1, Math.ceil((32 - Math.clz32(value)) / 8));
    return u32(value).subarray(4 - n);
  }
  function tag(id, size) {
    let width = 1;
    while (size >= 2 ** (7 * width) - 1) ++width; // All ones means an unknown size.
    return concat(uint(id), u32(size + 2 ** (7 * width)).subarray(4 - width));
  }
  const element = (id, ...parts) => concat(tag(id, length(parts)), ...parts);
  const number = (id, value) => element(id, uint(value));

  function webm({width, height, fps}, samples) {
    const header = element(0x1a45dfa3, number(0x4286, 1), number(0x42f7, 1),
      number(0x42f2, 4), number(0x42f3, 8), element(0x4282, str('webm')),
      number(0x4287, 2), number(0x4285, 2));
    // 100 microseconds per tick. Round absolute frame times, never adjacent deltas.
    const clock = i => Math.round(i * 10000 / fps);
    const duration = zeros(8);
    new DataView(duration.buffer).setFloat64(0, samples.length * 10000 / fps);
    const info = element(0x1549a966, number(0x2ad7b1, 100000), element(0x4489, duration),
      element(0x4d80, str('Loop Soup')), element(0x5741, str('Loop Soup')));
    const tracks = element(0x1654ae6b, element(0xae, number(0xd7, 1), number(0x73c5, 1),
      number(0x83, 1), number(0x9c, 0), element(0x86, str('V_VP8')),
      number(0x23e383, Math.round(1e9 / fps)), element(0xe0, number(0xb0, width), number(0xba, height))));
    const clusters = [];
    let cluster;
    samples.forEach(({key, bytes}, i) => {
      const time = clock(i);
      if (key && (!cluster || time - cluster.time >= 10000)) {
        cluster = {time, parts: [number(0xe7, time)]};
        clusters.push(cluster);
      }
      const delta = time - cluster.time;
      if (delta > 32767) throw new Error('Missing WebM key frame');
      cluster.parts.push(tag(0xa3, bytes.length + 4),
        new Uint8Array([0x81, delta >>> 8, delta, key ? 0x80 : 0]), bytes);
    });
    const payload = [];
    let bytes = 0;
    for (const cluster of clusters) {
      cluster.position = bytes;
      const size = length(cluster.parts);
      const start = tag(0x1f43b675, size);
      bytes += start.length + size;
      payload.push(start, ...cluster.parts);
    }
    // Cue positions are relative to the segment body, with fixed-width offsets.
    const cues = offset => element(0x1c53bb6b, ...clusters.map(({time, position}) =>
      element(0xbb, number(0xb3, time), element(0xb7, number(0xf7, 1), element(0xf1, u32(offset + position))))));
    const offset = info.length + tracks.length + cues(0).length;
    return new Blob([header, tag(0x18538067, offset + bytes), info, tracks, cues(offset), ...payload],
      {type: 'video/webm'});
  }

  function config({format, width, height, fps, quality}) {
    const rate = width * height * fps * 0.025 * (40 ** quality);
    const bitrate = Math.max(12000, Math.min(30000000, Math.round(rate)));
    const codec = format === 'mp4' ? {codec: 'avc1.42002a', avc: {format: 'avc'}} : {codec: 'vp8'};
    return {...codec, width, height, framerate: fps, bitrate, latencyMode: 'quality'};
  }
  async function supports(options) {
    try {
      return !!(window.VideoEncoder && window.VideoFrame &&
        (await VideoEncoder.isConfigSupported(config(options))).supported);
    } catch {
      return false;
    }
  }
  function canEncodeWebP() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 2;
    canvas.getContext('2d', {alpha: false});
    return canvas.toDataURL('image/webp', 0.5).startsWith('data:image/webp;');
  }
  async function available() {
    const formats = [];
    for (const format of ['webm', 'mp4']) {
      if (await supports({format, width: 480, height: 360, fps: 12, quality: 0.7}) ||
          (format === 'webm' && canEncodeWebP())) formats.push(format);
    }
    return formats;
  }

  // A lossy WebP contains one independently decodable VP8 key frame.
  async function webpFrame(canvas, quality) {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.05 + 0.93 * quality));
    if (blob?.type === 'image/webp') {
      const data = new DataView(await blob.arrayBuffer());
      let i = 12;
      while (i + 8 <= data.byteLength) {
        const size = data.getUint32(i + 4, true);
        if (data.getUint32(i) === 0x56503820 && i + 8 + size <= data.byteLength) {
          return new Uint8Array(data.buffer, i + 8, size);
        }
        i += 8 + size + (size & 1);
      }
    }
    throw new DOMException('No lossy WebP encoder', 'NotSupportedError');
  }

  function check(signal) {
    if (signal?.aborted) throw new DOMException('Encoding cancelled', 'AbortError');
  }
  async function encode(options) {
    const {format, width, height, fps, count, quality, render, signal, progress = () => {}} = options;
    check(signal);
    if (!['mp4', 'webm'].includes(format) || ![width, height].every(n =>
      Number.isInteger(n) && n >= 2 && n <= 1280 && (format !== 'mp4' || n % 2 === 0)) ||
      !Number.isInteger(count) || count < 1 || count > 240 || !Number.isFinite(fps) || fps < 1 || fps > 60 ||
      !Number.isFinite(quality) || quality < 0 || quality > 1) {
      throw new RangeError('Invalid video settings');
    }
    const plays = options.plays ?? 1;
    if (![1, 2, 3].includes(plays)) throw new RangeError('Invalid play count');
    const native = await supports(options);
    check(signal);
    if (!native && format === 'mp4') throw new DOMException('No AVC encoder', 'NotSupportedError');

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', {alpha: false});
    const stamp = i => Math.round(i * 1e6 / fps);
    const samples = [];
    let encoder, description, error, bytes = 0;
    function collect(data, key) {
      bytes += data.length;
      if (bytes > 40 * 1024 * 1024) {
        error = new DOMException('Video too large', 'QuotaExceededError');
      } else {
        samples.push({bytes: data, key});
      }
    }
    function close() {
      if (encoder && encoder.state !== 'closed') encoder.close();
    }
    try {
      if (native) {
        encoder = new VideoEncoder({
          output(chunk, metadata) {
            if (error) return;
            if (metadata?.decoderConfig?.description) {
              description = new Uint8Array(metadata.decoderConfig.description);
            }
            if (Math.abs(chunk.timestamp - stamp(samples.length)) > 1) {
              error = new Error('Unexpected video frame order');
              return;
            }
            const data = zeros(chunk.byteLength);
            chunk.copyTo(data);
            collect(data, chunk.type === 'key');
          },
          error(e) { error = e; }
        });
        encoder.configure(config(options));
        signal?.addEventListener('abort', close, {once: true});
      }
      progress(0);
      const group = Math.max(1, Math.round(fps * 2));
      let lastYield = performance.now();
      for (let i = 0; i < count; i++) {
        check(signal);
        if (error) throw error;
        ctx.save();
        await render(ctx, i);
        ctx.restore();
        check(signal);
        if (encoder) {
          const frame = new VideoFrame(canvas, {timestamp: stamp(i), duration: stamp(i + 1) - stamp(i)});
          try {
            encoder.encode(frame, {keyFrame: i % group === 0});
          } finally {
            frame.close();
          }
          // Bound the queue and let cancellation, input and painting run during large jobs.
          while (!error && (encoder.encodeQueueSize > 6 || performance.now() - lastYield >= 20)) {
            await new Promise(resolve => setTimeout(resolve, 0));
            check(signal);
            lastYield = performance.now();
          }
        } else {
          collect(await webpFrame(canvas, quality), true);
          check(signal);
        }
        if (error) throw error;
        progress((i + 1) / (count + 1));
      }
      check(signal);
      if (encoder) await encoder.flush();
      check(signal);
      if (error) throw error;
      if (samples.length !== count || !samples[0].key || (format === 'mp4' && !description?.length)) {
        throw new Error('Incomplete video');
      }
      // Every pass starts with a sync frame. Repeat the bitstream, with fresh
      // timestamps and cue entries, so ordinary players replay the cut.
      if (bytes * plays > 40 * 1024 * 1024) throw new DOMException('Video too large', 'QuotaExceededError');
      const reel = Array.from({length: plays}, () => samples).flat();
      const file = format === 'mp4' ? mp4(options, reel, description) : webm(options, reel);
      progress(1);
      return file;
    } catch (e) {
      check(signal);
      throw error || e;
    } finally {
      signal?.removeEventListener('abort', close);
      close();
      canvas.width = canvas.height = 0;
    }
  }

  window.SoupCodec = Object.freeze({available, encode});
})();
