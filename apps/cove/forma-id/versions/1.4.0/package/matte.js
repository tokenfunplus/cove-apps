"use strict";

// Manhattan distance to the closest matching pixel. Saturate before storing.
function matteDistance(field, w, h) {
  const limit = 255;
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p++) {
      if (field[p]) field[p] = Math.min(field[p], x ? field[p - 1] + 1 : limit, y ? field[p - w] + 1 : limit);
    }
  }
  for (let y = h - 1, p = w * h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--, p--) {
      if (field[p])
        field[p] = Math.min(
          field[p],
          x + 1 < w ? field[p + 1] + 1 : limit,
          y + 1 < h ? field[p + w] + 1 : limit,
        );
    }
  }
}

// Estimate the old background from small patches outside the model silhouette.
// Reject patches crossing a visible edge. Neighbour agreement separates a
// shaded wall from a textured scene where the original mask is more reliable.
function backdropTiles(rgb, alpha, w, h, step, inside, outside, band) {
  const cols = Math.ceil(w / step),
    rows = Math.ceil(h / step);
  const patches = [],
    border = [],
    opaque = [];
  for (let y = 0; y < h; y += step)
    for (let x = 0; x < w; x += step) {
      let near = false,
        empty = true,
        solid = true,
        r = 0,
        g = 0,
        b = 0,
        sq = 0,
        n = 0;
      for (let py = y; py < Math.min(h, y + step); py += 2)
        for (let px = x; px < Math.min(w, x + step); px += 2) {
          const p = py * w + px,
            i = 4 * p;
          if (inside[p] < band && outside[p] < band) near = true;
          if (alpha[i + 3] > 4 || rgb[i + 3] !== 255) empty = false;
          if (alpha[i + 3] < 248) solid = false;
          const u = rgb[i],
            v = rgb[i + 1],
            z = rgb[i + 2];
          r += u;
          g += v;
          b += z;
          sq += u * u + v * v + z * z;
          n++;
        }
      r /= n;
      g /= n;
      b /= n;
      const noise = Math.sqrt(Math.max(0, (sq / n - r * r - g * g - b * b) / 3));
      border.push(near);
      opaque.push(solid ? { r, g, b, noise } : null);
      patches.push(empty && noise < 12 ? { r, g, b, noise } : null);
    }
  const radius = Math.ceil(band / step) + 4;
  return border.map((near, index) => {
    if (!near) return null;
    const cx = index % cols,
      cy = Math.floor(index / cols);
    let r = 0,
      g = 0,
      b = 0,
      weight = 0,
      sq = 0,
      n = 0,
      noise = 0;
    for (let y = Math.max(0, cy - radius); y <= Math.min(rows - 1, cy + radius); y++)
      for (let x = Math.max(0, cx - radius); x <= Math.min(cols - 1, cx + radius); x++) {
        const patch = patches[y * cols + x];
        if (!patch) continue;
        const dist = 1 + (cx - x) ** 2 + (cy - y) ** 2;
        const k = 1 / ((2 + patch.noise ** 2) * dist);
        weight += k;
        n++;
        r += k * patch.r;
        g += k * patch.g;
        b += k * patch.b;
        noise += k * patch.noise;
        sq += k * (patch.r ** 2 + patch.g ** 2 + patch.b ** 2);
      }
    if (n < 6) return null;
    r /= weight;
    g /= weight;
    b /= weight;
    noise /= weight;
    const spread = Math.sqrt(Math.max(0, (sq / weight - r * r - g * g - b * b) / 3));
    // A white collar against a white wall has no usable colour boundary.
    // Retain the network estimate when nearby interior patches also match.
    let support = 0,
      total = 0;
    for (let y = Math.max(0, cy - 4); y <= Math.min(rows - 1, cy + 4); y++)
      for (let x = Math.max(0, cx - 4); x <= Math.min(cols - 1, cx + 4); x++) {
        const fg = opaque[y * cols + x];
        if (!fg) continue;
        const d = Math.max(Math.abs(fg.r - r), Math.abs(fg.g - g), Math.abs(fg.b - b), fg.noise * 2);
        const k = 1 / (1 + (cx - x) ** 2 + (cy - y) ** 2);
        support += k * clampTo((d - 9) / 21, 0, 1);
        total += k;
      }
    const contrast = total ? clampTo((support / total) * 1.5, 0, 1) : 1;
    const trust = contrast * clampTo((19 - spread - noise) / 11, 0, 1);
    return trust > 0 ? { r, g, b, trust, floor: Math.min(17, 4 + 1.7 * noise + 0.72 * spread) } : null;
  });
}

// Sample the darker colours in a narrow band above the eyebrows.
// A missing sample or insufficient contrast falls back to local matting.
function hairSample(rgb, w, h, x, y, span) {
  const levels = [];
  for (let row = Math.max(0, Math.round(y - 1.62 * span)); row < Math.min(h, y - 1.12 * span); row += 3)
    for (let col = Math.max(0, Math.round(x - 0.76 * span)); col < Math.min(w, x + 0.76 * span); col += 3)
      levels.push((row * w + col) * 4);
  if (levels.length < 24) return null;
  levels.sort((a, b) => rgb[a + 1] - rgb[b + 1]);
  const i = levels[Math.floor(levels.length * 0.3)];
  return [rgb[i], rgb[i + 1], rgb[i + 2]];
}

function refineMatte(source, matte, face) {
  const { width: w, height: h } = matte;
  const out = canvas(w, h),
    g = ctx(out);
  g.drawImage(source, 0, 0, w, h);
  const rgb = g.getImageData(0, 0, w, h).data;
  const correction = g.createImageData(w, h),
    paint = correction.data;
  const frame = ctx(matte).getImageData(0, 0, w, h),
    alpha = frame.data;
  const scale = w / source.width,
    span = face?.span * scale || Math.max(w, h) * 0.13;
  const band = Math.ceil(clampTo(span * 0.34, 10, 84));
  const step = Math.max(5, Math.round(band / 5)),
    cols = Math.ceil(w / step);
  const inside = new Uint8Array(w * h),
    outside = new Uint8Array(w * h);
  for (let p = 0; p < inside.length; p++) {
    const a = alpha[4 * p + 3];
    inside[p] = a > 160 ? 255 : 0;
    outside[p] = a < 96 ? 255 : 0;
  }
  matteDistance(inside, w, h);
  matteDistance(outside, w, h);
  const tiles = backdropTiles(rgb, alpha, w, h, step, inside, outside, band);
  const unit = (v) => clampTo(v, 0, 1);
  const edge = new Uint8Array(w * h);
  for (let p = 0; p < edge.length; p++) edge[p] = outside[p] ? 0 : 255;
  // First find visible backdrop, including gaps between strands. This is
  // a guide for the colour estimate, separate from the editable alpha.
  for (let t = 0; t < tiles.length; t++) {
    const bg = tiles[t];
    if (!bg) continue;
    const left = (t % cols) * step,
      top = Math.floor(t / cols) * step;
    for (let y = top; y < Math.min(h, top + step); y++)
      for (let x = left; x < Math.min(w, left + step); x++) {
        const p = y * w + x,
          i = p * 4;
        edge[p] =
          Math.max(Math.abs(rgb[i] - bg.r), Math.abs(rgb[i + 1] - bg.g), Math.abs(rgb[i + 2] - bg.b)) <
          bg.floor + 2
            ? 0
            : 255;
      }
  }
  matteDistance(edge, w, h);
  const radius = Math.ceil(clampTo(span * 0.021, 2, 6));
  const dx = face?.x * scale,
    dy = face?.y * scale;
  const sample = face && hairSample(rgb, w, h, dx, dy, span);
  function nearHair(x, y) {
    // Check what lies directly behind a stray hair. Do not project a warm
    // translucent strand onto skin when the ear itself meets the backdrop.
    const direction = x < dx ? 1 : -1;
    for (let offset = 0; offset < span * 0.14; offset++) {
      const q = y * w + x + offset * direction;
      if (edge[q] < 2) continue;
      if (rgb[4 * q + 1] < sample[1] + 50) return true;
      if (edge[q] >= 4) break;
    }
    const stride = Math.max(1, Math.round(radius * 0.45));
    for (let yy = Math.max(0, y - stride * 2); yy <= Math.min(h - 1, y + stride * 2); yy += stride)
      for (let xx = Math.max(0, x - stride * 2); xx <= Math.min(w - 1, x + stride * 2); xx += stride) {
        const j = (yy * w + xx) * 4;
        if (rgb[j] < sample[0] + 38 && rgb[j + 1] < sample[1] + 36 && rgb[j + 2] < sample[2] + 35)
          return true;
      }
    return false;
  }
  for (let t = 0; t < tiles.length; t++) {
    const bg = tiles[t];
    if (!bg) continue;
    const left = (t % cols) * step,
      top = Math.floor(t / cols) * step;
    for (let y = top; y < Math.min(h, top + step); y++)
      for (let x = left; x < Math.min(w, left + step); x++) {
        const p = y * w + x,
          i = 4 * p;
        const inner = inside[p],
          outer = outside[p];
        if (inner >= band || outer >= band || rgb[i + 3] < 255) continue;
        const side = face && Math.abs(x - dx) > 0.87 * span;
        const hair = face && (y < dy - 1.12 * span || (side && y < dy + 1.46 * span));
        const ear = side && y > dy + 0.04 * span && y < dy + 1.46 * span;
        if (
          face &&
          Math.abs(x - dx) < 0.98 * span &&
          y >= dy - 1.06 * span &&
          y <= dy + 1.15 * span &&
          inner > radius
        )
          continue;
        const prior = alpha[i + 3] / 255;
        const r = rgb[i] - bg.r,
          v = rgb[i + 1] - bg.g,
          b = rgb[i + 2] - bg.b;
        const d = Math.max(Math.abs(r), Math.abs(v), Math.abs(b));
        const strength = bg.trust * unit((band - Math.max(inner, outer)) / (band * 0.42));
        let cover = unit((d - bg.floor) / (hair ? 12 : 16));
        if (outer > 2) cover *= unit((d - 1.3 * bg.floor) / 19);

        if (inner > 0) cover = Math.max(cover, unit((inner - band * 0.2) / (band * 0.45)) * (hair ? 0 : 1));
        // At mixed pixels, estimate a nearby opaque foreground colour and
        // project onto its line to the old backdrop. Reuse the same coverage
        // and unmixed colour for all new backgrounds.
        let strand = 0;
        if (sample && hair && edge[p] < span * 0.2 && (!ear || bg.b - bg.r > 15 || nearHair(x, y))) {
          const cr = sample[0] - bg.r,
            cg = sample[1] - bg.g,
            cb = sample[2] - bg.b;
          const norm = cr * cr + cg * cg + cb * cb;
          if (norm > 19000 && Math.max(cr, cg, cb) < -22) {
            const k = (cr * r + cg * v + cb * b) / norm;
            const err = Math.max(Math.abs(r - cr * k), Math.abs(v - cg * k), Math.abs(b - cb * k));
            const fit =
              unit((42 - err) / 20) * unit((0.96 - k) / 0.23) * unit(1.6 * (1 - edge[p] / (span * 0.2)));
            strand = fit;
            if (fit > 0) {
              const a = unit((k - 0.022) / 0.965);
              cover += (Math.min(a, cover) - cover) * fit;
              paint[i] = sample[0];
              paint[i + 1] = sample[1];
              paint[i + 2] = sample[2];
              paint[i + 3] = 255 * fit * strength;
            }
          }
        }
        if (strand < 0.28 && edge[p] <= radius * 1.6 && d > bg.floor && d < 225) {
          let best = 0,
            fr = 0,
            fg = 0,
            fb = 0;
          for (let yy = Math.max(0, y - radius); yy <= Math.min(h - 1, y + radius); yy += radius)
            for (let xx = Math.max(0, x - radius); xx <= Math.min(w - 1, x + radius); xx += radius) {
              const q = yy * w + xx,
                j = 4 * q;
              if (edge[q] <= edge[p] || rgb[j + 3] < 255) continue;
              const cr = rgb[j] - bg.r,
                cg = rgb[j + 1] - bg.g,
                cb = rgb[j + 2] - bg.b;
              const length = cr * cr + cg * cg + cb * cb;
              if (length < 1200) continue;
              const k = (r * cr + v * cg + b * cb) / length;
              if (k <= 0 || k >= 1) continue;
              const err = (k * cr - r) ** 2 + (k * cg - v) ** 2 + (k * cb - b) ** 2;
              const score = Math.min(length, 54000) / (100 + err);
              if (score > best) {
                best = score;
                fr = cr;
                fg = cg;
                fb = cb;
              }
            }
          if (best) {
            const k = (r * fr + v * fg + b * fb) / (fr * fr + fg * fg + fb * fb);
            const err = Math.max(Math.abs(k * fr - r), Math.abs(k * fg - v), Math.abs(k * fb - b));
            const mix =
              unit((24 - err) / 13) *
              unit(((ear ? radius * 0.7 : radius * 1.4) - edge[p]) / radius) *
              unit((1 - k) * 6);
            cover += (Math.min(cover, k) - cover) * mix;
            paint[i] = fr + bg.r;
            paint[i + 1] = fg + bg.g;
            paint[i + 2] = fb + bg.b;
            paint[i + 3] = 255 * mix * strength;
          }
        }

        alpha[i + 3] = 255 * (prior + (cover - prior) * strength);
      }
  }
  // Suppress isolated noise while preserving semi-transparent hair. Repair
  // pinholes surrounded by solid skin in small, low-contrast features.
  for (let p = 0; p < w * h; p++) edge[p] = alpha[p * 4 + 3];
  const reach = Math.max(3, Math.round(span * 0.047));
  function meetsSolid(p, delta) {
    for (let i = 1; i <= reach; i++) if (edge[p + i * delta] > 152) return true;
    return false;
  }
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x,
        i = 4 * p;
      if (inside[p] > band || outside[p] > band || !tiles[Math.floor(y / step) * cols + Math.floor(x / step)])
        continue;
      const a = edge[p];
      const ear = face && y > dy - 0.065 * span && y < dy + 1.28 * span && Math.abs(x - dx) > 0.87 * span;
      if (
        ear &&
        a < 255 &&
        x >= reach &&
        x + reach < w &&
        y >= reach &&
        y + reach < h &&
        meetsSolid(p, 1) &&
        meetsSolid(p, -1) &&
        meetsSolid(p, w) &&
        meetsSolid(p, -w)
      ) {
        alpha[i + 3] = 255;
        paint[i + 3] = 0;
        continue;
      }
      if (a === 0) continue;
      const near =
        (edge[p - 1] + edge[p + 1] + edge[p + w] + edge[p - w]) * 2 +
        edge[p - w - 1] +
        edge[p - w + 1] +
        edge[p + w - 1] +
        edge[p + w + 1];
      if (near < 400 && a < 220) alpha[i + 3] *= near / 400;
      else if (y > dy || !face) alpha[i + 3] = Math.min(a, (a * 5 + near) / 17);
      if (y > dy + span * 1.32 && edge[p] < 230 && near < 900) {
        alpha[i + 3] *= unit((near - 300) / 600);
      }
    }
  ctx(matte).putImageData(frame, 0, 0);
  g.putImageData(correction, 0, 0);
  return out;
}
