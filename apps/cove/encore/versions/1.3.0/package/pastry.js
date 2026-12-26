// Twelve small plated still lifes. All positions are in plate radii, +Y up.
// Batch by finish. A dish owns its buffers, materials and relief maps outright.
window.Pastry = (() => {
  const T = window.THREE,
    { PI, sin, cos, pow, abs, max, min, sqrt } = Math,
    tau = 2 * PI;
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
    up = V(0, 1),
    X = V(1),
    Z = V(0, 0, 1);
  const polar = (a, r, y = 0) => V(cos(a) * r, y, sin(a) * r);
  const tint = (a, b, f = 0) => new T.Color(a).lerp(new T.Color(b ?? a), f);
  const wave = (a, t) => 0.45 * sin(5 * a + 4 * t) + 0.29 * sin(11 * a + 8 * t) + 0.26 * cos(3 * a - 17 * t);
  function make(type) {
    let seed = 81733;
    const rnd = () => ((seed = Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const roll = (a, b) => a + (b - a) * rnd();
    const group = new T.Group(),
      batches = new Map();
    const cream = 0xffebbf,
      brass = 0xeab452,
      porcelain = 0xfff4de,
      cobalt = 0x20547e;
    function patch(key, n, m, fn, wrap = true) {
      if (!batches.has(key)) batches.set(key, { points: [], colors: [], uv: [], indices: [], seams: [] });
      const { points, colors, uv, indices, seams } = batches.get(key);
      for (let j = 0; j <= m; j++) {
        const start = points.length / 3;
        for (let i = 0; i <= n; i++) {
          const k = start + i;
          const [p, c, x = i / n, y = j / m] = fn(i / n, j / m, i, j);
          const rgb = c.isColor ? c : new T.Color(c);
          points.push(p.x, p.y, p.z);
          colors.push(rgb.r, rgb.g, rgb.b);
          uv.push(x, y);
          if (i && j) indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
        }
        if (wrap) seams.push(start, start + n);
      }
    }
    function revolve(key, origin, profile, segments = 64, alter) {
      patch(key, segments, profile.length - 1, (u, t, i, j) => {
        const [radius, y, c] = profile[j],
          a = -tau * u;
        const p = polar(a, radius, y),
          color = new T.Color(c);
        if (alter) alter(p, color, a, t, j);
        return [p.add(origin), color];
      });
    }
    function oval(key, origin, scale, c, n = 12, m = 8, alter) {
      patch(key, n, m, (u, t) => {
        const a = -tau * u,
          b = (t - 0.5) * PI;
        const p = polar(a, cos(b), sin(b)).multiply(scale),
          color = new T.Color(c);
        if (alter) alter(p, color, a, t);
        return [p.add(origin), color];
      });
    }
    function tube(key, pts, radius, c, n = 8, m = 14) {
      const path = new T.CatmullRomCurve3(pts);
      let x = X.clone(),
        z,
        center,
        w;
      patch(key, n, m, (u, t, i) => {
        if (i === 0) {
          const dir = path.getTangent(t);
          if (abs(x.dot(dir)) > 0.96) x = Z.clone();
          if (abs(x.dot(dir)) > 0.96) x = up.clone();
          z = dir.clone().cross(x).normalize();
          x = z.clone().cross(dir).normalize();
          center = path.getPoint(t);
          w = typeof radius === "number" ? radius : radius(t);
        }
        const p = center
          .clone()
          .addScaledVector(x, cos(u * tau) * w)
          .addScaledVector(z, sin(u * tau) * w);
        return [p, typeof c === "function" ? c(u, t) : c];
      });
    }
    function ring(key, center, d, w, c, n = 72, alter) {
      patch(key, n, 8, (u, t) => {
        const a = -tau * u,
          b = t * tau;
        const p = polar(a, d + cos(b) * w, sin(b) * w);
        if (alter) alter(p, a);
        return [p.add(center), c];
      });
    }
    function plate(c = porcelain, accent = cobalt, size = 0.985, scallop = 0) {
      const base = V(),
        shade = tint(c, 0x563423, 0.35);
      revolve(
        "china",
        base,
        [
          [0, 0.018, shade],
          [0.51, 0, shade],
          [0.57, 0.004, c],
          [0.76, 0.043, c],
          [0.97, 0.127, c],
          [1, 0.157, c],
          [1, 0.172, c],
          [0.982, 0.187, c],
          [0.956, 0.183, c],
          [0.898, 0.162, c],
          [0.789, 0.117, c],
          [0.72, 0.09, c],
          [0.625, 0.078, c],
          [0, 0.078, c],
        ],
        144,
        (p, col, a, t, j) => {
          const flute = cos(24 * a) * scallop;
          const scale = size * (1 + (j >= 4 && j < 10 ? flute : 0));
          p.x *= scale;
          p.z *= scale;
          if (j >= 4 && j < 10) p.y += 0.74 * flute;
        },
      );
      for (const [d, h, w, shade] of [
        [0.973, 0.187, 0.008, brass],
        [0.927, 0.175, 0.007, accent],
        [0.706, 0.09, 0.004, accent],
      ]) {
        ring(shade === brass ? "gold" : "china", V(0, h), d * size, w, shade, 144, (p, a) => {
          if (d < 0.8) return;
          const flute = scallop * cos(24 * a);
          p.x *= 1 + flute;
          p.z *= 1 + flute;
          p.y += flute * 0.74;
        });
      }
    }
    function leaf(start, a, len, rise, width, c = 0x4d9328) {
      function point(u, t) {
        const d = sin(t * PI),
          edge = 2 * u - 1;
        const p = polar(a, len * t, rise * t + len * 0.18 * d - width * 0.21 * abs(edge) * d);
        return p
          .add(polar(a + PI / 2, width * edge * pow(max(0, d), 0.74) * (1 + 0.08 * cos(t * 46))))
          .add(start);
      }
      patch(
        "herb",
        6,
        13,
        (u, t) => [
          point(u, t),
          tint(0x1e631a, c, t).multiplyScalar(0.86 + 0.28 * cos(30 * t - 4 * abs(u - 0.5))),
        ],
        false,
      );
      tube(
        "herb",
        [point(0.5, 0), point(0.5, 0.5), point(0.5, 0.96)],
        (t) => 0.0035 * (1 - 0.8 * t),
        0xb0cd60,
        4,
        8,
      );
    }
    function mint(origin, scale = 1) {
      for (let i = 0; i < 6; i++) {
        const a = 2.4 * i + 0.35;
        leaf(
          origin,
          a,
          roll(0.12, 0.225) * scale,
          (0.04 + 0.026 * i) * scale,
          roll(0.036, 0.077) * scale,
          i % 2 ? 0x93c537 : 0x65aa28,
        );
      }
    }
    function scatter(center, w, d, n, palette, s = 0.015) {
      for (let i = 0; i < n; i++) {
        const p = polar(rnd() * tau, sqrt(rnd()))
          .multiply(V(w, 0, d))
          .add(center);
        const k = s * roll(0.45, 1.21);
        oval("crumb", p, V(k, k * 0.73, k * 0.64), palette[i % palette.length], 6, 4, (v, c, a, t) => {
          v.multiplyScalar(1 + 0.27 * wave(a, t)).applyAxisAngle(up, i);
        });
      }
    }
    const nuts = [0x638026, 0x96a634, 0xe0cc77, 0x533b22, 0xb6b843];
    // Citrus flesh is split into separate arils by a pale pith and fine radial membranes.
    function citrus(center, size, tilt, turn, lemon = false) {
      const rotate = (p) => p.applyAxisAngle(X, tilt).applyAxisAngle(up, turn);
      const place = (p) => rotate(p).add(center);
      const peel = lemon ? 0xffd82c : 0xff7307,
        fruit = lemon ? 0xf8d753 : 0xff8b12;
      revolve(
        "fruit",
        center,
        [
          [0, -0.112, fruit],
          [0.85, -0.112, cream],
          [0.96, -0.111, cream],
          [1, -0.076, peel],
          [1, 0.076, peel],
          [0.964, 0.112, peel],
          [0.826, 0.112, cream],
          [0.804, 0.105, cream],
          [0, 0.11, cream],
        ],
        50,
        (p) => rotate(p.multiplyScalar(size)),
      );
      for (let i = 0; i < 10; i++) {
        patch(
          "syrup",
          6,
          8,
          (u, t) => {
            const a = ((i + 0.036 + 0.928 * u) * tau) / 10;
            const p = polar(a, (0.1 + 0.726 * t) * size, (0.113 + sin(PI * u) * sin(PI * t) * 0.067) * size);
            return [place(p), tint(fruit, 0xfff0a7, 0.29 * rnd() + 0.14 * sin(u * 21))];
          },
          false,
        );
      }
    }
    // Rounded slabs use a common perimeter profile for the browned edges,
    // cut faces and bevels, so stacked slices meet without a hard box seam.
    function slab(key, origin, w, h, d, c, rotate = 0, texture, k = 0.21) {
      const s = (x) => Math.sign(x) * pow(abs(x), k);
      const profile = [
        [0, -1],
        [0.84, -1],
        [0.965, -0.91],
        [0.994, -0.71],
        [1, -0.46],
        [1, 0],
        [1, 0.46],
        [0.994, 0.72],
        [0.965, 0.91],
        [0.84, 1],
        [0.54, 1],
        [0, 1],
      ];
      patch(key, 72, profile.length - 1, (u, t, i, j) => {
        const [a, b] = profile[j],
          angle = -u * tau;
        const p = V(w * a * s(cos(angle)), h * b, d * a * s(sin(angle))),
          col = tint(c);
        texture?.(p, col, angle, t, j);
        return [p.applyAxisAngle(up, rotate).add(origin), col, u, t];
      });
    }
    function berry(p, r) {
      oval("fruit", p, V(r, r * 0.93, r), 0x1c1731, 15, 10, (q, c, a, t) => {
        c.lerp(new T.Color(0x776e9d), max(0, sin(PI * t)) ** 1.7 * (0.42 + 0.11 * cos(5 * a)));
        q.y -= r * 0.16 * pow(t, 11);
      });
      ring("silk", p.clone().add(V(0, r * 0.815)), r * 0.249, r * 0.076, 0x382841, 16, (q, a) =>
        q.multiplyScalar(1 + 0.2 * cos(5 * a)),
      );
    }
    function strawberry(p, size, lean, yaw) {
      const transform = (q) => q.applyAxisAngle(Z, lean).applyAxisAngle(up, yaw).add(p);
      const surface = (a, t) => {
        const b = PI * (t - 0.5),
          radius = pow(max(0, cos(b)), 0.83) * (0.62 + 0.207 * sin(b));
        return polar(a, radius * size, 0.857 * sin(b) * size);
      };
      patch("fruit", 28, 17, (u, t) => {
        const a = -tau * u;
        const c = tint(0xb20716, 0xfc322a, 0.22 + 0.46 * t + 0.21 * wave(a, t));
        return [transform(surface(a, t)), c.lerp(new T.Color(0xff9a5b), 0.6 * pow(t, 8))];
      });
      for (let j = 0; j < 38; j++) {
        const q = transform(surface(j * 2.4, 0.165 + (0.64 * j) / 38));
        const s = 0.034 * size;
        oval("silk", q, V(s, 1.41 * s, s), 0xffbc5a, 5, 3);
      }
      for (let j = 0; j < 6; j++)
        leaf(transform(V(0, 0.855 * size, 0)), j * 2.4, 0.53 * size, -0.094 * size, 0.119 * size);
    }
    // Twisted star-nozzle extrusion, pinched to a curled tip.
    function whip(p, r, h, c = 0xffefd0, material = "silk") {
      patch(material, 30, 17, (u, t) => {
        const a = -tau * u,
          x = a + 4.51 * t;
        const k = pow(1 - t, 0.68) * (0.846 + 0.18 * sin(PI * pow(t, 0.51)));
        const q = polar(a, r * k * (1 + 0.179 * cos(x * 6)), t * h);
        q.x += r * 0.43 * pow(t, 4);
        q.z += r * 0.123 * sin(t * 4.8);
        return [q.add(p), tint(c).multiplyScalar(0.787 + 0.144 * cos(x * 6) + 0.177 * t)];
      });
    }
    function rosemary(start, dir) {
      const end = start.clone().add(dir),
        stem = start
          .clone()
          .lerp(end, 0.52)
          .add(V(0, 0.026, 0));
      tube("herb", [start, stem, end], 0.006, 0x62532c, 5, 13);
      const side = V(-dir.z, 0, dir.x).normalize();
      for (let i = 2; i < 22; i++) {
        const t = i / 22,
          q = start.clone().lerp(end, t);
        q.y += 0.026 * sin(PI * t);
        for (const s of [-1, 1]) {
          const tip = q
            .clone()
            .addScaledVector(dir, 0.167)
            .addScaledVector(side, s * roll(0.038, 0.093));
          tip.y += roll(0.01, 0.071);
          tube(
            "herb",
            [q, q.clone().lerp(tip, 0.56).add(V(0, -0.012)), tip],
            (x) => 0.009 * pow(sin(x * PI), 0.48),
            i % 3 ? 0x50741e : 0x82933b,
            4,
            4,
          );
        }
      }
    }
    function cherry(p) {
      oval("fruit", p, V(0.092, 0.085, 0.092), 0xb60617, 22, 13, (q, c, a, t) => {
        q.y -= 0.027 * t ** 9;
        c.lerp(new T.Color(0xf42633), 0.61 * t);
      });
      tube(
        "herb",
        [p.clone().add(V(0, 0.052)), p.clone().add(V(0.038, 0.129)), p.clone().add(V(0.123, 0.184, -0.004))],
        0.005,
        0x643713,
        6,
        10,
      );
    }
    if (type === "bakery") {
      plate(porcelain, cobalt, 0.971, 0.018);
      const brown = 0x994117,
        gold = 0xe89938,
        toast = 0xf5b053;
      revolve(
        "crumb",
        V(),
        [
          [0, 0.084, brown],
          [0.54, 0.084, brown],
          [0.586, 0.114, brown],
          [0.64, 0.245, gold],
          [0.638, 0.273, brown],
          [0.616, 0.303, toast],
          [0.57, 0.288, gold],
          [0.555, 0.252, brown],
          [0, 0.252, cream],
        ],
        160,
        (p, c, a, t, j) => {
          const f = cos(32 * a),
            w = 1 + 0.027 * f + 0.008 * wave(a, t);
          p.x *= w;
          p.z *= w;
          p.y += 0.005 * wave(a, t);
          c.multiplyScalar(0.92 + 0.16 * f + 0.21 * wave(a, t));
        },
      );
      oval("silk", V(0, 0.249), V(0.571, 0.071, 0.571), 0xffcf71, 56, 12);
      for (let band = 0; band < 3; band++) {
        const count = [13, 8, 4][band],
          dist = [0.414, 0.254, 0.11][band];
        for (let i = 0; i < count; i++) {
          const a = (i * tau) / count + 0.52 * band;
          const base = polar(a, dist, 0.319 + 0.068 * band + roll(-0.008, 0.009));
          const len = [0.188, 0.159, 0.119][band];
          oval("fruit", base, V(0.136, 0.088, len), 0xf4830f, 28, 15, (p, c, u, t) => {
            p.x *= 1 - 0.31 * (p.z / len) ** 2;
            p.y *= 1 + 0.081 * wave(u, i + t);
            p.y += 0.03 * cos((p.z / len) * 2);
            const edge = max(0, (p.x + 0.059) * 5.3);
            c.lerp(new T.Color(0xffc328), t * 0.75).lerp(new T.Color(0xb5310d), edge * edge);
            c.multiplyScalar(0.72 + 0.35 * t + 0.046 * wave(u, t));
            p.applyAxisAngle(Z, 0.49 + 0.11 * sin(i * 2.1))
              .applyAxisAngle(X, -0.23)
              .applyAxisAngle(up, -a + 0.18);
          });
        }
      }
      for (let j = 0; j < 4; j++) {
        const p = polar(j * 2.4, 0.074, 0.569 + 0.02 * (j % 2));
        oval("fruit", p, V(0.054, 0.055, 0.054), 0x352539, 16, 10, (p, c, a, t) =>
          c.lerp(new T.Color(0x675985), 0.54 * t),
        );
        ring("silk", p.add(V(0, 0.053)), 0.013, 0.005, 0x1e172d, 10);
      }
      mint(V(0.004, 0.57, -0.037), 0.97);
      for (let j = 0; j < 12; j++) scatter(polar(j * 2.42, 0.591, 0.302), 0.047, 0.041, 8, nuts, 0.016);
      scatter(V(0.476, 0.095, 0.472), 0.13, 0.08, 18, nuts);
    } else if (type === "cafe") {
      plate(0x295a53, 0xe9cd89, 0.806);
      const coffee = 0x361510,
        caramel = 0x9d4319;
      revolve(
        "glass",
        V(),
        [
          [0, 0.081, porcelain],
          [0.323, 0.081, porcelain],
          [0.352, 0.099, porcelain],
          [0.367, 0.151, porcelain],
          [0.405, 1.109, porcelain],
          [0.404, 1.128, porcelain],
          [0.393, 1.131, porcelain],
          [0.39, 1.113, porcelain],
          [0.347, 0.172, porcelain],
          [0, 0.169, porcelain],
        ],
        112,
        (p, c, a, t, j) => {
          const flute = j < 5 ? 1 + 0.006 * sin(28 * a) : 1;
          p.x *= flute;
          p.z *= flute;
        },
      );
      for (const [h, d] of [
        [0.095, 0.342],
        [0.139, 0.359],
        [1.126, 0.399],
      ])
        ring("shine", V(0, h), d, 0.009, 0xe0fbff);
      revolve(
        "syrup",
        V(),
        [
          [0, 0.154, caramel],
          [0.337, 0.154, 0xf57112],
          [0.349, 0.239, 0xf87d0b],
          [0.355, 0.364, 0xfaa41d],
          [0.36, 0.491, 0xffcf71],
          [0.361, 0.543, 0xd2823e],
          [0.362, 0.594, 0xa8450f],
          [0.368, 0.685, 0x57220e],
          [0.374, 0.827, coffee],
          [0.381, 0.987, coffee],
          [0.382, 1.019, 0x864726],
          [0.36, 1.025, 0xbc7142],
          [0.258, 1.021, coffee],
          [0, 1.018, coffee],
        ],
        100,
        (p, c, a, t, j) => {
          if (j >= 3 && j <= 8) {
            p.y +=
              sin((PI * (j - 2)) / 7) *
              (0.087 * wave(a, 0.55) + 0.042 * sin(2 * a) + 0.023 * sin(8 * a + 0.4));
            c.multiplyScalar(0.96 + 0.26 * wave(a, t));
          }
        },
      );
      for (let j = 0; j < 7; j++) {
        const p = polar(2.4 * j, j === 0 ? 0 : 0.241, 1.037 + roll(-0.029, 0.036));
        oval("ice", p, V(0.103, 0.104, 0.11), 0xd2e8fa, 20, 12, (p, c, a, t) => {
          for (let k of ["x", "y", "z"]) p[k] = Math.sign(p[k]) * 0.112 * pow(abs(p[k]) / 0.112, 0.31);
          p.applyAxisAngle(Z, 0.21 + j * 0.42).applyAxisAngle(up, 1.64 * j);
        });
      }
      for (let i = 0; i < 111; i++) {
        const k = roll(0.002, 0.011);
        const h = roll(0.177, 1.038);
        oval("shine", polar(i * 2.413, 0.359 + 0.042 * h, h), V(k, k * 1.24, k), 0xcef2fa, 7, 4);
      }
      for (let j = 0; j < 69; j++) {
        const p = polar(j * 2.4, roll(0.305, 0.368), 1.023);
        const r = roll(0.002, 0.011);
        oval("cream", p, V(r, r * 0.42, r), 0xc89165, 6, 4);
      }
      const end = V(0.46, 1.502, -0.113);
      tube("gold", [V(0.133, 0.392, -0.09), V(0.271, 1, -0.103), end], 0.024, brass, 18, 5);
      oval("china", end, V(0.019, 0.002, 0.019), 0x512d11);
      citrus(V(-0.344, 1.073, -0.088), 0.273, 1.02, -0.37);
      mint(V(-0.096, 1.081, -0.142), 1.12);
      citrus(V(0.456, 0.146, 0.316), 0.18, 0.025, -0.41);
    } else if (type === "grill") {
      plate(0x263033, 0x6b8078);
      const place = (x, y, z) => V(x, y, z).applyAxisAngle(up, -0.43);
      for (let i = -1; i <= 1; i++) {
        const x = 0.343 * i,
          h = 0.254,
          off = i * 0.058;
        const p = (z) => place(x, h, z + off);
        tube("crumb", [p(-0.764), p(0), p(0.833)], (t) => 0.017 * (t < 0.06 ? t / 0.06 : 1), 0xe6b775, 9, 16);
        for (let j = 0; j < 3; j++) {
          const q = p((j - 1) * 0.383);
          const axis = V(1, 0.56 + 0.25 * sin(i + j), 0.45).normalize();
          const rot = (v) =>
            v.applyAxisAngle(axis, 0.32 + 0.29 * cos(i + j * 2) + 0.11 * (i - j)).applyAxisAngle(up, -0.43);
          revolve(
            "roast",
            q,
            [
              [0.012, -0.134, 0x522517],
              [0.079, -0.13, 0xb26e37],
              [0.067, -0.087, 0xe7b376],
              [0.068, -0.045, 0x8e542e],
              [0.121, -0.063, 0x401a0c],
              [0.164, -0.055, 0x56200b],
              [0.178, -0.035, 0xb96518],
              [0.176, 0.015, 0xae6025],
              [0.168, 0.043, 0xbb6b26],
              [0.149, 0.067, 0xcf7b31],
              [0.129, 0.084, 0xc6732d],
              [0.108, 0.099, 0xc17228],
              [0.084, 0.109, 0xc78030],
              [0.052, 0.117, 0xc4742c],
              [0.022, 0.119, 0xb76928],
              [0, 0.119, 0xbc621e],
            ],
            56,
            (p, c, a, t, k) => {
              const grill = max(0, cos(81 * p.x + 1.05 * i + 25 * p.z + sin(19 * p.z + j) * 0.34)) ** 1.34;
              if (k > 5) c.lerp(new T.Color(0x200b06), min(0.985, 0.98 * grill + 0.31 * wave(a, t) + 0.07));
              p.multiplyScalar(1 + 0.058 * wave(a, t) + 0.034 * sin(3 * a + i + j));
              if (k === 4) p.y += 0.012 * cos(22 * a);
              rot(p);
            },
          );
          if (j !== 2) {
            const dir = p((j - 0.5) * 0.383);
            oval(
              "fruit",
              dir,
              V(0.144, 0.142, 0.068),
              (i + j) % 2 ? 0xdd4313 : 0x83a12b,
              24,
              12,
              (p, c, a, t) => {
                p.multiplyScalar(1 + 0.17 * wave(a, t)).applyAxisAngle(up, -0.43);
                c.lerp(new T.Color(0x341209), max(0, wave(3 * a, t * 2)) ** 2);
              },
            );
          }
        }
        for (let j = 0; j < 3; j++) {
          scatter(
            place(x, 0.371, (j - 1) * 0.383 + off),
            0.061,
            0.06,
            10,
            [0xfdd890, 0x659821, 0x233c0b],
            0.0134,
          );
        }
      }
      rosemary(V(-0.481, 0.374, -0.218), V(0.365, 0.004, -0.087));
      citrus(V(0.617, 0.169, 0.304), 0.202, 0.18, 0.2, true);
      for (let i = 0; i < 7; i++) leaf(V(-0.667, 0.144, -0.135), i * 0.73, 0.194, 0.046, 0.036);
      for (let j = 0; j < 3; j++)
        oval("fruit", polar(2.86 + 0.206 * j, 0.703, 0.19), V(0.094, 0.076, 0.084), 0xd4280c, 20, 10);
    } else if (type === "gelato") {
      plate(0xffefe0, 0xbe4b44, 0.818);
      const pink = 0xe48d87,
        ivory = 0xffe6cd;
      revolve(
        "china",
        V(),
        [
          [0, 0.078, pink],
          [0.323, 0.079, pink],
          [0.337, 0.104, ivory],
          [0.286, 0.14, pink],
          [0.118, 0.18, pink],
          [0.098, 0.219, ivory],
          [0.125, 0.254, pink],
          [0.104, 0.301, pink],
          [0.253, 0.35, ivory],
          [0.409, 0.448, pink],
          [0.51, 0.561, pink],
          [0.56, 0.66, ivory],
          [0.56, 0.691, ivory],
          [0.535, 0.703, pink],
          [0.5, 0.645, ivory],
          [0.385, 0.519, pink],
          [0, 0.447, ivory],
        ],
        144,
        (p, c, a, t, j) => {
          if (j >= 8 && j <= 14) {
            const f = cos(24 * a);
            p.x *= 1 + 0.029 * f;
            p.z *= 1 + 0.029 * f;
            c.multiplyScalar(0.89 + 0.18 * f);
          }
        },
      );
      ring("gold", V(0, 0.111), 0.322, 0.009, brass);
      ring("gold", V(0, 0.691), 0.556, 0.008, brass, 144, (p, a) => {
        p.x *= 1 + 0.029 * cos(24 * a);
        p.z *= 1 + 0.029 * cos(24 * a);
      });
      oval("cream", V(0, 0.645), V(0.515, 0.215, 0.507), ivory, 44, 18);
      for (const s of [-1, 1]) {
        const p = V(s * 0.213, s < 0 ? 0.813 : 0.868, s < 0 ? 0.122 : -0.079);
        const base = s < 0 ? 0xb6d169 : 0xff9caa,
          low = s < 0 ? 0x798332 : 0xc73046;
        oval("cream", p, V(0.35, 0.325, 0.354), base, 104, 58, (v, c, a, t) => {
          const ridge = sin(v.x * 71 + v.y * 32 + cos(v.z * 18) + 2 * wave(a, t));
          const mark = max(0, sin(v.y * 23 + 5 * wave(a, t))) * wave(a, t);
          v.multiplyScalar(1 + 0.063 * wave(a, t) + 0.017 * ridge + 0.024 * (rnd() - 0.5));
          c.lerp(new T.Color(low), max(0, 0.14 + 0.095 * ridge + 0.69 * mark)).multiplyScalar(
            0.88 + 0.21 * rnd(),
          );
        });
        for (let j = 0; j < 36; j++) {
          const q = polar(j * 2.4, 0.302, roll(-0.122, -0.052)).add(p);
          oval("cream", q, V(0.058, 0.069, 0.057), base, 9, 6, (v, c, a, t) =>
            v.multiplyScalar(1 + 0.24 * wave(a, t)),
          );
        }
        scatter(
          p.clone().add(V(0, 0.316, 0)),
          0.113,
          0.109,
          37,
          s < 0 ? nuts : [0x8c1d2f, 0xb83447, 0xf25550],
          0.019,
        );
      }
      // Baked wafer rolls with diagonal bands.
      for (let j = 0; j < 2; j++) {
        const dir = V(-0.28 - j * 0.16, 0.91, 0.033).normalize();
        const q = new T.Quaternion().setFromUnitVectors(up, dir);
        const start = V(-0.059 - 0.111 * j, 0.577, -0.266);
        const len = 0.897 - 0.046 * j;
        patch("crumb", 30, 78, (u, t) => {
          const p = polar(-u * tau, 0.073, t * len)
            .applyQuaternion(q)
            .add(start);
          const stripe = cos(tau * (u + t * 5.5));
          return [p, stripe > 0.51 ? 0xac5124 : 0xf8bd6c];
        });
        revolve(
          "crumb",
          start,
          [
            [0.073, len, 0xefac51],
            [0.053, len, 0xf4cc7f],
            [0.048, len - 0.026, 0x502611],
            [0, len - 0.03, 0x311410],
          ],
          30,
          (p) => p.applyQuaternion(q),
        );
      }
      strawberry(V(0.225, 0.846, 0.294), 0.142, -0.77, -1.22);
      mint(V(0.112, 0.927, 0.236), 0.93);
      scatter(V(0.305, 0.097, 0.474), 0.126, 0.082, 26, nuts);
    } else if (type === "tea") {
      plate(0xf6e9cc, 0x497f76);
      const jade = 0x4a9989,
        pale = 0xbfdac0,
        deep = 0x154f51;
      const o = V(-0.088, 0, -0.217);
      revolve(
        "china",
        o,
        [
          [0, 0.079, deep],
          [0.266, 0.079, deep],
          [0.294, 0.112, jade],
          [0.289, 0.14, deep],
          [0.379, 0.191, jade],
          [0.422, 0.321, jade],
          [0.403, 0.461, jade],
          [0.345, 0.547, pale],
          [0.262, 0.607, jade],
          [0.239, 0.658, deep],
          [0.21, 0.664, jade],
          [0, 0.654, jade],
        ],
        112,
        (p, c, a, t, j) => {
          const f = cos(16 * a);
          if (j > 3 && j < 9) {
            p.x *= 1 + 0.031 * f;
            p.z *= 1 + 0.031 * f;
            c.multiplyScalar(0.93 + 0.111 * f);
          }
        },
      );
      revolve(
        "china",
        o,
        [
          [0, 0.65, jade],
          [0.251, 0.653, deep],
          [0.265, 0.681, deep],
          [0.244, 0.704, jade],
          [0.155, 0.751, jade],
          [0.052, 0.767, pale],
          [0, 0.766, jade],
        ],
        64,
      );
      for (const [h, d] of [
        [0.118, 0.295],
        [0.652, 0.25],
        [0.691, 0.261],
        [0.765, 0.068],
      ])
        ring("gold", V(o.x, h, o.z), d, 0.009, brass);
      oval("gold", V(o.x, 0.801, o.z), V(0.077, 0.061, 0.077), brass, 22, 12);
      const spout = [
        V(-0.361, 0.274, -0.215),
        V(-0.606, 0.386, -0.198),
        V(-0.736, 0.589, -0.17),
        V(-0.813, 0.634, -0.16),
      ];
      tube("china", spout, (t) => 0.063 + 0.112 * (1 - t) ** 2 + t ** 12 * 0.012, jade, 36, 26);
      const q = new T.Quaternion().setFromUnitVectors(up, spout[3].clone().sub(spout[2]).normalize());
      revolve(
        "gold",
        spout[3],
        [
          [0.073, -0.01, brass],
          [0.078, 0.01, brass],
          [0.058, 0.013, brass],
          [0.049, -0.026, deep],
          [0, -0.034, 0x132a27],
        ],
        32,
        (p) => p.applyQuaternion(q),
      );
      tube(
        "china",
        [
          V(0.165, 0.59, -0.216),
          V(0.487, 0.617, -0.22),
          V(0.61, 0.442, -0.211),
          V(0.497, 0.236, -0.211),
          V(0.233, 0.197, -0.211),
        ],
        (t) => 0.043 + 0.022 * cos(t * PI) ** 6,
        deep,
        17,
        36,
      );
      for (let j = 0; j < 18; j++) {
        const a = (j * tau) / 18;
        const p = polar(a, 0.206, 0.729).add(o);
        oval("gold", p, V(0.011, 0.004, 0.008), brass, 7, 4);
      }
      const cup = V(0.29, 0, 0.427);
      revolve(
        "china",
        cup,
        [
          [0, 0.078, deep],
          [0.13, 0.08, deep],
          [0.139, 0.107, jade],
          [0.19, 0.145, jade],
          [0.222, 0.232, jade],
          [0.234, 0.337, pale],
          [0.224, 0.339, porcelain],
          [0.208, 0.253, porcelain],
          [0, 0.145, porcelain],
        ],
        72,
      );
      tube(
        "china",
        [V(0.507, 0.293, 0.422), V(0.608, 0.3, 0.423), V(0.631, 0.212, 0.422), V(0.49, 0.168, 0.423)],
        0.023,
        jade,
        12,
        20,
      );
      ring("gold", V(cup.x, 0.338, cup.z), 0.231, 0.007, brass);
      oval("syrup", V(cup.x, 0.281, cup.z), V(0.22, 0.008, 0.22), 0x733215, 56, 8);
      ring("syrup", V(cup.x, 0.285, cup.z), 0.213, 0.005, 0xc17325);
      for (let j = 0; j < 19; j++) {
        const a = 1.79 + 0.024 * j;
        const p = polar(a, 0.199 + roll(-0.007, 0.008), 0.286).add(cup);
        oval("fruit", p, V(0.0045, 0.002, 0.0045), 0xeab46a, 6, 4);
      }
      for (let i = 0; i < 3; i++) {
        const center = V(-0.224 - 0.124 * i, 0.118 + 0.049 * i, 0.53 - 0.095 * i);
        revolve(
          "crumb",
          center,
          [
            [0, -0.03, 0xb16a2d],
            [0.139, -0.029, 0xb95314],
            [0.151, 0.018, 0xda8835],
            [0.134, 0.042, 0xf5b857],
            [0.109, 0.049, cream],
            [0, 0.048, 0xe8a341],
          ],
          64,
          (p, c, a) => {
            p.multiplyScalar(1 + 0.037 * cos(16 * a)).applyAxisAngle(Z, -0.22 * i);
          },
        );
        scatter(center.clone().add(V(0, 0.049)), 0.101, 0.084, 11, [0x965026, 0x69331d, 0xe59740], 0.013);
      }
    } else if (type === "chocolatier") {
      plate(0xccdfcd, 0x205046, 0.973, 0.013);
      scatter(V(0.048, 0.098, 0.709), 0.137, 0.071, 31, [0xba8357, 0x774220, 0x471f0c], 0.013);
      const centers = [
        V(0, 0.098),
        ...Array.from({ length: 6 }, (_, i) => polar(((i + 0.32) * PI) / 3, 0.496, 0.091)),
      ];
      centers.forEach((p, j) => {
        const chocolate = [0x512113, 0x783e23, 0xdfac78, 0x2c1511, 0xffe4ac, 0x9e3127, 0x452916][j];
        const foil = j % 2 ? 0x78432e : 0xb68b49;
        revolve(
          "crumb",
          p,
          [
            [0, -0.011, foil],
            [0.164, -0.01, foil],
            [0.216, 0.131, foil],
            [0.211, 0.132, 0x642d11],
            [0.145, 0.008, foil],
            [0, 0.009, foil],
          ],
          100,
          (p, c, a) => {
            p.multiplyScalar(1 + 0.038 * cos(25 * a));
            c.multiplyScalar(0.8 + 0.35 * cos(25 * a));
          },
        );
        const center = p.clone().add(V(0, 0.158));
        oval(j === 3 ? "crumb" : "fruit", center, V(0.174, 0.173, 0.174), chocolate, 40, 22, (p, c, a, t) => {
          if (j === 1 || j === 4 || j === 5) p.y = Math.sign(p.y) * 0.169 * pow(abs(p.y) / 0.173, 0.58);
          if (j === 2 || j === 6) p.multiplyScalar(1 + 0.057 * wave(a, t));
          if (j === 5 || j === 0) c.lerp(new T.Color(0xf7b448), max(0, cos(6 * a + 10 * t)) ** 18 * 0.41);
        });
        if ([1, 3, 4].includes(j)) {
          for (let k = -2; k <= 2; k++) {
            const arc = Array.from({ length: 12 }, (_, i) => {
              const a = 0.17 + (2.8 * i) / 11,
                d = sqrt(0.175 ** 2 - (0.044 * k) ** 2);
              const p = V(0.044 * k, d * sin(a), d * cos(a));
              if (j !== 3) p.y = 0.175 * pow(p.y / 0.175, 0.58);
              return p.applyAxisAngle(up, 0.92 * j).add(center);
            });
            tube("fruit", arc, 0.007, j === 4 ? 0x542010 : 0xffcf87, 6, 15);
          }
        } else {
          scatter(
            center.clone().add(V(0, 0.162)),
            0.084,
            0.079,
            j === 0 ? 17 : 33,
            j === 0 ? [0xe9ad3b, 0xffda6e] : j === 5 ? [0xcb3558, 0xf47771] : nuts,
            0.018,
          );
        }
      });
    } else if (type === "pancake") {
      plate(0xffefd4, 0xcf602c, 0.965, 0.012);
      const syrup = 0x893508;
      oval("syrup", V(0, 0.085), V(0.672, 0.012, 0.622), syrup, 64, 7, (p, c, a, t) =>
        p.multiplyScalar(1 + 0.064 * wave(a, 0.22)),
      );
      for (let i = 0; i < 4; i++) {
        const center = V(0.009 * sin(4 * i), 0.167 + i * 0.149, 0.011 * cos(3 * i));
        revolve(
          "cake",
          center,
          [
            [0, -0.071, 0xc56722],
            [0.443, -0.08, 0x9d370d],
            [0.484, -0.076, 0xbd641b],
            [0.513, -0.049, 0xe19446],
            [0.526, -0.008, 0xf3c379],
            [0.521, 0.041, 0xffdd8a],
            [0.505, 0.064, 0xd98337],
            [0.471, 0.083, 0xc56b1b],
            [0.42, 0.087, 0xd47824],
            [0.332, 0.087, 0xce7120],
            [0, 0.091, 0xe48927],
          ],
          84,
          (p, c, a, t, j) => {
            const f = wave(a + i, 1.7 * t);
            p.multiplyScalar(1 + 0.029 * wave(a, i) + 0.008 * f);
            p.y += 0.008 * wave(a, i) + 0.003 * f;
            c.multiplyScalar(0.96 + 0.29 * f + 0.086 * sin(24 * a - 4 * t));
          },
        );
      }
      // A thin, irregular pool on top feeds narrow runs over the stack.
      const drops = Array.from({ length: 8 }, (_, i) => [
        0.797 * i + roll(-0.22, 0.22),
        roll(0.124, 0.491),
        roll(0.016, 0.033),
      ]);
      patch("syrup", 128, 6, (u, t, i, j) => {
        const a = -u * tau;
        const flow = drops.reduce((h, [angle]) => max(h, pow(max(0, cos(a - angle)), 24)), 0);
        const extent = 0.369 + 0.045 * wave(a, 0.29);
        const d = (extent + (0.469 - extent) * flow) * [0, 0.51, 0.83, 0.93, 0.98, 1, 1.03][j];
        const y = [0.719, 0.719, 0.72, 0.719, 0.716, 0.707, 0.686][j];
        return [polar(a, d, y + 0.003 * sin(a * 6) * t), tint(syrup, 0xd1640b, 0.46 + 0.23 * wave(a, t))];
      });
      for (const [a, h, w] of drops) {
        const pts = [
          [0.28, 0.698],
          [0.403, 0.703],
          [0.474, 0.687],
          [0.515, 0.651],
          [0.526, 0.603],
        ];
        for (let j = 1; j <= 18; j++) {
          const y = 0.603 - (h * j) / 18;
          const layer = max(0, min(3, Math.round((y - 0.167) / 0.149)));
          const ringY = 0.167 + 0.149 * layer;
          const edge = 0.534 - 0.017 * pow(abs(y - ringY) / 0.075, 2);
          const r =
            edge * (1 + 0.029 * wave(a, layer)) +
            0.009 * cos(a) * sin(4 * layer) +
            0.011 * sin(a) * cos(3 * layer);
          pts.push([r, y]);
        }
        const path = pts.map(([r, y]) => polar(a + 0.027 * sin(y * 13 + a), r, y));
        tube("syrup", path, (t) => w * (1.17 - 0.4 * sin(t * PI) + 0.21 * cos(t * 11)), 0xc45909, 10, 29);
        oval("syrup", path[path.length - 1], V(w * 1.25, w * 1.71, w * 1.29), 0xb44708, 11, 9);
      }
      slab("silk", V(0.022, 0.747, 0.022), 0.143, 0.046, 0.125, 0xffd551, 0.45);
      for (let i = 0; i < 9; i++)
        berry(polar(i * 0.475 + 0.21, 0.346 + 0.025 * sin(i), 0.766), roll(0.051, 0.074));
      for (let i = 0; i < 4; i++) berry(polar(i * 0.215 + 0.65, 0.645, 0.156), 0.062);
      mint(V(-0.213, 0.702, -0.197), 0.83);
    } else if (type === "parfait") {
      plate(0xf3e6da, 0xb83d61, 0.762, 0.013);
      const red = 0xc91440,
        pink = 0xf78993;
      revolve(
        "glass",
        V(),
        [
          [0, 0.078, cream],
          [0.336, 0.082, cream],
          [0.351, 0.104, cream],
          [0.34, 0.126, porcelain],
          [0.082, 0.16, porcelain],
          [0.071, 0.211, porcelain],
          [0.082, 0.254, porcelain],
          [0.251, 0.34, porcelain],
          [0.301, 0.444, porcelain],
          [0.39, 1.032, porcelain],
          [0.395, 1.093, porcelain],
          [0.376, 1.093, porcelain],
          [0.355, 1, porcelain],
          [0.28, 0.45, cream],
          [0, 0.345, cream],
        ],
        78,
      );
      for (const [h, r] of [
        [0.1, 0.341],
        [0.16, 0.08],
        [0.242, 0.072],
        [1.086, 0.386],
      ])
        ring("shine", V(0, h), r, 0.011, 0xd1fbff);
      revolve(
        "shine",
        V(),
        [
          [0.042, 0.14, 0x5dada5],
          [0.071, 0.18, porcelain],
          [0.053, 0.224, cream],
          [0.107, 0.28, 0x93e4dc],
          [0.211, 0.327, cream],
          [0.269, 0.391, cream],
        ],
        54,
      );
      const layers = [
        [0.36, 0.469, red],
        [0.468, 0.596, cream],
        [0.59, 0.674, 0xb66822],
        [0.664, 0.777, pink],
        [0.772, 0.861, red],
        [0.85, 1.018, cream],
        [1.008, 1.072, red],
      ];
      layers.forEach(([lo, hi, c], i) => {
        const d = (y) => min(0.368, 0.201 + y * 0.156);
        revolve(
          i === 2 ? "cake" : i % 2 ? "silk" : "fruit",
          V(),
          [
            [0, lo, c],
            [d(lo), lo, c],
            [d((lo + hi) / 2), (lo + hi) / 2, c],
            [d(hi), hi, c],
            [0, hi, c],
          ],
          72,
          (p, col, a, t) => {
            p.y += 0.027 * wave(a, p.y * 1.89) + 0.013 * sin(3 * a + 12 * p.y);
            col.multiplyScalar(0.91 + 0.18 * wave(a, t + i));
          },
        );
      });
      for (let i = 0; i < 19; i++) berry(polar(i * 0.331, 0.191, 0.487), 0.042);
      for (let j = 0; j < 7; j++) whip(polar((j * tau) / 7, 0.25, 1.057), 0.127, 0.162);
      whip(V(0, 1.037), 0.235, 0.306);
      for (let j = 0; j < 4; j++) strawberry(polar(j * 1.71, 0.216, 1.227), 0.151, 0.38, j * 1.4);
      for (let j = 0; j < 7; j++) berry(polar(j * 2.52, 0.132, 1.23 + 0.067 * sin(j)), 0.059);
      mint(V(0.013, 1.295, -0.088), 1.03);
      scatter(V(0.385, 0.117, 0.336), 0.093, 0.079, 21, nuts, 0.013);
    } else if (type === "steak") {
      plate(0x282325, 0xa3653b);
      const axis = -0.38;
      const pos = (x, y, z) => V(x, y, z).applyAxisAngle(up, axis);
      oval("syrup", pos(0, 0.088, 0.107), V(0.644, 0.012, 0.393), 0x641e0b, 60, 10, (p, c, a) =>
        p.multiplyScalar(1 + 0.072 * wave(a, 0.63)).applyAxisAngle(up, axis),
      );
      // Each slice has two rosy cut surfaces, a narrow fat cap and seared bark.
      for (let i = 0; i < 7; i++) {
        const d = (i - 3) * 0.151;
        const w = 0.419 - 0.012 * (i - 3) ** 2;
        const start = pos(0.039 * cos(2 * i) - 0.056, 0.205, 0.118 + d);
        patch("meat", 76, 14, (u, t, k, j) => {
          const a = -tau * u;
          const [r, z] = [
            [0, -1],
            [0.52, -1],
            [0.75, -1],
            [0.938, -1],
            [0.989, -0.958],
            [1, -0.76],
            [1, -0.48],
            [1, 0],
            [1, 0.48],
            [1, 0.76],
            [0.994, 0.93],
            [0.935, 1],
            [0.73, 1],
            [0.49, 1],
            [0, 1],
          ][j];
          const scale = 1 + 0.042 * wave(a, i) + 0.018 * wave(a * 3, t);
          const x = Math.sign(cos(a)) * pow(abs(cos(a)), 0.57) * w * scale * r;
          const y = -Math.sign(sin(a)) * pow(abs(sin(a)), 0.68) * 0.106 * scale * r;
          const p = V(x, y, 0.081 * z + 0.009 * sin(x * 20 + y * 6 + i));
          const stripe = max(0, cos(48 * x + 42 * p.z + 1.43 * i)) ** 2;
          const c =
            r < 0.91
              ? tint(0xbe3534, 0xf68c72, 0.11 + 0.21 * wave(a * 2, i + t) + 0.46 * r)
              : tint(0x8e3812, 0x210b07, min(0.98, 0.48 + 0.46 * stripe + 0.3 * wave(a, t)));
          if (r > 0.8 && x > w * 0.76) c.lerp(new T.Color(0xef9e57), 0.49);
          p.applyAxisAngle(X, -0.359)
            .applyAxisAngle(up, axis + sin(i) * 0.043)
            .add(start);
          return [p, c, (x + 0.42) * 1.42, (y + 0.121) * 2.8];
        });
      }
      for (let i = 0; i < 6; i++) {
        const a = -1.89 + i * 0.431,
          p = polar(a, 0.621, 0.179 + 0.043 * sin(i) ** 2);
        oval("roast", p, V(0.134, 0.111, 0.153), 0xd77620, 21, 14, (q, c, u, t) => {
          q.multiplyScalar(1 + 0.1 * wave(u, t));
          q.y = max(-0.096, min(q.y, 0.069));
          c.lerp(new T.Color(0xffcd55), 0.48 + 0.46 * wave(2 * u, t)).multiplyScalar(
            0.81 + 0.32 * wave(u, 2 * t),
          );
          q.applyAxisAngle(up, 1.78 * i);
        });
        scatter(p.clone().add(V(0, 0.068)), 0.075, 0.06, 8, [0x281507, 0x678414, 0xefdaa5], 0.009);
      }
      rosemary(V(-0.405, 0.31, 0.19), V(0.578, -0.016, -0.207));
      rosemary(V(-0.205, 0.312, 0.129), V(0.212, 0.003, -0.264));
      for (let i = 0; i < 45; i++)
        scatter(
          V(roll(-0.278, 0.232), 0.317, roll(-0.227, 0.386)),
          0.023,
          0.018,
          2,
          [0xf5e2b4, 0x241b12],
          0.009,
        );
    } else if (type === "sundae") {
      plate(0xbed3cc, 0x245252, 0.799, 0.012);
      const jade = 0x216c6e,
        pale = 0xb4e1cb;
      revolve(
        "china",
        V(),
        [
          [0, 0.081, jade],
          [0.31, 0.081, jade],
          [0.321, 0.102, pale],
          [0.304, 0.136, jade],
          [0.119, 0.171, jade],
          [0.079, 0.252, pale],
          [0.114, 0.31, jade],
          [0.303, 0.389, jade],
          [0.444, 0.47, jade],
          [0.542, 0.662, pale],
          [0.519, 0.676, pale],
          [0.496, 0.593, jade],
          [0, 0.39, jade],
        ],
        128,
        (p, c, a, t, j) => {
          if (j > 5) {
            p.multiplyScalar(1 + 0.012 * cos(20 * a));
            c.multiplyScalar(0.839 + 0.184 * cos(20 * a));
          }
        },
      );
      ring("gold", V(0, 0.666), 0.536, 0.01, brass, 120, (p, a) => p.multiplyScalar(1 + 0.012 * cos(20 * a)));
      oval("silk", V(0, 0.589), V(0.499, 0.128, 0.499), cream, 38, 10);
      for (let j = 0; j < 3; j++) {
        const p = polar(2.1 * j + 0.26, 0.231, 0.763 + 0.051 * j);
        oval("cream", p, V(0.285, 0.284, 0.295), [0x5f291a, 0xa15a34, 0x3a1410][j], 58, 33, (q, c, a, t) => {
          const score = sin(q.x * 123 + q.z * 91 + wave(a, t));
          q.multiplyScalar(
            1 + 0.063 * wave(a, t) + 0.027 * wave(a * 3, t) + 0.014 * score + 0.026 * (rnd() - 0.5),
          );
          c.multiplyScalar(0.9 + 0.14 * score + 0.22 * wave(a, t));
        });
        for (let i = 0; i < 22; i++) {
          const q = polar(i * 2.4, 0.243, -0.086).add(p);
          oval("cream", q, V(0.047, 0.053, 0.05), j === 1 ? 0x9e5734 : 0x592719, 8, 5);
        }
        scatter(p.clone().add(V(0, 0.272)), 0.096, 0.083, 27, [0xf7dbc5, 0x2a0d08, 0xe2ae69], 0.02);
      }
      // Emboss a square-cell wafer, then lean it into the coupe.
      const biscuit = (p) =>
        p
          .applyAxisAngle(Z, 0.47)
          .applyAxisAngle(X, -0.24)
          .add(V(-0.298, 1.138, -0.237));
      const wafer = V(-0.298, 1.138, -0.237);
      slab("cake", wafer, 0.194, 0.271, 0.021, 0xc16f22, 0, (p) =>
        p.applyAxisAngle(Z, 0.47).applyAxisAngle(X, -0.24),
      );
      for (let x = -3; x <= 3; x++)
        tube(
          "cake",
          [-0.236, 0, 0.236].map((y) => biscuit(V(x * 0.056, y, 0.019))),
          0.0084,
          0xffba55,
          6,
          4,
        );
      for (let y = -4; y <= 4; y++)
        tube(
          "cake",
          [-0.173, 0, 0.173].map((x) => biscuit(V(x, y * 0.056, 0.019))),
          0.0084,
          0xffc466,
          6,
          4,
        );
      whip(V(0.05, 0.962, 0.022), 0.243, 0.283);
      cherry(V(0.09, 1.235, 0.036));
      mint(V(0.08, 1.099, -0.064), 0.75);
    } else if (type === "matcha") {
      plate(0xf6ebd6, 0x4b724d, 0.964, 0.022);
      const angle = -0.453;
      const center = V(-0.086, 0.421, -0.029);
      const shape = (p) => p.applyAxisAngle(X, PI / 2).applyAxisAngle(up, angle);
      revolve(
        "cake",
        center,
        [
          [0, -0.342, 0x889536],
          [0.347, -0.344, 0x789537],
          [0.371, -0.328, 0x4b721a],
          [0.375, 0.315, 0x648921],
          [0.354, 0.346, 0x759547],
          [0, 0.345, 0xa6b445],
        ],
        80,
        (p, c, a, t, j) => {
          p.x *= 1 + 0.012 * sin(a * 15);
          p.z = min(p.z, 0.339);
          c.multiplyScalar(0.92 + 0.11 * wave(a, t));
          shape(p);
        },
      );
      for (const s of [-1, 1]) {
        const spiral = (t) => {
          const a = t * 15.9 + 0.48;
          return shape(polar(a, 0.011 + t * 0.302, s * 0.329)).add(center);
        };
        const curve = Array.from({ length: 69 }, (_, i) => spiral(i / 68));
        tube("silk", curve, (t) => 0.039 * (1 - 0.99 * t ** 28), 0xffefd7, 10, 114);
      }
      for (let i = -1; i <= 1; i++) {
        const p = V(-0.088, 0.774, -0.03).add(V(0, 0, i * 0.193).applyAxisAngle(up, angle));
        whip(p, 0.142, 0.142);
        strawberry(p.clone().add(V(0.01, 0.154)), 0.137, 0.37 * i, 1.2);
      }
      mint(V(-0.184, 0.849, -0.036), 0.8);
      strawberry(V(0.498, 0.221, 0.214), 0.151, -0.68, 0.4);
      strawberry(V(0.614, 0.191, 0.012), 0.114, -0.89, 1.21);
      for (let i = 0; i < 7; i++) berry(polar(2.45 * i, 0.633, 0.145), 0.055);
      scatter(V(-0.065, 0.096, 0.579), 0.161, 0.071, 69, [0x496f19, 0x55842a, 0x7e9424], 0.009);
    } else if (type === "tiramisu") {
      plate(0xf1d9b4, 0x873c2b);
      const angle = 0.343;
      const side = (x, y, z) =>
        V(x, y, z)
          .applyAxisAngle(up, angle)
          .add(V(-0.163, 0, 0.121));
      for (let i = 0; i < 5; i++) {
        const c = [0x652b11, 0xffedbd, 0x85401e, 0xfde2b7, 0x763214][i];
        slab(
          i % 2 ? "silk" : "cake",
          side(0, 0.127 + 0.095 * i, 0),
          0.344,
          0.053,
          0.377,
          c,
          angle,
          (p, col, a, t) => {
            p.y += 0.007 * wave(a, i + t);
            p.multiplyScalar(1 + 0.009 * wave(2 * a, i));
            col.multiplyScalar(0.94 + 0.137 * wave(a, t + i));
          },
          0.146,
        );
      }
      for (let x = -2; x <= 2; x++)
        for (let z = -2; z <= 2; z++) {
          const p = side(x * 0.132, 0.555, z * 0.142);
          whip(p, 0.104, 0.111 + roll(0, 0.042), 0x91411e, "cocoa");
        }
      for (let i = 0; i < 3; i++) {
        const p = side(-0.09 + 0.078 * i, 0.679, 0.013);
        tube(
          "fruit",
          Array.from({ length: 21 }, (_, j) =>
            V(0.051 * sin(j * 0.41), 0.055 * cos(j * 0.41), j * 0.004).add(p),
          ),
          0.012,
          0x3c1409,
          6,
          27,
        );
      }
      const cup = V(0.373, 0, -0.315),
        dark = 0x401d12;
      revolve(
        "china",
        cup,
        [
          [0, 0.081, dark],
          [0.145, 0.081, porcelain],
          [0.154, 0.132, porcelain],
          [0.214, 0.221, porcelain],
          [0.243, 0.411, porcelain],
          [0.227, 0.419, porcelain],
          [0.211, 0.34, cream],
          [0.172, 0.207, cream],
          [0, 0.175, cream],
        ],
        66,
      );
      tube(
        "china",
        [V(0.574, 0.348, -0.318), V(0.715, 0.339, -0.316), V(0.729, 0.228, -0.301), V(0.552, 0.18, -0.311)],
        0.026,
        porcelain,
        12,
        21,
      );
      ring("gold", V(0.373, 0.415, -0.315), 0.232, 0.008, brass);
      revolve(
        "syrup",
        cup,
        [
          [0.214, 0.361, 0xde9546],
          [0.181, 0.358, 0xb5681a],
          [0.148, 0.358, 0x623111],
          [0.057, 0.357, 0x2f1208],
          [0, 0.357, dark],
        ],
        64,
        (p, c, a, t, j) => {
          if (j > 0) p.multiplyScalar(1 + 0.004 * wave(a, t));
          c.multiplyScalar(0.84 + 0.38 * wave(a, t));
        },
      );
      for (let i = 0; i < 3; i++) {
        const origin = V(0.45 + 0.069 * i, 0.118, 0.232 - 0.094 * i);
        oval("roast", origin, V(0.048, 0.03, 0.075), 0x622d11, 18, 10, (p, c, a, t) => {
          const seam = max(0, 1 - abs(p.x + 0.006 * sin(45 * p.z)) * 107);
          c.multiplyScalar(0.93 - 0.76 * seam);
          p.y -= 0.014 * seam;
          p.applyAxisAngle(up, i * 1.82);
        });
      }
      scatter(V(0.365, 0.085, 0.422), 0.127, 0.074, 52, [0x562717, 0x8b4820], 0.008);
    } else throw new Error("Unknown Encore dish: " + type);
    for (const [key, b] of batches) {
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(b.points, 3));
      geo.setAttribute("color", new T.Float32BufferAttribute(b.colors, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(b.uv, 2));
      geo.setIndex(b.indices);
      geo.computeVertexNormals();
      const normals = geo.attributes.normal;
      for (let j = 0; j < b.seams.length; j += 2) {
        const a = b.seams[j],
          d = b.seams[j + 1];
        const n = V().fromBufferAttribute(normals, a).add(V().fromBufferAttribute(normals, d)).normalize();
        for (const i of [a, d]) normals.setXYZ(i, n.x, n.y, n.z);
      }
      const roughness = {
        china: 0.24,
        gold: 0.22,
        glass: 0.094,
        shine: 0.11,
        ice: 0.146,
        syrup: 0.151,
        fruit: 0.294,
        roast: 0.36,
        crumb: 0.82,
        cake: 0.77,
        meat: 0.439,
        cocoa: 0.96,
        cream: 0.71,
        herb: 0.53,
        silk: 0.48,
      }[key];
      const opacity = { glass: 0.096, shine: 0.52, ice: 0.39 }[key] || 1;
      const mat = new T.MeshStandardMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        roughness,
        metalness: key === "gold" ? 0.52 : 0.015,
        transparent: opacity < 1,
        opacity,
        depthWrite: opacity === 1,
      });
      const grit = {
        cake: 0.24,
        meat: 0.137,
        cocoa: 0.19,
        cream: 0.097,
        crumb: 0.154,
        herb: 0.04,
        fruit: 0.037,
        roast: 0.063,
      }[key];
      if (grit) {
        const data = Uint8Array.from({ length: 128 * 128 }, () => rnd() * 255);
        const map = new T.DataTexture(data, 128, 128, T.RedFormat);
        map.wrapS = map.wrapT = T.RepeatWrapping;
        map.generateMipmaps = true;
        map.minFilter = T.LinearMipMapLinearFilter;
        map.magFilter = T.LinearFilter;
        map.needsUpdate = true;
        mat.bumpMap = map;
        mat.bumpScale = grit;
        const rgb = new Uint8Array(data.length * 4);
        const strength = {
          cake: 0.56,
          cocoa: 0.71,
          meat: 0.49,
          fruit: 0.119,
          roast: 0.56,
          cream: 0.21,
          crumb: 0.48,
          herb: 0.25,
        }[key];
        for (let i = 0; i < data.length; i++) {
          const x = i % 128,
            y = i >> 7;
          const finer = data[i] / 255;
          const pore = finer < 0.12 ? 1 : 0.56 * (1 - finer);
          const fleck =
            0.4 + 0.22 * sin((tau * (x * 4 + y * 9)) / 128) + 0.27 * cos((tau * (x * 6 - y * 6)) / 128);
          const grain = key === "meat" ? abs(sin((tau * (14 * x + y)) / 128 + 0.78 * fleck)) : fleck;
          const shade = 1 - strength * (0.36 * grain + 0.8 * pore);
          rgb[4 * i] = rgb[4 * i + 1] = rgb[4 * i + 2] = Math.round(255 * shade);
          rgb[4 * i + 3] = 255;
        }
        const colorMap = new T.DataTexture(rgb, 128, 128, T.RGBAFormat);
        colorMap.wrapS = colorMap.wrapT = T.RepeatWrapping;
        colorMap.generateMipmaps = true;
        colorMap.minFilter = T.LinearMipmapLinearFilter;
        colorMap.magFilter = T.LinearFilter;
        colorMap.needsUpdate = true;
        mat.map = colorMap;
      }
      if (key === "glass") mat.forceSinglePass = true;
      if (opacity < 1) {
        mat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
            float edge = pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
            outgoingLight += vec3(.31,.58,.79)*edge;
            diffuseColor.a = min(1.,diffuseColor.a + edge*.36);
            #include <opaque_fragment>
          `,
          );
        };
      }
      const obj = new T.Mesh(geo, mat);
      obj.castShadow = opacity === 1;
      obj.receiveShadow = true;
      obj.renderOrder = { glass: 3, shine: 4, ice: 2 }[key] || 0;
      group.add(obj);
    }
    return group;
  }
  return { make };
})();
