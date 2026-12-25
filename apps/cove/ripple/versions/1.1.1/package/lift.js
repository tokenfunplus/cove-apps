// The bath, silk and foil all come from the actual print. The lift uses only
// normalized time, so a slow display and an offline movie see the same motion.
(() => {
  'use strict';
  const { canvas, compose, paper, object, lightPattern } = RipplePrint;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const ease = (lo, hi, t) => {
    const v = clamp((t - lo) / (hi - lo), 0, 1);
    return v * v * (3 - 2 * v);
  };
  const tau = Math.PI * 2;
  // Local centers and scale of each lacquered face within the 1000 x 1400
  // mounts in RippleArt. Water and glints never decorate the empty cutouts.
  const mounts = {
    fan: [500, 448, 0.8, 0],
    bookmark: [523, 778, 1.02, 0.14],
    pin: [438, 334, 0.537, -0.185],
    lantern: [500, 623, 0.84, 0],
    case: [500, 698, 1.205, 0],
  };

  function surface(bath, width, height) {
    // Sample a low-resolution wave field, then refract the original paint
    // through its normals. The projection foreshortens circles on the water.
    const density = Math.min(1, Math.sqrt(470000 / (width * height)));
    const w = Math.max(2, Math.round(width * density));
    const h = Math.max(2, Math.round(height * density));
    const sheet = canvas(w, h);
    const g = sheet.getContext('2d', { willReadFrequently: true });
    const zoom = Math.max(w / bath.width, h / bath.height);
    const bw = bath.width * zoom,
      bh = bath.height * zoom;
    g.drawImage(bath, (w - bw) / 2, (h - bh) / 2, bw, bh);
    const pigment = g.getImageData(0, 0, w, h).data;
    const frame = g.createImageData(w, h);
    const data = frame.data,
      scale = Math.min(w, h);
    const step = 4,
      size = 1 + Math.ceil(w / step);
    const row = () => new Float32Array(size * 3);
    let above = row(),
      below = row();

    function normals(line, y, center, time, sources) {
      const v = (y - center) / scale;
      for (let i = 0; i < size; i++) {
        const u = (i * step) / scale;
        let nx = 0.1 * Math.sin(16 * u + v * 14 + time * 11);
        let ny = 0.12 * Math.sin(11 * u + 38 * v - time * 18);
        for (const x of sources) {
          const dx = u - (x * w) / scale,
            dy = v * 2.25;
          const r = Math.sqrt(dx * dx + dy * dy + 0.0008);
          const falloff = 1 / (1 + 4.8 * r * r);
          const slope =
            falloff *
            (0.61 * Math.sin(72 * r - time * 54) + 0.28 * Math.sin(123 * r - time * 78 + u * 3));
          nx += (slope * dx) / r;
          ny += (slope * dy) / r;
        }
        const glint = Math.max(0, 0.94 - (nx + 0.24) ** 2 - (ny + 0.66) ** 2);
        line[3 * i] = nx * scale * 0.024;
        line[3 * i + 1] = ny * scale * 0.019;
        line[3 * i + 2] = glint ** 8 * 260 - 43 * ny + 12 * nx;
      }
    }
    return (time, level, sources) => {
      normals(below, 0, level * h, time, sources);
      for (let y = 0, p = 0; y < h; y++) {
        if (y % step === 0) {
          const swap = above;
          above = below;
          below = swap;
          normals(below, y + step, level * h, time, sources);
        }
        const f = (y % step) / step;
        let x = 0;
        for (let i = 0; x < w; i += 3) {
          let sx = x + above[i] * (1 - f) + below[i] * f;
          let sy = y + above[i + 1] * (1 - f) + below[i + 1] * f;
          let light = above[i + 2] * (1 - f) + below[i + 2] * f;
          const dx = 1 + (x + above[i + 3] * (1 - f) + below[i + 3] * f - sx) / step;
          const dy = (y + above[i + 4] * (1 - f) + below[i + 4] * f - sy) / step;
          const dl = (above[i + 5] * (1 - f) + below[i + 5] * f - light) / step;
          const end = Math.min(x + step, w);
          for (; x < end; x++, p += 4, sx += dx, sy += dy, light += dl) {
            const px = clamp(sx, 0, w - 1.001),
              py = clamp(sy, 0, h - 1.001);
            const a = px | 0,
              b = py | 0,
              tx = px - a,
              ty = py - b;
            const k = 4 * (a + w * b),
              j = k + 4 * w;
            for (let c = 0; c < 3; c++) {
              const top = pigment[k + c] * (1 - tx) + pigment[k + c + 4] * tx;
              const bottom = pigment[j + c] * (1 - tx) + pigment[j + c + 4] * tx;
              data[p + c] = (top * (1 - ty) + bottom * ty) * 0.74 + light + c * 4;
            }
            data[p + 3] = 255;
          }
        }
      }
      g.putImageData(frame, 0, 0);
      return sheet;
    };
  }

  // Pick actual patches of foil and wet surface once, including the camera
  // cutout on the phone case and the narrow lobes of the flower.
  function details(work, pattern, index) {
    const size = 144;
    const mask = canvas(size, size);
    const g = mask.getContext('2d', { willReadFrequently: true });
    RippleArt.clip(g, work.kind, size / 2, size / 2, size, work.season);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, size, size);
    const shape = g.getImageData(0, 0, size, size).data;
    g.clearRect(0, 0, size, size);
    g.drawImage(pattern.metal, 0, 0, size, size);
    const metal = g.getImageData(0, 0, size, size).data;
    let seed = work.bath.seed + index * 401;
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const beads = [],
      sparks = [];
    for (let j = 0; j < 1300 && (beads.length < 17 || sparks.length < 21); j++) {
      const i = Math.floor(random() * size * size);
      if (shape[4 * i + 3] < 240) continue;
      const x = (((i % size) + 0.5) / size - 0.5) * 1000;
      const y = ((Math.floor(i / size) + 0.5) / size - 0.5) * 1000;
      if (metal[4 * i + 3] > 65 && sparks.length < 21) {
        sparks.push({ x, y, r: 5 + random() * 15 });
      }
      if (beads.length < 17) {
        const r = 3.5 + 12 * random() ** 2;
        beads.push({ x, y, r, release: random() * 0.18, phase: random() * tau });
      }
    }
    // The last wet pixel in a column is the edge where a bead can detach.
    const edge = [];
    for (const fraction of [-0.22, 0.14, 0.31]) {
      const u = fraction * (work.kind === 'bookmark' ? 0.38 : work.kind === 'case' ? 0.55 : 1);
      const column = Math.floor((u + 0.5) * size);
      let row = size - 1;
      while (row && shape[(row * size + column) * 4 + 3] < 240) row--;
      if (!row) continue;
      const late = work.kind === 'case' || work.kind === 'bookmark' ? 0.09 : 0;
      const release = 0.51 + late + edge.length * 0.047 + random() * 0.019;
      edge.push({ x: u * 1000, y: (row / size - 0.5) * 1000, release, r: 9 + random() * 7 });
    }
    return { beads, sparks, edge };
  }

  function drop(g, x, y, r, stretch) {
    g.save();
    g.translate(x, y);
    g.scale(r, r * stretch);
    g.beginPath();
    g.ellipse(0.14, 0.32, 1.07, 1, 0, 0, tau);
    g.fillStyle = '#25180645';
    g.fill();
    g.beginPath();
    g.arc(0, 0, 1, 0, tau);
    const film = g.createRadialGradient(0.18, 0.37, 0.08, 0, 0, 1);
    film.addColorStop(0, '#fffde9bc');
    film.addColorStop(0.58, '#f3fffc2c');
    film.addColorStop(0.88, '#0c262964');
    film.addColorStop(1, '#c1e4daac');
    g.fillStyle = film;
    g.fill();
    g.fillStyle = '#fffefa';
    g.beginPath();
    g.ellipse(-0.36, -0.5, 0.36, 0.16, -0.62, 0, tau);
    g.fill();
    g.beginPath();
    g.arc(0.12, -0.6, 0.095, 0, tau);
    g.fill();
    g.restore();
  }

  function wetFace(g, work, samples, t, light, angle, timeOffset) {
    const [x, y, size, tilt] = mounts[work.kind];
    g.save();
    g.translate(x - 500, y - 700);
    g.rotate(tilt);
    g.scale(size, size);
    RippleArt.clip(g, work.kind, 0, 0, 1000, work.season);
    const sweep = 765 * light;
    const shine = g.createLinearGradient(sweep - 240, -85, sweep + 240, 85);
    const opacity = ease(0.22, 0.39, t) * (1 - ease(0.72, 0.91, t));
    shine.addColorStop(0, '#ffe7b000');
    shine.addColorStop(0.36, '#fff2c91a');
    shine.addColorStop(0.48, '#fff4ca58');
    shine.addColorStop(0.55, '#fffff737');
    shine.addColorStop(1, '#fff8d200');
    g.globalAlpha = opacity;
    g.fillStyle = shine;
    g.fillRect(-500, -500, 1000, 1000);
    for (const spark of samples.sparks) {
      const q = Math.abs(spark.x + 0.35 * spark.y - sweep) / 165;
      if (q >= 1) continue;
      const r = spark.r * (1 - q * q);
      const halo = g.createRadialGradient(spark.x, spark.y, 0, spark.x, spark.y, r * 1.8);
      halo.addColorStop(0, '#fffdefff');
      halo.addColorStop(0.28, '#fff6bbde');
      halo.addColorStop(1, '#f6ba4900');
      g.fillStyle = halo;
      g.fillRect(spark.x - r * 2, spark.y - r * 2, 4 * r, 4 * r);
      g.beginPath();
      g.moveTo(spark.x - r, spark.y);
      g.lineTo(spark.x + r, spark.y);
      g.moveTo(spark.x, spark.y - 1.4 * r);
      g.lineTo(spark.x, spark.y + 1.4 * r);
      g.strokeStyle = '#fffef8';
      g.lineWidth = 1.85;
      g.stroke();
    }
    // Gravity in the object frame. Beads are initially pinned by surface
    // tension, then accelerate and leave a short wet trace before rolling off.
    g.rotate(-angle - tilt);
    for (const bead of samples.beads) {
      const start = 0.28 + timeOffset + bead.release + bead.y * 0.00019;
      const age = Math.max(0, t - start);
      const a = angle + tilt;
      const x0 = bead.x * Math.cos(a) - bead.y * Math.sin(a);
      const y0 = bead.x * Math.sin(a) + bead.y * Math.cos(a);
      const x = x0 + 9 * Math.sin(bead.phase + 19 * age);
      const y = y0 + age * age * (3200 + bead.r * 257);
      g.globalAlpha = ease(0.19, 0.31, t) * (1 - ease(0.79, 0.93, t));
      const trace = Math.min(115, y - y0);
      if (trace > 2) {
        const trail = g.createLinearGradient(0, y - trace, 0, y);
        trail.addColorStop(0, '#fffffa00');
        trail.addColorStop(1, '#f0fff84f');
        g.beginPath();
        g.moveTo(x0, y - trace);
        g.quadraticCurveTo(x + 3, y - trace * 0.4, x, y);
        g.strokeStyle = trail;
        g.lineWidth = bead.r * 0.6;
        g.stroke();
      }
      drop(g, x, y, bead.r, 1 + Math.min(0.76, age * 2));
    }
    g.restore();
  }

  // Runoff is drawn in screen coordinates, so even tilted fans shed their
  // droplets vertically. The neck thins and breaks before the free fall.
  function runoff(g, kind, edge, t, delay) {
    const [cx, cy, scale, angle] = mounts[kind];
    const frame = g
      .getTransform()
      .translate(cx - 500, cy - 700)
      .rotate((angle * 180) / Math.PI)
      .scale(scale);
    const unit = Math.hypot(frame.a, frame.b);
    g.save();
    g.resetTransform();
    for (const bead of edge) {
      const age = t - bead.release - delay;
      if (age < -0.065 || age > 0.23) continue;
      const anchor = frame.transformPoint(bead);
      const growth = ease(-0.065, -0.008, age);
      const radius = unit * bead.r * growth;
      const distance = Math.max(0, age) ** 2 * g.canvas.height * 21;
      const bottom = anchor.y + unit * 24;
      const y = bottom + radius * growth + distance;
      if (y - 3 * radius > g.canvas.height) continue;
      if (age < 0.024) {
        g.beginPath();
        g.moveTo(anchor.x, bottom - radius * 1.3);
        g.lineTo(anchor.x, y);
        g.lineWidth = radius * (1 - ease(-0.015, 0.024, age));
        g.strokeStyle = '#ebfaffbd';
        g.stroke();
      }
      drop(g, anchor.x, y, radius, 1.46 - 0.33 * ease(0, 0.04, age));
    }
    g.restore();
  }

  function create(work, patterns, bathCanvas) {
    const samples = patterns.map((pattern, i) => details(work, pattern, i));
    const view = work.pair ? 'both' : 'one';
    let subject, backing, water;
    function draw(target, progress, withPaper = false) {
      const t = clamp(progress, 0, 1),
        w = target.width,
        h = target.height;
      if (!w || !h) return;
      if (t === 1) return compose(target, work, patterns, view, 0, withPaper);
      const s = Math.min(w, h),
        W = Math.min(w - 0.08 * s, h * 1.78),
        H = h - 0.09 * s;
      if (!subject || subject.width !== w || subject.height !== h) {
        subject = canvas(w, h);
        water = surface(bathCanvas, W, H);
        backing = null;
      }
      const g = target.getContext('2d'),
        m = subject.getContext('2d');
      if (withPaper && !backing) {
        backing = canvas(w, h);
        paper(backing.getContext('2d'), w, h);
      }
      g.clearRect(0, 0, w, h);
      if (withPaper) g.drawImage(backing, 0, 0);
      m.clearRect(0, 0, w, h);
      const left = (w - W) / 2,
        top = (h - H) / 2 + h * 1.05 * ease(0.35, 0.87, t);
      const level = 0.19 + 0.36 * ease(0.075, 0.65, t);
      const horizon = top + H * level;
      const tall = w / h < 0.93;
      const scale = work.pair
        ? Math.min(w / (tall ? 1600 : 2050), h / (tall ? 2280 : 1510))
        : Math.min(w / 1020, h / 1440);
      const sources = [];
      for (let i = 0; i < patterns.length; i++) {
        const side = work.pair ? i * 2 - 1 : 0;
        const delay = i * 0.055;
        const rise = ease(0.01 + delay, 0.75 + delay, t);
        const settle = Math.sin(ease(0.49, 0.97, t) * Math.PI);
        const x = w / 2 + scale * (side * (tall ? 280 : 500) - 50 * (1 - rise));
        const y = h / 2 + scale * (side * (tall ? 414 : 0) + 220 * (1 - rise) - 26 * settle);
        const k = scale * (0.87 + 0.13 * rise + 0.024 * settle);
        const finalAngle = work.pair ? -side * (tall ? 0.39 : 0.18) : work.kind === 'fan' ? -0.045 : 0;
        const angle = finalAngle + (side || 1) * 0.135 * (1 - rise);
        const light = (ease(0.3 + delay, 0.75 + delay, t) * 2 - 1) * (1 - ease(0.81, 0.99, t));
        sources.push((x - left) / W);
        m.save();
        m.translate(x, y);
        m.scale(k, k * (0.81 + 0.19 * rise));
        m.rotate(angle);
        object(
          m,
          0,
          0,
          1,
          0,
          work.kind,
          lightPattern(patterns[i], light),
          work.stamps[i],
          light,
          work.season,
        );
        const offset = delay + side * (tall ? 0.075 : 0);
        wetFace(m, work, samples[i], t, light, angle, offset);
        runoff(m, work.kind, samples[i].edge, t, offset);
        m.restore();
      }

      const tray = new Path2D();
      tray.roundRect(left, top, W, H, s * 0.09);
      if (top < h + s * 0.04) {
        g.save();
        const rim = g.createLinearGradient(0, top - 0.02 * s, 0, top + 0.02 * s);
        rim.addColorStop(0, '#301409');
        rim.addColorStop(0.34, '#9f5d34');
        rim.addColorStop(0.56, '#361609');
        rim.addColorStop(1, '#522211');
        g.lineWidth = s * 0.03;
        g.strokeStyle = rim;
        g.shadowColor = '#2f160c80';
        g.shadowBlur = s * 0.037;
        g.shadowOffsetY = s * 0.019;
        g.stroke(tray);
        g.shadowColor = 'transparent';
        g.strokeStyle = '#ffda973b';
        g.lineWidth = 0.006 * s;
        g.stroke(tray);
        g.clip(tray);
        g.drawImage(water(t, level, sources), left, top, W, H);
        const reflection = g.createLinearGradient(0, top, 0, top + H);
        reflection.addColorStop(0, '#100d0990');
        reflection.addColorStop(0.065, '#14202115');
        reflection.addColorStop(0.6, '#11180b09');
        reflection.addColorStop(1, '#ffefbb57');
        g.fillStyle = reflection;
        g.fillRect(left, top, W, H);
        g.restore();
      }

      if (horizon < h) {
        // The waterline curves around the rising face. A short refracted
        // continuation below the lip keeps the submerged handle visible.
        const line = new Path2D();
        for (let x = 0; x <= w + 4; x += 4) {
          const u = x / s;
          const y =
            horizon +
            s *
              (0.013 * Math.sin(13 * u + t * 9) +
                0.006 * Math.sin(31 * u - 13 * t) +
                0.0028 * Math.sin(86 * u + 29 * t));
          line.lineTo(x, y);
        }
        const above = new Path2D(line);
        above.lineTo(w + 4, 0);
        above.lineTo(0, 0);
        above.closePath();
        const below = new Path2D(line);
        below.lineTo(w + 4, h);
        below.lineTo(0, h);
        below.closePath();
        g.save();
        g.clip(tray);
        g.clip(below);
        // The lacquer obscures the immersed section exponentially with depth.
        // Refraction displaces the wet edge in the direction of the travelling wave.
        const gap = Math.max(1, Math.ceil(s * 0.005));
        for (let i = -5; i < 45; i++) {
          const y = Math.round(horizon) + gap * i;
          if (y >= h || y < 0) continue;
          const dx = Math.sin(i * 0.32 - t * 28) * s * 0.008;
          g.globalAlpha = Math.min(0.67, 0.66 * Math.exp(-i * 0.078));
          g.drawImage(subject, 0, y - gap * 2, w, gap, dx, y, w, gap);
        }
        g.restore();
        m.save();
        m.globalCompositeOperation = 'source-atop';
        m.lineJoin = 'round';
        const lip = m.createLinearGradient(0, 0, w, 0);
        for (let i = 0; i <= 48; i++) {
          const shimmer = 0.68 + 0.31 * Math.sin(i * 2.8 + t * 38);
          lip.addColorStop(i / 48, 'rgba(255,255,245,' + shimmer + ')');
        }
        for (const [width, color] of [
          [0.036, '#25150869'],
          [0.015, '#fbe3aa77'],
          [0.006, lip],
        ]) {
          m.strokeStyle = color;
          m.lineWidth = s * width;
          m.stroke(line);
        }
        m.restore();
        g.save();
        g.clip(above);
        g.drawImage(subject, 0, 0);
        g.restore();
      } else g.drawImage(subject, 0, 0);
    }
    return { draw };
  }

  window.RippleLift = { create };
})();
