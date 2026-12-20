"use strict";
const Artwork = (() => {
  const headers = new Map([
    ["Image preview/1 (WebP)", "data:image/webp;base64,"],
    ["Image preview/1 (PNG)", "data:image/png;base64,"],
  ]);
  const defaultCrop = { x: 50, y: 50, zoom: 100 };
  function crop(raw = {}) {
    const bound = (value, min, max, fallback) =>
      Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
    return {
      x: bound(raw?.x, 0, 100, 50),
      y: bound(raw?.y, 0, 100, 50),
      zoom: bound(raw?.zoom, 100, 250, 100),
    };
  }
  function drawCrop(ctx, image, framing, x, y, w, h) {
    const iw = image.naturalWidth,
      ih = image.naturalHeight;
    const scale = (Math.max(w / iw, h / ih) * framing.zoom) / 100;
    const sw = w / scale,
      sh = h / scale;
    ctx.drawImage(
      image,
      ((iw - sw) * framing.x) / 100,
      ((ih - sh) * framing.y) / 100,
      sw,
      sh,
      x,
      y,
      w,
      h,
    );
  }
  async function decode(url) {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  }
  function dimensions(url, maxLength = 112000) {
    if (
      typeof url !== "string" ||
      url.length > maxLength ||
      !/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(url)
    )
      return false;
    // Files may be imported from another editor. Bound decoded dimensions too.
    const start = url.indexOf(",") + 1;
    let head;
    try {
      head = atob(url.slice(start, start + 44));
    } catch {
      return false;
    }
    if (url.startsWith("data:image/png;")) {
      if (
        head.slice(0, 8) !== "\x89PNG\r\n\x1a\n" ||
        head.slice(12, 16) !== "IHDR" ||
        head.length < 24
      )
        return false;
      const dim = (i) =>
        head.charCodeAt(i) * 0x1000000 +
        (head.charCodeAt(i + 1) << 16) +
        (head.charCodeAt(i + 2) << 8) +
        head.charCodeAt(i + 3);
      const w = dim(16),
        h = dim(20);
      return w > 0 && h > 0 ? { w, h } : null;
    }
    if (
      head.length < 30 ||
      head.slice(0, 4) !== "RIFF" ||
      head.slice(8, 12) !== "WEBP"
    )
      return false;
    const byte = (i) => head.charCodeAt(i);
    let w, h;
    switch (head.slice(12, 16)) {
      case "VP8 ":
        w = (byte(26) | (byte(27) << 8)) & 0x3fff;
        h = (byte(28) | (byte(29) << 8)) & 0x3fff;
        break;
      case "VP8L":
        w = 1 + (byte(21) | ((byte(22) & 63) << 8));
        h = 1 + ((byte(22) >> 6) | (byte(23) << 2) | ((byte(24) & 15) << 10));
        break;
      case "VP8X":
        w = 1 + (byte(24) | (byte(25) << 8) | (byte(26) << 16));
        h = 1 + (byte(27) | (byte(28) << 8) | (byte(29) << 16));
        break;
      default:
        return false;
    }
    return w > 0 && h > 0 ? { w, h } : null;
  }
  function isSource(url) {
    const size = dimensions(url);
    return Boolean(size && Math.max(size.w, size.h) <= 1024);
  }
  function isPreview(url) {
    if (typeof url !== "string" || url.length > 3100) return false;
    const size = dimensions(url);
    return Boolean(size && size.w <= 192 && size.w * 3 === size.h * 4);
  }
  function isSavedPrint(url) {
    const size = dimensions(url, 4 * Math.ceil((160 * 1024) / 3) + 23);
    return Boolean(size && Math.max(size.w, size.h) <= 2560);
  }
  function isCardPreview(url) {
    if (typeof url !== "string" || url.length > 65559) return false;
    const size = dimensions(url);
    return Boolean(size && size.w <= 768 && size.w * 3 === size.h * 4);
  }
  // Start with the reviewed crop's real pixel count. Preserve detail before
  // reducing dimensions to meet the card's share of the review budget.
  function cardPreview(image, framing, maxURLBytes, maxSide) {
    const cropWidth =
      (Math.min(image.naturalWidth, (image.naturalHeight * 4) / 3) * 100) /
      framing.zoom;
    let width = Math.floor(Math.min(cropWidth, maxSide, 768) / 4) * 4;
    while (width >= 4) {
      const c = canvas(width, (width * 3) / 4);
      const ctx = c.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      drawCrop(ctx, image, framing, 0, 0, c.width, c.height);
      for (const quality of [0.93, 0.86, 0.77]) {
        const url = c.toDataURL("image/webp", quality);
        if (url.length <= maxURLBytes && isCardPreview(url)) return url;
        if (url.startsWith("data:image/png;")) break;
      }
      width = Math.floor((width * 0.8) / 4) * 4;
    }
    return null;
  }
  function swatchCandidates(data) {
    const bins = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 160) continue;
      const key =
        (data[i] >> 5) * 64 + (data[i + 1] >> 5) * 8 + (data[i + 2] >> 5);
      const bin = bins.get(key) || [0, 0, 0, 0];
      bin[0]++;
      for (let c = 0; c < 3; c++) bin[c + 1] += data[i + c];
      bins.set(key, bin);
    }
    const toHex = (rgb) =>
      "#" +
      rgb
        .map((v) => Math.round(v).toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
    const candidates = [...bins.values()]
      .sort((a, b) => b[0] - a[0])
      .slice(0, 42)
      .map((bin) => bin.slice(1).map((v) => v / bin[0]));
    const selected = [];
    for (const rgb of candidates) {
      if (
        selected.every(
          (other) => Math.hypot(...rgb.map((n, i) => n - other[i])) > 43,
        )
      )
        selected.push(rgb);
      if (selected.length === 4) break;
    }
    return selected
      .map(toHex)
      .sort((a, b) => Ink.contrast(a, "#000000") - Ink.contrast(b, "#000000"));
  }
  function mix(hex, target, amount) {
    const components = [1, 3, 5].map((i) => {
      const value = parseInt(hex.slice(i, i + 2), 16);
      return Math.round(value + (target - value) * amount)
        .toString(16)
        .padStart(2, "0");
    });
    return "#" + components.join("").toUpperCase();
  }
  function legible(color, ground) {
    if (Ink.contrast(color, ground) >= 4.5) return color;
    const target =
      Ink.contrast(ground, "#FFFFFF") > Ink.contrast(ground, "#000000")
        ? 255
        : 0;
    for (let step = 1; step < 20; step++) {
      const next = mix(color, target, step / 20);
      if (Ink.contrast(next, ground) >= 4.5) return next;
    }
    return target ? "#FFFFFF" : "#000000";
  }
  function paletteFromCrop(image, framing, project) {
    const c = canvas(120, 90);
    const ctx = c.getContext("2d", { willReadFrequently: true });
    drawCrop(ctx, image, framing, 0, 0, c.width, c.height);
    const swatches = swatchCandidates(
      ctx.getImageData(0, 0, c.width, c.height).data,
    );
    if (!swatches.length)
      throw Error(InkLocale.text(project.language, "noPixels"));
    const darkest = swatches[0],
      lightest = swatches[swatches.length - 1];
    const chroma = (hex) => {
      const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      return Math.max(...rgb) - Math.min(...rgb);
    };
    const accents = swatches.length > 2 ? swatches.slice(1, -1) : swatches;
    const accent = accents.reduce((best, ink) =>
      chroma(ink) > chroma(best) ? ink : best,
    );
    const colors = [
      mix(darkest, 0, 0.16),
      accent,
      lightest,
      mix(lightest, 255, 0.5),
    ];
    project.locks.forEach((locked, i) => {
      if (locked) colors[i] = project.proofs.B[i];
    });
    if (project.locks[2] && !project.locks[0])
      colors[0] = legible(colors[0], colors[2]);
    if (!project.locks[2]) colors[2] = legible(colors[2], colors[0]);
    if (!project.locks[3]) colors[3] = legible(colors[3], colors[0]);
    return colors;
  }
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  async function prepare(image) {
    const w = image.naturalWidth || image.width,
      h = image.naturalHeight || image.height;
    let longest = Math.min(1024, Math.max(w, h));
    while (longest >= 1) {
      const scale = longest / Math.max(w, h);
      const c = canvas(
        Math.max(1, Math.round(w * scale)),
        Math.max(1, Math.round(h * scale)),
      );
      c.getContext("2d").drawImage(image, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/webp", 0.84);
      if (isSource(url)) return { url, image: await decode(url) };
      if (!url.startsWith("data:image/")) break;
      longest = Math.floor(longest * 0.78);
    }
    throw Error("image");
  }
  function proof(image, framing) {
    // A reviewed record is plain text. Bound each portable preview so the full
    // list of 17 records fits the host's 64 KiB action-result limit.
    for (const width of [192, 160, 132, 108, 84, 64, 48, 32, 16]) {
      const c = canvas(width, (width * 3) / 4),
        ctx = c.getContext("2d");
      drawCrop(ctx, image, framing, 0, 0, c.width, c.height);
      if (
        width === 192 &&
        !ctx
          .getImageData(0, 0, c.width, c.height)
          .data.some((v, i) => i % 4 === 3 && v > 16)
      )
        return null;
      for (const quality of [0.79, 0.55, 0.35]) {
        const url = c.toDataURL("image/webp", quality);
        if (isPreview(url)) return url;
        if (url.startsWith("data:image/png;")) break;
      }
    }
    return null;
  }
  function encodePreview(url) {
    for (const [heading, prefix] of headers) {
      if (url.startsWith(prefix))
        return (
          heading +
          "\n" +
          url
            .slice(prefix.length)
            .match(/.{1,72}/g)
            .join("\n")
        );
    }
    throw Error("Invalid preview");
  }
  function readPreview(lines) {
    const prefix = headers.get(lines[0]);
    if (!prefix || lines.length > 130) return null;
    const url = prefix + lines.slice(1).join("");
    return url.length <= 9200 && isCardPreview(url) ? url : null;
  }
  let cached;
  function thumbnail(url, refresh) {
    if (cached?.url === url) return cached.image;
    const entry = { url, image: null };
    cached = entry;
    decode(url)
      .then((image) => {
        if (cached !== entry) return;
        entry.image = image;
        refresh?.();
      })
      .catch(() => {});
    return null;
  }
  return {
    defaultCrop,
    swatchCandidates,
    paletteFromCrop,
    crop,
    drawCrop,
    decode,
    isSource,
    isSavedPrint,
    isPreview,
    isCardPreview,
    cardPreview,
    prepare,
    proof,
    thumbnail,
    encodePreview,
    readPreview,
  };
})();
