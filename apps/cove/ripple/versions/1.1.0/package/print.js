(() => {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function roundedTurns(turns) {
    let angles = turns.map((v) => v / 100);
    for (let pass = 0; pass < 3; pass++) {
      angles = angles.map((v, i) => {
        let a = 0;
        for (let j = -7; j <= 7; j++) a += angles[clamp(i + j, 0, 100)] * (8 - Math.abs(j));
        return a / 64;
      });
    }
    return angles;
  }
  // A radial transfer map follows the hand's recorded turn at the waterline.
  // Store a thin foil mask separately so changing light does not resample the bath.
  function transfer(source, dip, bath, side = 1120, frozen = null) {
    const { w, h } = bath;
    const src = frozen ?? source.getContext('2d').getImageData(0, 0, w, h).data;
    const dest = canvas(side, side),
      ctx = dest.getContext('2d');
    const out = ctx.createImageData(side, side),
      pixels = out.data;
    const metal = canvas(side, side),
      mg = metal.getContext('2d'),
      foil = mg.createImageData(side, side);
    const angles = roundedTurns(dip.turns);
    const [gr, gg, gb] = bath.colors
      .at(-1)
      .slice(1)
      .match(/../g)
      .map((a) => parseInt(a, 16));
    // Fragmented metal has broad facets and fine grain. Anchor both in print
    // coordinates so the highlights follow the pigment when the light moves.
    const shimmer = [gr, gg, gb].map((channel, i) =>
      Math.round(channel + (255 - channel) * [0.98, 0.93, 0.76][i]),
    );
    const cell = 119 / side;
    let seed = 9132;
    for (let j = 0; j < side; j++) {
      const y = (j + 0.5) / side - 0.5;
      for (let i = 0; i < side; i++) {
        const x = (i + 0.5) / side - 0.5;
        const rr = 2 * Math.sqrt(x * x + y * y);
        const pos = clamp(100 * (y + 0.5) + 32 * (1 - rr), 0, 99.999),
          k = pos | 0;
        const angle = (angles[k] + (angles[k + 1] - angles[k]) * (pos - k)) * (1.62 - 0.92 * rr);
        const c = Math.cos(angle),
          s = Math.sin(angle);
        const px = clamp((x * c - y * s) * dip.size + dip.x, 0, w - 1.01);
        const py = clamp((x * s + y * c) * dip.size + dip.y, 0, h - 1.01);
        const ix = px | 0,
          iy = py | 0,
          ax = px - ix,
          ay = py - iy,
          t = (iy * w + ix) * 4,
          p = (j * side + i) * 4;
        for (let m = 0; m < 3; m++) {
          const a = t + m,
            b = a + w * 4;
          pixels[p + m] =
            ((1 - ax) * src[a] + ax * src[a + 4]) * (1 - ay) +
            ((1 - ax) * src[b] + ax * src[b + 4]) * ay;
        }
        pixels[p + 3] = 255;
        const dr = pixels[p] - gr,
          dg = pixels[p + 1] - gg,
          db = pixels[p + 2] - gb;
        if (
          dr * dr + dg * dg + db * db < 3800 &&
          (bath.palette === -2 || pixels[p + 1] - pixels[p + 2] > 28)
        ) {
          seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
          const fleck = seed / 4294967296;
          const u = (i + j * 0.38) * cell,
            v = (j - i * 0.16) * cell;
          const slant = (u % 1) + (v % 1) > 1 ? 1 : 0;
          const facet = Math.imul(Math.floor(u) * 243 + 2 * Math.floor(v) + slant, 0x9e3779b1) >>> 0;
          const slope = facet / 4294967296;
          const flash =
            12 * Math.cos((x * 3 + y * 1.7) * Math.PI) + (slope - 0.39) * 51 + (fleck - 0.44) * 68;
          for (let n = 0; n < 3; n++) {
            pixels[p + n] += flash;
            foil.data[p + n] = shimmer[n];
          }
          foil.data[p + 3] = 28 + slope * slope * 186 + fleck * 74;
        }
      }
    }
    ctx.putImageData(out, 0, 0);
    mg.putImageData(foil, 0, 0);
    return { dest, metal, cache: canvas(side, side), light: null };
  }
  function lightPattern(pattern, light = 0) {
    const { cache, dest, metal } = pattern;
    light = Math.round(light * 30) / 30;
    if (light === pattern.light) return cache;
    pattern.light = light;
    const c = cache.getContext('2d'),
      size = cache.width;
    c.globalCompositeOperation = 'copy';
    c.drawImage(metal, 0, 0);
    const a = light * 0.57 * size;
    const shine = c.createLinearGradient(a, 0, a + size * 0.87, size * 0.37);
    for (const [u, opacity] of [
      [0, 0],
      [0.23, 0.12],
      [0.34, 0.04],
      [0.44, 0.56],
      [0.48, 1],
      [0.54, 0.84],
      [0.59, 0.23],
      [0.62, 0.49],
      [0.7, 0.09],
      [1, 0],
    ])
      shine.addColorStop(u, 'rgba(255,255,255,' + opacity + ')');
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = shine;
    c.fillRect(0, 0, size, size);
    c.globalCompositeOperation = 'destination-over';
    c.drawImage(dest, 0, 0);
    c.globalCompositeOperation = 'source-over';
    return cache;
  }
  function paper(g, w, h) {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#fff9ed');
    grad.addColorStop(0.5, '#f8efdf');
    grad.addColorStop(1, '#ebdcc6');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    let seed = 23;
    function rand() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < (w * h) / 22; i++) {
      g.fillStyle = i % 2 ? '#803f1510' : '#ffffff3f';
      g.fillRect(rand() * w, rand() * h, 1 + rand() * 3, 1);
    }
  }
  function object(g, x, y, scale, angle, kind, pattern, stamp, light = 0, season) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(scale, scale);
    g.translate(-500, -700);
    RippleArt.draw(g, kind, pattern, stamp, light, season);
    g.restore();
  }
  function compose(canvasEl, work, patterns, view, light = 0, print = false) {
    const g = canvasEl.getContext('2d'),
      w = canvasEl.width,
      h = canvasEl.height;
    g.clearRect(0, 0, w, h);
    const wall = ['wall', 'w1', 'w2'].includes(view);
    if (print && !wall) paper(g, w, h);
    const idx = view === 'w2' || view === 'right' ? 1 : 0;
    const art = (i) => lightPattern(patterns[i], light);
    if (wall) {
      const wh = Math.min(w, (h * 9) / 19.5),
        hh = (wh * 19.5) / 9,
        s = art(idx),
        a = s.width * 0.96,
        b = (a * wh) / hh;
      g.save();
      g.translate((w - wh) / 2, (h - hh) / 2);
      g.beginPath();
      g.roundRect(0, 0, wh, hh, print ? 0 : wh * 0.09);
      g.clip();
      g.drawImage(s, (s.width - b) / 2, (s.height - a) / 2, b, a, 0, 0, wh, hh);
      g.restore();
      return;
    }
    if (view === 'both') {
      const tall = w / h < 0.93;
      const scale = Math.min(w / (tall ? 1600 : 2050), h / (tall ? 2280 : 1510));
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1;
        object(
          g,
          w / 2 + side * scale * (tall ? 280 : 500),
          h / 2 + side * scale * (tall ? 414 : 0),
          scale,
          -side * (tall ? 0.39 : 0.18),
          'fan',
          art(i),
          work.stamps[i],
          light,
          work.season,
        );
      }
    } else
      object(
        g,
        w / 2,
        h / 2,
        Math.min(w / 1020, h / 1440),
        work.kind === 'fan' ? -0.045 : 0,
        work.kind,
        art(idx),
        work.stamps[idx],
        light,
        work.season,
      );
  }
  function output(work, patterns, view, small = false) {
    const c = small
      ? canvas(405, 540)
      : view === 'both'
        ? canvas(2160, 1620)
        : view === 'one' || view === 'left' || view === 'right'
          ? canvas(1440, 1920)
          : canvas(1170, 2535);
    compose(c, work, patterns, view, 0, true);
    return c;
  }
  function guide(g, kind, dip, progress, angle, wet = null, season) {
    const { x, y, size } = dip;
    const r = size / 2;
    const wave = y - r + size * progress;
    g.save();
    g.fillStyle = '#120e044a';
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    g.save();
    RippleArt.clip(g, kind, x, y, size, season);
    g.clearRect(x - r, y - r, size, size);
    if (progress > 0) {
      if (wet) {
        g.save();
        g.beginPath();
        g.rect(x - r, y - r, size, size * progress);
        g.clip();
        g.drawImage(wet, x - r, y - r, size, size);
        g.restore();
      }
      g.fillStyle = 'rgba(255,243,218,.49)';
      g.fillRect(x - r, wave, size, size);
      g.lineWidth = 3;
      g.strokeStyle = '#fff3cfed';
      g.beginPath();
      for (let u = -r; u <= r; u += 2) g.lineTo(x + u, wave + 3 * Math.sin(0.04 * u + progress * 25));
      g.stroke();
    }
    g.restore();
    RippleArt.guide(g, kind, x, y, size, season, angle);
    g.restore();
  }
  window.RipplePrint = { canvas, transfer, lightPattern, compose, output, guide, object, paper };
})();
