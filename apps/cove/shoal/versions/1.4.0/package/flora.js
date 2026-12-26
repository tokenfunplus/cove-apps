// Shoal • local-space, seeded specimens. Each specimen uses one indexed mesh.
(() => {
  const T = window.THREE,
    { sin, cos, abs, pow, PI } = Math,
    TAU = PI * 2;
  const v = (x, y, z) => new T.Vector3(x, y, z);
  const color = (a, b, t = 0) => new T.Color(a).lerp(new T.Color(b ?? a), t);
  const radial = (a, r, h) => v(cos(a) * r, h, sin(a) * r);
  const textures = new Map();
  function random(seed) {
    let s = 1;
    for (const c of String(seed)) s = (Math.imul(s, 31) + c.charCodeAt(0)) | 0;
    return () => ((s = (Math.imul(1664525, s) + 1013904223) | 0) >>> 0) / 4294967296;
  }

  // Local activation and wider inhibition settle into a seamless maze of coral
  // valleys. Cache one tabulation for both the skeletal relief and its wet skin.
  let labyrinth;
  function folds() {
    if (labyrinth) return labyrinth;
    const n = 128,
      mask = n - 1,
      rng = random("corallites");
    const a = Float32Array.from({ length: n * n }, () => rng() - 0.5);
    const b = new Float32Array(a.length),
      c = new Float32Array(a.length);
    function blur(src, dest) {
      for (let y = 0; y < n; y++) {
        const row = y * n;
        for (let x = 0; x < n; x++) {
          const i = row + x;
          dest[i] =
            0.25 * src[i] +
            0.125 *
              (src[row + ((x + 1) & mask)] +
                src[row + ((x - 1) & mask)] +
                src[(i + n) & 16383] +
                src[(i - n) & 16383]) +
            0.0625 *
              (src[((y + 1) & mask) * n + ((x + 1) & mask)] +
                src[((y + 1) & mask) * n + ((x - 1) & mask)] +
                src[((y - 1) & mask) * n + ((x + 1) & mask)] +
                src[((y - 1) & mask) * n + ((x - 1) & mask)]);
        }
      }
    }
    for (let step = 0; step < 26; step++) {
      blur(a, b);
      blur(b, c);
      blur(c, a);
      for (let pass = 0; pass < 3; pass++) {
        blur(a, c);
        blur(c, a);
      }
      for (let i = 0; i < a.length; i++) {
        const x = (b[i] - 0.85 * a[i]) * 4.2;
        a[i] = x / Math.sqrt(1 + x * x);
      }
    }
    blur(a, b);
    labyrinth = (u, t) => {
      const x = u * n,
        y = t * n,
        i = Math.floor(x),
        j = Math.floor(y),
        f = x - i,
        g = y - j;
      const row = (j & mask) * n,
        next = ((j + 1) & mask) * n;
      return (
        (1 - g) * ((1 - f) * b[row + (i & mask)] + f * b[row + ((i + 1) & mask)]) +
        g * ((1 - f) * b[next + (i & mask)] + f * b[next + ((i + 1) & mask)])
      );
    };
    return labyrinth;
  }
  // A seamless height field preserves ridges across UV wraps. Bake tangent-space
  // normals once per species, so underwater glints follow the wet microstructure.
  function patina(kind) {
    const key =
      {
        galleon: "root",
        pillar: "stone",
        barrel: "tube",
        whip: "fan",
        sword: "fern",
        red: "fern",
        kelp: "grass",
        table: "fan",
        arch: "lava",
        cave: "lava",
        pagoda: "stone",
      }[kind] || kind;
    if (textures.has(key)) return textures.get(key);
    const stone = key === "stone",
      root = key === "root",
      blade = key === "grass",
      leaf = key === "fern";
    const n = stone || root ? 512 : 256,
      mask = n - 1,
      count = n * n,
      rng = random(key);
    const height = new Float32Array(count),
      tint = new Float32Array(count),
      warmth = new Float32Array(count);
    // Smooth periodic noise at different scales, shared by mineral breaks, bark and pores.
    function octave(fx, fy) {
      const cell = Float32Array.from({ length: fx * fy }, () => rng() - 0.5);
      const out = new Float32Array(count);
      for (let y = 0; y < n; y++) {
        const v = (y * fy) / n,
          Y = Math.floor(v),
          top = Y * fx,
          btm = ((Y + 1) % fy) * fx;
        const t = (v - Y) ** 2 * (3 - 2 * (v - Y));
        for (let x = 0; x < n; x++) {
          const u = (x * fx) / n,
            X = Math.floor(u),
            X2 = (X + 1) % fx,
            f = (u - X) ** 2 * (3 - 2 * (u - X));
          out[y * n + x] =
            ((1 - f) * cell[X + top] + f * cell[X2 + top]) * (1 - t) +
            ((1 - f) * cell[X + btm] + f * cell[X2 + btm]) * t;
        }
      }
      return out;
    }
    const field = octave(6, 6),
      cloud = octave(21, 18),
      grit = octave(73, 77);
    const fiber = octave(root ? 122 : 36, root ? 11 : 42);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = y * n + x,
          u = x / n,
          h = y / n;
        const a = field[i],
          b = cloud[i],
          g = grit[i],
          f = fiber[i],
          speck = rng() - 0.5;
        const mottled = a * 0.53 + b * 0.29 + g * 0.12 + speck * 0.06;
        let l = 188 + 92 * mottled + speck * 34;
        let z = 40 * mottled + g * 18 + speck * 9;
        let warm = 20 * a + 24 * b;
        if (stone) {
          const bend = h + 0.045 * sin(u * TAU) + 0.069 * a + 0.014 * b + 0.006 * g;
          const seam = abs(sin(TAU * (bend * 3 + 0.11 * sin(u * TAU * 2))));
          const layers = sin(bend * TAU * 11) + 0.7 * sin(bend * TAU * 41);
          const mica = Math.max(0, 1 - 8.7 * seam);
          const crack = Math.max(0, 1 - 21 * abs(a + 0.25 * b + 0.08 * g));
          l = 171 + layers * 18 + 128 * mottled + 118 * mica - 106 * crack + 53 * speck + 32 * f;
          z += layers * 12 - 30 * crack + 26 * mica;
          warm += 46 * mica + 16 * mottled;
        } else if (root) {
          const arc = TAU * (u + 0.064 * a + 0.013 * b + 0.005 * g);
          const grain = sin(31 * arc + sin(h * TAU)) + cos(13 * arc + sin(h * TAU * 5)) + 0.7 * cos(82 * arc);
          const furrow = pow(Math.max(0, cos(21 * arc)), 4);
          l = 175 + 36 * grain + 98 * f + 36 * b - 90 * furrow + 38 * speck;
          z += grain * 12 + 35 * f - 38 * furrow;
          warm += 20 * grain;
        } else if (key === "brain") {
          const fold = folds()(u, 1 - h);
          const rim = Math.exp(-16 * (fold - 0.12) ** 2);
          const septa = sin(41 * TAU * (u + h) + 3.6 * a + 1.3 * b) + sin(38 * TAU * (u - h) + 3 * a);
          l = 155 + 60 * fold + 61 * rim + 19 * septa + 25 * g;
          z = 64 * fold + 26 * rim + 7 * septa + 10 * g;
          warm += 28 * rim;
        } else if (key === "amphora") {
          const bands = sin(43 * TAU * h + 0.34 * b + 0.2 * a);
          const scratch = Math.max(0, 1 - 32 * abs(a + 0.28 * b + 0.064 * g));
          l = 192 + 36 * f + 112 * mottled + 47 * speck + 13 * bands - 80 * scratch;
          z += 6 * bands - 32 * scratch;
          warm += 25 * mottled;
        } else if (key === "crystal") {
          const seam = sin(TAU * (h * 15 + u * 2) + 0.38 * b);
          l = 224 + 12 * seam + 56 * mottled + 6 * speck;
          z = 1.8 * seam + 2 * g + 1.3 * speck;
          warm = 10 * a;
        } else if (key === "bamboo") {
          const stria = cos(TAU * 25 * u + 1.5 * a + 0.13 * b);
          l = 181 + 25 * stria + 82 * mottled + 48 * f;
          z = 9 * stria + 9 * b + 7 * g + 4 * speck;
          warm += 20 * stria;
        } else if (key === "shell") {
          const shellRings = cos(143 * h + sin(7 * TAU * u) + 1.1 * a + 0.38 * b);
          const whelks = cos(TAU * 35 * u + h * 2.6 + 0.43 * b);
          l = 206 + shellRings * 21 + whelks * 14 + 48 * mottled + g * 39;
          z = 18 * shellRings + whelks * 4 + g * 9 + speck * 3;
          warm += 13 * shellRings;
        } else if (key === "anemone") {
          l = 224 + 26 * mottled + 12 * speck + 26 * f;
          z = 6 * mottled + 2 * g + 3 * speck;
          warm += 12 * cos(u * TAU * 11 + 0.37 * b);
        } else if (key === "lotusflower") {
          const vein = pow(0.5 + 0.5 * cos(TAU * (u * 17 + 0.09 * sin(6 * h) + 0.11 * a)), 6);
          l = 229 + 20 * vein + 27 * mottled + 7 * speck;
          z = 3.6 * vein + 5 * a + 1.4 * g;
          warm = 5 * vein + 8 * a;
        } else if (key === "lotus") {
          const ribs = pow(0.5 + 0.5 * cos(TAU * 16 * u), 11);
          const net = pow(0.5 + 0.5 * cos(93 * h + cos(TAU * 16 * u) * 3 + 0.23 * b), 8);
          l = 186 + 67 * ribs + 31 * net + 51 * mottled + 23 * f;
          z = 31 * ribs + 15 * net + 11 * g + 2 * speck;
          warm += 13 * ribs;
        } else if (leaf || blade) {
          const d = abs(u - 0.5),
            arc = h * 9 + d * (3.1 + 1.8 * h) + 1.9 * d * d + 0.073 * b;
          const vein = blade ? cos(u * TAU * 11 + 0.6 * a) : cos(TAU * arc);
          const veinlet = blade ? sin(TAU * u * 37) : cos(78 * u - arc * 9 + 4 * b);
          const mid = Math.max(0, 1 - 39 * d),
            lip = Math.max(0, 1 - 45 * (0.5 - d));
          const network = pow(Math.max(0, vein), 4);
          l = 176 + 84 * mid + 46 * network + 26 * lip + veinlet * 8 + 62 * mottled + 26 * f;
          z = 44 * mid + 11 * network + 16 * lip + 9 * mottled + 2.5 * veinlet + 1.6 * speck;
          warm = 23 * mid + 21 * network + 42 * a + 10 * g;
        } else {
          l += g * 65 + f * 46;
          z += g * 48 + f * 13;
        }
        // Soft mineral freckles and light-catching edges baked at no extra sample cost.
        const bloom = Math.max(0, 1 - 8 * abs(a + 0.21 * b + 0.08 * g));
        const rough = stone || root || key === "lava" || key === "amphora";
        tint[i] = l + (rough ? 19 * bloom + 10 * g : 5 * bloom);
        height[i] = z;
        warmth[i] = warm;
      }
    if (["lava", "tube", "fan", "moss"].includes(key)) {
      // Ostia and vugs have shaded pits, raised irregular lips and a smaller grain in between.
      for (let j = 0; j < (key === "tube" ? 2350 : 1290); j++) {
        const x = rng() * n,
          y = rng() * n;
        const size = 0.67 + pow(rng(), 5) * (key === "lava" ? 11 : key === "tube" ? 4 : 3.4);
        const stretch = 0.61 + 0.56 * rng(),
          depth = 0.52 + 0.48 * rng();
        const range = Math.ceil(size * 1.6);
        for (let b = -range; b <= range; b++)
          for (let a = -range; a <= range; a++) {
            const i = ((Math.floor(y) + b) & mask) * n + ((Math.floor(x) + a) & mask);
            const d = Math.sqrt(a * a + b * b * stretch) / size + 0.25 * grit[i];
            if (d > 1.14) continue;
            const pit = Math.max(0, 1 - d * 1.24),
              ridge = Math.max(0, 1 - 3.2 * abs(d - 0.81));
            tint[i] += depth * (ridge * 43 - pit * 171);
            height[i] += depth * (ridge * 23 - pit * 57);
          }
      }
    }
    const detail = leaf || blade ? 0.016 : stone ? 0.021 : root ? 0.018 : 0.018;
    function bake(normal) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = n;
      const ctx = canvas.getContext("2d"),
        pixels = ctx.createImageData(n, n),
        d = pixels.data;
      for (let i = 0; i < count; i++) {
        const k = i * 4;
        if (normal) {
          const x = i & mask,
            offset = i - x;
          const nx = (height[offset + ((x - 1) & mask)] - height[offset + ((x + 1) & mask)]) * detail;
          const ny = (height[(i + n) % count] - height[(i + count - n) % count]) * detail;
          const inv = 127 / Math.sqrt(1 + nx * nx + ny * ny);
          d[k] = 128 + nx * inv;
          d[k + 1] = 128 + ny * inv;
          d[k + 2] = 128 + inv;
        } else {
          d[k] = tint[i] + warmth[i];
          d[k + 1] = tint[i] + warmth[i] * 0.14;
          d[k + 2] = tint[i] - warmth[i] * 0.82;
        }
        d[k + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
      const tex = new T.CanvasTexture(canvas);
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.anisotropy = 2;
      return tex;
    }
    const maps = { map: bake(false), normalMap: bake(true) };
    textures.set(key, maps);
    return maps;
  }
  function make(kind, seed = 1) {
    const r = random(seed),
      phase = r() * TAU;
    const pos = [],
      rgb = [],
      uv = [],
      idx = [];
    // A ring seam is duplicated for UVs, then its normals are welded.
    const seams = [];
    function patch(n, m, point, wrap = false) {
      for (let j = 0; j <= m; j++) {
        const first = pos.length / 3;
        for (let i = 0; i <= n; i++) {
          const k = pos.length / 3;
          const [p, c, s = i / n, t = j / m] = point(i / n, j / m, i, j);
          pos.push(p.x, p.y, p.z);
          rgb.push(c.r, c.g, c.b);
          uv.push(s, t);
          if (i && j) idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
        }
        if (wrap) seams.push(first, first + n);
      }
    }
    function limb(points, base, tip, c1, c2, sides = 7, steps = 7, grain = 0) {
      const path = new T.CatmullRomCurve3(points);
      const knot = points[0].x * 17 + points[1].z * 32 + phase;
      let x = v(1, 0, 0),
        z,
        center,
        radius,
        tint;
      patch(
        sides,
        steps,
        (u, t, i) => {
          if ((kind === "table" && tip < 0.005) || (kind === "fan" && tip === 0)) t = 1 - (1 - t) * (1 - t);
          if (!i) {
            const dir = path.getTangent(t);
            if (abs(x.dot(dir)) > 0.98) x = v(0, 0, 1);
            z = dir.clone().cross(x).normalize();
            x = z.clone().cross(dir).normalize();
            center = path.getPoint(t);
            radius = tip + (base - tip) * pow(1 - t, kind === "fan" ? 0.86 : 1.36);
            if (kind === "root" && t === 0 && points[0].y > 0) radius *= 0.47;
            if (kind === "fan") {
              if (tip === 0) radius = base * Math.sqrt(1 - pow(t, 16)) * (1.03 + 0.15 * sin(8 * t + knot));
              if (tip > 0) radius *= 1 + 0.16 * cos(11 * t + knot);
            }
            if (kind === "table" && tip < 0.005) {
              radius = base * Math.sqrt(1 - pow(t, 13)) * (0.96 + 0.17 * cos(7 * t + knot));
            }
            tint = color(c1, c2, kind === "table" ? Math.min(1, t * 1.23) : kind === "fan" ? t * t : t);
          }
          const a = u * TAU,
            root = kind === "root",
            crease = root ? pow(0.5 + 0.5 * cos(5 * a + 1.9 * sin(t * 5 + knot)), 3) : 0,
            grainVariation = root
              ? 1 + 0.155 * cos(3 * a + 3 * t + knot) - 0.19 * crease + 0.082 * sin(7 * a + t * 5 + knot)
              : 1,
            d =
              grainVariation *
              radius *
              (1 + grain * (0.12 * cos(5 * a + 2 * t) + 0.09 * sin(8 * a - 4 * t) + 0.08 * cos(21 * t)));
          const p = center
            .clone()
            .addScaledVector(x, cos(a) * d)
            .addScaledVector(z, sin(a) * d);
          const shade = 0.94 + 0.1 * cos(3 * a + t) - 0.46 * crease;
          return [p, tint.clone().multiplyScalar(shade), u, root ? t * 1.7 + 0.22 * sin(knot) : t];
        },
        true,
      );
    }

    // Ring profiles follow the surface up, over its lip, then back down.
    function turn(profile, sides, paint, convert = (p) => p) {
      patch(
        sides,
        profile.length - 1,
        (u, t, i, j) => {
          const [y, d, c] = profile[j],
            a = -TAU * u;
          const p = radial(a, d, y);
          const tint = paint(p, a, j, new T.Color(c));
          return [convert(p), tint, u, profile[j][3] ?? t];
        },
        true,
      );
    }
    function lump(center, scale, c1, c2, rough = 0.09, n = 9, m = 6) {
      const spin = r() * TAU;
      patch(
        n,
        m,
        (u, t) => {
          const a = -u * TAU,
            b = (t - 0.5) * PI;
          const w = 1 + rough * (sin(a * 5 + spin + b * 3) + 0.7 * cos(a * 3 + b * 6) + 0.3 * sin(a * 9 + b));
          const p = radial(a, Math.pow(Math.max(0, cos(b)), 0.75) * w, sin(b));
          p.multiply(scale).add(center);
          return [p, color(c1, c2, t).multiplyScalar(0.6 + 0.4 * t + 0.54 * (w - 1)), u, t];
        },
        true,
      );
    }
    if (kind === "galleon") {
      // Sagging plank courses, exposed ribs and a splintered bow. The open
      // starboard side gives a view through to the sunken deck and its beams.
      const oak = 0x855134,
        gold = 0xf5bd60,
        tar = 0x3c211a,
        weed = 0x7c9842;
      const hull = (s, t, side) =>
        v(
          0.963 * s,
          -0.094 + 0.55 * t + 0.25 * s * s + 0.058 * s * s * s,
          side *
            (0.068 + 0.288 * pow(Math.max(0, 1 - s * s), 0.7)) *
            (0.46 + 0.57 * Math.sqrt(Math.max(0, t))),
        );
      for (const side of [-1, 1]) {
        for (let j = 0; j < 8; j++) {
          const paint = color(oak, 0xc07845, r() * 0.75);
          const plank = (lo, hi) =>
            patch(3, 26, (u, t) => {
              const s = lo + (hi - lo) * t + 0.012 * sin(u * 16 + j) * pow(t * 2 - 1, 6);
              const p = hull(s, (j + 0.035 + 0.935 * u) / 8, side);
              p.z += side * 0.007 * sin(u * PI);
              const c = paint
                .clone()
                .multiplyScalar((0.55 + 0.52 * sin(PI * u) + 0.25 * u) * (0.64 + j * 0.062));
              return [p, c, u * 0.36, t * (hi - lo) * 0.86];
            });
          if (side > 0 && j >= 3) {
            plank(-1, 0.01 - 0.081 * (j - 3) + 0.15 * r());
            plank(0.44 + 0.18 * r(), 1);
          } else plank(-1, 1);
        }
        for (let k = 0; k < 14; k++) {
          const s = (k - 6.5) / 7;
          const end = side > 0 && s > -0.31 && s < 0.61 ? 0.53 + r() * 0.57 : 1.04;
          const bone = [0, 0.3, 0.69, 1].map((t) => {
            const p = hull(s, t * end, side);
            p.z += side * 0.018;
            return p;
          });
          limb(bone, 0.035, 0.023, tar, k % 3 ? oak : weed, 6, 6, 0.3);
          if (end > 1) lump(bone[3], v(0.024, 0.019, 0.027), tar, gold, 0.06, 6, 3);
        }
        for (const j of [0, 1]) {
          const path = Array.from({ length: 9 }, (_, k) =>
            hull(-1 + ((j ? 0.72 : 2) * k) / 8, j ? 1.01 : 0.27, side),
          );
          limb(path, 0.025, 0.021, 0x775231, 0xc48848, 7, 14, 0.24);
        }
        for (let k = 0; k < 4; k++) {
          const p = hull(-0.817 + k * 0.141, 0.775, side);
          p.z += side * 0.043;
          patch(
            18,
            6,
            (u, t) => {
              const a = u * TAU,
                b = t * TAU,
                d = 0.046 + 0.007 * cos(b);
              return [
                p.clone().add(v(d * cos(a), d * sin(a), 0.012 * sin(b))),
                color(0x99522d, gold, 0.45 + 0.45 * sin(a)),
              ];
            },
            true,
          );
          lump(p, v(0.046, 0.046, 0.009), 0x110e10, 0x3e241e, 0, 10, 4);
        }
      }
      for (let j = 0; j < 12; j++) {
        const s = (j - 5.5) / 6;
        limb(
          [hull(s, 0.63, -1), v(s * 0.96, 0.26 + s * s * 0.26, 0), hull(s, 0.63, 1)],
          0.069,
          0.066,
          tar,
          0x845534,
          5,
          4,
        );
      }
      // Remains of the transom, prow and a diagonal strut.
      for (const side of [-1, 1]) {
        const gap = hull(side, 1, 1).z;
        for (let j = 0; j < 7; j++) {
          const p = hull(side, j / 7, 1);
          p.z = 0;
          limb([p.clone().add(v(0, 0, -gap)), p, p.clone().add(v(0, 0, gap))], 0.046, 0.041, tar, oak, 6, 3);
        }
      }
      const top = v(-0.18, 1.53, 0.04);
      limb([v(0.04, 0.02, 0), v(-0.03, 0.73, 0), top], 0.066, 0.035, tar, 0xc99550, 12, 12, 0.14);
      for (let j = 0; j < 4; j++) {
        const p = top.clone().add(v((r() - 0.5) * 0.055, 0, (r() - 0.5) * 0.04));
        limb(
          [p.clone().add(v(0.02, -0.087, 0)), p, p.clone().add(v(-0.016, r() * 0.084, 0.008))],
          0.017,
          0.001,
          oak,
          gold,
          5,
          3,
        );
      }
      const spar = [v(-0.67, 1.22, 0.02), v(-0.133, 1.135, 0.046), v(0.46, 1.038, 0.05)];
      limb(spar, 0.024, 0.014, 0xc48847, oak, 8, 8, 0.3);
      limb([v(0.68, 0.29, 0), v(0.875, 0.59, 0), v(1.16, 0.86, 0)], 0.045, 0.012, tar, 0xd5974e, 8, 6);
      for (let j = 0; j < 5; j++) {
        const p = [hull(-0.91, 1, -1), hull(0.89, 1, 1), hull(-0.91, 1, 1), spar[0], spar[2]][j];
        const middle = top.clone().lerp(p, 0.5);
        middle.y -= 0.065;
        limb([p, middle, top], 0.007, 0.005, tar, 0xe1bd7e, 5, 8);
      }
      // Stained scraps of sail with a frayed ochre hem.
      for (const [start, len, drop] of [
        [0, 0.3, 0.33],
        [0.31, 0.19, 0.24],
        [0.78, 0.21, 0.16],
      ]) {
        patch(16, 8, (u, t) => {
          const f = start + u * len,
            decay = drop * (1 - 0.24 * u - 0.16 * sin(14 * u) + 0.07 * cos(u * 25));
          const p = spar[0]
            .clone()
            .lerp(spar[2], f)
            .add(v(-t * 0.08, -t * decay, 0.032 + 0.085 * sin(t * 2.7) + 0.026 * sin(f * 42)));
          return [
            p,
            color(0x8a6536, 0xd4bf82, 0.64 + 0.22 * sin(f * 36)).lerp(color(0xa44726), t > 0.8 ? 0.64 : 0),
            u,
            t,
          ];
        });
      }
      for (let j = 0; j < 15; j++) {
        const s = 2 * r() - 1;
        lump(hull(s, 0.077, 1), v(0.09, 0.057, 0.073), 0x312e22, j % 3 ? 0x89914b : 0xb26138, 0.19, 8, 5);
      }
    } else if (kind === "pillar") {
      const rock = 0xb3a483,
        lip = 0xe7d4a5,
        chip = 0x655d4f;
      const contour = (p, a, j, c) => {
        p.x += 0.098 * p.y;
        const bio = Math.max(0, cos(a * 4 + 6 * p.y) + 0.33 * sin(18 * a + p.y * 3));
        return c.lerp(color(0x697338), bio * 0.41);
      };
      turn(
        [
          [-0.046, 0.358, chip],
          [0.065, 0.357, rock],
          [0.082, 0.339, lip],
          [0.099, 0.278, chip],
          [0.132, 0.299, rock],
          [0.168, 0.296, lip],
          [0.184, 0.273, rock],
          [0.193, 0.241, chip],
          [0.207, 0.234, rock],
          [0.223, 0.245, lip],
          [0.241, 0.224, rock],
        ],
        64,
        contour,
      );
      const breaks = (a) =>
        1.19 +
        0.127 * cos(a - 0.44) +
        0.053 * sin(5 * a) +
        0.025 * sin(13 * a + phase) -
        0.128 * pow(0.5 + 0.5 * sin(7 * a), 7);
      const flute = (a) => pow(0.5 + 0.5 * cos(16 * a), 0.54);
      patch(
        96,
        15,
        (u, t) => {
          const a = -u * TAU,
            h = 0.22 + (breaks(a) - 0.22) * t,
            w = flute(a);
          const p = radial(a, 0.224 - 0.022 * t - 0.021 * w + 0.002 * sin(13 * a + h * 5), h);
          const c = color(lip, rock, w).multiplyScalar(0.82 + 0.17 * t - 0.16 * w);
          return [p, contour(p, a, 0, c), u * 2, t];
        },
        true,
      );
      patch(
        96,
        6,
        (u, t) => {
          const a = -u * TAU;
          const p = radial(
            a,
            (0.202 - 0.021 * flute(a)) * (1 - t),
            breaks(a) * (1 - t) + t * 1.16 + 0.029 * sin(t * PI) * sin(9 * a + 8 * t),
          );
          return [p, contour(p, a, 0, color(rock, lip, r())), u, t];
        },
        true,
      );
      for (let j = 0; j < 4; j++) {
        const path = Array.from({ length: 23 }, (_, k) => {
          const a = phase + j * 1.57 + k * 0.19,
            h = 0.08 + k * 0.046;
          return radial(a, 0.245 + 0.01 * cos(5 * a), h).add(v(0.098 * h, 0, 0));
        });
        limb(path, 0.016, 0.003, 0x313420, 0x9aaa49, 6, 25);
        for (let k = 2; k < 22; k++) {
          const a = phase + j * 1.57 + k * 0.19,
            len = 0.075 + r() * 0.067;
          patch(4, 5, (u, t) => {
            const d = u * 2 - 1;
            const p = path[k].clone().add(radial(a, 0.061 * t - 0.018 * d * d * sin(PI * t), -len * t));
            p.add(radial(a + PI / 2, d * 0.045 * sin(t * PI) + 0.053 * t * (k % 2 ? 1 : -1), 0));
            return [p, color(0x304d17, k % 3 ? 0xa3c249 : 0xd3c04d, t + 0.18 * (1 - abs(d))), u, t];
          });
        }
      }
      for (let j = 0; j < 10; j++)
        lump(radial(TAU * r(), 0.321, 0.048), v(0.089, 0.096, 0.078), chip, rock, 0.21, 7, 4);
    } else if (kind === "whip") {
      lump(v(0, 0.062, 0), v(0.239, 0.172, 0.204), 0x491524, 0xb04832, 0.18, 16, 9);
      for (let j = 0; j < 12; j++) {
        const a = j * 2.399 + phase,
          h = 0.91 + r() * 0.66,
          d = 0.24 + r() * 0.39;
        const curve = (t) =>
          v(
            cos(a) * d * pow(t, 0.83) + 0.122 * t * sin(8 * t + a) + 0.093 * t * t * t * cos(t * 11 + a),
            0.105 + h * (t - 0.074 * pow(t, 8)) + 0.08 * sin(7 * t + a) * t,
            0.45 * sin(a) * d * t + 0.075 * t * cos(8 * t - a),
          );
        const pts = Array.from({ length: 20 }, (_, k) => curve(k / 19));
        limb(pts, 0.036, 0.006, 0x981429, j % 3 ? 0xff3b28 : 0xff9962, 7, 29, 0.15);
        for (let k = 1; k < 14; k++) {
          const t = (k + 0.5) / 15,
            p = curve(t),
            b = a + 2.4 * k;
          const q = p.clone().add(radial(b, 0.026 + 0.026 * (1 - t), 0.042));
          limb([p, p.clone().lerp(q, 0.52), q], 0.012, 0.002, 0xe33722, 0xffbc75, 5, 3);
          lump(q, v(0.008, 0.012, 0.008), 0xf86938, 0xffdea2, 0.03, 5, 3);
        }
      }
    } else if (kind === "lotusflower") {
      const heart = v(0.044, 0.773, 0.058);
      limb([v(0, -0.04, 0), v(-0.081, 0.327, -0.071), heart], 0.027, 0.018, 0x314721, 0x839b3a, 9, 14);
      for (let j = 0; j < 3; j++) {
        const a = 0.38 + j * 2.4,
          center = radial(a, 0.24, 0.57 - j * 0.147);
        limb([v(0.02, -0.035, 0), radial(a - 0.43, 0.107, 0.23), center], 0.021, 0.013, 0x293c17, 0x749c39);
        patch(64, 9, (u, t) => {
          const b = a + 0.15 + u * (TAU - 0.3),
            s = 0.5 + 0.5 * cos(u * TAU * 14);
          const d = 0.297 * t * (1 + 0.035 * sin(b * 11) - 0.71 * pow(abs(2 * u - 1), 31));
          const p = center
            .clone()
            .add(radial(b, d, d * (0.09 + 0.06 * sin(b * 7) + 0.03 * s - 0.21 * sin(b))));
          const c = color(0x245034, 0x69b84e, 0.38 + 0.3 * cos(t * 4) + 0.24 * s);
          return [p, c.lerp(color(0xbada52), 0.39 * pow(s, 4) + 0.44 * pow(t, 7)), u, t];
        });
      }
      // Staggered whorls, cream bases and translucent blushed tips.
      for (let j = 0; j < 28; j++) {
        const f = j / 28,
          a = j * 2.4 + phase,
          len = 0.095 + 0.284 * f + 0.021 * r();
        patch(10, 11, (u, t) => {
          const s = 2 * u - 1,
            w = (0.043 + 0.055 * f) * pow(sin(t * PI), 0.73);
          const d = 0.024 + len * t * (0.68 + 0.32 * t);
          const h = t * (0.266 - 0.172 * f) + 0.082 * sin(t * PI) * (0.15 - f) + w * 0.45 * s * s;
          const p = heart
            .clone()
            .add(radial(a, d, h - 0.24 * d * sin(a)))
            .add(radial(a + PI * 0.5, w * s, 0));
          const c = color(0xffe7c1, 0xfb7caa, t * t * 0.66 + f * 0.23);
          c.lerp(color(0xd83367), 0.41 * pow(t, 6) + 0.23 * s * s);
          return [p, c.multiplyScalar(0.85 + 0.23 * t + 0.07 * cos(s * 14)), u, t];
        });
      }
      lump(heart.clone().add(v(0, 0.064, 0)), v(0.084, 0.065, 0.084), 0xbc6507, 0xffdb40, 0.03, 18, 8);
      for (let j = 0; j < 28; j++) {
        const a = j * 2.4,
          tip = heart.clone().add(radial(a, 0.036 + 0.063 * r(), 0.116 + 0.04 * r()));
        limb([heart, heart.clone().lerp(tip, 0.5), tip], 0.008, 0.004, 0xe98513, 0xffce37, 5, 4);
        lump(tip, v(0.009, 0.017, 0.009), 0xf28b0d, 0xffec6e, 0, 5, 4);
      }
    } else if (kind === "sword") {
      for (let j = 0; j < 17; j++) {
        const a = j * 2.4 + phase,
          f = j / 16,
          d = 0.12 + 0.49 * f,
          h = 1.49 - 0.82 * f + r() * 0.15;
        function blade(t) {
          const k = t * t;
          return radial(
            a + 0.27 * sin(t * 3 + a),
            0.037 + d * (0.53 * k + 0.47 * t),
            h * t - 0.03 - 0.23 * f * k * k,
          );
        }
        limb([blade(0), blade(0.11), blade(0.244)], 0.019, 0.011, 0x34512b, 0x96b745, 7, 6);
        patch(14, 19, (u, t) => {
          const s = u * 2 - 1,
            w = (0.087 + 0.07 * f) * pow(sin(t * PI), 0.74),
            edge = abs(s);
          const p = blade(0.205 + 0.795 * t).add(
            radial(a + PI * 0.5 + 0.69 * t + 0.3 * sin(a), w * s, 0.021 * s * sin(t * 8 + a)),
          );
          p.add(radial(a, w * (0.33 * s * s + 0.126 * sin(t * 18 + a) * edge), -0.02 * s * s));
          const stripe = pow(0.5 + 0.5 * cos(15 * s + t * 3 + 0.35 * sin(t * 21)), 3);
          const c = color(0x1e6829, 0xa2cb32, 0.42 * t + 0.31 * stripe + 0.12 * sin(11 * t + a));
          c.lerp(color(0xe5eb79), 0.76 * pow(1 - edge, 19) + 0.29 * pow(edge, 9));
          return [p, c.multiplyScalar(0.53 + 0.57 * t), u, t];
        });
      }
    } else if (kind === "barrel") {
      for (let j = 0; j < 3; j++) {
        const origin = [v(-0.071, -0.048, -0.037), v(0.269, -0.05, 0.13), v(-0.314, -0.05, 0.214)][j];
        const s = [1, 0.63, 0.4][j],
          a0 = phase + j * 2.4;
        const shape = (a, t) => {
          const w =
            0.271 +
            0.058 * sin(PI * t) -
            0.027 * t +
            0.014 * sin(a * 17 + t * 3) +
            0.011 * cos(a * 7 + t * 4);
          const p = radial(a, w, t * (0.954 + 0.036 * sin(4 * a) + 0.034 * cos(7 * a + a0)));
          p.x += t * (j === 1 ? 0.18 : -0.07);
          p.z += t * (j === 0 ? -0.057 : 0.123);
          return p.multiplyScalar(s).add(origin);
        };
        const base = [0x68134a, 0x963429, 0x741148][j],
          tip = [0xff9155, 0xffbd48, 0xff6187][j];
        patch(
          68,
          17,
          (u, t) => {
            const a = -u * TAU;
            const c = color(
              base,
              tip,
              Math.min(1, 0.22 + 0.24 * t + 0.48 * pow(t, 6) + 0.126 * cos(17 * a + t * 3)),
            );
            return [shape(a, t), c, u * 2, t];
          },
          true,
        );
        patch(
          68,
          9,
          (u, t) => {
            const a = -u * TAU,
              d = Math.min(1, 3 * t),
              p = shape(a, 1);
            p.add(radial(a, -s * (0.058 * d + 0.194 * t * t), s * (0.026 * sin(PI * d) - 0.78 * t * t)));
            const c = color(tip, 0x280825, Math.min(1, 3.08 * t * t + 0.71 * t));
            return [p, c, u * 2, 1 + t];
          },
          true,
        );
        for (let k = 0; k < (j === 0 ? 76 : 43); k++) {
          const a = r() * TAU,
            t = 0.16 + r() * 0.79,
            d = (0.014 + 0.026 * r()) * s;
          lump(shape(a, t), v(d, d * 1.56, d), base, tip, 0.12, 5, 3);
        }
      }
    } else if (kind === "pagoda") {
      // Six-sided stone lantern, hollow galleries and upturned hip rafters.
      const dark = 0x434c49,
        rock = 0xa29679,
        edge = 0xc8ba91,
        moss = 0x889548;
      function carved(p, a, j, c) {
        const rib = cos(a * 8);
        const stain = Math.max(0, sin(5 * a + phase + 7 * p.y) + 0.36 * cos(11 * a - 4 * p.y));
        p.multiplyScalar(1 + 0.004 * cos(a * 14 + p.y * 31) + 0.003 * sin(a * 17 - 24 * p.y));
        return c.lerp(new T.Color(0x6d8437), Math.min(0.69, stain * 0.53)).multiplyScalar(0.92 + 0.1 * rib);
      }
      turn(
        [
          [-0.043, 0.23, dark],
          [0.052, 0.227, rock],
          [0.082, 0.205, edge],
          [0.092, 0.169, rock],
          [0.115, 0.158, moss],
          [0.131, 0.135, rock],
          [0.14, 0.1, dark],
          [0.158, 0.112, edge],
          [0.186, 0.099, rock],
          [0.208, 0.079, rock],
          [0.31, 0.075, rock],
          [0.334, 0.093, rock],
          [0.339, 0.104, edge],
          [0.362, 0.098, dark],
          [0.376, 0.141, rock],
          [0.401, 0.168, rock],
          [0.414, 0.21, dark],
          [0.437, 0.213, edge],
          [0.452, 0.19, rock],
          [0.462, 0.143, rock],
          [0.462, 0.001, dark],
        ],
        40,
        carved,
      );
      for (let j = 0; j < 6; j++) {
        const a = (j * TAU) / 6 + 0.06;
        const offset = radial(a, 0.137, 0);
        turn(
          [
            [0.452, 0.038, dark],
            [0.468, 0.034, rock],
            [0.48, 0.028, edge],
            [0.623, 0.026, rock],
            [0.636, 0.033, edge],
            [0.65, 0.041, dark],
          ],
          8,
          carved,
          (p) => p.add(offset),
        );
        const p = radial(a + PI / 6, 0.102, 0.452);
        limb(
          [p, p.clone().add(v(0, 0.095, 0)), p.clone().add(v(0, 0.18, 0))],
          0.006,
          0.005,
          dark,
          rock,
          5,
          2,
        );
      }
      turn(
        [
          [0.45, 0.101, 0xcd6428],
          [0.491, 0.101, 0xffa340],
          [0.539, 0.1, 0xffdf83],
          [0.61, 0.102, 0xffa541],
          [0.646, 0.101, 0xbd5121],
        ],
        24,
        (p, a, j, c) => c.multiplyScalar(1.2 + 0.2 * cos(6 * a + 0.26)),
      );
      turn(
        [
          [0.624, 0.147, dark],
          [0.647, 0.189, rock],
          [0.66, 0.202, dark],
          [0.68, 0.318, dark],
          [0.708, 0.324, rock],
          [0.725, 0.303, moss],
          [0.741, 0.251, rock],
          [0.766, 0.204, moss],
          [0.801, 0.15, moss],
          [0.846, 0.107, moss],
          [0.859, 0.087, edge],
          [0.86, 0.001, rock],
        ],
        72,
        (p, a, j, c) => {
          const corner = pow(0.5 + 0.5 * cos(6 * a - 0.36), 4);
          const line = Math.min(1, Math.max(0, (p.lengthSq() - p.y * p.y) * 11));
          p.y += line * corner * 0.057;
          const s = 1 + 0.13 * corner - 0.057 * (1 - corner);
          p.x *= s;
          p.z *= s;
          return carved(p, a, j, c).multiplyScalar(0.9 + 0.19 * corner);
        },
      );
      turn(
        [
          [0.85, 0.081, dark],
          [0.87, 0.089, edge],
          [0.89, 0.058, moss],
          [0.916, 0.041, dark],
          [0.938, 0.065, rock],
          [0.965, 0.063, edge],
          [0.995, 0.041, rock],
          [1.048, 0.001, edge],
        ],
        24,
        carved,
      );
      for (let i = 0; i < 39; i++) {
        const a = r() * TAU,
          d = 0.12 + r() * 0.147,
          s = 0.009 + r() * 0.02;
        lump(
          radial(a, d, 0.715 + 0.84 * (0.303 - d) ** 1.41),
          v(s, s * 0.86, s * 1.65),
          0x344825,
          0xb0c454,
          0.18,
          6,
          3,
        );
      }
    } else if (kind === "amphora") {
      const clay = 0xc5673a,
        red = 0x893c2c,
        bright = 0xfab767,
        glaze = 0x492321;
      const transform = (p) => {
        p.y -= 0.411;
        p.applyAxisAngle(v(1, 0, 0), 0.37);
        p.applyAxisAngle(v(0, 0, 1), -0.67);
        p.y += 0.302;
        return p;
      };
      turn(
        [
          [-0.066, 0.001, glaze],
          [0.024, 0.072, red],
          [0.11, 0.098, clay],
          [0.24, 0.155, clay],
          [0.409, 0.228, clay],
          [0.481, 0.253, clay],
          [0.495, 0.258, glaze],
          [0.504, 0.26, bright],
          [0.517, 0.262, red],
          [0.546, 0.263, clay],
          [0.57, 0.262, bright],
          [0.585, 0.259, glaze],
          [0.613, 0.25, clay],
          [0.662, 0.222, clay],
          [0.694, 0.185, red],
          [0.714, 0.135, bright],
          [0.726, 0.102, glaze],
          [0.742, 0.099, clay],
          [0.794, 0.104, clay],
          [0.858, 0.117, red],
          [0.862, 0.133, bright],
          [0.884, 0.139, clay],
          [0.898, 0.124, bright],
          [0.896, 0.104, clay],
          [0.863, 0.096, red],
          [0.75, 0.082, glaze],
          [0.675, 0.149, 0x270e11],
          [0.531, 0.219, 0x190d11],
          [0.22, 0.001, 0x0d0913],
        ],
        64,
        (p, a, j, c) => {
          const nick = pow(Math.max(0, cos(a + 0.99)), 36) + 0.47 * pow(Math.max(0, cos(a - 2.92)), 20);
          if (j >= 20 && j <= 24) p.y -= 0.039 * nick;
          if (j === 8 || j === 9) c.lerp(new T.Color(glaze), 0.5 + 0.5 * cos(20 * a + 2 * (j - 8)));
          const erosion = 0.46 * Math.max(0, cos(3 * a + 7 * p.y + phase) + 0.3 * sin(13 * a + 23 * p.y));
          return c
            .lerp(new T.Color(0x628064), j > 23 ? 0 : erosion)
            .multiplyScalar(0.62 + 0.46 * Math.min(1, p.y * 2));
        },
        transform,
      );
      for (const s of [-1, 1]) {
        const pts = [
          [0.21, 0.624],
          [0.252, 0.728],
          [0.241, 0.8],
          [0.185, 0.838],
          [0.1, 0.831],
        ];
        limb(
          pts.map(([x, y]) => transform(v(x * s, y, 0))),
          0.034,
          0.025,
          clay,
          bright,
          10,
          17,
          0.58,
        );
      }
      // Calcareous collars, each with a recessed aperture aligned to the jar.
      for (let i = 0; i < 51; i++) {
        const a = [1.63, 0.63, 3.12, 4.96][i % 4] + (r() - 0.5) * 0.72;
        const y = [0.411, 0.62, 0.51, 0.306][i % 4] + (r() - 0.5) * 0.134;
        const d = y < 0.5 ? 0.258 - (0.5 - y) * 0.401 : 0.264 - (y - 0.528) ** 2 * 2.63;
        const size = 0.008 + r() ** 2 * 0.031;
        turn(
          [
            [0, 1, 0x756043],
            [0.46, 0.89, 0xceb485],
            [0.8, 0.61, 0xffecc5],
            [0.8, 0.41, 0xdcbd96],
            [0.38, 0.31, 0x361d22],
            [0.31, 0.001, 0x1c1b1c],
          ],
          8,
          (p, a, j, c) => c.multiplyScalar(0.82 + 0.2 * cos(4 * a)),
          (p) =>
            transform(
              p
                .multiplyScalar(size)
                .applyAxisAngle(v(0, 0, 1), -1.5)
                .add(v(d - 0.004, y, 0))
                .applyAxisAngle(v(0, 1, 0), -a),
            ),
        );
      }
    } else if (kind === "cave") {
      // Carve a vault by folding strata from the brow into the dark interior.
      patch(54, 37, (u, t, i, j) => {
        const a = PI * (u * 1.1 - 0.05);
        const undulate = sin(7 * a + phase) + 0.57 * cos(13 * a + phase) + 0.25 * sin(21 * a);
        const strata = [
          [-0.001, 0.001, -0.49, 0.2],
          [0.33, 0.5, -0.465, 0.45],
          [0.59, 0.688, -0.35, 0.7],
          [0.649, 0.779, -0.224, 0.93],
          [0.69, 0.807, -0.076, 1.1],
          [0.675, 0.746, 0.19, 1],
          [0.625, 0.721, 0.293, 0.94],
          [0.609, 0.673, 0.412, 0.8],
          [0.47, 0.542, 0.445, 0.54],
          [0.402, 0.466, 0.393, 0.31],
          [0.363, 0.446, 0.241, 0.19],
          [0.34, 0.451, 0.002, 0.11],
          [0.271, 0.35, -0.187, 0.053],
          [0.178, 0.27, -0.275, 0.024],
          [0.001, 0.001, -0.282, 0.009],
        ];
        const low = Math.min(13, Math.floor(t * 14)),
          f = t * 14 - low;
        const [x, y, z, lum] = strata[low].map((v, i) => v * (1 - f) + f * strata[low + 1][i]);
        const base =
          0.052 * undulate +
          0.027 * sin(31 * a + 12 * t + phase) +
          0.047 * cos(t * 31 + 7 * a) +
          0.027 * cos(44 * a + 41 * t);
        const p = v(
          (1 + base) * x * cos(a) - 0.09 * y + (0.064 + 0.055 * sin(phase)) * t,
          y * (Math.max(0, sin(a)) ** 0.68 * (1 + base) - 0.093),
          z + sin(PI * t) * (0.059 * undulate + 0.034 * cos(17 * a + t * 18)),
        );
        const c = color(0x463d37, 0xa79786, 0.48 + 0.37 * sin(11 * a + 4 * t + phase));
        c.lerp(
          new T.Color(0x729355),
          t > 0.21 && t < 0.45 ? Math.max(0, 0.42 + 0.34 * cos(a * 7 + t * 9)) : 0,
        );
        return [p, c.multiplyScalar(lum * (0.87 + base)), u * 3, t * 3.35];
      });
      for (let j = 0; j < 56; j++) {
        const s = j % 2 ? -1 : 1,
          h = r() ** 2 * 0.594,
          d = 0.039 + 0.14 * r() * (1 - 0.75 * h);
        const x = (0.552 - 0.154 * h) * s - 0.056 * h;
        lump(
          v(x, h, 0.36 - 0.18 * r()),
          v(d, d * (0.8 + r()), d * 1.37),
          0x231e23,
          j % 4 ? 0xab9b8c : 0x919b59,
          0.18,
          9,
          6,
        );
      }
    } else if (kind === "brain") {
      const fold = folds();
      lump(v(0, 0.126, 0), v(0.421, 0.261, 0.391), 0x2f1b23, 0x75555a, 0.11, 26, 8);
      patch(
        118,
        52,
        (u, t) => {
          const a = -TAU * u,
            b = -0.82 + t * 2.391;
          const ruffle =
            0.028 * sin(4 * a + b + phase) + 0.033 * cos(5 * a - 3 * b) + 0.021 * sin(3 * a + 4 * b);
          const vein = fold(u, 0.464 * t),
            d = (0.561 + ruffle + 0.024 * vein) * cos(b);
          const p = radial(a, d, 0.422 + sin(b) * (0.466 + 0.022 * vein + 0.005 * cos(7 * a) * cos(b)));
          p.z *= 0.917;
          const c = color(0x144154, 0x65f1a7, 0.55 + 0.44 * sin(a * 3 + phase + b * 2));
          c.lerp(new T.Color(0xbafa47), 0.43 * Math.max(0, cos(3 * b + a * 2)));
          return [p, c.multiplyScalar(0.61 + 0.47 * t), u, 0.464 * t];
        },
        true,
      );
    } else if (kind === "bamboo") {
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * 0.13,
          z = (j % 2 ? -0.083 : 0.049) + 0.038 * r(),
          h = [0.682, 0.96, 1.096, 0.808, 0.52][j];
        const center = (y) => v(x + 0.38 * x * y + 0.022 * sin(5 * y + phase + j), y, z - 0.074 * y);
        const width = 0.032 + r() * 0.019;
        const nodes = [3, 4, 5, 4, 2][j];
        for (let i = 0; i < nodes; i++) {
          const anchor = (h * i) / nodes;
          turn(
            [
              [-0.052, 0.85, 0x3e5121],
              [0.024, 0.98, 0x727830],
              [0.63, 0.86, 0xa4b64f],
              [0.858, 0.94, 0x829a35],
              [0.917, 1.03, 0xb7b752],
              [0.928, 1.115, 0xe1c780],
              [0.976, 1.09, 0x5d7837],
              [1, 0.965, 0x40432d],
              [1, 0.753, 0xddc488],
              [0.89, 0.61, 0x201f12],
              [0.855, 0, 0x121517],
            ],
            13,
            (p, a, k, c) => c.multiplyScalar(0.82 + 0.17 * cos(5 * a + j) + 0.28 * anchor),
            (p) => center(anchor + (p.y * h) / nodes - 0.018).add(v(p.x * width, 0, p.z * width)),
          );
          for (let tuft = 0; tuft < 4; tuft++) {
            const a = r() * TAU,
              p = center(anchor + 0.012);
            p.add(radial(a, 0.84 * width, 0));
            const size = 0.007 + r() * 0.013;
            lump(p, v(size, size * 1.48, size), 0x183921, 0x639938, 0.134, 5, 3);
          }
          if ((i + j) % 2 === 0 && i + 1 !== nodes) continue;
          const joint = center(anchor + h / nodes - 0.04),
            a = j * 2.41 + i * 1.89;
          const tip = joint.clone().add(radial(a, 0.146, 0.089));
          limb(
            [joint, joint.clone().add(radial(a, 0.082, 0.071)), tip],
            0.012,
            0.003,
            0x55601c,
            0x98993a,
            6,
            4,
          );
          for (let k = 0; k < 6; k++) {
            const start = joint.clone().lerp(tip, 0.51 + k * 0.094),
              b = a + sin(k * 2.4) * 1.39;
            start.y += 0.021 * (1 - k / 5);
            const len = 0.103 + 0.17 * r(),
              rise = 0.019 + 0.113 * r(),
              wid = 0.018 + 0.014 * r();
            patch(3, 9, (u, t) => {
              const d = pow(Math.max(0, sin(PI * pow(t, 0.72))), 0.91);
              const p = start.clone().add(radial(b, t * len, rise * t + 0.052 * sin(t * PI) - 0.08 * t * t));
              p.add(radial(b + PI / 2, (u - 0.5) * wid * 2 * d, 0.018 * d * (0.5 - abs(u - 0.5))));
              return [
                p,
                color(0x175230, k % 3 ? 0xa2d656 : 0x57c28d, t).multiplyScalar(1.2 - 0.61 * abs(u - 0.5)),
                u,
                t,
              ];
            });
          }
        }
      }
    } else if (kind === "crystal") {
      lump(v(0, 0.039, 0), v(0.52, 0.2, 0.402), 0x130a26, 0x463469, 0.078, 31, 11);
      for (let j = 0; j < 78; j++) {
        const a = j * 2.4,
          d = 0.429 + r() * 0.051;
        const p = radial(a, d, 0.066 + r() * 0.039);
        p.z *= 0.783;
        const size = 0.03 + r() * 0.055;
        lump(p, v(size, size * 1.28, size), 0x231939, 0xa897bc, 0.21, 6, 4);
      }
      for (let j = 0; j < 80; j++) {
        const a = 2.39996 * j + phase,
          d = Math.sqrt(j / 80),
          h = (0.208 + 0.825 * (1 - d) ** 2) * (0.77 + 0.4 * r());
        const radius = (0.038 + 0.086 * (1 - d)) * (0.62 + 0.78 * r());
        const foot = radial(a, 0.421 * d, 0.143 - 0.066 * d);
        foot.z *= 0.78;
        const bump = v(0, 1, 0),
          align = new T.Quaternion().setFromUnitVectors(bump, radial(a, 0.65 * d, 1).normalize());
        const spin = r() * PI,
          tint = color(0x4823c8, 0xc569ff, r());
        const crown = Array.from({ length: 6 }, () => 0.676 + 0.138 * r());
        for (let side = 0; side < 6; side++) {
          const facet = 0.18 + 0.96 * r(),
            cap = 0.46 + 0.59 * r();
          patch(1, 7, (u, t, i, k) => {
            const a = side + i,
              th = spin + (a * PI) / 3;
            const y = [-0.225, 0.092, 0.33, 0.59, crown[a % 6], crown[a % 6] + 0.006, 0.98, 1][k];
            const w = radius * [0.79, 0.98, 1, 1, 1, 0.979, 0.09, 0.001][k];
            const p = radial(th, w, h * y);
            if (k > 5) p.x += radius * 0.214;
            p.applyQuaternion(align).add(foot);
            const c = color(0x241039, tint, Math.min(1, y + 0.52)).multiplyScalar(k < 5 ? facet : cap);
            c.lerp(new T.Color(0xcbf9ff), [0.03, 0.073, 0.018, 0.036, 0.21, 0.012, 0.56, 0.72][k]);
            if (j > 39) c.lerp(new T.Color(0xc1c0f7), d * 0.24);
            return [p, c, u, t];
          });
        }
      }
    } else if (["stone", "lava", "moss"].includes(kind)) {
      const moss = kind === "moss",
        lava = kind === "lava";
      const h = moss ? 0.34 : lava ? 0.69 : 0.82;
      const lean = 0.16 * cos(phase * 4.7) + 0.08;
      const profile = (a, t) => {
        const b = phase + a + (lava ? 1.86 : 0);
        const swell = pow(Math.max(0.00001, 1 - pow(abs(2 * t - 0.72), 3) / 2.097), 0.46);
        const d =
          0.5 *
          (1 + 0.048 * cos(2 * a + phase) + 0.039 * sin(5 * a + phase * 5.3 + 2 * t)) *
          swell *
          (1 + 0.1 * sin(4 * b + 2 * t) + 0.06 * sin(7 * a + phase - t * 3) + 0.055 * cos(3 * a + 8 * t));
        const y = h * (t - 0.07 + (0.05 * sin(3 * b) + 0.025 * cos(7 * a)) * sin(PI * t));
        return v(
          d * cos(a) + (moss ? 0 : lava ? -0.08 : lean) * (t - 0.25),
          y,
          -0.79 * d * sin(a) + 0.055 * sin(t * 6 + phase),
        );
      };
      patch(
        moss ? 32 : 56,
        moss ? 20 : 40,
        (u, t) => {
          const a = u * TAU,
            p = profile(a, t);
          const layer = t + 0.075 * sin(a + phase) + 0.023 * cos(4 * a + 2 * t) + 0.024 * sin(12 * a + 8 * t);
          const fault = 0.7 * cos(a * 5 + phase * 3 + 3 * t) + 0.3 * sin(a * 11 + 2 * t);
          const seam = sin(19 * layer + phase + 0.24 * fault);
          const ridge = 0.014 * cos(69 * layer) + 0.012 * cos(a * 9 - 29 * t) + 0.006 * cos(27 * a - 37 * t);
          if (!moss) {
            const breakage = pow(Math.max(0, 1 - abs(fault) * 3), 2);
            const bedding = pow(Math.max(0, 1 - abs(seam) * 2.7), 2);
            const falloff = sin(PI * t);
            const notch = falloff * (ridge - 0.059 * breakage - (lava ? 0.043 : 0.023) * bedding);
            p.x += cos(a) * notch;
            p.z -= sin(a) * notch;
            p.y += falloff * (0.033 * cos(4 * a + 5 * t + phase) + 0.006 * sin(9 * a + 21 * t));
          }
          const c = moss
            ? color(0x244b32, 0x76aa40, t)
            : lava
              ? color(0x783730, 0xe69b5e, t)
              : color(0x202632, 0x9da7ac, t);
          if (!moss && !lava) c.lerp(new T.Color(0xc9c3aa), 0.22 * pow(1 - abs(seam), 4));
          return [
            p,
            c.multiplyScalar(0.41 + 0.67 * t + 4 * ridge + 0.076 * fault),
            u * (lava ? 3 : 2),
            lava ? t * 1.04 + 0.036 * cos(a * 3 + phase) : 0.59 * t + 0.41 * layer,
          ];
        },
        true,
      );
      if (moss) {
        for (let j = 0; j < 436; j++) {
          const a = j * 2.4,
            t = 0.2 + 0.795 * pow(r(), 0.63),
            p = profile(a, t);
          const q = p.clone().add(radial(-a, 0.06 * (1 - t), 0.024 + 0.042 * r()));
          const c = color(0x4c973c, 0xc7ed52, r());
          for (let k = 0; k < 3; k++) {
            const tip = q.clone().add(radial(k * 2.094 + a, 0.059 * r(), 0.03 * r()));
            const side = radial(k * 2.094 + a + 1.57, 0.012 + 0.005 * r(), 0);
            patch(1, 2, (u, f) => [
              p
                .clone()
                .lerp(tip, f)
                .addScaledVector(side, (u * 2 - 1) * (f === 1 ? 0.11 : f === 0 ? 0.39 : 1)),
              color(0x183c25, c, f * t + 0.18),
              u * 0.18 + 0.32 * k,
              f * 0.21 + 0.026 * j,
            ]);
          }
        }
      }
    } else if (kind === "root") {
      // Bleached sapwood on the narrow tips, shaded furrows on the buttress.
      function wood(data, thickness, end = 0.002) {
        limb(
          data.map((p) => v(...p)),
          thickness,
          end,
          0x391c11,
          0xdca06b,
          thickness > 0.06 ? 16 : 9,
          thickness > 0.09 ? 23 : 13,
          1,
        );
      }
      wood(
        [
          [0.16, -0.14, 0],
          [0.09, 0.23, 0],
          [-0.18, 0.37, 0.07],
          [-0.39, 0.58, 0.03],
          [-0.52, 0.69, 0.05],
          [-0.64, 0.94, 0],
        ],
        0.161,
      );
      wood(
        [
          [-0.08, 0.29, 0.03],
          [-0.05, 0.46, 0.08],
          [-0.14, 0.68, 0.16],
          [-0.09, 0.97, 0.15],
        ],
        0.078,
      );
      wood(
        [
          [-0.126, 0.63, 0.15],
          [-0.21, 0.78, 0.23],
          [-0.235, 0.92, 0.29],
        ],
        0.026,
      );
      wood(
        [
          [-0.32, 0.52, 0.04],
          [-0.5, 0.53, 0.09],
          [-0.72, 0.7, 0.18],
          [-0.85, 0.73, 0.2],
        ],
        0.039,
      );
      wood(
        [
          [-0.51, 0.68, 0.05],
          [-0.5, 0.79, -0.05],
          [-0.44, 0.86, -0.11],
        ],
        0.019,
      );
      wood(
        [
          [0.1, 0.13, -0.01],
          [0.28, 0.33, -0.03],
          [0.54, 0.45, -0.12],
          [0.74, 0.68, -0.14],
        ],
        0.115,
      );
      wood(
        [
          [0.41, 0.375, -0.085],
          [0.41, 0.57, -0.13],
          [0.34, 0.74, -0.2],
        ],
        0.041,
      );
      wood(
        [
          [0.57, 0.47, -0.12],
          [0.69, 0.49, 0],
          [0.83, 0.58, 0.05],
        ],
        0.029,
      );
      // Branchlets and a weathered collar that merges the fork into the trunk.
      wood(
        [
          [0.15, 0.055, 0.044],
          [0.074, 0.19, 0.085],
          [-0.153, 0.336, 0.109],
          [-0.292, 0.44, 0.135],
          [-0.378, 0.492, 0.21],
        ],
        0.071,
      );
      wood(
        [
          [-0.243, 0.4, 0.096],
          [-0.355, 0.44, 0.159],
          [-0.457, 0.462, 0.205],
          [-0.482, 0.53, 0.273],
        ],
        0.025,
      );
      wood(
        [
          [0.221, 0.267, -0.022],
          [0.238, 0.39, 0.065],
          [0.36, 0.507, 0.087],
          [0.416, 0.524, 0.179],
        ],
        0.039,
      );
      wood(
        [
          [-0.112, 0.682, 0.166],
          [-0.124, 0.798, 0.138],
          [-0.063, 0.849, 0.11],
          [-0.041, 0.924, 0.093],
        ],
        0.016,
      );
      for (let j = 0; j < 8; j++) {
        const a = (j * TAU) / 8 + 0.22 * sin(j * 5.4 + phase);
        const p = v(0.1, 0.17 + 0.07 * r(), 0);
        const length = 0.35 + 0.25 * r();
        wood(
          [
            p,
            p.clone().add(radial(a, 0.16, -0.1)),
            radial(a + 0.15 * cos(a * 4 + phase), length * 0.68, 0.055 + 0.04 * r()).add(v(0.12, 0, 0)),
            radial(a + 0.19, length, -0.025).add(v(0.1, 0, 0)),
          ],
          0.056 + 0.064 * r(),
        );
      }
    } else if (["grass", "red", "fern"].includes(kind)) {
      const grass = kind === "grass",
        red = kind === "red";
      function blade(base, a, length, rise, width, arch, hue) {
        const curl = (r() - 0.5) * 1.7,
          twist = (r() - 0.5) * 2;
        const deep = red ? 0x8b2525 : grass ? 0x205534 : 0x144827;
        const tip = red
          ? color(0xef3430, 0xff9b54, hue)
          : grass
            ? color(0x70ae32, 0xcfe561, hue)
            : color(0x30874c, 0x96e05e, hue);
        patch(grass ? 4 : red ? 4 : 10, red ? 7 : 17, (u, t) => {
          const f = 2 * u - 1,
            b = a + curl * t * 0.55;
          const w =
            width *
            (grass ? 0.05 + 0.95 * pow(1 - t, 0.46) : pow(sin(PI * pow(t, red ? 1.18 : 0.87)), 0.64) + 0.013);
          const p = base.clone().add(radial(b, length * pow(t, 1.27), t * rise + arch * sin(PI * t)));
          const angle = b + PI * 0.5 + twist * t * 0.65;
          if (grass) {
            p.x += 0.097 * t * sin(6 * t + phase + 0.49 * cos(a)) + 0.033 * t * sin(11 * t + a);
            p.z += 0.036 * t * cos(t * 5 + a);
            p.add(radial(b, w * f * f * 0.32, 0));
          }
          p.add(
            radial(
              angle,
              w * f * (1 + 0.052 * cos(15 * t + f)),
              w *
                (0.24 * f * f +
                  0.29 * f * sin(6 * t + a) +
                  0.38 * twist * f +
                  0.09 * f * f * cos(28 * t + f)),
            ),
          );
          const tint = color(deep, tip, 0.14 + 0.84 * pow(t, 0.72));
          tint.multiplyScalar(
            (1 - 0.24 * abs(f)) *
              (f === 0 ? 1.24 : 1) *
              (0.53 + 0.78 * hue) *
              (0.86 + 0.18 * sin(9 * t + a) + 0.08 * f),
          );
          if (abs(f) > 0.92) tint.lerp(new T.Color(red ? 0xffb351 : 0xdfea4f), 0.076 * t);
          return [p, tint];
        });
      }
      if (red) {
        for (let j = 0; j < 5; j++) {
          const a = phase + 2.4 * j,
            h = j === 0 ? 0.99 : 0.53 + 0.36 * r();
          const stem = (t) =>
            radial(a, (0.082 * j) / 3 + (j === 0 ? 0 : 0.2 * t), t * h - 0.022).add(
              v(0.04 * sin(t * 6 + a), 0, 0),
            );
          limb([0, 0.25, 0.5, 0.75, 1].map(stem), 0.012, 0.003, 0x68381d, 0xf87040, 5);
          for (let i = 0; i < 9; i++) {
            const t = 0.14 + 0.106 * i;
            for (let k = 0; k < 2; k++)
              blade(
                stem(t),
                a + i * 1.6 + k * PI,
                0.197 - 0.11 * t * t,
                0.054 + t * 0.049 + 0.031 * cos(i + j),
                0.048 * (1.2 - 0.46 * t),
                0.031 + 0.021 * sin(j + k * 1.2 + i),
                r() * 0.46 + t * 0.52,
              );
          }
        }
      } else {
        const count = grass ? 26 : 14;
        for (let j = 0; j < count; j++) {
          const a = phase + 2.4 * j,
            f = (j + 1) / count;
          const start = radial(a, 0.08 * f, -0.026);
          if (grass)
            blade(
              start,
              a,
              0.07 + 0.34 * f,
              1.07 - 0.43 * f + 0.14 * r(),
              0.014 + 0.028 * r(),
              0.2 * f,
              0.18 + 0.8 * r(),
            );
          else {
            const p = radial(a, 0.035 + 0.18 * f, 0.46 - 0.31 * f + 0.063 * r());
            limb(
              [
                start,
                start
                  .clone()
                  .lerp(p, 0.55)
                  .add(v(0, 0.048, 0)),
                p,
              ],
              0.016,
              0.009,
              0x193f29,
              0x6f9f32,
              5,
              4,
            );
            blade(p, a, 0.08 + 0.37 * f, 0.58 - 0.65 * f, 0.109 + 0.054 * r(), 0.15 * f, 0.2 + 0.79 * r());
          }
        }
      }
    } else if (kind === "fan") {
      const branch = (p, a, l, d, depth) => {
        const b = a + 0.38 * (r() - 0.5),
          offset = (r() - 0.5) * l * 0.65;
        const q = p.clone().add(v(l * sin(b), l * cos(b), offset));
        const mid = p
          .clone()
          .lerp(q, 0.5)
          .add(v(0.04 * l, 0, 0.1 * l));
        const ink = color(0xff8291, 0xa51647, depth / 5).multiplyScalar(0.91 + 0.17 * cos(a * 13 + phase));
        limb(
          [p, mid, q],
          d,
          depth ? d * 0.7 : 0,
          ink,
          depth ? color(ink, 0xff557d, 0.55) : 0xffd7b2,
          depth > 2 ? 6 : 5,
          depth === 0 ? 4 : depth > 2 ? 4 : 3,
          0.66,
        );
        if (depth) {
          for (const sign of [-1, 1])
            branch(q, b * 0.74 + sign * (0.29 + 0.38 * r()), l * (0.65 + 0.24 * r()), d * 0.72, depth - 1);
          if (depth === 3) branch(mid, b * 0.62 - 0.67, l * 0.72, d * 0.45, depth - 1);
        }
      };
      for (let i = -1; i <= 1; i++)
        branch(v(i * 0.028, -0.015, 0.045 * i), i * 0.93, i ? 0.247 : 0.312, 0.053, 5);
    } else if (kind === "tube") {
      // Continuous sponge surface runs over the rolled rim into the dark osculum.
      const wall = [
        [0, 0.89, 0],
        [0.055, 0.98, 0.09],
        [0.14, 0.74, 0.19],
        [0.26, 0.81, 0.24],
        [0.39, 0.76, 0.31],
        [0.5, 0.84, 0.47],
        [0.6, 0.85, 0.59],
        [0.68, 0.93, 0.73],
        [0.78, 0.92, 0.83],
        [0.86, 0.96, 0.91],
        [0.93, 1, 0.97],
        [0.985, 0.98, 1],
        [1, 0.88, 1],
        [0.985, 0.73, 0.78],
        [0.92, 0.69, 0.4],
        [0.77, 0.62, 0.15],
        [0.57, 0.47, 0.03],
        [0.53, 0.004, 0],
      ];
      for (let j = 0; j < 8; j++) {
        const a = phase + j * 2.4,
          w = 0.095 + 0.046 * r(),
          h = j === 0 ? 1 : 0.42 + 0.38 * r(),
          tilt = j ? 0.14 + 0.13 * r() : 0.04;
        const base = j ? 0.14 + 0.011 * j : 0;
        patch(
          24,
          wall.length - 1,
          (u, t, i, k) => {
            const [y, d, f] = wall[k],
              b = u * TAU;
            const p = radial(a + 0.19 * sin(3 * y + j), base + tilt * y * y + 0.054 * y, y * h - 0.042);
            const rib =
              0.03 * cos(5 * b + 4 * y + j) +
              0.018 * sin(7 * b - 3 * y + a) +
              0.021 * cos(11 * b + 15 * y + a);
            const radius = w * d * (1 + rib + 0.043 * sin(y * 27 + j));
            p.add(
              radial(
                -b,
                radius,
                w *
                  y *
                  (0.093 * cos(3 * b + a) +
                    0.041 * sin(7 * b - y * 11 + a) -
                    0.38 * sin(-b) -
                    0.62 * tilt * cos(b + a)),
              ),
            );
            const c =
              k >= wall.length - 5
                ? color(0x330f09, 0xff9319, f)
                : color(0x8b230a, 0xff6510, f).lerp(new T.Color(0xffc546), pow(f, 8) * 0.82);
            return [
              p,
              c.multiplyScalar(0.92 + rib + 0.14 * cos(4 * b + a)),
              u + 0.39 * j,
              (k >= wall.length - 5 ? 2.02 - y : y) * 1.15 + 0.23 * j,
            ];
          },
          true,
        );
      }
    } else if (kind === "lotus") {
      // Petioles rise in offsets, keeping each scalloped pad at its own depth.
      function petiole(a, spread, h) {
        const base = radial(a, 0.047, -0.035),
          tip = radial(a, spread, h);
        const path = [
          base,
          radial(a - 0.44, spread * 0.15, 0.28 * h),
          radial(a + 0.19, spread * 0.7, 0.71 * h),
          tip,
        ];
        limb(path, 0.015, 0.008, 0x503725, 0xa3c352, 7, 13, 0.24);
        return tip;
      }
      for (let j = 0; j < 8; j++) {
        const a = phase + 2.398 * j,
          h = 0.937 - j * 0.09 + r() * 0.056;
        const center = petiole(a, 0.162 + 0.126 * sin((j + 1) * 0.4) + 0.08 * r(), h);
        const radius = 0.161 + r() * 0.082,
          angle = a + 0.52,
          tilt = 0.16 + r() * 0.34;
        const deep = color(0x6a3835, 0x2f553d, r() * 0.91);
        const top = color(0x328658, 0x84bb48, r());
        patch(48, 8, (u, t) => {
          const b = angle + 0.13 + (TAU - 0.26) * u;
          const slit = 1 - 0.59 * pow(abs(2 * u - 1), 17);
          const d =
            radius * (0.003 + 0.997 * t) * slit * (1 + 0.055 * sin(b * 5 + phase) + 0.033 * cos(b * 10 + a));
          const rib = pow(0.5 + 0.5 * cos(u * TAU * 16), 4);
          const p = center
            .clone()
            .add(
              radial(
                b,
                d,
                d * (0.19 * t - 0.15 * cos(b - a) - tilt * sin(b) + 0.083 * cos(6 * b + a) + 0.03 * rib),
              ),
            );
          p.z -= 0.097 * d * sin(b);
          const c = color(deep, top, 0.55 + 0.35 * sin(PI * t) + 0.11 * rib);
          c.lerp(new T.Color(0xc5de68), 0.29 * rib * (1 - t) + 0.29 * pow(t, 6));
          return [p, c.multiplyScalar(0.74 + 0.29 * h + 0.113 * sin(4 * b + phase)), u, t];
        });
      }
      // A single new bud just above the youngest leaf, with folded sepals.
      const bud = petiole(1.49, 0.358, 0.951);
      for (let j = 0; j < 12; j++) {
        const a = phase + j * 2.4,
          f = j / 12;
        patch(6, 6, (u, t) => {
          const s = 2 * u - 1,
            w = 0.063 * pow(sin(t * PI), 0.68);
          const p = bud
            .clone()
            .add(radial(a, 0.008 + 0.056 * sin(PI * t) + 0.158 * f * f * t, t * (0.212 - 0.092 * f)));
          p.add(radial(a + PI * 0.5, s * w, -s * s * w * 0.32));
          const c = color(j > 8 ? 0xab4752 : 0xe05287, j > 8 ? 0xffa8c0 : 0xffeecc, t);
          return [p, c, u, t];
        });
      }
    } else if (kind === "kelp") {
      // Ruffled marginal tissue is longer than the central blade. Its folds
      // deepen towards the edge, with the stout midrib held in tension.
      for (let j = 0; j < 11; j++) {
        const a = phase + 2.4 * j,
          f = j / 11,
          h = 1.1 - 0.47 * f + 0.1 * r();
        const width = 0.059 + 0.047 * r(),
          reach = 0.083 + f * 0.342,
          twist = 1.7 * (r() - 0.5);
        const tip = color(0x7eaf38, 0xeaae48, r()),
          dark = color(0x194c31, 0x754a14, r());
        const ledge = 0.047 + r() * 0.062;
        const stalk = radial(a, 0.08 + f * 0.087, ledge);
        limb(
          [radial(a, 0.054, -0.035), radial(a + 0.18, 0.085, 0.055), stalk],
          0.024,
          0.013,
          0x4f3818,
          0xc6a341,
          6,
          4,
          0.31,
        );
        patch(10, 39, (u, t) => {
          const b = a + twist * t + 0.32 * sin(6 * t + phase),
            s = 2 * u - 1;
          const d = width * pow(sin(PI * pow(t, 0.79)), 0.48) * (0.77 + 0.23 * cos(7 * t + a));
          const ruffle = sin(t * 41 + 2.4 * s + 0.86 * sin(9 * t) + a);
          const p = stalk
            .clone()
            .add(radial(b, reach * pow(t, 1.55), t * (h - ledge) + 0.175 * f * sin(PI * t)));
          p.x += 0.088 * t * sin(6.1 * t + a * 0.21) + 0.055 * t;
          p.add(radial(b + PI / 2, d * s * (1 + 0.069 * ruffle), d * s * s * 0.246 * cos(t * 19 + a)));
          p.add(radial(b, d * (0.13 * s + 0.28 * pow(s, 4) * ruffle + 0.26 * s * s * sin(11 * t + a)), 0));
          const c = color(dark, tip, 0.067 + 0.79 * t);
          const line = pow(1 - abs(s), 10);
          c.lerp(new T.Color(0xdab24a), line * 0.4 + 0.17 * pow(s, 6));
          return [p, c.multiplyScalar(0.89 + 0.11 * sin(17 * t + b) + 0.15 * ruffle * s * s), u, t];
        });
      }
    } else if (kind === "arch") {
      // A single continuous arched ring section leaves the swim-through clear.
      patch(
        42,
        76,
        (u, t) => {
          const a = PI * t,
            b = u * TAU,
            shoulder = cos(a),
            rise = sin(a);
          const strata = 0.75 * rise + 0.115 * shoulder + 0.043 * sin(3 * b + 3 * a);
          const seam = sin(35 * strata + phase + 0.36 * sin(7 * b));
          const grain =
            0.064 * cos(7 * b + 13 * a) + 0.045 * sin(11 * b - 26 * a + phase) + 0.028 * cos(17 * b + 27 * a);
          const ridges = 0.043 * seam - 0.086 * pow(1 - abs(seam), 3);
          const d =
            (0.182 + 0.096 * pow(abs(shoulder), 5) + 0.044 * cos(5 * a + 0.2 * phase)) *
            (1 + grain + ridges + 0.125 * sin(3 * b + a) + 0.097 * sin(4 * b - 9 * a + phase));
          const x = (0.512 + d * cos(b)) * shoulder + 0.021 * cos(6 * a) * rise;
          const y = (0.884 + d * cos(b)) * rise - 0.088 + 0.036 * sin(8 * a + phase) * rise;
          const z = d * 1.29 * sin(b) + 0.077 * cos(5 * a + phase) + 0.026 * sin(13 * a + b);
          const layer = 0.46 + 0.27 * cos(21 * y + 2 * x + z) + 0.23 * seam;
          const c = color(0xa06940, 0xd4ac7b, layer);
          const shade = 0.42 + 0.47 * rise + 0.17 * cos(b) + grain + 0.14 * sin(13 * b - 8 * a);
          c.lerp(
            new T.Color(0x5b7550),
            0.44 * pow(Math.max(0, cos(b)), 2) * (0.65 + 0.35 * cos(x * 21 + z * 11)),
          );
          return [v(x, y, z), c.multiplyScalar(Math.max(0.13, shade)), u * 2, t * 4 + 0.044 * sin(14 * b)];
        },
        true,
      );
      for (let j = 0; j < 13; j++) {
        const s = j % 2 ? 1 : -1,
          x = s * (0.382 + 0.301 * r()),
          z = 0.127 + 0.189 * r();
        const w = 0.086 + 0.117 * r(),
          h = 0.117 + 0.123 * r();
        patch(
          13,
          8,
          (u, t) => {
            const b = TAU * u,
              d =
                w *
                pow(sin(PI * (0.31 + 0.69 * t)), 0.49) *
                (1 + 0.14 * sin(5 * b + 13 * t) + 0.091 * cos(7 * b + phase));
            return [
              v(x + d * cos(b), h * t - 0.085, z + 0.747 * d * sin(b)),
              color(0x543d31, 0xc79362, t),
              u,
              t,
            ];
          },
          true,
        );
      }
    } else if (kind === "table") {
      // Flattened radial branches end in upward-growing axial corallites.
      function shelf(x, h, z, radius, size, angle) {
        const base = v(0.045, 0.12, 0),
          center = v(x, h, z);
        limb(
          [base, v(0.05 + x * 0.23, h * 0.55, z * 0.6), center],
          0.084,
          0.048,
          0x553537,
          0xc18359,
          9,
          7,
          0.81,
        );
        const stemColor = color(0x632549, 0x9a4833, r());
        const tipColor = color(0x69f2da, 0xacdfeb, r());
        for (let j = 0; j < size; j++) {
          const a = (j * TAU) / size + angle,
            d = radius * (0.86 + r() * 0.168);
          const elbow = center.clone().add(radial(a + 0.22, d * 0.42, 0.066));
          const tip = center.clone().add(radial(a, d, 0.118 + 0.045 * r()));
          const middle = center.clone().lerp(elbow, 0.56);
          limb(
            [
              middle,
              middle.clone().add(radial(a + 0.7, 0.048, 0.104)),
              middle.clone().add(radial(a + 0.9, 0.049, 0.184)),
            ],
            0.023,
            0.003,
            0xbc795b,
            tipColor,
            5,
            4,
            0.26,
          );
          limb([center, elbow, tip], 0.048, 0.024, stemColor, 0xdb9260, 6, 4, 0.89);
          for (let k = 0; k < 3; k++) {
            const node = elbow.clone().lerp(tip, 0.414 * k);
            const split = node
              .clone()
              .add(
                radial(a + (k === 2 ? 0 : k === 0 ? -1.4 : 1.38), 0.072 + 0.035 * r(), 0.046 + 0.035 * r()),
              );
            const bud = split.clone().add(v(0.014, 0.048 + 0.022 * r(), -0.014));
            limb([node, split, bud], 0.026, 0.002, 0xb2594e, tipColor, 5, 4, 0.69);
            const side = node.clone().lerp(split, 0.48);
            limb(
              [side, side.clone().add(v(-0.012, 0.065, 0.004)), side.clone().add(v(-0.018, 0.091, 0.012))],
              0.017,
              0.001,
              0xee936e,
              tipColor,
              4,
              3,
              0.42,
            );
          }
        }
      }
      limb(
        [v(0.02, -0.059, 0), v(0.006, 0.115, 0.011), v(0.045, 0.29, 0)],
        0.184,
        0.089,
        0x533a39,
        0x925645,
        13,
        7,
        0.83,
      );
      shelf(-0.281, 0.272, 0.066, 0.344, 13, phase);
      shelf(0.231, 0.478, 0.014, 0.328, 12, phase + 0.71);
      shelf(-0.115, 0.666, -0.128, 0.431, 16, phase + 1.39);
    } else if (kind === "anemone") {
      // Fluted pedal column, oral disc and concentric bands of bubble-tipped arms.
      patch(
        43,
        13,
        (u, t) => {
          const a = u * TAU,
            d =
              (0.235 + 0.063 * cos(t * TAU) + 0.114 * t + 0.051 * sin(t * PI)) *
              (1 + 0.052 * cos(13 * a + t * 5));
          return [radial(a, d, 0.271 * t - 0.034), color(0x672637, 0x673d46, t), u, t];
        },
        true,
      );
      patch(
        43,
        7,
        (u, t) => {
          const a = u * TAU,
            d = (0.006 + 0.406 * t) * (1 + 0.052 * cos(13 * a + 5));
          return [
            radial(a, d, 0.237 + (1 - t) * (0.024 * cos(41 * t) + 0.017 * t * sin(13 * a))),
            color(0xfb8f78, 0x5e4954, t),
            u,
            t,
          ];
        },
        true,
      );
      for (let j = 0; j < 78; j++) {
        const a = phase + 2.4 * j,
          f = Math.sqrt(j / 78),
          h = 0.652 - 0.24 * f + 0.144 * r();
        const d = 0.061 + 0.238 * f,
          thickness = 0.023 + 0.013 * r();
        const pink = color(0xf14068, 0xff8c87, r()),
          stem = color(0x26897e, 0x863259, r());
        const drift = 0.044 + 0.085 * r();
        patch(
          7,
          11,
          (u, t, i, k) => {
            const along = [0, 0.144, 0.279, 0.442, 0.592, 0.729, 0.793, 0.841, 0.897, 0.947, 0.983, 1][k];
            const w = thickness * [1.18, 1.09, 0.9, 0.79, 0.69, 0.82, 1.07, 1.26, 1.31, 1.02, 0.58, 0.03][k];
            const p = radial(
              a,
              d + f * f * 0.306 * pow(along, 0.92),
              0.174 + along * h - 0.138 * pow(f, 5) * along,
            );
            p.add(radial(a + 1.43, drift * sin(6.39 * along + a) * along, 0.025 * along * sin(a)));
            p.add(radial(-TAU * u, w, 0));
            const c = color(stem, pink, Math.min(1, pow(along, 2) * 1.58));
            c.lerp(new T.Color(0xffddad), pow(along, 12) * 0.86);
            return [p, c.multiplyScalar(0.32 + 0.77 * along), u * 0.29, along];
          },
          true,
        );
      }
    } else if (kind === "shell") {
      // Each fluted valve rises from the hinge and rolls over a luminous lip.
      const edge = (s, side) => {
        const x = s * 0.651,
          b = Math.max(0.001, 1 - s * s);
        const flutes = cos(5.81 * PI * s + 0.37 * sin(6 * s) + 0.27 * phase);
        const y = 0.218 + pow(b, 0.54) * ((side > 0 ? 0.366 : 0.673) + 0.061 * flutes);
        return v(x, y, side * pow(b, 0.62) * (0.307 + 0.062 * flutes));
      };
      for (const side of [1, -1]) {
        patch(96, 20, (u, t) => {
          const s = 2 * u - 1,
            lip = edge(s, side),
            b = Math.max(0.001, 1 - s * s);
          const rib = 0.5 + 0.5 * cos(5.81 * PI * s + 0.37 * sin(6 * s) + 0.27 * phase);
          const curl = sin(PI * t);
          const p = v(
            lip.x * (0.16 + 0.84 * pow(t, 0.63)),
            lip.y * t - 0.037 * (1 - t) + 0.115 * curl * b,
            lip.z * pow(t, 0.58) + side * curl * b * (0.061 + 0.048 * rib),
          );
          p.z += side * pow(0.5 + 0.5 * cos(43 * t + u + 0.42 * sin(s * 29)), 3) * 0.022 * b * t;
          const c = color(0x664353, 0xedd7a9, 0.59 * t + 0.4 * rib);
          c.lerp(new T.Color(0xfff0ce), 0.59 * pow(t, 6));
          return [p, c, u, t];
        });
        patch(96, 4, (u, t) => {
          const s = 2 * u - 1,
            lip = edge(s, side);
          lip.z *= 1 - 0.17 * t;
          lip.y += 0.022 * sin(t * PI);
          return [lip, color(0xfff4d5, 0x866393, t), u, t * 0.11];
        });
      }
      // Raised iridescent mantle with a tapered dark siphon.
      patch(96, 28, (u, t) => {
        const s = 2 * u - 1,
          p = edge(s, 1).lerp(edge(s, -1), t);
        const d = Math.max(0, 1 - s * s),
          roll = pow(sin(t * PI), 0.68);
        p.z *= 0.83 + 0.305 * roll;
        p.y += d * roll * (0.124 + 0.032 * cos(s * 35 + phase) + 0.021 * cos(t * 27 + s * 18));
        const ring = Math.sqrt((s + 0.17) ** 2 + pow((t - 0.39) * 1.96, 2));
        const marks = sin(32 * s + 3 * sin(t * 17) + 1.81 * cos(s * 18 - t * 7));
        const c = color(0x120d42, 0x117cfa, 0.49 + 0.47 * marks);
        c.lerp(
          new T.Color(0x22edcf),
          0.064 + 0.87 * pow(0.5 + 0.5 * cos(64 * s + sin(t * 9 + s * 27) * 2.6), 4),
        );
        c.lerp(new T.Color(0x100826), Math.max(0, 1 - ring * 4.6));
        p.y -= 0.107 * Math.max(0, 1 - ring * 5);
        return [p, c, u, t];
      });
    } else throw new Error("Unknown Shoal specimen: " + kind);

    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const n = geo.attributes.normal;
    for (let i = 0; i < seams.length; i += 2) {
      const a = seams[i],
        b = seams[i + 1];
      const sum = v().fromBufferAttribute(n, a).add(v().fromBufferAttribute(n, b)).normalize();
      for (const k of [a, b]) n.setXYZ(k, sum.x, sum.y, sum.z);
    }
    const tex = patina(kind);
    const flexible = [
      "lotusflower",
      "whip",
      "sword",
      "grass",
      "red",
      "fern",
      "lotus",
      "kelp",
      "bamboo",
    ].includes(kind);
    const animateBlade = ["lotusflower", "whip", "sword", "lotus", "kelp", "anemone", "bamboo"].includes(
      kind,
    );
    const current = { value: phase };
    const mat = new T.MeshStandardMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      ...tex,
      roughness:
        kind === "anemone"
          ? 0.32
          : kind === "shell"
            ? 0.33
            : flexible
              ? 0.45
              : kind === "stone"
                ? 0.54
                : 0.68,
    });
    if (flexible) {
      // A thin lamina transmits light at grazing angles, strongest at the tip.
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          float thinEdge=1.0-abs(dot(normal,normalize(vViewPosition)));
          float brightTip=smoothstep(.12,.97,vMapUv.y);
          outgoingLight+=diffuseColor.rgb*vec3(.96,1.08,.54)*(.08+.27*brightTip+.16*thinEdge);
          #include <opaque_fragment>`,
        );
      };
      mat.customProgramCacheKey = () => "lamina:" + mat.onBeforeCompile.toString();
    }
    if (animateBlade) {
      const before = mat.onBeforeCompile;
      mat.onBeforeCompile = (shader, renderer) => {
        before.call(mat, shader, renderer);
        shader.uniforms.stemTime = current;
        const bend =
          kind === "whip"
            ? `
          float freeTip = smoothstep(.11,1.62,position.y);
          float wave = position.y*3.5-stemTime*.91+position.z*2.35;
          transformed.x+=freeTip*(.129*sin(wave)+.062*cos(1.38*wave));
          transformed.z+=freeTip*.064*cos(wave+position.x*3.);
          transformed.y-=freeTip*.031*abs(sin(wave));
        `
            : kind === "anemone"
              ? `
          float freeArm=smoothstep(.313,.93,position.y);
          float sway=1.32*stemTime+position.z*6.+position.x*3.;
          transformed.x+=freeArm*(.088*sin(sway)+.026*cos(2.17*sway+position.y*6.));
          transformed.z+=freeArm*.052*cos(sway*.76+position.y*4.3);
          transformed.y-=freeArm*.033*pow(sin(sway*1.32),2.);
        `
              : kind === "kelp"
                ? `
          float k=position.y;
          transformed.x+=k*(.054*sin(k*5.7-stemTime+position.z*4.)+.029*cos(k*3.+stemTime*.67));
          transformed.z+=k*.031*cos(k*6.6-stemTime+position.x*3.);
        `
                : `
          transformed.y+=.012*position.y*sin(stemTime+position.x*7.);
          transformed.x+=.024*position.y*sin(stemTime*.82+position.z*4.);
        `;
        shader.vertexShader =
          "uniform float stemTime;\n" +
          shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + bend);
      };
      mat.customProgramCacheKey = () => kind + ":" + mat.onBeforeCompile.toString();
    } else if (kind === "shell") {
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          float nacre=1.-abs(dot(normal,normalize(vViewPosition)));
          vec3 shift=.5+.5*cos(vec3(1.7,2.7,4.55)+nacre*6.4+vMapUv.y*3.1);
          outgoingLight+=shift*pow(nacre,1.3)*.26*diffuseColor.rgb;
          outgoingLight+=vec3(.04,.08,.16)*shift*diffuseColor.b;
          vec2 cells=vMapUv*vec2(42.,16.);
          vec2 cellId=floor(cells), local=fract(cells)-.5;
          float hash=fract(sin(dot(cellId,vec2(37.1,219.7)))*1392.87);
          local+=vec2(.21*cos(41.*hash),.24*sin(32.*hash));
          float ring=length(local);
          float mantle=smoothstep(.03,.21,diffuseColor.b-diffuseColor.r);
          float spot=(1.-smoothstep(.075,.152,ring))*(1.-smoothstep(.1,.5,fwidth(ring)));
          outgoingLight+=vec3(.26,.83,.68)*mantle*spot*step(.49,hash);
          #include <opaque_fragment>`,
        );
      };
      mat.customProgramCacheKey = () => "nacre:" + mat.onBeforeCompile.toString();
    }
    if (["brain", "crystal", "pagoda"].includes(kind)) {
      const fx =
        kind === "pagoda"
          ? `
        float lamp=smoothstep(.45,.76,vColor.r-vColor.b);
        outgoingLight+=lamp*vec3(1.75,.67,.14)*vColor.g;
      `
          : kind === "crystal"
            ? `
        float bevel=1.-abs(dot(normal,normalize(vViewPosition)));
        float glint=pow(abs(dot(normal,normalize(vec3(-.42,.79,.45)))),23.);
        outgoingLight+=diffuseColor.rgb*(vec3(.24,.22,.46)+vec3(.16,.24,.38)*bevel);
        outgoingLight+=vec3(.61,.85,1.)*(.21*pow(bevel,3.)+.47*glint);
      `
            : `
        float crest=smoothstep(.44,.8,texture2D(map,vMapUv).g);
        float living=smoothstep(.025,.083,vColor.g-vColor.r*.47);
        vec3 gleam=mix(vec3(.036,.8,1.),vec3(.56,.99,.12),crest);
        outgoingLight=mix(outgoingLight, outgoingLight*mix(.47,1.2,crest)+gleam*mix(.048,.33,crest),living);
      `;
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          fx + "\n#include <opaque_fragment>",
        );
      };
      mat.customProgramCacheKey = () => kind + ":mineral:" + mat.onBeforeCompile.toString();
      if (kind === "crystal") mat.roughness = 0.18;
      if (kind === "brain") mat.roughness = 0.41;
    }
    // Reuse the sampled pigment to soften chalky surfaces and let polished
    // edges catch the directional lamp. Fresnel follows the moving camera.
    const baseCompile = mat.onBeforeCompile;
    const priorKey = mat.customProgramCacheKey();
    mat.onBeforeCompile = (shader, renderer) => {
      baseCompile.call(mat, shader, renderer);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+.26*(.56-sampledDiffuseColor.g),.16,.95);",
        )
        .replace(
          "#include <opaque_fragment>",
          "float rimWet=1.-abs(dot(normal,normalize(vViewPosition))); outgoingLight+=diffuseColor.rgb*vec3(.12,.21,.26)*rimWet*rimWet*(.52+sampledDiffuseColor.g);\n#include <opaque_fragment>",
        );
    };
    mat.customProgramCacheKey = () => "wet:" + priorKey;
    const obj = new T.Group(),
      mesh = new T.Mesh(geo, mat);
    mesh.receiveShadow = true;
    obj.add(mesh);
    if (animateBlade) obj.userData.current = { current, phase };
    else if (flexible) obj.userData.sway = { phase, power: kind === "grass" ? 0.065 : 0.024 };
    return obj;
  }
  function animate(group, t) {
    const flow = group.userData.current;
    if (flow) flow.current.value = t + flow.phase;
    const sway = group.userData.sway;
    if (!sway) return;
    const { phase, power } = sway;
    const rot = group.children[0].rotation;
    rot.z = power * (0.69 * sin(t * 1.15 + phase) + 0.31 * cos(0.71 * t + phase));
    rot.x = power * 0.43 * sin(t * 0.83 + phase);
  }
  window.Flora = { make, animate };
})();
