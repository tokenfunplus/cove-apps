(() => {
  'use strict';

  const codec = 'avc1.42E01F';
  const bitrate = 5_000_000;
  const ascii = (text) => new TextEncoder().encode(text);
  function integers(size, values) {
    const bytes = new Uint8Array(size * values.length);
    const view = new DataView(bytes.buffer);
    values.forEach((v, i) => (size === 4 ? view.setUint32(4 * i, v) : view.setUint16(2 * i, v)));
    return bytes;
  }
  const u32 = (...values) => integers(4, values);
  const u16 = (...values) => integers(2, values);

  function box(type, ...parts) {
    const bytes = new Uint8Array(parts.reduce((n, part) => n + part.length, 8));
    bytes.set(u32(bytes.length));
    bytes.set(ascii(type), 4);
    let offset = 8;
    for (const part of parts) {
      bytes.set(part, offset);
      offset += part.length;
    }
    return bytes;
  }
  const full = (type, flags, ...parts) => box(type, u32(flags), ...parts);

  // One constant-rate AVC track with no B frames. All samples share a single
  // contiguous chunk. Keep the movie index before mdat for instant seeking.
  function mp4(width, height, fps, description, samples, keys) {
    const count = samples.length;
    const scale = fps * 1000;
    const duration = count * 1000;
    const matrix = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000);
    const ftyp = box('ftyp', ascii('isom'), u32(512), ascii('isomiso2avc1mp41'));
    const mvhd = full(
      'mvhd',
      0,
      u32(0, 0, scale, duration, 65536),
      u16(256, 0),
      u32(0, 0),
      matrix,
      u32(0, 0, 0, 0, 0, 0, 2),
    );
    const tkhd = full(
      'tkhd',
      7,
      u32(0, 0, 1, 0, duration, 0, 0),
      u16(0, 0, 0, 0),
      matrix,
      u32(width << 16, height << 16),
    );
    const mdhd = full('mdhd', 0, u32(0, 0, scale, duration), u16(0x55c4, 0));
    const hdlr = full('hdlr', 0, u32(0), ascii('vide'), u32(0, 0, 0), ascii('VideoHandler\0'));
    const vmhd = full('vmhd', 1, u16(0, 0, 0, 0));
    const dinf = box('dinf', full('dref', 0, u32(1), full('url ', 1)));
    const avc1 = box(
      'avc1',
      u32(0),
      u16(0, 1),
      u32(0, 0, 0, 0),
      u16(width, height),
      u32(0x00480000, 0x00480000, 0),
      u16(1),
      new Uint8Array(32),
      u16(24, 65535),
      box('avcC', description),
    );
    const stsd = full('stsd', 0, u32(1), avc1);
    const stts = full('stts', 0, u32(1, count, 1000));
    const stss = full('stss', 0, u32(keys.length, ...keys));
    const stsc = full('stsc', 0, u32(1, 1, count, 1));
    const stsz = full('stsz', 0, u32(0, count, ...samples.map((s) => s.length)));
    const movie = (offset) => {
      const stco = full('stco', 0, u32(1, offset));
      const stbl = box('stbl', stsd, stts, stss, stsc, stsz, stco);
      const mdia = box('mdia', mdhd, hdlr, box('minf', vmhd, dinf, stbl));
      return box('moov', mvhd, box('trak', tkhd, mdia));
    };
    const moov = movie(ftyp.length + movie(0).length + 8);
    const size = samples.reduce((n, sample) => n + sample.length, 8);
    return new Blob([ftyp, moov, u32(size), ascii('mdat'), ...samples], { type: 'video/mp4' });
  }

  async function encodeAVC(canvas, frames, fps, draw, signal) {
    const { width, height } = canvas;
    const config = {
      codec,
      width,
      height,
      framerate: fps,
      bitrate,
      avc: { format: 'avc' },
      latencyMode: 'quality',
    };
    if (!(await VideoEncoder.isConfigSupported(config)).supported) throw new Error('AVC unavailable');
    signal?.throwIfAborted();
    const samples = [];
    const keys = [];
    let description, failure;
    const timestamp = (i) => Math.round((i * 1_000_000) / fps);
    const encoder = new VideoEncoder({
      output(chunk, metadata) {
        if (chunk.timestamp !== timestamp(samples.length))
          failure = new Error('Unexpected AVC frame order');
        const data = metadata?.decoderConfig?.description;
        if (data && !description) description = new Uint8Array(data);
        const bytes = new Uint8Array(chunk.byteLength);
        chunk.copyTo(bytes);
        samples.push(bytes);
        if (chunk.type === 'key') keys.push(samples.length);
      },
      error(error) {
        failure = error;
      },
    });
    const close = () => {
      if (encoder.state !== 'closed') encoder.close();
    };
    signal?.addEventListener('abort', close, { once: true });
    try {
      encoder.configure(config);
      for (let i = 0; i < frames; i++) {
        if (i) await draw(i);
        if (failure) throw failure;
        const frame = new VideoFrame(canvas, {
          timestamp: timestamp(i),
          duration: timestamp(i + 1) - timestamp(i),
        });
        try {
          encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
        } finally {
          frame.close();
        }
        // Confirm the first frame before consuming any more of the replay.
        if (!i || encoder.encodeQueueSize > 6 || i === frames - 1) {
          await encoder.flush();
          signal?.throwIfAborted();
          if (failure) throw failure;
          if (!description?.length || samples.length !== i + 1 || keys[0] !== 1) {
            throw new Error('Incomplete AVC output');
          }
        }
      }
      return mp4(width, height, fps, description, samples, keys);
    } finally {
      signal?.removeEventListener('abort', close);
      close();
    }
  }

  // A staging canvas keeps partial draws off the real-time capture stream.
  async function record(canvas, frames, fps, draw, signal) {
    const formats = [
      'video/mp4;codecs=' + codec,
      'video/mp4',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType =
      window.MediaRecorder && formats.find((type) => MediaRecorder.isTypeSupported(type));
    const stage = document.createElement('canvas');
    if (!stage.captureStream || !mimeType)
      throw new Error('Video recording is unavailable in this browser');
    stage.width = canvas.width;
    stage.height = canvas.height;
    const ctx = stage.getContext('2d', { alpha: false });
    const stream = stage.captureStream(fps);
    const track = stream.getVideoTracks()[0];
    const chunks = [];
    let recorder, failure;
    const stop = () => {
      if (recorder?.state === 'recording') recorder.stop();
    };
    signal?.addEventListener('abort', stop, { once: true });
    try {
      recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: bitrate });
      const done = new Promise((resolve) => {
        recorder.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data);
        };
        recorder.onstop = resolve;
        recorder.onerror = (e) => {
          failure = e.error || new Error('Recording failed');
          resolve();
        };
      });
      recorder.start();
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      let next = performance.now();
      for (let i = 0; i < frames; i++) {
        if (i) await draw(i);
        if (next > performance.now()) await wait(next - performance.now());
        signal?.throwIfAborted();
        if (failure) throw failure;
        ctx.drawImage(canvas, 0, 0);
        track.requestFrame?.();
        next = performance.now() + 1000 / fps;
      }
      await wait(1000 / fps);
      stop();
      await done;
      signal?.throwIfAborted();
      if (failure) throw failure;
      if (!chunks.length) throw new Error('Empty recording');
      return new Blob(chunks, { type: mimeType.split(';')[0] });
    } finally {
      signal?.removeEventListener('abort', stop);
      stop();
      stream.getTracks().forEach((t) => t.stop());
    }
  }

  async function encode(canvas, frames, fps, render, signal) {
    if (!Number.isSafeInteger(frames) || frames < 1 || !Number.isSafeInteger(fps) || fps < 1) {
      throw new RangeError('Expected a positive frame count and frame rate');
    }
    let index = 0;
    const draw = async (i) => {
      signal?.throwIfAborted();
      index = i;
      await render(i);
      signal?.throwIfAborted();
    };
    await draw(0);
    if (window.VideoEncoder && window.VideoFrame) {
      try {
        return await encodeAVC(canvas, frames, fps, draw, signal);
      } catch (error) {
        signal?.throwIfAborted();
        // Never rewind a stateful renderer or hide a rendering failure.
        if (index) throw error;
      }
    }
    return record(canvas, frames, fps, draw, signal);
  }

  // PNG is already compressed. A small ZIP with stored entries needs only
  // the standard CRC-32 and two headers for each image.
  async function zip(files) {
    if (!Array.isArray(files) || !files.length || files.length > 3) {
      throw new RangeError('Expected one to three PNG files');
    }
    const names = new Set();
    const table = Uint32Array.from({ length: 256 }, (_, n) => {
      for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
      return n;
    });
    const entries = [],
      directory = [];
    let offset = 0,
      directorySize = 0;
    for (const { name, blob } of files) {
      if (
        typeof name !== 'string' ||
        !/^[a-z0-9][a-z0-9 _.-]{0,120}\.png$/i.test(name) ||
        names.has(name.toLowerCase()) ||
        !(blob instanceof Blob) ||
        blob.size >= 32 * 1024 * 1024
      ) {
        throw new TypeError('Invalid PNG export');
      }
      names.add(name.toLowerCase());
      const filename = ascii(name);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let crc = 0xffffffff;
      for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ table[(crc ^ bytes[i]) & 255];
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(12, 0x21, true); // The earliest valid DOS date is 1980-01-01.
      local.setUint32(14, crc ^ 0xffffffff, true);
      local.setUint32(18, blob.size, true);
      local.setUint32(22, blob.size, true);
      local.setUint16(26, filename.length, true);
      entries.push(local, filename, blob);

      const central = new DataView(new ArrayBuffer(46));
      central.setUint32(0, 0x02014b50, true);
      central.setUint16(4, 20, true);
      new Uint8Array(central.buffer).set(new Uint8Array(local.buffer, 4), 6);
      central.setUint32(42, offset, true);
      directory.push(central, filename);
      directorySize += central.byteLength + filename.length;
      offset += local.byteLength + filename.length + blob.size;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, names.size, true);
    end.setUint16(10, names.size, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, offset, true);
    return new Blob([...entries, ...directory, end], { type: 'application/zip' });
  }

  window.RippleEncoder = { encode, zip };
})();
