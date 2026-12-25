"use strict";
// Track textured patches, using the majority shift to ignore a moving subject.
function lumaMap(c) {
  const { width: w, height: h } = c;
  const pix = c
      .getContext("2d", { willReadFrequently: true })
      .getImageData(0, 0, w, h).data,
    gray = new Float32Array(w * h);
  let avg = 0;
  for (let i = 0; i < gray.length; i++)
    avg += gray[i] =
      pix[i * 4] * 0.25 + pix[i * 4 + 1] * 0.6 + pix[i * 4 + 2] * 0.15;
  return { gray, avg: avg / gray.length, w, h };
}
function shiftEstimate(a, b) {
  const { w, h } = a,
    range = Math.round(Math.min(w, h) * 0.083),
    votes = [];
  for (let y = range + 7; y < h - range - 6; y += 16)
    for (let x = range + 7; x < w - range - 6; x += 16) {
      const k = y * w + x;
      let signal = 0;
      for (let j = -4; j <= 4; j += 2)
        for (let i = -4; i <= 4; i += 2) {
          const n = k + i + j * w;
          signal +=
            Math.abs(a.gray[n + 1] - a.gray[n - 1]) +
            Math.abs(a.gray[n + w] - a.gray[n - w]);
        }
      if (signal < 270) continue;
      let dx = 0,
        dy = 0,
        loss = Infinity;
      for (let iy = -range; iy <= range; iy++)
        for (let ix = -range; ix <= range; ix++) {
          let e = 0;
          const off = iy * w + ix;
          for (let j = -4; j <= 4; j += 2)
            for (let i = -4; i <= 4; i += 2) {
              const n = k + i + j * w;
              e += Math.abs(a.gray[n] - b.gray[n + off] + b.avg - a.avg);
            }
          if (e < loss) {
            loss = e;
            dx = ix;
            dy = iy;
          }
        }
      if (loss < 440) votes.push([dx, dy]);
    }
  if (votes.length < 4) return null;
  const median = (i) =>
      votes.map((v) => v[i]).sort((x, y) => x - y)[votes.length >> 1],
    dx = median(0),
    dy = median(1);
  if (
    votes.filter(([x, y]) => Math.abs(x - dx) + Math.abs(y - dy) <= 2).length <
    votes.length * 0.42
  )
    return null;
  return { dx, dy };
}
function alignMap(f, img) {
  const [w, h] = outputSize(reel()),
    s = 256 / Math.max(w, h);
  const c = board(Math.round(w * s), Math.round(h * s));
  drawFrame(c, { ...f, title: "" }, img);
  return lumaMap(c);
}
let phoneTimer = 0,
  triplet = false;
function phoneSettings() {
  modal(
    "Phone shutter",
    label("Photos per take") +
      `<div class="tabs">${[1, 3].map((i) => btn("photos:" + i, "", String(i), i === (triplet ? 3 : 1) ? "active" : "")).join("")}</div>${label("Self timer")}<div class="tabs">${[0, 3, 10].map((i) => btn("delay:" + i, "", i + "s", i === phoneTimer ? "active" : "")).join("")}</div><p>Review on your phone, then choose whether to save to the Mac.</p>` +
      foot("Done"),
    {
      photos: (i) => {
        triplet = i === 3;
        phoneSettings();
      },
      delay: (i) => {
        phoneTimer = i;
        phoneSettings();
      },
      ok: closeSheet,
    },
  );
}
function captureGuide(replace) {
  const ctx = context(),
    settings = ctx.phone
      ? ctx.cameraLooks
        ? { count: !replace && triplet ? 3 : 1, timerSeconds: phoneTimer }
        : { count: 1 }
      : { count: replace ? 1 : count, intervalMs: interval * 1000 };
  const next = nextCue(reel()).beat;
  if (!ctx.phone && next?.line)
    settings.cues = Array(settings.count).fill(
      Array.from(next.line.replace(/\s+/g, " ")).slice(0, 56).join(""),
    );
  const f = replace ? reel().frames[at - 1] : current();
  if (ctx.cameraReference && onion && opacity && f) {
    const img = assets.get(keyOf(f)) || preparedFelt(f.actor);
    if (img || f.puppet) {
      const [w, h] = outputSize(reel()),
        c = board(w / 2, h / 2);
      drawFrame(c, { ...f, title: "" }, img);
      settings.reference = {
        width: c.width,
        height: c.height,
        pixels: c.getContext("2d").getImageData(0, 0, c.width, c.height).data,
        opacity,
      };
    }
  }
  return settings;
}

// Refine the low-resolution vote on a sparse set of full-size patches.
// Limit each pixel's contribution so foreground motion cannot dominate.
function fineAlignment(a, b, factor) {
  const aa = alignMap(a.f, a.img),
    bb = alignMap(b.f, b.img),
    initial = shiftEstimate(aa, bb);
  if (!initial) return null;
  const [w, h] = outputSize(reel());
  const measure = (item) => {
    const c = board(w, h);
    drawFrame(c, { ...item.f, title: "" }, item.img);
    return lumaMap(c);
  };
  const from = measure(a),
    to = measure(b),
    sx = Math.round(initial.dx * factor),
    sy = Math.round(initial.dy * factor);
  let loss = Infinity,
    result;
  for (let y = sy - 5; y <= sy + 5; y++)
    for (let x = sx - 5; x <= sx + 5; x++) {
      let error = 0;
      for (let j = 80; j < h - 80; j += 11)
        for (let i = 80; i < w - 80; i += 13) {
          const n = j * w + i;
          error += Math.min(
            32,
            Math.abs(from.gray[n] - to.gray[n + y * w + x] + to.avg - from.avg),
          );
        }
      if (error < loss) {
        loss = error;
        result = { dx: (x * 1280) / w, dy: (y * 720) / h };
      }
    }
  return result;
}
