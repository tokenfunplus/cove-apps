(() => {
  'use strict';

  const JPEG = 'image/jpeg';
  const PNG = 'image/png';
  const WEBP = 'image/webp';
  const MiB = 1024 * 1024;
  const exportLimit = 32 * MiB;
  const unsupported = 'Choose a still JPEG, PNG or WebP photo.';

  function toDataURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read this photo.'));
      reader.readAsDataURL(blob);
    });
  }

  // Native decoders and canvas encoders cannot be stopped mid-call. Detach
  // immediately on cancellation and release any bitmap that arrives later.
  function cancellable(task, signal) {
    if (!signal) return task;
    return new Promise((resolve, reject) => {
      const cancel = () => reject(signal.reason);
      signal.addEventListener('abort', cancel, {once: true});
      if (signal.aborted) cancel();
      task.then(value => {
        signal.removeEventListener('abort', cancel);
        if (signal.aborted) value?.close?.();
        else resolve(value);
      }, error => {
        signal.removeEventListener('abort', cancel);
        reject(error);
      });
    });
  }

  function checkDimensions(width, height) {
    if (!width || !height) throw new Error(unsupported);
    if (width * height > 64000000) throw new Error('Choose a photo up to 64 megapixels.');
  }

  // Inspect actual file signatures. File.type can be empty for drag-and-drop.
  async function identify(file, signal) {
    // Skip large metadata chunks by reading a fresh header window at their
    // end. This also catches animated PNGs with a long profile before acTL.
    async function read(start) {
      signal?.throwIfAborted();
      const part = file.slice(start, start + 65536);
      return new DataView(await cancellable(part.arrayBuffer(), signal));
    }
    let start = 0;
    let bytes = await read(start);
    const u8 = i => bytes.getUint8(i);
    const tag = i => String.fromCharCode(u8(i), u8(i + 1), u8(i + 2), u8(i + 3));
    if (bytes.byteLength < 26) throw new Error(unsupported);
    if (u8(0) === 0xff && u8(1) === 0xd8 && u8(2) === 0xff) {
      for (let i = 2; start + i + 9 <= file.size;) {
        if (i + 9 > bytes.byteLength) {
          start += i;
          bytes = await read(start);
          i = 0;
        }
        if (u8(i) !== 0xff) break;
        const marker = u8(i + 1);
        if (marker === 0xff) { i++; continue; }
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          checkDimensions(bytes.getUint16(i + 7), bytes.getUint16(i + 5));
          return JPEG;
        }
        if (marker === 0xda) break;
        i += 2 + bytes.getUint16(i + 2);
      }
      throw new Error(unsupported);
    }
    if (bytes.getUint32(0) === 0x89504e47 && tag(12) === 'IHDR') {
      checkDimensions(bytes.getUint32(16), bytes.getUint32(20));
      for (let i = 8; start + i + 8 <= file.size; i += bytes.getUint32(i) + 12) {
        if (i + 8 > bytes.byteLength) {
          start += i;
          bytes = await read(start);
          i = 0;
        }
        if (tag(i + 4) === 'acTL') throw new Error(unsupported);
        if (tag(i + 4) === 'IDAT') return PNG;
      }
      throw new Error(unsupported);
    }
    if (tag(0) === 'RIFF' && tag(8) === 'WEBP') {
      if (tag(12) === 'VP8X' && bytes.byteLength >= 30) {
        if (u8(20) & 2) throw new Error(unsupported);
        const side = i => 1 + bytes.getUint16(i, true) + u8(i + 2) * 65536;
        checkDimensions(side(24), side(27));
      } else if (tag(12) === 'VP8 ' && bytes.byteLength >= 30) {
        checkDimensions(bytes.getUint16(26, true) & 0x3fff, bytes.getUint16(28, true) & 0x3fff);
      } else if (tag(12) === 'VP8L') {
        const packed = bytes.getUint32(21, true);
        checkDimensions(1 + (packed & 0x3fff), 1 + ((packed >>> 14) & 0x3fff));
      }
      return WEBP;
    }
    throw new Error(unsupported);
  }

  // A timer that requests zero delay can sleep for a full second in a
  // hidden WebKit view. Yield to a task so animation and Cancel can run.
  function yieldToUI() {
    if (globalThis.scheduler?.yield) return scheduler.yield();
    return new Promise(resolve => {
      const {port1, port2} = new MessageChannel();
      port1.onmessage = () => {
        port1.close();
        port2.close();
        resolve();
      };
      port2.postMessage(null);
    });
  }

  // Work in strips of at most 2 MiB. Yield between strips on large surfaces
  // so the stage can keep playing and a cancellation can take effect.
  async function scan(context, signal, visit) {
    const {width, height} = context.canvas;
    const rows = Math.max(1, Math.floor(524288 / width));
    let start = performance.now();
    for (let y = 0; y < height; y += rows) {
      const strip = context.getImageData(0, y, width, Math.min(height - y, rows));
      if (visit(strip, y)) return true;
      if (performance.now() - start > 12) {
        await yieldToUI();
        signal?.throwIfAborted();
        start = performance.now();
      }
    }
    return false;
  }

  function hasTransparency({data}) {
    for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) return true;
    return false;
  }

  // Canvas quality is encoder-specific. At 0.68 some WebKit builds use a
  // much finer JPEG table than Chromium. Check one blank block per session
  // so the same Auto preset gives comparable detail on either engine.
  let jpegOffset;
  function jpegQuality(quality) {
    if (jpegOffset === undefined) {
      jpegOffset = 0;
      const sample = document.createElement('canvas');
      sample.width = sample.height = 8;
      const bytes = atob(sample.toDataURL(JPEG, 0.68).split(',')[1]);
      const table = bytes.indexOf('\xff\xdb');
      if (table >= 0 && table + 69 <= bytes.length && bytes.charCodeAt(table + 4) === 0) {
        let sum = 0;
        for (let i = 5; i < 69; i++) sum += bytes.charCodeAt(table + i);
        if (sum < 1100) jpegOffset = 0.22;
      }
    }
    return quality - jpegOffset;
  }

  // PNG ignores the canvas quality argument. Round each RGB value to a
  // multiple of four, clamped at white. Leave alpha untouched.
  const rounded = Uint8ClampedArray.from({length: 256}, (_, n) => Math.round(n / 4) * 4);
  function roundColors({data}) {
    for (let i = 0; i < data.length; i += 4) {
      data[i] = rounded[data[i]];
      data[i+1] = rounded[data[i+1]];
      data[i+2] = rounded[data[i+2]];
    }
  }

  // Group nearby RGB triples before splitting the busiest color regions.
  // The palette never contains alpha, so soft shadows keep every alpha level.
  function bin(r, g, b) {
    return ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  }

  function histogram() {
    const count = new Uint32Array(32768);
    const sums = Array.from({length: 3}, () => new Uint32Array(count.length));
    // Use color + alpha as the key only while an indexed PNG can hold it.
    const entries = new Map();
    let translucent = 0;
    function add({data}) {
      const [red, green, blue] = sums;
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i+3];
        const id = bin(data[i], data[i+1], data[i+2]);
        if (entries.size <= 256) {
          const key = id * 256 + alpha;
          if (!entries.has(key)) entries.set(key, entries.size);
        }
        if (alpha === 0) continue;
        if (alpha >= 64 && alpha < 192) translucent++;
        count[id]++;
        red[id] += data[i];
        green[id] += data[i+1];
        blue[id] += data[i+2];
      }
    }

    function palette(limit) {
      const used = [];
      for (let i = 0; i < count.length; i++) if (count[i]) used.push(i);
      if (used.length <= limit) {
        for (const channel of sums) {
          for (const i of used) channel[i] = Math.round(channel[i] / count[i]);
        }
        return sums;
      }

      // Split at the channel mean with greatest weighted squared error.
      // Temper the frequency so small details still get their own colors.
      const weight = Float32Array.from(count, n => Math.pow(n, 0.7));
      function box(ids) {
        let score = 0, axis = 0;
        const color = [];
        for (let c = 0; c < 3; c++) {
          let total = 0, sum = 0, squared = 0;
          for (const i of ids) {
            const value = sums[c][i] / count[i];
            total += weight[i];
            sum += weight[i] * value;
            squared += weight[i] * value * value;
          }
          color.push(sum / total);
          const error = squared - sum * sum / total;
          if (error > score) { score = error; axis = c; }
        }
        return {ids, score: ids.length > 1 ? score : 0, axis, color};
      }
      const boxes = [box(used)];
      while (boxes.length < limit) {
        let index = 0;
        for (let i = 1; i < boxes.length; i++) if (boxes[i].score > boxes[index].score) index = i;
        const {ids, score, axis, color} = boxes[index];
        if (score <= 0) break;
        const left = [], right = [];
        for (const i of ids) (sums[axis][i] / count[i] < color[axis] ? left : right).push(i);
        boxes[index] = box(left);
        boxes.push(box(right));
      }
      for (const {ids, color} of boxes) {
        for (const i of ids) {
          for (let c = 0; c < 3; c++) sums[c][i] = Math.round(color[c]);
        }
      }
      return sums;
    }
    return {add, palette, entries, count, get translucent() { return translucent; }};
  }

  const crc = Uint32Array.from({length: 256}, (_, n) => {
    for (let i = 0; i < 8; i++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
    return n;
  });

  function pngChunk(type, bytes = new Uint8Array()) {
    const chunk = new Uint8Array(bytes.length + 12);
    const view = new DataView(chunk.buffer);
    view.setUint32(0, bytes.length);
    for (let i = 0; i < 4; i++) chunk[i+4] = type.charCodeAt(i);
    chunk.set(bytes, 8);
    let sum = 0xffffffff;
    for (let i = 4; i < chunk.length - 4; i++) sum = crc[(sum ^ chunk[i]) & 255] ^ (sum >>> 8);
    view.setUint32(chunk.length - 4, ~sum);
    return chunk;
  }

  // Indexed PNG only works when every distinct color/alpha pair fits.
  // Otherwise store RGBA. Unfiltered rows keep long runs of colors intact.
  async function compactPNG(context, signal, progress) {
    const {width, height} = context.canvas;
    const colors = histogram();
    await scan(context, signal, (strip, y) => {
      colors.add(strip);
      progress(0.25 * (y + strip.height) / height);
    });
    // Retain finer RGB precision on artwork with large translucent layers.
    if (colors.translucent > width * height * 0.05) return null;
    const {entries, count} = colors;
    const indexed = entries.size <= 256;
    const [red, green, blue] = colors.palette(320);
    const header = new DataView(new ArrayBuffer(13));
    header.setUint32(0, width);
    header.setUint32(4, height);
    header.setUint8(8, 8);
    header.setUint8(9, indexed ? 3 : 6);
    const parts = [Uint8Array.of(137,80,78,71,13,10,26,10), pngChunk('IHDR', new Uint8Array(header.buffer))];
    if (indexed) {
      const rgb = new Uint8Array(entries.size * 3), alpha = new Uint8Array(entries.size);
      for (const [key, index] of entries) {
        const id = key >>> 8;
        rgb.set([red[id], green[id], blue[id]], index * 3);
        alpha[index] = key & 255;
      }
      parts.push(pngChunk('PLTE', rgb), pngChunk('tRNS', alpha));
    }

    // Feed one strip at a time to the native zlib encoder. Bound working
    // memory even if the full uncompressed bitmap would be 64 MiB.
    const rows = Math.max(1, Math.floor(131072 / width));
    let data, i = 0, y = 0, start = performance.now();
    const stream = new ReadableStream({
      async pull(controller) {
        if (performance.now() - start > 12) {
          await yieldToUI();
          start = performance.now();
        }
        signal?.throwIfAborted();
        const n = Math.min(rows, height - y);
        // Read at most 2 MiB once for four 512 KiB encoder steps. Retain
        // a cancellation point between steps even on full-size photos.
        if (!data || i === data.length) {
          data = context.getImageData(0, y, width, Math.min(rows * 4, height - y)).data;
          i = 0;
        }
        const strip = new Uint8ClampedArray(n * (1 + width * (indexed ? 1 : 4)));
        let p = 0;
        for (let row = 0; row < n; row++) {
          p++; // PNG filter type 0
          for (let x = 0; x < width; x++, i += 4) {
            const id = bin(data[i], data[i+1], data[i+2]);
            const alpha = data[i+3];
            if (indexed) {
              strip[p++] = entries.get(id * 256 + alpha);
            } else {
              const r = red[id], g = green[id], b = blue[id];
              // Do not sacrifice a rare accent or fine lettering for the palette.
              const dr = data[i] - r, dg = data[i+1] - g, db = data[i+2] - b;
              if (Math.max(Math.abs(dr), Math.abs(dg), Math.abs(db)) > 16) {
                strip[p++] = data[i];
                strip[p++] = data[i+1];
                strip[p++] = data[i+2];
              } else if (count[id] > width * height / 500) {
                // Preserve small brightness changes in large smooth gradients.
                const shift = 2 * Math.round((dr + 2 * dg + db) / 8);
                strip[p++] = r + shift;
                strip[p++] = g + shift;
                strip[p++] = b + shift;
              } else {
                strip[p++] = r;
                strip[p++] = g;
                strip[p++] = b;
              }
              strip[p++] = alpha;
            }
          }
        }
        controller.enqueue(strip);
        y += n;
        progress(0.25 + 0.65 * y / height);
        if (y === height) controller.close();
      }
    });
    const reader = stream.pipeThrough(new CompressionStream('deflate'), {signal}).getReader();
    try {
      for (;;) {
        const {value, done} = await reader.read();
        if (done) break;
        parts.push(pngChunk('IDAT', value));
      }
    } finally {
      reader.releaseLock();
    }
    signal?.throwIfAborted();
    parts.push(pngChunk('IEND'));
    return new Blob(parts, {type: PNG});
  }

  async function compress(file, {targetBytes = null, signal, onProgress} = {}) {
    function progress(value) {
      signal?.throwIfAborted();
      onProgress?.(value);
      signal?.throwIfAborted();
    }
    progress(0);
    if (!file?.size) throw new Error(unsupported);
    if (file.size > 96 * MiB) throw new Error('Choose a photo up to 96 MiB.');
    if (targetBytes !== null && (!Number.isSafeInteger(targetBytes) || targetBytes < 1)) {
      throw new RangeError('The size target must be a positive number of bytes.');
    }
    const limit = Math.min(targetBytes ?? exportLimit, exportLimit);
    const type = await identify(file, signal);
    const original = file.type === type ? file : file.slice(0, file.size, type);
    progress(0.05);

    // The browser applies EXIF rotation and mirroring before drawing. No blob
    // URL, network request or second manual rotation is needed in the sandbox.
    const image = await cancellable(createImageBitmap(original).catch(() => {
      throw new Error('Could not decode this photo. Try a different file.');
    }), signal);
    const {width: originalWidth, height: originalHeight} = image;
    const canvas = document.createElement('canvas');
    function result(blob) {
      const unchanged = blob === original;
      progress(1);
      return {
        blob, originalWidth, originalHeight, unchanged, inputMimeType: type, mimeType: blob.type,
        width: unchanged ? originalWidth : canvas.width,
        height: unchanged ? originalHeight : canvas.height,
        metTarget: blob.size <= limit
      };
    }

    try {
      progress(0.15);
      checkDimensions(originalWidth, originalHeight);
      // Reviewed exports accept JPEG and PNG. WebP needs a conversion even if
      // the original fits the budget, and its converted size can increase.
      const canKeep = type !== WEBP;
      if (canKeep && targetBytes !== null && file.size <= limit) return result(original);
      const largeAuto = targetBytes === null && file.size >= MiB / 2;

      const edge = Math.max(originalWidth, originalHeight);
      let scale = Math.min(1, 8192 / edge, Math.sqrt(16777216 / (originalWidth * originalHeight)));
      const context = canvas.getContext('2d', {willReadFrequently: type !== JPEG});
      if (!context) throw new Error('Cannot create a workspace for this photo.');
      function draw() {
        signal?.throwIfAborted();
        canvas.width = Math.max(1, Math.floor(originalWidth * scale));
        canvas.height = Math.max(1, Math.floor(originalHeight * scale));
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
      }
      draw();
      const format = type !== JPEG && await scan(context, signal, hasTransparency) ? PNG : JPEG;
      progress(0.25);
      let usePalette = format === PNG && typeof CompressionStream === 'function';
      let attempts = 0;
      async function encode(quality) {
        const start = 0.95 - 0.7 / (attempts + 1);
        const end = 0.95 - 0.7 / (++attempts + 1);
        const report = fraction => progress(start + fraction * (end - start));
        let blob;
        if (usePalette) {
          blob = await compactPNG(context, signal, report);
          if (!blob) usePalette = false;
        }
        if (!blob) {
          if (largeAuto && format === PNG && type === PNG) {
            await scan(context, signal, (strip, y) => {
              roundColors(strip);
              context.putImageData(strip, 0, y);
              report(0.25 + 0.55 * (y + strip.height) / canvas.height);
            });
          }
          const setting = format === JPEG ? jpegQuality(quality) : undefined;
          const task = new Promise(resolve => canvas.toBlob(resolve, format, setting));
          blob = await cancellable(task, signal);
        }
        if (!blob?.size || blob.type !== format) throw new Error('Could not encode this photo.');
        progress(end);
        return blob;
      }

      // Keep detail at the current resolution first. Never accumulate JPEG
      // losses by using one attempt as input for the next.
      // Small photos and sharp-edged PNGs benefit from a gentler JPEG setting.
      const autoQuality = originalWidth * originalHeight <= 1000000 ? 0.76 : type === JPEG ? 0.68 : 0.71;
      const ceiling = targetBytes === null ? autoQuality : 0.92;
      const minScale = Math.min(1, 96 / edge);
      let candidate;
      for (let pass = 0; pass < 6; pass++) {
        candidate = await encode(ceiling);
        if (candidate.size <= limit) break;
        if (format === JPEG) {
          let low = 0.58, high = ceiling;
          candidate = await encode(low);
          if (candidate.size <= limit) {
            while (high - low > 0.019 && candidate.size < limit * 0.98) {
              const mid = (low + high) / 2;
              const attempt = await encode(mid);
              if (attempt.size <= limit) {
                candidate = attempt;
                low = mid;
              } else high = mid;
            }
            break;
          }
        }
        if (scale <= minScale || pass === 5) break;
        scale = Math.max(minScale, scale * Math.sqrt(limit / candidate.size) * 0.94);
        draw();
      }

      // Already compressed JPEGs can grow on re-encoding. Try once more at
      // full resolution before considering a modest resize on large photos.
      if (largeAuto && type === JPEG && original.size <= limit && candidate.size > original.size * 0.85) {
        const smaller = await encode(0.65);
        if (smaller.size < candidate.size) candidate = smaller;
        if (candidate.size > original.size * 0.85 && Math.min(canvas.width, canvas.height) >= 1024) {
          scale *= Math.max(0.8, Math.sqrt(0.74 * original.size / candidate.size));
          draw();
          const resized = await encode(0.70);
          // A marginal improvement is not worth losing pixels.
          return result(resized.size <= original.size * 0.85 ? resized : original);
        }
      }
      return result(canKeep && candidate.size >= original.size ? original : candidate);
    } finally {
      image.close();
      canvas.width = canvas.height = 0;
    }
  }

  window.PigeonCompressor = Object.freeze({compress, toDataURL});
})();
