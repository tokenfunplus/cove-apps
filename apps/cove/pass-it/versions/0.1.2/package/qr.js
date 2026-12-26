(() => {
  "use strict";

  const byteLimit = 2000;
  const resultLimit = 8;
  const sampleSide = 1280;
  const encoder = new PassEncoder.Encoder({ level: "M" });
  const scriptURL = globalThis.document?.currentScript?.src;
  let decoderReady;

  function fail(code) {
    throw Object.assign(new Error(code), { code });
  }

  function encode(text) {
    if (typeof text !== "string" || /[\uD800-\uDFFF]/u.test(text)) fail("INVALID_TEXT");
    if (!text.trim()) fail("EMPTY");
    if (text.length > byteLimit || new TextEncoder().encode(text).length > byteLimit) fail("TOO_LONG");
    const charset = /[^\x00-\x7F]/.test(text) ? PassEncoder.Charset.UTF_8 : PassEncoder.Charset.ISO_8859_1;
    return encoder.encode(new PassEncoder.Byte(text, charset));
  }

  function draw(matrix, canvas, px) {
    if (!Number.isInteger(px) || px < 1) throw new RangeError("Expected a positive integer module size");
    const size = matrix.size;
    canvas.width = canvas.height = (size + 8) * px;
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (matrix.get(x, y)) ctx.fillRect((x + 4) * px, (y + 4) * px, px, px);
      }
    }
    return canvas;
  }

  // Check container headers before allocating decoded pixels. Keep all inputs
  // local, including the fallback for browsers without createImageBitmap.
  function dimensions(width, height) {
    if (!width || !height) fail("IMAGE_INVALID");
    if (width * height > 20_000_000) fail("IMAGE_SIZE");
  }

  function imageType(buffer) {
    const bytes = new Uint8Array(buffer);
    const data = new DataView(buffer);
    const tag = i => String.fromCharCode(bytes[i], bytes[i + 1], bytes[i + 2], bytes[i + 3]);
    if (bytes.length < 12) fail("IMAGE_FORMAT");
    if (data.getUint32(0) === 0x89504e47 && data.getUint32(4) === 0x0d0a1a0a) {
      if (bytes.length < 33 || tag(12) !== "IHDR" || data.getUint32(8) !== 13) fail("IMAGE_INVALID");
      dimensions(data.getUint32(16), data.getUint32(20));
      for (let p = 33; p + 12 <= bytes.length; p += 12 + data.getUint32(p)) {
        if (tag(p + 4) === "acTL") fail("IMAGE_FORMAT");
        if (tag(p + 4) === "IDAT") return "image/png";
      }
      fail("IMAGE_INVALID");
    }
    if (data.getUint16(0) === 0xffd8) {
      let p = 2;
      while (p + 9 < bytes.length && bytes[p] === 0xff) {
        while (bytes[p] === 0xff) p++;
        if (p + 8 >= bytes.length) break;
        const marker = bytes[p++];
        if (marker === 0xda || marker === 0xd9) break;
        const length = data.getUint16(p);
        if (length < 2 || p + length > bytes.length) break;
        if ([0xc0, 0xc1, 0xc2].includes(marker) && length >= 8) {
          dimensions(data.getUint16(p + 5), data.getUint16(p + 3));
          return "image/jpeg";
        }
        p += length;
      }
      fail("IMAGE_INVALID");
    }
    if (tag(0) === "RIFF" && tag(8) === "WEBP") {
      const uint24 = i => data.getUint16(i, true) + (bytes[i + 2] << 16);
      for (let p = 12; p + 8 <= bytes.length;) {
        const chunk = tag(p);
        const size = data.getUint32(p + 4, true);
        const start = p + 8;
        if (start + size > bytes.length) break;
        if (chunk === "ANIM" || chunk === "ANMF") fail("IMAGE_FORMAT");
        if (chunk === "VP8X" && size >= 10) {
          if (bytes[start] & 2) fail("IMAGE_FORMAT");
          dimensions(uint24(start + 4) + 1, uint24(start + 7) + 1);
        }
        if (chunk === "VP8 " && size >= 10) {
          dimensions(data.getUint16(start + 6, true) & 16383, data.getUint16(start + 8, true) & 16383);
          return "image/webp";
        }
        if (chunk === "VP8L" && size >= 5 && bytes[start] === 0x2f) {
          const packed = data.getUint32(start + 1, true);
          dimensions((packed & 16383) + 1, ((packed >>> 14) & 16383) + 1);
          return "image/webp";
        }
        p = start + size + (size & 1);
      }
      fail("IMAGE_INVALID");
    }
    fail("IMAGE_FORMAT");
  }

  async function rasterize(blob) {
    if (typeof createImageBitmap === "function") return createImageBitmap(blob, { imageOrientation: "from-image" });
    const img = new Image();
    img.src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
    await img.decode();
    return img;
  }

  async function loadImage(file) {
    if (!file?.size || typeof file.arrayBuffer !== "function") fail("IMAGE_FORMAT");
    if (file.size > 12 * 1024 * 1024) fail("IMAGE_SIZE");
    let source;
    function close() {
      if (source?.close) source.close();
      else source?.removeAttribute("src");
      source = null;
    }
    try {
      const type = imageType(await file.arrayBuffer());
      if (file.type && file.type !== "application/octet-stream" && file.type !== type) fail("IMAGE_FORMAT");
      source = await rasterize(file.type === type ? file : file.slice(0, file.size, type));
      const { width, height } = source;
      dimensions(width, height);
      return { width, height, get source() { return source; }, close };
    } catch (error) {
      close();
      if (typeof error?.code === "string") throw error;
      fail("IMAGE_INVALID");
    }
  }

  async function decoder() {
    if (globalThis.PassDecoder) return globalThis.PassDecoder;
    if (!decoderReady) {
      decoderReady = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = new URL("vendor/decode.js", scriptURL || document.baseURI).href;
        script.onload = () => resolve(globalThis.PassDecoder);
        script.onerror = reject;
        document.head.append(script);
      });
    }
    try {
      const api = await decoderReady;
      if (!api) fail("DECODER");
      return api;
    } catch {
      decoderReady = undefined;
      fail("DECODER");
    }
  }

  const clamp = n => Math.max(0, Math.min(1, n));

  // Keep the overview for large codes spanning multiple tiles. For long
  // screenshots, also scan overlapping windows in the original raster.
  function* areas(image, region) {
    const { x, y, width: w, height: h } = region ?? { x: 0, y: 0, width: 1, height: 1 };
    if (![x, y, w, h].every(Number.isFinite)) fail("INVALID_REGION");
    const left = clamp(x) * image.width;
    const top = clamp(y) * image.height;
    const width = clamp(x + w) * image.width - left;
    const height = clamp(y + h) * image.height - top;
    if (width <= 0 || height <= 0) fail("INVALID_REGION");
    yield { left, top, width, height };
    const longest = Math.max(width, height);
    const shortest = Math.min(width, height);
    if (longest <= 2048 || shortest < 21) return;

    // Cover a phone screenshot in a single column. Limit both the longest
    // axis and the area to bound the scan to 16 extra windows, even at 20 MP.
    const side = Math.ceil(Math.max(sampleSide, Math.min(shortest, 1600), longest / 6, Math.sqrt(width * height / 7)));
    function offsets(length) {
      if (length <= side) return [0];
      const span = length - side;
      const steps = Math.ceil(span / (side * .75));
      return Array.from({ length: steps + 1 }, (_, i) => i === steps ? span : Math.round(span * i / steps));
    }
    const columns = offsets(width);
    for (const dy of offsets(height)) {
      for (const dx of columns) {
        yield { left: left + dx, top: top + dy, width: Math.min(side, width), height: Math.min(side, height) };
      }
    }
  }

  // The source and every returned point use the same EXIF-corrected frame.
  function sample(image, { left, top, width, height }) {
    const maxSide = Math.max(width, height);
    const scale = maxSide < 240 ? 2 : Math.min(1, sampleSide / maxSide);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    try {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = scale < 1;
      ctx.drawImage(image.source, left, top, width, height, 0, 0, canvas.width, canvas.height);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      function project(point) {
        return {
          x: clamp((left + width * point.x / pixels.width) / image.width),
          y: clamp((top + height * point.y / pixels.height) / image.height),
        };
      }
      return { pixels, project };
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  function decodeBytes(bytes, charset) {
    const options = { fatal: true, ignoreBOM: true };
    try {
      // Many cameras and web encoders use UTF-8 without an ECI designation.
      if (charset.label === "iso-8859-1") {
        try { return new TextDecoder("utf-8", options).decode(bytes); }
        catch { return String.fromCharCode(...bytes); }
      }
      return new TextDecoder(charset.label, options).decode(bytes);
    } catch {
      fail("UNSUPPORTED_DATA");
    }
  }

  function location(points) {
    const xs = points.map(point => point.x);
    const ys = points.map(point => point.y);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const width = Math.max(...xs) - left;
    const height = Math.max(...ys) - top;
    return { cx: left + width / 2, cy: top + height / 2, width, height };
  }

  function overlap(a, b) {
    return Math.abs(a.cx - b.cx) < Math.min(a.width, b.width) / 2 &&
      Math.abs(a.cy - b.cy) < Math.min(a.height, b.height) / 2;
  }

  function addHit(hits, { text, points }) {
    const box = location(points);
    if (box.width > 0 && box.height > 0 && !hits.some(hit => hit.text === text && overlap(hit.box, box))) {
      hits.push({ text, points, box });
    }
  }

  // Prioritize a fresh crop while retaining codes outside it. The same
  // payload may legitimately occur at different locations on one poster.
  function merge(found, previous) {
    const hits = [];
    for (const hit of [...found, ...previous]) {
      addHit(hits, hit);
      if (hits.length === resultLimit) break;
    }
    return readingOrder(hits);
  }

  function readingOrder(hits) {
    const ordered = [];
    hits.sort((a, b) => a.box.cy - b.box.cy);
    while (hits.length) {
      const first = hits.shift();
      const row = [first];
      for (let i = hits.length - 1; i >= 0; i--) {
        const other = hits[i].box;
        if (other.cy - first.box.cy <= Math.min(other.height, first.box.height) / 2) {
          row.push(hits.splice(i, 1)[0]);
        }
      }
      ordered.push(...row.sort((a, b) => a.box.cx - b.box.cx));
    }
    return ordered.map(({ text, points }) => ({ text, points }));
  }

  async function decode(image, { region, cancelled } = {}) {
    function check() {
      if (cancelled?.()) fail("CANCELLED");
    }
    async function yieldTask() {
      await new Promise(resolve => setTimeout(resolve, 0));
      check();
    }
    check();
    const api = await decoder();
    check();
    const hits = [];
    const reader = new api.Decoder({ decode: decodeBytes });
    let unsupported = false;
    async function scanArea(area) {
      const { pixels, project } = sample(image, area);
      if (Math.min(pixels.width, pixels.height) < 21) return;
      const luminance = api.grayscale(pixels);
      for (const negative of [false, true]) {
        await yieldTask();
        if (negative) {
          for (let i = 0; i < luminance.length; i++) luminance[i] = 255 - luminance[i];
        }
        const matrix = api.binarize(luminance, pixels.width, pixels.height);
        const scan = new api.Detector().detect(matrix);
        let success = false;
        for (let attempt = 0; attempt < 64; attempt++) {
          check();
          const { value: symbol, done } = scan.next(success);
          if (done) break;
          success = false;
          let result;
          try {
            result = reader.decode(symbol.matrix);
            success = true;
          } catch (error) {
            // A plausible finder pattern is not necessarily a usable code.
            if (error.code === "UNSUPPORTED_DATA") unsupported = true;
          }
          if (result) {
            const text = result.content;
            if (result.structured || !text || /[\x00-\x08\x0b\x0c\x0e-\x1c\x1e\x1f\x7f-\x9f]/.test(text)) {
              unsupported = true;
            } else {
              const n = symbol.size;
              const points = [[0, 0], [n, 0], [n, n], [0, n]].map(([x, y]) => project(symbol.mapping(x, y)));
              addHit(hits, { text, points });
              if (hits.length === resultLimit) return;
            }
          }
          if (success || attempt % 4 === 3) await yieldTask();
        }
      }
    }
    for (const area of areas(image, region)) {
      await scanArea(area);
      check();
      if (hits.length === resultLimit) break;
    }
    if (unsupported && !hits.length) fail("UNSUPPORTED_DATA");
    return readingOrder(hits);
  }

  globalThis.PassQR = Object.freeze({ encode, draw, loadImage, decode, merge, byteLimit });
})();
