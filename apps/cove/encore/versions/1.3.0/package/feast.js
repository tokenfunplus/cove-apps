// Encore · twelve miniature courses. Each plate owns its meshes and textures.
window.Feast = (() => {
  const T = THREE,
    { PI, sin, cos, pow, abs, sqrt, max, min } = Math,
    tau = 2 * PI;
  function make(type) {
    const group = new T.Group(),
      batches = new Map();
    let seed = 335615;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const vary = (r) => r * (rand() * 2 - 1),
      pick = (a) => a[Math.floor(rand() * a.length)];
    const loop = (n, fn) => {
      for (let i = 0; i < n; i++) fn(i, (i * tau) / n);
    };
    // A single batched surface per finish. Planar UVs for baked surfaces,
    // unwrapped UVs on citrus segments, noodles and the rolled corn tortillas.
    let matrix = new T.Matrix4();
    function at(x, y, z, r, build, pitch = 0, roll = 0) {
      let save = matrix;
      matrix = matrix
        .clone()
        .multiply(
          new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, -r, roll, "YXZ")).setPosition(x, y, z),
        );
      build();
      matrix = save;
    }
    function mesh(m, n, base, point, style = "crumb") {
      if (!batches.has(style)) batches.set(style, { p: [], c: [], uv: [], idx: [] });
      const { p, c, uv, idx } = batches.get(style),
        first = p.length / 3;
      const v = new T.Vector3(),
        color = new T.Color(base),
        tint = new T.Color();
      for (let i = 0; i <= m; i++)
        for (let j = 0; j <= n; j++) {
          const s = i / m,
            t = j / n;
          const [x, y, z, col, mul = 1, a = s, b = t] = point(s, t, i, j);
          v.set(x, y, z).applyMatrix4(matrix);
          p.push(v.x, v.y, v.z);
          const rgb = col !== undefined ? tint.set(col) : color;
          c.push(rgb.r * mul, rgb.g * mul, rgb.b * mul);
          uv.push(a, b);
          const k = first + i * (n + 1) + j,
            l = k + n + 1;
          if (i < m && j < n) idx.push(k, l, k + 1, l, l + 1, k + 1);
        }
    }
    function orb(x, y, z, w, h, d, color, style = "glaze", grain = 0, m = 9) {
      mesh(
        m,
        Math.max(4, m >> 1),
        color,
        (s, t) => {
          const a = tau * s,
            b = PI * t,
            r =
              sin(b) *
              (1 + grain * (sin(a * 4 + 1.2) * 0.24 + sin(a * 3 - 1) * 0.6 + cos(2 * a + b * 4) * 0.32));
          return [x + cos(a) * w * r, y + cos(b) * h, z + sin(a) * d * r, undefined, 0.75 + 0.25 * cos(b)];
        },
        style,
      );
    }
    function strand(path, radius, color, steps = 12, style = "glaze", sides = 5) {
      const v = new T.Vector3(),
        a = new T.Vector3(),
        b = new T.Vector3(),
        tangent = new T.Vector3(),
        center = new T.Vector3();
      mesh(
        steps,
        sides,
        color,
        (s, t, i, j) => {
          if (j === 0) {
            center.set(...path(s));
            tangent
              .set(...path(s + 0.001))
              .sub(v.set(...path(s - 0.001)))
              .normalize();
            if (!i) b.set(0, 1, 0);
            a.crossVectors(tangent, b).normalize();
            b.crossVectors(a, tangent).normalize();
          }
          const r = typeof radius === "number" ? radius : radius(s);
          v.copy(center)
            .addScaledVector(a, r * cos(t * tau))
            .addScaledVector(b, r * sin(t * tau));
          return [v.x, v.y, v.z, undefined, 0.84 + 0.16 * sin(t * tau)];
        },
        style,
      );
    }
    function lathe(profile, style, steps = 72, wobble = 0) {
      mesh(
        steps,
        profile.length - 1,
        0xffffff,
        (s, t, i, j) => {
          const [r, h, col] = profile[j],
            q = tau * s;
          const rad = r * (1 + wobble * (0.4 * sin(q * 4) + 0.35 * cos(q * 7) + 0.25 * sin(q * 11 + 2)));
          return [
            rad * cos(q),
            h,
            rad * sin(q),
            col,
            1,
            0.5 + rad * 0.49 * cos(q),
            0.5 + rad * 0.49 * sin(q),
          ];
        },
        style,
      );
    }
    const udon = type === "tempura",
      bowl = type === "noodle" || udon,
      sea = type === "seafood",
      dark = type === "bistro",
      mex = type === "taco";
    const porcelain =
      { dumpling: 0x276354, lasagna: 0xfaf4dc, sushi: 0x1e384b, nachos: 0x165f72, focaccia: 0xeee7c6 }[
        type
      ] ?? (bowl ? 0xfff4dd : sea ? 0xd4f2e6 : dark ? 0x31585c : mex ? 0x1f8187 : 0xfff4d9);
    const accent =
      { dumpling: 0xf7b74b, lasagna: 0x8d2e1b, sushi: 0x86babd, nachos: 0xf49726, focaccia: 0x314e38 }[
        type
      ] ??
      (bowl
        ? 0x113669
        : sea
          ? 0x286778
          : dark
            ? 0xe0b36f
            : mex
              ? 0xf8bd37
              : type === "pizza"
                ? 0x2a6640
                : 0x344c79);
    const blue = udon ? 0x2a5956 : 0x153c72,
      white = 0xfff8e0;
    if (bowl) {
      lathe(
        [
          [0, 0.072, white],
          [0.36, 0.08, white],
          [0.56, 0.142, white],
          [0.68, 0.241, white],
          [0.76, 0.368, white],
          [0.816, 0.517, white],
          [0.834, 0.522, blue],
          [0.842, 0.513, blue],
          [0.84, 0.5, white],
          [0.826, 0.465, white],
          [0.822, 0.461, blue],
          [0.818, 0.452, blue],
          [0.815, 0.447, white],
          [0.8, 0.41, white],
          [0.77, 0.35, white],
          [0.752, 0.316, blue],
          [0.745, 0.302, blue],
          [0.741, 0.291, white],
          [0.696, 0.224, white],
          [0.58, 0.126, blue],
          [0.401, 0.06, blue],
          [0.391, 0.004, blue],
          [0.374, 0, white],
          [0.315, 0.001, white],
          [0.309, 0.038, white],
          [0, 0.038, white],
        ],
        "ceramic",
        96,
      );
      loop(56, (i, q) =>
        at(
          0.787 * cos(q),
          0.382,
          0.787 * sin(q),
          q,
          () => {
            mesh(
              6,
              3,
              blue,
              (s, t) => [0.051 * (s - 0.5) + 0.009, 0.115 * (s - 0.5), 0.034 * sin(s * PI) * (t - 0.5)],
              "ceramic",
            );
          },
          0,
          0,
        ),
      );
    } else {
      const c = porcelain,
        k = accent;
      lathe(
        [
          [0, 0.067, c],
          [0.57, 0.067, c],
          [0.66, 0.077, c],
          [0.72, 0.093, c],
          [0.774, 0.121, c],
          [0.796, 0.128, c],
          [0.802, 0.129, k],
          [0.812, 0.13, k],
          [0.818, 0.131, c],
          [0.842, 0.134, c],
          [0.849, 0.134, k],
          [0.854, 0.136, c],
          [0.916, 0.144, c],
          [0.935, 0.15, k],
          [0.946, 0.151, k],
          [0.959, 0.145, k],
          [0.963, 0.132, c],
          [0.955, 0.118, c],
          [0.9, 0.109, c],
          [0.776, 0.083, c],
          [0.63, 0.042, c],
          [0.47, 0.025, c],
          [0.46, 0.005, c],
          [0.455, 0, c],
          [0.418, 0, c],
          [0.41, 0.022, c],
          [0, 0.022, c],
        ],
        "ceramic",
        116,
      );
      loop(mex ? 60 : 82, (i, q) => {
        at(0.886 * cos(q), 0.141, 0.886 * sin(q), q, () => {
          if (mex || type === "pasta" || type === "focaccia" || type === "nachos")
            mesh(
              8,
              2,
              accent,
              (s, t) => [0.059 * (s - 0.5), 0.009 * (s - 0.5) + 0.002, 0.034 * sin(s * PI) * (t - 0.5)],
              "ceramic",
            );
          else orb(0, 0.001, 0, 0.009, 0.003, 0.009, accent, "ceramic", 0, 5);
        });
      });
    }
    const leafColors = [0x3e821f, 0x6a9821, 0x76a633, 0x367722, 0x498d33];
    function leaf(x, y, z, length, angle, color = pick(leafColors), width = 0.28, lift = 0.18) {
      at(x, y, z, angle, () => {
        const rise = (s) => length * (lift * s + 0.15 * sin(s * PI));
        mesh(
          12,
          8,
          color,
          (s, t, i, j) => {
            const n = 2 * t - 1,
              w = pow(max(0, sin(PI * s)), 0.68);
            return [
              s * length,
              rise(s) + length * (0.042 * abs(n) * w + 0.069 * n * sin(5 * s)),
              length * width * n * w * (1 + 0.072 * cos(8 * PI * s)),
              j === 4 ? 0xb9ce53 : color,
              0.79 + 0.21 * s,
            ];
          },
          "leaf",
        );
        if (length > 0.12)
          for (let j = 1; j < 4; j++)
            for (let side of [-1, 1]) {
              mesh(
                4,
                1,
                0x9fbd47,
                (s, t) => {
                  const u = 0.16 * j + 0.21 * s,
                    n = side * 0.88 * s;
                  const w = pow(sin(PI * u), 0.68);
                  return [
                    length * u,
                    rise(u) + length * (0.042 * abs(n) * w + 0.069 * n * sin(5 * u)) + 0.001,
                    length * width * n * w + 0.0025 * t,
                  ];
                },
                "leaf",
              );
            }
      });
    }
    function sprig(x, y, z, r = 0.12) {
      loop(5, (i, a) =>
        leaf(x, y + 0.004 * i, z, r * (1 + vary(0.28)), a + 0.45, undefined, 0.25, 0.4 + vary(0.25)),
      );
    }
    function pool(x, y, z, r, col, ratio = 1, rough = 0.045) {
      at(x, y, z, 0, () =>
        mesh(
          64,
          4,
          col,
          (s, t) => {
            const a = tau * s,
              v = t * r * (1 + rough * (sin(5 * a) + cos(7 * a + 0.2) + sin(13 * a) * 0.4));
            return [
              v * cos(a),
              -0.012 * pow(t, 14),
              v * sin(a) * ratio,
              undefined,
              1 - 0.22 * pow(t, 4),
              0.5 + v * cos(a),
              0.5 + v * sin(a),
            ];
          },
          "oil",
        ),
      );
    }
    function citrus(x, y, z, r, q, lime = false) {
      at(
        x,
        y,
        z,
        q,
        () => {
          const outer = lime ? 0x629d12 : 0xffb816,
            flesh = lime ? 0xc7e768 : 0xffdf4d;
          const arc = (s, r, h) => [cos(s * PI) * r, h, sin(s * PI) * r];
          mesh(36, 4, outer, (s, t) => arc(s, r * (0.96 + 0.04 * sin(t * PI)), 0.079 * t));
          mesh(36, 4, white, (s, t) => arc(s, t * r, 0.081 - 0.002 * t), "glaze");
          mesh(4, 1, white, (s, t) => [(2 * s - 1) * r, t * 0.08, 0], "glaze");
          loop(6, (i) =>
            mesh(
              11,
              7,
              flesh,
              (s, t) => {
                const a = (i + 0.032 + 0.936 * s) / 6;
                return [
                  ...arc(a, (0.08 + t * 0.805) * r, 0.082 + 0.007 * sin(s * PI) * sin(t * PI)),
                  undefined,
                  0.75 + rand() * 0.44,
                ];
              },
              "pulp",
            ),
          );
          loop(69, (i) => {
            const a = rand(),
              d = r * (0.21 + 0.6 * rand());
            orb(...arc(a, d, 0.089), 0.003, 0.002, 0.006, i % 3 ? flesh : white, "glaze", 0, 4);
          });
        },
        -0.25,
        0.02,
      );
    }

    if (type === "pizza") {
      // A fermented, blistered rim around a thin centre.
      lathe(
        [
          [0, 0.195, 0xeb3516],
          [0.54, 0.191, 0xe53b14],
          [0.668, 0.206, 0xd43115],
          [0.702, 0.253, 0xd0581b],
          [0.747, 0.284, 0xf5ad4a],
          [0.796, 0.28, 0xffc164],
          [0.836, 0.249, 0xdd8329],
          [0.853, 0.203, 0xce6c1e],
          [0.843, 0.153, 0xf6aa4b],
          [0.82, 0.114, 0xd47323],
          [0.71, 0.095, 0x97320e],
          [0, 0.07, 0xd06718],
        ],
        "bread",
        112,
        0.029,
      );
      loop(115, (i, q) => {
        const k = 0.765 + vary(0.056);
        const r = 0.011 + rand() * 0.042;
        at(
          k * cos(q),
          0.282 - 6.1 * (k - 0.774) ** 2,
          k * sin(q),
          q,
          () => {
            orb(
              0,
              -0.007,
              0,
              r * 0.65,
              0.009 + r * 0.14,
              r,
              pick([0xfbba59, 0xc36323, 0x773112, 0x622211]),
              "bread",
              0.28,
              8,
            );
          },
          0,
          -7.7 * (k - 0.77),
        );
      });
      loop(18, (i, q) => {
        const r = i < 12 ? 0.49 + vary(0.075) : 0.175;
        const a = i < 12 ? (i * PI) / 6 : (i * PI) / 3;
        const col = pick([0xffefcd, 0xffe4a0, 0xfff1bd]);
        at(r * cos(a), 0.202 + vary(0.004), r * sin(a), a + vary(0.4), () => {
          mesh(
            40,
            7,
            col,
            (s, t) => {
              const p = s * tau,
                rad = t * (1 + 0.095 * sin(p * 7) + 0.05 * cos(p * 12) + 0.21 * sin(p * 3 + i));
              const x = 0.175 * rad * cos(p),
                z = 0.14 * rad * sin(p);
              return [
                x,
                0.034 * (1 - t * t) + 0.005 * rad * cos(p * 3),
                z,
                undefined,
                1 - pow(t, 6) * 0.23,
                x + 0.4 + 0.4 * sin(i),
                z + 0.35 + 0.3 * cos(i),
              ];
            },
            "cheese",
          );
          loop(6, () => {
            const a = rand() * tau,
              k = 0.13 * sqrt(rand());
            orb(
              k * cos(a),
              0.035 - 1.35 * k * k,
              k * sin(a),
              rand() * 0.021,
              0.005,
              0.012,
              pick([0xe39327, 0xf7bd45, 0xb34310]),
              "glaze",
              0.32,
              6,
            );
          });
        });
      });
      loop(8, (i, q) => {
        const r = 0.39 + vary(0.17);
        leaf(r * cos(q), 0.24, r * sin(q), 0.187 + rand() * 0.11, q + 1.2 + vary(1), pick(leafColors), 0.31);
      });
      sprig(0.015, 0.24, 0, 0.158);
    } else if (type === "pasta") {
      pool(0, 0.099, 0, 0.674, 0xf8cb64, 0.987, 0.016);
      loop(22, (i, q) => orb(0.639 * cos(q), 0.099, 0.639 * sin(q), 0.016, 0.005, 0.012, 0xb97416));
      // Cut scalloped pasta sheets, then press two soft pillows together.
      const pillow = (x, y, z, a, roll) =>
        at(
          x,
          y,
          z,
          a,
          () => {
            mesh(
              100,
              12,
              0xffd05d,
              (s, t, i, j) => {
                const a = s * tau,
                  v = pow(pow(abs(cos(a)), 7) + pow(abs(sin(a)), 7), -1 / 7);
                const r = t * (v + 0.029 * sin(40 * a) * pow(t, 4));
                const u = r * cos(a),
                  w = r * sin(a);
                const hump = pow(max(0, 1 - 1.8 * (u * u + w * w)), 0.65);
                const fold = 0.006 * sin(40 * a) * pow(t, 7);
                return [
                  0.226 * u,
                  0.025 + 0.117 * hump + fold + 0.009 * w * sin(3 * a),
                  0.201 * w,
                  j === 9 ? 0xe6a433 : 0xffd261,
                  1 - 0.16 * t,
                  0.5 + u * 0.37,
                  0.5 + w * 0.37,
                ];
              },
              "pulp",
            );
            mesh(100, 2, 0xf8bb46, (s, t) => {
              const a = s * tau,
                v = pow(pow(abs(cos(a)), 7) + pow(abs(sin(a)), 7), -1 / 7);
              const r = v + 0.029 * sin(40 * a),
                u = r * cos(a),
                w = r * sin(a);
              return [0.226 * u, 0.025 + 0.006 * sin(40 * a) + 0.009 * w * sin(a * 3) - t * 0.023, 0.201 * w];
            });
            loop(3, () => {
              const a = rand() * tau;
              orb(0.052 * cos(a), 0.135, 0.052 * sin(a), 0.008, 0.006, 0.008, 0x845114);
            });
          },
          0,
          roll,
        );
      loop(5, (i, q) =>
        pillow(0.401 * cos(q), 0.093 + 0.003 * i, 0.401 * sin(q), q + 0.18, 0.06 + vary(0.08)),
      );
      pillow(-0.035, 0.176, -0.004, 0.86, -0.09);
      loop(13, (i, q) => {
        const d = i < 8 ? 0.43 : 0.092,
          y = i < 8 ? 0.244 : 0.32;
        at(d * cos(q), y, d * sin(q), q, () => {
          if (i % 2 === 0) leaf(0, -0.035, 0, 0.164 + rand() * 0.061, q, 0x557e32, 0.19);
          strand((t) => [0.109 * t, 0.04 * sin(t * PI) - 0.034, 0.036 * sin(t * 6)], 0.007, 0xffab04);
        });
      });
      citrus(0.43, 0.118, -0.46, 0.196, -0.9);
    } else if (sea) {
      pool(0, 0.094, 0, 0.645, 0xf5c878, 1, 0.017);
      pool(0.024, 0.099, 0.046, 0.559, 0xffedb0, 0.94, 0.025);
      loop(6, (i, q) => {
        const r = i === 5 ? 0 : 0.414;
        const a = (i * 2 * PI) / 5 + 0.27;
        const x = r * cos(a),
          z = r * sin(a);
        at(
          x,
          0.097,
          z,
          a,
          () => {
            const cream = 0xffecb5;
            lathe(
              [
                [0, 0.194, 0xec9e42],
                [0.085, 0.192, 0xf7aa4a],
                [0.134, 0.196, 0xe6831f],
                [0.153, 0.189, 0xaf4b0d],
                [0.166, 0.167, 0xe28426],
                [0.171, 0.133, cream],
                [0.169, 0.05, cream],
                [0.157, 0.02, 0xfed981],
                [0.149, 0.005, 0xd88432],
                [0, 0, cream],
              ],
              "sear",
              48,
              0.05,
            );
            loop(34, (j, a) => {
              const d = 0.146 * sqrt(rand());
              orb(
                cos(a) * d,
                0.195,
                sin(a) * d,
                0.005 + rand() * 0.016,
                0.004,
                rand() * 0.018,
                pick([0x8b310b, 0xb53d08, 0x713110, 0xffd169]),
                "glaze",
                0.24,
                5,
              );
            });
            loop(3, (j) =>
              at(vary(0.08), 0.207, vary(0.09), vary(3), () =>
                strand((t) => [0.041 * t, 0.003, 0], 0.006, pick(leafColors), 2),
              ),
            );
            for (let edge = 0; edge < 3; edge++) {
              const d = edge * 0.065 - 0.065;
              strand(
                (t) => [d + 0.034 * sin(t * 2), 0.194 + 0.003 * sin(t * PI), (t - 0.5) * 0.25],
                (t) => 0.004 * sin(t * PI),
                0x843309,
                8,
              );
            }
            if (i === 5) sprig(0, 0.202, 0, 0.13);
          },
          vary(0.081),
          vary(0.075),
        );
      });
      loop(30, (i, q) => {
        const r = 0.623 + vary(0.052),
          s = 0.006 + 0.022 * rand();
        orb(r * cos(q), 0.1, r * sin(q), s, 0.004, s, i % 3 ? 0x7f9d11 : 0xb86910);
      });
      citrus(0.493, 0.109, -0.447, 0.214, -0.95);
      sprig(-0.245, 0.103, 0.312, 0.166);
    } else if (dark) {
      pool(0, 0.104, 0, 0.628, 0xffe9bd, 0.92, 0.038);
      // Crescent sections of squash with dark, ridged skin.
      for (let i = 0; i < 4; i++) {
        at(
          (i - 1.5) * 0.241 - 0.077,
          0.089 + 0.006 * i,
          vary(0.04),
          -0.37,
          () => {
            const xz = (s, t) => {
              const q = (s - 0.5) * 2.62,
                r = 0.244 + 0.266 * t + 0.011 * sin(9 * q) * t;
              return [r * cos(q) - 0.279, r * sin(q)];
            };
            mesh(
              48,
              12,
              0xff961e,
              (s, t) => {
                const [x, z] = xz(s, t);
                return [
                  x,
                  0.154 + 0.009 * sin(9 * s) * sin(PI * t),
                  z,
                  t < 0.08 || t > 0.94 ? 0xd3550d : 0xff9719,
                  1,
                  x + 0.5,
                  z + 0.5,
                ];
              },
              "sear",
            );
            for (let edge of [0, 1]) {
              mesh(64, 7, 0x484819, (s, t, i, j) => {
                const [x, z] = xz(s, edge);
                return [
                  x,
                  0.154 * t,
                  z,
                  edge === 1 ? (j === 7 ? 0x60300c : 0x526029) : 0xda640b,
                  0.83 + 0.21 * sin(i * 1.2),
                ];
              });
              mesh(
                8,
                2,
                0xe66a0a,
                (s, t) => {
                  const [x, z] = xz(edge, s);
                  return [x, 0.154 * t, z];
                },
                "sear",
              );
            }
            for (let j = 0; j < 7; j++) {
              const s = (j + 0.5) / 7;
              strand(
                (t) => {
                  const [x, z] = xz(s + 0.024 * t, t);
                  return [x, 0.154 + 0.009 * sin(9 * s) * sin(PI * t), z];
                },
                (t) => 0.009 * sin(t * PI),
                0x9d3407,
              );
            }
            loop(12, () => {
              const [x, z] = xz(rand(), 0.16 + rand() * 0.65);
              orb(x, 0.166, z, 0.017, 0.008, 0.03, pick([0x777323, 0xc0a649, 0xb39230]), "crumb", 0.21, 7);
            });
          },
          0,
          -0.08,
        );
      }
      loop(37, (i, q) => {
        const x = vary(0.31) + 0.02,
          z = vary(0.215);
        if (i % 4 === 0) leaf(x, 0.249, z, 0.15, q);
        else if (i % 3) orb(x, 0.27, z, 0.027, 0.031, 0.022, 0xc02216, "glaze", 0.22, 7);
        else orb(x, 0.268, z, 0.044, 0.033, 0.045, white, "crumb", 0.52, 7);
      });
      sprig(0.061, 0.297, 0.033, 0.165);
      loop(19, (i, q) => orb(0.653 * cos(q), 0.099, 0.62 * sin(q), 0.022, 0.009, 0.02, 0xaa7915));
    }
    if (mex) {
      for (let i = 0; i < 3; i++) {
        at(
          -0.067,
          0.07,
          (i - 1) * 0.415,
          -0.148,
          () => {
            // A toasted tortilla folded around a bed of salsa and grilled sweetcorn.
            for (let side of [-1, 1])
              mesh(
                42,
                18,
                0xfada83,
                (s, t) => {
                  const u = s * 2 - 1,
                    m = sqrt(max(0, 1 - u * u)),
                    a = t * PI * 0.5;
                  return [
                    0.512 * u,
                    0.354 * m * pow(t, 1.55) + 0.064 * t + 0.012 * sin(s * 11) * t,
                    0.193 * side * pow(sin(a), 0.62) * (0.95 + 0.042 * cos(s * 20)),
                    undefined,
                    0.86 + 0.17 * t,
                    s,
                    t,
                  ];
                },
                "bread",
              );
            orb(0, 0.212, 0, 0.481, 0.188, 0.145, 0x8c3415, "sear", 0.09, 17);
            loop(17, (j, q) => {
              leaf(vary(0.295), 0.37, vary(0.11), 0.135, q, pick(leafColors), 0.39, 0.36);
            });
            loop(69, (j, q) => {
              const x = vary(0.451),
                z = vary(0.126),
                h = 0.037 + 0.37 * sqrt(1 - pow(x / 0.476, 2)) - 0.26 * abs(z) + vary(0.044);
              const c = pick([0xffaf14, 0xeb4b1f, 0xf5bf27, 0x775145, 0x6e3524, 0x9d3522, 0x82a732]);
              at(
                x,
                h,
                z,
                q,
                () => {
                  mesh(
                    8,
                    4,
                    c,
                    (s, t) => {
                      const a = tau * s,
                        r = pow(max(0, sin(t * PI)), 0.41) * (1 + vary(0.21));
                      return [
                        0.059 * r * cos(a),
                        0.045 * Math.sign(0.5 - t) * sqrt(abs(cos(PI * t))),
                        0.05 * r * sin(a),
                        undefined,
                        0.85 + 0.15 * cos(t * PI),
                      ];
                    },
                    "sear",
                  );
                },
                vary(0.6),
                vary(0.5),
              );
            });
            loop(22, (j, q) => {
              const x = vary(0.398),
                z = vary(0.116),
                h = 0.421 - 0.155 * pow(x / 0.44, 2);
              if (j % 3 === 0)
                strand(
                  (t) => [x + 0.084 * t, h + 0.04 * sin(t * PI), z + 0.037 * sin(3 * t)],
                  0.011,
                  0xbe4065,
                  7,
                );
              else if (j % 2)
                orb(x, h, z, 0.032, 0.026, 0.034, j % 5 === 0 ? 0xf23d0b : 0xffbc11, "glaze", 0.24, 7);
              else leaf(x, h + 0.008, z, 0.099, q);
            });
            sprig(vary(0.13), 0.419, 0.025, 0.132);
          },
          -0.057,
          0,
        );
      }
      citrus(0.532, 0.106, 0.27, 0.21, 0.97, true);
      citrus(0.188, 0.102, 0.598, 0.171, -0.18, true);
    }
    if (bowl) {
      pool(0, 0.435, 0, 0.795, udon ? 0x7d3513 : 0xa7370a, 1, 0);
      loop(220, (i, q) => {
        const r = 0.756 * sqrt(rand()),
          s = 0.007 + rand() * 0.016;
        orb(cos(q) * r, 0.435, sin(q) * r, s, 0.003, s, i % 3 ? 0xe67318 : 0xfa9d32, "oil", 0, 5);
      });
      loop(udon ? 24 : 39, (i, q) => {
        const r = 0.22 + 0.43 * rand(),
          y = 0.432 + 0.057 * rand();
        strand(
          (t) => {
            const a = q + 3.9 * t,
              d = r + 0.059 * sin(a * 6) + 0.035 * cos(13 * t);
            return [d * cos(a), y + 0.027 * sin(9 * a + i), d * sin(a)];
          },
          udon ? 0.036 : 0.018,
          udon ? pick([0xffedc2, 0xffe8b4, 0xf9dfad]) : pick([0xfade82, 0xfdcc65, 0xfdbb50]),
          29,
          "glaze",
          6,
        );
      });
      if (udon) {
        // Two curled prawns. The amber batter stops at the shell.
        for (let j = 0; j < 2; j++)
          at(-0.374 + 0.234 * j, 0.531 + 0.023 * j, 0.122 + 0.236 * j, -0.74 + j * 0.26, () => {
            const path = (t) => [0.82 * t, 0.133 * t + 0.041 * sin(t * 5), 0.074 * sin(t * PI)];
            const width = (t) => 0.119 - 0.051 * t + 0.011 * sin(4 * t);
            strand(path, width, 0xffb538, 29, "crumb", 12);
            loop(196, (i, q) => {
              const s = rand(),
                [x, y, z] = path(s),
                r = width(s) * 0.89,
                d = 0.018 + 0.039 * rand();
              orb(
                x,
                y + cos(q) * r,
                z + sin(q) * r,
                d,
                d * 0.92,
                d * 0.85,
                pick([0xffdb70, 0xffb636, 0xffc957, 0xffe288, 0xe4831e]),
                "crumb",
                0.39,
                5,
              );
            });
            at(...path(1), 0, () => {
              strand(
                (t) => [t * 0.093, t * 0.041, 0.003 * sin(PI * t)],
                (t) => 0.062 - 0.023 * t,
                0xd43d0e,
                7,
                "glaze",
                10,
              );
              for (let k of [-1, 1])
                mesh(
                  14,
                  6,
                  0xf56c1d,
                  (s, t) => {
                    const u = t * 2 - 1;
                    return [
                      0.069 + 0.154 * s + 0.013 * cos(PI * u) * s,
                      0.034 + 0.085 * s + 0.024 * cos(4 * s) + 0.011 * u * u,
                      k * (0.018 + 0.056 * s + 0.061 * u * pow(sin(PI * s * 0.82), 0.65)),
                      t === 0 || t === 1 ? 0xc2310f : 0xfb6722,
                      0.92 + cos(t * 21) * 0.14,
                    ];
                  },
                  "pulp",
                );
            });
          });
        // Scalloped fish cakes and sliced scallions.
        for (let j = 0; j < 2; j++)
          at(
            -0.466 + 0.158 * j,
            0.504 + j * 0.042,
            -0.28 - 0.125 * j,
            0.3,
            () => {
              lathe(
                [
                  [0, 0.041, white],
                  [0.114, 0.04, white],
                  [0.129, 0.035, white],
                  [0.127, 0, white],
                  [0, 0, white],
                ],
                "glaze",
                50,
                0.083,
              );
              strand((t) => [t * 0.1 * cos(t * 15), 0.042, 0.1 * t * sin(t * 15)], 0.011, 0xf07988, 45);
            },
            -0.26,
          );
        loop(31, (i, a) =>
          at(
            0.049 + vary(0.18),
            0.524 + rand() * 0.072,
            0.453 + vary(0.099),
            a,
            () => {
              strand(
                (t) => [0.036 * cos(t * tau), 0, 0.033 * sin(t * tau)],
                0.009,
                i % 2 ? 0x498124 : 0x9abb3d,
                11,
              );
            },
            vary(0.93),
          ),
        );
      } else {
        loop(9, (i, q) => {
          const x = -0.252 + 0.182 * cos(q),
            z = -0.125 + 0.175 * sin(q);
          at(x, 0.491 + 0.013 * i, z, q, () => {
            mesh(
              18,
              12,
              0x92361b,
              (s, t, i, j) => {
                const p = s * tau,
                  r = pow(sin(t * PI), 0.5) * (1 + vary(0.14));
                return [
                  cos(p) * r * 0.157,
                  0.11 * Math.sign(0.5 - t) * sqrt(abs(cos(t * PI))),
                  sin(p) * r * 0.136,
                  (j === 4 || j === 7) && i % 9 ? 0xd98246 : 0x773018,
                ];
              },
              "sear",
            );
            for (let k = 0; k < 3; k++)
              strand(
                (t) => [
                  (t - 0.5) * 0.185,
                  0.111 - 0.15 * (t - 0.5) ** 2,
                  k * 0.045 - 0.05 + 0.014 * sin(t * 7),
                ],
                0.004,
                k % 2 ? 0x893019 : 0xb6502c,
                9,
              );
          });
        });
        for (let i = 0; i < 5; i++) {
          at(0.08, 0.476, -0.153, -0.72 + i * 0.33, () => {
            mesh(
              19,
              7,
              0x569333,
              (s, t) => {
                const w = sin(s * PI) * 0.112 * (1 + 0.25 * sin(s * 28));
                return [
                  0.525 * s,
                  0.168 * s + 0.03 * sin(t * 12 + s * 9),
                  w * (2 * t - 1),
                  s < 0.36 ? 0xa4c538 : 0x447925,
                ];
              },
              "leaf",
            );
            strand(
              (t) => [t * 0.442, 0.012 + 0.14 * t, 0],
              (t) => 0.012 - 0.006 * t,
              0xe0e86b,
            );
          });
        }
        at(
          0.346,
          0.516,
          0.305,
          -0.41,
          () => {
            orb(0, 0, 0, 0.212, 0.132, 0.181, 0xfff2cb, "glaze", 0.025, 24);
            orb(0.017, 0.11, 0, 0.125, 0.058, 0.11, 0xff8311, "glaze", 0.04, 21);
            orb(0.014, 0.151, 0, 0.092, 0.019, 0.079, 0xe85c02, "oil", 0.07, 17);
          },
          0.21,
          0.052,
        );
        loop(38, (i, a) => {
          const x = -0.128 + vary(0.205),
            y = 0.56 + rand() * 0.069,
            z = 0.287 + vary(0.19),
            c = i % 4 ? 0x629a22 : 0xd8270b;
          at(
            x,
            y,
            z,
            a,
            () => strand((t) => [0.041 * sin(t * tau), 0, 0.034 * cos(t * tau)], 0.009, c, 12),
            vary(0.77),
            vary(0.62),
          );
        });
        sprig(-0.21, 0.642, -0.098, 0.174);
      }
      steam(group);
    }

    if (sea || dark || type === "pasta" || type === "lasagna") {
      loop(87, (i, a) => {
        const r = 0.638 + vary(0.047),
          d = 0.004 + 0.016 * rand() ** 3;
        orb(
          cos(a) * r,
          0.096,
          sin(a) * r,
          d,
          0.003,
          d * 0.8,
          pick([0x688019, 0xbe630e, 0x5e260c, 0xec981e]),
          "oil",
          0.23,
          5,
        );
      });
    }
    if (type === "pizza" || type === "pasta" || type === "noodle" || sea || dark || mex) {
      // Finishing salt, chopped herb and toasted spice on the upper surfaces.
      const seasoning = (x, y, z, width, depth, count) => {
        loop(count, (j, a) => {
          const u = cos(a) * sqrt(rand()),
            v = sin(a) * sqrt(rand());
          const h = y - (type === "pasta" ? 0.018 : 0) * (u * u + v * v);
          at(x + u * width, h, z + v * depth, a, () => {
            const r = 0.004 + 0.007 * rand();
            orb(
              0,
              0,
              0,
              r,
              0.004,
              r * 0.64,
              pick([0xffebbb, 0x556521, 0x862415, 0x494119]),
              "crumb",
              0.36,
              4,
            );
          });
        });
      };
      if (type === "pizza") {
        loop(148, (i, a) => {
          const r = 0.624 * sqrt(rand()),
            d = 0.003 + 0.009 * rand();
          orb(
            cos(a) * r,
            0.213,
            sin(a) * r,
            d,
            0.006,
            d,
            pick([0xb33a06, 0x6a7117, 0x65280e, 0xffbd3f]),
            "oil",
            0.33,
            5,
          );
        });
      } else if (type === "pasta") {
        loop(5, (i, q) => seasoning(0.401 * cos(q), 0.235 + 0.003 * i, 0.401 * sin(q), 0.06, 0.06, 15));
        seasoning(-0.035, 0.319, -0.004, 0.061, 0.061, 16);
      } else if (type === "noodle") {
        seasoning(-0.252, 0.689, -0.125, 0.166, 0.133, 21);
        seasoning(0.346, 0.675, 0.305, 0.081, 0.065, 12);
      } else if (sea) {
        loop(5, (i, q) => seasoning(0.414 * cos(q + 0.27), 0.296, 0.414 * sin(q + 0.27), 0.104, 0.11, 12));
      } else if (mex) {
        loop(3, (i) => seasoning(-0.058, 0.498, (i - 1) * 0.415, 0.191, 0.111, 24));
      } else {
        seasoning(0.016, 0.287, 0.008, 0.212, 0.176, 58);
      }
    }
    // Rounded rectangle coordinates for layered pasta and bread.
    function edge(a, exponent = 10) {
      const k = pow(pow(abs(cos(a)), exponent) + pow(abs(sin(a)), exponent), -1 / exponent);
      return [cos(a) * k, sin(a) * k];
    }
    if (type === "dumpling") {
      const wood = 0xe9b66e,
        darkWood = 0xa85a23,
        band = 0xffd78c;
      const basket = [
        [0, 0.184, wood],
        [0.686, 0.183, wood],
        [0.686, 0.389, 0xc68847],
        [0.698, 0.405, band],
        [0.724, 0.404, band],
        [0.735, 0.397, darkWood],
        [0.735, 0.369, wood],
        [0.743, 0.363, band],
        [0.742, 0.352, darkWood],
        [0.735, 0.35, wood],
        [0.735, 0.211, wood],
        [0.741, 0.21, band],
        [0.741, 0.191, darkWood],
        [0.735, 0.188, wood],
        [0.735, 0.117, darkWood],
        [0.731, 0.105, wood],
        [0.708, 0.105, wood],
        [0.703, 0.153, wood],
        [0, 0.154, wood],
      ];
      mesh(
        96,
        basket.length - 1,
        wood,
        (s, t, i, j) => {
          const [r, h, c] = basket[j];
          return [r * cos(tau * s), h, r * sin(tau * s), c, 1, s * 3, h * 2];
        },
        "bamboo",
      );
      loop(19, (i) => {
        const z = (i - 9) * 0.071,
          w = sqrt(0.683 ** 2 - z * z);
        mesh(
          1,
          4,
          i % 2 ? 0xe6af67 : 0xf3c27c,
          (s, t) => [
            (2 * s - 1) * w,
            0.19 + 0.004 * sin(t * PI),
            z + 0.033 * (2 * t - 1),
            undefined,
            0.88 + 0.12 * sin(t * PI),
            s,
            t * 0.2,
          ],
          "bamboo",
        );
      });
      loop(12, (i, q) =>
        at(0.737 * cos(q), 0.271, 0.737 * sin(q), q, () => {
          for (let k of [-1, 1])
            strand((t) => [0.005 * sin(t * PI), 0.068 * t, 0.03 * k * t], 0.006, 0x90511a, 6);
        }),
      );
      loop(6, (i) => {
        const a = (i * tau) / 5 + 0.22,
          r = i === 5 ? 0 : 0.427;
        at(cos(a) * r, 0.19, sin(a) * r, a, () => {
          const height = 0.333 + vary(0.032),
            twist = 0.43 + vary(0.12),
            folds = 13 + (i % 3);
          // Pleats narrow and twist up into a gathered crown.
          mesh(
            folds * 6,
            19,
            0xffe6bc,
            (s, t) => {
              const a = s * tau,
                f = cos(folds * a + twist * folds * t * t),
                b = 0.5 + 0.5 * f;
              const w = 0.211 * sin(0.7 + t * 2.32) * (1 - 0.37 * t ** 2) + 0.022 * max(0, t - 0.74) * 4;
              const r =
                w * (1 + 0.038 * sin(a * 4 + t * 5) + 0.046 * cos(a * 3 + 0.2) + (0.014 + 0.152 * t) * f);
              const y = t * height + 0.018 * t * t * f - 0.018 * sin(t * tau);
              return [
                r * cos(a) + 0.024 * t * t,
                y,
                r * sin(a),
                undefined,
                0.78 + 0.21 * b + 0.055 * cos(a * 4),
                s,
                t,
              ];
            },
            "dough",
          );
          orb(0.024, height - 0.015, 0, 0.045, 0.024, 0.045, 0xefbe87, "dough", 0.2);
          loop(6, (j, a) => {
            const k = rand() * 0.047;
            at(0.024 + cos(a) * k, height + 0.009 + vary(0.006), sin(a) * k, a, () => {
              orb(0, 0, 0, 0.015, 0.007, 0.008, j % 3 ? 0x55821c : 0xa82f0b, "glaze", 0.18, 6);
            });
          });
        });
      });
      steam(group);
    }
    if (type === "lasagna") {
      pool(0, 0.09, 0, 0.687, 0xc33711, 0.88, 0.035);
      at(0, 0.08, 0, -0.29, () => {
        const sides = (a, t) => {
          const [x, z] = edge(a);
          const d = 1 + 0.014 * sin(a * 7 + 2 * t) + 0.009 * cos(13 * a) + 0.006 * sin(26 * a + t);
          return [
            0.505 * d * x,
            0.395 * t + 0.013 * sin(a * 6 + 3 * t) + 0.009 * cos(12 * a + 2 * t) + 0.007 * cos(27 * a),
            0.396 * d * z,
          ];
        };
        loop(5, (k) => {
          const filling = [0xb1310d, 0xfc7923, 0x8e2f0a, 0xb13a10, 0xffdda0, 0xffd267, 0xffe5a5];
          mesh(
            102,
            6,
            0xc22f0c,
            (s, t, i, j) => {
              const [x, y, z] = sides(tau * s, (k + t) / 5);
              const d = t < 0.65 ? 0.964 + vary(0.035) : 1 + 0.023 * sin(t * PI);
              return [d * x, y, d * z, filling[j], 0.95 + vary(0.19), s * 4, t * 0.36];
            },
            "cheese",
          );
          loop(44, (i, q) => {
            const [x, y, z] = sides(q, (k + 0.32) / 5);
            orb(
              x * 0.98,
              y,
              z * 0.98,
              0.035,
              0.023,
              0.035,
              pick([0xd6380d, 0x9f2f0e, 0x862517, 0xfab56a]),
              "glaze",
              0.26,
              5,
            );
          });
        });
        mesh(
          102,
          19,
          0xffe29a,
          (s, t) => {
            const a = tau * s,
              [x, y, z] = sides(a, 1);
            return [
              x * t,
              y * pow(t, 4) + (0.415 + 0.009 * sin(28 * x * t) * cos(42 * z * t)) * (1 - pow(t, 4)),
              z * t,
              t > 0.975 ? 0xcb5013 : 0xffde8e,
              0.97 + vary(0.075),
              0.45 + x * t,
              0.44 + z * t,
            ];
          },
          "cheese",
        );
        loop(117, (i, a) => {
          const r = 0.012 + rand() * 0.063,
            x = vary(0.443),
            z = vary(0.354);
          orb(
            x,
            0.413 - 0.02 * (x * x + z * z),
            z,
            r,
            0.009 + rand() * 0.021,
            r * 0.91,
            pick([0xffedc5, 0xdc761b, 0xc65811, 0x9e370c, 0xffc65c]),
            "cheese",
            0.34,
            7,
          );
        });
        loop(19, (i, a) => {
          const [x, y, z] = sides(a, 1),
            h = 0.024 + rand() * 0.068;
          orb(
            0.994 * x,
            y - 0.43 * h,
            0.994 * z,
            0.036,
            h,
            0.036,
            pick([0xffc363, 0xffe5a7, 0xff9b34]),
            "cheese",
            0.25,
            7,
          );
        });
        loop(58, () =>
          at(vary(0.415), 0.432, vary(0.324), rand() * tau, () => {
            strand(
              (t) => [t * 0.048, 0.004 * sin(t * 6), 0.006 * sin(t * 4)],
              0.005,
              rand() < 0.27 ? 0x526516 : 0xffefd5,
              4,
            );
          }),
        );
        sprig(-0.119, 0.448, -0.028, 0.214);
      });
    }

    if (type === "sushi") {
      // Individual rice grains are only modelled around the exposed edges.
      loop(6, (i) => {
        const x = 0.359 * ((i % 3) - 1),
          z = i < 3 ? -0.293 : 0.24,
          fish = i % 3;
        at(x, 0.078, z, 0.28 + vary(0.056), () => {
          mesh(
            23,
            9,
            white,
            (s, t) => {
              const [x, z] = edge(tau * s, 3.55),
                r = pow(sin(t * PI), 0.41);
              return [0.125 * x * r, 0.083 + 0.083 * cos(t * PI), 0.217 * z * r, undefined, 1 + vary(0.08)];
            },
            "dough",
          );
          loop(92, (j, a) => {
            const [x, z] = edge(a, 3.55),
              d = vary(0.076),
              r = 0.962 * pow(1 - (d / 0.083) ** 2, 0.205);
            at(
              0.125 * x * r,
              0.085 + d,
              0.217 * z * r,
              rand() * PI,
              () => {
                orb(0, 0, 0, 0.028, 0.015, 0.014, pick([0xfffce9, 0xf8edcd, 0xfff4e0]), "dough", 0.11, 5);
              },
              0,
              vary(0.6),
            );
          });
          const col = [0xee451d, 0xb8172d, 0xffbc1e][(fish + (i < 3 ? 1 : 0)) % 3];
          const egg = col === 0xffbc1e;
          const cap = (u, v) => {
            const x = 0.155 * u * (1 - 0.115 * pow(v, 4)),
              z = 0.264 * v * (1 - 0.073 * pow(u, 6));
            return [
              x,
              (egg ? 0.251 : 0.23) -
                0.021 * u * u -
                (egg ? 0.033 : 0.086) * pow(v, 4) +
                0.004 * sin(12 * v + u * 2),
              z,
            ];
          };
          mesh(16, 30, col, (s, t) => cap(s * 2 - 1, t * 2 - 1), "pulp");
          mesh(
            8,
            10,
            col,
            (s, t) => {
              const [x, y, z] = cap(s * 2 - 1, t * 2 - 1);
              return [x * 0.88, y - (egg ? 0.102 : 0.067), z * 0.88];
            },
            "pulp",
          );
          for (const k of [-1, 1])
            for (let dir of [0, 1])
              mesh(
                30,
                4,
                col,
                (s, t) => {
                  const [x, y, z] = dir ? cap(k, s * 2 - 1) : cap(s * 2 - 1, k);
                  const d = 1 - 0.12 * t * t;
                  return [x * d, y - t * (egg ? 0.102 : 0.067), z * d, undefined, 1.14 - 0.43 * t];
                },
                "pulp",
              );
          if (egg) {
            mesh(
              24,
              6,
              0x152326,
              (s, t) => {
                const u = (s - 0.5) * 3.2,
                  side = Math.sign(u);
                const [x, y] = cap(max(-1, min(1, u)), (t - 0.5) * 0.39);
                const edge = max(0, abs(u) - 1);
                return [
                  x + side * (0.004 - 0.013 * edge),
                  y + 0.006 - 0.334 * edge,
                  0.096 * (t - 0.5),
                  undefined,
                  0.82 + vary(0.22),
                ];
              },
              "crumb",
            );
          } else {
            loop(8, (j) => {
              mesh(
                16,
                2,
                col === 0xee451d ? 0xffc798 : 0xd83f4d,
                (s, t) => {
                  const u = s * 2 - 1,
                    v = (j - 3.5) * 0.222 + (t - 0.5) * 0.042 + 0.105 * u - 0.036 * u * u;
                  const [x, y, z] = cap(u, v);
                  return [x, y + 0.002, z];
                },
                "glaze",
              );
            });
            if (col === 0xb8172d)
              loop(12, (j, a) =>
                orb(
                  vary(0.063),
                  0.233,
                  vary(0.069),
                  0.008,
                  0.004,
                  0.014,
                  j % 3 ? 0xeac183 : 0x362313,
                  "glaze",
                  0,
                  5,
                ),
              );
          }
        });
      });
      // Pickled ginger curls and a small mound of wasabi.
      at(0.038, 0.089, 0.609, 0, () => {
        loop(7, (j, a) =>
          mesh(
            18,
            5,
            0xffbda2,
            (s, t) => {
              const q = s * 3 + a,
                r = 0.043 + j * 0.013 + 0.017 * cos(5 * q) + 0.028 * t;
              return [cos(q) * r, 0.094 * (1 - t) + 0.015 * sin(4 * q) - j * 0.004, sin(q) * r * 0.616];
            },
            "pulp",
          ),
        );
        orb(-0.219, 0.129 - 0.09, 0, 0.091, 0.091, 0.081, 0x95ba40, "crumb", 0.29, 15);
      });
    }
    if (type === "nachos") {
      loop(28, (i, q) => {
        const layer = i < 15 ? 0 : i < 25 ? 1 : 2,
          a = q * 4.04;
        const r = 0.568 - 0.19 * layer + vary(0.043);
        at(
          cos(a) * r,
          0.15 + 0.084 * layer + vary(0.02),
          sin(a) * r,
          a + vary(0.5),
          () => {
            const chip = (u, v) => [
              0.41 * (u - 0.44),
              0.047 * v * v * (1 - u) + 0.02 * sin(u * 5) + 0.014 * cos(v * 3),
              0.246 * (1 - u) * v,
            ];
            mesh(
              9,
              10,
              pick([0xffcd46, 0xf8b53a, 0xffdc6b]),
              (s, t) => [...chip(s, t * 2 - 1), undefined, 0.96 + vary(0.16)],
              "bread",
            );
            for (let side of [-1, 1]) strand((t) => chip(t, side), 0.007, 0xca761b, 11, "crumb");
            strand((t) => chip(0, t * 2 - 1), 0.008, 0xd18923, 11, "crumb");
            loop(7, (j) => {
              const u = rand() * 0.73,
                v = vary(0.86);
              const [x, y, z] = chip(u, v);
              orb(x, y + 0.011, z, 0.006, 0.004, 0.006, 0x933815, "glaze", 0.22, 4);
            });
          },
          vary(0.18),
          0.14 + vary(0.37),
        );
      });
      loop(196, (i, a) => {
        const r = sqrt(rand()) * 0.529,
          x = r * cos(a),
          z = r * sin(a),
          y = 0.364 - 0.288 * r * r - 0.08 * r + vary(0.044);
        if (i % 5 === 0) orb(x, y, z, 0.064, 0.038, 0.05, 0xb93210, "pulp", 0.36, 7);
        else if (i % 5 === 1)
          orb(x, y, z, 0.054, 0.039, 0.039, i % 3 ? 0x64221a : 0x761c3a, "glaze", 0.18, 6);
        else {
          orb(x, y, z, 0.038, 0.034, 0.033, i % 3 ? 0xffb00e : 0xffd529, "pulp", 0.22, 6);
          if (i % 2) orb(x, y + 0.029, z, 0.019, 0.006, 0.014, 0x792309, "glaze", 0.35, 5);
        }
      });
      loop(3, (i) => {
        const z = i * 0.235 - 0.236;
        strand(
          (t) => [
            0.93 * (t - 0.5),
            0.407 - 0.083 * pow(t * 2 - 1, 2) - 0.35 * z * z,
            z + 0.059 * sin(24 * t),
          ],
          0.014,
          white,
          40,
        );
      });
      loop(5, (i) =>
        at(
          -0.19 + 0.101 * i,
          0.421 + i * 0.009,
          -0.087 + i * 0.041,
          -0.32,
          () => {
            mesh(
              29,
              16,
              0xc3dc62,
              (s, t) => {
                const q = (s - 0.5) * 2.81,
                  cross = cos(t * tau),
                  radius = pow(max(0, sin(s * PI)), 0.37);
                const r = 0.207 + 0.079 * cross * radius;
                return [
                  r * cos(q) - 0.146,
                  0.043 * sin(t * tau) * radius,
                  r * sin(q),
                  cross > 0.6 ? 0x5d9825 : cross < -0.25 ? 0xf5e580 : 0xc6d742,
                  0.96 + vary(0.041),
                ];
              },
              "pulp",
            );
          },
          0.095,
          -0.39,
        ),
      );
      loop(8, (i, a) => {
        at(0.38 * cos(a), 0.38, 0.349 * sin(a), a, () => {
          strand((t) => [0.064 * cos(t * tau), 0, 0.05 * sin(t * tau)], 0.019, 0x346521, 19, "glaze", 6);
          leaf(0, 0, 0, 0.101, a);
        });
      });
      sprig(0.041, 0.474, 0, 0.126);
    }
    if (type === "focaccia") {
      const slab = (x, y, z, a, pitch) =>
        at(
          x,
          y,
          z,
          a,
          () => {
            const top = (u, v) =>
              0.178 +
              0.009 * sin(7 * u + 3 * v) +
              0.007 * cos(11 * v - 3 * u) -
              0.052 * pow(abs(cos(7 * u) * cos(4.7 * v)), 5);
            const pos = (u, v) => [0.381 * u, top(u, v), 0.22 * v];
            mesh(
              72,
              24,
              0xed8c1b,
              (s, t) => {
                let [u, v] = edge(s * tau, 10);
                u *= t;
                v *= t;
                const [x, y, z] = pos(u, v);
                return [
                  x,
                  y,
                  z,
                  y < 0.154 ? 0xffcf5c : y > 0.186 ? 0xbc4c0c : 0xef8f29,
                  1 + vary(0.125),
                  x + 0.4,
                  z + 0.3,
                ];
              },
              "bread",
            );
            mesh(
              72,
              9,
              0xffdfa1,
              (s, t, i, j) => {
                const [u, v] = edge(s * tau, 10),
                  d = 1 + sin(t * PI) * 0.013;
                return [
                  0.381 * u * d,
                  top(u, v) * t,
                  0.22 * v * d,
                  j > 7 || j === 0 ? 0xc05d1d : 0xffe2a2,
                  0.96 + vary(0.17),
                  s * 4,
                  0.4 * t,
                ];
              },
              "crumb",
            );
            loop(94, (j, q) => {
              const [u, v] = edge(q, 10),
                h = 0.018 + rand() * 0.106,
                d = 0.003 + 0.013 * rand();
              orb(0.385 * u, h, 0.223 * v, d, d * 0.81, d, j % 2 ? 0xc48743 : 0xa06933, "crumb", 0.26, 5);
            });
            loop(4, (j) => {
              const x = (j - 2) * 0.433 + 0.144,
                z = (j % 2 ? 0.53 : -0.47) + vary(0.15);
              at(...pos(x, z), vary(2), () => {
                orb(0, -0.006, 0, 0.069, 0.047, 0.057, j % 3 ? 0x25161a : 0x5b6416, "glaze", 0.13, 13);
                orb(0, 0.038, 0, 0.022, 0.005, 0.014, 0x160b09, "glaze", 0, 9);
              });
            });
            loop(7, () =>
              at(...pos(vary(0.673), vary(0.65)), vary(3), () => {
                strand((t) => [0.126 * t, 0.014, 0.009 * sin(t * 3)], 0.003, 0x6a5912, 5);
                loop(11, (j) => {
                  const v = j * 0.009;
                  strand(
                    (t) => [v + 0.051 * t, 0.015 + t * 0.021, 0.014 * sin(t * 1.74) * (j % 2 ? 1 : -1)],
                    (t) => 0.006 * (1 - 0.68 * t),
                    pick([0x324c0c, 0x51670e, 0x416032]),
                    4,
                    "leaf",
                  );
                });
              }),
            );
            loop(37, () => orb(...pos(vary(0.9), vary(0.83)), 0.009, 0.008, 0.006, white, "crumb", 0.56, 5));
          },
          pitch,
        );
      slab(-0.282, 0.093, 0.204, 0.13, 0.015);
      slab(-0.139, 0.094, -0.303, -0.12, -0.02);
      slab(-0.24, 0.264, -0.04, 0.32, -0.055);
      at(0.47, 0.079, 0.114, 0, () => {
        lathe(
          [
            [0, 0.048, white],
            [0.156, 0.05, white],
            [0.198, 0.127, white],
            [0.217, 0.168, 0x295140],
            [0.232, 0.168, 0x133c35],
            [0.235, 0.149, 0x305544],
            [0.187, 0.018, 0x134a46],
            [0.158, 0, 0x275446],
            [0, 0, white],
          ],
          "ceramic",
          48,
        );
        pool(0, 0.125, 0, 0.199, 0xd5ac13, 1, 0);
        loop(13, (i, q) => {
          const r = 0.149 * rand();
          orb(
            r * cos(q),
            0.127,
            r * sin(q),
            0.013,
            0.003,
            0.008,
            pick([0x928619, 0x786813, 0x565910]),
            "oil",
            0.31,
            6,
          );
        });
      });
    }
    for (const [style, batch] of batches) {
      const g = new T.BufferGeometry(),
        { p, c, uv, idx } = batch;
      g.setIndex(idx);
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
      g.computeVertexNormals();
      const map = ["oil", "glaze", "leaf"].includes(style) ? null : texture(style, rand);
      const mat = new T.MeshStandardMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        roughness:
          {
            dough: 0.41,
            pulp: 0.33,
            glaze: 0.28,
            oil: 0.16,
            leaf: 0.45,
            ceramic: 0.25,
            cheese: 0.41,
            sear: 0.39,
          }[style] || 0.63,
        map,
        bumpMap: map,
        bumpScale: style === "ceramic" ? 0.0015 : style === "bread" || style === "sear" ? 0.008 : 0.004,
      });
      const m = new T.Mesh(g, mat);
      m.castShadow = style !== "oil";
      m.receiveShadow = true;
      group.add(m);
    }
    return group;
  }
  function texture(f, rand) {
    const canvas = document.createElement("canvas");
    const n = (canvas.width = canvas.height = f === "ceramic" || f === "bread" ? 512 : 256);
    const c = canvas.getContext("2d"),
      data = c.createImageData(n, n);
    const ceramic = f === "ceramic",
      seared = f === "sear",
      bread = f === "bread";
    for (let i = 0; i < n * n; i++) {
      const x = i % n,
        y = (i / n) | 0;
      const wave = sin(0.22 * x + 0.17 * sin(y * 0.42)) + sin(0.18 * y + cos(x * 0.12)) + sin((x + y) * 0.32);

      let d = (ceramic ? 6 : 21) * rand() + (ceramic ? 1 : 4) * (wave + 2);
      if (seared || bread || f === "cheese") {
        const toast =
          sin(x * 0.058 + 1.87 * sin(y * 0.044)) + cos(y * 0.065 + 1.52 * cos(x * 0.049)) + 0.22 * wave;
        d += 9 * rand() + max(0, toast - 0.51) ** 2 * 17;
      }
      if (f === "bamboo")
        d =
          0.37 * d +
          9 * (1 + sin(y * 0.7 + sin(x * 0.08) + sin(x * 0.15 + y * 0.19))) +
          8 * (1 + sin(y * 0.32 + 0.5 * sin(0.053 * x)));
      if (f === "dough") d *= 0.5;
      if (ceramic) d += sin(0.79 * Math.hypot(x - n * 0.5, y - n * 0.5)) * 1.63;
      data.data[i * 4] = 255 - 0.69 * d;
      data.data[i * 4 + 1] = 255 - 0.87 * d;
      data.data[i * 4 + 2] = 255 - d;
      data.data[i * 4 + 3] = 255;
    }
    c.putImageData(data, 0, 0);
    const burnt = seared || bread || f === "cheese";
    for (let i = 0; i < (burnt ? 1285 : 839); i++) {
      const r = burnt && i % 7 === 0 ? 1 + rand() * (bread ? 11 : 5) : 0.22 + rand() * 0.92;
      const x = rand() * n,
        y = rand() * n;
      c.fillStyle = burnt ? (i % 2 ? "#90381656" : "#75330e41") : "#55311f53";
      if (r > 4 && bread && i % 4 === 0) c.fillStyle = "#5f240aa3";
      c.beginPath();
      c.ellipse(x, y, r, r * (0.5 + rand() * 0.69), rand() * PI, 0, tau);
      c.fill();
    }
    // Irregular baked blisters, pores in the open crumb and tiny grains of seasoning.
    if (burnt || f === "crumb") {
      for (let i = 0; i < (bread ? 295 : 133); i++) {
        const r = (0.4 + rand() ** 2 * 4) * (bread ? 1.75 : 0.9),
          x = rand() * n,
          y = rand() * n;
        const amber = c.createRadialGradient(x, y, 0, x, y, r);
        amber.addColorStop(0, burnt ? "#561703ab" : "#963b0952");
        amber.addColorStop(0.69, "#99330333");
        amber.addColorStop(1, "#e4770700");
        c.fillStyle = amber;
        c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    }
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    return map;
  }
  function steam(g) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d"),
      fog = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    fog.addColorStop(0, "#ffffff");
    fog.addColorStop(1, "#ffffff00");
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, 128, 128);
    const map = new T.CanvasTexture(c);
    g.userData.steam = true;
    for (let i = 0; i < 6; i++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, opacity: 0, depthWrite: false }));
      g.add(s);
    }
  }
  function animate(group, time) {
    if (!group.userData.steam) return;
    group.children.forEach((s, i) => {
      if (!s.isSprite) return;
      const age = (time * 0.39 + i / 6) % 1;
      s.position.set(
        0.197 * sin(i * 3.4) + 0.074 * sin(age * 5 + i),
        0.64 + 0.45 * age,
        -0.182 * cos(i * 3.27),
      );
      s.scale.set(0.16 + 0.11 * age, 0.31 + 0.12 * age, 1);
      s.material.opacity = 0.102 * sin(age * PI);
    });
  }
  return { make, animate };
})();
