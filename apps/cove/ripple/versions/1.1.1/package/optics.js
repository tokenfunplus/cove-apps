(() => {
  'use strict';
  // Project the slope of a moving wave packet into the actual bath. The
  // surface lens remains separate from pigment, undo snapshots and prints.
  function refract(ctx, source, x, y, amount, phase, scale) {
    const { data: src, width, height } = source;
    const front = amount + scale * (6 + 102 * phase - 24 * phase * phase);
    const length = scale * (8 + phase * 5);
    const outer = Math.ceil(front + length * 1.25);
    const x0 = Math.max(0, x - outer),
      y0 = Math.max(0, y - outer);
    const w = Math.min(width, x + outer + 1) - x0,
      h = Math.min(height, y + outer + 1) - y0;
    const patch = ctx.createImageData(w, h),
      dst = patch.data;
    const amplitude = (1 - phase) * (1 - phase) * Math.min(1, 0.3 + phase * 10);
    const stride = 4 * width;
    for (let j = 0, o = 0; j < h; j++) {
      const v = (j + y0 - y) * 1.09;
      for (let i = 0; i < w; i++, o += 4) {
        const u = i + x0 - x;
        const r = Math.sqrt(u * u + v * v);
        const distance = (r - front) / length;
        if (distance > 1.2 || distance < -3.2 || r < 1) continue;
        const slope =
          amplitude * Math.cos(2 * Math.PI * distance) * Math.exp(-0.6 * (distance + 0.85) ** 2);
        const move = (3.5 * scale * slope) / r;
        const px = Math.max(0, Math.min(width - 1.001, i + x0 - u * move));
        const py = Math.max(0, Math.min(height - 1.001, j + y0 - v * move));
        const ix = px | 0,
          iy = py | 0,
          fx = px - ix,
          fy = py - iy;
        const a = 4 * (ix + iy * width);
        const highlight = (slope * (u * 0.65 + v * 0.76)) / r;
        const shine = highlight * 35 + Math.max(0, highlight) ** 4 * 150;
        for (let k = 0; k < 3; k++) {
          const p = a + k,
            q = p + stride;
          dst[o + k] =
            (src[p] * (1 - fx) + src[p + 4] * fx) * (1 - fy) +
            (src[q] * (1 - fx) + src[q + 4] * fx) * fy +
            shine;
        }
        dst[o + 3] = 255 * Math.min(1, Math.abs(slope) * 9);
      }
    }
    ctx.putImageData(patch, x0, y0);
  }
  window.RippleOptics = { refract };
})();
