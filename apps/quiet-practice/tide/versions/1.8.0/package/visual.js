// Each backdrop is painted once at display size. Only the light, water and breath move.
function createTideScene(canvas) {
  const themes = {
    ocean: {
      sky: ["#07152f", "#184172", "#627fb4", "#e7adbd", "#ffcca5"],
      light: "#ffd699", water: "#07254b", ridge: "#102d53", haze: "#a39dbc",
      rim: ["#82eeff", "#f6fcff", "#92bcff", "#c2baff"], glass: "#173964",
    },
    aurora: {
      sky: ["#040c25", "#0d2044", "#104c69", "#388c95", "#a9dcca"],
      light: "#75ffec", water: "#081639", ridge: "#0d1d38", haze: "#59849a",
      rim: ["#86ffe3", "#cbfbff", "#7ec6ff", "#d98eff"], glass: "#0e344e",
    },
    ember: {
      sky: ["#140d19", "#371726", "#7f322c", "#ed7840", "#ffc069"],
      light: "#ff8d32", ridge: "#230f1a", haze: "#c54924",
      rim: ["#ffe2ab", "#ffb07b", "#fa7466", "#ffb850"], glass: "#541d20",
    },
    mist: {
      sky: ["#0c262e", "#2e545a", "#7f9e9a", "#b6c5ad", "#f2debd"],
      light: "#fff2c2", ridge: "#14353c", haze: "#d2dcc9",
      rim: ["#b9f4e4", "#fffbd9", "#a3faff", "#94cdb7"], glass: "#245255",
    },
    moon: {
      sky: ["#03061b", "#101335", "#25245b", "#41437d", "#948fc9"],
      light: "#acb7ff", water: "#09122c", ridge: "#0d1430", haze: "#555988",
      rim: ["#afa6ff", "#fbf8ff", "#9dcfff", "#c599ff"], glass: "#181c54",
    },
    void: {rim: ["#8b919d", "#cfd5de", "#a0aab7", "#818795"], glass: "#030405"},
  };
  const ctx = canvas.getContext("2d", {alpha: false});
  const landscape = document.createElement("canvas");
  const paint = landscape.getContext("2d", {alpha: false});
  if (!ctx || !paint) {
    canvas.style.background = "radial-gradient(circle at 50% 43%, #244767, #071223 55%)";
    return {setTheme() {}, setPowerSave() {}, breath() {}, destroy() {}};
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  let theme = "ocean", low = false, active = false, scale = .88, level = 0, energy = 0;
  let dirty = true, visible = true, disposed = false, frame = 0, previous = 0, time = 0;
  let width, height, unit, horizon, detail, glints = [], motes = [];
  let seed;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const lerp = (a, b, f) => a + f * (b - a);
  const smooth = n => n * n * (3 - 2 * n);
  const clamp = n => Math.max(0, Math.min(1, n));
  seed = 849;
  const values = Float32Array.from({length: 65536}, random);
  function noise(x, y) {
    const a = Math.floor(x), b = Math.floor(y);
    const u = smooth(x - a), v = smooth(y - b), i = a + b * 256;
    return lerp(lerp(values[i & 65535], values[(i + 1) & 65535], u),
      lerp(values[(i + 256) & 65535], values[(i + 257) & 65535], u), v);
  }
  function texture(x, y) {
    return noise(x, y) * .5 + noise(x * 2.13, y * 2.13) * .28 +
      noise(x * 4.37, y * 4.37) * .15 + noise(x * 9.2, y * 9.2) * .07;
  }
  function stops(gradient, colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function bloom(surface, x, y, w, h, color, alpha) {
    surface.save();
    surface.translate(x, y);
    surface.scale(w, h);
    const gradient = surface.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color + "00");
    surface.globalAlpha = alpha;
    surface.fillStyle = gradient;
    surface.fillRect(-1, -1, 2, 2);
    surface.restore();
  }
  function sky(p) {
    const he = p.water ? horizon : height * .7;
    const gradient = paint.createLinearGradient(0, 0, 0, he);
    [0, .47, .77, .925, 1].forEach((step, i) => gradient.addColorStop(step, p.sky[i]));
    paint.fillStyle = gradient;
    paint.fillRect(0, 0, width, height);
    bloom(paint, width * .5, he, width * .55, he * .38, p.light, .7);

    // Sheared, layered cloud noise at a lower resolution than the final grain.
    const clouds = document.createElement("canvas");
    clouds.width = Math.min(880, width);
    clouds.height = Math.min(500, Math.ceil(he));
    const cloud = clouds.getContext("2d");
    const field = cloud.createImageData(clouds.width, clouds.height);
    const night = theme === "moon" || theme === "aurora";
    for (let y = 0; y < clouds.height; y++) {
      const v = y / clouds.height;
      for (let x = 0; x < clouds.width; x++) {
        const u = x / clouds.width;
        const value = texture(u * 7, v * (night ? 4 : 8 + 16 * v * v) + u * 1.5 + 3 * noise(u, v * 4));
        const i = (x + y * clouds.width) * 4;
        field.data[i] = 255;
        field.data[i + 1] = night ? 240 : 209;
        field.data[i + 2] = 255 - (night ? 0 : 80 * v);
        field.data[i + 3] = Math.max(0, value - .44) * (night ? 65 : 160 * v);
      }
    }
    cloud.putImageData(field, 0, 0);
    paint.drawImage(clouds, 0, 0, width, he);

    if (theme === "mist" || theme === "ember") return;
    paint.fillStyle = "#ebf9ff";
    for (let i = 0; i < width * he / (unit * unit * 1e6) * (night ? 1400 : 450); i++) {
      const x = random() * width, y = random() * he;
      const r = (.33 + random() ** 6 * 1.2) * unit;
      paint.globalAlpha = (.15 + random() * .85) * clamp(1.35 - 1.6 * y / he);
      paint.beginPath();
      paint.arc(x, y, r, 0, tau);
      paint.fill();
    }
    paint.globalAlpha = 1;
    if (theme === "moon") {
      const x = width * .22, y = height * .225, r = Math.min(width, height) * .042;
      bloom(paint, x, y, r * 6, r * 6, "#a8bdff", .27);
      bloom(paint, x, y, r * 2, r * 2, "#b8d7ff", .44);
      paint.fillStyle = "#f1f5ff";
      paint.beginPath();
      paint.arc(x, y, r, 0, tau);
      paint.fill();
    }
  }

  function ridges(p) {
    const fog = theme === "mist", fire = theme === "ember", ice = theme === "aurora";
    const layers = p.water ? 4 : 7;
    const amplitude = ice ? .29 : fog ? .39 : fire ? .24 : .125;
    paint.save();
    for (let i = 0; i < layers; i++) {
      const front = i / (layers - 1);
      const base = p.water ? horizon : height * (.59 + front * .36);
      const bottom = p.water ? horizon : height;
      const gradient = paint.createLinearGradient(0, base - height * amplitude, 0, base);
      gradient.addColorStop(0, p.ridge);
      gradient.addColorStop(1, !p.water && i < layers - 1 ? p.haze : p.ridge);
      paint.fillStyle = gradient;
      const path = new Path2D();
      path.moveTo(0, bottom);
      const offset = random() * 42;
      for (let x = 0; x <= width; x++) {
        const u = x / width;
        const edge = Math.abs(2 * u - 1);
        const shape = texture(8 * u + offset, offset) + noise(34 * u, offset) * .09 +
          noise(89 * u, offset) * .045 + random() * .012;
        const weight = p.water ? edge * .88 + .08 - front * .52 : .38 + edge * .54;
        const depth = amplitude * (weight + shape * (ice ? 1.1 : .74) - (p.water ? .59 : .53));
        const y = base - Math.max(0, depth * height);
        path.lineTo(x, y);
        if (!p.water && i > 2 && random() < .14 / unit) {
          const tree = unit * (2 + random() ** 2 * front * 17);
          const half = tree * .16;
          path.lineTo(x - half, y);
          path.lineTo(x - half * .46, y - tree * .38);
          path.lineTo(x - half * .75, y - tree * .38);
          path.lineTo(x, y - tree);
          path.lineTo(x + half * .75, y - tree * .38);
          path.lineTo(x + half * .46, y - tree * .38);
          path.lineTo(x + half, y);
        }
      }
      path.lineTo(width, bottom);
      path.closePath();
      paint.fill(path);
      if (i < layers - 1) {
        paint.fillStyle = p.haze;
        paint.globalAlpha = (1 - front) * (p.water ? .85 : .62);
        paint.fill(path);
        paint.globalAlpha = 1;
      }
    }
    paint.restore();
  }

  function water(p) {
    // Reflect the sky in narrow strips with progressively longer, rougher waves.
    const deep = height - horizon;
    if (deep <= 0) return;
    const reflection = document.createElement("canvas");
    reflection.width = width;
    reflection.height = horizon;
    reflection.getContext("2d").drawImage(landscape, 0, 0);
    paint.save();
    paint.fillStyle = p.water;
    paint.fillRect(0, horizon, width, deep);
    const moon = theme === "moon";
    glints = [];
    for (let y = 0; y < deep; y++) {
      const d = y / deep;
      const offset = random() * (.01 + d * .22) * width;
      const ripple = Math.floor((random() - .46) * (3 + d * .18 * deep));
      const sy = Math.min(horizon - 1, Math.max(0, horizon - 1 - y + ripple));
      paint.globalAlpha = (.65 + .27 * random()) * (1 - d) ** 1.35;
      paint.drawImage(reflection, 0, sy, width, 1, -offset, horizon + y, width + 2 * offset, 1);
    }
    paint.globalAlpha = 1;
    const x = width * (moon ? .22 : .5);
    const color = moon ? "#d2e1ff" : p.light;
    bloom(paint, x, horizon, width * .32, deep * .53, color, .42);
    paint.fillStyle = color;
    for (let i = 0; i < 3600 * detail; i++) {
      const d = random() ** 1.7;
      const span = (random() - .5) * random() * (.32 + d * .54);
      const px = x + width * span;
      const py = horizon + d * deep;
      const w = (.3 + random() * 15) * (.28 + 3 * d) * unit;
      const a = (.05 + random() * .5) * (1 - d) ** 1.6;
      paint.globalAlpha = a;
      paint.fillRect(px, py, w, .62 * unit);
      if (i % 8 === 0) glints.push({x:px, y:py, w, phase:random() * tau, alpha:a});
    }
    // Fine broken lines across the water give the reflection perspective.
    for (let i = 0; i < 7200 * detail; i++) {
      const d = random() ** 2;
      paint.fillStyle = random() > .32 ? p.water : p.rim[0];
      paint.globalAlpha = random() * .23 * (1 - d);
      paint.fillRect(random() * width, horizon + d * deep, (.6 + d * 10) * random() * unit * 9, unit * (.36 + d * 2));
    }
    paint.restore();
  }
  function prepare() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    const density = Math.min(devicePixelRatio || 1, low ? 1 : 2, Math.sqrt((low ? 900000 : 2250000) / (w * h)));
    width = landscape.width = canvas.width = Math.max(1, Math.round(w * density));
    height = landscape.height = canvas.height = Math.max(1, Math.round(h * density));
    // Tiny picker previews use the same scene without full-screen particle counts.
    detail = Math.max(.035, Math.min(1, width * height / 280000));
    unit = Math.max(.23, Math.min(width, height) / 780);
    horizon = Math.max(1, Math.round(height * .565));
    seed = 81923;
    glints = [];
    motes = [];
    if (theme !== "void") {
      const p = themes[theme];
      sky(p);
      ridges(p);
      if (p.water) water(p);
      const grain = document.createElement("canvas");
      const size = Math.min(width, height, 192);
      grain.width = grain.height = size;
      const noiseCtx = grain.getContext("2d");
      const data = noiseCtx.createImageData(size, size);
      for (let i = 0; i < data.data.length; i += 4) {
        const value = random() < .5 ? 0 : 255;
        data.data[i] = data.data[i + 1] = data.data[i + 2] = value;
        data.data[i + 3] = random() * 7;
      }
      noiseCtx.putImageData(data, 0, 0);
      paint.fillStyle = paint.createPattern(grain, "repeat");
      paint.fillRect(0, 0, width, height);
      motes = Array.from({length:(theme === "ember" ? 105 : 46) * Math.sqrt(detail)}, () => ({
        x:random(), y:random(), r:(.5 + random() ** 3 * 1.9) * unit, speed:.4 + random() * .85,
      }));
    }
    dirty = false;
    return true;
  }

  function lights(p) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    if (theme === "aurora") {
      // Light curtains move slowly, each filament fades towards the zenith.
      for (let layer = 0; layer < 2; layer++) {
        const tint = layer ? "#9455f1" : "#3ff8b2";
        const gradient = stops(ctx.createLinearGradient(0, 0, 0, height * .22),
          [tint + "00", tint + "1a", tint + "70", tint + "00"]);
        ctx.fillStyle = gradient;
        const span = Math.max(1, width / 540);
        const t = time * .15 + layer * 4;
        for (let x = 0; x < width; x += span) {
          const u = x / width;
          const wave = Math.sin(u * 7 + t + .73 * Math.cos(12 * u - t)) * .08 + .022 * Math.sin(18 * u + t);
          const y = height * (.138 + wave - layer * .07);
          const peak = .42 + .58 * Math.sin(t + u * 5) ** 2;
          ctx.globalAlpha = (.55 + .45 * noise(u * 235, layer)) * peak;
          ctx.save();
          ctx.translate(x, y);
          ctx.fillRect(0, 0, span + .5, height * .22);
          ctx.restore();
        }
      }
    }
    if (theme === "mist") {
      for (let i = 0; i < 7; i++) {
        const x = width * (.5 + Math.sin(time * .04 + i * 4) * .57);
        bloom(ctx, x, height * (.48 + .039 * i), width * .52, height * .064, "#bce5dc", .17);
      }
    }
    ctx.fillStyle = "#fff5e6";
    for (const spark of glints) {
      const wave = Math.sin(spark.phase + time * (1.1 + spark.alpha * 2));
      ctx.globalAlpha = spark.alpha * (.52 + wave * .48);
      ctx.fillRect(spark.x + spark.w * .35 * wave, spark.y, spark.w, .85 * unit);
    }
    const fire = theme === "ember";
    for (const mote of motes) {
      const x = (mote.x + .024 * Math.sin(time * .48 * mote.speed + 12 * mote.y)) * width;
      const rise = (mote.y + time * mote.speed * (fire ? .064 : .009)) % 1;
      const y = (1 - rise) * height;
      const a = (.58 + .31 * Math.sin(time * 1.4 + mote.x * 65)) * Math.sin(rise * Math.PI);
      const r = mote.r;
      bloom(ctx, x, y, r * 4, r * 4, p.light, .26 * a);
      ctx.fillStyle = fire ? "#ff8b36" : "#b0daff";
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.ellipse(x, y, r * .62, r * (fire ? 1.14 : .62), .35, 0, tau);
      ctx.fill();
    }
    ctx.restore();
  }

  function orb(p) {
    const simple = theme === "void";
    const k = motion.matches ? .88 : active ? scale : .88 + Math.sin(time * .47) * .016;
    const radius = Math.min(height * .21, width * .31) * k / .88;
    ctx.save();
    ctx.translate(width / 2, height * .43);
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.42);
    halo.addColorStop(0, p.glass + "de");
    halo.addColorStop(.39, p.glass + "bf");
    halo.addColorStop(.61, p.glass + "86");
    halo.addColorStop(.68, p.rim[0] + "4f");
    halo.addColorStop(.70, p.rim[1] + "7e");
    halo.addColorStop(.717, p.rim[2] + "47");
    halo.addColorStop(.8, p.rim[2] + "16");
    halo.addColorStop(1, p.rim[2] + "00");
    ctx.fillStyle = halo;
    ctx.globalAlpha = simple ? .18 : 1;
    ctx.fillRect(-radius * 1.42, -radius * 1.42, radius * 2.84, radius * 2.84);
    const gradient = stops(ctx.createLinearGradient(-radius, -radius, radius * .8, radius), p.rim);
    ctx.strokeStyle = gradient;
    ctx.globalCompositeOperation = "screen";
    const t = time * .42;
    for (let i = 0; i < (simple ? 1 : radius < 50 ? 4 : 15); i++) {
      ctx.beginPath();
      const side = i % 2 === 0 ? -1 : 1;
      for (let j = 0; j < 200; j++) {
        const a = tau * j / 200;
        const fold = Math.sin(3 * a + t + i * .36) * .018 + Math.sin(5 * a - t - i * .24) * .011;
        const ripple = Math.sin(9 * a - 3 * t + i * .4) * .023 * energy;
        const r = simple ? radius : radius * (1 + side * i * .008 + fold * (1 + .08 * i) + ripple);
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
      }
      ctx.closePath();
      ctx.lineWidth = Math.max(.72, (i ? .86 : simple ? 1.1 : 2.4) * unit);
      ctx.globalAlpha = i === 0 ? .94 : .56 * (1 - i / 17);
      ctx.stroke();
    }
    if (!simple) {
      for (let i = 0; i < 3; i++) {
        const angle = t * .31 + i * 2.1 - .6;
        const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
        bloom(ctx, x, y, radius * .33, radius * .33, p.rim[i], .4 + energy * .18);
        bloom(ctx, x, y, radius * .063, radius * .063, "#ffffff", .52);
      }
    }
    ctx.restore();
  }
  function schedule() {
    if (!frame && !disposed && !document.hidden && visible) frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    const reduced = motion.matches;
    const interval = low ? 100 : active ? 1000 / 30 : 1000 / 20;
    if (!dirty && previous && now - previous < interval - 1) {
      schedule();
      return;
    }
    if (dirty && !prepare()) return;
    if (previous && !reduced) time += Math.min(160, now - previous) * .001;
    previous = now;
    energy = reduced ? 0 : energy + .28 * (level - energy);
    const p = themes[theme];
    if (theme === "void") {
      ctx.fillStyle = "#020305";
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.drawImage(landscape, 0, 0);
      lights(p);
    }
    orb(p);
    if (!reduced && (!low || active)) schedule();
  }
  function invalidate() {
    dirty = true;
    schedule();
  }
  function visibility() {
    previous = 0;
    if (!visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  }
  const resize = new ResizeObserver(invalidate);
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  });
  observer.observe(canvas);
  motion.addEventListener("change", visibility);
  document.addEventListener("visibilitychange", visibility);
  schedule();
  return {
    setTheme(id) {
      if (theme === id || !Object.hasOwn(themes, id)) return;
      theme = id;
      invalidate();
    },
    setPowerSave(enabled) {
      if (low === Boolean(enabled)) return;
      low = Boolean(enabled);
      invalidate();
    },
    breath(value, running, strength = 0) {
      scale = value;
      active = running;
      level = clamp(strength);
      if (!motion.matches) schedule();
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", visibility);
      document.removeEventListener("visibilitychange", visibility);
      landscape.width = landscape.height = 0;
    },
  };
}
