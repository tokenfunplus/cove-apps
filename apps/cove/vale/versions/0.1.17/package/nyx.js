// Nyx has her own fitted armor, drapery, blades and face. Keep the ordinary
// two-bone rig so attacks, walking, spell casts and knockdowns use the same clock.
import * as T from './three.js';

const V = (...args) => new T.Vector3(...args);
const { cos, sin, PI: pi } = Math;
const tau = 2 * pi;
const side = [-1, 1];
const plum = 0x481764,
  purple = 0x783493,
  satin = 0xad65cc,
  black = 0x171122,
  lace = 0xd8bded,
  steel = 0x827299,
  white = 0xf7e9ff,
  night = 0x271837,
  hair = 0x29172d,
  amethyst = 0xc14afa;
const material = new T.MeshPhongMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  shininess: 27,
  specular: 0x24202d,
});
const glow = new T.MeshPhongMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  emissive: 0x8506ce,
  shininess: 12,
  specular: 0xb96de3,
});
const paint = new T.Color();
const mix = (a, b, t) => a + (b - a) * t;
const curve = (points) => new T.CatmullRomCurve3(points.map((p) => V(...p)));

// Merge every piece of a joint, including its jewelry, into a single
// indexed mesh. The tube cross-sections use parallel transported frames.
class Brush {
  pos = [];
  color = [];
  indices = [];
  uvs = [];
  threadwork = true;
  patch(n, m, c, f, wrap = false) {
    const base = this.pos.length / 3,
      count = wrap ? n : n + 1;
    for (let j = 0; j <= m; j++) {
      for (let i = 0; i < count; i++) {
        const u = i / n,
          v = j / m;
        const [x, y, z, light = 1] = f(u, v);
        this.pos.push(x, y, z);
        // Sample the existing silk finish using object space for small
        // accessories and the drape coordinates for long folds.
        if (this.threadwork)
          this.uvs.push(
            0.523 + 0.204 * (wrap ? 0.47 + x * 0.49 : u),
            0.061 + 0.378 * (wrap ? 0.38 + y * 0.33 : v),
          );
        else this.uvs.push(0, 0);
        const shade = paint.setHex(typeof c === 'function' ? c(u, v) : c).multiplyScalar(light);
        this.color.push(shade.r, shade.g, shade.b);
        if (j && i < n) {
          const a = base + count * (j - 1) + i;
          const b = a + 1 === base + j * count ? a + 1 - count : a + 1;
          this.indices.push(a, b, b + count, a, b + count, a + count);
        }
      }
    }
  }
  loft(c, rings, n = 16, deform = null) {
    this.patch(
      n,
      rings.length - 1,
      c,
      (u, v) => {
        const [y, w, d, z = 0, x = 0, light = 1] = rings[Math.round((rings.length - 1) * v)];
        const a = u * tau;
        const p = [x + sin(a) * w, y, z + cos(a) * d, light];
        return deform ? deform(p, a, v) : p;
      },
      true,
    );
  }
  oval(c, [x, y, z], w, h, d, n = 10, m = 7) {
    this.patch(
      n,
      m,
      c,
      (u, v) => {
        const a = u * tau,
          k = sin(v * pi);
        return [x + w * sin(a) * k, y - h * cos(v * pi), z + d * cos(a) * k];
      },
      true,
    );
  }
  thread(c, pts, radius, n = 6, count = pts.length * 2) {
    const path = curve(pts),
      frames = path.computeFrenetFrames(count, false);
    const centers = path.getSpacedPoints(count);
    this.patch(
      n,
      count,
      c,
      (u, v) => {
        const j = Math.round(v * count),
          r = typeof radius === 'function' ? radius(v) : radius;
        return centers[j]
          .clone()
          .addScaledVector(frames.normals[j], r * cos(tau * u))
          .addScaledVector(frames.binormals[j], r * sin(tau * u))
          .toArray();
      },
      true,
    );
  }
  gem(c, x, y, z, w, h, d) {
    this.loft(
      c,
      [
        [y - h, 0, 0, z, x],
        [y, w, d, z, x],
        [y + h, 0, 0, z, x],
      ],
      4,
    );
  }
  finish(at = [0, 0, 0], mat = material) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.color, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uvs, 2));
    geo.setIndex(this.indices);
    geo.translate(-at[0], -at[1], -at[2]);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(...at);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}
function face(m, light) {
  // Local zero is the bridge of her nose, with the eyes facing +Z.
  m.threadwork = false;
  m.oval(hair, [0, 0, -0.038], 0.193, 0.228, 0.191, 26, 18);
  m.loft(
    0xd89b87,
    [
      [-0.205, 0.04, 0.035, 0.065],
      [-0.158, 0.112, 0.093, 0.04],
      [-0.099, 0.145, 0.119, 0.03],
      [-0.047, 0.157, 0.14, 0.018, 0, 0.9],
      [0.015, 0.155, 0.139, 0.012, 0, 0.87],
      [0.084, 0.165, 0.16, -0.003, 0, 1],
      [0.152, 0.141, 0.139, -0.017, 0, 0.66],
      [0.189, 0.092, 0.105, -0.023, 0, 0.51],
      [0.196, 0, 0],
    ],
    32,
  );
  m.loft(
    0xe9ad94,
    [
      [-0.06, 0.033, 0.026, 0.156],
      [-0.031, 0.022, 0.024, 0.154],
      [0.05, 0.012, 0.012, 0.145],
    ],
    10,
  );
  for (const s of side) {
    // Lift the outside corners. Separate liner, iris and reflected glints
    // preserve the expression when the character is viewed from above.
    const eyebrow = (t) => [
      s * (0.016 + 0.12 * t),
      0.029 + 0.021 * sin(t * pi * 0.82) + 0.011 * t,
      0.158 - 0.067 * t * t,
    ];
    m.thread(
      0x361829,
      Array.from({ length: 7 }, (_, i) => eyebrow(i / 6)),
      (v) => 0.012 * (1 - v * v) + 0.001,
    );
    const eye = (w, h, depth) => (u, v) => {
      const a = 2 * u - 1,
        x = 0.067 + a * w;
      return [s * x, 0.003 + 0.011 * a + h * (2 * v - 1) * sin(u * pi) ** 0.84, 0.16 + depth - 2.74 * x * x];
    };
    m.patch(16, 2, 0x713947, eye(0.065, 0.031, -0.003));
    m.patch(16, 2, 0x170b1e, eye(0.059, 0.023, 0.001));
    m.patch(16, 2, 0xc8a9c6, eye(0.047, 0.014, 0.004));
    light.oval(0xab34fc, [s * 0.063, 0.002, 0.154], 0.018, 0.014, 0.008, 12);
    m.oval(0x310732, [s * 0.062, 0.002, 0.161], 0.008, 0.009, 0.004);
    m.oval(white, [s * 0.057, 0.007, 0.165], 0.0055, 0.0055, 0.0025);
    for (let j = 0; j < 3; j++)
      m.thread(
        black,
        [
          [s * 0.091, 0.018 + j * 0.002, 0.143],
          [s * (0.139 - j * 0.008), 0.027 + j * 0.008, 0.118],
        ],
        (v) => 0.004 * (1 - v),
        4,
        2,
      );
  }
  m.threadwork = true;
  // Gather the black silk high over the nose. Each tuck changes depth.
  const mask = (u, v) => {
    const a = pi * (u - 0.5) * 1.1;
    const fold = cos(v * 5 * pi + 1.8 * cos(a) + 0.9 * sin(a * 3));
    return [
      sin(a) * (0.175 + 0.012 * v),
      -0.021 - 0.051 * Math.abs(sin(a)) - 0.206 * v,
      (0.173 + 0.019 * cos(3 * a) + 0.004 * fold) * cos(a) + 0.013 - 0.032 * v,
      1 + 0.19 * fold,
    ];
  };
  m.patch(26, 24, 0x1a1220, mask);
  m.thread(
    0x55364b,
    Array.from({ length: 21 }, (_, i) => mask(i / 20, 0)),
    0.004,
  );
  for (const s of side) {
    // Two ringlets spill from each temple, clear of the moving pauldrons.
    for (let i = 0; i < 3; i++) {
      const points = [
        [s * (0.085 + 0.023 * i), 0.15, 0.11 - 0.025 * i],
        [s * (0.158 + 0.02 * i), 0.074, 0.109 - 0.022 * i],
        [s * (0.144 + 0.015 * i), -0.039, 0.129 - 0.016 * i],
        [s * (0.176 + 0.021 * i), -0.117, 0.145 - 0.014 * i],
        [s * (0.14 + 0.02 * i), -0.217, 0.166 - 0.012 * i],
        [s * (0.185 + 0.023 * i), -0.284, 0.117],
        [s * (0.179 + 0.031 * i), -0.36 + 0.014 * i, 0.139],
      ];
      m.thread(i === 1 ? 0x472043 : hair, points, (t) => 0.034 * (1 - t * t) + 0.002, 8, 18);
      m.thread(
        i === 1 ? 0x91568b : 0x683355,
        points.map(([x, y, z], j) => [x, y, z + 0.032 * (1 - (j / 6) ** 2)]),
        (v) => 0.004 * (1 - v * v),
        5,
        15,
      );
    }
  }
}
function cowl(m, light) {
  // Span the opening of the hood with a curved arch, then sweep the
  // cloth backward across the crown, nape and raised collar.
  const rim = curve([
    [-0.283, -0.25, 0.07],
    [-0.237, -0.083, 0.152],
    [-0.21, 0.036, 0.161],
    [-0.123, 0.133, 0.181],
    [0, 0.208, 0.19],
    [0.123, 0.133, 0.181],
    [0.21, 0.036, 0.161],
    [0.237, -0.083, 0.152],
    [0.283, -0.25, 0.07],
  ]);
  const hood = (u, v) => {
    const p = rim.getPoint(u);
    const a = (u - 0.5) * pi * 1.21;
    const wave = sin(9 * a + v * 1.8);
    const arc = sin(v * pi);
    return [
      p.x * (1 - 0.67 * v * v) + (0.071 + 0.019 * wave) * arc * sin(a),
      p.y + arc * (0.087 + 0.015 * wave) - (0.19 + 0.072 * cos(a)) * v ** 3,
      p.z - 0.49 * v - 0.031 * arc * cos(a),
      0.88 + 0.31 * wave,
    ];
  };
  m.patch(48, 17, plum, hood);
  m.patch(28, 10, 0x2e123d, (u, v) => {
    const [x, y, z] = hood(u, 1);
    return [x, y - (y + 0.37) * v, z + 0.16 * v];
  });
  const hem = (u, v) => {
    const [x, y, z] = hood(u, v * 0.085);
    return [x * (1.07 - 0.036 * v), y + 0.009, z + 0.021];
  };
  m.patch(40, 5, 0x6a287d, hem);
  const points = (q, n = 32) => Array.from({ length: n + 1 }, (_, i) => q(i / n));
  m.thread(
    0x361942,
    points((u) => rim.getPoint(u).toArray()),
    0.029,
    9,
    48,
  );
  m.thread(
    lace,
    points((u) => hem(u, 0)),
    0.007,
    6,
    44,
  );
  m.thread(
    satin,
    points((u) => hem(u, 1)),
    0.008,
    6,
    40,
  );
  for (const s of side) {
    const band = [
      [s * 0.009, 0.088, 0.18],
      [s * 0.062, 0.095, 0.169],
      [s * 0.102, 0.118, 0.153],
      [s * 0.135, 0.126, 0.159],
    ];
    m.thread(steel, band, 0.011);
    m.thread(
      lace,
      band.map(([x, y, z]) => [x, y + 0.006, z + 0.009]),
      0.003,
    );
    for (let j = 1; j < 4; j++)
      m.oval(white, [s * j * 0.028, 0.089 + 0.003 * j * j, 0.185 - 0.002 * j * j], 0.0065, 0.0065, 0.006);
    m.gem(steel, s * 0.174, -0.14, 0.164, 0.014, 0.061, 0.013);
    light.gem(amethyst, s * 0.174, -0.15, 0.174, 0.009, 0.039, 0.01);
  }
  // Silver leaves follow the stitched opening of the hood.
  for (const u of [0.095, 0.17, 0.245, 0.32, 0.395, 0.605, 0.68, 0.755, 0.83, 0.905]) {
    const line = points((t) => {
      const [x, y, z] = hood(u + 0.022 * cos(t * tau), 0.071 + 0.027 * sin(t * tau));
      return [x * 1.079, y + 0.019, z + 0.022];
    }, 10);
    m.thread(lace, line, (v) => 0.0035 * sin(pi * v), 5, 11);
  }
  const moon = points((u) => {
    const a = (u - 0.5) * pi * 1.64;
    return [0.063 * sin(a), 0.179 - 0.058 * cos(a), 0.224 + 0.009 * cos(a)];
  }, 22);
  m.thread(steel, moon, (t) => 0.019 * sin(t * pi), 10, 32);
  m.thread(
    white,
    moon.map(([x, y, z]) => [x + 0.005, y + 0.005, z + 0.013]),
    (t) => 0.005 * sin(t * pi),
    6,
    30,
  );
  m.gem(lace, 0, 0.097, 0.189, 0.047, 0.065, 0.03);
  m.gem(black, 0, 0.097, 0.207, 0.036, 0.053, 0.018);
  light.gem(amethyst, 0, 0.097, 0.219, 0.03, 0.045, 0.018);
  m.oval(white, [-0.008, 0.112, 0.236], 0.006, 0.007, 0.004);
  m.gem(white, 0, 0.033, 0.175, 0.008, 0.018, 0.011);
  light.oval(amethyst, [0, 0.184, 0.223], 0.012, 0.012, 0.011);
}
function armor(m, team) {
  const faction = team === 1 ? 0xbf2852 : 0x3441ac;
  m.loft(
    night,
    [
      [-0.086, 0, 0],
      [-0.061, 0.208, 0.126],
      [0.019, 0.235, 0.151],
      [0.136, 0.169, 0.114],
      [0.202, 0.137, 0.107],
      [0.302, 0.146, 0.116],
      [0.414, 0.184, 0.146, 0.014],
      [0.493, 0.219, 0.163, 0.017],
      [0.55, 0.227, 0.145],
      [0.579, 0.247, 0.114],
      [0.624, 0.095, 0.09],
      [0.72, 0.075, 0.077],
    ],
    24,
  );
  // Matte leather cuirass with overlapping V-shaped scales.
  for (let i = 0; i < 3; i++) {
    const y = 0.158 + 0.058 * i;
    m.loft(
      i === 2 ? 0x50345b : 0x332045,
      [
        [y, 0.154, 0.114],
        [y + 0.009, 0.164, 0.129],
        [y + 0.071, 0.168 + 0.014 * i, 0.13 + 0.009 * i],
        [y + 0.077, 0.169 + 0.014 * i, 0.13 + 0.01 * i],
      ],
      24,
      (p, a) => [p[0], p[1] + 0.073 * sin(a) ** 2, p[2]],
    );
    m.thread(
      steel,
      [
        [-0.152, y + 0.067, 0.059],
        [-0.085, y + 0.026, 0.11],
        [0, y, 0.132],
        [0.085, y + 0.026, 0.11],
        [0.152, y + 0.067, 0.059],
      ],
      0.006,
    );
  }
  for (const s of side) {
    m.thread(
      plum,
      [
        [s * 0.126, 0.586, 0.11],
        [s * 0.139, 0.47, 0.151],
        [s * 0.094, 0.408, 0.161],
        [s * 0.008, 0.351, 0.144],
      ],
      0.039,
      9,
      14,
    );
    m.thread(
      lace,
      [
        [s * 0.158, 0.558, 0.119],
        [s * 0.145, 0.461, 0.175],
        [s * 0.083, 0.406, 0.196],
        [0, 0.34, 0.171],
      ],
      0.009,
    );
    m.thread(
      steel,
      [
        [s * 0.186, 0.464, 0.117],
        [s * 0.148, 0.392, 0.146],
        [s * 0.086, 0.344, 0.164],
        [0, 0.314, 0.157],
      ],
      0.008,
    );
    m.gem(steel, s * 0.145, 0.049, 0.157, 0.046, 0.127, 0.018);
    m.gem(faction, s * 0.145, 0.055, 0.168, 0.032, 0.096, 0.017);
    // Split tabard panels.
    const tab = (u, v) => [
      s * (0.076 + 0.148 * u + 0.155 * v),
      0.058 - 0.386 * v + 0.101 * u * v,
      0.173 - 0.093 * u * u + 0.113 * v + 0.023 * sin(tau * u) * v,
      0.87 + 0.19 * sin(tau * u),
    ];
    m.patch(10, 9, purple, tab);
    m.thread(satin, [tab(0.09, 0), tab(0.09, 0.45), tab(0.09, 0.94), tab(0.89, 1)], 0.009);
  }
  for (let j = 0; j < 2; j++)
    m.loft(
      j ? 0x331d35 : black,
      [
        [0.028, 0.247, 0.163],
        [0.116, 0.214, 0.152],
      ],
      24,
      (p, a) => [p[0], p[1] + (0.027 - 0.056 * j) * sin(a), p[2] + 0.007 * j],
    );
  m.thread(
    steel,
    [
      [-0.228, 0.089, 0.039],
      [-0.162, 0.08, 0.132],
      [0, 0.047, 0.179],
      [0.162, 0.097, 0.132],
      [0.221, 0.15, 0.036],
    ],
    0.009,
  );
  m.gem(lace, 0, 0.061, 0.17, 0.068, 0.086, 0.024);
  m.gem(plum, 0, 0.061, 0.187, 0.049, 0.066, 0.02);
  m.gem(amethyst, 0, 0.062, 0.204, 0.032, 0.048, 0.014);
  // Gathered shoulder wrap and brooch.
  m.loft(
    purple,
    [
      [0.466, 0.16, 0.184],
      [0.515, 0.274, 0.216],
      [0.579, 0.321, 0.191],
      [0.618, 0.232, 0.18],
      [0.658, 0.161, 0.164],
    ],
    28,
    (p, a, v) => [p[0], p[1] + sin(a) ** 2 * 0.054 + 0.027 * sin(a * 3 - v), p[2], v === 0.5 ? 0.79 : 1],
  );
  for (let i = 0; i < 2; i++) {
    m.thread(
      i ? 0x441350 : satin,
      [
        [-0.26, 0.594 + i * 0.056, 0.05],
        [-0.164, 0.535 + i * 0.045, 0.176],
        [0, 0.481 + i * 0.052, 0.209],
        [0.162, 0.511 + i * 0.058, 0.174],
        [0.27, 0.608 + i * 0.05, 0.04],
      ],
      i ? 0.025 : 0.011,
    );
  }
  m.gem(lace, 0, 0.458, 0.209, 0.047, 0.078, 0.026);
  m.gem(amethyst, 0, 0.458, 0.225, 0.029, 0.055, 0.021);
}

function cloak() {
  const m = new Brush();
  const cloth = (u, v) => {
    const a = 2 * u - 1,
      tack = sin(7 * pi * a + v * 1.2);
    const flare = 0.295 + v * 0.329;
    const len = (1.12 - 0.214 * Math.abs(a) + 0.058 * cos(3 * pi * a)) * v;
    return [
      a * flare + 0.082 * v * v - 0.113 * sin(v * pi),
      -len,
      -0.108 - 0.522 * v - 0.052 * sin(7 * pi * a + v * 1.2) + 0.13 * a * a,
      1 + 0.36 * tack,
    ];
  };
  m.patch(64, 16, (u) => (u < 0.074 || u > 0.926 ? 0x753887 : plum), cloth);
  for (const u of [0.017, 0.062, 0.938, 0.983]) {
    m.thread(
      u === 0.017 || u === 0.983 ? lace : satin,
      Array.from({ length: 13 }, (_, i) => cloth(u, i / 12)),
      0.009,
    );
  }
  m.thread(
    satin,
    Array.from({ length: 49 }, (_, i) => cloth(i / 48, 0.98)),
    0.012,
    6,
    60,
  );
  // Embroidered crescent and descending shard on the back of the mantle.
  m.thread(
    lace,
    Array.from({ length: 33 }, (_, i) => {
      const a = (i / 32 - 0.5) * pi * 1.55;
      const p = cloth(0.49 + 0.164 * sin(a), 0.326 + 0.094 * cos(a));
      p[2] -= 0.026;
      return p;
    }),
    (v) => 0.021 * sin(pi * v),
    7,
    42,
  );
  const [x, y, z] = cloth(0.5, 0.533);
  m.gem(lace, x, y, z - 0.028, 0.053, 0.137, 0.023);
  m.gem(amethyst, x, y, z - 0.046, 0.028, 0.091, 0.021);
  const mesh = m.finish();
  mesh.position.y = 0.612;
  return mesh;
}

function leg(s) {
  const thigh = new Brush(),
    calf = new Brush(),
    foot = new Brush();
  const hip = [s * 0.109, 0.823, -0.036],
    knee = [s * 0.166, 0.475, 0.187],
    heel = [s * 0.19, 0.127, -0.036];
  thigh.thread(0x21192b, [hip, [s * 0.129, 0.693, 0.051], knee], (t) => 0.118 - 0.041 * t, 14, 8);
  for (const t of [0.35, 0.52]) {
    const a = (t) => [s * (0.109 + 0.057 * t), 0.823 - 0.348 * t, -0.036 + 0.223 * t];
    thigh.thread(
      t === 0.35 ? steel : plum,
      [a(t), a(t + 0.014), a(t + 0.095), a(t + 0.108)],
      (v) => 0.13 - 0.041 * t - 0.011 * Math.abs(v - 0.5) * 2,
      13,
      5,
    );
  }
  calf.thread(
    black,
    [knee, [s * 0.177, 0.339, 0.101], heel],
    (t) => 0.086 + 0.008 * sin(t * pi * 1.6) - 0.018 * t,
    14,
    10,
  );
  calf.thread(
    steel,
    [
      [s * 0.181, 0.198, 0.093],
      [s * 0.179, 0.325, 0.194],
      [s * 0.168, 0.416, 0.241],
    ],
    (t) => 0.013 + 0.015 * t,
  );
  calf.oval(0x402553, knee, 0.089, 0.094, 0.091);
  calf.gem(lace, s * 0.169, 0.465, 0.265, 0.071, 0.127, 0.025);
  calf.gem(purple, s * 0.169, 0.466, 0.281, 0.053, 0.096, 0.024);
  calf.gem(0xe481ff, s * 0.169, 0.471, 0.301, 0.022, 0.045, 0.009);
  for (const [y, z] of [
    [0.186, 0],
    [0.218, 0.021],
    [0.372, 0.121],
  ]) {
    calf.thread(
      y === 0.218 ? steel : plum,
      [
        [s * 0.183, y, z],
        [s * 0.183, y + 0.024, z + 0.017],
      ],
      y === 0.372 ? 0.103 : 0.084,
      14,
      2,
    );
  }
  foot.loft(
    0x211528,
    [
      [0, 0.081, 0.136, 0.016],
      [0.043, 0.088, 0.151, 0.031],
      [0.083, 0.077, 0.136, 0.02],
      [0.126, 0.073, 0.085, -0.031],
      [0.165, 0.069, 0.068, -0.042],
    ],
    16,
    (p) => [p[0] + s * 0.19 + p[2] * 0.27 * s, p[1], p[2]],
  );
  foot.thread(
    steel,
    [
      [s * 0.124, 0.121, 0.028],
      [s * 0.191, 0.145, 0.058],
      [s * 0.27, 0.119, 0.016],
    ],
    0.008,
  );
  foot.oval(0x443551, [s * 0.223, 0.073, 0.12], 0.074, 0.037, 0.081);
  foot.thread(
    steel,
    [
      [s * 0.16, 0.054, 0.123],
      [s * 0.216, 0.087, 0.174],
      [s * 0.279, 0.061, 0.122],
    ],
    0.009,
  );
  const a = thigh.finish(hip),
    b = calf.finish(knee),
    c = foot.finish(heel);
  c.position.sub(b.position);
  b.add(c);
  b.position.sub(a.position);
  a.add(b);
  return a;
}

function arm(s) {
  const shoulder = [s * 0.239, 0.553, 0],
    elbow = [s * 0.364, 0.259, -0.077],
    hand = [s * 0.458, 0.083, 0.203];
  const upper = new Brush(),
    fore = new Brush(),
    light = new Brush();
  upper.thread(0x321b3e, [shoulder, [s * 0.317, 0.398, -0.033], elbow], (v) => 0.071 + 0.018 * (1 - v), 14);
  upper.oval(0x362046, shoulder, 0.119, 0.096, 0.137);
  for (let i = 0; i < 2; i++)
    upper.thread(
      i ? plum : steel,
      [
        [s * 0.329, 0.345 + i * 0.018, -0.043],
        [s * 0.32, 0.359 + i * 0.018, -0.036],
      ],
      0.092 - i * 0.004,
      12,
      3,
    );
  for (let i = 0; i < 3; i++) {
    const y = 0.445 + 0.055 * i,
      x = s * (0.29 - 0.015 * i);
    upper.loft(
      [night, plum, purple][i],
      [
        [y, 0.123, 0.137, 0, x],
        [y + 0.014, 0.129, 0.145, 0, x],
        [y + 0.037, 0.111, 0.131, 0, x],
        [y + 0.096, 0.07, 0.064, 0, x],
      ],
      16,
      (p, a) => [p[0], p[1] + 0.026 * sin(a) * s, p[2]],
    );
    upper.thread(
      steel,
      [
        [x - 0.11 * s, y - 0.018, 0.046],
        [x, y, 0.146],
        [x + 0.111 * s, y + 0.033, 0.079],
      ],
      0.01,
    );
  }
  upper.gem(lace, s * 0.291, 0.527, 0.141, 0.039, 0.076, 0.014);
  upper.gem(0xb845df, s * 0.291, 0.525, 0.151, 0.025, 0.059, 0.012);
  const at = (t) => [s * mix(0.364, 0.458, t), mix(0.259, 0.083, t), mix(-0.077, 0.203, t)];
  fore.oval(black, elbow, 0.071, 0.074, 0.07);
  fore.thread(0x271730, [elbow, at(0.3), hand], (v) => 0.084 - 0.029 * v, 12);
  for (let j = 0; j < 4; j++) {
    const u = j * 0.191 + 0.06,
      r = 0.102 - u * 0.044;
    fore.thread(
      j === 2 ? purple : 0x49215b,
      [at(u), at(u + 0.05), at(u + 0.19)],
      (v) => r - v * 0.013,
      11,
      3,
    );
    fore.thread(steel, [at(u), at(u + 0.034)], r + 0.004, 11, 1);
  }
  fore.oval(0x331d37, hand, 0.075, 0.082, 0.079);
  const h = [s * 0.482, 0.074, 0.259];
  for (let j = -1; j < 3; j++) {
    fore.oval(0x432b52, [h[0] - 0.016 * j * s, h[1] - 0.015 * j, h[2] - 0.019 * j], 0.029, 0.026, 0.034);
  }
  // Paired curved blades. Traces are sampled from the tips of the actual
  // weapons in forearm space throughout each strike.
  const pommel = [s * 0.36, 0.015, 0.119],
    guard = [s * 0.573, 0.152, 0.315];
  fore.thread(steel, [pommel, guard], 0.026, 9, 2);
  fore.gem(amethyst, ...pommel, 0.033, 0.046, 0.033);
  fore.thread(
    lace,
    [[s * 0.524, 0.301, 0.275], guard, [s * 0.698, 0.092, 0.318]],
    (v) => 0.041 * sin(v * pi) + 0.003,
    8,
  );
  fore.gem(steel, ...guard, 0.058, 0.096, 0.049);
  light.gem(amethyst, s * 0.573, 0.152, 0.355, 0.038, 0.068, 0.027);
  const blade = (u, v) => {
    const w = (u - 0.5) * 0.214 * (1 - v ** 2);
    return [
      s * (0.573 + 0.312 * v + 0.083 * sin(v * pi) - w * 0.66),
      0.152 + 0.351 * v - 0.095 * sin(v * pi) + w,
      0.315 + v * 0.484 - 0.031 * sin(v * pi) - 0.265 * w,
    ];
  };
  // A bevel on the reverse face keeps the blade substantial in profile.
  fore.patch(6, 15, steel, (u, v) => {
    const p = blade(u, v);
    p[2] -= 0.056 * sin(u * pi) * (1 - v);
    return p;
  });
  fore.patch(6, 15, (u) => (u < 0.3 ? 0x74408c : u > 0.69 ? 0xcdb8ff : 0x522070), blade);
  for (const u of [0, 0.17, 0.5, 0.94]) {
    (u === 0.5 ? light : fore).thread(
      u === 0.17 ? plum : u === 0.5 ? amethyst : white,
      Array.from({ length: 10 }, (_, i) => blade(u, i / 9)),
      (t) => (u === 0.5 ? 0.016 : 0.009) * (1 - t * t),
      6,
      16,
    );
  }
  const top = upper.finish(shoulder),
    handMesh = fore.finish(elbow);
  const shine = light.finish(elbow, glow);
  shine.position.set(0, 0, 0);
  handMesh.add(shine);
  handMesh.userData.edge = blade(0.5, 1).map((v, i) => v - elbow[i]);
  handMesh.position.sub(top.position);
  top.add(handMesh);
  return top;
}

export function shadowblade(root, team, atlas) {
  if (atlas && !material.map) {
    material.map = atlas;
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        'if (vMapUv.x > 0.) diffuseColor.rgb *= mix(vec3(1.), texture2D(map,vMapUv).rrr * 2.13, .59);',
      );
    };
  }
  const body = new T.Group(),
    head = new T.Group();
  const robe = new Brush(),
    mask = new Brush(),
    light = new Brush();
  armor(robe, team);
  face(mask, light);
  cowl(mask, light);
  head.add(mask.finish(), light.finish([0, 0, 0], glow));
  head.scale.setScalar(0.94);
  // The standard heroic rig drives head tracking, knockback and cloak drag.
  head.name = 'gaze';
  const cape = cloak();
  cape.name = 'drape';
  head.position.set(0, 0.793, 0.093);
  head.rotation.x = -0.317;
  body.add(robe.finish(), arm(1), arm(-1), head, cape);
  body.position.y = 0.823;
  body.userData.champion = 9;
  root.scale.set(1.37, 1.5, 1.37);
  root.add(body, leg(-1), leg(1));
}

export function bindShadowblade(root, body) {
  const [, right, left] = body.children;
  const tips = [right, left].map((arm) => {
    const joint = arm.children[0],
      tip = V(...joint.userData.edge);
    return (out) => joint.localToWorld(out.copy(tip));
  });
  root.userData.tip = (out, other) => tips[other ? 1 : 0](out);
}
