// The editor always derives a fresh proof from a clean exposure.
window.SaltPhoto = (() => {
  const { catalog, rolls } = window.SaltCatalog;
  const papers = ["#fffbed", "#f2c7c8", "#cbe0e0", "#242422"];
  const ratios = [0, 1, 1.5, 4 / 3, 6 / 7, 2.35];
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  function scale(input, side) {
    const k = Math.min(1, side / Math.max(input.width, input.height));
    const c = canvas(input.width * k, input.height * k);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(input, 0, 0, c.width, c.height);
    return c;
  }
  function drawTo(out, src) {
    out.width = src.width;
    out.height = src.height;
    out.getContext("2d").drawImage(src, 0, 0);
  }
  const jpeg = (src, maxBytes) => {
    for (const q of [0.95, 0.89, 0.8, 0.69, 0.53, 0.35]) {
      const url = src.toDataURL("image/jpeg", q);
      if (
        url.startsWith("data:image/jpeg;base64,") &&
        url.length <= (maxBytes * 4) / 3 + 23
      )
        return url;
    }
    throw Error("Image exceeds the size limit");
  };
  async function decode(url) {
    const img = new Image();
    if (!url.startsWith("data:")) img.crossOrigin = "anonymous";
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || img.naturalWidth * img.naturalHeight > 50000000)
      throw Error("Unsupported image dimensions");
    return img;
  }
  function readFile(file) {
    return new Promise((resolve, reject) => {
      if (
        file.size > 24 * 1024 * 1024 ||
        !/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)
      ) {
        reject(Error("Unsupported image"));
        return;
      }
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(Error("Unreadable file"));
      r.readAsDataURL(file);
    });
  }
  async function samples() {
    const img = await decode("samples.webp");
    return [0, 1, 2, 3].map((i) => {
      const w = img.width / 2,
        h = img.height / 2,
        c = canvas(w - 6, h - 6);
      c.getContext("2d").drawImage(
        img,
        (i % 2) * w + 3,
        Math.floor(i / 2) * h + 3,
        w - 6,
        h - 6,
        0,
        0,
        c.width,
        c.height,
      );
      return exposure(c, jpeg(c, 1048576), i);
    });
  }

  function exposure(source, dataUrl, sample = -1) {
    const preview = scale(source, 760);
    return {
      dataUrl,
      fullUrl: dataUrl,
      width: source.width,
      height: source.height,
      sample,
      preview,
      thumb: jpeg(scale(source, 144), 22000),
      quality: inspect(source),
      id: crypto.randomUUID(),
      time: Date.now(),
    };
  }
  async function load(url, imported = false) {
    const image = await decode(url);
    const src = scale(image, 1600);
    const retained =
      !imported &&
      url.startsWith("data:image/jpeg;base64,") &&
      url.length <= (24 * 1024 * 1024 * 4) / 3 + 23;
    const fallback =
      retained &&
      url.length <= 1398127 &&
      image.width <= 1600 &&
      image.height <= 1600;
    const result = exposure(src, fallback ? url : jpeg(src, 1048576));
    result.sourceWidth = image.width;
    result.sourceHeight = image.height;
    if (retained) {
      result.fullUrl = url;
      result.width = image.width;
      result.height = image.height;
      return result;
    }
    // Re-encode imports without EXIF/location data. Some mobile browsers cap
    // canvas area far below the decoder's limit. Keep the usable negative.
    const edge = Math.max(image.width, image.height);
    for (const side of [edge, 4096, 3072, 2048]) {
      if (side <= 1600 || side > edge) continue;
      let clean;
      try {
        clean = scale(image, side);
        result.fullUrl = jpeg(clean, 24 * 1024 * 1024);
        result.width = clean.width;
        result.height = clean.height;
        break;
      } catch {
        // Fall through to a smaller surface on devices with limited memory.
      } finally {
        if (clean) clean.width = clean.height = 0;
      }
    }
    result.limited = result.width < image.width || result.height < image.height;
    return result;
  }

  function inspect(src) {
    const c = scale(src, 160),
      w = c.width,
      h = c.height;
    const a = c.getContext("2d").getImageData(0, 0, w, h).data;
    const v = new Uint8Array(w * h);
    let clipped = 0,
      total = 0,
      edges = 0;
    for (let i = 0; i < v.length; i++) {
      const l = (v[i] =
        (54 * a[4 * i] + 183 * a[4 * i + 1] + 19 * a[4 * i + 2]) >> 8);
      if (l >= 253 || l <= 2) clipped++;
      total += l;
      if (i >= w && i % w)
        edges += Math.abs(l - v[i - 1]) + Math.abs(l - v[i - w]);
    }
    return {
      clipping: clipped / v.length,
      detail: edges / (2 * v.length),
      light: total / v.length,
    };
  }

  // The last five values of each stock are chroma, contrast, warmth,
  // grain and shadow lift. These are creative studies, not film measurements.
  const stocks = [
    [
      "Camera look",
      0,
      "#3a3d37",
      "The character of the selected camera.",
      [100, 0, 0, 0, 0],
    ],
    [
      "Kodak Portra 400",
      400,
      "#cc833e",
      "Soft contrast and peach skin tones for afternoon portraits.",
      [94, -8, 10, 6, 7],
    ],
    [
      "Kodak Gold 200",
      200,
      "#cd4521",
      "Golden whites and vivid colors for sunlit streets.",
      [122, 4, 18, 10, 3],
    ],
    [
      "Fujifilm Superia 400",
      400,
      "#306c4c",
      "Cool blues and bright greens for city lights.",
      [118, 9, -7, 11, 1],
    ],
    [
      "Ilford HP5 Plus",
      400,
      "#3c4444",
      "Broad gray tones and grain for candid monochrome.",
      [0, 14, 0, 19, 4],
    ],
    [
      "Salt Chrome 50",
      50,
      "#40556a",
      "Deep color, crisp edges and clear skies.",
      [143, 18, -4, 1, 0],
    ],
    [
      "Salt Sakura 160",
      160,
      "#b46879",
      "A soft pink veil over blossoms and pale skies.",
      [84, -12, 5, 5, 14],
    ],
    [
      "Salt Tungsten 800",
      800,
      "#694e76",
      "Cool shadows under neon with a warm glow around lamps.",
      [109, 6, -14, 16, 8],
    ],
    [
      "Salt Carbon 3200",
      3200,
      "#272423",
      "Rough silver grain and dense shadows for nighttime scenes.",
      [0, 29, -3, 32, 1],
    ],
  ].map(([name, iso, color, note, mix]) => ({ name, iso, color, note, mix }));

  // Simulate field of view by cropping a reference 24 mm equivalent image.
  const lenses = [
    ["Camera lens", "Keep the original angle of view.", 1, 0, 0],
    ["24 mm", "Open views and darker corners for landscapes.", 1, 2, 12],
    [
      "28 mm",
      "A wide street view with a little extra contrast.",
      28 / 24,
      5,
      8,
    ],
    ["35 mm", "Keep a little of the street around the subject.", 35 / 24, 4, 6],
    ["38 mm", "A compact view for travel snapshots.", 38 / 24, 2, 4],
    ["50 mm", "A closer, softer view for everyday portraits.", 50 / 24, -3, 3],
    [
      "80 mm",
      "Fill the frame with a portrait or architectural detail.",
      80 / 24,
      -4,
      2,
    ],
    ["120 mm", "Isolate a small detail with a tight crop.", 5, 6, 2],
  ].map(([name, note, factor, punch, rim]) => ({
    name,
    note,
    factor,
    punch,
    rim,
  }));

  const bounded = (v, min, max, fallback = 0) =>
    Number.isFinite(v) ? clamp(v, min, max) : fallback;
  const choice = (v, max) =>
    Number.isInteger(v) && v >= 0 && v <= max ? v : 0;
  const colors = [
    "All colors",
    "Reds",
    "Yellows",
    "Greens",
    "Cyans",
    "Blues",
    "Magentas",
  ];
  function lab(src) {
    const limits = (row, lo, hi, defaults = []) =>
      hi.map((max, i) => bounded(row?.[i], lo[i], max, defaults[i] || 0));
    return {
      stock: choice(src?.stock, stocks.length - 1),
      lens: choice(src?.lens, lenses.length - 1),
      hsl: colors.map((_, i) =>
        limits(src?.hsl?.[i], [-180, -100, -100], [180, 100, 100]),
      ),
      split: limits(
        src?.split,
        [0, 0, 0, 0],
        [360, 100, 360, 100],
        [216, 0, 39, 0],
      ),
      // Bloom, light leaks, dust, scratches, shadow lift and edge falloff.
      effects: limits(
        src?.effects,
        [0, 0, 0, 0, -50, -60],
        [100, 100, 100, 100, 50, 60],
      ),
      crops: [0, 1, 2].map((i) => {
        const crop = src?.crops?.[i];
        return {
          turn: choice(crop?.turn, 3),
          angle: bounded(crop?.angle, -35, 35),
          zoom: bounded(crop?.zoom, 1, 4, 1),
          x: bounded(crop?.x, -1, 1),
          y: bounded(crop?.y, -1, 1),
        };
      }),
    };
  }

  function look(settings, recipe = lab(settings.lab)) {
    const { model, style, mode, adjust, ev, zoom } = settings;
    const [sat, contrast, temp, grain, lift, rim] = catalog[model].slice(8);
    const { lens, stock, effects } = recipe;
    const glass = lenses[lens];
    const [chroma, punch, cast, dust, fog] = stock
      ? stocks[stock].mix
      : rolls[mode][style] || stocks[0].mix;
    return {
      saturation: clamp(
        (((stock || style >= 0) && sat === 0 ? 100 : sat) * chroma) / 100,
        0,
        300,
      ),
      contrast: clamp(contrast + punch + glass.punch + adjust[2], -100, 150),
      warmth: clamp(temp + cast + adjust[1], -120, 120),
      grain: clamp(grain + dust + adjust[3], 0, 160),
      fade: clamp(lift + fog + effects[4], 0, 100),
      vignette: clamp(rim + glass.rim + effects[5], 0, 120),
      exposure: clamp(ev + adjust[0], -4, 4),
      zoom: clamp(zoom * glass.factor, 1, 5),
    };
  }

  function geometry(input, ratio, zoom, frame) {
    const { turn, angle, x, y } = frame;
    const w = turn % 2 ? input.height : input.width,
      h = turn % 2 ? input.width : input.height;
    const tilt = (angle * Math.PI) / 180,
      sin = Math.abs(Math.sin(tilt)),
      cos = Math.cos(tilt);
    const r = ratio || w / h;
    // Inverse-rotate the inscribed view. The remaining margin bounds pan.
    const sw =
        Math.min(w / (cos + sin / r), h / (sin + cos / r)) /
        (zoom * frame.zoom),
      sh = sw / r;
    const mx = Math.max(0, (w - sw * cos - sh * sin) / 2),
      my = Math.max(0, (h - sh * cos - sw * sin) / 2);
    return { turn, tilt, sw, sh, mx, my, dx: x * mx, dy: y * my };
  }
  function crop(input, geometry, scaleFactor = 1) {
    const { turn, tilt, sw, sh, dx, dy } = geometry;
    const c = canvas(sw * scaleFactor, sh * scaleFactor);
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.translate(c.width / 2, c.height / 2);
    ctx.scale(c.width / sw, c.height / sh);
    ctx.rotate(tilt);
    ctx.translate(-dx, -dy);
    ctx.rotate((turn * Math.PI) / 2);
    ctx.drawImage(input, -input.width / 2, -input.height / 2);
    ctx.resetTransform();
    return c;
  }

  function original(input, settings, index = 0) {
    const recipe = lab(settings.lab);
    return crop(
      input,
      geometry(
        input,
        ratios[settings.ratio],
        look(settings, recipe).zoom,
        recipe.crops[index],
      ),
    );
  }
  // Hue adjustments interpolate between adjacent ranges to avoid color seams.
  function hslEditor(rows) {
    if (!rows.some((row) => row.some(Boolean))) return null;
    const hueTable = Array.from({ length: 360 }, (_, deg) => {
      const sector = Math.floor(deg / 60),
        amount = (deg % 60) / 60;
      return rows[0].map(
        (base, i) =>
          base +
          rows[sector + 1][i] * (1 - amount) +
          rows[((sector + 1) % 6) + 1][i] * amount,
      );
    });
    function component(h, offset, chroma, light) {
      const progress = (h + offset) % 12;
      return (
        255 *
        (light - chroma * Math.max(-1, Math.min(1, progress - 3, 9 - progress)))
      );
    }
    return (data, k) => {
      const r = data[k],
        g = data[k + 1],
        b = data[k + 2],
        max = Math.max(r, g, b),
        min = Math.min(r, g, b),
        range = max - min;
      const hue = range
        ? ((max === r
            ? (g - b) / range
            : max === g
              ? 2 + (b - r) / range
              : 4 + (r - g) / range) *
            60 +
            360) %
          360
        : 0;
      const [shift, sat, lum] = hueTable[hue | 0];
      const h = ((hue + shift + 720) % 360) / 30,
        light = (max + min) / 510;
      const s = range ? range / (255 * (1 - Math.abs(2 * light - 1))) : 0;
      const l = clamp(light + (range ? lum : rows[0][2]) / 200, 0, 1);
      const chroma = Math.min(l, 1 - l) * clamp(s * (1 + sat / 100), 0, 1);
      data[k] = component(h, 0, chroma, l);
      data[k + 1] = component(h, 8, chroma, l);
      data[k + 2] = component(h, 4, chroma, l);
    };
  }
  function splitTable([lowHue, lowAmount, highHue, highAmount]) {
    if (!lowAmount && !highAmount) return null;
    const tint = (angle, strength) =>
      [0, 120, 240].map(
        (deg) => Math.cos(((angle - deg) * Math.PI) / 180) * strength * 0.72,
      );
    const low = tint(lowHue, lowAmount),
      high = tint(highHue, highAmount);
    return Array.from({ length: 256 }, (_, i) =>
      low.map((v, k) => {
        const light = i / 255;
        return (
          (v * (1 - light) ** 2 + high[k] * light ** 2) *
          Math.sqrt(4 * light * (1 - light))
        );
      }),
    );
  }

  // Optical bloom is generated from bright areas of the clean negative.
  // Use a small two-pass box filter for equal radii across preview and export.
  function glowMask(source, amount) {
    if (!amount) return null;
    const c = scale(source, 384),
      w = c.width,
      h = c.height;
    const rgba = c.getContext("2d").getImageData(0, 0, w, h).data;
    const values = new Float32Array(w * h),
      temp = new Float32Array(values.length);
    const radius = Math.max(1, Math.round(Math.max(w, h) * 0.012));
    for (let i = 0; i < values.length; i++) {
      const l =
        rgba[i * 4] * 0.25 + rgba[i * 4 + 1] * 0.63 + rgba[i * 4 + 2] * 0.12;
      values[i] = Math.max(l - 165, 0) * amount * 0.024;
    }
    function blur(input, output, cols, rows, dx, dy) {
      for (let y = 0; y < rows; y++) {
        const start = y * dy;
        let sum = 0;
        for (let x = -radius; x < cols; x++) {
          if (x + radius < cols) sum += input[start + (x + radius) * dx];
          if (x > radius) sum -= input[start + (x - radius - 1) * dx];
          if (x >= 0)
            output[start + x * dx] =
              sum / (1 + Math.min(radius, x) + Math.min(radius, cols - x - 1));
        }
      }
    }
    for (let i = 0; i < 2; i++) {
      blur(values, temp, w, h, 1, w);
      blur(temp, values, h, w, w, 1);
    }
    const sx = w / source.width,
      sy = h / source.height;
    return (x, y) => values[Math.floor(y * sy) * w + Math.floor(x * sx)];
  }
  function texture(ctx, w, h, dust, scratches) {
    let seed = 113;
    const rng = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    ctx.save();
    for (let i = 0; i < dust * 2; i++) {
      ctx.fillStyle = rng() < 0.7 ? "#fff6d6b3" : "#2515118c";
      ctx.beginPath();
      ctx.arc(
        rng() * w,
        rng() * h,
        Math.max(0.45, (0.0003 + rng() * 0.0018) * Math.max(w, h)),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    for (let i = 0; i < scratches / 10; i++) {
      const x = w * rng(),
        y = h * rng(),
        len = h * (0.14 + rng() * 0.6);
      ctx.strokeStyle = "rgba(255,238,197," + (0.16 + rng() * 0.5) + ")";
      ctx.lineWidth = Math.max(0.6, w * 0.001 * rng());
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + w * 0.002,
        y + len * 0.33,
        x - w * 0.004,
        y + len,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  const linear = Float32Array.from({ length: 256 }, (_, i) =>
    i <= 10 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4,
  );

  function render(
    input,
    settings,
    warnings = false,
    index = 0,
    scaleFactor = 1,
  ) {
    const { model, style, mode, adjust, ratio } = settings;
    const recipe = lab(settings.lab),
      options = look(settings, recipe);
    const bounds = geometry(
      input,
      ratios[ratio],
      options.zoom,
      recipe.crops[index],
    );
    const c = crop(input, bounds, scaleFactor),
      w = c.width,
      h = c.height;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const { warmth, grain: noise, vignette: rim, fade, saturation } = options;
    const color = saturation / 100,
      gain = 2 ** options.exposure,
      tonal = 1 + options.contrast / 100;
    const [halation, leak, dust, scratches] = recipe.effects;
    const glow = glowMask(
      c,
      recipe.stock === 7 ? 30 + 0.7 * halation : halation,
    );
    const edit = hslEditor(recipe.hsl),
      tones = splitTable(recipe.split);
    const table = linear.map(
      (v) =>
        255 *
        (v * gain < 0.0031308
          ? 12.92 * v * gain
          : 1.055 * (v * gain) ** (1 / 2.4) - 0.055),
    );
    const hist = Array.from({ length: 4 }, () => new Uint32Array(128));
    const [master, ...channels] = settings.curves || [0, 0, 0, 0];
    const bend = (x, amount) =>
      clamp(x + 4 * (x / 255) * (1 - x / 255) * amount, 0, 255);
    const lut = channels.map((k) =>
      Uint8ClampedArray.from({ length: 256 }, (_, x) =>
        bend(bend(x, master), k),
      ),
    );
    const pink =
      model === 26 ||
      model === 28 ||
      (mode === 0 && style === 2) ||
      recipe.stock === 6;
    const green = pink ? -7 : model === 19 || recipe.stock === 3 ? 6 : 0;
    let under = 0,
      over = 0,
      rng = 1937;
    // Bound the working buffer on high-resolution originals. The Mavica
    // treatment samples 3x3 blocks, so align slices to three rows.
    const rows = Math.max(3, Math.floor(1048576 / w / 3) * 3);
    const measure = (out, offset) => {
      for (let k = 0; k < out.length; k += 4) {
        const value = (out[k] * 54 + out[k + 1] * 183 + out[k + 2] * 19) >> 8;
        hist[0][value >> 1]++;
        for (let j = 0; j < 3; j++) hist[j + 1][out[k + j] >> 1]++;
        if (value >= 253) over++;
        if (value <= 2) under++;
        if (
          warnings &&
          (value >= 253 || value <= 2) &&
          (((k / 4) % w) + Math.floor(k / 4 / w) + offset) % 9 < 5
        ) {
          out[k] = value >= 253 ? 255 : 18;
          out[k + 1] = value >= 253 ? 43 : 183;
          out[k + 2] = value >= 253 ? 10 : 255;
        }
      }
    };
    for (let offset = 0; offset < h; offset += rows) {
      const n = Math.min(rows, h - offset),
        buf = ctx.getImageData(0, offset, w, n),
        out = buf.data;
      for (let j = 0; j < n; j++) {
        const y = j + offset,
          v = (2 * y) / h - 1;
        for (let x = 0; x < w; x++) {
          const u = (2 * x) / w - 1,
            d = u * u + v * v,
            k = 4 * (j * w + x);
          const r = table[out[k]],
            g = table[out[k + 1]],
            b = table[out[k + 2]],
            l = 0.27 * r + 0.62 * g + 0.11 * b;
          rng = (1664525 * rng + 1013904223) >>> 0;
          const detail =
            (rng / 4294967296 - 0.5) * noise * 1.68 +
            fade * Math.max(0, 1 - l / 255);
          const f = (1 - (rim * d * d) / 345) * tonal,
            shadows = Math.max(0, 1 - l / 128),
            highlights = Math.max(0, l / 128 - 1);
          const mid =
            l * f +
            122 * (1 - tonal) +
            detail +
            adjust[4] * shadows +
            adjust[5] * highlights;
          const halo = glow ? glow(x, y) * Math.max(0, 1 - l / 255) : 0;
          const flare = leak
            ? leak *
              1.65 *
              Math.max(0, 1 - 1.35 * (u + 1) - 0.29 * (v + 0.4) ** 2) ** 2
            : 0;
          out[k] = mid + f * color * (r - l) + warmth * 0.75 + halo + flare;
          out[k + 1] =
            mid + f * color * (g - l) + green + halo * 0.27 + flare * 0.4;
          out[k + 2] =
            mid +
            f * color * (b - l) -
            warmth * 0.86 +
            halo * 0.11 +
            flare * 0.08;
          if (model === 17 && (x % 3 || j % 3)) {
            const anchor = 4 * ((j - (j % 3)) * w + x - (x % 3));
            out[k] = out[anchor];
            out[k + 1] = out[anchor + 1];
            out[k + 2] = out[anchor + 2];
          } else {
            out[k] = lut[0][out[k]];
            out[k + 1] = lut[1][out[k + 1]];
            out[k + 2] = lut[2][out[k + 2]];
            if (edit) edit(out, k);
            if (tones) {
              const cast =
                tones[(out[k] * 54 + out[k + 1] * 183 + out[k + 2] * 19) >> 8];
              out[k] += cast[0];
              out[k + 1] += cast[1];
              out[k + 2] += cast[2];
            }
          }
        }
      }
      if (!dust && !scratches) measure(out, offset);
      ctx.putImageData(buf, 0, offset);
    }
    if (dust || scratches) {
      texture(ctx, w, h, dust, scratches);
      for (let y = 0; y < h; y += rows) {
        const buf = ctx.getImageData(0, y, w, Math.min(rows, h - y));
        measure(buf.data, y);
        if (warnings) ctx.putImageData(buf, 0, y);
      }
    }
    return { canvas: c, hist, under: under / (w * h), over: over / (w * h) };
  }

  function dateString(time) {
    const date = new Date(time);
    return [date.getFullYear() % 100, date.getMonth() + 1, date.getDate()]
      .map((v) => String(v).padStart(2, "0"))
      .join("  ");
  }
  function print(images, settings, warnings = false) {
    const { frame, ink, caption, date, time } = settings;
    const ratio = [ratios[settings.ratio], 1, 2.35, 1.5][frame];
    const count = frame === 3 ? Math.min(images.length, 3) : 1;
    const config = { ...settings, ratio: ratios.indexOf(ratio) };
    const recipe = lab(settings.lab),
      zoom = look(settings, recipe).zoom;
    const bounds = geometry(images[0], ratio, zoom, recipe.crops[0]);
    // Limit the composited paper surface. A 3-frame print from 50 MP
    // sources can otherwise allocate several hundred MB for the strip.
    const limit = frame ? 16000000 : 50000000;
    const width = bounds.sw * [1, 1.11, 1, 1.09][frame];
    const height =
      bounds.sh * count +
      bounds.sw * [0, 0.235, 0.214, 0.19 + 0.032 * (count - 1)][frame];
    const factor = Math.min(
      1,
      Math.sqrt(limit / (width * height)),
      16382 / Math.max(width, height),
    );
    const first = render(images[0], config, warnings, 0, factor);
    const image = first.canvas;
    if (!frame && !date) return { ...first, print: image };
    const w = image.width,
      h = image.height;
    const padding = w * [0, 0.055, 0, 0.045][frame],
      top = frame === 2 ? w * 0.107 : padding;
    const foot = w * [0, 0.18, 0.107, 0.145][frame],
      gap = 0.032 * w;
    // Stamping a full-bleed print doesn't need a second full-size surface.
    const out = frame
      ? canvas(w + 2 * padding, top + count * h + (count - 1) * gap + foot)
      : image;
    const ctx = out.getContext("2d");
    if (frame) {
      ctx.fillStyle = papers[ink];
      ctx.fillRect(0, 0, out.width, out.height);
    }
    for (let i = 0; i < count; i++) {
      const factor =
        i === 0
          ? 1
          : Math.min(
              1,
              w / geometry(images[i], ratio, zoom, recipe.crops[i]).sw,
            );
      const row =
        i === 0 ? first : render(images[i], config, warnings, i, factor);
      const y = top + i * (h + gap);
      if (frame) ctx.drawImage(row.canvas, padding, y, w, h);
      if (i > 0) row.canvas.width = row.canvas.height = 0;
      if (date) {
        ctx.save();
        ctx.font = "bold " + Math.round(w * 0.037) + "px monospace";
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffb460";
        ctx.shadowColor = "#6b2b08";
        ctx.shadowBlur = w * 0.008;
        ctx.fillText(dateString(time), padding + w * 0.96, y + h * 0.935);
        ctx.restore();
      }
    }
    if (frame) {
      ctx.fillStyle = ink === 3 ? "#fff8ef" : "#342b24";
      ctx.textBaseline = "middle";
      ctx.font =
        "italic " +
        Math.round(w * 0.063) +
        'px "Bradley Hand","Kaiti SC", Georgia,serif';
      ctx.fillText(
        caption,
        padding + w * 0.03,
        out.height - foot * 0.52,
        w * 0.8,
      );
      ctx.fillStyle = "#c13c23";
      ctx.font = "bold " + Math.round(w * 0.071) + "px serif";
      ctx.fillText("✳", padding + w * 0.885, out.height - foot * 0.53);
    }
    return { ...first, print: out };
  }

  // Measure on small copies only. Robust low, mid and high quantiles fit a
  // curve without letting a few highlights dominate the print.
  function signature(input) {
    const sample = scale(input, 224),
      ctx = sample.getContext("2d");
    const data = ctx.getImageData(0, 0, sample.width, sample.height).data;
    const n = data.length / 4;
    const bins = new Uint32Array(256);
    const buckets = Array.from({ length: 6 }, () => [0, 0, 0]);
    const bands = Array.from({ length: 5 }, () => [0, 0, 0, 0]);
    const levels = [0, 0, 0];
    let chroma = 0;
    for (let k = 0; k < data.length; k += 4) {
      const r = data[k],
        g = data[k + 1],
        b = data[k + 2];
      const light = (54 * r + 183 * g + 19 * b) >> 8;
      bins[light]++;
      levels[0] += r;
      levels[1] += g;
      levels[2] += b;
      const hi = Math.max(r, g, b),
        lo = Math.min(r, g, b),
        c = hi - lo;
      chroma += c;
      if (c > 15) {
        const hue =
          ((hi === r
            ? (g - b) / c
            : hi === g
              ? 2 + (b - r) / c
              : 4 + (r - g) / c) +
            6) %
          6;
        const bucket = Math.round(hue) % 6;
        buckets[bucket][0]++;
        buckets[bucket][1] += c;
        buckets[bucket][2] += light;
      }
      const band = bands[Math.floor((light * 5) / 256)];
      band[0] += r;
      band[1] += g;
      band[2] += b;
      band[3]++;
    }
    const percentile = (fraction) => {
      let count = 0;
      for (let i = 0; i < 256; i++) {
        count += bins[i];
        if (count >= fraction * n) return i;
      }
      return 255;
    };
    const palette = bands.map((v) =>
      v[3]
        ? v.slice(0, 3).map((x) => Math.round(x / v[3]))
        : levels.map((level) => Math.round(level / n)),
    );
    return {
      palette,
      bins,
      bands,
      buckets,
      chroma: chroma / n,
      levels: levels.map((v) => v / n),
      p05: percentile(0.05),
      p50: percentile(0.5),
      p95: percentile(0.95),
    };
  }
  const roundBound = (value, lo, hi, step = 1) =>
    clamp(Math.round(value / step) * step, lo, hi);
  function matchRecipe(input, reference, settings) {
    const recipe = lab(settings.lab);
    const baseline = render(scale(input, 280), settings).canvas;
    const a = signature(baseline),
      b = signature(reference);
    const shift = b.levels.map((v, i) => v - a.levels[i]);
    const brightness = (shift[0] + shift[1] + shift[2]) / 3;
    const adjust = settings.adjust.slice();
    adjust[0] = roundBound(
      adjust[0] + Math.log2((b.p50 + 40) / (a.p50 + 40)) * 1.2,
      -2,
      2,
      0.1,
    );
    adjust[1] = roundBound(adjust[1] + (shift[0] - shift[2]) * 0.36, -40, 40);
    adjust[2] = roundBound(
      adjust[2] + (b.p95 - b.p05 - (a.p95 - a.p05)) * 0.32,
      -40,
      40,
    );
    adjust[4] = roundBound(adjust[4] + (b.p05 - a.p05) * 0.42, -60, 60);
    adjust[5] = roundBound(adjust[5] + (b.p95 - a.p95) * 0.42, -60, 60);
    const curves = settings.curves.map((v, i) =>
      i === 0 ? v : roundBound(v + (shift[i - 1] - brightness) * 0.41, -50, 50),
    );
    const saturation = roundBound(
      (100 * (b.chroma - a.chroma)) / (12 + a.chroma),
      -100,
      80,
    );
    recipe.hsl[0][1] = roundBound(recipe.hsl[0][1] + saturation, -100, 100);
    for (let i = 0; i < 6; i++) {
      const [na, ca, la] = a.buckets[i],
        [nb, cb, lb] = b.buckets[i];
      if (na < 25 || nb < 25) continue;
      const row = recipe.hsl[i + 1];
      row[1] = roundBound(
        row[1] + (cb / nb - ca / na) * 0.4 - saturation * 0.22,
        -60,
        60,
      );
      row[2] = roundBound(
        row[2] + (lb / nb - la / na - brightness) * 0.36,
        -45,
        45,
      );
    }
    if (b.chroma < 3) recipe.hsl = colors.map(() => [0, -100, 0]);
    for (const [i, band] of [1, 3].entries()) {
      const delta = b.palette[band].map((v, j) => v - a.palette[band][j]);
      const angle = Math.atan2(
        Math.sqrt(3) * (delta[1] - delta[2]),
        2 * delta[0] - delta[1] - delta[2],
      );
      recipe.split[2 * i] = Math.round(((angle * 180) / Math.PI + 360) % 360);
      recipe.split[2 * i + 1] =
        b.chroma < 3
          ? 0
          : roundBound((Math.max(...delta) - Math.min(...delta)) * 0.6, 0, 55);
    }
    return { lab: recipe, adjust, curves };
  }

  function histogram(c, info, rgb) {
    const ctx = c.getContext("2d"),
      w = c.width,
      h = c.height;
    ctx.clearRect(0, 0, w, h);
    const bins = rgb ? info.hist.slice(1) : [info.hist[0]];
    const peak =
      Math.sqrt(Math.max(...bins.flatMap((b) => Array.from(b)))) || 1;
    bins.forEach((b, j) => {
      ctx.fillStyle = rgb
        ? ["#ba2d1ca6", "#237341a6", "#254ba9aa"][j]
        : "#263e32";
      for (let i = 0; i < b.length; i++)
        ctx.fillRect(
          (i * w) / 128,
          h,
          w / 128,
          (-Math.sqrt(b[i]) / peak) * (h - 3),
        );
    });
  }
  return {
    original,
    signature,
    matchRecipe,
    lab,
    look,
    liveLook: look,
    stocks,
    lenses,
    colors,
    ratios,
    geometry,
    render,
    inspect,
    drawTo,
    scale,
    load,
    samples,
    histogram,
    print,
    decode,
    readFile,
    clamp,
    jpeg,
    papers,
    dateString,
  };
})();
