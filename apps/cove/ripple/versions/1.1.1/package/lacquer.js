// The paint stays in material coordinates between deposits. Advecting an inverse
// map instead of the image keeps fine metallic seams sharp as the bath settles.
(() => {
  'use strict';

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const blend = (a, b, t) => a.map((v, k) => mix(v, b[k], t));
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  function random(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function interpolate(a, i, stride, x, y) {
    return mix(mix(a[i], a[i + 1], x), mix(a[i + stride], a[i + stride + 1], x), y);
  }

  function noiseField(rand) {
    const grid = new Float32Array(129 * 129);
    for (let j = 0; j < 128; j++) {
      const row = j * 129;
      for (let i = 0; i < 128; i++) grid[row + i] = rand() * 2 - 1;
      grid[row + 128] = grid[row];
    }
    grid.set(grid.subarray(0, 129), 128 * 129);
    return (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y);
      const u = x - i,
        v = y - j;
      return interpolate(
        grid,
        (i & 127) + (j & 127) * 129,
        129,
        u * u * (3 - 2 * u),
        v * v * (3 - 2 * v),
      );
    };
  }

  // Layers of pigment, including a few much thinner folds of beaten metal.
  // The three-colour bath uses only mixtures of its two pigments and metal.
  function strata(colors, noise) {
    const dark = colors[0],
      pale = colors[Math.min(2, colors.length - 2)];
    const mid = colors.length > 3 ? colors[1] : blend(dark, pale, 0.56);
    const accent = colors.length > 4 ? colors[3] : dark;
    const pigments = [dark, mid, pale, accent, colors.at(-1)];
    const bands = [
      [0, 0],
      [0.067, 4],
      [0.071, 0],
      [0.082, 1],
      [0.177, 2],
      [0.182, 1],
      [0.22, 4],
      [0.233, 2],
      [0.313, 3],
      [0.354, 2],
      [0.367, 3],
      [0.37, 2],
      [0.446, 1],
      [0.53, 0],
      [0.546, 4],
      [0.56, 0],
      [0.692, 4],
      [0.695, 0],
      [0.708, 1],
      [0.762, 2],
      [0.83, 4],
      [0.833, 2],
      [0.85, 1],
      [0.965, 0],
      [0.98, 1],
      [0.985, 0],
      [1],
    ];
    const strip = new Float64Array((8192 + 1) * 4);
    for (let i = 0, b = 0; i < 4096; i++) {
      const t = i / 4096;
      while (t >= bands[b + 1][0]) b++;
      const [start, ink] = bands[b];
      const distance = Math.min(t - start, bands[b + 1][0] - t);
      const veins = noise(t * 32, 22) * 0.12 + noise(t * 90, 9) * 0.073 + noise(t * 440, 39) * 0.05;
      const shade = noise(t * 118, 0) * 4 + noise(t * 580, 6) * 3 + noise(t * 1110, 9) * 2;
      const bleed = clamp(0.09 + veins + 0.22 * Math.exp(-distance * 175), 0, 0.52);
      const tint = ink === 4 ? pigments[ink] : blend(pigments[ink], ink === 2 ? mid : pale, bleed);
      for (let k = 0; k < 3; k++) {
        strip[4 * (i + 1) + k] = tint[k] + shade + (distance < 0.0014 ? 15 : 0);
      }
      strip[4 * (i + 1) + 3] = ink === 4 ? 1 : 0;
    }
    // Integrate a repeated strip once. The finite differences of this table
    // average a narrow band over each pixel even inside a tight fold.
    strip.copyWithin(4097 * 4, 4, 4097 * 4);
    for (let k = 4; k < strip.length; k++) strip[k] += strip[k - 4];
    return strip;
  }

  function fillBath(image, colors, seed, empty) {
    const { width, height, data } = image;
    const rand = random(seed),
      noise = noiseField(rand);
    const strip = strata(colors, noise);
    const scale = Math.min(width, height);
    const sx = (width / scale) * 0.76,
      sy = height / scale;
    const paper = colors[Math.min(2, colors.length - 2)];
    const curls = [
      [0.16, 0.23, 2.9, 0.027],
      [0.3, 0.85, -2.56, 0.044],
      [0.58, 0.18, -2.46, 0.031],
      [0.75, 0.68, 3.54, 0.048],
      [0.95, 0.36, -2.8, 0.031],
      [0.36, 0.44, 0.86, 0.033],
      [0.07, 0.64, 1.7, 0.028],
      [0.9, 0.95, -1.6, 0.026],
    ].map(([x, y, angle, area]) => [
      sx * (x + (rand() - 0.5) * 0.1),
      sy * (y + (rand() - 0.5) * 0.1),
      angle * (0.94 + rand() * 0.46),
      1 / (area * (0.85 + rand() * 0.36)),
    ]);
    const phase = rand();
    const previous = new Float64Array(width);
    for (let j = 0, p = 0; j < height; j++) {
      for (let i = 0; i < width; i++, p += 4) {
        const u = i / scale,
          v = j / scale;
        const fog = noise(u * 7, v * 7) * 6;
        let glint = fog + (rand() - 0.5) * 6;
        data[p + 3] = 255;
        if (empty) {
          for (let c = 0; c < 3; c++) data[p + c] = paper[c] + glint * 0.52;
          continue;
        }
        const ripple =
          noise(u * 8, v * 8) * 0.01 + noise(u * 23, v * 23) * 0.0022 + noise(u * 80, v * 80) * 0.00045;
        let x = u * 0.76 + ripple,
          y = v + ripple;
        for (let n = 0; n < curls.length; n++) {
          const curl = curls[n],
            a = x - curl[0],
            b = y - curl[1];
          const d = (a * a + b * b) * curl[3];
          if (d > 10) continue;
          const angle = curl[2] * Math.exp(-d);
          const cs = Math.cos(angle),
            sn = Math.sin(angle);
          x = curl[0] + a * cs - b * sn;
          y = curl[1] + a * sn + b * cs;
        }
        const f =
          phase +
          1.32 *
            (y +
              0.094 * Math.sin(x * 7.8 + 0.48) +
              0.106 * noise(x * 3.16, y * 2.48 + 24) +
              0.027 * noise(x * 5.5, y * 6.1) +
              0.007 * noise(x * 12, y * 13) +
              0.0018 * noise(x * 31, y * 33));
        const grad = Math.max(i ? Math.abs(f - previous[i - 1]) : 0, j ? Math.abs(f - previous[i]) : 0);
        previous[i] = f;
        const radius = clamp(Math.round(grad * 2100), 1, 256);
        const start = ((Math.floor(f * 4096) - radius) & 4095) * 4;
        const span = radius * 2,
          end = start + span * 4;
        const metal = (strip[end + 3] - strip[start + 3]) / span;
        if (metal > 0) {
          glint +=
            metal *
            (26 * Math.sin(u * 26 + v * 13) + 35 * noise(u * 72, v * 76) + (rand() - 0.4) * 145);
        }
        glint += 8 * noise(f * 82, x * 14) + 6 * noise(f * 280, y * 25);
        for (let c = 0; c < 3; c++) {
          data[p + c] = (strip[end + c] - strip[start + c]) / span + glint;
        }
      }
    }
  }

  function sample(src, width, height, sx, sy, data, p) {
    const x = clamp(sx, 0, width - 1.00001),
      y = clamp(sy, 0, height - 1.00001);
    const ix = Math.floor(x),
      iy = Math.floor(y);
    const h = 4 * (ix + width * iy),
      line = 4 * width;
    const tx = x - ix,
      ty = y - iy;
    for (let k = h; k < h + 3; k++) {
      data[p++] = mix(mix(src[k], src[k + 4], tx), mix(src[k + line], src[k + line + 4], tx), ty);
    }
  }

  // A tightly combed thread may be many times narrower than a screen pixel.
  // Average the source along the compressed axis to avoid flickering seams.
  function thread(src, width, height, sx, sy, du, dv, data, p) {
    const count = Math.min(12, Math.ceil(Math.max(Math.abs(du), Math.abs(dv))));
    let red = 0,
      green = 0,
      blue = 0;
    for (let n = 0; n < count; n++) {
      const offset = (n + 0.5) / count - 0.5;
      const x = clamp(Math.round(sx + du * offset), 0, width - 1);
      const y = clamp(Math.round(sy + dv * offset), 0, height - 1);
      const k = (x + width * y) * 4;
      red += src[k];
      green += src[k + 1];
      blue += src[k + 2];
    }
    data[p] = red / count;
    data[p + 1] = green / count;
    data[p + 2] = blue / count;
  }

  window.Lacquer = class Lacquer {
    constructor(width, height, colors, seed, empty = false) {
      this.canvas = document.createElement('canvas');
      this.canvas.width = width;
      this.canvas.height = height;
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.colors = colors.map(rgb);
      this.seed = seed;
      this.base = this.ctx.createImageData(width, height);
      this.frame = this.ctx.createImageData(width, height);
      fillBath(this.base, this.colors, seed, empty);
      this.ctx.putImageData(this.base, 0, 0);

      this.scale = Math.min(width, height);
      this.cell = Math.max(2, this.scale / 160);
      this.cols = Math.ceil(width / this.cell) + 1;
      this.rows = Math.ceil(height / this.cell) + 1;
      const field = () => new Float32Array(this.cols * this.rows);
      this.dx = field();
      this.dy = field();
      this.vx = field();
      this.vy = field();
      this.a = field();
      this.b = field();
      this.pressure = field();
      this.divergence = field();
      this.ttl = 0;
      this.travel = 0;
      this.warped = false;
      this.dirty = false;
    }

    snapshot() {
      const { base, dx, dy, vx, vy, seed, ttl, travel } = this;
      const state = { base, seed, ttl, travel, colors: this.colors };
      if (this.warped) Object.assign(state, { dx: dx.slice(), dy: dy.slice() });
      if (ttl) Object.assign(state, { vx: vx.slice(), vy: vy.slice() });
      return state;
    }

    restore(state) {
      this.base = state.base;
      this.seed = state.seed;
      this.ttl = state.ttl;
      this.travel = state.travel;
      this.warped = Boolean(state.dx);
      this.dirty = this.warped;
      this.colors = state.colors;
      for (const key of ['dx', 'dy', 'vx', 'vy']) {
        if (state[key]) this[key].set(state[key]);
        else this[key].fill(0);
      }
      this.present();
    }

    present() {
      this.ctx.putImageData(this.pixels(), 0, 0);
    }

    // Rebuilding a saved work can skip intermediate frames. Keep every flow
    // update, but resample only for a deposit, rebase, or visible frame.
    pixels() {
      const { dx, dy, cols, cell, base, frame } = this;
      if (!this.warped) return base;
      if (!this.dirty) return frame;
      const { width, height, data } = frame;
      for (let j = 0, p = 0; j < height; j++) {
        const y = Math.floor(j / cell),
          t = j / cell - y;
        for (let i = 0, x = 0; i < width; x++) {
          const g = cols * y + x,
            h = g + cols;
          const ox = mix(dx[g], dx[h], t),
            oy = mix(dy[g], dy[h], t);
          const ux = 1 + mix(dx[g + 1], dx[h + 1], t) - ox;
          const uy = mix(dy[g + 1], dy[h + 1], t) - oy;
          const vx = dx[h] - dx[g],
            vy = 1 + dy[h] - dy[g];
          const ax = Math.max(Math.abs(ux), Math.abs(uy)),
            ay = Math.max(Math.abs(vx), Math.abs(vy));
          const end = Math.min(width, Math.ceil((x + 1) * cell));
          for (; i < end; i++, p += 4) {
            const d = i - x * cell;
            const sx = (x + ox) * cell + d * ux,
              sy = j + oy * cell + d * uy;
            if (ax > 2 || ay > 2) {
              thread(base.data, width, height, sx, sy, ax > ay ? ux : vx, ax > ay ? uy : vy, data, p);
            } else {
              sample(base.data, width, height, sx, sy, data, p);
            }
            data[p + 3] = 255;
          }
        }
      }
      this.dirty = false;
      return frame;
    }

    // Rebase occasionally to keep tightly folded coordinates well resolved.
    flatten() {
      if (!this.warped) return;
      this.base = this.pixels();
      this.frame = this.ctx.createImageData(this.base.width, this.base.height);
      this.dx.fill(0);
      this.dy.fill(0);
      this.travel = 0;
      this.warped = false;
    }

    drop(x, y, radius, index, present = true) {
      if (!(radius > 0) || !this.colors[index]) return;
      const src = this.pixels();
      const { width, height } = src;
      const next = this.ctx.createImageData(width, height);
      const data = next.data,
        color = this.colors[index],
        gold = index === this.colors.length - 1;
      const rand = random(this.seed++),
        noise = noiseField(rand);
      const r2 = radius * radius;
      for (let j = 0, p = 0; j < height; j++) {
        const v = j - y;
        for (let i = 0; i < width; i++, p += 4) {
          const u = i - x,
            d2 = u * u + v * v;
          let area = r2;
          if (d2 < r2 * 9) {
            const f = u / radius,
              g = v / radius;
            area *=
              1 + (1 - d2 / (r2 * 9)) ** 2 * (0.135 * noise(f * 2, g * 2) + 0.04 * noise(f * 6, g * 6));
          }
          if (d2 < area) {
            const r = Math.sqrt(d2 / area);
            const ring = r + 0.035 * noise((u / radius) * 3, (v / radius) * 3);
            const rim = r > 0.975 ? 34 : ring > 0.935 ? -18 : ring > 0.913 ? 13 : 0;
            let shade =
              rim + 9 * noise(u * 0.055, v * 0.055) + 3.5 * Math.cos(ring * 40) + (rand() - 0.5) * 5;
            if (gold)
              shade +=
                Math.cos(u * 0.09 + v * 0.04) * 25 +
                noise(i * 0.19, j * 0.19) * 30 +
                (rand() - 0.42) * 106;
            for (let c = 0; c < 3; c++) data[p + c] = color[c] + shade;
          } else {
            // Preserve the area of each displaced annulus outside the drop.
            const q = Math.sqrt(1 - area / d2);
            sample(src.data, width, height, x + u * q, y + v * q, data, p);
          }
          data[p + 3] = 255;
        }
      }
      this.base = next;
      this.dx.fill(0);
      this.dy.fill(0);
      this.travel = 0;
      this.warped = false;
      const { vx, vy, cols, rows, cell } = this;
      for (let j = 0, p = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++, p++) {
          const u = i - x / cell,
            v = j - y / cell;
          const d = ((u * u + v * v) * cell * cell) / r2;
          const speed = 0.057 * Math.exp(-d * 0.34);
          const spin = noise((u * cell) / radius, (v * cell) / radius) * 0.054 * Math.exp(-d * 0.24);
          vx[p] = clamp(vx[p] + u * speed + v * spin, -1.5, 1.5);
          vy[p] = clamp(vy[p] + v * speed - u * spin, -1.5, 1.5);
        }
      }
      this.ttl = 40;
      if (present) this.present();
    }

    stroke(x0, y0, x1, y1, type, present = true) {
      const swirl = type === 'swirl';
      let ux = x1 - x0,
        uy = y1 - y0;
      if (ux === 0 && uy === 0) ux = this.scale * 0.083;
      const length = Math.hypot(ux, uy);
      const steps = Math.ceil(length / (0.024 * this.scale));
      const { cols, rows, cell, vx, vy, dx, dy, a, b } = this;
      const r = (this.scale / cell) * (swirl ? 0.31 : 0.248);
      const ex = ux / length,
        ey = uy / length,
        stride = length / (steps * cell);
      const angle = ((Math.abs(ex) > 0.24 ? Math.sign(ex) : -Math.sign(ey)) * 3.5 * stride) / r;
      for (let n = 0; n < steps; n++) {
        const cx = (x0 + (ux * (n + 0.5)) / steps) / cell,
          cy = (y0 + (uy * (n + 0.5)) / steps) / cell;
        const xMin = Math.max(0, Math.floor(cx - r)),
          xMax = Math.min(cols, Math.ceil(cx + r));
        const yMin = Math.max(0, Math.floor(cy - r)),
          yMax = Math.min(rows, Math.ceil(cy + r));
        for (let j = yMin; j < yMax; j++) {
          for (let i = xMin; i < xMax; i++) {
            const p = j * cols + i;
            const u = i - cx,
              v = j - cy;
            const falloff = Math.max(0, 1 - (u * u + v * v) / (r * r));
            let fx, fy;
            if (swirl) {
              const rotation = angle * falloff ** 3;
              const cosine = 1 - Math.cos(rotation),
                sine = Math.sin(rotation);
              fx = u * cosine - v * sine;
              fy = v * cosine + u * sine;
            } else {
              // Curl of a compact comb-shaped stream function. Pigment between
              // adjacent teeth folds back toward the wake of the comb.
              const along = (u * ex + v * ey) / r,
                across = (v * ex - u * ey) / r;
              const plume = 0.52 * across + (0.52 * Math.sin(across * 32)) / 32;
              const s = stride * falloff * falloff;
              const f = s * (falloff * (0.52 + 0.52 * Math.cos(across * 32)) - 6 * plume * across);
              const g = s * 6 * plume * along;
              fx = ex * f - ey * g;
              fy = ey * f + ex * g;
            }
            const x = clamp(i - fx, 0, cols - 1.00001),
              y = clamp(j - fy, 0, rows - 1.00001);
            const ix = Math.floor(x),
              iy = Math.floor(y),
              h = iy * cols + ix;
            a[p] = x - i + interpolate(dx, h, cols, x - ix, y - iy);
            b[p] = y - j + interpolate(dy, h, cols, x - ix, y - iy);
            vx[p] = clamp(vx[p] + fx * 0.055, -1.1, 1.1);
            vy[p] = clamp(vy[p] + fy * 0.055, -1.1, 1.1);
          }
        }
        for (let j = yMin; j < yMax; j++) {
          const start = j * cols + xMin,
            end = j * cols + xMax;
          dx.set(a.subarray(start, end), start);
          dy.set(b.subarray(start, end), start);
        }
      }
      this.ttl = 40;
      this.travel += length / this.scale;
      this.warped = this.dirty = true;
      if (this.travel > 0.44) this.flatten();
      if (present) this.present();
    }

    // Fixed 24 Hz step. Advect velocity, diffuse, then project away divergence.
    // The pressure relaxation is intentionally finite so a new deposit can
    // spread briefly before surface drag carries the surrounding paint to rest.
    tick() {
      return this.advance(1);
    }

    // During replay, skip drawing intermediate frames without skipping physics.
    advance(count, present = true) {
      if (!this.ttl || !Number.isInteger(count) || count < 1) return false;
      const steps = Math.min(count, this.ttl);
      for (let i = 0; i < steps; i++) this.move();
      this.ttl -= steps;
      this.warped = this.dirty = true;
      if (!this.ttl) {
        this.vx.fill(0);
        this.vy.fill(0);
        this.flatten();
      }
      if (present) this.present();
      return true;
    }

    move() {
      const { cols: w, rows: h, dx, dy, vx, vy, a, b, divergence, pressure } = this;
      for (let j = 0, p = 0; j < h; j++) {
        for (let i = 0; i < w; i++, p++) {
          const x = clamp(i - vx[p], 0, w - 1.00001),
            y = clamp(j - vy[p], 0, h - 1.00001);
          const ix = Math.floor(x),
            iy = Math.floor(y),
            k = ix + iy * w;
          const tx = x - ix,
            ty = y - iy;
          a[p] = interpolate(vx, k, w, tx, ty);
          b[p] = interpolate(vy, k, w, tx, ty);
          divergence[p] = x - i + interpolate(dx, k, w, tx, ty);
          pressure[p] = y - j + interpolate(dy, k, w, tx, ty);
        }
      }
      dx.set(divergence);
      dy.set(pressure);
      pressure.fill(0);
      const stop = w * (h - 1);
      for (let j = w; j < stop; j += w) {
        for (let p = j + 1; p < j + w - 1; p++) {
          vx[p] = 0.775 * a[p] + 0.03 * (a[p - 1] + a[p + 1] + a[p - w] + a[p + w]);
          vy[p] = 0.775 * b[p] + 0.03 * (b[p - 1] + b[p + 1] + b[p - w] + b[p + w]);
        }
      }
      vx.fill(0, 0, w);
      vy.fill(0, 0, w);
      vx.fill(0, stop);
      vy.fill(0, stop);
      for (let j = w; j < stop; j += w) {
        vx[j] = vx[j + w - 1] = vy[j] = vy[j + w - 1] = 0;
      }
      for (let j = w; j < stop; j += w) {
        for (let p = j + 1; p < j + w - 1; p++) {
          divergence[p] = -0.5 * (vx[p + 1] - vx[p - 1] + vy[p + w] - vy[p - w]);
        }
      }
      for (let pass = 0; pass < 6; pass++) {
        for (let j = w; j < stop; j += w) {
          for (let p = j + 1; p < j + w - 1; p++) {
            pressure[p] =
              0.25 *
              (divergence[p] + pressure[p - 1] + pressure[p + 1] + pressure[p - w] + pressure[p + w]);
          }
        }
      }
      for (let j = w; j < stop; j += w) {
        for (let p = j + 1; p < j + w - 1; p++) {
          vx[p] -= 0.5 * (pressure[p + 1] - pressure[p - 1]);
          vy[p] -= 0.5 * (pressure[p + w] - pressure[p - w]);
        }
      }
    }
  };
})();
